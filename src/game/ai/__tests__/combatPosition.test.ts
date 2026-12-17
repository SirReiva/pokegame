import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  abilityPreferredRange,
  abilityUsefulRange,
  combatRangeProfile,
  combatSlotAngle,
  isOffensiveAbility,
  steerCombatSlot
} from '../combatPosition.ts';
import { ABILITY_DEFS } from '../../abilities.ts';
import type { AbilityDef } from '../../abilities.ts';

function actor(
  abilityIds: (string | null)[],
  cooldowns: number[] = [],
  charges?: number[]
) {
  return { abilityIds, cooldowns, charges };
}

test('solo las habilidades ofensivas definen el rango de ataque', () => {
  const melee = ABILITY_DEFS['latigoCepa'];
  const buff = ABILITY_DEFS['danzaEspada'];
  const shield = ABILITY_DEFS['refugio'];
  assert.ok(melee && buff && shield);
  assert.equal(isOffensiveAbility(melee), true);
  assert.equal(isOffensiveAbility(buff), false);
  assert.equal(isOffensiveAbility(shield), false);
  assert.ok((abilityPreferredRange(melee) ?? 0) > 1);
  assert.equal(abilityPreferredRange(buff), null);
  assert.equal(abilityPreferredRange(shield), null);
});

test('las formas largas mantienen más distancia que las melee', () => {
  const melee = ABILITY_DEFS['latigoCepa'] as AbilityDef;
  const projectile = ABILITY_DEFS['impactrueno'] as AbilityDef;
  const beam = ABILITY_DEFS['rayo'] as AbilityDef;
  assert.ok((abilityPreferredRange(projectile) ?? 0) > (abilityPreferredRange(melee) ?? 0));
  assert.ok((abilityPreferredRange(beam) ?? 0) > (abilityPreferredRange(melee) ?? 0));
  assert.ok(abilityUsefulRange(beam, 0.42) > abilityUsefulRange(melee, 0.42));
});

test('sin habilidad elegida usa el kit listo y no una habilidad en cooldown', () => {
  // Charizard: básica melee (Lanzallamas es haz). Con el haz listo mantiene
  // distancia; si está en cooldown se acerca para usar lo que le queda.
  const self = actor(
    [null, null, null, null],
    [0, 0, 0, 0]
  );
  self.abilityIds = ['ascuas', 'giroFuego', 'lanzallamas', 'anilloIgneo'];
  const ready = combatRangeProfile(self, null, 0.42);
  const beamBase = abilityPreferredRange(ABILITY_DEFS['lanzallamas']);
  assert.ok(beamBase !== null);
  assert.ok(Math.abs(ready.preferred - beamBase) < 1e-6);

  const withoutBeam = actor(
    ['ascuas', 'giroFuego', 'lanzallamas', 'anilloIgneo'],
    [0, 0, 5, 0]
  );
  const closer = combatRangeProfile(withoutBeam, null, 0.42);
  assert.ok(closer.preferred < ready.preferred);
});

test('una habilidad elegida manda, pero un buff propio no aleja a un melee', () => {
  const alakazam = actor(
    ['psicorrayo', 'hipnosis', 'ondaVasta', 'premonicionAlakazam'],
    [0, 0, 0, 0]
  );
  const chosen = combatRangeProfile(
    alakazam,
    ABILITY_DEFS['ondaVasta'] as AbilityDef,
    0.42
  );
  const kit = combatRangeProfile(alakazam, null, 0.42);
  assert.ok(Math.abs(chosen.preferred - (abilityPreferredRange(ABILITY_DEFS['ondaVasta'] as AbilityDef) ?? 0)) < 1e-6);
  assert.ok(kit.preferred > 4);

  const scizor = actor(['punoBala', 'idaYVuelta', 'respiroScizor', 'tijeraXScizor']);
  const withBuff = combatRangeProfile(
    scizor,
    ABILITY_DEFS['respiroScizor'] as AbilityDef,
    0.42
  );
  // El buff propio no tiene alcance ofensivo: se usa el kit de Scizor.
  assert.ok(withBuff.preferred < 3.5);
});

test('las plazas reparten a los aliados en abanico y el centro queda en la referencia', () => {
  const reference = 0.5;
  const angles = [0, 1, 2, 3].map((rank) =>
    combatSlotAngle(reference, rank, 4, 0)
  );
  assert.ok(angles.every((angle) => angle !== null));
  const values = angles as number[];
  for (let index = 1; index < values.length; index++) {
    assert.ok(values[index] > values[index - 1]);
  }
  // Con cuatro plazas el abanico es simétrico alrededor de la referencia.
  const middle = (values[1] + values[2]) / 2;
  assert.ok(Math.abs(middle - reference) < 1e-9);
  assert.ok(Math.hypot(values[3] - values[2], 0) > 0.5);
});

test('solo no hay plaza angular', () => {
  assert.equal(combatSlotAngle(1, 0, 1), null);
});

test('el guiado radial acerca o aleja según la distancia preferida', () => {
  const steer = steerCombatSlot({
    selfX: 0,
    selfZ: 8,
    targetX: 0,
    targetZ: 0,
    preferred: 4,
    slotAngle: 0,
    canRetreat: true
  });
  assert.ok(steer);
  // Está demasiado lejos: debe avanzar hacia el objetivo (z decreciente).
  assert.ok(steer.direction.z < -0.9);
  assert.ok(Math.abs(steer.direction.x) < 1e-6);
  assert.ok(steer.throttle > 0.5);

  const tooClose = steerCombatSlot({
    selfX: 0,
    selfZ: 1,
    targetX: 0,
    targetZ: 0,
    preferred: 4,
    slotAngle: 0,
    canRetreat: true
  });
  assert.ok(tooClose);
  assert.ok(tooClose.direction.z > 0.9);

  const cannotRetreat = steerCombatSlot({
    selfX: 0,
    selfZ: 1,
    targetX: 0,
    targetZ: 0,
    preferred: 4,
    slotAngle: 0,
    canRetreat: false
  });
  assert.ok(cannotRetreat);
  // No puede alejarse: no debe empujar hacia fuera.
  assert.ok(Math.abs(cannotRetreat.direction.z) < 1e-6);
});

test('el guiado tangencial corrige el ángulo hacia la plaza', () => {
  // Objetivo en el origen, bot al norte (ángulo 0) y plaza al este (π/2).
  const steer = steerCombatSlot({
    selfX: 0,
    selfZ: 4,
    targetX: 0,
    targetZ: 0,
    preferred: 4,
    slotAngle: Math.PI / 2,
    canRetreat: true
  });
  assert.ok(steer);
  assert.ok(steer.direction.x > 0.9);
  assert.ok(Math.abs(steer.direction.z) < 0.2);
});

test('en la plaza y sin error el bot no gasta movimiento', () => {
  const steer = steerCombatSlot({
    selfX: 0,
    selfZ: 4,
    targetX: 0,
    targetZ: 0,
    preferred: 4,
    slotAngle: 0,
    canRetreat: true
  });
  assert.ok(steer);
  assert.equal(steer.throttle, 0);
  assert.equal(steer.direction.x, 0);
  assert.equal(steer.direction.z, 0);
});
