/**
 * Empuje progresivo.
 *
 * Un golpe ya no teletransporta al objetivo: arranca un desplazamiento que se
 * consume en los pasos siguientes. La velocidad sale de la distancia que queda
 * y de una desaceleración constante, así que el empuje recorre exactamente la
 * distancia pedida salvo que un obstáculo lo corte. El host aporta la colisión.
 */

import { CONFIG } from '../config';
import type { MatchPlayerState } from '../matchState';

export interface KnockbackSystemHost {
  /**
   * Avanza un tramo con colisiones. El objeto devuelto puede ser reutilizado
   * por la siguiente llamada: copia `x/z` antes de volver a resolver.
   */
  dashPosition(
    player: MatchPlayerState,
    x: number,
    z: number,
    dirX: number,
    dirZ: number,
    distance: number
  ): { x: number; z: number };
}

/** Velocidad (u/s) que corresponde a un resto de empuje. */
export function knockbackSpeed(remaining: number): number {
  return Math.sqrt(
    2 * CONFIG.combat.knockbackDeceleration * Math.max(0, remaining)
  );
}

/**
 * Arranca o refuerza un empuje. Si ya había uno en curso se suman los vectores
 * de ambos, de modo que dos golpes seguidos conservan el desplazamiento total
 * en vez de pisarse y dos empujes opuestos se compensan.
 */
export function startKnockback(
  player: MatchPlayerState,
  dirX: number,
  dirZ: number,
  distance: number
): void {
  if (distance <= 0) return;
  const current = player.knockback;
  if (!current) {
    player.knockback = { dirX, dirZ, remaining: distance };
    return;
  }
  const vx = current.dirX * current.remaining + dirX * distance;
  const vz = current.dirZ * current.remaining + dirZ * distance;
  const remaining = Math.hypot(vx, vz);
  if (remaining < 0.0001) {
    player.knockback = null;
    return;
  }
  player.knockback = {
    dirX: vx / remaining,
    dirZ: vz / remaining,
    remaining
  };
}

/** Avanza el empuje activo un paso fijo. */
export function stepKnockback(
  host: KnockbackSystemHost,
  player: MatchPlayerState,
  dt: number
): void {
  const knockback = player.knockback;
  if (!knockback) return;

  const travel = Math.min(
    knockbackSpeed(knockback.remaining) * dt,
    knockback.remaining
  );
  if (!(travel > 0)) {
    player.knockback = null;
    player.vx = 0;
    player.vz = 0;
    return;
  }

  const previousX = player.x;
  const previousZ = player.z;
  const next = host.dashPosition(
    player,
    previousX,
    previousZ,
    knockback.dirX,
    knockback.dirZ,
    travel
  );
  const moved = Math.hypot(next.x - previousX, next.z - previousZ);
  player.x = next.x;
  player.z = next.z;

  // Contra un obstáculo el empuje se corta en seco: seguir reintentando el
  // resto dejaría al jugador pegado a la pared durante toda la duración.
  if (moved < travel * 0.35) {
    player.knockback = null;
    player.vx = 0;
    player.vz = 0;
    return;
  }

  knockback.remaining = Math.max(0, knockback.remaining - moved);
  if (knockback.remaining <= 0.0001) {
    player.knockback = null;
    player.vx = 0;
    player.vz = 0;
    return;
  }
  // El HUD y la predicción de los bots leen esta velocidad instantánea.
  const speed = knockbackSpeed(knockback.remaining);
  player.vx = knockback.dirX * speed;
  player.vz = knockback.dirZ * speed;
}
