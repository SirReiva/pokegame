import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Ho-Oh (0250).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0250: PokemonAbilityKit<'0250'> = {
  moveset: ["golpeAlaHoOh", "pajaroOsado", "recuperacionHoOh", "fuegoSagrado"],
  abilities: {
    "golpeAlaHoOh": {
      id: "golpeAlaHoOh",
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
        255,
        196,
        96
      ],
      description: "Golpe de ala dorado de corto alcance. Ataque básico de Ho-Oh.",
      animation: {
        cast: {
          clip: { name: "20400_attack01", hitAt: 0.556 }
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
    "pajaroOsado": {
      id: "pajaroOsado",
      name: "Pájaro Osado",
      type: "Flying",
      category: "physical",
      cooldown: 6,
      cooldownRepeat: false,
      color: [
        255,
        176,
        76
      ],
      description: "Se eleva 0,4 s y se lanza 6 u en picado: 92 de potencia, empuja 1,2 u y le cuesta el 12 % de su vida máxima. Entrada y escape.",
      animation: {
        windup: {
          clip: { name: "20461_rangeattack02_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "20400_attack01" },
          fit: "stretch",
          hold: true,
        },
      },
      startUp: {
        time: 0.4,
        move: false,
        aim: false
      },
      active: {
        time: 0.35,
        move: {
          speedRatio: 1
        }
      },
      impact: "air",
      interruption: false,
      selfDamage: 0.12,
      shape: "dash",
      range: 6,
      radius: 1,
      target: {
        enemy: {
          power: 92,
          status: [],
          knockback: 1.2,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "recuperacionHoOh": {
      id: "recuperacionHoOh",
      name: "Recuperación",
      type: "Fire",
      category: "special",
      cooldown: 14,
      cooldownRepeat: false,
      color: [
        255,
        196,
        96
      ],
      description: "Se concentra 0,75 s entre llamas doradas: recupera el 30 % de su vida máxima y el 15 % de la de sus aliados en 3,2 u. Si el daño acumulado agota su armadura durante la concentración, se cancela.",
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
        time: 0.65,
        move: {
          speedRatio: 1
        }
      },
      impact: "hit",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.75, 0.65, 0, 0.35)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.75
      },
      area: {
        kind: "circle",
        range: 0,
        radius: 3.2,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "recovery",
      turnRate: 0,
      target: {
        ally: {
          heal: {
            fraction: 0.15
          }
        },
        self: {
          heal: {
            fraction: 0.3
          }
        }
      }
    },
    "fuegoSagrado": {
      id: "fuegoSagrado",
      name: "Fuego Sagrado",
      type: "Fire",
      category: "physical",
      cooldown: 3,
      cooldownRepeat: false,
      color: [
        255,
        168,
        56
      ],
      description: "Definitiva: exhala un cono de fuego sagrado de 25° desde 1 u por delante de Ho-Oh. Avanza 7,5 u y permanece 1,5 s: hace 46 de daño por segundo (69 en total) y ralentiza un 35 % durante 1,5 s a quien siga dentro. Mientras dura, el eje del cono gira progresivamente hacia tu apuntado, hasta 15° a cada lado del lanzamiento.",
      animation: {
        windup: {
          clip: { name: "20461_rangeattack02_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "20450_rangeattack01", hitAt: 0.415 },
          fit: "trimEnd",
        },
      },
      startUp: {
        time: 0.4,
        move: {
          speedRatio: 0.25
        },
        aim: {
          maxAngle: 15,
          turnRate: 60
        }
      },
      active: {
        time: 1.5,
        move: {
          speedRatio: 0.25
        },
        aim: {
          maxAngle: 15,
          turnRate: 60
        }
      },
      impact: "fire",
      interruption: {
        phase: "entire",
        armor: castStartupArmor(0.4, 1.5, 46, 0.25)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "overtime-global",
        duration: 1.5,
        tickInterval: 0.5
      },
      area: {
        kind: "cone",
        range: 7.5,
        halfAngle: 12.5,
        followCaster: true
      },
      aoeStyle: "sacredFlame",
      target: {
        enemy: {
          power: 46,
          status: [
            {
              kind: "frozen",
              multiplier: 0.65,
              duration: 1.5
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
