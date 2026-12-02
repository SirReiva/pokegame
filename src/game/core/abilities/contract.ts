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

import type { AnimationScript } from '../animationScript';
import type { PokemonType } from '../typeChart';
import type {
  AoeEvent,
  AoeMovement,
  AoePrepareMovement
} from './aoe';
import type { AbilityResolve, AoePlayer } from './resolve';
import type { BuffSpec, StatusKind, StatusSpec } from './specs';
import type {
  AoeStyle,
  BeamStyle,
  DamageCategory,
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
}

/** Efecto sobre aliados. */
export interface AllyEffect {
  /** Fracción de vida máxima. */
  heal?: number;
  buffs?: BuffSpec[];
  cleanse?: StatusKind[];
  /** Fracción de vida máxima con la que revive. */
  revive?: number;
}

/** Efecto sobre el propio lanzador. */
export interface SelfEffect {
  /** Fracción de vida máxima. */
  heal?: number;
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
export interface CommonAbilityProps {
  category: DamageCategory;
  cooldown: number;
  cooldownRepeat: false | RepeatCooldownSpec;
  color: Rgb;
  description: string;
  animation: AnimationScript;
  /** Variante de animación por especie (`pokemonId`). */
  animationBySpecies?: Readonly<Record<string, AnimationScript>> | null;
  bot?: AbilityBotProfile;

  startUp: StartUpPhase;
  active: ActivePhase;
  impact: ImpactStyle;
  interruption:
    | false
    | {
        phase: 'startup' | 'entire';
        /** Pozo de PV: cada golpe resta su daño y al agotarse rompe el casteo. */
        armor: number;
      };
  /** Fracción de vida máxima; nunca deja al lanzador por debajo de 1 PV. */
  selfDamage: number;

  /**
   * @deprecated El rumbo durante un casteo lo controla solo el stick derecho;
   * el movimiento ya no gira el cuerpo. Se conserva por compatibilidad.
   */
  faceDuringCast?: boolean;
  /** Conserva la inercia al lanzar. */
  preserveMomentum?: boolean;

  /** Resolución propia. El motor actual la recibe con el `def` compatible. */
  resolve?: AbilityResolve<AoePlayer, any>;
  extra?: AbilityExtra;
}

export interface SelfAbilityProps extends CommonAbilityProps {
  shape: 'self';
  category: 'status';
  /** Radio del VFX de buff, curación o escudo. */
  radius: number;
  target: { self: SelfEffect };
}

export interface MeleeAbilityProps extends CommonAbilityProps {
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

export interface DashAbilityProps extends CommonAbilityProps {
  shape: 'dash';
  category: 'physical' | 'special';
  /** Distancia del desplazamiento. */
  range: number;
  /** Ancho del barrido. */
  radius: number;
  stopsOnEnemies?: boolean;
  target?: AbilityTargets;
}

export interface BeamAbilityProps extends CommonAbilityProps {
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

export interface ProjectileAbilityProps extends CommonAbilityProps {
  shape: 'projectile';
  category: 'physical' | 'special';
  range: number;
  radius: number;
  /** Velocidad en unidades por segundo. */
  speed: number;
  /** Enemigos extra que puede atravesar. */
  pierce?: number;
  projectileStyle: ProjectileStyle;
  /** Ventana de disparo. Sin `volley`, sale un proyectil al empezar `active`. */
  volley?: { count: number; interval: number; spreadDeg: number };
  /**
   * Origen y dirección se fijan al entrar en `active`; `volley` reutiliza
   * ambos y solo aplica `spreadDeg` por proyectil.
   */
  target?: AbilityTargets;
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

export interface AoeAbilityProps extends CommonAbilityProps {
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

export type AbilityProps =
  | SelfAbilityProps
  | MeleeAbilityProps
  | DashAbilityProps
  | BeamAbilityProps
  | ProjectileAbilityProps
  | AoeAbilityProps;

export type AbilityDef = AbilityIdentity & AbilityProps;

/** Definición con props arbitrarias, para el catálogo y las firmas del motor. */
export type AnyAbilityDef = AbilityDef;

/** Alias de cada forma concreta, para el motor y las herramientas. */
export type MeleeAbilityDef = Extract<AbilityDef, { shape: 'melee' }>;
export type ProjectileAbilityDef = Extract<AbilityDef, { shape: 'projectile' }>;
export type BeamAbilityDef = Extract<AbilityDef, { shape: 'beam' }>;
export type AoeAbilityDef = Extract<AbilityDef, { shape: 'aoe' }>;
export type DashAbilityDef = Extract<AbilityDef, { shape: 'dash' }>;
export type SelfAbilityDef = Extract<AbilityDef, { shape: 'self' }>;
