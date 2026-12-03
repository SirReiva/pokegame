import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  ABILITY_DEFS,
  type AbilityHitInput,
  type AoeAbilityDef
} from '../../abilities.ts';
import {
  abilityHealsAllies,
  abilityHitstun,
  abilityKnockback,
  abilityPower,
  allyEffect,
  aoeCirclesOf,
  aoeDuration,
  aoeRadius
} from '../../abilityRuntime.ts';
import { ability } from '../../core/abilities/builder.ts';
import {
  defaultAoeResolve,
  defaultMeleeResolve
} from '../../abilityResolve.ts';
import {
  resolveAbility,
  type AbilityResolveHost
} from '../abilityResolve.ts';
import {
  resolveAoeMovement,
  tickAoeTargets,
  type AoeResolutionHost
} from '../aoeResolution.ts';
import { stepActiveAoes, type AoeSystemHost } from '../aoes.ts';
import { aoeAreaFrom, aoeCircleLosRadii, aoeConeLosRadii, aoeContains } from '../../aoeGeometry.ts';
import type { AbilityResolveContext } from '../../core/abilities/resolve.ts';
import type { AnyAbilityDef, AoePlayer } from '../../abilities.ts';
import { CONFIG } from '../../config.ts';
import type { ActiveAoe, MatchPlayerState } from '../../matchState.ts';
import type { World } from '../../world.ts';

function player(
  slot: number,
  x: number,
  z: number,
  team: 'red' | 'blue' = 'blue'
): MatchPlayerState {
  return {
    slot,
    x,
    z,
    team,
    alive: true,
    hitRadius: 0.3,
    hp: 100,
    maxHp: 100,
    stunTimer: 0,
    buffs: []
  } as unknown as MatchPlayerState;
}

const world = {
  colliders: [],
  bounds: { x: 100, z: 100 }
} as unknown as World;

test('el builder rellena el golpe por defecto', () => {
  const def = ability('melee', {
    id: 'prueba-melee',
    name: 'Prueba',
    type: 'Normal'
  })
    .category('physical')
    .resolve(defaultMeleeResolve)
    .power(40)
    .area(1.5, 60)
    .build();

  assert.equal(def.shape, 'melee');
  assert.equal(abilityPower(def), 40);
  assert.equal(abilityHitstun(def), CONFIG.combat.hitstunSeconds);
  assert.equal(abilityKnockback(def), 0);
  assert.equal(typeof def.resolve, 'function');
});

test('el escape hatch `extra` fluye a la resolución', () => {
  let charges = 0;
  const def = ability('projectile', {
    id: 'prueba-props',
    name: 'Prueba',
    type: 'Normal'
  })
    .category('special')
    .resolve(({ def: resolved }) => {
      charges = resolved.extra?.charges ?? 0;
    })
    .extra({ charges: 3 })
    .range(4)
    .build();

  const target = player(1, 1, 0);
  const input: AbilityHitInput<MatchPlayerState, typeof def> = {
    owner: player(0, 0, 0, 'red'),
    def,
    x: 0,
    z: 0,
    radius: 0.2,
    shape: 'circle',
    dirX: 1,
    dirZ: 0,
    halfAngle: 0,
    mode: 'once',
    tick: 0,
    elapsed: 0,
    power: abilityPower(def),
    targets: [
      {
        player: target,
        distance: 1,
        radialMultiplier: 1,
        damagePower: abilityPower(def),
        isAlly: false,
        isEnemy: true,
        isSelf: false,
        lineOfSight: true,
        hittable: true
      }
    ]
  };
  const host = {
    matchPlayers: [input.owner, target],
    world,
    isMatchOver: () => false
  } as unknown as AbilityResolveHost;
  resolveAbility(host, input);
  assert.equal(charges, 3);
});

