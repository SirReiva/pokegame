import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ABILITY_DEFS } from '../../abilities.ts';
import { effectMotionWgsl } from '../../effectBatch.ts';
import { FIRE_AOE, FIRE_AOE_WGSL } from '../../fireMotion.ts';
import { fireLayers } from '../fx/aoeFire.ts';

test('el fuego de área tiene su shader registrado para WebGPU', () => {
  assert.equal(effectMotionWgsl(FIRE_AOE), FIRE_AOE_WGSL);
});

for (const id of ['anilloIgneo', 'erupcionVolcanica']) {
  test(`${id}: el frente enciende cada llama y las brasas se apagan a tiempo`, () => {
    const def = ABILITY_DEFS[id];
    assert.ok(def.shape === 'aoe' && def.aoeStyle === 'fire' && def.tick?.mode === 'once');
    const life = def.tick.duration;
    assert.ok(life !== undefined && life > 0);
    const { flames, embers } = fireLayers(def.color, life);
    assert.ok(flames.length && embers.length);
    for (const { anim0, anim1, fade } of [...flames, ...embers]) {
      assert.ok(anim0 && anim1 && fade);
      assert.ok([...anim0, ...anim1, ...fade].every(Number.isFinite));
      assert.ok(anim1[2] >= 0 && anim1[2] < 1);
      assert.equal(fade[0], anim1[2] * life);
      assert.ok(fade[0] + fade[2] + fade[3] <= life + 1e-6);
      if (anim1[3] === 1) {
        const front = 0.92 * (1 - (1 - 2 * anim1[2]) ** 2);
        assert.ok(Math.abs(front - anim0[1]) < 1e-6);
      }
    }
  });
}
