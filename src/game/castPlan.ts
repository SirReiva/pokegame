/**
 * Presentación de un casteo.
 *
 * Cada `AbilityDef` declara un `AbilityMontage` con clips exactos (o `[]` si no
 * tiene animación). `buildCastPlan` lo compila a segmentos absolutos. El
 * gameplay manda: `startup + active` es el presupuesto máximo; no hay recovery.
 */

import type { AbilityDef } from './core/abilities/contract';
import {
  compileAbilityMontage,
  type CastPlanOptions
} from './abilityMontage';
import { isAbilityMontage } from './core/abilityMontage';
import type { CastPlan, CastSegment } from './core/castPlan';

export type { CastPlan, CastSegment } from './core/castPlan';
export type { CastPlanOptions } from './abilityMontage';

const EPSILON = 1e-6;

/**
 * Compila el montaje de la habilidad dentro de sus tiempos de gameplay.
 */
export function buildCastPlan(
  def: AbilityDef,
  options: CastPlanOptions = {}
): CastPlan {
  const timing = {
    startup: def.startUp.time,
    active: def.active.time
  };
  if (isAbilityMontage(def.animation)) {
    return compileAbilityMontage(def.animation, timing, options);
  }
  return emptyCastPlan(timing);
}

/** Plan sin animación: el cuerpo mantiene su estado base durante el casteo. */
function emptyCastPlan(timing: { startup: number; active: number }): CastPlan {
  const effectAt = Math.max(0, timing.startup);
  const castEnd = effectAt + Math.max(0, timing.active);
  return {
    segments: [],
    effectAt,
    activeEnd: castEnd,
    endAt: castEnd,
    animationEndAt: castEnd,
    impact: null
  };
}

/**
 * Fracción (0..1) del clip visual que debe dibujarse en `elapsed` para un
 * segmento.
 */
export function clipProgressForSegment(
  segment: CastSegment,
  elapsed: number
): number {
  const from = segment.clipFrom;
  const to = segment.clipTo;
  const local = Math.max(0, elapsed - segment.startAt);
  const rate = segment.clipRate;
  let progress = from + local * rate;
  if (segment.loop) {
    const span = to - from;
    progress =
      span > EPSILON
        ? from + ((((progress - from) % span) + span) % span)
        : from;
  } else {
    progress = Math.min(to, Math.max(from, progress));
  }
  return progress;
}

/** Segmento que cubre `elapsed`, o `null` si el plan está en un hueco. */
export function segmentAt(
  plan: CastPlan,
  elapsed: number
): CastSegment | null {
  for (const segment of plan.segments) {
    if (elapsed >= segment.startAt && elapsed < segment.endAt) return segment;
  }
  return null;
}
