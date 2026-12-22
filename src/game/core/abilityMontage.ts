/**
 * Montaje de animación de una habilidad.
 *
 * Hay dos formas de describirlo:
 *
 * - `cast`: una sola animación cubre todo el casteo, `[0, startup + active]`.
 * - `windup` + `active`: una ventana de preparación y otra activa.
 *
 * El motor usa la duración real del clip del GLB. `hitAt` (en `AbilityClip`)
 * marca la fracción del clip donde ocurre el impacto, de modo que el efecto de
 * gameplay cae en esa pose.
 *
 * `active` admite dos formas:
 * - un `ClipSection` suelto que ocupa toda la ventana;
 * - `{ loop, tail }` para cargas que se repiten y terminan con una pose.
 *
 * No existe `recovery`: el fin de `active` es el fin del casteo.
 */

import type { AbilityClip, AnimationFit } from './animationScript';

/** Tramo de una ventana: clip exacto más cómo encajarlo en el tiempo. */
export interface ClipSection<Name extends string = string> {
  clip: AbilityClip<Name>;
  /** Fracción inicial del clip (0..1). Por defecto 0. */
  from?: number;
  /** Fracción final del clip (0..1). Por defecto 1. */
  to?: number;
  /** Estrategia de ajuste; por defecto `stretch`. */
  fit?: AnimationFit;
  /** Mantiene la última pose si la ventana es más larga que el clip. */
  hold?: boolean;
  /** Multiplicador de velocidad para `natural` y los bucles (1 = natural). */
  playback?: number;
  /**
   * El clip necesita el cuerpo entero: saltos, golpes con desplazamiento de
   * cadera y cualquier pose cuyo apoyo no viaja en la columna. Se reproduce en
   * la capa base aunque el lanzador se mueva, en vez de recortarse sobre la
   * locomoción.
   */
  fullBody?: boolean;
}

/** Ventana activa con un bucle y, opcionalmente, una pose final. */
export interface LoopTailSection<Name extends string = string> {
  loop: ClipSection<Name>;
  tail?: ClipSection<Name>;
  /** Fracción de la fase activa reservada a un ciclo completo antes del cierre. */
  loopFraction?: number;
}

export type ActiveSection<Name extends string = string> =
  | ClipSection<Name>
  | LoopTailSection<Name>;

/** Una sola animación para todo el casteo. */
export interface WholeCastMontage<Name extends string = string> {
  cast: ClipSection<Name>;
}

/** Preparación + ventana activa. */
export interface PhasedMontage<Name extends string = string> {
  windup?: ClipSection<Name>;
  active: ActiveSection<Name>;
}

export type AbilityMontage<Name extends string = string> =
  | WholeCastMontage<Name>
  | PhasedMontage<Name>;

/** Presentación declarada por una habilidad: un montaje o ninguna animación. */
export type AbilityAnimation<Name extends string = string> =
  | AbilityMontage<Name>
  | readonly [];

export function isAbilityMontage<Name extends string>(
  animation: AbilityAnimation<Name>
): animation is AbilityMontage<Name> {
  return !Array.isArray(animation);
}

export function isLoopTailSection<Name extends string>(
  section: ActiveSection<Name>
): section is LoopTailSection<Name> {
  return 'loop' in section;
}

export function isWholeCastMontage<Name extends string>(
  montage: AbilityMontage<Name>
): montage is WholeCastMontage<Name> {
  return 'cast' in montage;
}

/** Clips exactos declarados por un montaje (para validación y precalentado). */
export function abilityClipsOf<Name extends string>(
  animation: AbilityMontage<Name>
): AbilityClip<Name>[] {
  if (isWholeCastMontage(animation)) return [animation.cast.clip];

  const clips: AbilityClip<Name>[] = [];
  if (animation.windup) clips.push(animation.windup.clip);
  const active = animation.active;
  if (isLoopTailSection(active)) {
    clips.push(active.loop.clip);
    if (active.tail) clips.push(active.tail.clip);
  } else {
    clips.push(active.clip);
  }
  return clips;
}
