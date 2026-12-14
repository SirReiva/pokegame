import { test } from 'node:test';
import assert from 'node:assert/strict';

import { ABILITY_DEFS } from '../abilities.ts';
import { ABILITY_KITS, ABILITY_SPECS } from '../abilityCatalog/index.ts';
import { castStartupArmor } from '../abilityCatalog/castArmor.ts';
import { selfEffect } from '../abilityRuntime.ts';

test('el catálogo nuevo cubre todas las habilidades y no usa recovery/slow', () => {
  const ids = Object.keys(ABILITY_SPECS).sort();
  assert.ok(ids.length >= 101);
  assert.deepEqual(Object.keys(ABILITY_DEFS).sort(), ids);

  for (const spec of Object.values(ABILITY_SPECS)) {
    assert.equal('recovery' in spec, false, spec.id);
    const target = 'target' in spec ? spec.target : undefined;
    const statuses =
      target && 'enemy' in target ? (target.enemy?.status ?? []) : [];
    assert.equal(
      statuses.some(
        (status: { kind: string }) => status.kind === 'slow'
      ),
      false,
      spec.id
    );
    assert.ok(spec.startUp && spec.active, spec.id);
  }
});

test('solo los dash bloquean el movimiento durante el casteo', () => {
  for (const def of Object.values(ABILITY_SPECS)) {
    if (def.shape === 'dash') continue;
    assert.notEqual(def.startUp.move, false, `${def.id}: startup bloqueado`);
    assert.notEqual(def.active.move, false, `${def.id}: activa bloqueada`);
  }
});

test('los haces permiten apuntar ±60° durante el startup', () => {
  for (const def of Object.values(ABILITY_SPECS)) {
    if (def.shape !== 'beam') continue;
    assert.notEqual(def.startUp.aim, false, `${def.id}: startup sin apuntado`);
    if (def.startUp.aim === false) continue;
    assert.equal(def.startUp.aim.maxAngle, 60, def.id);
  }
});

test('haces y áreas calculan su armadura con duración, potencia y movimiento', () => {
  const invulnerable = new Set(['excavar', 'ascensoDraco']);
  for (const def of Object.values(ABILITY_SPECS)) {
    if (def.shape !== 'beam' && def.shape !== 'aoe') continue;
    if (invulnerable.has(def.id)) {
      assert.equal(def.interruption, false, `${def.id}: casteo invulnerable`);
      continue;
    }
    const power = def.target?.enemy?.power ?? 0;
    const move = def.startUp.move === false ? 0 : def.startUp.move.speedRatio;
    const armor = castStartupArmor(
      def.startUp.time,
      def.active.time,
      power,
      move
    );
    const interruption = def.interruption;
    if (armor <= 0) {
      assert.equal(interruption, false, `${def.id}: armadura ${armor}`);
      continue;
    }
    if (!interruption) assert.fail(`${def.id}: sin armadura de startup`);
    const phase = def.id === 'fuegoSagrado' ? 'entire' : 'startup';
    assert.equal(interruption.phase, phase, def.id);
    assert.equal(interruption.armor, armor, def.id);
  }
});

test('cada Pokémon vive en su archivo y el moveset apunta a su propio kit', () => {
  for (const [pokemonId, kit] of Object.entries(ABILITY_KITS)) {
    assert.equal(kit.moveset.length, 4, pokemonId);
    for (const abilityId of kit.moveset) {
      if (!abilityId) continue;
      const def = kit.abilities[abilityId];
      assert.ok(def, `${pokemonId}: falta ${abilityId} en su archivo`);
      assert.equal(def.id, abilityId, `${pokemonId}: id interno de ${abilityId}`);
    }
    for (const [abilityId, def] of Object.entries(kit.abilities)) {
      assert.equal(def.id, abilityId, `${pokemonId}: clave ${abilityId}`);
    }
  }
});

test('Squirtle usa Refugio como habilidad de barrera', () => {
  const def = ABILITY_DEFS['refugio'];
  assert.equal(def.shape, 'shield');
  assert.deepEqual(ABILITY_KITS['0007'].moveset, [
    'pistolaAgua',
    'refugio',
    'rayoBurbuja',
    'hidrobomba'
  ]);
});

