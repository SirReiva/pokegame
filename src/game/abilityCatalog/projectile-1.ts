import type { AbilityDef } from '../core/abilities/contract';


export const PROJECTILE_1: Record<string, AbilityDef> = {
  "impactrueno": {
    id: "impactrueno",
    name: "Impactrueno",
    type: "Electric",
    category: "special",
    cooldown: 0.82,
    cooldownRepeat: false,
    color: [
      247,
      208,
      44
    ],
    description: "Proyectil eléctrico muy rápido de 70 de potencia. Presión a media distancia de Pikachu.",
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
      time: 0.13,
      move: false,
      aim: false
    },
    active: {
      time: 0.34,
      move: {
        speedRatio: 1
      }
    },
    impact: "electric",
    interruption: false,
    selfDamage: 0,
    shape: "projectile",
    range: 8,
    radius: 0.26,
    speed: 18,
    pierce: 0,
    projectileStyle: "electric",
    target: {
      enemy: {
        power: 78,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "ondaTrueno": {
    id: "ondaTrueno",
    name: "Onda Trueno",
    type: "Electric",
    category: "special",
    cooldown: 4,
    cooldownRepeat: false,
    color: [
      247,
      208,
      44
    ],
    description: "Proyectil eléctrico que ralentiza un 45 % durante 2,5 s. No hace daño.",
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
      time: 0,
      move: false,
      aim: false
    },
    active: {
      time: 0.35,
      move: {
        speedRatio: 1
      }
    },
    impact: "electric",
    interruption: false,
    selfDamage: 0,
    shape: "projectile",
    range: 9,
    radius: 0.3,
    speed: 16,
    pierce: 0,
    projectileStyle: "electric",
    target: {
      enemy: {
        power: 0,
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
  "bolaSombra": {
    id: "bolaSombra",
    name: "Bola Sombra",
    type: "Ghost",
    category: "special",
    cooldown: 6,
    cooldownRepeat: false,
    color: [
      150,
      110,
      220
    ],
    description: "Proyectil de energía fantasmal. El golpe principal a distancia de Gengar.",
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
      time: 0,
      move: false,
      aim: false
    },
    active: {
      time: 0.45,
      move: {
        speedRatio: 1
      }
    },
    impact: "ghost",
    interruption: false,
    selfDamage: 0,
    shape: "projectile",
    range: 8.5,
    radius: 0.3,
    speed: 14,
    pierce: 0,
    projectileStyle: "ghost",
    target: {
      enemy: {
        power: 56,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "rayoBurbuja": {
    id: "rayoBurbuja",
    name: "Rayo Burbuja",
    type: "Water",
    category: "special",
    cooldown: 2.7,
    cooldownRepeat: false,
    color: [
      104,
      196,
      255
    ],
    description: "Chorro de burbujas a presión que ralentiza un 30 % durante 2 s.",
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
      time: 0.2,
      move: false,
      aim: false
    },
    active: {
      time: 0.4,
      move: {
        speedRatio: 1
      }
    },
    impact: "water",
    interruption: false,
    selfDamage: 0,
    shape: "projectile",
    range: 8,
    radius: 0.24,
    speed: 13,
    pierce: 0,
    projectileStyle: "water",
    target: {
      enemy: {
        power: 88,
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
  },
  "esferaAura": {
    id: "esferaAura",
    name: "Esfera Aura",
    type: "Fighting",
    category: "special",
    cooldown: 4.3,
    cooldownRepeat: false,
    color: [
      82,
      152,
      255
    ],
    description: "Proyectil de aura guiado. Alcance largo y golpe único; remata a los rivales que huyen.",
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
      time: 0.2,
      move: false,
      aim: false
    },
    active: {
      time: 0.4,
      move: {
        speedRatio: 1
      }
    },
    impact: "aura",
    interruption: false,
    selfDamage: 0,
    shape: "projectile",
    range: 10,
    radius: 0.32,
    speed: 15,
    pierce: 0,
    projectileStyle: "aura",
    target: {
      enemy: {
        power: 68,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "shurikenAgua": {
    id: "shurikenAgua",
    name: "Shuriken de Agua",
    type: "Water",
    category: "special",
    cooldown: 0.65,
    cooldownRepeat: false,
    color: [
      112,
      196,
      255
    ],
    description: "Lanza un shuriken de agua que gira en el aire. Ataque básico a media distancia de Greninja.",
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
    impact: "shuriken",
    interruption: false,
    selfDamage: 0,
    shape: "projectile",
    range: 9,
    radius: 0.24,
    speed: 20,
    pierce: 0,
    projectileStyle: "shuriken",
    target: {
      enemy: {
        power: 42,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "tajoAereo": {
    id: "tajoAereo",
    name: "Tajo Aéreo",
    type: "Flying",
    category: "special",
    cooldown: 3.5,
    cooldownRepeat: false,
    color: [
      255,
      206,
      122
    ],
    description: "Abanico de viento afilado que vuela 8,5 u. El ataque a distancia fiable de Moltres.",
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
      time: 0,
      move: false,
      aim: false
    },
    active: {
      time: 0.4,
      move: {
        speedRatio: 1
      }
    },
    impact: "air",
    interruption: false,
    selfDamage: 0,
    shape: "projectile",
    range: 8.5,
    radius: 0.3,
    speed: 16,
    pierce: 0,
    projectileStyle: "air",
    target: {
      enemy: {
        power: 65,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "avalancha": {
    id: "avalancha",
    name: "Avalancha",
    type: "Rock",
    category: "physical",
    cooldown: 5,
    cooldownRepeat: false,
    color: [
      196,
      166,
      104
    ],
    description: "Lanza un pedrusco de 8,5 u que estalla en esquirlas al impactar. Su ataque a distancia fiable.",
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
      time: 0.25,
      move: false,
      aim: false
    },
    active: {
      time: 0.45,
      move: {
        speedRatio: 1
      }
    },
    impact: "rock",
    interruption: false,
    selfDamage: 0,
    shape: "projectile",
    range: 8.5,
    radius: 0.34,
    speed: 14,
    pierce: 0,
    projectileStyle: "rock",
    target: {
      enemy: {
        power: 55,
        status: [],
        knockback: 0.45,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "lanzarrocas": {
    id: "lanzarrocas",
    name: "Lanzarrocas",
    type: "Rock",
    category: "physical",
    cooldown: 3.5,
    cooldownRepeat: false,
    color: [
      182,
      161,
      54
    ],
    description: "Lanza una roca a 8 u para presionar a distancia. Su herramienta para no ser kited.",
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
      time: 0.2,
      move: false,
      aim: false
    },
    active: {
      time: 0.45,
      move: {
        speedRatio: 1
      }
    },
    impact: "rock",
    interruption: false,
    selfDamage: 0,
    shape: "projectile",
    range: 8,
    radius: 0.32,
    speed: 13,
    pierce: 0,
    projectileStyle: "rock",
    target: {
      enemy: {
        power: 112,
        status: [],
        knockback: 0.3,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "hojaMagica": {
    id: "hojaMagica",
    name: "Hoja Mágica",
    type: "Grass",
    category: "special",
    cooldown: 0.7,
    cooldownRepeat: false,
    color: [
      143,
      208,
      90
    ],
    description: "Proyectil de hojas guiadas. 45 de potencia y 8 u de alcance. Ataque básico de Celebi.",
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
    impact: "grass",
    interruption: false,
    selfDamage: 0,
    shape: "projectile",
    range: 8,
    radius: 0.26,
    speed: 14,
    pierce: 0,
    projectileStyle: "grass",
    target: {
      enemy: {
        power: 52,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "ondaMental": {
    id: "ondaMental",
    name: "Onda Mental",
    type: "Psychic",
    category: "special",
    cooldown: 0.8,
    cooldownRepeat: false,
    color: [
      138,
      169,
      232
    ],
    description: "Proyectil psíquico compacto de 8,5 u. 50 de potencia y cadencia alta. Ataque básico de Lugia.",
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
      time: 0,
      move: false,
      aim: false
    },
    active: {
      time: 0.35,
      move: {
        speedRatio: 1
      }
    },
    impact: "psychic",
    interruption: false,
    selfDamage: 0,
    shape: "projectile",
    range: 8.5,
    radius: 0.28,
    speed: 14,
    pierce: 0,
    projectileStyle: "psychic",
    target: {
      enemy: {
        power: 50,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "chorroAgua": {
    id: "chorroAgua",
    name: "Chorro de Agua",
    type: "Water",
    category: "special",
    cooldown: 1,
    cooldownRepeat: false,
    color: [
      96,
      176,
      255
    ],
    description: "Dispara un chorro compacto de agua a 8,5 u con 63 de potencia. Ataque básico a distancia de Suicune.",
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
    impact: "water",
    interruption: false,
    selfDamage: 0,
    shape: "projectile",
    range: 8.5,
    radius: 0.22,
    speed: 14,
    pierce: 0,
    projectileStyle: "waterJet",
    target: {
      enemy: {
        power: 63,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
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
    description: "Dispara una ráfaga de agua comprimida a 8,5 u. 46 de potencia y cadencia alta. Ataque básico de Kyogre.",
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
    impact: "water",
    interruption: false,
    selfDamage: 0,
    shape: "projectile",
    range: 8.5,
    radius: 0.24,
    speed: 15,
    pierce: 0,
    projectileStyle: "waterJet",
    target: {
      enemy: {
        power: 38,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
};
