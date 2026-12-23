import * as pc from 'playcanvas';
import { actorBodyTop, type ActorAsset } from '../actorAsset';
import { CONFIG, RAD } from '../config';
import { FOG_EXCLUDED_STENCIL } from '../fogStencil';
import { pruneBindConstantClips } from '../modelAnim';
import {
  abilityClipState,
  castBaseState,
  CAST_BACKWALK_CLIP,
  CAST_STRAFE_LEFT_CLIP,
  CAST_STRAFE_RIGHT_CLIP
} from '../modelClips';
import {
  resolveAbilityModelClip,
  resolveModelClip,
  type ModelAsset,
  type ModelClip,
  type ModelGrounding,
  type ResolvedModelClip
} from '../model';
import type { AbilityClip } from '../core/animationScript';
import type { TerrainId } from '../core/terrain';
import type { BaseAnimation } from '../types';
import { applyModelShading, DesaturationState } from './modelShading';
import type { TeamOutline } from './teamOutline';

/** Mezcla al cambiar de animación en reproducción automática. */
const TRANSITION_SECONDS = 0.06;

/** Identificador de copia para las marcas de rendimiento. */
let NEXT_PROFILE_ID = 0;

/** Destino de una curva de animación resuelto contra el grafo instanciado. */
interface BindTarget {
  readonly node: pc.GraphNode;
  readonly property: 'localPosition' | 'localRotation' | 'localScale';
  readonly position?: pc.Vec3;
  readonly rotation?: pc.Quat;
  readonly scale?: pc.Vec3;
}

/** Busca el primer nodo del subárbol cuyo nombre encaje con `pattern`. */
function findNodeMatching(
  root: pc.GraphNode,
  pattern: RegExp
): pc.GraphNode | null {
  for (const child of root.children) {
    if (pattern.test(child.name)) return child;
    const nested = findNodeMatching(child, pattern);
    if (nested) return nested;
  }
  return null;
}

/** Clips de locomoción que se calientan junto a las animaciones base. */
const CAST_BASE_CLIP_NAMES = [
  CAST_STRAFE_LEFT_CLIP,
  CAST_STRAFE_RIGHT_CLIP,
  CAST_BACKWALK_CLIP
] as const;

export interface ModelBillboardOptions {
  /**
   * Mantiene la animación a la frecuencia completa del render. Se usa para el
   * cuerpo que controla el jugador de esa vista; el resto baja a 30 Hz (20 Hz
   * lejos) para repartir el coste de evaluar esqueletos.
   */
  fullRateAnimation?: boolean;
  /** La silueta tras obstáculos no está implementada en 3D (se ignora). */
  silhouette?: boolean;
  silhouetteColor?: readonly [number, number, number];
  /**
   * Contorno de equipo del viewport. La copia se registra mientras está
   * visible; el color lo decide quien construye el actor.
   */
  outline?: TeamOutline | null;
  /** Color del contorno en 0-255, o `null` para no llevarlo. */
  outlineColor?: readonly [number, number, number] | null;
  deferLayers?: boolean;
  /** Multiplica los intervalos del LOD de animación en partidas con muchas vistas. */
  animationLodScale?: number;
}

/**
 * Cuerpo 3D de un Pokémon para una copia de viewport.
 *
 * El actor sigue pidiendo `play`, `setManualClip`, `setPlayback` y `update`,
 * pero aquí se traducen a estados del `AnimComponent` de PlayCanvas.
 *
 * Los montajes fijan un tiempo real dentro del clip del GLB; el `hitAt` del
 * catálogo manda en el gameplay aunque el clip del modelo tenga otra duración.
 */
export class ModelBillboard {
  readonly root: pc.Entity;

  private readonly asset: ActorAsset;
  private readonly model: ModelAsset;
  private readonly device: pc.GraphicsDevice;
  private readonly pivot: pc.Entity;
  private readonly align: pc.Entity;
  private readonly modelEntity: pc.Entity;
  private readonly meshInstances: pc.MeshInstance[];
  /** Instancias de piel parcheadas para no recalcular la paleta sin cambios. */
  private readonly skinnedInstances: Array<{
    _newpokeNeedsPose?: boolean;
  }> = [];
  private readonly anim: pc.AnimComponent;
  private readonly layer: pc.AnimComponentLayer;
  /**
   * Capa superior para el clip del casteo mientras la capa base reproduce
   * `walk`/`run`. La máscara empieza en la columna: las piernas quedan fuera.
   * `null` si el modelo no tiene columna o no hay clips con los que deducir la
   * ruta del binder.
   */
  private readonly castLayer: pc.AnimComponentLayer | null;
  /** Nodo de la columna que define la máscara de la capa de casteo. */
  private readonly castSpine: pc.GraphNode | null;
  /** Estados de casteo ya asignados a la capa superior. */
  private readonly castStates = new Set<string>();
  /** Estados de casteo cuyo bind ya se ha calentado. */
  private readonly castBoundStates = new Set<string>();
  /** Cursor de asignación de los clips de strafe/backwalk. */
  private castBaseStepIndex = 0;
  /** Cursor de bind de los clips de strafe/backwalk. */
  private castBaseBindIndex = 0;
  /** La capa base viene de `walk`/`run` y la superior del clip de casteo. */
  private movingCast = false;
  private castClip: ModelClip | null = null;
  private castState: string | null = null;
  /**
   * Hueso raíz del esqueleto (`origin`/`Origin`). Sus clips traen root motion
   * (el personaje avanza dentro de la animación); se fija en su posición de
   * reposo para que solo la simulación mueva al actor.
   */
  private readonly rootMotionNode: pc.GraphNode | null;
  private readonly rootMotionBase: pc.Vec3 | null;

