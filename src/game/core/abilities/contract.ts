/**
 * Contrato de habilidades.
 *
 * Es la forma canónica, discriminada por `shape`, que usan el catálogo, los
 * builders y el motor. Cada forma declara solo los campos que su ejecutor lee.
 *
 * Reglas de diseño:
 * - No hay `recovery`: `startUp + active` es el compromiso completo.
 * - No hay `slow`: la ralentización se expresa con `StatusSpec { kind: 'frozen' }`.
 * - `beam` y `projectile` fijan posición y dirección al entrar en `active`.
 * - El bloque de golpe (`HitEffect`) se comparte entre formas.
 */

import type { AbilityAnimation } from '../abilityMontage';
import type { PokemonType } from '../typeChart';
import type {
  AoeEvent,
  AoeMovement,
  AoePrepareMovement
} from './aoe';
import type { InterruptSource } from './interruption';
import type { AbilityResolve, AoePlayer } from './resolve';
import type { BuffSpec, HealSpec, StatusKind, StatusSpec } from './specs';
import type {
  AoeStyle,
  BeamStyle,
  DamageCategory,
  GrappleStyle,
  ImpactStyle,
  ProjectileStyle
} from './styles';

export type Rgb = [number, number, number];

/** Escape hatch de migración para ajustes puntuales. */
export type AbilityExtra = Readonly<
  Record<string, string | number | boolean>
>;

export interface AbilityIdentity {
  id: string;
  name: string;
  type: PokemonType;
}

/** Perfil declarativo para la IA. Solo lo no deducible de `target`. */
export interface AbilityBotProfile {
  /** La resolución reparte curación entre aliados vivos. */
  healAllies?: boolean;
  /** La resolución revive aliados caídos. */
  revive?: boolean;
  /** La resolución aplica daño que no se calcula con `target.enemy.power`. */
  customDamage?: boolean;
  /** La resolución aplica control que no se calcula con `target.enemy`. */
  customControl?: boolean;
}

/** Giro permitido de la telegrafía/apuntado durante una fase del casteo. */
export interface AimSpec {
  /** Grados totales que puede separarse del aim del lanzamiento. */
  maxAngle?: number;
  /** Grados por segundo con los que puede girar. `0` gira de golpe. */
  turnRate?: number;
}

export interface StartUpPhase {
  time: number;
  /** Movimiento durante la preparación. */
  move: false | { speedRatio: number };
  /**
   * Giro de la telegrafía/apuntado durante la preparación. `false` lo deja
   * fijado al rumbo del lanzamiento; un objeto limita cuánto puede girar
   * respecto a ese rumbo.
   */
  aim: false | AimSpec;
}

export interface ActivePhase {
  /**
   * Ventana de animación/efecto y compromiso restante. Al terminar, el
   * lanzador queda libre (no hay recovery).
   */
  time: number;
  move: false | { speedRatio: number };
  /**
   * Giro de la telegrafía/apuntado durante la fase activa. En áreas
   * persistentes mantiene girando el cono y su marca; en el resto de formas no
   * cambia el efecto, que ya se resolvió al terminar la preparación.
   */
  aim?: false | AimSpec;
}

/** Efecto de golpe compartido por las formas ofensivas. */
export interface HitEffect {
  /** Potencia de fórmula. No es daño final. */
  power: number;
  status?: StatusSpec[];
  knockback?: number;
  hitStun?: number;
  /** Fracción del daño real que cura al lanzador. */
  drainHealRatio?: number;
  /** 1 en el centro/origen, `edgeRatio` en el borde o alcance máximo. */
  falloff?: false | { edgeRatio: number };
  maxTargets?: number;
  requiresLineOfSight?: boolean;
  /** En proyectiles, rivales extra que puede atravesar. */
  pierce?: number;
}

/** Efecto sobre aliados. */
export interface AllyEffect {
  /** Curación por fracción de vida máxima o por PV fijos. */
  heal?: HealSpec;
  buffs?: BuffSpec[];
  cleanse?: StatusKind[];
  /** Fracción de vida máxima con la que revive. */
  revive?: number;
  /** En proyectiles, aliados extra que puede atravesar. */
  pierce?: number;
}

