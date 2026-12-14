import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  buildCastPlan,
  clipProgressForSegment,
  type CastPlanOptions
} from '../castPlan.ts';
import type { AbilityMontage } from '../core/abilityMontage.ts';
import type { AbilityDef } from '../core/abilities/contract.ts';
import type { CastSegment } from '../core/castPlan.ts';

const EPSILON = 1e-6;

function options(durations: Record<string, number>): CastPlanOptions {
  return {
    clipDuration: (clip) => durations[clip.name] ?? null
  };
}

function defWith(
  montage: AbilityMontage,
  startup = 0.2,
  active = 0.3
): AbilityDef {
  return {
    id: 'test',
    shape: 'melee',
    startUp: { time: startup, move: false, aim: false },
    active: { time: active, move: false },
    animation: montage
  } as unknown as AbilityDef;
}

function close(actual: number, expected: number): void {
  assert.ok(
    Math.abs(actual - expected) < EPSILON,
    `${actual} != ${expected}`
  );
}

function segmentOf(segment: CastSegment | undefined): CastSegment {
  assert.ok(segment);
  return segment;
}

test('cast sin hitAt llena todo el casteo con un solo segmento', () => {
  const montage: AbilityMontage = {
    cast: { clip: { name: 'attack01' } }
  };
  const plan = buildCastPlan(defWith(montage), options({ attack01: 1 }));

  assert.equal(plan.segments.length, 1);
  const segment = segmentOf(plan.segments[0]);
  close(segment.startAt, 0);
  close(segment.endAt, 0.5);
  assert.equal(segment.clip.name, 'attack01');
  close(segment.clipFrom, 0);
  close(segment.clipTo, 1);
  close(segment.clipRate, 2);
  assert.equal(segment.loop, false);
  assert.equal(plan.impact, null);
});

test('cast con hitAt parte el clip en el efecto', () => {
  const montage: AbilityMontage = {
    cast: { clip: { name: 'attack01', hitAt: 0.4 } }
  };
  const plan = buildCastPlan(defWith(montage), options({ attack01: 1 }));

  assert.equal(plan.segments.length, 2);
  const windup = segmentOf(plan.segments[0]);
  const active = segmentOf(plan.segments[1]);
  close(windup.startAt, 0);
  close(windup.endAt, 0.2);
  close(windup.clipFrom, 0);
  close(windup.clipTo, 0.4);
  close(active.startAt, 0.2);
  close(active.endAt, 0.5);
  close(active.clipFrom, 0.4);
  close(active.clipTo, 1);
  assert.ok(plan.impact);
  assert.equal(plan.impact.clip.name, 'attack01');
  close(plan.impact.at, 0.4);
});

test('cast con startup 0 arranca el clip en hitAt', () => {
  const montage: AbilityMontage = {
    cast: { clip: { name: 'attack01', hitAt: 0.4 } }
  };
  const plan = buildCastPlan(
    defWith(montage, 0, 0.3),
    options({ attack01: 1 })
  );

  assert.equal(plan.segments.length, 1);
  const segment = segmentOf(plan.segments[0]);
  close(segment.startAt, 0);
  close(segment.endAt, 0.3);
  close(segment.clipFrom, 0.4);
  close(segment.clipTo, 1);
  assert.ok(plan.impact);
  assert.equal(plan.impact.clip.name, 'attack01');
});

test('fullBody se propaga al segmento para saltos y golpes con cadera', () => {
  const montage: AbilityMontage = {
    windup: { clip: { name: 'charge01' } },
    active: { clip: { name: 'attack01' }, fullBody: true }
  };
  const plan = buildCastPlan(
    defWith(montage),
    options({ charge01: 1, attack01: 1 })
  );

  assert.equal(plan.segments[0].fullBody, false);
  assert.equal(plan.segments[1].fullBody, true);
});

test('windup y active pueden usar clips distintos', () => {
  const montage: AbilityMontage = {
    windup: { clip: { name: 'charge01' } },
    active: { clip: { name: 'attack01' } }
  };
  const plan = buildCastPlan(
    defWith(montage),
    options({ charge01: 1, attack01: 1 })
  );

  assert.equal(plan.segments.length, 2);
  assert.equal(segmentOf(plan.segments[0]).clip.name, 'charge01');
  assert.equal(segmentOf(plan.segments[1]).clip.name, 'attack01');
  close(plan.segments[0].endAt, 0.2);
  close(plan.segments[1].startAt, 0.2);
});

