/**
 * Contrato de texto del director: resumen compacto de la partida, esquema de
 * salida y validación de la respuesta.
 *
 * Es puro a propósito: se puede probar sin navegador ni modelo.
 */

import type { Team } from '../../core/team';
import type { GameModeId } from '../../modes';
import type { BotOrder, BotStance } from './types';

/** Combatiente visible para el director. */
export interface DirectorActor {
  slot: number;
  pokemon: string;
  x: number;
  z: number;
  /** Vida normalizada 0-1. */
  hp: number;
}

/** Reglas del modo que condicionan la orden. */
export interface DirectorMode {
  id: GameModeId;
  name: string;
  /** Unidad del marcador (`KO`, `PTS`). */
  scoreUnit: string;
  /** Marcador que da la victoria, o `null` si no hay tope. */
  scoreTarget: number | null;
  /** Segundos restantes, o `null` si el modo no tiene límite. */
  timeRemaining: number | null;
}

/** Zona de control, cuando el modo tiene una. */
export interface DirectorObjective {
  x: number;
  z: number;
  radius: number;
  owner: Team | null;
  contested: boolean;
}

export interface DirectorTeam {
  team: Team;
  score: number;
  allies: DirectorActor[];
  /** Solo los rivales que este equipo ve en el paso actual. */
  enemies: DirectorActor[];
}

export interface DirectorSnapshot {
  elapsedSeconds: number;
  mode: DirectorMode;
  objective: DirectorObjective | null;
  teams: DirectorTeam[];
}

/** Mensaje de sistema: fija el rol y el vocabulario cerrado. */
export const DIRECTOR_SYSTEM_PROMPT = `Eres el director táctico de los bots de un team deathmatch Pokémon en 3D.
Recibes un resumen JSON con el modo de juego, el marcador, la zona objetivo y,
por cada equipo, sus bots vivos y los rivales que ese equipo ve. Debes devolver
una orden por equipo.

Modos:
- "tdm": gana el primer equipo que alcanza el objetivo de KOs. Prioriza pelear,
  rematar y no regalar bajas.
- "koth": gana el primero que alcanza el objetivo de puntos manteniendo la zona
  en solitario. Prioriza disputar la zona y echármela de encima; perseguir
  rivales lejos de ella solo regala puntos.

Reglas:
- "engage": buscar pelea y presionar.
- "hold": mantener la posición y disputar el objetivo.
- "retreat": replegarse para curarse o reagruparse.
- "focusSlot" es el slot de un rival visible de ese equipo, o se omite.
- "aggression" va de 0 (prudente) a 1 (agresivo).
- Usa el marcador, el objetivo y el tiempo restante para decidir.
- No inventes equipos ni slots que no aparezcan en el resumen.
- Responde solo con el JSON que pide el esquema.`;

/** Esquema de salida estructurada de la Prompt API. */
export const DIRECTOR_SCHEMA = {
  type: 'object',
  properties: {
    orders: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          team: {
            type: 'string',
            enum: ['red', 'blue', 'yellow', 'green']
          },
          stance: {
            type: 'string',
            enum: ['engage', 'hold', 'retreat']
          },
          focusSlot: { type: 'integer' },
          aggression: { type: 'number' }
        },
        required: ['team', 'stance', 'aggression']
      }
    }
  },
  required: ['orders']
} as const;

function round(value: number): number {
  return Math.round(value * 10) / 10;
}

/** Texto de usuario con el estado de la partida en el formato más corto útil. */
export function buildDirectorPrompt(snapshot: DirectorSnapshot): string {
  const compact = {
    elapsed: Math.round(snapshot.elapsedSeconds),
    mode: {
      id: snapshot.mode.id,
      name: snapshot.mode.name,
      unit: snapshot.mode.scoreUnit,
      target: snapshot.mode.scoreTarget,
      timeLeft: snapshot.mode.timeRemaining
    },
    objective: snapshot.objective
      ? {
          x: round(snapshot.objective.x),
          z: round(snapshot.objective.z),
          r: round(snapshot.objective.radius),
          owner: snapshot.objective.owner,
          contested: snapshot.objective.contested
        }
      : null,
    teams: snapshot.teams.map((team) => ({
      team: team.team,
      score: team.score,
      allies: team.allies.map(compactActor),
      enemies: team.enemies.map(compactActor)
    }))
  };
  return `Estado de la partida:\n${JSON.stringify(compact)}\n\nDevuelve las órdenes de los equipos.`;
}

function compactActor(actor: DirectorActor): [number, string, number, number, number] {
  return [
    actor.slot,
    actor.pokemon,
    round(actor.x),
    round(actor.z),
    Math.round(actor.hp * 100) / 100
  ];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

const STANCES: readonly BotStance[] = ['engage', 'hold', 'retreat'];

/**
 * Convierte la respuesta del modelo en órdenes seguras. Cualquier campo
 * inválido se descarta: el juego nunca debe romperse por una alucinación.
 */
export function parseDirectorOrders(
  raw: string,
  snapshot: DirectorSnapshot,
  issuedAt: number
): Map<Team, BotOrder> {
  const result = new Map<Team, BotOrder>();
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return result;
  }
  if (!isRecord(parsed) || !Array.isArray(parsed.orders)) return result;

  const teams = new Map<Team, Set<number>>();
  for (const entry of snapshot.teams) {
    teams.set(entry.team, new Set(entry.enemies.map((enemy) => enemy.slot)));
  }

  for (const candidate of parsed.orders) {
    if (!isRecord(candidate)) continue;
    const team = candidate.team;
    if (typeof team !== 'string' || !teams.has(team as Team)) continue;
    const stance = candidate.stance;
    if (typeof stance !== 'string' || !STANCES.includes(stance as BotStance)) {
      continue;
    }
    const rawAggression = candidate.aggression;
    const aggression =
      typeof rawAggression === 'number' && Number.isFinite(rawAggression)
        ? Math.min(1, Math.max(0, rawAggression))
        : 0.5;
    const focus =
      typeof candidate.focusSlot === 'number' &&
      Number.isInteger(candidate.focusSlot) &&
      teams.get(team as Team)?.has(candidate.focusSlot)
        ? candidate.focusSlot
        : null;

    result.set(team as Team, {
      stance: stance as BotStance,
      focusSlot: focus,
      aggression,
      issuedAt
    });
  }
  return result;
}
