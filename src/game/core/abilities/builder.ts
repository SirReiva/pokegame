/**
 * Builders discriminados por forma.
 *
 * Cada forma tiene su propia clase y solo expone los métodos que su contrato
 * admite. `ability(shape, identity)` elige el builder con el discriminante y
 * `build()` devuelve la definición exacta de esa forma.
 */

import type { AbilityAnimation } from '../abilityMontage';
import type {
  AbilityAoeMovement,
  AbilityBotProfile,
  AbilityExtra,
  AbilityIdentity,
  AbilityTargets,
  ActivePhase,
  AoeAbilityProps,
  AoeCircleSpec,
  BeamAbilityProps,
  CommonAbilityProps,
  DashAbilityProps,
  GrappleAbilityProps,
  GrappleInterruption,
  GrappleMode,
  HitEffect,
  AllyEffect,
  MeleeAbilityProps,
  ProjectileAbilityProps,
  SelfAbilityProps,
  SelfEffect,
  ShieldAbilityProps,
  StartUpPhase
} from './contract';
import type { AbilityResolve, AoePlayer } from './resolve';
import type {
  AoeEvent,
  AoePrepareMovement
} from './aoe';
import type { BuffSpec, HealSpec, StatusKind } from './specs';
import type {
  AbilityShape,
  AoeStyle,
  BeamStyle,
  BuffStat,
  GrappleStyle,
  ImpactStyle,
  ProjectileStyle
} from './styles';

/** Valores comunes por defecto. */
function commonDraft(): CommonAbilityProps {
  return {
    category: 'status',
    cooldown: 1,
    cooldownRepeat: false,
    charges: 1,
    color: [255, 255, 255],
    description: '',
    animation: [],
    startUp: { time: 0, move: false, aim: false },
    active: { time: 0, move: false, aim: false },
    impact: 'hit',
    interruption: false,
    selfDamage: 0
  };
}

/** Métodos comunes a todas las formas. */
export abstract class AbilityBuilderBase<P extends CommonAbilityProps> {
  protected abstract draft: AbilityIdentity & P;

  cooldown(value: number): this {
    this.draft.cooldown = value;
    return this;
  }

  cooldownRepeat(spec: CommonAbilityProps['cooldownRepeat']): this {
    this.draft.cooldownRepeat = spec;
    return this;
  }

  /** Cargas máximas. El cooldown recupera una cada vez hasta este tope. */
  charges(value: number): this {
    this.draft.charges = value;
    return this;
  }

  color(r: number, g: number, b: number): this {
    this.draft.color = [r, g, b];
    return this;
  }

  description(text: string): this {
    this.draft.description = text;
    return this;
  }

  animation(presentation: AbilityAnimation): this {
    this.draft.animation = presentation;
    return this;
  }

  bot(profile: AbilityBotProfile): this {
    this.draft.bot = profile;
    return this;
  }

  /** Resolución propia para lo que no cubra `target`. */
  resolve(fn: AbilityResolve<AoePlayer, any>): this {
    this.draft.resolve = fn;
    return this;
  }

  /** Escape hatch de migración. */
  extra(extra: AbilityExtra): this {
    this.draft.extra = extra;
    return this;
  }

  startUp(phase: StartUpPhase): this {
    this.draft.startUp = phase;
    return this;
  }

  active(phase: ActivePhase): this {
    this.draft.active = phase;
    return this;
  }

  preserveMomentum(value = true): this {
    this.draft.preserveMomentum = value;
    return this;
  }

  impact(style: ImpactStyle): this {
    this.draft.impact = style;
    return this;
  }

  interruption(spec: CommonAbilityProps['interruption']): this {
    this.draft.interruption = spec;
    return this;
  }

  armor(pool: number, phase: 'startup' | 'entire' = 'startup'): this {
    this.draft.interruption = { phase, armor: pool };
    return this;
  }

  selfDamage(fraction: number): this {
    this.draft.selfDamage = fraction;
    return this;
  }

  build(): AbilityIdentity & P {
    return this.draft;
  }
}

/**
 * Base para formas que pueden golpear o apoyar a otros. Añade `enemy`, `ally`,
 * `self` y el atajo `power` para escribir el golpe principal.
 */
abstract class TargetedAbilityBuilder<
  P extends CommonAbilityProps & { target?: AbilityTargets }
