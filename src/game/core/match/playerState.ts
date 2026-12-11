/**
 * Estado mutable de una partida: jugadores, proyectiles, áreas y golpes
 * pendientes. Se separa de `Game` para que los ejecutores de habilidades y los
 * subsistemas de combate compartan tipos sin importar el orquestador.
 */

import type {
  AoeMovement,
  AoePlayer,
  HealOnHitToken
} from '../abilities/aoe';

export type { HealOnHitToken } from '../abilities/aoe';
import type {
  AbilityDef,
  AoeAbilityDef,
  DashAbilityDef,
  GrappleAbilityDef,
  MeleeAbilityDef,
  ProjectileAbilityDef,
  ShieldAbilityDef
} from '../abilities/contract';
import type { PassiveId } from '../abilities/common';
import type { AoeShape, BuffStat } from '../abilities/styles';
import type { AbilityClip } from '../animationScript';
import type { CastImpact, CastPlan } from '../castPlan';
import type {
  AoeFxHandle,
  BarrierFxHandle,
  EffectHandle,
  FxHandle,
  GrappleLinkHandle,
  TelegraphHandle
} from '../ports/fx';
import type { Collider } from '../world';
import type { MatchPlayerConfig } from './config';
import type { CombatStats } from '../pokedex';
import type { TerrainId } from '../terrain';
import type { TerrainSpeedReason } from '../terrainSpeed';
import type { BaseAnimation } from '../types';
import type { Concealment } from '../vision';
import type { XpBreakdown, XpFeedEntry } from '../xp';

export interface ActiveBuff {
  stat: BuffStat;
  multiplier: number;
  duration: number;
}

/**
 * Base de un estado activo sobre un jugador.
 *
 * Solo hay una instancia por `kind`: reaplicar el mismo estado reemplaza la
 * anterior y actualiza el lanzador que se lleva el crédito del KO.
 */
interface ActiveStatusBase {
  /** Segundos restantes del estado. */
  remaining: number;
  /** Lanzador al que se atribuyen el daño, la XP y el KO. */
  source: MatchPlayerState;
  /** Nombre de la habilidad que lo aplicó, para el kill feed. */
  abilityName: string;
}

/** Veneno o quemadura: daño fijo por tick. */
export interface ActiveDamageStatus extends ActiveStatusBase {
  kind: 'poisoned' | 'burned';
  /** Daño fijo por tick, en PV. */
  damage: number;
  /** Segundos entre ticks. */
  interval: number;
  /** Segundos hasta el próximo tick. */
  nextTick: number;
}

/** Semilla: daño fijo por tick que cura al lanzador. */
export interface ActiveSeededStatus extends ActiveStatusBase {
  kind: 'seeded';
  /** Daño fijo por tick, en PV. */
  damage: number;
  /** Segundos entre ticks. */
  interval: number;
  /** Segundos hasta el próximo tick. */
  nextTick: number;
  /** Fracción del daño real del tick que cura al lanzador. */
  healRatio: number;
}

/** Estados que reparten daño en el tiempo. */
export type ActiveDamageOverTimeStatus =
  | ActiveDamageStatus
  | ActiveSeededStatus;

/** Congelación: ralentiza el movimiento. */
export interface ActiveFrozenStatus extends ActiveStatusBase {
  kind: 'frozen';
  /** Multiplicador de velocidad: 0,55 = 45 % más lento. */
  multiplier: number;
}

/** Sueño: bloquea movimiento y habilidades hasta despertar. */
export interface ActiveAsleepStatus extends ActiveStatusBase {
  kind: 'asleep';
}

/** Parálisis: impide iniciar habilidades mientras dure. */
export interface ActiveParalyzedStatus extends ActiveStatusBase {
  kind: 'paralyzed';
}

/** Estado activo; se guarda como máximo uno por `kind`. */
export type ActiveStatus =
  | ActiveDamageOverTimeStatus
  | ActiveFrozenStatus
  | ActiveAsleepStatus
  | ActiveParalyzedStatus;

