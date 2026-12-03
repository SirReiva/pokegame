/**
 * Piezas básicas de un montaje de habilidad.
 *
 * Solo tipos: el compilador vive en `abilityMontage.ts`. La habilidad manda en
 * el tiempo (`startup + active`, sin `recovery`) y el montaje solo coloca clips
 * dentro de esa ventana.
 */

import type { TerrainId } from './terrain';

/**
 * Clip visual exacto de una habilidad.
 *
 * `name` es el nombre literal del clip dentro del GLB de esa especie, no un
 * nombre semántico. El catálogo lo tipa con `PokemonModelAnimationName<Id>` para
 * que un typo o un clip de otra especie no compile.
 */
export interface AbilityClip<Name extends string = string> {
  /** Nombre literal del clip en el GLB. */
  name: Name;
  /** Overrides del nombre literal por terreno. */
  terrain?: Partial<Record<TerrainId, Name>>;
  /** Fracción 0..1 del clip en la que ocurre el impacto. */
  hitAt?: number;
}

/**
 * Cómo encajar el tramo del clip en la ventana:
 * - `stretch`: estira para llenar la ventana.
 * - `trimStart`: recorta el inicio; si falta ventana, mantiene la primera pose.
 * - `trimEnd`: recorta el final; si falta ventana, mantiene la última pose con
 *   `hold`.
 * - `natural`: reproduce a su velocidad y recorta o deja hueco.
 */
export type AnimationFit = 'stretch' | 'trimStart' | 'trimEnd' | 'natural';

/** Tiempos de gameplay que acotan el montaje. */
export interface AnimationCastTiming {
  startup: number;
  active: number;
}