test('loop + tail usa la duración real del clip para el tail', () => {
  const montage: AbilityMontage = {
    active: {
      loop: { clip: { name: 'charge_loop' } },
      tail: { clip: { name: 'attack_end' } }
    }
  };
  const plan = buildCastPlan(
    defWith(montage),
    options({ charge_loop: 0.4, attack_end: 0.2 })
  );

  assert.equal(plan.segments.length, 2);
  const loop = segmentOf(plan.segments[0]);
  const tail = segmentOf(plan.segments[1]);
  assert.equal(loop.loop, true);
  assert.equal(loop.clip.name, 'charge_loop');
  close(loop.startAt, 0.2);
  close(loop.endAt, 0.3);

  assert.equal(tail.loop, false);
  assert.equal(tail.clip.name, 'attack_end');
  close(tail.startAt, 0.3);
  close(tail.endAt, 0.5);
});

test('sin duración real se comporta como stretch', () => {
  const montage: AbilityMontage = {
    active: { clip: { name: 'attack01' }, fit: 'natural' }
  };
  const plan = buildCastPlan(defWith(montage));

  assert.equal(plan.segments.length, 1);
  const segment = segmentOf(plan.segments[0]);
  close(segment.startAt, 0.2);
  close(segment.endAt, 0.5);
  close(segment.clipRate, 1 / 0.3);
});

test('trimStart retrasa el clip y mantiene la primera pose', () => {
  const montage: AbilityMontage = {
    cast: { clip: { name: 'attack01' }, fit: 'trimStart' }
  };
  const plan = buildCastPlan(
    defWith(montage, 0, 0.5),
    options({ attack01: 0.2 })
  );

  assert.equal(plan.segments.length, 2);
  const hold = segmentOf(plan.segments[0]);
  const play = segmentOf(plan.segments[1]);
  close(hold.startAt, 0);
  close(hold.endAt, 0.3);
  close(hold.clipFrom, 0);
  close(hold.clipTo, 0);
  close(hold.clipRate, 0);
  close(play.startAt, 0.3);
  close(play.endAt, 0.5);
  close(play.clipTo, 1);
});

test('trimEnd con hold mantiene la última pose', () => {
  const montage: AbilityMontage = {
    cast: { clip: { name: 'attack01' }, fit: 'trimEnd', hold: true }
  };
  const plan = buildCastPlan(
    defWith(montage, 0, 0.5),
    options({ attack01: 0.2 })
  );

  assert.equal(plan.segments.length, 2);
  const play = segmentOf(plan.segments[0]);
  const hold = segmentOf(plan.segments[1]);
  close(play.startAt, 0);
  close(play.endAt, 0.2);
  close(hold.startAt, 0.2);
  close(hold.endAt, 0.5);
  close(hold.clipFrom, 1);
  close(hold.clipTo, 1);
});

test('clipProgressForSegment mapea la ventana al rango del clip', () => {
  const segment: CastSegment = {
    clip: { name: 'attack01' },
    clipFrom: 0.4,
    clipTo: 1,
    clipRate: 2,
    startAt: 0.2,
    endAt: 0.5,
    playback: 1,
    loop: false
  };
  close(clipProgressForSegment(segment, 0.2), 0.4);
  close(clipProgressForSegment(segment, 0.35), 0.7);
  close(clipProgressForSegment(segment, 0.5), 1);
});

test('clipProgressForSegment repite el tramo del bucle', () => {
  const segment: CastSegment = {
    clip: { name: 'charge_loop' },
    clipFrom: 0,
    clipTo: 1,
    clipRate: 2.5,
    startAt: 0,
    endAt: 1,
    playback: 1,
    loop: true
  };
  close(clipProgressForSegment(segment, 0), 0);
  close(clipProgressForSegment(segment, 0.2), 0.5);
  close(clipProgressForSegment(segment, 0.4), 0);
  close(clipProgressForSegment(segment, 0.6), 0.5);
});
