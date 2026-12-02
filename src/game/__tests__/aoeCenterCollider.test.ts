import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { AoeAbilityDef } from '../abilities.ts';
import { ABILITY_EXECUTORS, type AbilityExecutorDeps } from '../abilityExecutors.ts';
import type { AoeHitInput } from '../aoeEffect.ts';
import { defaultAoeResolve } from '../abilityResolve.ts';
import { CONFIG } from '../config.ts';
import type { CombatFxPort } from '../core/ports/fx.ts';
import { ability } from '../core/abilities/builder.ts';
import type { MatchPlayerState } from '../matchState.ts';
import type { World } from '../world.ts';

function circleDef(): AoeAbilityDef {
  return ability('aoe', {
    id: 'prueba-centro-collider',
    name: 'Prueba',
    type: 'Normal'
  })
    .category('special')
    .resolve(defaultAoeResolve)
    .tickOnce(0.5)
    .circle(4, 2)
    .build();
}

const fakeHandle = {
  destroy() {},
  setCenter() {},
  setDirection() {},
  setReach() {}
};

/** Lanza el ejecutor de área y devuelve el centro resuelto del primer golpe. */
function resolvedCenter(
  targetX: number,
  targetZ: number,
  colliders: World['colliders']
): { x: number; z: number } {
  let center = { x: Number.NaN, z: Number.NaN };
  const player = {
    x: 0,
    z: 0,
    facing: 0,
    aimYaw: null,
    team: 'blue',
    slot: 0,
    alive: true,
    hitRadius: 0.3
  } as unknown as MatchPlayerState;
  const deps = {
    world: { colliders, bounds: { x: 100, z: 100 } } as unknown as World,
    combatFx: {
      spawnAoeTelegraph: () => fakeHandle,
      spawnAoe: () => fakeHandle
    } as unknown as CombatFxPort,
    matchPlayers: [],
    spawnShield() {},
    canHit: () => false,
    resolveAbility() {},
    dashPosition: () => ({ x: 0, z: 0 }),
    addProjectile() {},
    addActiveAoe() {},
    addPendingMeleeHit() {},
    resolveAoeHit: (hit: AoeHitInput<MatchPlayerState, AoeAbilityDef>) => {
      center = { x: hit.x, z: hit.z };
    },
    emitAoeEvent() {}
  } as unknown as AbilityExecutorDeps;

  ABILITY_EXECUTORS.aoe(player, circleDef(), deps, targetX, targetZ);
  return center;
}

test('un aoe circular no deja el centro dentro de un collider circular', () => {
  const padding = CONFIG.combat.aoeSightPadding;
  const center = resolvedCenter(0, 3, [
    { type: 'circle', x: 0, z: 3, radius: 0.5 }
  ]);

  assert.ok(Math.abs(center.x) < 1e-9);
  // El centro retrocede hasta el borde libre: 3 - 0,5 - margen.
  assert.ok(Math.abs(center.z - (3 - 0.5 - padding)) < 1e-9);
});

test('un aoe circular no deja el centro dentro de un muro de segmento', () => {
  const padding = CONFIG.combat.aoeSightPadding;
  const center = resolvedCenter(0, 3, [
    { type: 'segment', ax: -5, az: 3, bx: 5, bz: 3, radius: 0.2 }
  ]);

  assert.ok(Math.abs(center.x) < 1e-9);
  assert.ok(Math.abs(center.z - (3 - 0.2 - padding)) < 1e-9);
});

test('un aoe circular conserva el centro cuando ya está despejado', () => {
  const center = resolvedCenter(0, 2, [
    { type: 'circle', x: 0, z: 3, radius: 0.5 }
  ]);

  assert.ok(Math.abs(center.x) < 1e-9);
  assert.equal(center.z, 2);
});
