import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  grappleAnchorSupport,
  healSpecAmount,
  healSpecFraction
} from '../abilityRuntime.ts';
import { ability } from '../core/abilities/builder.ts';
import type { GrappleAbilityDef } from '../core/abilities/contract.ts';

function grapple(mode: GrappleAbilityDef['mode']): GrappleAbilityDef {
  return ability('grapple', { id: 'testGrapple', name: 'Test', type: 'Normal' })
    .mode(mode)
    .build();
}

test('las curaciones fijas y por fracción se convierten a PV', () => {
  assert.equal(healSpecAmount({ fraction: 0.25 }, 200), 50);
  assert.equal(healSpecAmount({ amount: 25 }, 200), 25);
  assert.equal(healSpecAmount(undefined, 200), 0);

  assert.equal(healSpecFraction({ fraction: 0.25 }, 200), 0.25);
  assert.equal(healSpecFraction({ amount: 25 }, 200), 0.125);
  assert.equal(healSpecFraction({ amount: 25 }, 0), 0);
  assert.equal(healSpecFraction(undefined, 200), 0);
});

test('un grapple asiste solo a las anclas que admite', () => {
  assert.deepEqual(
    grappleAnchorSupport(grapple({ pull: 'target', anchor: 'enemy' })),
    { enemies: true, allies: false }
  );
  assert.deepEqual(
    grappleAnchorSupport(grapple({ pull: 'target', anchor: 'ally' })),
    { enemies: false, allies: true }
  );
  assert.deepEqual(
    grappleAnchorSupport(grapple({ pull: 'self', anchor: 'enemyOrWall' })),
    { enemies: true, allies: false }
  );
  assert.deepEqual(
    grappleAnchorSupport(grapple({ pull: 'self', anchor: 'allyOrWall' })),
    { enemies: false, allies: true }
  );
  assert.deepEqual(
    grappleAnchorSupport(grapple({ pull: 'self', anchor: 'any' })),
    { enemies: true, allies: true }
  );
  assert.deepEqual(
    grappleAnchorSupport(grapple({ pull: 'self', anchor: 'wall' })),
    { enemies: false, allies: false }
  );
});
