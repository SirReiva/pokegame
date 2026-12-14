import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Voltorb (0100).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0100: PokemonAbilityKit<'0100'> = {
  moveset: ["chispa", "rollout", "ondaTrueno", "explosion"],
  abilities: {
    "chispa": {
      id: "chispa",
      name: "Chispa",
      type: "Electric",
      category: "physical",
      cooldown: 0.52,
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
      description: "Descarga eléctrica de corto alcance. Ataque básico de Voltorb.",
      animation: {
        cast: {
          clip: { name: "00400_attack01", hitAt: 0.467 }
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
        time: 0.15,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "electric",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.3,
        halfAngle: 50
      },
      target: {
        enemy: {
          power: 120,
          status: [],
          knockback: 0.25,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "rollout": {
      id: "rollout",
      name: "Rollout",
      type: "Normal",
      category: "physical",
      cooldown: 4.5,
      cooldownRepeat: false,
      color: [
        247,
        208,
        44
      ],
      description: "Rueda 5 u hacia delante y arrolla a los rivales del camino. Entrada y escape.",
      animation: {
        active: {
          clip: { name: "00410_attack02" },
          fit: "stretch",
          hold: true,
        },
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
      impact: "electric",
      interruption: false,
      selfDamage: 0,
      shape: "dash",
      range: 5,
      radius: 0.95,
      target: {
        enemy: {
          power: 132,
          status: [],
          knockback: 0.6,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "ondaTrueno": {
      id: "ondaTrueno",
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
      description: "Proyectil eléctrico que ralentiza un 45 % durante 2,5 s. No hace daño.",
      animation: {
        cast: {
          clip: { name: "00461_rangeattack02_loop", hitAt: 0.5 }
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
      target: {
        enemy: {
          power: 0,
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
    "explosion": {
      id: "explosion",
      name: "Explosión",
      type: "Electric",
      category: "special",
      cooldown: 11,
      cooldownRepeat: false,
      color: [
        247,
        208,
        44
      ],
      description: "Definitiva: carga 0,6 s y detona un área de 4,2 u centrada en Voltorb. Se lleva el 20 % de su vida máxima, sin llegar nunca a 0.",
      animation: {
        cast: {
          clip: { name: "00461_rangeattack02_loop", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.6,
        move: {
          speedRatio: 0.2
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
        armor: castStartupArmor(0.6, 0.5, 244, 0.2)
      },
      selfDamage: 0.2,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.85
      },
      area: {
        kind: "circle",
        range: 0,
        radius: 4.2,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "explosion",
      prepareMovement: ({caster})=>({x:caster.x,z:caster.z}),
      turnRate: 0,
      target: {
        enemy: {
          power: 244,
          status: [],
          knockback: 1.2,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    }
    }
};