/** Aportación de un rival al daño recibido en la vida actual, para asistencias. */
export interface DamageContribution {
  /** Daño real aplicado a la vida del objetivo. */
  amount: number;
  /** Último instante en el que aportó daño. */
  at: number;
  /** XP de daño ya concedida por este rival en esta vida. */
  xp: number;
}

/**
 * Aportación de apoyo que un aliado hizo sobre otro jugador (curación o
 * revivir). Se guarda en el jugador ayudado para poder acreditar la asistencia
 * si este consigue una baja poco después.
 */
export interface SupportContribution {
  /** PV curados por el aliado dentro de la ventana reciente. */
  heal: number;
  /** Último instante en el que curó. */
  healAt: number;
  /** Veces que lo devolvió a la vida. */
  revives: number;
  /** Último instante en el que lo revivió. */
  reviveAt: number;
}

/** Bajas repetidas contra un mismo rival, para reducir la XP por farmeo. */
export interface KillFarmRecord {
  count: number;
  at: number;
}

export interface Projectile {
  owner: MatchPlayerState;
  def: ProjectileAbilityDef;
  x: number;
  z: number;
  vx: number;
  vz: number;
  traveled: number;
  /** Rivales extra que aún puede atravesar. */
  enemyPierce: number;
  /** Aliados extra que aún puede atravesar. */
  allyPierce: number;
  hit: Set<MatchPlayerState>;
  /**
   * Segundos que faltan para que el proyectil entre en vuelo. Solo lo usan las
   * salvas (`volley`): las balas posteriores esperan su turno sin moverse ni
   * colisionar. `undefined` o 0 significa que ya está activo.
   */
  delay?: number;
  /**
   * Desfase angular (radianes) de esta bala dentro del abanico de una salva.
   * Al arrancar se combina con el rumbo actual del casteo o del lanzador. Se
   * limpia en el mismo instante del disparo para que el proyectil no siga
   * girando después.
   */
  volleyAngle?: number;
  /**
   * Casteo que originó la salva. Su `dirX/dirZ` se actualiza cada tick mientras
   * `active.aim` lo permita, así que las balas diferidas disparan hacia donde
   * apunta el casteo en su tick, no hacia el rumbo inicial.
   */
  cast?: ActiveCast;
  /**
   * Visual del proyectil. Las balas de una salva que todavía esperan turno no
   * lo crean hasta que arrancan, para no apilar efectos en el origen.
   */
  visual: EffectHandle | null;
  /** Curación por impacto del lanzamiento; `undefined` si no la tiene. */
  healToken?: HealOnHitToken;
}

/** Fases del gancho; `startUp`/`active` los lleva el casteo. */
export type GrapplePhase =
  | 'travel'
  | 'anchor'
  | 'reel'
  | 'release'
  | 'retract';

/** Gancho activo: vuelo, anclaje, recogida y liberación. */
export interface ActiveGrapple {
  owner: MatchPlayerState;
  def: GrappleAbilityDef;
  phase: GrapplePhase;
  /** Tiempo total desde que salió el gancho. */
  elapsed: number;
  /** Tiempo dentro de la fase actual. */
  phaseTime: number;
  /** Posición actual del gancho. */
  x: number;
  z: number;
  dirX: number;
  dirZ: number;
  traveled: number;
  /** Punto de anclaje para `pull: 'self'` y para el visual. */
  anchorX: number;
  anchorZ: number;
  anchorKind: 'enemy' | 'ally' | 'wall' | null;
  /** Unidad enganchada, si la hay. */
  target: MatchPlayerState | null;
  visual: EffectHandle | null;
  /** Cuerda que une al lanzador con el gancho. */
  link: GrappleLinkHandle | null;
  healToken?: HealOnHitToken;
  /** El golpe de impacto ya se resolvió. */
  hit: boolean;
  /** Presupuesto de reel al anclar, para sincronizar el casteo. */
  reelBudget: number;
  /** El efecto de llegada ya se aplicó. */
  arrivalApplied: boolean;
}

