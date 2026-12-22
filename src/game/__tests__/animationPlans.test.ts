import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';

import { ABILITY_DEFS } from '../abilities.ts';
import { buildCastPlan } from '../castPlan.ts';
import { isAbilityMontage } from '../core/abilityMontage.ts';
import type { AbilityDef } from '../core/abilities/contract.ts';
import type { CastPlan, CastSegment } from '../core/castPlan.ts';

/**
 * Golden master de los planes de animación.
 *
 * Cubre todas las habilidades del catálogo. Los montajes usan la duración real
 * del clip en el runtime; aquí se fija 1 s por clip para que el snapshot sea
 * determinista y detecte cambios de estructura o de `hitAt`.
 */
const EXPECTED_HASH =
  'df102d33764558e77a791e0c538759a2fc308700b43ecc0da2ce82d8298d5073';

const CLIP_SECONDS = 1;

function options(): { clipDuration: () => number } {
  return { clipDuration: () => CLIP_SECONDS };
}

function round(value: number): number {
  return Math.round(value * 1e6) / 1e6;
}

function segmentSnapshot(segment: CastSegment): Record<string, unknown> {
  return {
    clip: segment.clip,
    clipFrom: round(segment.clipFrom),
    clipTo: round(segment.clipTo),
    clipRate: round(segment.clipRate),
    startAt: round(segment.startAt),
    endAt: round(segment.endAt),
    playback: round(segment.playback),
    loop: segment.loop
  };
}

function planSnapshot(id: string, plan: CastPlan): Record<string, unknown> {
  return {
    id,
    effectAt: round(plan.effectAt),
    activeEnd: round(plan.activeEnd),
    endAt: round(plan.endAt),
    animationEndAt: round(plan.animationEndAt),
    impact: plan.impact
      ? { clip: plan.impact.clip, at: round(plan.impact.at) }
      : null,
    segments: plan.segments.map(segmentSnapshot)
  };
}

function planHash(): string {
  // Comparación determinista: `localeCompare` ordena distinto según el
  // locale/ICU del runtime y hacía que el hash cambiara entre máquinas.
  const abilities = Object.entries(ABILITY_DEFS).sort(([a], [b]) =>
    a < b ? -1 : a > b ? 1 : 0
  );
  const snapshot = abilities.map(([id, def]) =>
    planSnapshot(id, buildCastPlan(def as AbilityDef, options()))
  );
  return createHash('sha256')
    .update(JSON.stringify(snapshot))
    .digest('hex');
}

test('los planes de animación no cambian sin querer', () => {
  assert.equal(planHash(), EXPECTED_HASH);
});

test('Triturar de Gyarados reproduce Attack03 completo incluso con un cierre de 1,4 s', () => {
  const durations: Record<string, number> = {
    'attack03_start [set1]': 17 / 30,
    'attack03_loop [set1]': 10 / 30,
    'attack03_end [set1]': 42 / 30
  };
  for (const opts of [{}, { clipDuration: (clip: { name: string }) => durations[clip.name] }]) {
    const plan = buildCastPlan(ABILITY_DEFS.triturarGyarados, opts);
    assert.deepEqual(plan.segments.map(s => s.clip.name), Object.keys(durations));
    assert.deepEqual(plan.segments.map(s => round(s.endAt)), [0.25, 0.35, 0.6]);
    const loop = plan.segments[1];
    assert.equal(loop.startAt, plan.effectAt);
    assert.equal(plan.impact?.clip.name, loop.clip.name);
    assert.equal(round(loop.clipRate * (loop.endAt - loop.startAt)), 1);
  }
});

test('todas las habilidades usan montajes o no declaran animación', () => {
  for (const [id, def] of Object.entries(ABILITY_DEFS)) {
    const animation = def.animation;
    if (Array.isArray(animation) && animation.length === 0) continue;
    assert.ok(isAbilityMontage(animation), `${id} no declara un montaje válido`);
  }
});

test('Latigo Cepa usa un clip exacto del modelo', () => {
  const plan = buildCastPlan(ABILITY_DEFS.latigoCepa as AbilityDef, options());
  assert.ok(plan.impact);
  // El GLB actual de Bulbasaur no trae `atk3`; el catálogo declara el clip
  // exacto que sí existe.
  assert.equal(plan.impact.clip.name, 'attack01');
  assert.ok(plan.segments.length > 0);
});
