import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ability } from '../../core/abilities/builder.ts';
import { DEG } from '../../config.ts';
import {
  abilityHalfAngle,
  aoeRadius,
  SHIELD_WALL_THICKNESS
} from '../../abilityRuntime.ts';
import type { CombatFxPort } from '../../core/ports/fx.ts';
import type {
  ActiveAoe,
  ActiveShield,
  MatchPlayerState,
  Projectile
} from '../../matchState.ts';
import type {
  ProjectileAbilityDef,
  ShieldAbilityDef
} from '../../abilities.ts';
import type { World } from '../../world.ts';
import { stepActiveAoes } from '../aoes.ts';
import { applyAbilityDamage, type DamageSystemHost } from '../damage.ts';
import {
  resolveAoeHit,
  type AoeResolutionHost
} from '../aoeResolution.ts';
import { stepProjectiles, type ProjectileSystemHost } from '../projectiles.ts';
import {
  damageShield,
  enemyShieldColliders,
  shieldColliders,
  shieldHitAlongSegment,
  stepActiveShields
} from '../shields.ts';

function makePlayer(
  slot: number,
  team: 'red' | 'blue',
  x: number,
  z: number,
  facing = 0
): MatchPlayerState {
  return {
    slot,
    team,
    x,
    z,
    facing,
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
    buffs: []
  } as unknown as MatchPlayerState;
}

function shieldDef(): ShieldAbilityDef {
  return ability('shield', {
    id: 'prueba-escudo',
    name: 'Prueba',
    type: 'Psychic'
  })
    .shield(100, 4)
    // Curvatura = distancia al vértice: el centro cae sobre el jugador.
    .position(3, 90, 3)
    .build() as ShieldAbilityDef;
}

function makeShield(
  owner: MatchPlayerState,
  overrides: Partial<ActiveShield> = {}
): ActiveShield {
  const def = shieldDef();
  const range = overrides.range ?? def.position.range;
  const curvature = overrides.curvature ?? def.position.radius;
  const dirX = overrides.dirX ?? 0;
  const dirZ = overrides.dirZ ?? 1;
  const centerOffset = curvature - range;
  return {
    owner,
    def,
    x: owner.x - dirX * centerOffset,
    z: owner.z - dirZ * centerOffset,
    dirX,
    dirZ,
    range,
    curvature,
    halfAngle: (def.position.angle * Math.PI) / 360,
    thickness: SHIELD_WALL_THICKNESS,
    amount: def.shield.amount,
    maxAmount: def.shield.amount,
    elapsed: 0,
    duration: def.shield.duration,
    followCaster: def.followCaster === true,
    fx: null,
    ...overrides
  };
}

test('el arco se aproxima con cápsulas del grosor declarado', () => {
  const owner = makePlayer(0, 'red', 0, 0);
  const shield = makeShield(owner);
  const colliders = shieldColliders(shield);

  assert.ok(colliders.length > 1);
  for (const collider of colliders) {
    assert.equal(collider.type, 'segment');
    assert.equal(collider.radius, shield.thickness);
  }
});

test('solo las barreras enemigas aportan colliders de recorte', () => {
  const owner = makePlayer(0, 'red', 0, 0);
  const enemy = makePlayer(1, 'blue', 0, 0);
  const shield = makeShield(owner);

  assert.equal(
    enemyShieldColliders([shield], enemy).length,
    shieldColliders(shield).length
  );
  assert.deepEqual(enemyShieldColliders([shield], owner), []);
});

test('una barrera enemiga bloquea el tramo que cruza el arco', () => {
  const owner = makePlayer(0, 'red', 0, 0);
  const enemy = makePlayer(1, 'blue', 0, 0);
  const ally = makePlayer(2, 'red', 0, 0);
  const shield = makeShield(owner);

  const blocked = shieldHitAlongSegment(
    [shield],
    enemy,
    0,
    0,
    0,
    6
  );
  assert.ok(blocked);
  assert.equal(blocked.shield, shield);
  assert.ok(blocked.z > 2.5 && blocked.z < 3.5);

  // El mismo tramo desde un aliado del lanzador no se bloquea.
  assert.equal(
    shieldHitAlongSegment([shield], ally, 0, 0, 0, 6),
    null
  );
});

