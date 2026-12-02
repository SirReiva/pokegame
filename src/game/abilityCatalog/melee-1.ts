import type { AbilityDef } from '../core/abilities/contract';


export const MELEE_1: Record<string, AbilityDef> = {
  "placaje": {
    id: "placaje",
    name: "Placaje",
    type: "Normal",
    category: "physical",
    cooldown: 0.25,
    cooldownRepeat: {
      step: 0.25,
      max: 1.5,
      resetAfter: 1.5
    },
    color: [
      235,
      228,
      210
    ],
    description: "Embestida cuerpo a cuerpo contra los rivales que tenga delante.",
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
          to: "beforeReturn"
        },
        at: "effect",
        until: "castEnd",
        fit: "trimEnd",
        hold: true
      },
      {
        clip: "attack",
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
      time: 0,
      move: false,
      aim: false
    },
    active: {
      time: 0.175,
      move: false
    },
    impact: "arc",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 1.8,
      halfAngle: 50
    },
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
  "chispa": {
    id: "chispa",
    name: "Chispa",
    type: "Electric",
    category: "physical",
    cooldown: 0.52,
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
    description: "Descarga eléctrica de corto alcance. Ataque básico de Voltorb.",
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
          to: "beforeReturn"
        },
        at: "effect",
        until: "castEnd",
        fit: "trimEnd",
        hold: true
      },
      {
        clip: "attack",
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
      time: 0,
      move: false,
      aim: false
    },
    active: {
      time: 0.15,
      move: false
    },
    impact: "electric",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 2,
      halfAngle: 50
    },
    target: {
      enemy: {
        power: 102,
        status: [],
        knockback: 0.25,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "lenguetazo": {
    id: "lenguetazo",
    name: "Lengüetazo",
    type: "Ghost",
    category: "physical",
    cooldown: 0.7,
    cooldownRepeat: {
      step: 0.25,
      max: 1.5,
      resetAfter: 1.5
    },
    color: [
      150,
      110,
      220
    ],
    description: "Lengüetazo fantasmal de corto alcance. Ataque básico de Gengar.",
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
          to: "beforeReturn"
        },
        at: "effect",
        until: "castEnd",
        fit: "trimEnd",
        hold: true
      },
      {
        clip: "shoot",
        frames: {
          from: "return",
          to: "last"
        },
        at: "castEnd",
        until: "end",
        fit: "trimEnd"
      }
    ],
    animationBySpecies: {
      "0094": [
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
            to: "beforeReturn"
          },
          at: "effect",
          until: "castEnd",
          fit: "trimEnd",
          hold: true
        },
        {
          clip: "attack",
          frames: {
            from: "return",
            to: "last"
          },
          at: "castEnd",
          until: "end",
          fit: "trimEnd"
        }
      ]
    },
    startUp: {
      time: 0,
      move: false,
      aim: false
    },
    active: {
      time: 0.36,
      move: false
    },
    impact: "hit",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 2,
      halfAngle: 50
    },
    target: {
      enemy: {
        power: 42,
        status: [],
        knockback: 0.25,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "aranazo": {
    id: "aranazo",
    name: "Arañazo",
    type: "Normal",
    category: "physical",
    cooldown: 0.3,
    cooldownRepeat: {
      step: 0.25,
      max: 1.5,
      resetAfter: 1.5
    },
    color: [
      246,
      236,
      220
    ],
    description: "Zarpazo rápido cuerpo a cuerpo. Ataque básico de Charmander.",
    animation: [
      {
        clip: "strike",
        frames: {
          from: "first",
          to: "beforeHit"
        },
        at: "start",
        until: "effect",
        fit: "trimStart"
      },
      {
        clip: "strike",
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
        clip: "strike",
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
      time: 0,
      move: false,
      aim: false
    },
    active: {
      time: 0.15,
      move: false
    },
    impact: "slash",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 1.7,
      halfAngle: 45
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
  "hojaAfilada": {
    id: "hojaAfilada",
    name: "Hoja Afilada",
    type: "Grass",
    category: "special",
    cooldown: 3.8,
    cooldownRepeat: false,
    color: [
      126,
      214,
      88
    ],
    description: "Hoja cortante de gran alcance; empuja a quien golpea.",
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
          to: "beforeReturn"
        },
        at: "effect",
        until: "castEnd",
        fit: "trimEnd",
        hold: true
      },
      {
        clip: "charge",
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
      time: 0.3,
      move: false,
      aim: false
    },
    active: {
      time: 0.225,
      move: false
    },
    impact: "grass",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 2.6,
      halfAngle: 50
    },
    target: {
      enemy: {
        power: 125,
        status: [],
        knockback: 0.4,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "paralizador": {
    id: "paralizador",
    name: "Paralizador",
    type: "Grass",
    category: "physical",
    cooldown: 5,
    cooldownRepeat: false,
    color: [
      72,
      124,
      54
    ],
    description: "Nube de partículas verdes que paraliza parcialmente: ralentiza un 45 % durante 3 s a los rivales que tenga delante.",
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
          to: "beforeReturn"
        },
        at: "effect",
        until: "castEnd",
        fit: "trimEnd",
        hold: true
      },
      {
        clip: "shoot",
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
      time: 0.2,
      move: false,
      aim: false
    },
    active: {
      time: 0.2,
      move: false
    },
    impact: "spore",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 3,
      halfAngle: 60
    },
    target: {
      enemy: {
        power: 0,
        status: [
          {
            kind: "frozen",
            multiplier: 0.55,
            duration: 3
          }
        ],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "drenadoras": {
    id: "drenadoras",
    name: "Drenadoras",
    type: "Grass",
    category: "physical",
    cooldown: 5,
    cooldownRepeat: false,
    color: [
      126,
      214,
      88
    ],
    description: "Siembra a los rivales que tenga delante: 10 PV/s durante 3 s y cura al lanzador la mitad del daño.",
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
          to: "beforeReturn"
        },
        at: "effect",
        until: "castEnd",
        fit: "trimEnd",
        hold: true
      },
      {
        clip: "shoot",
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
      time: 0.2,
      move: false,
      aim: false
    },
    active: {
      time: 0.2,
      move: false
    },
    impact: "spore",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 3,
      halfAngle: 60
    },
    target: {
      enemy: {
        power: 0,
        status: [
          {
            kind: "seeded",
            damage: 10,
            duration: 3,
            healRatio: 0.5
          }
        ],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "garraMetal": {
    id: "garraMetal",
    name: "Garra Metal",
    type: "Steel",
    category: "physical",
    cooldown: 0.5,
    cooldownRepeat: {
      step: 0.25,
      max: 1.5,
      resetAfter: 1.5
    },
    color: [
      176,
      198,
      228
    ],
    description: "Zarpazo de acero rápido y corto. Ataque básico de Lucario.",
    animation: [
      {
        clip: "strike",
        frames: {
          from: "first",
          to: "beforeHit"
        },
        at: "start",
        until: "effect",
        fit: "trimStart"
      },
      {
        clip: "strike",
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
        clip: "strike",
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
      time: 0,
      move: false,
      aim: false
    },
    active: {
      time: 0.16,
      move: false
    },
    impact: "steel",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 2,
      halfAngle: 45
    },
    target: {
      enemy: {
        power: 52,
        status: [],
        knockback: 0.25,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "combateCercano": {
    id: "combateCercano",
    name: "Combate Cercano",
    type: "Fighting",
    category: "physical",
    cooldown: 11.5,
    cooldownRepeat: false,
    color: [
      96,
      150,
      255
    ],
    description: "Definitiva: ráfaga de golpes de aura en un cono amplio. Mucho daño y empuje, pero exige acercarse.",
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
        clip: "strike",
        frames: {
          from: "first",
          to: "beforeHit"
        },
        at: "start",
        until: "effect",
        fit: "trimStart"
      },
      {
        clip: "strike",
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
        clip: "strike",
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
      time: 0.35,
      move: false,
      aim: false
    },
    active: {
      time: 0.325,
      move: false
    },
    impact: "fighting",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 2.4,
      halfAngle: 65
    },
    target: {
      enemy: {
        power: 138,
        status: [],
        knockback: 1.1,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "tajoUmbro": {
    id: "tajoUmbro",
    name: "Tajo Umbrío",
    type: "Dark",
    category: "physical",
    cooldown: 1.4,
    cooldownRepeat: false,
    color: [
      154,
      120,
      232
    ],
    description: "Zarpazo de sombra rápido. Castiga al rival que se acerca demasiado.",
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
          to: "beforeReturn"
        },
        at: "effect",
        until: "castEnd",
        fit: "trimEnd",
        hold: true
      },
      {
        clip: "attack",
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
      time: 0,
      move: false,
      aim: false
    },
    active: {
      time: 0.16,
      move: false
    },
    impact: "dark",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 2.1,
      halfAngle: 55
    },
    target: {
      enemy: {
        power: 65,
        status: [],
        knockback: 0.35,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "telequinesis": {
    id: "telequinesis",
    name: "Telequinesis",
    type: "Psychic",
    category: "special",
    cooldown: 0.6,
    cooldownRepeat: {
      step: 0.25,
      max: 1.5,
      resetAfter: 1.5
    },
    color: [
      214,
      122,
      255
    ],
    description: "Onda telequinética de corto alcance que empuja con fuerza. Ataque básico de Mewtwo.",
    animation: [
      {
        clip: "punch",
        frames: {
          from: "first",
          to: "beforeHit"
        },
        at: "start",
        until: "effect",
        fit: "trimStart"
      },
      {
        clip: "punch",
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
        clip: "punch",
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
      time: 0.12,
      move: false,
      aim: false
    },
    active: {
      time: 0.2,
      move: false
    },
    impact: "psychic",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 2.5,
      halfAngle: 55
    },
    target: {
      enemy: {
        power: 45,
        status: [],
        knockback: 1.4,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "psicogolpe": {
    id: "psicogolpe",
    name: "Golpe Psíquico",
    type: "Psychic",
    category: "special",
    cooldown: 0.3,
    cooldownRepeat: {
      step: 0.25,
      max: 1.5,
      resetAfter: 1.5
    },
    color: [
      255,
      150,
      220
    ],
    description: "Onda psíquica de corto alcance y cadencia alta. Ataque básico de Mew.",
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
          to: "beforeReturn"
        },
        at: "effect",
        until: "castEnd",
        fit: "trimEnd",
        hold: true
      },
      {
        clip: "attack",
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
      time: 0.1,
      move: false,
      aim: false
    },
    active: {
      time: 0.16,
      move: false
    },
    impact: "psychic",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 2.1,
      halfAngle: 55
    },
    target: {
      enemy: {
        power: 45,
        status: [],
        knockback: 0.5,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "ataqueAereo": {
    id: "ataqueAereo",
    name: "Ataque Aéreo",
    type: "Flying",
    category: "physical",
    cooldown: 0.55,
    cooldownRepeat: {
      step: 0.25,
      max: 1.5,
      resetAfter: 1.5
    },
    color: [
      255,
      190,
      92
    ],
    description: "Golpe alado de corto alcance. Ataque básico de Moltres.",
    animation: [
      {
        clip: "strike",
        frames: {
          from: "first",
          to: "beforeHit"
        },
        at: "start",
        until: "effect",
        fit: "trimStart"
      },
      {
        clip: "strike",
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
        clip: "strike",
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
      time: 0,
      move: false,
      aim: false
    },
    active: {
      time: 0.18,
      move: false
    },
    impact: "air",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 2.2,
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
  "golpeAla": {
    id: "golpeAla",
    name: "Golpe Ala",
    type: "Flying",
    category: "physical",
    cooldown: 0.55,
    cooldownRepeat: {
      step: 0.25,
      max: 1.5,
      resetAfter: 1.5
    },
    color: [
      206,
      242,
      255
    ],
    description: "Golpe de ala de corto alcance. Ataque básico de Articuno.",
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
          to: "beforeReturn"
        },
        at: "effect",
        until: "castEnd",
        fit: "trimEnd",
        hold: true
      },
      {
        clip: "attack",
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
      time: 0,
      move: false,
      aim: false
    },
    active: {
      time: 0.18,
      move: false
    },
    impact: "air",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 2.2,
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
  "picoTaladro": {
    id: "picoTaladro",
    name: "Pico Taladro",
    type: "Flying",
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
    description: "Picotazo giratorio de corto alcance. Ataque básico de Zapdos.",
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
          to: "beforeReturn"
        },
        at: "effect",
        until: "castEnd",
        fit: "trimEnd",
        hold: true
      },
      {
        clip: "attack",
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
      time: 0,
      move: false,
      aim: false
    },
    active: {
      time: 0.18,
      move: false
    },
    impact: "air",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 2.2,
      halfAngle: 55
    },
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
  "golpeFuria": {
    id: "golpeFuria",
    name: "Golpe Furia",
    type: "Bug",
    category: "physical",
    cooldown: 0.4,
    cooldownRepeat: {
      step: 0.25,
      max: 1.5,
      resetAfter: 1.5
    },
    color: [
      166,
      185,
      26
    ],
    description: "Tajo de guadaña rápido y corto. Ataque básico de Scyther.",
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
          to: "beforeReturn"
        },
        at: "effect",
        until: "castEnd",
        fit: "trimEnd",
        hold: true
      },
      {
        clip: "attack",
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
      time: 0,
      move: false,
      aim: false
    },
    active: {
      time: 0.15,
      move: false
    },
    impact: "slash",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 2.1,
      halfAngle: 55
    },
    target: {
      enemy: {
        power: 45,
        status: [],
        knockback: 0.25,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "tijeraX": {
    id: "tijeraX",
    name: "Tijera X",
    type: "Bug",
    category: "physical",
    cooldown: 14,
    cooldownRepeat: false,
    color: [
      170,
      200,
      40
    ],
    description: "Definitiva: cruza las guadañas en un cono amplio de 2,7 u. Mucho daño y empuje, pero exige estar cerca.",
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
          to: "beforeReturn"
        },
        at: "effect",
        until: "castEnd",
        fit: "trimEnd",
        hold: true
      },
      {
        clip: "attack",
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
      time: 0.35,
      move: false,
      aim: false
    },
    active: {
      time: 0.325,
      move: false
    },
    impact: "slash",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 2.7,
      halfAngle: 70
    },
    target: {
      enemy: {
        power: 130,
        status: [],
        knockback: 1.1,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
};
