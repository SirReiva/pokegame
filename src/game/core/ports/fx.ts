/**
 * Puerto de efectos visuales.
 *
 * La simulación y las estrategias de habilidad dependen de estas interfaces,
 * no de `CombatFx`. Así el dominio no importa PlayCanvas y se puede probar con
 * un doble en memoria. Las interfaces desaparecen al compilar: coste 0.
 */

import type {
  AoeStyle,
  BeamStyle,
  GrappleStyle,
  ImpactStyle,
  ProjectileStyle
} from '../abilities/styles';
import type { Team } from '../team';
import type { Collider } from '../world';

export interface EffectHandle {
  setPosition(x: number, z: number): void;
  update(dt: number): void;
  destroy(): void;
}

/** Cuerda persistente del gancho: une al lanzador con el proyectil. */
export interface GrappleLinkHandle extends FxHandle {
  setEndpoints(x1: number, z1: number, x2: number, z2: number): void;
}

/** Handle mínimo de un efecto activo: solo permite cancelarlo antes de tiempo. */
export interface FxHandle {
  destroy(): void;
}

/** Barrera persistente que puede seguir al lanzador y girar con él. */
export interface BarrierFxHandle extends FxHandle {
  setTransform(x: number, z: number, dirX: number, dirZ: number): void;
  /** Fracción de resistencia restante (0-1), para el borde superior. */
  setHealth(fraction: number): void;
}

/**
 * Fuente de colliders de recorte. Un array fijo sirve para obstáculos
 * estáticos; una función se reevalúa mientras vive el efecto para seguir a las
 * barreras que se mueven con su lanzador.
 */
export type AoeSightSource =
  | readonly Collider[]
  | (() => readonly Collider[]);

/** Handle de un área visual que puede seguir a un centro móvil. */
export interface AoeFxHandle extends FxHandle {
  /** Recoloca el centro del área sin reiniciar su animación. */
  setCenter(x: number, z: number): void;
  /**
   * Gira un área con forma de cono alrededor de su vértice. Solo lo implementan
   * los conos; los círculos lo omiten.
   */
  setDirection?(dirX: number, dirZ: number): void;
  /**
   * Ajusta la longitud de un efecto de cono. Se usa para que el VFX siga al
   * telegraph cuando este se recorta contra colliders.
   */
  setReach?(reach: number): void;
  /**
   * Reemplaza los colliders de recorte sin recrear el efecto. Permite que un
   * área ya lanzada se recorte cuando aparece o desaparece una barrera.
   */
  setColliders?(colliders: readonly Collider[]): void;
}

/** Marca de área activa; se puede cancelar antes de que termine el retardo. */
export interface TelegraphHandle {
  destroy(): void;
  /**
   * Recoloca la marca si el área asociada se mueve. Solo lo implementan las
   * marcas de área; los carriles de haz no se desplazan.
   */
  setCenter?(x: number, z: number): void;
  /** Gira una marca de cono alrededor de su vértice. */
  setDirection?(dirX: number, dirZ: number): void;
  /**
   * Recoloca un carril de haz sin reiniciar su animación. Los haces que siguen
   * al lanzador durante la carga actualizan origen y extremo con este método.
   */
  setSegment?(x1: number, z1: number, x2: number, z2: number): void;
  /**
   * Ajusta la longitud visible de un cono sin recrear la malla. Se usa para
   * recortarlo contra colliders cuando el lanzador se mueve o gira.
   */
  setReach?(reach: number): void;
  /** Recolorea el aro sin recrear la malla ni sus materiales. */
  setColor?(color: readonly [number, number, number]): void;
}

/** Lanzador de una marca de área o de haz. */
export interface TelegraphOwner {
  /** Plaza del jugador que lanzó la habilidad. */
  slot: number;
  /** Equipo del lanzador. */
  team: Team;
}

/**
 * Capas de render de las vistas que deben dibujar un efecto en `(x, z)`.
 * Devuelve un array vacío si ninguna vista lo ve.
 */
export type FxLayerResolver = (
  x: number,
  z: number,
  ignoreTerrainConcealment?: boolean,
  owner?: TelegraphOwner
) => readonly number[];

/**
 * Servicios de VFX que consumen los ejecutores, los efectos compuestos y los
 * callbacks de área. `CombatFx` lo implementa estructuralmente.
 */
