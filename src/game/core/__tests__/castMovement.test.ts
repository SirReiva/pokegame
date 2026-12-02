import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  allowsFacingDuringCast,
  castMovementMultiplier,
  hasCastMovementOption,
  isChannelingCast,
  movementMultiplier
} from '../abilities/movement.ts';

const BASE = {
  shape: 'aoe' as const,
  startUp: { time: 1, move: false as const, aim: false as const },
  active: { time: 1, move: { speedRatio: 1 } },
  movementDuringCast: undefined as
    | false
    | { speedRatio: number }
    | undefined,
  movementUntilEndAnimation: undefined as
    | false
    | { speedRatio: number }
    | undefined
};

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
      activeEnd: 1,
      animationEndAt: 1.5
    }),
    0
  );
  assert.equal(
    castMovementMultiplier({
      def: blocked,
      elapsed: 1.2,
      activeEnd: 1,
      animationEndAt: 1.5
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
      activeEnd: 1,
      animationEndAt: 1.5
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
      activeEnd: 1,
      animationEndAt: 1.5
    }),
    1
  );
});

test('movementDuringCast se aplica a todo el casteo', () => {
  const rooted = { ...BASE, movementDuringCast: false as const };
  assert.equal(
    castMovementMultiplier({
      def: rooted,
      elapsed: 0.5,
      activeEnd: 1,
      animationEndAt: 1.5
    }),
    0
  );
  assert.equal(
    castMovementMultiplier({
      def: rooted,
      elapsed: 0.9,
      activeEnd: 1,
      animationEndAt: 1.5
    }),
    0
  );

  const slow = { ...BASE, movementDuringCast: { speedRatio: 0.25 } };
  assert.equal(
    castMovementMultiplier({
      def: slow,
      elapsed: 0.2,
      activeEnd: 1,
      animationEndAt: 1.5
    }),
    0.25
  );
});

test('movementUntilEndAnimation manda hasta el fin de la animación', () => {
  const slow = {
    ...BASE,
    movementUntilEndAnimation: { speedRatio: 0.6 }
  };
  assert.equal(
    castMovementMultiplier({
      def: slow,
      elapsed: 0.5,
      activeEnd: 1,
      animationEndAt: 1.2
    }),
    0.6
  );
  assert.equal(
    castMovementMultiplier({
      def: slow,
      elapsed: 1.3,
      activeEnd: 1,
      animationEndAt: 1.2
    }),
    1
  );
});

test('la ventana activa de las melee bloquea salvo override', () => {
  const melee = {
    ...BASE,
    shape: 'melee' as const,
    active: { time: 1, move: false as const }
  };
  assert.equal(
    castMovementMultiplier({
      def: melee,
      elapsed: 1.5,
      activeEnd: 2,
      animationEndAt: 2.5
    }),
    0
  );
  assert.equal(
    castMovementMultiplier({
      def: { ...melee, movementDuringCast: { speedRatio: 0.5 } },
      elapsed: 1.5,
      activeEnd: 2,
      animationEndAt: 2.5
    }),
    0.5
  );
});

test('isChannelingCast solo marca el bloqueo total declarado', () => {
  assert.equal(isChannelingCast({ movementDuringCast: false }), true);
  assert.equal(isChannelingCast({ movementDuringCast: { speedRatio: 0 } }), true);
  assert.equal(
    isChannelingCast({ movementDuringCast: { speedRatio: 0.5 } }),
    false
  );
  assert.equal(isChannelingCast({ movementDuringCast: { speedRatio: 1 } }), false);
  assert.equal(isChannelingCast({}), false);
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
      movementDuringCast: { speedRatio: 0.5 }
    }),
    true
  );
  assert.equal(
    hasCastMovementOption({
      ...still,
      movementUntilEndAnimation: false as const
    }),
    true
  );
});

test('allowsFacingDuringCast solo se habilita explícitamente', () => {
  assert.equal(allowsFacingDuringCast({ faceDuringCast: false }), false);
  assert.equal(allowsFacingDuringCast({ faceDuringCast: true }), true);
});
