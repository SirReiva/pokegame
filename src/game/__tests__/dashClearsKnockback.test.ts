import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { DashAbilityDef } from '../abilities.ts';
import { ABILITY_EXECUTORS, type AbilityExecutorDeps } from '../abilityExecutors.ts';
import type { CombatFxPort } from '../core/ports/fx.ts';
import type { MatchPlayerState } from '../matchState.ts';
import type { World } from '../world.ts';

function dashDef(): DashAbilityDef {
  return {
    id: 'prueba-dash',
    name: 'Prueba',
    type: 'Normal',
    category: 'status',
    cooldown: 3,
    cooldownRepeat: false,
    color: [255, 255, 255],
    description: '',
    animation: [],
    startUp: { time: 0, move: false, aim: false },
    active: { time: 0.2, move: { speedRatio: 1 } },
    impact: 'hit',
    interruption: false,
    selfDamage: 0,
    shape: 'dash',
    range: 3,
    radius: 0.9,
    stopsOnEnemies: false,
    target: {
      enemy: {
        power: 0,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  } as unknown as DashAbilityDef;
}

function makeDeps(): AbilityExecutorDeps {
  return {
    world: { colliders: [], bounds: { x: 100, z: 100 } } as unknown as World,
    combatFx: {} as CombatFxPort,
    matchPlayers: [],
    spawnShield() {},
    addActiveShield() {},
    canHit: () => false,
    resolveAbility() {},
    dashPosition: (
      _player: MatchPlayerState,
      x: number,
      z: number,
      dirX: number,
      dirZ: number,
      distance: number
    ) => ({
      x: x + dirX * distance,
      z: z + dirZ * distance
    }),
    addProjectile() {},
    addActiveAoe() {},
    addPendingMeleeHit() {}
  } as unknown as AbilityExecutorDeps;
}

test('un dash descarta el empuje que quedaba', () => {
  const player = {
    x: 0,
    z: 0,
    facing: 0,
    aimYaw: null,
    team: 'red',
    slot: 0,
    alive: true,
    hitRadius: 0.4,
    knockback: { dirX: 1, dirZ: 0, remaining: 2 }
  } as unknown as MatchPlayerState;

  ABILITY_EXECUTORS.dash(player, dashDef(), makeDeps());

  assert.equal(player.knockback, null);
  assert.ok(player.dash, 'el dash debe arrancar');
  assert.ok(Math.abs(player.dash.distance - 3) < 1e-9);
});
