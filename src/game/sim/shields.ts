/**
 * Barreras de arco.
 *
 * Mantiene el ciclo de vida de los escudos y ofrece la geometría de bloqueo que
 * consumen proyectiles, haces y la resolución de golpes. La barrera es un
 * fragmento de un círculo de radio `curvature` cuyo centro se coloca
 * `curvature - range` por detrás del lanzador; así el vértice del arco queda a
 * `range`. Se aproxima con cápsulas (segmentos engordados) para reutilizar las
 * pruebas de colliders existentes. No entra en los colliders del mundo: los
 * jugadores la atraviesan y no bloquea la visión.
 */

import type { AbilityDef } from '../abilities';
import { abilityPower } from '../abilityRuntime';
import { raycastColliderDistance } from '../combat';
import type { CombatFxPort } from '../core/ports/fx';
import type { Collider } from '../core/world';
import { DEG } from '../config';
import {
  attackYaw,
  type ActiveShield,
  type MatchPlayerState
} from '../matchState';

/** Tamaño angular de cada cápsula del arco. */
const SHIELD_SEGMENT_DEG = 15;
/** Tope de cápsulas por arco para no disparar el coste en aperturas enormes. */
const SHIELD_MAX_SEGMENTS = 24;

export interface ShieldSystemHost {
  readonly activeShields: ActiveShield[];
  readonly combatFx: CombatFxPort;
  isMatchOver(): boolean;
}

/** Punto de contacto de una habilidad con una barrera. */
export interface ShieldHit {
  shield: ActiveShield;
  x: number;
  z: number;
  /** Distancia desde el origen del rayo o del tramo. */
  distance: number;
}

function shieldKey(shield: ActiveShield): string {
  return [
    shield.x.toFixed(3),
    shield.z.toFixed(3),
    shield.dirX.toFixed(3),
    shield.dirZ.toFixed(3),
    shield.curvature.toFixed(3),
    shield.halfAngle.toFixed(3),
    shield.thickness.toFixed(3)
  ].join('|');
}

/**
 * Colliders del arco. Se cachean por posición/orientación: un escudo fijo los
 * reutiliza toda su vida y uno que sigue al lanzador solo los reconstruye en el
 * frame en que se mueve.
 */
export function shieldColliders(shield: ActiveShield): readonly Collider[] {
  const key = shieldKey(shield);
  if (shield.colliderKey === key && shield.colliders) {
    return shield.colliders;
  }

  const centerYaw = Math.atan2(shield.dirX, shield.dirZ);
  const total = Math.max(0, shield.halfAngle * 2);
  const segments = Math.max(
    1,
    Math.min(
      SHIELD_MAX_SEGMENTS,
      Math.ceil(total / (SHIELD_SEGMENT_DEG * DEG))
    )
  );
  const step = total / segments;
  const colliders: Collider[] = [];

  for (let index = 0; index < segments; index++) {
    const start = centerYaw - shield.halfAngle + step * index;
    const end = start + step;
    const ax = shield.x + Math.sin(start) * shield.curvature;
    const az = shield.z + Math.cos(start) * shield.curvature;
    const bx = shield.x + Math.sin(end) * shield.curvature;
    const bz = shield.z + Math.cos(end) * shield.curvature;
    // Un arco de apertura casi nula degenera en un punto: un círculo conserva
    // la colisión sin crear un segmento de longitud cero.
    if (Math.hypot(bx - ax, bz - az) < 0.0001) {
      colliders.push({
        type: 'circle',
        x: ax,
        z: az,
        radius: shield.thickness
      });
    } else {
      colliders.push({
        type: 'segment',
        ax,
        az,
        bx,
        bz,
        radius: shield.thickness
      });
    }
  }

  shield.colliderKey = key;
  shield.colliders = colliders;
  return colliders;
}

/** La barrera pertenece al bando contrario al atacante. */
export function shieldBlocksAttacker(
  shield: ActiveShield,
  attacker: MatchPlayerState
): boolean {
  return shield.amount > 0 && shield.owner.team !== attacker.team;
}

/**
 * Colliders de todas las barreras enemigas de un atacante. Se usan para
 * recortar los VFX de área por la misma geometría que bloquea el daño.
 */
export function enemyShieldColliders(
  shields: readonly ActiveShield[],
  attacker: MatchPlayerState
): Collider[] {
  const colliders: Collider[] = [];
  for (const shield of shields) {
    if (!shieldBlocksAttacker(shield, attacker)) continue;
    colliders.push(...shieldColliders(shield));
  }
  return colliders;
}

/**
 * Primer impacto de un rayo contra una barrera enemiga. `distance` es relativa
 * al origen y se mide sobre la dirección normalizada.
 */
