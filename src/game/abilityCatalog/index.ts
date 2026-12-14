/**
 * Catálogo de habilidades por Pokémon.
 *
 * Cada archivo `<id>.ts` contiene las cuatro habilidades de esa especie. Las
 * habilidades compartidas se duplican con un id propio cuando otra especie
 * necesita tiempos, `hitAt` o balance distintos. Este índice solo las agrega
 * para que el motor siga consultando por id.
 */

import type { AbilityDef } from '../core/abilities/contract';

import { COMMON_ABILITIES } from './common';
import { POKEMON_0025 } from './0025';
import { POKEMON_0065 } from './0065';
import { POKEMON_0100 } from './0100';
import { POKEMON_0104 } from './0104';
import { POKEMON_0094 } from './0094';
import { POKEMON_0001 } from './0001';
import { POKEMON_0004 } from './0004';
import { POKEMON_0007 } from './0007';
import { POKEMON_0448 } from './0448';
import { POKEMON_0658 } from './0658';
import { POKEMON_0959 } from './0959';
import { POKEMON_0144 } from './0144';
import { POKEMON_0145 } from './0145';
import { POKEMON_0146 } from './0146';
import { POKEMON_0149 } from './0149';
import { POKEMON_0181 } from './0181';
import { POKEMON_0212 } from './0212';
import { POKEMON_0215 } from './0215';
import { POKEMON_0461 } from './0461';
import { POKEMON_0150 } from './0150';
import { POKEMON_0151 } from './0151';
import { POKEMON_0123 } from './0123';
import { POKEMON_0232 } from './0232';
import { POKEMON_0248 } from './0248';
import { POKEMON_0095 } from './0095';
import { POKEMON_0383 } from './0383';
import { POKEMON_0251 } from './0251';
import { POKEMON_0257 } from './0257';
import { POKEMON_0249 } from './0249';
import { POKEMON_0250 } from './0250';
import { POKEMON_0130 } from './0130';
import { POKEMON_0243 } from './0243';
import { POKEMON_0244 } from './0244';
import { POKEMON_0245 } from './0245';
import { POKEMON_0382 } from './0382';
import { POKEMON_0384 } from './0384';
import { POKEMON_0491 } from './0491';
import { POKEMON_0493 } from './0493';
import { POKEMON_0282 } from './0282';
import type { Moveset } from './kit';

const ABILITY_KITS = {
  '0025': POKEMON_0025,
  '0065': POKEMON_0065,
  '0100': POKEMON_0100,
  '0104': POKEMON_0104,
  '0094': POKEMON_0094,
  '0001': POKEMON_0001,
  '0004': POKEMON_0004,
  '0007': POKEMON_0007,
  '0448': POKEMON_0448,
  '0658': POKEMON_0658,
  '0144': POKEMON_0144,
  '0145': POKEMON_0145,
  '0146': POKEMON_0146,
  '0149': POKEMON_0149,
  '0181': POKEMON_0181,
  '0212': POKEMON_0212,
  '0215': POKEMON_0215,
  '0461': POKEMON_0461,
  '0150': POKEMON_0150,
  '0151': POKEMON_0151,
  '0123': POKEMON_0123,
  '0232': POKEMON_0232,
  '0248': POKEMON_0248,
  '0095': POKEMON_0095,
  '0383': POKEMON_0383,
  '0251': POKEMON_0251,
  '0257': POKEMON_0257,
  '0249': POKEMON_0249,
  '0250': POKEMON_0250,
  '0130': POKEMON_0130,
  '0243': POKEMON_0243,
  '0244': POKEMON_0244,
  '0245': POKEMON_0245,
  '0382': POKEMON_0382,
  '0384': POKEMON_0384,
  '0493': POKEMON_0493,
  '0491': POKEMON_0491,
  '0959': POKEMON_0959,
  '0282': POKEMON_0282
};

/** Definiciones agregadas; el motor consulta `ABILITY_DEFS[id]`. */
export const ABILITY_SPECS: Record<string, AbilityDef> = {
  ...COMMON_ABILITIES
};

/** Moveset de cada especie, en orden `[básica, habilidad 1, habilidad 2, habilidad 3]`. */
export const MOVESETS: Record<string, Moveset> = {};

for (const [pokemonId, kit] of Object.entries(ABILITY_KITS)) {
  Object.assign(ABILITY_SPECS, kit.abilities);
  MOVESETS[pokemonId] = kit.moveset;
}

export { ABILITY_KITS };
