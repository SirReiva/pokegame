/**
 * KO de un jugador.
 *
 * Cierra la vida del objetivo, retira sus estados, programa el respawn, marca
 * el cadáver, actualiza el feed y deja que el modo decida marcador/XP/cierre.
 */

import { CONFIG } from '../config';
import type { AssistCredit } from '../core/match/assists';
import type { PassiveTrigger } from '../core/abilities/passives';
import type { MatchPlayerState } from '../matchState';
import type { ActorAsset } from '../actorAsset';
import { breakRegen } from './passives';

export interface KnockoutHost {
  isMatchOver(): boolean;
  assetFor(pokemonId: string): ActorAsset | undefined;
  cancelCast(player: MatchPlayerState): void;
  clearRepeatCooldown(player: MatchPlayerState): void;
  playDeathCopies(target: MatchPlayerState, animation: 'faint' | 'hurt'): void;
  spawnDeathMarker(target: MatchPlayerState): void;
  collectAssists(
    killer: MatchPlayerState,
    victim: MatchPlayerState
  ): AssistCredit[];
  pushKillFeed(
    killer: MatchPlayerState,
    victim: MatchPlayerState,
    abilityName: string,
    assists: readonly AssistCredit[]
  ): void;
  awardKillXp(
    killer: MatchPlayerState,
    victim: MatchPlayerState,
    assists: readonly AssistCredit[]
  ): void;
  /** Marcador, XP de objetivo y cierre de partida, si el modo lo decide. */
  handleModeKnockout(killer: MatchPlayerState, victim: MatchPlayerState): void;
  /** Pasivas que reaccionan a un hecho ya consumado (KO). */
  firePassiveTriggers(trigger: PassiveTrigger): void;
  emitStats(): void;
}

export function knockOut(
  host: KnockoutHost,
  target: MatchPlayerState,
  killer: MatchPlayerState,
  abilityName: string
): void {
  // El fin de partida es idempotente: el primer evento de modo que cierra la
  // partida decide el ganador y los KO posteriores del mismo frame no suman.
  if (host.isMatchOver()) return;
  if (!target.alive) return;
  const model = host.assetFor(target.pokemonId)?.model;
  const deathClip = model?.clips.faint ?? model?.clips.hurt;
  // El catálogo puede acelerar el clip (`speed`); el cadáver debe durar lo que
  // tarda la animación ya escalada, no la duración original del GLB.
  const deathSpeed = Math.max(0.05, deathClip?.speed ?? 1);
  const deathDuration = (deathClip?.track.duration ?? 0.7) / deathSpeed;

  target.alive = false;
  target.hp = 0;
  target.deaths += 1;
  target.respawnTimer = CONFIG.combat.respawnSeconds;
  target.deathFade = Math.max(0.45, deathDuration);
  target.hurtTimer = 0;
  target.dash = null;
  target.knockback = null;
  host.cancelCast(target);
  host.clearRepeatCooldown(target);
  target.vx = 0;
  target.vz = 0;
  target.buffs = [];
  target.slowMultiplier = 1;
  target.statuses = [];
  target.damageReductionTimer = 0;
  target.damageReduction = 0;
  target.shieldSpeedMultiplier = 1;
  target.shieldFx?.destroy();
  target.shieldFx = null;
  breakRegen(target);
  const animation = model?.clips.faint ? 'faint' : 'hurt';
  target.animation = animation;
  // El billboard multiplica por el `speed` del clip; aquí solo se deja el
  // playback base para que no se aplique dos veces.
  target.playback = 1;
  host.playDeathCopies(target, animation);
  host.spawnDeathMarker(target);

  // Las asistencias se calculan antes de confirmar la baja porque la muerte
  // limpia las aportaciones de esta vida. El mismo reparto alimenta el feed y
  // la XP, así nunca se descuadran.
  const assists = host.collectAssists(killer, target);
  host.pushKillFeed(killer, target, abilityName, assists);

  if (killer.team !== target.team) {
    killer.kills += 1;
    // El KO ya está contabilizado: las pasivas que reaccionan a la baja ven el
    // estado definitivo del killer y se resuelven antes de la XP y el modo.
    host.firePassiveTriggers({ kind: 'kill', killer, victim: target });
    host.awardKillXp(killer, target, assists);
    host.handleModeKnockout(killer, target);
  }

  // La víctima pierde la racha y las aportaciones de esta vida. Sus propias
  // bajas repetidas se conservan: el castigo por farmeo es contra quien muere.
  target.killStreak = 0;
  target.recentKills = [];
  target.damageContributors.clear();
  target.slowContributors.clear();
  target.supportContributors.clear();
  host.emitStats();
}
