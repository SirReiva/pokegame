import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { ProjectileAbilityDef } from '../abilities.ts';
import { ABILITY_EXECUTORS, type AbilityExecutorDeps } from '../abilityExecutors.ts';
import type { CombatFxPort } from '../core/ports/fx.ts';
import { ability } from '../core/abilities/builder.ts';
import type { MatchPlayerState, Projectile } from '../matchState.ts';
import type { World } from '../world.ts';

function volleyDef(): ProjectileAbilityDef {
  return ability('projectile', {
    id: 'prueba-salva',
    name: 'Prueba',
    type: 'Normal'
  })
    .category('special')
    .power(40)
    .range(9)
    .radius(0.3)
    .speed(12)
    .volley(3, 0.15, 20)
    .build() as ProjectileAbilityDef;
}

const fakeHandle = {
  setPosition() {},
  update() {},
  destroy() {}
};

function castVolley(): {
  projectiles: Projectile[];
  spawns: number;
} {
  const projectiles: Projectile[] = [];
  let spawns = 0;
  const player = {
    x: 0,
    z: 0,
    facing: 0,
    aimYaw: null,
    team: 'red',
    slot: 0,
    alive: true,
    hitRadius: 0.4
  } as unknown as MatchPlayerState;
  const deps = {
    world: {
      colliders: [],
      bounds: { x: 100, z: 100 }
    } as unknown as World,
    combatFx: {
      spawnProjectile: () => {
        spawns += 1;
        return fakeHandle;
      }
    } as unknown as CombatFxPort,
    matchPlayers: [player],
    spawnShield() {},
    canHit: () => false,
    resolveAbility() {},
    dashPosition: () => ({ x: 0, z: 0 }),
    addProjectile: (projectile: Projectile) => projectiles.push(projectile),
    addActiveAoe() {},
    addPendingMeleeHit() {},
    resolveAoeHit() {},
    emitAoeEvent() {}
  } as unknown as AbilityExecutorDeps;

  ABILITY_EXECUTORS.projectile(player, volleyDef(), deps);

  return { projectiles, spawns };
}

test('volley dispara count proyectiles con su intervalo y abanico total', () => {
  const { projectiles, spawns } = castVolley();

  assert.equal(projectiles.length, 3);
  // Solo la primera bala tiene visual; las demás lo crean al arrancar.
  assert.equal(spawns, 1);
  assert.notEqual(projectiles[0].visual, null);
  assert.equal(projectiles[1].visual, null);
  assert.equal(projectiles[2].visual, null);

  assert.deepEqual(
    projectiles.map((projectile) => projectile.delay),
    [0, 0.15, 0.3]
  );
  // El desfase angular vive en cada bala diferida y se aplica al rumbo actual
  // cuando arranca, no al rumbo del casteo.
  assert.equal(projectiles[0].volleyAngle, undefined);
  assert.ok(Math.abs(projectiles[1].volleyAngle ?? NaN) < 1e-9);
  assert.ok(
    Math.abs((projectiles[2].volleyAngle ?? NaN) - (10 * Math.PI) / 180) < 1e-9
  );

  // El abanico se centra en la mira: 20° totales -> -10°, 0° y +10°.
  const angles = projectiles.map((projectile) =>
    (Math.atan2(projectile.vx, projectile.vz) * 180) / Math.PI
  );
  assert.ok(Math.abs(angles[0] + 10) < 1e-9);
  assert.ok(Math.abs(angles[1]) < 1e-9);
  assert.ok(Math.abs(angles[2] - 10) < 1e-9);
  // Al crearse usan el origen del casteo; las diferidas se recolocan al
  // arrancar con la posición del lanzador de ese tick.
  for (const projectile of projectiles) {
    assert.ok(Math.abs(projectile.x) < 1e-9);
    assert.ok(Math.abs(projectile.z - 0.4) < 1e-9);
  }
});
