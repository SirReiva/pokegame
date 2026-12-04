/**
 * Parche de estadísticas/velocidad/hurtbox/habilidades para los arneses de
 * balance. Vive en `scripts/` para que lo compartan el runner secuencial y el
 * paralelo con Piscina.
 *
 * No modifica archivos: muta las tablas en memoria del proceso o worker.
 */

import {
  ABILITY_DEFS,
  MOVESETS,
  type AbilityId,
  type AbilityTargets,
  type AnyAbilityDef
} from '../src/game/abilities';
import { POKEDEX_STATS, type BaseStats } from '../src/game/pokedex';
import { POKEMON_HIT_RADIUS, POKEMON_SPEEDS } from '../src/game/roster';

export type StatKey = keyof BaseStats;

export interface AbilityPatch {
  power?: number;
  cooldown?: number;
  healSelf?: number;
  range?: number;
  radius?: number;
  halfAngle?: number;
  startup?: number;
  active?: number;
  recovery?: number;
  repeatCooldown?: { step?: number; max?: number; resetAfter?: number };
}

export interface TeamsPatch {
  stats?: {
    global?: Partial<Record<StatKey, number>>;
    species?: Record<string, Partial<Record<StatKey, number>>>;
    absolute?: Record<string, Partial<BaseStats>>;
  };
  speed?: Record<string, number>;
  hitRadius?: Record<string, number>;
  abilities?: Record<string, AbilityPatch>;
  /** Sustituye el moveset completo de una especie (4 slots). */
  movesets?: Record<string, Array<AbilityId | null>>;
}

let appliedKey: string | null = null;

function targetsOf(ability: AnyAbilityDef): AbilityTargets | undefined {
  return (ability as { target?: AbilityTargets }).target;
}

function applyPower(ability: AnyAbilityDef, power: number): void {
  const targets = targetsOf(ability);
  if (targets?.enemy) {
    targets.enemy.power = power;
    return;
  }
  if (targets?.self) {
    targets.self.heal = { fraction: power };
  }
}

function applyHeal(ability: AnyAbilityDef, fraction: number): void {
  const self = targetsOf(ability)?.self;
  if (self) self.heal = { fraction };
}

function applyRange(ability: AnyAbilityDef, range: number): void {
  switch (ability.shape) {
    case 'melee':
      ability.area.range = range;
      break;
    case 'aoe':
      // En el cono el alcance de colocación es siempre 0; el tamaño es `radius`.
      if (ability.area.kind === 'circle') ability.area.range = range;
      break;
    case 'self':
      break;
    case 'shield':
      ability.position.range = range;
      break;
    default:
      ability.range = range;
  }
}

function applyRadius(ability: AnyAbilityDef, radius: number): void {
  switch (ability.shape) {
    case 'aoe':
      if (ability.area.kind === 'cone') ability.area.range = radius;
      else ability.area.radius = radius;
      break;
    case 'melee':
      break;
    case 'shield':
      ability.position.radius = radius;
      break;
    default:
      ability.radius = radius;
  }
}

function applyHalfAngle(ability: AnyAbilityDef, halfAngle: number): void {
  if (ability.shape === 'melee') {
    ability.area.halfAngle = halfAngle;
  } else if (ability.shape === 'aoe' && ability.area.kind === 'cone') {
    ability.area.halfAngle = halfAngle;
  } else if (ability.shape === 'shield') {
    ability.position.angle = halfAngle * 2;
  }
}

/**
 * Aplica el parche una sola vez por proceso/worker. Piscina reutiliza workers,
 * así que sin esta guarda los multiplicadores se acumularían.
 */
