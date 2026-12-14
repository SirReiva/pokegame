import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Groudon (0383).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0383: PokemonAbilityKit<'0383'> = {
  moveset: ["cuchillada", "terremotoGroudon", "avalanchaGroudon", "filoAbismo"],
  abilities: {
    "cuchillada": {
      id: "cuchillada",
      name: "Cuchillada",
      type: "Normal",
      category: "physical",
      cooldown: 0.6,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        226,
        191,
        101
      ],
      description: "Zarpazo amplio de sus garras. Golpe cuerpo a cuerpo fiable. Ataque básico de Groudon.",
      animation: {
        cast: {
          clip: { name: "attack01", hitAt: 0.455 }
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
      impact: "slash",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.2,
        halfAngle: 55
      },
      target: {
        enemy: {
          power: 42,
          status: [],
          knockback: 0.4,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "terremotoGroudon": {
      id: "terremotoGroudon",
      name: "Terremoto",
      type: "Ground",
      category: "physical",
      cooldown: 9,
      cooldownRepeat: false,
      color: [
        198,
        158,
        92
      ],
      description: "Salta y golpea el suelo: el área de 3,4 u sigue agrietada 2,5 s y hace 16 de daño por segundo (40 en total) a quien permanezca dentro.",
      animation: {
        cast: {
          clip: { name: "jumpup01_start", hitAt: 0.917 }
        }
      },
      startUp: {
        time: 0.45,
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
      impact: "ground",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.45, 0.7, 16, 0.35)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "overtime-global",
        duration: 2.5,
        tickInterval: 0.5
      },
      area: {
        kind: "circle",
        range: 0,
        radius: 3.4,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "ground",
      turnRate: 0,
      target: {
        enemy: {
          power: 16,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "avalanchaGroudon": {
      id: "avalanchaGroudon",
      name: "Avalancha",
      type: "Rock",
      category: "physical",
      cooldown: 5,
      cooldownRepeat: false,
      color: [
        196,
        166,
        104
      ],
      description: "Lanza un pedrusco de 8,5 u que estalla en esquirlas al impactar. Su ataque a distancia fiable.",
      animation: {
        cast: {
          clip: { name: "rangeattack01", hitAt: 0.255 }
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
        time: 0.45,
        move: {
          speedRatio: 1
        }
      },
      impact: "rock",
      interruption: false,
      selfDamage: 0,
      shape: "projectile",
      range: 8.5,
      radius: 0.34,
      speed: 14,
      projectileStyle: "rock",
      target: {
        enemy: {
          power: 51,
          status: [],
          knockback: 0.45,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "filoAbismo": {
      id: "filoAbismo",
      name: "Filo del Abismo",
      type: "Ground",
      category: "physical",
      cooldown: 15,
      cooldownRepeat: false,
      color: [
        214,
        170,
        88
      ],
      description: "Definitiva: abre una falla de 3,2 u a 4,5 u de distancia. Golpea una vez con 85 de potencia, el 100 % en el centro y el 35 % en el borde, y empuja a los alcanzados.",
      animation: {
        cast: {
          clip: { name: "rangeattack02_loop", hitAt: 0.5 }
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
        time: 0.7,
        move: {
          speedRatio: 1
        }
      },
      impact: "ground",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.7, 0.7, 85, 0.35)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.9
      },
      area: {
        kind: "circle",
        range: 4.5,
        radius: 3.2,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "ground",
      turnRate: 0,
      target: {
        enemy: {
          power: 85,
          status: [],
          knockback: 0.6,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    }
    }
};
