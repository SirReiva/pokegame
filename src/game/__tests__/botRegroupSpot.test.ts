import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BotController, createBotSquad } from '../bot';
import { BotNavGrid } from '../botNav';
import { parseMap } from '../map';
import { setActiveMap } from '../terrain';
import type { MatchPlayerState } from '../matchState';
import type { Collider } from '../world';

const ENTRY = { id: 'test', name: 'Mapa de prueba', file: 'test.json' };

function makeController(colliders: readonly Collider[]): {
  bot: BotController;
  nav: BotNavGrid;
  self: MatchPlayerState;
} {
  const tiles = Array.from({ length: 5 }, () =>
    Array.from({ length: 5 }, () => 'jungle' as const)
  );
  const map = parseMap(
    {
      tileSize: 2,
      spawn: { x: 0, z: 0 },
      respawns: [
        { team: 'red', x: -4, z: -4, radius: 1 },
        { team: 'blue', x: 4, z: 4, radius: 1 }
      ],
      tiles
    },
    ENTRY
  );
  setActiveMap(map);
  const nav = new BotNavGrid(colliders);
  const bot = new BotController(0, 'normal', nav, createBotSquad());
  const self = {
    slot: 0,
    x: 0,
    z: 0,
    team: 'red',
    types: ['Normal'],
    alive: true
  } as unknown as MatchPlayerState;
  return { bot, nav, self };
}

test('el guiado de combate no devuelve un rumbo que choque contra un separador', () => {
  const colliders: Collider[] = [
    { type: 'circle', x: 2, z: 0, radius: 0.5, sightRadius: 0.5 }
  ];
  const { bot, self } = makeController(colliders);
  const target = { x: 4, z: 0 } as MatchPlayerState;
  const internal = bot as unknown as {
    safeCombatDirection(
      self: MatchPlayerState,
      target: MatchPlayerState,
      desired: { x: number; z: number },
      dt: number,
      colliders: readonly Collider[],
      distance: number,
      preferred: number,
      canKite: boolean
    ): { x: number; z: number };
    combatDirectionClear(
      self: MatchPlayerState,
      direction: { x: number; z: number },
      colliders: readonly Collider[]
    ): boolean;
  };

  const safe = internal.safeCombatDirection(
    self,
    target,
    { x: 1, z: 0 },
    1 / 60,
    colliders,
    4,
    2,
    true
  );
  assert.ok(Math.hypot(safe.x, safe.z) > 0.1);
  assert.equal(internal.combatDirectionClear(self, safe, colliders), true);
});

test('la plaza de reagrupación dentro de un muro se mueve a una celda alcanzable', () => {
  // El centro de la celda (2, 0) queda bloqueado por el collider. Con el ancla
  // en (-0.475, 0) la plaza del primer bot cae justo en esa celda.
  const { bot, nav, self } = makeController([
    { type: 'circle', x: 2, z: 0, radius: 0.2, sightRadius: 0.2 }
  ]);
  const internal = bot as unknown as {
    squadAnchorPoint: { x: number; z: number; count: number } | null;
    squadSlotIndex: number;
    regroupSpot(self: MatchPlayerState): { x: number; z: number } | null;
  };
  internal.squadAnchorPoint = { x: -0.475, z: 0, count: 2 };
  internal.squadSlotIndex = 0;

  const spot = internal.regroupSpot(self);
  assert.ok(spot);
  assert.notDeepEqual(spot, { x: 2, z: 0 });
  const cell = nav.worldToCell(spot.x, spot.z);
  assert.equal(nav.isWalkable(cell.row, cell.col, 'red', false), true);
  assert.equal(
    nav.isReachable(self.x, self.z, spot.x, spot.z, 'red', false),
    true
  );
});
