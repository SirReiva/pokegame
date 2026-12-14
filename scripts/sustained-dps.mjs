/**
 * DPS sostenido real por Pokémon simulando la rotación completa.
 *
 * `generate-damage-matrix.mjs` calcula una cota superior sumando daño/cooldown.
 * Este script añade el coste real de la rotación:
 *  - bloqueo de casteo (`startUp + active`, sin recovery),
 *  - rampa de `cooldownRepeat` de las básicas,
 *  - cargas y recarga secuencial,
 *  - orden de uso de las habilidades.
 *
 * Uso:
 *   node scripts/sustained-dps.mjs [segundos] [política]
 *
 * Políticas:
 *   greedy     usa la habilidad disponible con más daño por cooldown efectivo
 *   castdps    usa la habilidad disponible con más daño por segundo de casteo
 *   damage     usa la habilidad disponible con más daño por lanzamiento
 *   bestorder  prueba las 24 prioridades fijas y se queda con la mejor
 *
 * Por defecto: 300 s medidos tras 60 s de calentamiento y política `greedy`.
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createServer } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const horizon = Number(process.argv[2] ?? 300);
const policy = process.argv[3] ?? 'greedy';
const WARMUP = 60;
const EPS = 1e-9;

const server = await createServer({
  root,
  configFile: false,
  logLevel: 'error',
  server: { middlewareMode: true, hmr: false },
  appType: 'custom'
});

try {
  const { MOVESETS, abilityForSlot } = await server.ssrLoadModule(
    '/src/game/abilities.ts'
  );
  const { baseStatsFor, combatStatsFor } = await server.ssrLoadModule(
    '/src/game/pokedex.ts'
  );
  const { computeDamage } = await server.ssrLoadModule('/src/game/combat.ts');

  const manifest = JSON.parse(
    readFileSync(join(root, 'public/data/pokemon.json'), 'utf8')
  );
  const roster = manifest.pokemon.map((entry) => ({
    ...entry,
    stats: combatStatsFor(baseStatsFor(entry.id))
  }));
  const byId = new Map(roster.map((entry) => [entry.id, entry]));

  const NEUTRAL_TARGET = {
    id: 'neutral',
    name: 'Objetivo neutro',
    types: [],
    stats: {
      hp: 100,
      attack: 100,
      defense: 100,
      spAttack: 100,
      spDefense: 100,
      speed: 100
    }
  };
  const RANDOM_FACTOR = 0.925;
  const SLOT_NAMES = ['Básica', 'Habilidad 1', 'Habilidad 2', 'Definitiva'];

  const powerOf = (def) => def.target?.enemy?.power ?? 0;

  const aoeTiming = (def) => {
    if (def.shape !== 'aoe' || def.tick.mode === 'once') return null;
    const duration = def.tick.duration;
    const interval = Math.max(0.05, Math.min(def.tick.tickInterval, duration));
    return { duration, interval };
  };

  function expectedHit(attacker, defender, def, power, flatBonus = 2) {
    if (power <= 0 || def.category === 'status') return 0;
    return computeDamage({
      moveType: def.type,
      category: def.category,
      power,
      attacker: attacker.stats,
      defender: defender.stats,
      attackerTypes: attacker.types,
      defenderTypes: defender.types,
      flatBonus,
      randomFactor: RANDOM_FACTOR
    }).damage;
  }

  function expectedCast(attacker, defender, def) {
    if (powerOf(def) <= 0 || def.category === 'status') return 0;
    const timing = aoeTiming(def);
    if (timing) {
      const { duration, interval } = timing;
      const ticks = Math.ceil(duration / interval);
      const perTick = powerOf(def) * interval;
      return (
        expectedHit(attacker, defender, def, perTick, 2) +
        (ticks - 1) * expectedHit(attacker, defender, def, perTick, 0)
      );
    }
    return expectedHit(attacker, defender, def, powerOf(def));
  }

  function makeState(id) {
    const attacker = byId.get(id);
    return [0, 1, 2, 3].map((slot) => {
      const def = abilityForSlot(id, slot);
      if (!def) return null;
      const maxCharges = Math.max(1, Math.floor(def.charges ?? 1));
      return {
        slot,
        def,
        damage: expectedCast(attacker, NEUTRAL_TARGET, def),
        castTime: def.startUp.time + def.active.time,
        baseCooldown: def.cooldown,
        maxCharges,
        charges: maxCharges,
        recharge: 0,
        rechargeTotal: 0
      };
    });
  }

  function effectiveCooldown(state, slot, repeat, now) {
    const entry = state[slot];
    const spec = entry.def.cooldownRepeat;
    if (!spec || spec.step <= 0 || spec.max <= 0) return entry.baseCooldown;
    const continues =
      repeat.id === entry.def.id && now - repeat.at <= spec.resetAfter + EPS;
    const count = continues ? repeat.count + 1 : 0;
    return entry.baseCooldown * (1 + Math.min(count * spec.step, spec.max));
  }

  function advanceRecharges(state, dt) {
    if (dt <= 0) return;
    for (const entry of state) {
      if (!entry || entry.recharge <= 0) continue;
      entry.recharge -= dt;
      while (entry.recharge <= EPS) {
        entry.charges = Math.min(entry.maxCharges, entry.charges + 1);
        if (entry.charges < entry.maxCharges) {
          entry.recharge += entry.rechargeTotal || entry.baseCooldown;
        } else {
          entry.recharge = 0;
          entry.rechargeTotal = 0;
          break;
        }
      }
    }
  }

  function nextRecharge(state) {
    let next = Infinity;
    for (const entry of state) {
      if (entry && entry.recharge > 0) next = Math.min(next, entry.recharge);
    }
    return next;
  }

  function score(state, slot, repeat, now, mode) {
    const entry = state[slot];
    switch (mode) {
      case 'castdps':
        return entry.damage / Math.max(0.01, entry.castTime);
      case 'damage':
        return entry.damage;
      case 'greedy':
      default:
        return (
          entry.damage /
          Math.max(0.05, effectiveCooldown(state, slot, repeat, now))
        );
    }
  }

  function choose(state, repeat, now, mode) {
    const available = [];
    for (let slot = 0; slot < state.length; slot++) {
      const entry = state[slot];
      if (entry && entry.damage > 0 && entry.charges > 0) {
        available.push(slot);
      }
    }
    if (available.length <= 1) return available[0] ?? -1;
    if (Array.isArray(mode)) {
      for (const slot of mode) {
        if (available.includes(slot)) return slot;
      }
      return available[0];
    }
    let best = available[0];
    let bestScore = -Infinity;
    for (const slot of available) {
      const value = score(state, slot, repeat, now, mode);
      if (value > bestScore + EPS) {
        best = slot;
        bestScore = value;
      }
    }
    return best;
  }

  function cast(state, slot, repeat, now) {
    const entry = state[slot];
    const spec = entry.def.cooldownRepeat;
    let cooldown = entry.baseCooldown;
    if (spec && spec.step > 0 && spec.max > 0) {
      const continues =
        repeat.id === entry.def.id && now - repeat.at <= spec.resetAfter + EPS;
      const count = continues ? repeat.count + 1 : 0;
      cooldown = entry.baseCooldown * (1 + Math.min(count * spec.step, spec.max));
      repeat.id = entry.def.id;
      repeat.count = count;
      repeat.at = now;
    } else {
      repeat.id = null;
      repeat.count = 0;
      repeat.at = -Infinity;
    }

    entry.charges -= 1;
    if (entry.charges < entry.maxCharges && entry.recharge <= EPS) {
      entry.recharge = cooldown;
      entry.rechargeTotal = cooldown;
    }
    return entry;
  }

  function simulate(id, mode) {
    const state = makeState(id);
    const repeat = { id: null, count: 0, at: -Infinity };
    let now = 0;
    let busyUntil = 0;
    let damage = 0;
    let measured = 0;
    let casts = 0;
    const end = horizon + WARMUP;

    const measure = (from, to) => {
      measured += Math.max(0, Math.min(to, end) - Math.max(from, WARMUP));
    };

    while (now < end) {
      if (busyUntil > now + EPS) {
        const wait = nextRecharge(state);
        const next = Math.min(
          busyUntil,
          Number.isFinite(wait) ? now + wait : Infinity,
          end
        );
        advanceRecharges(state, next - now);
        measure(now, next);
        now = next;
        continue;
      }

      const slot = choose(state, repeat, now, mode);
      if (slot < 0) {
        const wait = nextRecharge(state);
        if (!Number.isFinite(wait) || wait <= 0) break;
        const next = Math.min(now + wait, end);
        advanceRecharges(state, next - now);
        measure(now, next);
        now = next;
        continue;
      }

      const entry = cast(state, slot, repeat, now);
      if (now >= WARMUP) {
        damage += entry.damage;
        casts += 1;
      }
      busyUntil = now + entry.castTime;
      if (entry.castTime <= EPS) {
        advanceRecharges(state, 1e-6);
        now += 1e-6;
      }
    }

    return { dps: measured > 0 ? damage / measured : 0, damage, casts };
  }

  function permutations(values) {
    if (values.length <= 1) return [values];
    const out = [];
    for (let i = 0; i < values.length; i++) {
      const rest = [...values.slice(0, i), ...values.slice(i + 1)];
      for (const tail of permutations(rest)) out.push([values[i], ...tail]);
    }
    return out;
  }

  function bestOrder(id) {
    let best = null;
    for (const order of permutations([0, 1, 2, 3])) {
      const result = simulate(id, order);
      if (!best || result.dps > best.dps + EPS) {
        best = { ...result, order };
      }
    }
    return best;
  }

  const attackerIds = Object.keys(MOVESETS).filter((id) =>
    [0, 1, 2, 3].some((slot) => abilityForSlot(id, slot))
  );

  const rows = attackerIds.map((id) => {
    const name = byId.get(id)?.name ?? id;
    const state = makeState(id);
    const theoretical = state.reduce(
      (sum, entry) =>
        sum +
        (entry && entry.damage > 0
          ? entry.damage / Math.max(0.05, entry.baseCooldown)
          : 0),
      0
    );
    const result = policy === 'bestorder' ? bestOrder(id) : simulate(id, policy);
    return { id, name, theoretical, ...result };
  });
  rows.sort((a, b) => b.dps - a.dps);

  console.log(
    `Política: ${policy} · ${horizon}s medidos tras ${WARMUP}s de calentamiento`
  );
  console.log('');
  console.log(
    '| # | Pokémon | DPS teórico | DPS simulado | Sim./Teórico | Casteos | Rotación |'
  );
  console.log('| ---: | --- | ---: | ---: | ---: | ---: | --- |');
  rows.forEach((row, index) => {
    const ratio =
      row.theoretical > 0 ? (row.dps / row.theoretical) * 100 : 0;
    const rotation = row.order
      ? row.order.map((slot) => SLOT_NAMES[slot]).join(' > ')
      : 'greedy';
    console.log(
      `| ${index + 1} | ${row.name} | ${fmt(row.theoretical)} | ${fmt(row.dps)} | ${fmt(ratio)} % | ${row.casts} | ${rotation} |`
    );
  });
} finally {
  await server.close();
}

function fmt(value) {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded)
    ? String(rounded)
    : rounded.toFixed(1).replace('.', ',');
}
