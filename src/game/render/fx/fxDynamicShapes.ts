import * as pc from 'playcanvas';

/** Disco/banda circular cuyos radios exteriores se recalculan por ángulo. */
export interface DynamicCircleMesh {
  mesh: pc.Mesh;
  /**
   * Reescribe los radios exteriores. `innerRatio` 0 dibuja un disco desde el
   * centro; un valor cercano a 1 dibuja una banda junto al borde.
   */
  setRadii(radii: readonly number[], innerRatio: number): void;
}

/** Abanico/banda de un cono con radios exteriores actualizables. */
export type DynamicFanMesh = DynamicCircleMesh;

/** Malla radial con topología fija que abarca `[startAngle, endAngle]`. */
function createDynamicRadialMesh(
  device: pc.GraphicsDevice,
  segments: number,
  startAngle: number,
  endAngle: number
): DynamicCircleMesh {
  const vertexCount = (segments + 1) * 2;
  const positions = new Array<number>(vertexCount * 3).fill(0);
  const normals = new Array<number>(vertexCount * 3).fill(0);
  const uvs = new Array<number>(vertexCount * 2);
  const indices: number[] = [];
  for (let index = 0; index <= segments; index++) {
    const u = index / segments;
    const inner = index * 2;
    normals[inner * 3 + 1] = 1;
    normals[(inner + 1) * 3 + 1] = 1;
    uvs[inner * 2] = u;
    uvs[inner * 2 + 1] = 0;
    uvs[(inner + 1) * 2] = u;
    uvs[(inner + 1) * 2 + 1] = 1;
  }
  for (let index = 0; index < segments; index++) {
    const base = index * 2;
    indices.push(base, base + 1, base + 2);
    indices.push(base + 1, base + 3, base + 2);
  }

  const mesh = new pc.Mesh(device);
  mesh.setPositions(positions);
  mesh.setNormals(normals);
  mesh.setUvs(0, uvs);
  mesh.setIndices(indices);
  mesh.update();

  return {
    mesh,
    setRadii(nextRadii, innerRatio) {
      for (let index = 0; index <= segments; index++) {
        const angle =
          startAngle + ((endAngle - startAngle) * index) / segments;
        const sin = Math.sin(angle);
        const cos = Math.cos(angle);
        const outer = nextRadii[index] ?? 0;
        const inner = outer * innerRatio;
        const base = index * 6;
        positions[base] = sin * inner;
        positions[base + 1] = 0;
        positions[base + 2] = cos * inner;
        positions[base + 3] = sin * outer;
        positions[base + 4] = 0;
        positions[base + 5] = cos * outer;
      }
      mesh.setPositions(positions);
      mesh.update();
    }
  };
}

const shapePoolLimit = 32;
const shapePools = new WeakMap<
  pc.GraphicsDevice,
  Map<string, Array<DynamicCircleMesh | DynamicWallMesh>>
>();
const shapeKeys = new WeakMap<object, string>();

function shapePool(
  device: pc.GraphicsDevice
): Map<string, Array<DynamicCircleMesh | DynamicWallMesh>> {
  let pool = shapePools.get(device);
  if (!pool) {
    pool = new Map();
    shapePools.set(device, pool);
  }
  return pool;
}

function acquireShape<T extends DynamicCircleMesh | DynamicWallMesh>(
  device: pc.GraphicsDevice,
  key: string,
  create: () => T
): T {
  const pool = shapePool(device);
  const available = pool.get(key);
  const reused = available?.pop() as T | undefined;
  if (reused) return reused;
  const resource = create();
  // El pool conserva una referencia para que destruir la entidad no libere
  // los buffers GPU que se reutilizarán en el siguiente casteo.
  resource.mesh.incRefCount();
  shapeKeys.set(resource, key);
  return resource;
}

function releaseShape(
  device: pc.GraphicsDevice,
  resource: DynamicCircleMesh | DynamicWallMesh
): void {
  const key = shapeKeys.get(resource);
  if (!key) {
    resource.mesh.destroy();
    return;
  }
  const pool = shapePool(device);
  const available = pool.get(key) ?? [];
  if (available.length >= shapePoolLimit) {
    resource.mesh.destroy();
    return;
  }
  available.push(resource);
  pool.set(key, available);
}

/** Destruye las mallas dinámicas ociosas al cerrar la partida/juego. */
export function disposeDynamicShapePool(device: pc.GraphicsDevice): void {
  const pool = shapePools.get(device);
  if (!pool) return;
  for (const resources of pool.values()) {
    for (const resource of resources) resource.mesh.destroy();
  }
  pool.clear();
  shapePools.delete(device);
}