export interface PendingMeleeHit {
  attacker: MatchPlayerState;
  target: MatchPlayerState;
  def: MeleeAbilityDef;
  healToken?: HealOnHitToken;
}

/**
 * Habilidad instantánea cuya ejecución se difiere al final del frame, después
 * de que todos los jugadores hayan tenido su turno. Así el daño, el stun y la
 * cancelación de una habilidad no dependen del orden de `matchPlayers`.
 */
export interface QueuedCast {
  player: MatchPlayerState;
  def: AbilityDef;
  targetX?: number;
  targetZ?: number;
  /**
   * Marca de área creada durante el `windup`. Se conserva hasta la ejecución
   * para que un área móvil pueda seguir moviéndola durante el efecto.
   */
  marker?: TelegraphHandle | null;
  /** Dirección horizontal fijada al empezar la preparación. */
  dirX?: number;
  dirZ?: number;
  /**
   * Casteo que originó el efecto. Si se cancela entre el encolado y la
   * resolución, el efecto se descarta en vez de ejecutarse igualmente.
   */
  activeCast: ActiveCast;
}

/**
 * Golpe de dash detectado durante el desplazamiento. El daño se aplica en la
 * fase común de resolución para que un dash no tumbe al rival antes de que
 * este haya podido actuar.
 */
export interface PendingInstantHit {
  attacker: MatchPlayerState;
  target: MatchPlayerState;
  def: DashAbilityDef;
  healToken?: HealOnHitToken;
  /** Tramo del dash que produjo el golpe (`ax/az` -> `bx/bz`). */
  ax: number;
  az: number;
  bx: number;
  bz: number;
  /** Dirección del dash: el barrido no se extiende hacia atrás. */
  dirX: number;
  dirZ: number;
  /** Radio efectivo del golpe (radio del dash + radio del jugador). */
  reach: number;
}

export interface PlayerDash {
  def: DashAbilityDef;
  elapsed: number;
  duration: number;
  dirX: number;
  dirZ: number;
  speed: number;
  /** Distancia total del dash, ya recortada por obstáculos al lanzarlo. */
  distance: number;
  /** Distancia recorrida; nunca supera `distance`. */
  traveled: number;
  trailTimer: number;
  hit: Set<MatchPlayerState>;
  /** Curación por impacto del lanzamiento; `undefined` si no la tiene. */
  healToken?: HealOnHitToken;
}

/**
 * Empuje en curso. No es un salto instantáneo: se consume poco a poco, con
 * una frenada constante, hasta recorrer `remaining`.
 */
export interface PlayerKnockback {
  /** Dirección normalizada del empuje. */
  dirX: number;
  dirZ: number;
  /** Distancia (u) que falta por recorrer. */
  remaining: number;
}

/**
 * Casteo en curso: desde que se pulsa la habilidad hasta que termina su
 * ventana activa. El plan de presentación fija qué clip se dibuja en cada
 * fase; el efecto se dispara una sola vez al llegar a `effectAt`.
 */
