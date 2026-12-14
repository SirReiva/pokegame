import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Cubone (0104).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0104: PokemonAbilityKit<'0104'> = {
  moveset: ["huesoPalo", "huesomerang", "golpeCabeza", "terremotoCubone"],
  abilities: {
    "huesoPalo": {
      id: "huesoPalo",
      name: "Hueso Palo",
      type: "Ground",
      category: "physical",
      cooldown: 0.62,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        226,
        191,
        101
      ],
      description: "Porrazo corto con el hueso. Golpe cuerpo a cuerpo fiable que levanta polvo. Ataque básico de Cubone.",
      animation: {
        cast: {
          clip: { name: "attack01", hitAt: 0.42 }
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
        time: 0.2,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "ground",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2,
        halfAngle: 55
      },
      target: {
        enemy: {
          power: 98,
          status: [],
          knockback: 0.35,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "huesomerang": {
      id: "huesomerang",
      name: "Huesomerang",
      type: "Ground",
      category: "physical",
      cooldown: 4.8,
      cooldownRepeat: false,
      color: [
        226,
        191,
        101
      ],
      description: "Lanza dos huesos seguidos a 9 u. Cada uno hace 62 de potencia; su herramienta para castigar a distancia sin acercarse.",
      animation: {
        cast: {
          clip: { name: "rangeattack01", hitAt: 0.25 }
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
        time: 0.5,
        move: {
          speedRatio: 1
        }
      },
      impact: "rock",
      interruption: false,
      selfDamage: 0,
      shape: "projectile",
      range: 9,
      radius: 0.32,
      speed: 15,
      volley: {
        count: 2,
        interval: 0.16,
        spreadDeg: 0
      },
      projectileStyle: "bone",
      target: {
        enemy: {
          power: 62,
          status: [],
          knockback: 0.25,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "golpeCabeza": {
      id: "golpeCabeza",
      name: "Golpe Cabeza",
      type: "Normal",
      category: "physical",
      cooldown: 5.5,
      cooldownRepeat: false,
      color: [
        226,
        191,
        101
      ],
      description: "Baja la cabeza y embiste 4,4 u con 101 de potencia y 1,3 u de empuje. Su herramienta para entrar y salir.",
      animation: {
        windup: {
          clip: { name: "attack03_start" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "attack03_loop" },
          fit: "stretch",
          hold: true,
        },
      },
      startUp: {
        time: 0.2,
        move: false,
        aim: false
      },
      active: {
        time: 0.32,
        move: {
          speedRatio: 1
        }
      },
      impact: "hit",
      interruption: {
        phase: "startup",
        armor: 20
      },
      selfDamage: 0,
      shape: "dash",
      range: 4.4,
      radius: 0.85,
      stopsOnEnemies: true,
      target: {
        enemy: {
          power: 101,
          status: [],
          knockback: 1.3,
          hitStun: 0.3,
          requiresLineOfSight: true
        }
      }
    },
    "terremotoCubone": {
      id: "terremotoCubone",
      name: "Terremoto",
      type: "Ground",
      category: "physical",
      cooldown: 11,
      cooldownRepeat: false,
      color: [
        226,
        191,
        101
      ],
      description: "Definitiva: salta y golpea el suelo. Área de 3,2 u centrada en Cubone; 136 de potencia en el centro, 55 % en el borde y 0,8 u de empuje.",
      animation: {
        cast: {
          clip: { name: "jumpup01_start", hitAt: 0.917 }
        }
      },
      startUp: {
        time: 0.5,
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
      impact: "ground",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.5, 0.6, 136, 0.35)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.85
      },
      area: {
        kind: "circle",
        range: 0,
        radius: 3.2,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "ground",
      turnRate: 0,
      target: {
        enemy: {
          power: 136,
          status: [],
          knockback: 0.8,
          hitStun: 0.2,
          falloff: {
            edgeRatio: 0.55
          },
          requiresLineOfSight: true
        }
      }
    }
  }
};