  /** Estado asignado en el grafo de animación y si se creó con loop. */
  private readonly states = new Map<string, { loop: boolean }>();
  /** Animación de gameplay activa (`walk`, `run`, `hurt`...). */
  private animation: BaseAnimation | null = null;
  /** Estado real del grafo; incluye la variante de terreno si la hay. */
  private activeState: string | null = null;
  private activeClip: ModelClip | null = null;
  private activeTerrain: TerrainId | undefined;
  private clipDurationSeconds = 0;
  private playback = 1;
  private loop = true;
  private manual = false;
  private facing = 0;
  private layerId: number | null = null;
  private readonly outline: TeamOutline | null;
  private readonly outlineColor: readonly [number, number, number] | null;
  private outlined = false;
  private visible = true;
  private readonly desaturation = new DesaturationState();
  /** LOD: el sistema deja de actualizar el esqueleto y lo hace este reloj. */
  private animationLodActive = false;
  private animationLodAccumulator = 0;
  private readonly animationLodScale: number;
  /** Última orientación aplicada al pivote; evita escribirla cada frame. */
  private appliedYaw = Number.NaN;
  /** Última velocidad aplicada al `AnimComponent`. */
  private appliedAnimSpeed = Number.NaN;
  /**
   * Motivo por el que la animación está parada: oculta por la niebla o fuera
   * del frustum de la cámara. Al reanudar se avanza el reloj de golpe para que
   * la pose no se quede congelada en el instante en que desapareció.
   */
  private animationPaused = false;
  private pausedAtMs = 0;
  private outOfView = false;
  private outOfViewFrames = 0;
  /** Primeros frames a frecuencia completa: el esqueleto debe tener una pose. */
  private animationWarmupFrames = 0;
  private readonly fullRateAnimation: boolean;
  /**
   * Altura visible de la pose de espera respecto a la raíz del actor. La caja
   * del bind pose no sirve para el HUD: Rayquaza mide 10,9 unidades estirado,
   * pero en idle aparece enroscado y mucho más bajo. La barra de vida y el
   * hundimiento en agua usan la caja horneada en el GLB.
   */
  private readonly bodyTopValue: number;
  /** Apoyo de la pose de espera; es el que se usa si el clip no pide otro. */
  private readonly baseAlignY: number;
  /** Altura actual del apoyo, interpolada hacia `alignTargetY`. */
  private alignY = 0;
  private alignTargetY = 0;
  private alignFromY = 0;
  private alignElapsed = 0;
  private alignDuration = 0;
  /** Identificador de esta copia en las marcas de `performance`. */
  private readonly profileId = ++NEXT_PROFILE_ID;
  /** Estados cuyo primer cambio real ya se ha medido (solo diagnóstico). */
  private readonly measuredStates = new Set<string>();
  /** Estados cuyo `AnimClip` ya se ha creado y enlazado en esta copia. */
  private readonly boundStates = new Set<string>();
  /**
   * Pose de bind de todo el esqueleto, indexada como los targets del evaluador.
   * `prewarmBind` cambia el estado activo para enlazar un clip y lo devuelve en
   * el mismo tick; el motor puede dejar las propiedades que ese clip anima y el
   * clip de espera no (por ejemplo, `waist_69.localScale` en Greninja) con el
   * valor del clip visitado o a cero. Mientras la copia use ese estado, se
   * reponen esas propiedades en cada frame.
   */
  private readonly bindTargets: BindTarget[] = [];
  /** Reparto ya resuelto del bind que hay que reponer para cada estado. */
  private readonly restorePlans = new Map<string, readonly BindTarget[]>();
  /** Hay que reponer las propiedades que el clip visible no anima. */
  private prewarmPoseRestore = false;
  /** Propiedades animadas por cada estado, para no reponerlas en vano. */
  private readonly animatedTargetsCache = new Map<
    string,
    ReadonlySet<string>
  >();

  constructor(
    app: pc.AppBase,
    asset: ActorAsset,
    options: ModelBillboardOptions = {}
  ) {
    this.asset = asset;
    this.model = asset.model;
    this.device = app.graphicsDevice;
    this.outline = options.outline ?? null;
    this.outlineColor = options.outlineColor ?? null;
    this.fullRateAnimation = options.fullRateAnimation === true;
    this.animationLodScale = Math.max(1, options.animationLodScale ?? 1);

    this.root = new pc.Entity(`actor-${asset.entry.id}`);
    this.pivot = new pc.Entity('model-facing');
    this.align = new pc.Entity('model-align');
    this.align.setLocalScale(
      this.model.scale,
      this.model.scale,
      this.model.scale
    );
    // El origen del modelo es el punto de apoyo que usa el propio GLB (el hueso
    // raíz coincide con él). El atlas hornea la caja de la pose de espera, así
    // que todas las copias nacen ya apoyadas y ninguna mide el cuerpo mientras
    // se dibuja. Los GLB antiguos conservan el desplazamiento de bind.
    const grounding: ModelGrounding | null = this.model.grounding;
    this.baseAlignY = grounding
      ? -grounding.minY * this.model.scale
      : this.model.offsetY;
    this.alignY = this.baseAlignY;
    this.alignTargetY = this.baseAlignY;
    this.alignFromY = this.baseAlignY;
    this.align.setLocalPosition(0, this.alignY, 0);
    this.bodyTopValue = actorBodyTop({ model: this.model });

    this.modelEntity = this.model.container.instantiateRenderEntity({
      castShadows: false,
      receiveShadows: true
    });
    this.meshInstances = this.modelEntity
      .findComponents('render')
      .flatMap((render) => render.meshInstances);
    // Se guarda el hueso raíz antes de crear el componente de animación, para
    // capturar su posición de bind y no la primera pose evaluada.
    const rootMotionNode =
      this.modelEntity.findByName('origin') ??
      this.modelEntity.findByName('Origin') ??
      // Los GLB de Sketchfab/Blender añaden sufijo al hueso (`origin_70`).
      findNodeMatching(this.modelEntity, /^origin_\d+$/i);
    this.rootMotionNode = rootMotionNode ?? null;
    this.rootMotionBase = rootMotionNode
      ? rootMotionNode.getLocalPosition().clone()
      : null;
    // La pose de bind se guarda antes de crear el `AnimComponent`: el precalentado
    // de clips cambia el estado activo y PlayCanvas deja las propiedades que el
    // clip de espera no anima con el valor del último estado visitado (o a cero).
    this.captureBindPose();
    // Se analiza una sola vez por modelo, con el grafo aún en bind. Quita las
    // curvas constantes que ya valen lo mismo que el bind: según los GLB del
    // catálogo, son el ~60 % de los canales y no cambian ninguna pose.
    pruneBindConstantClips(
      this.model,
      Object.values(this.model.clips).filter(
        (clip): clip is ModelClip => Boolean(clip)
      ),
      this.modelEntity
    );
    this.modelEntity.addComponent('anim', { activate: true, speed: 1 });
    const anim = this.modelEntity.anim;
    if (!anim) {
      throw new Error(`No se pudo crear el componente de animación de ${asset.entry.id}`);
    }
    this.anim = anim;
    // El grafo de estados se crea con la primera asignación. Se engancha ya el
    // clip de espera para poder obtener `baseLayer` en el constructor; luego
    // `play()` elige la transición inicial.
    const initial = resolveModelClip(this.model, 'idle');
    if (!initial) {
      throw new Error(`El modelo de ${asset.entry.id} no tiene ningún clip usable.`);
    }
    anim.assignAnimation(
      initial.state,
      initial.clip.track,
      undefined,
      1,
      true
    );
    this.states.set(initial.state, { loop: true });
    const layer = anim.baseLayer;
    if (!layer) {
      throw new Error(`No se pudo crear la capa de animación de ${asset.entry.id}`);
    }
    this.layer = layer;

    // Capa superior para el casteo. Nace con el idle como estado válido y peso
    // cero; así el componente queda jugable y el primer casteo no crea la capa
    // en mitad del combate. La máscara sale de la columna del propio esqueleto.
    const castMask =
      CONFIG.actor.castLocomotion.enabled && this.model.locomotion === 'ground'
        ? this.buildCastUpperMask()
        : null;
    this.castSpine = castMask?.spine ?? null;
    this.castLayer = castMask
      ? anim.addLayer(
          'cast-upper',
          0,
          castMask.mask,
          pc.ANIM_LAYER_OVERWRITE
        )
      : null;
    if (this.castLayer) {
      this.castLayer.assignAnimation('idle', initial.clip.track, 1, true);
      this.castLayer.play('idle');
      // Solo se evalúa durante un casteo con locomoción (o su mezcla de
      // salida). En reposo la capa tiene peso 0; dejarla reproduciendo hacía
      // que PlayCanvas evaluase su clip en cada actualización de cada copia.
      this.castLayer.playing = false;
      // PlayCanvas 2.25 usa un camino rápido para componentes de una sola capa
      // y otro con mezcla por capa en cuanto hay dos, aunque la superior esté
      // parada con peso 0. La capa de casteo solo cuenta mientras se reproduce
      // o se mezcla; el resto del tiempo la base es la única capa activa.
      const evaluator = (
        this.layer as unknown as {
          _controller?: {
            _animEvaluator?: {
              _isSingleFullLayer?: (component: pc.AnimComponent) => boolean;
            };
          };
        }
      )._controller?._animEvaluator;
      if (evaluator && typeof evaluator._isSingleFullLayer === 'function') {
        const original = evaluator._isSingleFullLayer;
        evaluator._isSingleFullLayer = (component) => {
          const cast = this.castLayer;
          if (
            cast &&
            !this.movingCast &&
            !cast.playing &&
            cast.weight <= 0.001
          ) {
            return true;
          }
          return original.call(evaluator, component);
        };
      }
    }

    this.align.addChild(this.modelEntity);
    this.pivot.addChild(this.align);
    this.root.addChild(this.pivot);
    app.root.addChild(this.root);

    this.labelMaterials();
    this.configureRenders();
    this.syncOutline();
  }