/** Efecto sobre el propio lanzador. */
export interface SelfEffect {
  /** Curación por fracción de vida máxima o por PV fijos. */
  heal?: HealSpec;
  /** La curación solo se aplica si el golpe conecta. */
  healOnHit?: boolean;
  buffs?: BuffSpec[];
  shield?: false | {
    duration: number;
    reduction: number;
    speedMultiplier?: number;
  };
  cleanse?: StatusKind[];
}

export interface AbilityTargets {
  enemy?: HitEffect;
  ally?: AllyEffect;
  self?: SelfEffect;
}

/** Círculo de un patrón de área. */
export interface AoeCircleSpec {
  offsetX: number;
  offsetZ: number;
  radius?: number;
}

export type AbilityAoeMovement = AoeMovement<AoePlayer, any>;

/** Rampa de enfriamiento al repetir la misma habilidad consecutivamente. */
export interface RepeatCooldownSpec {
  /** Fracción del cooldown base que suma cada uso consecutivo. */
  step: number;
  /** Tope de la fracción acumulada. */
  max: number;
  /** Segundos sin repetir que reinician la racha. */
  resetAfter: number;
}

/** Campos comunes a todas las formas. */
export interface CommonAbilityProps<Name extends string = string> {
  category: DamageCategory;
  cooldown: number;
  cooldownRepeat: false | RepeatCooldownSpec;
  /**
   * Cargas máximas de la habilidad. Cada uso consume una y el cooldown
   * recupera una hasta este máximo. Por defecto, 1.
   */
  charges?: number;
  color: Rgb;
  description: string;
  /**
   * Presentación del casteo: un montaje con clips exactos o `[]` si la
   * habilidad no tiene animación.
   */
  animation: AbilityAnimation<Name>;
  bot?: AbilityBotProfile;

  startUp: StartUpPhase;
  active: ActivePhase;
  impact: ImpactStyle;
  interruption:
    | false
    | {
        /**
         * Ventana compartida por la armadura y la cancelación. `'startup'`
         * cubre hasta que sale el efecto; `'entire'`, todo el casteo.
         */
        phase: 'startup' | 'entire';
        /** Pozo de PV: cada golpe resta su daño y al agotarse rompe el casteo. */
        armor: number;
        /**
         * Fuentes de golpe que este casteo ignora para la cancelación. Por
         * defecto se ignoran los ticks de área persistente (`['tick']`). Un
         * array vacío hace que también los ticks cuenten como interrupción.
         */
        ignoreSources?: readonly InterruptSource[];
      };
  /** Fracción de vida máxima; nunca deja al lanzador por debajo de 1 PV. */
  selfDamage: number;

  /** Conserva la inercia al lanzar. */
  preserveMomentum?: boolean;

  /** Resolución propia. El motor actual la recibe con el `def` compatible. */
  resolve?: AbilityResolve<AoePlayer, any>;
  extra?: AbilityExtra;
}

export interface SelfAbilityProps<Name extends string = string>
  extends CommonAbilityProps<Name> {
  shape: 'self';
  category: 'status';
  /** Radio del VFX de buff, curación o escudo. */
  radius: number;
  target: { self: SelfEffect };
}

export interface MeleeAbilityProps<Name extends string = string>
  extends CommonAbilityProps<Name> {
  shape: 'melee';
  category: 'physical' | 'special';
  area: {
    /** Alcance del arco. */
    range: number;
    /** Semiángulo del arco, en grados. */
    halfAngle: number;
  };
  /** Multi-golpe opcional. */
  hits?: { count: number; interval: number };
  target: AbilityTargets & { enemy: HitEffect };
}

export interface DashAbilityProps<Name extends string = string>
  extends CommonAbilityProps<Name> {
  shape: 'dash';
  category: 'physical' | 'special';
  /** Distancia del desplazamiento. */
  range: number;
  /** Ancho del barrido. */
  radius: number;
  stopsOnEnemies?: boolean;
  target?: AbilityTargets;
}

export interface BeamAbilityProps<Name extends string = string>
  extends CommonAbilityProps<Name> {
  shape: 'beam';
  category: 'physical' | 'special';
  range: number;
  /** Semiancho del haz. */
  radius: number;
  beamStyle: BeamStyle;
  stopsOnFirst?: boolean;
  /**
   * Origen y dirección se fijan al entrar en `active`; mover o girar después
   * no cambia el haz.
   */
  target?: AbilityTargets;
}

