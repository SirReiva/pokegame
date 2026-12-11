/**
 * Lecturas derivadas del contrato canónico de habilidades.
 *
 * El catálogo guarda solo datos declarativos. El motor necesita algunos valores
 * calculados (potencia del enemigo, estados por defecto, geometría del área o
 * duración de su tick) y este módulo los expone en un único sitio para que
 * `sim/**`, `ai/**` y la presentación no dupliquen la misma regla.
 *
 * No es una vista legacy: todo sale de `core/abilities/contract.ts`. Si una
 * habilidad necesita un dato nuevo, se añade al contrato, no aquí.
 */

import { CONFIG } from './config';
import type {
  AbilityDef,
  AbilityTargets,
  AllyEffect,
  AoeAbilityDef,
  AoeCircleSpec,
  DashAbilityDef,
  GrappleAbilityDef,
  HitEffect,
  MeleeAbilityDef,
  ProjectileAbilityDef,
  SelfAbilityDef,
  SelfEffect,
  ShieldAbilityDef
} from './core/abilities/contract';
import type { HealSpec } from './core/abilities/specs';
import type {
  AoeMovement,
  AoePlayer,
  AoePrepareMovement
} from './core/abilities/aoe';
import type { BuffSpec, StatusKind, StatusSpec } from './core/abilities/specs';
import type { AoeDamageMode, AoeShape } from './core/abilities/styles';

/** Bloque de golpe contra rivales, si la forma lo declara. */
export function enemyEffect(def: AbilityDef): HitEffect | undefined {
  return (def as { target?: AbilityTargets }).target?.enemy;
}

/** Efectos sobre el propio lanzador, si la forma los declara. */
export function selfEffect(def: AbilityDef): SelfEffect | undefined {
  return (def as { target?: AbilityTargets }).target?.self;
}

/** Efectos sobre aliados, si la forma los declara. */
export function allyEffect(def: AbilityDef): AllyEffect | undefined {
  return (def as { target?: AbilityTargets }).target?.ally;
}

/** La habilidad cura a los aliados dentro de su área. */
export function abilityHealsAllies(def: AbilityDef): boolean {
  return hasPositiveHeal(allyEffect(def)?.heal);
}

/** `true` si la curación declarada puede recuperar vida. */
export function hasPositiveHeal(heal: HealSpec | undefined): heal is HealSpec {
  if (!heal) return false;
  return 'fraction' in heal ? heal.fraction > 0 : heal.amount > 0;
}

/** La habilidad declara algún efecto que puede aplicarse a un aliado vivo. */
export function abilityTargetsAllies(def: AbilityDef): boolean {
  const ally = allyEffect(def);
  return (
    !!ally &&
    (hasPositiveHeal(ally.heal) ||
      (ally.buffs?.length ?? 0) > 0 ||
      (ally.cleanse?.length ?? 0) > 0)
  );
}

/** Anclas de jugador que un grapple puede enganchar. */
export interface GrappleAnchorSupport {
  enemies: boolean;
  allies: boolean;
}

/**
 * Anclas de jugador que un grapple puede enganchar, según su `mode`.
 *
 * La ayuda de apuntado no puede mirar `target.enemy`/`target.ally`: un gancho de
 * movilidad puede anclarse a un rival sin aplicarle daño, y uno de rescate puede
 * anclarse a un aliado sin curarlo. Los muros no son objetivos de la ayuda.
 */
export function grappleAnchorSupport(
  def: GrappleAbilityDef
): GrappleAnchorSupport {
  const mode = def.mode;
  if (mode.pull === 'target') {
    return {
      enemies: mode.anchor === 'enemy',
      allies: mode.anchor === 'ally'
    };
  }
  switch (mode.anchor) {
    case 'enemy':
    case 'enemyOrWall':
      return { enemies: true, allies: false };
    case 'ally':
    case 'allyOrWall':
      return { enemies: false, allies: true };
    case 'any':
      return { enemies: true, allies: true };
    case 'wall':
      return { enemies: false, allies: false };
  }
}

