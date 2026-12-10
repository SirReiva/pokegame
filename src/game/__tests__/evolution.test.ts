import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  evolutionBaseId,
  evolutionFor,
  evolutionLevelReached,
  evolutionLine,
  evolutionStatus,
  evolutionTargetId
} from '../core/evolution.ts';
import { levelFromXp, xpForLevel } from '../core/xp.ts';

test('Sneasel evoluciona a Weavile a partir del nivel 5', () => {
  assert.deepEqual(evolutionFor('0215'), { to: '0461', minLevel: 5 });
  assert.equal(evolutionTargetId('0215'), '0461');
  assert.equal(evolutionLevelReached('0215', 4), false);
  assert.equal(evolutionLevelReached('0215', 5), true);
});

test('una especie ya evolucionada no vuelve a evolucionar', () => {
  assert.equal(evolutionFor('0461'), null);
  assert.equal(evolutionTargetId('0461'), null);
  assert.equal(evolutionLevelReached('0461', 10), false);
});

test('la línea evolutiva reúne la especie base y su evolución', () => {
  assert.equal(evolutionBaseId('0215'), '0215');
  assert.equal(evolutionBaseId('0461'), '0215');
  assert.deepEqual(evolutionLine('0215').sort(), ['0215', '0461']);
  assert.deepEqual(evolutionLine('0461').sort(), ['0215', '0461']);
  // Una especie sin evolución forma una línea de una sola especie.
  assert.deepEqual(evolutionLine('0001'), ['0001']);
});

test('el umbral se mide con el nivel real de XP', () => {
  const beforeLevel5 = xpForLevel(5) - 1;
  assert.equal(levelFromXp(beforeLevel5), 4);
  assert.equal(evolutionLevelReached('0215', levelFromXp(beforeLevel5)), false);
  assert.equal(evolutionLevelReached('0215', levelFromXp(xpForLevel(5))), true);
});

test('el estado del HUD distingue nivel, ocultación y disponibilidad', () => {
  assert.equal(evolutionStatus('0461', 10, true), null);
  assert.deepEqual(evolutionStatus('0215', 4, true), {
    targetId: '0461',
    minLevel: 5,
    level: 4,
    levelMet: false,
    hidden: true,
    ready: false
  });
  assert.deepEqual(evolutionStatus('0215', 5, false), {
    targetId: '0461',
    minLevel: 5,
    level: 5,
    levelMet: true,
    hidden: false,
    ready: false
  });
  assert.equal(evolutionStatus('0215', 5, true)?.ready, true);
});
