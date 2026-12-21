/**
 * Receta visual propia de cada habilidad melee.
 *
 * El arco base y el estilo de impacto (`MELEE_STYLE_FX`) siguen dando la lectura
 * común de la forma. Esta tabla añade encima las capas que hacen reconocible
 * cada ataque concreto: filos, motas, ráfagas y ondas de choque.
 *
 * Todas las capas se dibujan con lotes instanciados en GPU, así que una receta
 * no crea una entidad por partícula. Los colores van en 0-255 y, si se omiten,
 * salen del color de la habilidad.
 */

export type Rgb = readonly [number, number, number];

/** Trayectoria en el espacio del atacante, a partir del contacto del clip. */
export interface MeleeSlashSpec {
  path?: 'sweep' | 'thrust' | 'rise' | 'kick' | 'slam' | 'bite' | 'wing' | 'whip' | 'drain';
  direction?: 1 | -1;
  detail?: 'lightning' | 'flame' | 'shadow';
  count?: number;
  color?: Rgb;
  accent?: Rgb;
  /** Semiapertura máxima en grados. */
  span?: number;
  /** Grosor del filo como fracción del alcance. */
  thickness?: number;
  lift?: number;
  bow?: number;
  opacity?: number;
  additive?: boolean;
  delay?: number;
  /** Dos filos cruzados en X en vez de garras paralelas. */
  cross?: boolean;
  /** Cambio de altura entre los dos extremos. */
  slope?: number;
}

export type MeleeMoteKind =
  | 'spark'
  | 'leaf'
  | 'ember'
  | 'rock'
  | 'shard'
  | 'drop'
  | 'feather'
  | 'dust'
  | 'rune';

/** Motas que acompañan el golpe (motion trail). */
export interface MeleeMoteSpec {
  kind: MeleeMoteKind;
  color?: Rgb;
  accent?: Rgb;
  count?: number;
  size?: number;
  /** Tiempo que tarda una mota en recorrer el cono. */
  travel?: number;
  distance?: number;
  spread?: number;
  delay?: number;
  alpha?: number;
  /** Altura final de la mota. */
  rise?: number;
}

/** Frente de aire que recorre el cono (whoosh). */
export interface MeleeWhooshSpec {
  color?: Rgb;
  count?: number;
  at?: number;
  duration?: number;
  alpha?: number;
  startScale?: number;
  lift?: number;
}

/** Onda de choque en el suelo. */
export interface MeleeShockwaveSpec {
  color?: Rgb;
  at?: number;
  duration?: number;
  start?: number;
  end?: number;
  /** Distancia por delante del lanzador, como fracción del alcance. */
  forward?: number;
  alpha?: number;
  /** Anillos concéntricos; por defecto 1. */
  rings?: number;
  spin?: number;
}

export interface MeleeAbilityFxSpec {
  slash: MeleeSlashSpec;
  motes?: MeleeMoteSpec;
  whoosh?: MeleeWhooshSpec;
  shockwave?: MeleeShockwaveSpec;
}

/**
 * Una entrada por habilidad melee. La forma de cada ataque manda: un puñetazo
 * eléctrico no enseña filos y una mordida no enseña una onda de suelo.
 */
