/**
 * Reglas de movimiento durante un casteo.
 *
 * `startUp.move` y `active.move` aceptan `false` (bloqueado) o un objeto con
 * `speedRatio` (1 = velocidad normal, 0 = clavado).
 *
 * El apuntado (`startUp.aim` y `active.aim`) es independiente del movimiento:
 * durante un casteo solo el stick derecho gira el cuerpo; el stick izquierdo
 * desplaza sin cambiar el rumbo.
 */

import type { AbilityDef, AimSpec } from './contract';

export type MovementValue = false | { speedRatio: number };

const DEG = Math.PI / 180;

/** Diferencia angular normalizada al intervalo (-π, π]. */
function wrapAngle(angle: number): number {
  return Math.atan2(Math.sin(angle), Math.cos(angle));
}

/**
 * Rumbo de la telegrafía/apuntado tras un paso de una fase.
 *
 * El objetivo es `desiredYaw`, pero nunca se separa más de `maxAngle` respecto
 * al rumbo del lanzamiento (`baseYaw`). `turnRate` limita cuánto puede girar
 * por segundo; `0` (o ausente) gira de golpe.
 */
export function phaseAimYaw(
  aim: AimSpec,
  baseYaw: number,
  currentYaw: number,
  desiredYaw: number,
  dt: number
): number {
  const limit = Math.max(0, aim.maxAngle ?? 180) * DEG;
  const offset = Math.max(
    -limit,
    Math.min(limit, wrapAngle(desiredYaw - baseYaw))
  );
  const target = baseYaw + offset;
  const rate = Math.max(0, aim.turnRate ?? 0);
  if (rate <= 0) return target;
  const maxStep = rate * DEG * dt;
  const turn = Math.max(
    -maxStep,
    Math.min(maxStep, wrapAngle(target - currentYaw))
  );
  return currentYaw + turn;
}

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
 * `true` si el casteo es una canalización: armadura para todo el casteo y
 * movimiento bloqueado en todas sus fases. En ese caso cualquier impacto,
 * incluso los ticks sin control de un área, la corta.
 */
export function isChannelingCast(
  def: Pick<AbilityDef, 'startUp' | 'active'> & {
    interruption?: AbilityDef['interruption'];
  }
): boolean {
  if (!def.interruption || def.interruption.phase !== 'entire') return false;
  return (
    movementMultiplier(def.startUp.move) <= 0 &&
    movementMultiplier(def.active.move) <= 0
  );
}

/**
 * `true` si la habilidad declara alguna opción que permita moverse durante el
 * casteo. Sirve a los bots para distinguir las preparaciones que clavan al
 * lanzador de las que lo dejan desplazarse.
 */
export function hasCastMovementOption(
  def: Pick<AbilityDef, 'startUp' | 'active'>
): boolean {
  return (
    movementMultiplier(def.startUp.move, 0) > 0 ||
    movementMultiplier(def.active.move, 0) > 0
  );
}

/**
 * @deprecated El rumbo durante un casteo lo controla únicamente el stick
 * derecho; `faceDuringCast` ya no reactiva el giro por movimiento. Se conserva
 * para no romper catálogos antiguos.
 */
export function allowsFacingDuringCast(
  def: Pick<AbilityDef, 'faceDuringCast'>
): boolean {
  return def.faceDuringCast === true;
}

export interface CastMovementWindow {
  def: Pick<AbilityDef, 'startUp' | 'active'>;
  elapsed: number;
  activeEnd: number;
}

/**
 * Multiplicador de velocidad del casteo en el instante actual. `0` significa
 * que el lanzador está clavado.
 */
export function castMovementMultiplier(cast: CastMovementWindow): number {
  const { def } = cast;
  if (cast.elapsed < def.startUp.time) {
    return movementMultiplier(def.startUp.move);
  }
  if (cast.elapsed < cast.activeEnd) {
    return movementMultiplier(def.active.move);
  }
  return 1;
}
