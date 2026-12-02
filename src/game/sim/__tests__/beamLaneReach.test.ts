import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { AbilityDef } from '../../abilities';
import type { Collider } from '../../core/world';
import type { TelegraphHandle } from '../../core/ports/fx';
import type { ActiveCast, MatchPlayerState } from '../../matchState';
import { stepActiveCast, type CastSystemHost } from '../cast';

/** Jugador mínimo para el ciclo de casteo. */
function makePlayer(x: number, z: number): MatchPlayerState {
  return {
    x,
    z,
    facing: 0,
    vx: 0,
    vz: 0,
    types: [],
    terrain: 'jungle',
    terrainMultiplier: 1,
    terrainSpeedReason: null,
    concealment: 0,
    animation: 'idle',
    animationFrame: null,
    playback: 1,
    hidden: false,
    invulnerableTimer: 0,
    activeCast: null
  } as unknown as MatchPlayerState;
}

/** Casteo de haz ya iniciado, sin animación ni efecto todavía. */
function makeBeamCast(def: AbilityDef): ActiveCast {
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
      hitFrame: null,
      hitClip: null
    },
    effectAt: def.startUp.time,
    fired: false,
    canceled: false,
    forcedFrame: null,
    forcedAnimation: null,
    forcedFrames: 0,
    marker: null,
    lane: null,
    armorFx: null,
    armorRemaining: 0,
    hiddenCaster: false,
    invulnerableCaster: false,
    targetX: 0,
    targetZ: 0,
    originX: 0,
    originZ: 0,
    dirX: 0,
    dirZ: 1,
    aimBaseYaw: 0,
    reach: 10
  };
}

function makeHost(colliders: readonly Collider[]): CastSystemHost {
  return {
    isMatchOver: () => false,
    assetFor: () => undefined,
    colliders,
    queueCast: () => {},
    updateCamera: () => {}
  };
}

test('el carril del haz recalcula su largo contra los colliders al moverse', () => {
  const def = {
    id: 'test-beam',
    shape: 'beam',
    range: 10,
    startUp: { time: 2 },
    active: { time: 1 }
  } as unknown as AbilityDef;
  // Muro delante del lanzador: el haz debe detenerse en z = 4,5.
  const colliders: readonly Collider[] = [
    { type: 'circle', x: 0, z: 5, radius: 0.5 }
  ];
  const host = makeHost(colliders);
  const cast = makeBeamCast(def);
  const segments: Array<[number, number, number, number]> = [];
  const lane: TelegraphHandle = {
    setSegment: (x1, z1, x2, z2) => {
      segments.push([x1, z1, x2, z2]);
    },
    destroy: () => {}
  };
  cast.lane = lane;

  const player = makePlayer(0, 0);
  player.activeCast = cast;
  stepActiveCast(host, player, {} as never, 0.1);
  assert.deepEqual(segments.at(-1), [0, 0, 0, 4.5]);

  // Al desplazarse de lado el rayo ya no da al muro y vuelve al alcance máximo.
  player.x = 3;
  player.activeCast = cast;
  stepActiveCast(host, player, {} as never, 0.1);
  assert.deepEqual(segments.at(-1), [3, 0, 3, 10]);
});

test('el centro del telegraph de área se recorta contra los colliders', () => {
  const def = {
    id: 'test-aoe',
    shape: 'aoe',
    startUp: { time: 2 },
    active: { time: 1 },
    area: {
      kind: 'circle',
      range: 10,
      radius: 1,
      followCaster: false
    },
    prepareMovement: () => ({ x: 0, z: 10 })
  } as unknown as AbilityDef;
  const colliders: readonly Collider[] = [
    { type: 'circle', x: 0, z: 5, radius: 0.5 }
  ];
  const host = makeHost(colliders);
  const cast = makeBeamCast(def);
  const centers: Array<[number, number]> = [];
  cast.marker = {
    setCenter: (x, z) => {
      centers.push([x, z]);
    },
    destroy: () => {}
  };
  const player = makePlayer(0, 0);
  player.activeCast = cast;

  stepActiveCast(host, player, {} as never, 0.1);

  // El muro (radio 0,5 más el margen de 0,25) deja el centro en z = 4,25.
  assert.deepEqual(centers.at(-1), [0, 4.25]);
  assert.equal(cast.targetZ, 4.25);
});

test('el cono del telegraph se recorta contra los colliders', () => {
  const def = {
    id: 'test-cone',
    shape: 'aoe',
    startUp: { time: 2 },
    active: { time: 1 },
    area: {
      kind: 'cone',
      range: 7.5,
      halfAngle: 12.5,
      followCaster: false
    }
  } as unknown as AbilityDef;
  const colliders: readonly Collider[] = [
    { type: 'circle', x: 0, z: 4, radius: 0.5 }
  ];
  const host = makeHost(colliders);
  const cast = makeBeamCast(def);
  const reaches: number[] = [];
  cast.marker = {
    setReach: (reach) => {
      reaches.push(reach);
    },
    destroy: () => {}
  };
  const player = makePlayer(0, 0);
  player.activeCast = cast;

  stepActiveCast(host, player, {} as never, 0.1);

  // Vértice en el lanzador; el muro (0,5 + 0,25 de margen) corta el cono en 3,25.
  assert.ok(Math.abs((reaches.at(-1) ?? 0) - 3.25) < 1e-6);
});
