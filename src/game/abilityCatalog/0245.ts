import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Suicune (0245).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0245: PokemonAbilityKit<'0245'> = {
  moveset: ["golpeCuerpo", "chorroAgua", "rayoHieloSuicune", "frioPolar"],
  abilities: {
    "golpeCuerpo": {
      id: "golpeCuerpo",
      name: "Golpe Cuerpo",
      type: "Normal",
      category: "physical",
      cooldown: 0.8,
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
      description: "Embestida con todo el cuerpo que aparta a los rivales: 80 de potencia y 0,85 u de empuje. Ataque básico de Suicune; exige estar cerca.",
      animation: {
        cast: {
          clip: { name: "00400_attack01", hitAt: 0.538 }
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
        time: 0.24,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "hit",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.2,
        halfAngle: 60
      },
      target: {
        enemy: {
          power: 76,
          status: [],
          knockback: 0.85,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "chorroAgua": {
      id: "chorroAgua",
      name: "Chorro de Agua",
      type: "Water",
      category: "special",
      cooldown: 1.2,
      cooldownRepeat: false,
      color: [
        96,
        176,
        255
      ],
      description: "Dispara un chorro compacto de agua a 8,5 u con 63 de potencia. Ataque básico a distancia de Suicune.",
      animation: {
        cast: {
          clip: { name: "00450_rangeattack01", hitAt: 0.077 }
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
        time: 0.3,
        move: {
          speedRatio: 1
        }
      },
      impact: "water",
      interruption: false,
      selfDamage: 0,
      shape: "projectile",
      range: 8.5,
      radius: 0.22,
      speed: 14,
      projectileStyle: "waterJet",
      target: {
        enemy: {
          power: 63,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "rayoHieloSuicune": {
      id: "rayoHieloSuicune",
      name: "Rayo Hielo",
      type: "Ice",
      category: "special",
      cooldown: 7,
      cooldownRepeat: false,
      color: [
        150,
        225,
        255
      ],
      description: "Haz de hielo de 9,5 u y 90 de potencia que congela parcialmente: ralentiza un 20 % durante 1,5 s.",
      animation: {
        windup: {
          clip: { name: "00461_rangeattack02_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "00450_rangeattack01", hitAt: 0.288 },
          fit: "trimEnd",
        },
      },
      startUp: {
        time: 0.3,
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
      impact: "ice",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.3, 0.5, 82, 0.35)
      },
      selfDamage: 0,
      shape: "beam",
      range: 9.5,
      radius: 0.26,
      beamStyle: "ice",
      target: {
        enemy: {
          power: 82,
          status: [
            {
              kind: "frozen",
              multiplier: 0.8,
              duration: 1.5
            }
          ],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "frioPolar": {
      id: "frioPolar",
      name: "Frío Polar",
      type: "Ice",
      category: "special",
      cooldown: 8,
      cooldownRepeat: false,
      color: [
        200,
        240,
        255
      ],
      description: "Definitiva: canaliza el aire polar durante 1,3 s (0,85 s de carga y 0,45 s de recuperación) y exhala un cono de 60° que nace 0,75 u por delante de Suicune y avanza 7 u. El golpe ocurre al terminar la carga: 108 de potencia (el 40 % en el borde) y 55 % de ralentización durante 2,5 s. La carga tiene 50 de armadura, el cono se disipa en 0,5 s y el enfriamiento es de 8 s. Si el daño agota la armadura durante la carga, se cancela.",
      animation: {
        cast: {
          clip: { name: "00461_rangeattack02_loop", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.85,
        move: {
          speedRatio: 0.3
        },
        aim: {
          maxAngle: 15,
          turnRate: 60
        }
      },
      active: {
        time: 0.45,
        move: {
          speedRatio: 1
        }
      },
      impact: "ice",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.85, 0.45, 108, 0.3)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.5
      },
      area: {
        kind: "cone",
        range: 7,
        halfAngle: 30,
        followCaster: false
      },
      aoeStyle: "sheerCold",
      target: {
        enemy: {
          power: 108,
          status: [
            {
              kind: "frozen",
              multiplier: 0.45,
              duration: 2.5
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