test('defaultAoeResolve deja control solo en los golpes únicos', () => {
  const controls: Array<boolean | undefined> = [];
  const context = {
    mode: 'once',
    power: 10,
    isMatchOver: () => false,
    def: ability('aoe', {
      id: 'prueba-control',
      name: 'Prueba',
      type: 'Normal'
    })
      .circle(4, 2)
      .power(10)
      .build(),
    targets: [
      {
        hittable: true,
        lineOfSight: true
      }
    ],
    applyHit: (
      _target: unknown,
      options?: { control?: boolean }
    ) => {
      controls.push(options?.control);
      return true;
    }
  } as unknown as AbilityResolveContext<AoePlayer, AnyAbilityDef>;

  defaultAoeResolve(context);
  context.mode = 'overtime-global';
  defaultAoeResolve(context);
  context.mode = 'overtime-target';
  defaultAoeResolve(context);

  assert.deepEqual(controls, [true, false, false]);
});

test('defaultAoeResolve reparte target.ally y no golpea sin target.enemy', () => {
  const heals: Array<{ slot: number; heal: unknown }> = [];
  const buffs: number[] = [];
  const cleanses: number[] = [];
  const hits: number[] = [];
  const context = {
    mode: 'once',
    power: 0,
    isMatchOver: () => false,
    def: ability('aoe', {
      id: 'prueba-ally',
      name: 'Prueba',
      type: 'Normal'
    })
      .circle(0, 3)
      .ally({
        heal: { fraction: 0.2 },
        buffs: [{ stat: 'speed', multiplier: 1.1, duration: 2 }],
        cleanse: ['frozen']
      })
      .build(),
    targets: [
      {
        player: { slot: 1 },
        isAlly: true,
        isSelf: false,
        lineOfSight: true,
        hittable: false
      },
      {
        player: { slot: 2 },
        isAlly: true,
        isSelf: false,
        lineOfSight: false,
        hittable: false
      },
      {
        player: { slot: 0 },
        isAlly: true,
        isSelf: true,
        lineOfSight: true,
        hittable: false
      },
      {
        player: { slot: 3 },
        isAlly: false,
        isSelf: false,
        lineOfSight: true,
        hittable: true
      }
    ],
    applyHealSpec: (target: { player: { slot: number } }, heal: unknown) => {
      heals.push({ slot: target.player.slot, heal });
    },
    applyBuff: (target: { player: { slot: number } }) => {
      buffs.push(target.player.slot);
    },
    applyCleanse: (target: { player: { slot: number } }) => {
      cleanses.push(target.player.slot);
    },
    applyHit: (target: { player: { slot: number } }) => {
      hits.push(target.player.slot);
      return true;
    }
  } as unknown as AbilityResolveContext<AoePlayer, AnyAbilityDef>;

  defaultAoeResolve(context);

  assert.deepEqual(heals, [{ slot: 1, heal: { fraction: 0.2 } }]);
  assert.deepEqual(buffs, [1]);
  assert.deepEqual(cleanses, [1]);
  // Sin `target.enemy`, un área de apoyo no aplica control a los rivales.
  assert.deepEqual(hits, []);
});

test('defaultAoeResolve revive a los aliados caídos con línea de visión', () => {
  const revived: Array<{ slot: number; fraction: number }> = [];
  const context = {
    mode: 'once',
    power: 0,
    isMatchOver: () => false,
    def: ability('aoe', {
      id: 'prueba-revive',
      name: 'Prueba',
      type: 'Normal'
    })
      .circle(0, 3.6)
      .ally({ revive: 0.5 })
      .build(),
    targets: [],
    fallenAllies: [
      { player: { slot: 1 }, lineOfSight: true },
      { player: { slot: 2 }, lineOfSight: false }
    ],
    revive: (target: { player: { slot: number } }, fraction: number) => {
      revived.push({ slot: target.player.slot, fraction });
      return true;
    }
  } as unknown as AbilityResolveContext<AoePlayer, AnyAbilityDef>;

  defaultAoeResolve(context);

  assert.deepEqual(revived, [{ slot: 1, fraction: 0.5 }]);
});

