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
 * - `animations`: clips base (`idle`, `hurt`, `walk`, `run`, `sleep`, `faint`).
 *   Cada uno declara un `default`, opcionalmente una variante por terreno y un
 *   `speed` que multiplica la velocidad de reproducción. El valor del clip
 *   siempre es un nombre de clip del GLB de esa especie; los nombres válidos se
 *   generan con `pnpm models:animations`.
 * - `speed` en `walk`/`run`: multiplicador de velocidad del clip de
 *   desplazamiento. Se aplica sobre el playback que ya calcula la simulación a
 *   partir de la velocidad real del cuerpo.
 * - `groundMinY` en una animación base: apoyo vertical propio del clip, en
 *   unidades del GLB. Solo lo necesitan los clips que cambian de postura
 *   (dormir); sin él se usa el apoyo de `idle`.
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
  'sleep',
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
  /**
   * Punto más bajo del clip, en unidades del GLB, para apoyarlo en el suelo.
   *
   * Por defecto se usa el apoyo de `idle` (`extras.newpoke.grounding`), que es
   * el correcto para andar, correr o recibir golpes. Un clip que cambia mucho
   * de postura —dormir, sobre todo en Pokémon que flotan en `idle`— necesita el
   * suyo: sin esto, el cuerpo se hunde bajo el terreno. Se mide sobre todo el
   * clip, no solo en t = 0, para que ninguna fase del loop quede por debajo.
   */
  groundMinY?: number;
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
      sleep: { default: 'sleep01_loop' },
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
      sleep: { default: 'sleep01_loop' },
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
      sleep: { default: 'sleep01_loop' },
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
      sleep: { default: 'sleep01_loop' },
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
      sleep: { default: 'sleep01_loop' },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1 }
    }
  },
  '0065': {
    file: 'pm0065/pm0065_00.glb',
    scale: 0.75,
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      sleep: { default: 'sleep01_loop', groundMinY: -0.0126 },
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
      sleep: { default: 'sleep01_loop' },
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
      sleep: { default: 'sleep01_loop' },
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
      sleep: { default: '00281_sleep01_loop' },
      run: { default: '00100_run01_loop' },
      faint: { default: '00520_down01_start', speed: 2.11 }
    }
  },
  '0104': {
    file: 'pm0104/pm0104_00.glb',
    scale: 0.75,
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      sleep: { default: 'sleep01_loop' },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1 }
    }
  },
  '0123': {
    file: 'pm0123/pm0123.glb',
    scale: 0.75,
    animations: {
      idle: { default: 'defaultwait01_loop', 'waterLow': 'battlewait01_loop [set2]', waterHigh: 'battlewait01_loop [set2]' },
      hurt: { default: 'damage01', waterLow: 'damage01 [set2]', waterHigh: 'damage01 [set2]' },
      walk: { default: 'walk01_loop', waterLow: 'walk01_loop [set2]', waterHigh: 'walk01_loop [set2]' },
      sleep: { default: 'sleep01_loop' },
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
      sleep: { default: 'sleep01_loop [set1]' },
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
      sleep: { default: 'sleep01_loop', groundMinY: -0.0274 },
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
      sleep: { default: '00281_sleep01_loop' },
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
      sleep: { default: '00281_sleep01_loop' },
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
      sleep: { default: '00281_sleep01_loop' },
      run: { default: '20011_defaultidle02' },
      faint: { default: '20520_down01_start', speed: 2.53 }
    }
  },
  '0149': {
    file: 'pm0149/pm0149_00.glb',
    scale: 0.65,
    animations: {
      idle: { default: 'defaultwait01_loop', waterHigh: 'rest01_loop [set2]' },
      hurt: { default: 'damage01', waterHigh: 'damage01 [set2]' },
      walk: { default: 'walk01_loop', waterHigh: 'walk01_loop [set2]' },
      sleep: { default: 'sleep01_loop' },
      run: { default: 'run01_loop', waterHigh: 'walk01_loop [set2]' },
      faint: { default: 'down01_start', speed: 1 }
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
      sleep: { default: 'sleep01_loop' },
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
      sleep: { default: '20281_sleep01_loop' },
      run: { default: '20100_run01_loop' },
      faint: { default: '20520_down01_start', speed: 2.57 }
    }
  },
  '0181': {
    file: 'pm0181/pm0181_00.glb',
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      sleep: { default: 'sleep01_loop' },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1 }
    }
  },
  '0208': {
    file: 'pm0208/pm0208_00.glb',
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      sleep: { default: 'sleep01_loop' },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1 }
    }
  },
  '0212': {
    file: 'pm0212/pm0212_00.glb',
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      sleep: { default: 'sleep01_loop' },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1 }
    }
  },
  '0215': {
    file: 'pm0215/pm0215_00.glb',
    animations: {
      idle: { default: '00000_defaultwait01_loop' },
      hurt: { default: '00500_damage01' },
      walk: { default: '00030_walk01_loop' },
      sleep: { default: '00281_sleep01_loop' },
      run: { default: '00100_run01_loop' },
      faint: { default: '00520_down01_start', speed: 1 }
    }
  },
  '0227': {
    file: 'pm0227/pm0227_00.glb',
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      sleep: { default: 'sleep01_loop' },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1 }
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
      sleep: { default: '00281_sleep01_loop' },
      run: { default: '00030_walk01_loop', speed: 2.5 },
      faint: { default: '00521_down01_loop', speed: 2.11 }
    }
  },
  '0243': {
    file: 'pm0243/pm0243.glb',
    scale: 0.7,
    animations: {
      idle: { default: '00000_defaultwait01_loop' },
      hurt: { default: '00500_damage01' },
      walk: { default: '00030_walk01_loop' },
      sleep: { default: '00281_sleep01_loop' },
      run: { default: '00100_run01_loop' },
      faint: { default: '00520_down01_start', speed: 1.69 }
    }
  },
  '0244': {
    file: 'pm0244/pm0244.glb',
    scale: 0.75,
    animations: {
      idle: { default: '00000_defaultwait01_loop' },
      hurt: { default: '00500_damage01' },
      walk: { default: '00030_walk01_loop' },
      sleep: { default: '00281_sleep01_loop' },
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
      sleep: { default: '00281_sleep01_loop', groundMinY: -0.0532 },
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
      sleep: { default: 'sleep01_loop' },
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
      sleep: { default: '00281_sleep01_loop' },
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
      sleep: { default: '00281_sleep01_loop' },
      run: { default: '20010_defaultidle01' },
      faint: { default: '20520_down01_start', speed: 2.11 }
    }
  },
  // Celebi flota en `idle` (apoyo 0,37), pero al dormir se tumba en el suelo:
  // con el apoyo de espera el cuerpo entero quedaba enterrado.
  '0251': {
    file: 'pm0251/pm0251_00.glb',
    scale: 0.8,
    animations: {
      idle: { default: 'ba10_waitA01' },
      hurt: { default: 'ba30_damageS01' },
      walk: { default: 'fi20_walk01' },
      sleep: { default: 'kw21_sleepA01', groundMinY: -0.0031 },
      run: { default: 'fi21_run01' },
      faint: { default: 'ba41_down01', speed: 1.02 }
    }
  },
  '0257': {
    file: 'pm0257/pm0257_00.glb',
    scale: 0.8,
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      sleep: { default: 'sleep01_loop', groundMinY: -0.0684 },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1 }
    }
  },
  '0282': {
    file: 'pm0282/pm0282_00.glb',
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      sleep: { default: 'sleep01_loop' },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1 }
    }
  },
  '0306': {
    file: 'pm0306/pm0306_00.glb',
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      sleep: { default: 'sleep01_loop' },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1 }
    }
  },
  '0330': {
    file: 'pm0330/pm0330_00.glb',
    animations: {
      idle: { default: '00000_defaultwait01_loop' },
      hurt: { default: '20500_damage01' },
      walk: { default: '00030_walk01_loop' },
      sleep: { default: '00281_sleep01_loop' },
      run: { default: '00100_run01_loop' },
      faint: { default: '20520_down01_start', speed: 1 }
    }
  },
  '0335': {
    file: 'pm0335/pm0335_00.glb',
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      sleep: { default: 'sleep01_loop' },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1 }
    }
  },
  '0350': {
    file: 'pm0350/pm0350_00.glb',
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      sleep: { default: 'sleep01_loop' },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1 }
    }
  },
  '0359': {
    file: 'pm0359/pm0359_00.glb',
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      sleep: { default: 'sleep01_loop' },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1 }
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
      sleep: { default: 'sleep01_loop [set1]' },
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
      sleep: { default: 'sleep01_loop' },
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
      sleep: { default: 'sleep01_loop [set2]', groundMinY: -0.1864 },
      run: { default: 'defaultidle01 [set2]' },
      faint: { default: 'down01_start [set2]', speed: 1.17 }
    }
  },
  '0445': {
    file: 'pm0445/pm0445_00.glb',
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      sleep: { default: 'sleep01_loop' },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1 }
    }
  },
  '0448': {
    file: 'pm0448/pm0448.glb',
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      sleep: { default: 'sleep01_loop' },
      run: { default: 'run01_loop' },
      faint: { default: 'down01_start', speed: 1 }
    }
  },
  '0461': {
    file: 'pm0461/pm0461_00.glb',
    animations: {
      idle: { default: '00000_defaultwait01_loop' },
      hurt: { default: '00500_damage01' },
      walk: { default: '00030_walk01_loop' },
      sleep: { default: '00281_sleep01_loop' },
      run: { default: '00100_run01_loop' },
      faint: { default: '00520_down01_start', speed: 1 }
    }
  },
  '0487': {
    file: 'pm0487/pm0487_00.glb',
    animations: {
      idle: { default: '00000_defaultwait01_loop' },
      hurt: { default: '00500_damage01' },
      walk: { default: '00030_walk01_loop' },
      sleep: { default: '00281_sleep01_loop' },
      run: { default: '00100_run01_loop' },
      faint: { default: '00520_down01_start', speed: 1 }
    }
  },
  '0491': {
    file: 'pm0491/pm0491_00.glb',
    animations: {
      idle: { default: '20000_defaultwait01_loop' },
      hurt: { default: '20500_damage01' },
      walk: { default: '20030_walk01_loop' },
      sleep: { default: '20281_sleep01_loop' },
      run: { default: '20100_run01_loop' },
      faint: { default: '20520_down01_start', speed: 1 }
    }
  },
  // Arceus tiene una caja de referencia muy grande; se reduce a mano para que
  // no domine visualmente a los rivales en combate.
  '0493': {
    file: 'pm0493/pm0493_00.glb',
    scale: 0.7,
    animations: {
      idle: { default: '00000_defaultwait01_loop' },
      hurt: { default: '00500_damage01' },
      walk: { default: '00030_walk01_loop' },
      sleep: { default: '00281_sleep01_loop' },
      run: { default: '00100_run01_loop' },
      faint: { default: '00520_down01_start', speed: 1 }
    }
  },
  '0612': {
    file: 'pm0612/pm0612_00.glb',
    animations: {
      idle: { default: '00000_defaultwait01_loop' },
      hurt: { default: '00500_damage01' },
      walk: { default: '00030_walk01_loop' },
      sleep: { default: '00281_sleep01_loop' },
      run: { default: '00100_run01_loop' },
      faint: { default: '00520_down01_start', speed: 1 }
    }
  },
  '0654': {
    file: 'pm0654/pm0654_00.glb',
    animations: {
      idle: { default: 'defaultwait01_loop' },
      hurt: { default: 'damage01' },
      walk: { default: 'walk01_loop' },
      sleep: { default: 'sleep01_loop', groundMinY: -0.0355 },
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
      sleep: { default: 'pm0725_11_00_00281_sleep01_loop' },
      run: { default: 'pm0725_11_00_00100_run01_loop' },
      faint: { default: 'pm0725_11_00_00520_down01_start', speed: 1 }
    }
  },
  // Tinkaton viene del GLB de Scarlet/Violet con nombres de clip legibles.
  // Ojo: ese GLB tiene dos nodos llamados `pm1106_00_00` (raíz y armazón) y
  // PlayCanvas enlaza las pistas por nombre; el atlas quita las de la raíz.
  '0959': {
    file: 'pm0959/pm0959.glb',
    animations: {
      idle: { default: 'Idle' },
      hurt: { default: 'Hit Reaction - Short' },
      walk: { default: 'Walk' },
      sleep: { default: 'Sleep on Hammer' },
      run: { default: 'Run' },
      faint: { default: 'Fall Over', speed: 1 }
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
  '0448': 'pm0448/pm0448_rare.glb',
  '0065': 'pm0065/pm0065_00_rare.glb',
  '0104': 'pm0104/pm0104_00_rare.glb',
  '0149': 'pm0149/pm0149_00_rare.glb',
  '0181': 'pm0181/pm0181_00_rare.glb',
  '0208': 'pm0208/pm0208_00_rare.glb',
  '0212': 'pm0212/pm0212_00_rare.glb',
  '0227': 'pm0227/pm0227_00_rare.glb',
  '0257': 'pm0257/pm0257_00_rare.glb',
  '0282': 'pm0282/pm0282_00_rare.glb',
  '0306': 'pm0306/pm0306_00_rare.glb',
  '0335': 'pm0335/pm0335_00_rare.glb',
  '0350': 'pm0350/pm0350_00_rare.glb',
  '0359': 'pm0359/pm0359_00_rare.glb',
  '0445': 'pm0445/pm0445_00_rare.glb',
  '0654': 'pm0654/pm0654_00_rare.glb',
  '0959': 'pm0959/pm0959_rare.glb'
};

export const POKEMON_MODELS: Readonly<Record<string, PokemonModelEntry>> =
  Object.fromEntries(
    Object.entries(BASE_MODELS).map(([id, entry]) => [
      id,
      RARE_FILES[id] ? { ...entry, rareFile: RARE_FILES[id] } : entry
    ])
  );

/**
 * Cómo se desplaza una especie por el mundo.
 *
 * `airborne` agrupa a los voladores y levitadores: no apoyan el peso en las
 * patas, así que no necesitan una animación de paso lateral cuando se mueven
 * durante un casteo. No se deduce del tipo: Scyther y Scizor tienen el tipo
 * Volador pero caminan, y Kyogre, Celebi o Gyarados flotan sin ser Voladores.
 *
 * Las especies terrestres sin patas (Onix, Voltorb) siguen siendo `ground`:
 * antes de aplicar el modo lateral hay que comprobar que el esqueleto tenga
 * huesos de pierna.
 */
export type PokemonLocomotion = 'ground' | 'airborne';

/**
 * Voladores, planeadores y levitadores del roster.
 *
 * La lista es deliberadamente explícita: el tipo del manifiesto no distingue
 * «puede volar» de «se desplaza volando». Se revisa a mano al añadir especies.
 */
const AIRBORNE_MODELS: ReadonlySet<string> = new Set([
  '0130', // Gyarados: serpiente marina que se desliza
  '0144', // Articuno: planea
  '0145', // Zapdos: vuela
  '0146', // Moltres: vuela
  '0149', // Dragonite: planeador
  '0151', // Mew: flota
  '0227', // Skarmory: vuela
  '0249', // Lugia: planea con impulso psíquico
  '0250', // Ho-Oh: vuela
  '0251', // Celebi: flota
  '0330', // Flygon: planea
  '0350', // Milotic: serpiente marina que se desliza
  '0382', // Kyogre: flota
  '0384', // Rayquaza: se desliza por el aire
  '0487', // Giratina: levita
  '0491' // Darkrai: flota
]);

/** Locomoción de una especie; las desconocidas se tratan como terrestres. */
export function modelLocomotion(pokemonId: string): PokemonLocomotion {
  return AIRBORNE_MODELS.has(pokemonId) ? 'airborne' : 'ground';
}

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
