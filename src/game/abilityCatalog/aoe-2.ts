import type { AbilityDef } from '../core/abilities/contract';
import { DEG } from '../config';

/** Grados que el cono de Fuego Sagrado puede separarse de su eje. */
const SACRED_FLAME_MAX_TURN_DEG = 15;
/** Reparto del primer tick de Pulso Primigenio. */
const PRIMORDIAL_PULSE_FIRST_SHARE = 0.375;
function shortestAngle(angle: number): number {
  return (
    (((angle + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) -
    Math.PI
  );
}

export const AOE_2: Record<string, AbilityDef> = {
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
    animation: [
      {
        clip: "attack",
        frames: {
          from: "first",
          to: "beforeHit"
        },
        at: "start",
        until: "effect",
        fit: "trimStart"
      },
      {
        clip: "attack",
        frames: {
          from: "hit",
          to: "last"
        },
        at: "effect",
        until: "end",
        fit: "trimEnd"
      }
    ],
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
        speedRatio: 1
      }
    },
    impact: "ground",
    interruption: false,
    selfDamage: 0,
    faceDuringCast: true,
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
      followCaster: false
    },
    aoeStyle: "burrow",
    prepareMovement: ({caster})=>({x:caster.x,z:caster.z}),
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
    animation: [
      {
        clip: "hop",
        frames: {
          from: "first",
          to: "beforeHit"
        },
        at: "start",
        until: "effect",
        fit: "trimStart"
      },
      {
        clip: "hop",
        frames: {
          from: "hit",
          to: "beforeReturn"
        },
        at: "effect",
        until: "castEnd",
        fit: "trimEnd",
        hold: true
      },
      {
        clip: "hop",
        frames: {
          from: "return",
          to: "last"
        },
        at: "castEnd",
        until: "end",
        fit: "trimEnd"
      }
    ],
    startUp: {
      time: 0.6,
      move: false,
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
  },
  "deseo": {
    id: "deseo",
    name: "Deseo",
    type: "Psychic",
    category: "special",
    cooldown: 11,
    cooldownRepeat: false,
    color: [
      156,
      224,
      112
    ],
    description: "Pide un deseo: se concentra 1,05 s y libera una onda de 3,6 u que revive con el 50 % de su vida máxima a los aliados caídos cuyos marcadores estén dentro del área. Si el daño acumulado agota su armadura durante la concentración, se cancela.",
    animation: [
      {
        clip: "charge",
        at: "start",
        fill: true,
        fit: "stretch",
        hold: true,
        mode: "loop",
        speed: 1
      },
      {
        clip: "twirl",
        frames: {
          from: "first",
          to: "beforeHit"
        },
        at: "start",
        until: "effect",
        fit: "trimStart"
      },
      {
        clip: "twirl",
        frames: {
          from: "hit",
          to: "last"
        },
        at: "effect",
        until: "end",
        fit: "trimEnd"
      }
    ],
    bot: {
      revive: true
    },
    startUp: {
      time: 1.05,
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
      armor: 55
    },
    selfDamage: 0,
    resolve: ({fallenAllies,revive})=>{for(const ally of fallenAllies)revive(ally,.5)},
    shape: "aoe",
    tick: {
      mode: "once",
      duration: 0.8
    },
    area: {
      kind: "circle",
      range: 0,
      radius: 3.6,
      circles: [],
      circleFx: "each",
      followCaster: false
    },
    aoeStyle: "recovery",
    turnRate: 0,
    target: {
      enemy: {
        power: 0,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "futuroSiniestro": {
    id: "futuroSiniestro",
    name: "Futuro Siniestro",
    type: "Psychic",
    category: "special",
    cooldown: 13,
    cooldownRepeat: false,
    color: [
      190,
      140,
      255
    ],
    description: "Definitiva: marca un punto a 5,5 u y, tras 0,85 s, cae una explosión psíquica de 2,8 u. 125 de potencia, el 100 % en el centro y el 35 % en el borde, y ralentiza un 35 % durante 2 s.",
    animation: [
      {
        clip: "charge",
        frames: {
          from: "first",
          to: "beforeHit"
        },
        at: "start",
        until: "effect",
        fit: "trimStart"
      },
      {
        clip: "charge",
        frames: {
          from: "hit",
          to: "last"
        },
        at: "effect",
        until: "end",
        fit: "trimEnd"
      }
    ],
    startUp: {
      time: 0.85,
      move: false,
      aim: false
    },
    active: {
      time: 0.7,
      move: {
        speedRatio: 1
      }
    },
    impact: "psychic",
    interruption: {
      phase: "startup",
      armor: 50
    },
    selfDamage: 0,
    shape: "aoe",
    tick: {
      mode: "once",
      duration: 0.9
    },
    area: {
      kind: "circle",
      range: 5.5,
      radius: 2.8,
      circles: [],
      circleFx: "each",
      followCaster: false
    },
    aoeStyle: "psychic",
    turnRate: 0,
    target: {
      enemy: {
        power: 125,
        status: [
          {
            kind: "frozen",
            multiplier: 0.65,
            duration: 2
          }
        ],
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
    cooldown: 9,
    cooldownRepeat: false,
    color: [
      96,
      178,
      240
    ],
    description: "Extiende una marea de 3,2 u a 4,5 u de distancia que permanece 2,5 s: 30 de daño por segundo y ralentiza un 30 % durante 1,2 s a quien siga dentro.",
    animation: [
      {
        clip: "charge",
        at: "start",
        fill: true,
        fit: "stretch",
        hold: true,
        mode: "once",
        speed: 1
      },
      {
        clip: "shoot",
        frames: {
          from: "first",
          to: "beforeHit"
        },
        at: "start",
        until: "effect",
        fit: "trimStart"
      },
      {
        clip: "shoot",
        frames: {
          from: "hit",
          to: "last"
        },
        at: "effect",
        until: "end",
        fit: "trimEnd"
      }
    ],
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
      armor: 20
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
    cooldown: 4,
    cooldownRepeat: false,
    color: [
      198,
      224,
      255
    ],
    description: "Golpe de ala que desata un ciclón de tres vórtices separados que giran alrededor de un ojo central mientras el conjunto avanza 10 u hacia delante con un vaivén senoidal de 0,6 u: 45 de daño por segundo durante 2,5 s y ralentiza un 35 % durante 1,5 s a quien siga dentro.",
    animation: [
      {
        clip: "charge",
        at: "start",
        fill: true,
        fit: "stretch",
        hold: true,
        mode: "once",
        speed: 1
      },
      {
        clip: "shoot",
        frames: {
          from: "first",
          to: "beforeHit"
        },
        at: "start",
        until: "effect",
        fit: "trimStart"
      },
      {
        clip: "shoot",
        frames: {
          from: "hit",
          to: "last"
        },
        at: "effect",
        until: "end",
        fit: "trimEnd"
      }
    ],
    startUp: {
      time: 0.3,
      move: false,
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
      armor: 25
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
  "recuperacionHoOh": {
    id: "recuperacionHoOh",
    name: "Recuperación",
    type: "Fire",
    category: "special",
    cooldown: 13,
    cooldownRepeat: false,
    color: [
      255,
      196,
      96
    ],
    description: "Se concentra 0,75 s entre llamas doradas: recupera el 30 % de su vida máxima y el 15 % de la de sus aliados en 3,2 u. Si el daño acumulado agota su armadura durante la concentración, se cancela.",
    animation: [
      {
        clip: "charge",
        frames: {
          from: "first",
          to: "beforeHit"
        },
        at: "start",
        until: "effect",
        fit: "trimStart"
      },
      {
        clip: "charge",
        frames: {
          from: "hit",
          to: "last"
        },
        at: "effect",
        until: "end",
        fit: "trimEnd"
      }
    ],
    bot: {
      healAllies: true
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
    resolve: ({targets,applyHeal})=>{for(const target of targets){if(!target.isAlly||target.isSelf)continue;applyHeal(target,.15)}},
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
      enemy: {
        power: 0,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      },
      self: {
        heal: 0.3
      }
    }
  },
  "fuegoSagrado": {
    id: "fuegoSagrado",
    name: "Fuego Sagrado",
    type: "Fire",
    category: "physical",
    cooldown: 3,
    cooldownRepeat: false,
    color: [
      255,
      168,
      56
    ],
    description: "Definitiva: exhala un cono de fuego sagrado de 25° desde 1 u por delante de Ho-Oh. Avanza 7,5 u y permanece 1,5 s: hace 50 de daño por segundo (75 en total) y ralentiza un 35 % durante 1,5 s a quien siga dentro. Mientras dura, el eje del cono gira progresivamente hacia tu apuntado, hasta 15° a cada lado del lanzamiento.",
    animation: [
      {
        clip: "charge",
        at: "start",
        fill: true,
        fit: "stretch",
        hold: true,
        mode: "once",
        speed: 1
      },
      {
        clip: "shoot",
        frames: {
          from: "first",
          to: "beforeHit"
        },
        at: "start",
        until: "effect",
        fit: "trimStart"
      },
      {
        clip: "shoot",
        frames: {
          from: "hit",
          to: "last"
        },
        at: "effect",
        until: "end",
        fit: "trimEnd"
      }
    ],
    startUp: {
      time: 0.4,
      move: false,
      aim: false
    },
    active: {
      time: 1.5,
      move: {
        speedRatio: 0.25
      }
    },
    impact: "fire",
    interruption: {
      phase: "entire",
      armor: 60
    },
    selfDamage: 0,
    movementDuringCast: {
      speedRatio: 0.25
    },
    shape: "aoe",
    tick: {
      mode: "overtime-global",
      duration: 1.5,
      tickInterval: 0.5
    },
    area: {
      kind: "cone",
      range: 7.5,
      halfAngle: 12.5,
      followCaster: false
    },
    aoeStyle: "sacredFlame",
    movement: ({caster,originX,originZ,dirX,dirZ})=>{const base=Math.atan2(dirX,dirZ);const aim=caster.aimYaw??caster.facing;if(aim===void 0){return{x:originX,z:originZ}}const turn=Math.max(-SACRED_FLAME_MAX_TURN_DEG*DEG,Math.min(SACRED_FLAME_MAX_TURN_DEG*DEG,shortestAngle(aim-base)));const angle=base+turn;return{x:caster.x,z:caster.z,dirX:Math.sin(angle),dirZ:Math.cos(angle)}},
    turnRate: 60,
    target: {
      enemy: {
        power: 50,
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
  "frioPolar": {
    id: "frioPolar",
    name: "Frío Polar",
    type: "Ice",
    category: "special",
    cooldown: 8,
    cooldownRepeat: false,
    color: [
      200,
      240,
      255
    ],
    description: "Definitiva: canaliza el aire polar durante 1,3 s sin poder moverse (0,85 s de carga y 0,45 s de recuperación) y exhala un cono de 60° que nace 0,75 u por delante de Suicune y avanza 7 u. El golpe ocurre al terminar la carga: 108 de potencia (el 40 % en el borde) y 55 % de ralentización durante 2,5 s. La carga tiene 50 de armadura, el cono se disipa en 0,5 s y el enfriamiento es de 8 s. Si el daño agota la armadura durante la canalización, se cancela.",
    animation: [
      {
        clip: "charge",
        frames: {
          from: "first",
          to: "beforeHit"
        },
        at: "start",
        until: "effect",
        fit: "trimStart"
      },
      {
        clip: "charge",
        frames: {
          from: "hit",
          to: "last"
        },
        at: "effect",
        until: "end",
        fit: "trimEnd"
      }
    ],
    startUp: {
      time: 0.85,
      move: {
        speedRatio: 0.3
      },
      aim: false
    },
    active: {
      time: 0.45,
      move: {
        speedRatio: 1
      }
    },
    impact: "ice",
    interruption: {
      phase: "startup",
      armor: 50
    },
    selfDamage: 0,
    shape: "aoe",
    tick: {
      mode: "once",
      duration: 0.5
    },
    area: {
      kind: "cone",
      range: 7,
      halfAngle: 30,
      followCaster: false
    },
    aoeStyle: "sheerCold",
    prepareMovement: ({caster,originX,originZ,dirX,dirZ})=>{const base=Math.atan2(dirX,dirZ);const aim=caster.aimYaw??caster.facing;if(aim===void 0){return{x:originX,z:originZ}}const turn=Math.max(-SACRED_FLAME_MAX_TURN_DEG*DEG,Math.min(SACRED_FLAME_MAX_TURN_DEG*DEG,shortestAngle(aim-base)));const angle=base+turn;return{x:caster.x,z:caster.z,dirX:Math.sin(angle),dirZ:Math.cos(angle)}},
    turnRate: 0,
    target: {
      enemy: {
        power: 108,
        status: [
          {
            kind: "frozen",
            multiplier: 0.45,
            duration: 2.5
          }
        ],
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
    cooldown: 8,
    cooldownRepeat: false,
    color: [
      80,
      170,
      255
    ],
    description: "Abre un remolino de 3 u a 5 u de distancia que gira durante 2,5 s: 27 de daño por segundo (67 en total) y ralentiza un 30 % durante 1,5 s a quien siga dentro. Su herramienta para cortar pasillos.",
    animation: [
      {
        clip: "charge",
        at: "start",
        fill: true,
        fit: "stretch",
        hold: true,
        mode: "once",
        speed: 1
      },
      {
        clip: "shoot",
        frames: {
          from: "first",
          to: "beforeHit"
        },
        at: "start",
        until: "effect",
        fit: "trimStart"
      },
      {
        clip: "shoot",
        frames: {
          from: "hit",
          to: "last"
        },
        at: "effect",
        until: "end",
        fit: "trimEnd"
      }
    ],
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
      armor: 25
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
        power: 27,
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
    cooldown: 12,
    cooldownRepeat: false,
    color: [
      96,
      186,
      255
    ],
    description: "Se concentra 0,7 s y bendice las aguas: recupera el 25 % de su vida máxima y el 15 % de la de sus aliados en 3,4 u. Si el daño acumulado agota su armadura durante la concentración, se cancela.",
    animation: [
      {
        clip: "charge",
        frames: {
          from: "first",
          to: "beforeHit"
        },
        at: "start",
        until: "effect",
        fit: "trimStart"
      },
      {
        clip: "charge",
        frames: {
          from: "hit",
          to: "last"
        },
        at: "effect",
        until: "end",
        fit: "trimEnd"
      }
    ],
    startUp: {
      time: 0.7,
      move: false,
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
      armor: 40
    },
    selfDamage: 0,
    resolve: ({targets,applyHeal})=>{for(const target of targets){if(!target.isAlly||target.isSelf)continue;applyHeal(target,.15)}},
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
      enemy: {
        power: 0,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      },
      self: {
        heal: 0.1
      }
    }
  },
  "pulsoPrimigenio": {
    id: "pulsoPrimigenio",
    name: "Pulso Primigenio",
    type: "Water",
    category: "special",
    cooldown: 16,
    cooldownRepeat: false,
    color: [
      64,
      150,
      240
    ],
    description: "Definitiva: marca una zona de 3,4 u a 5 u y libera dos pulsos primigenios. El primero golpea al aparecer con 60 de potencia y 0,5 u de empuje; el segundo, a los 0,5 s, golpea con 100 de potencia, empuja 1,1 u y ralentiza un 35 % durante 2 s. El daño cae al 40 % en el borde (160 en total en el centro) y el segundo pulso cura un 10 % a los aliados dentro del área, incluido Kyogre. La carga de 0,8 s tiene 50 de armadura.",
    animation: [
      {
        clip: "charge",
        frames: {
          from: "first",
          to: "beforeHit"
        },
        at: "start",
        until: "effect",
        fit: "trimStart"
      },
      {
        clip: "charge",
        frames: {
          from: "hit",
          to: "last"
        },
        at: "effect",
        until: "end",
        fit: "trimEnd"
      }
    ],
    startUp: {
      time: 0.8,
      move: false,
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
      armor: 50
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
        power: 106,
        status: [],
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
    cooldown: 16,
    cooldownRepeat: false,
    color: [
      96,
      200,
      120
    ],
    description: "Definitiva: se eleva durante 1 s invulnerable y un 40 % más rápido, y cae en picado sobre su posición con una onda de 3,2 u. 120 de potencia, el 100 % en el centro y el 35 % en el borde, empuja 1,1 u y ralentiza un 35 % durante 2 s.",
    animation: [
      {
        clip: "charge",
        at: "start",
        fill: true,
        fit: "stretch",
        hold: true,
        mode: "once",
        speed: 1
      },
      {
        clip: "attack",
        frames: {
          from: "first",
          to: "beforeHit"
        },
        at: "start",
        until: "effect",
        fit: "trimStart"
      },
      {
        clip: "attack",
        frames: {
          from: "hit",
          to: "last"
        },
        at: "effect",
        until: "end",
        fit: "trimEnd"
      }
    ],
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
    faceDuringCast: true,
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
        power: 120,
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
  },
};
