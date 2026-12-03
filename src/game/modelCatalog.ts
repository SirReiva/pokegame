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
 * - `animations`: clips base (`idle`, `hurt`, `walk`, `run`, `faint`). Cada uno
 *   declara un `default`, opcionalmente una variante por terreno y un `speed`
 *   que multiplica la velocidad de reproducción. El valor del clip siempre es
 *   un nombre de clip del GLB de esa especie; los nombres válidos se generan
 *   con `pnpm models:animations`.
 * - `speed` en `walk`/`run`: multiplicador de velocidad del clip de
 *   desplazamiento. Se aplica sobre el playback que ya calcula la simulación a
 *   partir de la velocidad real del cuerpo.
 * - `submergeScale`: multiplicador sobre la fracción de altura que se hunde
 *   en el agua. Menor que 1 para cuerpos muy altos y estrechos (serpientes),
 *   donde la altura visible exagera cuánto hay que mojar. Por defecto 1.
 */

import type { PokemonSkin } from './core/match/config';
import type { TerrainId } from './core/terrain';
import type { BaseAnimation } from './core/types';
import type {
  PokemonModelAnimationName,
  PokemonModelId
} from './modelAnimationNames';

/** Animaciones base que se configuran por especie y terreno. */
export const BASE_ANIMATIONS = [
  'idle',
  'hurt',
  'walk',
  'run',
  'faint'
] as const satisfies readonly BaseAnimation[];

/** Clips de una animación base: `default`, variantes por terreno y velocidad. */
export type BaseAnimationClips<Id extends PokemonModelId> = {
  default: PokemonModelAnimationName<Id>;
  /**
   * Multiplicador de velocidad del clip (`1` = velocidad original del GLB).
   * En `walk`/`run` ajusta el ritmo del desplazamiento; en `faint` acorta las
   * caídas largas. La duración efectiva es `track.duration / speed`.
   */
  speed?: number;
} & Partial<Record<TerrainId, PokemonModelAnimationName<Id>>>;

export type PokemonBaseAnimations<Id extends PokemonModelId> = Record<
  BaseAnimation,
  BaseAnimationClips<Id>
>;

export interface PokemonModelEntry<Id extends PokemonModelId = PokemonModelId> {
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
   * Multiplicador sobre la fracción de altura que se sumerge en el agua.
   * Pensado para cuerpos cuya altura visible no representa su volumen real:
   * Onix mantiene la cabeza muy alta y, con la fracción completa, se hundía
   * hasta la mitad en un charco.
   */
  submergeScale?: number;
  /**
   * Animaciones base, con `default` y variantes opcionales por terreno. Los
   * clips exactos de una habilidad viven en su `AbilityMontage`, no aquí.
   */
  animations: PokemonBaseAnimations<Id>;
}

