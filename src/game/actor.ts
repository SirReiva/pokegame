import * as pc from 'playcanvas';
import type { ActorAsset } from './actorAsset';
import { CONFIG } from './config';
import { HitboxDebug } from './hitboxDebug';
import { PlayerMarker } from './marker';
import type { AbilityClip } from './core/animationScript';
import type { TerrainId } from './core/terrain';
import type { ActorShadowSlot } from './render/actorShadows';
import { ModelBillboard } from './render/modelBillboard';
import type { TeamOutline } from './render/teamOutline';
import type { BaseAnimation } from './types';

export interface ActorTransform {
  x: number;
  z: number;
}

/** Altura base del billboard y de la sombra sobre el suelo. */
const BILLBOARD_BASE_Y = 0.04;
const SHADOW_BASE_Y = 0.05;
/** Separación del anillo sobre la superficie cuando el actor está en el agua. */
const WATER_MARKER_LIFT = 0.015;
/** Hundimiento a partir del cual el anillo ya flota del todo en la superficie. */
const MARKER_FLOAT_SINK = 0.12;
/** Punto reutilizado para consultar el frustum sin asignar por copia. */
const VIEW_POINT = new pc.Vec3();
/** Alturas relativas del cuerpo que se prueban al consultar el frustum. */
const VIEW_FRACTIONS = [0.1, 0.5, 0.9] as const;

/**
 * Todo lo que necesita una copia de un Pokémon del mundo. Va como objeto porque
 * la lista de banderas (anillo, silueta, contorno, capas diferidas) ya era
 * demasiado larga para pasarla por posición sin equivocarse.
 */
export interface ActorOptions {
  app: pc.AppBase;
  asset: ActorAsset;
  position: ActorTransform;
  facing: number;
  /**
   * Ranura del lote de sombras del viewport. La sombra no crea entidad ni
   * material propios: todas las copias de una vista comparten un draw call.
   */
  shadow?: ActorShadowSlot | null;
  /** Anillo de rumbo; solo lo lleva el jugador de esa vista. */
  withMarker?: boolean;
  /** Silueta que asoma tras los obstáculos; solo la copia del dueño. */
  silhouette?: boolean;
  accent?: readonly [number, number, number];
  /** Contorno de equipo; lo llevan las copias que no controla el jugador. */
  withOutline?: boolean;
  /** Contorno del viewport al que pertenece esta copia. */
  outline?: TeamOutline | null;
  hitRadius?: number;
  deferLayers?: boolean;
  /**
   * Mantiene la animación a frecuencia completa. Solo la copia del Pokémon que
   * controla el jugador de esa vista lo activa; el resto usa el LOD.
   */
  fullRateAnimation?: boolean;
  /** Multiplica los intervalos del LOD de animación en partidas con muchas vistas. */
  animationLodScale?: number;
}

/**
 * Un Pokémon del mundo: modelo 3D + sombra de contacto.
 * El movimiento lo decide quien lo posee (jugador o NPC).
 */
export class Actor {
  readonly billboard: ModelBillboard;
  private readonly app: pc.AppBase;
  /** Ranura compartida de sombra; `null` si el actor no la lleva. */
  private readonly shadow: ActorShadowSlot | null;
  private readonly shadowDiameter: number;
  /** Altura de mundo cacheada; evita pedir la posición al nodo cada frame. */
  private barAnchorYValue = 0;
  /** Anillo de rumbo; solo lo lleva el jugador. */
  private readonly marker: PlayerMarker | null;
  /** Círculo de depuración del hurtbox; solo con `CONFIG.debug.showHitboxes`. */
  private hitboxDebug: HitboxDebug | null = null;
  private hitboxDebugEnabled = false;
  private layerId: number | null = null;
  private readonly hitRadius: number;
  readonly asset: ActorAsset;
  /** Rumbo de reposo; los NPC vuelven a él cuando el jugador se aleja. */
  readonly homeFacing: number;
  facing = 0;
  readonly position: ActorTransform;

