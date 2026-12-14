import type { PokemonAbilityKit } from './kit';
import { castStartupArmor } from './castArmor';

/** Reparto del primer tick de Pulso Primigenio. */
const PRIMORDIAL_PULSE_FIRST_SHARE = 0.375;

/**
 * Habilidades de Kyogre (0382).
 *
 * Catálogo por Pokémon: si otra especie necesita una versión distinta de una
 * habilidad compartida, se duplica aquí con su propio id.
 */
export const POKEMON_0382: PokemonAbilityKit<'0382'> = {
  moveset: ["rafagaMarina", "remolinoMarino", "aguasCurativas", "pulsoPrimigenio"],
  abilities: {
    "rafagaMarina": {
      id: "rafagaMarina",
      name: "Ráfaga Marina",
      type: "Water",
      category: "special",
      cooldown: 0.85,
      cooldownRepeat: false,
      color: [
        72,
        152,
        235
      ],
      description: "Dispara una ráfaga de agua comprimida a 8,5 u. 36 de potencia y cadencia alta. Ataque básico de Kyogre.",
      animation: {
        cast: {
          clip: { name: "rangeattack01 [set1]", hitAt: 0.077 }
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
      impact: "water",
      interruption: false,
      selfDamage: 0,
      shape: "projectile",
      range: 8.5,
      radius: 0.24,
      speed: 15,
      projectileStyle: "waterJet",
      target: {
        enemy: {
          power: 36,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    },
    "remolinoMarino": {
      id: "remolinoMarino",
      name: "Remolino Marino",
      type: "Water",
      category: "special",
      cooldown: 9,
      cooldownRepeat: false,
      color: [
        80,
        170,
        255
      ],
      description: "Abre un remolino de 3 u a 5 u de distancia que gira durante 2,5 s: 22 de daño por segundo (55 en total) y ralentiza un 30 % durante 1,5 s a quien siga dentro. Su herramienta para cortar pasillos.",
      animation: {
        windup: {
          clip: { name: "rangeattack02_loop [set1]" },
          fit: "stretch",
          hold: true,
        },
        active: {
          clip: { name: "rangeattack01 [set1]", hitAt: 0.077 },
          fit: "trimEnd",
        },
      },
      startUp: {
        time: 0.3,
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
        armor: castStartupArmor(0.3, 0.5, 22, 1)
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
        range: 5,
        radius: 3,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "cyclone",
      turnRate: 0,
      target: {
        enemy: {
          power: 22,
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
    "aguasCurativas": {
      id: "aguasCurativas",
      name: "Aguas Curativas",
      type: "Water",
      category: "special",
      cooldown: 13,
      cooldownRepeat: false,
      color: [
        96,
        186,
        255
      ],
      description: "Se concentra 0,7 s y bendice las aguas: recupera el 10 % de su vida máxima y el 15 % de la de sus aliados en 3,4 u. Si el daño acumulado agota su armadura durante la concentración, se cancela.",
      animation: {
        cast: {
          clip: { name: "rangeattack02_loop [set1]", hitAt: 0.5 }
        }
      },
      startUp: {
        time: 0.7,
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
      impact: "hit",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.7, 0.6, 0, 0.35)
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
        radius: 3.4,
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
            fraction: 0.1
          }
        }
      }
    },
    "pulsoPrimigenio": {
      id: "pulsoPrimigenio",
      name: "Pulso Primigenio",
      type: "Water",
      category: "special",
      cooldown: 17,
      cooldownRepeat: false,
      color: [
        64,
        150,
        240
      ],
      description: "Definitiva: marca una zona de 3,4 u a 5 u y libera dos pulsos primigenios. El primero golpea al aparecer con 34 de potencia y 0,5 u de empuje; el segundo, a los 0,5 s, golpea con 56 de potencia, empuja 1,1 u y ralentiza un 35 % durante 2 s. El daño cae al 40 % en el borde (90 en total en el centro) y el segundo pulso cura un 10 % a los aliados dentro del área, incluido Kyogre. La carga de 0,8 s tiene 50 de armadura.",
      animation: {
        cast: {
          clip: { name: "rangeattack02_loop [set1]", hitAt: 0.5 }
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
        time: 0.6,
        move: {
          speedRatio: 1
        }
      },
      impact: "water",
      interruption: {
        phase: "startup",
        armor: castStartupArmor(0.8, 0.6, 90, 0.35)
      },
      selfDamage: 0,
      resolve: ({def,targets,tick,applyHit,applyHeal})=>{const first=tick===0;const duration=def.tick.mode==="once"?0:def.tick.duration;const interval=def.tick.mode==="once"?0.5:def.tick.tickInterval;const basePower=def.target?.enemy?.power??0;const ticks=Math.max(1,Math.ceil(duration/interval));const totalPower=basePower*duration;const firstShare=ticks===1?1:PRIMORDIAL_PULSE_FIRST_SHARE;const power=first?totalPower*firstShare:totalPower*(1-firstShare)/Math.max(1,ticks-1);const knockback=first?.5:1.1;for(const target of targets){if(target.isAlly){if(!first)applyHeal(target,.1);continue}if(!target.hittable||!target.lineOfSight)continue;applyHit(target,{power:power*target.radialMultiplier,control:false,knockback,status:first?null:{kind:"frozen",multiplier:.65,duration:2}})}},
      shape: "aoe",
      tick: {
        mode: "overtime-global",
        duration: 1,
        tickInterval: 0.5
      },
      area: {
        kind: "circle",
        range: 5,
        radius: 3.4,
        circles: [],
        circleFx: "each",
        followCaster: false
      },
      aoeStyle: "primordialPulse",
      turnRate: 0,
      target: {
        enemy: {
          power: 90,
          status: [],
          knockback: 0,
          hitStun: 0.15,
          requiresLineOfSight: true
        }
      }
    }
    }
};
