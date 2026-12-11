/**
 * Fuentes de golpe que pueden cortar un casteo.
 *
 * No describe el tipo elemental ni la forma de la habilidad: describe cómo
 * llega el impacto. Un `hit` es un golpe con control (melee, proyectil, haz o
 * área de un solo golpe); un `tick` es un golpe periódico de un área
 * persistente, que por defecto no controla.
 */
export type InterruptSource = 'hit' | 'tick';

/** Fuentes que un casteo ignora salvo que declare `ignoreSources`. */
export const DEFAULT_IGNORED_INTERRUPT_SOURCES: readonly InterruptSource[] = [
  'tick'
];

export interface InterruptionSpec {
  /**
   * Fuentes que este casteo decide ignorar por completo: no cuentan como
   * intento de interrupción ni consumen armadura, aunque el golpe sea de
   * control o letal.
   */
  ignoreSources?: readonly InterruptSource[];
}

/**
 * `true` si el casteo ignora esa fuente. Sin declaración explícita se ignoran
 * los ticks de área, que es el comportamiento histórico.
 */
export function ignoresInterruptSource(
  interruption: false | InterruptionSpec | undefined,
  source: InterruptSource
): boolean {
  const ignored =
    interruption === false || interruption === undefined
      ? DEFAULT_IGNORED_INTERRUPT_SOURCES
      : interruption.ignoreSources ?? DEFAULT_IGNORED_INTERRUPT_SOURCES;
  return ignored.includes(source);
}
