import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ABILITY_DEFS } from '../abilities.ts';
import {
  buildCastPlan, castLayerWeight, castPoseProgress, clipProgressForSegment, segmentAt
} from '../castPlan.ts';

test('el torso entra a tiempo incluso al atacar sin preparación', () => {
  assert.equal(castLayerWeight(buildCastPlan(ABILITY_DEFS.latigoCepa), 0), 1);
  const plan = buildCastPlan(ABILITY_DEFS.ondaIgnea);
  assert.equal(castLayerWeight(plan, 0), 0);
  assert.equal(castLayerWeight(plan, 0.03), 0.5);
  assert.equal(castLayerWeight(plan, plan.effectAt), 1);
});

test('Onda Ígnea acelera hacia el impacto y sostiene la pose 26 ms', () => {
  const plan = buildCastPlan(ABILITY_DEFS.ondaIgnea);
  const [windup, active] = plan.segments;
  const mid = plan.effectAt / 2;
  assert.ok(castPoseProgress(plan, windup, mid, 'aoe') < clipProgressForSegment(windup, mid));
  assert.equal(castPoseProgress(plan, active, plan.effectAt + 0.025, 'aoe'), active.clipFrom);
  assert.ok(castPoseProgress(plan, active, plan.effectAt + 0.03, 'aoe') > active.clipFrom);
});

test('melee mantiene el contacto y frena al volver a locomoción', () => {
  for (const def of [ABILITY_DEFS.placaje, ABILITY_DEFS.martilloGigaton]) {
    const plan = buildCastPlan(def, { clipDuration: () => 1 });
    const active = segmentAt(plan, plan.effectAt)!;
    const pose = (time: number) => castPoseProgress(plan, active, time, def.shape);
    assert.equal(pose(plan.effectAt + 0.026), plan.impact!.at);
    assert.ok(pose(plan.effectAt + 0.05) > plan.impact!.at);
    const end = active.endAt;
    assert.ok(pose(end) - pose(end - 0.01) < pose(end - 0.01) - pose(end - 0.02));
  }
});

test('el catálogo conserva impactos, extremos y avance continuo a distintas frecuencias', () => {
  for (const [id, def] of Object.entries(ABILITY_DEFS)) {
    for (const seconds of [0.4, 1.5]) {
      const plan = buildCastPlan(def, { clipDuration: () => seconds });
      const hit = segmentAt(plan, plan.effectAt);
      if (plan.impact) {
        assert.ok(hit, id);
        assert.equal(castPoseProgress(plan, hit, plan.effectAt, def.shape), plan.impact.at, id);
      }
      for (const segment of plan.segments) {
        for (const fps of [30, 60, 144]) {
          let previous = segment.clipFrom;
          for (let frame = 0; ; frame++) {
            const time = Math.min(segment.endAt, segment.startAt + frame / fps);
            const pose = castPoseProgress(plan, segment, time, def.shape);
            if (!segment.loop) assert.ok(pose >= previous && pose <= segment.clipTo, id);
            if (!plan.impact || segment.loop || time === segment.endAt) {
              assert.equal(pose, clipProgressForSegment(segment, time), id);
            }
            if (time === segment.endAt) break;
            previous = pose;
          }
        }
      }
    }
  }
});
