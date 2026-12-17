import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BotMovement, type BotMovementContext } from '../movement.ts';
import type { NavPathResult } from '../../botNav.ts';
import type { MatchPlayerState } from '../../matchState.ts';

function makePathMovement(options: {
  findPath: () => NavPathResult;
  goalWalkable?: boolean;
  retreating?: boolean;
  pickup?: { x: number; z: number } | null;
}): {
  movement: BotMovement;
  self: MatchPlayerState;
  abandoned: () => number;
} {
  let goal = { x: 10, z: 0 };
  let pickup = options.pickup ?? null;
  let abandoned = 0;
  const context = {
    nav: {
      lineClear: () => false,
      findPath: () => options.findPath(),
      worldToCell: () => ({ row: 0, col: 0 }),
      isWalkable: () => options.goalWalkable ?? true
    },
    tuning: { pathInterval: 0.5 },
    slot: 0,
    currentGoal: () => goal,
    currentPickupGoal: () => pickup,
    clearPickupGoal: () => {
      pickup = null;
    },
    isRetreating: () => options.retreating ?? false,
    isRecovering: () => false,
    isTargetVisible: () => false,
    now: () => 0,
    hazardPathBlocked: () => false,
    navHazards: () => undefined,
    avoidCurrentPickupGoal: () => {},
    abandonGoal: () => {
      abandoned++;
      goal = { x: -5, z: 0 };
    },
    isAllyStill: () => false
  } as unknown as BotMovementContext;

  const self = {
    x: 0,
    z: 0,
    team: 'red',
    types: ['Normal']
  } as unknown as MatchPlayerState;

  return {
    movement: new BotMovement(context),
    self,
    abandoned: () => abandoned
  };
}

test('sin ruta por presupuesto no avanza en línea recta hacia el destino', () => {
  const { movement, self } = makePathMovement({
    findPath: () => ({ points: [], status: 'budget' })
  });

  const direction = movement.moveTowards(self, { x: 10, z: 0 }, 1 / 60);
  assert.deepEqual(direction, { x: 0, z: 0 });
});

test('al agotar una ruta parcial se detiene en vez de empujar hacia el destino', () => {
  const { movement, self } = makePathMovement({
    findPath: () => ({
      points: [{ x: 0.2, z: 0, row: 0, col: 0 }],
      status: 'budget'
    })
  });

  const direction = movement.moveTowards(self, { x: 10, z: 0 }, 1 / 60);
  assert.deepEqual(direction, { x: 0, z: 0 });
});

test('un destino en celda bloqueada se abandona al terminar la ruta', () => {
  const { movement, self, abandoned } = makePathMovement({
    findPath: () => ({
      points: [{ x: 0.2, z: 0, row: 0, col: 0 }],
      status: 'ok'
    }),
    goalWalkable: false
  });

  const direction = movement.moveTowards(self, { x: 10, z: 0 }, 1 / 60);
  assert.equal(abandoned(), 1);
  assert.deepEqual(direction, { x: -1, z: 0 });
});