export interface ProjectileAbilityProps<Name extends string = string>
  extends CommonAbilityProps<Name> {
  shape: 'projectile';
  category: 'physical' | 'special';
  range: number;
  radius: number;
  /** Velocidad en unidades por segundo. */
  speed: number;
  projectileStyle: ProjectileStyle;
  /**
   * Ventana de disparo. Sin `volley`, sale un proyectil al empezar `active`.
   * Con `volley` salen `count` proyectiles separados `interval` segundos; cada
   * uno arranca desde la posición actual del lanzador y con el rumbo actual del
   * casteo en su tick (que sigue el apuntado si `active.aim` lo permite),
   * repartidos en un abanico total de `spreadDeg` grados centrado en ese rumbo.
   */
  volley?: { count: number; interval: number; spreadDeg: number };
  /**
   * Origen y dirección se fijan al entrar en `active`; `volley` reutiliza
   * ambos y solo aplica `spreadDeg` por proyectil.
   */
  target?: AbilityTargets;
}

/** Anclas válidas cuando el gancho arrastra al objetivo. */
export type GrappleTargetAnchor = 'enemy' | 'ally';

/** Anclas válidas cuando el gancho arrastra al lanzador. */
export type GrappleSelfAnchor =
  | GrappleTargetAnchor
  | 'wall'
  | 'enemyOrWall'
  | 'allyOrWall'
  | 'any';

/**
 * Qué engancha el gancho y quién se mueve.
 *
 * Es un discriminante cerrado: `wall + target` o `both` no se pueden escribir.
 */
export type GrappleMode =
  | {
      pull: 'target';
      anchor: GrappleTargetAnchor;
    }
  | {
      pull: 'self';
      anchor: GrappleSelfAnchor;
    };

/** El grapple solo se puede interrumpir durante todo el casteo. */
export interface GrappleInterruption {
  phase: 'entire';
  /** Pozo de armadura compartido por startup, vuelo y recogida. */
  armor: number;
  /** Fuentes ignoradas; por defecto, los ticks de área. */
  ignoreSources?: readonly InterruptSource[];
}

/**
 * Gancho con anclaje y recogida. El casteo permanece vivo hasta que el gancho
 * se suelta o se retrae, de modo que `interruption.entire` cubre también el
 * vuelo y el reel.
 */
export interface GrappleAbilityProps<Name extends string = string>
  extends CommonAbilityProps<Name> {
  shape: 'grapple';
  category: 'physical' | 'special';

  /** Siempre `entire`: el gancho se puede romper en cualquier fase. */
  interruption: GrappleInterruption;

  /** Alcance máximo del gancho, en unidades de mundo. */
  range: number;

  /** Radio del gancho para el barrido y la colisión. */
  radius: number;

  /** Velocidad del gancho en u/s. */
  speed: number;

  /** Qué se engancha y quién se mueve. */
  mode: GrappleMode;

  /**
   * Distancia a la que se detiene el desplazamiento:
   * - `pull: 'target'`: separación final entre objetivo y lanzador.
   * - `pull: 'self'`: separación final entre lanzador y ancla.
   */
  stopDistance: number;

  /** Velocidad de recogida, en u/s. */
  reelSpeed: number;

  /** Tiempo máximo de recogida antes de soltar automáticamente. */
  maxReelTime: number;

  /** Cooldown si el gancho no engancha nada. Si se omite, usa `cooldown`. */
  missCooldown?: number;

  /** Estilo visual del gancho/cadena. */
  grappleStyle: GrappleStyle;

  /** Efecto al impactar con el gancho, antes de la recogida. */
  target?: AbilityTargets;

  /** Efecto al llegar al destino, después de la recogida. */
  arrival?: AbilityTargets;
}

export type AoeTick =
  | {
      mode: 'once';
      /** Duración visual del estallido, en segundos. */
      duration?: number;
    }
  | {
      mode: 'overtime-global' | 'overtime-target';
      duration: number;
      tickInterval: number;
    };

