import { test } from 'node:test';
import assert from 'node:assert/strict';
import { squadAnchor, squadRank, squadSlot } from '../regroup.ts';
import { TUNING } from '../tuning.ts';
import type { MatchPlayerState } from '../../matchState.ts';
import type { Team } from '../../core/team.ts';

/** Jugador mínimo: el reagrupamiento solo lee equipo, slot, vida y posición. */
function player(
  slot: number,
  x: number,
  z: number,
  team: Team = 'red',
  alive = true
): MatchPlayerState {
  return { slot, x, z, team, alive } as unknown as MatchPlayerState;
}

test('sin al menos dos aliados vivos no hay ancla de equipo', () => {
  const self = player(0, 3, 4);
  assert.equal(squadAnchor(self, [self]), null);
  assert.equal(squadAnchor(self, [self, player(1, 50, 50, 'blue')]), null);
  assert.equal(squadAnchor(self, [self, player(1, 50, 50, 'red', false)]), null);
});

test('la mediana por eje evita que un aliado alejado arrastre al grupo', () => {
  const self = player(0, 0, 0);
  const anchor = squadAnchor(self, [
    self,
    player(1, 0, 0),
    player(2, 0, 0),
    player(3, 20, 20)
  ]);

  assert.ok(anchor);
  // La media daría 5; la mediana se queda con el núcleo.
  assert.equal(anchor.x, 0);
  assert.equal(anchor.z, 0);
  assert.equal(anchor.count, 4);
});

test('el ancla ignora rivales y aliados caídos', () => {
  const self = player(0, 2, 2);
  const anchor = squadAnchor(self, [
    self,
    player(1, 6, 2),
    player(2, 100, 100, 'blue'),
    player(3, -100, -100, 'red', false)
  ]);

  assert.ok(anchor);
  assert.equal(anchor.x, 4);
  assert.equal(anchor.z, 2);
  assert.equal(anchor.count, 2);
});

test('el puesto en la formación cuenta solo aliados vivos con slot menor', () => {
  const self = player(4, 0, 0);
  const players = [
    player(0, 0, 0),
    player(1, 0, 0),
    player(2, 0, 0, 'red', false),
    player(3, 0, 0, 'blue'),
    player(8, 0, 0),
    self
  ];

  assert.equal(squadRank(self, players), 2);
});

test('las plazas de dos aliados quedan en lados opuestos del ancla', () => {
  const anchor = { x: 10, z: 10, count: 2 };
  const first = squadSlot(anchor, 0, 4);
  const second = squadSlot(anchor, 1, 4);

  // No se apilan y el ancla queda entre ambas.
  assert.ok(Math.hypot(first.x - second.x, first.z - second.z) > 4);
  assert.ok(Math.abs((first.x + second.x) / 2 - anchor.x) < 1e-9);
  assert.ok(Math.abs((first.z + second.z) / 2 - anchor.z) < 1e-9);
});

test('el anillo crece con la separación de la dificultad', () => {
  const anchor = { x: 0, z: 0, count: 4 };
  const close = squadSlot(anchor, 0, 2);
  const far = squadSlot(anchor, 0, 5);

  assert.equal(Math.hypot(close.x, close.z), 2);
  assert.equal(Math.hypot(far.x, far.z), 5);
});

test('la dificultad alta tolera menos dispersión y forma un anillo mayor', () => {
  const order = [TUNING.easy, TUNING.normal, TUNING.hard, TUNING.expert];
  for (let index = 1; index < order.length; index++) {
    assert.ok(order[index].regroupLeash < order[index - 1].regroupLeash);
    assert.ok(order[index].regroupSpacing > order[index - 1].regroupSpacing);
    assert.ok(order[index].regroupBias > order[index - 1].regroupBias);
  }
});
