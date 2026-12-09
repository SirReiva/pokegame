/** Tipos compartidos entre el pipeline de assets y el motor. */

/**
 * Estados de animación que el motor pide a cualquier especie. No son nombres
 * de clip del GLB: `idle` puede ser `defaultwait01_loop` en un modelo y
 * `battlewait01_loop` en otro. Los clips de habilidad no pasan por aquí: usan
 * un `AbilityClip.name` exacto.
 */
export type BaseAnimation =
  | 'idle'
  | 'walk'
  | 'run'
  | 'sleep'
  | 'hurt'
  | 'faint';

export interface ArtCredits {
  artist: string;
  contact: string;
}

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
  /**
   * Especie anunciada en el roster pero todavía no jugable: aparece con la
   * etiqueta «Pronto» y no necesita GLB ni moveset.
   */
  comingSoon?: boolean;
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
