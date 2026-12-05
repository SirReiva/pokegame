/**
 * Apuntado de un casteo en curso.
 *
 * Los bots no usan el stick derecho: antes de lanzar giran con `facing`. Las
 * fases que declaran `startUp.aim`/`active.aim` (Fuego Sagrado, Frío Polar,
 * Rayo Burbuja…) permiten seguir al rival durante el casteo. Aquí solo se
 * calcula la dirección deseada; el motor aplica su límite angular y su
 * velocidad de giro, igual que haría con un jugador.
 */

import type { AbilityDef } from '../abilities';
import type { MatchPlayerState } from '../matchState';
import type { Vec2 } from './math';

/** Apuntado declarado por la fase vigente, o `false`/`undefined` si está fijo. */
export function castPhaseAim(
  def: AbilityDef,
  elapsed: number
): AbilityDef['startUp']['aim'] | AbilityDef['active']['aim'] {
  return elapsed < def.startUp.time ? def.startUp.aim : def.active?.aim;
}

/**
 * Punto al que debe mirar el lanzador para seguir a `target` conservando el
 * error angular `bias`. Devuelve `null` si la fase vigente no permite girar o
 * si el objetivo está encima del lanzador.
 */
export function castAimPoint(
  self: Pick<MatchPlayerState, 'x' | 'z'>,
  target: Pick<MatchPlayerState, 'x' | 'z'>,
  def: AbilityDef,
  elapsed: number,
  bias: number
): Vec2 | null {
  if (!castPhaseAim(def, elapsed)) return null;
  const dx = target.x - self.x;
  const dz = target.z - self.z;
  const distance = Math.hypot(dx, dz);
  if (distance < 0.0001) return null;
  const angle = Math.atan2(dx, dz) + bias;
  return {
    x: self.x + Math.sin(angle) * distance,
    z: self.z + Math.cos(angle) * distance
  };
}
