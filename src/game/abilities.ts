/**
 * Catálogo de habilidades y asignación por Pokémon.
 *
 * La fuente canónica es `abilityCatalog/`, dividida por forma y escrita con el
 * contrato nuevo (`core/abilities/contract.ts`). `ABILITY_DEFS` expone esas
 * definiciones y el motor las consume directamente.
 *
 * Para añadir una habilidad nueva usa `core/abilities/builder.ts` y añádela al
 * catálogo y a `MOVESETS`. Las formas disponibles son:
 *
 * - `melee`: cono/arco en la dirección en la que mira el Pokémon.
 * - `projectile`: proyectil que avanza en la dirección en la que mira.
 * - `beam`: haz instantáneo en la dirección en la que mira.
 * - `aoe`: área sobre el suelo, con círculos o cono.
 * - `dash`: desplazamiento en la dirección en la que mira.
 * - `self`: habilidad centrada en el lanzador.
 *
 * `target.enemy.power: 0` o `category: 'status'` convierten la habilidad en no
 * dañina; los efectos propios viven en `target.self`.
 *
 * `ABILITY_DEFS` es el catálogo canónico; el motor lo consume directamente.
 */

import type {
  AbilityDef
} from './core/abilities/contract';
import type { AbilitySlot } from './core/abilities/styles';

import { ABILITY_SPECS } from './abilityCatalog';

export type {
  AoeEvent,
  AoeMovement,
  AoePlayer,
  AoePrepareMovement
} from './core/abilities/aoe';
export type {
  AnimationCastMark,
  AnimationFit,
  AnimationFrameRef,
  AnimationScript,
  AnimationStep
} from './core/animationScript';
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
  HitEffect,
  MeleeAbilityDef,
  MeleeAbilityProps,
  ProjectileAbilityDef,
  ProjectileAbilityProps,
  RepeatCooldownSpec,
  SelfAbilityDef,
  SelfAbilityProps,
  SelfEffect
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

import type { CommonAbilityId } from './core/abilities/common';

export type { CommonAbilityId } from './core/abilities/common';

export const DEFAULT_COMMON_ABILITY: CommonAbilityId = 'proteccion';

/** Segundos oculto que exige Regeneración antes de empezar a curar. */
export const REGENERATION_DELAY_SECONDS = 2;

/** PV por segundo que recupera Regeneración mientras siga oculto. */
export const REGENERATION_HP_PER_SECOND = 5;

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
  {
    id: 'regeneracion',
    name: 'Regeneración',
    short: 'Regeneración',
    passive: true,
    cooldown: 0,
    description:
      'Tras 2 s oculto, recupera 5 PV/s mientras siga oculto. Se corta al perder HP, ser visto, atacar o usar una habilidad.'
  }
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
 * Habilidades comunes activas. `regeneracion` es pasiva y no tiene definición
 * de casteo; su lógica vive en el bucle de `Game`.
 */
export const COMMON_ABILITIES: Record<CommonAbilityId, AbilityDef | null> = {
  proteccion: ABILITY_DEFS['proteccion'] ?? null,
  impulso: ABILITY_DEFS['impulso'] ?? null,
  regeneracion: null
};

/**
 * Moveset por id de Pokédex: [básica, habilidad 1, habilidad 2, habilidad 3].
 * `null` deja el hueco vacío y el HUD lo muestra como «Sin asignar».
 */
export const MOVESETS: Record<
  string,
  [AbilityId | null, AbilityId | null, AbilityId | null, AbilityId | null]
> = {};

MOVESETS['0025'] = ['chispazo', 'ataqueRapido', 'impactrueno', 'rayo'];
MOVESETS['0100'] = ['chispa', 'rollout', 'ondaTrueno', 'explosion'];
MOVESETS['0094'] = ['lenguetazo', 'bolaSombra', 'bombaLodo', 'comeSuenos'];
MOVESETS['0001'] = ['latigoCepa', 'drenadoras', 'hojaAfilada', 'llueveHojas'];
MOVESETS['0004'] = ['ascuas', 'giroFuego', 'lanzallamas', 'anilloIgneo'];
MOVESETS['0007'] = ['pistolaAgua', 'acuaJet', 'rayoBurbuja', 'hidrobomba'];
MOVESETS['0448'] = [
  'garraMetal',
  'velocidadExtrema',
  'esferaAura',
  'combateCercano'
];
MOVESETS['0658'] = ['shurikenAgua', 'tajoUmbro', 'sombraVil', 'pulsoUmbro'];
MOVESETS['0144'] = ['golpeAla', 'rayoHielo', 'vientoGelido', 'ventisca'];
MOVESETS['0145'] = ['picoTaladro', 'ondaTrueno', 'descarga', 'trueno'];
MOVESETS['0146'] = [
  'ataqueAereo',
  'tajoAereo',
  'ondaIgnea',
  'ataqueCeleste'
];
MOVESETS['0150'] = [
  'telequinesis',
  'teletransporte',
  'psiquico',
  'psicoataque'
];
MOVESETS['0151'] = [
  'psicogolpe',
  'agilidad',
  'premonicion',
  'recuperacion'
];
MOVESETS['0123'] = ['golpeFuria', 'corteAereo', 'danzaEspada', 'tijeraX'];
MOVESETS['0232'] = ['cornada', 'giroRapido', 'rodada', 'gigaImpacto'];
MOVESETS['0248'] = ['triturar', 'avalancha', 'terremoto', 'rocaAfilada'];
MOVESETS['0095'] = ['atadura', 'lanzarrocas', 'excavar', 'fisura'];
MOVESETS['0383'] = ['cuchillada', 'terremoto', 'avalancha', 'filoAbismo'];
MOVESETS['0251'] = ['hojaMagica', 'rayoSolar', 'deseo', 'futuroSiniestro'];
MOVESETS['0249'] = ['ondaMental', 'marea', 'ciclon', 'aerochorro'];
MOVESETS['0250'] = [
  'golpeAlaHoOh',
  'pajaroOsado',
  'recuperacionHoOh',
  'fuegoSagrado'
];
MOVESETS['0130'] = ['acuaCola', 'cascada', 'triturarGyarados', 'dragoaliento'];
MOVESETS['0245'] = ['golpeCuerpo', 'chorroAgua', 'rayoHielo', 'frioPolar'];
MOVESETS['0382'] = ['rafagaMarina', 'remolinoMarino', 'aguasCurativas', 'pulsoPrimigenio'];
MOVESETS['0384'] = ['garraDraco', 'vueloDraco', 'furiaDraco', 'ascensoDraco'];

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
