import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Ampharos (0181).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0181: PokemonAbilityKit<'0181'> = {
  moveset: ["impactruenoAmpharos", "ondaTruenoAmpharos", "pantallaDeLuz", "electrocanon"],
  abilities: {
    "impactruenoAmpharos": {
      id: "impactruenoAmpharos",
      name: "Impactrueno",
      type: "Electric",
      category: "special",
      cooldown: 0.85,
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
      description: "Descarga eléctrica de corto alcance. Ataque básico de Ampharos, fiable pero sin prisa.",
      animation: {
        cast: {
          clip: { name: "rangeattack01", hitAt: 0.4 }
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
      impact: "electric",
      interruption: false,
      selfDamage: 0,
      shape: "projectile",
      range: 7.5,
      radius: 0.26,
      speed: 15,
      projectileStyle: "electric",
      target: {
        enemy: {
          power: 45,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "ondaTruenoAmpharos": {
      id: "ondaTruenoAmpharos",
      name: "Onda Trueno",
      type: "Electric",
      category: "special",
      cooldown: 7,
      cooldownRepeat: false,
      color: [
        247,
        208,
        44
      ],
      description: "Proyectil eléctrico de 8,5 u que no hace daño: ralentiza un 35 % durante 2,5 s y paraliza, sumando 1,2 s a las habilidades que el rival tenga en enfriamiento.",
      animation: {
        cast: {
          clip: { name: "rangeattack02_loop", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.15,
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
      range: 8.5,
      radius: 0.32,
      speed: 15,
      projectileStyle: "electric",
      target: {
        enemy: {
          power: 0,
          status: [
            {
              kind: "frozen",
              multiplier: 0.65,
              duration: 2.5
            },
            {
              kind: "paralyzed",
              duration: 3
            }
          ],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "pantallaDeLuz": {
      id: "pantallaDeLuz",
      name: "Pantalla de Luz",
      type: "Psychic",
      category: "special",
      cooldown: 12,
      cooldownRepeat: false,
      color: [
        255,
        238,
        158
      ],
      description: "Levanta una pantalla de luz de 3,6 u durante 4 s: Ampharos y sus aliados ganan un 30 % de Defensa Especial y se libran de la ralentización y la parálisis. No cura.",
      animation: {
        cast: {
          clip: { name: "battleidle02", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.2,
        move: {
          speedRatio: 0.7
        },
        aim: false
      },
      active: {
        time: 0.3,
        move: {
          speedRatio: 1
        }
      },
      impact: "aura",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.2, 0.3, 0, 0.7)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.4
      },
      area: {
        kind: "circle",
        range: 0,
        radius: 3.6,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "ring",
      turnRate: 0,
      target: {
        ally: {
          buffs: [
            {
              stat: "spDefense",
              multiplier: 1.3,
              duration: 4
            }
          ],
          cleanse: ["frozen", "paralyzed"]
        },
        self: {
          buffs: [
            {
              stat: "spDefense",
              multiplier: 1.3,
              duration: 4
            }
          ],
          cleanse: ["frozen", "paralyzed"]
        }
      }
    },
    "electrocanon": {
      id: "electrocanon",
      name: "Electrocañón",
      type: "Electric",
      category: "special",
      cooldown: 9,
      cooldownRepeat: false,
      color: [
        255,
        238,
        88
      ],
      description: "Definitiva: carga 0,85 s con 45 de armadura y dispara un haz de 10,5 u que impacta solo al primer rival. 135 de potencia, ralentiza un 50 % durante 2 s y paraliza, sumando 1,5 s a sus enfriamientos.",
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
        time: 0.85,
        move: {
          speedRatio: 0.25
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
      impact: "electric",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.85, 0.5, 135, 0.25)
      },
      selfDamage: 0,
      shape: "beam",
      range: 10.5,
      radius: 0.228,
      beamStyle: "electric",
      stopsOnFirst: true,
      target: {
        enemy: {
          power: 135,
          status: [
            {
              kind: "frozen",
              multiplier: 0.5,
              duration: 2
            },
            {
              kind: "paralyzed",
              duration: 3
            }
          ],
          knockback: 0.2,
          hitStun: 0.25,
          requiresLineOfSight: true
        }
      }
    }
  }
};
