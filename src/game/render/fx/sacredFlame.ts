import * as pc from 'playcanvas';
import { MOTION_SACRED_TONGUES } from '../../effectBatch';
import { EffectTintBatch, type TintEffectInstance } from './effectTintBatch';
import type { FxRuntime } from './fxRuntime';

type Color = readonly [number, number, number];

/** Anillos cerrados en XY, desde la raíz hasta la punta en +Z. El shader
 * esculpe cada sección; las brasas usan la misma parametrización más simple. */
export function createFlowMesh(device: pc.GraphicsDevice, rings: number, sides: number) {
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= rings; i++) {
    for (let j = 0; j < sides; j++) {
      const angle = j * Math.PI * 2 / sides;
      positions.push(Math.cos(angle), Math.sin(angle), i / rings);
      if (!i) continue;
      const a = i * sides + j;
      const b = i * sides + (j + 1) % sides;
      indices.push(a - sides, b - sides, a, a, b - sides, b);
    }
  }
  const mesh = new pc.Mesh(device);
  mesh.setPositions(positions);
  mesh.setIndices(indices);
  mesh.update();
  return mesh;
}

export function sacredFlameInstances(color: Color, life: number) {
  const flames: TintEffectInstance[] = [];
  const sparks: TintEffectInstance[] = [];
  const fade = [0, Math.min(0.09, life * 0.3), life * 0.82, life * 0.18] as const;
  // De fuera hacia dentro: el núcleo sigue siendo visible a través del manto.
  function layer(count: number, radial: number, width: number, length: number,
                 tint: Color, alpha: number, seed: number, mode: 'jet' | 'wisp' | 'ember' = 'jet') {
    const target = mode === 'ember' ? sparks : flames;
    for (let i = 0; i < count; i++) {
      const phase = (seed + i * 0.61803399) % 1;
      const azimuth = seed * 6.28 + i * 2.39996323;
      const speed = 0.82 + ((i * 7) % 11) * 0.042;
      const start = mode === 'jet' ? (i % 3) * 0.09 * radial : 0;
      target.push({
        // Azimut, distancia al eje, raíz y longitud relativa.
        anim0: [azimuth, radial * (0.72 + phase * 0.28), start, length * (0.9 + phase * 0.1)],
        // Grosor, velocidad, fase y modo: continuo, brasa o lengua móvil.
        anim1: [width * (0.8 + phase * 0.35), speed, phase,
          mode === 'ember' ? 1 : mode === 'wisp' ? 2 : 0],
        color: tint, alpha, fade
      });
    }
  }
  layer(8, 0.79, 0.29, 0.93, [255, 16, 1], 0.4, 0.13);
  layer(7, 0.56, 0.32, 0.9, [255, 56, 2], 0.62, 0.39);
  layer(5, 0.32, 0.31, 0.86, color, 0.76, 0.61);
  layer(12, 0.94, 0.19, 0.33, [255, 97, 3], 0.76, 0.43, 'wisp');
  layer(8, 0.66, 0.14, 0.29, [255, 194, 20], 0.8, 0.17, 'wisp');
  layer(3, 0.12, 0.25, 0.81, [255, 215, 54], 0.84, 0.84);
  layer(1, 0, 0.17, 0.73, [255, 249, 173], 0.95, 0.25);
  layer(6, 0.4, 0.084, 0.38, [255, 249, 126], 0.92, 0.31, 'wisp');
  layer(28, 1.05, 0.018, 0.032, [255, 125, 12], 0.96, 0.27, 'ember');
  layer(16, 0.85, 0.011, 0.061, [255, 242, 154], 0.9, 0.56, 'ember');
  return { flames, sparks };
}

export function buildSacredFlame(ctx: FxRuntime, parent: pc.Entity, reach: number,
    half: number, height: number, color: Color, life: number) {
  const { flames, sparks } = sacredFlameInstances(color, life);
  const extent = Math.max(4, reach * Math.tan(half) * 1.5);
  const common = {
    app: ctx.app, parent, radius: reach, life, motion: MOTION_SACRED_TONGUES,
    cullBack: true,
    params: [Math.tan(half), height, 0, 0] as const,
    boundsHalf: [extent, extent + height, reach + 1] as const
  };
  const body = new EffectTintBatch({
    ...common, instances: flames,
    mesh: ctx.cachedMesh('sacred-tongue', () => createFlowMesh(ctx.device, 20, 6))
  });
  const embers = new EffectTintBatch({
    ...common, instances: sparks, additive: true,
    mesh: ctx.cachedMesh('sacred-ember', () => createFlowMesh(ctx.device, 3, 4))
  });
  return { batches: [body, embers], materials: [] };
}
