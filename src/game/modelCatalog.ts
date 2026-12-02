/**
 * Catálogo de modelos 3D jugables.
 *
 * Cada especie con GLB en `public/models/` se registra aquí. La clave es el id
 * de Pokédex con cuatro dígitos, el mismo que usa el manifiesto (`0001`,
 * `0025`...). Las especies que no aparecen no se ofrecen en el roster: el
 * render de partida es exclusivamente 3D.
 *
 * Ajustes opcionales:
 * - `scale`: multiplicador fino sobre la escala calculada automáticamente a
 *   partir del tamaño de referencia del manifiesto y de la caja del modelo.
 * - `yawOffsetDeg`: corrección de orientación para modelos que no miran a +Z.
 * - `moveAnimation`: clip usado al desplazarse. Por defecto `run` (trote);
 *   `idle1` usa la pose de vuelo (`defaultidle01`) para los pájaros.
 * - `moveClip`: nombre exacto del clip del GLB para el desplazamiento; tiene
 *   prioridad sobre `moveAnimation` (por ejemplo, `20010_defaultidle01`).
 * - `movePlayback`: multiplicador de velocidad del clip de desplazamiento. Se
 *   aplica sobre el playback que ya calcula la simulación a partir de la
 *   velocidad real del cuerpo.
 * - `submergeScale`: multiplicador sobre la fracción de altura que se hunde
 *   en el agua. Menor que 1 para cuerpos muy altos y estrechos (serpientes),
 *   donde la altura visible exagera cuánto hay que mojar. Por defecto 1.
 */

export interface PokemonModelEntry {
  /** Ruta dentro de `public/models/`. */
  file: string;
  /**
   * GLB de la skin shiny, generado por `pnpm models:za`. Los modelos de ZA
   * traen un material `@rare` por material; el importador lo hornea en un
   * segundo atlas. Si falta, el juego usa `file`.
   */
  rareFile?: string;
  /** Multiplicador fino sobre la escala automática. */
  scale?: number;
  /** Corrección de orientación, en grados. */
  yawOffsetDeg?: number;
  /**
   * Animación de desplazamiento:
   * - `run` (por defecto): trote, `run01_loop` o `fi21_run01`.
   * - `idle1`: flotar con `defaultidle01`; pensado para los pájaros.
   */
  moveAnimation?: 'run' | 'idle1';
  /** Nombre exacto del clip del GLB que se usa al desplazarse. */
  moveClip?: string;
  /** Multiplicador de playback del clip de desplazamiento (1 por defecto). */
  movePlayback?: number;
  /**
   * Multiplicador sobre la fracción de altura que se sumerge en el agua.
   * Pensado para cuerpos cuya altura visible no representa su volumen real:
   * Onix mantiene la cabeza muy alta y, con la fracción completa, se hundía
   * hasta la mitad en un charco.
   */
  submergeScale?: number;
  /**
   * Clips exactos del GLB que sustituyen a los resueltos por patrón. La clave
   * es la animación del juego y el valor el nombre literal del clip (incluido
   * `[set2]` si hace falta distinguirlo).
   */
  clipOverrides?: Partial<Record<AnimationName, string>>;
}

import type { PokemonSkin } from './core/match/config';
import type { AnimationName } from './types';

