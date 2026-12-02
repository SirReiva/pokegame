/**
 * Resoluciones por defecto de cada forma.
 *
 * Reproducen el comportamiento histórico: dañar a los rivales alcanzables con
 * línea de visión y aplicar los estados de `target.enemy.status`. Una habilidad
 * puede sustituirlas con `.resolve(...)`.
 *
 * Se tipan con `AnyAbilityDef` porque solo leen el bloque de golpe común.
 */

import type { AnyAbilityDef } from './core/abilities/contract';
import { allyEffect, enemyEffect, hasPositiveHeal } from './abilityRuntime';
import type {
  AbilityResolve,
  AbilityResolveContext,
  AoePlayer
} from './core/abilities/resolve';
import { isOvertimeMode } from './core/abilities/styles';

type Context = AbilityResolveContext<AoePlayer, AnyAbilityDef>;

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
      const heal = ally.heal;
      if (hasPositiveHeal(heal)) context.applyHealSpec(target, heal);
      for (const buff of ally.buffs ?? []) context.applyBuff(target, buff);
      if (ally.cleanse?.length) context.applyCleanse(target, ally.cleanse);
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

/**
 * Resolución de área. En los modos con ticks no hay control por defecto, y un
 * área persistente sin daño, slow ni estado no hace nada salvo que una
 * resolución propia reparta buffs, curación o revividas.
 */
export function defaultAoeResolve(context: Context): void {
  const overtime = isOvertimeMode(context.mode);
  const effect = enemyEffect(context.def);
  if (
    overtime &&
    context.power <= 0 &&
    (effect?.status?.length ?? 0) === 0
  ) {
    return;
  }
  for (const target of context.targets) {
    if (overtime && context.isMatchOver()) break;
    if (!target.hittable || !target.lineOfSight) continue;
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
  }
}
