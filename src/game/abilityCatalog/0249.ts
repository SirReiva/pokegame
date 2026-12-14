import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Lugia (0249).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0249: PokemonAbilityKit<'0249'> = {
  moveset: ["ondaMental", "marea", "ciclon", "aerochorro"],
  abilities: {
    "ondaMental": {
      id: "ondaMental",
      name: "Onda Mental",
      type: "Psychic",
      category: "special",
      cooldown: 0.8,
      cooldownRepeat: false,
      color: [
        138,
        169,
        232
      ],
      description: "Proyectil psíquico compacto de 8,5 u. 47 de potencia y cadencia alta. Ataque básico de Lugia.",
      animation: {
        cast: {
          clip: { name: "20450_rangeattack01", hitAt: 0.083 }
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
      impact: "psychic",
      interruption: false,
      selfDamage: 0,
      shape: "projectile",
      range: 8.5,
      radius: 0.28,
      speed: 14,
      projectileStyle: "psychic",
      target: {
        enemy: {
          power: 47,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "marea": {
      id: "marea",
      name: "Marea",
      type: "Water",
      category: "special",
      cooldown: 11,
      cooldownRepeat: false,
      color: [
        96,
        178,
        240
      ],
      description: "Extiende una marea de 3,2 u a 4,5 u de distancia que permanece 2,5 s: 30 de daño por segundo y ralentiza un 30 % durante 1,2 s a quien siga dentro.",
      animation: {
        windup: {
          clip: { name: "10461_rangeattack02_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "20450_rangeattack01", hitAt: 0.083 },
          fit: "trimEnd",
        },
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
      impact: "water",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.35, 0.5, 30, 1)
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
        range: 4.5,
        radius: 3.2,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "water",
      turnRate: 0,
      target: {
        enemy: {
          power: 30,
          status: [
            {
              kind: "frozen",
              multiplier: 0.7,
              duration: 1.2
            }
          ],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "ciclon": {
      id: "ciclon",
      name: "Ciclón",
      type: "Flying",
      category: "special",
      cooldown: 4.6,
      cooldownRepeat: false,
      color: [
        198,
        224,
        255
      ],
      description: "Golpe de ala que desata un ciclón de tres vórtices separados que giran alrededor de un ojo central mientras el conjunto avanza 10 u hacia delante con un vaivén senoidal de 0,6 u: 45 de daño por segundo durante 2,5 s y ralentiza un 35 % durante 1,5 s a quien siga dentro.",
      animation: {
        windup: {
          clip: { name: "10461_rangeattack02_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "20450_rangeattack01", hitAt: 0.083 },
          fit: "trimEnd",
        },
      },
      startUp: {
        time: 0.3,
        move: {
          speedRatio: 0.35
        },
        aim: false
      },
      active: {
        time: 0.55,
        move: {
          speedRatio: 1
        }
      },
      impact: "air",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.3, 0.55, 45, 0.35)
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
        range: 2,
        radius: 2,
        circles: [
          {
            offsetX: 0,
            offsetZ: 1.45,
            radius: 1.15
          },
          {
            offsetX: 1.256,
            offsetZ: -0.725,
            radius: 1.15
          },
          {
            offsetX: -1.256,
            offsetZ: -0.725,
            radius: 1.15
          }
        ],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "cyclone",
      movement: ({originX,originZ,dirX,dirZ,elapsed,duration})=>{const progress=Math.min(1,elapsed/duration);const travel=progress*10;const sway=Math.sin(progress*Math.PI*4)*.6;const base=Math.atan2(dirX,dirZ);const spin=base+elapsed*2;return{x:originX+dirX*travel-dirZ*sway,z:originZ+dirZ*travel+dirX*sway,dirX:Math.sin(spin),dirZ:Math.cos(spin)}},
      turnRate: 0,
      target: {
        enemy: {
          power: 45,
          status: [
            {
              kind: "frozen",
              multiplier: 0.65,
              duration: 1.5
            }
          ],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "aerochorro": {
      id: "aerochorro",
      name: "Aerochorro",
      type: "Flying",
      category: "special",
      cooldown: 18,
      cooldownRepeat: false,
      color: [
        138,
        169,
        232
      ],
      description: "Definitiva: carga 0,8 s y dispara un chorro de aire de 11 u que atraviesa a todos los rivales en línea. 120 de potencia, empuja 2,2 u y ralentiza un 30 % durante 2 s.",
      animation: {
        windup: {
          clip: { name: "10461_rangeattack02_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "20450_rangeattack01", hitAt: 0.083 },
          fit: "trimEnd",
        },
      },
      startUp: {
        time: 0.8,
        move: {
          speedRatio: 0.35
        },
        aim: {
          maxAngle: 60,
          turnRate: 240
        }
      },
      active: {
        time: 0.65,
        move: {
          speedRatio: 1
        }
      },
      impact: "air",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.8, 0.65, 120, 0.35)
      },
      selfDamage: 0,
      shape: "beam",
      range: 11,
      radius: 0.358,
      beamStyle: "air",
      target: {
        enemy: {
          power: 120,
          status: [
            {
              kind: "frozen",
              multiplier: 0.7,
              duration: 2
            }
          ],
          knockback: 2.2,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    }
    }
};
