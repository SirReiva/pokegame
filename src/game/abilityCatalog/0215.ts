import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Sneasel (0215).
 *
 * Asesino físico de Dark/Ice: golpea rápido, entra con Golpe Bajo y castiga
 * con Tajo Gélido. Todo el kit es físico porque su At. Especial es muy bajo.
 */
export const POKEMON_0215: PokemonAbilityKit<'0215'> = {
  moveset: ["garraUmbria", "cantoHelado", "golpeBajo", "tajoGelido"],
  abilities: {
    "garraUmbria": {
      id: "garraUmbria",
      name: "Garra Umbría",
      type: "Dark",
      category: "physical",
      cooldown: 0.46,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        154,
        116,
        220
      ],
      description: "Zarpazo rápido envuelto en sombra. Ataque básico de Sneasel; corto alcance y mucha cadencia.",
      animation: {
        cast: {
          clip: { name: "00400_attack01", hitAt: 0.35 }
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
        range: 2.2,
        halfAngle: 55
      },
      target: {
        enemy: {
          power: 52,
          status: [],
          knockback: 0.3,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "cantoHelado": {
      id: "cantoHelado",
      name: "Canto Helado",
      type: "Ice",
      category: "physical",
      cooldown: 4.2,
      cooldownRepeat: false,
      color: [
        150,
        225,
        255
      ],
      description: "Afilado carámbano a media distancia. 60 de potencia y ralentiza un 25 % durante 1,8 s.",
      animation: {
        cast: {
          clip: { name: "00450_rangeattack01", hitAt: 0.3 }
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
        time: 0.28,
        move: {
          speedRatio: 1
        }
      },
      impact: "ice",
      interruption: false,
      selfDamage: 0,
      shape: "projectile",
      range: 8.5,
      radius: 0.26,
      speed: 20,
      projectileStyle: "ice",
      target: {
        enemy: {
          power: 60,
          status: [
            {
              kind: "frozen",
              multiplier: 0.75,
              duration: 1.8
            }
          ],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "golpeBajo": {
      id: "golpeBajo",
      name: "Golpe Bajo",
      type: "Dark",
      category: "physical",
      cooldown: 6.5,
      cooldownRepeat: false,
      color: [
        118,
        84,
        204
      ],
      description: "Se abalanza 4,8 u por las sombras y golpea al cruzar. 81 de potencia: su entrada y su escape.",
      animation: {
        active: {
          clip: { name: "00410_attack02" },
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
        time: 0.28,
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
          power: 81,
          status: [],
          knockback: 0.6,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "tajoGelido": {
      id: "tajoGelido",
      name: "Tajo Gélido",
      type: "Ice",
      category: "physical",
      cooldown: 14,
      cooldownRepeat: false,
      color: [
        130,
        210,
        250
      ],
      description: "Definitiva: cruz de zarpazos helados en un cono de 3,5 u. 140 de potencia, ralentiza un 35 % durante 2,5 s y se carga con 40 de armadura.",
      animation: {
        windup: {
          clip: { name: "00461_rangeattack02_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "00400_attack01", hitAt: 0.35 },
          fit: "trimEnd",
        },
      },
      startUp: {
        time: 0.4,
        move: {
          speedRatio: 0.35
        },
        aim: false
      },
      active: {
        time: 0.5,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "ice",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.4, 0.5, 140, 0.35)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.9
      },
      area: {
        kind: "cone",
        range: 3.5,
        halfAngle: 60,
        followCaster: false
      },
      aoeStyle: "ice",
      turnRate: 0,
      target: {
        enemy: {
          power: 140,
          status: [
            {
              kind: "frozen",
              multiplier: 0.65,
              duration: 2.5
            }
          ],
          knockback: 0.5,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    }
  }
};
