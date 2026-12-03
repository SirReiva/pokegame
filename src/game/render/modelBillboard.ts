import * as pc from 'playcanvas';
import type { ActorAsset } from '../actorAsset';
import {
  clipDuration,
  frameBoundary,
  frameStart
} from '../animationTimeline';
import { CONFIG, RAD } from '../config';
import { FOG_EXCLUDED_STENCIL } from '../fogStencil';
import { pruneBindConstantClips } from '../modelAnim';
import {
  resolveModelClip,
  type ModelAsset,
  type ModelClip,
  type ModelGrounding,
  type ResolvedModelClip
} from '../model';
import type { TerrainId } from '../core/terrain';
import type { AnimationName } from '../types';
import { applyModelShading, DesaturationState } from './modelShading';
import type { TeamOutline } from './teamOutline';

/** Mezcla al cambiar de animación en reproducción automática. */
const TRANSITION_SECONDS = 0.06;
/** Límites de velocidad para adaptar la duración del clip 3D al timing de gameplay. */
const MIN_ADAPTED_SPEED = 0.2;
const MAX_ADAPTED_SPEED = 4;

/** Identificador de copia para las marcas de rendimiento. */
let NEXT_PROFILE_ID = 0;

/** Transformación local de un nodo en la pose de bind del GLB. */
interface BindPoseEntry {
  readonly node: pc.GraphNode;
  readonly position: pc.Vec3;
  readonly rotation: pc.Quat;
  readonly scale: pc.Vec3;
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
}

