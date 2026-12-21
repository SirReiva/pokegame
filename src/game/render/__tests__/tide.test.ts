import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ABILITY_DEFS } from '../../abilities.ts';
import { effectMotionWgsl } from '../../effectBatch.ts';
import { TIDE, TIDE_WGSL } from '../../tideMotion.ts';
import { TIDE_PULSE, tideGrid } from '../fx/aoeWater.ts';

test('Marea emite una ola por pulso y tiene shader para WebGPU', () => {
  const def = ABILITY_DEFS.marea;
  assert.ok(def.shape === 'aoe' && def.tick?.mode === 'overtime-global');
  assert.equal(TIDE_PULSE, def.tick.tickInterval);
  assert.equal(effectMotionWgsl(TIDE), TIDE_WGSL);
});

test('la malla de Marea cubre el disco con triángulos orientados hacia arriba', () => {
  const { positions, indices } = tideGrid();
  for (let i = 0; i < positions.length; i += 3) {
    const r = positions[i + 1];
    assert.ok(r <= 1 && Math.abs(Math.hypot(positions[i], positions[i + 2]) - r) < 1e-6);
  }
  let area = 0;
  for (let i = 0; i < indices.length; i += 3) {
    const a = 3 * indices[i];
    const b = 3 * indices[i + 1];
    const c = 3 * indices[i + 2];
    const cross = (positions[b + 2] - positions[a + 2]) * (positions[c] - positions[a])
      - (positions[b] - positions[a]) * (positions[c + 2] - positions[a + 2]);
    assert.ok(cross > 0);
    area += cross / 2;
  }
  assert.ok(Math.abs(area - Math.PI) < 0.002);
});
