import type { PokemonAbilityKit } from './kit';

/**
 * Habilidades de Lucario (0448).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0448: PokemonAbilityKit<'0448'> = {
  moveset: ["garraMetal", "velocidadExtrema", "esferaAura", "combateCercano"],
  abilities: {
    "garraMetal": {
      id: "garraMetal",
      name: "Garra Metal",
      type: "Steel",
      category: "physical",
      cooldown: 0.5,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        176,
        198,
        228
      ],
      description: "Zarpazo de acero rápido y corto. Ataque básico de Lucario.",
      animation: {
        cast: {
          clip: { name: "attack02", hitAt: 0.333 }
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
        time: 0.16,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "steel",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2,
        halfAngle: 45
      },
      target: {
        enemy: {
          power: 56,
          status: [],
          knockback: 0.25,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "velocidadExtrema": {
      id: "velocidadExtrema",
      name: "Velocidad Extrema",
      type: "Normal",
      category: "physical",
      cooldown: 6,
      cooldownRepeat: false,
      color: [
        214,
        236,
        255
      ],
      description: "Se lanza a una velocidad imposible y golpea a los rivales del camino. Entrada y escape.",
      animation: {
        active: {
          clip: { name: "attack02" },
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
        time: 0.25,
        move: {
          speedRatio: 1
        }
      },
      impact: "fighting",
      interruption: false,
      selfDamage: 0,
      shape: "dash",
      range: 5.2,
      radius: 0.9,
      target: {
        enemy: {
          power: 60,
          status: [],
          knockback: 0.6,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "esferaAura": {
      id: "esferaAura",
      name: "Esfera Aura",
      type: "Fighting",
      category: "special",
      cooldown: 4.3,
      cooldownRepeat: false,
      color: [
        82,
        152,
        255
      ],
      description: "Proyectil de aura guiado. Alcance largo y golpe único; remata a los rivales que huyen.",
      animation: {
        windup: {
          clip: { name: "rangeattack02_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "attack01", hitAt: 0.2 },
          fit: "trimEnd",
        },
      },
      startUp: {
        time: 0.2,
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
      impact: "aura",
      interruption: false,
      selfDamage: 0,
      shape: "projectile",
      range: 10,
      radius: 0.32,
      speed: 15,
      projectileStyle: "aura",
      target: {
        enemy: {
          power: 73,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "combateCercano": {
      id: "combateCercano",
      name: "Combate Cercano",
      type: "Fighting",
      category: "physical",
      cooldown: 11.5,
      cooldownRepeat: false,
      color: [
        96,
        150,
        255
      ],
      description: "Definitiva: ráfaga de golpes de aura en un cono amplio. Mucho daño y empuje, pero exige acercarse.",
      animation: {
        windup: {
          clip: { name: "rangeattack02_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "attack02", hitAt: 0.333 },
          fit: "trimEnd",
        },
      },
      startUp: {
        time: 0.35,
        move: {
          speedRatio: 0.35
        },
        aim: false
      },
      active: {
        time: 0.325,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "fighting",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.4,
        halfAngle: 65
      },
      target: {
        enemy: {
          power: 148,
          status: [],
          knockback: 1.1,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    }
    }
};
