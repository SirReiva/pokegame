/**
 * Cargas y recarga de habilidades.
 *
 * `cooldowns[slot]` sigue siendo el tiempo restante, pero ahora representa el
 * tiempo hasta la siguiente carga. Una habilidad se puede usar mientras
 * `charges[slot]` sea mayor que 0; cada uso consume una y el paso del cooldown
 * devuelve una hasta el máximo declarado en la definición.
 */

import { ABILITY_DEFS, type AbilityDef } from '../abilities';
import { abilityMaxCharges } from '../core/abilities/charges';
import type { MatchPlayerState } from '../matchState';

/** Definición de la habilidad asignada a un slot, si existe. */
export function abilityDefForSlot(
  player: MatchPlayerState,
  slot: number
): AbilityDef | undefined {
  const id = player.abilityIds?.[slot];
  return id ? ABILITY_DEFS[id] : undefined;
}

/** Cargas máximas del slot según la definición de su habilidad. */
export function maxChargesForSlot(
  player: MatchPlayerState,
  slot: number
): number {
  return abilityMaxCharges(abilityDefForSlot(player, slot));
}

/** Deja todas las habilidades con sus cargas iniciales completas. */
export function fillCharges(player: MatchPlayerState): void {
  const count = Math.max(player.abilityIds?.length ?? 0, player.charges.length);
  for (let slot = 0; slot < count; slot++) {
    player.charges[slot] = maxChargesForSlot(player, slot);
  }
}

/** Avanza los temporizadores y devuelve una carga por cada cooldown vencido. */
export function stepChargeRecharge(
  player: MatchPlayerState,
  dt: number
): void {
  for (let slot = 0; slot < player.cooldowns.length; slot++) {
    const remaining = Math.max(0, player.cooldowns[slot] - dt);
    player.cooldowns[slot] = remaining;
    if (remaining > 0) continue;

    const max = maxChargesForSlot(player, slot);
    const charges = player.charges[slot] ?? 0;
    if (charges >= max) {
      player.charges[slot] = max;
      player.cooldowns[slot] = 0;
      player.cooldownTotals[slot] = 0;
      continue;
    }

    player.charges[slot] = charges + 1;
    if (player.charges[slot] < max) {
      const def = abilityDefForSlot(player, slot);
      // La recarga secuencial conserva la duración del ciclo en curso aunque se
      // usen más cargas mientras corre.
      const duration =
        player.cooldownTotals[slot] > 0
          ? player.cooldownTotals[slot]
          : (def?.cooldown ?? 0);
      player.cooldownTotals[slot] = duration;
      player.cooldowns[slot] = duration;
    } else {
      player.cooldowns[slot] = 0;
      player.cooldownTotals[slot] = 0;
    }
  }
}
