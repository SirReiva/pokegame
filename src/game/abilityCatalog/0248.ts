import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Tyranitar (0248).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0248: PokemonAbilityKit<'0248'> = {
  moveset: ["triturar", "avalancha", "terremoto", "rocaAfilada"],
  abilities: {
    "triturar": {
      id: "triturar",
      name: "Triturar",
      type: "Dark",
      category: "physical",
      cooldown: 0.85,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        126,
        98,
        166
      ],
      description: "Mordisco de mandíbula brutal. Golpe cuerpo a cuerpo lento pero muy contundente. Ataque básico de Tyranitar.",
      animation: {
        cast: {
          clip: { name: "attack01", hitAt: 0.462 }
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
        time: 0.21,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "jaw",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2,
        halfAngle: 55
      },
      target: {
        enemy: {
          power: 50,
          status: [],
          knockback: 0.35,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "avalancha": {
      id: "avalancha",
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
          power: 55,
          status: [],
          knockback: 0.45,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "terremoto": {
      id: "terremoto",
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
      description: "Salta y golpea el suelo: el área de 3,4 u sigue agrietada 2,5 s y hace 18 de daño por segundo (45 en total) a quien permanezca dentro.",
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
        armor: castStartupArmor(0.45, 0.7, 18, 0.35)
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
          power: 18,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "rocaAfilada": {
      id: "rocaAfilada",
      name: "Roca Afilada",
      type: "Rock",
      category: "physical",
      cooldown: 12,
      cooldownRepeat: false,
      color: [
        210,
        178,
        118
      ],
      description: "Definitiva: una línea de estalagmitas de 9 u que brota del suelo y golpea con 90 de potencia a todos los rivales en línea.",
      animation: {
        cast: {
          clip: { name: "rangeattack02_loop", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.5,
        move: {
          speedRatio: 0.35
        },
        aim: {
          maxAngle: 60,
          turnRate: 240
        }
      },
      active: {
        time: 0.6,
        move: {
          speedRatio: 1
        }
      },
      impact: "rock",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.5, 0.6, 90, 0.35)
      },
      selfDamage: 0,
      shape: "beam",
      range: 9,
      radius: 0.325,
      beamStyle: "rock",
      target: {
        enemy: {
          power: 90,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    }
    }
};