  /**
   * Añade la especie al nombre de los materiales del GLB (`Untitled:0025`).
   * La instrumentación GPU usa el nombre para identificar qué modelo compila
   * un pipeline nuevo; sin esto todos los modelos aparecen como `Untitled`.
   */
  private labelMaterials(): void {
    const suffix = `:${this.asset.entry.id}`;
    for (const render of this.modelEntity.findComponents('render')) {
      for (const instance of render.meshInstances) {
        const material = instance.material as pc.StandardMaterial | null;
        if (!material || typeof material.name !== 'string') continue;
        if (material.name.endsWith(suffix)) continue;
        material.name = `${material.name || 'model'}${suffix}`;
      }
    }
  }

  private configureRenders(): void {
    for (const render of this.modelEntity.findComponents('render')) {
      render.castShadows = false;
      render.receiveShadows = true;
      if (this.layerId !== null) render.layers = [this.layerId];
      // La niebla de guerra tiñe el quad de pantalla sin test de profundidad.
      // El cuerpo visible escribe esténcil 1
      // para que la sombra de una cordillera no oscurezca al Pokémon que está
      // delante de ella (ver `fogStencil.ts`).
      if (this.device.supportsStencil) {
        for (const instance of render.meshInstances) {
          instance.stencilFront = FOG_EXCLUDED_STENCIL;
          instance.stencilBack = FOG_EXCLUDED_STENCIL;
        }
      }
      for (const instance of render.meshInstances) {
        const skinInstance = (
          instance as unknown as {
            skinInstance?: {
              _updateBeforeCull?: boolean;
              _newpokePatched?: boolean;
              _newpokeNeedsPose?: boolean;
              updateMatrixPalette?: (
                rootNode: pc.GraphNode,
                skinUpdateIndex: number
              ) => void;
            };
          }
        ).skinInstance;
        if (skinInstance) {
          // PlayCanvas actualiza las matrices de piel de todas las instancias
          // de las capas activas antes del culling, incluidas las ocultas. Con
          // esto se calculan al dibujar la malla visible (`renderer.gpuUpdate`
          // llama a `updateMatrixPalette`, que ya recalcula si hace falta).
          skinInstance._updateBeforeCull = false;
          if (
            !skinInstance._newpokePatched &&
            typeof skinInstance.updateMatrixPalette === 'function'
          ) {
            const original = skinInstance.updateMatrixPalette;
            skinInstance._newpokePatched = true;
            skinInstance._newpokeNeedsPose = true;
            skinInstance.updateMatrixPalette = function (
              this: NonNullable<typeof skinInstance>,
              rootNode,
              skinUpdateIndex
            ) {
              // La paleta de piel es relativa al nodo de la malla: mover o
              // rotar la raíz del actor no la cambia, solo evaluar una pose.
              // Si esta copia no se ha evaluado en este frame y ya tiene una
              // paleta, reutilizarla evita recalcular y subir la textura de
              // huesos en cada dibujo.
              if (!this._newpokeNeedsPose) return;
              this._newpokeNeedsPose = false;
              original.call(this, rootNode, skinUpdateIndex);
            };
            this.skinnedInstances.push(skinInstance);
          }
        }
        applyModelShading(instance.material);
        instance.setParameter('uDesaturate', this.desaturation.value);
      }
    }
  }

  /** Resuelve la ruta de una curva igual que `DefaultAnimBinder`. */
  private curveNode(path: { entityPath: string[] }): pc.GraphNode | null {
    return (
      this.modelEntity.findByPath(path.entityPath) ??
      (path.entityPath.length > 1
        ? this.modelEntity.findByPath(path.entityPath.slice(1))
        : null)
    );
  }