> extends AbilityBuilderBase<P> {
  protected targets(): AbilityTargets {
    const draft = this.draft as AbilityIdentity &
      CommonAbilityProps & { target?: AbilityTargets };
    if (draft.target) return draft.target;
    const created: AbilityTargets = {};
    draft.target = created;
    return created;
  }

  enemy(effect: HitEffect): this {
    this.targets().enemy = effect;
    return this;
  }

  ally(effect: AllyEffect): this {
    const targets = this.targets();
    targets.ally = { ...(targets.ally ?? {}), ...effect };
    return this;
  }

  self(effect: SelfEffect): this {
    this.targets().self = effect;
    return this;
  }

  /** Atajo para declarar solo la potencia del golpe principal. */
  power(value: number): this {
    const targets = this.targets();
    targets.enemy = { ...(targets.enemy ?? { power: 0 }), power: value };
    return this;
  }
}

/** Formas ofensivas: estrechan `category` a physical/special. */
abstract class OffensiveAbilityBuilder<
  P extends CommonAbilityProps & { target?: AbilityTargets }
> extends TargetedAbilityBuilder<P> {
  category(value: 'physical' | 'special'): this {
    this.draft.category = value;
    return this;
  }
}

export class MeleeAbilityBuilder extends OffensiveAbilityBuilder<MeleeAbilityProps> {
  protected draft: AbilityIdentity & MeleeAbilityProps;

  constructor(identity: AbilityIdentity) {
    super();
    this.draft = {
      ...identity,
      ...commonDraft(),
      shape: 'melee',
      category: 'physical',
      area: { range: 1.5, halfAngle: 45 },
      target: { enemy: { power: 0 } }
    };
  }

  area(range: number, halfAngle: number): this {
    this.draft.area = { range, halfAngle };
    return this;
  }

  hits(count: number, interval: number): this {
    this.draft.hits = { count, interval };
    return this;
  }
}

export class DashAbilityBuilder extends OffensiveAbilityBuilder<DashAbilityProps> {
  protected draft: AbilityIdentity & DashAbilityProps;

  constructor(identity: AbilityIdentity) {
    super();
    this.draft = {
      ...identity,
      ...commonDraft(),
      shape: 'dash',
      category: 'physical',
      range: 0,
      radius: 0.9
    };
  }

  dash(range: number, radius: number): this {
    this.draft.range = range;
    this.draft.radius = radius;
    return this;
  }

  stopsOnEnemies(): this {
    this.draft.stopsOnEnemies = true;
    return this;
  }
}

export class BeamAbilityBuilder extends OffensiveAbilityBuilder<BeamAbilityProps> {
  protected draft: AbilityIdentity & BeamAbilityProps;

  constructor(identity: AbilityIdentity) {
    super();
    this.draft = {
      ...identity,
      ...commonDraft(),
      shape: 'beam',
      category: 'physical',
      range: 8,
      radius: 0.5,
      beamStyle: 'electric'
    };
  }

  range(value: number): this {
    this.draft.range = value;
    return this;
  }

  radius(value: number): this {
    this.draft.radius = value;
    return this;
  }

  beam(style: BeamStyle): this {
    this.draft.beamStyle = style;
    return this;
  }

  stopsOnFirst(): this {
    this.draft.stopsOnFirst = true;
    return this;
  }
}

export class ProjectileAbilityBuilder extends OffensiveAbilityBuilder<ProjectileAbilityProps> {
  protected draft: AbilityIdentity & ProjectileAbilityProps;

  constructor(identity: AbilityIdentity) {
    super();
    this.draft = {
      ...identity,
      ...commonDraft(),
      shape: 'projectile',
      category: 'physical',
      range: 8,
      radius: 0.5,
      speed: 12,
      projectileStyle: 'orb'
    };
  }

  range(value: number): this {
    this.draft.range = value;
    return this;
  }

  radius(value: number): this {
    this.draft.radius = value;
    return this;
  }

  speed(value: number): this {
    this.draft.speed = value;
    return this;
  }

  pierce(value: number): this {
    const targets = this.targets();
    targets.enemy = { ...(targets.enemy ?? { power: 0 }), pierce: value };
    return this;
  }

  /** Rivales extra que atraviesa el proyectil (alias explícito). */
  pierceEnemies(value: number): this {
    return this.pierce(value);
  }

  /** Aliados extra que atraviesa el proyectil para aplicarles soporte. */
  pierceAllies(value: number): this {
    const targets = this.targets();
    targets.ally = { ...(targets.ally ?? {}), pierce: value };
    return this;
  }

  projectile(style: ProjectileStyle): this {
    this.draft.projectileStyle = style;
    return this;
  }

