import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDLE_INPUT, type InputFrame } from '../input';
import { HumanInputBuffer } from '../inputBuffer';
import type { MatchPlayerState } from '../matchState';

const player = { deviceId: 'kbd' } as unknown as MatchPlayerState;

function frame(confirm: boolean): InputFrame {
  return {
    devices: [],
    changed: true,
    snapshots: new Map([['kbd', { ...IDLE_INPUT, confirm }]]),
    actions: []
  };
}

test('el buffer conserva la confirmación de borde entre pasos', () => {
  const buffer = new HumanInputBuffer();
  const withConfirm = frame(true);
  buffer.buffer(withConfirm, [player]);

  // Llega al primer paso fijo del render.
  assert.equal(buffer.resolve(player, withConfirm, true).confirm, true);
  // Se consume una sola vez.
  assert.equal(buffer.resolve(player, withConfirm, true).confirm, false);
});

test('el buffer no repite la confirmación en pasos mantenidos', () => {
  const buffer = new HumanInputBuffer();
  const withConfirm = frame(true);
  buffer.buffer(withConfirm, [player]);

  // Un render con varios pasos solo entrega el borde en el primero.
  assert.equal(buffer.resolve(player, withConfirm, false).confirm, false);
  assert.equal(buffer.resolve(player, withConfirm, true).confirm, true);
});