  /**
   * Máscara de la capa de casteo: desde la primera columna hacia arriba.
   *
   * La ruta se toma de una curva real de los clips base, así que usa el mismo
   * formato que el binder (`scene/waist/spine_01`). Sin una curva que llegue a
   * la columna no hay máscara fiable y el modo queda desactivado.
   */
  private buildCastUpperMask(): {
    mask: object;
    spine: pc.GraphNode;
  } | null {
    const spine = findNodeMatching(this.modelEntity, /^spine/i);
    if (!spine) return null;

    for (const clip of Object.values(this.model.clips)) {
      if (!clip) continue;
      for (const curve of clip.track.curves) {
        for (const path of curve.paths) {
          let current: pc.GraphNode | null = this.curveNode(path);
          if (!current) continue;
          let depth = path.entityPath.length;
          while (current) {
            if (current === spine) {
              return {
                mask: {
                  [path.entityPath.slice(0, depth).join('/')]: {
                    children: true
                  }
                },
                spine
              };
            }
            current = current.parent;
            depth -= 1;
          }
        }
      }
    }
    return null;
  }

  /** `true` si la ruta pertenece a la columna o a sus descendientes. */
  private isUpperBodyPath(path: { entityPath: string[] }): boolean {
    const spine = this.castSpine;
    if (!spine) return false;
    let node: pc.GraphNode | null = this.curveNode(path);
    while (node) {
      if (node === spine) return true;
      node = node.parent;
    }
    return false;
  }

  /** Asigna un clip al grafo si aún no está o si cambió el modo de bucle. */
  private ensureState(
    resolved: Pick<ResolvedModelClip, 'clip' | 'state'>,
    loop: boolean
  ): boolean {
    const existing = this.states.get(resolved.state);
    if (existing && existing.loop === loop) return false;

    this.anim.assignAnimation(
      resolved.state,
      resolved.clip.track,
      undefined,
      // El plan fija el tiempo de la habilidad. Un avance automático aquí
      // adelantaría la pose un frame tras escribir activeStateCurrentTime.
      resolved.state === abilityClipState(resolved.clip) ? 0 : 1,
      loop
    );
    this.states.set(resolved.state, { loop });
    // `assignAnimation` hace un `rebind` global: se pierden los targets
    // cacheados de todos los clips, no solo los de este estado.
    this.boundStates.clear();
    return true;
  }

  /**
   * Guarda la transformación local de cada nodo del GLB antes de que el
   * `AnimComponent` evalúe ninguna pose.
   */
  private captureBindPose(): void {
    const visit = (node: pc.GraphNode): void => {
      const position = node.getLocalPosition().clone();
      const rotation = node.getLocalRotation().clone();
      const scale = node.getLocalScale().clone();
      this.bindTargets.push({
        node,
        property: 'localPosition',
        position
      });
      this.bindTargets.push({
        node,
        property: 'localRotation',
        rotation
      });
      this.bindTargets.push({
        node,
        property: 'localScale',
        scale
      });
      for (const child of node.children) visit(child);
    };
    visit(this.modelEntity);
  }

  /**
   * Devuelve a la pose de bind las propiedades que el clip activo no anima.
   * El precalentado deja en el evaluador destinos de clips visitados que ya no
   * están activos; PlayCanvas les escribe su valor cero cada frame aunque el
   * clip visible no los use (Greninja: `waist_69.localScale`). Las propiedades
   * que sí anima el clip activo ya las ha escrito el motor este frame.
   */
  private restorePrewarmPose(): void {
    // El reparto se calcula una vez por estado: antes se construía la clave de
    // cada nodo y se consultaba el set de targets animados en cada frame, lo
    // que costaba más que animar el propio modelo.
    const plan = this.restorePlanFor(this.activeState);
    for (const target of plan) {
      const node = target.node;
      if (target.property === 'localPosition') {
        const bind = target.position!;
        const current = node.getLocalPosition();
        if (
          current.x !== bind.x ||
          current.y !== bind.y ||
          current.z !== bind.z
        ) {
          node.setLocalPosition(bind);
        }
      } else if (target.property === 'localRotation') {
        const bind = target.rotation!;
        const current = node.getLocalRotation();
        if (
          current.x !== bind.x ||
          current.y !== bind.y ||
          current.z !== bind.z ||
          current.w !== bind.w
        ) {
          node.setLocalRotation(bind);
        }
      } else {
        const bind = target.scale!;
        const current = node.getLocalScale();
        if (
          current.x !== bind.x ||
          current.y !== bind.y ||
          current.z !== bind.z
        ) {
          node.setLocalScale(bind);
        }
      }
    }
  }

  /** Clave con la que el evaluador identifica un destino del grafo. */
  private targetKey(path: {
    entityPath: string[];
    propertyPath: string[];
  }): string | null {
    const node =
      this.modelEntity.findByPath(path.entityPath) ??
      (path.entityPath.length > 1
        ? this.modelEntity.findByPath(path.entityPath.slice(1))
        : null);
    return node ? `${node.path}\u0001${path.propertyPath[0]}` : null;
  }

  private restorePlanFor(state: string | null): readonly BindTarget[] {
    const key = `${state ?? ''}\u0001${this.movingCast ? this.castState ?? '' : ''}`;
    const cached = this.restorePlans.get(key);
    if (cached) return cached;
    const animated = this.animatedTargets();
    const plan: BindTarget[] = [];
    for (const target of this.bindTargets) {
      // La ruta se resuelve aquí, no al capturar el bind: la entidad aún no
      // está colgada del árbol de la escena y `node.path` cambia después.
      const targetKey = `${target.node.path}\u0001${target.property}`;
      if (!animated.has(targetKey)) plan.push(target);
    }
    this.restorePlans.set(key, plan);
    return plan;
  }

  /** Nodos y propiedades que escriben los clips visibles, resueltos como el binder. */
  private animatedTargets(): ReadonlySet<string> {
    const state = this.activeState;
    const key = `${state ?? ''}\u0001${this.movingCast ? this.castState ?? '' : ''}`;
    const cached = state ? this.animatedTargetsCache.get(key) : null;
    if (cached) return cached;

    const targets = new Set<string>();
    const clips: Array<{ clip: ModelClip; upperOnly: boolean }> = [];
    if (this.activeClip) {
      clips.push({ clip: this.activeClip, upperOnly: false });
    }
    if (this.movingCast && this.castClip) {
      clips.push({ clip: this.castClip, upperOnly: true });
    }
    for (const { clip, upperOnly } of clips) {
      for (const curve of clip.track.curves) {
        for (const path of curve.paths) {
          const property = path.propertyPath[0];
          if (
            property !== 'localPosition' &&
            property !== 'localRotation' &&
            property !== 'localScale'
          ) {
            continue;
          }
          // La capa de casteo solo escribe desde la columna hacia arriba.
          if (upperOnly && !this.isUpperBodyPath(path)) continue;
          const targetKey = this.targetKey(path);
          if (targetKey) targets.add(targetKey);
        }
      }
    }
    if (state) this.animatedTargetsCache.set(key, targets);
    return targets;
  }

