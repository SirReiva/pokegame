import assert from 'node:assert/strict';
import { test } from 'node:test';
import { CONFIG } from '../config';
import {
  canCrossDeepWater,
  terrainSubmergeFraction
} from '../terrainTraversal';

test('Agua y Volador cruzan el agua profunda; el resto no', () => {
  assert.equal(canCrossDeepWater(['Water']), true);
  assert.equal(canCrossDeepWater(['Flying']), true);
  assert.equal(canCrossDeepWater(['Flying', 'Normal']), true);
  assert.equal(canCrossDeepWater(['Fire']), false);
  assert.equal(canCrossDeepWater([]), false);
});

test('los Pokémon voladores no se hunden en el terreno', () => {
  assert.equal(terrainSubmergeFraction('waterHigh', ['Flying']), 0);
  assert.equal(terrainSubmergeFraction('waterLow', ['Flying']), 0);
  assert.equal(terrainSubmergeFraction('poison', ['Flying']), 0);
});

test('el resto mantiene el hundimiento por terreno', () => {
  assert.equal(
    terrainSubmergeFraction('waterHigh', ['Water']),
    CONFIG.player.submergeDeep
  );
  assert.equal(
    terrainSubmergeFraction('waterLow', ['Water']),
    CONFIG.player.submergeShallow
  );
  assert.equal(
    terrainSubmergeFraction('poison', ['Grass']),
    CONFIG.player.submergeShallow
  );
  assert.equal(terrainSubmergeFraction('jungle', ['Grass']), 0);
});
