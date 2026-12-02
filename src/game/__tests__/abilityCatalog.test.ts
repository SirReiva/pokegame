import { test } from 'node:test';
import assert from 'node:assert/strict';

import { ABILITY_DEFS } from '../abilities.ts';
import { ABILITY_SPECS } from '../abilityCatalog/index.ts';

test('el catálogo nuevo cubre todas las habilidades y no usa recovery/slow', () => {
  const ids = Object.keys(ABILITY_SPECS).sort();
  assert.ok(ids.length >= 101);
  assert.deepEqual(Object.keys(ABILITY_DEFS).sort(), ids);

  for (const spec of Object.values(ABILITY_SPECS)) {
    assert.equal('recovery' in spec, false, spec.id);
    const target = spec.target;
    const statuses =
      target && 'enemy' in target ? (target.enemy?.status ?? []) : [];
    assert.equal(
      statuses.some((status) => (status as { kind: string }).kind === 'slow'),
      false,
      spec.id
    );
    assert.ok(spec.startUp && spec.active, spec.id);
  }
});
