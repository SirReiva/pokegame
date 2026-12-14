import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Rayquaza (0384).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0384: PokemonAbilityKit<'0384'> = {
  moveset: ["garraDraco", "vueloDraco", "furiaDraco", "ascensoDraco"],
  abilities: {
    "garraDraco": {
      id: "garraDraco",
      name: "Garra Dragón",
      type: "Dragon",
      category: "physical",
      cooldown: 0.7,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        96,
        200,
        120
      ],
      description: "Zarpazo amplio cargado de energía dracónica. Golpe básico de Rayquaza; alcanza a varios rivales en cono.",
      animation: {
        cast: {
          clip: { name: "attack01 [set2]", hitAt: 0.368 }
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
      impact: "slash",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.4,
        halfAngle: 60
      },
      target: {
        enemy: {
          power: 50,
          status: [],
          knockback: 0.4,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "vueloDraco": {
      id: "vueloDraco",
      name: "Vuelo Dragón",
      type: "Flying",
      category: "physical",
      cooldown: 6,
      cooldownRepeat: false,
      color: [
        96,
        200,
        120
      ],
      description: "Se enrosca y se lanza 5,5 u en línea recta, arrollando a quien encuentre con 70 de potencia y 0,9 u de empuje. Su herramienta para entrar o escapar.",
      animation: {
        windup: {
          clip: { name: "rangeattack02_loop [set2]" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "attack01 [set2]" },
          fit: "stretch",
          hold: true,
        },
      },
      startUp: {
        time: 0.25,
        move: false,
        aim: false
      },
      active: {
        time: 0.3,
        move: {
          speedRatio: 1
        }
      },
      impact: "air",
      interruption: false,
      selfDamage: 0,
      shape: "dash",
      range: 5.5,
      radius: 0.95,
      target: {
        enemy: {
          power: 70,
          status: [],
          knockback: 0.9,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "furiaDraco": {
      id: "furiaDraco",
      name: "Furia Dragón",
      type: "Dragon",
      category: "special",
      cooldown: 9,
      cooldownRepeat: false,
      color: [
        128,
        96,
        230
      ],
      description: "Carga 0,55 s y exhala un haz dracónico de 9,5 u que atraviesa a todos los rivales en línea. 72 de potencia y 30 % de ralentización durante 1,5 s.",
      animation: {
        windup: {
          clip: { name: "rangeattack02_loop [set2]" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "rangeattack01 [set2]", hitAt: 0.077 },
          fit: "trimEnd",
        },
      },
      startUp: {
        time: 0.55,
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
      impact: "psychic",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.55, 0.55, 72, 0.35)
      },
      selfDamage: 0,
      shape: "beam",
      range: 9.5,
      radius: 0.325,
      beamStyle: "psychic",
      target: {
        enemy: {
          power: 72,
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
    "ascensoDraco": {
      id: "ascensoDraco",
      name: "Ascenso Draco",
      type: "Flying",
      category: "physical",
      cooldown: 17,
      cooldownRepeat: false,
      color: [
        96,
        200,
        120
      ],
      description: "Definitiva: se eleva durante 1 s invulnerable y un 40 % más rápido, y cae en picado sobre su posición con una onda de 3,2 u. 108 de potencia, el 100 % en el centro y el 35 % en el borde, empuja 1,1 u y ralentiza un 35 % durante 2 s.",
      animation: {
        windup: {
          clip: { name: "rangeattack02_loop [set2]" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "attack01 [set2]", hitAt: 0.368 },
          fit: "trimEnd",
        },
      },
      startUp: {
        time: 1,
        move: {
          speedRatio: 1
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
      interruption: false,
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.9
      },
      area: {
        kind: "circle",
        range: 0,
        radius: 3.2,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "air",
      prepareMovement: ({caster})=>({x:caster.x,z:caster.z}),
      turnRate: 0,
      onStart: ({targets,applyBuff,setCasterHidden,setCasterInvulnerable})=>{setCasterHidden(true);setCasterInvulnerable(true);const self=targets.find(target=>target.isSelf);if(self){applyBuff(self,{stat:"speed",multiplier:1.4,duration:1})}},
      onCast: ({setCasterHidden,setCasterInvulnerable})=>{setCasterHidden(false);setCasterInvulnerable(false)},
      target: {
        enemy: {
          power: 108,
          status: [
            {
              kind: "frozen",
              multiplier: 0.65,
              duration: 2
            }
          ],
          knockback: 1.1,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    }
    }
};
