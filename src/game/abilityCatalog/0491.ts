import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/**
 * Habilidades de Darkrai (0491).
 *
 * Controlador onírico de Siniestro: presiona a distancia con Pulso Umbrío,
 * duerme con Foso Oscuro, drena con Come Sueños y cierra con Pesadilla Eterna,
 * que vuelve a dormir a los rivales que sobreviven al golpe.
 */
export const POKEMON_0491: PokemonAbilityKit<'0491'> = {
  moveset: ["pulsoUmbrio", "fosoOscuro", "comeSuenosDarkrai", "pesadillaEterna"],
  abilities: {
    "pulsoUmbrio": {
      id: "pulsoUmbrio",
      name: "Pulso Umbrío",
      type: "Dark",
      category: "special",
      cooldown: 0.62,
      cooldownRepeat: false,
      color: [
        128,
        100,
        216
      ],
      description: "Orbe de sombra a media distancia: 48 de potencia. Ataque básico de Darkrai.",
      animation: {
        cast: {
          clip: { name: "20450_rangeattack01", hitAt: 0.3 }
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
        time: 0.3,
        move: {
          speedRatio: 1
        }
      },
      impact: "dark",
      interruption: false,
      selfDamage: 0,
      shape: "projectile",
      range: 8.5,
      radius: 0.28,
      speed: 18,
      projectileStyle: "shadow",
      target: {
        enemy: {
          power: 48,
          status: [],
          knockback: 0.1,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "fosoOscuro": {
      id: "fosoOscuro",
      name: "Foso Oscuro",
      type: "Dark",
      category: "special",
      cooldown: 7,
      cooldownRepeat: false,
      color: [
        90,
        60,
        160
      ],
      description: "Abre un pozo de pesadilla a 6 u (2,2 u de radio) que duerme 2,4 s a los rivales que pilla. No hace daño. Su herramienta de control.",
      animation: {
        windup: {
          clip: { name: "20461_rangeattack02_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "20450_rangeattack01", hitAt: 0.3 },
          fit: "trimEnd",
        },
      },
      startUp: {
        time: 0.35,
        move: {
          speedRatio: 0.35
        },
        aim: false
      },
      active: {
        time: 0.45,
        move: {
          speedRatio: 0.8
        }
      },
      impact: "dark",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.35, 0.45, 0, 0.35)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.8
      },
      area: {
        kind: "circle",
        range: 6,
        radius: 1.5,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "darkVortex",
      turnRate: 0,
      target: {
        enemy: {
          power: 0,
          status: [
            {
              kind: "asleep",
              duration: 1
            }
          ],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "comeSuenosDarkrai": {
      id: "comeSuenosDarkrai",
      name: "Come Sueños",
      type: "Dark",
      category: "special",
      cooldown: 6,
      cooldownRepeat: false,
      color: [
        140,
        100,
        220
      ],
      description: "Haz de pesadilla de 8 u: 82 de potencia y cura el 15 % de la vida máxima de Darkrai si impacta.",
      animation: {
        cast: {
          clip: { name: "20461_rangeattack02_loop", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.3,
        move: {
          speedRatio: 0.8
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
      impact: "dark",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.3, 0.5, 70, 0.8)
      },
      selfDamage: 0,
      shape: "beam",
      range: 8,
      radius: 0.273,
      beamStyle: "dark",
      target: {
        enemy: {
          power: 70,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        },
        self: {
          heal: {
            fraction: 0.15
          },
          healOnHit: true
        }
      }
    },
    "pesadillaEterna": {
      id: "pesadillaEterna",
      name: "Pesadilla Eterna",
      type: "Dark",
      category: "special",
      cooldown: 9,
      cooldownRepeat: false,
      color: [
        80,
        44,
        150
      ],
      description: "Definitiva: explosión de pesadilla a 6 u (3 u de radio). 115 de potencia con caída al 55 % en el borde; tras el golpe duerme 2 s y ralentiza un 30 % durante 2 s.",
      animation: {
        windup: {
          clip: { name: "20461_rangeattack02_loop" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "20450_rangeattack01", hitAt: 0.35 },
          fit: "trimEnd",
        },
      },
      startUp: {
        time: 0.7,
        move: {
          speedRatio: 0.35
        },
        aim: false
      },
      active: {
        time: 0.7,
        move: {
          speedRatio: 0.8
        }
      },
      impact: "dark",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.7, 0.7, 115, 0.35)
      },
      selfDamage: 0,
      shape: "aoe",
      tick: {
        mode: "once",
        duration: 0.9
      },
      area: {
        kind: "circle",
        range: 6,
        radius: 3,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "ghost",
      turnRate: 0,
      target: {
        enemy: {
          power: 115,
          status: [
            {
              kind: "frozen",
              multiplier: 0.7,
              duration: 1
            }
          ],
          knockback: 0,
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
