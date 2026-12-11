/**
 * Intérprete de las pasivas de instinto.
 *
 * La simulación recorre las pasivas que declara cada jugador (`passiveIds`),
 * evalúa su efecto continuo en cada paso y dispara sus efectos cuando ocurre
 * un hecho. No hay suscripciones ni callbacks ocultos: el orden es el de la
 * lista y la resolución es síncrona y determinista.
 */

import {
  PASSIVES,
  type PassiveTickEffect,
  type PassiveTrigger,
  type PassiveTriggerEffect
} from '../core/abilities/passives';
import type { MatchPlayerState } from '../matchState';
import { XP_REWARDS, type XpSource } from '../xp';
import { abilityDefForSlot, maxChargesForSlot } from './charges';

export interface PassiveSystemHost {
  awardXp(player: MatchPlayerState, source: XpSource, amount: number): void;
  showHeal(player: MatchPlayerState, amount: number): void;
}

/** Gracia antes de resetear el contador de ocultación si la visibilidad parpadea. */
const REGEN_VISIBILITY_GRACE = 0.2;

/** Reinicia el estado de la regeneración pasiva. */
export function breakRegen(player: MatchPlayerState): void {
  player.hiddenTimer = 0;
  player.regenGraceTimer = 0;
  player.regenAccumulator = 0;
  player.regenerating = false;
}

/**
 * Avanza las pasivas continuas de todos los jugadores. Hoy solo Regeneración
 * tiene un efecto por tick; las demás se resuelven por disparadores.
 */
export function stepPassives(
  players: readonly MatchPlayerState[],
  dt: number,
  host: PassiveSystemHost
): void {
  for (const player of players) {
    if (!player.alive) {
      breakRegen(player);
      continue;
    }

    let hasRegeneration = false;
    for (const id of player.passiveIds) {
      const tick = PASSIVES[id]?.tick;
      if (!tick) continue;
      switch (tick.type) {
        case 'regeneration':
          hasRegeneration = true;
          stepRegeneration(host, player, tick, dt);
          break;
      }
    }
    // Un jugador sin Regeneración no debe conservar contadores viejos.
    if (!hasRegeneration) breakRegen(player);
  }
}

/**
 * Dispara las pasivas del jugador afectado por un hecho ya consumado.
 *
 * El llamador decide el momento: en un KO, la baja ya está contabilizada
 * cuando se invoca. Una pasiva nunca se dispara dos veces por el mismo hecho.
 */
export function firePassiveTriggers(
  host: PassiveSystemHost,
  trigger: PassiveTrigger
): void {
  const player = trigger.killer;
  // Un intercambio en el que el killer muere primero no le da la pasiva.
  if (!player.alive) return;

  for (const id of player.passiveIds) {
    const effect = PASSIVES[id]?.on?.[trigger.kind];
    if (effect) applyTriggerEffect(host, player, effect, trigger);
  }
}

function applyTriggerEffect(
  _host: PassiveSystemHost,
  player: MatchPlayerState,
  effect: PassiveTriggerEffect,
  _trigger: PassiveTrigger
): void {
  switch (effect.type) {
    case 'resetCooldowns':
      resetCooldowns(player);
      break;
  }
}

/**
 * Deja todas las habilidades listas de nuevo. Es un reinicio de recarga, no
 * de casteo: no cancela una habilidad en curso ni toca sus tiempos.
 */
function resetCooldowns(player: MatchPlayerState): void {
  player.cooldowns.fill(0);
  // Frenesí devuelve una carga a cada habilidad, no el máximo completo. Las
  // que sigan por debajo del tope empiezan a recargar desde ahora.
  for (let slot = 0; slot < player.charges.length; slot++) {
    const max = maxChargesForSlot(player, slot);
    const next = Math.min(max, (player.charges[slot] ?? 0) + 1);
    player.charges[slot] = next;
    if (next < max) {
      const def = abilityDefForSlot(player, slot);
      const duration =
        player.cooldownTotals[slot] > 0
          ? player.cooldownTotals[slot]
          : (def?.cooldown ?? 0);
      player.cooldowns[slot] = duration;
      player.cooldownTotals[slot] = duration;
    } else {
      player.cooldownTotals[slot] = 0;
    }
  }
  player.repeatAbilityId = null;
  player.repeatAbilityCount = 0;
  player.repeatAbilityAt = 0;
}

/**
 * Regeneración: tras `delaySeconds` oculto, cura `hpPerSecond` PV/s mientras
 * siga oculto. Usa `enemiesSeeing` y una gracia para que un frame de
 * visibilidad en el borde no reinicie el contador.
 */
function stepRegeneration(
  host: PassiveSystemHost,
  player: MatchPlayerState,
  effect: PassiveTickEffect,
  dt: number
): void {
  if (player.enemiesSeeing > 0) {
    player.regenGraceTimer += dt;
    if (player.regenGraceTimer >= REGEN_VISIBILITY_GRACE) {
      player.hiddenTimer = 0;
      player.regenAccumulator = 0;
      player.regenerating = false;
    }
    return;
  }

  player.regenGraceTimer = 0;
  player.hiddenTimer += dt;
  if (player.hiddenTimer < effect.delaySeconds || player.hp >= player.maxHp) {
    player.regenerating = false;
    return;
  }

  player.regenerating = true;
  player.regenAccumulator += dt * effect.hpPerSecond;
  const whole = Math.floor(player.regenAccumulator);
  if (whole <= 0) return;
  player.regenAccumulator -= whole;
  const before = player.hp;
  player.hp = Math.min(player.maxHp, player.hp + whole);
  const healed = player.hp - before;
  if (healed > 0) {
    player.abilityHealing += healed;
    host.awardXp(player, 'healing', healed * XP_REWARDS.healingPerHp);
    host.showHeal(player, healed);
  }
  if (player.hp >= player.maxHp) player.regenerating = false;
}
