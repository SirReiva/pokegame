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
}