test('overtime-target alinea el tick al entrar y lo reinicia al salir', () => {
  const owner = player(0, 0, 0, 'red');
  const enemy = player(1, 1, 0);
  const ticks: Array<{ slot: number; tick: number; elapsed: number }> = [];
  const def = ability('aoe', {
    id: 'prueba-target',
    name: 'Prueba',
    type: 'Normal'
  })
    .category('special')
    .resolve(({ targets, applyHit }) => {
      for (const target of targets) {
        ticks.push({
          slot: (target.player as unknown as MatchPlayerState).slot,
          tick: target.tick ?? 0,
          elapsed: target.elapsed ?? 0
        });
        applyHit(target, { control: false });
      }
    })
    .tickOvertime('overtime-target', 2, 0.5)
    .circle(0, 3)
    .build();

  const aoe: ActiveAoe = {
    owner,
    def,
    x: 0,
    z: 0,
    radius: 3,
    shape: 'circle',
    halfAngle: 0,
    elapsed: 0,
    duration: 2,
    tickInterval: 0.5,
    tickTimer: 0,
    tick: 0,
    flatBonusApplied: new Set(),
    originX: 0,
    originZ: 0,
    dirX: 0,
    dirZ: 1,
    originDirX: 0,
    originDirZ: 1
  };

  const host = {
    combatFx: { spawnBuff: () => {}, spawnHeal: () => {} },
    matchPlayers: [owner, enemy],
    world,
    isMatchOver: () => false,
    canHit: (attacker: MatchPlayerState, target: MatchPlayerState) =>
      target !== attacker && target.alive && target.team !== attacker.team,
    applyAbilityDamage: () => true,
    interruptWithRefund: () => {},
    applyKnockback: () => {},
    reviveAoeAlly: () => false,
    showHealPopup: () => {},
    awardXp: () => {},
    pendingAoeEnds: []
  } as unknown as AoeResolutionHost;

  const step = (dt: number) => {
    aoe.elapsed += dt;
    tickAoeTargets(host, aoe, dt);
  };

  // Primer tick inmediato al entrar, después cada 0,5 s.
  step(0.25);
  step(0.25);
  step(0.25);
  step(0.25);
  assert.deepEqual(
    ticks.filter((entry) => entry.slot === 1).map((entry) => entry.tick),
    [0, 1, 2]
  );

  // Al salir se descarta el estado y una reentrada empieza de cero.
  enemy.x = 10;
  step(0.25);
  enemy.x = 1;
  step(0.25);
  assert.equal(ticks.filter((entry) => entry.slot === 1).at(-1)?.tick, 0);
});

test('el golpe de proyectil agrupa los impactos del tramo en una lista', () => {
  const seen: number[] = [];
  const def = ability('projectile', {
    id: 'prueba-proyectil',
    name: 'Prueba',
    type: 'Normal'
  })
    .category('special')
    .resolve(({ targets }) => {
      for (const target of targets) {
        seen.push((target.player as unknown as MatchPlayerState).slot);
      }
    })
    .range(5)
    .build();
  const owner = player(0, 0, 0, 'red');
  const first = player(1, 1, 0);
  const second = player(2, 2, 0);
  const input: AbilityHitInput<MatchPlayerState, typeof def> = {
    owner,
    def,
    x: 0,
    z: 0,
    radius: 0.2,
    shape: 'circle',
    dirX: 1,
    dirZ: 0,
    halfAngle: 0,
    mode: 'once',
    tick: 0,
    elapsed: 0,
    power: abilityPower(def),
    targets: [first, second].map((target, index) => ({
      player: target,
      distance: index + 1,
      radialMultiplier: 1,
      damagePower: abilityPower(def),
      isAlly: false,
      isEnemy: true,
      isSelf: false,
      lineOfSight: true,
      hittable: true
    }))
  };
  const host = {
    matchPlayers: [owner, first, second],
    world,
    isMatchOver: () => false
  } as unknown as AbilityResolveHost;
  resolveAbility(host, input);
  assert.deepEqual(seen, [1, 2]);
});

test('defaultMeleeResolve ignora objetivos sin línea de visión', () => {
  const hits: number[] = [];
  const context = {
    targets: [
      { player: { slot: 1 }, hittable: true, lineOfSight: false },
      { player: { slot: 2 }, hittable: true, lineOfSight: true }
    ],
    isMatchOver: () => false,
    applyHit: (target: { player: { slot: number } }) => {
      hits.push((target.player as unknown as MatchPlayerState).slot);
      return true;
    }
  } as unknown as AbilityResolveContext<AoePlayer, AnyAbilityDef>;
  defaultMeleeResolve(context);
  assert.deepEqual(hits, [2]);
});

