import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Pikachu (0025).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0025: PokemonAbilityKit<'0025'> = {
  moveset: ["chispazo", "ataqueRapido", "impactrueno", "rayo"],
  abilities: {
    "chispazo": {
      id: "chispazo",
      name: "Chispazo",
      type: "Electric",
      category: "special",
      cooldown: 0.25,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        247,
        208,
        44
      ],
      description: "Descarga eléctrica de corto alcance. Básica Eléctrica de Pikachu.",
      animation: {
        cast: {
          clip: { name: "attack01", hitAt: 0.333 }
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
      impact: "electric",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.3,
        halfAngle: 45
      },
      target: {
        enemy: {
          power: 59,
          status: [],
          knockback: 0.2,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "ataqueRapido": {
      id: "ataqueRapido",
      name: "Ataque Rápido",
      type: "Normal",
      category: "physical",
      cooldown: 4,
      cooldownRepeat: false,
      color: [
        232,
        244,
        255
      ],
      description: "Se lanza hacia delante y golpea a los rivales del camino.",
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
        time: 0.25,
        move: {
          speedRatio: 1
        }
      },
      impact: "hit",
      interruption: false,
      selfDamage: 0,
      shape: "dash",
      range: 4.5,
      radius: 0.9,
      target: {
        enemy: {
          power: 65,
          status: [],
          knockback: 0.4,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "impactrueno": {
      id: "impactrueno",
      name: "Impactrueno",
      type: "Electric",
      category: "special",
      cooldown: 0.82,
      cooldownRepeat: false,
      color: [
        247,
        208,
        44
      ],
      description: "Proyectil eléctrico muy rápido de 101 de potencia. Presión a media distancia de Pikachu.",
      animation: {
        cast: {
          clip: { name: "rangeattack01", hitAt: 0.65 }
        }
      },
      startUp: {
        time: 0.13,
        move: {
          speedRatio: 0.35
        },
        aim: false
      },
      active: {
        time: 0.34,
        move: {
          speedRatio: 1
        }
      },
      impact: "electric",
      interruption: false,
      selfDamage: 0,
      shape: "projectile",
      range: 8,
      radius: 0.26,
      speed: 18,
      projectileStyle: "electric",
      target: {
        enemy: {
          power: 101,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "rayo": {
      id: "rayo",
      name: "Rayo",
      type: "Electric",
      category: "special",
      cooldown: 7,
      cooldownRepeat: false,
      color: [
        255,
        238,
        88
      ],
      description: "Definitiva: haz eléctrico instantáneo de 172 de potencia en la dirección en la que mira Pikachu.",
      animation: {
        cast: {
          clip: { name: "rangeattack01", hitAt: 0.65 }
        }
      },
      startUp: {
        time: 0.35,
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
      impact: "electric",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.35, 0.55, 172, 0.35)
      },
      selfDamage: 0,
      shape: "beam",
      range: 11,
      radius: 0.228,
      beamStyle: "electric",
      target: {
        enemy: {
          power: 172,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "placaje": {
      id: "placaje",
      name: "Placaje",
      type: "Normal",
      category: "physical",
      cooldown: 0.25,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        235,
        228,
        210
      ],
      description: "Embestida cuerpo a cuerpo contra los rivales que tenga delante.",
      animation: {
        cast: {
          clip: { name: "attack01", hitAt: 0.5 }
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
        time: 0.175,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "arc",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 1.8,
        halfAngle: 50
      },
      target: {
        enemy: {
          power: 55,
          status: [],
          knockback: 0.6,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    }
    }
};