export interface ActiveCast {
  def: AbilityDef;
  slotIndex: number;
  /** Tiempo transcurrido desde el inicio del casteo. */
  elapsed: number;
  /** Plan de segmentos de animación y fases. */
  plan: CastPlan;
  /** Instante del efecto (`startup`). Lo usan bots y telegrafías. */
  effectAt: number;
  /** `true` cuando el efecto ya se encoló para resolverse en este frame. */
  fired: boolean;
  /** `true` si el casteo se interrumpió antes de resolver su efecto. */
  canceled: boolean;
  /**
   * Pose de impacto forzada para el render. Si un frame largo (`dt`) cruza el
   * impacto de golpe, se mantiene esta pose uno o dos frames para que no se
   * pierda visualmente. `null` si el plan no declara impacto.
   */
  forcedPose: CastImpact | null;
  /** Frames de render que quedan mostrando `forcedPose`. */
  forcedFrames: number;
  /**
   * Marca en el suelo de las habilidades de área; `null` en las demás. El aro
   * del equipo sobrevive al impacto y se autodestruye al terminar el efecto;
   * el relleno de carga solo dura el `startup`.
   */
  marker: TelegraphHandle | null;
  /**
   * Carril en el suelo de los haces. Sobrevive al disparo y se autodestruye
   * cuando termina el efecto del haz; `null` en las demás formas.
   */
  lane: TelegraphHandle | null;
  /** Aura tenue de la armadura de casteo; `null` si la habilidad no tiene. */
  armorFx: FxHandle | null;
  /**
   * Armadura de casteo restante. Empieza en el pozo de `interruption` y baja
   * con el daño de los golpes absorbidos; al llegar a 0 el casteo se rompe.
   */
  armorRemaining: number;
  /**
   * `true` si este casteo ocultó al lanzador (por ejemplo, `Excavar` bajo
   * tierra). Al terminar o cancelarse se vuelve a mostrar.
   */
  hiddenCaster: boolean;
  /**
   * `true` si este casteo hizo invulnerable al lanzador. Al terminar o
   * cancelarse se retira la invulnerabilidad.
   */
  invulnerableCaster: boolean;
  /** Centro del área o extremo del haz fijado al empezar el lanzamiento. */
  targetX: number;
  targetZ: number;
  /**
   * Centro inicial del área antes de aplicar `aoePrepareMovement`. Es la base que
   * recibe la función que mueve el aviso durante el `startup`.
   */
  originX: number;
  originZ: number;
  /** Dirección horizontal actual del lanzamiento (puede girar con `aim`). */
  dirX: number;
  dirZ: number;
  /**
   * Rumbo del lanzamiento al pulsar la habilidad. Es la referencia de
   * `maxAngle` para el giro de la preparación y de la fase activa.
   */
  aimBaseYaw: number;
  /**
   * Distancia desde el lanzador al extremo del haz o centro del área al
   * iniciar el casteo. Los haces la recalculan mientras el carril sigue al
   * lanzador; el resto de avisos la conserva al moverse.
   */
  reach: number;
}

/**
 * Colocación previa de un área: el primer toque solo muestra el aviso y el
 * segundo confirma el lanzamiento. Mientras existe, el stick derecho mueve
 * el aviso dentro del alcance máximo en vez de mover al lanzador.
 */
export interface AoeAimState {
  def: AoeAbilityDef;
  slotIndex: number;
  /** Marca del suelo que se mueve con el stick derecho. */
  marker: TelegraphHandle;
  /** Punto de colocación actual (centro del círculo o guía del cono). */
  x: number;
  z: number;
  /** Dirección desde el lanzador hasta el punto de colocación. */
  dirX: number;
  dirZ: number;
  /**
   * Desplazamiento deseado del punto respecto al lanzador. Se conserva al
   * moverse para no perder la distancia elegida; los colliders solo recortan
   * el punto efectivo (`x`/`z`) y el desplazamiento se restaura al despejarse.
   */
  offsetX: number;
  offsetZ: number;
  /** Alcance máximo de la habilidad, en unidades de mundo. */
  range: number;
}

