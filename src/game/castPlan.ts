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

/** La capa del torso debe haber entrado por completo al disparar el efecto. */
export function castLayerWeight(plan: CastPlan, elapsed: number): number {
  const rise = Math.min(0.06, plan.effectAt * 0.5);
  if (elapsed >= rise) return 1;
  const t = Math.max(0, elapsed / rise);
  return t * t * (3 - 2 * t);
}

/**
 * Reloj visual absoluto. Las curvas conservan los extremos del tramo y la
 * pose de impacto, incluso al saltar frames. Los bucles y desplazamientos
 * mantienen su velocidad para que los apoyos sigan al movimiento.
 */
export function castPoseProgress(
  plan: CastPlan,
  segment: CastSegment,
  elapsed: number,
  shape: AbilityDef['shape']
): number {
  const duration = segment.endAt - segment.startAt;
  if (!plan.impact || segment.loop || !segment.clipRate || shape === 'dash' ||
      duration <= EPSILON || elapsed <= segment.startAt || elapsed >= segment.endAt) {
    return clipProgressForSegment(segment, elapsed);
  }

  const local = elapsed - segment.startAt;
  const strike = shape === 'melee' || shape === 'grapple';
  let t = local / duration;
  if (segment.endAt === plan.effectAt) {
    // Conserva el arranque y concentra el impulso al final de la preparación.
    const drive = strike ? 0.85 : shape === 'projectile' ? 0.65 : 0.45;
    t -= drive * t * t * (1 - t);
  } else if (segment.startAt === plan.effectAt) {
    // Breve acento dentro de la ventana activa, sin añadir tiempo al casteo.
    const accent = strike ? 0.032 : shape === 'aoe' ? 0.026 : 0.016;
    const hold = shape === 'melee'
      ? Math.min(duration * 0.18, 0.04)
      : Math.min(duration * 0.12, accent);
    t = Math.max(0, local - hold) / (duration - hold);
    // Los haces sostienen la postura de emisión; los golpes vuelven antes.
    // En melee, salir de la pose y volver a locomoción con velocidad cero.
    const release = shape === 'melee' ? 1 : strike ? 0.42 : shape === 'beam' ? 0.88 : 0.68;
    t += release * t * (1 - t) * (2 * t - 1);
  } else {
    return clipProgressForSegment(segment, elapsed);
  }
  return clipProgressForSegment(segment, segment.startAt + t * duration);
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