/** La habilidad revive a los aliados caídos dentro de su área. */
export function abilityRevivesAllies(def: AbilityDef): boolean {
  return (allyEffect(def)?.revive ?? 0) > 0;
}

/** Potencia base del golpe. */
export function abilityPower(def: AbilityDef): number {
  return enemyEffect(def)?.power ?? 0;
}

/** Hitstun del golpe; si la habilidad no lo declara usa el global. */
export function abilityHitstun(def: AbilityDef): number {
  return enemyEffect(def)?.hitStun ?? CONFIG.combat.hitstunSeconds;
}

/** Empuje del golpe. */
export function abilityKnockback(def: AbilityDef): number {
  return enemyEffect(def)?.knockback ?? 0;
}

/** Estados que aplica el golpe, en orden. */
export function abilityStatuses(def: AbilityDef): readonly StatusSpec[] {
  return enemyEffect(def)?.status ?? [];
}

/** `true` si el golpe ralentiza mediante una congelación. */
export function abilityHasFrozen(def: AbilityDef): boolean {
  return abilityFrozen(def) !== null;
}

/** Congelación declarada por el golpe, si existe. */
export function abilityFrozen(
  def: AbilityDef
): Extract<StatusSpec, { kind: 'frozen' }> | null {
  const frozen = abilityStatuses(def).find(
    (status) => status.kind === 'frozen'
  );
  return frozen?.kind === 'frozen' ? frozen : null;
}

/** Buffs que se aplican al lanzador. */
export function abilityBuffs(def: AbilityDef): readonly BuffSpec[] {
  return selfEffect(def)?.buffs ?? [];
}

/** Curación propia declarada: fracción de vida máxima o PV fijos. */
export function abilityHealSpec(def: AbilityDef): HealSpec | undefined {
  return selfEffect(def)?.heal;
}

/** La habilidad cura al lanzador con una cantidad positiva. */
export function abilityHealsSelf(def: AbilityDef): boolean {
  return hasPositiveHeal(abilityHealSpec(def));
}

/** PV que representa una curación para una vida máxima dada. */
export function healSpecAmount(
  heal: HealSpec | undefined,
  maxHp: number
): number {
  if (!hasPositiveHeal(heal)) return 0;
  return 'fraction' in heal ? heal.fraction * maxHp : heal.amount;
}

/** Fracción de vida máxima que representa una curación. */
export function healSpecFraction(
  heal: HealSpec | undefined,
  maxHp: number
): number {
  if (!hasPositiveHeal(heal)) return 0;
  if ('fraction' in heal) return heal.fraction;
  return maxHp > 0 ? heal.amount / maxHp : 0;
}

/** La curación propia solo se aplica al conectar un golpe. */
export function abilityHealOnHit(def: AbilityDef): boolean {
  return selfEffect(def)?.healOnHit ?? false;
}

/** Estados que el efecto propio retira del lanzador. */
export function abilityCleanse(def: AbilityDef): readonly StatusKind[] {
  return selfEffect(def)?.cleanse ?? [];
}

/** Escudo propio: duración, reducción y multiplicador de velocidad. */
export function abilityShield(
  def: AbilityDef
): { duration: number; reduction: number; speedMultiplier?: number } | null {
  const shield = selfEffect(def)?.shield;
  return shield ? shield : null;
}

/** PV del pozo de armadura de casteo; 0 si no tiene. */
export function abilityArmor(def: AbilityDef): number {
  return def.interruption ? def.interruption.armor : 0;
}

/** Ventana de la armadura en la nomenclatura del motor. */
export function abilityArmorWindow(def: AbilityDef): 'startup' | 'cast' {
  const interruption = def.interruption;
  if (!interruption) return 'startup';
  return interruption.phase === 'entire' ? 'cast' : 'startup';
}

