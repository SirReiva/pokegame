import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { MatchPlayerState } from '../../matchState';
import { ABILITY_DEFS } from '../../abilities';
import type { PassiveTrigger } from '../../core/abilities/passives';
import { knockOut, type KnockoutHost } from '../knockout';
import {
  breakRegen,
  firePassiveTriggers,
  stepPassives,
  type PassiveSystemHost
} from '../passives';

function makePlayer(
  overrides: Partial<MatchPlayerState> = {}
): MatchPlayerState {
  return {
    alive: true,
    passiveIds: [],
    abilityIds: [null, null, null, null, null],
    cooldowns: [0, 0, 0, 0, 0],
    cooldownTotals: [0, 0, 0, 0, 0],
    charges: [1, 1, 1, 1, 1],
    repeatAbilityId: null,
    repeatAbilityCount: 0,
    repeatAbilityAt: 0,
    hiddenTimer: 0,
    regenGraceTimer: 0,
    regenAccumulator: 0,
    regenerating: false,
    enemiesSeeing: 0,
    hp: 100,
    maxHp: 100,
    abilityHealing: 0,
    kills: 0,
    deaths: 0,
    respawnTimer: 0,
    deathFade: 0,
    hurtTimer: 0,
    vx: 0,
    vz: 0,
    dash: null,
    shieldFx: null,
    buffs: [],
    statuses: [],
    slowMultiplier: 1,
    damageReductionTimer: 0,
    damageReduction: 0,
    shieldSpeedMultiplier: 1,
    killStreak: 0,
    recentKills: [],
    damageContributors: new Map(),
    slowContributors: new Map(),
    supportContributors: new Map(),
    animation: 'idle',
    playback: 1,
    ...overrides
  } as unknown as MatchPlayerState;
}

function makeHost() {
  const xp: Array<{ source: string; amount: number }> = [];
  const heals: number[] = [];
  const host: PassiveSystemHost = {
    awardXp: (_player, source, amount) => {
      xp.push({ source, amount });
    },
    showHeal: (_player, amount) => {
      heals.push(amount);
    }
  };
  return { host, xp, heals };
}

test('Frenesí reinicia cooldowns y rampa al matar', () => {
  const killer = makePlayer({
    passiveIds: ['frenesi'],
    cooldowns: [5, 4, 3, 2, 1],
    repeatAbilityId: 'placaje',
    repeatAbilityCount: 3,
    repeatAbilityAt: 12
  });
  const victim = makePlayer({ team: 'blue' });

  firePassiveTriggers(makeHost().host, { kind: 'kill', killer, victim });

  assert.deepEqual(killer.cooldowns, [0, 0, 0, 0, 0]);
  assert.deepEqual(killer.charges, [1, 1, 1, 1, 1]);
  assert.equal(killer.repeatAbilityId, null);
  assert.equal(killer.repeatAbilityCount, 0);
  assert.equal(killer.repeatAbilityAt, 0);
});

test('Frenesí suma una sola carga y mantiene la recarga pendiente', () => {
  const def = ABILITY_DEFS['placaje'];
  assert.ok(def);
  const previousCharges = def.charges;
  def.charges = 3;

  try {
    const killer = makePlayer({
      passiveIds: ['frenesi'],
      abilityIds: ['placaje', null, null, null, null],
      cooldowns: [5, 0, 0, 0, 0],
      cooldownTotals: [5, 0, 0, 0, 0],
      charges: [0, 1, 1, 1, 1]
    });
    const victim = makePlayer({ team: 'blue' });

    firePassiveTriggers(makeHost().host, { kind: 'kill', killer, victim });

    assert.equal(killer.charges[0], 1);
    assert.equal(killer.cooldowns[0], 5);
  } finally {
    def.charges = previousCharges;
  }
});

test('Frenesí no dispara si el killer está muerto en el intercambio', () => {
  const killer = makePlayer({
    alive: false,
    passiveIds: ['frenesi'],
    cooldowns: [5, 4, 3, 2, 1]
  });
  const victim = makePlayer({ team: 'blue' });

  firePassiveTriggers(makeHost().host, { kind: 'kill', killer, victim });

  assert.deepEqual(killer.cooldowns, [5, 4, 3, 2, 1]);
});

test('las pasivas que no declaran el disparador no reaccionan', () => {
  const player = makePlayer({
    passiveIds: ['regeneracion'],
    cooldowns: [5, 4, 3, 2, 1]
  });
  const victim = makePlayer({ team: 'blue' });

  firePassiveTriggers(makeHost().host, {
    kind: 'kill',
    killer: player,
    victim
  });

  assert.deepEqual(player.cooldowns, [5, 4, 3, 2, 1]);
});

test('Regeneración espera el retardo y cura por segundo mientras está oculto', () => {
  const player = makePlayer({
    passiveIds: ['regeneracion'],
    hp: 50,
    maxHp: 100,
    hiddenTimer: 0
  });
  const { host, xp, heals } = makeHost();

  // Primer segundo: aún no ha pasado el retardo.
  stepPassives([player], 1, host);
  assert.equal(player.hp, 50);
  assert.equal(player.regenerating, false);

  // Segundo segundo: empieza a curar 5 PV/s.
  stepPassives([player], 1, host);
  assert.equal(player.hp, 55);
  assert.equal(player.regenerating, true);
  assert.deepEqual(heals, [5]);
  assert.equal(xp.length, 1);
});

test('Regeneración reinicia el contador al ser visto y no cura a vida máxima', () => {
  const player = makePlayer({
    passiveIds: ['regeneracion'],
    hp: 50,
    maxHp: 100,
    hiddenTimer: 1.9,
    enemiesSeeing: 1
  });
  const { host } = makeHost();

  stepPassives([player], 0.5, host);
  assert.equal(player.hiddenTimer, 0);
  assert.equal(player.regenerating, false);
  assert.equal(player.hp, 50);

  player.enemiesSeeing = 0;
  player.hp = player.maxHp;
  player.hiddenTimer = 5;
  stepPassives([player], 0.5, host);
  assert.equal(player.regenerating, false);
  assert.equal(player.hp, player.maxHp);
});

test('knockOut dispara el hecho kill con el killer y la víctima', () => {
  const killer = makePlayer({ team: 'red', passiveIds: ['frenesi'] });
  const victim = makePlayer({ team: 'blue' });
  const triggers: PassiveTrigger[] = [];
  const host: KnockoutHost = {
    isMatchOver: () => false,
    assetFor: () => undefined,
    cancelCast() {},
    clearRepeatCooldown() {},
    playDeathCopies() {},
    spawnDeathMarker() {},
    collectAssists: () => [],
    pushKillFeed() {},
    awardKillXp() {},
    handleModeKnockout() {},
    firePassiveTriggers: (trigger) => triggers.push(trigger),
    emitStats() {}
  };

  knockOut(host, victim, killer, 'Placaje');

  assert.equal(killer.kills, 1);
  assert.equal(victim.alive, false);
  assert.equal(triggers.length, 1);
  assert.equal(triggers[0].kind, 'kill');
  assert.equal(triggers[0].killer, killer);
  assert.equal(triggers[0].victim, victim);
});

test('breakRegen deja limpios los contadores de la pasiva', () => {
  const player = makePlayer({
    passiveIds: ['regeneracion'],
    hiddenTimer: 4,
    regenGraceTimer: 0.1,
    regenAccumulator: 3,
    regenerating: true
  });

  breakRegen(player);

  assert.equal(player.hiddenTimer, 0);
  assert.equal(player.regenGraceTimer, 0);
  assert.equal(player.regenAccumulator, 0);
  assert.equal(player.regenerating, false);
});