test('Ampharos debuta la parálisis y la Pantalla de Luz', () => {
  const kit = ABILITY_KITS['0181'];
  assert.deepEqual(kit.moveset, [
    'impactruenoAmpharos',
    'ondaTruenoAmpharos',
    'pantallaDeLuz',
    'electrocanon'
  ]);

  const wave = ABILITY_DEFS['ondaTruenoAmpharos'];
  if (wave.shape !== 'projectile') assert.fail('Onda Trueno debe ser proyectil');
  assert.ok(
    wave.target?.enemy?.status?.some((status) => status.kind === 'paralyzed')
  );

  const screen = ABILITY_DEFS['pantallaDeLuz'];
  if (screen.shape !== 'aoe') assert.fail('Pantalla de Luz debe ser un área');
  assert.ok(
    screen.target?.ally?.buffs?.some((buff) => buff.stat === 'spDefense')
  );
  assert.ok(screen.target?.ally?.cleanse?.includes('paralyzed'));
});

test('Gardevoir debuta Paz Mental y se sostiene con Beso Drenaje', () => {
  const kit = ABILITY_KITS['0282'];
  assert.deepEqual(kit.moveset, [
    'vozCautivadora',
    'besoDrenaje',
    'pazMental',
    'fuerzaLunar'
  ]);

  const kiss = ABILITY_DEFS['besoDrenaje'];
  if (kiss.shape !== 'melee') assert.fail('Beso Drenaje debe ser melee');
  assert.equal(kiss.target.self?.healOnHit, true);
  const heal = kiss.target.self?.heal;
  assert.ok(heal && 'fraction' in heal);
  assert.equal(heal.fraction, 0.16);

  const calm = ABILITY_DEFS['pazMental'];
  if (calm.shape !== 'self') assert.fail('Paz Mental debe ser self');
  assert.ok(
    calm.target.self.buffs?.some(
      (buff) => buff.stat === 'spAttack' && buff.multiplier === 1.3
    )
  );
  assert.ok(
    calm.target.self.buffs?.some(
      (buff) => buff.stat === 'spDefense' && buff.multiplier === 1.25
    )
  );

  const moon = ABILITY_DEFS['fuerzaLunar'];
  if (moon.shape !== 'beam') assert.fail('Fuerza Lunar debe ser un haz');
  assert.equal(moon.type, 'Fairy');
  assert.equal(moon.target?.enemy?.power, 120);
});

test('Alakazam cambia Recuperación por un proyectil que duerme', () => {
  const kit = ABILITY_KITS['0065'];
  assert.deepEqual(kit.moveset, [
    'psicorrayo',
    'hipnosis',
    'ondaVasta',
    'premonicionAlakazam'
  ]);

  const hypnosis = ABILITY_DEFS['hipnosis'];
  if (hypnosis.shape !== 'projectile') {
    assert.fail('Hipnosis debe ser un proyectil');
  }
  assert.equal(hypnosis.target?.enemy?.power, 0);
  const sleep = hypnosis.target?.enemy?.status?.find(
    (status) => status.kind === 'asleep'
  );
  assert.ok(sleep, 'Hipnosis debe aplicar sueño');
  assert.equal(sleep.duration, 2.5);
});

test('Raikou usa el básico físico, la cobertura Siniestra y la tormenta persistente', () => {
  const kit = ABILITY_KITS['0243'];
  assert.deepEqual(kit.moveset, [
    'colmilloRayo',
    'voltiocambio',
    'alarido',
    'tormentaElectrica'
  ]);

  const storm = ABILITY_DEFS['tormentaElectrica'];
  if (storm.shape !== 'aoe') assert.fail('Tormenta Eléctrica debe ser un área');
  assert.equal(storm.tick.mode, 'overtime-global');
  assert.equal(storm.target?.enemy?.power, 44);
  assert.ok(
    storm.target?.enemy?.status?.some((status) => status.kind === 'frozen')
  );

  const snarl = ABILITY_DEFS['alarido'];
  assert.equal(snarl.type, 'Dark');
  if (snarl.shape !== 'aoe') assert.fail('Alarido debe ser un área');
  assert.equal(snarl.area.kind, 'cone');
});

test('Entei usa el bruiser físico, el aliento en cono y la erupción', () => {
  const kit = ABILITY_KITS['0244'];
  assert.deepEqual(kit.moveset, [
    'colmilloIgneo',
    'enviteVolcanico',
    'alientoIgneo',
    'erupcionVolcanica'
  ]);

  const basic = ABILITY_DEFS['colmilloIgneo'];
  assert.equal(basic.type, 'Fire');
  assert.equal(basic.category, 'physical');

  const breath = ABILITY_DEFS['alientoIgneo'];
  if (breath.shape !== 'aoe') assert.fail('Aliento Ígneo debe ser un área');
  assert.equal(breath.area.kind, 'cone');
  assert.equal(breath.category, 'special');
  assert.ok(
    breath.target?.enemy?.status?.some((status) => status.kind === 'burned')
  );

  const eruption = ABILITY_DEFS['erupcionVolcanica'];
  if (eruption.shape !== 'aoe') {
    assert.fail('Erupción Volcánica debe ser un área');
  }
  assert.equal(eruption.area.kind, 'circle');
  assert.equal(eruption.target?.enemy?.power, 110);
  assert.ok(
    eruption.target?.enemy?.status?.some((status) => status.kind === 'frozen')
  );
});

