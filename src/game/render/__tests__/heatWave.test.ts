import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ABILITY_DEFS } from '../../abilities.ts';
import { effectMotionWgsl } from '../../effectBatch.ts';
import { HEAT_WAVE, HEAT_WAVE_WGSL } from '../../heatMotion.ts';
import { heatLayers } from '../fx/heatWave.ts';

test('el shader de las ondas de calor está registrado para WebGPU', () => {
  assert.equal(effectMotionWgsl(HEAT_WAVE), HEAT_WAVE_WGSL);
});

for (const id of ['ondaIgnea', 'alientoIgneo']) {
  test(`${id}: los frentes y las brasas respetan la duración y la apertura`, () => {
    const def = ABILITY_DEFS[id];
    assert.ok(def.shape === 'aoe' && def.aoeStyle === 'heat' && def.tick?.mode === 'once');
    const life = def.tick.duration;
    assert.ok(life && life > 0);
    const half = def.area.kind === 'cone' ? def.area.halfAngle * Math.PI / 180 : 0;
    const { waves, sparks } = heatLayers(def.color, life, half);
    const starts = new Set<number>();
    for (const { anim0, anim1, fade } of [...waves, ...sparks]) {
      assert.ok(anim0 && anim1 && fade);
      assert.ok([...anim0, ...anim1, ...fade].every(Number.isFinite));
      assert.equal(anim1[0] * life, fade[0]);
      assert.ok(anim1[1] > 0 && fade[0] + fade[2] + fade[3] <= life + 1e-6);
      if (anim1[3] === 0) {
        starts.add(fade[0]);
        if (half) assert.ok(anim0[0] >= -half && anim0[0] + anim0[1] <= half);
      }
    }
    assert.equal(starts.size, half ? 2 : 3);
    assert.ok(sparks.length > 0);
  });
}
