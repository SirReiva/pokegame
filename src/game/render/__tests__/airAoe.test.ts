import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ABILITY_DEFS } from '../../abilities.ts';
import { AIR_GUST, AIR_GUST_WGSL } from '../../airMotion.ts';
import { effectMotionWgsl } from '../../effectBatch.ts';
import { airLayers } from '../fx/aoeAir.ts';

test('el viento tiene shader para WebGPU', () => {
  assert.equal(effectMotionWgsl(AIR_GUST), AIR_GUST_WGSL);
});

for (const id of ['ataqueCeleste', 'ascensoDraco']) {
  test(`${id}: las dos ondas y las plumas se disipan dentro de la duración del área`, () => {
    const def = ABILITY_DEFS[id];
    assert.ok(def.shape === 'aoe' && def.aoeStyle === 'air' && def.tick?.mode === 'once');
    const life = def.tick.duration;
    assert.ok(life && life > 0);
    const { currents, feathers } = airLayers(def.color, life);
    const pulses = new Set<number>();
    assert.ok(feathers.length > 0);
    assert.ok(currents.some(c => c.color === def.color && c.anim1?.[3] === 0));
    for (const { anim0, anim1, color, fade } of [...currents, ...feathers]) {
      assert.ok(anim0 && anim1 && fade && color);
      assert.ok([...anim0, ...anim1, ...fade].every(Number.isFinite));
      assert.ok(color.every(c => c >= 0 && c <= 255));
      assert.ok(anim0[1] > 0 && anim0[1] < 1 && anim1[1] > 0);
      assert.equal(fade[0], anim1[0] * life);
      assert.ok(Math.abs(fade[2] + fade[3] - anim1[1] * life) < 1e-6);
      assert.ok(fade[0] + fade[2] + fade[3] <= life + 1e-6);
      if (anim1[3] === 1) pulses.add(fade[0]);
    }
    assert.equal(pulses.size, 2);
    assert.ok(pulses.has(0));
  });
}