  /**
   * Crea el estado de una animación concreta. `Game` lo llama por tandas
   * durante la cuenta atrás. `loop` debe ser el modo real de reproducción: los
   * clips de casteo van con reloj manual y por tanto sin loop.
   */
  prewarmStep(
    animation: BaseAnimation,
    loop = true,
    terrain?: TerrainId
  ): boolean {
    this.prewarmNextCastBaseState();
    const resolved = resolveModelClip(this.model, animation, terrain);
    if (!resolved) return false;
    return this.ensureState(resolved, loop);
  }

  /**
   * Asigna como mucho un clip generado por llamada. Se llama desde cada
   * animación base del warmup, así el trabajo se reparte en vez de crear los
   * tres estados de golpe en el primer paso.
   */
  private prewarmNextCastBaseState(): void {
    if (!this.castLayer) return;
    while (this.castBaseStepIndex < CAST_BASE_CLIP_NAMES.length) {
      const name = CAST_BASE_CLIP_NAMES[this.castBaseStepIndex];
      this.castBaseStepIndex += 1;
      const clip = this.model.clipsByName[name];
      if (clip) {
        this.ensureState({ clip, state: castBaseState(name) }, true);
        return;
      }
    }
  }

  /**
   * Resuelve los bindings de un estado sin llegar a evaluar la pose: se entra y
   * se sale del estado en el mismo tick, antes de que el `AnimComponent`
   * actualice. La copia sigue mostrando el clip actual. PlayCanvas vuelve a
   * crear el `AnimClip` al activarlo, pero reutiliza los targets ya resueltos,
   * que es la parte que se paga en el primer casteo.
   */
  prewarmBind(animation: BaseAnimation, terrain?: TerrainId): boolean {
    this.prewarmNextCastBaseState();
    const resolved = resolveModelClip(this.model, animation, terrain);
    const bound = resolved ? this.prewarmBindState(resolved.state) : false;
    this.prewarmNextCastBaseBind();
    return bound;
  }

  /** Calienta como mucho un bind de strafe/backwalk por llamada. */
  private prewarmNextCastBaseBind(): void {
    if (!this.castLayer) return;
    while (this.castBaseBindIndex < CAST_BASE_CLIP_NAMES.length) {
      const name = CAST_BASE_CLIP_NAMES[this.castBaseBindIndex];
      this.castBaseBindIndex += 1;
      const state = castBaseState(name);
      if (this.states.has(state)) {
        this.prewarmBindState(state);
        return;
      }
    }
  }

  /**
   * Crea el estado del clip visual exacto de una habilidad, sin loop y con el
   * mismo nombre que usa `setManualClip`. Así el primer montaje real no tiene
   * que asignar el estado durante el casteo.
   */
  prewarmAbility(clip: AbilityClip, terrain?: TerrainId): boolean {
    const resolved = this.ensureAbilityState(clip, terrain) !== null;
    this.ensureCastState(clip, terrain);
    return resolved;
  }

  /** Fuerza el bind del clip visual de una habilidad en esta copia. */
  prewarmAbilityBind(clip: AbilityClip, terrain?: TerrainId): boolean {
    const resolved = this.ensureAbilityState(clip, terrain);
    const cast = this.ensureCastState(clip, terrain);
    if (cast) this.prewarmCastBindState(cast.state);
    return resolved ? this.prewarmBindState(resolved.state) : false;
  }

  /**
   * Crea el estado de un clip de habilidad si falta. Devuelve el clip resuelto
   * o `null` si el modelo no lo trae ni siquiera por el fallback semántico.
   */
  private ensureAbilityState(
    clip: AbilityClip,
    terrain?: TerrainId
  ): { clip: ModelClip; state: string } | null {
    const visual = resolveAbilityModelClip(this.model, clip, terrain);
    if (!visual) return null;
    const resolved = { clip: visual, state: abilityClipState(visual) };
    this.ensureState(resolved, false);
    return resolved;
  }

  /**
   * Crea el mismo estado de habilidad en la capa superior. Devuelve el clip
   * resuelto o `null` si la especie no tiene capa de casteo o el modelo no
   * trae el clip.
   */
  private ensureCastState(
    clip: AbilityClip,
    terrain?: TerrainId
  ): { clip: ModelClip; state: string } | null {
    const layer = this.castLayer;
    if (!layer || this.model.locomotion !== 'ground') return null;
    const visual = resolveAbilityModelClip(this.model, clip, terrain);
    if (!visual) return null;
    const state = abilityClipState(visual);
    if (!this.castStates.has(state)) {
      // La velocidad de locomoción solo debe avanzar la capa base.
      layer.assignAnimation(state, visual.track, 0, false);
      this.castStates.add(state);
    }
    return { clip: visual, state };
  }

  /** Calienta el bind de un estado de la capa superior sin mostrarlo. */
  private prewarmCastBindState(state: string): boolean {
    const layer = this.castLayer;
    if (!layer || this.castBoundStates.has(state)) return false;
    const previous = layer.activeState;
    if (!previous || previous === state) return false;
    layer.play(state);
    layer.play(previous);
    this.castBoundStates.add(state);
    return true;
  }

  /**
   * Resuelve los bindings de un estado sin llegar a evaluar la pose: se entra y
   * se sale del estado en el mismo tick, antes de que el `AnimComponent`
   * actualice. La copia sigue mostrando el clip actual. PlayCanvas vuelve a
   * crear el `AnimClip` al activarlo, pero reutiliza los targets ya resueltos,
   * que es la parte que se paga en el primer casteo.
   */
  private prewarmBindState(state: string): boolean {
    if (!this.states.has(state) || this.boundStates.has(state)) {
      return false;
    }
    const previous = this.activeState;
    if (!previous || previous === state) return false;

    const time = this.layer.activeStateCurrentTime;
    this.measureAnimation(
      `newpoke:anim-warmup:${this.profileId}:${state}`,
      () => {
        // `layer.play` usa `_transitionToState`: descarta el clip anterior en
        // vez de encadenar transiciones, así que la pasada no acumula clips.
        this.layer.play(state);
        this.layer.play(previous);
      }
    );
    this.layer.activeStateCurrentTime = time;
    // El ida y vuelta de estados deja el clip visitado en el evaluador y el
    // motor escribe ceros en las propiedades que el clip visible no anima
    // (Greninja acababa con toda la malla colapsada). `update()` repone esas
    // propiedades antes de cada render.
    this.prewarmPoseRestore = true;
    this.boundStates.add(state);
    return true;
  }