/**
 * Cuerpo 3D de un Pokémon para una copia de viewport.
 *
 * El actor sigue pidiendo `play`, `setManualFrame`, `setPlayback` y `update`,
 * pero aquí se traducen a estados del `AnimComponent` de PlayCanvas.
 *
 * Los frames del plan de casteo se convierten a tiempo normalizado del clip 3D
 * equivalente. Así el `HitFrame` del manifiesto sigue mandando en el gameplay
 * aunque el clip del modelo tenga otra duración.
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
  private readonly anim: pc.AnimComponent;
  private readonly layer: pc.AnimComponentLayer;
  /**
   * Hueso raíz del esqueleto (`origin`/`Origin`). Sus clips traen root motion
   * (el personaje avanza dentro de la animación); se fija en su posición de
   * reposo para que solo la simulación mueva al actor.
   */
  private readonly rootMotionNode: pc.GraphNode | null;
  private readonly rootMotionBase: pc.Vec3 | null;

  /** Estado asignado en el grafo de animación y si se creó con loop. */
  private readonly states = new Map<string, { loop: boolean }>();
  /** Animación de gameplay activa (`walk`, `run`, `attack`...). */
  private animation: AnimationName | null = null;
  /** Estado real del grafo; incluye la variante de terreno si la hay. */
  private activeState: string | null = null;
  private activeClip: ModelClip | null = null;
  private activeTerrain: TerrainId | undefined;
  private clipDurationSeconds = 0;
  private timingDurationSeconds = 0;
  private playback = 1;
  private loop = true;
  private manual = false;
  private lastManualFrame = -1;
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
  /** Identificador de esta copia en las marcas de `performance`. */
  private readonly profileId = ++NEXT_PROFILE_ID;
  /** Estados cuyo primer cambio real ya se ha medido (solo diagnóstico). */
  private readonly measuredStates = new Set<string>();
  /** Estados cuyo `AnimClip` ya se ha creado y enlazado en esta copia. */
  private readonly boundStates = new Set<string>();
  /**
   * Pose de bind de todo el esqueleto. `prewarmBind` cambia el estado activo
   * para enlazar un clip y lo devuelve en el mismo tick; el motor puede dejar
   * las propiedades que ese clip anima y el clip de espera no (por ejemplo,
   * `waist_69.localScale` en Greninja) con el valor del clip visitado o a cero.
   * Mientras la copia use ese estado, se reponen esas propiedades en cada frame.
   */
  private readonly bindPose: BindPoseEntry[] = [];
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
    if (grounding) {
      this.align.setLocalPosition(
        0,
        -grounding.minY * this.model.scale,
        0
      );
      this.bodyTopValue = Math.max(
        0,
        (grounding.maxY - grounding.minY) * this.model.scale
      );
    } else {
      this.align.setLocalPosition(0, this.model.offsetY, 0);
      this.bodyTopValue = this.model.bounds.height * this.model.scale;
    }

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
        applyModelShading(instance.material);
        instance.setParameter('uDesaturate', this.desaturation.value);
      }
    }
  }

  /** Asigna un clip al grafo si aún no está o si cambió el modo de bucle. */
  private ensureState(resolved: ResolvedModelClip, loop: boolean): boolean {
    const existing = this.states.get(resolved.state);
    if (existing && existing.loop === loop) return false;

    this.anim.assignAnimation(
      resolved.state,
      resolved.clip.track,
      undefined,
      1,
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
      this.bindPose.push({
        node,
        position: node.getLocalPosition().clone(),
        rotation: node.getLocalRotation().clone(),
        scale: node.getLocalScale().clone()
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
    const animated = this.animatedTargets();
    for (const entry of this.bindPose) {
      const path = entry.node.path;
      if (!animated.has(`${path}\u0001localPosition`)) {
        entry.node.setLocalPosition(entry.position);
      }
      if (!animated.has(`${path}\u0001localRotation`)) {
        entry.node.setLocalRotation(entry.rotation);
      }
      if (!animated.has(`${path}\u0001localScale`)) {
        entry.node.setLocalScale(entry.scale);
      }
    }
    this.resetRootMotion();
  }

  /** Nodos y propiedades que escribe el clip visible, resueltos como el binder. */
  private animatedTargets(): ReadonlySet<string> {
    const state = this.activeState;
    const cached = state ? this.animatedTargetsCache.get(state) : null;
    if (cached) return cached;

    const targets = new Set<string>();
    const clip = this.activeClip;
    if (clip) {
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
          const node =
            this.modelEntity.findByPath(path.entityPath) ??
            (path.entityPath.length > 1
              ? this.modelEntity.findByPath(path.entityPath.slice(1))
              : null);
          if (node) targets.add(`${node.path}\u0001${property}`);
        }
      }
    }
    if (state) this.animatedTargetsCache.set(state, targets);
    return targets;
  }

  /**
   * Crea el estado de una animación concreta. `Game` lo llama por tandas
   * durante la cuenta atrás. `loop` debe ser el modo real de reproducción: los
   * clips de casteo van con reloj manual y por tanto sin loop.
   */
  prewarmStep(
    animation: AnimationName,
    loop = true,
    terrain?: TerrainId
  ): boolean {
    const resolved = resolveModelClip(this.model, animation, terrain);
    if (!resolved) return false;
    return this.ensureState(resolved, loop);
  }

  /**
   * Resuelve los bindings de un estado sin llegar a evaluar la pose: se entra y
   * se sale del estado en el mismo tick, antes de que el `AnimComponent`
   * actualice. La copia sigue mostrando el clip actual. PlayCanvas vuelve a
   * crear el `AnimClip` al activarlo, pero reutiliza los targets ya resueltos,
   * que es la parte que se paga en el primer casteo.
   */
  prewarmBind(animation: AnimationName, terrain?: TerrainId): boolean {
    const resolved = resolveModelClip(this.model, animation, terrain);
    if (
      !resolved ||
      !this.states.has(resolved.state) ||
      this.boundStates.has(resolved.state)
    ) {
      return false;
    }
    const previous = this.activeState;
    if (!previous || previous === resolved.state) return false;

    const time = this.layer.activeStateCurrentTime;
    this.measureAnimation(
      `newpoke:anim-warmup:${this.profileId}:${resolved.state}`,
      () => {
        // `layer.play` usa `_transitionToState`: descarta el clip anterior en
        // vez de encadenar transiciones, así que la pasada no acumula clips.
        this.layer.play(resolved.state);
        this.layer.play(previous);
      }
    );
    this.layer.activeStateCurrentTime = time;
    // El ida y vuelta de estados deja el clip visitado en el evaluador y el
    // motor escribe ceros en las propiedades que el clip visible no anima
    // (Greninja acababa con toda la malla colapsada). `update()` repone esas
    // propiedades antes de cada render.
    this.prewarmPoseRestore = true;
    this.boundStates.add(resolved.state);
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

  get currentAnimation(): AnimationName | null {
    return this.animation;
  }

  get currentFrame(): number {
    if (this.manual && this.lastManualFrame >= 0) return this.lastManualFrame;
    if (!this.animation || this.clipDurationSeconds <= 0) return 0;
    const progress = Math.max(
      0,
      Math.min(1, this.layer.activeStateCurrentTime / this.clipDurationSeconds)
    );
    const timing = this.asset.animations[this.animation];
    const frames = timing?.durations.length ?? 1;
    return Math.min(frames - 1, Math.round(progress * (frames - 1)));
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
    this.playback = Math.max(0.05, rate);
    if (!this.manual) this.anim.speed = this.playback;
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
  play(name: AnimationName, restart = false, terrain?: TerrainId): void {
    const resolved = resolveModelClip(this.model, name, terrain);
    if (!resolved) return;
    this.manual = false;
    this.lastManualFrame = -1;
    if (this.activeState === resolved.state && !restart) return;

    this.ensureState(resolved, true);
    this.animation = resolved.animation;
    this.activeState = resolved.state;
    this.activeClip = resolved.clip;
    this.activeTerrain = terrain;
    this.clipDurationSeconds = resolved.clip.track.duration;
    this.timingDurationSeconds = clipDuration(
      this.asset.animations[resolved.animation] ??
        this.asset.animations.idle
    );
    this.loop = true;
    this.anim.speed = this.playback;
    this.anim.playing = true;
    this.setAnimationLod(false);
    // Si se llegó aquí, la animación es distinta o se pidió reinicio: siempre
    // hay que cambiar de estado, aunque el clip ya estuviera asignado.
    this.transition(resolved.state, restart ? 0 : TRANSITION_SECONDS);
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
   * Fija la pose del plan de casteo. El frame del timing de gameplay se traduce
   * al tiempo normalizado del clip 3D; entre cambios de frame el modelo avanza
   * con su propia velocidad, ajustada para completar el clip en el mismo tiempo
   * que marca el timing.
   */
  setManualFrame(name: AnimationName, frame: number): void {
    const resolved = resolveModelClip(this.model, name);
    if (!resolved) return;

    const changed = this.activeState !== resolved.state;
    if (changed || !this.manual) {
      this.ensureState(resolved, false);
      this.animation = resolved.animation;
      this.activeState = resolved.state;
      this.activeClip = resolved.clip;
      this.activeTerrain = undefined;
      this.clipDurationSeconds = resolved.clip.track.duration;
      this.timingDurationSeconds = clipDuration(
        this.asset.animations[resolved.animation] ??
          this.asset.animations.idle
      );
      this.loop = false;
      this.anim.playing = true;
      this.setAnimationLod(false);
      // `ensureState` puede devolver `false` si el estado ya estaba creado por
      // el precalentado. Aun así hay que cambiar de estado activo: sin esto, un
      // casteo que pasa de `charge` a `run` seguía dibujando la carga.
      this.transition(resolved.state, 0);
      this.lastManualFrame = -1;
    }

    this.manual = true;
    this.anim.speed = this.manualSpeed();

    if (frame !== this.lastManualFrame) {
      this.lastManualFrame = Math.round(frame);
      this.layer.activeStateCurrentTime = this.manualTime(
        resolved.animation,
        this.lastManualFrame
      );
    }
  }

  /** Vuelve al reloj automático (idle, walk, hurt...). */
  clearManual(): void {
    this.manual = false;
    this.lastManualFrame = -1;
  }

  private manualSpeed(): number {
    if (this.timingDurationSeconds <= 0 || this.clipDurationSeconds <= 0) {
      return 1;
    }
    const speed = this.clipDurationSeconds / this.timingDurationSeconds;
    return Math.max(
      MIN_ADAPTED_SPEED,
      Math.min(MAX_ADAPTED_SPEED, speed)
    );
  }

  /** Instante del clip 3D que corresponde al frame del timing de gameplay. */
  private manualTime(animation: AnimationName, frame: number): number {
    const timing =
      this.asset.animations[animation] ??
      this.asset.animations.idle;
    const duration = this.clipDurationSeconds;
    const total = clipDuration(timing);
    if (duration <= 0 || total <= 0) return 0;
    // Punto medio del frame para que la pose se vea durante todo su intervalo.
    const start = frameStart(timing, frame);
    const end = frameBoundary(timing, frame + 1);
    const progress = Math.max(0, Math.min(1, (start + end) / 2 / total));
    return progress * duration;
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
    // direcciones.
    this.pivot.setLocalEulerAngles(
      0,
      this.facing * RAD + this.model.yawOffset * RAD,
      0
    );

    // Root motion fuera: las animaciones pueden desplazar el hueso `origin`
    // varios metros (Onix, Gyarados, ataques), y ese avance se acumulaba sobre
    // la posición real del jugador.
    this.resetRootMotion();

    let lodEvaluated = false;
    if (!this.manual) {
      this.anim.speed = this.playback;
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
    this.resetRootMotion();

    // Los clips que pasaron por el precalentado dejan destinos a cero en el
    // evaluador. Se reponen las propiedades que el clip visible no escribe
    // justo después de una evaluación, nunca en los frames intermedios del
    // LOD: ahí el motor no ha tocado el esqueleto y reponer el bind plegaba
    // las extremidades del Pokémon entre actualizaciones (se veía vibrar).
    if (
      this.prewarmPoseRestore &&
      (lodEvaluated || (!lodWasActive && !this.animationPaused))
    ) {
      this.restorePrewarmPose();
    }

    if (this.desaturation.step(dt)) this.applyDesaturation();
  }

  /**
   * Deja el hueso de root motion en su posición de bind. Los clips pueden
   * desplazarlo varios metros, pero la posición del actor la manda la
   * simulación: el modelo no debe sumar ese avance.
   */
  private resetRootMotion(): void {
    if (this.rootMotionNode && this.rootMotionBase) {
      this.rootMotionNode.setLocalPosition(this.rootMotionBase);
    }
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
    const interval = Math.max(
      settings.minInterval,
      near ? settings.nearInterval : settings.interval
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
      if (elapsed > 0) this.anim.update(elapsed);
      // Un clip manual no hace bucle y `update()` puede dejarlo en pausa; el
      // siguiente `setManualFrame` vuelve a fijar el tiempo, pero el controlador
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
