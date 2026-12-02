/** Catálogo completo, dividido por forma para respetar el límite de líneas. */

import type { AbilityDef } from '../core/abilities/contract';

import { AOE_1 } from './aoe-1';
import { AOE_2 } from './aoe-2';
import { BEAM_1 } from './beam-1';
import { DASH_1 } from './dash-1';
import { MELEE_1 } from './melee-1';
import { MELEE_2 } from './melee-2';
import { PROJECTILE_1 } from './projectile-1';
import { SELF_1 } from './self-1';

export const ABILITY_SPECS: Record<string, AbilityDef> = {
  ...AOE_1,
  ...AOE_2,
  ...BEAM_1,
  ...DASH_1,
  ...MELEE_1,
  ...MELEE_2,
  ...PROJECTILE_1,
  ...SELF_1
};
