import type { AbilityDef } from '../core/abilities/contract';


export const SELF_1: Record<string, AbilityDef> = {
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
      move: false,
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
  "danzaEspada": {
    id: "danzaEspada",
    name: "Danza Espada",
    type: "Normal",
    category: "status",
    cooldown: 12,
    cooldownRepeat: false,
    color: [
      170,
      210,
      60
    ],
    description: "Danza de filos que aumenta un 35 % su ataque durante 4,5 s. Prepárala antes de entrar al combate.",
    animation: [
      {
        clip: "charge",
        frames: {
          from: "first",
          to: "beforeHit"
        },
        at: "start",
        until: "effect",
        fit: "trimStart"
      },
      {
        clip: "charge",
        frames: {
          from: "hit",
          to: "last"
        },
        at: "effect",
        until: "end",
        fit: "trimEnd"
      }
    ],
    startUp: {
      time: 0.45,
      move: false,
      aim: false
    },
    active: {
      time: 0.6,
      move: {
        speedRatio: 1
      }
    },
    impact: "hit",
    interruption: false,
    selfDamage: 0,
    shape: "self",
    radius: 1.2,
    target: {
      self: {
        buffs: [
          {
            stat: "attack",
            multiplier: 1.35,
            duration: 4.5
          }
        ]
      }
    }
  },
};
