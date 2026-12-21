import * as pc from 'playcanvas';
import type { FxRuntime } from './fxRuntime';

type Point = readonly [number, number];

// Distancia al límite en unidades del mundo, emisión y opacidad. El centro
// luminoso cae exactamente en el límite; solo el halo se extiende fuera.
const PROFILE = [
  [-0.24, 0.21, 0], [-0.12, 0.21, 0.16], [-0.065, 0.23, 0.48],
  [-0.039, 0.24, 0.98], [-0.018, 0.85, 1], [0, 1, 1],
  [0.018, 0.85, 1], [0.039, 0.24, 0.98], [0.065, 0.23, 0.48],
  [0.12, 0.21, 0.16], [0.24, 0.21, 0]
] as const;

/** Un solo trazo para el núcleo y el halo, incluso en los recortes de visión. */
export function createTelegraphRim(ctx: FxRuntime, parent: pc.Entity,
    material: pc.StandardMaterial, points: readonly Point[], closed = true) {
  const mesh = new pc.Mesh(ctx.device);
  const stride = PROFILE.length;
  const count = points.length;
  const positions = new Float32Array(count * stride * 3);
  const colors: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i < count; i++) {
    for (let j = 0; j < stride; j++) {
      const [, glow, alpha] = PROFILE[j];
      colors.push(glow, glow, glow, alpha);
      if (j === 0 || (!closed && i === count - 1)) continue;
      const a = i * stride + j;
      const b = ((i + 1) % count) * stride + j;
      indices.push(a - 1, a, b, a - 1, b, b - 1);
    }
  }
  mesh.setColors(colors);
  mesh.setIndices(indices);
  function update(path: readonly Point[]) {
    const n = path.length;
    for (let i = 0; i < n; i++) {
      const [x, z] = path[i];
      const prev = path[i === 0 && !closed ? 0 : (i + n - 1) % n];
      const next = path[i === n - 1 && !closed ? i : (i + 1) % n];
      const ax = x - prev[0], az = z - prev[1];
      const bx = next[0] - x, bz = next[1] - z;
      const a = Math.hypot(ax, az) || 1;
      const b = Math.hypot(bx, bz) || 1;
      const nx = az / a + bz / b, nz = -ax / a - bx / b;
      // Unión en inglete acotada para evitar picos en esquinas muy agudas.
      const norm = Math.hypot(nx, nz);
      const scale = 1 / Math.max(0.001, norm * Math.max(0.55, norm / 2));
      const end = !closed && (i === 0 || i === n - 1);
      for (let j = 0; j < stride; j++) {
        const k = (i * stride + j) * 3;
        const d = PROFILE[j][0] * (end ? 1 : scale);
        positions[k] = x + nx * d;
        positions[k + 1] = 0.01;
        positions[k + 2] = z + nz * d;
      }
    }
    // El círculo recortado tiene menos muestras. Cerramos el resto en el
    // primer punto sin reasignar buffers al entrar y salir de un obstáculo.
    for (let i = n; i < count; i++) positions.copyWithin(i * stride * 3, 0, stride * 3);
    mesh.setPositions(positions);
    mesh.update();
  }
  update(points);
  ctx.createEntity(mesh, [material], parent, 2, 125);
  return update;
}

export function radialPath(segments: number, reach: number, half = Math.PI): Point[] {
  const circle = half === Math.PI;
  const points: Point[] = circle ? [] : [[0, 0]];
  for (let i = 0; i < segments + (circle ? 0 : 1); i++) {
    const angle = -half + 2 * half * i / segments;
    points.push([reach * Math.sin(angle), reach * Math.cos(angle)]);
  }
  return points;
}
