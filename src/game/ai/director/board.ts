/**
 * Pizarra de órdenes del director.
 *
 * La escribe el hilo de inferencia (asíncrono) y la leen los bots en cada paso
 * de simulación. Es la única frontera entre ambos: los bots nunca esperan al
 * modelo ni conocen su estado.
 */

import type { Team } from '../../core/team';
import { biasFromOrder, NEUTRAL_BIAS, type BotOrder, type BotOrderBias } from './types';

/** Antigüedad máxima de una orden. Pasado el margen, el bot vuelve a reglas. */
export const ORDER_TTL_SECONDS = 10;

/** Reloj monótono en segundos, compartido por producto y consumo. */
export function nowSeconds(): number {
  return performance.now() * 0.001;
}

export class BotOrderBoard {
  private readonly orders = new Map<Team, BotOrder>();

  /** Publica la orden de un equipo; la siguiente la sustituye. */
  set(team: Team, order: BotOrder): void {
    this.orders.set(team, order);
  }

  clear(): void {
    this.orders.clear();
  }

  /**
   * Sesgo vigente del equipo. Una orden caducada se descarta sin borrarla: si
   * el modelo vuelve a responder, la nueva la reemplaza.
   */
  biasFor(team: Team, now: number = nowSeconds()): BotOrderBias {
    const order = this.orders.get(team);
    if (!order || now - order.issuedAt > ORDER_TTL_SECONDS) return NEUTRAL_BIAS;
    return biasFromOrder(order);
  }
}
