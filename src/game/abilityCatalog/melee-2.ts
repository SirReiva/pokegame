import type { AbilityDef } from '../core/abilities/contract';


export const MELEE_2: Record<string, AbilityDef> = {
  "triturar": {
    id: "triturar",
    name: "Triturar",
    type: "Dark",
    category: "physical",
    cooldown: 0.85,
    cooldownRepeat: {
      step: 0.25,
      max: 1.5,
      resetAfter: 1.5
    },
    color: [
      126,
      98,
      166
    ],
    description: "Mordisco de mandíbula brutal. Golpe cuerpo a cuerpo lento pero muy contundente. Ataque básico de Tyranitar.",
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
      time: 0.21,
      move: false
    },
    impact: "jaw",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 2,
      halfAngle: 55
    },
    target: {
      enemy: {
        power: 50,
        status: [],
        knockback: 0.35,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "cuchillada": {
    id: "cuchillada",
    name: "Cuchillada",
    type: "Normal",
    category: "physical",
    cooldown: 0.6,
    cooldownRepeat: {
      step: 0.25,
      max: 1.5,
      resetAfter: 1.5
    },
    color: [
      226,
      191,
      101
    ],
    description: "Zarpazo amplio de sus garras. Golpe cuerpo a cuerpo fiable. Ataque básico de Groudon.",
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
      time: 0.2,
      move: false
    },
    impact: "slash",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 2.2,
      halfAngle: 55
    },
    target: {
      enemy: {
        power: 45,
        status: [],
        knockback: 0.4,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "cornada": {
    id: "cornada",
    name: "Cornada",
    type: "Ground",
    category: "physical",
    cooldown: 0.68,
    cooldownRepeat: {
      step: 0.25,
      max: 1.5,
      resetAfter: 1.5
    },
    color: [
      142,
      155,
      166
    ],
    description: "Cornada baja con los colmillos. Golpe cuerpo a cuerpo de corto alcance que levanta polvo y empuja un poco. Ataque básico de Donphan.",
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
      time: 0.2,
      move: false
    },
    impact: "ground",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 2.15,
      halfAngle: 55
    },
    target: {
      enemy: {
        power: 52,
        status: [],
        knockback: 0.45,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "gigaImpacto": {
    id: "gigaImpacto",
    name: "Giga Impacto",
    type: "Normal",
    category: "physical",
    cooldown: 16,
    cooldownRepeat: false,
    color: [
      220,
      225,
      230
    ],
    description: "Definitiva: carga 0,8 s con 60 de armadura y embiste con todo el cuerpo en un cono de 2,8 u. 145 de potencia, empuje de 1,2 u y una recuperación de 1,1 s que lo deja expuesto.",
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
      time: 0.8,
      move: false,
      aim: false
    },
    active: {
      time: 1.4500000000000002,
      move: false
    },
    impact: "ground",
    interruption: {
      phase: "startup",
      armor: 60
    },
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 2.8,
      halfAngle: 65
    },
    target: {
      enemy: {
        power: 145,
        status: [],
        knockback: 1.2,
        hitStun: 0.35,
        requiresLineOfSight: true
      }
    }
  },
  "atadura": {
    id: "atadura",
    name: "Atadura",
    type: "Rock",
    category: "physical",
    cooldown: 0.7,
    cooldownRepeat: {
      step: 0.25,
      max: 1.5,
      resetAfter: 1.5
    },
    color: [
      182,
      161,
      54
    ],
    description: "Golpe de cuerpo rocoso que tritura y empuja. Ataque básico de Onix.",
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
      time: 0.225,
      move: false
    },
    impact: "rock",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 2.8,
      halfAngle: 65
    },
    target: {
      enemy: {
        power: 84,
        status: [],
        knockback: 0.55,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "golpeAlaHoOh": {
    id: "golpeAlaHoOh",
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
      255,
      196,
      96
    ],
    description: "Golpe de ala dorado de corto alcance. Ataque básico de Ho-Oh.",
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
  "acuaCola": {
    id: "acuaCola",
    name: "Acua Cola",
    type: "Water",
    category: "physical",
    cooldown: 0.7,
    cooldownRepeat: {
      step: 0.25,
      max: 1.5,
      resetAfter: 1.5
    },
    color: [
      76,
      143,
      214
    ],
    description: "Barrido amplio de su cola envuelta en agua. Golpe básico de Gyarados; alcanza a varios rivales en cono y los empuja.",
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
      time: 0.22,
      move: false
    },
    impact: "water",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 2.5,
      halfAngle: 60
    },
    target: {
      enemy: {
        power: 55,
        status: [],
        knockback: 0.55,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "triturarGyarados": {
    id: "triturarGyarados",
    name: "Triturar",
    type: "Dark",
    category: "physical",
    cooldown: 6,
    cooldownRepeat: false,
    color: [
      126,
      98,
      166
    ],
    description: "Abre sus fauces y muerde con fuerza bruta. Golpe corto pero brutal que castiga a Psíquicos y Fantasmas.",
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
      time: 0.25,
      move: false,
      aim: false
    },
    active: {
      time: 0.35,
      move: false
    },
    impact: "jaw",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 2.2,
      halfAngle: 50
    },
    target: {
      enemy: {
        power: 85,
        status: [],
        knockback: 0.8,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "golpeCuerpo": {
    id: "golpeCuerpo",
    name: "Golpe Cuerpo",
    type: "Normal",
    category: "physical",
    cooldown: 0.8,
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
    description: "Embestida con todo el cuerpo que aparta a los rivales: 80 de potencia y 0,85 u de empuje. Ataque básico de Suicune; exige estar cerca.",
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
      time: 0.24,
      move: false
    },
    impact: "hit",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 2.2,
      halfAngle: 60
    },
    target: {
      enemy: {
        power: 76,
        status: [],
        knockback: 0.85,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "garraDraco": {
    id: "garraDraco",
    name: "Garra Dragón",
    type: "Dragon",
    category: "physical",
    cooldown: 0.7,
    cooldownRepeat: {
      step: 0.25,
      max: 1.5,
      resetAfter: 1.5
    },
    color: [
      96,
      200,
      120
    ],
    description: "Zarpazo amplio cargado de energía dracónica. Golpe básico de Rayquaza; alcanza a varios rivales en cono.",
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
      time: 0.2,
      move: false
    },
    impact: "slash",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 2.4,
      halfAngle: 60
    },
    target: {
      enemy: {
        power: 50,
        status: [],
        knockback: 0.4,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "latigoCepa": {
    id: "latigoCepa",
    name: "Látigo Cepa",
    type: "Grass",
    category: "special",
    cooldown: 0.25,
    cooldownRepeat: {
      step: 0.25,
      max: 1.5,
      resetAfter: 1.5
    },
    color: [
      88,
      190,
      96
    ],
    description: "Látigo vegetal de corto alcance. Básica de Planta de Bulbasaur.",
    animation: [
      {
        clip: "atk3",
        frames: {
          from: "first",
          to: "beforeHit"
        },
        at: "start",
        until: "effect",
        fit: "trimStart"
      },
      {
        clip: "atk3",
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
        clip: "atk3",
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
    impact: "vine",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 2,
      halfAngle: 50
    },
    target: {
      enemy: {
        power: 55,
        status: [],
        knockback: 0.3,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "ascuas": {
    id: "ascuas",
    name: "Ascuas",
    type: "Fire",
    category: "special",
    cooldown: 0.25,
    cooldownRepeat: {
      step: 0.25,
      max: 1.5,
      resetAfter: 1.5
    },
    color: [
      246,
      146,
      58
    ],
    description: "Chispa de fuego de corto alcance. Básica de Fuego de Charmander.",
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
    impact: "fire",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 1.9,
      halfAngle: 45
    },
    target: {
      enemy: {
        power: 65,
        status: [],
        knockback: 0.25,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "pistolaAgua": {
    id: "pistolaAgua",
    name: "Pistola Agua",
    type: "Water",
    category: "special",
    cooldown: 0.25,
    cooldownRepeat: {
      step: 0.25,
      max: 1.5,
      resetAfter: 1.5
    },
    color: [
      104,
      196,
      255
    ],
    description: "Chorro de agua de corto alcance. Básica de Agua de Squirtle.",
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
    impact: "water",
    interruption: false,
    selfDamage: 0,
    shape: "melee",
    area: {
      range: 1.9,
      halfAngle: 45
    },
    target: {
      enemy: {
        power: 65,
        status: [],
        knockback: 0.2,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "chispazo": {
    id: "chispazo",
    name: "Chispazo",
    type: "Electric",
    category: "special",
    cooldown: 0.25,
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
    description: "Descarga eléctrica de corto alcance. Básica Eléctrica de Pikachu.",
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
      range: 1.9,
      halfAngle: 45
    },
    target: {
      enemy: {
        power: 55,
        status: [],
        knockback: 0.2,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  }
};
