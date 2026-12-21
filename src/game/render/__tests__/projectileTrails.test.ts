import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { ProjectileStyle } from '../../abilities.ts';
import { effectMotionWgsl } from '../../effectBatch.ts';
import { PROJECTILE_FLOW, PROJECTILE_FLOW_WGSL } from '../../projectileFlow.ts';
import { PROJECTILE_FACTORIES } from '../fx/factories.ts';
import { projectileLayers } from '../fx/projectileTrails.ts';

test('el shader de estelas tiene su equivalente registrado para WebGPU', () => {
  assert.equal(effectMotionWgsl(PROJECTILE_FLOW), PROJECTILE_FLOW_WGSL);
});

test('cada estilo de proyectil tiene estela y partículas con parámetros válidos', () => {
  for (const style of Object.keys(PROJECTILE_FACTORIES) as ProjectileStyle[]) {
    const layers = projectileLayers(style, [80, 175, 250]);
    assert.ok(layers.some(layer => layer.anim1?.[0] === 0), style);
    assert.ok(layers.some(layer => layer.anim1?.[0] === 2), style);
    for (const { anim0, anim1, anim2, color, alpha } of layers) {
      assert.ok(anim0 && anim1 && color && alpha && alpha > 0 && alpha <= 1, style);
      assert.ok([...anim0, ...anim1, ...(anim2 ?? []), ...color].every(Number.isFinite), style);
      assert.ok(anim0[0] > 0 && anim0[1] >= 0, style);
      if (anim1[0] === 2) assert.ok(anim2 && anim2[0] > 0, style);
    }
  }
});
