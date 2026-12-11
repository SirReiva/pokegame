/**
 * Catálogo de habilidades y asignación por Pokémon.
 *
 * La fuente canónica es `abilityCatalog/`, con un archivo por Pokémon y sus
 * cuatro habilidades. Cuando dos especies comparten una habilidad pero necesitan
 * tiempos o `hitAt` distintos, se duplica con un id propio en el archivo de la
 * segunda especie. El contrato vive en `core/abilities/contract.ts`;
 * `ABILITY_DEFS` expone las definiciones agregadas y el motor las consume
 * directamente.
 *
 * Para añadir una habilidad nueva usa `core/abilities/builder.ts` y añádela al
 * archivo del Pokémon y a su `moveset`. Las formas disponibles son:
 *
 * - `melee`: cono/arco en la dirección en la que mira el Pokémon.
 * - `projectile`: proyectil que avanza en la dirección en la que mira.
 * - `beam`: haz instantáneo en la dirección en la que mira.
 * - `aoe`: área sobre el suelo, con círculos o cono.
 * - `dash`: desplazamiento en la dirección en la que mira.
 * - `self`: habilidad centrada en el lanzador.
 * - `shield`: arco de barrera que bloquea habilidades enemigas.
 *
 * `target.enemy.power: 0` o `category: 'status'` convierten la habilidad en no
 * dañina; los efectos propios viven en `target.self`.
 *
 * `charges` es opcional en todas las formas (por defecto, 1). Cada uso consume
 * una carga y el cooldown recupera una hasta ese máximo.
 *
 * `ABILITY_DEFS` es el catálogo canónico; el motor lo consume directamente.
 */

import type {
  AbilityDef
} from './core/abilities/contract';
import type { AbilitySlot } from './core/abilities/styles';

import { ABILITY_SPECS, MOVESETS } from './abilityCatalog';

export {
  DEFAULT_ABILITY_CHARGES,
  abilityMaxCharges
} from './core/abilities/charges';

export type { InterruptSource } from './core/abilities/interruption';

export type {
  AoeEvent,
  AoeMovement,
  AoePlayer,
  AoePrepareMovement
} from './core/abilities/aoe';
export type {
  AbilityClip,
  AnimationFit
} from './core/animationScript';
export type {
  AbilityAnimation,
  AbilityMontage,
  ActiveSection,
  ClipSection,
  LoopTailSection,
  PhasedMontage,
  WholeCastMontage
} from './core/abilityMontage';
export type {
  AbilityBotProfile,
  AbilityDef,
  AbilityExtra,
  AbilityTargets,
  AllyEffect,
  AnyAbilityDef,
  AoeAbilityDef,
  AoeAbilityProps,
  AoeCircleSpec,
  AoeTick,
  BeamAbilityDef,
  BeamAbilityProps,
  CommonAbilityProps,
  DashAbilityDef,
  DashAbilityProps,
  GrappleAbilityDef,
  GrappleAbilityProps,
  GrappleInterruption,
  GrappleMode,
  GrappleSelfAnchor,
  GrappleTargetAnchor,
  HitEffect,
  MeleeAbilityDef,
  MeleeAbilityProps,
  ProjectileAbilityDef,
  ProjectileAbilityProps,
  RepeatCooldownSpec,
  SelfAbilityDef,
  SelfAbilityProps,
  SelfEffect,
  ShieldAbilityDef,
  ShieldAbilityProps
} from './core/abilities/contract';
export type {
  AbilityFallenAlly,
  AbilityHitInput,
  AbilityHitOptions,
  AbilityResolve,
  AbilityResolveContext,
  AbilityTarget,
  HealOnHitToken
} from './core/abilities/resolve';
export type { BuffSpec, HealSpec, StatusKind, StatusSpec } from './core/abilities/specs';
export type { PokemonType } from './core/typeChart';
export type {
  AbilityShape,
  AbilitySlot,
  AoeDamageMode,
  AoeShape,
  AoeStyle,
  BeamStyle,
  BuffStat,
  DamageCategory,
  GrappleStyle,
  ImpactStyle,
  ProjectileStyle
} from './core/abilities/styles';

export const ABILITY_SLOTS: AbilitySlot[] = ['basic', 'skill1', 'skill2', 'skill3'];

export const ABILITY_SLOT_LABEL: Record<AbilitySlot, string> = {
  basic: 'Básica',
  skill1: 'Habilidad 1',
  skill2: 'Habilidad 2',
  skill3: 'Habilidad 3'
};

export type AbilityId = string;