test('un tramo que pasa fuera del arco no se bloquea', () => {
  const owner = makePlayer(0, 'red', 0, 0);
  const enemy = makePlayer(1, 'blue', 0, 0);
  const shield = makeShield(owner);

  assert.equal(
    shieldHitAlongSegment([shield], enemy, 0, 0, 0, -6),
    null
  );
  assert.equal(
    shieldHitAlongSegment([shield], enemy, -6, 0, 6, 0),
    null
  );
});

test('amount se consume y la barrera se rompe al llegar a cero', () => {
  const owner = makePlayer(0, 'red', 0, 0);
  const shield = makeShield(owner);

  assert.equal(damageShield(shield, 40), false);
  assert.equal(shield.amount, 60);
  assert.equal(damageShield(shield, 60), true);
  assert.equal(shield.amount, 0);
});

test('followCaster recoloca y gira la barrera con el lanzador', () => {
  const owner = makePlayer(0, 'red', 0, 0);
  const shield = makeShield(owner, { followCaster: true });
  const host = {
    activeShields: [shield],
    combatFx: {} as CombatFxPort,
    isMatchOver: () => false
  };

  owner.x = 4;
  owner.z = -2;
  owner.facing = Math.PI / 2;
  stepActiveShields(host, 0.1);

  assert.equal(shield.x, 4);
  assert.equal(shield.z, -2);
  assert.ok(shield.dirX > 0.99);
  assert.ok(Math.abs(shield.dirZ) < 0.01);
});

test('el centro del arco queda radius - range detrás del lanzador', () => {
  const owner = makePlayer(0, 'red', 0, 0);
  const shield = makeShield(owner, { range: 1, curvature: 10 });

  // radius 10 y range 1: centro 9 u detrás, vértice del muro a 1 u delante.
  assert.equal(shield.x, 0);
  assert.equal(shield.z, -9);

  const enemy = makePlayer(1, 'blue', 0, 0);
  const hit = shieldHitAlongSegment([shield], enemy, 0, 0, 0, 6);
  assert.ok(hit);
  assert.ok(hit.z > 0.6 && hit.z < 1.4, `impacto en z=${hit.z}`);
});

test('followCaster mantiene el vértice a range al recolocar el centro', () => {
  const owner = makePlayer(0, 'red', 0, 0);
  const shield = makeShield(owner, {
    followCaster: true,
    range: 1,
    curvature: 10
  });
  const host = {
    activeShields: [shield],
    combatFx: {} as CombatFxPort,
    isMatchOver: () => false
  };

  owner.x = 4;
  owner.z = -2;
  owner.facing = Math.PI / 2;
  stepActiveShields(host, 0.1);

  // Centro 9 u detrás del jugador (que mira a +X): el vértice queda en x=5.
  assert.ok(Math.abs(shield.x + 5) < 1e-9, `x=${shield.x}`);
  assert.ok(Math.abs(shield.z + 2) < 1e-9, `z=${shield.z}`);
});

test('applyAbilityDamage desvía el daño a la barrera', () => {
  const attacker = makePlayer(0, 'red', 0, 0);
  const target = makePlayer(1, 'blue', 0, 6);
  const shield = makeShield(attacker);
  const absorbed: number[] = [];
  const host = {
    combatFx: {} as CombatFxPort,
    atmosphere: 'clear',
    buffMultiplier: () => 1,
    refreshSlowMultiplier() {},
    recordControlAssist() {},
    activeCastArmor: () => 0,
    spawnArmorFeedback() {},
    interruptWithRefund() {},
    applyKnockback() {},
    playImpactSound() {},
    showDamagePopup() {},
    showHealPopup() {},
    awardCombatXp() {},
    awardXp() {},
    vibrateOnDamage() {},
    knockOut() {},
    shieldForHit: () => ({ shield, x: 0, z: 3, distance: 3 }),
    absorbShieldHit: (
      _hit: unknown,
      _attacker: MatchPlayerState,
      _target: MatchPlayerState,
      damage: number
    ) => {
      absorbed.push(damage);
    }
  } as unknown as DamageSystemHost;
  const def = ability('melee', {
    id: 'prueba-golpe',
    name: 'Prueba',
    type: 'Normal'
  })
    .power(60)
    .build();

  applyAbilityDamage(host, attacker, target, def);

  assert.equal(target.hp, 100);
  assert.equal(absorbed.length, 1);
  assert.ok(absorbed[0] > 0);
});

