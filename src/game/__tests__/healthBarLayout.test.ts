import { test } from 'node:test';
import assert from 'node:assert/strict';
import { healthBarLayoutFor } from '../healthBar.ts';

test('la barra tiene el mismo ancho para Pokémon bajos y altos', () => {
  // Squirtle mide ~1,27 u y Rayquaza ~4,4 u: deben compartir ancho.
  assert.equal(healthBarLayoutFor(1.27).width, healthBarLayoutFor(4.4).width);
});

test('la barra de vida usa el ancho fijo del roster', () => {
  assert.equal(healthBarLayoutFor(1.27).width, 1.15);
  assert.equal(healthBarLayoutFor(4.4).width, 1.15);
});

test('el alto de vida y XP mantiene el aspecto de sus texturas', () => {
  const layout = healthBarLayoutFor(2);
  assert.ok(Math.abs(layout.height / layout.width - 32 / 256) < 1e-9);
  assert.ok(Math.abs(layout.xpHeight / layout.xpWidth - 12 / 256) < 1e-9);
});

test('la barra apoya por encima de la altura del cuerpo', () => {
  const layout = healthBarLayoutFor(2);
  assert.ok(layout.y > 2);
});
