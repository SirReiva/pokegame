import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Entei (0244).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0244: PokemonAbilityKit<'0244'> = {
  moveset: ["colmilloIgneo", "enviteVolcanico", "alientoIgneo", "erupcionVolcanica"],
  abilities: {
    "colmilloIgneo": {
      id: "colmilloIgneo",
      name: "Colmillo Ígneo",
      type: "Fire",
      category: "physical",
      cooldown: 0.65,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        255,
        120,
        52
      ],
      description: "Mordisco ardiente de corto alcance: 56 de potencia, 0,3 u de empuje y quemadura de 4 PV/s durante 2 s. Ataque básico de Entei; usa el Ataque físico y premia pelear de cerca.",
      animation: {
        cast: {
          clip: { name: "00400_attack01", hitAt: 0.5 }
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
        time: 0.24,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "fire",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.2,
        halfAngle: 55
      },
      target: {
        enemy: {
          power: 56,
          status: [
            {
              kind: "burned",
              damage: 4,
              duration: 2
            }
          ],
          knockback: 0.3,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "enviteVolcanico": {
      id: "enviteVolcanico",
      name: "Envite Volcánico",
      type: "Fire",
      category: "physical",
      cooldown: 6,
      cooldownRepeat: false,
      color: [
        255,
        96,
        36
      ],
      description: "Se abalanza 4,5 u envuelto en magma: 63 de potencia, 0,85 u de empuje y quemadura de 4 PV/s durante 2 s. Su entrada y su escape; no cuesta vida.",
      animation: {
        active: {
          clip: { name: "00410_attack02" },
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
        time: 0.25,
        move: {
          speedRatio: 1
        }
      },
      impact: "fire",
      interruption: false,
      selfDamage: 0,
      shape: "dash",
      range: 4.5,
      radius: 1,
      target: {
        enemy: {
          power: 63,
          status: [
            {
              kind: "burned",
              damage: 4,
              duration: 2
            }
          ],
          knockback: 0.85,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "alientoIgneo": {
      id: "alientoIgneo",
      name: "Aliento Ígneo",
      type: "Fire",
      category: "special",
      cooldown: 6.5,
      cooldownRepeat: false,
      color: [
        255,
        150,
        64
      ],
      description: "Exhala un cono de fuego de 5 u y 30° de semiángulo: 56 de potencia, quemadura de 4 PV/s durante 2 s y un 20 % de ralentización durante 1,5 s. Su herramienta de presión a media distancia.",
      animation: {
        cast: {
          clip: { name: "00450_rangeattack01", hitAt: 0.3 }
        }
      },
      startUp: {
        time: 0.25,
        move: {
          speedRatio: 1
        },
        aim: false
      },
      active: {
        time: 0.4,
        move: {
          speedRatio: 1
        }
      },
      impact: "fire",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.25, 0.4, 56, 1)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.5
      },
      area: {
        kind: "cone",
        range: 5,
        halfAngle: 30,
        followCaster: false
      },
      aoeStyle: "heat",
      turnRate: 0,
      target: {
        enemy: {
          power: 56,
          status: [
            {
              kind: "burned",
              damage: 4,
              duration: 2
            },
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
    "erupcionVolcanica": {
      id: "erupcionVolcanica",
      name: "Erupción Volcánica",
      type: "Fire",
      category: "physical",
      cooldown: 15,
      cooldownRepeat: false,
      color: [
        255,
        72,
        24
      ],
      description: "Definitiva: marca un punto a 5,5 u y, tras 0,7 s de carga con 50 de armadura, hace erupcionar un círculo de 3,4 u. Golpea una vez con 110 de potencia (el 35 % en el borde), quema 6 PV/s durante 3 s y ralentiza un 25 % durante 1,5 s.",
      animation: {
        cast: {
          clip: { name: "00461_rangeattack02_loop", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.7,
        move: {
          speedRatio: 0.35
        },
        aim: false
      },
      active: {
        time: 0.8,
        move: {
          speedRatio: 1
        }
      },
      impact: "fire",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.7, 0.8, 110, 0.35)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.8
      },
      area: {
        kind: "circle",
        range: 5.5,
        radius: 3.4,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "fire",
      turnRate: 0,
      target: {
        enemy: {
          power: 110,
          status: [
            {
              kind: "burned",
              damage: 6,
              duration: 3
            },
            {
              kind: "frozen",
              multiplier: 0.75,
              duration: 1.5
            }
          ],
          knockback: 0.6,
          hitStun: 0.15,
          falloff: {
            edgeRatio: 0.35
          },
          requiresLineOfSight: true
        }
      }
    }
    }
};