  private sink = 0;
  private surfaceHeight = 0;
  private visible = true;
  private readonly markerBaseHeight = CONFIG.player.markerHeight;
  /** Última transformación aplicada; evita ensuciar el grafo sin cambios. */
  private appliedX = Number.NaN;
  private appliedZ = Number.NaN;
  private appliedY = Number.NaN;
  private appliedSurface = Number.NaN;
  private appliedMotionX = Number.NaN;
  private appliedMotionZ = Number.NaN;

  constructor(options: ActorOptions) {
    const { app, asset } = options;
    this.app = app;
    this.asset = asset;
    this.hitRadius = options.hitRadius ?? 0;
    this.position = { ...options.position };
    this.facing = options.facing;
    this.homeFacing = options.facing;
    this.shadow = options.shadow ?? null;

    // La sombra de contacto se ajusta a la huella del modelo: Onix o Gyarados
    // ocupan mucho más suelo que su altura.
    this.shadowDiameter = Math.max(0.45, Math.min(2.4, asset.width * 0.55));

    const accent = options.accent ?? [255, 224, 102];
    this.billboard = new ModelBillboard(app, asset, {
      silhouette: options.silhouette === true,
      silhouetteColor: accent,
      outline: options.outline ?? null,
      outlineColor: options.withOutline ? accent : null,
      deferLayers: options.deferLayers === true,
      fullRateAnimation: options.fullRateAnimation,
      animationLodScale: options.animationLodScale
    });
    this.billboard.setFacing(options.facing);

    this.marker = options.withMarker
      ? new PlayerMarker(
          app,
          CONFIG.player.markerDiameter,
          CONFIG.player.markerHeight,
          CONFIG.player.markerOpacity,
          accent
        )
      : null;
    this.marker?.setFacing(options.facing);

    this.setHitboxDebug(CONFIG.debug.showHitboxes);

    this.setPosition(this.position.x, this.position.z);
  }

  setPosition(x: number, z: number): void {
    this.position.x = x;
    this.position.z = z;
    this.applyPosition();
  }

  /**
   * Sumerge al actor una fracción de su altura visible. El cuerpo baja para
   * que la lámina de agua le cubra las piernas; la sombra de contacto se oculta
   * bajo el agua y el anillo de rumbo sube a la superficie, de modo que el
   * jugador sigue viendo hacia dónde mira.
   *
   * Usar una fracción (y no una altura fija) mantiene la misma sensación en
   * Pokémon altos y bajos, porque no todos miden los mismos píxeles.
   */
  setSubmerge(fraction: number, surfaceHeight: number): void {
    this.surfaceHeight = surfaceHeight;
    this.sink = this.sinkFor(fraction);
    this.applyPosition();
  }

  /**
   * Mueve y sumerge al actor en una sola pasada. Las copias del splitscreen se
   * actualizan cada frame; separar posición y hundimiento llamaba dos veces a
   * `applyPosition()` y duplicaba los `setPosition` de billboard, sombra, anillo
   * y hurtbox.
   */
  setPositionAndSubmerge(
    x: number,
    z: number,
    fraction: number,
    surfaceHeight: number
  ): void {
    this.position.x = x;
    this.position.z = z;
    this.surfaceHeight = surfaceHeight;
    this.sink = this.sinkFor(fraction);
    this.applyPosition();
  }

  /**
   * Hundimiento en unidades de mundo. La fracción se mide sobre la altura
   * visible, pero el modelo puede escalarla (Onix): su altura incluye la
   * cabeza erguida y, sin el ajuste, el cuerpo entero desaparecía bajo la
   * lámina de un charco.
   */
  private sinkFor(fraction: number): number {
    const depth =
      fraction * this.asset.model.submergeScale * this.visibleHeight;
    return Math.max(0, depth - this.surfaceHeight);
  }

