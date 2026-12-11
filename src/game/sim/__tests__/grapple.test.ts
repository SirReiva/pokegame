import { test } from 'node:test';
import assert from 'node:assert/strict';
import type {
  ActiveCast,
  ActiveGrapple,
  MatchPlayerState
} from '../../matchState';
import type { GrappleAbilityDef } from '../../abilities';
import type { CombatFxPort } from '../../core/ports/fx';
import type { World } from '../../world';
import {
  stepGrapples,
  type GrappleSystemHost
} from '../grapple';
import type { ShieldHit } from '../shields';

const STEP = 1 / 60;

function makeDef(
  overrides: Partial<GrappleAbilityDef> = {}
): GrappleAbilityDef {
  return {
    id: 'test_grapple',
    name: 'Test Grapple',
    type: 'Normal',
    shape: 'grapple',
    category: 'physical',
    cooldown: 10,
    cooldownRepeat: false,
    color: [255, 255, 255],
    description: '',
    animation: [],
    startUp: { time: 0, move: false, aim: false },
    active: { time: 1, move: { speedRatio: 1 } },
    impact: 'hit',
    interruption: { phase: 'entire', armor: 40 },
    selfDamage: 0,
    range: 6,
    radius: 0.3,
    speed: 10,
    mode: { pull: 'target', anchor: 'enemy' },
    stopDistance: 1,
    reelSpeed: 10,
    maxReelTime: 1,
    grappleStyle: 'chain',
    ...overrides
  };
}

function makePlayer(
  x: number,
  z: number,
  team: 'red' | 'blue'
): MatchPlayerState {
  return {
    x,
    z,
    vx: 0,
    vz: 0,
    facing: 0,
    alive: true,
    team,
    types: ['Normal'],
    terrain: 'jungle',
    terrainMultiplier: 1,
    terrainSpeedReason: 'neutral',
    concealment: { base: 0, multiplier: 1 },
    hitRadius: 0.35,
    grapplePinned: false,
    activeCast: null,
    dash: null,
    knockback: null
  } as unknown as MatchPlayerState;
}

function makeCast(def: GrappleAbilityDef): ActiveCast {
  return { def } as ActiveCast;
}

function makeGrapple(
  owner: MatchPlayerState,
  def: GrappleAbilityDef,
  x = owner.x,
  z = owner.z
): ActiveGrapple {
  return {
    owner,
    def,
    phase: 'travel',
    elapsed: 0,
    phaseTime: 0,
    x,
    z,
    dirX: 1,
    dirZ: 0,
    traveled: 0,
    anchorX: x,
    anchorZ: z,
    anchorKind: null,
    target: null,
    visual: null,
    link: null,
    hit: false,
    reelBudget: def.maxReelTime,
    arrivalApplied: false
  };
}

function makeHost(
  grapples: ActiveGrapple[],
  players: MatchPlayerState[]
): GrappleSystemHost {
  return {
    grapples,
    matchPlayers: players,
    world: {
      bounds: { x: 100, z: 100 },
      colliders: []
    } as unknown as World,
    combatFx: {
      spawnImpact: () => {}
    } as unknown as CombatFxPort,
    isMatchOver: () => false,
    canHit: () => true,
    resolveAbility: () => {},
    dashPosition: (_player, x, z, dirX, dirZ, distance) => ({
      x: x + dirX * distance,
      z: z + dirZ * distance
    }),
    syncGrappleCast: () => {},
    removeGrapple: (grapple) => {
      const index = grapples.indexOf(grapple);
      if (index >= 0) grapples.splice(index, 1);
    }
  };
}

function run(
  host: GrappleSystemHost,
  maxSteps = 600
): { phases: string[]; steps: number } {
  const phases: string[] = [];
  let steps = 0;
  while (host.grapples.length > 0 && steps < maxSteps) {
    const grapple = host.grapples[0];
    if (phases[phases.length - 1] !== grapple.phase) {
      phases.push(grapple.phase);
    }
    stepGrapples(host, STEP);
    steps++;
  }
  return { phases, steps };
}