export const MELEE_ABILITY_FX: Record<string, MeleeAbilityFxSpec> = {
  /* --------------------------------------------------------------------- */
  /* Eléctrico                                                              */
  /* --------------------------------------------------------------------- */
  chispazo: {
    slash: { path: 'thrust', detail: 'lightning', count: 3, thickness: 0.018, accent: [255, 255, 184] },
    motes: { kind: 'spark', count: 14, size: 0.055, travel: 0.28, distance: 1 },
    whoosh: { count: 2, at: 0.01, duration: 0.15, alpha: 0.6 }
  },
  chispa: {
    slash: { path: 'thrust', detail: 'lightning', count: 2, thickness: 0.032 },
    motes: { kind: 'spark', count: 18, size: 0.07, travel: 0.26, distance: 1, rise: 0.7 },
    shockwave: { at: 0.08, duration: 0.26, end: 2.6, forward: 0.4, alpha: 0.55 }
  },
  colmilloRayo: {
    slash: { path: 'bite', detail: 'lightning', count: 2, thickness: 0.036 },
    motes: { kind: 'spark', count: 16, size: 0.06, travel: 0.26, distance: 0.95, rise: 0.4 },
    whoosh: { count: 2, at: 0.02, duration: 0.16, alpha: 0.6 }
  },

  /* --------------------------------------------------------------------- */
  /* Normal                                                                 */
  /* --------------------------------------------------------------------- */
  placaje: {
    slash: { path: 'thrust', count: 3, thickness: 0.024, opacity: 0.72 },
    motes: { kind: 'dust', count: 12, size: 0.2, travel: 0.34, distance: 0.9, alpha: 0.4 },
    shockwave: { at: 0.1, duration: 0.3, end: 2.4, forward: 0.35, alpha: 0.5 }
  },
  aranazo: {
    slash: { count: 3, span: 44, thickness: 0.044, lift: -0.18, slope: -0.26 }
  },
  golpeCuerpo: {
    slash: { path: 'thrust', count: 2, thickness: 0.052 },
    motes: { kind: 'dust', count: 14, size: 0.22, travel: 0.34, distance: 0.95, alpha: 0.4 },
    whoosh: { count: 2, at: 0.05, duration: 0.18, alpha: 0.5 },
    shockwave: { at: 0.14, duration: 0.34, end: 3.1, forward: 0.3, alpha: 0.55 }
  },
  gigaImpacto: {
    slash: { path: 'thrust', count: 3, thickness: 0.048 },
    motes: { kind: 'dust', count: 22, size: 0.3, travel: 0.4, distance: 1.1, alpha: 0.5 },
    whoosh: { count: 3, at: 0.04, duration: 0.22, alpha: 0.65 },
    shockwave: {
      at: 0.12,
      duration: 0.48,
      start: 0.4,
      end: 4.4,
      forward: 0.4,
      alpha: 0.7,
      rings: 2
    }
  },
  cuchillada: {
    slash: { count: 2, span: 50, thickness: 0.055, lift: -0.05, slope: 0.29, direction: -1 },
    whoosh: { count: 1, at: 0.04, duration: 0.16, alpha: 0.45 }
  },
  golpeDivino: {
    slash: {
      count: 3,
      span: 48,
      thickness: 0.055,
      lift: 0.14,
      bow: 0.05,
      color: [255, 236, 164]
    },
    motes: {
      kind: 'rune',
      color: [255, 224, 132],
      count: 16,
      size: 0.08,
      travel: 0.3,
      distance: 1,
      alpha: 0.8
    },
    whoosh: { count: 2, at: 0.02, duration: 0.2, alpha: 0.55 },
    shockwave: { at: 0.14, duration: 0.32, end: 2.8, forward: 0.45, alpha: 0.5 }
  },

  /* --------------------------------------------------------------------- */
  /* Fantasma / Siniestro                                                   */
  /* --------------------------------------------------------------------- */
  lenguetazo: {
    slash: { path: 'whip', color: [238, 92, 161], accent: [255, 193, 224] },
    motes: {
      kind: 'rune',
      color: [196, 156, 255],
      count: 12,
      size: 0.08,
      travel: 0.34,
      distance: 1,
      alpha: 0.65
    },
    whoosh: { count: 2, at: 0.03, duration: 0.2, alpha: 0.5 }
  },
  tajoUmbro: {
    slash: { detail: 'shadow', count: 2, span: 46, thickness: 0.06, lift: 0.12, bow: 0.04 },
    motes: { kind: 'rune', count: 10, size: 0.07, travel: 0.3, distance: 0.95, alpha: 0.6 },
    shockwave: { at: 0.12, duration: 0.3, end: 2.5, forward: 0.5, alpha: 0.4 }
  },
  garraUmbria: {
    slash: {
      detail: 'shadow',
      count: 3,
      span: 46,
      thickness: 0.055,
      lift: 0.12,
      bow: 0.05,
      color: [186, 150, 255]
    },
    motes: {
      kind: 'rune',
      color: [148, 108, 220],
      count: 12,
      size: 0.07,
      travel: 0.3,
      distance: 0.95,
      alpha: 0.65
    },
    whoosh: { count: 1, at: 0.02, duration: 0.16, alpha: 0.45 }
  },
  garraUmbriaWeavile: {
    slash: {
      detail: 'shadow',
      direction: -1,
      slope: -0.42,
      count: 3,
      span: 48,
      thickness: 0.06,
      lift: -0.14,
      bow: 0.05,
      color: [190, 156, 255]
    },
    motes: {
      kind: 'rune',
      color: [150, 112, 225],
      count: 14,
      size: 0.075,
      travel: 0.3,
      distance: 0.95,
      alpha: 0.7
    },
    whoosh: { count: 1, at: 0.02, duration: 0.16, alpha: 0.5 }
  },
  triturar: {
    slash: { path: 'bite', count: 2, color: [128, 74, 175] },
    motes: { kind: 'shard', color: [176, 140, 224], count: 14, size: 0.09, travel: 0.3 },
    whoosh: { count: 2, at: 0.14, duration: 0.22, alpha: 0.5 },
    shockwave: { at: 0.22, duration: 0.3, end: 2.3, forward: 0.55, alpha: 0.45 }
  },
  triturarGyarados: {
    slash: { path: 'bite', count: 2, thickness: 0.06, color: [132, 82, 212] },
    motes: { kind: 'shard', color: [160, 120, 220], count: 20, size: 0.12, travel: 0.34 },
    whoosh: { count: 3, at: 0.12, duration: 0.24, alpha: 0.6 },
    shockwave: { at: 0.22, duration: 0.4, end: 3.2, forward: 0.55, alpha: 0.55 }
  },

  /* --------------------------------------------------------------------- */
  /* Planta                                                                 */
  /* --------------------------------------------------------------------- */
  latigoCepa: {
    slash: { path: 'whip', thickness: 0.026, direction: -1 },
    motes: { kind: 'leaf', count: 14, size: 0.16, travel: 0.34, distance: 1, alpha: 0.9 },
    whoosh: { count: 1, at: 0.02, duration: 0.18, alpha: 0.4 }
  },
  drenadoras: {
    slash: { path: 'drain', count: 2, thickness: 0.022, opacity: 0.74 },
    motes: { kind: 'leaf', count: 18, size: 0.14, travel: 0.42, distance: 1, alpha: 0.85, rise: 0.8 },
    whoosh: { count: 1, at: 0, duration: 0.24, alpha: 0.3 }
  },
  hojaAfilada: {
    slash: { count: 2, span: 48, thickness: 0.05, lift: 0.12, bow: 0.05, color: [182, 240, 120] },
    motes: { kind: 'leaf', count: 16, size: 0.17, travel: 0.3, distance: 1, alpha: 0.9 }
  },
  paralizador: {
    slash: { path: 'wing', count: 2, thickness: 0.018, color: [210, 235, 86], opacity: 0.6 },
    motes: {
      kind: 'spark',
      color: [214, 236, 92],
      count: 22,
      size: 0.07,
      travel: 0.36,
      distance: 1,
      spread: 1.15
    },
    whoosh: { count: 2, at: 0.02, duration: 0.24, alpha: 0.45 }
  },

  /* --------------------------------------------------------------------- */
  /* Fuego                                                                  */
  /* --------------------------------------------------------------------- */
  ascuas: {
    slash: { path: 'thrust', detail: 'flame', thickness: 0.035, accent: [255, 233, 124] },
    motes: { kind: 'ember', count: 20, size: 0.16, travel: 0.3, distance: 1, alpha: 0.95 },
    whoosh: { count: 2, at: 0.02, duration: 0.18, alpha: 0.55 }
  },
  colmilloIgneo: {
    slash: { path: 'bite', detail: 'flame', count: 2, color: [255, 100, 26], accent: [255, 230, 126] },
    motes: {
      kind: 'ember',
      color: [255, 138, 48],
      count: 18,
      size: 0.14,
      travel: 0.28,
      distance: 1,
      alpha: 0.95
    },
    whoosh: { count: 2, at: 0.02, duration: 0.18, alpha: 0.6 }
  },
  patadaIgnea: {
    slash: {
      path: 'kick',
      detail: 'flame',
      thickness: 0.076,
      accent: [255, 242, 151],
      color: [255, 70, 12]
    },
    motes: {
      kind: 'ember',
      color: [255, 120, 40],
      count: 20,
      size: 0.15,
      travel: 0.28,
      distance: 1,
      alpha: 0.95
    },
    whoosh: { count: 2, at: 0.02, duration: 0.18, alpha: 0.6 },
    shockwave: { at: 0.12, duration: 0.26, end: 2.2, forward: 0.5, alpha: 0.35 }
  },

  /* --------------------------------------------------------------------- */
  /* Agua                                                                   */
  /* --------------------------------------------------------------------- */
  pistolaAgua: {
    slash: { path: 'thrust', thickness: 0.054, accent: [190, 248, 255] },
    motes: { kind: 'drop', count: 20, size: 0.1, travel: 0.3, distance: 1, alpha: 0.85 },
    whoosh: { count: 2, at: 0.01, duration: 0.16, alpha: 0.5 },
    shockwave: { at: 0.12, duration: 0.26, end: 2.2, forward: 0.5, alpha: 0.35 }
  },
  acuaCola: {
    slash: { slope: 0.54, direction: -1, thickness: 0.082, bow: 0.12 },
    motes: { kind: 'drop', count: 18, size: 0.12, travel: 0.32, distance: 1, alpha: 0.85 },
    shockwave: { at: 0.12, duration: 0.32, end: 2.8, forward: 0.35, alpha: 0.45 }
  },

  /* --------------------------------------------------------------------- */
  /* Hielo                                                                  */
  /* --------------------------------------------------------------------- */
  punoHieloWeavile: {
    slash: { path: 'rise', thickness: 0.056, color: [106, 201, 255], lift: -0.52 },
    motes: {
      kind: 'shard',
      color: [170, 232, 255],
      count: 16,
      size: 0.075,
      travel: 0.26,
      distance: 1,
      alpha: 0.9
    },
    whoosh: { count: 2, at: 0.02, duration: 0.16, alpha: 0.6 },
    shockwave: { at: 0.12, duration: 0.28, end: 2.4, forward: 0.5, alpha: 0.45 }
  },

  /* --------------------------------------------------------------------- */
  /* Acero                                                                  */
  /* --------------------------------------------------------------------- */
  garraMetal: {
    slash: { count: 2, span: 45, thickness: 0.05, lift: 0.26, slope: -0.81, direction: -1 },
    motes: { kind: 'spark', color: [255, 238, 180], count: 16, size: 0.055, travel: 0.24 },
    whoosh: { count: 1, at: 0.03, duration: 0.15, alpha: 0.55 }
  },
  punoBala: {
    slash: {
      path: 'thrust',
      count: 3,
      thickness: 0.026,
      lift: 0.12,
      color: [220, 236, 255]
    },
    motes: { kind: 'spark', color: [255, 238, 180], count: 12, size: 0.05, travel: 0.22 },
    whoosh: { count: 1, at: 0.02, duration: 0.14, alpha: 0.5 }
  },
  martillazo: {
    slash: { path: 'thrust', count: 2, thickness: 0.045, lift: -0.22 },
    motes: { kind: 'spark', color: [255, 232, 168], count: 16, size: 0.06, travel: 0.26 },
    whoosh: { count: 2, at: 0.06, duration: 0.18, alpha: 0.55 },
    shockwave: { at: 0.16, duration: 0.34, end: 3, forward: 0.45, alpha: 0.6 }
  },
  martilloGigaton: {
    slash: { path: 'slam', thickness: 0.092, color: [246, 139, 192] },
    motes: { kind: 'spark', color: [255, 240, 190], count: 26, size: 0.08, travel: 0.32 },
    whoosh: { count: 3, at: 0.04, duration: 0.24, alpha: 0.7 },
    shockwave: {
      at: 0.2,
      duration: 0.52,
      start: 0.3,
      end: 4.8,
      forward: 0.71,
      alpha: 0.8,
      rings: 3,
      spin: 28
    }
  },

  /* --------------------------------------------------------------------- */
  /* Lucha                                                                  */
  /* --------------------------------------------------------------------- */
  combateCercano: {
    slash: { span: 57, thickness: 0.076, lift: 0.26, slope: -0.81, direction: -1 },
    motes: { kind: 'spark', color: [190, 214, 255], count: 18, size: 0.06, travel: 0.26 },
    whoosh: { count: 2, at: 0.03, duration: 0.16, alpha: 0.55 },
    shockwave: { at: 0.18, duration: 0.3, end: 2.6, forward: 0.5, alpha: 0.5 }
  },
  ganchoCielo: {
    slash: { path: 'rise', thickness: 0.079, color: [255, 131, 77] },
    motes: {
      kind: 'spark',
      color: [255, 190, 150],
      count: 16,
      size: 0.07,
      travel: 0.26,
      distance: 0.9,
      rise: 1.2,
      alpha: 0.85
    },
    whoosh: { count: 2, at: 0.01, duration: 0.16, alpha: 0.55, lift: 0.4 },
    shockwave: { at: 0.14, duration: 0.3, end: 2.4, forward: 0.35, alpha: 0.45 }
  },

  /* --------------------------------------------------------------------- */
  /* Volador                                                                */
  /* --------------------------------------------------------------------- */
  golpeAla: {
    slash: { path: 'wing', count: 2, thickness: 0.039 },
    motes: { kind: 'feather', count: 14, size: 0.15, travel: 0.34, distance: 1, alpha: 0.85 },
    whoosh: { count: 2, at: 0.01, duration: 0.22, alpha: 0.65 }
  },
  picoTaladro: {
    slash: { path: 'thrust', count: 3, thickness: 0.02 },
    motes: { kind: 'feather', count: 10, size: 0.12, travel: 0.28, distance: 0.95, alpha: 0.75 },
    whoosh: { count: 2, at: 0.02, duration: 0.16, alpha: 0.6 },
    shockwave: { at: 0.12, duration: 0.26, end: 2.4, forward: 0.6, alpha: 0.4 }
  },
  ataqueAereo: {
    slash: { path: 'wing', count: 2, color: [255, 207, 123] },
    motes: {
      kind: 'feather',
      color: [255, 226, 168],
      count: 18,
      size: 0.16,
      travel: 0.36,
      distance: 1,
      alpha: 0.9
    },
    whoosh: { count: 3, at: 0.02, duration: 0.24, alpha: 0.65 },
    shockwave: { at: 0.18, duration: 0.32, end: 2.8, forward: 0.4, alpha: 0.45 }
  },
  golpeAlaHoOh: {
    slash: { path: 'wing', count: 2, thickness: 0.065, color: [255, 158, 53] },
    motes: {
      kind: 'feather',
      color: [255, 214, 128],
      count: 20,
      size: 0.17,
      travel: 0.36,
      distance: 1,
      alpha: 0.95
    },
    whoosh: { count: 3, at: 0.02, duration: 0.24, alpha: 0.7 }
  },

  /* --------------------------------------------------------------------- */
  /* Psíquico                                                               */
  /* --------------------------------------------------------------------- */
  telequinesis: {
    slash: { path: 'drain', count: 2, thickness: 0.025 },
    motes: { kind: 'rune', count: 16, size: 0.09, travel: 0.4, distance: 1, alpha: 0.7 },
    whoosh: { count: 3, at: 0, duration: 0.3, alpha: 0.55 }
  },
  psicogolpe: {
    slash: { count: 2, span: 46, thickness: 0.05, lift: 0.14, bow: 0.05, color: [255, 176, 236] },
    motes: { kind: 'rune', count: 12, size: 0.08, travel: 0.3, distance: 0.95, alpha: 0.7 },
    whoosh: { count: 2, at: 0.02, duration: 0.2, alpha: 0.55 }
  },

  /* --------------------------------------------------------------------- */
  /* Hada                                                                   */
  /* --------------------------------------------------------------------- */
  besoDrenaje: {
    slash: { path: 'drain', count: 2, color: [255, 109, 186], thickness: 0.028 },
    motes: {
      kind: 'rune',
      color: [255, 170, 214],
      accent: [255, 120, 190],
      count: 14,
      size: 0.085,
      travel: 0.3,
      distance: 0.95,
      alpha: 0.85,
      rise: 0.7
    },
    whoosh: { count: 2, at: 0.01, duration: 0.18, alpha: 0.5, lift: 0.25 }
  },

  /* --------------------------------------------------------------------- */
  /* Bicho                                                                  */
  /* --------------------------------------------------------------------- */
  golpeFuria: {
    slash: { count: 3, span: 52, thickness: 0.045, lift: 0.38, slope: -0.69, direction: -1 },
    motes: { kind: 'leaf', count: 10, size: 0.12, travel: 0.3, distance: 0.95, alpha: 0.75 }
  },
  tijeraX: {
    slash: {
      count: 2,
      span: 52,
      thickness: 0.06,
      lift: 0.14,
      bow: 0.06,
      cross: true
    },
    motes: { kind: 'leaf', count: 14, size: 0.13, travel: 0.32, distance: 1, alpha: 0.8 },
    shockwave: { at: 0.16, duration: 0.34, end: 3, forward: 0.45, alpha: 0.5 }
  },
  tijeraXScizor: {
    slash: {
      count: 2,
      span: 54,
      thickness: 0.065,
      lift: 0.15,
      bow: 0.06,
      cross: true,
      color: [210, 240, 160]
    },
    motes: {
      kind: 'spark',
      color: [255, 238, 180],
      count: 16,
      size: 0.08,
      travel: 0.3,
      distance: 1,
      alpha: 0.85
    },
    whoosh: { count: 2, at: 0.02, duration: 0.2, alpha: 0.6 },
    shockwave: { at: 0.16, duration: 0.36, end: 3.2, forward: 0.45, alpha: 0.55 }
  },

  /* --------------------------------------------------------------------- */
  /* Tierra / Roca                                                          */
  /* --------------------------------------------------------------------- */
  cornada: {
    slash: { path: 'thrust', thickness: 0.055 },
    motes: { kind: 'rock', count: 12, size: 0.1, travel: 0.3, distance: 0.95, alpha: 0.9 },
    shockwave: { at: 0.1, duration: 0.3, end: 2.5, forward: 0.55, alpha: 0.5 }
  },
  atadura: {
    slash: { path: 'whip', thickness: 0.06, direction: -1 },
    motes: { kind: 'rock', color: [204, 178, 84], count: 14, size: 0.12, travel: 0.32, distance: 0.95 },
    shockwave: { at: 0.12, duration: 0.3, end: 2.7, forward: 0.4, alpha: 0.5 }
  },
  huesoPalo: {
    slash: { slope: -0.84, thickness: 0.055, color: [233, 214, 174] },
    motes: { kind: 'dust', color: [230, 214, 170], count: 12, size: 0.16, travel: 0.3, distance: 0.95, alpha: 0.55 },
    whoosh: { count: 2, at: 0.04, duration: 0.16, alpha: 0.5 },
    shockwave: { at: 0.1, duration: 0.28, end: 2.4, forward: 0.45, alpha: 0.45 }
  },

  /* --------------------------------------------------------------------- */
  /* Dragón                                                                 */
  /* --------------------------------------------------------------------- */
  garraDraco: {
    slash: { count: 3, span: 48, thickness: 0.055, lift: 0.13, bow: 0.05, color: [142, 236, 164] },
    motes: { kind: 'rune', color: [156, 248, 188], count: 12, size: 0.08, travel: 0.3 },
    whoosh: { count: 1, at: 0.04, duration: 0.18, alpha: 0.5 }
  },
  garraDragonite: {
    slash: { count: 3, span: 50, thickness: 0.06, lift: 0.65, slope: 0.14, color: [196, 164, 255] },
    motes: { kind: 'rune', color: [176, 132, 255], count: 14, size: 0.09, travel: 0.28 },
    whoosh: { count: 2, at: 0.03, duration: 0.2, alpha: 0.55 }
  }
};
