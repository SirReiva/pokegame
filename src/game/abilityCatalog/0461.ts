import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Weavile (0461).
 *
 * Asesino de ráfaga Siniestro/Hielo: entra con Golpe Bajo, frena con Puño Hielo
 * y remata con Cuchillada Nocturna. Todo el kit es físico y de corto alcance:
 * no tiene proyectil, así que si falla la entrada lo paga.
 */
export const POKEMON_0461: PokemonAbilityKit<'0461'> = {
  moveset: ["garraUmbriaWeavile", "punoHieloWeavile", "golpeBajoWeavile", "cuchilladaNocturna"],
  abilities: {
    "garraUmbriaWeavile": {
      id: "garraUmbriaWeavile",
      name: "Garra Umbría",
      type: "Dark",
      category: "physical",
      cooldown: 0.48,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        150,
        116,
        220
      ],
      description: "Zarpazo rápido envuelto en sombra. Ataque básico de Weavile; corto alcance y mucha cadencia.",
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
        range: 2.15,
        halfAngle: 55
      },
      target: {
        enemy: {
          power: 50,
          status: [],
          knockback: 0.3,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "punoHieloWeavile": {
      id: "punoHieloWeavile",
      name: "Puño Hielo",
      type: "Ice",
      category: "physical",
      cooldown: 4.5,
      cooldownRepeat: false,
      color: [
        150,
        225,
        255
      ],
      description: "Puñetazo cargado de escarcha. 68 de potencia y ralentiza un 30 % durante 2 s; su herramienta para fijar el objetivo.",
      animation: {
        cast: {
          clip: { name: "00410_attack02", hitAt: 0.33 }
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
        time: 0.22,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "ice",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.3,
        halfAngle: 50
      },
      target: {
        enemy: {
          power: 68,
          status: [
            {
              kind: "frozen",
              multiplier: 0.7,
              duration: 2
            }
          ],
          knockback: 0.2,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "golpeBajoWeavile": {
      id: "golpeBajoWeavile",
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
      description: "Se abalanza 5 u por las sombras y golpea al cruzar. 58 de potencia: su entrada y su escape.",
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
        time: 0.26,
        move: {
          speedRatio: 1
        }
      },
      impact: "dark",
      interruption: false,
      selfDamage: 0,
      shape: "dash",
      range: 5,
      radius: 0.85,
      target: {
        enemy: {
          power: 58,
          status: [],
          knockback: 0.6,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "cuchilladaNocturna": {
      id: "cuchilladaNocturna",
      name: "Cuchillada Nocturna",
      type: "Dark",
      category: "physical",
      cooldown: 12,
      cooldownRepeat: false,
      color: [
        110,
        76,
        190
      ],
      description: "Definitiva: cruz de zarpazos de sombra en un cono de 3,1 u. 135 de potencia, empuje de 1 u, ralentiza un 35 % durante 2 s y se carga con 40 de armadura.",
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
      impact: "dark",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.4, 0.5, 135, 0.35)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.9
      },
      area: {
        kind: "cone",
        range: 3.1,
        halfAngle: 65,
        followCaster: false
      },
      aoeStyle: "ghost",
      turnRate: 0,
      target: {
        enemy: {
          power: 135,
          status: [
            {
              kind: "frozen",
              multiplier: 0.65,
              duration: 2
            }
          ],
          knockback: 1,
          hitStun: 0.35,
          requiresLineOfSight: true
        }
      }
    }
  }
};