/**
 * ¿Puede un golpe cancelar el casteo en este instante?
 *
 * `interruption.phase` define a la vez la ventana de armadura y la de
 * cancelación: `'startup'` cierra ambas al salir el efecto (`fired`) y
 * `'entire'` las mantiene durante todo el casteo. Sin declaración (`false`) se
 * conserva el comportamiento histórico: cualquier golpe puede cancelarlo.
 */
export function abilityCastCancelable(
  def: AbilityDef,
  fired: boolean
): boolean {
  const interruption = def.interruption;
  if (!interruption || interruption.phase === 'entire') return true;
  return !fired;
}

/**
 * Grosor físico del muro de una barrera. En `position`, `radius` describe la
 * curvatura del arco, no su grosor; todos los muros comparten este valor.
 */
export const SHIELD_WALL_THICKNESS = 0.3;

/** Radio visual o geométrico de la forma. */
export function abilityRadius(def: AbilityDef): number {
  switch (def.shape) {
    case 'melee':
      // El arco no tiene radio propio; el VFX de curación y los avisos usan
      // el valor histórico del builder.
      return 0.7;
    case 'aoe':
      return aoeRadius(def);
    case 'shield':
      // El escudo no es un círculo de impacto: su "radio" útil para avisos y
      // ayuda de apuntado es el grosor del muro.
      return SHIELD_WALL_THICKNESS;
    default:
      return def.radius;
  }
}

/** Alcance de la forma en unidades de mundo. */
export function abilityRange(def: AbilityDef): number {
  switch (def.shape) {
    case 'melee':
      return def.area.range;
    case 'aoe':
      return aoeCastRange(def);
    case 'self':
      return 0;
    case 'shield':
      return def.position.range;
    default:
      return def.range;
  }
}

/** Semiángulo del arco o cono, en grados. */
export function abilityHalfAngle(def: AbilityDef): number {
  if (def.shape === 'melee') return def.area.halfAngle;
  if (def.shape === 'aoe' && def.area.kind === 'cone') {
    return def.area.halfAngle;
  }
  if (def.shape === 'shield') return def.position.angle / 2;
  return 0;
}

/** Escudo-barrera con forma de arco; `null` en las demás formas. */
export function shieldBarrierSpec(
  def: AbilityDef
): ShieldAbilityDef['shield'] | null {
  return def.shape === 'shield' ? def.shield : null;
}

/**
 * Geometría del arco de barrera ya convertida a radianes: distancia desde el
 * lanzador al vértice del arco, radio de curvatura, semiángulo y grosor.
 *
 * El arco es un fragmento de un círculo de radio `curvature` cuyo centro queda
 * `curvature - range` por detrás del lanzador. Así el vértice del muro cae a
 * `range` del lanzador y `curvature` solo controla lo plano que es el arco.
 */
export function shieldArcSpec(def: ShieldAbilityDef): {
  range: number;
  curvature: number;
  halfAngle: number;
  thickness: number;
} {
  return {
    range: def.position.range,
    curvature: def.position.radius,
    halfAngle: (def.position.angle * Math.PI) / 360,
    thickness: SHIELD_WALL_THICKNESS
  };
}

/** Distancia de desplazamiento de un dash. */
export function abilityDashDistance(def: AbilityDef): number {
  return def.shape === 'dash' ? def.range : 0;
}

/** Velocidad de un proyectil. */
export function abilityProjectileSpeed(def: AbilityDef): number {
  return def.shape === 'projectile' ? def.speed : 0;
}

/** Velocidad del gancho de un grapple. */
export function abilityGrappleSpeed(def: AbilityDef): number {
  return def.shape === 'grapple' ? def.speed : 0;
}

/** Tiempo máximo que el gancho tarda en recorrer su alcance. */
export function grappleTravelTime(def: GrappleAbilityDef): number {
  return def.range / Math.max(0.01, def.speed);
}

/**
 * Ventana `active` inicial de un grapple: vuelo máximo + recogida máxima.
 * El motor la acorta cuando el gancho engancha antes o falla.
 */
export function grappleTotalTime(def: GrappleAbilityDef): number {
  return grappleTravelTime(def) + def.maxReelTime;
}

