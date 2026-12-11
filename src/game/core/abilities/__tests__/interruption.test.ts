import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_IGNORED_INTERRUPT_SOURCES,
  ignoresInterruptSource
} from '../interruption.ts';

test('por defecto se ignoran los ticks, no los golpes directos', () => {
  assert.deepEqual(DEFAULT_IGNORED_INTERRUPT_SOURCES, ['tick']);
  assert.equal(ignoresInterruptSource(undefined, 'tick'), true);
  assert.equal(ignoresInterruptSource(undefined, 'hit'), false);
  assert.equal(ignoresInterruptSource(false, 'tick'), true);
  assert.equal(ignoresInterruptSource({}, 'tick'), true);
  assert.equal(ignoresInterruptSource({}, 'hit'), false);
});

test('ignoreSources vacío hace que los ticks también corten', () => {
  assert.equal(ignoresInterruptSource({ ignoreSources: [] }, 'tick'), false);
  assert.equal(ignoresInterruptSource({ ignoreSources: [] }, 'hit'), false);
});

test('ignoreSources puede ignorar golpes directos sin afectar a los ticks', () => {
  assert.equal(
    ignoresInterruptSource({ ignoreSources: ['hit'] }, 'hit'),
    true
  );
  assert.equal(
    ignoresInterruptSource({ ignoreSources: ['hit'] }, 'tick'),
    false
  );
});
