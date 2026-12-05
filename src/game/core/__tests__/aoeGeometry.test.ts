import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { AoeAbilityDef } from '../../abilities.ts';
import {
  aoeAreaFrom,
  aoeCircleLosRadii,
  aoeCirclesFrom,
  aoeContains,
  aoeDistance,
  aoeRadialFalloff,
  aoeSightColliders,
  changedAoeSight,
  type AoeArea
} from '../../aoeGeometry.ts';
import type { Collider } from '../../core/world.ts';
import { CONFIG } from '../../config.ts';

const circle: AoeArea = {
  shape: 'circle',
  x: 0,
  z: 0,
  radius: 5,
  dirX: 0,
  dirZ: 1,
  halfAngle: 0,
  circles: [{ x: 0, z: 0, radius: 5 }]
};

const cone: AoeArea = {
  shape: 'cone',
  x: 0,
  z: 0,
  radius: 5,
  dirX: 0,
  dirZ: 1,
  halfAngle: Math.PI / 4,
  circles: []
};

/** Dos discos separados: la unión deja un hueco en el centro. */
const pair: AoeArea = {
  shape: 'circle',
  x: 0,
  z: 0,
  radius: 1,
  dirX: 0,
  dirZ: 1,
  halfAngle: 0,
  circles: [
    { x: -3, z: 0, radius: 1 },
    { x: 3, z: 0, radius: 1 }
  ]
};

test('aoeContains resuelve círculos con hurtbox', () => {
  assert.equal(aoeContains(circle, 3, 0, 0), true);
  assert.equal(aoeContains(circle, 6, 0, 0), false);
  assert.equal(aoeContains(circle, 5.4, 0, 0.5), true);
  assert.equal(aoeContains(circle, 0, 4.9, 0.05), true);
});

test('aoeContains respeta la apertura del cono', () => {
  assert.equal(aoeContains(cone, 0, 3, 0), true);
  assert.equal(aoeContains(cone, 0, -3, 0), false);
  assert.equal(aoeContains(cone, 3, 3, 0), true);
  assert.equal(aoeContains(cone, 4, 3, 0), false);
  // El radio del objetivo puede entrar por el borde angular.
  assert.equal(aoeContains(cone, 3.8, 3.2, 0.6), true);
});

test('aoeDistance mide desde el centro o vértice', () => {
  assert.equal(aoeDistance(circle, 3, 4), 5);
  assert.equal(aoeDistance(cone, -3, 4), 5);
});

test('aoeContains golpea cualquiera de los círculos del patrón', () => {
  assert.equal(aoeContains(pair, -3, 0, 0), true);
  assert.equal(aoeContains(pair, 3, 0, 0), true);
  // El hueco entre ambos discos no golpea a un objetivo pequeño.
  assert.equal(aoeContains(pair, 0, 0, 0), false);
  // Un hurtbox ancho sí toca ambos discos desde el hueco.
  assert.equal(aoeContains(pair, 0, 0, 2), true);
});

test('aoeDistance y el daño radial usan el círculo más cercano', () => {
  assert.equal(aoeDistance(pair, -3, 4), 4);
  assert.equal(aoeDistance(pair, 0, 4), 5);
  assert.equal(aoeRadialFalloff(pair, -3, 0), 0);
  assert.ok(Math.abs(aoeRadialFalloff(pair, -3, 1) - 1) < 1e-9);
});

test('aoeCirclesFrom rota los desplazamientos con la dirección', () => {
  const def = {
    area: {
      kind: 'circle',
      range: 0,
      radius: 1,
      circles: [
        { offsetX: 2, offsetZ: 0 },
        { offsetX: 0, offsetZ: 3, radius: 2 }
      ]
    }
  } as unknown as AoeAbilityDef;

  const forward = aoeCirclesFrom(def, 10, 10, 0, 1);
  assert.deepEqual(forward[0], { x: 12, z: 10, radius: 1 });
  assert.deepEqual(forward[1], { x: 10, z: 13, radius: 2 });

  // Con el lanzamiento hacia +X, la derecha pasa a ser -Z.
  const turned = aoeCirclesFrom(def, 10, 10, 1, 0);
  assert.deepEqual(turned[0], { x: 10, z: 8, radius: 1 });
  assert.deepEqual(turned[1], { x: 13, z: 10, radius: 2 });
});

test('el recorte no colapsa el área si el centro queda pegado al collider', () => {
  const padding = CONFIG.combat.aoeSightPadding;
  const radii = new Array<number>(17);
  // Centro en el borde expandido del muro, que es donde lo deja el casteo.
  const clipped = aoeCircleLosRadii(
    0,
    4 - 0.5 - padding,
    2.4,
    [{ type: 'circle', x: 0, z: 4, radius: 0.5 }],
    16,
    radii
  );

  assert.equal(clipped, true);
  // Hacia el muro el área conserva el margen; no se queda en 0,02.
  assert.ok(Math.abs(radii[0] - padding) < 1e-6);
  // El resto del círculo mantiene su radio completo.
  assert.ok(Math.abs(radii[8] - 2.4) < 1e-6);
});

test('el recorte descarta colliders fuera del alcance del área', () => {
  const radii = new Array<number>(17);
  const clipped = aoeCircleLosRadii(
    0,
    0,
    2,
    [
      { type: 'circle', x: 10, z: 0, radius: 1 },
      { type: 'segment', ax: 10, az: -5, bx: 10, bz: 5, radius: 0.5 }
    ],
    16,
    radii
  );

  assert.equal(clipped, false);
  for (const radius of radii) assert.ok(Math.abs(radius - 2) < 1e-6);
});

test('el pre-filtro conserva el collider que roza el borde del área', () => {
  const radii = new Array<number>(17);
  const clipped = aoeCircleLosRadii(
    0,
    0,
    2,
    [{ type: 'circle', x: 2.5, z: 0, radius: 0.6 }],
    16,
    radii
  );

  assert.equal(clipped, true);
  // El rayo hacia +X (índice 4 de 16) se detiene en 2,5 - 0,6.
  assert.ok(Math.abs(radii[4] - 1.9) < 1e-6);
});

test('aoeAreaFrom deja el círculo único cuando no hay patrón', () => {
  const def = {
    area: {
      kind: 'circle',
      range: 0,
      radius: 2
    }
  } as unknown as AoeAbilityDef;
  const area = aoeAreaFrom(def, 1, 2, 0, 1);
  assert.deepEqual(area.circles, [{ x: 1, z: 2, radius: 2 }]);
});

test('changedAoeSight detecta una barrera que se mueve', () => {
  const wall = {
    type: 'segment',
    ax: 0,
    az: 0,
    bx: 1,
    bz: 0,
    radius: 0.3
  } as Collider;
  const moved = {
    type: 'segment',
    ax: 0,
    az: 2,
    bx: 1,
    bz: 2,
    radius: 0.3
  } as Collider;
  let set: readonly Collider[] = [wall];
  const source = (): readonly Collider[] => [...set];
  const current = source();

  // Misma geometría en un array nuevo: no hay que rehacer la malla.
  assert.equal(changedAoeSight(source, current), null);
  set = [moved];
  assert.deepEqual(changedAoeSight(source, current), [moved]);
  // Una fuente fija nunca invalida el recorte.
  assert.equal(changedAoeSight(current, current), null);
  // `aoeSightColliders` resuelve ambas formas.
  assert.equal(aoeSightColliders(current), current);
  assert.deepEqual(aoeSightColliders(source), [moved]);
});