  /**
   * Salva de `count` proyectiles separados `interval` segundos. Cada bala sale
   * desde la posición actual del lanzador y con el rumbo actual del casteo en
   * su tick, repartida en un abanico total de `spreadDeg` grados centrado en
   * ese rumbo.
   */
  volley(count: number, interval: number, spreadDeg: number): this {
    this.draft.volley = { count, interval, spreadDeg };
    return this;
  }
}

export class AoeAbilityBuilder extends OffensiveAbilityBuilder<AoeAbilityProps> {
  protected draft: AbilityIdentity & AoeAbilityProps;

  constructor(identity: AbilityIdentity) {
    super();
    this.draft = {
      ...identity,
      ...commonDraft(),
      shape: 'aoe',
      category: 'physical',
      tick: { mode: 'once' },
      area: { kind: 'circle', range: 4, radius: 2 },
      aoeStyle: 'ring'
    };
  }

  circle(
    range: number,
    radius: number,
    options: {
      circles?: AoeCircleSpec[];
      circleFx?: 'each' | 'grouped';
      followCaster?: boolean;
    } = {}
  ): this {
    this.draft.area = { kind: 'circle', range, radius, ...options };
    return this;
  }

  cone(
    range: number,
    halfAngle: number,
    options: { followCaster?: boolean } = {}
  ): this {
    this.draft.area = { kind: 'cone', range, halfAngle, ...options };
    return this;
  }

  tickOnce(duration?: number): this {
    this.draft.tick =
      duration === undefined
        ? { mode: 'once' }
        : { mode: 'once', duration };
    return this;
  }

  tickOvertime(
    mode: 'overtime-global' | 'overtime-target',
    duration: number,
    tickInterval: number
  ): this {
    this.draft.tick = { mode, duration, tickInterval };
    return this;
  }

  aoeStyle(style: AoeStyle): this {
    this.draft.aoeStyle = style;
    return this;
  }

  movement(movement: AbilityAoeMovement): this {
    this.draft.movement = movement;
    return this;
  }

  /** Recoloca la telegrafía durante el startup. */
  prepareMovement(movement: AoePrepareMovement<AoePlayer, any>): this {
    this.draft.prepareMovement = movement;
    return this;
  }

  /** Grados por segundo con los que el cono sigue a `movement`. */
  turnRate(value: number): this {
    this.draft.turnRate = value;
    return this;
  }

  onStart(event: AoeEvent<AoePlayer, any>): this {
    this.draft.onStart = event;
    return this;
  }

  onCast(event: AoeEvent<AoePlayer, any>): this {
    this.draft.onCast = event;
    return this;
  }

  onEnd(event: AoeEvent<AoePlayer, any>): this {
    this.draft.onEnd = event;
    return this;
  }
}

export class SelfAbilityBuilder extends AbilityBuilderBase<SelfAbilityProps> {
  protected draft: AbilityIdentity & SelfAbilityProps;

  constructor(identity: AbilityIdentity) {
    super();
    this.draft = {
      ...identity,
      ...commonDraft(),
      shape: 'self',
      category: 'status',
      radius: 1,
      target: { self: {} }
    };
  }

  radius(value: number): this {
    this.draft.radius = value;
    return this;
  }

  self(effect: SelfEffect): this {
    this.draft.target.self = effect;
    return this;
  }

  buff(stat: BuffStat, multiplier: number, duration: number): this {
    const self = this.draft.target.self;
    const buff: BuffSpec = { stat, multiplier, duration };
    (self.buffs ??= []).push(buff);
    return this;
  }

  heal(heal: HealSpec, onHit = false): this {
    const self = this.draft.target.self;
    self.heal = heal;
    self.healOnHit = onHit;
    return this;
  }

  shield(
    duration: number,
    reduction: number,
    speedMultiplier?: number
  ): this {
    const self = this.draft.target.self;
    self.shield = {
      duration,
      reduction,
      ...(speedMultiplier === undefined ? {} : { speedMultiplier })
    };
    return this;
  }

  cleanse(...kinds: StatusKind[]): this {
    const self = this.draft.target.self;
    (self.cleanse ??= []).push(...kinds);
    return this;
  }
}

export class ShieldAbilityBuilder extends AbilityBuilderBase<ShieldAbilityProps> {
  protected draft: AbilityIdentity & ShieldAbilityProps;

  constructor(identity: AbilityIdentity) {
    super();
    this.draft = {
      ...identity,
      ...commonDraft(),
      shape: 'shield',
      category: 'status',
      shield: { amount: 120, duration: 4 },
      position: { range: 3, angle: 120, radius: 3 },
      followCaster: false
    };
  }

