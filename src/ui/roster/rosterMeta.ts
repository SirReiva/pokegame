import type { CommonAbilityId, DamageCategory } from '../../game/abilities';

/** Columnas del tablero compartido. Con 52 especies deja 4 filas exactas. */
export const ROSTER_COLUMNS = 13;

export const STAT_ORDER = [
  'hp',
  'attack',
  'defense',
  'spAttack',
  'spDefense',
  'speed'
] as const;

export const STAT_LABEL: Record<(typeof STAT_ORDER)[number], string> = {
  hp: 'PV',
  attack: 'Ata',
  defense: 'Def',
  spAttack: 'A. Esp',
  spDefense: 'D. Esp',
  speed: 'Vel'
};

export const CATEGORY_LABEL: Record<DamageCategory, string> = {
  physical: 'Físico',
  special: 'Especial',
  status: 'Estado'
};

/**
 * Icono y color de cada instinto. El glifo es texto para no depender de la
 * fuente de emojis del sistema; el color tiñe el chip de la tarjeta y del
 * tooltip.
 */
export const INSTINCT_META: Record<
  CommonAbilityId,
  { glyph: string; color: string }
> = {
  proteccion: { glyph: '◈', color: '#4b9cff' },
  impulso: { glyph: '»', color: '#ffd24a' },
  regeneracion: { glyph: '✚', color: '#5ed37a' },
  frenesi: { glyph: '⚡', color: '#ff5f63' }
};