  /**
   * `true` si alguna parte del cuerpo cae dentro del frustum de la cámara. Se
   * prueban tres alturas para no congelar un modelo que asoma por un borde.
   */
  inCameraView(camera: {
    containsPoint(point: pc.Vec3): boolean;
  }): boolean {
    const position = this.billboard.root.getPosition();
    const height = Math.max(0.6, this.billboard.bodyTop);
    for (const fraction of VIEW_FRACTIONS) {
      if (
        camera.containsPoint(
          VIEW_POINT.set(
            position.x,
            position.y + height * fraction,
            position.z
          )
        )
      ) {
        return true;
      }
    }
    return false;
  }

  /**
   * Altura del cuerpo visible sobre el suelo. Se mide de la pose de idle, no
   * del bind pose; escala cuánto se hunde el cuerpo en el agua.
   */
  private get visibleHeight(): number {
    return BILLBOARD_BASE_Y + this.billboard.bodyTop;
  }

  /** Altura local sobre la raíz del modelo donde apoya la barra de vida. */
  private get barAnchorOffset(): number {
    return this.billboard.bodyTop + 0.18;
  }

  private applyPosition(): void {
    const x = this.position.x;
    const z = this.position.z;
    const y = BILLBOARD_BASE_Y - this.sink;
    const motionX = this.billboard.motionX;
    const motionZ = this.billboard.motionZ;
    if (
      x === this.appliedX &&
      z === this.appliedZ &&
      y === this.appliedY &&
      this.surfaceHeight === this.appliedSurface &&
      motionX === this.appliedMotionX &&
      motionZ === this.appliedMotionZ
    ) {
      return;
    }
    this.appliedX = x;
    this.appliedZ = z;
    this.appliedY = y;
    this.appliedSurface = this.surfaceHeight;
    this.appliedMotionX = motionX;
    this.appliedMotionZ = motionZ;
    this.billboard.root.setPosition(x, y, z);
    this.updateShadow();
    this.barAnchorYValue = y + this.barAnchorOffset;

    if (this.marker) {
      // Transición suave para que el anillo no salte al entrar o salir del agua.
      const float = Math.min(1, this.sink / MARKER_FLOAT_SINK);
      const rest = this.markerBaseHeight;
      const surface = this.surfaceHeight + WATER_MARKER_LIFT;
      this.marker.setHeight(rest + (surface - rest) * float);
      this.marker.setPosition(this.position.x, this.position.z);
    }
    this.hitboxDebug?.setPosition(this.position.x, this.position.z);
  }

  /**
   * La sombra sigue el avance visual del frame (ataques, cargas, dash...). El
   * billboard desplaza el plano hacia la cámara para convertir el movimiento
   * vertical del arte en un envite sobre el suelo; la sombra debe acompañarlo.
   */
  private updateShadow(): void {
    this.shadow?.setShadow(
      this.position.x + this.billboard.motionX,
      SHADOW_BASE_Y - this.sink,
      this.position.z + this.billboard.motionZ,
      this.shadowDiameter,
      this.visible && this.sink <= 0.001
    );
  }

  /**
   * Orienta el cuerpo y la flecha del suelo. `markerYaw` permite que la flecha
   * muestre una dirección distinta de la mirada, como el apuntado del stick
   * derecho; por defecto acompaña al cuerpo.
   */
  setFacing(yaw: number, markerYaw = yaw): void {
    this.facing = yaw;
    this.billboard.setFacing(yaw);
    this.marker?.setFacing(markerYaw);
  }

  play(name: BaseAnimation, restart = false, terrain?: TerrainId): void {
    this.billboard.play(name, restart, terrain);
  }

  setPlayback(rate: number): void {
    this.billboard.setPlayback(rate);
  }

  /** Fija un tiempo exacto del clip visual de un montaje. */
  setManualClip(clip: AbilityClip, time: number, terrain?: TerrainId): void {
    this.billboard.setManualClip(clip, time, terrain);
  }

  /**
   * Casteo con locomoción: mantiene el clip del casteo en la capa superior y
   * `walk`/`run` en la base. Devuelve `false` si la especie no lo admite.
   */
  setMovingCast(
    clip: AbilityClip,
    time: number,
    terrain: TerrainId | undefined,
    animation: BaseAnimation,
    playback: number,
    baseClipName?: string,
    castWeight?: number
  ): boolean {
    return this.billboard.setMovingCast(
      clip,
      time,
      terrain,
      animation,
      playback,
      baseClipName,
      castWeight
    );
  }

