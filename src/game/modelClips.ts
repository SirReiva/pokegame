/**
 * Resolución pura de clips del modelo.
 *
 * Vive fuera de `model.ts` para que la simulación headless pueda resolver un
 * `AbilityClip` sin cargar PlayCanvas ni las URLs públicas. Solo depende de la
 * forma estructural de `clipsByName`.
 */

import type { AbilityClip } from './core/animationScript';
import type { TerrainId } from './core/terrain';

/**
 * Clips de locomoción generados por
 * `tools/models/generate-cast-locomotion.mjs` a partir del `walk` de cada GLB.
 */
export const CAST_STRAFE_LEFT_CLIP = 'strafe_left01_loop';
export const CAST_STRAFE_RIGHT_CLIP = 'strafe_right01_loop';
export const CAST_BACKWALK_CLIP = 'backwalk01_loop';

/** Forma mínima de un clip para resolverlo y leer su duración. */
export interface ResolvableClip {
  name: string;
  track: { duration: number };
}

/** Forma mínima del modelo para resolver clips exactos. */
export interface ClipLookupModel<C extends ResolvableClip> {
  clipsByName: Readonly<Record<string, C>>;
}

/** Quita el sufijo de duplicado de Blender (`.001`). */
export function withoutDuplicate(name: string): string {
  return name.replace(/\.\d{3}$/, '');
}

/**
 * Nombre del estado del grafo de animación para un clip de habilidad. Se usa
 * tanto al fijar la pose de un montaje como al precalentarlo, para que ambos
 * caminos compartan la misma clave.
 */
export function abilityClipState(clip: ResolvableClip): string {
  return `ability:${clip.name}`;
}

/** Estado de la capa base para un clip de locomoción de casteo. */
export function castBaseState(clipName: string): string {
  return `cast-base:${clipName}`;
}

/**
 * Quita el prefijo de exportador tipo `pm0725_11_00_` que añaden algunos GLB
 * (Sketchfab). Los segmentos numéricos se limitan a 1-3 dígitos para no comerse
 * el prefijo de rutina de cinco dígitos (`00030_walk01_loop`).
 *
 * Conserva el sufijo `[set2]`: algunos modelos (Gengar) tienen dos juegos de
 * clips y una habilidad puede pedir uno concreto desde su `AbilityClip`.
 */
export function stripSourcePrefix(name: string): string {
  return withoutDuplicate(name).replace(/^pm\d{4}(?:_\d{1,3})*_/i, '');
}

/**
 * Clip visual exacto de una habilidad, con variante por terreno. Se busca el
 * nombre literal (`name` o su variante) en `clipsByName`; si el modelo no lo
 * trae, no hay animación para esa habilidad.
 */
export function resolveAbilityModelClip<C extends ResolvableClip>(
  model: ClipLookupModel<C>,
  clip: AbilityClip,
  terrain?: TerrainId
): C | null {
  const requested = terrain
    ? (clip.terrain?.[terrain] ?? clip.name)
    : clip.name;
  return model.clipsByName[stripSourcePrefix(requested)] ?? null;
}