  /** Ejecuta `action` dejando una medida en el perfil si el diagnóstico está activo. */
  private measureAnimation<T>(label: string, action: () => T): T {
    if (!CONFIG.debug.animationWarmupMarks) return action();
    performance.mark(`${label}:start`);
    const result = action();
    performance.mark(`${label}:end`);
    performance.measure(label, `${label}:start`, `${label}:end`);
    return result;
  }

  /** Cambia de estado midiendo la primera activación real de cada clip. */
  private transition(state: string, seconds: number): void {
    if (!CONFIG.debug.animationWarmupMarks || this.measuredStates.has(state)) {
      this.layer.transition(state, seconds);
      return;
    }
    this.measuredStates.add(state);
    this.measureAnimation(
      `newpoke:anim-first:${this.profileId}:${state}`,
      () => this.layer.transition(state, seconds)
    );
  }

  /** El modelo 3D no necesita simular el avance del frame sobre el suelo. */
  get motionX(): number {
    return 0;
  }

  get motionZ(): number {
    return 0;
  }

  /**
   * Altura visible de la pose de reposo sobre la raíz del actor. Es la que usan
   * la barra de vida y la inmersión en agua; sale de la caja horneada en el GLB.
   */
  get bodyTop(): number {
    return this.bodyTopValue;
  }

  /** Altura del apoyo que pide el clip; sin `groundMinY`, la de espera. */
  private alignForClip(clip: ModelClip | null): number {
    const groundMinY = clip?.groundMinY;
    return groundMinY === undefined
      ? this.baseAlignY
      : -groundMinY * this.model.scale;
  }

  /**
   * Fija la altura de apoyo del clip. `seconds` debe coincidir con la mezcla
   * del `AnimComponent`: así la altura y la pose se mueven a la vez.
   */
  private setAlignTarget(target: number, seconds: number): void {
    if (target === this.alignTargetY && seconds === this.alignDuration) {
      return;
    }
    this.alignFromY = this.alignY;
    this.alignTargetY = target;
    this.alignElapsed = 0;
    this.alignDuration = Math.max(0, seconds);
    if (this.alignDuration === 0) {
      this.alignY = target;
      this.align.setLocalPosition(0, target, 0);
    }
  }

  /** Avanza la interpolación del apoyo; termina al agotar su duración. */
  private stepAlign(dt: number): void {
    if (this.alignY === this.alignTargetY) return;
    this.alignElapsed = Math.min(
      this.alignDuration,
      this.alignElapsed + dt
    );
    const t =
      this.alignDuration > 0 ? this.alignElapsed / this.alignDuration : 1;
    this.alignY =
      t >= 1
        ? this.alignTargetY
        : this.alignFromY + (this.alignTargetY - this.alignFromY) * t;
    this.align.setLocalPosition(0, this.alignY, 0);
  }

  setVisible(visible: boolean): void {
    if (this.visible === visible) return;
    this.visible = visible;
    this.root.enabled = visible;
    // Las mallas ocultas no pueden quedarse en la capa de contorno: el
    // `OutlineRenderer` guarda sus propias instancias al margen del componente.
    this.syncOutline();
    // Un cuerpo oculto por la niebla no se dibuja, pero el `AnimComponent`
    // seguiría evaluando su esqueleto cada frame. Se para hasta que vuelva.
    this.refreshAnimationPlayback();
  }

  /**
   * Mantiene la entidad en el contorno del viewport solo mientras se dibuja.
   * Al ocultarla se retira de la capa interna; al volver a mostrarla se
   * registra otra vez con el mismo color.
   */
  private syncOutline(): void {
    const outline = this.outline;
    const color = this.outlineColor;
    const wanted = this.visible && outline !== null && color !== null;
    if (wanted === this.outlined) return;

    if (wanted && outline && color) {
      this.outlined = true;
      outline.add(this.root, color);
      return;
    }
    if (this.outlined) {
      this.outlined = false;
      outline?.remove(this.root);
    }
  }

  setLayer(layerId: number): void {
    this.layerId = layerId;
    this.configureRenders();
  }

  setFacing(yaw: number): void {
    this.facing = yaw;
  }

  setPlayback(rate: number): void {
    const clamped = Math.max(0.05, rate);
    if (this.playback === clamped) return;
    this.playback = clamped;
    if (!this.manual) this.syncAnimSpeed();
  }

  /**
   * Velocidad real del clip activo: el playback de la simulación multiplicado
   * por el `speed` del catálogo. Así walk/run ajustan su ritmo sin que la
   * simulación tenga que conocer el clip concreto, y `faint` conserva el suyo.
   */
  private effectivePlayback(): number {
    return this.playback * (this.activeClip?.speed ?? 1);
  }

  /** Escribe la velocidad del `AnimComponent` solo cuando cambia. */
  private syncAnimSpeed(): void {
    this.setAnimSpeed(this.effectivePlayback());
  }

  private setAnimSpeed(speed: number): void {
    if (speed === this.appliedAnimSpeed) return;
    this.appliedAnimSpeed = speed;
    this.anim.speed = speed;
  }

  /**
   * Pide el gris del KO (0 = color, 1 = escala de grises). La caída se
   * interpola en `update()`, así que se puede llamar cada frame: repetir el
   * mismo objetivo no hace trabajo. Al revivir se recupera el color de golpe,
   * para que el Pokémon reaparezca vivo y sin un frame gris.
   */
  setDesaturation(target: number): void {
    if (this.desaturation.request(target)) this.applyDesaturation();
  }

  private applyDesaturation(): void {
    for (const instance of this.meshInstances) {
      instance.setParameter('uDesaturate', this.desaturation.value);
    }
  }

  /** Elige el clip y lo reproduce desde el principio. */
  play(name: BaseAnimation, restart = false, terrain?: TerrainId): void {
    this.exitMovingCast();
    this.applyBaseAnimation(name, restart, terrain);
  }

