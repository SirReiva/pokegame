import type { PokemonAbilityKit } from './kit';

/**
 * Habilidades de Arceus (0493).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0493: PokemonAbilityKit<'0493'> = {
  moveset: ["golpeDivino", "tierraViva", "recuperacionArceus", "sentencia"],
  abilities: {
    "golpeDivino": {
      id: "golpeDivino",
      name: "Golpe Divino",
      type: "Normal",
      category: "physical",
      cooldown: 0.7,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        255,
        238,
        170
      ],
      description: "Zarpazo amplio cargado de luz divina. Ataque básico de Arceus; alcanza a varios rivales en cono.",
      animation: {
        cast: {
          clip: { name: "00400_attack01", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0,
        move: false,
        aim: false
      },
      active: {
        time: 0.2,
        move: false
      },
      impact: "slash",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.5,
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
    "tierraViva": {
      id: "tierraViva",
      name: "Tierra Viva",
      type: "Ground",
      category: "special",
      cooldown: 7,
      cooldownRepeat: false,
      color: [
        214,
        170,
        88
      ],
      description: "Concentra energía bajo el suelo y abre un área de 2,6 u a 5,5 u de distancia. 70 de potencia y ralentiza un 30 % durante 1,5 s.",
      animation: {
        windup: {
          clip: { name: "00461_rangeattack02_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "00450_rangeattack01", hitAt: 0.3 },
          fit: "trimEnd",
        },
      },
      startUp: {
        time: 0.45,
        move: false,
        aim: false
      },
      active: {
        time: 0.6,
        move: {
          speedRatio: 0.8
        }
      },
      impact: "ground",
      interruption: {
        phase: "startup",
        armor: 25
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.85
      },
      area: {
        kind: "circle",
        range: 5.5,
        radius: 2.6,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "ground",
      turnRate: 0,
      target: {
        enemy: {
          power: 70,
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
    "recuperacionArceus": {
      id: "recuperacionArceus",
      name: "Recuperación",
      type: "Normal",
      category: "special",
      cooldown: 9,
      cooldownRepeat: false,
      color: [
        255,
        238,
        190
      ],
      description: "Se concentra 0,75 s en un manto de luz: recupera el 25 % de su vida máxima y el 15 % de la de sus aliados en 3,2 u. Si el daño acumulado agota su armadura durante la concentración, se cancela.",
      animation: {
        cast: {
          clip: { name: "00461_rangeattack02_loop", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.75,
        move: false,
        aim: false
      },
      active: {
        time: 0.65,
        move: {
          speedRatio: 1
        }
      },
      impact: "hit",
      interruption: {
        phase: "startup",
        armor: 40
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.75
      },
      area: {
        kind: "circle",
        range: 0,
        radius: 3.2,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "recovery",
      turnRate: 0,
      target: {
        ally: {
          heal: {
            fraction: 0.15
          }
        },
        self: {
          heal: {
            fraction: 0.25
          }
        }
      }
    },
    "sentencia": {
      id: "sentencia",
      name: "Sentencia",
      type: "Normal",
      category: "special",
      cooldown: 9,
      cooldownRepeat: false,
      color: [
        255,
        236,
        180
      ],
      description: "Definitiva: carga 0,85 s y dispara un haz de luz divina de 10,5 u que atraviesa a todos los rivales en línea. 120 de potencia y ralentiza un 30 % durante 2 s.",
      animation: {
        windup: {
          clip: { name: "00461_rangeattack02_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "00450_rangeattack01", hitAt: 0.3 },
          fit: "trimEnd",
        },
      },
      startUp: {
        time: 0.85,
        move: false,
        aim: false
      },
      active: {
        time: 0.65,
        move: {
          speedRatio: 1
        }
      },
      impact: "aura",
      interruption: {
        phase: "startup",
        armor: 50
      },
      selfDamage: 0,
      shape: "beam",
      range: 10.5,
      radius: 0.6,
      beamStyle: "psychic",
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
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    }
  }
};
