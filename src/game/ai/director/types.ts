/**
 * Tipos de la capa de dirección de bots.
 *
 * El director no produce inputs: entrega una orden de equipo que `BotDecision`
 * usa para sesgar sus pesos. Sin orden, o con una caducada, el bot se comporta
 * exactamente como la IA de reglas.
 */

/** Postura macro que puede pedir el director. */
export type BotStance = 'engage' | 'hold' | 'retreat';

/** Orden vigente de un equipo. */
export interface BotOrder {
  stance: BotStance;
  /** Rival que conviene enfocar, o `null` si da igual. */
  focusSlot: number | null;
  /** 0 = prudente, 1 = agresivo. Escala el umbral de retirada. */
  aggression: number;
  /** Segundos de reloj monótono en los que se emitió. */
  issuedAt: number;
}

/** Efecto ya traducido que consume el controlador. */
export interface BotOrderBias {
  focusSlot: number | null;
  /** Puntos que se restan a la puntuación del rival enfocado. */
  focusBonus: number;
  /** Multiplicador del umbral de retirada (<1 = más agresivo). */
  retreatScale: number;
}

/** Sesgo neutro compartido: no altera ninguna decisión. */
export const NEUTRAL_BIAS: BotOrderBias = {
  focusSlot: null,
  focusBonus: 0,
  retreatScale: 1
};

/** Peso del foco del director; algo mayor que el foco de equipo normal. */
const FOCUS_BONUS = 5.5;
/** Escala de retirada para `aggression = 1`. */
const RETREAT_SCALE_AT_MAX_AGGRESSION = 0.6;
/** Escala de retirada para `aggression = 0`. */
const RETREAT_SCALE_AT_MIN_AGGRESSION = 1.45;

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0.5;
  return Math.min(1, Math.max(0, value));
}

/** Traduce una orden a los sesgos concretos que lee la IA. */
export function biasFromOrder(order: BotOrder): BotOrderBias {
  const base = clamp01(order.aggression);
  // La postura acota la agresividad: pedir retirada no puede acabar en una
  // carga y pedir combate no puede dejar al bot escondido.
  const aggression =
    order.stance === 'engage'
      ? Math.max(base, 0.6)
      : order.stance === 'retreat'
        ? Math.min(base, 0.35)
        : base;
  return {
    focusSlot: order.focusSlot,
    focusBonus: order.focusSlot === null ? 0 : FOCUS_BONUS,
    retreatScale:
      RETREAT_SCALE_AT_MIN_AGGRESSION -
      aggression *
        (RETREAT_SCALE_AT_MIN_AGGRESSION - RETREAT_SCALE_AT_MAX_AGGRESSION)
  };
}
