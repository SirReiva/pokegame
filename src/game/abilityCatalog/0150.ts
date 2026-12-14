import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Mewtwo (0150).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0150: PokemonAbilityKit<'0150'> = {
  moveset: ["telequinesis", "barreraPsiquica", "psiquico", "psicoataque"],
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
          power: 38,
          status: [],
          knockback: 2.5,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "barreraPsiquica": {
      id: "barreraPsiquica",
      name: "Barrera Psíquica",
      type: "Psychic",
      category: "status",
      cooldown: 10,
      cooldownRepeat: false,
      color: [
        214,
        122,
        255
      ],
      description: "Levanta una barrera psíquica curvada frente al lanzador que bloquea las habilidades enemigas durante 3 s o hasta agotar su resistencia. Se desplaza contigo.",
      animation: {
        cast: {
          clip: { name: "rangeattack01", hitAt: 0.3 }
        }
      },
      startUp: {
        time: 0.3,
        move: {
          speedRatio: 0.35
        },
        aim: false
      },
      active: {
        time: 0.2,
        move: {
          speedRatio: 0.6
        }
      },
      impact: "psychic",
      interruption: false,
      selfDamage: 0,
      shape: "shield",
      shield: {
        amount: 250,
        duration: 3
      },
      position: {
        range: 2,
        angle: 25,
        radius: 10
      },
      followCaster: true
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
        move: {
          speedRatio: 0.35
        },
        aim: {
          maxAngle: 60,
          turnRate: 240
        }
      },
      active: {
        time: 0.5,
        move: {
          speedRatio: 1
        }
      },
      impact: "psychic",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.4, 0.5, 75, 0.35)
      },
      selfDamage: 0,
      shape: "beam",
      range: 10,
      radius: 0.273,
      beamStyle: "psychic",
      target: {
        enemy: {
          power: 75,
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
      description: "Definitiva: implosión psíquica que golpea una vez con 94 de potencia en un área amplia. Hace el 100 % en el centro y el 35 % en el borde.",
      animation: {
        cast: {
          clip: { name: "rangeattack02_loop", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.8,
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
        armor: castStartupArmor(0.8, 0.7, 94, 0.35)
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
          power: 94,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    }
  }
};
