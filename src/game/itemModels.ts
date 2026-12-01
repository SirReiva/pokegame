/**
 * Modelo 3D de los objetos recogibles.
 *
 * Un único GLB contiene cuatro variantes del mismo frasco (`potion-blue`,
 * `potion-red`, `potion-violet` y `potion-empty`). Cada variante es una sola
 * malla con un solo material y los colores horneados en los vértices, así que
 * dibujar una poción cuesta un draw call. En cada copia solo se conserva la
 * variante llena y la vacía; el resto se descarta.
 *
 * El modelo se genera con `tools/blender/export_item_glb.py` a partir de
 * `Potions3.blend` y se sirve desde `public/models/items/potion.glb`.
 */

import * as pc from 'playcanvas';
import { type ItemId } from './items';
import { publicUrl } from './publicUrl';

const MODEL_PATH = 'models/items/potion.glb';

/** Variante del GLB que representa el frasco lleno de cada objeto. */
const FULL_VARIANTS: Record<ItemId, string> = {
  potion: 'potion-red',
  superPotion: 'potion-violet'
};

export const EMPTY_VARIANT = 'potion-empty';

export interface ItemModelSet {
  readonly asset: pc.Asset;
  readonly container: pc.ContainerResource;
  /** Variante llena del objeto; si falta, se usa `potion-blue`. */
  variantFor(id: ItemId): string;
}

export function variantForItem(id: ItemId): string {
  return FULL_VARIANTS[id];
}

/**
 * Carga el GLB compartido de los objetos. Se llama una sola vez por partida,
 * antes de construir el primer mapa.
 */
export async function loadItemModels(app: pc.AppBase): Promise<ItemModelSet> {
  const asset = await new Promise<pc.Asset>((resolve, reject) => {
    const url = publicUrl(MODEL_PATH);
    app.assets.loadFromUrl(url, 'container', (error, loaded) => {
      if (error || !loaded) {
        reject(
          new Error(
            `PlayCanvas no pudo cargar ${MODEL_PATH}. ${error ?? 'Asset vacío'}`
          )
        );
        return;
      }
      resolve(loaded);
    });
  });

  const container = asset.resource as pc.ContainerResource;
  return {
    asset,
    container,
    variantFor: variantForItem
  };
}

/**
 * Descarga el GLB y sus sub-assets. Las mallas y materiales son compartidos por
 * todas las copias, así que solo se liberan aquí, al destruir el juego.
 */
export function disposeItemModels(
  app: pc.AppBase,
  models: ItemModelSet
): void {
  const resource = models.container as unknown as {
    animations?: pc.Asset[];
    materials?: pc.Asset[];
    renders?: pc.Asset[];
    textures?: pc.Asset[];
  };
  for (const subAsset of [
    ...(resource.animations ?? []),
    ...(resource.materials ?? []),
    ...(resource.renders ?? []),
    ...(resource.textures ?? [])
  ]) {
    subAsset.unload();
    app.assets.remove(subAsset);
  }
  models.asset.unload();
  app.assets.remove(models.asset);
}
