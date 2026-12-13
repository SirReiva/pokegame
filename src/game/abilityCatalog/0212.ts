import type { PokemonAbilityKit } from './kit';

/**
 * Habilidades de Scizor (0212).
 *
 * Bruiser lento de corto alcance: cambia la movilidad de Scyther por aguante y
 * pegada. Entra con Ida y Vuelta, se sostiene con Respiro y cierra con Tijera X.
 */
export const POKEMON_0212: PokemonAbilityKit<'0212'> = {
  moveset: ["punoBala", "idaYVuelta", "respiroScizor", "tijeraXScizor"],
  abilities: {
    "punoBala": {
      id: "punoBala",
      name: "Puño Bala",
      type: "Steel",
      category: "physical",
      cooldown: 0.6,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        190,
        208,
        232
      ],
      description: "Jab de acero a bocajarro. Ataque básico de Scizor: rapidísimo y de alcance corto, pero pierde ritmo si se encadena sin parar.",
      animation: {
        cast: {
          clip: { name: "attack01", hitAt: 0.35 }
        }
      },
      startUp: {
        time: 0.04,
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
      impact: "steel",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 1.9,
        halfAngle: 50
      },
      target: {
        enemy: {
          power: 50,
          status: [],
          knockback: 0.2,
          hitStun: 0.12,
          requiresLineOfSight: true
        }
      }
    },
    "idaYVuelta": {
      id: "idaYVuelta",
      name: "Ida y Vuelta",
      type: "Bug",
      category: "physical",
      cooldown: 6.5,
      cooldownRepeat: false,
      color: [
        166,
        185,
        26
      ],
      description: "Se lanza 4,6 u con las pinzas por delante y golpea a los rivales del camino; al salir gana un 20 % de velocidad durante 2 s. Entrada y escape.",
      animation: {
        windup: {
          clip: { name: "attack03_start" },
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
        time: 0.1,
        move: false,
        aim: false
      },
      active: {
        time: 0.26,
        move: {
          speedRatio: 1
        }
      },
      impact: "slash",
      interruption: false,
      selfDamage: 0,
      shape: "dash",
      range: 4.6,
      radius: 0.9,
      target: {
        enemy: {
          power: 62,
          status: [],
          knockback: 0.5,
          hitStun: 0.15,
          requiresLineOfSight: true
        },
        self: {
          buffs: [
            {
              stat: "speed",
              multiplier: 1.2,
              duration: 2
            }
          ]
        }
      }
    },
    "respiroScizor": {
      id: "respiroScizor",
      name: "Respiro",
      type: "Flying",
      category: "status",
      cooldown: 13,
      cooldownRepeat: false,
      color: [
        196,
        240,
        160
      ],
      description: "Se concentra 0,55 s y recupera el 30 % de su vida máxima. Si el daño acumulado agota su armadura durante la concentración, se cancela.",
      animation: {
        cast: {
          clip: { name: "rangeattack02_loop", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.55,
        move: {
          speedRatio: 0.35
        },
        aim: false
      },
      active: {
        time: 0.55,
        move: {
          speedRatio: 1
        }
      },
      impact: "hit",
      interruption: {
        phase: "startup",
        armor: 35
      },
      selfDamage: 0,
      shape: "self",
      radius: 1.2,
      target: {
        self: {
          heal: {
            fraction: 0.3
          }
        }
      }
    },
    "tijeraXScizor": {
      id: "tijeraXScizor",
      name: "Tijera X",
      type: "Bug",
      category: "physical",
      cooldown: 15,
      cooldownRepeat: false,
      color: [
        170,
        200,
        40
      ],
      description: "Definitiva: cruza las pinzas en un cono de 2,8 u. 140 de potencia y empuje fuerte; la armadura de la preparación le permite arriesgar la entrada.",
      animation: {
        windup: {
          clip: { name: "rangeattack02_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "attack01", hitAt: 0.368 },
          fit: "trimEnd",
        },
      },
      startUp: {
        time: 0.4,
        move: {
          speedRatio: 0.35
        },
        aim: false
      },
      active: {
        time: 0.38,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "slash",
      interruption: {
        phase: "startup",
        armor: 40
      },
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.8,
        halfAngle: 70
      },
      target: {
        enemy: {
          power: 140,
          status: [],
          knockback: 1.1,
          hitStun: 0.25,
          requiresLineOfSight: true
        }
      }
    }
  }
};
