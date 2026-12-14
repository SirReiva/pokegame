import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Charmander (0004).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0004: PokemonAbilityKit<'0004'> = {
  moveset: ["ascuas", "giroFuego", "lanzallamas", "anilloIgneo"],
  abilities: {
    "ascuas": {
      id: "ascuas",
      name: "Ascuas",
      type: "Fire",
      category: "special",
      cooldown: 0.25,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        246,
        146,
        58
      ],
      description: "Chispa de fuego de corto alcance. Básica de Fuego de Charmander.",
      animation: {
        cast: {
          clip: { name: "attack01", hitAt: 0.417 }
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
      impact: "fire",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 1.9,
        halfAngle: 45
      },
      target: {
        enemy: {
          power: 70,
          status: [],
          knockback: 0.25,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "giroFuego": {
      id: "giroFuego",
      name: "Giro Fuego",
      type: "Fire",
      category: "special",
      cooldown: 6,
      cooldownRepeat: false,
      color: [
        255,
        132,
        40
      ],
      description: "Remolino de fuego que gira alrededor de Charmander: 43 de daño por segundo durante 2,4 s y ralentiza un 20 % durante 1,5 s a quien siga dentro.",
      animation: [],
      startUp: {
        time: 0.5,
        move: {
          speedRatio: 1
        },
        aim: false
      },
      active: {
        time: 0.45,
        move: {
          speedRatio: 1
        }
      },
      impact: "fire",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.5, 0.45, 43, 1)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "overtime-global",
        duration: 2.4,
        tickInterval: 0.4
      },
      area: {
        kind: "circle",
        range: 0,
        radius: 1.7,
        circles: [],
        circleFx: "each",
        followCaster: true
      },
      aoeStyle: "whirl",
      turnRate: 0,
      target: {
        enemy: {
          power: 43,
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
    "lanzallamas": {
      id: "lanzallamas",
      name: "Lanzallamas",
      type: "Fire",
      category: "special",
      cooldown: 5.8,
      cooldownRepeat: false,
      color: [
        255,
        138,
        42
      ],
      description: "Chorro de fuego instantáneo que atraviesa a los rivales en línea y les aplica quemadura (6 PV/s durante 3 s).",
      animation: {
        cast: {
          clip: { name: "rangeattack02_loop", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.35,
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
      impact: "fire",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.35, 0.5, 120, 0.35)
      },
      selfDamage: 0,
      shape: "beam",
      range: 9.5,
      radius: 0.26,
      beamStyle: "fire",
      target: {
        enemy: {
          power: 120,
          status: [
            {
              kind: "burned",
              damage: 6,
              duration: 3
            }
          ],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "anilloIgneo": {
      id: "anilloIgneo",
      name: "Anillo Ígneo",
      type: "Fire",
      category: "special",
      cooldown: 12,
      cooldownRepeat: false,
      color: [
        255,
        92,
        30
      ],
      description: "Definitiva: explosión de fuego instantánea con un breve estallido de llamas.",
      animation: {
        cast: {
          clip: { name: "rangeattack02_loop", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.75,
        move: {
          speedRatio: 0.35
        },
        aim: false
      },
      active: {
        time: 0.7,
        move: {
          speedRatio: 1
        }
      },
      impact: "fire",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.75, 0.7, 155, 0.35)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.5
      },
      area: {
        kind: "circle",
        range: 4.2,
        radius: 3.1,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "fire",
      turnRate: 0,
      target: {
        enemy: {
          power: 155,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "aranazo": {
      id: "aranazo",
      name: "Arañazo",
      type: "Normal",
      category: "physical",
      cooldown: 0.3,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        246,
        236,
        220
      ],
      description: "Zarpazo rápido cuerpo a cuerpo. Ataque básico de Charmander.",
      animation: {
        cast: {
          clip: { name: "attack01", hitAt: 0.5 }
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
      impact: "slash",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 1.7,
        halfAngle: 45
      },
      target: {
        enemy: {
          power: 55,
          status: [],
          knockback: 0.35,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    }
    }
};