export function shieldHitAlongRay(
  shields: readonly ActiveShield[],
  attacker: MatchPlayerState,
  x: number,
  z: number,
  dirX: number,
  dirZ: number,
  maxDistance: number,
  padding = 0
): ShieldHit | null {
  const length = Math.hypot(dirX, dirZ);
  if (length < 0.000001 || maxDistance <= 0) return null;
  const dx = dirX / length;
  const dz = dirZ / length;
  let best: ShieldHit | null = null;

  for (const shield of shields) {
    if (!shieldBlocksAttacker(shield, attacker)) continue;
    const distance = raycastColliderDistance(
      x,
      z,
      dx,
      dz,
      maxDistance,
      shieldColliders(shield),
      padding
    );
    // `raycastColliderDistance` devuelve `maxDistance` cuando no hay impacto.
    if (distance >= maxDistance) continue;
    if (best && distance >= best.distance) continue;
    best = {
      shield,
      x: x + dx * distance,
      z: z + dz * distance,
      distance
    };
  }

  return best;
}

/** Primer impacto de un tramo contra una barrera enemiga. */
export function shieldHitAlongSegment(
  shields: readonly ActiveShield[],
  attacker: MatchPlayerState,
  ax: number,
  az: number,
  bx: number,
  bz: number,
  padding = 0
): ShieldHit | null {
  const dx = bx - ax;
  const dz = bz - az;
  const length = Math.hypot(dx, dz);
  if (length < 0.000001) return null;
  return shieldHitAlongRay(
    shields,
    attacker,
    ax,
    az,
    dx,
    dz,
    length,
    padding
  );
}

/**
 * Fracción del golpe que retiene la barrera; el resto atraviesa. Se acota a
 * 0-1 y las definiciones sin el campo (datos antiguos) bloquean el 100 %.
 */
export function shieldAbsorbRatio(shield: ActiveShield): number {
  const value = shield.def.shield.absorb;
  if (value === undefined || !Number.isFinite(value)) return 1;
  return Math.min(1, Math.max(0, value));
}

/** Daño que la barrera descuenta de su resistencia para un golpe dado. */
export function shieldDamageTaken(
  shield: ActiveShield,
  damage: number
): number {
  return Math.max(0, damage) * shieldAbsorbRatio(shield);
}

/** Resta resistencia; devuelve `true` si la barrera se rompe. */
export function damageShield(shield: ActiveShield, damage: number): boolean {
  if (shield.amount <= 0) return true;
  shield.amount = Math.max(0, shield.amount - Math.max(0, damage));
  return shield.amount <= 0;
}

/**
 * Daño con el que un ataque directo consume la barrera. La potencia es la
 * referencia cuando no hay un objetivo concreto contra el que calcular la
 * fórmula (proyectiles y haces).
 */
export function shieldImpactDamage(def: AbilityDef): number {
  return Math.max(1, abilityPower(def));
}

/** Retira una barrera del mundo y destruye su VFX. */
export function removeShield(
  host: ShieldSystemHost,
  shield: ActiveShield
): void {
  const index = host.activeShields.indexOf(shield);
  if (index < 0) return;
  host.activeShields.splice(index, 1);
  shield.fx?.destroy();
  shield.fx = null;
}

/** Rompe la barrera: estallido de armadura y retirada inmediata. */
export function breakShield(
  host: ShieldSystemHost,
  shield: ActiveShield,
  x: number,
  z: number
): void {
  if (!host.activeShields.includes(shield)) return;
  host.combatFx.spawnArmorBreak(
    x,
    z,
    shield.def.color,
    Math.max(0.6, shield.thickness * 2)
  );
  removeShield(host, shield);
}

/**
 * Avanza la vida de las barreras. Las que siguen al lanzador se recolocan antes
 * de que los sistemas de combate consulten su geometría en este paso.
 */
export function stepActiveShields(host: ShieldSystemHost, dt: number): void {
  if (host.isMatchOver()) return;
  for (const shield of host.activeShields.slice()) {
    if (!host.activeShields.includes(shield)) continue;
    shield.elapsed += dt;

    if (shield.followCaster && !shield.owner.alive) {
      // Si el lanzador cae, la barrera se queda donde estaba en vez de saltar
      // con el respawn.
      shield.followCaster = false;
    }
    if (shield.followCaster && shield.owner.alive) {
      // Sigue el apuntado (stick derecho si está desviado; si no, la mirada),
      // no solo la orientación del cuerpo. El centro se recalcula para que el
      // vértice del arco quede siempre a `range` del lanzador.
      const yaw = attackYaw(shield.owner);
      const dirX = Math.sin(yaw);
      const dirZ = Math.cos(yaw);
      const centerOffset = shield.curvature - shield.range;
      const x = shield.owner.x - dirX * centerOffset;
      const z = shield.owner.z - dirZ * centerOffset;
      if (
        x !== shield.x ||
        z !== shield.z ||
        dirX !== shield.dirX ||
        dirZ !== shield.dirZ
      ) {
        shield.x = x;
        shield.z = z;
        shield.dirX = dirX;
        shield.dirZ = dirZ;
        shield.fx?.setTransform(x, z, dirX, dirZ);
      }
    }

    // El borde superior del VFX refleja la resistencia restante.
    shield.fx?.setHealth(
      shield.maxAmount > 0 ? shield.amount / shield.maxAmount : 0
    );

    if (shield.amount <= 0 || shield.elapsed >= shield.duration) {
      removeShield(host, shield);
    }
  }
}