/** Área persistente que aplica daño periódico mientras el rival siga dentro. */
export interface ActiveAoe {
  owner: MatchPlayerState;
  def: AoeAbilityDef;
  /**
   * Casteo que creó el área. Al interrumpirse se retira por completo: el área
   * deja de hacer ticks y su efecto 3D se retira.
   */
  cast?: ActiveCast;
  /** Handle del efecto 3D para poder retirarlo antes de que expire. */
  fx?: AoeFxHandle;
  /**
   * Colliders con los que el VFX recorta su máscara LOS. Se actualizan cada
   * paso para que una barrera que aparece o se mueve después del lanzamiento
   * también recorte el área.
   */
  fxColliders?: readonly Collider[];
  x: number;
  z: number;
  /** Radio del círculo o longitud del cono. */
  radius: number;
  /** Geometría del área persistente. */
  shape: AoeShape;
  /** Semiángulo del cono en radianes; 0 en los círculos. */
  halfAngle: number;
  elapsed: number;
  duration: number;
  tickInterval: number;
  /** Segundos restantes hasta el próximo golpe. */
  tickTimer: number;
  /** Índice del próximo golpe: 0 para el primer tick. */
  tick: number;
  /**
   * Estado de ticks por objetivo en `overtime-target`. La clave es el slot del
   * jugador; al salir del área se descarta y una reentrada empieza de cero.
   */
  targetTimers?: Map<
    number,
    {
      /** Segundos expuesto al área desde que entró. */
      elapsed: number;
      /** Segundos restantes hasta su próximo tick. */
      tickTimer: number;
      /** Índice de su próximo tick: 0 para el primero. */
      tick: number;
    }
  >;
  /**
   * Función opcional que recoloca el centro en cada frame durante la duración.
   * Solo existe en las áreas `overTime` que declaran `aoeMovement`.
   */
  movement?: AoeMovement<AoePlayer, AoeAbilityDef>;
  /** Centro donde apareció el área; base para `movement`. */
  originX: number;
  originZ: number;
  /** Dirección horizontal unitaria del lanzamiento. */
  dirX: number;
  dirZ: number;
  /**
   * Dirección del lanzamiento original. `aoeMovement` recibe siempre esta como
   * referencia para poder girar el cono de forma relativa.
   */
  originDirX: number;
  originDirZ: number;
  /**
   * Recoloca el aro del equipo y el efecto visual al mover el centro. En los
   * conos también recibe la dirección actual para rotarlos y, si hay colliders
   * delante, la longitud recortada del aviso.
   */
  moveVisual?: (
    x: number,
    z: number,
    dirX: number,
    dirZ: number,
    reach?: number
  ) => void;
  /** Curación por impacto del lanzamiento; `undefined` si no la tiene. */
  healToken?: HealOnHitToken;
  /**
   * Slots que ya cobraron el `+2` de la fórmula en este lanzamiento. El área lo
   * comparte entre ticks para que el término plano no se multiplique por el
   * número de golpes.
   */
  flatBonusApplied: Set<number>;
}

/**
 * Barrera de arco activa. `x/z` es el centro del círculo del que forma parte el
 * arco: el arco tiene radio `curvature` y su vértice queda a `range` del
 * lanzador en la dirección `dir`. Por tanto el centro se coloca
 * `curvature - range` por detrás del lanzador (si `curvature < range` queda
 * delante y el arco se curva alrededor de él).
 *
 * Bloquea las habilidades enemigas que lo cruzan y conserva `amount` de
 * resistencia.
 */
export interface ActiveShield {
  owner: MatchPlayerState;
  def: ShieldAbilityDef;
  /** Centro del círculo del arco. */
  x: number;
  z: number;
  /** Dirección del vértice del arco desde el centro (unitaria). */
  dirX: number;
  dirZ: number;
  /** Distancia desde el lanzador al vértice del arco. */
  range: number;
  /** Radio de curvatura: el que tendría el arco si fuese un círculo completo. */
  curvature: number;
  /** Semiángulo del arco en radianes. */
  halfAngle: number;
  /** Grosor del muro, usado como radio de los colliders. */
  thickness: number;
  /** Resistencia restante. Al llegar a 0 la barrera se rompe. */
  amount: number;
  /** Resistencia inicial, para dibujar el borde superior como barra de vida. */
  maxAmount: number;
  elapsed: number;
  duration: number;
  /** El arco acompaña al lanzador y gira con él. */
  followCaster: boolean;
  fx: BarrierFxHandle | null;
  /** Caché de colliders; se invalida al mover o girar el arco. */
  colliders?: Collider[];
  colliderKey?: string;
}

