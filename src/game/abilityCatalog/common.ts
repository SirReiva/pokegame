import type { AbilityDef } from '../core/abilities/contract';

/**
 * Instintos comunes a todo el roster.
 *
 * No forman parte de ningún moveset: se eligen por jugador en el lobby y se
 * referencian con `CommonAbilityId`.
 */
export const COMMON_ABILITIES: Record<string, AbilityDef> = {
  "proteccion": {
    id: "proteccion",
    name: "Protección",
    type: "Normal",
    category: "status",
    cooldown: 8,
    cooldownRepeat: false,
    color: [
      220,
      240,
      255
    ],
    description: "Reduce un 60 % todo el daño recibido durante 2 s, ralentiza un 12 % y bloquea el uso de otras habilidades mientras está activo. El escudo esférico usa el color del Pokémon.",
    animation: [],
    startUp: {
      time: 0,
      move: {
        speedRatio: 0.35
      },
      aim: false
    },
    active: {
      time: 0.15,
      move: {
        speedRatio: 1
      }
    },
    impact: "hit",
    interruption: false,
    selfDamage: 0,
    preserveMomentum: true,
    shape: "self",
    radius: 1,
    target: {
      self: {
        shield: {
          duration: 2,
          reduction: 0.6,
          speedMultiplier: 0.88
        }
      }
    }
  },
  "impulso": {
    id: "impulso",
    name: "Impulso",
    type: "Normal",
    category: "physical",
    cooldown: 3,
    cooldownRepeat: false,
    color: [
      210,
      235,
      255
    ],
    description: "Dash corto de 2,2 u hacia delante. No hace daño y se detiene al chocar con enemigos o separadores.",
    animation: [],
    startUp: {
      time: 0,
      move: false,
      aim: false
    },
    active: {
      time: 0.2,
      move: {
        speedRatio: 1
      }
    },
    impact: "hit",
    interruption: false,
    selfDamage: 0,
    shape: "dash",
    range: 2.2,
    radius: 0.9,
    stopsOnEnemies: true,
    target: {
      enemy: {
        power: 0,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  }
};
