import type { PokemonAbilityKit } from './kit';

/**
 * Habilidades de Blaziken (0257).
 *
 * Bruiser físico de Fuego/Lucha: quema con la básica, entra y sale con
 * Nitrocarga y remata con Envite Ígneo. El buff de velocidad de Nitrocarga
 * representa Speed Boost sin añadir una pasiva por especie.
 */
export const POKEMON_0257: PokemonAbilityKit<'0257'> = {
  moveset: ["patadaIgnea", "nitrocarga", "ganchoCielo", "enviteIgneo"],
  abilities: {
    "patadaIgnea": {
      id: "patadaIgnea",
      name: "Patada Ígnea",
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
        112,
        48
      ],
      description: "Patada envuelta en llamas de corto alcance: 56 de potencia, quemadura de 3 PV/s durante 2 s y 0,25 u de empuje. Ataque básico de Blaziken.",
      animation: {
        cast: {
          clip: { name: "attack01", hitAt: 0.38 }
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
      impact: "fire",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.1,
        halfAngle: 55
      },
      target: {
        enemy: {
          power: 56,
          status: [
            {
              kind: "burned",
              damage: 3,
              duration: 2
            }
          ],
          knockback: 0.25,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "nitrocarga": {
      id: "nitrocarga",
      name: "Nitrocarga",
      type: "Fire",
      category: "physical",
      cooldown: 5.5,
      cooldownRepeat: false,
      color: [
        255,
        140,
        56
      ],
      description: "Se abalanza 4,6 u envuelto en llamas: 58 de potencia, quemadura de 3 PV/s durante 2 s y un 25 % de velocidad extra durante 3,5 s. Su entrada, su escape y su Speed Boost.",
      animation: {
        active: {
          clip: { name: "run01_loop" },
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
        time: 0.28,
        move: {
          speedRatio: 1
        }
      },
      impact: "fire",
      interruption: false,
      selfDamage: 0,
      shape: "dash",
      range: 4.6,
      radius: 0.9,
      target: {
        enemy: {
          power: 58,
          status: [
            {
              kind: "burned",
              damage: 3,
              duration: 2
            }
          ],
          knockback: 0.5,
          hitStun: 0.15,
          requiresLineOfSight: true
        },
        self: {
          buffs: [
            {
              stat: "speed",
              multiplier: 1.25,
              duration: 3.5
            }
          ]
        }
      }
    },
    "ganchoCielo": {
      id: "ganchoCielo",
      name: "Gancho Cielo",
      type: "Fighting",
      category: "physical",
      cooldown: 6.5,
      cooldownRepeat: false,
      color: [
        220,
        72,
        48
      ],
      description: "Gancho ascendente que lanza por los aires a quien tenga delante: 85 de potencia, 1,1 u de empuje y 0,3 s de aturdimiento. Su herramienta de control.",
      animation: {
        cast: {
          clip: { name: "attack03_start", hitAt: 0.45 }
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
        time: 0.28,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "fighting",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.3,
        halfAngle: 45
      },
      target: {
        enemy: {
          power: 85,
          status: [],
          knockback: 1.1,
          hitStun: 0.3,
          requiresLineOfSight: true
        }
      }
    },
    "enviteIgneo": {
      id: "enviteIgneo",
      name: "Envite Ígneo",
      type: "Fire",
      category: "physical",
      cooldown: 14,
      cooldownRepeat: false,
      color: [
        255,
        72,
        24
      ],
      description: "Definitiva: carga 0,35 s con 40 de armadura y se lanza 6,2 u envuelto en fuego. 125 de potencia, quemadura de 5 PV/s durante 3 s, 1,15 u de empuje y un 8 % de su vida máxima como coste.",
      animation: {
        windup: {
          clip: { name: "rangeattack02_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "attack03_loop" },
          fit: "stretch",
          hold: true,
        },
      },
      startUp: {
        time: 0.35,
        move: false,
        aim: false
      },
      active: {
        time: 0.5,
        move: {
          speedRatio: 1
        }
      },
      impact: "fire",
      interruption: {
        phase: "startup",
        armor: 40
      },
      selfDamage: 0.08,
      shape: "dash",
      range: 6.2,
      radius: 1.05,
      target: {
        enemy: {
          power: 125,
          status: [
            {
              kind: "burned",
              damage: 5,
              duration: 3
            }
          ],
          knockback: 1.15,
          hitStun: 0.25,
          requiresLineOfSight: true
        }
      }
    }
  }
};