test('el gancho engancha a un rival y lo arrastra hasta stopDistance', () => {
  const def = makeDef();
  const owner = makePlayer(0, 0, 'red');
  const target = makePlayer(3, 0, 'blue');
  owner.activeCast = makeCast(def);
  const grapple = makeGrapple(owner, def);
  const grapples = [grapple];
  const host = makeHost(grapples, [owner, target]);

  const result = run(host);

  assert.deepEqual(result.phases, [
    'travel',
    'anchor',
    'reel',
    'release'
  ]);
  assert.equal(grapples.length, 0);
  const distance = Math.hypot(target.x - owner.x, target.z - owner.z);
  assert.ok(
    Math.abs(distance - def.stopDistance) < 0.08,
    `distancia final ${distance}`
  );
  assert.equal(target.grapplePinned, false);
});

test('la cuerda une al lanzador con el gancho y se destruye al soltar', () => {
  const def = makeDef();
  const owner = makePlayer(0, 0, 'red');
  const target = makePlayer(3, 0, 'blue');
  owner.activeCast = makeCast(def);
  const grapple = makeGrapple(owner, def);
  let last: [number, number, number, number] | null = null;
  let destroyed = false;
  grapple.link = {
    setEndpoints: (x1, z1, x2, z2) => {
      last = [x1, z1, x2, z2];
    },
    destroy: () => {
      destroyed = true;
    }
  };
  const grapples = [grapple];
  const host = makeHost(grapples, [owner, target]);

  stepGrapples(host, STEP);

  assert.ok(last);
  assert.equal(last[0], owner.x);
  assert.equal(last[1], owner.z);
  assert.equal(last[2], grapple.x);
  assert.equal(last[3], grapple.z);

  run(host, 60);

  assert.equal(destroyed, true);
});

test('el gancho no cancela el casteo del rival; lo decide su armadura', () => {
  const def = makeDef();
  const owner = makePlayer(0, 0, 'red');
  const target = makePlayer(3, 0, 'blue');
  owner.activeCast = makeCast(def);
  const targetCast = makeCast(def);
  target.activeCast = targetCast;
  const grapple = makeGrapple(owner, def);
  const grapples = [grapple];
  const host = makeHost(grapples, [owner, target]);

  run(host);

  assert.equal(target.activeCast, targetCast);
});

test('el lanzador mira al objetivo mientras lo arrastra', () => {
  const def = makeDef();
  const owner = makePlayer(0, 0, 'red');
  const target = makePlayer(3, 0, 'blue');
  owner.activeCast = makeCast(def);
  owner.facing = 0;
  const grapple = makeGrapple(owner, def);
  grapple.phase = 'reel';
  grapple.target = target;
  target.grapplePinned = true;
  const grapples = [grapple];
  const host = makeHost(grapples, [owner, target]);

  stepGrapples(host, STEP);

  // El objetivo está en +X: debe mirar hacia +X, no girarse al lado contrario.
  assert.ok(Math.abs(owner.facing - Math.PI / 2) < 0.001);
});

