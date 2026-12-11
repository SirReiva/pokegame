import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ability } from '../../core/abilities/builder.ts';
import type { AbilityDef } from '../../abilities.ts';
import type { InterruptSource } from '../../core/abilities/interruption.ts';
import type { CombatFxPort } from '../../core/ports/fx.ts';
import type { MatchPlayerState } from '../../matchState.ts';
import { applyAbilityDamage, type DamageSystemHost } from '../damage.ts';

function makePlayer(slot: number, team: 'red' | 'blue'): MatchPlayerState {
  return {
    slot,
    team,
    x: 0,
    z: 0,
    facing: 0,
    alive: true,
    hp: 100,
    maxHp: 100,
    hitRadius: 0.4,
    types: ['Normal'],
    combat: {
      hp: 100,
      attack: 100,
      defense: 100,
      spAttack: 100,
      spDefense: 100,
      speed: 100
    },
    damageReduction: 0,
    damageReductionTimer: 0,
    damageTaken: 0,
    damageDealt: 0,
    statuses: [],
    buffs: [],
    cooldowns: [0, 0, 0, 0, 0],
    invulnerableTimer: 0,
    hurtTimer: 0
  } as unknown as MatchPlayerState;
}

function makeDef(
  ignoreSources?: InterruptSource[],
  phase: 'startup' | 'entire' = 'startup'
): AbilityDef {
  const base = ability('melee', {
    id: 'prueba-interrupcion',
    name: 'Prueba',
    type: 'Normal'
  })
    .power(60)
    .build();
  return {
    ...base,
    interruption: {
      phase,
      armor: 1,
      ...(ignoreSources === undefined ? {} : { ignoreSources })
    }
  };
}

function attachCast(
  target: MatchPlayerState,
  def: AbilityDef,
  armorRemaining: number,
  fired = false
): void {
  target.activeCast = {
    def,
    slotIndex: 0,
    elapsed: 1,
    plan: {} as never,
    effectAt: 1,
    fired,
    canceled: false,
    forcedPose: null,
    forcedFrames: 0,
    marker: null,
    lane: null,
    armorFx: null,
    armorRemaining,
    hiddenCaster: false,
    invulnerableCaster: false,
    targetX: target.x,
    targetZ: target.z,
    originX: target.x,
    originZ: target.z,
    dirX: 0,
    dirZ: 1,
    aimBaseYaw: 0,
    reach: 0
  } as unknown as NonNullable<MatchPlayerState['activeCast']>;
}

function makeHost() {
  const interrupts: boolean[] = [];
  const host = {
    combatFx: { spawnImpact() {} } as unknown as CombatFxPort,
    atmosphere: 'clear',
    buffMultiplier: () => 1,
    refreshSlowMultiplier() {},
    recordControlAssist() {},
    activeCastArmor: (target: MatchPlayerState) =>
      target.activeCast?.armorRemaining ?? 0,
    spawnArmorFeedback() {},
    interruptWithRefund: (_target: MatchPlayerState, lethal: boolean) => {
      interrupts.push(lethal);
    },
    applyKnockback() {},
    playImpactSound() {},
    showDamagePopup() {},
    showHealPopup() {},
    awardCombatXp() {},
    awardXp() {},
    vibrateOnDamage() {},
    knockOut() {}
  } as unknown as DamageSystemHost;
  return { host, interrupts };
}

test('un tick no corta un casteo que lo ignora por defecto', () => {
  const attacker = makePlayer(0, 'red');
  const target = makePlayer(1, 'blue');
  const def = makeDef();
  attachCast(target, def, 1);
  const { host, interrupts } = makeHost();

  applyAbilityDamage(host, attacker, target, def, {
    source: 'tick',
    control: false
  });

  assert.deepEqual(interrupts, []);
  assert.equal(target.activeCast?.armorRemaining, 1);
});

test('un tick consume armadura si el casteo no lo ignora', () => {
  const attacker = makePlayer(0, 'red');
  const target = makePlayer(1, 'blue');
  const def = makeDef([]);
  attachCast(target, def, 1000);
  const { host, interrupts } = makeHost();

  applyAbilityDamage(host, attacker, target, def, {
    source: 'tick',
    control: false
  });

  assert.deepEqual(interrupts, []);
  assert.ok((target.activeCast?.armorRemaining ?? 1000) < 1000);
});

test('un tick rompe el casteo cuando la armadura ya no cubre el daño', () => {
  const attacker = makePlayer(0, 'red');
  const target = makePlayer(1, 'blue');
  const def = makeDef([]);
  attachCast(target, def, 1);
  const { host, interrupts } = makeHost();

  applyAbilityDamage(host, attacker, target, def, {
    source: 'tick',
    control: false
  });

  assert.deepEqual(interrupts, [false]);
});

test('ignoreSources puede bloquear también un golpe directo', () => {
  const attacker = makePlayer(0, 'red');
  const target = makePlayer(1, 'blue');
  const def = makeDef(['hit']);
  attachCast(target, def, 1);
  const { host, interrupts } = makeHost();

  applyAbilityDamage(host, attacker, target, def);

  assert.deepEqual(interrupts, []);
  assert.equal(target.activeCast?.armorRemaining, 1);
});

test('un golpe directo corta un casteo startup antes de que salga el efecto', () => {
  const attacker = makePlayer(0, 'red');
  const target = makePlayer(1, 'blue');
  const def = makeDef();
  attachCast(target, def, 1);
  const { host, interrupts } = makeHost();

  applyAbilityDamage(host, attacker, target, def);

  assert.deepEqual(interrupts, [false]);
});

test('un golpe directo no corta un casteo startup después de que salga el efecto', () => {
  const attacker = makePlayer(0, 'red');
  const target = makePlayer(1, 'blue');
  const def = makeDef();
  attachCast(target, def, 20, true);
  const { host, interrupts } = makeHost();

  applyAbilityDamage(host, attacker, target, def);

  assert.deepEqual(interrupts, []);
  assert.equal(target.activeCast?.armorRemaining, 20);
});

test('un casteo entire sigue siendo cancelable después de salir el efecto', () => {
  const attacker = makePlayer(0, 'red');
  const target = makePlayer(1, 'blue');
  const def = makeDef(undefined, 'entire');
  attachCast(target, def, 1, true);
  const { host, interrupts } = makeHost();

  applyAbilityDamage(host, attacker, target, def);

  assert.deepEqual(interrupts, [false]);
});
