import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Mew (0151).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0151: PokemonAbilityKit<'0151'> = {
  moveset: ["psicogolpe", "agilidad", "premonicion", "recuperacion"],
  abilities: {
    "psicogolpe": {
      id: "psicogolpe",
      name: "Golpe Psíquico",
      type: "Psychic",
      category: "special",
      cooldown: 0.3,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        255,
        150,
        220
      ],
      description: "Onda psíquica de corto alcance y cadencia alta. Ataque básico de Mew.",
      animation: {
        cast: {
          clip: { name: "20400_attack01", hitAt: 0.538 }
        }
      },
      startUp: {
        time: 0.1,
        move: {
          speedRatio: 0.35
        },
        aim: false
      },
      active: {
        time: 0.16,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "psychic",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.1,
        halfAngle: 55
      },
      target: {
        enemy: {
          power: 45,
          status: [],
          knockback: 0.5,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "agilidad": {
      id: "agilidad",
      name: "Agilidad",
      type: "Psychic",
      category: "physical",
      cooldown: 8,
      cooldownRepeat: false,
      color: [
        255,
        176,
        232
      ],
      description: "Se impulsa 4,4 u hacia delante y gana un 30 % de velocidad durante 3 s.",
      animation: {
        active: {
          clip: { name: "20410_attack02" },
          fit: "stretch",
          hold: true,
        },
      },
      startUp: {
        time: 0,
        move: false,
        aim: false
      },
      active: {
        time: 0.26,
        move: {
          speedRatio: 1
        }
      },
      impact: "psychic",
      interruption: false,
      selfDamage: 0,
      shape: "dash",
      range: 4.4,
      radius: 0.85,
      target: {
        enemy: {
          power: 0,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        },
        self: {
          buffs: [
            {
              stat: "speed",
              multiplier: 1.3,
              duration: 3
            }
          ]
        }
      }
    },
    "premonicion": {
      id: "premonicion",
      name: "Premonición",
      type: "Psychic",
      category: "special",
      cooldown: 10,
      cooldownRepeat: false,
      color: [
        250,
        128,
        222
      ],
      description: "Marca un punto a 6 u: tras 0,9 s cae una explosión de 2,4 u que ralentiza un 30 % durante 2 s. Hace el 100 % en el centro y el 50 % en el borde.",
      animation: [],
      startUp: {
        time: 0.9,
        move: {
          speedRatio: 1
        },
        aim: false
      },
      active: {
        time: 0.55,
        move: {
          speedRatio: 1
        }
      },
      impact: "psychic",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.9, 0.55, 80, 1)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.8
      },
      area: {
        kind: "circle",
        range: 6,
        radius: 2.4,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "psychic",
      turnRate: 0,
      target: {
        enemy: {
          power: 80,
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
    "recuperacion": {
      id: "recuperacion",
      name: "Recuperación",
      type: "Psychic",
      category: "special",
      cooldown: 14,
      cooldownRepeat: false,
      color: [
        255,
        170,
        230
      ],
      description: "Se concentra 0,75 s y libera una onda curativa de 3,2 u: recupera el 27 % de su vida máxima y el 20 % de la de sus aliados en el área. Si el daño acumulado agota su armadura durante la concentración, se cancela.",
      animation: {
        cast: {
          clip: { name: "20410_attack02", hitAt: 0.417 }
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
        time: 0.75,
        move: {
          speedRatio: 1
        }
      },
      impact: "hit",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.75, 0.75, 0, 0.35)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "overtime-target",
        tickInterval: 0.5,
        duration: 3
      },
      area: {
        kind: "circle",
        range: 0,
        radius: 3.2,
        circles: [],
        circleFx: "each",
        followCaster: true
      },
      aoeStyle: "recovery",
      turnRate: 0,
      target: {
        ally: {
          heal: {
            amount: 10,
          }
        },
        self: {
          heal: {
            amount: 10,
          }
        }
      }
    }
    }
};
