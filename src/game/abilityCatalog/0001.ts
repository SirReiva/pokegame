import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Bulbasaur (0001).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0001: PokemonAbilityKit<'0001'> = {
  moveset: ["latigoCepa", "drenadoras", "hojaAfilada", "llueveHojas"],
  abilities: {
    "latigoCepa": {
      id: "latigoCepa",
      name: "Látigo Cepa",
      type: "Grass",
      category: "special",
      cooldown: 0.25,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        88,
        190,
        96
      ],
      description: "Látigo vegetal de corto alcance. Básica de Planta de Bulbasaur.",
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
      impact: "vine",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2,
        halfAngle: 50
      },
      target: {
        enemy: {
          power: 55,
          status: [],
          knockback: 0.3,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "drenadoras": {
      id: "drenadoras",
      name: "Drenadoras",
      type: "Grass",
      category: "physical",
      cooldown: 5,
      cooldownRepeat: false,
      color: [
        126,
        214,
        88
      ],
      description: "Siembra a los rivales que tenga delante: 10 PV/s durante 3 s y cura al lanzador la mitad del daño.",
      animation: {
        cast: {
          clip: { name: "rangeattack01", hitAt: 0.571 }
        }
      },
      startUp: {
        time: 0.2,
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
      impact: "spore",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 3,
        halfAngle: 60
      },
      target: {
        enemy: {
          power: 0,
          status: [
            {
              kind: "seeded",
              damage: 10,
              duration: 3,
              healRatio: 0.5
            }
          ],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "hojaAfilada": {
      id: "hojaAfilada",
      name: "Hoja Afilada",
      type: "Grass",
      category: "special",
      cooldown: 3.8,
      charges: 2,
      cooldownRepeat: false,
      color: [
        126,
        214,
        88
      ],
      description: "Hoja cortante de gran alcance; empuja a quien golpea.",
      animation: {
        cast: {
          clip: { name: "rangeattack02_loop", hitAt: 0.5 }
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
        time: 0.225,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "grass",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.6,
        halfAngle: 50
      },
      target: {
        enemy: {
          power: 135,
          status: [],
          knockback: 0.4,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "llueveHojas": {
      id: "llueveHojas",
      name: "Lluevehojas",
      type: "Grass",
      category: "special",
      cooldown: 11,
      cooldownRepeat: false,
      color: [
        112,
        204,
        72
      ],
      description: "Definitiva: torbellino bajo y ancho de hojas. Golpea una vez con 202 de potencia.",
      animation: {
        cast: {
          clip: { name: "stun01_loop", hitAt: 0 }
        }
      },
      startUp: {
        time: 0.75,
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
      impact: "grass",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.75, 0.7, 202, 0.35)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 1.1
      },
      area: {
        kind: "circle",
        range: 4.2,
        radius: 3.2,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "grass",
      turnRate: 0,
      target: {
        enemy: {
          power: 202,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "paralizador": {
      id: "paralizador",
      name: "Paralizador",
      type: "Grass",
      category: "physical",
      cooldown: 5,
      cooldownRepeat: false,
      color: [
        72,
        124,
        54
      ],
      description: "Nube de partículas verdes que paraliza parcialmente: ralentiza un 45 % durante 3 s a los rivales que tenga delante.",
      animation: {
        cast: {
          clip: { name: "rangeattack01", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.2,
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
      impact: "spore",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 3,
        halfAngle: 60
      },
      target: {
        enemy: {
          power: 0,
          status: [
            {
              kind: "frozen",
              multiplier: 0.55,
              duration: 3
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