test('Blaziken usa la patada ígnea, Nitrocarga con Speed Boost, el gancho y el envite', () => {
  const kit = ABILITY_KITS['0257'];
  assert.deepEqual(kit.moveset, [
    'patadaIgnea',
    'nitrocarga',
    'ganchoCielo',
    'enviteIgneo'
  ]);

  const basic = ABILITY_DEFS['patadaIgnea'];
  if (basic.shape !== 'melee') assert.fail('Patada Ígnea debe ser melee');
  assert.equal(basic.type, 'Fire');
  assert.equal(basic.category, 'physical');
  assert.ok(
    basic.target.enemy.status?.some((status) => status.kind === 'burned')
  );

  const charge = ABILITY_DEFS['nitrocarga'];
  if (charge.shape !== 'dash') assert.fail('Nitrocarga debe ser un dash');
  assert.ok(
    charge.target?.self?.buffs?.some(
      (buff) => buff.stat === 'speed' && buff.multiplier === 1.25
    )
  );

  const uppercut = ABILITY_DEFS['ganchoCielo'];
  assert.equal(uppercut.type, 'Fighting');
  assert.equal(uppercut.category, 'physical');

  const blaze = ABILITY_DEFS['enviteIgneo'];
  if (blaze.shape !== 'dash') assert.fail('Envite Ígneo debe ser un dash');
  assert.equal(blaze.target?.enemy?.power, 125);
  assert.ok(blaze.selfDamage > 0);
});

test('Tinkaton cambia Giro Vil por Cadena Martillo, un gancho que arrastra', () => {
  const kit = ABILITY_KITS['0959'];
  assert.deepEqual(kit.moveset, [
    'martillazo',
    'carantona',
    'cadenaMartillo',
    'martilloGigaton'
  ]);

  const chain = ABILITY_DEFS['cadenaMartillo'];
  if (chain.shape !== 'grapple') {
    assert.fail('Cadena Martillo debe ser un grapple');
  }
  assert.equal(chain.mode.pull, 'target');
  assert.equal(chain.mode.anchor, 'enemy');
  assert.equal(chain.grappleStyle, 'chain');
  assert.equal(chain.interruption.phase, 'entire');
  assert.equal(chain.target?.enemy?.power, 60);
  assert.equal(chain.arrival?.enemy?.power, 40);
});

test('Arceus usa el golpe sagrado, la cobertura terrestre, la barrera con absorción y la sentencia', () => {
  const kit = ABILITY_KITS['0493'];
  assert.deepEqual(kit.moveset, [
    'golpeDivino',
    'tierraViva',
    'barreraDivina',
    'sentencia'
  ]);

  const basic = ABILITY_DEFS['golpeDivino'];
  if (basic.shape !== 'melee') assert.fail('Golpe Divino debe ser melee');
  assert.equal(basic.type, 'Normal');
  assert.equal(basic.category, 'physical');

  const earth = ABILITY_DEFS['tierraViva'];
  if (earth.shape !== 'aoe') assert.fail('Tierra Viva debe ser un área');
  assert.equal(earth.type, 'Ground');
  assert.equal(earth.area.kind, 'circle');
  assert.ok(
    earth.target?.enemy?.status?.some((status) => status.kind === 'frozen')
  );

  const barrier = ABILITY_DEFS['barreraDivina'];
  if (barrier.shape !== 'shield') assert.fail('Barrera Divina debe ser un escudo');
  assert.equal(barrier.shield.absorb, 0.35);
  assert.ok(barrier.shield.amount > 0);
  assert.ok(barrier.shield.duration > 0);
  assert.equal(barrier.followCaster, true);

  const judgment = ABILITY_DEFS['sentencia'];
  if (judgment.shape !== 'beam') assert.fail('Sentencia debe ser un haz');
  assert.equal(judgment.type, 'Normal');
  assert.equal(judgment.target?.enemy?.power, 112);
  assert.ok(
    judgment.target?.enemy?.status?.some((status) => status.kind === 'frozen')
  );
});

