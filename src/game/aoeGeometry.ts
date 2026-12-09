/**
 * Geometría compartida de las áreas (`shape: 'aoe'`).
 *
 * Un área puede ser un círculo, un patrón de varios círculos o un cono. En
 * todos los casos el punto `x/z` es el centro de colocación que ya calcula el
 * lanzador (a `range` por delante) y `radius` es:
 * - círculo: radio por defecto de los círculos.
 * - cono: longitud desde `x/z` hacia delante.
 *
 * Un área circular puede declarar `aoeCircles`: una lista de círculos con
 * desplazamiento relativo al centro. El motor los rota con la dirección del
 * lanzamiento, así que el patrón gira con el apuntado. `aoeContains` y
 * `aoeDistance` operan sobre la unión de círculos, de modo que el daño, los
 * bots y la navegación no necesitan saber cuántos hay.
 *
 * El cono usa la misma prueba de sector que el melee, de modo que su borde
 * dibujado coincide con el primer punto de contacto del hurtbox del objetivo.
 * El motor, los bots y los ejecutores comparten estas funciones para que las
 * tres vistas de la geometría no se desincronicen.
 */

import type { AoeAbilityDef, AoeShape } from './abilities';
import {
  abilityHalfAngle,
  aoeCirclesOf,
  aoeRadius,
  aoeShapeOf
} from './abilityRuntime';
import { pointSegmentDistance, raycastColliderDistance, sectorOverlapsCircle } from './combat';
import { DEG } from './config';
import type { Collider } from './core/world';
import type { AoeSightSource } from './core/ports/fx';
import { maxHitRadius } from './roster';

/**
 * Colliders que pueden cortar algún rayo del área. El laberinto tiene ~1.000
 * colliders (árboles, props y muros); hacer 48 raycasts contra todos cada vez
 * que se mueve una marca costaba más que dibujar el efecto. Un collider solo
 * importa si su volumen expandido entra dentro del radio del área.
 */
const nearbyColliders: Collider[] = [];

function collidersNear(
  x: number,
  z: number,
  radius: number,
  colliders: readonly Collider[],
  padding: number
): readonly Collider[] {
  nearbyColliders.length = 0;
  for (const collider of colliders) {
    const reach = radius + collider.radius + padding;
    if (reach < 0) continue;
    if (collider.type === 'circle') {
      const dx = collider.x - x;
      const dz = collider.z - z;
      if (dx * dx + dz * dz <= reach * reach) nearbyColliders.push(collider);
      continue;
    }
    if (
      pointSegmentDistance(x, z, collider.ax, collider.az, collider.bx, collider.bz) <=
      reach
    ) {
      nearbyColliders.push(collider);
    }
  }
  return nearbyColliders;
}

/** Círculo de un área, ya resuelto en coordenadas de mundo. */
export interface AoeCircle {
  x: number;
  z: number;
  radius: number;
}

/**
 * Sector de un cono ya resuelto en coordenadas de mundo. Se usa para representar
 * la unión del cono actual y sus posiciones futuras cuando el área se mueve o
 * gira (`aoeMovement`).
 */
export interface AoeSector {
  /** Vértice del cono. */
  x: number;
  z: number;
  /** Alcance del cono desde el vértice. */
  radius: number;
  /** Dirección unitaria del eje. */
  dirX: number;
  dirZ: number;
  /** Semiángulo del cono en radianes. */
  halfAngle: number;
}

/** Área ya resuelta en coordenadas de mundo. */
export interface AoeArea {
  shape: AoeShape;
  /** Centro de colocación del área o vértice del cono. */
  x: number;
  z: number;
  /** Radio por defecto de los círculos o longitud del cono. */
  radius: number;
  /** Dirección unitaria del cono o eje del patrón (en el círculo no se usa). */
  dirX: number;
  dirZ: number;
  /** Semiángulo del cono en radianes. */
  halfAngle: number;
  /**
   * Círculos que forman el área. En los conos queda vacío; en los círculos
   * siempre tiene al menos un elemento.
   */
  circles: readonly AoeCircle[];
}

/** Normaliza un vector horizontal; si es nulo devuelve `(0, 1)`. */
function normalize(
  x: number,
  z: number
): { x: number; z: number } {
  const length = Math.hypot(x, z);
  if (length < 0.0001) return { x: 0, z: 1 };
  return { x: x / length, z: z / length };
}

/**
 * Rellena `out` con los círculos del área en coordenadas de mundo, reutilizando
 * los objetos del array. Los desplazamientos se rotan con la dirección:
 * `offsetX` va hacia la derecha del lanzamiento y `offsetZ` hacia delante. Sin
 * `aoeCircles` deja el círculo único centrado en el área.
 *
 * `offset` permite escribir un patrón detrás de otro en el mismo array; con
 * `offset: 0` recorta la longitud al número de círculos escritos.
 *
 * La variante con buffer la usan los bots: `buildBotHazards` recalcula el
 * patrón en cada paso y no debe asignar memoria por área.
 */
