import type { PokemonAbilityKit } from './kit';

/**
 * Habilidades de Donphan (0232).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0232: PokemonAbilityKit<'0232'> = {
  moveset: ["cornada", "giroRapido", "rodada", "gigaImpacto"],
  abilities: {
    "cornada": {
      id: "cornada",
      name: "Cornada",
      type: "Ground",
      category: "physical",
      cooldown: 0.68,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        142,
        155,
        166
      ],
      description: "Cornada baja con los colmillos. Golpe cuerpo a cuerpo de corto alcance que levanta polvo y empuja un poco. Ataque básico de Donphan.",
      animation: {
        cast: {
          clip: { name: "00400_attack01", hitAt: 0.368 }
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
        time: 0.2,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "ground",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.15,
        halfAngle: 55
      },
      target: {
        enemy: {
          power: 52,
          status: [],
          knockback: 0.45,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "giroRapido": {
      id: "giroRapido",
      name: "Giro Rápido",
      type: "Normal",
      category: "physical",
      cooldown: 5,
      cooldownRepeat: false,
      color: [
        142,
        155,
        166
      ],
      description: "Gira sobre sí mismo y barre a los rivales cercanos: 35 de potencia, 0,5 u de empuje y un 25 % de velocidad durante 3 s. Se puede mover mientras lo ejecuta.",
      animation: {
        cast: {
          clip: { name: "00563_hate01", hitAt: 0.15 }
        }
      },
      startUp: {
        time: 0.1,
        move: {
          speedRatio: 1
        },
        aim: false
      },
      active: {
        time: 0.3,
        move: {
          speedRatio: 1
        }
      },
      impact: "ground",
      interruption: false,
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.45
      },
      area: {
        kind: "circle",
        range: 0,
        radius: 1.7,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "ground",
      turnRate: 0,
      target: {
        enemy: {
          power: 35,
          status: [],
          knockback: 0.5,
          hitStun: 0.15,
          requiresLineOfSight: true
        },
        self: {
          buffs: [
            {
              stat: "speed",
              multiplier: 1.25,
              duration: 3
            }
          ]
        }
      }
    },
    "rodada": {
      id: "rodada",
      name: "Rodada",
      type: "Rock",
      category: "physical",
      cooldown: 5.5,
      cooldownRepeat: false,
      color: [
        142,
        155,
        166
      ],
      description: "Se enrosca y rueda 5,2 u con la coraza por delante: 90 de potencia y 2 u de empuje a quien arrolla. Su herramienta para entrar o salir.",
      animation: {
        windup: {
          clip: { name: "00461_rangeattack02_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "00100_run01_loop" },
          fit: "stretch",
          hold: true,
        },
      },
      startUp: {
        time: 0.18,
        move: false,
        aim: false
      },
      active: {
        time: 0.34,
        move: {
          speedRatio: 1
        }
      },
      impact: "rock",
      interruption: {
        phase: "startup",
        armor: 20
      },
      selfDamage: 0,
      shape: "dash",
      range: 5.2,
      radius: 0.95,
      target: {
        enemy: {
          power: 90,
          status: [],
          knockback: 2,
          hitStun: 0.15,
          requiresLineOfSight: true
        },
        self:{
          buffs: [{
            multiplier: 1.5,
            stat: 'defense',
            duration: 3
          }]
        }
      }
    },
    "gigaImpacto": {
      id: "gigaImpacto",
      name: "Giga Impacto",
      type: "Normal",
      category: "physical",
      cooldown: 8,
      cooldownRepeat: false,
      color: [
        220,
        225,
        230
      ],
      description: "Definitiva: carga 0,8 s con 60 de armadura y embiste con todo el cuerpo en un cono de 2,8 u. 145 de potencia, empuje de 1,2 u y una recuperación de 1,1 s que lo deja expuesto.",
      animation: {
        windup: {
          clip: { name: "00461_rangeattack02_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "00400_attack01", hitAt: 0.368 },
          fit: "trimEnd",
        },
      },
      startUp: {
        time: 0.3,
        move: {
          speedRatio: 0.35
        },
        aim: false
      },
      active: {
        time: 1,
        move: {
          speedRatio: 0.3
        }
      },
      impact: "ground",
      interruption: {
        phase: "startup",
        armor: 60
      },
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.8,
        halfAngle: 65
      },
      target: {
        enemy: {
          power: 145,
          status: [],
          knockback: 1.2,
          hitStun: 0.35,
          requiresLineOfSight: true
        }
      }
    }
    }
};
