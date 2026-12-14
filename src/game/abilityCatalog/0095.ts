import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Onix (0095).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0095: PokemonAbilityKit<'0095'> = {
  moveset: ["atadura", "lanzarrocas", "excavar", "fisura"],
  abilities: {
    "atadura": {
      id: "atadura",
      name: "Atadura",
      type: "Rock",
      category: "physical",
      cooldown: 0.7,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        182,
        161,
        54
      ],
      description: "Golpe de cuerpo rocoso que tritura y empuja. Ataque básico de Onix.",
      animation: {
        cast: {
          clip: { name: "attack01", hitAt: 0.391 }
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
        time: 0.225,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "rock",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.8,
        halfAngle: 65
      },
      target: {
        enemy: {
          power: 84,
          status: [],
          knockback: 0.55,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "lanzarrocas": {
      id: "lanzarrocas",
      name: "Lanzarrocas",
      type: "Rock",
      category: "physical",
      cooldown: 3.5,
      cooldownRepeat: false,
      color: [
        182,
        161,
        54
      ],
      description: "Lanza una roca a 8 u para presionar a distancia. Su herramienta para no ser kited.",
      animation: {
        windup: {
          clip: { name: "rangeattack02_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "rangeattack01", hitAt: 0.167 },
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
        time: 0.45,
        move: {
          speedRatio: 1
        }
      },
      impact: "rock",
      interruption: false,
      selfDamage: 0,
      shape: "projectile",
      range: 8,
      radius: 0.32,
      speed: 13,
      projectileStyle: "rock",
      target: {
        enemy: {
          power: 112,
          status: [],
          knockback: 0.3,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "excavar": {
      id: "excavar",
      name: "Excavar",
      type: "Ground",
      category: "physical",
      cooldown: 5.5,
      cooldownRepeat: false,
      color: [
        182,
        161,
        54
      ],
      description: "Se oculta bajo tierra durante 2 s: es invulnerable y gana un 50 % de velocidad. Al emerger, desata una erupción de 1,2 u centrada en sí mismo con 85 de potencia que empuja 1,2 u a los rivales alcanzados.",
      animation: {
        cast: {
          clip: { name: "attack01", hitAt: 0.391 }
        }
      },
      startUp: {
        time: 2,
        move: {
          speedRatio: 1.5
        },
        aim: false
      },
      active: {
        time: 0.4,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "ground",
      interruption: false,
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.75
      },
      area: {
        kind: "circle",
        range: 0,
        radius: 1.2,
        circles: [],
        circleFx: "each",
        followCaster: true
      },
      aoeStyle: "burrow",
      turnRate: 0,
      onStart: ({setCasterHidden,setCasterInvulnerable})=>{setCasterHidden(true);setCasterInvulnerable(true)},
      onCast: ({setCasterHidden,setCasterInvulnerable})=>{setCasterHidden(false);setCasterInvulnerable(false)},
      target: {
        enemy: {
          power: 95,
          status: [],
          knockback: 1.2,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "fisura": {
      id: "fisura",
      name: "Fisura",
      type: "Ground",
      category: "physical",
      cooldown: 11,
      cooldownRepeat: false,
      color: [
        182,
        161,
        54
      ],
      description: "Definitiva: abre una fisura de 3,4 u a 2,5 u de distancia. Golpea una vez con 155 de potencia, el 100 % en el centro y el 35 % en el borde.",
      animation: {
        cast: {
          clip: { name: "jumpup01_start", hitAt: 0.917 }
        }
      },
      startUp: {
        time: 0.6,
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
        armor: castStartupArmor(0.6, 0.6, 180, 0.35)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.75
      },
      area: {
        kind: "circle",
        range: 2.5,
        radius: 3.4,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "fissure",
      turnRate: 0,
      target: {
        enemy: {
          power: 180,
          status: [],
          knockback: 0.9,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    }
    }
};