export interface CombatFxPort {
  spawnHeal(
    x: number,
    z: number,
    color: readonly [number, number, number],
    radius: number
  ): void;
  spawnProjectile(
    x: number,
    z: number,
    color: readonly [number, number, number],
    radius: number,
    style: ProjectileStyle,
    dirX: number,
    dirZ: number
  ): EffectHandle;
  /** Cuerda o cadena que sigue al gancho desde el lanzador. */
  spawnGrappleLink(
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    color: readonly [number, number, number],
    style: GrappleStyle
  ): GrappleLinkHandle;
  spawnMelee(
    x: number,
    z: number,
    yaw: number,
    range: number,
    halfAngleDeg: number,
    color: readonly [number, number, number],
    style?: ImpactStyle,
    markerColor?: readonly [number, number, number],
    /** Id de la habilidad para elegir sus capas de VFX custom. */
    abilityId?: string
  ): void;
  spawnBeam(
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    color: readonly [number, number, number],
    width: number,
    style?: BeamStyle
  ): void;
  spawnAoe(
    x: number,
    z: number,
    radius: number,
    color: readonly [number, number, number],
    style?: AoeStyle,
    duration?: number,
    /** Colliders para recortar el VFX por línea de visión. */
    colliders?: readonly Collider[]
  ): AoeFxHandle;
  spawnAoeCone(
    x: number,
    z: number,
    dirX: number,
    dirZ: number,
    length: number,
    halfAngleDeg: number,
    color: readonly [number, number, number],
    style?: AoeStyle,
    duration?: number,
    /** Colliders para recortar el VFX por línea de visión. */
    colliders?: AoeSightSource
  ): AoeFxHandle;
  spawnAoeTelegraph(
    x: number,
    z: number,
    radius: number,
    color: readonly [number, number, number],
    duration: number,
    effectDuration?: number,
    owner?: TelegraphOwner,
    /** Colliders para recortar el aro por línea de visión. */
    colliders?: readonly Collider[]
  ): TelegraphHandle;
  spawnAoeConeTelegraph(
    x: number,
    z: number,
    dirX: number,
    dirZ: number,
    length: number,
    halfAngleDeg: number,
    color: readonly [number, number, number],
    duration: number,
    effectDuration?: number,
    owner?: TelegraphOwner,
    /** Colliders para recortar el abanico por línea de visión. */
    colliders?: AoeSightSource
  ): TelegraphHandle;
  spawnBeamLane(
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    halfWidth: number,
    color: readonly [number, number, number],
    windup: number,
    style: BeamStyle,
    owner?: TelegraphOwner
  ): TelegraphHandle;
  spawnDash(
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    color: readonly [number, number, number]
  ): void;
  spawnBuff(
    x: number,
    z: number,
    color: readonly [number, number, number],
    radius: number
  ): void;
  spawnArmorAura(
    position: { x: number; z: number },
    color: readonly [number, number, number],
    radius: number,
    duration: number
  ): FxHandle;
  spawnArmorPulse(
    x: number,
    z: number,
    color: readonly [number, number, number],
    radius: number
  ): void;
  spawnArmorBreak(
    x: number,
    z: number,
    color: readonly [number, number, number],
    radius: number
  ): void;
  spawnProtectionShield(
    position: { x: number; z: number },
    color: readonly [number, number, number],
    radius: number,
    centerY: number,
    duration: number
  ): FxHandle;
  /**
   * Arco de barrera centrado en `position` y orientado hacia `+Z`; el llamador
   * lo recoloca y gira con `setTransform`. `position` es el centro del círculo
   * del arco, `color` tiñe el muro, `borderColor` la barra superior (color del
   * equipo), `curvature` es el radio de curvatura, `angleDeg` la apertura total
   * y `thickness` el grosor del muro.
   */
  spawnShieldBarrier(
    position: { x: number; z: number },
    color: readonly [number, number, number],
    borderColor: readonly [number, number, number],
    curvature: number,
    angleDeg: number,
    thickness: number,
    duration: number
  ): BarrierFxHandle;
  spawnImpact(
    x: number,
    z: number,
    color: readonly [number, number, number],
    effectiveness: number,
    style?: ImpactStyle
  ): void;
  spawnHit(
    x: number,
    z: number,
    color: readonly [number, number, number],
    effectiveness: number
  ): void;
  spawnElectricBurst(
    x: number,
    z: number,
    color: readonly [number, number, number],
    effectiveness: number
  ): void;
  spawnFireBurst(
    x: number,
    z: number,
    color: readonly [number, number, number],
    effectiveness: number
  ): void;
  spawnGrassBurst(
    x: number,
    z: number,
    color: readonly [number, number, number],
    effectiveness: number
  ): void;
  spawnWaterBurst(
    x: number,
    z: number,
    color: readonly [number, number, number],
    effectiveness: number
  ): void;
  spawnPsychicBurst(
    x: number,
    z: number,
    color: readonly [number, number, number],
    effectiveness: number
  ): void;
  spawnPoisonBurst(
    x: number,
    z: number,
    color: readonly [number, number, number],
    effectiveness: number
  ): void;
}
