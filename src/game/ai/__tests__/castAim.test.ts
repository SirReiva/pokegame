import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ABILITY_DEFS } from '../../abilities';
import { ability } from '../../core/abilities/builder';
import { castAimPoint, castPhaseAim } from '../castAim';

const self = { x: 0, z: 0 };
const target = { x: 10, z: 0 };

function close(actual: number, expected: number): void {
  assert.ok(
    Math.abs(actual - expected) < 1e-6,
    `${actual} debería ser ${expected}`
  );
}

test('Fuego Sagrado sigue al rival durante la preparación y la fase activa', () => {
  const def = ABILITY_DEFS['fuegoSagrado'];
  const startup = castAimPoint(self, target, def, def.startUp.time * 0.5, 0);
  assert.ok(startup);
  close(startup.x, target.x);
  close(startup.z, target.z);

  const active = castAimPoint(self, target, def, def.startUp.time + 0.1, 0);
  assert.ok(active);
  close(active.x, target.x);
  close(active.z, target.z);
});

test('Frío Polar corrige el rumbo durante la carga', () => {
  const def = ABILITY_DEFS['frioPolar'];
  const elapsed = def.startUp.time * 0.5;
  assert.equal(castPhaseAim(def, elapsed), def.startUp.aim);
  assert.ok(castAimPoint(self, target, def, elapsed, 0));
});

test('una fase sin aim deja el rumbo fijo', () => {
  const def = ability('melee', {
    id: 'prueba-sin-aim',
    name: 'Prueba sin aim',
    type: 'Normal'
  })
    .category('physical')
    .startUp({ time: 0.3, move: false, aim: false })
    .active({ time: 0.2, move: false, aim: false })
    .area(1.5, 60)
    .build();

  assert.equal(castAimPoint(self, target, def, 0.1, 0), null);
  assert.equal(castAimPoint(self, target, def, 0.4, 0), null);
});

test('usa el aim de la fase activa aunque la preparación esté fija', () => {
  const def = ability('melee', {
    id: 'prueba-aim-activo',
    name: 'Prueba con aim activo',
    type: 'Normal'
  })
    .category('physical')
    .startUp({ time: 0.2, move: false, aim: false })
    .active({ time: 0.3, move: false, aim: { maxAngle: 15, turnRate: 60 } })
    .area(1.5, 60)
    .build();

  assert.equal(castAimPoint(self, target, def, 0.1, 0), null);
  assert.ok(castAimPoint(self, target, def, 0.3, 0));
});

test('el error de puntería desvía el punto de mira', () => {
  const def = ABILITY_DEFS['fuegoSagrado'];
  const point = castAimPoint(self, { x: 0, z: 10 }, def, 0.1, Math.PI / 2);
  assert.ok(point);
  close(point.x, 10);
  close(point.z, 0);
});
