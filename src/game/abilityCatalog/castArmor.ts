/**
 * Armadura de startup de un casteo.
 *
 * El pozo premia el compromiso: 30 PV por segundo de casteo (`startup +
 * active`) y un 5 % de la potencia. El movimiento se mide con el `speedRatio`
 * del startup, que es la fase que cubre la armadura: por debajo del 35 % de
 * referencia suma protección y por encima resta. Se redondea a múltiplos de 5,
 * como el resto del catálogo.
 */
const REFERENCE_STARTUP_MOVE_RATIO = 0.35;

export function castStartupArmor(
  startUpTime: number,
  activeTime: number,
  power: number,
  startUpMoveRatio: number
): number {
  const raw =
    30 * (startUpTime + activeTime) +
    power / 20 +
    20 * (REFERENCE_STARTUP_MOVE_RATIO - startUpMoveRatio);
  return Math.max(0, Math.round(raw / 5) * 5);
}
