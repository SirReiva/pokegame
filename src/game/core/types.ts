/** Tipos compartidos entre el pipeline de assets y el motor. */

export type AnimationName =
  | 'idle'
  | 'walk'
  | 'run'
  | 'attack'
  | 'hurt'
  | 'faint'
  | 'quickstrike'
  | 'shock'
  | 'shoot'
  | 'charge'
  | 'strike'
  | 'twirl'
  | 'shake'
  | 'punch'
  | 'hop'
  | 'atk3';

/**
 * Animaciones que todo el roster debe tener. `run` es opcional en el manifiesto
 * porque hereda el timing de `walk`; `faint`, `quickstrike`, `shock`, `shoot`,
 * `charge`, `strike`, `twirl`, `shake`, `punch`, `hop` y `atk3` son opcionales
 * porque no todas las especies traen ese clip.
 */
export type RequiredAnimationName = Exclude<
  AnimationName,
  | 'run'
  | 'faint'
  | 'quickstrike'
  | 'shock'
  | 'shoot'
  | 'charge'
  | 'strike'
  | 'twirl'
  | 'shake'
  | 'punch'
  | 'hop'
  | 'atk3'
>;

/**
 * Metadatos de gameplay de una animación: duraciones y marcadores de fase.
 * El cuerpo se dibuja con un modelo 3D; estos tiempos deciden cuándo cae el
 * impacto y cuánto dura el clip a ojos de la simulación.
 */
export interface AnimationTiming {
  /** Duración de cada frame en ticks de 1/60 s. */
  durations: number[];
  /**
   * Marcadores de fase de la animación de ataque, en índice de frame (0-based).
   * `rushFrame`: inicio del envite; `hitFrame`: impacto/lanzamiento;
   * `returnFrame`: inicio de la vuelta al reposo. Solo existen en animaciones
   * de ataque (Attack, Strike, Shoot, etc.).
   */
  rushFrame?: number;
  hitFrame?: number;
  returnFrame?: number;
}

/** Animación resuelta tras aplicar los fallbacks de la especie. */
export interface ResolvedAnimation {
  /** Nombre final tras los fallbacks (`shoot` → `attack`, etc.). */
  name: AnimationName;
  animation: AnimationTiming;
}

export interface ArtCredits {
  artist: string;
  contact: string;
}

/**
 * Metadatos de animación de una especie.
 */
export type PokemonAnimations = Record<RequiredAnimationName, AnimationTiming> & {
  run?: AnimationTiming;
  faint?: AnimationTiming;
  quickstrike?: AnimationTiming;
  shock?: AnimationTiming;
  shoot?: AnimationTiming;
  charge?: AnimationTiming;
  strike?: AnimationTiming;
  twirl?: AnimationTiming;
  shake?: AnimationTiming;
  punch?: AnimationTiming;
  hop?: AnimationTiming;
  /**
   * Clip de modelo sin equivalente en PMD. Solo existe si el GLB lo trae; el
   * tiempo de gameplay se toma prestado de `attack` (ver `actorAsset.ts`).
   */
  atk3?: AnimationTiming;
};

export interface PokemonEntry {
  id: string;
  name: string;
  dex: number;
  types: string[];
  accent: string;
  /** Altura objetivo del cuerpo 3D, en unidades de mundo. */
  targetHeight: number;
  /** Huella horizontal de referencia del cuerpo 3D, en unidades de mundo. */
  targetWidth: number;
  source: string;
  credits: ArtCredits[];
  /** Retrato para las interfaces HTML. */
  portrait: string;
  animations: PokemonAnimations;
}

export interface PokemonManifest {
  generatedAt: string;
  source: string;
  license: string;
  licenseUrl: string;
  licenseFile: string;
  pokemon: PokemonEntry[];
}

export interface LoadingProgress {
  loaded: number;
  total: number;
  label: string;
}
