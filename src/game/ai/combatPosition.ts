/**
 * Posicionamiento de combate de los bots.
 *
 * Cada bot mantiene una distancia propia frente al rival según el alcance de
 * sus habilidades (no solo la que tenga elegida en ese instante). Así un bot
 * cuerpo a cuerpo se acerca, uno de proyectiles o haces se queda a media
 * distancia y un lanzador de áreas no se pega al objetivo. El rango se calcula
 * con el kit listo: si una habilidad larga está en cooldown, el bot no se queda
 * esperando a distancia como si pudiera usarla.
 *
 * Además, los aliados se reparten en un abanico angular alrededor del objetivo,
 * orientado hacia el lado de su equipo. Cada uno tiene una plaza distinta y un
 * radio acorde a su rango, de modo que una pelea de equipo no termina con todos
 * apilados en el mismo punto orbitando al mismo rival.
 */

import { ABILITY_DEFS, type AbilityDef } from '../abilities';
import {
  abilityDashDistance,
  abilityPower,
  abilityRadius,
  abilityRange,
  abilityStatuses,
  aoeShapeOf
} from '../abilityRuntime';
import type { Vec2 } from './math';
import { clamp, normalizeAngle } from './math';

/** Habilidades con cooldown por debajo de esto se consideran listas. */
const COOLDOWN_READY_EPSILON = 0.05;
/** Distancia preferida de reserva si el kit no declara ninguna habilidad ofensiva. */
const DEFAULT_PREFERRED_RANGE = 4;
/** Alcance útil de reserva en las mismas condiciones. */
const DEFAULT_MAX_USEFUL = 6.5;
/** Distancia mínima cómoda para no quedar encima del rival. */
const MIN_PREFERRED_RANGE = 0.9;
/** Separación angular entre plazas consecutivas de la formación. */
const SPREAD_STEP = (48 * Math.PI) / 180;
/** Apertura máxima del abanico para que nadie tenga que rodear al rival. */
const MAX_SPREAD = (150 * Math.PI) / 180;
/** Giro lento y compartido del abanico para no quedarse quieto en combate. */
const FORMATION_DRIFT_RATE = 0.12;
/** Ganancia del componente radial del guiado analógico. */
const RADIAL_GAIN = 1.1;
/** Ganancia del componente tangencial del guiado analógico. */
const ANGULAR_GAIN = 2.5;
/** Magnitud por debajo de la cual no merece la pena moverse. */
const MIN_THROTTLE = 0.02;

/** Lo mínimo que la posición de combate necesita del estado del bot. */
export interface CombatPositionActor {
  abilityIds: readonly (string | null)[];
  cooldowns: readonly number[];
  charges?: readonly number[];
}

export interface CombatRangeProfile {
  /** Distancia que el bot intenta mantener respecto al rival. */
  preferred: number;
  /** Alcance máximo útil de la habilidad o del kit que define el rango. */
  maxUseful: number;
}

/** ¿La habilidad sirve para golpear o controlar a un rival? */
export function isOffensiveAbility(def: AbilityDef | null): def is AbilityDef {
  if (!def) return false;
  if (def.shape === 'self' || def.shape === 'shield') return false;
  return (
    abilityPower(def) > 0 ||
    abilityStatuses(def).length > 0 ||
    def.bot?.customDamage === true ||
    def.bot?.customControl === true
  );
}

/**
 * Distancia cómoda para lanzar una habilidad ofensiva concreta, o `null` si la
 * habilidad no ataca (buffs propios, escudos, apoyo).
 */
export function abilityPreferredRange(def: AbilityDef): number | null {
  if (!isOffensiveAbility(def)) return null;
  switch (def.shape) {
    case 'melee':
      return Math.max(1.1, abilityRange(def) * 0.7);
    case 'projectile':
    case 'beam':
    case 'grapple':
      return Math.max(2, abilityRange(def) * 0.72);
    case 'dash':
      return Math.max(2, abilityDashDistance(def) * 0.55);
    case 'aoe':
      // El círculo se centra a `range`; el cono nace ahí y avanza `radius`,
      // así que la distancia cómoda es el punto medio de su longitud.
      return aoeShapeOf(def) === 'cone'
        ? abilityRange(def) + abilityRadius(def) * 0.5
        : abilityRange(def) > 0.1
          ? abilityRange(def)
          : Math.max(1, abilityRadius(def) * 0.6);
    case 'self':
    case 'shield':
      return null;
  }
}

/** Alcance máximo útil de una habilidad contra un objetivo de radio dado. */
export function abilityUsefulRange(
  def: AbilityDef | null,
  targetRadius: number
): number {
  if (!def) return DEFAULT_MAX_USEFUL;
  if (def.shape === 'self') return 8;
  const reach =
    def.shape === 'dash'
      ? abilityDashDistance(def) +
        Math.max(0.5, abilityRadius(def)) +
        targetRadius
      : def.shape === 'melee' || def.shape === 'projectile'
        ? abilityRange(def) + targetRadius
        : def.shape === 'aoe'
          ? abilityRange(def) + abilityRadius(def) + targetRadius
          : abilityRange(def);
  return Math.max(1, reach - targetRadius - 0.35);
}

/**
 * Habilidades ofensivas del kit que definen el rango cuando no hay una
 * habilidad elegida. Primero se usan las listas (con carga y sin cooldown); si
 * todas están gastadas, el kit completo como referencia de aproximación.
 */
