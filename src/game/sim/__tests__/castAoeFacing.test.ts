import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { AbilityDef } from '../../abilities.ts';
import type { Collider } from '../../core/world.ts';
import type { ActiveCast, MatchPlayerState } from '../../matchState.ts';
import { stepActiveCast, type CastSystemHost } from '../cast.ts';

/** Jugador mínimo para el ciclo de casteo. */
function makePlayer(x: number, z: number, facing = 0): MatchPlayerState {
  return {
    x,
    z,
    facing,
    vx: 0,
    vz: 0,
    types: [],
    terrain: 'jungle',
    terrainMultiplier: 1,
    terrainSpeedReason: null,
    concealment: 0,
    animation: 'idle',
    playback: 1,
    hidden: false,
    invulnerableTimer: 0,
    activeCast: null
  } as unknown as MatchPlayerState;
}

/** Casteo de área ya iniciado, con el centro y el alcance fijados. */
function makeAoeCast(
  def: AbilityDef,
  targetX: number,
  targetZ: number,
  reach: number
): ActiveCast {
  const dirLength = Math.hypot(targetX, targetZ) || 1;
  return {
    def,
    slotIndex: 0,
    elapsed: 0,
    plan: {
      segments: [],
      effectAt: def.startUp.time,
      activeEnd: def.startUp.time + 1,
      endAt: def.startUp.time + 1,
      animationEndAt: def.startUp.time + 1,
      impact: null
    },
    effectAt: def.startUp.time,
    fired: false,
    canceled: false,
    forcedPose: null,
    forcedFrames: 0,
    marker: null,
    lane: null,
    armorFx: null,
    armorRemaining: 0,
    hiddenCaster: false,
    invulnerableCaster: false,
    targetX,
    targetZ,
    originX: targetX,
    originZ: targetZ,
    dirX: targetX / dirLength,
    dirZ: targetZ / dirLength,
    aimBaseYaw: Math.atan2(targetX, targetZ),
    reach
  };
}

function makeHost(colliders: readonly Collider[] = []): CastSystemHost {
  return {
    isMatchOver: () => false,
    assetFor: () => undefined,
    colliders,
    queueCast: () => {},
    updateCamera: () => {}
  };
}

function circleAoe(
  aim: false | { maxAngle?: number; turnRate?: number },
  range = 6,
  followCaster = false
): AbilityDef {
  return {
    id: 'test-aoe',
    shape: 'aoe',
    startUp: { time: 1, move: { speedRatio: 1 }, aim },
    active: { time: 0.5, move: { speedRatio: 1 } },
    area: { kind: 'circle', range, radius: 2, followCaster }
  } as unknown as AbilityDef;
}

test('el cuerpo y el rumbo del casteo siguen al centro del área al moverse', () => {
  const def = circleAoe(false);
  const cast = makeAoeCast(def, 0, 6, 6);
  const directions: Array<[number, number]> = [];
  cast.marker = {
    setDirection: (dirX, dirZ) => {
      directions.push([dirX, dirZ]);
    },
    destroy: () => {}
  };
  const player = makePlayer(0, 0);
  player.activeCast = cast;

  // Sin moverse el rumbo coincide con el del lanzamiento.
  stepActiveCast(makeHost(), player, {} as never, 0.1);
  assert.ok(Math.abs(player.facing) < 1e-9);
  assert.ok(Math.abs(cast.dirZ - 1) < 1e-9);

  // Desplazarse en diagonal obliga a girar para no perder el punto de mira.
  player.x = 3;
  player.z = 3;
  player.activeCast = cast;
  stepActiveCast(makeHost(), player, {} as never, 0.1);
  const yaw = -Math.PI / 4;
  assert.ok(Math.abs(player.facing - yaw) < 1e-9);
  assert.ok(Math.abs(cast.dirX - Math.sin(yaw)) < 1e-9);
  assert.ok(Math.abs(cast.dirZ - Math.cos(yaw)) < 1e-9);
  // La flecha del suelo recibe el mismo rumbo que el cuerpo.
  const [dirX, dirZ] = directions.at(-1)!;
  assert.ok(Math.abs(dirX - cast.dirX) < 1e-9);
  assert.ok(Math.abs(dirZ - cast.dirZ) < 1e-9);
});

test('con apuntado activo manda el stick, no el centro del área', () => {
  const def = circleAoe({ maxAngle: 60 });
  const cast = makeAoeCast(def, 0, 6, 6);
  const player = makePlayer(3, 3);
  player.activeCast = cast;

  stepActiveCast(makeHost(), player, {} as never, 0.1);
  // `attackYaw` cae en el `facing` actual (0): el stick no está desviado y el
  // rumbo del casteo tampoco se gira hacia el centro del área.
  assert.ok(Math.abs(player.facing) < 1e-9);
  assert.ok(Math.abs(cast.dirZ - 1) < 1e-9);
});

test('un área pegada al lanzador conserva el rumbo del lanzamiento', () => {
  const def = circleAoe(false, 0);
  const cast = makeAoeCast(def, 0, 0, 0);
  const player = makePlayer(3, 0, 0.5);
  player.activeCast = cast;

  stepActiveCast(makeHost(), player, {} as never, 0.1);
  assert.equal(player.facing, 0.5);
});
