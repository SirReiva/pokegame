import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Gengar (0094).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0094: PokemonAbilityKit<'0094'> = {
  moveset: ["lenguetazo", "bolaSombra", "bombaLodo", "comeSuenos"],
  abilities: {
    "lenguetazo": {
      id: "lenguetazo",
      name: "Lengüetazo",
      type: "Ghost",
      category: "physical",
      cooldown: 0.7,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        150,
        110,
        220
      ],
      description: "Lengüetazo fantasmal de corto alcance. Ataque básico de Gengar.",
      // Montaje propio de Gengar: una sola animación cubre startup + active.
      // `hitAt` es la fracción real del clip donde pega la lengua.
      animation: {
        cast: {
          clip: { name: "attack01 [set2]", hitAt: 0.4 }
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
        time: 0.36,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "hit",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2,
        halfAngle: 50
      },
      target: {
        enemy: {
          power: 42,
          status: [],
          knockback: 0.25,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "bolaSombra": {
      id: "bolaSombra",
      name: "Bola Sombra",
      type: "Ghost",
      category: "special",
      cooldown: 6,
      cooldownRepeat: false,
      color: [
        150,
        110,
        220
      ],
      description: "Proyectil de energía fantasmal. El golpe principal a distancia de Gengar.",
      animation: {
        cast: {
          clip: { name: "rangeattack01", hitAt: 0.625 }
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
        time: 0.45,
        move: {
          speedRatio: 1
        }
      },
      impact: "ghost",
      interruption: false,
      selfDamage: 0,
      shape: "projectile",
      range: 8.5,
      radius: 0.3,
      speed: 14,
      projectileStyle: "ghost",
      target: {
        enemy: {
          power: 56,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "bombaLodo": {
      id: "bombaLodo",
      name: "Bomba Lodo",
      type: "Poison",
      category: "special",
      cooldown: 9,
      cooldownRepeat: false,
      color: [
        150,
        90,
        180
      ],
      description: "Lanza una bomba de lodo a 6,5 u: deja un charco de 2,4 u durante 2,5 s que hace 20 de daño por segundo, ralentiza un 25 % y envenena 3 s (5 PV/s).",
      animation: {
        cast: {
          clip: { name: "rangeattack02_loop", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.35,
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
      impact: "poison",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.35, 0.5, 20, 1)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "overtime-global",
        duration: 2.5,
        tickInterval: 0.5
      },
      area: {
        kind: "circle",
        range: 6.5,
        radius: 2.4,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "poison",
      turnRate: 0,
      target: {
        enemy: {
          power: 20,
          status: [
            {
              kind: "poisoned",
              damage: 5,
              duration: 3
            },
            {
              kind: "frozen",
              multiplier: 0.75,
              duration: 1.5
            }
          ],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "comeSuenos": {
      id: "comeSuenos",
      name: "Come Sueños",
      type: "Ghost",
      category: "special",
      cooldown: 11,
      cooldownRepeat: false,
      color: [
        160,
        120,
        235
      ],
      description: "Definitiva: haz fantasma de 8 u y 74 de potencia que cura el 15 % de la vida máxima de Gengar si impacta en al menos un enemigo.",
      animation: {
        cast: {
          clip: { name: "rangeattack02_loop", hitAt: 0.5 }
        }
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
      impact: "ghost",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.25, 0.55, 74, 0.35)
      },
      selfDamage: 0,
      shape: "beam",
      range: 8,
      radius: 0.273,
      beamStyle: "ghost",
      target: {
        enemy: {
          power: 74,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        },
        self: {
          heal: {
            fraction: 0.15
          },
          healOnHit: true
        }
      }
    }
    }
};