/** Tiempo total de ocupación del lanzador (casteo completo). */
export function abilityTotalTime(def: AbilityDef): number {
  return def.startUp.time + def.active.time;
}

/**
 * Catálogo de habilidades. Se irá rellenando una a una.
 *
 * Pikachu usa Placaje como básica cuerpo a cuerpo, Ataque Rápido para entrar
 * o salir, Rayo como haz de daño y Impactrueno como proyectil de presión. Los
 * números se pueden ajustar sin tocar el motor: solo afectan a esta definición.
 */
export const ABILITY_DEFS: Record<AbilityId, AbilityDef> = ABILITY_SPECS;

/* ------------------------------------------------------------------------- */
/* Instintos comunes                                                         */
/* ------------------------------------------------------------------------- */

import type { CommonAbilityId, PassiveId } from './core/abilities/common';
import { PASSIVES } from './core/abilities/passives';

export type { CommonAbilityId, PassiveId } from './core/abilities/common';
export {
  PASSIVES,
  isPassiveCommonAbility,
  passiveDefOf,
  passiveIdOf,
  REGENERATION_DELAY_SECONDS,
  REGENERATION_HP_PER_SECOND
} from './core/abilities/passives';

export const DEFAULT_COMMON_ABILITY: CommonAbilityId = 'proteccion';

export interface CommonAbilityOption {
  id: CommonAbilityId;
  name: string;
  /** Nombre corto para el HUD. */
  short: string;
  /** `true` si no ocupa tecla y se resuelve solo. */
  passive: boolean;
  /** Cooldown para el HUD; 0 en pasivas. */
  cooldown: number;
  description: string;
}

/** Opción de roster de una pasiva; nombre y descripción viven en `PASSIVES`. */
function passiveOption(id: PassiveId): CommonAbilityOption {
  const def = PASSIVES[id];
  return {
    id,
    name: def.name,
    short: def.short,
    passive: true,
    cooldown: 0,
    description: def.description
  };
}

export const COMMON_ABILITY_OPTIONS: readonly CommonAbilityOption[] = [
  {
    id: 'proteccion',
    name: 'Protección',
    short: 'Protección',
    passive: false,
    cooldown: 8,
    description:
      'Reduce un 60 % todo el daño recibido durante 2 s, ralentiza un 12 % y te impide usar otras habilidades mientras está activo. Genera un escudo esférico del color del Pokémon.'
  },
  {
    id: 'impulso',
    name: 'Impulso',
    short: 'Impulso',
    passive: false,
    cooldown: 3,
    description:
      'Dash corto de 2,2 u hacia delante. Se detiene en enemigos y separadores.'
  },
  passiveOption('regeneracion'),
  passiveOption('frenesi')
];

export function commonAbilityOption(
  id: CommonAbilityId
): CommonAbilityOption | null {
  return COMMON_ABILITY_OPTIONS.find((option) => option.id === id) ?? null;
}

export function isCommonAbilityId(value: string): value is CommonAbilityId {
  return COMMON_ABILITY_OPTIONS.some((option) => option.id === value);
}

/**
 * Habilidades comunes activas. Las pasivas (`regeneracion`, `frenesi`) no
 * tienen definición de casteo; su lógica vive en `sim/passives.ts`.
 */
export const COMMON_ABILITIES: Record<CommonAbilityId, AbilityDef | null> = {
  proteccion: ABILITY_DEFS['proteccion'] ?? null,
  impulso: ABILITY_DEFS['impulso'] ?? null,
  regeneracion: null,
  frenesi: null
};

/**
 * Moveset por id de Pokédex: [básica, habilidad 1, habilidad 2, habilidad 3].
 * `null` deja el hueco vacío y el HUD lo muestra como «Sin asignar».
 *
 * Vive en el archivo de cada Pokémon (`abilityCatalog/<id>.ts`) y este módulo
 * solo lo reexporta para el resto del motor.
 */
export { MOVESETS };

export function abilityForSlot(
  pokemonId: string,
  slotIndex: number
): AbilityDef | null {
  const moveset = MOVESETS[pokemonId];
  const id = moveset?.[slotIndex] ?? null;
  return id ? (ABILITY_DEFS[id] ?? null) : null;
}

/**
 * ¿El Pokémon tiene al menos una habilidad realmente definida en su moveset?
 * Los que todavía no tienen movimientos asignados no se pueden elegir en el
 * carrusel del roster.
 */
export function hasAssignedAbilities(pokemonId: string): boolean {
  const moveset = MOVESETS[pokemonId];
  if (!moveset) return false;
  return moveset.some((id) => id !== null && ABILITY_DEFS[id] !== undefined);
}
