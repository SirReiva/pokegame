import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  levelFromXp,
  xpForLevel,
  xpPacingForMatch,
  xpStatus,
  xpToNext,
  XP_MAX_LEVEL
} from '../../xp.ts';

test('xpForLevel reproduce los umbrales acumulados', () => {
  assert.equal(xpForLevel(1), 0);
  assert.equal(xpForLevel(2), 40);
  assert.equal(xpForLevel(3), 100);
  assert.equal(xpForLevel(XP_MAX_LEVEL), 1080);
});

test('levelFromXp respeta los límites de nivel', () => {
  assert.equal(levelFromXp(0), 1);
  assert.equal(levelFromXp(39), 1);
  assert.equal(levelFromXp(40), 2);
  assert.equal(levelFromXp(99), 2);
  assert.equal(levelFromXp(100), 3);
  assert.equal(levelFromXp(999_999), XP_MAX_LEVEL);
  assert.equal(levelFromXp(Number.NaN), 1);
});

test('xpStatus reparte la XP dentro del nivel', () => {
  const start = xpStatus(0);
  assert.equal(start.level, 1);
  assert.equal(start.toNext, 40);
  assert.equal(start.progress, 0);

  const half = xpStatus(20);
  assert.equal(half.level, 1);
  assert.equal(half.intoLevel, 20);
  assert.equal(half.progress, 0.5);

  const maxed = xpStatus(1_000_000);
  assert.equal(maxed.level, XP_MAX_LEVEL);
  assert.equal(maxed.maxed, true);
  assert.equal(maxed.toNext, 0);
  assert.equal(maxed.progress, 1);
});

test('xpToNext no crece por encima del nivel máximo', () => {
  assert.equal(xpToNext(1), 40);
  assert.equal(xpToNext(2), 60);
  assert.equal(xpToNext(XP_MAX_LEVEL), 0);
  assert.equal(xpToNext(XP_MAX_LEVEL + 5), 0);
});

test('xpPacingForMatch escala la curva por duración y modo', () => {
  assert.equal(xpPacingForMatch({ durationSeconds: 300 }).thresholdScale, 1);
  assert.equal(xpPacingForMatch({ durationSeconds: 180 }).thresholdScale, 0.6);
  assert.equal(xpPacingForMatch({ durationSeconds: 480 }).thresholdScale, 1.6);
  assert.equal(
    xpPacingForMatch({ durationSeconds: 300, modeFactor: 1.15 })
      .thresholdScale,
    1.15
  );
  // Sin límite de tiempo se usa la duración de referencia.
  assert.equal(xpPacingForMatch({ durationSeconds: 0 }).thresholdScale, 1);
});

test('la curva ajustada mantiene coherentes umbrales y nivel', () => {
  const pacing = { thresholdScale: 0.5 };
  assert.equal(xpForLevel(1, pacing), 0);
  assert.equal(xpForLevel(2, pacing), 20);
  assert.equal(xpForLevel(3, pacing), 50);
  assert.equal(xpForLevel(XP_MAX_LEVEL, pacing), 540);
  assert.equal(xpToNext(1, pacing), 20);
  assert.equal(levelFromXp(19, pacing), 1);
  assert.equal(levelFromXp(20, pacing), 2);
  const status = xpStatus(10, pacing);
  assert.equal(status.level, 1);
  assert.equal(status.toNext, 20);
  assert.equal(status.progress, 0.5);
});

test('la curva ignora escalas inválidas y respeta el rango seguro', () => {
  assert.equal(xpForLevel(2, { thresholdScale: Number.NaN }), 40);
  assert.equal(xpForLevel(2, { thresholdScale: 0 }), 20);
  assert.equal(xpForLevel(2, { thresholdScale: 100 }), 100);
});
