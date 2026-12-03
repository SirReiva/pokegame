import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ability } from '../../core/abilities/builder.ts';
import type { AnyAbilityDef, ProjectileAbilityDef } from '../../abilities.ts';
import type {
  ActiveCast,
  MatchPlayerState,
  Projectile
} from '../../matchState.ts';
import type { World } from '../../world.ts';
import { resolveAbility, type AbilityResolveHost } from '../abilityResolve.ts';
import { stepProjectiles, type ProjectileSystemHost } from '../projectiles.ts';

function makePlayer(
  slot: number,
  team: 'red' | 'blue',
  x: number,
  overrides: Partial<MatchPlayerState> = {}
): MatchPlayerState {
  return {
    slot,
    team,
    x,
    z: 0,
    alive: true,
    hp: 100,
    maxHp: 100,
    hitRadius: 0.4,
    invulnerableTimer: 0,
    statuses: [],
    buffs: [],
    slowMultiplier: 1,
    abilityHealing: 0,
    ...overrides
  } as unknown as MatchPlayerState;
}

const world = {
  colliders: [],
  bounds: { x: 100, z: 100 }
} as unknown as World;

function projectileDef(withAlly: boolean): ProjectileAbilityDef {
  const builder = ability('projectile', {
    id: 'prueba-proyectil',
    name: 'Prueba',
    type: 'Grass'
  })
    .category('special')
    .power(45)
    .range(8)
    .radius(0.2)
    .speed(10);
  if (withAlly) {
    builder.ally({
      heal: { amount: 25 },
      buffs: [{ stat: 'speed', multiplier: 1.2, duration: 3 }],
      cleanse: ['frozen'],
      pierce: 1
    });
  }
  return builder.build() as ProjectileAbilityDef;
}

function makeProjectile(
  owner: MatchPlayerState,
  def: ProjectileAbilityDef
): Projectile {
  return {
    owner,
    def,
    x: 0,
    z: 0,
    vx: 10,
    vz: 0,
    traveled: 0,
    enemyPierce: def.target?.enemy?.pierce ?? 0,
    allyPierce: def.target?.ally?.pierce ?? 0,
    hit: new Set(),
    visual: { setPosition() {}, update() {} }
  } as unknown as Projectile;
}

interface Harness {
  host: ProjectileSystemHost;
  projectiles: Projectile[];
  damage: Array<{ target: MatchPlayerState; power: number }>;
  heals: Array<{ target: MatchPlayerState; amount: number }>;
  projectileSpawns: Array<{ x: number; z: number; dirX: number; dirZ: number }>;
}

function makeHarness(
  owner: MatchPlayerState,
  players: MatchPlayerState[],
  projectiles: Projectile[]
): Harness {
  const damage: Harness['damage'] = [];
  const heals: Harness['heals'] = [];
  const projectileSpawns: Harness['projectileSpawns'] = [];
  const resolveHost = {
    combatFx: {
      spawnBuff() {},
      spawnHeal() {},
      spawnImpact() {},
      spawnProtectionShield() {
        return null;
      },
      spawnProjectile(
        x: number,
        z: number,
        _color: readonly [number, number, number],
        _radius: number,
        _style: unknown,
        dirX: number,
        dirZ: number
      ) {
        projectileSpawns.push({ x, z, dirX, dirZ });
        return { setPosition() {}, update() {}, destroy() {} };
      }
    },
    matchPlayers: [owner, ...players],
    world,
    isMatchOver: () => false,
    canHit: (attacker: MatchPlayerState, target: MatchPlayerState) =>
      target !== attacker &&
      target.alive &&
      target.team !== attacker.team &&
      target.invulnerableTimer <= 0,
    applyAbilityDamage: (
      _attacker: MatchPlayerState,
      target: MatchPlayerState,
      _def: AnyAbilityDef,
      options?: { power?: number }
    ) => {
      damage.push({ target, power: options?.power ?? 0 });
      return true;
    },
    interruptWithRefund() {},
    applyKnockback() {},
    reviveAoeAlly: () => false,
    showHealPopup: (target: MatchPlayerState, amount: number) => {
      heals.push({ target, amount });
    },
    awardXp() {},
    refreshSlowMultiplier(target: MatchPlayerState) {
      let slowest = 1;
      for (const status of target.statuses) {
        if (status.kind === 'frozen') {
          slowest = Math.min(slowest, status.multiplier);
        }
      }
      target.slowMultiplier = slowest;
    }
  } as unknown as AbilityResolveHost;

  const host: ProjectileSystemHost = {
    projectiles,
    matchPlayers: [owner, ...players],
    world,
    combatFx: resolveHost.combatFx,
    isMatchOver: () => false,
    canHit: resolveHost.canHit,
    resolveAbility: (input) => resolveAbility(resolveHost, input),
    removeProjectile: (projectile) => {
      const index = projectiles.indexOf(projectile);
      if (index >= 0) projectiles.splice(index, 1);
    },
    playImpactSound() {}
  };

  return { host, projectiles, damage, heals, projectileSpawns };
}

