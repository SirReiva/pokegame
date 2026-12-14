import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Celebi (0251).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0251: PokemonAbilityKit<'0251'> = {
  moveset: ["hojaMagica", "rayoSolar", "deseo", "futuroSiniestro"],
  abilities: {
    "hojaMagica": {
      id: "hojaMagica",
      name: "Hoja Mágica",
      type: "Grass",
      category: "special",
      cooldown: 0.7,
      cooldownRepeat: false,
      color: [
        143,
        208,
        90
      ],
      description: "Proyectil de hojas guiadas. 45 de potencia y 8 u de alcance. Ataque básico de Celebi.",
      animation: {
        cast: {
          clip: { name: "ba21_tokusyu01", hitAt: 0.308 }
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
        time: 0.3,
        move: {
          speedRatio: 1
        }
      },
      impact: "grass",
      interruption: false,
      selfDamage: 0,
      shape: "projectile",
      range: 8,
      radius: 0.26,
      speed: 14,
      projectileStyle: "grass",
      target: {
        enemy: {
          power: 52,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        },
        ally: {
          heal: {
            amount: 25
          }
        }
      }
    },
    "rayoSolar": {
      id: "rayoSolar",
      name: "Rayo Solar",
      type: "Grass",
      category: "special",
      cooldown: 7,
      cooldownRepeat: false,
      color: [
        150,
        224,
        96
      ],
      description: "Se carga 0,55 s con la luz del sol y dispara un haz de 9,5 u que atraviesa a todos los rivales en línea. 105 de potencia.",
      animation: {
        windup: {
          clip: { name: "ba21_tokusyu02" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "ba21_tokusyu01", hitAt: 0.308 },
          fit: "trimEnd",
        },
      },
      startUp: {
        time: 0.55,
        move: {
          speedRatio: 0.35
        },
        aim: {
          maxAngle: 60,
          turnRate: 240
        }
      },
      active: {
        time: 0.55,
        move: {
          speedRatio: 1
        }
      },
      impact: "grass",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.55, 0.55, 105, 0.35)
      },
      selfDamage: 0,
      shape: "beam",
      range: 9.5,
      radius: 0.312,
      beamStyle: "grass",
      target: {
        enemy: {
          power: 105,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "deseo": {
      id: "deseo",
      name: "Deseo",
      type: "Psychic",
      category: "special",
      cooldown: 11,
      cooldownRepeat: false,
      color: [
        156,
        224,
        112
      ],
      description: "Pide un deseo: se concentra 1,05 s y libera una onda de 3,6 u que revive con el 50 % de su vida máxima a los aliados caídos cuyos marcadores estén dentro del área. Si el daño acumulado agota su armadura durante la concentración, se cancela.",
      animation: {
        windup: {
          clip: { name: "ba21_tokusyu02" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "ba20_buturi01", hitAt: 0.241 },
          fit: "trimEnd",
        },
      },
      startUp: {
        time: 1.05,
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
        armor: castStartupArmor(1.05, 0.65, 0, 0.35)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.8
      },
      area: {
        kind: "circle",
        range: 0,
        radius: 3.6,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "recovery",
      turnRate: 0,
      target: {
        ally: {
          revive: 0.5
        }
      }
    },
    "futuroSiniestro": {
      id: "futuroSiniestro",
      name: "Futuro Siniestro",
      type: "Psychic",
      category: "special",
      cooldown: 13,
      cooldownRepeat: false,
      color: [
        190,
        140,
        255
      ],
      description: "Definitiva: marca un punto a 5,5 u y, tras 0,85 s, cae una explosión psíquica de 2,8 u. 125 de potencia, el 100 % en el centro y el 35 % en el borde, y ralentiza un 35 % durante 2 s.",
      animation: {
        cast: {
          clip: { name: "ba21_tokusyu02", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.85,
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
      impact: "psychic",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.85, 0.7, 125, 0.35)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.9
      },
      area: {
        kind: "circle",
        range: 5.5,
        radius: 2.8,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "psychic",
      turnRate: 0,
      target: {
        enemy: {
          power: 125,
          status: [
            {
              kind: "frozen",
              multiplier: 0.65,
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
