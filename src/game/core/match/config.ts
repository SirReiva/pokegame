/** Configuración de una plaza que viaja del lobby al motor. */

import type { CommonAbilityId } from '../abilities/common';
import type { Team } from '../team';

export type BotDifficulty =
  | 'easy'
  | 'normal'
  | 'hard'
  | 'expert'
  | 'adaptive';

/**
 * Cerebro de una plaza de bot. `rules` es la IA determinista de siempre;
 * `director` añade la capa opcional del modelo local de Chrome.
 */
export type BotBrain = 'rules' | 'director';

/**
 * Variante de color de un modelo. `rare` es la skin shiny horneada en los GLB
 * de ZA (materiales `@rare`); en el resto de modelos no existe y se usa la
 * normal.
 */
export type PokemonSkin = 'normal' | 'rare';

export interface MatchPlayerConfig {
  slot: number;
  name: string;
  deviceId: string;
  deviceKind: 'keyboard' | 'gamepad';
  team: Team;
  pokemonId: string;
  commonAbilityId: CommonAbilityId;
  /** Skin elegida en el roster; si falta, se usa la normal. */
  skin?: PokemonSkin;
  isBot?: boolean;
  botDifficulty?: BotDifficulty;
  /** Cerebro del bot; si falta, se usa la IA de reglas. */
  botBrain?: BotBrain;
}
