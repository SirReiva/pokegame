import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ability } from '../builder';

const ID = { id: 'prueba', name: 'Prueba', type: 'Normal' as const };

test('cada forma arranca con sus defaults y su discriminante', () => {
  const melee = ability('melee', ID).build();
  assert.equal(melee.shape, 'melee');
  assert.equal(melee.category, 'physical');
  assert.equal(melee.startUp.time, 0);
  assert.equal(melee.active.time, 0);
  assert.deepEqual(melee.area, { range: 1.5, halfAngle: 45 });
  assert.equal(melee.target.enemy.power, 0);
  assert.equal(melee.charges, 1);

  const charged = ability('melee', ID).charges(3).build();
  assert.equal(charged.charges, 3);

  const projectile = ability('projectile', ID).build();
  assert.equal(projectile.shape, 'projectile');
  assert.equal(projectile.speed, 12);
  assert.equal(projectile.projectileStyle, 'orb');
});

test('aoe distingue once de overtime por tipos', () => {
  const once = ability('aoe', ID).build();
  assert.deepEqual(once.tick, { mode: 'once' });

  const overtime = ability('aoe', ID)
    .circle(4, 2)
    .tickOvertime('overtime-global', 2.5, 0.5)
    .build();

  assert.equal(overtime.shape, 'aoe');
  assert.deepEqual(overtime.tick, {
    mode: 'overtime-global',
    duration: 2.5,
    tickInterval: 0.5
  });
});

test('self solo expone efectos propios', () => {
  const self = ability('self', ID)
    .radius(1.2)
    .buff('attack', 1.35, 4.5)
    .shield(2, 0.6, 0.88)
    .cleanse('frozen')
    .build();

  assert.equal(self.shape, 'self');
  assert.equal(self.category, 'status');
  assert.equal(self.radius, 1.2);
  assert.equal(self.target.self.buffs?.[0].stat, 'attack');
  assert.equal(self.target.self.shield && self.target.self.shield.reduction, 0.6);
});

test('self heal acepta fracción o cantidad fija', () => {
  const fraction = ability('self', ID).heal({ fraction: 0.2 }).build();
  assert.deepEqual(fraction.target.self.heal, { fraction: 0.2 });

  const amount = ability('self', ID).heal({ amount: 25 }).build();
  assert.deepEqual(amount.target.self.heal, { amount: 25 });
});

test('shield declara arco, resistencia y followCaster', () => {
  const shield = ability('shield', ID)
    .shield(200, 6)
    .position(2.5, 100, 0.4)
    .followCaster()
    .build();

  assert.equal(shield.shape, 'shield');
  assert.equal(shield.category, 'status');
  assert.deepEqual(shield.shield, { amount: 200, duration: 6 });
  assert.equal(shield.shield.absorb, undefined);
  assert.deepEqual(shield.position, {
    range: 2.5,
    angle: 100,
    radius: 0.4
  });
  assert.equal(shield.followCaster, true);
});

test('shield acepta la fracción de daño absorbida', () => {
  const partial = ability('shield', ID).shield(150, 5, 0.4).build();
  assert.equal(partial.shield.absorb, 0.4);

  const clamped = ability('shield', ID).shield(150, 5, 2).build();
  assert.equal(clamped.shield.absorb, 1);
});

test('enemy y power rellenan el golpe sin duplicar el bloque', () => {
  const melee = ability('melee', ID)
    .area(1.8, 50)
    .power(55)
    .enemy({ power: 55, knockback: 0.6 })
    .build();

  assert.equal(melee.target.enemy.power, 55);
  assert.equal(melee.target.enemy.knockback, 0.6);
});

test('grapple declara modo, recogida y armadura entire', () => {
  const grapple = ability('grapple', ID)
    .mode({ pull: 'self', anchor: 'wall' })
    .grapple('vine')
    .range(9)
    .radius(0.4)
    .speed(20)
    .stopDistance(1.2)
    .reel(14, 0.6)
    .armor(50)
    .build();

  assert.equal(grapple.shape, 'grapple');
  assert.deepEqual(grapple.mode, { pull: 'self', anchor: 'wall' });
  assert.equal(grapple.grappleStyle, 'vine');
  assert.equal(grapple.range, 9);
  assert.equal(grapple.reelSpeed, 14);
  assert.equal(grapple.maxReelTime, 0.6);
  assert.deepEqual(grapple.interruption, { phase: 'entire', armor: 50 });
});

/**
 * Estas llamadas solo existen para que `tsc` compruebe la discriminación.
 * Si alguna dejara de ser un error, `@ts-expect-error` fallaría.
 */
export function invalidBuilderCallsAreRejected(): void {
  // @ts-expect-error self no puede golpear
  ability('self', ID).enemy({ power: 1 });

  // @ts-expect-error melee no tiene proyectil
  ability('melee', ID).projectile('orb');

  // @ts-expect-error beam no tiene volley
  ability('beam', ID).volley(3, 0.1, 10);

  // @ts-expect-error pull target no puede anclarse a un muro
  ability('grapple', ID).mode({ pull: 'target', anchor: 'wall' });
}