export const BASE_MODELS: Readonly<Record<string, PokemonModelEntry>> = {
  '0001': { file: 'pm0001/pm0001_00.glb' },
  '0002': { file: 'pm0002/pm0002_00.glb' },
  '0004': { file: 'pm0004/pm0004_00.glb', scale: 0.75 },
  '0007': { file: 'pm0007/pm0007_00.glb', scale: 0.75 },
  // Pikachu es pequeño en el roster, pero su GLB tiene la cola muy larga y la
  // huella horizontal inflaba la escala automática. Se ajusta a mano para que
  // quede por debajo de Mewtwo o Lucario.
  '0025': { file: 'pm0025/pm0025.glb', scale: 0.6 },
  '0094': {
    file: 'pm0094/pm0094_00.glb',
    scale: 0.85,
    // Lengüetazo usa el set de animación con la lengua larga.
    clipOverrides: { attack: 'attack01 [set2]' }
  },
  // Onix es una serpiente de piedra enorme: se reduce para que su volumen no
  // tape a los rivales en combate.
  '0095': {
    file: 'pm0095/pm0095_00.glb',
    scale: 0.55,
    // Su altura incluye la cabeza erguida; sin este ajuste el cuerpo entero
    // parecía hundirse en cuanto pisaba agua somera.
    submergeScale: 0.45
  },
  '0100': { file: 'pm0100/pm0100_00.glb', scale: 0.65 },
  '0123': { file: 'pm0123/pm0123.glb' },
  '0130': { file: 'pm0130/pm0130.glb', scale: 0.7 },
  '0133': { file: 'pm0133/pm0133_00.glb' },
  // El trío de aves legendarias se ajusta al mismo tamaño relativo.
  '0144': {
    file: 'pm0144/pm0144_00.glb',
    scale: 0.8,
    moveAnimation: 'idle1',
    moveClip: '20010_defaultidle01'
  },
  '0145': {
    file: 'pm0145/pm0145_00.glb',
    scale: 0.8,
    moveAnimation: 'idle1',
    moveClip: '20010_defaultidle01'
  },
  '0146': {
    file: 'pm0146/pm0146_00.glb',
    scale: 0.8,
    moveAnimation: 'idle1',
    moveClip: '20011_defaultidle02'
  },
  // Mewtwo se veía pequeño frente a otros legendarios: +25 % sobre la escala
  // automática.
  '0150': { file: 'pm0150/pm0150_00.glb', scale: 1.25 },
  '0151': { file: 'pm0151/pm0151_00.glb' },
  // Donphan se desplaza con su paso pesado, no con el trote.
  '0232': {
    file: 'pm0232/pm0232.glb',
    moveClip: '00030_walk01_loop',
    movePlayback: 2.5,
    scale : 0.8
  },
  '0243': { file: 'pm0243/pm0243.glb' },
  '0244': { file: 'pm0244/pm0244.glb' },
  '0245': { file: 'pm0245/pm0245.glb' },
  '0248': { file: 'pm0248/pm0248.glb' },
  '0249': {
    file: 'pm0249/pm0249.glb',
    scale: 0.8,
    moveAnimation: 'idle1',
    moveClip: '20001_battlewait01_loop'
  },
  '0250': {
    file: 'pm0250/pm0250.glb',
    scale: 0.6,
    moveAnimation: 'idle1',
    moveClip: '20010_defaultidle01'
  },
  '0251': { file: 'pm0251/pm0251_00.glb', scale: 0.80 },
  // Kyogre es un coloso marino: se reduce para compensar su gran huella.
  '0382': { file: 'pm0382/pm0382.glb', scale: 0.6 },
  '0383': {
    file: 'pm0383/pm0383_00.glb',
    scale: 0.8,
    movePlayback: 2
  },
  // Rayquaza es una serpiente voladora: se desplaza con la pose de vuelo.
  '0384': {
    file: 'pm0384/pm0384.glb',
    moveAnimation: 'idle1',
    moveClip: 'defaultidle01'
  },
  '0448': { file: 'pm0448/pm0448.glb' },
  // Greninja viene de Sketchfab (CC-BY, Mariokart07). El atlas hornea la escala
  // de bind en la geometría, así que su caja ya está en unidades de mundo; se
  // reduce a mano para que no domine a los rivales en combate.
  '0658': { file: 'pm0658/pm0658.glb', scale: 0.7 }
};

/**
 * GLB shiny publicados por `pnpm models:za` para las especies que salen del
 * volcado de Legends Z-A. El resto del roster solo tiene la skin normal.
 */
const RARE_FILES: Readonly<Record<string, string>> = {
  '0001': 'pm0001/pm0001_00_rare.glb',
  '0002': 'pm0002/pm0002_00_rare.glb',
  '0004': 'pm0004/pm0004_00_rare.glb',
  '0007': 'pm0007/pm0007_00_rare.glb',
  '0025': 'pm0025/pm0025_rare.glb',
  '0094': 'pm0094/pm0094_00_rare.glb',
  '0095': 'pm0095/pm0095_00_rare.glb',
  '0123': 'pm0123/pm0123_rare.glb',
  '0130': 'pm0130/pm0130_rare.glb',
  '0133': 'pm0133/pm0133_00_rare.glb',
  '0150': 'pm0150/pm0150_00_rare.glb',
  '0248': 'pm0248/pm0248_rare.glb',
  '0382': 'pm0382/pm0382_rare.glb',
  '0383': 'pm0383/pm0383_00_rare.glb',
  '0384': 'pm0384/pm0384_rare.glb',
  '0448': 'pm0448/pm0448_rare.glb'
};

export const POKEMON_MODELS: Readonly<Record<string, PokemonModelEntry>> =
  Object.fromEntries(
    Object.entries(BASE_MODELS).map(([id, entry]) => [
      id,
      RARE_FILES[id] ? { ...entry, rareFile: RARE_FILES[id] } : entry
    ])
  );

export function modelEntryFor(pokemonId: string): PokemonModelEntry | null {
  return POKEMON_MODELS[pokemonId] ?? null;
}

/** `true` si la especie tiene GLB shiny propio. */
export function hasRareModel(pokemonId: string): boolean {
  return POKEMON_MODELS[pokemonId]?.rareFile !== undefined;
}

/** Variante de modelo que necesita una partida. */
export interface PokemonModelVariant {
  id: string;
  skin: PokemonSkin;
}

/** Ruta del GLB según la skin; cae a la normal si no hay variante rare. */
export function modelFileFor(
  pokemonId: string,
  skin: PokemonSkin = 'normal'
): string | null {
  const entry = modelEntryFor(pokemonId);
  if (!entry) return null;
  return skin === 'rare' && entry.rareFile ? entry.rareFile : entry.file;
}

/** `true` si la especie tiene un GLB registrado. */
export function hasPokemonModel(pokemonId: string): boolean {
  return POKEMON_MODELS[pokemonId] !== undefined;
}

/** Especies con modelo, ordenadas por id. */
export function modeledPokemonIds(): string[] {
  return Object.keys(POKEMON_MODELS).sort();
}