export const BASE_MODELS = {
  '0001': {
    file: 'pm0001/pm0001_00.glb',
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1 }
    }
  },
  '0002': {
    file: 'pm0002/pm0002_00.glb',
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1.09 }
    }
  },
  '0004': {
    file: 'pm0004/pm0004_00.glb',
    scale: 0.75,
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1 }
    }
  },
  '0007': {
    file: 'pm0007/pm0007_00.glb',
    scale: 0.75,
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1 }
    }
  },
  // Pikachu es pequeño en el roster, pero su GLB tiene la cola muy larga y la
  // huella horizontal inflaba la escala automática. Se ajusta a mano para que
  // quede por debajo de Mewtwo o Lucario.
  '0025': {
    file: 'pm0025/pm0025.glb',
    scale: 0.6,
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1 }
    }
  },
  '0094': {
    file: 'pm0094/pm0094_00.glb',
    scale: 0.85,
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1 }
    }
  },
  // Onix es una serpiente de piedra enorme: se reduce para que su volumen no
  // tape a los rivales en combate.
  '0095': {
    file: 'pm0095/pm0095_00.glb',
    scale: 0.55,
    // Su altura incluye la cabeza erguida; sin este ajuste el cuerpo entero
    // parecía hundirse en cuanto pisaba agua somera.
    submergeScale: 0.45,
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1 }
    }
  },
  '0100': {
    file: 'pm0100/pm0100_00.glb',
    scale: 0.65,
    animations: {
      idle: { default: '00000_defaultwait01_loop' },
      hurt: { default: '00500_damage01' },
      walk: { default: '00030_walk01_loop' },
      run: { default: '00100_run01_loop' },
      faint: { default: '00520_down01_start', speed: 2.11 }
    }
  },
  '0123': {
    file: 'pm0123/pm0123.glb',
    animations: {
      idle: { default: 'defaultwait01_loop', 'waterLow': 'battlewait01_loop [set2]', waterHigh: 'battlewait01_loop [set2]' },
      hurt: { default: 'damage01', waterLow: 'damage01 [set2]', waterHigh: 'damage01 [set2]' },
      walk: { default: 'walk01_loop', waterLow: 'walk01_loop [set2]', waterHigh: 'walk01_loop [set2]' },
      run: { default: 'run01_loop', waterLow: 'run01_loop [set2]', waterHigh: 'run01_loop [set2]' },
      faint: { default: 'down01_start', speed: 1, waterLow: 'down01_start [set2]', waterHigh: 'down01_start [set2]' }
    }
  },
  '0130': {
    file: 'pm0130/pm0130.glb',
    scale: 0.7,
    animations: {
      idle: { default: 'defaultwait01_loop [set1]' },
      hurt: { default: 'damage01 [set1]' },
      walk: { default: 'walk01_loop [set1]' },
      run: { default: 'run01_loop [set1]' },
      faint: { default: 'down01_start [set1]', speed: 1.07 }
    }
  },
  '0133': {
    file: 'pm0133/pm0133_00.glb',
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1.04 }
    }
  },
  // El trío de aves legendarias se ajusta al mismo tamaño relativo y se
  // desplaza con su pose de vuelo, tanto al andar como al correr.
  '0144': {
    file: 'pm0144/pm0144_00.glb',
    scale: 0.8,
    animations: {
      idle: { default: '00000_defaultwait01_loop' },
      hurt: { default: '20500_damage01' },
      walk: { default: '20010_defaultidle01' },
      run: { default: '20010_defaultidle01' },
      faint: { default: '20520_down01_start', speed: 2.53 }
    }
  },
  '0145': {
    file: 'pm0145/pm0145_00.glb',
    scale: 0.8,
    animations: {
      idle: { default: '00000_defaultwait01_loop' },
      hurt: { default: '20500_damage01' },
      walk: { default: '20010_defaultidle01' },
      run: { default: '20010_defaultidle01' },
      faint: { default: '20520_down01_start', speed: 1.9 }
    }
  },
  '0146': {
    file: 'pm0146/pm0146_00.glb',
    scale: 0.8,
    animations: {
      idle: { default: '00000_defaultwait01_loop' },
      hurt: { default: '20500_damage01' },
      walk: { default: '20011_defaultidle02' },
      run: { default: '20011_defaultidle02' },
      faint: { default: '20520_down01_start', speed: 2.53 }
    }
  },
  // Mewtwo se veía pequeño frente a otros legendarios: +25 % sobre la escala
  // automática.
  '0150': {
    file: 'pm0150/pm0150_00.glb',
    scale: 1.25,
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1 }
    }
  },
  '0151': {
    file: 'pm0151/pm0151_00.glb',
    animations: {
      idle: { default: '20000_defaultwait01_loop' },
      hurt: { default: '20500_damage01' },
      walk: { default: '20030_walk01_loop' },
      run: { default: '20100_run01_loop' },
      faint: { default: '20520_down01_start', speed: 2.57 }
    }
  },
  // Donphan se desplaza con su paso pesado, no con el trote.
  '0232': {
    file: 'pm0232/pm0232.glb',
    scale: 0.8,
    animations: {
      idle: { default: '00000_defaultwait01_loop' },
      hurt: { default: '00500_damage01' },
      walk: { default: '00030_walk01_loop', speed: 2.5 },
      run: { default: '00030_walk01_loop', speed: 2.5 },
      faint: { default: '00521_down01_loop', speed: 2.11 }
    }
  },
  '0243': {
    file: 'pm0243/pm0243.glb',
    animations: {
      idle: { default: '00000_defaultwait01_loop' },
      hurt: { default: '00500_damage01' },
      walk: { default: '00030_walk01_loop' },
      run: { default: '00100_run01_loop' },
      faint: { default: '00520_down01_start', speed: 1.69 }
    }
  },
  '0244': {
    file: 'pm0244/pm0244.glb',
    animations: {
      idle: { default: '00000_defaultwait01_loop' },
      hurt: { default: '00500_damage01' },
      walk: { default: '00030_walk01_loop' },
      run: { default: '00100_run01_loop' },
      faint: { default: '00520_down01_start', speed: 2.11 }
    }
  },
  '0245': {
    file: 'pm0245/pm0245.glb',
    animations: {
      idle: { default: '00000_defaultwait01_loop' },
      hurt: { default: '00500_damage01' },
      walk: { default: '00030_walk01_loop' },
      run: { default: '00100_run01_loop' },
      faint: { default: '00520_down01_start', speed: 1.9 }
    }
  },
  '0248': {
    file: 'pm0248/pm0248.glb',
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1.17 }
    }
  },
  '0249': {
    file: 'pm0249/pm0249.glb',
    scale: 0.8,
    animations: {
      idle: { default: '00000_defaultwait01_loop' },
      hurt: { default: '10500_damage01' },
      walk: { default: '20001_battlewait01_loop' },
      run: { default: '20001_battlewait01_loop' },
      faint: { default: '10520_down01_start', speed: 2.94 }
    }
  },
  '0250': {
    file: 'pm0250/pm0250.glb',
    scale: 0.6,
    animations: {
      idle: { default: '00000_defaultwait01_loop' },
      hurt: { default: '20500_damage01' },
      walk: { default: '20010_defaultidle01' },
      run: { default: '20010_defaultidle01' },
      faint: { default: '20520_down01_start', speed: 2.11 }
    }
  },
  '0251': {
    file: 'pm0251/pm0251_00.glb',
    scale: 0.8,
    animations: {
      idle: { default: 'ba10_waitA01' },
      hurt: { default: 'ba30_damageS01' },
      walk: { default: 'fi20_walk01' },
      run: { default: 'fi21_run01' },
      faint: { default: 'ba41_down01', speed: 1.02 }
    }
  },
  // Kyogre es un coloso marino: se reduce para compensar su gran huella.
  '0382': {
    file: 'pm0382/pm0382.glb',
    scale: 0.6,
    animations: {
      idle: { default: 'defaultwait01_loop [set1]' },
      hurt: { default: 'damage01 [set1]' },
      walk: { default: 'walk01_loop [set1]' },
      run: { default: 'run01_loop [set1]' },
      faint: { default: 'down01_start [set1]', speed: 1.17 }
    }
  },
  '0383': {
    file: 'pm0383/pm0383_00.glb',
    scale: 0.8,
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop', speed: 2 },
      run: { default: 'run01_loop', speed: 2 },
      faint: { default: 'down01_start', speed: 1 }
    }
  },
  // Rayquaza es una serpiente voladora: se desplaza con la pose de vuelo.
  '0384': {
    file: 'pm0384/pm0384.glb',
    animations: {
      idle: { default: 'defaultwait01_loop [set2]' },
      hurt: { default: 'damage01 [set2]' },
      walk: { default: 'defaultidle01 [set2]' },
      run: { default: 'defaultidle01 [set2]' },
      faint: { default: 'down01_start [set2]', speed: 1.17 }
    }
  },
  '0448': {
    file: 'pm0448/pm0448.glb',
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1 }
    }
  },
  // Greninja viene de Sketchfab (CC-BY, Mariokart07). El atlas hornea la escala
  // de bind en la geometría, así que su caja ya está en unidades de mundo; se
  // reduce a mano para que no domine a los rivales en combate.
  '0658': {
    file: 'pm0658/pm0658.glb',
    scale: 0.7,
    animations: {
      idle: { default: 'pm0725_11_00_00000_defaultwait01_loop' },
      hurt: { default: 'pm0725_11_00_00500_damage01' },
      walk: { default: 'pm0725_11_00_00030_walk01_loop' },
      run: { default: 'pm0725_11_00_00100_run01_loop' },
      faint: { default: 'pm0725_11_00_00520_down01_start', speed: 1 }
    }
  }
} satisfies {
  readonly [Id in PokemonModelId]: PokemonModelEntry<Id>;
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

/**
 * Nombre de clip para una animación base en un terreno concreto. Si el terreno
 * no tiene variante configurada, se usa el `default` de la especie.
 */
export function baseAnimationClipName(
  entry: PokemonModelEntry,
  animation: BaseAnimation,
  terrain: TerrainId
): string {
  const clips = entry.animations[animation];
  return clips[terrain] ?? clips.default;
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