export function applyTeamsPatch(patch: TeamsPatch | null): string[] {
  if (!patch) return [];
  const key = JSON.stringify(patch);
  if (appliedKey === key) return [];
  if (appliedKey !== null) {
    throw new Error('Este proceso ya aplicó otro parche; usa un pool nuevo');
  }
  appliedKey = key;

  const changed: string[] = [];
  const global = patch.stats?.global ?? {};
  for (const id of Object.keys(POKEDEX_STATS)) {
    const original = POKEDEX_STATS[id];
    const species = patch.stats?.species?.[id] ?? {};
    const next: BaseStats = {
      hp: Math.round(original.hp * (global.hp ?? 1) * (species.hp ?? 1)),
      attack: Math.round(original.attack * (global.attack ?? 1) * (species.attack ?? 1)),
      defense: Math.round(original.defense * (global.defense ?? 1) * (species.defense ?? 1)),
      spAttack: Math.round(
        original.spAttack * (global.spAttack ?? 1) * (species.spAttack ?? 1)
      ),
      spDefense: Math.round(
        original.spDefense * (global.spDefense ?? 1) * (species.spDefense ?? 1)
      ),
      speed: original.speed
    };
    Object.assign(next, patch.stats?.absolute?.[id] ?? {});
    if (JSON.stringify(next) !== JSON.stringify(original)) changed.push(`stat:${id}`);
    POKEDEX_STATS[id] = next;
  }

  for (const [id, value] of Object.entries(patch.speed ?? {})) {
    if (POKEMON_SPEEDS[id] !== undefined) {
      POKEMON_SPEEDS[id] = value;
      changed.push(`speed:${id}`);
    }
  }
  for (const [id, value] of Object.entries(patch.hitRadius ?? {})) {
    if (POKEMON_HIT_RADIUS[id] !== undefined) {
      POKEMON_HIT_RADIUS[id] = value;
      changed.push(`hit:${id}`);
    }
  }

  for (const [id, fields] of Object.entries(patch.abilities ?? {})) {
    const ability = ABILITY_DEFS[id];
    if (!ability) {
      console.warn(`Habilidad desconocida: ${id}`);
      continue;
    }
    let touched = false;
    if (fields.power !== undefined) {
      applyPower(ability, fields.power);
      touched = true;
    }
    if (fields.cooldown !== undefined) {
      ability.cooldown = fields.cooldown;
      touched = true;
    }
    if (fields.healSelf !== undefined) {
      applyHeal(ability, fields.healSelf);
      touched = true;
    }
    if (fields.range !== undefined) {
      applyRange(ability, fields.range);
      touched = true;
    }
    if (fields.radius !== undefined) {
      applyRadius(ability, fields.radius);
      touched = true;
    }
    if (fields.halfAngle !== undefined) {
      applyHalfAngle(ability, fields.halfAngle);
      touched = true;
    }
    if (fields.startup !== undefined) {
      ability.startUp.time = fields.startup;
      touched = true;
    }
    if (fields.active !== undefined) {
      ability.active.time = fields.active;
      touched = true;
    }
    if (fields.recovery !== undefined) {
      // El contrato nuevo absorbe la recuperación en `active`.
      ability.active.time += fields.recovery;
      touched = true;
    }
    if (fields.repeatCooldown) {
      ability.cooldownRepeat = {
        ...(ability.cooldownRepeat === false
          ? { step: 0, max: 0, resetAfter: 0 }
          : ability.cooldownRepeat),
        ...fields.repeatCooldown
      };
      touched = true;
    }
    if (touched) changed.push(`ability:${id}`);
  }

  for (const [id, moves] of Object.entries(patch.movesets ?? {})) {
    if (moves.length !== 4) {
      throw new Error(`El moveset de ${id} debe tener 4 slots`);
    }
    MOVESETS[id] = moves as [
      AbilityId | null,
      AbilityId | null,
      AbilityId | null,
      AbilityId | null
    ];
    changed.push(`moveset:${id}`);
  }

  return changed;
}

/** Solo para tests: olvida la guarda de aplicación. */
export function resetTeamsPatchGuard(): void {
  appliedKey = null;
}
