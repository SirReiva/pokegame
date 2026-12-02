import type { AbilityDef } from '../core/abilities/contract';


export const AOE_1: Record<string, AbilityDef> = {
  "explosion": {
    id: "explosion",
    name: "Explosión",
    type: "Electric",
    category: "special",
    cooldown: 13,
    cooldownRepeat: false,
    color: [
      247,
      208,
      44
    ],
    description: "Definitiva: carga 0,6 s y detona un área de 4,2 u centrada en Voltorb. Se lleva el 27 % de su vida máxima, sin llegar nunca a 0.",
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
      time: 0.6,
      move: {
        speedRatio: 0.2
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
      armor: 40
    },
    selfDamage: 0.27,
    shape: "aoe",
    tick: {
      mode: "once",
      duration: 0.85
    },
    area: {
      kind: "circle",
      range: 0,
      radius: 4.2,
      circles: [],
      circleFx: "each",
      followCaster: false
    },
    aoeStyle: "explosion",
    prepareMovement: ({caster})=>({x:caster.x,z:caster.z}),
    turnRate: 0,
    target: {
      enemy: {
        power: 230,
        status: [],
        knockback: 1.2,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "bombaLodo": {
    id: "bombaLodo",
    name: "Bomba Lodo",
    type: "Poison",
    category: "special",
    cooldown: 9,
    cooldownRepeat: false,
    color: [
      150,
      90,
      180
    ],
    description: "Lanza una bomba de lodo a 6,5 u: deja un charco de 2,4 u durante 2,5 s que hace 20 de daño por segundo, ralentiza un 25 % y envenena 3 s (5 PV/s).",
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
    impact: "poison",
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
      range: 6.5,
      radius: 2.4,
      circles: [],
      circleFx: "each",
      followCaster: false
    },
    aoeStyle: "poison",
    turnRate: 0,
    target: {
      enemy: {
        power: 20,
        status: [
          {
            kind: "poisoned",
            damage: 5,
            duration: 3
          },
          {
            kind: "frozen",
            multiplier: 0.75,
            duration: 1.5
          }
        ],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "giroFuego": {
    id: "giroFuego",
    name: "Giro Fuego",
    type: "Fire",
    category: "special",
    cooldown: 6,
    cooldownRepeat: false,
    color: [
      255,
      132,
      40
    ],
    description: "Remolino de fuego que gira alrededor de Charmander: 40 de daño por segundo durante 2,4 s y ralentiza un 20 % durante 1,5 s a quien siga dentro.",
    animation: [],
    startUp: {
      time: 0.5,
      move: {
        speedRatio: 1
      },
      aim: false
    },
    active: {
      time: 0.45,
      move: {
        speedRatio: 1
      }
    },
    impact: "fire",
    interruption: {
      phase: "startup",
      armor: 25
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
      range: 0,
      radius: 1.7,
      circles: [],
      circleFx: "each",
      followCaster: false
    },
    aoeStyle: "whirl",
    movement: ({caster})=>({x:caster.x,z:caster.z}),
    prepareMovement: ({caster})=>({x:caster.x,z:caster.z}),
    turnRate: 0,
    target: {
      enemy: {
        power: 40,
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
  "anilloIgneo": {
    id: "anilloIgneo",
    name: "Anillo Ígneo",
    type: "Fire",
    category: "special",
    cooldown: 12,
    cooldownRepeat: false,
    color: [
      255,
      92,
      30
    ],
    description: "Definitiva: explosión de fuego instantánea con un breve estallido de llamas.",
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
      time: 0.75,
      move: false,
      aim: false
    },
    active: {
      time: 0.7,
      move: {
        speedRatio: 1
      }
    },
    impact: "fire",
    interruption: {
      phase: "startup",
      armor: 40
    },
    selfDamage: 0,
    shape: "aoe",
    tick: {
      mode: "once",
      duration: 0.5
    },
    area: {
      kind: "circle",
      range: 4.2,
      radius: 3.1,
      circles: [],
      circleFx: "each",
      followCaster: false
    },
    aoeStyle: "fire",
    turnRate: 0,
    target: {
      enemy: {
        power: 145,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "llueveHojas": {
    id: "llueveHojas",
    name: "Lluevehojas",
    type: "Grass",
    category: "special",
    cooldown: 11,
    cooldownRepeat: false,
    color: [
      112,
      204,
      72
    ],
    description: "Definitiva: torbellino bajo y ancho de hojas. Golpea una vez con 190 de potencia.",
    animation: [
      {
        clip: "shake",
        frames: {
          from: "first",
          to: "beforeHit"
        },
        at: "start",
        until: "effect",
        fit: "trimStart"
      },
      {
        clip: "shake",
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
      time: 0.75,
      move: false,
      aim: false
    },
    active: {
      time: 0.7,
      move: {
        speedRatio: 1
      }
    },
    impact: "grass",
    interruption: {
      phase: "startup",
      armor: 40
    },
    selfDamage: 0,
    shape: "aoe",
    tick: {
      mode: "once",
      duration: 1.1
    },
    area: {
      kind: "circle",
      range: 4.2,
      radius: 3.2,
      circles: [],
      circleFx: "each",
      followCaster: false
    },
    aoeStyle: "grass",
    turnRate: 0,
    target: {
      enemy: {
        power: 190,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "psicoataque": {
    id: "psicoataque",
    name: "Psicoataque",
    type: "Psychic",
    category: "special",
    cooldown: 8,
    cooldownRepeat: false,
    color: [
      198,
      96,
      255
    ],
    description: "Definitiva: implosión psíquica que golpea una vez con 100 de potencia en un área amplia. Hace el 100 % en el centro y el 35 % en el borde.",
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
      time: 0.7,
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
    shape: "aoe",
    tick: {
      mode: "once",
      duration: 0.85
    },
    area: {
      kind: "circle",
      range: 4.5,
      radius: 3.2,
      circles: [],
      circleFx: "each",
      followCaster: false
    },
    aoeStyle: "psychic",
    turnRate: 0,
    target: {
      enemy: {
        power: 100,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "premonicion": {
    id: "premonicion",
    name: "Premonición",
    type: "Psychic",
    category: "special",
    cooldown: 10,
    cooldownRepeat: false,
    color: [
      250,
      128,
      222
    ],
    description: "Marca un punto a 6 u: tras 0,9 s cae una explosión de 2,4 u que ralentiza un 30 % durante 2 s. Hace el 100 % en el centro y el 50 % en el borde.",
    animation: [],
    startUp: {
      time: 0.9,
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
    impact: "psychic",
    interruption: {
      phase: "startup",
      armor: 40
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
      radius: 2.4,
      circles: [],
      circleFx: "each",
      followCaster: false
    },
    aoeStyle: "psychic",
    turnRate: 0,
    target: {
      enemy: {
        power: 80,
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
  "recuperacion": {
    id: "recuperacion",
    name: "Recuperación",
    type: "Psychic",
    category: "special",
    cooldown: 14,
    cooldownRepeat: false,
    color: [
      255,
      170,
      230
    ],
    description: "Se concentra 0,75 s y libera una onda curativa de 3,2 u: recupera el 27 % de su vida máxima y el 20 % de la de sus aliados en el área. Si el daño acumulado agota su armadura durante la concentración, se cancela.",
    animation: [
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
      healAllies: true
    },
    startUp: {
      time: 0.75,
      move: false,
      aim: false
    },
    active: {
      time: 0.75,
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
    resolve: ({targets,applyHeal})=>{for(const target of targets){if(!target.isAlly||target.isSelf)continue;applyHeal(target,.2)}},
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
        heal: 0.27
      }
    }
  },
  "ondaIgnea": {
    id: "ondaIgnea",
    name: "Onda Ígnea",
    type: "Fire",
    category: "special",
    cooldown: 8,
    cooldownRepeat: false,
    color: [
      255,
      150,
      60
    ],
    description: "Onda de aire abrasador de 2,9 u: 55 de potencia, 40 % en el borde y 18 % de ralentización durante 1,5 s.",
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
    impact: "air",
    interruption: {
      phase: "startup",
      armor: 20
    },
    selfDamage: 0,
    shape: "aoe",
    tick: {
      mode: "once",
      duration: 0.9
    },
    area: {
      kind: "circle",
      range: 4.2,
      radius: 2.9,
      circles: [],
      circleFx: "each",
      followCaster: false
    },
    aoeStyle: "heat",
    turnRate: 0,
    target: {
      enemy: {
        power: 55,
        status: [
          {
            kind: "frozen",
            multiplier: 0.82,
            duration: 1.5
          }
        ],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "ataqueCeleste": {
    id: "ataqueCeleste",
    name: "Ataque Celeste",
    type: "Flying",
    category: "physical",
    cooldown: 15,
    cooldownRepeat: false,
    color: [
      255,
      168,
      72
    ],
    description: "Definitiva: marca un punto a 6 u y se lanza en picado tras 0,8 s. Golpea una vez en 3,1 u con el 100 % en el centro y el 35 % en el borde.",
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
    impact: "air",
    interruption: {
      phase: "startup",
      armor: 40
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
      radius: 3.1,
      circles: [],
      circleFx: "each",
      followCaster: false
    },
    aoeStyle: "air",
    turnRate: 0,
    target: {
      enemy: {
        power: 105,
        status: [],
        knockback: 0.9,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "vientoGelido": {
    id: "vientoGelido",
    name: "Viento Gélido",
    type: "Ice",
    category: "special",
    cooldown: 8,
    cooldownRepeat: false,
    color: [
      130,
      210,
      245
    ],
    description: "Ráfaga helada de 2,8 u: 55 de potencia, 50 % en el borde y ralentización del 35 % durante 2,5 s.",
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
    impact: "ice",
    interruption: {
      phase: "startup",
      armor: 20
    },
    selfDamage: 0,
    shape: "aoe",
    tick: {
      mode: "once",
      duration: 0.9
    },
    area: {
      kind: "circle",
      range: 4.5,
      radius: 2.8,
      circles: [],
      circleFx: "each",
      followCaster: false
    },
    aoeStyle: "ice",
    turnRate: 0,
    target: {
      enemy: {
        power: 55,
        status: [
          {
            kind: "frozen",
            multiplier: 0.65,
            duration: 2.5
          }
        ],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "ventisca": {
    id: "ventisca",
    name: "Ventisca",
    type: "Ice",
    category: "special",
    cooldown: 15,
    cooldownRepeat: false,
    color: [
      120,
      200,
      250
    ],
    description: "Definitiva: ventisca de 3,3 u que golpea una vez con 100 de potencia, 35 % en el borde y ralentización del 25 % durante 2 s.",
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
      time: 0.75,
      move: false,
      aim: false
    },
    active: {
      time: 0.7,
      move: {
        speedRatio: 1
      }
    },
    impact: "ice",
    interruption: {
      phase: "startup",
      armor: 40
    },
    selfDamage: 0,
    shape: "aoe",
    tick: {
      mode: "once",
      duration: 1.1
    },
    area: {
      kind: "circle",
      range: 5.5,
      radius: 3.3,
      circles: [],
      circleFx: "each",
      followCaster: false
    },
    aoeStyle: "blizzard",
    turnRate: 0,
    target: {
      enemy: {
        power: 100,
        status: [
          {
            kind: "frozen",
            multiplier: 0.75,
            duration: 2
          }
        ],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "descarga": {
    id: "descarga",
    name: "Descarga",
    type: "Electric",
    category: "special",
    cooldown: 8,
    cooldownRepeat: false,
    color: [
      247,
      208,
      44
    ],
    description: "Descarga eléctrica de 3,2 u alrededor de Zapdos: 75 de potencia, 60 % en el borde y ralentización del 30 % durante 1,5 s.",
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
    impact: "electric",
    interruption: {
      phase: "startup",
      armor: 20
    },
    selfDamage: 0,
    shape: "aoe",
    tick: {
      mode: "once",
      duration: 0.8
    },
    area: {
      kind: "circle",
      range: 0,
      radius: 3.2,
      circles: [],
      circleFx: "each",
      followCaster: false
    },
    aoeStyle: "explosion",
    turnRate: 0,
    target: {
      enemy: {
        power: 75,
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
  "trueno": {
    id: "trueno",
    name: "Trueno",
    type: "Electric",
    category: "special",
    cooldown: 15,
    cooldownRepeat: false,
    color: [
      255,
      238,
      88
    ],
    description: "Definitiva: marca un punto a 6 u y, tras 0,85 s, cae un rayo ramificado en tres impactos separados de 2 u: el principal en el punto marcado y dos ramas en abanico hacia delante. 145 de potencia, el 100 % en el centro de cada impacto y el 40 % en su borde, empuja 1 u y ralentiza un 35 % durante 2 s.",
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
      time: 0.6,
      move: {
        speedRatio: 1
      }
    },
    impact: "electric",
    interruption: {
      phase: "startup",
      armor: 45
    },
    selfDamage: 0,
    shape: "aoe",
    tick: {
      mode: "once",
      duration: 0.95
    },
    area: {
      kind: "circle",
      range: 6,
      radius: 3.6,
      circles: [
        {
          offsetX: 0,
          offsetZ: 0,
          radius: 2
        },
        {
          offsetX: 3.676,
          offsetZ: 2.122,
          radius: 2
        },
        {
          offsetX: -3.676,
          offsetZ: 2.122,
          radius: 2
        }
      ],
      circleFx: "each",
      followCaster: false
    },
    aoeStyle: "thunder",
    turnRate: 0,
    target: {
      enemy: {
        power: 145,
        status: [
          {
            kind: "frozen",
            multiplier: 0.65,
            duration: 2
          }
        ],
        knockback: 1,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "terremoto": {
    id: "terremoto",
    name: "Terremoto",
    type: "Ground",
    category: "physical",
    cooldown: 9,
    cooldownRepeat: false,
    color: [
      198,
      158,
      92
    ],
    description: "Salta y golpea el suelo: el área de 3,4 u sigue agrietada 2,5 s y hace 18 de daño por segundo (45 en total) a quien permanezca dentro.",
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
          to: "last"
        },
        at: "effect",
        until: "end",
        fit: "trimEnd"
      }
    ],
    startUp: {
      time: 0.45,
      move: false,
      aim: false
    },
    active: {
      time: 0.7,
      move: {
        speedRatio: 1
      }
    },
    impact: "ground",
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
      range: 0,
      radius: 3.4,
      circles: [],
      circleFx: "each",
      followCaster: false
    },
    aoeStyle: "ground",
    turnRate: 0,
    target: {
      enemy: {
        power: 18,
        status: [],
        knockback: 0,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "filoAbismo": {
    id: "filoAbismo",
    name: "Filo del Abismo",
    type: "Ground",
    category: "physical",
    cooldown: 15,
    cooldownRepeat: false,
    color: [
      214,
      170,
      88
    ],
    description: "Definitiva: abre una falla de 3,2 u a 4,5 u de distancia. Golpea una vez con 100 de potencia, el 100 % en el centro y el 35 % en el borde, y empuja a los alcanzados.",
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
      time: 0.7,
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
      duration: 0.9
    },
    area: {
      kind: "circle",
      range: 4.5,
      radius: 3.2,
      circles: [],
      circleFx: "each",
      followCaster: false
    },
    aoeStyle: "ground",
    turnRate: 0,
    target: {
      enemy: {
        power: 100,
        status: [],
        knockback: 0.6,
        hitStun: 0.15,
        requiresLineOfSight: true
      }
    }
  },
  "giroRapido": {
    id: "giroRapido",
    name: "Giro Rápido",
    type: "Normal",
    category: "physical",
    cooldown: 7,
    cooldownRepeat: false,
    color: [
      142,
      155,
      166
    ],
    description: "Gira sobre sí mismo y barre a los rivales cercanos: 35 de potencia, 0,5 u de empuje y un 25 % de velocidad durante 3 s. Se puede mover mientras lo ejecuta.",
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
      time: 0.1,
      move: false,
      aim: false
    },
    active: {
      time: 0.3,
      move: {
        speedRatio: 1
      }
    },
    impact: "ground",
    interruption: false,
    selfDamage: 0,
    movementDuringCast: {
      speedRatio: 1
    },
    shape: "aoe",
    tick: {
      mode: "once",
      duration: 0.45
    },
    area: {
      kind: "circle",
      range: 0,
      radius: 1.7,
      circles: [],
      circleFx: "each",
      followCaster: false
    },
    aoeStyle: "ground",
    prepareMovement: ({caster})=>({x:caster.x,z:caster.z}),
    turnRate: 0,
    target: {
      enemy: {
        power: 35,
        status: [],
        knockback: 0.5,
        hitStun: 0.15,
        requiresLineOfSight: true
      },
      self: {
        buffs: [
          {
            stat: "speed",
            multiplier: 1.25,
            duration: 3
          }
        ]
      }
    }
  },
};
