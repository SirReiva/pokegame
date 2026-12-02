import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { MatchPlayerState } from '../../matchState';
import type { World } from '../../world';
import { ability } from '../../core/abilities/builder.ts';
import { projectileAllySupportPlan } from '../support.ts';

function makePlayer(
  slot: number,
  team: 'red' | 'blue',
  x: number,
  overrides: Partial<MatchPlayerState> = {}
): MatchPlayerState {
  return {
    slot,
    team,
    x,
    z: 0,
    alive: true,
    hp: 100,
    maxHp: 100,
    hitRadius: 0.4,
    statuses: [],
    ...overrides
  } as unknown as MatchPlayerState;
}

const world = {
  colliders: [],
  bounds: { x: 100, z: 100 }
} as unknown as World;

function healProjectile() {
  return ability('projectile', {
    id: 'prueba-cura',
    name: 'Prueba de cura',
    type: 'Grass'
  })
    .category('special')
    .power(45)
    .range(8)
    .radius(0.2)
    .speed(14)
    .ally({ heal: { fraction: 0.25 } })
    .build();
}

test('un proyectil de curación elige al aliado herido dentro de alcance', () => {
  const self = makePlayer(0, 'red', 0);
  const ally = makePlayer(1, 'red', 3, { hp: 50 });
  const plan = projectileAllySupportPlan(
    self,
    [self, ally],
    healProjectile(),
    world.colliders
  );

  assert.equal(plan.target, ally);
  assert.ok(plan.score > 0);
});

test('no gasta la curación en un aliado sano o fuera de alcance', () => {
  const self = makePlayer(0, 'red', 0);
  const healthy = makePlayer(1, 'red', 3);
  const far = makePlayer(2, 'red', 20, { hp: 20 });
  const def = healProjectile();

  assert.equal(
    projectileAllySupportPlan(self, [self, healthy], def, world.colliders)
      .target,
    null
  );
  assert.equal(
    projectileAllySupportPlan(self, [self, far], def, world.colliders).target,
    null
  );
});

test('un obstáculo entre el bot y el aliado descarta la curación', () => {
  const self = makePlayer(0, 'red', 0);
  const ally = makePlayer(1, 'red', 3, { hp: 40 });
  const colliders = [
    { type: 'circle' as const, x: 1.5, z: 0, radius: 0.5 }
  ];

  const plan = projectileAllySupportPlan(
    self,
    [self, ally],
    healProjectile(),
    colliders
  );

  assert.equal(plan.target, null);
  assert.equal(plan.score, 0);
});

test('ignora rivales y aliados caídos', () => {
  const self = makePlayer(0, 'red', 0);
  const enemy = makePlayer(1, 'blue', 2, { hp: 20 });
  const deadAlly = makePlayer(2, 'red', 2, { hp: 0, alive: false });

  assert.equal(
    projectileAllySupportPlan(
      self,
      [self, enemy, deadAlly],
      healProjectile(),
      world.colliders
    ).target,
    null
  );
});
