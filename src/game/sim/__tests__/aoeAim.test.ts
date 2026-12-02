import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Collider } from '../../core/world';
import { clampAoeAimPoint, placeAoeAimOffset, type AoeAimPoint } from '../aoeAim';

function point(x: number, z: number, dirX = 0, dirZ = 1): AoeAimPoint {
  return { x, z, dirX, dirZ };
}

test('la colocación de área no supera el alcance máximo', () => {
  const aim = point(12, 0);
  clampAoeAimPoint(aim, 0, 0, 6, [], 0.25, 0);
  assert.equal(aim.x, 6);
  assert.equal(aim.z, 0);
  assert.equal(aim.dirX, 1);
  assert.equal(aim.dirZ, 0);
});

test('la colocación de área se detiene antes del primer collider', () => {
  const colliders: readonly Collider[] = [
    { type: 'circle', x: 0, z: 4, radius: 0.5 }
  ];
  const aim = point(0, 8);
  clampAoeAimPoint(aim, 0, 0, 10, colliders, 0.25, 0);
  // Radio 0,5 más el margen 0,25 deja el centro en z = 3,25.
  assert.equal(aim.x, 0);
  assert.equal(aim.z, 3.25);
  assert.equal(aim.dirX, 0);
  assert.equal(aim.dirZ, 1);
});

test('la colocación despejada conserva el punto elegido', () => {
  const aim = point(2, 3, 0.55, 0.83);
  clampAoeAimPoint(aim, 0, 0, 6, [], 0.25, 0);
  assert.ok(Math.abs(aim.x - 2) < 1e-12);
  assert.ok(Math.abs(aim.z - 3) < 1e-12);
  assert.ok(Math.abs(aim.dirX - 2 / Math.hypot(2, 3)) < 1e-12);
  assert.ok(Math.abs(aim.dirZ - 3 / Math.hypot(2, 3)) < 1e-12);
});

test('un punto sobre el lanzador conserva el rumbo anterior', () => {
  const aim = point(0, 0, 0, 0);
  clampAoeAimPoint(aim, 0, 0, 6, [], 0.25, Math.PI / 2);
  assert.equal(aim.x, 0);
  assert.equal(aim.z, 0);
  assert.equal(aim.dirX, 1);
  assert.ok(Math.abs(aim.dirZ) < 1e-12);
});

test('la colocación conserva la distancia al moverse el lanzador', () => {
  // El mismo desplazamiento respecto al lanzador se mantiene al desplazarlo.
  const aim = {
    ...point(2, 3),
    offsetX: 2,
    offsetZ: 3
  };
  placeAoeAimOffset(aim, 5, -4, 10);
  assert.equal(aim.x, 7);
  assert.equal(aim.z, -1);
  assert.ok(Math.abs(aim.dirX - 2 / Math.hypot(2, 3)) < 1e-12);
  assert.ok(Math.abs(aim.dirZ - 3 / Math.hypot(2, 3)) < 1e-12);
});

test('la colocación recorta el desplazamiento al alcance máximo', () => {
  const aim = {
    ...point(0, 0),
    offsetX: 12,
    offsetZ: 0
  };
  placeAoeAimOffset(aim, 0, 0, 6);
  assert.equal(aim.offsetX, 6);
  assert.equal(aim.offsetZ, 0);
  assert.equal(aim.x, 6);
  assert.equal(aim.z, 0);
  assert.equal(aim.dirX, 1);
  assert.equal(aim.dirZ, 0);
});

test('un desplazamiento nulo mantiene el rumbo y deja el punto en el lanzador', () => {
  const aim = {
    ...point(0, 0, 0, 1),
    offsetX: 0,
    offsetZ: 0
  };
  placeAoeAimOffset(aim, 3, 4, 6);
  assert.equal(aim.x, 3);
  assert.equal(aim.z, 4);
  assert.equal(aim.dirX, 0);
  assert.equal(aim.dirZ, 1);
});
