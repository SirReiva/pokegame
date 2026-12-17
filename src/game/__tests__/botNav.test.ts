import assert from 'node:assert/strict';
import { test } from 'node:test';
import { BotNavGrid } from '../botNav';
import { parseMap } from '../map';
import { setActiveMap } from '../terrain';
import type { Collider } from '../world';

const ENTRY = { id: 'test', name: 'Mapa de prueba', file: 'test.json' };

/** Rejilla 5×5 de celdas de 2 unidades; los centros quedan en -4,-2,0,2,4. */
function makeNav(colliders: readonly Collider[] = []): BotNavGrid {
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
  return new BotNavGrid(colliders);
}

/** Bloquea las dos celdas vecinas de la esquina superior derecha (4, -4). */
const ISOLATE_CORNER: readonly Collider[] = [
  { type: 'circle', x: 2, z: -4, radius: 0.2, sightRadius: 0.2 },
  { type: 'circle', x: 4, z: -2, radius: 0.2, sightRadius: 0.2 }
];

function setFrameBudget(nav: BotNavGrid, budget: number): void {
  (nav as unknown as { frameBudget: number }).frameBudget = budget;
}

test('una celda encerrada en una esquina no es alcanzable desde el mapa', () => {
  const nav = makeNav(ISOLATE_CORNER);
  assert.equal(nav.isReachable(0, 0, 4, -4, 'red', false), false);
  assert.equal(nav.isReachable(0, 0, 4, 4, 'red', false), true);
});

test('una búsqueda que agota la cola es inalcanzable aunque quede poco presupuesto', () => {
  const nav = makeNav(ISOLATE_CORNER);
  nav.beginFrame();
  setFrameBudget(nav, 1000);
  const result = nav.findPath(0, 0, 4, -4, {
    types: ['Normal'],
    team: 'red'
  });
  assert.equal(result.status, 'unreachable');
});

test('una búsqueda cortada por el presupuesto del frame devuelve budget', () => {
  const nav = makeNav();
  nav.beginFrame();
  setFrameBudget(nav, 2);
  const result = nav.findPath(0, 0, 4, 4, {
    types: ['Normal'],
    team: 'red'
  });
  assert.equal(result.status, 'budget');
});
