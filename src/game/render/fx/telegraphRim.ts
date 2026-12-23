import * as pc from 'playcanvas';

/** Lo mínimo que necesita el borde del `FxRuntime`, sin acoplar módulos. */
interface TelegraphRimContext {
  readonly device: pc.GraphicsDevice;
  createEntity(
    mesh: pc.Mesh,
    materials: pc.StandardMaterial[],
    parent: pc.Entity,
    drawOrder?: number,
    drawBucket?: number
  ): pc.Entity;
}

interface RimMesh {
  mesh: pc.Mesh;
  positions: Float32Array;
}

/** Mallas de borde recicladas por dispositivo y número de puntos. */
const RIM_POOL_LIMIT = 32;
const rimPools = new WeakMap<pc.GraphicsDevice, Map<string, RimMesh[]>>();

function rimPool(device: pc.GraphicsDevice): Map<string, RimMesh[]> {
  let pool = rimPools.get(device);
  if (!pool) {
    pool = new Map();
    rimPools.set(device, pool);
  }
  return pool;
}

function createRimMesh(
  device: pc.GraphicsDevice,
  count: number,
  stride: number,
  colors: number[],
  indices: number[]
): RimMesh {
  const mesh = new pc.Mesh(device);
  mesh.setColors(colors);
  mesh.setIndices(indices);
  mesh.incRefCount();
  return { mesh, positions: new Float32Array(count * stride * 3) };
}

function acquireRimMesh(
  device: pc.GraphicsDevice,
  count: number,
  closed: boolean,
  stride: number,
  colors: number[],
  indices: number[]
): RimMesh {
  const pool = rimPool(device);
  const key = `${count}:${closed ? 1 : 0}`;
  const available = pool.get(key);
  const reused = available?.pop();
  if (reused) return reused;
  const entry = createRimMesh(device, count, stride, colors, indices);
  pool.set(key, available ?? []);
  return entry;
}

function releaseRimMesh(
  device: pc.GraphicsDevice,
  entry: RimMesh,
  count: number,
  closed: boolean
): void {
  const pool = rimPool(device);
  const key = `${count}:${closed ? 1 : 0}`;
  const available = pool.get(key) ?? [];
  if (available.length >= RIM_POOL_LIMIT) {
    entry.mesh.destroy();
    return;
  }
  available.push(entry);
  pool.set(key, available);
}

/** Destruye las mallas de borde ociosas al cerrar la partida/juego. */
export function disposeTelegraphRimPool(device: pc.GraphicsDevice): void {
  const pool = rimPools.get(device);
  if (!pool) return;
  for (const entries of pool.values()) {
    for (const entry of entries) entry.mesh.destroy();
  }
  pool.clear();
  rimPools.delete(device);
}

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
export function createTelegraphRim(ctx: TelegraphRimContext, parent: pc.Entity,
    material: pc.StandardMaterial, points: readonly Point[], closed = true) {
  const stride = PROFILE.length;
  const count = points.length;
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
  const entry = acquireRimMesh(ctx.device, count, closed, stride, colors, indices);
  const { mesh, positions } = entry;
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
  const entity = ctx.createEntity(mesh, [material], parent, 2, 125);
  entity.once('destroy', () => releaseRimMesh(ctx.device, entry, count, closed));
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