test('una barrera con absorb parcial deja pasar el resto del golpe', () => {
  const attacker = makePlayer(0, 'red', 0, 0);
  const target = makePlayer(1, 'blue', 0, 6);
  const def = ability('shield', {
    id: 'prueba-escudo-parcial',
    name: 'Prueba',
    type: 'Psychic'
  })
    .shield(100, 4, 0.5)
    .position(3, 90, 3)
    .build() as ShieldAbilityDef;
  const shield = makeShield(attacker, { def });
  const absorbed: number[] = [];
  const host = {
    combatFx: { spawnImpact() {} } as unknown as CombatFxPort,
    atmosphere: 'clear',
    buffMultiplier: () => 1,
    refreshSlowMultiplier() {},
    recordControlAssist() {},
    activeCastArmor: () => 0,
    spawnArmorFeedback() {},
    interruptWithRefund() {},
    applyKnockback() {},
    playImpactSound() {},
    showDamagePopup() {},
    showHealPopup() {},
    awardCombatXp() {},
    awardXp() {},
    vibrateOnDamage() {},
    knockOut() {},
    shieldForHit: () => ({ shield, x: 0, z: 3, distance: 3 }),
    absorbShieldHit: (
      _hit: unknown,
      _attacker: MatchPlayerState,
      _target: MatchPlayerState,
      damage: number
    ) => {
      absorbed.push(damage);
    }
  } as unknown as DamageSystemHost;
  const melee = ability('melee', {
    id: 'prueba-golpe-parcial',
    name: 'Prueba',
    type: 'Normal'
  })
    .power(60)
    .build();

  applyAbilityDamage(host, attacker, target, melee);

  const taken = 100 - target.hp;
  assert.ok(taken > 0, 'la parte no absorbida atraviesa la barrera');
  assert.equal(absorbed.length, 1);
  assert.ok(absorbed[0] > 0, 'la barrera retiene parte del golpe');
  const total = taken + absorbed[0];
  assert.ok(Math.abs(absorbed[0] - Math.round(total * 0.5)) <= 1);
});

test('un AoE circular no consulta ni consume la barrera', () => {
  const attacker = makePlayer(0, 'red', 0, 0);
  const target = makePlayer(1, 'blue', 0, 5);
  const shield = makeShield(target, {
    x: target.x,
    z: target.z,
    dirX: 0,
    dirZ: -1
  });
  let queried = 0;
  let absorbed = 0;
  const host = {
    combatFx: { spawnImpact() {} } as unknown as CombatFxPort,
    atmosphere: 'clear',
    buffMultiplier: () => 1,
    refreshSlowMultiplier() {},
    recordControlAssist() {},
    activeCastArmor: () => 0,
    spawnArmorFeedback() {},
    interruptWithRefund() {},
    applyKnockback() {},
    playImpactSound() {},
    showDamagePopup() {},
    showHealPopup() {},
    awardCombatXp() {},
    awardXp() {},
    vibrateOnDamage() {},
    knockOut() {},
    shieldForHit: () => {
      queried += 1;
      return { shield, x: 0, z: 3, distance: 3 };
    },
    absorbShieldHit: () => {
      absorbed += 1;
    }
  } as unknown as DamageSystemHost;
  const def = ability('aoe', {
    id: 'prueba-circular',
    name: 'Prueba',
    type: 'Fire'
  })
    .circle(4, 3)
    .power(50)
    .build();

  applyAbilityDamage(host, attacker, target, def);

  assert.equal(queried, 0);
  assert.equal(absorbed, 0);
  assert.ok(target.hp < 100);
});

