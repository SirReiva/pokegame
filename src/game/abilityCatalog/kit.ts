import type { AbilityDef } from '../core/abilities/contract';
import type {
  PokemonModelAnimationName,
  PokemonModelId
} from '../modelAnimationNames';

/** Los cuatro huecos del moveset: básica, habilidad 1, habilidad 2 y 3. */
export type Moveset = [
  string | null,
  string | null,
  string | null,
  string | null
];

/**
 * Kit de habilidades de una especie.
 *
 * `Id` ata cada nombre de clip al union generado desde los GLB de esa especie:
 * `name: "attack01"` compila para Pikachu, pero un clip de otro modelo o un
 * typo no.
 */
export interface PokemonAbilityKit<Id extends PokemonModelId> {
  moveset: Moveset;
  abilities: Record<string, AbilityDef<PokemonModelAnimationName<Id>>>;
}
