import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  castLocomotionMode,
  castMovementMultiplier,
  hasCastMovementOption,
  movementMultiplier,
  phaseAimYaw
} from '../abilities/movement.ts';

const BASE = {
  startUp: { time: 1, move: false as const, aim: false as const },
  active: { time: 1, move: { speedRatio: 1 } }
};

test('la locomoción distingue adelante, strafe y retroceso', () => {
  const lateral = (45 * Math.PI) / 180;
  const backward = (135 * Math.PI) / 180;
  assert.equal(castLocomotionMode(0, lateral, backward), 'walk');
  assert.equal(castLocomotionMode(Math.PI / 6, lateral, backward), 'walk');
  assert.equal(
    castLocomotionMode(Math.PI / 2, lateral, backward),
    'strafe-right'
  );
  assert.equal(
    castLocomotionMode(-Math.PI / 2, lateral, backward),
    'strafe-left'
  );
  assert.equal(castLocomotionMode(backward, lateral, backward), 'backwalk');
  assert.equal(castLocomotionMode(-backward, lateral, backward), 'backwalk');
  assert.equal(castLocomotionMode(Math.PI, lateral, backward), 'backwalk');
});

test('movementMultiplier traduce la declaración a velocidad', () => {
  assert.equal(movementMultiplier({ speedRatio: 1 }), 1);
  assert.equal(movementMultiplier(false), 0);
  assert.equal(movementMultiplier({ speedRatio: 0.5 }), 0.5);
  assert.equal(movementMultiplier({ speedRatio: 0 }), 0);
  assert.equal(movementMultiplier(undefined), 1);
  assert.equal(movementMultiplier(undefined, 0), 0);
});

test('startUp.move bloquea, permite o escala solo durante el startup', () => {
  const blocked = BASE;
  assert.equal(
    castMovementMultiplier({
      def: blocked,
      elapsed: 0.5,
      activeEnd: 1
    }),
    0
  );
  assert.equal(
    castMovementMultiplier({
      def: blocked,
      elapsed: 1.2,
      activeEnd: 1
    }),
    1
  );

  const slow = {
    ...BASE,
    startUp: { ...BASE.startUp, move: { speedRatio: 0.4 } }
  };
  assert.equal(
    castMovementMultiplier({
      def: slow,
      elapsed: 0.5,
      activeEnd: 1
    }),
    0.4
  );

  assert.equal(
    castMovementMultiplier({
      def: {
        ...BASE,
        startUp: { ...BASE.startUp, move: { speedRatio: 1 } }
      },
      elapsed: 0.5,
      activeEnd: 1
    }),
    1
  );
});

test('active.move bloquea la ventana activa salvo override', () => {
  const melee = {
    ...BASE,
    active: { time: 1, move: false as const }
  };
  assert.equal(
    castMovementMultiplier({
      def: melee,
      elapsed: 1.5,
      activeEnd: 2
    }),
    0
  );
  assert.equal(
    castMovementMultiplier({
      def: { ...melee, active: { time: 1, move: { speedRatio: 0.5 } } },
      elapsed: 1.5,
      activeEnd: 2
    }),
    0.5
  );
});

test('hasCastMovementOption distingue preparaciones móviles', () => {
  const still = {
    startUp: { time: 1, move: false as const, aim: false as const },
    active: { time: 1, move: false as const }
  };
  assert.equal(hasCastMovementOption(still), false);
  assert.equal(
    hasCastMovementOption({
      ...still,
      startUp: { ...still.startUp, move: { speedRatio: 0.5 } }
    }),
    true
  );
  assert.equal(
    hasCastMovementOption({
      ...still,
      active: { time: 1, move: { speedRatio: 0.5 } }
    }),
    true
  );
});

test('phaseAimYaw limita el giro respecto al rumbo del lanzamiento', () => {
  // 90° pedidos, pero solo 15° permitidos desde el rumbo inicial.
  assert.ok(
    Math.abs(
      phaseAimYaw({ maxAngle: 15 }, 0, 0, Math.PI / 2, 1) - 15 * (Math.PI / 180)
    ) < 1e-9
  );
  // Sin `maxAngle` el giro no se recorta.
  assert.ok(
    Math.abs(phaseAimYaw({}, 0, 0, Math.PI / 2, 1) - Math.PI / 2) < 1e-9
  );
});

test('phaseAimYaw interpola según turnRate y gira de golpe con 0', () => {
  const step = phaseAimYaw(
    { maxAngle: 30, turnRate: 60 },
    0,
    0,
    Math.PI / 4,
    0.25
  );
  assert.ok(Math.abs(step - 15 * (Math.PI / 180)) < 1e-9);
  assert.ok(
    Math.abs(
      phaseAimYaw({ maxAngle: 30, turnRate: 0 }, 0, 0, Math.PI / 4, 0.25) -
        30 * (Math.PI / 180)
    ) < 1e-9
  );
});

test('phaseAimYaw elige el lado corto al girar', () => {
  const base = 170 * (Math.PI / 180);
  const desired = -170 * (Math.PI / 180);
  const yaw = phaseAimYaw({ maxAngle: 30, turnRate: 0 }, base, base, desired, 1);
  // El destino más cercano es +20°, pero el tope de 30° no lo recorta.
  assert.ok(Math.abs(yaw - 190 * (Math.PI / 180)) < 1e-9);
});
