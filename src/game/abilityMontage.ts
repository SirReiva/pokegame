/**
 * Compilador de montajes de habilidad.
 *
 * Los montajes usan la duración real del clip del GLB y `AbilityClip.hitAt`.
 *
 * Un montaje puede ser:
 * - `{ cast }`: una sola animación cubre `[0, startup + active]`.
 * - `{ windup, active }`: preparación y ventana activa.
 *
 * Los segmentos resultantes llevan `clipFrom`/`clipTo` normalizados y
 * `clipRate` (fracción del clip por segundo). El runtime los usa para fijar el
 * tiempo real del clip visual.
 */

import {
  isLoopTailSection,
  isWholeCastMontage,
  type AbilityMontage,
  type ClipSection
} from './core/abilityMontage';
import type { AbilityClip, AnimationCastTiming } from './core/animationScript';
import type {
  CastImpact,
  CastPlan,
  CastSegment
} from './core/castPlan';

const EPSILON = 1e-6;
const MIN_SPEED = 0.05;

/** Opciones de compilación de un plan. */
export interface CastPlanOptions {
  /**
   * Duración real del clip visual, en segundos, para el terreno actual.
   * Sin este dato, `natural`/`trim` degradan a `stretch` y el tail requiere `loopFraction`.
   */
  clipDuration?: (clip: AbilityClip) => number | null;
}