export function writeAoeCircles(
  def: AoeAbilityDef,
  x: number,
  z: number,
  dirX: number,
  dirZ: number,
  out: AoeCircle[],
  offset = 0
): AoeCircle[] {
  const dir = normalize(dirX, dirZ);
  const specs = aoeCirclesOf(def);
  const radius = aoeRadius(def);
  const count = Math.max(1, specs.length);
  // Derecha del lanzamiento: (dirZ, -dirX).
  const rightX = dir.z;
  const rightZ = -dir.x;
  for (let index = 0; index < count; index++) {
    const slot = offset + index;
    const spec = specs[index];
    const circle = out[slot] ?? (out[slot] = { x: 0, z: 0, radius: 0 });
    if (spec) {
      circle.x = x + rightX * spec.offsetX + dir.x * spec.offsetZ;
      circle.z = z + rightZ * spec.offsetX + dir.z * spec.offsetZ;
      circle.radius = spec.radius ?? radius;
    } else {
      circle.x = x;
      circle.z = z;
      circle.radius = radius;
    }
  }
  if (offset === 0) out.length = count;
  return out;
}

/** Círculos del área en coordenadas de mundo (array nuevo). */
export function aoeCirclesFrom(
  def: AoeAbilityDef,
  x: number,
  z: number,
  dirX: number,
  dirZ: number
): AoeCircle[] {
  return writeAoeCircles(def, x, z, dirX, dirZ, []);
}

/** Construye la geometría de un área a partir de la definición y su centro. */
export function aoeAreaFrom(
  def: AoeAbilityDef,
  x: number,
  z: number,
  dirX: number,
  dirZ: number
): AoeArea {
  const dir = normalize(dirX, dirZ);
  return {
    shape: aoeShapeOf(def),
    x,
    z,
    radius: aoeRadius(def),
    dirX: dir.x,
    dirZ: dir.z,
    halfAngle: abilityHalfAngle(def) * DEG,
    circles:
      aoeShapeOf(def) === 'circle'
        ? aoeCirclesFrom(def, x, z, dir.x, dir.z)
        : []
  };
}

/**
 * Radios exteriores de un cono recortado por línea de visión. Cada rayo parte
 * del vértice y se detiene en el primer collider; `out` recibe `segments + 1`
 * radios (de `-halfAngle` a `+halfAngle`). Devuelve `true` si algún rayo quedó
 * recortado.
 *
 * Igual que en `aoeCircleLosRadii`, el recorte visual usa `padding = 0`: el
 * obstáculo recorta una muesca en el abanico en vez de acortar todo el cono,
 * de modo que las zonas despejadas conservan su alcance real.
 */
export function aoeConeLosRadii(
  x: number,
  z: number,
  dirX: number,
  dirZ: number,
  halfAngle: number,
  radius: number,
  colliders: readonly Collider[],
  segments: number,
  out: number[],
  padding = 0
): boolean {
  const length = Math.hypot(dirX, dirZ);
  const nx = length > 0.0001 ? dirX / length : 0;
  const nz = length > 0.0001 ? dirZ / length : 1;
  const candidates = collidersNear(x, z, radius, colliders, padding);
  if (candidates.length === 0) {
    // Sin obstáculos cerca no hay nada que recortar: se evitan los raycasts y
    // el llamador puede desactivar la máscara de esténcil para esta área.
    for (let index = 0; index <= segments; index++) out[index] = radius;
    return false;
  }
  let clipped = false;
  for (let index = 0; index <= segments; index++) {
    const angle = -halfAngle + (2 * halfAngle * index) / segments;
    const sin = Math.sin(angle);
    const cos = Math.cos(angle);
    const distance = raycastColliderDistance(
      x,
      z,
      nx * cos + nz * sin,
      nz * cos - nx * sin,
      radius,
      candidates,
      padding
    );
    const safe = Math.max(0.02, Math.min(radius, distance));
    out[index] = safe;
    if (safe < radius - 0.001) clipped = true;
  }
  return clipped;
}

/**
 * Radios exteriores de un círculo recortado por línea de visión. Cada rayo
 * desde el centro se detiene en el primer collider; `out` recibe `segments + 1`
 * radios (el último cierra el círculo). Devuelve `true` si algún rayo quedó
 * recortado.
 *
 * El recorte visual usa `padding = 0` por defecto: el centro de un área se
 * coloca a `aoeSightPadding` del obstáculo, justo en el borde del collider
 * expandido. Si el recorte usara ese mismo margen, el origen caería dentro del
 * círculo expandido y **todos** los rayos devolverían 0 (el área se dibujaría
 * con un radio ínfimo). Recortando contra la superficie real, el centro queda
 * fuera y el área conserva su tamaño con una muesca junto al obstáculo.
 */
