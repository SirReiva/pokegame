import type { PokemonAbilityKit } from './kit';

/**
 * Habilidades de Alakazam (0065).
 *
 * Duelista psíquico de cristal: presiona a distancia con Psicorrayo, se
 * sostiene con Recuperación, cubre Siniestro con Onda Vasta y cierra con la
 * Premonición de predicción.
 */
export const POKEMON_0065: PokemonAbilityKit<'0065'> = {
  moveset: ["psicorrayo", "recuperacionAlakazam", "ondaVasta", "premonicionAlakazam"],
  abilities: {
    "psicorrayo": {
      id: "psicorrayo",
      name: "Psicorrayo",
      type: "Psychic",
      category: "special",
      cooldown: 0.62,
      cooldownRepeat: false,
      color: [
        255,
        120,
        210
      ],
      description: "Descarga psíquica rápida a media distancia. Ataque básico de Alakazam.",
      animation: {
        cast: {
          clip: { name: "rangeattack01", hitAt: 0.4 }
        }
      },
      startUp: {
        time: 0,
        move: false,
        aim: false
      },
      active: {
        time: 0.3,
        move: {
          speedRatio: 1
        }
      },
      impact: "psychic",
      interruption: false,
      selfDamage: 0,
      shape: "projectile",
      range: 8,
      radius: 0.28,
      speed: 20,
      projectileStyle: "psychic",
      target: {
        enemy: {
          power: 42,
          status: [],
          knockback: 0.1,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "recuperacionAlakazam": {
      id: "recuperacionAlakazam",
      name: "Recuperación",
      type: "Psychic",
      category: "status",
      cooldown: 12,
      cooldownRepeat: false,
      color: [
        255,
        170,
        230
      ],
      description: "Se concentra 0,6 s y recupera el 35 % de su vida máxima. Si el daño acumulado agota su armadura durante la concentración, se cancela.",
      animation: {
        cast: {
          clip: { name: "rangeattack02_loop", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.6,
        move: false,
        aim: false
      },
      active: {
        time: 0.4,
        move: {
          speedRatio: 1
        }
      },
      impact: "hit",
      interruption: {
        phase: "startup",
        armor: 40
      },
      selfDamage: 0,
      shape: "self",
      radius: 1.4,
      target: {
        self: {
          heal: {
            fraction: 0.35
          }
        }
      }
    },
    "ondaVasta": {
      id: "ondaVasta",
      name: "Onda Vasta",
      type: "Fighting",
      category: "special",
      cooldown: 6.5,
      cooldownRepeat: false,
      color: [
        255,
        170,
        110
      ],
      description: "Concentra energía y dispara una onda ancha de 10 u que hace 90 de potencia, ralentiza un 30 % durante 2 s y cubre a los rivales Siniestro.",
      animation: {
        cast: {
          clip: { name: "rangeattack02_loop", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.3,
        move: {
          speedRatio: 0.8
        },
        aim: false
      },
      active: {
        time: 0.5,
        move: {
          speedRatio: 1
        }
      },
      impact: "fighting",
      interruption: {
        phase: "startup",
        armor: 20
      },
      selfDamage: 0,
      shape: "projectile",
      range: 10,
      radius: 0.4,
      speed: 20,
      projectileStyle: "aura",
      target: {
        enemy: {
          power: 90,
          status: [
            {
              kind: "frozen",
              multiplier: 0.7,
              duration: 2
            }
          ],
          knockback: 0.2,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "premonicionAlakazam": {
      id: "premonicionAlakazam",
      name: "Premonición",
      type: "Psychic",
      category: "special",
      cooldown: 15,
      cooldownRepeat: false,
      color: [
        198,
        96,
        255
      ],
      description: "Definitiva: marca un punto a 7 u y, tras 0,9 s, cae una explosión de 3 u que hace el 100 % en el centro y el 50 % en el borde, y ralentiza un 30 % durante 2 s.",
      animation: {
        cast: {
          clip: { name: "rangeattack02_loop", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.9,
        move: {
          speedRatio: 0.8
        },
        aim: false
      },
      active: {
        time: 0.6,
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
        duration: 0.9
      },
      area: {
        kind: "circle",
        range: 7,
        radius: 3,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "psychic",
      turnRate: 0,
      target: {
        enemy: {
          power: 130,
          status: [
            {
              kind: "frozen",
              multiplier: 0.7,
              duration: 2
            }
          ],
          knockback: 0,
          hitStun: 0.15,
          falloff: {
            edgeRatio: 0.5
          },
          requiresLineOfSight: true
        }
      }
    }
  }
};
