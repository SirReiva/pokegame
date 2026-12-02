import * as pc from 'playcanvas';
import type { DynamicCircleMesh, DynamicWallMesh } from './fxDynamicShapes';

/** Referencia de esténcil reservada al recorte LOS de áreas circulares. */
export const AOE_CLIP_REF = 2;

/** Segmentos de la máscara circular. Fijos para poder reutilizar sus mallas. */
export const AOE_CLIP_SEGMENTS = 48;

export const AOE_CLIP_WRITE = new pc.StencilParameters({
  func: pc.FUNC_ALWAYS,
  ref: AOE_CLIP_REF,
  readMask: 0x02,
  writeMask: 0x02,
  fail: pc.STENCILOP_KEEP,
  zfail: pc.STENCILOP_KEEP,
  zpass: pc.STENCILOP_REPLACE
});

export const AOE_CLIP_TEST = new pc.StencilParameters({
  func: pc.FUNC_EQUAL,
  ref: AOE_CLIP_REF,
  readMask: 0x02,
  writeMask: 0x00,
  fail: pc.STENCILOP_KEEP,
  zfail: pc.STENCILOP_KEEP,
  zpass: pc.STENCILOP_KEEP
});

/**
 * Recursos de una máscara LOS. Se reciclan entre casteos: la geometría solo
 * depende del número de segmentos, así que crear y destruir buffers GPU en cada
 * área era coste puro. Los radios y los puntos también viajan con el recurso
 * para no asignar arrays nuevos al mover un área.
 */
export interface AoeClipResources {
  readonly circle: DynamicCircleMesh;
  readonly wall: DynamicWallMesh;
  readonly radii: number[];
  readonly points: Array<[number, number]>;
}

/**
 * Material invisible que escribe la referencia de esténcil dentro del polígono
 * LOS. Es idéntico para todas las áreas y no guarda estado por casteo, así que
 * `FxRuntime` lo comparte entre instancias.
 */
export function createAoeClipMaterial(): pc.StandardMaterial {
  const material = new pc.StandardMaterial();
  material.name = 'fx:aoe-clip-mask';
  material.useLighting = false;
  material.useSkybox = false;
  material.useFog = false;
  material.diffuse = new pc.Color(0, 0, 0);
  material.emissive = new pc.Color(0, 0, 0);
  material.opacity = 1;
  material.blendType = pc.BLEND_NONE;
  material.depthTest = false;
  material.depthWrite = false;
  material.cull = pc.CULLFACE_NONE;
  material.stencilFront = AOE_CLIP_WRITE;
  material.stencilBack = AOE_CLIP_WRITE;
  material.update();
  material.blendState.setColorWrite(false, false, false, false);
  return material;
}
