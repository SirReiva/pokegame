import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Team } from '../core/team.ts';
import { teamPokemonIds } from '../multiplayer.ts';

function player(slot: number, team: Team, pokemonId: string) {
  return { slot, team, pokemonId };
}

test('teamPokemonIds bloquea la evolución de una especie ya elegida', () => {
  const players = [player(1, 'red', '0215')];
  const taken = teamPokemonIds(players, 'red');
  assert.equal(taken.has('0215'), true);
  assert.equal(taken.has('0461'), true);
});

test('teamPokemonIds también bloquea la especie base desde su evolución', () => {
  const players = [player(1, 'red', '0461')];
  const taken = teamPokemonIds(players, 'red');
  assert.equal(taken.has('0461'), true);
  assert.equal(taken.has('0215'), true);
});

test('teamPokemonIds no bloquea especies de otros equipos', () => {
  const players = [player(1, 'red', '0215'), player(2, 'blue', '0001')];
  const blue = teamPokemonIds(players, 'blue');
  assert.equal(blue.has('0001'), true);
  assert.equal(blue.has('0215'), false);
});

test('teamPokemonIds ignora la plaza indicada', () => {
  const players = [player(1, 'red', '0215')];
  assert.equal(teamPokemonIds(players, 'red', 1).size, 0);
});

test('teamPokemonIds mantiene las especies sin evolución como estaban', () => {
  const players = [player(1, 'red', '0001')];
  assert.deepEqual([...teamPokemonIds(players, 'red')], ['0001']);
});

test('teamPokemonIds bloquea una especie repetida sin evolución', () => {
  const players = [player(1, 'red', '0001'), player(2, 'red', '0001')];
  assert.deepEqual([...teamPokemonIds(players, 'red')], ['0001']);
});