  /** Vuelve al reloj automático de idle/walk/hurt. */
  clearManual(): void {
    this.billboard.clearManual();
  }

  setLoop(loop: boolean): void {
    this.billboard.setLoop(loop);
  }

  /** Gris del KO (0 = color, 1 = escala de grises); el billboard lo interpola. */
  setDesaturation(value: number): void {
    this.billboard.setDesaturation(value);
  }

  /**
   * Crea el estado de animación concreto si falta. Devuelve `true` si ha tenido
   * que crearlo.
   */
  prewarmStep(
    animation: BaseAnimation,
    loop = true,
    terrain?: TerrainId
  ): boolean {
    return this.billboard.prewarmStep(animation, loop, terrain);
  }

  /**
   * Fuerza el bind del clip en esta copia sin cambiar la pose visible.
   * Devuelve `true` si el estado existía y se ha calentado.
   */
  prewarmBind(animation: BaseAnimation, terrain?: TerrainId): boolean {
    return this.billboard.prewarmBind(animation, terrain);
  }

  /** Crea el estado del clip visual exacto de un montaje. */
  prewarmAbility(clip: AbilityClip, terrain?: TerrainId): boolean {
    return this.billboard.prewarmAbility(clip, terrain);
  }

  /** Fuerza el bind del clip visual exacto de un montaje. */
  prewarmAbilityBind(clip: AbilityClip, terrain?: TerrainId): boolean {
    return this.billboard.prewarmAbilityBind(clip, terrain);
  }

  update(
    dt: number,
    focusPosition?: pc.Vec3,
    inView = true
  ): void {
    this.billboard.update(dt, focusPosition, inView);
    // El billboard acaba de recalcular su avance visual; la sombra lo sigue.
    this.updateShadow();
  }

  setVisible(visible: boolean): void {
    this.visible = visible;
    this.billboard.setVisible(visible);
    this.updateShadow();
    this.marker?.setVisible(visible);
    this.hitboxDebug?.setVisible(visible);
  }

  /**
   * Activa o desactiva el círculo de depuración del hurtbox. Se puede llamar
   * cada frame: solo hace trabajo cuando el estado cambia.
   */
  setHitboxDebug(enabled: boolean): void {
    if (enabled === this.hitboxDebugEnabled) return;
    this.hitboxDebugEnabled = enabled;
    if (!enabled) {
      this.hitboxDebug?.destroy();
      this.hitboxDebug = null;
      return;
    }
    if (this.hitRadius <= 0) return;
    this.hitboxDebug = new HitboxDebug(this.app, this.hitRadius);
    this.hitboxDebug.setPosition(this.position.x, this.position.z);
    this.hitboxDebug.setVisible(this.visible);
    if (this.layerId !== null) this.hitboxDebug.setLayer(this.layerId);
  }

  /** Estado actual, para la histéresis de la niebla de guerra. */
  get isVisible(): boolean {
    return this.visible;
  }

  /**
   * Ranura de sombra de esta copia. Una evolución recrea el actor con otro
   * modelo; reutilizar la ranura evita consumir otra del lote del viewport.
   */
  get shadowSlot(): ActorShadowSlot | null {
    return this.shadow;
  }

  /** Altura de mundo donde apoya la barra de vida de esta copia. */
  get barAnchorY(): number {
    return this.barAnchorYValue;
  }

  /** Capa de render exclusiva del viewport que debe ver esta copia. */
  setLayer(layerId: number): void {
    this.layerId = layerId;
    this.billboard.setLayer(layerId);
    this.marker?.setLayer(layerId);
    this.hitboxDebug?.setLayer(layerId);
  }

  destroy(): void {
    this.billboard.destroy();
    this.marker?.destroy();
    this.hitboxDebug?.destroy();
  }
}
