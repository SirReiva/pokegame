/**
 * Reglas de movimiento durante un casteo.
 *
 * `startUp.move` y `active.move` aceptan `false` (bloqueado) o un objeto con
 * `speedRatio` (1 = velocidad normal, 0 = clavado). Los campos
 * `movementDuringCast` y `movementUntilEndAnimation` son compatibilidad del
 * motor: si se declaran, mandan sobre las fases.
 */

import type { AbilityDef } from './contract';

export type MovementValue = false | { speedRatio: number };

/** Traduce la declaración a un multiplicador de velocidad. */
export function movementMultiplier(
  value: MovementValue | undefined,
  fallback = 1
): number {
  if (value === undefined) return fallback;
  if (value === false) return 0;
  return Math.max(0, value.speedRatio);
}

/**
 * `true` si la habilidad clava al lanzador durante todo el casteo. Eso la
 * convierte en una canalización: la armadura cubre el casteo completo y
 * cualquier impacto la corta.
 */
export function isChannelingCast(
  def: Pick<AbilityDef, 'movementDuringCast'>
): boolean {
  return (
    def.movementDuringCast !== undefined &&
    movementMultiplier(def.movementDuringCast) <= 0
  );
}

/**
 * `true` si la habilidad declara alguna opción que permita moverse durante el
 * casteo. Sirve a los bots para distinguir las preparaciones que clavan al
 * lanzador de las que lo dejan desplazarse.
 */
export function hasCastMovementOption(
  def: Pick<
    AbilityDef,
    'startUp' | 'active' | 'movementDuringCast' | 'movementUntilEndAnimation'
  >
): boolean {
  return (
    def.movementDuringCast !== undefined ||
    def.movementUntilEndAnimation !== undefined ||
    movementMultiplier(def.startUp.move, 0) > 0 ||
    movementMultiplier(def.active.move, 0) > 0
  );
}

/**
 * `true` si el lanzador puede girar el cuerpo durante el casteo. Por defecto el
 * rumbo queda fijado al lanzar; las habilidades que se desplazan mientras se
 * preparan pueden reactivar el giro con `faceDuringCast`.
 */
export function allowsFacingDuringCast(
  def: Pick<AbilityDef, 'faceDuringCast'>
): boolean {
  return def.faceDuringCast === true;
}

export interface CastMovementWindow {
  def: Pick<
    AbilityDef,
    | 'shape'
    | 'startUp'
    | 'active'
    | 'movementDuringCast'
    | 'movementUntilEndAnimation'
  >;
  elapsed: number;
  activeEnd: number;
  animationEndAt: number;
}

/**
 * Multiplicador de velocidad del casteo en el instante actual. `0` significa
 * que el lanzador está clavado. El dash queda fuera de
 * `movementUntilEndAnimation` porque su desplazamiento lo controla el propio
 * dash.
 */
export function castMovementMultiplier(cast: CastMovementWindow): number {
  const { def } = cast;
  if (
    def.shape !== 'dash' &&
    def.movementUntilEndAnimation !== undefined &&
    cast.elapsed < cast.animationEndAt
  ) {
    return movementMultiplier(def.movementUntilEndAnimation);
  }
  if (def.movementDuringCast !== undefined) {
    return movementMultiplier(def.movementDuringCast);
  }
  if (cast.elapsed < def.startUp.time) {
    return movementMultiplier(def.startUp.move);
  }
  if (cast.elapsed < cast.activeEnd) {
    return movementMultiplier(def.active.move);
  }
  return 1;
}
