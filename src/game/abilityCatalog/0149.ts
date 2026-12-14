import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Dragonite (0149).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0149: PokemonAbilityKit<'0149'> = {
  moveset: ["garraDragonite", "vueloDragonite", "pulsoDragonite", "enfadoDragonite"],
  abilities: {
    "garraDragonite": {
      id: "garraDragonite",
      name: "Garra Dragón",
      type: "Dragon",
      category: "physical",
      cooldown: 0.7,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        128,
        96,
        230
      ],
      description: "Zarpazo amplio cargado de energía dracónica. Golpe básico de Dragonite; alcanza a varios rivales en cono y los empuja.",
      animation: {
        cast: {
          clip: { name: "attack01", hitAt: 0.34 }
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
        range: 2.3,
        halfAngle: 60
      },
      target: {
        enemy: {
          power: 48,
          status: [],
          knockback: 0.4,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "vueloDragonite": {
      id: "vueloDragonite",
      name: "Vuelo Dragón",
      type: "Flying",
      category: "physical",
      cooldown: 5.5,
      cooldownRepeat: false,
      color: [
        150,
        210,
        255
      ],
      description: "Se enrosca y se lanza 5 u en línea recta, arrollando a quien encuentre con 65 de potencia y 0,85 u de empuje. Su herramienta para entrar o escapar.",
      animation: {
        windup: {
          clip: { name: "rangeattack02_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "attack01" },
          fit: "stretch",
          hold: true,
        },
      },
      startUp: {
        time: 0.2,
        move: false,
        aim: false
      },
      active: {
        time: 0.3,
        move: {
          speedRatio: 1
        }
      },
      impact: "air",
      interruption: false,
      selfDamage: 0,
      shape: "dash",
      range: 5,
      radius: 0.95,
      target: {
        enemy: {
          power: 65,
          status: [],
          knockback: 0.85,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "pulsoDragonite": {
      id: "pulsoDragonite",
      name: "Pulso Dragón",
      type: "Dragon",
      category: "special",
      cooldown: 7,
      cooldownRepeat: false,
      color: [
        128,
        96,
        230
      ],
      description: "Escupe una esfera de energía dracónica de 8,5 u que ralentiza un 25 % durante 1,5 s. Su ataque a distancia fiable.",
      animation: {
        cast: {
          clip: { name: "rangeattack01", hitAt: 0.22 }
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
        time: 0.5,
        move: {
          speedRatio: 1
        }
      },
      impact: "aura",
      interruption: false,
      selfDamage: 0,
      shape: "projectile",
      range: 8.5,
      radius: 0.4,
      speed: 16,
      projectileStyle: "aura",
      target: {
        enemy: {
          power: 60,
          status: [
            {
              kind: "frozen",
              multiplier: 0.75,
              duration: 1.5
            }
          ],
          knockback: 0.2,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "enfadoDragonite": {
      id: "enfadoDragonite",
      name: "Enfado",
      type: "Dragon",
      category: "physical",
      cooldown: 9,
      cooldownRepeat: false,
      color: [
        128,
        96,
        230
      ],
      description: "Definitiva: se carga de furia durante 0,5 s con 40 de armadura y desata una onda de 3 u a su alrededor. 115 de potencia, empuja 0,9 u y ralentiza un 30 % durante 2 s.",
      animation: {
        windup: {
          clip: { name: "charge01_loop" },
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
        time: 0.5,
        move: {
          speedRatio: 0.3
        },
        aim: false
      },
      active: {
        time: 0.55,
        move: {
          speedRatio: 1
        }
      },
      impact: "psychic",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.5, 0.55, 115, 0.3)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.8
      },
      area: {
        kind: "circle",
        range: 0,
        radius: 3,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "ring",
      turnRate: 0,
      target: {
        enemy: {
          power: 115,
          status: [
            {
              kind: "frozen",
              multiplier: 0.7,
              duration: 2
            }
          ],
          knockback: 0.9,
          hitStun: 0.2,
          requiresLineOfSight: true
        }
      }
    }
    }
};
