import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Gyarados (0130).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0130: PokemonAbilityKit<'0130'> = {
  moveset: ["acuaCola", "cascada", "triturarGyarados", "dragoaliento"],
  abilities: {
    "acuaCola": {
      id: "acuaCola",
      name: "Acua Cola",
      type: "Water",
      category: "physical",
      cooldown: 0.7,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        76,
        143,
        214
      ],
      description: "Barrido amplio de su cola envuelta en agua. Golpe básico de Gyarados; alcanza a varios rivales en cono y los empuja.",
      animation: {
        cast: {
          clip: { name: "attack01 [set1]", hitAt: 0.478 }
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
        time: 0.22,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "water",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.5,
        halfAngle: 60
      },
      target: {
        enemy: {
          power: 55,
          status: [],
          knockback: 0.55,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "cascada": {
      id: "cascada",
      name: "Cascada",
      type: "Water",
      category: "physical",
      cooldown: 5.5,
      cooldownRepeat: false,
      color: [
        76,
        143,
        214
      ],
      description: "Se enrosca y se lanza 4,6 u con una estela de agua, arrollando a quien encuentre. Su herramienta para entrar o salir.",
      animation: {
        windup: {
          clip: { name: "rangeattack02_loop [set1]" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "attack01 [set1]" },
          fit: "stretch",
          hold: true,
        },
      },
      startUp: {
        time: 0.2,
        move: false,
        aim: false
      },
      active: {
        time: 0.3,
        move: {
          speedRatio: 1
        }
      },
      impact: "water",
      interruption: false,
      selfDamage: 0,
      shape: "dash",
      range: 4.6,
      radius: 0.9,
      target: {
        enemy: {
          power: 70,
          status: [],
          knockback: 0.9,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "triturarGyarados": {
      id: "triturarGyarados",
      name: "Triturar",
      type: "Dark",
      category: "physical",
      cooldown: 6,
      cooldownRepeat: false,
      color: [
        126,
        98,
        166
      ],
      description: "Abre sus fauces y muerde con fuerza bruta. Golpe corto pero brutal que castiga a Psíquicos y Fantasmas.",
      animation: {
        windup: {
          clip: { name: "attack03_start [set1]" }
        },
        active: {
          loop: { clip: { name: "attack03_loop [set1]", hitAt: 0 } },
          loopFraction: 2 / 7, // 100 ms de mordida y 250 ms de cierre.
          tail: { clip: { name: "attack03_end [set1]" } }
        }
      },
      startUp: {
        time: 0.25,
        move: {
          speedRatio: 0.35
        },
        aim: false
      },
      active: {
        time: 0.35,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "jaw",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.2,
        halfAngle: 50
      },
      target: {
        enemy: {
          power: 85,
          status: [],
          knockback: 0.8,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "dragoaliento": {
      id: "dragoaliento",
      name: "Dragoaliento",
      type: "Dragon",
      category: "physical",
      cooldown: 15,
      cooldownRepeat: false,
      color: [
        128,
        96,
        230
      ],
      description: "Definitiva: exhala un dragoaliento en línea de 10 u que atraviesa a todos los rivales. 140 de potencia y ralentiza un 45 % durante 2,5 s: su parálisis. Se carga 0,55 s con 40 de armadura.",
      animation: {
        windup: {
          clip: { name: "rangeattack02_loop [set1]" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "rangeattack01 [set1]", hitAt: 0.16 },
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
        time: 0.6,
        move: {
          speedRatio: 1
        }
      },
      impact: "psychic",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.55, 0.6, 140, 0.35)
      },
      selfDamage: 0,
      shape: "beam",
      range: 10,
      radius: 0.358,
      beamStyle: "psychic",
      target: {
        enemy: {
          power: 140,
          status: [
            {
              kind: "frozen",
              multiplier: 0.55,
              duration: 2.5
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
