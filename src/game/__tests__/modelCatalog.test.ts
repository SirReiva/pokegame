import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  hasRareModel,
  modelEntryFor,
  modelFileFor
} from '../modelCatalog';

test('las especies con skin shiny tienen GLB rare', () => {
  for (const id of [
    '0001',
    '0002',
    '0004',
    '0007',
    '0025',
    '0065',
    '0094',
    '0095',
    '0104',
    '0123',
    '0130',
    '0133',
    '0149',
    '0150',
    '0181',
    '0208',
    '0212',
    '0227',
    '0248',
    '0257',
    '0282',
    '0306',
    '0335',
    '0350',
    '0359',
    '0382',
    '0383',
    '0384',
    '0445',
    '0448',
    '0654',
    '0959'
  ]) {
    assert.equal(hasRareModel(id), true, `${id} debería tener skin shiny`);
    assert.match(modelFileFor(id, 'rare') ?? '', /_rare\.glb$/);
  }
});

test('sin variante shiny se cae al GLB normal', () => {
  assert.equal(hasRareModel('0658'), false);
  assert.equal(modelFileFor('0658', 'rare'), modelEntryFor('0658')?.file);
  assert.equal(modelFileFor('0001', 'normal'), 'pm0001/pm0001_00.glb');
});

test('una especie sin modelo no resuelve archivo', () => {
  assert.equal(modelFileFor('9999', 'rare'), null);
});

test('el sueño de los Pokémon que flotan declara su propio apoyo', () => {
  // Celebi, Kyogre y Darkrai duermen tumbados aunque su idle esté alto sobre el
  // origen; sin `groundMinY` el cuerpo entero quedaba enterrado al dormirse.
  for (const id of ['0251', '0382', '0491']) {
    const sleep = modelEntryFor(id)?.animations.sleep;
    assert.ok(sleep, `${id} debería tener animación de dormir`);
    assert.equal(
      typeof sleep.groundMinY,
      'number',
      `${id} debería declarar el apoyo de su clip de dormir`
    );
  }
});