interface ClipRange {
  from: number;
  to: number;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function clipDuration(
  clip: AbilityClip,
  options: CastPlanOptions
): number | null {
  const duration = options.clipDuration?.(clip) ?? null;
  return duration !== null && Number.isFinite(duration) && duration > 0
    ? duration
    : null;
}

function rangeOf(section: ClipSection, fallback: ClipRange): ClipRange {
  const from = clamp01(section.from ?? fallback.from);
  const to = clamp01(section.to ?? fallback.to);
  return to > from ? { from, to } : { from, to: from };
}

function pushSegment(
  segments: CastSegment[],
  section: ClipSection,
  startAt: number,
  endAt: number,
  range: ClipRange,
  rate: number,
  loop: boolean
): void {
  if (endAt - startAt <= EPSILON) return;
  // Un tramo vacío solo es válido para una pose mantenida (`rate = 0`).
  if (range.to - range.from <= EPSILON && rate !== 0) return;
  segments.push({
    clip: section.clip,
    clipFrom: range.from,
    clipTo: range.to,
    clipRate: rate,
    startAt,
    endAt,
    playback: loop ? Math.max(MIN_SPEED, section.playback ?? 1) : 1,
    loop,
    fullBody: section.fullBody === true
  });
}

/**
 * Añade una sección a un segmento, aplicando `fit`/`hold`/`playback`.
 *
 * En `stretch` la sección llena la ventana exactamente. En el resto de modos se
 * usa la duración real del clip; si no se conoce, se comporta como `stretch`.
 */
function addSection(
  segments: CastSegment[],
  section: ClipSection,
  startAt: number,
  endAt: number,
  fallback: ClipRange,
  options: CastPlanOptions,
  loop?: 'repeat' | 'single'
): void {
  const window = endAt - startAt;
  if (window <= EPSILON) return;

  const range = rangeOf(section, fallback);
  const span = range.to - range.from;
  if (span <= EPSILON) return;

  const speed = Math.max(MIN_SPEED, section.playback ?? 1);
  const duration = clipDuration(section.clip, options);

  if (loop) {
    // Sin duración real no se puede saber el periodo natural del bucle; se
    // marca como loop igualmente para que el runtime lo trate como tal.
    pushSegment(
      segments,
      section,
      startAt,
      endAt,
      range,
      loop === 'single' || duration === null ? span / window : speed / duration,
      true
    );
    return;
  }

  const fit = section.fit ?? 'stretch';
  if (fit === 'stretch' || duration === null) {
    pushSegment(segments, section, startAt, endAt, range, span / window, false);
    return;
  }

  const rate = speed / duration;
  const natural = span / rate;

  if (fit === 'natural') {
    if (natural <= window + EPSILON) {
      const segmentEnd = Math.min(endAt, startAt + natural);
      pushSegment(segments, section, startAt, segmentEnd, range, rate, false);
      if (section.hold && segmentEnd < endAt - EPSILON) {
        pushSegment(
          segments,
          section,
          segmentEnd,
          endAt,
          { from: range.to, to: range.to },
          0,
          false
        );
      }
    } else {
      const visibleTo = range.from + rate * window;
      pushSegment(
        segments,
        section,
        startAt,
        endAt,
        { from: range.from, to: Math.min(range.to, visibleTo) },
        rate,
        false
      );
    }
    return;
  }

  if (fit === 'trimStart') {
    if (natural <= window + EPSILON) {
      const delay = Math.max(0, window - natural);
      if (delay > EPSILON) {
        pushSegment(
          segments,
          section,
          startAt,
          startAt + delay,
          { from: range.from, to: range.from },
          0,
          false
        );
      }
      pushSegment(
        segments,
        section,
        startAt + delay,
        endAt,
        range,
        rate,
        false
      );
    } else {
      const trimmedFrom = range.to - rate * window;
      pushSegment(
        segments,
        section,
        startAt,
        endAt,
        { from: Math.max(range.from, trimmedFrom), to: range.to },
        rate,
        false
      );
    }
    return;
  }

  // trimEnd
  if (natural <= window + EPSILON) {
    const segmentEnd = Math.min(endAt, startAt + natural);
    pushSegment(segments, section, startAt, segmentEnd, range, rate, false);
    if (section.hold && segmentEnd < endAt - EPSILON) {
      pushSegment(
        segments,
        section,
        segmentEnd,
        endAt,
        { from: range.to, to: range.to },
        0,
        false
      );
    }
  } else {
    const trimmedTo = range.from + rate * window;
    pushSegment(
      segments,
      section,
      startAt,
      endAt,
      { from: range.from, to: Math.min(range.to, trimmedTo) },
      rate,
      false
    );
  }
}

/** Duración natural de una sección con la duración real del clip. */
function sectionDuration(
  section: ClipSection,
  options: CastPlanOptions
): number | null {
  const duration = clipDuration(section.clip, options);
  if (duration === null) return null;
  const range = rangeOf(section, { from: 0, to: 1 });
  const speed = Math.max(MIN_SPEED, section.playback ?? 1);
  return ((range.to - range.from) * duration) / speed;
}

function normalizeSegments(segments: CastSegment[]): CastSegment[] {
  const sorted = [...segments].sort(
    (a, b) => a.startAt - b.startAt || a.endAt - b.endAt
  );
  const result: CastSegment[] = [];
  for (const segment of sorted) {
    const previous = result[result.length - 1];
    if (previous && segment.startAt < previous.endAt - EPSILON) {
      previous.endAt = segment.startAt;
      if (previous.endAt - previous.startAt <= EPSILON) result.pop();
    }
    if (segment.endAt - segment.startAt > EPSILON) result.push(segment);
  }
  return result;
}

/**
 * Compila el montaje dentro de los tiempos reales de la habilidad.
 */
export function compileAbilityMontage(
  montage: AbilityMontage,
  timing: AnimationCastTiming,
  options: CastPlanOptions = {}
): CastPlan {
  const effectAt = Math.max(0, timing.startup);
  const castEnd = effectAt + Math.max(0, timing.active);
  const castWindow = castEnd - effectAt;

  const segments: CastSegment[] = [];
  let impact: CastImpact | null = null;

  if (isWholeCastMontage(montage)) {
    const section = montage.cast;
    const hitAt = section.clip.hitAt;
    if (hitAt !== undefined && effectAt > EPSILON) {
      addSection(
        segments,
        section,
        0,
        effectAt,
        { from: 0, to: hitAt },
        options
      );
      addSection(
        segments,
        section,
        effectAt,
        castEnd,
        { from: hitAt, to: 1 },
        options
      );
      impact = { clip: section.clip, at: hitAt };
    } else {
      const from = hitAt ?? 0;
      addSection(segments, section, 0, castEnd, { from, to: 1 }, options);
      if (hitAt !== undefined) {
        impact = { clip: section.clip, at: hitAt };
      }
    }
  } else {
    const active = montage.active;
    if (montage.windup) {
      const windupHit = montage.windup.clip.hitAt;
      addSection(
        segments,
        montage.windup,
        0,
        effectAt,
        { from: 0, to: windupHit ?? 1 },
        options
      );
    }

    if (isLoopTailSection(active)) {
      let tailStart = castEnd;
      const fraction = active.tail ? active.loopFraction : undefined;
      if (active.tail) {
        tailStart = fraction === undefined
          ? castEnd - Math.min(castWindow, sectionDuration(active.tail, options) ?? 0)
          : effectAt + castWindow * clamp01(fraction);
        addSection(
          segments,
          active.tail,
          Math.max(effectAt, tailStart),
          castEnd,
          { from: 0, to: 1 },
          options
        );
      }
      if (tailStart > effectAt + EPSILON) {
        const hitAt = active.loop.clip.hitAt;
        if (hitAt !== undefined) impact = { clip: active.loop.clip, at: hitAt };
        addSection(
          segments,
          active.loop,
          effectAt,
          tailStart,
          { from: hitAt ?? 0, to: 1 },
          options,
          fraction === undefined ? 'repeat' : 'single'
        );
      }
    } else {
      const hitAt = active.clip.hitAt;
      addSection(
        segments,
        active,
        effectAt,
        castEnd,
        { from: hitAt ?? 0, to: 1 },
        options
      );
      if (hitAt !== undefined) {
        impact = { clip: active.clip, at: hitAt };
      }
    }
  }

  const normalized = normalizeSegments(segments);
  const animationEndAt =
    normalized.length > 0
      ? normalized.reduce(
          (latest, segment) => Math.max(latest, segment.endAt),
          0
        )
      : castEnd;

  return {
    segments: normalized,
    effectAt,
    activeEnd: castEnd,
    endAt: castEnd,
    animationEndAt,
    impact
  };
}
