import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Squirtle (0007).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0007: PokemonAbilityKit<'0007'> = {
  moveset: ["pistolaAgua", "refugio", "rayoBurbuja", "hidrobomba"],
  abilities: {
    "pistolaAgua": {
      id: "pistolaAgua",
      name: "Pistola Agua",
      type: "Water",
      category: "special",
      cooldown: 0.25,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        104,
        196,
        255
      ],
      description: "Chorro de agua de corto alcance. Básica de Agua de Squirtle.",
      animation: {
        cast: {
          clip: { name: "attack01", hitAt: 0.368 }
        }
      },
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
          speedRatio: 0.35
        }
      },
      impact: "water",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 1.9,
        halfAngle: 45
      },
      target: {
        enemy: {
          power: 65,
          status: [],
          knockback: 0.2,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "refugio": {
      id: "refugio",
      name: "Refugio",
      type: "Water",
      category: "status",
      cooldown: 9,
      cooldownRepeat: false,
      color: [
        96,
        176,
        255
      ],
      description: "Levanta un muro de agua curvado que bloquea las habilidades enemigas durante 4 s o hasta agotar su resistencia.",
      animation: {
        cast: {
          clip: { name: "rangeattack01", hitAt: 0.3 }
        }
      },
      startUp: {
        time: 0.3,
        move: {
          speedRatio: 0.35
        },
        aim: false
      },
      active: {
        time: 0.2,
        move: {
          speedRatio: 0.6
        }
      },
      impact: "water",
      interruption: false,
      selfDamage: 0,
      shape: "shield",
      shield: {
        amount: 140,
        duration: 4
      },
      position: {
        range: 1,
        angle: 210,
        radius: 1
      },
      followCaster: true
    },
    "rayoBurbuja": {
      id: "rayoBurbuja",
      name: "Rayo Burbuja",
      type: "Water",
      category: "special",
      cooldown: 2,
      cooldownRepeat: false,
      color: [
        104,
        196,
        255
      ],
      description: "Chorro de burbujas a presión que ralentiza un 30 % durante 2 s.",
      animation: {
        cast: {
          clip: { name: "rangeattack01", hitAt: 0.462 }
        }
      },
      startUp: {
        time: 0.2,
        move: {
          speedRatio: 0.35
        },
        aim: false
      },
      active: {
        time: 0.4,
        move: {
          speedRatio: 1,
        },
        aim: {
          maxAngle: 60,
          turnRate: 90
        }
      },
      impact: "water",
      interruption: false,
      selfDamage: 0,
      shape: "projectile",
      range: 10,
      volley: {
        count: 3,
        interval: 0.2,
        spreadDeg: 0
      },
      radius: 0.24,
      speed: 18,
      projectileStyle: "water",
      target: {
        enemy: {
          power: 88,
          status: [
            {
              kind: "frozen",
              multiplier: 0.7,
              duration: 2
            }
          ],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "hidrobomba": {
      id: "hidrobomba",
      name: "Hidrobomba",
      type: "Water",
      category: "special",
      cooldown: 8,
      cooldownRepeat: false,
      color: [
        88,
        168,
        255
      ],
      description: "Definitiva: chorro de agua a presión que atraviesa la línea de tiro.",
      animation: {
        windup: {
          clip: { name: "rangeattack02_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "rangeattack01", hitAt: 0.462 },
          fit: "trimEnd",
        },
      },
      startUp: {
        time: 0.3,
        move: {
          speedRatio: 0.35
        },
        aim: {
          maxAngle: 60,
          turnRate: 240
        }
      },
      active: {
        time: 0.6,
        move: {
          speedRatio: 1
        }
      },
      impact: "water",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.3, 0.6, 150, 0.35)
      },
      selfDamage: 0,
      shape: "beam",
      range: 8.5,
      radius: 0.273,
      beamStyle: "water",
      target: {
        enemy: {
          power: 150,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    }
    }
};