test('un proyectil con target.ally cura a los aliados que atraviesa', () => {
  const owner = makePlayer(0, 'red', 0);
  const ally = makePlayer(1, 'red', 2, {
    hp: 100,
    maxHp: 200,
    slowMultiplier: 0.55,
    statuses: [
      { kind: 'frozen', multiplier: 0.55, remaining: 2, source: owner, abilityName: 'Prueba' }
    ]
  });
  const enemy = makePlayer(2, 'blue', 4);
  const def = projectileDef(true);
  const projectile = makeProjectile(owner, def);
  const harness = makeHarness(owner, [ally, enemy], [projectile]);

  stepProjectiles(harness.host, 0.5);

  assert.equal(ally.hp, 125);
  assert.equal(ally.statuses.length, 0);
  assert.equal(ally.slowMultiplier, 1);
  assert.equal(ally.buffs.length, 1);
  assert.equal(ally.buffs[0].stat, 'speed');
  assert.deepEqual(
    harness.heals.map((heal) => heal.target),
    [ally]
  );
  // El aliado no consume el impacto: el proyectil sigue y golpea al rival.
  assert.deepEqual(
    harness.damage.map((hit) => hit.target),
    [enemy]
  );
  // Sin pierce, el golpe al rival retira el proyectil.
  assert.equal(harness.projectiles.length, 0);
});

test('un proyectil sin target.ally ignora a los aliados', () => {
  const owner = makePlayer(0, 'red', 0);
  const ally = makePlayer(1, 'red', 2, { hp: 50 });
  const enemy = makePlayer(2, 'blue', 4);
  const def = projectileDef(false);
  const projectile = makeProjectile(owner, def);
  const harness = makeHarness(owner, [ally, enemy], [projectile]);

  stepProjectiles(harness.host, 0.5);

  assert.equal(ally.hp, 50);
  assert.deepEqual(harness.heals, []);
  assert.deepEqual(
    harness.damage.map((hit) => hit.target),
    [enemy]
  );
});

test('ally.pierce limita cuántos aliados atraviesa el proyectil', () => {
  const owner = makePlayer(0, 'red', 0);
  const firstAlly = makePlayer(1, 'red', 2, { hp: 50 });
  const secondAlly = makePlayer(2, 'red', 3, { hp: 50 });
  const enemy = makePlayer(3, 'blue', 5);
  const def = projectileDef(true);
  if (!def.target?.ally) throw new Error('la prueba necesita target.ally');
  def.target.ally.pierce = 0;
  const projectile = makeProjectile(owner, def);
  const harness = makeHarness(
    owner,
    [firstAlly, secondAlly, enemy],
    [projectile]
  );

  stepProjectiles(harness.host, 0.6);

  assert.equal(firstAlly.hp, 75);
  assert.equal(secondAlly.hp, 50);
  assert.deepEqual(harness.damage, []);
  assert.equal(harness.projectiles.length, 0);
});

test('ally.heal con fraction usa la vida máxima del objetivo', () => {
  const owner = makePlayer(0, 'red', 0);
  const ally = makePlayer(1, 'red', 2, { hp: 100, maxHp: 200 });
  const def = projectileDef(true);
  if (!def.target?.ally) throw new Error('la prueba necesita target.ally');
  def.target.ally.heal = { fraction: 0.25 };
  const projectile = makeProjectile(owner, def);
  const harness = makeHarness(owner, [ally], [projectile]);

  stepProjectiles(harness.host, 0.5);

  assert.equal(ally.hp, 150);
});

test('una bala de salva arranca desde la posición y el rumbo actuales del lanzador', () => {
  const owner = makePlayer(0, 'red', 0);
  const def = projectileDef(false);
  const projectile = makeProjectile(owner, def);
  projectile.visual = null;
  projectile.delay = 0.25;
  projectile.volleyAngle = Math.PI / 6; // +30° dentro del abanico
  const cast = {
    dirX: 0,
    dirZ: 1,
    canceled: false
  } as unknown as ActiveCast;
  projectile.cast = cast;
  const harness = makeHarness(owner, [], [projectile]);

  stepProjectiles(harness.host, 0.1);
  // Todavía espera turno: ni se recoloca ni se mueve.
  assert.equal(projectile.x, 0);

  owner.x = 3;
  owner.z = 1;
  // El casteo gira durante la ventana activa (active.aim).
  cast.dirX = 1;
  cast.dirZ = 0;
  stepProjectiles(harness.host, 0.2);

  const yaw = Math.PI / 2 + Math.PI / 6;
  const expectedX = 3 + Math.sin(yaw) * 0.4;
  const expectedZ = 1 + Math.cos(yaw) * 0.4;
  assert.ok(Math.abs(harness.projectileSpawns[0].x - expectedX) < 1e-9);
  assert.ok(Math.abs(harness.projectileSpawns[0].z - expectedZ) < 1e-9);
  assert.ok(
    Math.abs(harness.projectileSpawns[0].dirX - Math.sin(yaw)) < 1e-9
  );
  assert.ok(
    Math.abs(harness.projectileSpawns[0].dirZ - Math.cos(yaw)) < 1e-9
  );
  assert.equal(projectile.volleyAngle, undefined);
});

test('si el casteo se interrumpe, las balas en espera no se disparan', () => {
  const owner = makePlayer(0, 'red', 0);
  const def = projectileDef(false);
  const projectile = makeProjectile(owner, def);
  projectile.visual = null;
  projectile.delay = 0.2;
  projectile.volleyAngle = 0;
  projectile.cast = {
    dirX: 0,
    dirZ: 1,
    canceled: true
  } as unknown as ActiveCast;
  const harness = makeHarness(owner, [], [projectile]);

  stepProjectiles(harness.host, 0.3);

  assert.equal(harness.projectiles.length, 0);
  assert.equal(harness.projectileSpawns.length, 0);
});