export interface MatchPlayerState extends MatchPlayerConfig {
  types: string[];
  /**
   * Radio de impacto contra habilidades (hurtbox). Puede diferir del radio de
   * movimiento, que sigue siendo `CONFIG.player.radius` para todos.
   */
  hitRadius: number;
  maxSpeed: number;
  x: number;
  z: number;
  facing: number;
  /**
   * Dirección de apuntado del stick derecho, en radianes. `null` cuando el
   * stick está centrado: los ataques usan entonces `facing`.
   */
  aimYaw: number | null;
  /**
   * Yaw de la cámara de este jugador, copiado desde su `PlayerView` en cada
   * paso. La simulación lo usa para convertir la entrada en movimiento
   * relativo sin conocer `CameraRig`.
   */
  cameraYaw: number;
  vx: number;
  vz: number;
  submerge: number;
  animation: BaseAnimation;
  playback: number;
  /**
   * `true` mientras una habilidad lo oculta del render y de la vista de los
   * equipos (por ejemplo, `Excavar` durante la preparación).
   */
  hidden: boolean;
  terrain: TerrainId;
  terrainMultiplier: number;
  terrainSpeedReason: TerrainSpeedReason;
  visionRange: number;
  /** Multiplicador de visión de la dificultad del bot (1 para humanos). */
  visionFactor: number;
  concealment: Concealment;
  /** Color representativo del Pokémon (`accent` del manifiesto). */
  accent: [number, number, number];
  /** Nº de rivales vivos que te ven ahora mismo (se recalcula cada frame). */
  enemiesSeeing: number;

