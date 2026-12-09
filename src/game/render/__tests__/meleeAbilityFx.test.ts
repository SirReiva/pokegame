import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ABILITY_DEFS } from '../../abilities.ts';
import { MELEE_ABILITY_FX } from '../fx/meleeAbilityFxSpecs.ts';

test('cada habilidad melee tiene una receta de VFX propia', () => {
  const melee = Object.values(ABILITY_DEFS).filter((def) => def.shape === 'melee');
  const missing = melee
    .filter((def) => !MELEE_ABILITY_FX[def.id])
    .map((def) => def.id);

  assert.deepEqual(missing, []);
});

test('cada receta usa al menos una capa custom', () => {
  for (const [id, spec] of Object.entries(MELEE_ABILITY_FX)) {
    assert.ok(
      spec.slash || spec.motes || spec.whoosh || spec.shockwave,
      `${id} no tiene ninguna capa`
    );
  }
});

test('las recetas no referencian habilidades inexistentes', () => {
  for (const id of Object.keys(MELEE_ABILITY_FX)) {
    assert.ok(ABILITY_DEFS[id], `${id} no existe en el catálogo`);
    assert.equal(ABILITY_DEFS[id].shape, 'melee', `${id} no es melee`);
  }
});