test('un proyectil se detiene en la barrera y no golpea detrás', () => {
  const owner = makePlayer(0, 'red', 0, 0);
  const target = makePlayer(1, 'blue', 0, 6);
  const shield = makeShield(owner);
  const def = ability('projectile', {
    id: 'prueba-proyectil',
    name: 'Prueba',
    type: 'Normal'
  })
    .category('special')
    .power(50)
    .range(20)
    .radius(0.2)
    .speed(10)
    .build() as ProjectileAbilityDef;
  const projectile = {
    owner,
    def,
    x: 0,
    z: 0,
    vx: 0,
    vz: 10,
    traveled: 0,
    enemyPierce: 0,
    allyPierce: 0,
    hit: new Set<MatchPlayerState>(),
    visual: { setPosition() {}, update() {} }
  } as unknown as Projectile;
  const projectiles = [projectile];
  const damaged: number[] = [];
  let resolved = 0;
  const world = {
    colliders: [],
    bounds: { x: 100, z: 100 }
  } as unknown as World;
  const host: ProjectileSystemHost = {
    projectiles,
    matchPlayers: [owner, target],
    world,
    combatFx: {
      spawnProjectile() {
        return { setPosition() {}, update() {}, destroy() {} };
      },
      spawnImpact() {}
    } as unknown as CombatFxPort,
    isMatchOver: () => false,
    canHit: () => true,
    resolveAbility: () => {
      resolved += 1;
    },
    removeProjectile: (removed) => {
      const index = projectiles.indexOf(removed);
      if (index >= 0) projectiles.splice(index, 1);
    },
    playImpactSound() {},
    shieldHitSegment: () => ({
      shield,
      x: 0,
      z: 3,
      distance: 3
    }),
    damageShield: (_shield, amount) => {
      damaged.push(amount);
    }
  };

  stepProjectiles(host, 1);

  assert.equal(resolved, 0);
  assert.equal(projectiles.length, 0);
  assert.equal(damaged.length, 1);
  assert.ok(damaged[0] > 0);
});

test('el cono de un AoE tampoco atraviesa la barrera', () => {
  const attacker = makePlayer(0, 'red', 0, 0);
  const target = makePlayer(1, 'blue', 0, 5);
  // El escudo pertenece al objetivo y mira hacia el atacante: su arco queda
  // justo en la línea del cono.
  const shield = makeShield(target, {
    x: target.x,
    z: target.z,
    dirX: 0,
    dirZ: -1
  });
  const absorbed: number[] = [];
  const damageHost = {
    combatFx: {} as CombatFxPort,
    atmosphere: 'clear',
    buffMultiplier: () => 1,
    refreshSlowMultiplier() {},
    recordControlAssist() {},
    activeCastArmor: () => 0,
    spawnArmorFeedback() {},
    interruptWithRefund() {},
    applyKnockback() {},
    playImpactSound() {},
    showDamagePopup() {},
    showHealPopup() {},
    awardCombatXp() {},
    awardXp() {},
    vibrateOnDamage() {},
    knockOut() {},
    shieldForHit: (
      source: MatchPlayerState,
      victim: MatchPlayerState
    ) =>
      shieldHitAlongSegment(
        [shield],
        source,
        source.x,
        source.z,
        victim.x,
        victim.z
      ),
    absorbShieldHit: (
      _hit: unknown,
      _source: MatchPlayerState,
      _victim: MatchPlayerState,
      damage: number
    ) => {
      absorbed.push(damage);
    }
  } as unknown as DamageSystemHost;
  const def = ability('aoe', {
    id: 'prueba-cono',
    name: 'Prueba',
    type: 'Fire'
  })
    .cone(7.5, 12.5)
    .power(50)
    .tickOvertime('overtime-global', 1.5, 0.5)
    .build();
  const host = {
    combatFx: {} as CombatFxPort,
    matchPlayers: [attacker, target],
    world: {
      colliders: [],
      bounds: { x: 100, z: 100 }
    } as unknown as World,
    pendingAoeEnds: [],
    isMatchOver: () => false,
    canHit: () => true,
    applyAbilityDamage: (
      source: MatchPlayerState,
      victim: MatchPlayerState,
      abilityDef: typeof def,
      options?: Parameters<typeof applyAbilityDamage>[4]
    ) => applyAbilityDamage(damageHost, source, victim, abilityDef, options),
    interruptWithRefund() {},
    applyKnockback() {},
    reviveAoeAlly: () => false,
    showHealPopup() {},
    awardXp() {},
    refreshSlowMultiplier() {}
  } as unknown as AoeResolutionHost;

  resolveAoeHit(host, {
    owner: attacker,
    def,
    x: attacker.x,
    z: attacker.z,
    radius: aoeRadius(def),
    shape: 'cone',
    dirX: 0,
    dirZ: 1,
    halfAngle: abilityHalfAngle(def) * DEG,
    mode: 'overtime-global',
    tick: 0,
    elapsed: 0.5,
    power: 25
  });

  assert.equal(target.hp, 100);
  assert.equal(absorbed.length, 1);
});

