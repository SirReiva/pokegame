import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Collider } from '../../core/world.ts';
import type { MatchPlayerState } from '../../matchState.ts';
import {
  observerSeesPoint,
  teamSeesPoint
} from '../visibility.ts';

function player(
  slot: number,
  x: number,
  z: number,
  visionRange = 20
): MatchPlayerState {
  return {
    slot,
    x,
    z,
    team: 'blue',
    alive: true,
    visionRange,
    visionFactor: 1
  } as unknown as MatchPlayerState;
}

/**
 * En splitscreen la niebla se comparte por equipo, pero un FX solo debe
 * dibujarse en el panel cuyo jugador tiene línea de visión. Si un aliado ve la
 * zona, `teamSeesPoint` la revela, pero el efecto no debe aparecer detrás del
 * collider en el otro panel.
 */
test('observerSeesPoint no comparte la línea de visión con el equipo', () => {
  const blocked = player(1, -10, 0);
  const ally = player(2, 0, -10);
  const players = [blocked, ally];
  // Muro entre `blocked` y el objetivo, pero despejado desde `ally`.
  const colliders: Collider[] = [
    { type: 'circle', x: -5, z: 0, radius: 0.4, sightRadius: 0.4 }
  ];
  const targetX = 10;
  const targetZ = 0;

  assert.equal(observerSeesPoint(blocked, targetX, targetZ, 0, colliders, 1), false);
  assert.equal(observerSeesPoint(ally, targetX, targetZ, 0, colliders, 1), true);
  assert.equal(
    teamSeesPoint(players, 'blue', targetX, targetZ, 0, colliders, 1),
    true
  );
});

test('observerSeesPoint respeta el rango de visión propio', () => {
  const shortSighted = player(1, 0, 0, 5);
  const ally = player(2, 0, 0, 20);
  const colliders: Collider[] = [];

  assert.equal(observerSeesPoint(shortSighted, 10, 0, 0, colliders, 1), false);
  assert.equal(observerSeesPoint(ally, 10, 0, 0, colliders, 1), true);
});

test('observerSeesPoint no revela puntos a un observador KO', () => {
  const dead = player(1, 0, 0);
  dead.alive = false;
  const colliders: Collider[] = [];

  assert.equal(observerSeesPoint(dead, 1, 0, 0, colliders, 1), false);
});