export interface AoeAbilityProps<Name extends string = string>
  extends CommonAbilityProps<Name> {
  shape: 'aoe';
  category: 'physical' | 'special';
  tick: AoeTick;
  area:
    | {
        kind: 'circle';
        range: number;
        radius: number;
        circles?: AoeCircleSpec[];
        circleFx?: 'each' | 'grouped';
        followCaster?: boolean;
      }
    | {
        kind: 'cone';
        range: number;
        halfAngle: number;
        followCaster?: boolean;
      };
  aoeStyle: AoeStyle;
  /** Si existe, tiene prioridad sobre `area.followCaster`. */
  movement?: AbilityAoeMovement;
  /** Recoloca la telegrafía durante el startup. */
  prepareMovement?: AoePrepareMovement<AoePlayer, any>;
  /** Grados por segundo con los que el cono sigue a `movement`. */
  turnRate?: number;
  onStart?: AoeEvent<AoePlayer, any>;
  onCast?: AoeEvent<AoePlayer, any>;
  onEnd?: AoeEvent<AoePlayer, any>;
  target?: AbilityTargets;
}

/**
 * Barrera en forma de arco. Bloquea las habilidades enemigas que cruzan su
 * geometría (proyectiles, haces y golpes con línea de visión), pero no la
 * visibilidad ni el movimiento de los jugadores.
 *
 * `position` describe un arco colocado respecto al lanzador: `range` es la
 * distancia desde el lanzador al vértice del muro, `angle` la apertura total en
 * grados y `radius` el radio de curvatura (el radio que tendría el arco si
 * fuese un círculo completo). El centro de ese círculo se coloca
 * `radius - range` por detrás del lanzador: con `radius: 10` y `range: 1` el
 * centro queda 9 u detrás y el vértice del muro a 1 u delante. El grosor del
 * muro es constante. `shield.amount` es la resistencia que consume cada impacto
 * bloqueado, `shield.absorb` la fracción de daño que retiene la barrera (0-1;
 * el resto atraviesa; si se omite, bloquea el 100 %) y `shield.duration` el
 * tiempo que permanece.
 */
export interface ShieldAbilityProps<Name extends string = string>
  extends CommonAbilityProps<Name> {
  shape: 'shield';
  category: 'status';
  shield: { amount: number; duration: number; absorb?: number };
  position: { range: number; angle: number; radius: number };
  /** Mantiene el arco pegado al lanzador, incluida su orientación. */
  followCaster?: boolean;
}

export type AbilityProps<Name extends string = string> =
  | SelfAbilityProps<Name>
  | MeleeAbilityProps<Name>
  | DashAbilityProps<Name>
  | BeamAbilityProps<Name>
  | ProjectileAbilityProps<Name>
  | AoeAbilityProps<Name>
  | ShieldAbilityProps<Name>
  | GrappleAbilityProps<Name>;

export type AbilityDef<Name extends string = string> = AbilityIdentity &
  AbilityProps<Name>;

/** Definición con props arbitrarias, para el catálogo y las firmas del motor. */
export type AnyAbilityDef = AbilityDef;

/** Alias de cada forma concreta, para el motor y las herramientas. */
export type MeleeAbilityDef<Name extends string = string> = Extract<
  AbilityDef<Name>,
  { shape: 'melee' }
>;
export type ProjectileAbilityDef<Name extends string = string> = Extract<
  AbilityDef<Name>,
  { shape: 'projectile' }
>;
export type BeamAbilityDef<Name extends string = string> = Extract<
  AbilityDef<Name>,
  { shape: 'beam' }
>;
export type AoeAbilityDef<Name extends string = string> = Extract<
  AbilityDef<Name>,
  { shape: 'aoe' }
>;
export type DashAbilityDef<Name extends string = string> = Extract<
  AbilityDef<Name>,
  { shape: 'dash' }
>;
export type SelfAbilityDef<Name extends string = string> = Extract<
  AbilityDef<Name>,
  { shape: 'self' }
>;
export type ShieldAbilityDef<Name extends string = string> = Extract<
  AbilityDef<Name>,
  { shape: 'shield' }
>;
export type GrappleAbilityDef<Name extends string = string> = Extract<
  AbilityDef<Name>,
  { shape: 'grapple' }
>;
