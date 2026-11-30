/**
 * Reagrupación de los bots alrededor del núcleo de su equipo.
 *
 * Cuando un bot no está combatiendo no debe quedar disperso por el mapa: tiende
 * a volver con sus aliados. El ancla es la **mediana por eje** de las posiciones
 * vivas, no la media, para que un aliado que se aleja no arrastre al resto.
 *
 * Cada bot recibe una plaza en un anillo alrededor del ancla. Así el equipo se
 * reagrupa sin apilarse en el mismo punto: cuanta más dificultad, mayor es el
 * anillo (`BotTuning.regroupSpacing`) y menor la distancia que tolera antes de
 * volver (`BotTuning.regroupLeash`).
 */

import type { MatchPlayerState } from '../matchState';
import type { Vec2 } from './math';

/** Vuelta completa del anillo de plazas. */
const TAU = Math.PI * 2;

/** Núcleo del equipo y número de aliados vivos que lo forman. */
export interface SquadAnchor extends Vec2 {
  /** Aliados vivos, incluido el propio bot. */
  count: number;
}

/**
 * Mediana por eje de los aliados vivos, incluido `self`. Devuelve `null` si no
 * hay al menos dos aliados: con uno solo no hay nada que reagrupar.
 */
export function squadAnchor(
  self: MatchPlayerState,
  players: readonly MatchPlayerState[]
): SquadAnchor | null {
  const xs: number[] = [];
  const zs: number[] = [];
  for (const player of players) {
    if (!player.alive || player.team !== self.team) continue;
    xs.push(player.x);
    zs.push(player.z);
  }
  if (xs.length < 2) return null;

  xs.sort((a, b) => a - b);
  zs.sort((a, b) => a - b);
  const upper = xs.length >> 1;
  const lower = (xs.length - 1) >> 1;
  return {
    x: (xs[lower] + xs[upper]) * 0.5,
    z: (zs[lower] + zs[upper]) * 0.5,
    count: xs.length
  };
}

/**
 * Puesto del bot dentro de la formación: cuántos aliados vivos tienen un slot
 * menor. No se usa el slot absoluto porque dos plazas del equipo pueden estar
 * muy separadas y dejaría huecos en el anillo.
 */
export function squadRank(
  self: MatchPlayerState,
  players: readonly MatchPlayerState[]
): number {
  let rank = 0;
  for (const player of players) {
    if (!player.alive || player.team !== self.team) continue;
    if (player.slot < self.slot) rank++;
  }
  return rank;
}

/**
 * Plaza del bot alrededor del ancla. Las plazas se reparten en ángulos
 * uniformes para que el anillo quede centrado en el núcleo y ningún bot caiga
 * encima de otro. Con dos o tres aliados el radio se reduce un poco para que la
 * formación no quede demasiado abierta.
 */
export function squadSlot(
  anchor: SquadAnchor,
  rank: number,
  spacing: number
): Vec2 {
  const count = Math.max(2, anchor.count);
  const radius =
    Math.max(0.5, spacing) *
    (anchor.count <= 2 ? 0.75 : anchor.count === 3 ? 0.85 : 1);
  const angle = ((rank % count) / count) * TAU;
  return {
    x: anchor.x + Math.cos(angle) * radius,
    z: anchor.z + Math.sin(angle) * radius
  };
}
