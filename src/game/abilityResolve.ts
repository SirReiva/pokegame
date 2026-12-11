/**
 * Resoluciones por defecto de cada forma.
 *
 * Reproducen el comportamiento declarado en `target`: dañan a los rivales
 * alcanzables con línea de visión, aplican `target.enemy.status` y reparten
 * `target.ally` (curación, buffs y limpieza) entre los aliados. Una habilidad
 * puede sustituirlas con `.resolve(...)` cuando necesita reglas propias.
 *
 * Se tipan con `AnyAbilityDef` porque solo leen los bloques de efecto comunes.
 */

import type { AllyEffect, AnyAbilityDef } from './core/abilities/contract';
import { allyEffect, enemyEffect, hasPositiveHeal } from './abilityRuntime';
import type {
  AbilityResolve,
  AbilityResolveContext,
  AoePlayer
} from './core/abilities/resolve';
import { isOvertimeMode } from './core/abilities/styles';

type Context = AbilityResolveContext<AoePlayer, AnyAbilityDef>;

/**
 * Aplica el bloque `target.ally` a un aliado alcanzable: curación, buffs y
 * limpieza. El propio lanzador queda fuera porque su curación y buffs se
 * resuelven desde `target.self`.
 */
function applyAllyEffect(
  context: Context,
  target: Context['targets'][number],
  ally: AllyEffect
): void {
  if (!target.lineOfSight) return;
  const heal = ally.heal;
  if (hasPositiveHeal(heal)) context.applyHealSpec(target, heal);
  for (const buff of ally.buffs ?? []) context.applyBuff(target, buff);
  if (ally.cleanse?.length) context.applyCleanse(target, ally.cleanse);
}

/**
 * Golpe único a todos los objetivos alcanzables. Lo usan melee, haz y dash: el
 * motor ya filtró la geometría y aquí solo se aplica el golpe.
 */
function resolveAllTargets(context: Context): void {
  for (const target of context.targets) {
    if (context.isMatchOver()) break;
    if (!target.hittable || !target.lineOfSight) continue;
    context.applyHit(target);
  }
}

/**
 * Resolución de proyectil. Además del golpe a los rivales, aplica el bloque
 * `target.ally` (curación, buffs y limpieza) a los aliados que el proyectil
 * atraviesa. El motor ya comprobó la geometría y la línea de visión.
 */
function resolveProjectileTargets(context: Context): void {
  const ally = allyEffect(context.def);
  for (const target of context.targets) {
    if (context.isMatchOver()) break;
    if (!target.lineOfSight) continue;
    if (target.isAlly) {
      if (!ally || target.isSelf) continue;
      applyAllyEffect(context, target, ally);
      continue;
    }
    if (!target.hittable) continue;
    context.applyHit(target);
  }
}

export const defaultMeleeResolve = resolveAllTargets;
export const defaultProjectileResolve = resolveProjectileTargets;
export const defaultBeamResolve = resolveAllTargets;
export const defaultDashResolve = resolveAllTargets;
export const defaultGrappleResolve = resolveProjectileTargets;

/**
 * Resolución de área. En los modos con ticks no hay control por defecto. Un
 * área sin `target.enemy` es puro apoyo: reparte `target.ally` (curación, buffs,
 * limpieza y revivir) y no aplica daño ni control a los rivales. `target.self`
 * se resuelve aparte, al castear.
 */
export function defaultAoeResolve(context: Context): void {
  const overtime = isOvertimeMode(context.mode);
  const effect = enemyEffect(context.def);
  const ally = allyEffect(context.def);
  const supportsAllies =
    !!ally &&
    (hasPositiveHeal(ally.heal) ||
      (ally.buffs?.length ?? 0) > 0 ||
      (ally.cleanse?.length ?? 0) > 0 ||
      (ally.revive ?? 0) > 0);
  if (
    overtime &&
    context.power <= 0 &&
    (effect?.status?.length ?? 0) === 0 &&
    !supportsAllies
  ) {
    return;
  }
  const reviveFraction = ally?.revive ?? 0;
  if (reviveFraction > 0) {
    for (const fallen of context.fallenAllies) {
      if (overtime && context.isMatchOver()) break;
      if (!fallen.lineOfSight) continue;
      context.revive(fallen, reviveFraction);
    }
  }
  for (const target of context.targets) {
    if (overtime && context.isMatchOver()) break;
    if (target.isAlly) {
      // El lanzador recibe su curación desde `target.self`; el resto de aliados,
      // desde `target.ally` y con la misma línea de visión que el daño.
      if (!ally || target.isSelf) continue;
      applyAllyEffect(context, target, ally);
      continue;
    }
    // Sin `target.enemy` declarado el área no golpea: es puro apoyo.
    if (!effect || !target.hittable || !target.lineOfSight) continue;
    context.applyHit(target, { control: !overtime });
  }
}

/** Las habilidades `self` no tienen objetivos por defecto. */
export function defaultSelfResolve(): void {
  // Los buffs, la curación y el escudo se aplican en el casteo; una resolución
  // propia puede añadir efectos extra sobre el lanzador o el entorno.
}

/** Resolución por defecto de una forma concreta. */
export function defaultResolveForShape(
  shape: AnyAbilityDef['shape']
): AbilityResolve<AoePlayer, AnyAbilityDef> {
  switch (shape) {
    case 'melee':
      return defaultMeleeResolve;
    case 'projectile':
      return defaultProjectileResolve;
    case 'beam':
      return defaultBeamResolve;
    case 'dash':
      return defaultDashResolve;
    case 'aoe':
      return defaultAoeResolve;
    case 'self':
      return defaultSelfResolve;
    case 'shield':
      return defaultSelfResolve;
    case 'grapple':
      return defaultGrappleResolve;
  }
}