export function acquireDynamicCircleMesh(
  device: pc.GraphicsDevice,
  segments: number
): DynamicCircleMesh {
  return acquireShape(device, `circle:${segments}`, () =>
    createDynamicCircleMesh(device, segments)
  );
}

export function releaseDynamicCircleMesh(
  device: pc.GraphicsDevice,
  resource: DynamicCircleMesh
): void {
  releaseShape(device, resource);
}

export function acquireDynamicFanMesh(
  device: pc.GraphicsDevice,
  segments: number,
  halfAngle: number
): DynamicFanMesh {
  return acquireShape(device, `fan:${segments}:${halfAngle}`, () =>
    createDynamicFanMesh(device, segments, halfAngle)
  );
}

export function releaseDynamicFanMesh(
  device: pc.GraphicsDevice,
  resource: DynamicFanMesh
): void {
  releaseShape(device, resource);
}

export function acquireDynamicWallMesh(
  device: pc.GraphicsDevice,
  segments: number
): DynamicWallMesh {
  return acquireShape(device, `wall:${segments}`, () =>
    createDynamicWallMesh(device, segments)
  );
}

export function releaseDynamicWallMesh(
  device: pc.GraphicsDevice,
  resource: DynamicWallMesh
): void {
  releaseShape(device, resource);
}

/** Crea una malla circular con topología fija y radios actualizables. */
export function createDynamicCircleMesh(
  device: pc.GraphicsDevice,
  segments: number
): DynamicCircleMesh {
  return createDynamicRadialMesh(device, segments, 0, Math.PI * 2);
}

/** Crea el abanico de un cono con topología abierta y radios actualizables. */
export function createDynamicFanMesh(
  device: pc.GraphicsDevice,
  segments: number,
  halfAngle: number
): DynamicFanMesh {
  return createDynamicRadialMesh(device, segments, -halfAngle, halfAngle);
}

/** Pared vertical de un polígono cerrado con puntos actualizables. */
export interface DynamicWallMesh {
  mesh: pc.Mesh;
  setPoints(points: ReadonlyArray<readonly [number, number]>): void;
}

/** Crea una pared de `segments` paños y permite recolocar sus puntos. */
export function createDynamicWallMesh(
  device: pc.GraphicsDevice,
  segments: number
): DynamicWallMesh {
  const positions = new Array<number>(segments * 4 * 3).fill(0);
  const normals = new Array<number>(segments * 4 * 3).fill(0);
  const uvs = new Array<number>(segments * 4 * 2);
  const indices: number[] = [];
  for (let index = 0; index < segments; index++) {
    const base = index * 4;
    indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    const uv = index * 8;
    uvs[uv] = 0;
    uvs[uv + 1] = 0;
    uvs[uv + 2] = 1;
    uvs[uv + 3] = 0;
    uvs[uv + 4] = 1;
    uvs[uv + 5] = 1;
    uvs[uv + 6] = 0;
    uvs[uv + 7] = 1;
  }

  const mesh = new pc.Mesh(device);
  mesh.setPositions(positions);
  mesh.setNormals(normals);
  mesh.setUvs(0, uvs);
  mesh.setIndices(indices);
  mesh.update();

  return {
    mesh,
    setPoints(points) {
      if (points.length === 0) return;
      for (let index = 0; index < segments; index++) {
        const [ax, az] = points[index % points.length];
        const [bx, bz] = points[(index + 1) % points.length];
        const dx = bx - ax;
        const dz = bz - az;
        const length = Math.hypot(dx, dz);
        const nx = length > 0.0001 ? dz / length : 0;
        const nz = length > 0.0001 ? -dx / length : 0;
        const base = index * 4 * 3;
        positions[base] = ax;
        positions[base + 1] = 0;
        positions[base + 2] = az;
        positions[base + 3] = bx;
        positions[base + 4] = 0;
        positions[base + 5] = bz;
        positions[base + 6] = bx;
        positions[base + 7] = 1;
        positions[base + 8] = bz;
        positions[base + 9] = ax;
        positions[base + 10] = 1;
        positions[base + 11] = az;
        for (let vertex = 0; vertex < 4; vertex++) {
          const normal = base + vertex * 3;
          normals[normal] = nx;
          normals[normal + 1] = 0;
          normals[normal + 2] = nz;
        }
      }
      mesh.setPositions(positions);
      mesh.setNormals(normals);
      mesh.update();
    }
  };
}
