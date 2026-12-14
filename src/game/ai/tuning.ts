/**
 * Ajustes de dificultad de la IA.
 *
 * Solo datos: las capas de decisión leen estos valores, no los modifican.
 * `BotDifficulty` sigue viviendo en `multiplayer` porque la configuran los
 * ajustes de partida.
 */

import type { BotDifficulty } from '../multiplayer';

export interface BotTuning {
  /** Tiempo que debe ver a un objetivo antes de atacarlo. */
  reaction: number;
  /** Cada cuánto reevalúa objetivo y habilidad. */
  decision: number;
  /**
   * Probabilidad de elegir una acción viable peor que la mejor puntuada. Un
   * experto falla poco, pero no tiene una evaluación perfecta.
   */
  decisionError: number;
  /** Error angular máximo para considerar que está encarado. */
  aimTolerance: number;
  /**
   * Error angular máximo de apuntado (radianes). Se mantiene estable durante
   * unos frames para que el bot no tiemble, pero le hace fallar tiros que con
   * puntería perfecta entrarían.
   */
  aimError: number;
  /** Multiplicador sobre el rango de visión de la especie. */
  visionFactor: number;
  /** Peso de las ventajas y desventajas de tipo al elegir objetivo. */
  matchupWeight: number;
  /** Vida por debajo de la cual huye. */
  retreatHp: number;
  /** Segundos que recuerda la última posición vista. */
  memory: number;
  /** Cuánto adelanta el disparo a un objetivo en movimiento (0-1). */
  lead: number;
  /** Probabilidad de usar el instinto común cuando toca. */
  commonChance: number;
  /** Cada cuánto recalcula la ruta. */
  pathInterval: number;
  /**
   * Distancia al núcleo del equipo a partir de la cual un bot que no está
   * combatiendo vuelve a reagruparse. Cuanto más alta la dificultad, más corta:
   * un experto se separa menos de sus aliados.
   */
  regroupLeash: number;
  /**
   * Radio del anillo de plazas alrededor del núcleo del equipo. Evita que los
   * bots se apilen en el mismo punto al reagruparse.
   */
  regroupSpacing: number;
  /** Peso de la atracción hacia el grupo al elegir un punto de patrulla. */
  regroupBias: number;
  /** Antelación con la que reacciona a un windup rival. */
  evadeWindow: number;
  /**
   * Probabilidad de reaccionar a un proyectil concreto que va a impactar. La
   * IA no es omnisciente: a veces no lo ve a tiempo o elige mal el momento de
   * apartarse, igual que un jugador. Se sortea una vez por lanzamiento y se
   * comparte entre el windup y las balas de la salva.
   */
  projectileEvadeChance: number;
  /** Cuánto prioriza a un rival que está preparando una habilidad. */
  punishBonus: number;
  /** Probabilidad de darse cuenta y castigar un windup rival. */
  punishChance: number;
  /** Error al estimar cuánto le queda al windup rival (segundos). */
  punishTimingError: number;
  /** Reacción media antes de intentar interrumpir un windup (segundos). */
  punishReaction: number;
}

/**
 * La dificultad se expresa sobre todo con predicción (`lead`), castigo de
 * windups, memoria, coordinación y evaluación de daño. Visión y reacción se
 * mantienen en rangos humanos: difícil y experto no ven más lejos que un
 * jugador ni reaccionan en milisegundos.
 */
export const TUNING: Record<BotDifficulty, BotTuning> = {
  easy: {
    reaction: 0.55,
    decision: 0.45,
    decisionError: 0.3,
    aimTolerance: 0.34,
    aimError: 0.2,
    visionFactor: 0.82,
    matchupWeight: 0.55,
    retreatHp: 0.22,
    memory: 2.2,
    lead: 0.1,
    commonChance: 0.35,
    pathInterval: 0.9,
    regroupLeash: 26,
    regroupSpacing: 2.6,
    regroupBias: 0.55,
    evadeWindow: 0.28,
    projectileEvadeChance: 0.3,
    punishBonus: 1.5,
    punishChance: 0.25,
    punishTimingError: 0.4,
    punishReaction: 0.24
  },
  normal: {
    reaction: 0.3,
    decision: 0.26,
    decisionError: 0.18,
    aimTolerance: 0.2,
    aimError: 0.1,
    visionFactor: 0.96,
    matchupWeight: 1,
    retreatHp: 0.3,
    memory: 3.6,
    lead: 0.65,
    commonChance: 0.65,
    pathInterval: 0.65,
    regroupLeash: 20,
    regroupSpacing: 3.3,
    regroupBias: 0.8,
    evadeWindow: 0.44,
    projectileEvadeChance: 0.5,
    punishBonus: 3,
    punishChance: 0.5,
    punishTimingError: 0.22,
    punishReaction: 0.15
  },
  hard: {
    reaction: 0.2,
    decision: 0.15,
    decisionError: 0.1,
    aimTolerance: 0.1,
    aimError: 0.05,
    visionFactor: 1,
    matchupWeight: 1.35,
    retreatHp: 0.36,
    memory: 5,
    lead: 0.95,
    commonChance: 0.9,
    pathInterval: 0.45,
    regroupLeash: 15,
    regroupSpacing: 4,
    regroupBias: 1.05,
    evadeWindow: 0.62,
    projectileEvadeChance: 0.66,
    punishBonus: 4.5,
    punishChance: 0.72,
    punishTimingError: 0.1,
    punishReaction: 0.08
  },
  expert: {
    reaction: 0.16,
    decision: 0.09,
    decisionError: 0.05,
    aimTolerance: 0.06,
    aimError: 0.025,
    visionFactor: 1,
    matchupWeight: 1.6,
    retreatHp: 0.4,
    memory: 6,
    lead: 0.98,
    commonChance: 1,
    pathInterval: 0.3,
    regroupLeash: 12,
    regroupSpacing: 4.6,
    regroupBias: 1.35,
    evadeWindow: 0.78,
    projectileEvadeChance: 0.8,
    punishBonus: 6,
    punishChance: 0.9,
    punishTimingError: 0.04,
    punishReaction: 0.03
  },
  /**
   * Punto de partida de la dificultad adaptativa. Sus valores no se usan tal
   * cual: cada bot clona este perfil y lo interpola entre `easy` y `expert`
   * según el nivel de los rivales y el marcador (ver `ai/adaptiveTuning.ts`).
   * La visión se mantiene en rango humano y no se adapta.
   */
  adaptive: {
    reaction: 0.36,
    decision: 0.27,
    decisionError: 0.18,
    aimTolerance: 0.2,
    aimError: 0.11,
    visionFactor: 1,
    matchupWeight: 1.08,
    retreatHp: 0.31,
    memory: 4.1,
    lead: 0.54,
    commonChance: 0.68,
    pathInterval: 0.6,
    regroupLeash: 18,
    regroupSpacing: 3.6,
    regroupBias: 0.85,
    evadeWindow: 0.53,
    projectileEvadeChance: 0.52,
    punishBonus: 3.8,
    punishChance: 0.58,
    punishTimingError: 0.22,
    punishReaction: 0.14
  }
};

/** Factor de visión que la dificultad aplica a su propio observador. */
export function botVisionFactor(difficulty: BotDifficulty): number {
  return TUNING[difficulty].visionFactor;
}