test('las áreas de apoyo declaran sus efectos sobre aliados', () => {
  assert.deepEqual(allyEffect(ABILITY_DEFS['recuperacion'])?.heal, {
    fraction: 0.2
  });
  assert.deepEqual(allyEffect(ABILITY_DEFS['recuperacionHoOh'])?.heal, {
    fraction: 0.15
  });
  assert.equal(ABILITY_DEFS['recuperacion'].resolve, undefined);
  assert.equal(ABILITY_DEFS['recuperacionHoOh'].resolve, undefined);
  assert.equal(abilityHealsAllies(ABILITY_DEFS['recuperacion']), true);
  assert.equal(abilityHealsAllies(ABILITY_DEFS['recuperacionHoOh']), true);
  assert.deepEqual(allyEffect(ABILITY_DEFS['aguasCurativas'])?.heal, {
    fraction: 0.15
  });
  assert.equal(ABILITY_DEFS['aguasCurativas'].resolve, undefined);
  assert.equal(abilityHealsAllies(ABILITY_DEFS['aguasCurativas']), true);
  assert.equal(allyEffect(ABILITY_DEFS['deseo'])?.revive, 0.5);
  assert.equal(ABILITY_DEFS['deseo'].resolve, undefined);
});

test('el cono de Fuego Sagrado usa el aim de la fase activa y se limita a ±15°', () => {
  const def = ABILITY_DEFS['fuegoSagrado'];
  assert.equal(def.shape, 'aoe');
  if (def.shape !== 'aoe') {
    assert.fail('Fuego Sagrado debe ser un área');
  }
  assert.equal(def.movement, undefined);
  assert.equal(def.area.followCaster, true);
  assert.deepEqual(def.active.aim, { maxAngle: 15, turnRate: 60 });

  const owner = player(0, 0, 0, 'red');
  const aoe: ActiveAoe = {
    owner,
    def,
    x: 0,
    z: 0,
    radius: aoeRadius(def),
    shape: 'cone',
    halfAngle: 12.5 * (Math.PI / 180),
    elapsed: 0,
    duration: aoeDuration(def),
    tickInterval: 1,
    tickTimer: 0,
    tick: 0,
    flatBonusApplied: new Set(),
    originX: 0,
    originZ: 0,
    dirX: 0,
    dirZ: 1,
    originDirX: 0,
    originDirZ: 1
  };

  owner.aimYaw = Math.PI / 36; // 5°
  resolveAoeMovement(aoe, 1, world);
  assert.ok(Math.abs(aoe.dirX - Math.sin(Math.PI / 36)) < 1e-6);
  assert.ok(Math.abs(aoe.dirZ - Math.cos(Math.PI / 36)) < 1e-6);

  owner.aimYaw = Math.PI / 2; // 90° de apuntado
  resolveAoeMovement(aoe, 1, world);
  assert.ok(Math.abs(aoe.dirX - Math.sin(15 * Math.PI / 180)) < 1e-6);
  assert.ok(Math.abs(aoe.dirZ - Math.cos(15 * Math.PI / 180)) < 1e-6);
  // El vértice sigue al lanzador: solo cambia el eje del abanico.
  assert.equal(aoe.x, owner.x);
  assert.equal(aoe.z, owner.z);
});

test('stepActiveAoes aplica la dirección devuelta por movement', () => {
  const owner = player(0, 0, 0, 'red');
  const def = ability('aoe', {
    id: 'prueba-giro',
    name: 'Prueba',
    type: 'Normal'
  })
    .category('special')
    .resolve(defaultAoeResolve)
    .tickOvertime('overtime-global', 2, 1)
    .circle(0, 2)
    .movement(() => ({ x: 0, z: 0, dirX: 3, dirZ: 0 }))
    .build();
  const seen: Array<{ x: number; z: number; dirX: number; dirZ: number }> = [];
  const aoe: ActiveAoe = {
    owner,
    def,
    x: 0,
    z: 0,
    radius: 2,
    shape: 'cone',
    halfAngle: 30 * (Math.PI / 180),
    elapsed: 0,
    duration: 2,
    tickInterval: 1,
    tickTimer: 0,
    tick: 0,
    flatBonusApplied: new Set(),
    movement: def.movement,
    originX: 0,
    originZ: 0,
    dirX: 0,
    dirZ: 1,
    originDirX: 0,
    originDirZ: 1,
    moveVisual: (x, z, dirX, dirZ) => seen.push({ x, z, dirX, dirZ })
  };
  const host = {
    activeAoes: [aoe],
    pendingAoeEnds: [],
    world,
    isMatchOver: () => false,
    resolveAoeHit: () => {},
    tickAoeTargets: () => {},
    emitAoeEvent: () => {}
  } as unknown as AoeSystemHost;

  stepActiveAoes(host, 0.1);

  // La dirección se normaliza antes de llegar a la geometría y a las vistas.
  assert.ok(Math.abs(aoe.dirX - 1) < 1e-9);
  assert.ok(Math.abs(aoe.dirZ) < 1e-9);
  const seenDir = seen.at(-1);
  assert.ok(seenDir);
  assert.equal(seenDir.x, 0);
  assert.equal(seenDir.z, 0);
  assert.ok(Math.abs(seenDir.dirX - 1) < 1e-9);
  assert.ok(Math.abs(seenDir.dirZ) < 1e-9);
});

