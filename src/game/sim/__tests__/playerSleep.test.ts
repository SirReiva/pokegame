import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { DeviceInputSnapshot } from '../../input';
import type { MatchPlayerState } from '../../matchState';
import { stepPlayer, type PlayerSystemHost } from '../player';

const STEP = 1 / 60;

function makePlayer(): MatchPlayerState {
  return {
    slot: 0,
    team: 'red',
    alive: true,
    hp: 100,
    maxHp: 100,
    x: 0,
    z: 0,
    vx: 0,
    vz: 0,
    cameraYaw: 0,
    aimYaw: 0,
    types: ['Normal'],
    statuses: [
      {
        kind: 'asleep',
        remaining: 2,
        source: null,
        abilityName: 'Hipnosis'
      }
    ],
    abilityIds: [null, null, null, null, null],
    cooldowns: [0, 0, 0, 0, 0],
    cooldownTotals: [0, 0, 0, 0, 0],
    charges: [1, 1, 1, 1, 1],
    buffs: [],
    invulnerableTimer: 0,
    damageReductionTimer: 0,
    stunTimer: 0,
    hurtTimer: 0,
    deathFade: 0,
    knockback: null,
    terrain: 'jungle',
    concealment: 'none',
    animation: 'idle',
    playback: 1,
    castClip: null,
    castClipTime: null
  } as unknown as MatchPlayerState;
}

function makeHost(): { host: PlayerSystemHost; cameraUpdates: () => number } {
  let cameras = 0;
  const host: PlayerSystemHost = {
    atmosphere: 'clear',
    refreshSlowMultiplier() {},
    respawnPlayer() {},
    updateCamera() {
      cameras++;
    },
    stepAoeAim() {},
    stepActiveCast() {
      return null;
    },
    stepDash() {
      return false;
    },
    buffMultiplier() {
      return 1;
    },
    resolvePosition: (_player, x, z) => ({ x, z }),
    dashPosition: (_player, _x, _z, dirX, dirZ, distance) => ({
      x: dirX * distance,
      z: dirZ * distance
    }),
    castAbility() {},
    evolvePlayer() {
      return false;
    }
  };
  return { host, cameraUpdates: () => cameras };
}

function makeInput(): DeviceInputSnapshot {
  return {
    moveX: 1,
    moveY: 1,
    aimX: 1,
    aimY: 0
  } as unknown as DeviceInputSnapshot;
}

test('un jugador dormido reproduce la animación de sueño y no se mueve', () => {
  const player = makePlayer();
  const { host, cameraUpdates } = makeHost();

  stepPlayer(host, player, makeInput(), STEP);

  assert.equal(player.animation, 'sleep');
  assert.equal(player.vx, 0);
  assert.equal(player.vz, 0);
  assert.equal(cameraUpdates(), 1);
});

test('sin el estado de sueño la animación vuelve al movimiento normal', () => {
  const player = makePlayer();
  player.statuses = [];
  player.maxSpeed = 5;
  const { host } = makeHost();

  stepPlayer(host, player, makeInput(), STEP);

  assert.notEqual(player.animation, 'sleep');
});
