/**
 * Geometría de la colocación previa de un área.
 *
 * El punto que mueve el stick izquierdo nunca sale del alcance máximo ni
 * atraviesa un obstáculo: se recorta contra el primer collider que encuentra
 * el rayo desde el lanzador. Se escribe sobre el objeto recibido para no
 * asignar nada por frame.
 */

import { raycastColliderDistance } from '../combat';
import type { Collider } from '../core/world';

export interface AoeAimPoint {
  x: number;
  z: number;
  dirX: number;
  dirZ: number;
}

/** Desplazamiento deseado del punto de colocación respecto al lanzador. */
export interface AoeAimOffset {
  offsetX: number;
  offsetZ: number;
}

/**
 * Ajusta `aim` para que quede dentro de `range` y con línea de visión desde el
 * lanzador. Si el punto cae sobre el lanzador, conserva el rumbo anterior.
 */
export function clampAoeAimPoint(
  aim: AoeAimPoint,
  casterX: number,
  casterZ: number,
  range: number,
  colliders: readonly Collider[],
  sightPadding: number,
  fallbackYaw: number
): void {
  let dx = aim.x - casterX;
  let dz = aim.z - casterZ;
  let distance = Math.hypot(dx, dz);
  if (distance > range) {
    const scale = range / distance;
    dx *= scale;
    dz *= scale;
    distance = range;
  }
  if (distance > 1e-4) {
    const dirX = dx / distance;
    const dirZ = dz / distance;
    const maxReach = raycastColliderDistance(
      casterX,
      casterZ,
      dirX,
      dirZ,
      distance,
      colliders,
      sightPadding
    );
    const reach = Math.min(distance, Math.max(0, maxReach));
    aim.x = casterX + dirX * reach;
    aim.z = casterZ + dirZ * reach;
    if (reach > 1e-4) {
      aim.dirX = dirX;
      aim.dirZ = dirZ;
    }
    return;
  }
  // El cursor pasó por encima del lanzador: conserva el rumbo anterior.
  const current = Math.hypot(aim.dirX, aim.dirZ);
  if (current < 1e-4) {
    aim.dirX = Math.sin(fallbackYaw);
    aim.dirZ = Math.cos(fallbackYaw);
  }
  aim.x = casterX;
  aim.z = casterZ;
}

/**
 * Coloca el punto efectivo a partir del desplazamiento deseado respecto al
 * lanzador. El desplazamiento se recorta al alcance máximo y, como no depende
 * de la posición absoluta del cuerpo, moverse conserva la distancia elegida.
 * Si el desplazamiento es nulo se mantiene el rumbo anterior.
 */
export function placeAoeAimOffset(
  aim: AoeAimPoint & AoeAimOffset,
  casterX: number,
  casterZ: number,
  range: number
): void {
  let length = Math.hypot(aim.offsetX, aim.offsetZ);
  if (length > range) {
    const scale = range / length;
    aim.offsetX *= scale;
    aim.offsetZ *= scale;
    length = range;
  }
  if (length > 1e-4) {
    aim.dirX = aim.offsetX / length;
    aim.dirZ = aim.offsetZ / length;
  }
  aim.x = casterX + aim.offsetX;
  aim.z = casterZ + aim.offsetZ;
}
