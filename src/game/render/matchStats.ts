/**
 * Construcción del snapshot de estadísticas que consume React.
 *
 * Convierte el estado mutable de la partida en objetos planos listos para el
 * HUD. No toca PlayCanvas: solo consume el estado mutable de la partida.
 */

import {
  ABILITY_DEFS,
  ABILITY_SLOTS,
  commonAbilityOption,
  passiveDefOf,
  type AbilitySlot
} from '../abilities';
import { abilityArmor } from '../abilityRuntime';
import { RAD } from '../config';
import { effectiveVisionRange } from '../vision';
import { TERRAINS } from '../terrain';
import type { MatchPlayerState } from '../matchState';
import type { ModeHudSnapshot } from '../modes';
import type {
  KillFeedEntry,
  PlayerMatchStats
} from '../multiplayer';
import type { Team } from '../core/team';
import { xpStatus, type XpPacing } from '../xp';
import { evolutionStatus } from '../core/evolution';

export interface MatchStatsInput {
  readonly players: readonly MatchPlayerState[];
  readonly fps: number;
  readonly atmosphereVision: number;
  readonly killFeed: KillFeedEntry[];
  readonly teamScores: Record<Team, number>;
  readonly mode: ModeHudSnapshot | null;
  readonly winner: Team | null;
  /** Curva de XP de la partida (duración y modo). */
  readonly xpPacing: XpPacing;
  activeCastArmor(player: MatchPlayerState): number;
}

/** Snapshot de todos los combatientes, incluidos los bots. */
export function buildMatchStats(input: MatchStatsInput): PlayerMatchStats[] {
  return input.players.map((player) => {
    const terrain = TERRAINS[player.terrain];
    const commonOption = commonAbilityOption(player.commonAbilityId);
    const commonDef = ABILITY_DEFS[player.commonAbilityId];
    const passive = commonOption?.passive
      ? passiveDefOf(commonOption.id)
      : null;
    const regeneration =
      passive?.tick?.type === 'regeneration' ? passive.tick : null;
    const xp = xpStatus(player.xp, input.xpPacing);

    return {
      slot: player.slot,
      name: player.name,
      team: player.team,
      pokemonId: player.pokemonId,
      fps: Math.round(input.fps),
      yaw: player.cameraYaw * RAD,
      facing: (((player.facing * RAD) % 360) + 360) % 360,
      speed: Math.hypot(player.vx, player.vz),
      x: player.x,
      z: player.z,
      gamepad: player.deviceKind === 'gamepad',
      animation: player.animation,
      terrain: player.terrain,
      terrainName: terrain.name,
      terrainType: terrain.type,
      terrainSpeedMultiplier: player.terrainMultiplier,
      terrainSpeedReason: player.terrainSpeedReason,
      visionRange: player.visionRange * player.visionFactor * input.atmosphereVision,
      detectionRange: effectiveVisionRange(
        player.visionRange * player.visionFactor * input.atmosphereVision,
        player.concealment.value
      ),
      concealment: player.concealment.value,
      concealmentBase: player.concealment.base,
      concealmentMultiplier: player.concealment.multiplier,
      concealmentReason: player.concealment.reason,
      enemiesSeeing: player.enemiesSeeing,
      discovered: player.alive && player.enemiesSeeing > 0,
      hp: player.hp,
      maxHp: player.maxHp,
      alive: player.alive,
      respawnIn: player.respawnTimer,
      invulnerable: player.invulnerableTimer > 0,
      kills: player.kills,
      deaths: player.deaths,
      assists: player.assists,
      damageDealt: player.damageDealt,
      damageTaken: player.damageTaken,
      abilityHealing: player.abilityHealing,
      pickupHealing: player.pickupHealing,
      xp: xp.xp,
      level: xp.level,
      rank: xp.rank,
      xpIntoLevel: xp.intoLevel,
      xpToNext: xp.toNext,
      xpProgress: xp.progress,
      xpBreakdown: { ...player.xpBreakdown },
      xpFeed: player.xpFeed,
      evolution: evolutionStatus(
        player.pokemonId,
        xp.level,
        player.alive && player.enemiesSeeing === 0
      ),
      buffs: player.buffs.map((buff) => ({
        stat: buff.stat,
        multiplier: buff.multiplier,
        remaining: buff.duration
      })),
      slows: player.statuses
        .filter((status) => status.kind === 'frozen')
        .map((status) => ({
          multiplier: status.kind === 'frozen' ? status.multiplier : 1,
          remaining: status.remaining
        })),
      statuses: player.statuses.map((status) => ({
        kind: status.kind,
        remaining: status.remaining,
        damage: 'damage' in status ? status.damage : undefined,
        interval: 'interval' in status ? status.interval : undefined,
        healRatio: status.kind === 'seeded' ? status.healRatio : undefined,
        multiplier: status.kind === 'frozen' ? status.multiplier : undefined,
        extraCooldown:
          status.kind === 'paralyzed' ? status.extraCooldown : undefined
      })),
      abilities: player.abilityIds.slice(0, 4).map((id, abilityIndex) => {
        const def = id ? ABILITY_DEFS[id] : null;
        return {
          slot: ABILITY_SLOTS[abilityIndex] as AbilitySlot,
          id: id ?? '',
          name: def?.name ?? 'Sin asignar',
          type: def?.type ?? '',
          category: def?.category ?? 'status',
          cooldown: player.cooldowns[abilityIndex] ?? 0,
          duration:
            player.cooldownTotals[abilityIndex] || (def?.cooldown ?? 0),
          cooldownPenalty: player.cooldownPenalties[abilityIndex] ?? 0
        };
      }),
      shieldActive: player.damageReductionTimer > 0,
      armorRemaining: input.activeCastArmor(player),
      armorMax:
        player.activeCast && abilityArmor(player.activeCast.def) > 0
          ? abilityArmor(player.activeCast.def)
          : 0,
      commonAbility: commonOption
        ? {
            id: commonOption.id,
            name: commonOption.name,
            short: commonOption.short,
            passive: commonOption.passive,
            cooldown: player.cooldowns[4] ?? 0,
            duration: player.cooldownTotals[4] || (commonDef?.cooldown ?? 0),
            cooldownPenalty: player.cooldownPenalties[4] ?? 0,
            readyIn: regeneration
              ? Math.max(0, regeneration.delaySeconds - player.hiddenTimer)
              : null,
            active: regeneration ? player.regenerating : false,
            // Regeneración oculta el icono si no puede actuar; las pasivas de
            // disparador solo desaparecen con el jugador muerto.
            hidden: commonOption?.passive
              ? regeneration
                ? !player.alive ||
                  player.enemiesSeeing > 0 ||
                  player.hp >= player.maxHp
                : !player.alive
              : false,
            description: commonOption.description
          }
        : null,
      feed: input.killFeed,
      scores: { ...input.teamScores },
      mode: input.mode,
      winner: input.winner
    };
  });
}
