import type { AbilityDef } from '../core/abilities/contract';


export const BEAM_1: Record<string, AbilityDef> = {
  "rayo": {
    id: "rayo",
    name: "Rayo",
    type: "Electric",
    category: "special",
    cooldown: 7,
    cooldownRepeat: false,
    color: [
      255,
      238,
      88
    ],
    description: "Definitiva: haz eléctrico instantáneo de 150 de potencia en la dirección en la que mira Pikachu.",
    animation: [
      {
        clip: "shock",
        frames: {
          from: "first",
          to: "beforeHit"
        },
        at: "start",
        until: "effect",
        fit: "trimStart"
      },
      {
        clip: "shock",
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
      move: false,
      aim: false
    },
    active: {
      time: 0.55,
      move: {
        speedRatio: 1
      }
    },
    impact: "electric",
    interruption: false,
    selfDamage: 0,
    shape: "beam",
    range: 11,
    radius: 0.35,
    beamStyle: "electric",
    target: {
      enemy: {
        power: 150,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "comeSuenos": {
    id: "comeSuenos",
    name: "Come Sueños",
    type: "Ghost",
    category: "special",
    cooldown: 11,
    cooldownRepeat: false,
    color: [
      160,
      120,
      235
    ],
    description: "Definitiva: haz fantasma de 8 u y 74 de potencia que cura el 15 % de la vida máxima de Gengar si impacta en al menos un enemigo.",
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
      time: 0.25,
      move: false,
      aim: false
    },
    active: {
      time: 0.55,
      move: {
        speedRatio: 1
      }
    },
    impact: "ghost",
    interruption: false,
    selfDamage: 0,
    shape: "beam",
    range: 8,
    radius: 0.42,
    beamStyle: "ghost",
    target: {
      enemy: {
        power: 74,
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
  "lanzallamas": {
    id: "lanzallamas",
    name: "Lanzallamas",
    type: "Fire",
    category: "special",
    cooldown: 5.8,
    cooldownRepeat: false,
    color: [
      255,
      138,
      42
    ],
    description: "Chorro de fuego instantáneo que atraviesa a los rivales en línea y les aplica quemadura (6 PV/s durante 3 s).",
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
      time: 0.35,
      move: false,
      aim: false
    },
    active: {
      time: 0.5,
      move: {
        speedRatio: 1
      }
    },
    impact: "fire",
    interruption: false,
    selfDamage: 0,
    shape: "beam",
    range: 9.5,
    radius: 0.4,
    beamStyle: "fire",
    target: {
      enemy: {
        power: 112,
        status: [
          {
            kind: "burned",
            damage: 6,
            duration: 3
          }
        ],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "hidrobomba": {
    id: "hidrobomba",
    name: "Hidrobomba",
    type: "Water",
    category: "special",
    cooldown: 8,
    cooldownRepeat: false,
    color: [
      88,
      168,
      255
    ],
    description: "Definitiva: chorro de agua a presión que atraviesa la línea de tiro.",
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
      time: 0.6,
      move: {
        speedRatio: 1
      }
    },
    impact: "water",
    interruption: false,
    selfDamage: 0,
    shape: "beam",
    range: 8.5,
    radius: 0.42,
    beamStyle: "water",
    target: {
      enemy: {
        power: 150,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "pulsoUmbro": {
    id: "pulsoUmbro",
    name: "Pulso Umbrío",
    type: "Dark",
    category: "special",
    cooldown: 10,
    cooldownRepeat: false,
    color: [
      124,
      92,
      224
    ],
    description: "Definitiva: descarga un haz de energía oscura que atraviesa la línea de tiro.",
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
      time: 0.25,
      move: false,
      aim: false
    },
    active: {
      time: 0.55,
      move: {
        speedRatio: 1
      }
    },
    impact: "dark",
    interruption: false,
    selfDamage: 0,
    shape: "beam",
    range: 9.5,
    radius: 0.42,
    beamStyle: "dark",
    target: {
      enemy: {
        power: 85,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "psiquico": {
    id: "psiquico",
    name: "Psíquico",
    type: "Psychic",
    category: "special",
    cooldown: 7,
    cooldownRepeat: false,
    color: [
      226,
      132,
      255
    ],
    description: "Lanza psíquico instantáneo de largo alcance que atraviesa a los rivales en línea.",
    animation: [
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
      time: 0.5,
      move: {
        speedRatio: 1
      }
    },
    impact: "psychic",
    interruption: false,
    selfDamage: 0,
    shape: "beam",
    range: 10,
    radius: 0.42,
    beamStyle: "psychic",
    target: {
      enemy: {
        power: 80,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "rayoHielo": {
    id: "rayoHielo",
    name: "Rayo Hielo",
    type: "Ice",
    category: "special",
    cooldown: 7,
    cooldownRepeat: false,
    color: [
      150,
      225,
      255
    ],
    description: "Haz de hielo de 9,5 u y 90 de potencia que congela parcialmente: ralentiza un 20 % durante 1,5 s.",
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
      time: 0.5,
      move: {
        speedRatio: 1
      }
    },
    impact: "ice",
    interruption: false,
    selfDamage: 0,
    shape: "beam",
    range: 9.5,
    radius: 0.4,
    beamStyle: "ice",
    target: {
      enemy: {
        power: 82,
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
  "rocaAfilada": {
    id: "rocaAfilada",
    name: "Roca Afilada",
    type: "Rock",
    category: "physical",
    cooldown: 12,
    cooldownRepeat: false,
    color: [
      210,
      178,
      118
    ],
    description: "Definitiva: una línea de estalagmitas de 9 u que brota del suelo y golpea con 90 de potencia a todos los rivales en línea.",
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
      time: 0.5,
      move: false,
      aim: false
    },
    active: {
      time: 0.6,
      move: {
        speedRatio: 1
      }
    },
    impact: "rock",
    interruption: false,
    selfDamage: 0,
    shape: "beam",
    range: 9,
    radius: 0.5,
    beamStyle: "rock",
    target: {
      enemy: {
        power: 90,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "rayoSolar": {
    id: "rayoSolar",
    name: "Rayo Solar",
    type: "Grass",
    category: "special",
    cooldown: 7,
    cooldownRepeat: false,
    color: [
      150,
      224,
      96
    ],
    description: "Se carga 0,55 s con la luz del sol y dispara un haz de 9,5 u que atraviesa a todos los rivales en línea. 105 de potencia.",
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
      time: 0.55,
      move: false,
      aim: false
    },
    active: {
      time: 0.55,
      move: {
        speedRatio: 1
      }
    },
    impact: "grass",
    interruption: false,
    selfDamage: 0,
    shape: "beam",
    range: 9.5,
    radius: 0.48,
    beamStyle: "grass",
    target: {
      enemy: {
        power: 105,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "aerochorro": {
    id: "aerochorro",
    name: "Aerochorro",
    type: "Flying",
    category: "special",
    cooldown: 16,
    cooldownRepeat: false,
    color: [
      138,
      169,
      232
    ],
    description: "Definitiva: carga 0,8 s y dispara un chorro de aire de 11 u que atraviesa a todos los rivales en línea. 120 de potencia, empuja 2,2 u y ralentiza un 30 % durante 2 s.",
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
      time: 0.8,
      move: false,
      aim: false
    },
    active: {
      time: 0.65,
      move: {
        speedRatio: 1
      }
    },
    impact: "air",
    interruption: false,
    selfDamage: 0,
    shape: "beam",
    range: 11,
    radius: 0.55,
    beamStyle: "air",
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
        knockback: 2.2,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "dragoaliento": {
    id: "dragoaliento",
    name: "Dragoaliento",
    type: "Dragon",
    category: "physical",
    cooldown: 15,
    cooldownRepeat: false,
    color: [
      128,
      96,
      230
    ],
    description: "Definitiva: exhala un dragoaliento en línea de 10 u que atraviesa a todos los rivales. 140 de potencia y ralentiza un 45 % durante 2,5 s: su parálisis. Se carga 0,55 s con 40 de armadura.",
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
      time: 0.55,
      move: false,
      aim: false
    },
    active: {
      time: 0.6,
      move: {
        speedRatio: 1
      }
    },
    impact: "psychic",
    interruption: {
      phase: "startup",
      armor: 40
    },
    selfDamage: 0,
    shape: "beam",
    range: 10,
    radius: 0.55,
    beamStyle: "psychic",
    target: {
      enemy: {
        power: 140,
        status: [
          {
            kind: "frozen",
            multiplier: 0.55,
            duration: 2.5
          }
        ],
        knockback: 0,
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
    description: "Carga 0,55 s y exhala un haz dracónico de 9,5 u que atraviesa a todos los rivales en línea. 80 de potencia y 30 % de ralentización durante 1,5 s.",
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
      time: 0.55,
      move: false,
      aim: false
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
      armor: 35
    },
    selfDamage: 0,
    shape: "beam",
    range: 9.5,
    radius: 0.5,
    beamStyle: "psychic",
    target: {
      enemy: {
        power: 80,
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
};
