import assert from 'node:assert/strict';
import test from 'node:test';
import {
  GamepadIdentityTracker,
  gamepadFingerprint,
  type GamepadLike
} from '../gamepadIdentity';

function pad(
  index: number,
  id = 'Xbox Wireless Controller',
  buttons = 17,
  axes = 4
): GamepadLike {
  return {
    index,
    id,
    mapping: 'standard',
    buttons: new Array(buttons).fill(0),
    axes: new Array(axes).fill(0)
  };
}

function connected(...pads: GamepadLike[]): Map<number, GamepadLike> {
  return new Map(pads.map((entry) => [entry.index, entry]));
}

test('asigna identidades estables por índice al arrancar', () => {
  const tracker = new GamepadIdentityTracker();
  const ids = tracker.update(connected(pad(0), pad(1, 'DualSense Wireless Controller')));

  assert.equal(ids.get(0), 'pad-0');
  assert.equal(ids.get(1), 'pad-1');
});

test('el mismo mando recupera su identidad al reconectar en otro índice', () => {
  const tracker = new GamepadIdentityTracker();
  tracker.update(connected(pad(0), pad(1, 'DualSense Wireless Controller')));

  // Se desconecta el de índice 0; el otro sigue conectado.
  tracker.update(connected(pad(1, 'DualSense Wireless Controller')));
  assert.equal(tracker.indexForDevice('pad-0'), null);

  // Vuelve el mismo modelo, ahora en el índice 2.
  const ids = tracker.update(
    connected(pad(1, 'DualSense Wireless Controller'), pad(2))
  );
  assert.equal(ids.get(2), 'pad-0');
  assert.equal(tracker.indexForDevice('pad-0'), 2);
});

test('un mando distinto en el hueco liberado no hereda la identidad', () => {
  const tracker = new GamepadIdentityTracker();
  tracker.update(connected(pad(0)));
  tracker.update(connected());

  const ids = tracker.update(connected(pad(0, 'DualSense Wireless Controller')));
  assert.notEqual(ids.get(0), 'pad-0');
  assert.equal(tracker.indexForDevice('pad-0'), null);
});

test('con dos mandos idénticos prefiere el que estaba en ese índice', () => {
  const tracker = new GamepadIdentityTracker();
  tracker.update(connected(pad(0), pad(1)));

  // Ambos se desconectan y vuelven en orden inverso.
  tracker.update(connected());
  const ids = tracker.update(connected(pad(1), pad(0)));

  assert.equal(ids.get(0), 'pad-0');
  assert.equal(ids.get(1), 'pad-1');
});

test('la huella distingue modelos y perfiles de botones', () => {
  assert.notEqual(
    gamepadFingerprint(pad(0)),
    gamepadFingerprint(pad(0, 'DualSense Wireless Controller'))
  );
  assert.notEqual(
    gamepadFingerprint(pad(0)),
    gamepadFingerprint(pad(0, 'Xbox Wireless Controller', 15))
  );
});