test('Scizor usa el puño básico, el dash, el respiro y la tijera', () => {
  const kit = ABILITY_KITS['0212'];
  assert.deepEqual(kit.moveset, [
    'punoBala',
    'idaYVuelta',
    'respiroScizor',
    'tijeraXScizor'
  ]);

  const basic = ABILITY_DEFS['punoBala'];
  if (basic.shape !== 'melee') assert.fail('Puño Bala debe ser melee');
  assert.equal(basic.type, 'Steel');
  assert.equal(basic.category, 'physical');

  const dash = ABILITY_DEFS['idaYVuelta'];
  if (dash.shape !== 'dash') assert.fail('Ida y Vuelta debe ser un dash');
  assert.ok(
    dash.target?.self?.buffs?.some((buff) => buff.stat === 'speed')
  );

  const roost = ABILITY_DEFS['respiroScizor'];
  assert.equal(roost.shape, 'self');
  assert.deepEqual(selfEffect(roost)?.heal, { fraction: 0.3 });

  const ultimate = ABILITY_DEFS['tijeraXScizor'];
  if (ultimate.shape !== 'melee') assert.fail('Tijera X debe ser melee');
  assert.equal(ultimate.target?.enemy?.power, 140);
  assert.equal(ultimate.interruption !== false, true);
});

test('las habilidades compartidas se duplican con id por especie', () => {
  assert.ok(ABILITY_KITS['0248'].abilities['terremoto']);
  assert.ok(ABILITY_KITS['0383'].abilities['terremotoGroudon']);
  assert.ok(ABILITY_KITS['0248'].abilities['avalancha']);
  assert.ok(ABILITY_KITS['0383'].abilities['avalanchaGroudon']);
  assert.ok(ABILITY_KITS['0100'].abilities['ondaTrueno']);
  assert.ok(ABILITY_KITS['0145'].abilities['ondaTruenoZapdos']);
  assert.ok(ABILITY_KITS['0144'].abilities['rayoHielo']);
  assert.ok(ABILITY_KITS['0245'].abilities['rayoHieloSuicune']);
});

test('las curaciones propias usan fraction o amount', () => {
  for (const def of Object.values(ABILITY_DEFS)) {
    const heal = selfEffect(def)?.heal;
    if (!heal) continue;
    assert.equal(typeof heal, 'object', def.id);
    assert.ok('fraction' in heal || 'amount' in heal, def.id);
  }
});

test('Giro Fuego sigue al lanzador con followCaster, sin movimiento propio', () => {
  const def = ABILITY_DEFS['giroFuego'];
  if (def.shape !== 'aoe') assert.fail('Giro Fuego debe ser un área');
  assert.equal(def.area.followCaster, true);
  assert.equal(def.movement, undefined);
  assert.equal(def.prepareMovement, undefined);
});

test('Darkrai duerme con Foso Oscuro, drena con Come Sueños y congela con la Pesadilla Eterna', () => {
  const kit = ABILITY_KITS['0491'];
  assert.deepEqual(kit.moveset, [
    'pulsoUmbrio',
    'fosoOscuro',
    'comeSuenosDarkrai',
    'pesadillaEterna'
  ]);

  const basic = ABILITY_DEFS['pulsoUmbrio'];
  if (basic.shape !== 'projectile') {
    assert.fail('Pulso Umbrío debe ser un proyectil');
  }
  assert.equal(basic.type, 'Dark');
  assert.equal(basic.category, 'special');

  const voidTrap = ABILITY_DEFS['fosoOscuro'];
  if (voidTrap.shape !== 'aoe') assert.fail('Foso Oscuro debe ser un área');
  assert.equal(voidTrap.aoeStyle, 'darkVortex');
  assert.equal(voidTrap.target?.enemy?.power, 0);
  const sleep = voidTrap.target?.enemy?.status?.find(
    (status) => status.kind === 'asleep'
  );
  assert.ok(sleep, 'Foso Oscuro debe dormir');
  assert.equal(sleep.duration, 1);

  const dream = ABILITY_DEFS['comeSuenosDarkrai'];
  if (dream.shape !== 'beam') assert.fail('Come Sueños debe ser un haz');
  assert.equal(dream.target?.self?.healOnHit, true);
  assert.deepEqual(dream.target?.self?.heal, { fraction: 0.15 });

  const ultimate = ABILITY_DEFS['pesadillaEterna'];
  if (ultimate.shape !== 'aoe') {
    assert.fail('Pesadilla Eterna debe ser un área');
  }
  assert.equal(ultimate.target?.enemy?.power, 115);
  const frozen = ultimate.target?.enemy?.status?.find(
    (status) => status.kind === 'frozen'
  );
  assert.ok(frozen, 'Pesadilla Eterna debe congelar');
  assert.equal(frozen.duration, 1);
});
