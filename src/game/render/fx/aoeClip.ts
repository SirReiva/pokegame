import * as pc from 'playcanvas';
import type { DynamicCircleMesh, DynamicWallMesh } from './fxDynamicShapes';

/** Referencia de esténcil reservada al recorte LOS de áreas circulares. */
export const AOE_CLIP_REF = 2;

/**
 * Segmentos de la máscara circular. Fijos para poder reutilizar sus mallas.
 * Con 32 el borde recortado sigue siendo suave y se rebajan los raycast y los
 * vértices que se suben a la GPU en cada refresco.
 */
export const AOE_CLIP_SEGMENTS = 32;

/**
 * Cadencia mínima (ms) con la que se recalcula la silueta LOS de un área que se
 * mueve. La máscara sigue la posición cada frame (solo cambia su transform), pero
 * los 32 raycast contra los colliders y la subida de sus dos mallas se limitan a
 * esta cadencia: en `Ciclón`, con 9-12 vórtices vivos, recalcularlos a 60 fps
 * costaba más que dibujar el propio efecto.
 */
export const AOE_CLIP_REFRESH_MS = 100;

/** Reparto de refrescos para que varias áreas no recalculen en el mismo frame. */
const AOE_CLIP_STAGGER_SLOTS = 4;
let nextAoeClipStagger = 0;

/**
 * Retardo inicial (0..75 ms) que reparte los refrescos de áreas creadas a la
 * vez. Sin esto, un patrón de varios círculos (Ciclón) recalcula todas sus
 * siluetas en el mismo frame cada 100 ms y produce un pico periódico.
 */
export function aoeClipStaggerOffset(): number {
  const slot = nextAoeClipStagger++ % AOE_CLIP_STAGGER_SLOTS;
  return (slot * AOE_CLIP_REFRESH_MS) / AOE_CLIP_STAGGER_SLOTS;
}

/** `true` cuando toca recalcular la silueta LOS de un área. */
export function aoeClipRefreshDue(
  now: number,
  last: number,
  force = false
): boolean {
  return force || now - last >= AOE_CLIP_REFRESH_MS;
}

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
