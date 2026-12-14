import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Moltres (0146).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0146: PokemonAbilityKit<'0146'> = {
  moveset: ["ataqueAereo", "tajoAereo", "ondaIgnea", "ataqueCeleste"],
  abilities: {
    "ataqueAereo": {
      id: "ataqueAereo",
      name: "Ataque Aéreo",
      type: "Flying",
      category: "physical",
      cooldown: 0.55,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        255,
        190,
        92
      ],
      description: "Golpe alado de corto alcance. Ataque básico de Moltres.",
      animation: {
        cast: {
          clip: { name: "20410_attack02", hitAt: 0.36 }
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
        time: 0.18,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "air",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.2,
        halfAngle: 55
      },
      target: {
        enemy: {
          power: 51,
          status: [],
          knockback: 0.35,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "tajoAereo": {
      id: "tajoAereo",
      name: "Tajo Aéreo",
      type: "Flying",
      category: "special",
      cooldown: 3.5,
      cooldownRepeat: false,
      color: [
        255,
        206,
        122
      ],
      description: "Abanico de viento afilado que vuela 8,5 u. El ataque a distancia fiable de Moltres.",
      animation: {
        cast: {
          clip: { name: "20450_rangeattack01", hitAt: 0.375 }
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
        time: 0.4,
        move: {
          speedRatio: 1
        }
      },
      impact: "air",
      interruption: false,
      selfDamage: 0,
      shape: "projectile",
      range: 8.5,
      radius: 0.3,
      speed: 16,
      projectileStyle: "air",
      target: {
        enemy: {
          power: 60,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "ondaIgnea": {
      id: "ondaIgnea",
      name: "Onda Ígnea",
      type: "Fire",
      category: "special",
      cooldown: 8,
      cooldownRepeat: false,
      color: [
        255,
        150,
        60
      ],
      description: "Onda de aire abrasador de 2,9 u: 51 de potencia, 40 % en el borde y 18 % de ralentización durante 1,5 s.",
      animation: {
        cast: {
          clip: { name: "20450_rangeattack01", hitAt: 0.375 }
        }
      },
      startUp: {
        time: 0.3,
        move: {
          speedRatio: 1
        },
        aim: false
      },
      active: {
        time: 0.5,
        move: {
          speedRatio: 1
        }
      },
      impact: "air",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.3, 0.5, 51, 1)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.9
      },
      area: {
        kind: "circle",
        range: 4.2,
        radius: 2.9,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "heat",
      turnRate: 0,
      target: {
        enemy: {
          power: 51,
          status: [
            {
              kind: "frozen",
              multiplier: 0.82,
              duration: 1.5
            }
          ],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "ataqueCeleste": {
      id: "ataqueCeleste",
      name: "Ataque Celeste",
      type: "Flying",
      category: "physical",
      cooldown: 15,
      cooldownRepeat: false,
      color: [
        255,
        168,
        72
      ],
      description: "Definitiva: marca un punto a 6 u y se lanza en picado tras 0,8 s. Golpea una vez en 3,1 u con el 100 % en el centro y el 35 % en el borde.",
      animation: {
        windup: {
          clip: { name: "20461_rangeattack02_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "20410_attack02", hitAt: 0.36 },
          fit: "trimEnd",
        },
      },
      startUp: {
        time: 0.8,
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
      impact: "air",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.8, 0.6, 97, 0.35)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.9
      },
      area: {
        kind: "circle",
        range: 6,
        radius: 3.1,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "air",
      turnRate: 0,
      target: {
        enemy: {
          power: 97,
          status: [],
          knockback: 0.9,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    }
    }
};
