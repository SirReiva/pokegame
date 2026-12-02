/**
 * Evaluación de habilidades de apoyo con objetivo aliado.
 *
 * Las áreas de apoyo nacen en el lanzador y viven en `bot.ts`; este módulo
 * cubre los proyectiles con `target.ally`, que sí necesitan elegir un aliado
 * concreto al que apuntar.
 */

import type { AbilityDef } from '../abilities';
import {
  abilityRange,
  abilityTargetsAllies,
  allyEffect
} from '../abilityRuntime';
import { segmentBlockedByColliders } from '../combat';
import type { MatchPlayerState } from '../matchState';
import type { Collider } from '../world';

/** Vida faltante mínima para gastar una curación en un aliado. */
export const SUPPORT_MIN_MISSING_HP = 0.2;
/** Puntos por cada 100 % de vida máxima que la curación puede recuperar. */
export const SUPPORT_ALLY_HEAL_SCORE = 110;
/** Puntos por cada estado que el proyectil puede limpiar del aliado. */
export const SUPPORT_CLEANSE_SCORE = 45;

export interface AllySupportPlan {
  score: number;
  target: MatchPlayerState | null;
}

const NO_PLAN: AllySupportPlan = { score: 0, target: null };

/**
 * Busca el mejor aliado herido al que apuntar con un proyectil de apoyo.
 * Solo cuenta la curación y la limpieza; los buffs sin curación no justifican
 * gastar el proyectil fuera de combate.
 */
export function projectileAllySupportPlan(
  self: MatchPlayerState,
  players: readonly MatchPlayerState[],
  def: AbilityDef,
  colliders: readonly Collider[]
): AllySupportPlan {
  if (def.shape !== 'projectile') return NO_PLAN;
  if (!abilityTargetsAllies(def)) return NO_PLAN;
  const ally = allyEffect(def);
  if (!ally) return NO_PLAN;

  const range = abilityRange(def);
  let bestScore = 0;
  let bestDistance = Infinity;
  let bestTarget: MatchPlayerState | null = null;

  for (const target of players) {
    if (target === self || target.team !== self.team || !target.alive) continue;
    const distance = Math.hypot(target.x - self.x, target.z - self.z);
    if (distance > range + target.hitRadius) continue;
    if (
      segmentBlockedByColliders(
        self.x,
        self.z,
        target.x,
        target.z,
        colliders
      )
    ) {
      continue;
    }

    const missingHp = Math.max(0, target.maxHp - target.hp);
    const missingFraction = missingHp / Math.max(1, target.maxHp);
    let score = 0;

    if (ally.heal && missingFraction >= SUPPORT_MIN_MISSING_HP) {
      const heal =
        'fraction' in ally.heal
          ? ally.heal.fraction * target.maxHp
          : ally.heal.amount;
      const healed = Math.min(missingHp, Math.max(0, heal));
      score +=
        (healed / Math.max(1, target.maxHp)) * SUPPORT_ALLY_HEAL_SCORE;
    }

    const cleanse = ally.cleanse ?? [];
    if (cleanse.length > 0) {
      for (const status of target.statuses) {
        if (cleanse.includes(status.kind)) score += SUPPORT_CLEANSE_SCORE;
      }
    }

    if (score <= 0) continue;
    if (score > bestScore || (score === bestScore && distance < bestDistance)) {
      bestScore = score;
      bestDistance = distance;
      bestTarget = target;
    }
  }

  return bestTarget ? { score: bestScore, target: bestTarget } : NO_PLAN;
}