test('un área móvil se detiene antes de un collider', () => {
  const owner = player(0, 0, 0, 'red');
  const def = ability('aoe', {
    id: 'prueba-recorte',
    name: 'Prueba',
    type: 'Normal'
  })
    .category('special')
    .resolve(defaultAoeResolve)
    .tickOvertime('overtime-global', 5, 1)
    .circle(0, 2)
    .movement(({ elapsed }) => ({ x: 0, z: elapsed * 10 }))
    .build();
  const aoe: ActiveAoe = {
    owner,
    def,
    x: 0,
    z: 0,
    radius: 2,
    shape: 'circle',
    halfAngle: 0,
    elapsed: 0,
    duration: 5,
    tickInterval: 1,
    tickTimer: 0,
    tick: 0,
    flatBonusApplied: new Set(),
    movement: def.movement,
    originX: 0,
    originZ: 0,
    dirX: 0,
    dirZ: 1,
    originDirX: 0,
    originDirZ: 1
  };
  const clippedWorld = {
    colliders: [{ type: 'circle', x: 0, z: 4, radius: 0.5 }],
    bounds: { x: 100, z: 100 }
  } as unknown as World;
  const host = {
    activeAoes: [aoe],
    pendingAoeEnds: [],
    world: clippedWorld,
    isMatchOver: () => false,
    resolveAoeHit: () => {},
    tickAoeTargets: () => {},
    emitAoeEvent: () => {}
  } as unknown as AoeSystemHost;

  // A los 1 s el movimiento pide z = 10, pero el muro (radio 0,5 más el
  // margen de 0,25) obliga a detener el centro en z = 3,25.
  stepActiveAoes(host, 1);

  assert.ok(Math.abs(aoe.z - 3.25) < 1e-6);
  assert.equal(aoe.x, 0);
});

test('el círculo recorta sus radios por línea de visión', () => {
  const radii = new Array<number>(17);
  const clipped = aoeCircleLosRadii(
    0,
    0,
    5,
    [{ type: 'circle', x: 0, z: 4, radius: 0.5 }],
    16,
    radii
  );

  assert.equal(clipped, true);
  // El rayo hacia +Z se detiene en la superficie del muro (radio 0,5).
  assert.ok(Math.abs(radii[0] - 3.5) < 1e-6);
  // Hacia atrás no hay obstáculo: conserva el radio completo.
  assert.equal(radii[8], 5);
});

test('el cono recorta sus radios por línea de visión', () => {
  const radii = new Array<number>(17);
  const clipped = aoeConeLosRadii(
    0,
    0,
    0,
    1,
    20 * (Math.PI / 180),
    7.5,
    [{ type: 'circle', x: 0, z: 4, radius: 0.5 }],
    16,
    radii
  );

  assert.equal(clipped, true);
  // El rayo central se detiene en la superficie del muro (radio 0,5).
  assert.ok(Math.abs(radii[8] - 3.5) < 1e-6);
  // Las aristas del abanico no tocan el muro: conservan el alcance completo.
  assert.equal(radii[0], 7.5);
  assert.equal(radii[16], 7.5);
});