  /** Punto de reaparición del equipo. */
  spawn: { x: number; z: number };
  /** Stats finales a nivel 50 (HP, ataque, defensa...). */
  combat: CombatStats;
  hp: number;
  maxHp: number;
  /** Fracción de daño reducida por Protección (0-1). */
  damageReduction: number;
  /** Multiplicador de velocidad normal mientras Protección está activa. */
  shieldSpeedMultiplier: number;
  /** Segundos restantes de Protección. */
  damageReductionTimer: number;
  /** VFX del escudo de Protección, para retirarlo si el jugador muere. */
  shieldFx: FxHandle | null;
  /** Segundos seguidos oculto para Regeneración. */
  hiddenTimer: number;
  /** Gracia antes de resetear el contador al perder visibilidad. */
  regenGraceTimer: number;
  /** Acumulador de PV fraccionarios para Regeneración. */
  regenAccumulator: number;
  /** `true` cuando Regeneración está curando en este frame. */
  regenerating: boolean;
  alive: boolean;
  /** Segundos restantes hasta reaparecer. */
  respawnTimer: number;
  /** Segundos restantes de invulnerabilidad tras reaparecer. */
  invulnerableTimer: number;
  /** Bloqueo breve que impide moverse y atacar tras recibir un golpe. */
  stunTimer: number;
  /** Tiempo restante de la animación de daño. */
  hurtTimer: number;
  /**
   * Clip visual exacto del segmento de casteo actual. `null` deja que el
   * billboard resuelva el clip por `animation`.
   */
  castClip: AbilityClip | null;
  /** Tiempo (s) dentro del clip visual durante un montaje. */
  castClipTime: number | null;
  /** Desplazamiento activo (dash) o `null` si no se está desplazando. */
  dash: PlayerDash | null;
  /** Empuje activo o `null`. Se avanza un tramo por paso, no de golpe. */
  knockback: PlayerKnockback | null;
  /** Un grapple está moviendo a este jugador y bloquea su movimiento normal. */
  grapplePinned: boolean;
  /** Casteo en curso o `null`. */
  activeCast: ActiveCast | null;
  /** Colocación de área pendiente de confirmar o `null`. */
  aoeAim: AoeAimState | null;
  /** Tiempo que el cuerpo sigue visible tras un KO. */
  deathFade: number;
  kills: number;
  deaths: number;
  /** Asistencias confirmadas en toda la partida. */
  assists: number;
  /** Daño real infligido a rivales (sin contar el exceso sobre la vida restante). */
  damageDealt: number;
  /** Daño real recibido de rivales y autodaño. */
  damageTaken: number;
  /** PV reales curados por habilidades propias y Regeneración. */
  abilityHealing: number;
  /** PV reales curados por objetos recogibles (pociones). */
  pickupHealing: number;
  /** XP acumulada de la partida. Solo decorativa: no altera el combate. */
  xp: number;
  /** Desglose de la XP por fuente, para el HUD y el marcador final. */
  xpBreakdown: XpBreakdown;
  /** Últimos eventos de XP, el más reciente primero (máximo 3). */
  xpFeed: XpFeedEntry[];
  /** Bajas seguidas sin morir; alimenta el shutdown y el multiplicador. */
  killStreak: number;
  /** Instantes de las últimas bajas, para detectar multibajas. */
  recentKills: number[];
  /** Daño real de cada rival en la vida actual, para repartir asistencias. */
  damageContributors: Map<number, DamageContribution>;
  /** Último instante en que cada rival le aplicó una ralentización. */
  slowContributors: Map<number, number>;
  /** Curación y revividas que cada aliado le ha dado recientemente. */
  supportContributors: Map<number, SupportContribution>;
  /** Bajas repetidas contra cada víctima, para el XP decreciente. */
  killFarm: Map<number, KillFarmRecord>;
  /** Segundos vivos acumulados para la XP de participación. */
  participationTimer: number;
  /** XP de participación ya concedida (tope por partida). */
  participationAwarded: number;
  /** Último instante con una acción de combate (daño, curación, KO u objeto). */
  lastActionAt: number;
  /** Enfriamiento restante hasta la siguiente carga de cada habilidad, en segundos. */
  cooldowns: number[];
  /**
   * Cargas disponibles de cada habilidad. Con cargas > 0 la habilidad se puede
   * usar; cada uso consume una y el cooldown recupera una hasta el máximo.
   */
  charges: number[];
  /**
   * Cooldown total del último lanzamiento de cada habilidad. Puede superar el
   * base si la habilidad acumuló la rampa de repetición; el HUD lo usa para
   * que la barra no se llene antes de tiempo.
   */
  cooldownTotals: number[];
  /** Id de la última habilidad con rampa de repetición. */
  repeatAbilityId: string | null;
  /** Repeticiones consecutivas de `repeatAbilityId`. */
  repeatAbilityCount: number;
  /** Instante de la última repetición, para la ventana de reinicio. */
  repeatAbilityAt: number;
  buffs: ActiveBuff[];
  /** Estados activos, como máximo uno por `kind`. */
  statuses: ActiveStatus[];
  /**
   * Multiplicador de velocidad de la ralentización dominante (1 = normal). Se
   * recalcula a partir de las congelaciones activas; no se asigna a mano.
   */
  slowMultiplier: number;
  /**
   * Ids de las cuatro habilidades del Pokémon y, al final, el instinto común.
   * `null` deja un hueco vacío.
   */
  abilityIds: (string | null)[];
  /**
   * Pasivas que resuelve la simulación para este jugador. Hoy sale del
   * instinto común pasivo; la lista permite añadir pasivas de especie sin
   * tocar los sistemas que las disparan.
   */
  passiveIds: PassiveId[];
}

/**
 * Dirección a la que sale un ataque: el stick derecho mientras está desviado o,
 * si no, la mirada del cuerpo. Los bots nunca desvían el stick, así que siguen
 * apuntando con `facing`.
 */
export function attackYaw(player: MatchPlayerState): number {
  return player.aimYaw ?? player.facing;
}
