import type { PokemonAbilityKit } from './kit';

/**
 * Habilidades de Scyther (0123).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0123: PokemonAbilityKit<'0123'> = {
  moveset: ["golpeFuria", "corteAereo", "danzaEspada", "tijeraX"],
  abilities: {
    "golpeFuria": {
      id: "golpeFuria",
      name: "Golpe Furia",
      type: "Bug",
      category: "physical",
      cooldown: 0.4,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        166,
        185,
        26
      ],
      description: "Tajo de guadaña rápido y corto. Ataque básico de Scyther.",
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
      impact: "slash",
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
          status: [],
          knockback: 0.25,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "corteAereo": {
      id: "corteAereo",
      name: "Corte Aéreo",
      type: "Flying",
      category: "physical",
      cooldown: 6.5,
      cooldownRepeat: false,
      color: [
        196,
        240,
        160
      ],
      description: "Se lanza 5 u hacia delante entre el viento y corta a los rivales del camino. Entrada y escape.",
      animation: {
        active: {
          clip: { name: "attack01" },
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
      impact: "air",
      interruption: false,
      selfDamage: 0,
      shape: "dash",
      range: 5,
      radius: 0.9,
      target: {
        enemy: {
          power: 65,
          status: [],
          knockback: 0.6,
          hitStun: 0.15,
          requiresLineOfSight: true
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
      animation: {
        cast: {
          clip: { name: "rangeattack02_loop", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.35,
        move: {
          speedRatio: 0.35
        },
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
    "tijeraX": {
      id: "tijeraX",
      name: "Tijera X",
      type: "Bug",
      category: "physical",
      cooldown: 14,
      cooldownRepeat: false,
      color: [
        170,
        200,
        40
      ],
      description: "Definitiva: cruza las guadañas en un cono amplio de 2,7 u. Mucho daño y empuje, pero exige estar cerca.",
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
        time: 0.35,
        move: {
          speedRatio: 0.35
        },
        aim: false
      },
      active: {
        time: 0.325,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "slash",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.7,
        halfAngle: 70
      },
      target: {
        enemy: {
          power: 150,
          status: [],
          knockback: 1.1,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    }
    }
};