test('el cono no acorta su alcance global al moverse', () => {
  const owner = player(0, 0, 0, 'red');
  const def = ability('aoe', {
    id: 'prueba-cono-recorte',
    name: 'Prueba',
    type: 'Normal'
  })
    .category('special')
    .resolve(defaultAoeResolve)
    .tickOvertime('overtime-global', 1.5, 0.5)
    .cone(7.5, 12.5, { followCaster: true })
    .build();
  const aoe: ActiveAoe = {
    owner,
    def,
    x: 0,
    z: 0,
    radius: 7.5,
    shape: 'cone',
    halfAngle: 12.5 * (Math.PI / 180),
    elapsed: 0,
    duration: 1.5,
    tickInterval: 0.5,
    tickTimer: 0,
    tick: 0,
    flatBonusApplied: new Set(),
    originX: 0,
    originZ: 0,
    dirX: 0,
    dirZ: 1,
    originDirX: 0,
    originDirZ: 1
  };
  const reaches: number[] = [];
  aoe.moveVisual = (_x, _z, _dirX, _dirZ, reach) => {
    if (reach !== undefined) reaches.push(reach);
  };
  const coneWorld = {
    colliders: [{ type: 'circle', x: 0, z: 4, radius: 0.5 }],
    bounds: { x: 100, z: 100 }
  } as unknown as World;
  const host = {
    activeAoes: [aoe],
    pendingAoeEnds: [],
    world: coneWorld,
    isMatchOver: () => false,
    resolveAoeHit: () => {},
    tickAoeTargets: () => {},
    emitAoeEvent: () => {}
  } as unknown as AoeSystemHost;

  stepActiveAoes(host, 0.1);

  // El recorte por rayo lo hace el telegraph; el área no acorta su longitud.
  assert.equal(reaches.length, 0);
});

test('turnRate interpola el giro en vez de saltar al objetivo', () => {
  const owner = player(0, 0, 0, 'red');
  const def = ability('aoe', {
    id: 'prueba-giro-suave',
    name: 'Prueba',
    type: 'Normal'
  })
    .category('special')
    .resolve(defaultAoeResolve)
    .tickOvertime('overtime-global', 2, 1)
    .circle(0, 2)
    .movement(() => ({ x: 0, z: 0, dirX: 1, dirZ: 0 }))
    .turnRate(90)
    .build();
  const aoe: ActiveAoe = {
    owner,
    def,
    x: 0,
    z: 0,
    radius: 2,
    shape: 'cone',
    halfAngle: 30 * (Math.PI / 180),
    elapsed: 0,
    duration: 2,
    tickInterval: 1,
    tickTimer: 0,
    tick: 0,
    flatBonusApplied: new Set(),
    movement: def.movement,
    originX: 0,
    originZ: 0,
    dirX: 0,
    dirZ: 1,
    originDirX: 0,
    originDirZ: 1
  };
  const host = {
    activeAoes: [aoe],
    pendingAoeEnds: [],
    world,
    isMatchOver: () => false,
    resolveAoeHit: () => {},
    tickAoeTargets: () => {},
    emitAoeEvent: () => {}
  } as unknown as AoeSystemHost;

  const degrees = () => (Math.atan2(aoe.dirX, aoe.dirZ) * 180) / Math.PI;

  // 90°/s durante 0,5 s: avanza 45°, no salta a los 90° del objetivo.
  stepActiveAoes(host, 0.5);
  assert.ok(Math.abs(degrees() - 45) < 1e-6);
  stepActiveAoes(host, 0.5);
  assert.ok(Math.abs(degrees() - 90) < 1e-6);
});

