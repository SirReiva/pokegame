import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BotOrderBoard, ORDER_TTL_SECONDS } from '../director/board.ts';
import {
  directorAvailability,
  prepareDirectorModel
} from '../director/chromeModel.ts';
import {
  buildDirectorPrompt,
  parseDirectorOrders,
  type DirectorSnapshot
} from '../director/prompt.ts';
import { biasFromOrder, NEUTRAL_BIAS } from '../director/types.ts';

function snapshot(): DirectorSnapshot {
  return {
    elapsedSeconds: 42.4,
    mode: {
      id: 'koth',
      name: 'Rey de la colina',
      scoreUnit: 'PTS',
      scoreTarget: 100,
      timeRemaining: 128
    },
    objective: {
      x: 1.24,
      z: -3.16,
      radius: 6,
      owner: 'red',
      contested: false
    },
    teams: [
      {
        team: 'red',
        score: 3,
        allies: [
          { slot: 1, pokemon: 'pikachu', x: 0, z: 0, hp: 1 },
          { slot: 2, pokemon: 'mew', x: 1, z: 1, hp: 0.5 }
        ],
        enemies: [{ slot: 5, pokemon: 'gengar', x: 8, z: 8, hp: 0.7 }]
      },
      {
        team: 'blue',
        score: 1,
        allies: [{ slot: 5, pokemon: 'gengar', x: 8, z: 8, hp: 0.7 }],
        enemies: []
      }
    ]
  };
}

test('sin orden el sesgo es neutro', () => {
  const board = new BotOrderBoard();
  assert.deepEqual(board.biasFor('red', 100), NEUTRAL_BIAS);
});

test('la agresividad baja el umbral de retirada y la postura lo acota', () => {
  const cautious = biasFromOrder({
    stance: 'hold',
    focusSlot: null,
    aggression: 0,
    issuedAt: 0
  });
  const aggressive = biasFromOrder({
    stance: 'hold',
    focusSlot: null,
    aggression: 1,
    issuedAt: 0
  });
  assert.ok(cautious.retreatScale > aggressive.retreatScale);

  const retreatOrder = biasFromOrder({
    stance: 'retreat',
    focusSlot: null,
    aggression: 1,
    issuedAt: 0
  });
  const engageOrder = biasFromOrder({
    stance: 'engage',
    focusSlot: null,
    aggression: 0,
    issuedAt: 0
  });
  assert.ok(retreatOrder.retreatScale > engageOrder.retreatScale);
});

test('el foco solo suma cuando hay un slot elegido', () => {
  const focused = biasFromOrder({
    stance: 'engage',
    focusSlot: 5,
    aggression: 0.8,
    issuedAt: 0
  });
  const free = biasFromOrder({
    stance: 'engage',
    focusSlot: null,
    aggression: 0.8,
    issuedAt: 0
  });
  assert.equal(focused.focusSlot, 5);
  assert.ok(focused.focusBonus > 0);
  assert.equal(free.focusBonus, 0);
});

test('la pizarra separa equipos y caduca las órdenes viejas', () => {
  const board = new BotOrderBoard();
  board.set('red', {
    stance: 'engage',
    focusSlot: 5,
    aggression: 1,
    issuedAt: 10
  });

  assert.equal(board.biasFor('red', 10 + ORDER_TTL_SECONDS).focusSlot, 5);
  assert.equal(board.biasFor('blue', 10).focusSlot, null);
  assert.deepEqual(
    board.biasFor('red', 11 + ORDER_TTL_SECONDS),
    NEUTRAL_BIAS
  );

  board.clear();
  assert.deepEqual(board.biasFor('red', 10), NEUTRAL_BIAS);
});

test('el parser acepta órdenes válidas y normaliza los campos', () => {
  const orders = parseDirectorOrders(
    JSON.stringify({
      orders: [
        {
          team: 'red',
          stance: 'engage',
          focusSlot: 5,
          aggression: 1.7
        },
        { team: 'blue', stance: 'retreat', aggression: -2 }
      ]
    }),
    snapshot(),
    99
  );

  assert.equal(orders.get('red')?.stance, 'engage');
  assert.equal(orders.get('red')?.focusSlot, 5);
  assert.equal(orders.get('red')?.aggression, 1);
  assert.equal(orders.get('red')?.issuedAt, 99);
  assert.equal(orders.get('blue')?.aggression, 0);
  assert.equal(orders.get('blue')?.focusSlot, null);
});

test('el parser descarta equipos, posturas, focos y JSON inválidos', () => {
  const base = snapshot();
  assert.equal(
    parseDirectorOrders('no es json', base, 0).size,
    0
  );
  assert.equal(
    parseDirectorOrders(
      JSON.stringify({ orders: [{ team: 'green', stance: 'engage', aggression: 0.5 }] }),
      base,
      0
    ).size,
    0
  );
  assert.equal(
    parseDirectorOrders(
      JSON.stringify({ orders: [{ team: 'red', stance: 'dance', aggression: 0.5 }] }),
      base,
      0
    ).size,
    0
  );

  // El 2 es un aliado del rojo: no es un foco válido.
  const orders = parseDirectorOrders(
    JSON.stringify({
      orders: [{ team: 'red', stance: 'hold', focusSlot: 2, aggression: 0.5 }]
    }),
    base,
    0
  );
  assert.equal(orders.get('red')?.focusSlot, null);
});

test('el prompt resume el modo, el objetivo y el marcador', () => {
  const prompt = buildDirectorPrompt(snapshot());
  assert.match(prompt, /"team":"red"/);
  assert.match(
    prompt,
    /"mode":\{"id":"koth","name":"Rey de la colina","unit":"PTS","target":100,"timeLeft":128\}/
  );
  assert.match(
    prompt,
    /"objective":\{"x":1\.2,"z":-3\.2,"r":6,"owner":"red","contested":false\}/
  );
  assert.match(prompt, /"elapsed":42/);
});

test('sin LanguageModel el director queda no disponible', async () => {
  // Node no expone la Prompt API: este es el camino de Firefox, Safari y
  // WebView2, y el que deben tomar los bots para seguir con reglas.
  assert.equal(await directorAvailability(), 'unavailable');
  assert.equal(await prepareDirectorModel(), 'unavailable');
});