test('una barrera enemiga detiene el gancho y consume resistencia', () => {
  const def = makeDef({
    target: {
      enemy: {
        power: 60,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  });
  const owner = makePlayer(0, 0, 'red');
  const target = makePlayer(5, 0, 'blue');
  owner.activeCast = makeCast(def);
  const grapple = makeGrapple(owner, def);
  const grapples = [grapple];
  const shield = {
    amount: 100,
    def: { shield: { absorb: 1 } }
  } as unknown as ShieldHit['shield'];
  let damaged = 0;
  const host: GrappleSystemHost = {
    ...makeHost(grapples, [owner, target]),
    shieldHitSegment: (_owner, ax, _az, bx) =>
      ax <= 2 && bx >= 2
        ? { shield, x: 2, z: 0, distance: 2 - ax }
        : null,
    damageShield: (_shield, amount) => {
      damaged = amount;
    }
  };

  const result = run(host);

  assert.deepEqual(result.phases, ['travel', 'retract']);
  assert.equal(grapples.length, 0);
  assert.equal(target.grapplePinned, false);
  assert.equal(target.x, 5);
  assert.equal(damaged, 60);
});

test('si el rival está antes que la barrera, el gancho lo engancha', () => {
  const def = makeDef();
  const owner = makePlayer(0, 0, 'red');
  const target = makePlayer(3, 0, 'blue');
  owner.activeCast = makeCast(def);
  const grapple = makeGrapple(owner, def);
  const grapples = [grapple];
  const shield = {
    amount: 100,
    def: { shield: { absorb: 1 } }
  } as unknown as ShieldHit['shield'];
  let damaged = false;
  const host: GrappleSystemHost = {
    ...makeHost(grapples, [owner, target]),
    shieldHitSegment: (_owner, ax, _az, bx) =>
      ax <= 5 && bx >= 5
        ? { shield, x: 5, z: 0, distance: 5 - ax }
        : null,
    damageShield: () => {
      damaged = true;
    }
  };

  run(host);

  assert.equal(target.grapplePinned, false);
  assert.ok(Math.abs(target.x - def.stopDistance) < 0.08);
  assert.equal(damaged, false);
});

test('si el gancho falla, se retrae y se limpia', () => {
  const def = makeDef({ range: 2 });
  const owner = makePlayer(0, 0, 'red');
  owner.activeCast = makeCast(def);
  const grapple = makeGrapple(owner, def);
  const grapples = [grapple];
  const host = makeHost(grapples, [owner]);

  const result = run(host);

  assert.deepEqual(result.phases, ['travel', 'retract']);
  assert.equal(grapples.length, 0);
});

test('pull self arrastra al lanzador hasta el ancla', () => {
  const def = makeDef({
    mode: { pull: 'self', anchor: 'wall' },
    stopDistance: 1
  });
  const owner = makePlayer(0, 0, 'red');
  owner.activeCast = makeCast(def);
  const grapple = makeGrapple(owner, def);
  grapple.phase = 'anchor';
  grapple.anchorKind = 'wall';
  grapple.anchorX = 5;
  grapple.anchorZ = 0;
  grapple.x = 5;
  grapple.z = 0;
  grapple.traveled = def.range;
  const grapples = [grapple];
  const host = makeHost(grapples, [owner]);

  run(host);

  assert.ok(Math.abs(owner.x - 4) < 0.1, `x final ${owner.x}`);
  assert.ok(Math.abs(owner.z) < 0.001);
  assert.equal(owner.grapplePinned, false);
});

test('si el casteo desaparece, el grapple suelta al objetivo', () => {
  const def = makeDef();
  const owner = makePlayer(0, 0, 'red');
  const target = makePlayer(2, 0, 'blue');
  const grapple = makeGrapple(owner, def);
  grapple.phase = 'reel';
  grapple.target = target;
  target.grapplePinned = true;
  const grapples = [grapple];
  const host = makeHost(grapples, [owner, target]);

  stepGrapples(host, STEP);

  assert.equal(grapples.length, 0);
  assert.equal(target.grapplePinned, false);
});

test('el reel se corta al agotar maxReelTime', () => {
  const def = makeDef({ maxReelTime: 0.2 });
  const owner = makePlayer(0, 0, 'red');
  const target = makePlayer(3, 0, 'blue');
  owner.activeCast = makeCast(def);
  const grapple = makeGrapple(owner, def);
  grapple.phase = 'reel';
  grapple.target = target;
  grapple.phaseTime = 0;
  target.grapplePinned = true;
  const grapples = [grapple];
  const host = makeHost(grapples, [owner, target]);

  run(host, 60);

  assert.equal(grapples.length, 0);
  assert.equal(target.grapplePinned, false);
});