  /** Cambia la capa base sin tocar la capa de casteo. */
  private applyBaseAnimation(
    name: BaseAnimation,
    restart = false,
    terrain?: TerrainId
  ): void {
    const resolved = resolveModelClip(this.model, name, terrain);
    if (!resolved) return;
    this.manual = false;
    if (this.activeState === resolved.state && !restart) return;

    this.ensureState(resolved, true);
    this.animation = resolved.animation;
    this.activeState = resolved.state;
    this.activeClip = resolved.clip;
    this.activeTerrain = terrain;
    this.setAlignTarget(
      this.alignForClip(resolved.clip),
      restart ? 0 : TRANSITION_SECONDS
    );
    this.clipDurationSeconds = resolved.clip.track.duration;
    this.loop = true;
    this.syncAnimSpeed();
    this.anim.playing = true;
    this.setAnimationLod(false);
    // Si se llegó aquí, la animación es distinta o se pidió reinicio: siempre
    // hay que cambiar de estado, aunque el clip ya estuviera asignado.
    this.transition(resolved.state, restart ? 0 : TRANSITION_SECONDS);
  }

  /** Cambia la capa base a un clip generado (strafe/backwalk). */
  private applyBaseClip(clip: ModelClip, state: string): void {
    this.manual = false;
    if (this.activeState === state) return;
    this.ensureState({ clip, state }, true);
    this.animation = null;
    this.activeState = state;
    this.activeClip = clip;
    this.activeTerrain = undefined;
    this.setAlignTarget(this.alignForClip(clip), TRANSITION_SECONDS);
    this.clipDurationSeconds = clip.track.duration;
    this.loop = true;
    this.syncAnimSpeed();
    this.anim.playing = true;
    this.setAnimationLod(false);
    this.transition(state, TRANSITION_SECONDS);
  }

  /**
   * Activa o desactiva la repetición. PlayCanvas guarda el bucle por estado, así
   * que reasignarlo solo cuando cambia evita reconstruir el grafo cada frame.
   */
  setLoop(loop: boolean): void {
    if (this.loop === loop) return;
    this.loop = loop;
    if (!this.animation) return;
    const resolved = resolveModelClip(
      this.model,
      this.animation,
      this.activeTerrain
    );
    if (resolved) this.ensureState(resolved, loop);
  }

  /**
   * Casteo con locomoción: la capa base reproduce `walk`/`run` y la capa
   * superior mantiene el clip del casteo. Devuelve `false` si la especie no
   * tiene capa de casteo (sin columna, airborne o modelo sin el clip).
   */
  setMovingCast(
    clip: AbilityClip,
    time: number,
    terrain: TerrainId | undefined,
    baseAnimation: BaseAnimation,
    playback: number,
    baseClipName?: string,
    castWeight?: number
  ): boolean {
    if (!this.castLayer || this.model.locomotion !== 'ground') return false;
    const preferred =
      baseClipName === undefined
        ? undefined
        : this.model.clipsByName[baseClipName];
    if (baseClipName !== undefined && !preferred) return false;
    const cast = this.ensureCastState(clip, terrain);
    if (!cast) return false;

    const changed = !this.movingCast || this.castState !== cast.state;
    if (preferred && baseClipName !== undefined) {
      this.applyBaseClip(preferred, castBaseState(baseClipName));
    } else {
      if (!resolveModelClip(this.model, baseAnimation, terrain)) return false;
      this.applyBaseAnimation(baseAnimation, false, terrain);
    }
    this.movingCast = true;
    this.castClip = cast.clip;
    this.castState = cast.state;
    this.setPlayback(playback);
    this.castLayer.playing = true;
    if (changed) {
      this.castLayer.play(cast.state);
      // Cancela también una salida pendiente si el montaje controla el peso.
      this.castLayer.blendToWeight(1, castWeight === undefined ? TRANSITION_SECONDS : 0);
    }
    if (castWeight !== undefined && this.castLayer.weight !== castWeight) {
      this.castLayer.weight = castWeight;
    }
    const duration = cast.clip.track.duration;
    this.castLayer.activeStateCurrentTime =
      duration > 0
        ? Math.min(Math.max(time, 0), duration - 1e-5)
        : 0;
    return true;
  }

  /** Apaga la capa superior y deja que la base vuelva a mandar. */
  private exitMovingCast(): void {
    if (!this.movingCast) return;
    this.movingCast = false;
    this.castClip = null;
    this.castState = null;
    this.castLayer?.blendToWeight(0, TRANSITION_SECONDS);
  }

  /**
   * Fija un tiempo exacto del clip visual de un montaje. El compilador entrega
   * una fracción real del clip, no un frame del manifiesto.
   */
  setManualClip(clip: AbilityClip, time: number, terrain?: TerrainId): void {
    this.exitMovingCast();
    const visual = resolveAbilityModelClip(this.model, clip, terrain);
    if (!visual) return;

    const state = abilityClipState(visual);
    const changed = this.activeState !== state;
    if (changed || !this.manual) {
      this.ensureState({ clip: visual, state }, false);
      this.activeState = state;
      this.activeClip = visual;
      this.activeTerrain = terrain;
      this.clipDurationSeconds = visual.track.duration;
      this.loop = false;
      this.anim.playing = true;
      this.setAnimationLod(false);
      this.transition(state, 0);
    }

    this.manual = true;
    this.setAlignTarget(this.alignForClip(null), 0);
    this.setAnimSpeed(1);
    const duration = this.clipDurationSeconds;
    this.layer.activeStateCurrentTime =
      duration > 0
        ? Math.min(Math.max(time, 0), duration - 1e-5)
        : 0;
  }

  /** Vuelve al reloj automático (idle, walk, hurt...). */
  clearManual(): void {
    this.exitMovingCast();
    this.manual = false;
  }