test('un área con varios círculos golpea la unión y respeta el hueco', () => {
  const owner = player(0, 0, 0, 'red');
  const left = player(1, -4, 0);
  const middle = player(2, 0, 0);
  const right = player(3, 4, 0);
  const hits: number[] = [];
  const def = ability('aoe', {
    id: 'prueba-multi',
    name: 'Prueba',
    type: 'Normal'
  })
    .category('special')
    .resolve(({ targets }) => {
      for (const target of targets) {
        hits.push((target.player as unknown as MatchPlayerState).slot);
      }
    })
    .tickOvertime('overtime-global', 1, 0.5)
    .circle(0, 1, {
      circles: [
        { offsetX: -4, offsetZ: 0 },
        { offsetX: 4, offsetZ: 0 }
      ]
    })
    .build();
  const aoe: ActiveAoe = {
    owner,
    def,
    x: 0,
    z: 0,
    radius: 1,
    shape: 'circle',
    halfAngle: 0,
    elapsed: 0,
    duration: 1,
    tickInterval: 0.5,
    tickTimer: 0,
    tick: 0,
    flatBonusApplied: new Set(),
    originX: 0,
    originZ: 0,
    dirX: 0,
    dirZ: 1,
    originDirX: 0,
    originDirZ: 1
  };
  const host = {
    matchPlayers: [owner, left, middle, right],
    world,
    isMatchOver: () => false,
    canHit: (attacker: MatchPlayerState, target: MatchPlayerState) =>
      target !== attacker && target.alive && target.team !== attacker.team,
    applyAbilityDamage: () => true,
    interruptWithRefund: () => {},
    applyKnockback: () => {},
    reviveAoeAlly: () => false,
    showHealPopup: () => {},
    awardXp: () => {},
    pendingAoeEnds: []
  } as unknown as AoeResolutionHost;

  tickAoeTargets(host, aoe, 0.1);

  // Los dos discos laterales golpean; el centro del patrón queda vacío.
  assert.deepEqual(hits.sort(), [1, 3]);
});

/** Los círculos de un patrón no deben solaparse entre sí. */
function assertCirclesSeparated(def: AoeAbilityDef): void {
  const circles = aoeCirclesOf(def);
  const radius = aoeRadius(def);
  for (let a = 0; a < circles.length; a++) {
    for (let b = a + 1; b < circles.length; b++) {
      const first = circles[a];
      const second = circles[b];
      const distance = Math.hypot(
        first.offsetX - second.offsetX,
        first.offsetZ - second.offsetZ
      );
      assert.ok(
        distance > (first.radius ?? radius) + (second.radius ?? radius),
        `${def.id}: los círculos ${a} y ${b} se solapan`
      );
    }
  }
}

test('Ciclón separa sus vórtices y los gira mientras avanza', () => {
  const def = ABILITY_DEFS.ciclon;
  assert.equal(def.shape, 'aoe');
  if (def.shape !== 'aoe') return;

  // Los tres discos del patrón no se solapan entre sí.
  const circles = aoeCirclesOf(def);
  assert.equal(circles.length, 3);
  assertCirclesSeparated(def);

  // El hueco central queda como ojo: no lo cubre ningún vórtice.
  const eye = aoeAreaFrom(def, 0, 0, 0, 1);
  assert.equal(aoeContains(eye, 0, 0, 0), false);
  assert.equal(
    aoeContains(eye, circles[0].offsetX, circles[0].offsetZ, 0),
    true
  );

  // El movimiento devuelve una dirección distinta en cada instante: el patrón
  // orbita mientras el centro avanza.
  const context = {
    caster: player(0, 0, 0, 'red'),
    def,
    originX: 0,
    originZ: 0,
    dirX: 0,
    dirZ: 1,
    duration: 2.5,
    elapsed: 0.5
  };
  assert.ok(def.movement);
  const first = def.movement(context);
  const second = def.movement({ ...context, elapsed: 1 });
  assert.ok(first.dirX !== undefined && first.dirZ !== undefined);
  assert.ok(second.dirX !== undefined && second.dirZ !== undefined);
  // 2 rad/s: entre 0,5 s y 1 s el eje gira 1 rad.
  const angleOf = (value: { dirX?: number; dirZ?: number }) =>
    Math.atan2(value.dirX ?? 0, value.dirZ ?? 1);
  assert.ok(Math.abs(angleOf(second) - angleOf(first) - 1) < 1e-9);
});

test('Trueno separa sus tres impactos y cubre el punto marcado', () => {
  const def = ABILITY_DEFS.trueno;
  assert.equal(def.shape, 'aoe');
  if (def.shape !== 'aoe') return;
  assert.equal(aoeCirclesOf(def).length, 3);
  assertCirclesSeparated(def);
  // El impacto principal está centrado en el punto marcado, así que apuntar al
  // rival sigue golpeándolo al 100 %.
  const area = aoeAreaFrom(def, 0, 0, 0, 1);
  assert.equal(aoeContains(area, 0, 0, 0.42), true);
});
