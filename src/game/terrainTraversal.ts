/**
 * Reglas de tránsito por el terreno según los tipos del Pokémon.
 *
 * Las comparten la colisión (`game.ts`), el hundimiento visual
 * (`sim/player.ts`, `sim/dash.ts`) y la navegación de los bots (`botNav.ts`).
 * Tenerlas en un único módulo evita que, por ejemplo, el agua profunda bloquee
 * a un Pokémon volador en una ruta y no en otra.
 */

import { CONFIG } from './config';
import type { TerrainId } from './terrain';

/**
 * ¿Puede el Pokémon atravesar celdas de agua profunda? Los de tipo Agua nadan
 * y los de tipo Volador la sobrevuelan; el resto la trata como un muro.
 */
export function canCrossDeepWater(types: readonly string[]): boolean {
  return types.includes('Water') || types.includes('Flying');
}

/**
 * Fracción de la altura visible que el terreno hunde al Pokémon. Los de tipo
 * Volador nunca se hunden: pasan por encima del agua y de la ciénaga.
 */
export function terrainSubmergeFraction(
  terrain: TerrainId,
  types: readonly string[]
): number {
  if (types.includes('Flying')) return 0;
  if (terrain === 'waterHigh') return CONFIG.player.submergeDeep;
  if (terrain === 'waterLow' || terrain === 'poison') {
    return CONFIG.player.submergeShallow;
  }
  return 0;
}
