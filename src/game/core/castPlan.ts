/**
 * Contratos del plan de presentación de un casteo.
 *
 * Solo tipos: la lógica que los construye vive en `castPlan.ts`. Se separan para
 * que el estado de la partida no dependa del módulo de animación. Cada segmento
 * fija un rango normalizado de un clip visual exacto del GLB.
 */

import type { AbilityClip } from './animationScript';

/** Tramo de un clip visual que se reproduce durante una ventana del casteo. */
export interface CastSegment {
  /** Clip visual exacto del modelo. */
  clip: AbilityClip;
  /** Fracción inicial del clip (0..1). */
  clipFrom: number;
  /** Fracción final del clip (0..1). */
  clipTo: number;
  /** Fracción del clip por segundo. */
  clipRate: number;
  /** Ventana de casteo en la que se reproduce. */
  startAt: number;
  endAt: number;
  /** Velocidad del clip (1 = natural). */
  playback: number;
  /** `true` para repetir el clip mientras dure la ventana (cargas). */
  loop: boolean;
  /**
   * `true` si el clip mueve el cuerpo entero (saltos, golpes con cadera) y no
   * admite la capa de locomoción aunque el lanzador se desplace.
   */
  fullBody?: boolean;
}

/** Pose de impacto que el runtime fuerza durante un par de frames. */
export interface CastImpact {
  clip: AbilityClip;
  /** Fracción 0..1 del clip visual en la que cae el impacto. */
  at: number;
}

export interface CastPlan {
  segments: CastSegment[];
  /** Instante del efecto (= `def.startup`). */
  effectAt: number;
  /** Fin de la ventana activa (= `startup + active`). */
  activeEnd: number;
  /** Fin del casteo (= `startup + active`). */
  endAt: number;
  /**
   * Instante en el que termina de dibujarse el clip de lanzamiento. Si no hay
   * animación de lanzamiento, coincide con `endAt`.
   */
  animationEndAt: number;
  /** Impacto del clip de lanzamiento, para forzar la pose. `null` si no hay. */
  impact: CastImpact | null;
}
