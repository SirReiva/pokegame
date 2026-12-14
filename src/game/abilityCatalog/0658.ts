import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Greninja (0658).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0658: PokemonAbilityKit<'0658'> = {
  moveset: ["shurikenAgua", "tajoUmbro", "sombraVil", "pulsoUmbro"],
  abilities: {
    "shurikenAgua": {
      id: "shurikenAgua",
      name: "Shuriken de Agua",
      type: "Water",
      category: "special",
      cooldown: 0.65,
      cooldownRepeat: false,
      color: [
        112,
        196,
        255
      ],
      description: "Lanza un shuriken de agua que gira en el aire. Ataque básico a media distancia de Greninja.",
      animation: {
        cast: {
          clip: { name: "pm0725_11_00_00450_rangeattack01", hitAt: 0.148 }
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
      impact: "shuriken",
      interruption: false,
      selfDamage: 0,
      shape: "projectile",
      range: 9,
      radius: 0.24,
      speed: 20,
      projectileStyle: "shuriken",
      target: {
        enemy: {
          power: 42,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "tajoUmbro": {
      id: "tajoUmbro",
      name: "Tajo Umbrío",
      type: "Dark",
      category: "physical",
      cooldown: 1.4,
      cooldownRepeat: false,
      color: [
        154,
        120,
        232
      ],
      description: "Zarpazo de sombra rápido. Castiga al rival que se acerca demasiado.",
      animation: {
        cast: {
          clip: { name: "pm0725_11_00_00400_attack01", hitAt: 0.154 }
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
      impact: "dark",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.1,
        halfAngle: 55
      },
      target: {
        enemy: {
          power: 65,
          status: [],
          knockback: 0.35,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "sombraVil": {
      id: "sombraVil",
      name: "Sombra Vil",
      type: "Dark",
      category: "physical",
      cooldown: 7,
      cooldownRepeat: false,
      color: [
        128,
        100,
        216
      ],
      description: "Se desliza por las sombras 4,8 u y golpea a los rivales del camino. Entrada y escape.",
      animation: {
        active: {
          clip: { name: "pm0725_11_00_00410_attack02" },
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
        time: 0.26,
        move: {
          speedRatio: 1
        }
      },
      impact: "dark",
      interruption: false,
      selfDamage: 0,
      shape: "dash",
      range: 4.8,
      radius: 0.85,
      target: {
        enemy: {
          power: 50,
          status: [],
          knockback: 0.5,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "pulsoUmbro": {
      id: "pulsoUmbro",
      name: "Pulso Umbrío",
      type: "Dark",
      category: "special",
      cooldown: 10,
      cooldownRepeat: false,
      color: [
        124,
        92,
        224
      ],
      description: "Definitiva: descarga un haz de energía oscura que atraviesa la línea de tiro.",
      animation: {
        windup: {
          clip: { name: "pm0725_11_00_00461_rangeattack02_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "pm0725_11_00_00450_rangeattack01", hitAt: 0.148 },
          fit: "trimEnd",
        },
      },
      startUp: {
        time: 0.25,
        move: {
          speedRatio: 0.35
        },
        aim: {
          maxAngle: 60,
          turnRate: 240
        }
      },
      active: {
        time: 0.55,
        move: {
          speedRatio: 1
        }
      },
      impact: "dark",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.25, 0.55, 85, 0.35)
      },
      selfDamage: 0,
      shape: "beam",
      range: 9.5,
      radius: 0.273,
      beamStyle: "dark",
      target: {
        enemy: {
          power: 85,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    }
    }
};
