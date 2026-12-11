import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { MatchPlayerState } from '../../matchState';
import { ABILITY_DEFS, abilityMaxCharges } from '../../abilities';
import { stepChargeRecharge } from '../charges';

function makePlayer(): MatchPlayerState {
  return {
    slot: 0,
    team: 'red',
    abilityIds: ['placaje', null, null, null, null],
    cooldowns: [0, 0, 0, 0, 0],
    cooldownTotals: [0, 0, 0, 0, 0],
    charges: [1, 1, 1, 1, 1]
  } as unknown as MatchPlayerState;
}

test('las habilidades sin charges declaran una sola carga', () => {
  assert.equal(abilityMaxCharges(undefined), 1);
  assert.equal(abilityMaxCharges({}), 1);
  assert.equal(abilityMaxCharges({ charges: 0 }), 1);
  assert.equal(abilityMaxCharges({ charges: 2.8 }), 2);
});

test('la recarga devuelve una carga por cooldown y conserva el ritmo secuencial', () => {
  const def = ABILITY_DEFS['placaje'];
  assert.ok(def);
  const previousCharges = def.charges;
  def.charges = 3;

  try {
    const player = makePlayer();
    player.charges[0] = 0;
    player.cooldowns[0] = def.cooldown;
    player.cooldownTotals[0] = def.cooldown;

    // Primer ciclo: recupera una carga y reinicia el temporizador porque aún
    // faltan dos.
    stepChargeRecharge(player, def.cooldown);
    assert.equal(player.charges[0], 1);
    assert.equal(player.cooldowns[0], def.cooldown);

    // Segundo ciclo.
    stepChargeRecharge(player, def.cooldown);
    assert.equal(player.charges[0], 2);
    assert.equal(player.cooldowns[0], def.cooldown);

    // Tercer ciclo: llega al máximo y deja de recargar.
    stepChargeRecharge(player, def.cooldown);
    assert.equal(player.charges[0], 3);
    assert.equal(player.cooldowns[0], 0);
    assert.equal(player.cooldownTotals[0], 0);

    // A máximo no se acumulan cargas de más.
    stepChargeRecharge(player, def.cooldown);
    assert.equal(player.charges[0], 3);
  } finally {
    def.charges = previousCharges;
  }
});
