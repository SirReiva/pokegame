import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Raikou (0243).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0243: PokemonAbilityKit<'0243'> = {
  moveset: ["colmilloRayo", "voltiocambio", "alarido", "tormentaElectrica"],
  abilities: {
    "colmilloRayo": {
      id: "colmilloRayo",
      name: "Colmillo Rayo",
      type: "Electric",
      category: "physical",
      cooldown: 0.6,
      cooldownRepeat: {
        step: 0.25,
        max: 1.5,
        resetAfter: 1.5
      },
      color: [
        247,
        208,
        44
      ],
      description: "Mordisco eléctrico de corto alcance: 54 de potencia, 0,3 u de empuje y un 15 % de ralentización durante 0,8 s. Ataque básico de Raikou; usa el Ataque físico y da una opción de corta distancia al resto del kit especial.",
      animation: {
        cast: {
          clip: { name: "00400_attack01", hitAt: 0.5 }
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
        time: 0.24,
        move: {
          speedRatio: 0.35
        }
      },
      impact: "electric",
      interruption: false,
      selfDamage: 0,
      shape: "melee",
      area: {
        range: 2.4,
        halfAngle: 55
      },
      target: {
        enemy: {
          power: 54,
          status: [
            {
              kind: "frozen",
              multiplier: 0.85,
              duration: 0.8
            }
          ],
          knockback: 0.3,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "voltiocambio": {
      id: "voltiocambio",
      name: "Voltiocambio",
      type: "Electric",
      category: "special",
      cooldown: 5,
      cooldownRepeat: false,
      color: [
        247,
        208,
        44
      ],
      description: "Se abalanza 4,2 u descargando electricidad: 60 de potencia y 0,2 u de empuje. Al lanzarlo gana un 20 % de velocidad durante 2 s para entrar o salir del combate.",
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
        time: 0.25,
        move: {
          speedRatio: 1
        }
      },
      impact: "electric",
      interruption: false,
      selfDamage: 0,
      shape: "dash",
      range: 4.2,
      radius: 0.95,
      target: {
        enemy: {
          power: 60,
          status: [],
          knockback: 0.2,
          hitStun: 0.15,
          requiresLineOfSight: true
        },
        self: {
          buffs: [
            {
              stat: "speed",
              multiplier: 1.2,
              duration: 2
            }
          ]
        }
      }
    },
    "alarido": {
      id: "alarido",
      name: "Alarido",
      type: "Dark",
      category: "special",
      cooldown: 7,
      cooldownRepeat: false,
      color: [
        130,
        98,
        180
      ],
      description: "Aúlla una onda siniestra de 5 u en un cono de 50°: 72 de potencia y un 20 % de ralentización durante 1,5 s. Es su cobertura contra los tipos Tierra y su presión contra Fantasma y Psíquico.",
      animation: {
        cast: {
          clip: { name: "00450_rangeattack01", hitAt: 0.3 }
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
          speedRatio: 1
        }
      },
      impact: "dark",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.2, 0.35, 72, 0.35)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.4
      },
      area: {
        kind: "cone",
        range: 5,
        halfAngle: 25,
        followCaster: false
      },
      aoeStyle: "ghost",
      turnRate: 0,
      target: {
        enemy: {
          power: 72,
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
    "tormentaElectrica": {
      id: "tormentaElectrica",
      name: "Tormenta Eléctrica",
      type: "Electric",
      category: "special",
      cooldown: 10,
      cooldownRepeat: false,
      color: [
        255,
        238,
        88
      ],
      description: "Definitiva: marca un punto a 5,5 u y, tras 0,8 s de carga con 45 de armadura, desata una tormenta de 3,5 u durante 2,4 s. Golpea cada 0,4 s con 44 de potencia por segundo (unos 106 en total) y ralentiza un 30 % durante 1,2 s.",
      animation: {
        cast: {
          clip: { name: "00461_rangeattack02_loop", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.8,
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
      impact: "electric",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.8, 0.5, 44, 0.35)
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
        range: 5.5,
        radius: 3.5,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "thunder",
      turnRate: 0,
      target: {
        enemy: {
          power: 44,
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
    }
    }
};
