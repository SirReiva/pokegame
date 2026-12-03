import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  abilityClipState,
  resolveAbilityModelClip,
  stripSourcePrefix,
  withoutDuplicate
} from '../modelClips.ts';

interface FakeClip {
  name: string;
  track: { duration: number };
}

function clip(name: string): FakeClip {
  return { name, track: { duration: 1 } };
}

function model(clipsByName: Record<string, FakeClip> = {}) {
  return { clipsByName };
}

test('resolveAbilityModelClip usa el nombre exacto del GLB', () => {
  const attack01 = clip('attack01');
  const resolved = resolveAbilityModelClip(model({ attack01 }), {
    name: 'attack01'
  });
  assert.equal(resolved, attack01);
});

test('resolveAbilityModelClip respeta la variante de terreno', () => {
  const water = clip('attack01 [set2]');
  const resolved = resolveAbilityModelClip(
    model({ 'attack01 [set2]': water }),
    { name: 'attack01', terrain: { waterLow: 'attack01 [set2]' } },
    'waterLow'
  );
  assert.equal(resolved, water);
});

test('resolveAbilityModelClip devuelve null sin nombre exacto', () => {
  const resolved = resolveAbilityModelClip(model({ idle: clip('idle') }), {
    name: 'missing'
  });
  assert.equal(resolved, null);
});

test('abilityClipState aísla el clip visual del estado base', () => {
  assert.equal(abilityClipState(clip('attack01')), 'ability:attack01');
  assert.equal(abilityClipState(clip('attack01 [set2]')), 'ability:attack01 [set2]');
});

test('stripSourcePrefix conserva el set de variante y quita el prefijo', () => {
  assert.equal(
    stripSourcePrefix('pm0725_11_00_00030_walk01_loop'),
    '00030_walk01_loop'
  );
  assert.equal(stripSourcePrefix('attack01 [set2]'), 'attack01 [set2]');
  assert.equal(withoutDuplicate('attack01.001'), 'attack01');
});
