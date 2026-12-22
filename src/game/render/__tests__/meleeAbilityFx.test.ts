import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ABILITY_DEFS } from '../../abilities.ts';
import { MELEE_ABILITY_FX } from '../fx/meleeAbilityFxSpecs.ts';
import { meleeTrails, sampleTrail } from '../fx/meleeTrails.ts';

function trails(id: string) {
  const def = ABILITY_DEFS[id];
  assert.ok(def.shape === 'melee');
  const spec = MELEE_ABILITY_FX[id].slash;
  assert.ok(spec, id);
  return meleeTrails(spec, def.area.range, def.area.halfAngle * Math.PI / 180, def.active.time, def.color);
}

test('las estelas nacen en el contacto y terminan después de la última capa', () => {
  for (const id of Object.keys(MELEE_ABILITY_FX)) {
    const { instances, life } = trails(id);
    assert.ok(instances.some((layer) => layer.fade?.[0] === 0), id);
    for (const { anim0, anim1, anim2, fade } of instances) {
      assert.ok(anim0 && anim1 && anim2 && fade, id);
      assert.ok([...anim0, ...anim1, ...anim2, ...fade].every(Number.isFinite), id);
      assert.ok(anim0[3] > 0 && anim2[3] > 0, id);
      assert.ok(anim1[3] <= fade[0] && fade[0] >= 0, id);
      assert.ok(Math.abs(anim1[3] + anim2[3] - (fade[0] + fade[2] + fade[3])) < 1e-6, id);
      assert.ok(fade[0] + fade[2] + fade[3] <= life + 1e-6, id);
    }
  }
});

test('las partículas se desprenden al pasar la punta de cada estela', () => {
  for (const id of Object.keys(MELEE_ABILITY_FX)) {
    const { strokes } = trails(id);
    assert.ok(strokes.length, id);
    for (const { curve } of strokes) {
      for (const t of [0.22, 0.42, 0.75, 1]) {
        const { point, tangent, phase } = sampleTrail(curve, t);
        const head = 1 - 0.78 * Math.pow(Math.max(0, 1 - phase / 0.64), 1.6);
        assert.ok(Math.abs(head - t) < 1e-6, id);
        assert.ok(point.every(Number.isFinite) && Math.hypot(...tangent) > 0, id);
        if (t === 1) assert.deepEqual(point, curve[2], id);
      }
    }
  }
});

test('el gancho sube, el martillo cae y Tijera X cruza dos filos simultáneos', () => {
  const [hook] = trails('ganchoCielo').instances;
  const [hammer] = trails('martilloGigaton').instances;
  assert.ok(hook.anim2![1] > hook.anim0![1]);
  assert.ok(hammer.anim2![1] < hammer.anim0![1]);
  for (const id of ['tijeraX', 'tijeraXScizor']) {
    const cores = trails(id).instances.filter((layer) => layer.fade![0] === 0 && layer.anim1![3] < 0);
    assert.equal(cores.length, 2);
    assert.equal(cores[0].anim0![0], -cores[1].anim0![0]);
    assert.ok(cores.every((layer) => layer.anim0![0] * layer.anim2![0] < 0));
  }
});

test('las trayectorias principales quedan dentro del sector de daño', () => {
  for (const id of Object.keys(MELEE_ABILITY_FX)) {
    const def = ABILITY_DEFS[id];
    assert.ok(def.shape === 'melee');
    const { range, halfAngle } = def.area;
    for (const { curve } of trails(id).strokes) {
      for (let i = 0; i <= 100; i++) {
        const [x, , z] = sampleTrail(curve, i / 100).point;
        assert.ok(Math.hypot(x, z) <= range + 1e-6, id);
        assert.ok(Math.abs(Math.atan2(x, z)) <= halfAngle * Math.PI / 180 + 1e-6, id);
      }
    }
  }
});

test('el primer frame ya muestra el cruce, el cierre o el golpe de martillo', () => {
  for (const id of ['tijeraX', 'triturar', 'martillazo', 'martilloGigaton']) {
    const { instances, strokes } = trails(id);
    const core = instances.find(layer => layer.fade![0] === 0 && layer.anim1![3] < 0);
    assert.ok(core, id);
    const phase = -core.anim1![3] / core.anim2![3];
    const head = 1 - 0.78 * Math.pow(Math.max(0, 1 - phase / 0.64), 1.6);
    const [x, y, z] = sampleTrail(strokes[0].curve, head).point;
    assert.ok(Math.abs(x) < 1e-6, id);
    if (id.startsWith('martill')) {
      assert.ok(y < 0.15, id);
      const wave = MELEE_ABILITY_FX[id].shockwave!;
      assert.equal(wave.at, 0);
      const def = ABILITY_DEFS[id];
      assert.ok(def.shape === 'melee');
      assert.ok(Math.abs(z - def.area.range * wave.forward!) < 1e-6, id);
    }
    if (id === 'triturar') assert.equal(y, 1);
  }
});

test('cada habilidad melee tiene una receta de VFX propia', () => {
  const melee = Object.values(ABILITY_DEFS).filter((def) => def.shape === 'melee');
  const missing = melee
    .filter((def) => !MELEE_ABILITY_FX[def.id])
    .map((def) => def.id);

  assert.deepEqual(missing, []);
});

test('cada receta usa al menos una capa custom', () => {
  for (const [id, spec] of Object.entries(MELEE_ABILITY_FX)) {
    assert.ok(
      spec.slash || spec.motes || spec.whoosh || spec.shockwave,
      `${id} no tiene ninguna capa`
    );
  }
});

test('las recetas no referencian habilidades inexistentes', () => {
  for (const id of Object.keys(MELEE_ABILITY_FX)) {
    assert.ok(ABILITY_DEFS[id], `${id} no existe en el catálogo`);
    assert.equal(ABILITY_DEFS[id].shape, 'melee', `${id} no es melee`);
  }
});
