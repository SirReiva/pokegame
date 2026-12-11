/** Reglas comunes de las cargas de habilidad. */

/** Cargas que tiene una habilidad cuando no declara `charges`. */
export const DEFAULT_ABILITY_CHARGES = 1;

/**
 * Cargas máximas efectivas de una habilidad.
 *
 * El contrato usa `charges` opcional para no cambiar el catálogo existente:
 * cualquier habilidad sin el campo se comporta como antes, con una sola carga.
 */
export function abilityMaxCharges(
  def: { charges?: number } | null | undefined
): number {
  const value = def?.charges ?? DEFAULT_ABILITY_CHARGES;
  if (!Number.isFinite(value) || value < 1) return DEFAULT_ABILITY_CHARGES;
  return Math.floor(value);
}
