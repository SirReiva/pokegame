import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Tinkaton (0959).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0959: PokemonAbilityKit<'0959'> = {
  moveset: ["martillazo", "carantona", "cadenaMartillo", "martilloGigaton"],
  abilities: {
    "martillazo": {
      id: "martillazo",
      name: "Martillazo",
      type: "Steel",
      category: "physical",
      cooldown: 0.7,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        190,
        208,
        232
      ],
      description: "Golpe seco con el martillo. Ataque básico de Tinkaton, corto pero con buen empuje.",
      animation: {
        cast: {
          clip: { name: "Ranged Attack - Hammer Thrust", hitAt: 0.4 },
          fullBody: true
        }
      },
      startUp: {
        time: 0.12,
        move: {
          speedRatio: 0.35
        },
        aim: false
      },
      active: {
        time: 0.24,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "hit",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.15,
        halfAngle: 55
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
    },
    "carantona": {
      id: "carantona",
      name: "Carantoña",
      type: "Fairy",
      category: "physical",
      cooldown: 5.5,
      cooldownRepeat: false,
      color: [
        240,
        140,
        190
      ],
      description: "Se lanza jugueteando con el martillo y arrolla al rival. Entrada corta con empuje.",
      animation: {
        active: {
          clip: { name: "Close Attack - Jumping Hammer Slam" },
          fit: "stretch",
          hold: true,
          fullBody: true,
        },
      },
      startUp: {
        time: 0.08,
        move: false,
        aim: false
      },
      active: {
        time: 0.24,
        move: {
          speedRatio: 1
        }
      },
      impact: "aura",
      interruption: false,
      selfDamage: 0,
      shape: "dash",
      range: 4.2,
      radius: 0.85,
      target: {
        enemy: {
          power: 60,
          status: [],
          knockback: 0.5,
          hitStun: 0.15,
          requiresLineOfSight: true
        },
        self:{
          buffs: [{
            duration: 2,
            multiplier: 1.5,
            stat: 'defense'
          }]
        }
      }
    },
    "cadenaMartillo": {
      id: "cadenaMartillo",
      name: "Cadena Martillo",
      type: "Steel",
      category: "physical",
      cooldown: 9,
      cooldownRepeat: false,
      color: [
        214,
        228,
        246
      ],
      description: "Lanza el martillo sujeto por una cadena: engancha al primer rival, lo arrastra hasta ti y lo deja a tiro del siguiente golpe.",
      animation: {
        cast: {
          clip: { name: "Ranged Attack - Hammer Thrust", hitAt: 0.4 }
        }
      },
      startUp: {
        time: 0.25,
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
      impact: "steel",
      interruption: {
        phase: "entire",
        armor: 40
      },
      selfDamage: 0,
      shape: "grapple",
      range: 7,
      radius: 0.42,
      speed: 16,
      mode: {
        pull: "target",
        anchor: "enemy"
      },
      stopDistance: 1.3,
      reelSpeed: 15,
      maxReelTime: 0.7,
      missCooldown: 4.5,
      grappleStyle: "chain",
      target: {
        enemy: {
          power: 60,
          status: [],
          knockback: 0,
          hitStun: 0.2,
          requiresLineOfSight: true
        }
      },
      arrival: {
        enemy: {
          power: 40,
          status: [
            {
              kind: "frozen",
              multiplier: 0.65,
              duration: 1.2
            }
          ],
          knockback: 0,
          hitStun: 0.2,
          requiresLineOfSight: true
        }
      }
    },
    "giroVil": {
      id: "giroVil",
      name: "Giro Vil",
      type: "Dark",
      category: "physical",
      cooldown: 5,
      cooldownRepeat: false,
      color: [
        160,
        118,
        190
      ],
      description: "Gira el martillo a su alrededor y barre a todos los rivales cercanos. Buen daño de área y empuje.",
      animation: {
        cast: {
          clip: { name: "Close Attack - Sweeping Hammer Strike", hitAt: 0.33 }
        }
      },
      startUp: {
        time: 0.2,
        move: {
          speedRatio: 0.35
        },
        aim: false
      },
      active: {
        time: 0.35,
        move: {
          speedRatio: 0.5
        }
      },
      impact: "dark",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.2, 0.35, 50, 0.35)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.55
      },
      area: {
        kind: "circle",
        range: 0,
        radius: 1.9,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "ghost",
      turnRate: 0,
      target: {
        enemy: {
          power: 50,
          status: [],
          knockback: 0.45,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "martilloGigaton": {
      id: "martilloGigaton",
      name: "Martillo Gigatón",
      type: "Steel",
      category: "physical",
      cooldown: 10,
      cooldownRepeat: {
        step: 0.5,
        max: 1,
        resetAfter: 14
      },
      color: [
        214,
        228,
        246
      ],
      description: "Definitiva: alza el martillo, carga con armadura y lo descarga en un cono. 165 de potencia y empuje brutal; repetir el golpe seguido alarga el enfriamiento.",
      animation: {
        windup: {
          clip: { name: "Ranged Attack - Raise Hammer" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "Close Attack - Jumping Hammer Slam", hitAt: 0.37 },
          fit: "trimEnd",
          fullBody: true,
        },
      },
      startUp: {
        time: 0.45,
        move: {
          speedRatio: 0.2
        },
        aim: false
      },
      active: {
        time: 0.55,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "steel",
      interruption: {
        phase: "startup",
        armor: 55
      },
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 3.1,
        halfAngle: 65
      },
      target: {
        enemy: {
          power: 165,
          status: [],
          knockback: 1.4,
          hitStun: 0.35,
          requiresLineOfSight: true
        }
      }
    }
  }
};
