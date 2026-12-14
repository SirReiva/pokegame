import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Gardevoir (0282).
 *
 * Maga hada de medio alcance: presiona con Voz Cautivadora, se sostiene con
 * Beso Drenaje si le entran, se potencia con Paz Mental y cierra con Fuerza
 * Lunar.
 */
export const POKEMON_0282: PokemonAbilityKit<'0282'> = {
  moveset: ["vozCautivadora", "besoDrenaje", "pazMental", "fuerzaLunar"],
  abilities: {
    "vozCautivadora": {
      id: "vozCautivadora",
      name: "Voz Cautivadora",
      type: "Fairy",
      category: "special",
      cooldown: 0.75,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        249,
        85,
        135
      ],
      description: "Onda sonora de hada a media distancia. Ataque básico de Gardevoir.",
      animation: {
        cast: {
          clip: { name: "rangeattack01", hitAt: 0.4 }
        }
      },
      startUp: {
        time: 0.1,
        move: {
          speedRatio: 0.35
        },
        aim: false
      },
      active: {
        time: 0.25,
        move: {
          speedRatio: 1
        }
      },
      impact: "psychic",
      interruption: false,
      selfDamage: 0,
      shape: "projectile",
      range: 7.5,
      radius: 0.3,
      speed: 18,
      projectileStyle: "psychic",
      target: {
        enemy: {
          power: 44,
          status: [],
          knockback: 0.1,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "besoDrenaje": {
      id: "besoDrenaje",
      name: "Beso Drenaje",
      type: "Fairy",
      category: "special",
      cooldown: 6,
      cooldownRepeat: false,
      color: [
        255,
        130,
        180
      ],
      description: "Besos de hada a corta distancia: 62 de potencia y empuje leve. Si impacta, cura el 16 % de la vida máxima de Gardevoir.",
      animation: {
        cast: {
          clip: { name: "attack01", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.16,
        move: {
          speedRatio: 0.35
        },
        aim: false
      },
      active: {
        time: 0.22,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "aura",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.4,
        halfAngle: 50
      },
      target: {
        enemy: {
          power: 62,
          status: [],
          knockback: 0.3,
          hitStun: 0.2,
          requiresLineOfSight: true
        },
        self: {
          heal: {
            fraction: 0.16
          },
          healOnHit: true
        }
      }
    },
    "pazMental": {
      id: "pazMental",
      name: "Paz Mental",
      type: "Psychic",
      category: "status",
      cooldown: 12,
      cooldownRepeat: false,
      color: [
        214,
        122,
        255
      ],
      description: "Se concentra 0,45 s y aumenta un 30 % su Ataque Especial y un 25 % su Defensa Especial durante 4,5 s. Si el daño acumulado agota su armadura, se cancela.",
      animation: {
        cast: {
          clip: { name: "rangeattack02_loop", hitAt: 0.5 }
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
        time: 0.45,
        move: {
          speedRatio: 1
        }
      },
      impact: "hit",
      interruption: {
        phase: "startup",
        armor: 35
      },
      selfDamage: 0,
      shape: "self",
      radius: 1.2,
      target: {
        self: {
          buffs: [
            {
              stat: "spAttack",
              multiplier: 1.3,
              duration: 4.5
            },
            {
              stat: "spDefense",
              multiplier: 1.25,
              duration: 4.5
            }
          ]
        }
      }
    },
    "fuerzaLunar": {
      id: "fuerzaLunar",
      name: "Fuerza Lunar",
      type: "Fairy",
      category: "special",
      cooldown: 16,
      cooldownRepeat: false,
      color: [
        255,
        120,
        190
      ],
      description: "Definitiva: carga 0,65 s con armadura y dispara un haz lunar de 10 u que atraviesa a todos los rivales en línea. 120 de potencia y ralentiza un 35 % durante 2 s.",
      animation: {
        windup: {
          clip: { name: "charge01_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "rangeattack01", hitAt: 0.4 },
          fit: "trimEnd",
        },
      },
      startUp: {
        time: 0.65,
        move: {
          speedRatio: 0.35
        },
        aim: {
          maxAngle: 60,
          turnRate: 240
        }
      },
      active: {
        time: 0.65,
        move: {
          speedRatio: 1
        }
      },
      impact: "psychic",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.65, 0.65, 120, 0.35)
      },
      selfDamage: 0,
      shape: "beam",
      range: 10,
      radius: 0.4,
      beamStyle: "psychic",
      target: {
        enemy: {
          power: 120,
          status: [
            {
              kind: "frozen",
              multiplier: 0.65,
              duration: 2
            }
          ],
          knockback: 0,
          hitStun: 0.2,
          requiresLineOfSight: true
        }
      }
    }
  }
};