  /**
   * Resistencia del escudo, tiempo que permanece en el mundo y, opcionalmente,
   * la fracción del daño que retiene (0-1). Sin `absorb` bloquea el 100 %.
   */
  shield(amount: number, duration: number, absorb?: number): this {
    this.draft.shield =
      absorb === undefined
        ? { amount, duration }
        : { amount, duration, absorb: Math.min(1, Math.max(0, absorb)) };
    return this;
  }

  /**
   * Arco centrado en el lanzador. `range` es la distancia al vértice del muro,
   * `angle` la apertura total en grados y `radius` el radio de curvatura (el
   * radio del círculo completo). El centro del círculo queda `radius - range`
   * por detrás del lanzador.
   */
  position(range: number, angle: number, radius: number): this {
    this.draft.position = { range, angle, radius };
    return this;
  }

  /** Mantiene el arco pegado al lanzador, incluida su orientación. */
  followCaster(value = true): this {
    this.draft.followCaster = value;
    return this;
  }
}

export class GrappleAbilityBuilder extends OffensiveAbilityBuilder<GrappleAbilityProps> {
  protected draft: AbilityIdentity & GrappleAbilityProps;

  constructor(identity: AbilityIdentity) {
    super();
    this.draft = {
      ...identity,
      ...commonDraft(),
      shape: 'grapple',
      category: 'physical',
      interruption: { phase: 'entire', armor: 45 },
      range: 8,
      radius: 0.35,
      speed: 18,
      mode: { pull: 'target', anchor: 'enemy' },
      stopDistance: 1.4,
      reelSpeed: 16,
      maxReelTime: 0.7,
      grappleStyle: 'chain'
    };
  }

  /** Define en pareja qué se engancha y quién se mueve. */
  mode(mode: GrappleMode): this {
    this.draft.mode = mode;
    return this;
  }

  grapple(style: GrappleStyle): this {
    this.draft.grappleStyle = style;
    return this;
  }

  range(value: number): this {
    this.draft.range = value;
    return this;
  }

  radius(value: number): this {
    this.draft.radius = value;
    return this;
  }

  speed(value: number): this {
    this.draft.speed = value;
    return this;
  }

  stopDistance(value: number): this {
    this.draft.stopDistance = value;
    return this;
  }

  reel(speed: number, maxTime: number): this {
    this.draft.reelSpeed = speed;
    this.draft.maxReelTime = maxTime;
    return this;
  }

  missCooldown(value: number): this {
    this.draft.missCooldown = value;
    return this;
  }

  /** Efecto al soltar, después de la recogida. */
  arrival(target: AbilityTargets): this {
    this.draft.arrival = target;
    return this;
  }

  /** El grapple siempre lleva armadura durante todo el casteo. */
  armor(pool: number): this {
    this.draft.interruption = { phase: 'entire', armor: pool };
    return this;
  }

  interruption(spec: GrappleInterruption): this {
    this.draft.interruption = spec;
    return this;
  }
}

export type AbilityBuilderFor<S extends AbilityShape> = S extends 'melee'
  ? MeleeAbilityBuilder
  : S extends 'dash'
    ? DashAbilityBuilder
    : S extends 'beam'
      ? BeamAbilityBuilder
      : S extends 'projectile'
        ? ProjectileAbilityBuilder
        : S extends 'aoe'
          ? AoeAbilityBuilder
          : S extends 'self'
            ? SelfAbilityBuilder
            : S extends 'shield'
              ? ShieldAbilityBuilder
              : S extends 'grapple'
                ? GrappleAbilityBuilder
                : never;

const BUILDERS = {
  melee: MeleeAbilityBuilder,
  dash: DashAbilityBuilder,
  beam: BeamAbilityBuilder,
  projectile: ProjectileAbilityBuilder,
  aoe: AoeAbilityBuilder,
  self: SelfAbilityBuilder,
  shield: ShieldAbilityBuilder,
  grapple: GrappleAbilityBuilder
} as const;

/**
 * Punto de entrada único. El `shape` discrimina el builder y, por tanto, los
 * métodos disponibles y el tipo exacto que devuelve `build()`.
 */
export function ability<S extends AbilityShape>(
  shape: S,
  identity: AbilityIdentity
): AbilityBuilderFor<S> {
  const Builder = BUILDERS[shape];
  return new Builder(identity) as AbilityBuilderFor<S>;
}
