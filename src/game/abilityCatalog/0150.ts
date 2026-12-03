import type { PokemonAbilityKit } from './kit';

/**
 * Habilidades de Mewtwo (0150).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0150: PokemonAbilityKit<'0150'> = {
  moveset: ["telequinesis", "teletransporte", "psiquico", "psicoataque"],
  abilities: {
    "telequinesis": {
      id: "telequinesis",
      name: "Telequinesis",
      type: "Psychic",
      category: "special",
      cooldown: 0.6,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        214,
        122,
        255
      ],
      description: "Onda telequinética de corto alcance que empuja con fuerza. Ataque básico de Mewtwo.",
      animation: {
        cast: {
          clip: { name: "attack01", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.12,
        move: false,
        aim: false
      },
      active: {
        time: 0.2,
        move: false
      },
      impact: "psychic",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.5,
        halfAngle: 55
      },
      target: {
        enemy: {
          power: 45,
          status: [],
          knockback: 1.4,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "teletransporte": {
      id: "teletransporte",
      name: "Teletransporte",
      type: "Psychic",
      category: "physical",
      cooldown: 6,
      cooldownRepeat: false,
      color: [
        170,
        104,
        255
      ],
      description: "Desaparece y reaparece 5 u más adelante. Movilidad pura para entrar o salir del combate.",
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
        time: 0.24,
        move: {
          speedRatio: 1
        }
      },
      impact: "psychic",
      interruption: false,
      selfDamage: 0,
      shape: "dash",
      range: 5,
      radius: 0.85,
      target: {
        enemy: {
          power: 0,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "psiquico": {
      id: "psiquico",
      name: "Psíquico",
      type: "Psychic",
      category: "special",
      cooldown: 7,
      cooldownRepeat: false,
      color: [
        226,
        132,
        255
      ],
      description: "Lanza psíquico instantáneo de largo alcance que atraviesa a los rivales en línea.",
      animation: {
        cast: {
          clip: { name: "rangeattack01", hitAt: 0.308 }
        }
      },
      startUp: {
        time: 0.4,
        move: false,
        aim: false
      },
      active: {
        time: 0.5,
        move: {
          speedRatio: 1
        }
      },
      impact: "psychic",
      interruption: false,
      selfDamage: 0,
      shape: "beam",
      range: 10,
      radius: 0.42,
      beamStyle: "psychic",
      target: {
        enemy: {
          power: 80,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "psicoataque": {
      id: "psicoataque",
      name: "Psicoataque",
      type: "Psychic",
      category: "special",
      cooldown: 8,
      cooldownRepeat: false,
      color: [
        198,
        96,
        255
      ],
      description: "Definitiva: implosión psíquica que golpea una vez con 100 de potencia en un área amplia. Hace el 100 % en el centro y el 35 % en el borde.",
      animation: {
        cast: {
          clip: { name: "rangeattack02_loop", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.8,
        move: false,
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
        armor: 40
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.85
      },
      area: {
        kind: "circle",
        range: 4.5,
        radius: 3.2,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "psychic",
      turnRate: 0,
      target: {
        enemy: {
          power: 100,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    }
    }
};