  update(
    dt: number,
    focusPosition?: pc.Vec3,
    inView = true
  ): void {
    if (!this.root.enabled) return;

    // El motor evalúa las copias a frecuencia completa antes de este `update`;
    // las de LOD solo cuando el reloj manual avanza. Se guarda el estado de
    // entrada porque `updateAnimationLod` puede activar o desactivar el LOD en
    // este mismo frame.
    const lodWasActive = this.animationLodActive;

    this.animationWarmupFrames = Math.min(
      4,
      this.animationWarmupFrames + 1
    );
    this.updateViewState(inView);

    // La orientación es continua: el modelo no necesita elegir fila de 8
    // direcciones. Solo se escribe cuando cambia para no ensuciar el grafo.
    const yaw = this.facing * RAD + this.model.yawOffset * RAD;
    if (yaw !== this.appliedYaw) {
      this.appliedYaw = yaw;
      this.pivot.setLocalEulerAngles(0, yaw, 0);
    }
    this.stepAlign(dt);

    // Root motion fuera: las animaciones pueden desplazar el hueso `origin`
    // varios metros (Onix, Gyarados, ataques), y ese avance se acumulaba sobre
    // la posición real del jugador.
    this.resetRootMotion();

    let lodEvaluated = false;
    if (!this.manual) {
      this.syncAnimSpeed();
      // Un cuerpo fuera de cámara no avanza: al volver se pone al día de golpe.
      if (!this.animationPaused) {
        lodEvaluated = this.updateAnimationLod(dt, focusPosition ?? null);
      }
    } else {
      this.setAnimationLod(false);
    }

    // `updateAnimationLod` y la puesta al día de un cuerpo pausado evalúan el
    // clip con `anim.update()` dentro de este mismo `update()`, es decir,
    // después del primer reset. Hay que volver a fijar el hueso o el render
    // alternaría entre la posición de root motion del clip y la de bind: eso
    // se veía como un segundo cuerpo desplazado en aliados y rivales.
    if (lodEvaluated) this.resetRootMotion();

    // Los clips que pasaron por el precalentado dejan destinos a cero en el
    // evaluador. Se reponen las propiedades que el clip visible no escribe
    // justo después de una evaluación, nunca en los frames intermedios del
    // LOD: ahí el motor no ha tocado el esqueleto y reponer el bind plegaba
    // las extremidades del Pokémon entre actualizaciones (se veía vibrar).
    const evaluated =
      lodEvaluated || (!lodWasActive && !this.animationPaused);
    if (evaluated) {
      // La pose puede haber cambiado: la próxima vez que se dibuje esta copia
      // habrá que recalcular su paleta de piel.
      for (const skin of this.skinnedInstances) skin._newpokeNeedsPose = true;
    }
    if (this.prewarmPoseRestore && evaluated) {
      this.restorePrewarmPose();
    }

    // Pausa la capa de casteo cuando ya ha terminado de mezclarse fuera.
    if (
      this.castLayer &&
      !this.movingCast &&
      this.castLayer.playing &&
      this.castLayer.weight <= 0.001
    ) {
      this.castLayer.playing = false;
    }

    if (this.desaturation.step(dt)) this.applyDesaturation();
  }

  /**
   * Deja el hueso de root motion en su posición de bind. Los clips pueden
   * desplazarlo varios metros, pero la posición del actor la manda la
   * simulación: el modelo no debe sumar ese avance.
   */
  private resetRootMotion(): void {
    const node = this.rootMotionNode;
    const base = this.rootMotionBase;
    if (!node || !base) return;
    const current = node.getLocalPosition();
    if (
      current.x === base.x &&
      current.y === base.y &&
      current.z === base.z
    ) {
      return;
    }
    node.setLocalPosition(base);
  }

  /**
   * LOD de animación: fuera del radio de detalle se para el reloj automático
   * del `AnimComponent` y se avanza a mano cada `interval` segundos. El cuerpo
   * y su contorno se siguen dibujando igual; solo cambia la frecuencia con la
   * que se recalcula el esqueleto. Con varias copias por viewport se nota
   * sobre todo en el `animUpdate` de CPU y en la subida de matrices de skin.
   *
   * El cuerpo del jugador de la vista se queda a frecuencia completa; el resto
   * de copias baja a 30 Hz cerca del foco y a 20 Hz lejos.
   *
   * Devuelve `true` si en este frame se ha evaluado el clip a mano.
   */
  private updateAnimationLod(
    dt: number,
    focus: pc.Vec3 | null
  ): boolean {
    const settings = CONFIG.performance.animationLod;
    if (
      !settings.enabled ||
      !focus ||
      this.fullRateAnimation ||
      this.animationWarmupFrames < 3
    ) {
      this.setAnimationLod(false);
      return false;
    }
    const position = this.root.getPosition();
    const dx = position.x - focus.x;
    const dz = position.z - focus.z;
    const near = dx * dx + dz * dz <= settings.distance * settings.distance;
    const baseInterval = near ? settings.nearInterval : settings.interval;
    const interval = Math.max(
      settings.minInterval,
      baseInterval * this.animationLodScale
    );

    if (!this.animationLodActive) {
      this.setAnimationLod(true);
    }

    this.animationLodAccumulator += dt;
    if (this.animationLodAccumulator < interval) return false;
    const elapsed = this.animationLodAccumulator;
    this.animationLodAccumulator = 0;
    this.anim.update(elapsed);
    return true;
  }

  /**
   * Histéresis de 3 frames para el frustum: un cuerpo que roza el borde de la
   * cámara no debe congelarse por un frame suelto.
   */
  private updateViewState(inView: boolean): void {
    if (inView) {
      this.outOfView = false;
      this.outOfViewFrames = 0;
    } else if (!this.outOfView) {
      this.outOfViewFrames += 1;
      if (this.outOfViewFrames >= 3) this.outOfView = true;
    }
    this.refreshAnimationPlayback();
  }

  /**
   * Para o reanuda el reloj del `AnimComponent` según visibilidad. Al reanudar
   * avanza el tiempo acumulado de una sola vez para que la pose sea la actual,
   * sin evaluar el esqueleto en cada frame oculto.
   */
  private refreshAnimationPlayback(): void {
    const shouldPause = !this.visible || (this.outOfView && !this.manual);
    if (shouldPause) {
      if (!this.animationPaused) {
        this.animationPaused = true;
        this.pausedAtMs = performance.now();
      }
      this.anim.playing = false;
      return;
    }
    if (this.animationPaused) {
      this.animationPaused = false;
      const elapsed = (performance.now() - this.pausedAtMs) / 1000;
      if (elapsed > 0) {
        this.anim.update(elapsed);
        for (const skin of this.skinnedInstances) skin._newpokeNeedsPose = true;
      }
      // Un clip manual no hace bucle y `update()` puede dejarlo en pausa; el
      // siguiente `setManualClip` vuelve a fijar el tiempo, pero el controlador
      // tiene que seguir reproduciendo.
      if (this.manual) this.layer.playing = true;
    }
    this.anim.playing = !this.animationLodActive;
  }

  private setAnimationLod(active: boolean): void {
    if (this.animationLodActive === active) return;
    this.animationLodActive = active;
    this.animationLodAccumulator = 0;
    this.refreshAnimationPlayback();
  }

  destroy(): void {
    if (this.outlined) this.outline?.remove(this.root);
    this.outlined = false;
    this.root.destroy();
  }
}
