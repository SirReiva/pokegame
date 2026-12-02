/**
 * Contrato objetivo de habilidades.
 *
 * Vive en paralelo a `def.ts` mientras se migra el catálogo: `def.ts` sigue
 * siendo lo que consume el motor actual. Este módulo define la forma final,
 * discriminada por `shape`, que usarán el catálogo nuevo y los builders.
 *
 * Reglas de diseño:
 * - No hay `recovery`: `startUp + active` es el compromiso completo.
 * - No hay `slow`: la ralentización se expresa con `StatusSpec { kind: 'frozen' }`.
 * - `beam` y `projectile` fijan posición y dirección al entrar en `active`.
 * - El bloque de golpe (`HitEffect`) se comparte entre formas.
 */

import type { AnimationScript } from '../animationScript';
import type { PokemonType } from '../typeChart';
import type { AoeMovement } from './aoe';
import type { AoePlayer } from './resolve';
import type { BuffSpec, StatusKind, StatusSpec } from './specs';
import type {
  AoeStyle,
  DamageCategory,
  ImpactStyle,
  ProjectileStyle
} from './styles';

export type Rgb = [number, number, number];

export interface AbilityIdentity {
  id: string;
  name: string;
  type: PokemonType;
}

/** Perfil declarativo para la IA. Solo lo no deducible de `target`. */
export interface AbilityBotProfile {
  /** No necesita enemigo: buffs, escudos, curas propias. */
  selfCast?: boolean;
  /** A quién va dirigida principalmente. */
  target?: 'enemy' | 'ally' | 'self';
  /** Rol para puntuar; no cambia el efecto. */
  role?: 'poke' | 'burst' | 'engage' | 'disengage' | 'support' | 'sustain';
  /** Peso extra frente a otras habilidades del mismo slot. 0 = neutro. */
  priority?: number;
  /** Distancia ideal; si se omite, se deduce de `shape`/`range`. */
  idealRange?: number;

  /** Overrides solo para resoluciones propias. */
  customDamage?: boolean;
  customControl?: boolean;
  healAllies?: boolean;
  revive?: boolean;

  /** Estimaciones para esas resoluciones propias. */
  estimatedPower?: number;
  estimatedControlSeconds?: number;
  estimatedHealFraction?: number;
}

/** Giro permitido de la telegrafía durante la preparación. */
export interface StartUpAim {
  /** Grados totales que puede separarse del aim inicial. */
  maxAngle?: number;
  /** Grados por segundo con los que puede girar. */
  turnRate?: number;
}

export interface StartUpPhase {
  time: number;
  /** Movimiento durante la preparación. */
  move: false | { speedRatio: number };
  /**
   * Giro de la telegrafía/apuntado. La telegrafía sigue al caster por defecto;
   * este bloque solo limita cuánto puede girar.
   */
  aim: false | StartUpAim;
}

export interface ActivePhase {
  /**
   * Ventana de animación/efecto y compromiso restante. Al terminar, el
   * lanzador queda libre (no hay recovery).
   */
  time: number;
  move: false | { speedRatio: number };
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

/** Campos comunes a todas las formas. */
export interface CommonAbilityProps {
  category: DamageCategory;
  cooldown: number;
  cooldownRepeat:
    | false
    | {
        /** Fracción del cooldown base que suma cada uso consecutivo. */
        step: number;
        /** Tope de la fracción acumulada. */
        max: number;
        /** Segundos sin repetir que reinician la racha. */
        resetAfter: number;
      };
  color: Rgb;
  description: string;
  animation: AnimationScript;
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
  | { mode: 'once' }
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
