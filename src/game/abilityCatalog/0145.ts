import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Zapdos (0145).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0145: PokemonAbilityKit<'0145'> = {
  moveset: ["picoTaladro", "ondaTruenoZapdos", "descarga", "trueno"],
  abilities: {
    "picoTaladro": {
      id: "picoTaladro",
      name: "Pico Taladro",
      type: "Flying",
      category: "physical",
      cooldown: 0.6,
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
      description: "Picotazo giratorio de corto alcance. Ataque básico de Zapdos.",
      animation: {
        cast: {
          clip: { name: "20400_attack01", hitAt: 0.429 }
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
          power: 56,
          status: [],
          knockback: 0.4,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "ondaTruenoZapdos": {
      id: "ondaTruenoZapdos",
      name: "Onda Trueno",
      type: "Electric",
      category: "special",
      cooldown: 4,
      cooldownRepeat: false,
      color: [
        247,
        208,
        44
      ],
      description: "Abanico de tres proyectiles eléctricos repartidos en 20° que viajan 9 u. Cada uno hace 18 de potencia y ralentiza un 45 % durante 2,5 s.",
      animation: {
        cast: {
          clip: { name: "20461_rangeattack02_loop", hitAt: 0.5 }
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
        time: 0.35,
        move: {
          speedRatio: 1
        }
      },
      impact: "electric",
      interruption: false,
      selfDamage: 0,
      shape: "projectile",
      range: 9,
      radius: 0.3,
      speed: 16,
      projectileStyle: "electric",
      volley:{
        count: 3,
        interval: 0,
        spreadDeg: 20
      },
      target: {
        enemy: {
          power: 18,
          status: [
            {
              kind: "frozen",
              multiplier: 0.55,
              duration: 2.5
            }
          ],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "descarga": {
      id: "descarga",
      name: "Descarga",
      type: "Electric",
      category: "special",
      cooldown: 8,
      cooldownRepeat: false,
      color: [
        247,
        208,
        44
      ],
      description: "Descarga eléctrica de 3,2 u de radio alrededor de Zapdos: 69 de potencia y ralentización del 30 % durante 1,5 s.",
      animation: {
        windup: {
          clip: { name: "20461_rangeattack02_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "20450_rangeattack01", hitAt: 0.429 },
          fit: "trimEnd",
        },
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
      impact: "electric",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.3, 0.5, 69, 1)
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
        radius: 3.2,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "explosion",
      turnRate: 0,
      target: {
        enemy: {
          power: 69,
          status: [
            {
              kind: "frozen",
              multiplier: 0.7,
              duration: 1.5
            }
          ],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "trueno": {
      id: "trueno",
      name: "Trueno",
      type: "Electric",
      category: "special",
      cooldown: 9,
      cooldownRepeat: false,
      color: [
        255,
        238,
        88
      ],
      description: "Definitiva: marca un punto a 6 u y, tras 0,85 s, cae un rayo ramificado en tres impactos de 2 u de radio: el principal en el punto marcado y dos ramas en abanico hacia delante. 134 de potencia en toda el área, empuja 1 u y ralentiza un 35 % durante 2 s.",
      animation: {
        cast: {
          clip: { name: "20461_rangeattack02_loop", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.85,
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
      impact: "electric",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.85, 0.6, 134, 0.35)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.95
      },
      area: {
        kind: "circle",
        range: 6,
        radius: 3.6,
        circles: [
          {
            offsetX: 0,
            offsetZ: 0,
            radius: 2
          },
          {
            offsetX: 3.676,
            offsetZ: 2.122,
            radius: 2
          },
          {
            offsetX: -3.676,
            offsetZ: 2.122,
            radius: 2
          }
        ],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "thunder",
      turnRate: 0,
      target: {
        enemy: {
          power: 134,
          status: [
            {
              kind: "frozen",
              multiplier: 0.65,
              duration: 2
            }
          ],
          knockback: 1,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    }
    }
};