test('stepActiveAoes refresca el recorte del VFX de un área viva', () => {
  const owner = makePlayer(0, 'red', 0, 0);
  const def = ability('aoe', {
    id: 'prueba-cono',
    name: 'Prueba',
    type: 'Fire'
  })
    .cone(7.5, 12.5)
    .power(50)
    .tickOvertime('overtime-global', 1.5, 0.5)
    .build();
  const aoe = {
    owner,
    def,
    x: 0,
    z: 0,
    radius: 7.5,
    shape: 'cone',
    halfAngle: abilityHalfAngle(def) * DEG,
    elapsed: 0,
    duration: 1.5,
    tickInterval: 0.5,
    tickTimer: 0,
    tick: 0,
    dirX: 0,
    dirZ: 1,
    originX: 0,
    originZ: 0,
    originDirX: 0,
    originDirZ: 1,
    flatBonusApplied: new Set<number>()
  } as unknown as ActiveAoe;
  const refreshed: ActiveAoe[] = [];
  const host = {
    activeAoes: [aoe],
    pendingAoeEnds: [],
    world: {
      colliders: [],
      bounds: { x: 100, z: 100 }
    } as unknown as World,
    isMatchOver: () => false,
    resolveAoeHit() {},
    tickAoeTargets() {},
    emitAoeEvent() {},
    refreshAoeSight: (next: ActiveAoe) => refreshed.push(next)
  };

  stepActiveAoes(host, 0.1);

  assert.deepEqual(refreshed, [aoe]);
});

test('followCaster sigue el yaw de apuntado y no el facing del cuerpo', () => {
  const owner = makePlayer(0, 'red', 0, 0);
  const shield = makeShield(owner, { followCaster: true });
  const host = {
    activeShields: [shield],
    combatFx: {} as CombatFxPort,
    isMatchOver: () => false
  };

  owner.facing = Math.PI;
  owner.aimYaw = Math.PI / 2;
  stepActiveShields(host, 0.1);

  assert.ok(shield.dirX > 0.99);
  assert.ok(Math.abs(shield.dirZ) < 0.01);
});

test('stepActiveShields actualiza el borde con la resistencia restante', () => {
  const owner = makePlayer(0, 'red', 0, 0);
  const fractions: number[] = [];
  const shield = makeShield(owner, {
    amount: 40,
    maxAmount: 100,
    fx: {
      setHealth(fraction) {
        fractions.push(fraction);
      },
      setTransform() {},
      destroy() {}
    }
  });
  const host = {
    activeShields: [shield],
    combatFx: {} as CombatFxPort,
    isMatchOver: () => false
  };

  stepActiveShields(host, 0.1);

  assert.deepEqual(fractions, [0.4]);
});

test('una barrera fija no se mueve con el lanzador', () => {
  const owner = makePlayer(0, 'red', 0, 0);
  const shield = makeShield(owner);
  const host = {
    activeShields: [shield],
    combatFx: {} as CombatFxPort,
    isMatchOver: () => false
  };

  owner.x = 5;
  owner.z = 5;
  stepActiveShields(host, 0.1);

  assert.equal(shield.x, 0);
  assert.equal(shield.z, 0);
});

test('una barrera que se mueve invalida los colliders cacheados del recorte', () => {
  const owner = makePlayer(0, 'red', 0, 0);
  const attacker = makePlayer(1, 'blue', 0, 5);
  const shield = makeShield(owner, { followCaster: true });
  const before = enemyShieldColliders([shield], attacker);

  owner.x = 3;
  owner.z = 1;
  stepActiveShields(
    {
      activeShields: [shield],
      combatFx: {} as CombatFxPort,
      isMatchOver: () => false
    },
    0.1
  );
  const after = enemyShieldColliders([shield], attacker);

  // La geometría cacheada se rehace al moverse: la fuente dinámica del VFX
  // detecta el cambio por referencia y vuelve a recortar el área.
  assert.equal(after.length, before.length);
  assert.notEqual(after[0], before[0]);
});
