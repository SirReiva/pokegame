import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ABILITY_DEFS } from '../../abilities.ts';
import { effectMotionWgsl } from '../../effectBatch.ts';
import { AREA_FLOW, AREA_FLOW_WGSL, BEAM_FLOW, BEAM_FLOW_WGSL } from '../../effectFlow.ts';
import { areaFlowInstances, beamFlowInstances, BEAM_FLOW_PROFILES } from '../fx/elementalFlow.ts';

test('cada corriente tiene su shader registrado para WebGPU', () => {
  assert.equal(effectMotionWgsl(AREA_FLOW), AREA_FLOW_WGSL);
  assert.equal(effectMotionWgsl(BEAM_FLOW), BEAM_FLOW_WGSL);
});

test('los destellos esperan al frente del haz y se apagan dentro de su duración', () => {
  for (const def of Object.values(ABILITY_DEFS)) {
    if (def.shape !== 'beam') continue;
    const style = def.beamStyle ?? 'electric';
    const life = 0.34;
    const layers = beamFlowInstances(style, def.color, life);
    const tips = layers.filter(layer => layer.anim1?.[1] === 2);
    assert.ok(tips.length > 0, def.id);
    for (const { fade } of tips) {
      assert.ok(fade);
      assert.equal(fade[0], BEAM_FLOW_PROFILES[style].reveal);
      assert.ok(fade[0] + fade[2] + fade[3] <= life + 1e-6, def.id);
    }
  }
});

test('las corrientes de área mantienen sus radios y tiempos dentro del efecto', () => {
  for (const def of Object.values(ABILITY_DEFS)) {
    if (def.shape !== 'aoe' || def.aoeStyle === 'sacredFlame') continue;
    const half = def.area.kind === 'cone' ? def.area.halfAngle * Math.PI / 180 : 0;
    const life = def.active.time;
    const layers = areaFlowInstances(def.aoeStyle ?? 'ring', def.color, life, half);
    assert.ok(layers.length > 0, def.id);
    for (const { anim0, anim1, anim2, fade } of layers) {
      assert.ok(anim0 && anim1 && anim2 && fade, def.id);
      assert.ok([...anim0, ...anim1, ...anim2, ...fade].every(Number.isFinite), def.id);
      assert.ok(anim0.slice(2).every(r => r >= 0 && r <= 1), def.id);
      assert.ok(fade[0] + fade[2] + fade[3] <= life + 1e-6, def.id);
    }
  }
});
