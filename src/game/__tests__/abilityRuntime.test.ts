import { test } from 'node:test';
import assert from 'node:assert/strict';

import { healSpecAmount, healSpecFraction } from '../abilityRuntime.ts';

test('las curaciones fijas y por fracción se convierten a PV', () => {
  assert.equal(healSpecAmount({ fraction: 0.25 }, 200), 50);
  assert.equal(healSpecAmount({ amount: 25 }, 200), 25);
  assert.equal(healSpecAmount(undefined, 200), 0);

  assert.equal(healSpecFraction({ fraction: 0.25 }, 200), 0.25);
  assert.equal(healSpecFraction({ amount: 25 }, 200), 0.125);
  assert.equal(healSpecFraction({ amount: 25 }, 0), 0);
  assert.equal(healSpecFraction(undefined, 200), 0);
});
