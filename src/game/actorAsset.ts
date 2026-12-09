import * as pc from 'playcanvas';
import { loadImage, type LoadedImage } from './imageLoader';
import { loadModelAsset, type ModelAsset } from './model';
import type { PokemonSkin } from './core/match/config';
import type { BaseAnimation, PokemonEntry } from './types';

/**
 * Datos compartidos de un Pokémon jugable: manifiesto, retrato y modelo GLB.
 *
 * El cuerpo se dibuja con el modelo 3D. Las animaciones base y los tiempos
 * heredados se deducen de los clips reales del GLB; el manifiesto solo aporta
 * la altura de referencia y el retrato.
 */

export type LoadedPortrait = LoadedImage;

export interface ActorAsset {
  readonly entry: PokemonEntry;
  /** Retrato 2D para la marca de KO; `null` si no se pudo cargar. */
  readonly portrait: LoadedPortrait | null;
  /** Modelo 3D de la especie, con sus clips reales. */
  readonly model: ModelAsset;
  /**
   * Altura de la caja de bind 3D ya escalada. En modelos largos incluye la cola
   * estirada; para lo que ocupa el Pokémon en pantalla usa `actorBodyTop`.
   */
  readonly height: number;
  /** Huella horizontal del cuerpo 3D (sombra de contacto). */
  readonly width: number;
}

/** Altura real del cuerpo 3D ya escalado, en unidades de mundo. */
export function actorWorldHeight(asset: Pick<ActorAsset, 'height'>): number {
  return asset.height;
}

/**
 * Altura de la pose de espera ya escalada: la que ve el jugador.
 *
 * La caja de bind de los modelos largos (Rayquaza, Onix, Milotic) incluye la
 * cola estirada y exagera el cuerpo real, así que no sirve para colocar el HUD
 * ni la esfera de Protección. `grounding` viene horneado por el atlas a partir
 * del clip de espera; si falta, se cae a la caja de bind.
 */
export function actorBodyTop(asset: Pick<ActorAsset, 'model'>): number {
  const { grounding, bounds, scale } = asset.model;
  if (grounding) {
    return Math.max(0, (grounding.maxY - grounding.minY) * scale);
  }
  return bounds.height * scale;
}

/**
 * Orden de calentamiento de las animaciones base. El idle va primero para que
 * el cuerpo aparezca cuanto antes durante la cuenta atrás.
 */
export const ACTOR_ANIMATION_ORDER: BaseAnimation[] = [
  'idle',
  'walk',
  'run',
  'sleep',
  'hurt',
  'faint'
];

async function loadPortrait(url: string): Promise<LoadedImage | null> {
  try {
    return await loadImage(url);
  } catch (error) {
    console.warn(`[modelo] No se pudo cargar el retrato ${url}`, error);
    return null;
  }
}

/**
 * Prepara una especie. El GLB y el retrato se comparten por especie.
 */
export async function loadActorAsset(
  app: pc.AppBase,
  entry: PokemonEntry,
  onProgress?: (fraction: number) => void,
  skin: PokemonSkin = 'normal'
): Promise<ActorAsset> {
  const model = await loadModelAsset(
    app,
    entry,
    { height: entry.targetHeight, width: entry.targetWidth },
    onProgress,
    skin
  );

  if (!model) {
    throw new Error(
      `No hay modelo 3D registrado para ${entry.name} (${entry.id}). ` +
        'Añádelo a public/models y a src/game/modelCatalog.ts.'
    );
  }

  const portrait = await loadPortrait(entry.portrait);

  return {
    entry,
    portrait,
    model,
    height: model.bounds.height * model.scale,
    width:
      Math.max(model.bounds.width, model.bounds.depth) * model.scale
  };
}

export function disposeActorAsset(asset: ActorAsset): void {
  asset.portrait?.close();
}
