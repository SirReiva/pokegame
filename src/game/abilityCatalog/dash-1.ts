import type { AbilityDef } from '../core/abilities/contract';


export const DASH_1: Record<string, AbilityDef> = {
  "impulso": {
    id: "impulso",
    name: "Impulso",
    type: "Normal",
    category: "physical",
    cooldown: 3,
    cooldownRepeat: false,
    color: [
      210,
      235,
      255
    ],
    description: "Dash corto de 2,2 u hacia delante. No hace daño y se detiene al chocar con enemigos o separadores.",
    animation: [
      {
        clip: "quickstrike",
        at: "effect",
        until: "castEnd",
        fit: "stretch",
        hold: true
      }
    ],
    startUp: {
      time: 0,
      move: false,
      aim: false
    },
    active: {
      time: 0.2,
      move: {
        speedRatio: 1
      }
    },
    impact: "hit",
    interruption: false,
    selfDamage: 0,
    shape: "dash",
    range: 2.2,
    radius: 0.9,
    stopsOnEnemies: true,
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
  "ataqueRapido": {
    id: "ataqueRapido",
    name: "Ataque Rápido",
    type: "Normal",
    category: "physical",
    cooldown: 4,
    cooldownRepeat: false,
    color: [
      232,
      244,
      255
    ],
    description: "Se lanza hacia delante y golpea a los rivales del camino.",
    animation: [
      {
        clip: "quickstrike",
        at: "effect",
        until: "castEnd",
        fit: "stretch",
        hold: true
      }
    ],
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
    impact: "hit",
    interruption: false,
    selfDamage: 0,
    shape: "dash",
    range: 4.5,
    radius: 0.9,
    target: {
      enemy: {
        power: 60,
        status: [],
        knockback: 0.4,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "rollout": {
    id: "rollout",
    name: "Rollout",
    type: "Normal",
    category: "physical",
    cooldown: 4.5,
    cooldownRepeat: false,
    color: [
      247,
      208,
      44
    ],
    description: "Rueda 5 u hacia delante y arrolla a los rivales del camino. Entrada y escape.",
    animation: [
      {
        clip: "twirl",
        at: "effect",
        until: "castEnd",
        fit: "stretch",
        hold: true
      }
    ],
    startUp: {
      time: 0,
      move: false,
      aim: false
    },
    active: {
      time: 0.3,
      move: {
        speedRatio: 1
      }
    },
    impact: "electric",
    interruption: false,
    selfDamage: 0,
    shape: "dash",
    range: 5,
    radius: 0.95,
    target: {
      enemy: {
        power: 115,
        status: [],
        knockback: 0.6,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "acuaJet": {
    id: "acuaJet",
    name: "Acua Jet",
    type: "Water",
    category: "physical",
    cooldown: 5,
    cooldownRepeat: false,
    color: [
      96,
      176,
      255
    ],
    description: "Se impulsa con un chorro de agua y golpea a los rivales del camino.",
    animation: [
      {
        clip: "attack",
        at: "effect",
        until: "castEnd",
        fit: "stretch",
        hold: true
      }
    ],
    startUp: {
      time: 0,
      move: false,
      aim: false
    },
    active: {
      time: 0.3,
      move: {
        speedRatio: 1
      }
    },
    impact: "hit",
    interruption: false,
    selfDamage: 0,
    shape: "dash",
    range: 4.2,
    radius: 0.85,
    target: {
      enemy: {
        power: 65,
        status: [],
        knockback: 0.3,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "velocidadExtrema": {
    id: "velocidadExtrema",
    name: "Velocidad Extrema",
    type: "Normal",
    category: "physical",
    cooldown: 6,
    cooldownRepeat: false,
    color: [
      214,
      236,
      255
    ],
    description: "Se lanza a una velocidad imposible y golpea a los rivales del camino. Entrada y escape.",
    animation: [
      {
        clip: "quickstrike",
        at: "effect",
        until: "castEnd",
        fit: "stretch",
        hold: true
      }
    ],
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
    impact: "fighting",
    interruption: false,
    selfDamage: 0,
    shape: "dash",
    range: 5.2,
    radius: 0.9,
    target: {
      enemy: {
        power: 55,
        status: [],
        knockback: 0.6,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "sombraVil": {
    id: "sombraVil",
    name: "Sombra Vil",
    type: "Dark",
    category: "physical",
    cooldown: 7,
    cooldownRepeat: false,
    color: [
      128,
      100,
      216
    ],
    description: "Se desliza por las sombras 4,8 u y golpea a los rivales del camino. Entrada y escape.",
    animation: [
      {
        clip: "quickstrike",
        at: "effect",
        until: "castEnd",
        fit: "stretch",
        hold: true
      }
    ],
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
    range: 4.8,
    radius: 0.85,
    target: {
      enemy: {
        power: 50,
        status: [],
        knockback: 0.5,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "teletransporte": {
    id: "teletransporte",
    name: "Teletransporte",
    type: "Psychic",
    category: "physical",
    cooldown: 6,
    cooldownRepeat: false,
    color: [
      170,
      104,
      255
    ],
    description: "Desaparece y reaparece 5 u más adelante. Movilidad pura para entrar o salir del combate.",
    animation: [
      {
        clip: "quickstrike",
        at: "effect",
        until: "castEnd",
        fit: "stretch",
        hold: true
      }
    ],
    startUp: {
      time: 0,
      move: false,
      aim: false
    },
    active: {
      time: 0.24,
      move: {
        speedRatio: 1
      }
    },
    impact: "psychic",
    interruption: false,
    selfDamage: 0,
    shape: "dash",
    range: 5,
    radius: 0.85,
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
  "agilidad": {
    id: "agilidad",
    name: "Agilidad",
    type: "Psychic",
    category: "physical",
    cooldown: 8,
    cooldownRepeat: false,
    color: [
      255,
      176,
      232
    ],
    description: "Se impulsa 4,4 u hacia delante y gana un 30 % de velocidad durante 3 s.",
    animation: [
      {
        clip: "quickstrike",
        at: "effect",
        until: "castEnd",
        fit: "stretch",
        hold: true
      }
    ],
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
    impact: "psychic",
    interruption: false,
    selfDamage: 0,
    shape: "dash",
    range: 4.4,
    radius: 0.85,
    target: {
      enemy: {
        power: 0,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      },
      self: {
        buffs: [
          {
            stat: "speed",
            multiplier: 1.3,
            duration: 3
          }
        ]
      }
    }
  },
  "corteAereo": {
    id: "corteAereo",
    name: "Corte Aéreo",
    type: "Flying",
    category: "physical",
    cooldown: 6.5,
    cooldownRepeat: false,
    color: [
      196,
      240,
      160
    ],
    description: "Se lanza 5 u hacia delante entre el viento y corta a los rivales del camino. Entrada y escape.",
    animation: [
      {
        clip: "attack",
        at: "effect",
        until: "castEnd",
        fit: "stretch",
        hold: true
      }
    ],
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
    impact: "air",
    interruption: false,
    selfDamage: 0,
    shape: "dash",
    range: 5,
    radius: 0.9,
    target: {
      enemy: {
        power: 60,
        status: [],
        knockback: 0.6,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "rodada": {
    id: "rodada",
    name: "Rodada",
    type: "Rock",
    category: "physical",
    cooldown: 5.5,
    cooldownRepeat: false,
    color: [
      142,
      155,
      166
    ],
    description: "Se enrosca y rueda 5,2 u con la coraza por delante: 90 de potencia y 2 u de empuje a quien arrolla. Su herramienta para entrar o salir.",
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
        clip: "run",
        at: "effect",
        until: "castEnd",
        fit: "stretch",
        hold: true
      }
    ],
    startUp: {
      time: 0.18,
      move: false,
      aim: false
    },
    active: {
      time: 0.34,
      move: {
        speedRatio: 1
      }
    },
    impact: "rock",
    interruption: {
      phase: "startup",
      armor: 20
    },
    selfDamage: 0,
    shape: "dash",
    range: 5.2,
    radius: 0.95,
    target: {
      enemy: {
        power: 90,
        status: [],
        knockback: 2,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "pajaroOsado": {
    id: "pajaroOsado",
    name: "Pájaro Osado",
    type: "Flying",
    category: "physical",
    cooldown: 6,
    cooldownRepeat: false,
    color: [
      255,
      176,
      76
    ],
    description: "Se eleva 0,4 s y se lanza 6 u en picado: 100 de potencia, empuja 1,2 u y le cuesta el 12 % de su vida máxima. Entrada y escape.",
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
        at: "effect",
        until: "castEnd",
        fit: "stretch",
        hold: true
      }
    ],
    startUp: {
      time: 0.4,
      move: false,
      aim: false
    },
    active: {
      time: 0.35,
      move: {
        speedRatio: 1
      }
    },
    impact: "air",
    interruption: false,
    selfDamage: 0.12,
    shape: "dash",
    range: 6,
    radius: 1,
    target: {
      enemy: {
        power: 100,
        status: [],
        knockback: 1.2,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "cascada": {
    id: "cascada",
    name: "Cascada",
    type: "Water",
    category: "physical",
    cooldown: 5.5,
    cooldownRepeat: false,
    color: [
      76,
      143,
      214
    ],
    description: "Se enrosca y se lanza 4,6 u con una estela de agua, arrollando a quien encuentre. Su herramienta para entrar o salir.",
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
        at: "effect",
        until: "castEnd",
        fit: "stretch",
        hold: true
      }
    ],
    startUp: {
      time: 0.2,
      move: false,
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
    shape: "dash",
    range: 4.6,
    radius: 0.9,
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
        at: "effect",
        until: "castEnd",
        fit: "stretch",
        hold: true
      }
    ],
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
};
