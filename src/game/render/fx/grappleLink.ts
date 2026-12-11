import * as pc from 'playcanvas';

import type { GrappleStyle } from '../../abilities';
import { DEG } from '../../config';
import type { GrappleLinkHandle } from '../../core/ports/fx';
import type { FxRuntime } from './fxRuntime';

const HEIGHT = 0.7;
const MIN_LENGTH = 0.02;

interface LinkShape {
  /** Número de cordones paralelos. La cadena usa varios hilos finos. */
  strands: number;
  /** Grosor de cada cordón. */
  width: number;
  /** Separación entre cordones. */
  gap: number;
  opacity: number;
  additive: boolean;
}

const SHAPES: Record<GrappleStyle, LinkShape> = {
  hook: { strands: 1, width: 0.035, gap: 0, opacity: 0.85, additive: false },
  chain: { strands: 3, width: 0.022, gap: 0.045, opacity: 0.85, additive: false },
  vine: { strands: 2, width: 0.055, gap: 0.055, opacity: 0.9, additive: false },
  tongue: { strands: 1, width: 0.09, gap: 0, opacity: 0.92, additive: false },
  energy: { strands: 1, width: 0.055, gap: 0, opacity: 0.95, additive: true }
};

/**
 * Cuerda persistente del gancho.
 *
 * El lanzador y el proyectil se mueven cada paso, así que la cuerda se
 * reconstruye con transformaciones (sin regenerar la malla). El estilo decide
 * cuántos cordones tiene, su grosor y si el material es aditivo.
 */
export function spawnGrappleLink(
  ctx: FxRuntime,
  x1: number,
  z1: number,
  x2: number,
  z2: number,
  color: readonly [number, number, number],
  style: GrappleStyle
): GrappleLinkHandle {
  const shape = SHAPES[style] ?? SHAPES.hook;
  const material = ctx.createMaterial(color, shape.opacity);
  material.blendType = shape.additive
    ? pc.BLEND_ADDITIVEALPHA
    : pc.BLEND_NORMAL;
  material.update();

  const root = new pc.Entity('grapple-link');
  ctx.app.root.addChild(root);
  const strands: pc.Entity[] = [];
  for (let index = 0; index < shape.strands; index++) {
    strands.push(ctx.createEntity(ctx.boxMesh, [material], root));
  }

  // Las anclas se mutan en cada actualización: el runtime las usa para
  // recalcular la visibilidad mientras el efecto sigue vivo.
  const anchors: [number, number][] = [
    [x1, z1],
    [x2, z2]
  ];
  const effect = ctx.addEffect(
    root,
    [material],
    Number.POSITIVE_INFINITY,
    () => {},
    anchors
  );

  const setEndpoints = (
    ax: number,
    az: number,
    bx: number,
    bz: number
  ): void => {
    const dx = bx - ax;
    const dz = bz - az;
    const length = Math.hypot(dx, dz);
    const yaw = Math.atan2(dx, dz) / DEG;
    const midX = (ax + bx) / 2;
    const midZ = (az + bz) / 2;
    const normalX = length > 0.0001 ? dz / length : 1;
    const normalZ = length > 0.0001 ? -dx / length : 0;
    const span = length > 0.0001 ? length : MIN_LENGTH;

    for (let index = 0; index < strands.length; index++) {
      const offset = (index - (strands.length - 1) / 2) * shape.gap;
      const strand = strands[index];
      strand.setPosition(
        midX + normalX * offset,
        HEIGHT,
        midZ + normalZ * offset
      );
      strand.setEulerAngles(0, yaw, 0);
      strand.setLocalScale(shape.width, shape.width, span);
    }

    anchors[0][0] = ax;
    anchors[0][1] = az;
    anchors[1][0] = bx;
    anchors[1][1] = bz;
    ctx.applyVisibility(root, anchors, true);
  };

  setEndpoints(x1, z1, x2, z2);

  return {
    setEndpoints,
    destroy: () => effect.destroy()
  };
}
