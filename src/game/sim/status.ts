/**
 * Estado y reglas pasivas de los jugadores que no son instintos: hoy, el goteo
 * de participación.
 *
 * No dependen del render ni de la cámara; solo del reloj de simulación y de las
 * acciones de XP que aporta el host. Las pasivas de instinto viven en
 * `sim/passives.ts`.
 */

import type { ActiveStatus, MatchPlayerState } from '../matchState';
import { XP_REWARDS, XP_RULES } from '../xp';
import type { PassiveSystemHost } from './passives';

export interface StatusSystemHost extends PassiveSystemHost {
  isMatchOver(): boolean;
}

/** `true` si el jugador tiene activo ese estado. */
export function hasStatus(
  player: MatchPlayerState,
  kind: ActiveStatus['kind']
): boolean {
  return player.statuses.some((status) => status.kind === kind);
}

/** `true` mientras el jugador está dormido y no puede actuar. */
export function isAsleep(player: MatchPlayerState): boolean {
  return hasStatus(player, 'asleep');
}

/**
 * Goteo de participación: 1 XP cada 10 s vivos, con un tope de 30 y solo si el
 * jugador ha hecho algo de combate en los últimos 30 s.
 */
export function stepParticipation(
  players: readonly MatchPlayerState[],
  dt: number,
  matchElapsed: number,
  host: StatusSystemHost
): void {
  if (host.isMatchOver()) return;
  for (const player of players) {
    if (!player.alive) continue;
    if (player.participationAwarded >= XP_REWARDS.participationCap) {
      player.participationTimer = 0;
      continue;
    }
    if (
      matchElapsed - player.lastActionAt >
      XP_RULES.participationIdleSeconds
    ) {
      continue;
    }
    player.participationTimer += dt;
    while (
      player.participationTimer >= XP_RULES.participationTickSeconds &&
      player.participationAwarded < XP_REWARDS.participationCap
    ) {
      player.participationTimer -= XP_RULES.participationTickSeconds;
      player.participationAwarded += XP_REWARDS.participationPerTick;
      host.awardXp(player, 'participation', XP_REWARDS.participationPerTick);
    }
  }
}