function kitRangeAbilities(
  self: CombatPositionActor
): readonly AbilityDef[] {
  const all: AbilityDef[] = [];
  const ready: AbilityDef[] = [];
  for (let slot = 0; slot < 4; slot++) {
    const id = self.abilityIds[slot];
    const def = id ? ABILITY_DEFS[id] ?? null : null;
    if (!isOffensiveAbility(def)) continue;
    all.push(def);
    const cooldown = self.cooldowns[slot] ?? 0;
    const charged =
      self.charges === undefined ? true : (self.charges[slot] ?? 0) > 0;
    if (cooldown <= COOLDOWN_READY_EPSILON && charged) ready.push(def);
  }
  return ready.length > 0 ? ready : all;
}

/**
 * Perfil de combate del bot. Si hay una habilidad ofensiva elegida manda ella;
 * si no (por ejemplo durante la reacción, al acercarse o al lanzar un buff),
 * se toma el mayor rango cómodo del kit listo para que el bot se acerque a su
 * distancia real de ataque y no a la de otro arquetipo.
 */
export function combatRangeProfile(
  self: CombatPositionActor,
  selectedDef: AbilityDef | null,
  targetRadius: number
): CombatRangeProfile {
  if (isOffensiveAbility(selectedDef)) {
    const preferredBase =
      abilityPreferredRange(selectedDef) ?? DEFAULT_PREFERRED_RANGE;
    const maxUseful = abilityUsefulRange(selectedDef, targetRadius);
    return {
      preferred: clamp(preferredBase, MIN_PREFERRED_RANGE, maxUseful),
      maxUseful
    };
  }

  const kit = kitRangeAbilities(self);
  if (kit.length === 0) {
    return {
      preferred: DEFAULT_PREFERRED_RANGE,
      maxUseful: DEFAULT_MAX_USEFUL
    };
  }

  let preferredBase = 0;
  let maxUseful = 1;
  for (const def of kit) {
    const preferred = abilityPreferredRange(def);
    if (preferred !== null && preferred > preferredBase) {
      preferredBase = preferred;
    }
    maxUseful = Math.max(maxUseful, abilityUsefulRange(def, targetRadius));
  }
  return {
    preferred: clamp(
      preferredBase > 0 ? preferredBase : DEFAULT_PREFERRED_RANGE,
      MIN_PREFERRED_RANGE,
      maxUseful
    ),
    maxUseful
  };
}

/**
 * Ángulo polar de la plaza del bot alrededor del objetivo. `referenceAngle` es
 * la dirección desde el objetivo hacia el lado del equipo (su base), y las
 * plazas se reparten en un abanico simétrico con una deriva lenta compartida.
 * Devuelve `null` si el bot está solo.
 */
export function combatSlotAngle(
  referenceAngle: number,
  rank: number,
  count: number,
  clock = 0
): number | null {
  if (count <= 1) return null;
  const clampedRank = clamp(rank, 0, count - 1);
  const span = Math.min(MAX_SPREAD, (count - 1) * SPREAD_STEP);
  const offset =
    -span / 2 + (span * clampedRank) / Math.max(1, count - 1);
  return normalizeAngle(
    referenceAngle + offset + clock * FORMATION_DRIFT_RATE
  );
}

export interface CombatSteerInput {
  selfX: number;
  selfZ: number;
  targetX: number;
  targetZ: number;
  /** Radio de la plaza: la distancia preferida del bot al objetivo. */
  preferred: number;
  /** Ángulo polar asignado alrededor del objetivo. */
  slotAngle: number;
  /** `false` si el bot es más lento y no debe intentar alejarse. */
  canRetreat: boolean;
}

export interface CombatSteerResult {
  direction: Vec2;
  /** Magnitud analógica 0-1 para llegar suave a la plaza. */
  throttle: number;
}

/** Convierte la plaza polar en un rumbo analógico hacia ella. */
export function steerCombatSlot(
  input: CombatSteerInput
): CombatSteerResult | null {
  const dx = input.targetX - input.selfX;
  const dz = input.targetZ - input.selfZ;
  const distance = Math.hypot(dx, dz);
  if (distance < 0.05) return null;

  const outX = -dx / distance;
  const outZ = -dz / distance;
  const currentAngle = Math.atan2(outX, outZ);
  const angleError = normalizeAngle(input.slotAngle - currentAngle);
  const radialError = input.preferred - distance;

  let radial = clamp(radialError * RADIAL_GAIN, -1, 1);
  // Si no puede kitear, no gasta movimiento en alejarse: mantiene el radio
  // actual y solo corrige el ángulo.
  if (radial > 0 && !input.canRetreat) radial = 0;
  const tangent = clamp(angleError * ANGULAR_GAIN, -1, 1);

  // `out` es la radial hacia fuera; la tangente positiva del ángulo polar es
  // (outZ, -outX).
  const vx = outX * radial + outZ * tangent;
  const vz = outZ * radial - outX * tangent;
  const magnitude = Math.hypot(vx, vz);
  if (magnitude < MIN_THROTTLE) {
    return { direction: { x: 0, z: 0 }, throttle: 0 };
  }
  return {
    direction: { x: vx / magnitude, z: vz / magnitude },
    throttle: Math.min(1, magnitude)
  };
}
