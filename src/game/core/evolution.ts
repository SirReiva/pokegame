/**
 * Evolución de especie dentro de la partida.
 *
 * Una evolución no reinicia la partida: el Pokémon cambia de especie, stats,
 * tipos y moveset en el sitio. Solo se permite a partir de un nivel de XP y
 * mientras el jugador está oculto (ningún rival lo ve), para que la
 * transformación no sea una ventaja gratuita en mitad de un intercambio.
 *
 * Como el resto de tablas de balance (`roster.ts`, `pokedex.ts`, `vision.ts`),
 * vive fuera del manifiesto y del catálogo de habilidades.
 */

export interface EvolutionDef {
  /** Especie evolucionada a la que se transforma. */
  to: string;
  /**
   * Nivel mínimo de XP para poder evolucionar. El nivel se calcula con
   * `levelFromXp` (1-10); un valor de 5 equivale a «nivel > 4».
   */
  minLevel: number;
}

export const EVOLUTIONS: Readonly<Record<string, EvolutionDef>> = {
  // Sneasel -> Weavile: a partir del nivel 5 (más de 4).
  '0215': { to: '0461', minLevel: 5 }
};

/** Evolución de una especie, o `null` si no evoluciona. */
export function evolutionFor(pokemonId: string): EvolutionDef | null {
  return EVOLUTIONS[pokemonId] ?? null;
}

/** Especie evolucionada de `pokemonId`, o `null` si no evoluciona. */
export function evolutionTargetId(pokemonId: string): string | null {
  return EVOLUTIONS[pokemonId]?.to ?? null;
}

/**
 * Especie base de la línea evolutiva: la primera etapa. Recorre las evoluciones
 * hacia atrás para devolver la raíz también en cadenas de varias etapas.
 */
export function evolutionBaseId(pokemonId: string): string {
  let current = pokemonId;
  const visited = new Set([current]);
  for (;;) {
    const parent = Object.entries(EVOLUTIONS).find(
      ([, evolution]) => evolution.to === current
    )?.[0];
    if (!parent || visited.has(parent)) break;
    visited.add(parent);
    current = parent;
  }
  return current;
}

/**
 * Todas las especies de la línea evolutiva de `pokemonId`, incluida ella.
 *
 * Las reglas que tratan la evolución como la misma especie (por ejemplo, los
 * duplicados de un equipo) usan esta lista: Sneasel y Weavile no pueden
 * compartir bando. Incluye las ramas, así que una base con varias evoluciones
 * bloquea todas ellas.
 */
export function evolutionLine(pokemonId: string): string[] {
  const base = evolutionBaseId(pokemonId);
  const line = new Set([base]);
  let grew = true;
  while (grew) {
    grew = false;
    for (const [from, evolution] of Object.entries(EVOLUTIONS)) {
      if (line.has(from) && !line.has(evolution.to)) {
        line.add(evolution.to);
        grew = true;
      }
    }
  }
  return [...line];
}

/** `true` si el nivel alcanza el mínimo de la evolución de esa especie. */
export function evolutionLevelReached(
  pokemonId: string,
  level: number
): boolean {
  const evolution = EVOLUTIONS[pokemonId];
  return evolution !== undefined && level >= evolution.minLevel;
}

/**
 * Estado de evolución listo para el HUD.
 *
 * `hidden` significa que ningún rival ve al jugador (el mismo criterio que el
 * indicador «Oculto» del HUD). `ready` reúne los dos requisitos que puede
 * mostrar la interfaz: nivel suficiente y estar oculto. Las comprobaciones
 * transitorias de combate (casteo, dash, aturdimiento) las aplica el motor al
 * ejecutar la evolución.
 */
export interface EvolutionStatus {
  /** Especie evolucionada que se obtendría. */
  targetId: string;
  /** Nivel mínimo de XP exigido. */
  minLevel: number;
  /** Nivel actual del jugador. */
  level: number;
  /** `true` si ya se alcanzó el nivel mínimo. */
  levelMet: boolean;
  /** `true` si ningún rival lo ve ahora mismo. */
  hidden: boolean;
  /** `true` si se puede evolucionar en este instante desde el HUD. */
  ready: boolean;
}

export function evolutionStatus(
  pokemonId: string,
  level: number,
  hidden: boolean
): EvolutionStatus | null {
  const evolution = EVOLUTIONS[pokemonId];
  if (!evolution) return null;
  const levelMet = level >= evolution.minLevel;
  return {
    targetId: evolution.to,
    minLevel: evolution.minLevel,
    level,
    levelMet,
    hidden,
    ready: levelMet && hidden
  };
}
