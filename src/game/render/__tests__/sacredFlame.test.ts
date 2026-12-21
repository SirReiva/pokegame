import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sacredFlameInstances } from '../fx/sacredFlame.ts';
import { effectMotionWgsl, MOTION_SACRED_TONGUES } from '../../effectBatch.ts';

test('Fuego Sagrado mantiene las mismas fases en todas las vistas', () => {
  const color = [255, 168, 56] as const;
  const layers = sacredFlameInstances(color, 1.5);
  assert.deepEqual(layers, sacredFlameInstances(color, 1.5));
  assert.ok(layers.flames.some(f => f.anim1?.[3] === 0 && f.anim0?.[1] === 0));
  assert.ok(layers.flames.some(f => f.anim1?.[3] === 2));
  assert.ok(layers.sparks.length && layers.sparks.every(f => f.anim1?.[3] === 1));
  assert.ok(effectMotionWgsl(MOTION_SACRED_TONGUES)?.includes('sacredTint'));
});

test('las llamas y las brasas se apagan al terminar el cono', () => {
  for (const life of [0.2, 1.5]) {
    const { flames, sparks } = sacredFlameInstances([255, 168, 56], life);
    for (const { anim0, anim1, fade } of [...flames, ...sparks]) {
      assert.ok(anim0 && anim1 && fade);
      assert.ok([...anim0, ...anim1, ...fade].every(Number.isFinite));
      assert.ok(anim0[3] > 0 && anim0[3] <= 1);
      assert.ok(fade[1] <= fade[2]);
      assert.ok(Math.abs(fade[0] + fade[2] + fade[3] - life) < 1e-6);
    }
  }
});