export function aoeCircleLosRadii(
  x: number,
  z: number,
  radius: number,
  colliders: readonly Collider[],
  segments: number,
  out: number[],
  padding = 0
): boolean {
  const candidates = collidersNear(x, z, radius, colliders, padding);
  if (candidates.length === 0) {
    for (let index = 0; index <= segments; index++) out[index] = radius;
    return false;
  }
  let clipped = false;
  for (let index = 0; index <= segments; index++) {
    const angle = (index / segments) * Math.PI * 2;
    const distance = raycastColliderDistance(
      x,
      z,
      Math.sin(angle),
      Math.cos(angle),
      radius,
      candidates,
      padding
    );
    const safe = Math.max(0.02, Math.min(radius, distance));
    out[index] = safe;
    if (safe < radius - 0.001) clipped = true;
  }
  return clipped;
}

/**
 * Padding de hurtbox que suma el golpe de un área. Los patrones de círculos se
 * dibujan a su radio exacto, así que no suman el mayor hurtbox del roster: solo
 * el cuerpo del objetivo puede entrar desde el borde. El resto de áreas sí lo
 * suman para que el aro marque el límite real de golpe.
 */
export function aoeHitPadding(def: AoeAbilityDef): number {
  return aoeCirclesOf(def).length > 0 ? 0 : maxHitRadius();
}

/**
 * `true` si el hurtbox circular de un objetivo solapa el área.
 *
 * En los círculos comprueba la unión; en los conos, el sector.
 * `extra` permite añadir el radio máximo del roster (el mismo padding que usa
 * la telegrafía) sin repetir la suma en cada llamada.
 */
export function aoeContains(
  area: AoeArea,
  targetX: number,
  targetZ: number,
  targetRadius: number,
  extra = 0
): boolean {
  if (area.shape === 'circle') {
    if (area.circles.length === 0) {
      return (
        Math.hypot(targetX - area.x, targetZ - area.z) <=
        area.radius + extra + targetRadius
      );
    }
    for (const circle of area.circles) {
      const reach = circle.radius + extra + targetRadius;
      if (Math.hypot(targetX - circle.x, targetZ - circle.z) <= reach) {
        return true;
      }
    }
    return false;
  }
  return sectorOverlapsCircle(
    area.x,
    area.z,
    Math.atan2(area.dirX, area.dirZ),
    area.halfAngle,
    area.radius + extra,
    targetX,
    targetZ,
    targetRadius
  );
}

/**
 * Distancia al círculo más cercano (o al vértice del cono). Es la distancia que
 * usan el daño radial y la estimación de la IA.
 */
export function aoeDistance(
  area: AoeArea,
  targetX: number,
  targetZ: number
): number {
  if (area.shape === 'circle' && area.circles.length > 0) {
    let best = Infinity;
    for (const circle of area.circles) {
      const distance = Math.hypot(targetX - circle.x, targetZ - circle.z);
      if (distance < best) best = distance;
    }
    return best;
  }
  return Math.hypot(targetX - area.x, targetZ - area.z);
}

/**
 * Distancia normalizada (`0` en el centro, `1` en el borde) que usa el daño
 * radial. En un patrón se toma el círculo que deja al objetivo más cerca de su
 * centro en proporción a su radio: cada impacto tiene su propia caída. Sin
 * círculos (los conos) se mide desde el vértice y la longitud del área.
 */
export function aoeRadialFalloff(
  area: AoeArea,
  targetX: number,
  targetZ: number
): number {
  if (area.circles.length === 0) {
    return clamp01(
      Math.hypot(targetX - area.x, targetZ - area.z) /
        Math.max(0.001, area.radius)
    );
  }
  let best = Infinity;
  for (const circle of area.circles) {
    const t =
      Math.hypot(targetX - circle.x, targetZ - circle.z) /
      Math.max(0.001, circle.radius);
    if (t < best) best = t;
  }
  return clamp01(best);
}

/**
 * Resuelve una fuente de colliders de recorte: un array estático o una función
 * que devuelve la geometría vigente. Las barreras que siguen al lanzador usan
 * la forma dinámica para que el VFX se recorte contra su posición actual.
 */
export function aoeSightColliders(
  source: AoeSightSource
): readonly Collider[] {
  return typeof source === 'function' ? source() : source;
}

/**
 * Devuelve el nuevo conjunto si una fuente dinámica cambió de geometría, o
 * `null` si sigue igual. Compara por referencia: los colliders cacheados de una
 * barrera quieta se reutilizan, así que comparar elemento a elemento evita
 * regenerar la malla en cada frame.
 */
export function changedAoeSight(
  source: AoeSightSource | undefined,
  current: readonly Collider[]
): readonly Collider[] | null {
  if (typeof source !== 'function') return null;
  const next = source();
  if (next === current) return null;
  if (next.length !== current.length) return next;
  for (let index = 0; index < next.length; index++) {
    if (next[index] !== current[index]) return next;
  }
  return null;
}

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}
