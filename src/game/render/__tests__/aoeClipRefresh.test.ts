import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  AOE_CLIP_REFRESH_MS,
  aoeClipRefreshDue
} from '../fx/aoeClip.ts';

test('el recorte LOS se recalcula a la cadencia configurada', () => {
  assert.equal(aoeClipRefreshDue(1000, 1000 - AOE_CLIP_REFRESH_MS + 1), false);
  assert.equal(aoeClipRefreshDue(1000, 1000 - AOE_CLIP_REFRESH_MS), true);
});

test('un cambio de colliders fuerza el recálculo sin esperar', () => {
  assert.equal(aoeClipRefreshDue(1000, 1000, true), true);
});

test('el primer refresco (sin marca previa) siempre ocurre', () => {
  assert.equal(aoeClipRefreshDue(1000, -Infinity), true);
});