/** El dash se detiene al chocar con enemigos. */
export function abilityDashStopsOnEnemies(def: AbilityDef): boolean {
  return def.shape === 'dash' ? def.stopsOnEnemies === true : false;
}

/*
 * Áreas. El contrato separa `area` en círculo o cono. El motor histórico usaba
 * `range` como distancia de colocación y `radius` como radio del círculo o
 * longitud del cono: los selectores conservan esa lectura.
 */

/** Distancia desde el lanzador hasta el centro del área. */
export function aoeCastRange(def: AoeAbilityDef): number {
  return def.area.kind === 'cone' ? 0 : def.area.range;
}

/** Radio del círculo o longitud del cono. */
export function aoeRadius(def: AoeAbilityDef): number {
  return def.area.kind === 'cone' ? def.area.range : def.area.radius;
}

/** Geometría declarada del área. */
export function aoeShapeOf(def: AoeAbilityDef): AoeShape {
  return def.area.kind;
}

/** Círculos del área; vacío en los conos. */
export function aoeCirclesOf(def: AoeAbilityDef): readonly AoeCircleSpec[] {
  return def.area.kind === 'circle' ? (def.area.circles ?? []) : [];
}

/** Cómo se dibuja el patrón de círculos. */
export function aoeCircleFxOf(def: AoeAbilityDef): 'each' | 'grouped' {
  return def.area.kind === 'circle' ? (def.area.circleFx ?? 'each') : 'each';
}

/** Modo de reparto del daño. */
export function aoeMode(def: AoeAbilityDef): AoeDamageMode {
  return def.tick.mode;
}

/** Duración del área en el suelo; en `once`, la del estallido visual. */
export function aoeDuration(def: AoeAbilityDef): number {
  if (def.tick.mode === 'once') return def.tick.duration ?? 0;
  return def.tick.duration;
}

/** Intervalo entre ticks; el valor histórico de los golpes únicos. */
export function aoeTickInterval(def: AoeAbilityDef): number {
  return def.tick.mode === 'once' ? 0.5 : def.tick.tickInterval;
}

/** Caída radial de daño: 1 en el centro y `edgeRatio` en el borde. */
export function aoeRadialEdge(def: AoeAbilityDef): number {
  const falloff = enemyEffect(def)?.falloff;
  return falloff ? falloff.edgeRatio : 0;
}

/** Velocidad angular del cono, en grados por segundo. */
export function aoeTurnRate(def: AoeAbilityDef): number {
  const activeAim = def.active?.aim;
  if (activeAim) return activeAim.turnRate ?? 0;
  return def.turnRate ?? 0;
}

/** Función que recoloca el área durante el startup. */
export function aoePrepareMovement(
  def: AoeAbilityDef
): AoePrepareMovement<AoePlayer, AoeAbilityDef> | undefined {
  return def.prepareMovement;
}

/** Función que recoloca el área persistente. */
export function aoeMovement(
  def: AoeAbilityDef
): AoeMovement<AoePlayer, AoeAbilityDef> | undefined {
  return def.movement;
}

/** Formas que golpean al paso o con proyectil. */
export function isMeleeShape(def: AbilityDef): def is MeleeAbilityDef {
  return def.shape === 'melee';
}

export function isDashShape(def: AbilityDef): def is DashAbilityDef {
  return def.shape === 'dash';
}

export function isProjectileShape(
  def: AbilityDef
): def is ProjectileAbilityDef {
  return def.shape === 'projectile';
}

export function isAoeShape(def: AbilityDef): def is AoeAbilityDef {
  return def.shape === 'aoe';
}

export function isSelfShape(def: AbilityDef): def is SelfAbilityDef {
  return def.shape === 'self';
}

export function isShieldShape(def: AbilityDef): def is ShieldAbilityDef {
  return def.shape === 'shield';
}

export function isGrappleShape(def: AbilityDef): def is GrappleAbilityDef {
  return def.shape === 'grapple';
}
