import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { MatchPlayerState } from '../../matchState';
import {
  knockbackSpeed,
  startKnockback,
  stepKnockback,
  type KnockbackSystemHost
} from '../knockback';

const STEP = 1 / 60;

function makePlayer(x = 0, z = 0): MatchPlayerState {
  return {
    x,
    z,
    vx: 0,
    vz: 0,
    alive: true,
    knockback: null
  } as unknown as MatchPlayerState;
}

/** Campo abierto: el tramo pedido se recorre entero. */
function makeOpenField(): KnockbackSystemHost {
  return {
    dashPosition: (_player, x, z, dirX, dirZ, distance) => ({
      x: x + dirX * distance,
      z: z + dirZ * distance
    })
  };
}

/** Obstáculo pegado: cualquier tramo se queda en el sitio. */
function makeBlockedField(): KnockbackSystemHost {
  return {
    dashPosition: (_player, x, z) => ({ x, z })
  };
}

function runUntilDone(
  host: KnockbackSystemHost,
  player: MatchPlayerState
): number {
  let steps = 0;
  while (player.knockback && steps < 1000) {
    stepKnockback(host, player, STEP);
    steps++;
  }
  return steps;
}

test('el empuje no teletransporta: el primer paso solo avanza un tramo', () => {
  const host = makeOpenField();
  const player = makePlayer();
  startKnockback(player, 1, 0, 1);

  const before = player.x;
  stepKnockback(host, player, STEP);

  const moved = player.x - before;
  assert.ok(moved > 0, 'debe avanzar algo en el primer paso');
  assert.ok(
    moved < 0.25,
    `el primer paso no debe recorrer casi toda la distancia (${moved})`
  );
  assert.ok(player.knockback, 'el empuje sigue activo tras el primer paso');
});

test('recorre exactamente la distancia pedida y termina', () => {
  const host = makeOpenField();
  const player = makePlayer();
  startKnockback(player, 1, 0, 2);
  const steps = runUntilDone(host, player);

  assert.equal(player.knockback, null);
  assert.ok(steps > 1, 'debe repartirse en varios pasos');
  assert.ok(Math.abs(player.x - 2) < 1e-6, `distancia final ${player.x}`);
  assert.ok(Math.abs(player.z) < 1e-6);
});

test('el empuje se corta en seco contra un obstáculo', () => {
  const host = makeBlockedField();
  const player = makePlayer(1.5, -2);
  startKnockback(player, 0, 1, 1.5);

  stepKnockback(host, player, STEP);

  assert.equal(player.knockback, null);
  assert.equal(player.x, 1.5);
  assert.equal(player.z, -2);
  assert.equal(player.vx, 0);
  assert.equal(player.vz, 0);
});

test('dos empujes seguidos suman su distancia', () => {
  const player = makePlayer();
  startKnockback(player, 1, 0, 0.4);
  startKnockback(player, 1, 0, 0.4);
  assert.ok(player.knockback);
  assert.ok(Math.abs(player.knockback.remaining - 0.8) < 1e-9);

  runUntilDone(makeOpenField(), player);
  assert.ok(Math.abs(player.x - 0.8) < 1e-6);
});

test('dos empujes opuestos se compensan', () => {
  const player = makePlayer();
  startKnockback(player, 1, 0, 0.5);
  startKnockback(player, -1, 0, 0.5);
  assert.equal(player.knockback, null);
});

test('la velocidad baja a medida que se agota el empuje', () => {
  assert.ok(knockbackSpeed(2) > knockbackSpeed(0.5));
  assert.ok(knockbackSpeed(0.5) > knockbackSpeed(0));
  assert.equal(knockbackSpeed(0), 0);
});

test('un empuje sin distancia no arranca nada', () => {
  const player = makePlayer();
  startKnockback(player, 1, 0, 0);
  assert.equal(player.knockback, null);
});
