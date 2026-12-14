import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Articuno (0144).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0144: PokemonAbilityKit<'0144'> = {
  moveset: ["golpeAla", "rayoHielo", "vientoGelido", "ventisca"],
  abilities: {
    "golpeAla": {
      id: "golpeAla",
      name: "Golpe Ala",
      type: "Flying",
      category: "physical",
      cooldown: 0.55,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        206,
        242,
        255
      ],
      description: "Golpe de ala de corto alcance. Ataque básico de Articuno.",
      animation: {
        cast: {
          clip: { name: "20400_attack01", hitAt: 0.222 }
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
        time: 0.18,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "air",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.2,
        halfAngle: 55
      },
      target: {
        enemy: {
          power: 51,
          status: [],
          knockback: 0.35,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "rayoHielo": {
      id: "rayoHielo",
      name: "Rayo Hielo",
      type: "Ice",
      category: "special",
      cooldown: 8,
      cooldownRepeat: false,
      color: [
        150,
        225,
        255
      ],
      description: "Haz de hielo de 9,5 u y 76 de potencia que congela parcialmente: ralentiza un 20 % durante 1,5 s.",
      animation: {
        windup: {
          clip: { name: "20461_rangeattack02_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "20450_rangeattack01", hitAt: 0.288 },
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
        time: 0.5,
        move: {
          speedRatio: 1
        }
      },
      impact: "ice",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.3, 0.5, 76, 0.35)
      },
      selfDamage: 0,
      shape: "beam",
      range: 9.5,
      radius: 0.26,
      beamStyle: "ice",
      target: {
        enemy: {
          power: 76,
          status: [
            {
              kind: "frozen",
              multiplier: 0.8,
              duration: 1.5
            }
          ],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "vientoGelido": {
      id: "vientoGelido",
      name: "Viento Gélido",
      type: "Ice",
      category: "special",
      cooldown: 9,
      cooldownRepeat: false,
      color: [
        130,
        210,
        245
      ],
      description: "Ráfaga helada de 2,8 u: 51 de potencia, 50 % en el borde y ralentización del 35 % durante 2,5 s.",
      animation: {
        cast: {
          clip: { name: "20450_rangeattack01", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.3,
        move: {
          speedRatio: 1
        },
        aim: false
      },
      active: {
        time: 0.5,
        move: {
          speedRatio: 1
        }
      },
      impact: "ice",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.3, 0.5, 51, 1)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.9
      },
      area: {
        kind: "circle",
        range: 4.5,
        radius: 2.8,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "ice",
      turnRate: 0,
      target: {
        enemy: {
          power: 51,
          status: [
            {
              kind: "frozen",
              multiplier: 0.65,
              duration: 2.5
            }
          ],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "ventisca": {
      id: "ventisca",
      name: "Ventisca",
      type: "Ice",
      category: "special",
      cooldown: 16,
      cooldownRepeat: false,
      color: [
        120,
        200,
        250
      ],
      description: "Definitiva: ventisca de 3,3 u que golpea una vez con 92 de potencia, 35 % en el borde y ralentización del 25 % durante 2 s.",
      animation: {
        cast: {
          clip: { name: "20461_rangeattack02_loop", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.75,
        move: {
          speedRatio: 0.35
        },
        aim: false
      },
      active: {
        time: 0.7,
        move: {
          speedRatio: 1
        }
      },
      impact: "ice",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.75, 0.7, 92, 0.35)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 1.1
      },
      area: {
        kind: "circle",
        range: 5.5,
        radius: 3.3,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "blizzard",
      turnRate: 0,
      target: {
        enemy: {
          power: 92,
          status: [
            {
              kind: "frozen",
              multiplier: 0.75,
              duration: 2
            }
          ],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    }
    }
};
