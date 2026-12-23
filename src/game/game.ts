import * as pc from 'playcanvas';
import {
  ABILITY_DEFS,
  abilityMaxCharges,
  abilityTotalTime,
  type AbilityDef,
  type AoeAbilityDef,
  type BuffStat,
  type SelfAbilityDef
} from './abilities';
import {
  abilityArmor,
  abilityArmorWindow,
  abilityHalfAngle,
  abilityHasFrozen,
  abilityHealOnHit,
  abilityPower,
  abilityRadius,
  abilityRange,
  abilityShield,
  abilityStatuses,
  abilityTargetsAllies,
  aoeCastRange,
  aoeCirclesOf,
  aoeDuration,
  aoeRadius,
  aoeShapeOf,
  grappleAnchorSupport,
  grappleTotalTime
} from './abilityRuntime';
import {
  ABILITY_EXECUTORS,
  type AbilityExecutorDeps
} from './abilityExecutors';
import {
  assistAimDirectionByPriority,
  type AimAssistTarget
} from './aimAssist';
import { isAimAssistEnabled } from './aimAssistSettings';
import type { AoeFallenAlly } from './aoeEffect';
import { spawnGroupedAoeTelegraph } from './aoeGroupFx';
import {
  clearMatch as clearMatchSession,
  endMatch as endMatchSession,
  evolvePlayer as evolvePlayerSession,
  hexToRgb,
  startMatch as startMatchSession,
  type ActorPrewarmTask,
  type MatchSessionHost,
  type PendingPopup
} from './app/matchSession';
import { applyMap as applyMapRuntime, type MapRuntimeHost } from './app/mapRuntime';
import { WarmUp, type WarmUpHost } from './app/warmup';
import { createGameApp } from './appBootstrap';
import { CastDebugOverlay } from './castDebug';
import { buildCastPlan } from './castPlan';
import {
  configureAudio,
  disposeAudio,
  pauseMatchMusic,
  playAbilityCast,
  playAbilityImpact,
  playArmorBlock,
  resumeMatchMusic,
  stopMatchMusic
} from './audio';
import { BotController } from './bot';
import type { BotDirector } from './ai/director/BotDirector';
import type { MutableBotWorldView } from './ai/types';
import { BotNavGrid } from './botNav';
import { CameraRig } from './camera';
import {
  atmosphereFogFar,
  atmosphereState,
  atmosphereVisionMultiplier,
  type AtmosphereId,
  type AtmosphereState
} from './atmosphere';
import {
  closestPointOnColliderInto,
  closestPointOnSegment,
  pointSegmentDistance,
  raycastColliderDistance,
  segmentBlockedByColliders
} from './combat';
import { CombatFx } from './combatFx';
import type { AoeSightSource, TelegraphHandle, TelegraphOwner } from './core/ports/fx';
import type { PokemonType } from './core/typeChart';
import {
  assistXpFor,
  collectKillAssists,
  type AssistCredit
} from './core/match/assists';
import { CONFIG } from './config';
import {
  DamageNumbers,
  type DamageNumberOptions,
  type DamageNumberView
} from './damageNumbers';
import { DeathMarker } from './deathMarker';
import { CAST_EFFECTS } from './effects';
import { FogMask, FogView, createFogMesh, type SightOccluder } from './fog';
import { DynamicResolution } from './render/dynamicResolution';
import { buildMatchStats } from './render/matchStats';
import { VisionView } from './render/visionView';
import {
  stepActiveAoes,
  stepPendingAoeEnds,
  type PendingAoeEnd
} from './sim/aoes';
import {
  applyCastPresentation,
  armHitFrame,
  stepActiveCast as stepActiveCastSystem
} from './sim/cast';
import {
  createRuntimeHosts,
  type RuntimeHosts,
  type RuntimeState
} from './app/runtimeHosts';
import {
  emitAoeEvent as emitAoeEventSystem,
  resolveAoeHit as resolveAoeHitSystem,
  tickAoeTargets as tickAoeTargetsSystem
} from './sim/aoeResolution';
import {
  resolveAbility as resolveAbilitySystem
} from './sim/abilityResolve';
import { stepAtmosphere } from './sim/atmosphere';
import {
  applyAbilityDamage as applyAbilityDamageSystem,
  stepStatuses as stepStatusesSystem
} from './sim/damage';
import { stepDash as stepDashSystem } from './sim/dash';
import { startKnockback } from './sim/knockback';
import { knockOut as knockOutSystem } from './sim/knockout';
import { clampAoeAimPoint, placeAoeAimOffset } from './sim/aoeAim';
import { stepInstantHits, stepMeleeHits } from './sim/hits';
import { stepPlayer as stepPlayerSystem } from './sim/player';
import { stepProjectiles } from './sim/projectiles';
import { stepGrapples } from './sim/grapple';
import {
  breakShield,
  damageShield,
  shieldBlocksAttacker,
  shieldColliders,
  shieldHitAlongRay,
  shieldHitAlongSegment,
  stepActiveShields,
  type ShieldHit
} from './sim/shields';
import {
  observerSeesActor,
  observerSeesPoint,
  refreshCombatVisibility as refreshVisibility,
  teamSeesPickupPoint,
  teamSeesPoint
} from './sim/visibility';
import { VisibilityCadence } from './sim/visibilityCadence';
import {
  breakRegen,
  firePassiveTriggers as firePassiveTriggersSystem,
  stepPassives
} from './sim/passives';
import { hasStatus, stepParticipation } from './sim/status';
import { syncMatchView, type MatchViewSync } from './render/matchView';
import { updatePlayerCamera } from './render/playerCamera';
import type { PlayerView } from './render/playerView';
import { TeamOutline } from './render/teamOutline';
import { buildBotHazards, createBotHazardBuffer } from './ai/hazards';
import { HealthBarOverlay } from './healthBarOverlay';
import {
  IDLE_INPUT,
  Input,
  type DeviceInputSnapshot,
  type InputDeviceInfo,
  type InputFrame,
  type MenuAction
} from './input';
import { HumanInputBuffer } from './inputBuffer';
import type { PickupSpawn } from './items';
import { loadMap, loadMapIndex, type MapIndexEntry } from './map';
import type {
  ActiveAoe,
  ActiveCast,
  ActiveGrapple,
  ActiveShield,
  AoeAimState,
  HealOnHitToken,
  MatchPlayerState,
  PendingInstantHit,
  PendingMeleeHit,
  Projectile,
  QueuedCast,
  SupportContribution
} from './matchState';
import { attackYaw } from './matchState';
import {
  DEFAULT_TIME_LIMIT_SECONDS,
  matchXpPacing,
  modeScoreTarget,
  normalizeModeSettings,
  type GameModeId,
  type GameModeRuntime,
  type MatchOutcome,
  type ModeContext,
  type ModeSettings,
  type ModeXpAward,
  type ObjectiveZone
} from './modes';
import { PickupField, type PickupHandlers } from './pickups';
import {
  disposeItemModels,
  loadItemModels,
  type ItemModelSet
} from './itemModels';
import {
  PICKUP_AVAILABLE,
  PICKUP_UNKNOWN,
  PICKUP_USED,
  createPickupKnowledge,
  pickupId,
  type PickupKnowledge
} from './pickupKnowledge';
import {
  TEAM_INFO,
  TEAM_ORDER,
  createTeamRecord,
  facingToCenter,
  type MatchEndResult,
  type MatchPlayerConfig,
  type PokemonSkin,
  type KillFeedEntry,
  type PlayerMatchStats
} from './multiplayer';
import { maxHitRadius } from './roster';
import { rumbleOnDamage } from './rumble';
import {
  actorBodyTop,
  disposeActorAsset,
  loadActorAsset,
  type ActorAsset
} from './actorAsset';
import { disposeModelAsset, resolveAbilityModelClip } from './model';
import { clearGroundCanvasCache } from './textures';
import {
  XP_FEED_SOURCES,
  XP_REWARDS,
  XP_RULES,
  levelFromXp,
  xpStatus,
  type XpFeedEntry,
  type XpPacing,
  type XpSource
} from './xp';
import { evolutionLevelReached, evolutionTargetId } from './core/evolution';
import {
  ACTIVE_TEAMS,
  getActiveMap,
  resolveDeepWaterInto,
  resolveTeamTerrainInto,
  terrainAt,
  type Point2,
  type Team
} from './terrain';
import { terrainSpeedEffect } from './terrainSpeed';
import { canCrossDeepWater } from './terrainTraversal';
import {
  hasPokemonModel,
  hasRareModel,
  type PokemonModelVariant
} from './modelCatalog';
import type { LoadingProgress, PokemonEntry, PokemonManifest } from './types';
import { terrainConcealment } from './vision';
import type { Collider, World } from './world';

export interface GameCallbacks {
  onReady(manifest: PokemonManifest, maps: MapIndexEntry[], activeMapId: string): void;
  onProgress(progress: LoadingProgress): void;
  onError(message: string): void;
  onDevicesChanged(devices: InputDeviceInfo[]): void;
  onMenuInput(event: { deviceId: string; action: MenuAction }): void;
  onPauseRequest(): void;
  onMatchStats(stats: PlayerMatchStats[]): void;
  onMatchEnd(result: MatchEndResult): void;
  /** Segundos restantes de la cuenta atrás inicial; `null` al terminar. */
  onCountdown(remaining: number | null): void;
  /** Clima de la partida; `null` al volver al menú o terminar. */
  onAtmosphere(state: AtmosphereState | null): void;
}

export interface GameOptions {
  /** Mapa que se carga al montar `/play`. */
  mapId?: string;
  /** Manifiesto ya descargado por la sesión, para no pedirlo dos veces. */
  manifest?: PokemonManifest;
  /**
   * Especies que jugarán la partida. Solo se cargan sus retratos y modelos GLB:
   * el resto del manifiesto se queda como datos ligeros para el roster y el HUD.
   * Si no se indica, se cargan todas (comportamiento anterior).
   */
  pokemonIds?: readonly string[];
  /**
   * Modelos concretos (especie + skin) que necesita la partida. Permite cargar
   * el GLB shiny solo para quien lo eligió; si falta, se cargan las skins
   * normales de `pokemonIds`.
   */
  modelVariants?: readonly PokemonModelVariant[];
  /**
   * Jugadores humanos (vistas) de la partida. Cada uno recibe su viewport, así
   * que con muchos jugadores el cuerpo ocupa menos píxeles. Si falta, se asume
   * una vista.
   */
  humanViews?: number;
  /** KOs de equipo para el deathmatch; se conserva como atajo compatible. */
  koTarget?: number;
  /** Modo de juego activo; por defecto, deathmatch por equipos. */
  modeId?: GameModeId;
  /** Ajustes específicos del modo elegido en el lobby. */
  modeSettings?: Readonly<ModeSettings>;
  /** Tiempo máximo de partida en segundos; `0` desactiva el límite. */
  timeLimitSeconds?: number;
  /**
   * Si es `true`, cada partida sortea un clima; si es `false` o falta, todas
   * las partidas se juegan en despejado.
   */
  atmosphereEnabled?: boolean;
  /**
   * Canvas 2D para las barras de vida. Lo aporta la pantalla de juego para
   * quedar encima del canvas WebGL y debajo del HUD.
   */
  overlayCanvas?: HTMLCanvasElement | null;
}

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

/**
 * Número de daño con valores neutros. Solo se llama cuando el pool está vacío;
 * `enqueuePopup` reescribe todos los campos antes de publicarlo.
 */
function createPendingPopup(target: MatchPlayerState): PendingPopup {
  return {
    target,
    source: null,
    amount: 0,
    effectiveness: 1,
    heal: false,
    lethal: false,
    dotType: null
  };
}

/** Tipos vacíos: la ocultación de un punto usa solo el terreno, sin especie. */
const NO_TYPES: readonly string[] = [];

/** Segundos que cada KO permanece en el feed antes de desaparecer. */
const KILL_FEED_TTL_SECONDS = 6;
/** Tope de entradas del feed; al llenarse se descarta la más antigua. */
const KILL_FEED_MAX_ENTRIES = 4;
/** La feed de XP caduca igual que la de KOs. */
const XP_FEED_TTL_SECONDS = KILL_FEED_TTL_SECONDS;
/**
 * Duración de la marca de colocación. No es el windup: el aviso debe durar
 * mientras el jugador decide. Al confirmar se sustituye por la marca real del
 * casteo, que sí muestra el relleno de carga.
 */
const AOE_AIM_MARKER_SECONDS = 3600;
/** Entradas visibles de la feed personal de XP. */
const XP_FEED_MAX_ENTRIES = 3;
/** Tiempo que se mantiene el cartel de salida después de la cuenta atrás. */
const MATCH_COUNTDOWN_GO_SECONDS = 0.8;
/**
 * Frecuencia de las estadísticas periódicas del HUD. Los eventos discretos
 * (daño, KO, reaparición) siguen emitiendo al momento; este temporizador solo
 * refresca timers y cooldowns, que se pintan con precisión de 0,1 s.
 */
const MATCH_STATS_INTERVAL_SECONDS = 0.5;
/** Altura del decal de KO sobre el suelo. */
const DEATH_MARKER_GROUND_Y = 0.06;
/** Separación de la marca sobre la superficie cuando el KO ocurre en el agua. */
const DEATH_MARKER_WATER_LIFT = 0.02;
/** Color neutro de la zona de control cuando no la domina ningún equipo. */
const OBJECTIVE_NEUTRAL_COLOR: readonly [number, number, number] = [150, 158, 170];

/**
 * Entrada reutilizable de la caché de visibilidad de FX. Se compara por valor
 * (sin claves string) y conserva su propio array de capas, que los consumidores
 * copian al aplicarlo a un efecto.
 */
interface FxLayerEntry {
  x: number;
  z: number;
  /** Bit 0: ignora la ocultación del terreno. Bit 1: oculta a aliados. */
  flags: number;
  ownerTeam: Team | null;
  ownerSlot: number;
  layers: number[];
}

/** `MatchViewSync` sin `readonly`: se reescribe una vez por render. */
type MutableMatchViewSync = {
  -readonly [K in keyof MatchViewSync]: MatchViewSync[K];
};

/**
 * Paso fijo de la simulación autoritativa: 60 Hz, el mismo tick que los
 * tiempos de gameplay. El render puede ir a otra frecuencia; la presentación se actualiza
 * una vez por render con su `dt` real.
 */
const FIXED_STEP = 1 / 60;
/**
 * Tope de pasos por render. Recuperar todo el tiempo perdido en un solo render
 * encadenaba simulaciones y el siguiente render llegaba aún más tarde: con 4 el
 * acumulador entraba en espiral. Dos pasos cubren caídas hasta 30 fps; por
 * debajo se pierde tiempo de simulación a cambio de no bloquear el frame.
 */
const MAX_FIXED_STEPS = 2;

/**
 * Presupuesto por render para crear números de daño. Componer un número cuesta
 * poco, pero varios impactos en el mismo frame se notaban en el p99. Los que no
 * caben salen en el render siguiente, no se pierden.
 */
const POPUP_RENDER_BUDGET_MS = 2;
/** Cola máxima de números pendientes; si se desborda se descarta el más viejo. */
const MAX_PENDING_POPUPS = 24;

/**
 * Entradas de la caché de visibilidad de FX por paso. Varios efectos de una
 * misma habilidad comparten ancla y se resuelven una sola vez; 64 huecos cubren
 * de sobra los efectos simultáneos de una refriega sin asignar nada.
 */
const FX_VISIBILITY_CACHE_ENTRIES = 64;

/**
 * Especies cuyas hojas se decodifican y componen a la vez durante la carga.
 * Cada una mantiene hasta 4 hojas base en memoria hasta que se componen, así
 * que el paralelismo total de la partida no debe escalar con el roster.
 */
const MODEL_ASSET_CONCURRENCY = 2;

/**
 * Área instantánea cuyo `onEnd` se retrasa hasta agotar su duración visual.
 * Las áreas `overTime` no lo necesitan: su final coincide con su retirada.
 */
/**
 * Orquestador del motor. React nunca toca la escena: pide empezar/terminar una
 * partida y recibe eventos de entrada y telemetría por callbacks.
 *
 * Multijugador local:
 * - 1-8 jugadores, un teclado y varios mandos.
 * - Dos equipos con base propia.
 * - Una cámara por jugador y una copia de cada actor por viewport: cada vista
 *   tiene su propia capa de render y su propia visibilidad de niebla, así que
 *   un actor no puede compartirse entre pantallas.
 */
export class Game {
  private readonly callbacks: GameCallbacks;
  private readonly options: GameOptions;
  private readonly app: pc.AppBase;
  private readonly input: Input;

  /**
   * El mundo y la cámara de menú se crean en `init`, después de cargar el JSON
   * del mapa, y se reconstruyen al cambiar de mapa.
   */
  private world!: World;
  private menuCamera!: CameraRig;
  /** Punto al que orbita la cámara de menú (el `spawn` del mundo visible). */
  private menuFocus = { x: 0, z: 0 };
  private mapIndex: MapIndexEntry[] = [];
  private activeMapId = '';
  /**
   * Identificador de la carga de mapa en curso. Si el jugador cambia de mapa
   * mientras se pinta el anterior, el resultado viejo se descarta.
   */
  private mapLoadToken = 0;
  /** Último porcentaje de carga emitido, en una escala única de 0 a 100. */
  private loadPercent = 0;
  private loadLabel = '';
  /** Clima de la partida; se sortea en `startMatch`. */
  private atmosphere: AtmosphereId = 'clear';
  /** Factor de visión del clima, cacheado para no recalcularlo por observador. */
  private atmosphereVision = 1;
  /** Acumulador del daño residual (arena, granizo). */
  private atmosphereTick = 0;

  private readonly baseCameraLayers: number[];
  /** Capa del mundo: respaldo de los FX fuera de partida. */
  private readonly worldLayerId: number;

  /** Caché de actores, una entrada por especie y skin (`id` o `id:rare`). */
  private readonly assets = new Map<string, ActorAsset>();

  /** Modelo y retrato de una especie; cae a la otra skin si falta. */
  private assetFor(
    pokemonId: string,
    skin: PokemonSkin = 'normal'
  ): ActorAsset | undefined {
    if (skin === 'rare') {
      return this.assets.get(`${pokemonId}:rare`) ?? this.assets.get(pokemonId);
    }
    return this.assets.get(pokemonId) ?? this.assets.get(`${pokemonId}:rare`);
  }
  /** Modelo 3D de los objetos recogibles, cargado una vez por partida. */
  private itemModels: ItemModelSet | null = null;
  /** Objetos del mapa activo; se reconstruyen al cambiar de mapa. */
  private pickups: PickupField | null = null;
  /** Objetos que superaron la validación de posición y se ofrecen a los bots. */
  private pickupSpawns: readonly PickupSpawn[] = [];
  private readonly pickupHandlers: PickupHandlers = {
    pokemonFor: (player) =>
      this.assetFor(player.pokemonId)?.entry ?? null,
    heal: (player, amount) => {
      if (!player.alive) return 0;
      const before = player.hp;
      player.hp = Math.min(player.maxHp, player.hp + amount);
      const healed = player.hp - before;
      player.pickupHealing += healed;
      if (healed > 0) {
        this.awardXp(player, 'healing', healed * XP_REWARDS.healingPerHp);
      }
      return healed;
    },
    showHeal: (player, amount) => this.showHealPopup(player, amount, player),
    onCollected: (player, definition) => {
      this.combatFx.spawnBuff(player.x, player.z, hexToRgb(definition.color), 1.05);
      this.awardXp(player, 'pickup', XP_REWARDS.pickup);
    },
    canReach: (player, spawn) => {
      const colliders = this.world.colliders;
      // Los objetos no se recogen a través de muros, rocas ni árboles.
      if (segmentBlockedByColliders(player.x, player.z, spawn.x, spawn.z, colliders)) {
        return false;
      }
      // La niebla también cuenta: un objeto fuera de la visión del equipo no se
      // consume. La visibilidad se resuelve con la misma geometría que los
      // actores (círculos de visión y línea de visión), sin leer la máscara.
      return teamSeesPoint(
        this.matchPlayers,
        player.team,
        spawn.x,
        spawn.z,
        0,
        colliders,
        this.atmosphereVision
      );
    }
  };

  private matchPlayers: MatchPlayerState[] = [];
  /**
   * Vistas locales (cámaras/paneles). Los bots juegan en `matchPlayers` pero no
   * consumen una vista: así un humano contra tres bots no parte la pantalla en
   * cuatro ni renderiza el mundo cuatro veces.
   */
  private views: MatchPlayerState[] = [];
  /**
   * Tareas de calentamiento de las animaciones, ordenadas para que todos los
   * cuerpos aparezcan antes de crear los clips secundarios.
   */
  private prewarmTasks: ActorPrewarmTask[] = [];
  private prewarmIndex = 0;
  /** Precargas de carga y congelación de la cuenta atrás (ver `app/warmup`). */
  private readonly warmUp: WarmUp;
  /** Diagnóstico (Ctrl+Alt+…): oculta capas para localizar artefactos. */
  private debugHideActors = false;
  private debugHideBars = false;
  /** Números de daño que aún no se han dibujado (ver `flushPendingPopups`). */
  private pendingPopups: PendingPopup[] = [];
  /** Objetos ya dibujados que se reutilizan al encolar el siguiente número. */
  private readonly popupPool: PendingPopup[] = [];
  private bots = new Map<number, BotController>();
  /** Rejilla compartida por los bots; también gestiona su presupuesto por frame. */
  private botNav: BotNavGrid | null = null;
  /** Director LLM opcional; lo crea y lo destruye el ciclo de partida. */
  private botDirector: BotDirector | null = null;
  private viewLayers: pc.Layer[] = [];
  /**
   * Capa de números flotantes por viewport. Va después de `viewLayers` en la
   * composición para que daño y curación queden siempre por encima de la
   * niebla y del resto de transparencias.
   */
  private viewDamageLayers: pc.Layer[] = [];
  /** Contorno de equipo por viewport; se recrea con cada partida. */
  private viewOutlines: TeamOutline[] = [];
  /** Barras de vida en una capa 2D, compartidas por todos los viewports. */
  private readonly healthBars: HealthBarOverlay;
  /** Escala de resolución interna según el FPS (no afecta a la simulación). */
  private readonly dynamicResolution: DynamicResolution;
  /** Cielo propio de cada vista, pegado a su cámara para el recorte lejano. */
  private readonly viewSkyLayers: pc.Layer[] = [];
  private readonly viewSkies = new Map<CameraRig, pc.Entity>();
  /** Marca de KO en el suelo, una copia por vista. Solo la ve su equipo. */
  private deathMarkers = new Map<number, Array<DeathMarker | null>>();
  /**
   * Jugadores por slot. El bucle de marcas de KO y otras consultas puntuales lo
   * usan para no recorrer `matchPlayers` con un `find` por marca y por vista.
   */
  private readonly playerBySlot = new Map<number, MatchPlayerState>();
  /**
   * Sidecar de presentación por jugador. La simulación nunca lee estos datos;
   * solo `MatchView` los sincroniza con cámaras, copias y barras.
   */
  private readonly playerViews = new Map<MatchPlayerState, PlayerView>();
  private viewOf(player: MatchPlayerState): PlayerView {
    const view = this.playerViews.get(player);
    if (!view) {
      throw new Error(`No hay vista de render para la plaza ${player.slot}`);
    }
    return view;
  }
  /** Proyectiles activos de todas las vistas. */
  private projectiles: Projectile[] = [];
  /** Áreas persistentes con daño periódico. */
  private activeAoes: ActiveAoe[] = [];
  /** Barreras de arco activas. No forman parte de los colliders del mundo. */
  private activeShields: ActiveShield[] = [];
  /** Ganchos activos: vuelo, anclaje, recogida y liberación. */
  private grapples: ActiveGrapple[] = [];
  /**
   * Caché por jugador de `world.colliders + barreras enemigas`. Las sondas de
   * VFX (`changedAoeSight`) consultan la fuente en cada frame; sin caché, cada
   * cono reconstruía y copiaba el array completo aunque las barreras no se
   * moviesen. Se invalida cuando cambia la referencia de los colliders de una
   * barrera (movimiento, alta o baja).
   */
  private readonly sightColliderCache = new Map<
    MatchPlayerState,
    {
      readonly shields: readonly (readonly Collider[])[];
      readonly value: readonly Collider[];
    }
  >();
  /** `onEnd` pendientes de áreas instantáneas. */
  private pendingAoeEnds: PendingAoeEnd[] = [];
  /** Golpes melee del frame actual, resueltos después de mover a todos. */
  private pendingMeleeHits: PendingMeleeHit[] = [];
  /** Buffer de relevo de `pendingMeleeHits` para no asignar un array por golpe. */
  private pendingMeleeHitsSpare: PendingMeleeHit[] = [];
  /** Habilidades instantáneas que esperan al final del frame para ejecutarse. */
  private queuedCasts: QueuedCast[] = [];
  /** Buffer de relevo de `queuedCasts`; ver `resolveQueuedCasts`. */
  private queuedCastsSpare: QueuedCast[] = [];
  /** Golpes de dash detectados al moverse, resueltos con el resto del frame. */
  private pendingInstantHits: PendingInstantHit[] = [];
  /** Buffer de relevo de `pendingInstantHits`; ver `takeInstantHits`. */
  private pendingInstantHitsSpare: PendingInstantHit[] = [];
  /** Marcador de la partida; gana el primero que lleve al objetivo del modo. */
  private teamScores: Record<Team, number> = createTeamRecord(() => 0);
  /** Modo elegido en el lobby. */
  private readonly gameModeId: GameModeId;
  /** Ajustes validados del modo. */
  private readonly modeSettings: ModeSettings;
  /** Tiempo máximo de partida; `0` desactiva el cierre por tiempo. */
  private readonly timeLimitSeconds: number;
  /**
   * Ritmo de la curva de XP de esta partida. La duración y el modo ajustan
   * cuánta XP pide cada nivel; la XP concedida no cambia.
   */
  private readonly xpPacing: XpPacing;
  /** Runtime del modo activo: decide victoria, HUD y objetivo de bots. */
  private gameMode: GameModeRuntime | null = null;
  /** Meta del marcador del modo (KOs o puntos), para la IA adaptativa. */
  private readonly scoreGoal: number | null;
  /**
   * Contexto reutilizado por los modos. Se reescribe antes de cada consulta y
   * los modos solo lo leen durante la llamada, así que no hace falta uno nuevo
   * por paso.
   */
  private readonly modeCtx: ModeContext = {
    elapsed: 0,
    timeLimitSeconds: 0,
    scores: this.teamScores,
    players: this.matchPlayers,
    objective: null
  };
  /** Evento de tick reutilizado: el modo lo consume en la propia llamada. */
  private readonly tickEvent: { type: 'tick'; dt: number } = {
    type: 'tick',
    dt: 0
  };
  /** Zona que disputan los modos de control, resuelta al empezar la partida. */
  private objectiveZone: ObjectiveZone | null = null;
  /** Aro de la zona de control; solo existe durante una partida de KOTH. */
  private objectiveMarker: TelegraphHandle | null = null;
  /** Último equipo dueño del aro, para recolorearlo solo cuando cambia. */
  private objectiveMarkerTeam: Team | null | undefined = undefined;
  /** El lobby decide si cada partida sortea clima o se juega en despejado. */
  private readonly atmosphereEnabled: boolean;
  /** Últimos KOs globales; cada vista pinta su propio feed con esta lista. */
  private killFeed: KillFeedEntry[] = [];
  private killFeedSeq = 0;
  /** Secuencia de la feed personal de XP; se reinicia con cada partida. */
  private xpFeedSeq = 0;
  /** Tiempo de simulación de la partida, usado para caducar el feed. */
  private matchElapsed = 0;
  private matchOver = false;
  private winner: Team | null = null;
  private readonly combatFx: CombatFx;
  /** Adaptador entre el ciclo de partida y el estado de `Game`. */
  private readonly matchSessionHost: MatchSessionHost;
  /** Adaptador entre el ciclo del mapa y el estado de `Game`. */
  private readonly mapRuntimeHost: MapRuntimeHost;
  /** Estado mutable compartido por los hosts de los sistemas. */
  private readonly runtimeState: RuntimeState;
  /** Hosts de simulación/render, construidos una sola vez. */
  private readonly hosts: RuntimeHosts;
  /** Niebla y copias por vista. */
  private readonly visionView = new VisionView();
  private readonly damageNumbers: DamageNumbers;
  /**
   * Vistas y opciones reutilizadas al dibujar un número de daño.
   * `DamageNumbers.spawn` las consume de forma síncrona y copia lo que necesita,
   * así que cada número no asigna un array ni un objeto por viewport. El array
   * crece hasta el número de vistas y reutiliza sus ranuras.
   */
  private readonly damageNumberViews: DamageNumberView[] = [];
  private readonly damageNumberOptions: DamageNumberOptions = {
    x: 0,
    y: 0,
    z: 0,
    amount: 0,
    effectiveness: 1,
    heal: false,
    lethal: false,
    dotType: null,
    views: this.damageNumberViews
  };
  /**
   * Dependencias reutilizadas por `syncMatchView`. Se reescriben en cada
   * render: las vistas, los jugadores y el agua cambian al empezar otra partida
   * y no conviene arrastrar las referencias anteriores.
   */
  private readonly matchViewSync: MutableMatchViewSync = {
    views: [],
    players: [],
    viewsByPlayer: this.playerViews,
    viewSkies: this.viewSkies,
    deathMarkers: this.deathMarkers,
    playerBySlot: this.playerBySlot,
    waterHeight: 0,
    debugHideActors: false,
    dt: 0
  };
  /** Overlay opcional con las fases de casteo. */
  private readonly castDebug: CastDebugOverlay | null = null;
  /** Quads de niebla, uno por vista. */
  private fogViews: FogView[] = [];
  /** Malla compartida por todas las vistas; se crea en la primera partida. */
  private fogMesh: pc.Mesh | null = null;
  /**
   * Máscara de visibilidad world-space por equipo. Es independiente de la
   * cámara, así que todas las vistas del mismo equipo comparten la suya. La
   * misma textura la muestrea el quad de niebla de cada vista.
   */
  private readonly fogMasks = new Map<Team, FogMask>();
  /** Tramos de cordillera y árboles que proyectan sombra dentro de la niebla. */
  private sightOccluders: SightOccluder[] = [];
  /**
   * Slots visibles para cada equipo en el paso de simulación anterior. La
   * visión es compartida, así que la histéresis también se guarda por equipo.
   */
  private visibleByTeam: Record<Team, Set<number>> = createTeamRecord(
    () => new Set<number>()
  );
  /** Segundo juego de conjuntos para alternar sin asignar cada frame. */
  private visibleByTeamScratch: Record<Team, Set<number>> = createTeamRecord(
    () => new Set<number>()
  );
  /**
   * Vista táctica que recibe cada equipo. Se reutilizan los mismos cuatro
   * objetos y se reescriben sus campos en cada paso, en vez de asignar un
   * `BotWorldView` nuevo por equipo y paso.
   */
  private readonly botWorldViews: Record<Team, MutableBotWorldView> =
    createTeamRecord(() => ({
      visibleSlots: new Set<number>(),
      atmosphere: 'clear' as const,
      objective: undefined,
      xpPacing: undefined
    }));
  /** Peligros en vuelo compartidos por los bots; se reescriben cada paso. */
  private readonly botHazards = createBotHazardBuffer();
  /**
   * Scratch de la resolución de posiciones. `resolvePosition` y `dashPosition`
   * se llaman varias veces por jugador y paso (y por cada tramo de dash), así
   * que devuelven estos objetos reutilizados en vez de asignar uno nuevo: el
   * llamador debe copiar `x/z` antes de volver a llamar.
   */
  private readonly resolvedPosition = { x: 0, z: 0 };
  private readonly resolvedDash = { x: 0, z: 0 };
  /** Punto más cercano del collider que se está resolviendo. */
  private readonly nearestPoint = { x: 0, z: 0 };
  /** Resultados de los empujes de terreno y agua profunda. */
  private readonly waterResolution: Point2 = [0, 0];
  private readonly teamResolution: Point2 = [0, 0];
  /**
   * Paso de simulación actual. La visibilidad de combate se resuelve una vez
   * por paso, no una vez por render: así el segundo paso fijo de un render no
   * reutiliza la visibilidad del render anterior.
   */
  private simulationStep = 0;
  /**
   * Memo de capas de FX dentro del paso actual. Varios efectos de una misma
   * habilidad comparten anclas; sin esta caché cada uno repetía la prueba de
   * visión del equipo. Se reinicia al empezar cada paso. Se reutilizan las
   * entradas y sus arrays: no se crean claves string ni conjuntos por consulta.
   */
  private readonly fxLayerEntries: FxLayerEntry[] = Array.from(
    { length: FX_VISIBILITY_CACHE_ENTRIES },
    () => ({ x: 0, z: 0, flags: 0, ownerTeam: null, ownerSlot: -1, layers: [] })
  );
  /** Entradas válidas desde el último reinicio. */
  private fxLayerCount = 0;
  /** Siguiente entrada a reemplazar cuando la caché está llena. */
  private fxLayerWrite = 0;
  /**
   * Objetos que cada equipo ve y si están disponibles, indexados por
   * `PickupSpawn.id`. Solo contiene puntos visibles: los bots no pueden
   * consultar el estado del resto.
   */
  private pickupKnowledge: PickupKnowledge = createPickupKnowledge();
  /** Paso en el que se calculó el conocimiento actual de objetos. */
  private pickupKnowledgeStep = -1;
  /** Revisión de `PickupField` con la que se calculó el conocimiento. */
  private pickupKnowledgeRevision = -1;
  /** Fuerza el próximo cálculo (nueva partida, mapa nuevo o vistas nuevas). */
  private pickupKnowledgeForce = true;
  /** Array de spawns con el que se dimensionó el conocimiento actual. */
  private pickupSpawnsSource: readonly PickupSpawn[] | null = null;
  /** Última posición/estado de los observadores del conocimiento de objetos. */
  private readonly pickupObservers = new Map<
    number,
    {
      x: number;
      z: number;
      alive: boolean;
      team: Team;
      visionRange: number;
      visionFactor: number;
    }
  >();
  /** Factor de visión del clima con el que se calculó el conocimiento. */
  private pickupAtmosphereVision = Number.NaN;
  /** Callback reutilizado al aplicar qué copia de objeto ve cada viewport. */
  private readonly pickupVisible = (
    spawn: PickupSpawn,
    viewIndex: number
  ): boolean => {
    const observer = this.views[viewIndex];
    if (!observer) return false;
    const id = pickupId(spawn);
    if (id < 0) return false;
    const knowledge = this.pickupKnowledge[observer.team];
    return id < knowledge.length && knowledge[id] !== PICKUP_UNKNOWN;
  };
  /** Cadencia de la visibilidad de actores: 20 Hz y eventos inmediatos. */
  private readonly visibilityCadence = new VisibilityCadence(
    CONFIG.vision.actorRefreshSteps,
    CONFIG.vision.moveEpsilon
  );

  private ready = false;
  private mode: 'menu' | 'match' = 'menu';
  private paused = false;
  /** Última lista de dispositivos pollada; `null` antes del primer frame. */
  private devicesSnapshot: InputDeviceInfo[] | null = null;
  /** Segundos restantes de la cuenta atrás inicial. */
  private countdown = 0;
  /** Tiempo que queda mostrando el cartel de salida. */
  private countdownGo = 0;
  /** Último segundo enviado a React, para no repetir el callback cada frame. */
  private countdownShown: number | null = null;
  private disposed = false;

  private statsTimer = 0;
  private fps = 0;
  /** Resto de tiempo real pendiente de simular (acumulador de paso fijo). */
  private simAccumulator = 0;
  /** Entradas de flanco acumuladas hasta el próximo paso de simulación. */
  private readonly inputBuffer = new HumanInputBuffer();

  /**
   * Crea el dispositivo gráfico y construye el juego.
   *
   * `createGraphicsDevice` es asíncrono, así que la instancia se obtiene con
   * esta factoría en vez de con `new Game(...)`.
   */
  static async create(
    canvas: HTMLCanvasElement,
    callbacks: GameCallbacks,
    options: GameOptions = {}
  ): Promise<Game> {
    const app = await createGameApp(canvas);
    return new Game(canvas, app, callbacks, options);
  }

  private constructor(
    canvas: HTMLCanvasElement,
    app: pc.AppBase,
    callbacks: GameCallbacks,
    options: GameOptions = {}
  ) {
    this.callbacks = callbacks;
    this.options = options;
    this.gameModeId = options.modeId ?? 'tdm';
    const inputSettings =
      options.modeSettings ??
      (options.koTarget !== undefined ? { koTarget: options.koTarget } : {});
    this.modeSettings = normalizeModeSettings(this.gameModeId, inputSettings);
    this.scoreGoal = modeScoreTarget(this.gameModeId, this.modeSettings);
    this.timeLimitSeconds = Math.max(
      0,
      Math.floor(options.timeLimitSeconds ?? DEFAULT_TIME_LIMIT_SECONDS)
    );
    this.xpPacing = matchXpPacing(
      this.gameModeId,
      this.timeLimitSeconds,
      this.modeSettings
    );
    this.atmosphereEnabled = options.atmosphereEnabled === true;

    this.app = app;
    this.app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
    this.app.setCanvasResolution(pc.RESOLUTION_AUTO);
    this.dynamicResolution = new DynamicResolution(app);
    this.setResolutionBaseline(Math.min(window.devicePixelRatio || 1, 1.75));

    this.input = new Input(canvas);
    this.healthBars = new HealthBarOverlay(options.overlayCanvas ?? null);

    this.baseCameraLayers = ['World', 'Depth', 'Skybox', 'UI', 'Immediate']
      .map((name) => this.app.scene.layers.getLayerByName(name)?.id)
      .filter((id): id is number => id !== undefined);

    // Capa técnica para las máscaras de esténcil con las que se recortan los FX
    // de área por línea de visión. Va antes del mundo para que escriba el
    // esténcil antes de dibujar cualquier efecto.
    const existingClipLayer =
      this.app.scene.layers.getLayerByName('AoeClip');
    const aoeClipLayer =
      existingClipLayer ?? new pc.Layer({ name: 'AoeClip' });
    if (!existingClipLayer) {
      this.app.scene.layers.insertOpaque(aoeClipLayer, 0);
    }
    if (!this.baseCameraLayers.includes(aoeClipLayer.id)) {
      this.baseCameraLayers.unshift(aoeClipLayer.id);
    }

    const worldLayerId =
      this.app.scene.layers.getLayerByName('World')?.id ?? pc.LAYERID_WORLD;
    this.worldLayerId = worldLayerId;

    // El SoundManager de PlayCanvas se crea con la aplicación. Los efectos se
    // cargan al empezar la partida (`prepareMatchAudio`), no al construir el
    // mapa: así la carga no compite por red y memoria con los modelos 3D.
    configureAudio(this.app);
    // Los FX preguntan en qué capas de vista deben dibujarse; el resolvedor usa
    // la misma visibilidad que la niebla de los actores.
    this.combatFx = new CombatFx(
      this.app,
      worldLayerId,
      (x, z, ignoreTerrainConcealment, owner) =>
        this.fxLayersAt(x, z, ignoreTerrainConcealment, owner),
      aoeClipLayer.id
    );
    this.damageNumbers = new DamageNumbers(this.app);
    const self = this;
    this.warmUp = new WarmUp({
      app: this.app,
      get world() {
        return self.world;
      },
      worldLayerId: this.worldLayerId,
      combatFx: this.combatFx,
      damageNumbers: this.damageNumbers,
      get menuCamera() {
        return self.menuCamera;
      },
      get assets() {
        return self.assets;
      },
      get viewLayers() {
        return self.viewLayers;
      },
      get viewDamageLayers() {
        return self.viewDamageLayers;
      },
      get views() {
        return self.views;
      },
      get pickups() {
        return self.pickups;
      },
      get disposed() {
        return self.disposed;
      },
      get pokemonIds() {
        return self.options.pokemonIds;
      },
      emitLoad: (percent, label) => self.emitLoad(percent, label),
      viewOf: (player) => self.viewOf(player),
      ensureFogMesh: () => self.ensureFogMesh()
    } satisfies WarmUpHost);
    this.runtimeState = {
      get projectiles() {
        return self.projectiles;
      },
      get matchPlayers() {
        return self.matchPlayers;
      },
      get world() {
        return self.world;
      },
      get activeAoes() {
        return self.activeAoes;
      },
      get activeShields() {
        return self.activeShields;
      },
      get grapples() {
        return self.grapples;
      },
      get pendingAoeEnds() {
        return self.pendingAoeEnds;
      },
      get pendingInstantHits() {
        return self.pendingInstantHits;
      },
      get pendingMeleeHits() {
        return self.pendingMeleeHits;
      },
      get views() {
        return self.views;
      },
      get visibleByTeam() {
        return self.visibleByTeam;
      },
      get fogMasks() {
        return self.fogMasks;
      },
      get fogViews() {
        return self.fogViews;
      },
      get simulationStep() {
        return self.simulationStep;
      },
      get atmosphereVision() {
        return self.atmosphereVision;
      },
      get atmosphere() {
        return self.atmosphere;
      },
      combatFx: this.combatFx,
      isMatchOver: () => self.matchOver,
      canHit: (attacker, target) => self.canHit(attacker, target),
      applyAbilityDamage: (attacker, target, def, options) =>
        applyAbilityDamageSystem(self.hosts.damage, attacker, target, def, options),
      resolveAbility: (input) =>
        resolveAbilitySystem(self.hosts.aoeResolution, input),
      tickAoeTargets: (aoe, dt) =>
        tickAoeTargetsSystem(self.hosts.aoeResolution, aoe, dt),
      removeProjectile: (projectile) => self.removeProjectile(projectile),
      shieldForHit: (attacker, target) => self.shieldForHit(attacker, target),
      absorbShieldHit: (hit, attacker, target, damage) =>
        self.absorbShieldHit(hit, attacker, target, damage),
      shieldHitSegment: (owner, ax, az, bx, bz, padding) =>
        shieldHitAlongSegment(
          self.activeShields,
          owner,
          ax,
          az,
          bx,
          bz,
          padding
        ),
      shieldHitRay: (owner, x, z, dirX, dirZ, maxDistance, padding) =>
        shieldHitAlongRay(
          self.activeShields,
          owner,
          x,
          z,
          dirX,
          dirZ,
          maxDistance,
          padding
        ),
      damageShield: (shield, amount, x, z) =>
        self.damageShieldAt(shield, amount, x, z),
      playImpactSound: (effectiveness = 1) => playAbilityImpact(effectiveness),
      resolveAoeHit: (hit) => resolveAoeHitSystem(self.hosts.aoeResolution, hit),
      refreshAoeSight: (aoe) => self.refreshAoeSight(aoe),
      emitAoeEvent: (phase, player, def, x, z, dirX, dirZ, elapsed) =>
        emitAoeEventSystem(
          self.hosts.aoeResolution,
          phase,
          player,
          def,
          x,
          z,
          dirX,
          dirZ,
          elapsed
        ),
      takeInstantHits: () => {
        const hits = self.pendingInstantHits;
        const spare = self.pendingInstantHitsSpare;
        // El array devuelto en el paso anterior ya no se usa: se vacía y pasa a
        // ser la cola nueva. Así un paso con golpes no asigna un array.
        spare.length = 0;
        self.pendingInstantHits = spare;
        self.pendingInstantHitsSpare = hits;
        return hits;
      },
      takeMeleeHits: () => {
        const hits = self.pendingMeleeHits;
        const spare = self.pendingMeleeHitsSpare;
        spare.length = 0;
        self.pendingMeleeHits = spare;
        self.pendingMeleeHitsSpare = hits;
        return hits;
      },
      dashSweepHits: (target, ax, az, bx, bz, dirX, dirZ, reach) =>
        self.dashSweepHits(target, ax, az, bx, bz, dirX, dirZ, reach),
      applyKnockback: (target, fromX, fromZ, distance) =>
        self.applyKnockback(target, fromX, fromZ, distance),
      cancelCast: (player) => self.cancelCast(player),
      refreshSlowMultiplier: (player) => self.refreshSlowMultiplier(player),
      respawnPlayer: (player) => self.respawnPlayer(player),
      updateCamera: (player, input, dt) => self.updateCamera(player, input, dt),
      stepAoeAim: (player, input, dt) => self.stepAoeAim(player, input, dt),
      stepActiveCast: (player, input, dt) =>
        stepActiveCastSystem(self.hosts.cast, player, input, dt),
      stepDash: (player, input, dt) =>
        stepDashSystem(self.hosts.dash, player, input, dt),
      buffMultiplier: (player, stat) => self.buffMultiplier(player, stat),
      resolvePosition: (player, x, z) => self.resolvePosition(player, x, z),
      castAbility: (player, slotIndex) => self.castAbility(player, slotIndex),
      evolvePlayer: (player) => self.evolvePlayer(player),
      awardXp: (player, source, amount) => self.awardXp(player, source, amount),
      showHeal: (player, amount) => self.showHealPopup(player, amount, player),
      assetFor: (pokemonId) => self.assetFor(pokemonId),
      queueCast: (player, def, targetX, targetZ, marker, dirX, dirZ, cast) =>
        self.queueCast(player, def, targetX, targetZ, marker, dirX, dirZ, cast),
      dashPosition: (player, x, z, dirX, dirZ, distance) =>
        self.dashPosition(player, x, z, dirX, dirZ, distance),
      syncDashCast: (player, duration) => self.syncDashCast(player, duration),
      syncGrappleCast: (player, duration) =>
        self.syncGrappleCast(player, duration),
      showDamage: (player, amount) =>
        self.showDamagePopup(player, amount, 1, false, null),
      vibrate: (player, amount) => self.vibrateOnDamage(player, amount),
      emitStats: () => self.emitMatchStats(),
      activeCastArmor: (target) => self.activeCastArmor(target),
      spawnArmorFeedback: (target, broke) => self.spawnArmorFeedback(target, broke),
      interruptWithRefund: (target, lethal) => self.interruptWithRefund(target, lethal),
      showDamagePopup: (target, amount, effectiveness, lethal, source, dotType) =>
        self.showDamagePopup(
          target,
          amount,
          effectiveness,
          lethal,
          source,
          dotType
        ),
      showHealPopup: (target, amount, source) => self.showHealPopup(target, amount, source),
      awardCombatXp: (attacker, target, applied, raw, final) =>
        self.awardCombatXp(attacker, target, applied, raw, final),
      vibrateOnDamage: (target, amount) => self.vibrateOnDamage(target, amount),
      knockOut: (target, killer, abilityName) =>
        knockOutSystem(self.hosts.knockout, target, killer, abilityName),
      clearRepeatCooldown: (player) => self.clearRepeatCooldown(player),
      playDeathCopies: (target, animation) => {
        for (const copy of self.viewOf(target).copies) {
          copy.play(animation, true);
        }
      },
      spawnDeathMarker: (target) => self.spawnDeathMarker(target),
      collectAssists: (killer, victim) =>
        self.collectAssists(killer, victim),
      pushKillFeed: (killer, victim, abilityName, assists) =>
        self.pushKillFeed(killer, victim, abilityName, assists),
      awardKillXp: (killer, victim, assists) =>
        self.awardKillXp(killer, victim, assists),
      handleModeKnockout: (killer, victim) => {
        const result = self.gameMode?.onEvent(self.modeContext(), {
          type: 'knockout',
          killerSlot: killer.slot,
          victimSlot: victim.slot,
          killerTeam: killer.team,
          victimTeam: victim.team
        });
        if (result) {
          self.applyModeXp(result.xp);
          if (result.outcome) self.finishMatch(result.outcome);
        }
      },
      firePassiveTriggers: (trigger) =>
        firePassiveTriggersSystem(self.hosts.status, trigger),
      viewOf: (player) => self.viewOf(player),
      refreshCombatVisibility: () => self.refreshCombatVisibility(),
      updatePickupKnowledge: (colliders) => self.updatePickupKnowledge(colliders),
      recordControlAssist: (target, source) => {
        if (source.team !== target.team) {
          target.slowContributors.set(source.slot, self.matchElapsed);
        }
      },
      reviveAoeAlly: (target, fraction, def, caster) =>
        self.reviveAoeAlly(target, fraction, def, caster)
    };
    this.hosts = createRuntimeHosts(this.runtimeState);
    this.matchSessionHost = {
      app: this.app,
      callbacks: this.callbacks,
      get ready() {
        return self.ready;
      },
      get world() {
        return self.world;
      },
      get pickups() {
        return self.pickups;
      },
      get menuCamera() {
        return self.menuCamera;
      },
      get pickupSpawns() {
        return self.pickupSpawns;
      },
      assetFor: (pokemonId, skin) => self.assetFor(pokemonId, skin),
      get mode() {
        return self.mode;
      },
      set mode(value) {
        self.mode = value;
      },
      get paused() {
        return self.paused;
      },
      set paused(value) {
        self.paused = value;
      },
      get statsTimer() {
        return self.statsTimer;
      },
      set statsTimer(value) {
        self.statsTimer = value;
      },
      get fps() {
        return self.fps;
      },
      set fps(value) {
        self.fps = value;
      },
      get countdown() {
        return self.countdown;
      },
      set countdown(value) {
        self.countdown = value;
      },
      get countdownGo() {
        return self.countdownGo;
      },
      set countdownGo(value) {
        self.countdownGo = value;
      },
      get countdownShown() {
        return self.countdownShown;
      },
      set countdownShown(value) {
        self.countdownShown = value;
      },
      get matchElapsed() {
        return self.matchElapsed;
      },
      set matchElapsed(value) {
        self.matchElapsed = value;
      },
      get simAccumulator() {
        return self.simAccumulator;
      },
      set simAccumulator(value) {
        self.simAccumulator = value;
      },
      get matchOver() {
        return self.matchOver;
      },
      set matchOver(value) {
        self.matchOver = value;
      },
      get winner() {
        return self.winner;
      },
      set winner(value) {
        self.winner = value;
      },
      gameModeId: this.gameModeId,
      modeSettings: this.modeSettings,
      timeLimitSeconds: this.timeLimitSeconds,
      atmosphereEnabled: this.atmosphereEnabled,
      get gameMode() {
        return self.gameMode;
      },
      set gameMode(value) {
        self.gameMode = value;
      },
      get objectiveZone() {
        return self.objectiveZone;
      },
      set objectiveZone(value) {
        self.objectiveZone = value;
      },
      get objectiveMarker() {
        return self.objectiveMarker;
      },
      set objectiveMarker(value) {
        self.objectiveMarker = value;
      },
      get objectiveMarkerTeam() {
        return self.objectiveMarkerTeam;
      },
      set objectiveMarkerTeam(value) {
        self.objectiveMarkerTeam = value;
      },
      get teamScores() {
        return self.teamScores;
      },
      set teamScores(value) {
        self.teamScores = value;
      },
      get killFeed() {
        return self.killFeed;
      },
      set killFeed(value) {
        self.killFeed = value;
      },
      get killFeedSeq() {
        return self.killFeedSeq;
      },
      set killFeedSeq(value) {
        self.killFeedSeq = value;
      },
      get xpFeedSeq() {
        return self.xpFeedSeq;
      },
      set xpFeedSeq(value) {
        self.xpFeedSeq = value;
      },
      get projectiles() {
        return self.projectiles;
      },
      set projectiles(value) {
        self.projectiles = value;
      },
      get activeAoes() {
        return self.activeAoes;
      },
      set activeAoes(value) {
        self.activeAoes = value;
      },
      get activeShields() {
        return self.activeShields;
      },
      set activeShields(value) {
        self.activeShields = value;
      },
      get grapples() {
        return self.grapples;
      },
      set grapples(value) {
        self.grapples = value;
      },
      get pendingAoeEnds() {
        return self.pendingAoeEnds;
      },
      set pendingAoeEnds(value) {
        self.pendingAoeEnds = value;
      },
      get pendingMeleeHits() {
        return self.pendingMeleeHits;
      },
      set pendingMeleeHits(value) {
        self.pendingMeleeHits = value;
      },
      get queuedCasts() {
        return self.queuedCasts;
      },
      set queuedCasts(value) {
        self.queuedCasts = value;
      },
      get pendingInstantHits() {
        return self.pendingInstantHits;
      },
      set pendingInstantHits(value) {
        self.pendingInstantHits = value;
      },
      get pendingPopups() {
        return self.pendingPopups;
      },
      set pendingPopups(value) {
        self.pendingPopups = value;
      },
      baseCameraLayers: this.baseCameraLayers,
      combatFx: this.combatFx,
      damageNumbers: this.damageNumbers,
      healthBars: this.healthBars,
      inputBuffer: this.inputBuffer,
      visionView: this.visionView,
      get fogViews() {
        return self.fogViews;
      },
      set fogViews(value) {
        self.fogViews = value;
      },
      get fogMesh() {
        return self.fogMesh;
      },
      set fogMesh(value) {
        self.fogMesh = value;
      },
      fogMasks: this.fogMasks,
      deathMarkers: this.deathMarkers,
      viewSkies: this.viewSkies,
      viewSkyLayers: this.viewSkyLayers,
      get viewLayers() {
        return self.viewLayers;
      },
      set viewLayers(value) {
        self.viewLayers = value;
      },
      get viewDamageLayers() {
        return self.viewDamageLayers;
      },
      set viewDamageLayers(value) {
        self.viewDamageLayers = value;
      },
      get viewOutlines() {
        return self.viewOutlines;
      },
      set viewOutlines(value) {
        self.viewOutlines = value;
      },
      viewOf: (player) => self.viewOf(player),
      createViewSky: (layerId, index, camera) =>
        self.createViewSky(layerId, index, camera),
      ensureFogMask: (team) => self.ensureFogMask(team),
      ensureFogMesh: () => self.ensureFogMesh(),
      get matchPlayers() {
        return self.matchPlayers;
      },
      set matchPlayers(value) {
        self.matchPlayers = value;
      },
      playerBySlot: this.playerBySlot,
      playerViews: this.playerViews,
      get views() {
        return self.views;
      },
      set views(value) {
        self.views = value;
      },
      bots: this.bots,
      get botNav() {
        return self.botNav;
      },
      set botNav(value) {
        self.botNav = value;
      },
      get botDirector() {
        return self.botDirector;
      },
      set botDirector(value) {
        self.botDirector = value;
      },
      get prewarmTasks() {
        return self.prewarmTasks;
      },
      set prewarmTasks(value) {
        self.prewarmTasks = value;
      },
      get prewarmIndex() {
        return self.prewarmIndex;
      },
      set prewarmIndex(value) {
        self.prewarmIndex = value;
      },
      get visibleByTeam() {
        return self.visibleByTeam;
      },
      set visibleByTeam(value) {
        self.visibleByTeam = value;
      },
      get visibleByTeamScratch() {
        return self.visibleByTeamScratch;
      },
      set visibleByTeamScratch(value) {
        self.visibleByTeamScratch = value;
      },
      get simulationStep() {
        return self.simulationStep;
      },
      set simulationStep(value) {
        self.simulationStep = value;
      },
      get pickupKnowledge() {
        return self.pickupKnowledge;
      },
      set pickupKnowledge(value) {
        self.pickupKnowledge = value;
      },
      resolveObjectiveZones: () => self.resolveObjectiveZones(),
      resolvePosition: (player, x, z) => self.resolvePosition(player, x, z),
      updateViewFarClip: () => self.updateViewFarClip(),
      refreshSunShadows: () => self.refreshSunShadows(),
      refreshCombatVisibility: () => self.refreshCombatVisibility(),
      spawnObjectiveMarker: () => self.spawnObjectiveMarker(),
      setAtmosphere: (id) => self.setAtmosphere(id),
      clearAtmosphere: () => self.clearAtmosphere(),
      setResolutionBaseline: (baseline) => self.setResolutionBaseline(baseline)
    };
    this.mapRuntimeHost = {
      app: this.app,
      get disposed() {
        return self.disposed;
      },
      get itemModels() {
        return self.itemModels;
      },
      get mapLoadToken() {
        return self.mapLoadToken;
      },
      set mapLoadToken(value) {
        self.mapLoadToken = value;
      },
      get world() {
        return self.world;
      },
      set world(value) {
        self.world = value;
      },
      get pickups() {
        return self.pickups;
      },
      set pickups(value) {
        self.pickups = value;
      },
      get menuCamera() {
        return self.menuCamera;
      },
      set menuCamera(value) {
        self.menuCamera = value;
      },
      get menuFocus() {
        return self.menuFocus;
      },
      set menuFocus(value) {
        self.menuFocus = value;
      },
      get pickupSpawns() {
        return self.pickupSpawns;
      },
      set pickupSpawns(value) {
        self.pickupSpawns = value;
      },
      get activeMapId() {
        return self.activeMapId;
      },
      set activeMapId(value) {
        self.activeMapId = value;
      },
      get atmosphere() {
        return self.atmosphere;
      },
      set atmosphere(value) {
        self.atmosphere = value;
      },
      get atmosphereVision() {
        return self.atmosphereVision;
      },
      set atmosphereVision(value) {
        self.atmosphereVision = value;
      },
      get atmosphereTick() {
        return self.atmosphereTick;
      },
      set atmosphereTick(value) {
        self.atmosphereTick = value;
      },
      clearMatch: () => self.clearMatch(),
      rebuildSightOccluders: () => self.rebuildSightOccluders(),
      refreshSunShadows: () => self.refreshSunShadows(),
      render: () => self.app.render()
    };
    if (CONFIG.debug.showCastTimings) {
      this.castDebug = new CastDebugOverlay();
    }

    this.app.on('update', this.onUpdate);
    if (import.meta.env.DEV) this.installDebugToggles();
    this.app.start();
  }

  /**
   * Atajos de diagnóstico, **solo en desarrollo**: Ctrl+Alt+1..5 ocultan una
   * capa cada vez para localizar un artefacto visual. Cada pulsación escribe en
   * la consola qué se ha ocultado.
   */
  private installDebugToggles(): void {
    const toggleEntity = (entity: pc.Entity, on: boolean) => {
      entity.enabled = on;
    };
    let vegetation: pc.Entity[] | null = null;
    const layers: Array<{ label: string; set: (on: boolean) => boolean }> = [
      {
        label: 'actores (cuerpos, sombras y anillos)',
        set: (on) => {
          this.debugHideActors = !on;
          return on;
        }
      },
      {
        label: 'niebla de guerra',
        set: (on) => {
          for (const view of this.fogViews) {
            if (view.entity.enabled !== on) toggleEntity(view.entity, on);
          }
          return on;
        }
      },
      {
        label: 'partículas',
        set: (on) => {
          for (const component of this.app.root.findComponents('particlesystem')) {
            component.enabled = on;
          }
          return on;
        }
      },
      {
        label: 'barras de vida 2D',
        set: (on) => {
          this.debugHideBars = !on;
          if (!on) this.healthBars.clear();
          return on;
        }
      },
      {
        label: 'vegetación instanciada',
        set: (on) => {
          vegetation ??= this.app.root
            .findComponents('render')
            .map((component) => component.entity)
            .filter((entity) =>
              /^(tall-grass|fairy-flowers|paramo-frailejon|paramo-dry-grass|swamp-grass)-/.test(
                entity.name
              )
            );
          for (const entity of vegetation) entity.enabled = on;
          return on;
        }
      }
    ];

    const state = layers.map(() => true);
    window.addEventListener('keydown', (event) => {
      if (!event.ctrlKey || !event.altKey) return;
      const index = Number(event.key) - 1;
      const layer = layers[index];
      if (!layer) return;
      event.preventDefault();
      state[index] = !state[index];
      const on = layer.set(state[index]);
      console.info(`[debug] ${layer.label}: ${on ? 'visibles' : 'ocultos'}`);
    });
  }

  async init(): Promise<void> {
    try {
      this.emitLoad(0, 'Cargando mapas');
      this.mapIndex = await loadMapIndex();
      const entry =
        this.mapIndex.find((candidate) => candidate.id === this.options.mapId) ??
        this.mapIndex[0];
      const map = await loadMap(entry);

      this.emitLoad(2, 'Cargando objetos');
      this.itemModels = await loadItemModels(this.app);

      // El suelo se pinta troceado: la pantalla de carga sigue animándose y
      // muestra el progreso en vez de congelarse durante la generación. La
      // generación ocupa del 5 % al 60 % de la barra.
      const applied = await applyMapRuntime(
        this.mapRuntimeHost,
        map,
        (fraction, label) => this.emitLoad(5 + fraction * 55, label)
      );
      if (!applied) return;

      // El mundo ya configuró la niebla y la iluminación de la escena, así que
      // los shaders se compilan con las mismas variantes que usará la partida.
      // Se hace antes de cargar los modelos para que el GC de la precarga quede
      // detrás de la pantalla de carga.
      await this.warmUp.warmUpShaders();
      if (this.disposed) return;

      let manifest = this.options.manifest ?? null;
      if (!manifest) {
        this.emitLoad(76, 'Leyendo el manifiesto de Pokémon');
        // En desarrollo se refresca en cada carga para ver los cambios recién
        // importados; en producción basta con la versión de la build, así que
        // el manifiesto se puede cachear entre visitas.
        const manifestVersion = import.meta.env.DEV ? Date.now() : __APP_VERSION__;
        const response = await fetch(
          `${import.meta.env.BASE_URL}data/pokemon.json?v=${manifestVersion}`
        );
        if (!response.ok) {
          throw new Error(`No se pudo cargar el manifiesto (HTTP ${response.status})`);
        }
        manifest = (await response.json()) as PokemonManifest;
      }
      // Solo se descargan los GLB de las especies que van a aparecer en la
      // partida. Cargar todo el catálogo retrasaba el inicio y subía a la GPU
      // texturas que ningún jugador ni bot iba a usar. Cada especie se
      // deduplica y las que no tienen modelo quedan fuera.
      //
      // Las evoluciones de las especies presentes se cargan también aunque
      // nadie las haya elegido: aparecen a mitad de partida y su modelo debe
      // estar preparado para el cambio.
      const variants = this.options.modelVariants?.flatMap((variant) => {
        const target = evolutionTargetId(variant.id);
        return target
          ? [variant, { id: target, skin: variant.skin }]
          : [variant];
      });
      const requiredIds = variants
        ? new Set(variants.map((variant) => variant.id))
        : this.options.pokemonIds
          ? new Set(
              this.options.pokemonIds.flatMap((id) => {
                const target = evolutionTargetId(id);
                return target ? [id, target] : [id];
              })
            )
          : null;
      const entries = manifest.pokemon.filter(
        (entry) =>
          hasPokemonModel(entry.id) &&
          (!requiredIds || requiredIds.has(entry.id))
      );

      // Una tarea por especie y skin. Solo se carga la shiny de quien la
      // eligió, y únicamente si esa especie tiene GLB `_rare`.
      const jobs: Array<{ entry: PokemonEntry; skin: PokemonSkin }> = [];
      for (const entry of entries) {
        const requested = variants
          ? variants
              .filter((variant) => variant.id === entry.id)
              .map((variant) => variant.skin)
          : (['normal'] as PokemonSkin[]);
        const skins = [
          ...new Set(
            requested.map((skin) =>
              skin === 'rare' && !hasRareModel(entry.id) ? 'normal' : skin
            )
          )
        ];
        for (const skin of skins) {
          jobs.push({ entry, skin });
        }
      }

      const total = jobs.length;
      let loaded = 0;
      this.emitLoad(76, 'Cargando modelos 3D');

      // Los GLB incluyen mallas, texturas y decenas de clips: se cargan de dos
      // en dos para acotar el pico de memoria y no saturar la red.
      const pending = [...jobs];
      const loadNext = async (): Promise<void> => {
        for (;;) {
          const job = pending.shift();
          if (!job || this.disposed) return;
          let lastReported = -1;
          const asset = await loadActorAsset(
            this.app,
            job.entry,
            (fraction) => {
              if (fraction - lastReported < 0.04 && fraction < 1) return;
              lastReported = fraction;
              const label =
                job.skin === 'rare'
                  ? `Descargando ${job.entry.name} shiny`
                  : `Descargando ${job.entry.name}`;
              this.emitLoad(
                76 + ((loaded + fraction) / Math.max(1, total)) * 24,
                label
              );
            },
            job.skin
          );
          if (this.disposed) {
            disposeModelAsset(this.app, asset.model);
            disposeActorAsset(asset);
            return;
          }
          this.assets.set(
            job.skin === 'rare' ? `${job.entry.id}:rare` : job.entry.id,
            asset
          );
          loaded += 1;
          this.emitLoad(
            76 + (loaded / Math.max(1, total)) * 24,
            job.skin === 'rare'
              ? `${job.entry.name} shiny listo`
              : `${job.entry.name} listo`
          );
        }
      };
      await Promise.all(
        Array.from(
          { length: Math.min(MODEL_ASSET_CONCURRENCY, jobs.length) },
          () => loadNext()
        )
      );

      if (this.disposed) return;

      this.emitLoad(99, 'Precompilando modelos');
      await this.warmUp.warmUpModels();
      if (this.disposed) return;

      this.emitLoad(99, 'Precompilando el mapa');
      await this.warmUp.warmUpWorldView();
      if (this.disposed) return;

      this.emitLoad(100, 'Preparando el combate');
      this.ready = true;
      this.mode = 'menu';
      this.menuCamera.setEnabled(true);
      this.callbacks.onReady(manifest, this.mapIndex, this.activeMapId);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error desconocido al cargar';
      this.callbacks.onError(message);
    }
  }

  /**
   * Emite progreso de carga en una escala única de 0 a 100.
   *
   * La pantalla de versus dibuja `loaded / total`. Antes cada fase usaba su
   * propio total (17 objetos, N cuerpos, M lotes de shaders) y la barra
   * retrocedía al empezar la siguiente. Ahora todas comparten total y el
   * porcentaje nunca baja; si el porcentaje no cambia, solo se actualiza la
   * etiqueta cuando cambia de verdad, para no re-renderizar React de más.
   */
  private emitLoad(percent: number, label: string): void {
    const rounded = Math.max(0, Math.min(100, Math.round(percent)));
    if (rounded < this.loadPercent) return;
    if (rounded === this.loadPercent && label === this.loadLabel) return;
    this.loadPercent = rounded;
    this.loadLabel = label;
    this.callbacks.onProgress({ loaded: rounded, total: 100, label });
  }

  /** Aplica un clima a la escena y avisa al HUD. */
  private setAtmosphere(id: AtmosphereId): void {
    this.atmosphere = id;
    this.atmosphereVision = atmosphereVisionMultiplier(id);
    this.atmosphereTick = 0;
    this.world.setAtmosphere(id);
    this.updateViewFarClip();
    this.callbacks.onAtmosphere(atmosphereState(id));
  }

  /** Vuelve al aspecto despejado y retira el aviso del HUD. */
  private clearAtmosphere(): void {
    this.atmosphere = 'clear';
    this.atmosphereVision = 1;
    this.atmosphereTick = 0;
    this.world?.setAtmosphere('clear');
    this.updateViewFarClip();
    this.callbacks.onAtmosphere(null);
  }

  /**
   * Ajusta el plano lejano de cada vista al final de la niebla. Con `far` en
   * 260 se cullaban y enviaban props que la niebla ya ocultaba por completo;
   * en partidas de 8 vistas ese trabajo se multiplica por ocho.
   */
  private updateViewFarClip(): void {
    const far = Math.min(
      CONFIG.camera.far,
      Math.max(60, atmosphereFogFar(this.atmosphere) + CONFIG.camera.fogMargin)
    );
    for (const view of this.views) this.viewOf(view).camera.setFarClip(far);
  }

  /**
   * Cielo de una vista. Es una copia pequeña y pegada a la cámara: así cabe
   * dentro del plano lejano recortado por la niebla y no aparece el hueco que
   * dejaría la esfera grande del menú.
   */
  private createViewSky(
    layerId: number,
    index: number,
    camera: CameraRig
  ): pc.Entity {
    const sky = new pc.Entity(`match-sky-${index + 1}`);
    sky.addComponent('render');
    const render = sky.render!;
    render.castShadows = false;
    render.receiveShadows = false;
    render.layers = [layerId];
    render.meshInstances = [
      new pc.MeshInstance(this.world.skyMesh, this.world.skyMaterial)
    ];
    // Radio 40: cabe incluso en el recorte mínimo de 60 u (niebla densa).
    sky.setLocalScale(80, 80, 80);
    const position = camera.entity.getPosition();
    sky.setPosition(position.x, position.y, position.z);
    this.app.root.addChild(sky);
    return sky;
  }

  
  
  /**
   * Rehornea el shadow map del sol cuando hay sombras activas. El mapa es
   * estático y los actores no proyectan sombra direccional, así que basta con
   * renderizarlas una vez por encuadre de cámara en vez de repetir el pase por
   * cada viewport del splitscreen. Sin sombras activas no hace nada.
   */
  private refreshSunShadows(): void {
    if (!CONFIG.sun.shadows) return;
    const sun = this.app.root.findByName('sun') as pc.Entity | null;
    if (sun?.light) sun.light.shadowUpdateMode = pc.SHADOWUPDATE_THISFRAME;
  }

  private rebuildSightOccluders(): void {
    this.sightOccluders = this.world.colliders.flatMap<SightOccluder>((collider) => {
      if (collider.sightRadius === undefined) return [];
      if (collider.type === 'segment') {
        return [
          {
            x: (collider.ax + collider.bx) / 2,
            z: (collider.az + collider.bz) / 2,
            // Mismo radio que usa la línea de visión: la sombra de la niebla
            // cubre exactamente la zona en la que un actor queda oculto.
            radius: collider.sightRadius,
            ax: collider.ax,
            az: collider.az,
            bx: collider.bx,
            bz: collider.bz
          }
        ];
      }
      // Árboles: oclusor puntual con el radio de la copa. Antes no proyectaban
      // sombra y un Pokémon podía desaparecer detrás de ellos con la niebla
      // despejada.
      return [
        {
          x: collider.x,
          z: collider.z,
          radius: collider.sightRadius,
          ax: collider.x,
          az: collider.z,
          bx: collider.x,
          bz: collider.z
        }
      ];
    });
  }

  /**
   * Dispositivos conectados en el último frame, o `null` si el motor aún no ha
   * hecho su primer poll. React lo usa para recuperar el estado al arrancar la
   * partida sin depender de haber visto el primer `onDevicesChanged`.
   */
  connectedDevices(): InputDeviceInfo[] | null {
    return this.devicesSnapshot;
  }

  /** Empieza una partida con los jugadores ya elegidos en React. */
  startMatch(configs: MatchPlayerConfig[]): boolean {
    if (!startMatchSession(this.matchSessionHost, configs)) return false;
    this.sightColliderCache.clear();
    this.warmUp.beginMatchWarmUp();
    return true;
  }

  /** Vuelve al menú de selección y destruye la partida actual. */
  endMatch(): void {
    this.warmUp.endMatchWarmUp();
    endMatchSession(this.matchSessionHost);
  }

  /** Destruye la partida actual sin tocar el mundo ni los objetos del mapa. */
  private clearMatch(): void {
    this.sightColliderCache.clear();
    this.warmUp.endMatchWarmUp();
    clearMatchSession(this.matchSessionHost);
  }

  /** Zonas declaradas por el mapa, para los modos de control. */
  private resolveObjectiveZones(): ObjectiveZone[] {
    return getActiveMap().objectives
      .filter((objective) => objective.kind === 'zone')
      .map((objective) => ({
        id: objective.id,
        x: objective.x,
        z: objective.z,
        radius: objective.radius
      }));
  }

  /** Aro permanente de la zona de control para que el objetivo sea legible. */
  private spawnObjectiveMarker(): void {
    if (this.gameModeId !== 'koth' || !this.objectiveZone) return;
    const zone = this.gameMode?.getBotObjective() ?? this.objectiveZone;
    const duration = this.timeLimitSeconds > 0 ? this.timeLimitSeconds : 3600;
    this.objectiveMarker = this.combatFx.spawnAoeTelegraph(
      zone.x,
      zone.z,
      zone.radius,
      OBJECTIVE_NEUTRAL_COLOR,
      0.1,
      duration
    );
    this.objectiveMarkerTeam = null;
  }

  /** Mantiene el aro encima de la colina y con el color de su dueño. */
  private syncObjectiveMarker(): void {
    if (!this.objectiveMarker) return;
    const objective = this.gameMode?.getHud(this.modeContext()).objective;
    if (!objective) return;
    this.objectiveMarker.setCenter?.(objective.x, objective.z);
    if (this.objectiveMarkerTeam !== objective.owner) {
      this.objectiveMarker.setColor?.(
        objective.owner
          ? TEAM_INFO[objective.owner].accent
          : OBJECTIVE_NEUTRAL_COLOR
      );
      this.objectiveMarkerTeam = objective.owner;
    }
  }

  /** Contexto compacto que comparten todos los modos; ver `modeCtx`. */
  private modeContext(): ModeContext {
    const ctx = this.modeCtx;
    ctx.elapsed = this.matchElapsed;
    ctx.timeLimitSeconds = this.timeLimitSeconds;
    // `scores`, `players` y el objetivo se reasignan al reiniciar la partida.
    ctx.scores = this.teamScores;
    ctx.players = this.matchPlayers;
    ctx.objective = this.objectiveZone;
    return ctx;
  }

  /**
   * Reparte el evento de tick al modo, actualiza el marcador de objetivo y
   * cierra la partida si se alcanza la meta o se agota el tiempo máximo.
   */
  private advanceGameMode(dt: number): void {
    if (!this.gameMode || this.matchOver) return;
    const ctx = this.modeContext();
    this.tickEvent.dt = dt;
    const result = this.gameMode.onEvent(ctx, this.tickEvent);
    this.applyModeXp(result.xp);
    this.syncObjectiveMarker();
    if (result.outcome) {
      this.finishMatch(result.outcome);
      return;
    }
    if (this.timeLimitSeconds <= 0) return;
    if (this.matchElapsed < this.timeLimitSeconds) return;
    // El modo decide cómo se resuelve el empate a tiempo: por marcador, por
    // daño o declarando empate técnico.
    this.finishMatch(this.gameMode.resolveTimeout(ctx));
  }

  /** Aplica la XP extra que el modo concede al procesar un evento. */
  private applyModeXp(awards: readonly ModeXpAward[]): void {
    for (const award of awards) {
      if (!Number.isFinite(award.amount) || award.amount <= 0) continue;
      // `playerBySlot` ya resuelve la plaza sin recorrer ni crear un `find`.
      const player = this.playerBySlot.get(award.slot);
      if (!player) continue;
      this.awardXp(player, award.source, award.amount);
    }
  }

  /**
   * Cierre único de partida. Todos los modos pasan por aquí, así la XP de
   * resultado, la música y el evento a React se aplican una sola vez.
   */
  private finishMatch(outcome: MatchOutcome): void {
    if (this.matchOver) return;
    this.matchOver = true;
    this.winner = outcome.winner;
    this.objectiveMarker?.destroy();
    this.objectiveMarker = null;
    this.objectiveMarkerTeam = undefined;
    this.awardMatchResult(outcome.winner);
    stopMatchMusic();
    const hud = this.gameMode?.getHud(this.modeContext());
    const result: MatchEndResult = {
      winner: outcome.winner,
      scores: { ...this.teamScores },
      modeId: this.gameModeId,
      scoreUnit: hud?.scoreUnit ?? 'KO',
      reason: outcome.reason,
      detail: outcome.detail
    };
    this.callbacks.onMatchEnd(result);
    this.emitMatchStats();
  }

  /**
   * Quad unitario compartido por todas las vistas. Cada `FogView` crea su
   * propia instancia y su propio material; lo único compartido es la malla.
   */
  private ensureFogMesh(): pc.Mesh {
    if (!this.fogMesh) this.fogMesh = createFogMesh(this.app.graphicsDevice);
    return this.fogMesh;
  }

  /**
   * Máscara world-space del equipo. Se crea una sola vez por equipo y la
   * comparten todas sus vistas: el resultado no depende de la cámara.
   */
  private ensureFogMask(team: Team): FogMask {
    let mask = this.fogMasks.get(team);
    if (!mask) {
      mask = new FogMask(
        this.app.graphicsDevice,
        this.sightOccluders,
        `fog-mask-${team}`
      );
      this.fogMasks.set(team, mask);
    }
    return mask;
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
    // No arrastrar tiempo ni pulsaciones de antes de la pausa.
    this.simAccumulator = 0;
    this.inputBuffer.clear();
    if (this.mode === 'match' && !this.matchOver) {
      if (paused) pauseMatchMusic();
      else resumeMatchMusic();
    }
    if (!paused) return;
    for (const player of this.matchPlayers) {
      player.vx = 0;
      player.vz = 0;
      // Un jugador KO conserva su faint; un dash o un hitstun tampoco se
      // interrumpen visualmente al pausar.
      if (
        !player.alive ||
        player.dash !== null ||
        player.activeCast !== null ||
        player.stunTimer > 0 ||
        player.hurtTimer > 0 ||
        hasStatus(player, 'asleep')
      ) {
        continue;
      }
      player.animation = 'idle';
      player.playback = 1;
      player.castClip = null;
      player.castClipTime = null;
      for (const copy of this.viewOf(player).copies) copy.play('idle');
    }
  }

  /**
   * Fija el presupuesto de píxeles del modo actual y reinicia la escala
   * dinámica. El menú usa más resolución que una partida de 5-8 vistas.
   */
  private setResolutionBaseline(baseline: number): void {
    this.dynamicResolution.setBaseline(baseline);
  }

  private onUpdate = (dt: number): void => {
    if (this.disposed || !this.world) return;
    const frameDt = Math.min(dt, 0.05);
    const frame = this.input.poll();
    this.devicesSnapshot = frame.devices;

    if (frame.changed) this.callbacks.onDevicesChanged(frame.devices);

    this.fps =
      this.fps === 0
        ? 1 / Math.max(frameDt, 0.0001)
        : this.fps * 0.92 + (1 / Math.max(frameDt, 0.0001)) * 0.08;

    if (!this.ready) {
      this.world.update(frameDt);
      return;
    }

    // Solo se adapta durante una partida jugable: en menús y pausa el coste no
    // representa el rendimiento real y no queremos que la resolución oscile.
    if (
      this.mode === 'match' &&
      !this.paused &&
      !this.matchOver &&
      this.countdown === 0
    ) {
      this.dynamicResolution.update(frameDt, this.fps);
    }

    const wasPaused = this.paused;

    // En menús y en pausa, React recibe las acciones de borde. Durante la
    // partida activa el motor las consume para pausar/movernos.
    if (this.mode === 'menu' || this.paused) {
      for (const event of frame.actions) this.callbacks.onMenuInput(event);
    }

    if (this.mode === 'menu') {
      this.updateMenu(frameDt);
      return;
    }

    // Con la partida terminada se deja respirar al mundo y a los efectos, pero
    // no se simulan jugadores ni habilidades.
    if (this.matchOver) {
      this.world.update(frameDt);
      this.world.updateAmbient(frameDt);
      this.resetFxVisibilityCache();
      this.combatFx.update(frameDt);
      this.flushPendingPopups();
      this.damageNumbers.update(frameDt);
      return;
    }

    if (this.paused) {
      this.world.update(frameDt);
      // La ambientación sigue respirando con la pausa, como hacían los
      // ParticleSystem de PlayCanvas, que se actualizaban por su cuenta.
      this.world.updateAmbient(frameDt);
      return;
    }

    // Si se acaba de reanudar con B/Esc, el mismo frame conserva el borde de
    // cancelar y volvería a pausar. Saltamos un frame de simulación.
    if (wasPaused) {
      this.world.update(frameDt);
      this.world.updateAmbient(frameDt);
      return;
    }

    // Cuenta atrás inicial: los jugadores ya ven el mapa y su HUD, pero la
    // simulación sigue congelada hasta que llega a cero. Los primeros frames
    // se reservan para calentar la vista real sin consumir el tiempo visible.
    if (this.countdown > 0) {
      if (!this.warmUp.freezeCountdownFrame()) this.tickCountdown(frameDt);
      this.updateMatch(frameDt, frame, true);
      return;
    }

    if (this.countdownGo > 0) {
      this.countdownGo = Math.max(0, this.countdownGo - frameDt);
      if (this.countdownGo === 0) this.callbacks.onCountdown(null);
    }

    this.updateMatch(frameDt, frame);
  };

  /** Avanza la cuenta atrás y avisa a React cuando cambia el segundo visible. */
  private tickCountdown(dt: number): void {
    this.countdown = Math.max(0, this.countdown - dt);
    const second = this.countdown > 0 ? Math.ceil(this.countdown) : 0;
    if (second !== this.countdownShown) {
      this.countdownShown = second;
      this.callbacks.onCountdown(second);
    }
    if (this.countdown === 0) this.countdownGo = MATCH_COUNTDOWN_GO_SECONDS;
  }

  private updateMenu(dt: number): void {
    this.menuCamera.yaw += CONFIG.camera.attractSpeed * dt;
    // Se usa el foco guardado y no `getActiveMap().spawn`: mientras un mapa
    // nuevo se construye en segundo plano, el mundo visible sigue siendo el
    // anterior y la cámara no debe saltar a las coordenadas del que viene.
    this.menuCamera.update(dt, this.menuFocus, 0, 0);
    this.world.update(dt);
    this.world.updateAmbient(dt);
    this.pickups?.update(dt);
  }

  private updateMatch(dt: number, frame: InputFrame, frozen = false): void {
    // Reparte la creación de capas pendientes antes de simular. La cuenta
    // atrás da margen suficiente para que todos los actores estén completos al
    // empezar a jugarse.
    this.prewarmActors();
    // La visibilidad de los FX se consulta muchas veces por frame con las
    // mismas anclas; la memoización solo es válida dentro de este frame.
    this.resetFxVisibilityCache();
    // Start/Escape pausan la partida. En mando, B (cancel) solo vuelve en los
    // menús: no pausa, para no provocar pausas accidentales al desmarcar. El
    // coste de comprobarlo antes de mover es despreciable y evita un frame de
    // movimiento fantasma.
    for (const player of this.views) {
      const snapshot = frame.snapshots.get(player.deviceId) ?? IDLE_INPUT;
      // Escape también cancela la colocación de un área. Mientras tanto la
      // pausa queda en Start; el siguiente Escape ya pausa con normalidad.
      const cancelsAim = snapshot.cancel && player.aoeAim !== null;
      if (
        snapshot.startPressed ||
        (snapshot.cancel && !snapshot.gamepad && !cancelsAim)
      ) {
        this.setPaused(true);
        this.callbacks.onPauseRequest();
        return;
      }
    }

    // La pose de impacto forzada se consume una vez por render, no por paso:
    // si un render ejecuta varios pasos fijos, el frame debe seguir viéndose.
    for (const player of this.matchPlayers) {
      const cast = player.activeCast;
      if (cast && cast.forcedFrames > 0) cast.forcedFrames--;
    }

    let simulated = 0;
    if (!frozen) {
      // A 144 Hz hay renders sin paso de simulación. Las pulsaciones de borde
      // se acumulan hasta el siguiente paso para no perderlas.
      this.inputBuffer.buffer(frame, this.views);
      this.simAccumulator = Math.min(
        this.simAccumulator + dt,
        FIXED_STEP * MAX_FIXED_STEPS
      );
      let steps = 0;
      while (
        this.simAccumulator >= FIXED_STEP - 1e-9 &&
        steps < MAX_FIXED_STEPS &&
        !this.matchOver
      ) {
        this.simulateStep(FIXED_STEP, frame, steps === 0);
        this.simAccumulator -= FIXED_STEP;
        simulated += FIXED_STEP;
        steps++;
      }
      if (this.simAccumulator < 0) this.simAccumulator = 0;
    }

    // La niebla se resuelve antes de sincronizar las copias: además de pintar
    // los círculos de visión, decide qué copia se ve en cada vista. Así el
    // bucle siguiente puede saltarse las ocultas, que no se dibujan pero sí
    // costaban posición, animación, vida y modelo cada frame.
    this.castDebug?.update(this.matchPlayers);
    this.updateVision(dt);

    // La simulación y la niebla se resuelven aquí; `matchView` solo sincroniza
    // los cuerpos visibles de cada viewport. El objeto de dependencias se
    // reutiliza para no asignar uno por render.
    const sync = this.matchViewSync;
    sync.views = this.views;
    sync.players = this.matchPlayers;
    sync.viewsByPlayer = this.playerViews;
    sync.viewSkies = this.viewSkies;
    sync.deathMarkers = this.deathMarkers;
    sync.playerBySlot = this.playerBySlot;
    sync.waterHeight = this.world.waterHeight;
    sync.debugHideActors = this.debugHideActors;
    sync.dt = dt;
    syncMatchView(sync);

    // El contorno se compone con la cámara ya colocada por la simulación de
    // este frame. Cada vista tiene su propio renderer y viewport.
    this.views.forEach((viewer, index) => {
      const outline = this.viewOutlines[index];
      const view = this.playerViews.get(viewer);
      if (outline && view) outline.frameUpdate(view.camera.entity, view.viewport);
    });

    // La barra es única por jugador: se actualiza una vez por frame, no una vez
    // por copia, y el overlay la proyecta después en cada viewport.
    for (const player of this.matchPlayers) {
      const xp = xpStatus(player.xp, this.xpPacing);
      const bar = this.viewOf(player).bar;
      bar.setFraction(player.alive ? player.hp / player.maxHp : 0);
      bar.setLevel(xp.level);
      bar.setXpFraction(xp.progress);
      bar.setArmorFraction(
        this.activeCastArmor(player) / Math.max(1, player.maxHp)
      );
      bar.setStatuses(player.statuses);
    }
    if (!this.debugHideBars) {
      this.healthBars.render(this.views, this.matchPlayers, this.playerViews);
    }
    if (!frozen && simulated > 0) {
      stepPassives(this.matchPlayers, simulated, this.hosts.status);
      stepParticipation(
        this.matchPlayers,
        simulated,
        this.matchElapsed,
        this.hosts.status
      );
    }

    this.world.update(dt);
    this.world.updateAmbient(dt);
    this.pickups?.update(
      // En partida los cooldowns de objetos siguen a la simulación; durante la
      // cuenta atrás se usa el reloj del render para no congelar las animaciones.
      frozen ? dt : simulated
    );
    this.combatFx.update(dt);
    this.flushPendingPopups();
    this.damageNumbers.update(dt);

    if (simulated > 0) {
      this.statsTimer += simulated;
      if (this.statsTimer >= MATCH_STATS_INTERVAL_SECONDS) {
        this.statsTimer = 0;
        this.emitMatchStats();
      }
    }
  }

  /**
   * Crea por tandas los estados de animación que faltan en las copias y, en
   * una segunda pasada, fuerza el bind de cada clip. El presupuesto es de 3 ms
   * por frame: el resto del tiempo sigue disponible para la simulación y la
   * cuenta atrás se dibuja con normalidad.
   */
  private prewarmActors(): void {
    if (this.prewarmIndex >= this.prewarmTasks.length) return;
    // La precarga solo tiene sentido durante la cuenta atrás: si el combate ya
    // empezó, las tareas restantes no deben seguir robando presupuesto al frame.
    if (this.countdown <= 0) {
      this.prewarmIndex = this.prewarmTasks.length;
      return;
    }
    const deadline = performance.now() + 3;
    while (this.prewarmIndex < this.prewarmTasks.length) {
      const task = this.prewarmTasks[this.prewarmIndex];
      // La cuenta atrás garantiza que no hay transiciones reales en curso. Si
      // ya empezó la partida, se deja el resto: forzar el bind con
      // `layer.play` cortaría una animación real.
      if (task.bind && this.countdown <= 0) {
        this.prewarmIndex = this.prewarmTasks.length;
        return;
      }
      if (task.kind === 'ability') {
        if (task.bind) {
          task.actor.prewarmAbilityBind(task.clip, task.terrain);
        } else {
          task.actor.prewarmAbility(task.clip, task.terrain);
        }
      } else if (task.bind) {
        task.actor.prewarmBind(task.animation);
      } else {
        task.actor.prewarmStep(task.animation);
      }
      this.prewarmIndex++;
      if (performance.now() >= deadline) break;
    }
  }

  /**
   * Un paso fijo de la simulación autoritativa. Todo lo que ocurre aquí es
   * independiente del framerate del render.
   */
  private simulateStep(
    stepDt: number,
    frame: InputFrame,
    firstStep: boolean
  ): void {
    // Cada paso tiene su propia foto de visibilidad. El render reutiliza la
    // última; el siguiente paso usa la que dejó el paso anterior.
    this.simulationStep += 1;
    // La caché de visibilidad de FX es válida solo con las posiciones actuales.
    this.resetFxVisibilityCache();
    this.matchElapsed += stepDt;
    // El modo consume el tick antes de mover a nadie: si se agota el tiempo,
    // la partida se cierra en el mismo instante y no se simula un frame extra.
    this.advanceGameMode(stepDt);
    if (this.matchOver) return;
    // El presupuesto de A* se reparte por paso de simulación.
    this.botNav?.beginFrame();
    // Vista compacta de lo que ya está en el aire. Se reutiliza el mismo
    // buffer en cada paso: los bots lo consumen dentro de este `simulateStep`.
    const hazards = this.botHazards.hazards;
    if (this.bots.size > 0) {
      buildBotHazards(this.projectiles, this.activeAoes, this.botHazards);
    } else {
      hazards.length = 0;
    }
    // La visión de equipo viene de la última foto de `refreshCombatVisibility`
    // (final del paso anterior); es la que corresponde a estas posiciones.
    // La zona objetivo es la misma para los cuatro equipos: se pide una vez.
    const objective = this.gameMode?.getBotObjective() ?? undefined;
    for (const team of TEAM_ORDER) {
      const view = this.botWorldViews[team];
      view.visibleSlots = this.visibleByTeam[team];
      view.atmosphere = this.atmosphere;
      view.objective = objective;
      view.teamScores = this.teamScores;
      view.scoreTarget = this.scoreGoal;
      view.xpPacing = this.xpPacing;
    }

    for (const player of this.matchPlayers) {
      const bot = player.isBot ? this.bots.get(player.slot) : null;
      const input = bot
        ? bot.update(
            stepDt,
            player,
            this.matchPlayers,
            this.world.colliders,
            this.pickupKnowledge[player.team],
            hazards,
            this.botWorldViews[player.team],
            this.activeShields
          )
        : this.inputBuffer.resolve(player, frame, firstStep);
      stepPlayerSystem(this.hosts.player, player, input, stepDt);
      // Defensivo: si alguna fase de `stepPlayer` llegara a cerrar la partida,
      // el resto de jugadores no debería seguir actuando.
      if (this.matchOver) break;
    }

    // Los observadores ya no se moverán hasta el siguiente paso. Se tira la
    // caché que pudieran haber llenado efectos creados durante `stepPlayer`
    // para que las fases de resolución usen las posiciones finales.
    this.resetFxVisibilityCache();

    // Los estados se cobran antes de los golpes del paso. Corre con el reloj
    // fijo de simulación para que no dependa del framerate.
    if (!this.matchOver) {
      stepStatusesSystem(
        this.matchPlayers,
        stepDt,
        this.hosts.damage,
        () => this.matchOver
      );
    }

    // El daño residual del clima se cobra una vez por tick y antes de resolver
    // golpes: así un Pokémon que ya estaba a 1 PV no muere por arena o granizo.
    if (!this.matchOver) {
      this.atmosphereTick = stepAtmosphere(
        this.matchPlayers,
        stepDt,
        this.atmosphere,
        this.atmosphereTick,
        this.hosts.atmosphere
      );
    }

    // Cada fase puede cerrar la partida; el resto no debe ejecutarse en el
    // mismo paso. El orden es fijo y reproducible: casts instantáneos (haces y
    // áreas sin retardo) → golpes de dash → melee → proyectiles → áreas.
    if (!this.matchOver) {
      this.resolveQueuedCasts();
      if (!this.matchOver) stepActiveShields(this.hosts.shield, stepDt);
      if (!this.matchOver) stepInstantHits(this.hosts.hit);
      if (!this.matchOver) stepMeleeHits(this.hosts.hit);
      if (!this.matchOver) stepProjectiles(this.hosts.projectile, stepDt);
      if (!this.matchOver) stepGrapples(this.hosts.grapple, stepDt);
      if (!this.matchOver) stepActiveAoes(this.hosts.aoe, stepDt);
      if (!this.matchOver) stepPendingAoeEnds(this.hosts.aoe, stepDt);
      if (!this.matchOver) this.pickups?.collect(this.matchPlayers, this.pickupHandlers);
    }

    // La visibilidad del siguiente paso debe reflejar las posiciones finales
    // de este, no las del render anterior. El render reutilizará esta foto.
    this.refreshCombatVisibility();
  }

  private updateCamera(
    player: MatchPlayerState,
    input: DeviceInputSnapshot,
    dt: number
  ): void {
    updatePlayerCamera(this.viewOf(player).camera, player, input, dt);
  }

  
  
  
  /**
   * Comprueba si un objetivo cae dentro del barrido de un dash. Solo cuenta el
   * tramo que queda por delante del punto de partida (`dirX/dirZ`): si no, el
   * semicírculo trasero golpea a un rival que el dash ya está dejando atrás.
   * También descarta los objetivos tapados por un obstáculo. Se usa al detectar
   * el golpe y otra vez al resolverlo, por si el objetivo se ha movido.
   */
  private dashSweepHits(
    target: MatchPlayerState,
    ax: number,
    az: number,
    bx: number,
    bz: number,
    dirX: number,
    dirZ: number,
    reach: number
  ): boolean {
    if ((target.x - ax) * dirX + (target.z - az) * dirZ < 0) return false;
    if (pointSegmentDistance(target.x, target.z, ax, az, bx, bz) > reach) {
      return false;
    }
    const closest = closestPointOnSegment(target.x, target.z, ax, az, bx, bz);
    return !segmentBlockedByColliders(
      closest.x,
      closest.z,
      target.x,
      target.z,
      this.world.colliders
    );
  }

  
  private buffMultiplier(player: MatchPlayerState, stat: BuffStat): number {
    let multiplier = 1;
    for (const buff of player.buffs) {
      if (buff.stat === stat) multiplier *= buff.multiplier;
    }
    return multiplier;
  }

  /**
   * Reaparece en el punto de origen del equipo con 2 s de invulnerabilidad.
   * Los cooldowns del kit no se reinician: solo el del instinto activo.
   */
  private respawnPlayer(player: MatchPlayerState): void {
    const resolved = this.resolvePosition(player, player.spawn.x, player.spawn.z);
    this.revivePlayer(player, resolved.x, resolved.z, 1);
    this.combatFx.spawnBuff(player.x, player.z, [255, 255, 255], 1.1);
  }

  /**
   * Intenta evolucionar al Pokémon de `player`.
   *
   * Requisitos: estar vivo, tener el nivel de XP suficiente para la evolución
   * de su especie, no estar siendo visto por ningún rival («oculto») y no
   * tener una acción de combate en curso. La transformación la aplica
   * `matchSession`, que cambia stats, moveset y modelo.
   */
  private evolvePlayer(player: MatchPlayerState): boolean {
    if (!player.alive || player.enemiesSeeing > 0) return false;
    if (
      player.activeCast !== null ||
      player.aoeAim !== null ||
      player.dash !== null ||
      player.stunTimer > 0
    ) {
      return false;
    }
    if (
      !evolutionLevelReached(
        player.pokemonId,
        levelFromXp(player.xp, this.xpPacing)
      )
    ) {
      return false;
    }
    if (!evolvePlayerSession(this.matchSessionHost, player)) return false;
    this.combatFx.spawnBuff(player.x, player.z, player.accent, 1.35);
    return true;
  }

  /**
   * Devuelve a la vida al jugador en `(x, z)` con una fracción de su vida
   * máxima. Comparten este reinicio el respawn de la base y las habilidades de
   * revivir, que conservan el punto donde cayó el aliado.
   */
  private revivePlayer(
    player: MatchPlayerState,
    x: number,
    z: number,
    hpFraction: number
  ): void {
    this.removeDeathMarker(player.slot);
    player.x = x;
    player.z = z;
    player.facing = facingToCenter(player.team, x, z);
    player.vx = 0;
    player.vz = 0;
    player.hp = Math.max(
      1,
      Math.round(player.maxHp * clamp(hpFraction, 0, 1))
    );
    player.alive = true;
    player.respawnTimer = 0;
    player.invulnerableTimer = CONFIG.combat.invulnerabilitySeconds;
    player.stunTimer = 0;
    player.hurtTimer = 0;
    player.dash = null;
    player.knockback = null;
    player.grapplePinned = false;
    this.cancelCast(player);
    this.cancelTargetGrapple(player);
    // Al reaparecer no debe quedar ninguna colocación abierta.
    this.cancelAoeAim(player);
    this.clearRepeatCooldown(player);
    player.deathFade = 0;
    // Los enfriamientos y las cargas siguen corriendo durante la muerte y se
    // conservan al reaparecer, también para el instinto común.
    player.buffs = [];
    player.slowMultiplier = 1;
    player.statuses = [];
    player.damageReductionTimer = 0;
    player.damageReduction = 0;
    player.shieldSpeedMultiplier = 1;
    breakRegen(player);
    player.animation = 'idle';
    player.playback = 1;
    // El HUD lee estos campos hasta el primer frame de movimiento: deben
    // reflejar el terreno del punto de reaparición, no el de la vida anterior.
    player.terrain = terrainAt(player.x, player.z);
    const terrainEffect = terrainSpeedEffect(player.terrain, player.types);
    player.terrainMultiplier = terrainEffect.multiplier;
    player.terrainSpeedReason = terrainEffect.reason;
    player.concealment = terrainConcealment(player.terrain, player.types);
    player.submerge = 0;
  }

  /** Revive desde un área a un aliado caído, en el punto de su marcador. */
  private reviveAoeAlly(
    target: AoeFallenAlly<MatchPlayerState>,
    fraction: number,
    def: AbilityDef,
    caster: MatchPlayerState
  ): boolean {
    const player = target.player;
    if (player.alive) return false;
    // El marcador debe estar en línea con el centro del área: un muro, una roca
    // o una cordillera entre ambos impide revivir, igual que impide el daño.
    if (!target.lineOfSight) return false;
    this.revivePlayer(player, player.x, player.z, fraction);
    this.recordSupport(caster, player, 'revive');
    this.showHealPopup(player, player.hp, caster);
    this.combatFx.spawnBuff(player.x, player.z, def.color, 1.1);
    // La XP de revivir premia al lanzador, igual que la de curación: el
    // aliado recupera su vida, pero el logro de devolverlo al combate es suyo.
    this.awardXp(caster, 'revive', XP_REWARDS.revive);
    return true;
  }

  /**
   * Deja una marca en el punto del KO, con una copia por vista aliada. La marca
   * es información de equipo: solo se crea en las vistas del equipo del Pokémon
   * caído, aunque el cuerpo esté fuera de la niebla.
   */
  private spawnDeathMarker(target: MatchPlayerState): void {
    const asset = this.assetFor(target.pokemonId);
    const terrain = terrainAt(target.x, target.z);
    const onWater = terrain === 'waterLow' || terrain === 'waterHigh';
    const y = onWater
      ? this.world.waterHeight + DEATH_MARKER_WATER_LIFT
      : DEATH_MARKER_GROUND_Y;

    const markers: Array<DeathMarker | null> = this.views.map(() => null);
    this.views.forEach((viewer, index) => {
      if (viewer.team !== target.team) return;
      const layer = this.viewLayers[index];
      if (!layer) return;
      const marker = new DeathMarker(
        this.app,
        target.x,
        target.z,
        y,
        asset?.portrait ?? null
      );
      marker.setRespawnCountdown(target.respawnTimer);
      marker.setLayer(layer.id);
      marker.faceCamera(this.viewOf(viewer).camera.position);
      markers[index] = marker;
    });
    if (markers.some((marker) => marker !== null)) {
      this.deathMarkers.set(target.slot, markers);
    }
  }

  private removeDeathMarker(slot: number): void {
    const markers = this.deathMarkers.get(slot);
    if (!markers) return;
    for (const marker of markers) marker?.destroy();
    this.deathMarkers.delete(slot);
  }

  
  
  /** Cancela la colocación previa de un área y retira su aviso del suelo. */
  private cancelAoeAim(player: MatchPlayerState): void {
    const aim = player.aoeAim;
    if (!aim) return;
    aim.marker.destroy();
    player.aoeAim = null;
  }

  /** Cancela el casteo activo y retira sus marcas del suelo. */
  private cancelCast(player: MatchPlayerState): void {
    this.cancelOwnerGrapple(player);
    // Antes del startup un golpe no retira la colocación previa: el aviso solo
    // se pierde si el lanzador muere. El respawn lo limpia aparte.
    if (!player.alive) this.cancelAoeAim(player);
    const cast = player.activeCast;
    if (!cast) {
      player.castClip = null;
      player.castClipTime = null;
      return;
    }
    // Marca el casteo como cancelado antes de soltarlo: si su efecto ya estaba
    // en `queuedCasts`, la fase de resolución lo descartará.
    cast.canceled = true;
    // Un casteo cortado acorta también su efecto: el área persistente deja de
    // hacer ticks y su efecto 3D se retira en el acto, sea cual sea el casteo.
    this.cutCastAoes(cast);
    cast.marker?.destroy();
    cast.lane?.destroy();
    cast.armorFx?.destroy();
    cast.armorFx = null;
    if (cast.hiddenCaster) player.hidden = false;
    if (cast.invulnerableCaster) player.invulnerableTimer = 0;
    player.activeCast = null;
    player.castClip = null;
    player.castClipTime = null;
  }

  /** Retira las áreas persistentes que creó un casteo interrumpido. */
  private cutCastAoes(cast: ActiveCast): void {
    for (let index = this.activeAoes.length - 1; index >= 0; index--) {
      const aoe = this.activeAoes[index];
      if (aoe.cast !== cast) continue;
      aoe.fx?.destroy();
      this.activeAoes.splice(index, 1);
    }
  }

  /** Suelta el gancho de un lanzador cuyo casteo se cancela o termina. */
  private cancelOwnerGrapple(player: MatchPlayerState): void {
    for (let index = this.grapples.length - 1; index >= 0; index--) {
      const grapple = this.grapples[index];
      if (grapple.owner !== player) continue;
      grapple.visual?.destroy();
      grapple.visual = null;
      grapple.link?.destroy();
      grapple.link = null;
      if (grapple.target) grapple.target.grapplePinned = false;
      player.grapplePinned = false;
      this.grapples.splice(index, 1);
    }
  }

  /** Suelta cualquier gancho que esté arrastrando a este jugador. */
  private cancelTargetGrapple(player: MatchPlayerState): void {
    for (let index = this.grapples.length - 1; index >= 0; index--) {
      const grapple = this.grapples[index];
      if (grapple.target !== player) continue;
      grapple.visual?.destroy();
      grapple.visual = null;
      grapple.link?.destroy();
      grapple.link = null;
      player.grapplePinned = false;
      this.grapples.splice(index, 1);
      this.syncGrappleCast(grapple.owner, grapple.elapsed);
    }
  }

  private clearRepeatCooldown(player: MatchPlayerState): void {
    player.repeatAbilityId = null;
    player.repeatAbilityCount = 0;
    player.repeatAbilityAt = 0;
  }

  /**
   * Calcula el enfriamiento real de un lanzamiento. Las habilidades con
   * `repeatCooldown` acumulan una racha mientras se repitan sin cambiar de
   * habilidad ni dejar pasar la ventana de reinicio.
   */
  private cooldownForCast(
    player: MatchPlayerState,
    abilityId: string,
    def: AbilityDef
  ): number {
    const repeat = def.cooldownRepeat;
    if (!repeat || repeat.step <= 0 || repeat.max <= 0) {
      this.clearRepeatCooldown(player);
      return def.cooldown;
    }
    const continues =
      player.repeatAbilityId === abilityId &&
      this.matchElapsed - player.repeatAbilityAt <= repeat.resetAfter;
    player.repeatAbilityCount = continues ? player.repeatAbilityCount + 1 : 0;
    player.repeatAbilityId = abilityId;
    player.repeatAbilityAt = this.matchElapsed;
    const extra = Math.min(player.repeatAbilityCount * repeat.step, repeat.max);
    return def.cooldown * (1 + extra);
  }

  private castAbility(player: MatchPlayerState, slotIndex: number): void {
    if (!player.alive || this.matchOver) return;
    // Dormido o paralizado no puede usar habilidades aunque la entrada siga
    // pulsada. La parálisis no cancela un casteo ya iniciado.
    if (hasStatus(player, 'asleep') || hasStatus(player, 'paralyzed')) return;
    if (player.activeCast || player.dash) return;
    // Las habilidades instantáneas de este frame aún no se han ejecutado: sin
    // esta comprobación se podrían encolar dos (p. ej. dash + haz) pulsando
    // dos botones a la vez, y se gastarían ambos enfriamientos.
    if (this.hasQueuedCast(player)) return;
    const abilityId = player.abilityIds[slotIndex];
    if (!abilityId) return;
    const baseDef = ABILITY_DEFS[abilityId];
    if (!baseDef) return;
    if ((player.charges[slotIndex] ?? 0) <= 0) return;
    // Mientras Protección está activa no se puede usar ninguna otra habilidad.
    if (player.damageReductionTimer > 0) return;

    // La animación de los instintos comunes ya vive en su `presentation`.
    const def = baseDef;

    // Si hay un área esperando confirmación, este toque no vuelve a colocar.
    const aim = player.aoeAim;
    if (aim) {
      if (aim.slotIndex !== slotIndex) return;
      player.aoeAim = null;
      aim.marker.destroy();
      const reach = Math.hypot(aim.x - player.x, aim.z - player.z);
      const cone = aim.def.area.kind === 'cone';
      this.startCast(player, slotIndex, abilityId, def, {
        targetX: cone ? player.x : aim.x,
        targetZ: cone ? player.z : aim.z,
        dirX: aim.dirX,
        dirZ: aim.dirZ,
        reach: cone ? 0 : reach
      });
      return;
    }
    // Las áreas colocables se anuncian primero: el primer toque enseña el
    // aviso movible y el segundo lo lanza. Los bots y las áreas circulares
    // pegadas al lanzador conservan el lanzamiento inmediato.
    if (this.shouldAimAoe(def, player)) {
      this.startAoeAim(player, slotIndex, def);
      return;
    }
    this.startCast(player, slotIndex, abilityId, def);
  }

  /** ¿Esta área debe pedir colocación previa con el stick derecho? */
  private shouldAimAoe(
    def: AbilityDef,
    player: MatchPlayerState
  ): def is AoeAbilityDef {
    if (def.shape !== 'aoe') return false;
    // Solo los humanos colocan; los bots deciden su punto y pulsan una vez.
    if (!this.views.includes(player)) return false;
    // Las áreas pegadas al lanzador no tienen un punto que mover; los conos sí
    // tienen un rumbo que se puede apuntar antes de empezar el startup.
    if (def.area.followCaster === true && def.area.kind !== 'cone') return false;
    if (def.prepareMovement) return false;
    return def.area.kind === 'cone' || def.area.range > 0.01;
  }

  /** Crea la marca movible del primer toque (stick derecho). */
  private startAoeAim(
    player: MatchPlayerState,
    slotIndex: number,
    def: AoeAbilityDef
  ): void {
    const castYaw = attackYaw(player);
    // El cuerpo no adopta el rumbo del aviso hasta que empieza el startup y
    // conserva su movimiento normal: la colocación previa solo mueve la marca,
    // no frena ni gira al lanzador.
    const dirX = Math.sin(castYaw);
    const dirZ = Math.cos(castYaw);
    const range = Math.max(0.1, def.area.range);
    const cone = def.area.kind === 'cone';
    const teamAccent = TEAM_INFO[player.team].accent;
    const owner: TelegraphOwner = { slot: player.slot, team: player.team };
    const marker = this.spawnAoeMarker(
      def,
      cone ? player.x : player.x + dirX * range,
      cone ? player.z : player.z + dirZ * range,
      dirX,
      dirZ,
      teamAccent,
      owner,
      0,
      AOE_AIM_MARKER_SECONDS,
      cone
        ? () => this.abilitySightColliders(player)
        : this.world.colliders
    );
    const aim: AoeAimState = {
      def,
      slotIndex,
      marker,
      x: player.x + dirX * range,
      z: player.z + dirZ * range,
      dirX,
      dirZ,
      offsetX: dirX * range,
      offsetZ: dirZ * range,
      range
    };
    player.aoeAim = aim;
    // El punto inicial también respeta muros y el alcance máximo.
    this.clampAoeAim(player, aim);
    this.syncAoeAimMarker(player, aim);
  }

  /** Ajusta el punto de colocación al alcance y a la línea de visión. */
  private clampAoeAim(player: MatchPlayerState, aim: AoeAimState): void {
    clampAoeAimPoint(
      aim,
      player.x,
      player.z,
      aim.range,
      this.world.colliders,
      CONFIG.combat.aoeSightPadding,
      player.facing
    );
  }

  /** Recoloca la marca movible (círculo) o gira el cono desde el lanzador. */
  private syncAoeAimMarker(
    player: MatchPlayerState,
    aim: AoeAimState
  ): void {
    if (aim.def.area.kind === 'cone') {
      aim.marker.setCenter?.(player.x, player.z);
      aim.marker.setDirection?.(aim.dirX, aim.dirZ);
      return;
    }
    aim.marker.setCenter?.(aim.x, aim.z);
    aim.marker.setDirection?.(aim.dirX, aim.dirZ);
  }

  /**
   * Colocación previa de un área: mueve el aviso con el stick derecho y
   * confirma con el mismo botón de la habilidad o con A/X (Enter en teclado),
   * además de cancelar con B/Círculo. Un golpe no la retira: la colocación solo
   * se interrumpe al empezar el startup o si el lanzador muere.
   */
  private stepAoeAim(
    player: MatchPlayerState,
    input: DeviceInputSnapshot,
    dt: number
  ): void {
    const aim = player.aoeAim;
    if (!aim) return;

    if (input.cancel) {
      this.cancelAoeAim(player);
      return;
    }

    const cone = aim.def.area.kind === 'cone';
    if (cone) {
      // El ángulo del cono es el propio apuntado: sigue al yaw al instante,
      // también en el frame de confirmación, para que el startup arranque con
      // el rumbo actual del stick. El vértice vive en el lanzador, así que el
      // punto guía lo acompaña y moverse no altera el ángulo.
      const yaw = player.aimYaw;
      if (yaw !== null) {
        aim.dirX = Math.sin(yaw);
        aim.dirZ = Math.cos(yaw);
      }
      aim.x = player.x + aim.dirX * aim.range;
      aim.z = player.z + aim.dirZ * aim.range;
    }

    // Confirmar con el mismo botón de la habilidad o con A/X/Enter.
    if (input.confirm || this.abilityPressed(input, aim.slotIndex)) {
      const abilityId = player.abilityIds[aim.slotIndex];
      const def = abilityId ? ABILITY_DEFS[abilityId] : undefined;
      if (!abilityId || !def || (player.charges[aim.slotIndex] ?? 0) <= 0) {
        this.cancelAoeAim(player);
        return;
      }
      player.aoeAim = null;
      aim.marker.destroy();
      this.startCast(player, aim.slotIndex, abilityId, def, {
        targetX: cone ? player.x : aim.x,
        targetZ: cone ? player.z : aim.z,
        dirX: aim.dirX,
        dirZ: aim.dirZ,
        reach: cone ? 0 : Math.hypot(aim.x - player.x, aim.z - player.z)
      });
      return;
    }

    // Cambiar de habilidad cancela la colocación y lanza la nueva.
    for (let slot = 0; slot < 4; slot++) {
      if (slot === aim.slotIndex || !this.abilityPressed(input, slot)) continue;
      this.cancelAoeAim(player);
      this.castAbility(player, slot);
      return;
    }
    if (input.commonAbility) {
      this.cancelAoeAim(player);
      this.castAbility(player, 4);
      return;
    }

    // El círculo se guarda como desplazamiento respecto al lanzador: al
    // moverse conserva la distancia y el rumbo elegidos. El stick cambia ese
    // desplazamiento y el alcance máximo lo recorta.
    if (!cone) {
      const aimLength = Math.hypot(input.aimX, input.aimY);
      if (aimLength > 0.001) {
        const yaw = player.cameraYaw;
        const forwardX = -Math.sin(yaw);
        const forwardZ = -Math.cos(yaw);
        const rightX = Math.cos(yaw);
        const rightZ = -Math.sin(yaw);
        let dx = rightX * input.aimX + forwardX * input.aimY;
        let dz = rightZ * input.aimX + forwardZ * input.aimY;
        const length = Math.hypot(dx, dz);
        if (length > 1e-4) {
          dx /= length;
          dz /= length;
          const step =
            CONFIG.combat.aoeAimSpeed *
            dt *
            Math.min(1, aimLength);
          aim.offsetX += dx * step;
          aim.offsetZ += dz * step;
        }
      }
      placeAoeAimOffset(aim, player.x, player.z, aim.range);
    }
    // El punto efectivo se recorta a los muros y a la línea de visión, pero el
    // desplazamiento deseado se conserva: si el obstáculo se despeja, el aviso
    // recupera la distancia elegida.
    this.clampAoeAim(player, aim);
    this.syncAoeAimMarker(player, aim);
  }

  /** Estado de un botón de habilidad en el snapshot actual. */
  private abilityPressed(
    input: DeviceInputSnapshot,
    slotIndex: number
  ): boolean {
    switch (slotIndex) {
      case 0:
        return input.ability1;
      case 1:
        return input.ability2;
      case 2:
        return input.ability3;
      case 3:
        return input.ability4;
      default:
        return false;
    }
  }

  /** Crea la telegrafía de un área con la geometría que declara su contrato. */
  private spawnAoeMarker(
    def: AoeAbilityDef,
    x: number,
    z: number,
    dirX: number,
    dirZ: number,
    teamAccent: readonly [number, number, number],
    owner: TelegraphOwner,
    windup: number,
    effectDuration: number,
    sight: AoeSightSource
  ): TelegraphHandle {
    if (aoeShapeOf(def) === 'cone') {
      return this.combatFx.spawnAoeConeTelegraph(
        x,
        z,
        dirX,
        dirZ,
        aoeRadius(def) + maxHitRadius(),
        abilityHalfAngle(def),
        teamAccent,
        windup,
        effectDuration,
        owner,
        sight
      );
    }
    const colliders =
      typeof sight === 'function' ? sight() : sight;
    if (aoeCirclesOf(def).length > 0) {
      return spawnGroupedAoeTelegraph(
        this.combatFx,
        def,
        x,
        z,
        dirX,
        dirZ,
        teamAccent,
        windup,
        effectDuration,
        owner,
        colliders
      );
    }
    return this.combatFx.spawnAoeTelegraph(
      x,
      z,
      aoeRadius(def) + maxHitRadius(),
      teamAccent,
      windup,
      effectDuration,
      owner,
      colliders
    );
  }

  /**
   * Inicia el casteo real. `placement` fija el punto elegido durante la
   * colocación previa; sin él, el área se coloca en la dirección de apuntado.
   */
  private startCast(
    player: MatchPlayerState,
    slotIndex: number,
    abilityId: string,
    def: AbilityDef,
    placement?: {
      targetX: number;
      targetZ: number;
      dirX: number;
      dirZ: number;
      reach: number;
    }
  ): void {
    if (!player.alive || this.matchOver) return;
    // El bloqueo por sueño o parálisis se comprueba al iniciar: un casteo ya
    // empezado sigue su curso aunque el estado entre a mitad.
    if (hasStatus(player, 'asleep') || hasStatus(player, 'paralyzed')) return;
    const maxCharges = abilityMaxCharges(def);
    if ((player.charges[slotIndex] ?? 0) <= 0) return;

    // Cualquier habilidad usada corta la regeneración pasiva.
    breakRegen(player);
    // Antes de ejecutar una habilidad direccional, el cuerpo gira hacia el
    // apuntado (stick derecho si está desviado). Así el lanzamiento y el cuerpo
    // coinciden; después sigue el flujo normal de startup/activo/recuperación.
    const castYaw = placement
      ? Math.atan2(placement.dirX, placement.dirZ)
      : attackYaw(player);
    if (def.shape !== 'self') player.facing = castYaw;
    // Atacar desde la protección de spawn la retira: la invulnerabilidad
    // defensiva no debe servir para lanzar gratis una rotación ofensiva. Los
    // buffs y dash de estado (Protección, Impulso, Agilidad) no la rompen.
    if (
      player.invulnerableTimer > 0 &&
      (abilityPower(def) > 0 ||
        abilityHasFrozen(def) ||
        abilityStatuses(def).length > 0)
    ) {
      player.invulnerableTimer = 0;
    }
    const cooldown = this.cooldownForCast(player, abilityId, def);
    const availableCharges = Math.min(
      player.charges[slotIndex] ?? 0,
      maxCharges
    );
    player.charges[slotIndex] = availableCharges - 1;
    // Recarga secuencial: si ya había una carga pendiente, el temporizador en
    // curso no se reinicia al gastar otra. Solo arranca uno nuevo cuando la
    // habilidad estaba llena o el ciclo anterior ya había terminado.
    if (
      player.charges[slotIndex] < maxCharges &&
      player.cooldowns[slotIndex] <= 0.0001
    ) {
      player.cooldowns[slotIndex] = cooldown;
      player.cooldownTotals[slotIndex] = cooldown;
    }
    // Las habilidades pensadas para usarse en movimiento conservan la inercia:
    // poner la velocidad a cero producía un frenazo brusco y luego el jugador
    // volvía a acelerar, justo el efecto que no queremos en Protección.
    if (!def.preserveMomentum) {
      player.vx = 0;
      player.vz = 0;
    }

    const asset = this.assetFor(player.pokemonId) ?? null;
    const plan = buildCastPlan(
      def,
      {
        clipDuration: (clip) =>
          asset
            ? (resolveAbilityModelClip(
                asset.model,
                clip,
                player.terrain
              )?.track.duration ?? null)
            : null
      }
    );
    let dirX = placement ? placement.dirX : Math.sin(castYaw);
    let dirZ = placement ? placement.dirZ : Math.cos(castYaw);
    // Los haces y los dashes fijan la ayuda de apuntado al empezar la carga:
    // el carril del haz se recoloca después con el jugador y se recorta contra
    // los colliders, mientras que el dash mantiene la dirección elegida al
    // iniciarse. Los proyectiles la consultan al salir, cuando la dirección
    // real ya no puede cambiar (ver `executeProjectile`). Los dashes solo se
    // asisten hacia rivales, nunca hacia aliados.
    if (def.shape === 'beam' || def.shape === 'dash') {
      const assisted = this.aimAssistDirection(player, def, dirX, dirZ);
      if (assisted) {
        dirX = assisted.dirX;
        dirZ = assisted.dirZ;
        // El cuerpo acompaña al disparo corregido: primero gira, luego el haz.
        player.facing = Math.atan2(dirX, dirZ);
      }
    }
    // Las habilidades de área no se pueden colocar detrás de un obstáculo:
    // el centro se detiene antes del primer collider. Los haces hacen lo
    // mismo para que el carril y el haz terminen en el mismo punto.
    let reach: number;
    let targetX: number;
    let targetZ: number;
    if (placement) {
      targetX = placement.targetX;
      targetZ = placement.targetZ;
      reach = placement.reach;
    } else {
      reach =
        def.shape === 'aoe'
          ? raycastColliderDistance(
              player.x,
              player.z,
              dirX,
              dirZ,
              aoeCastRange(def),
              this.world.colliders,
              CONFIG.combat.aoeSightPadding
            )
          : def.shape === 'beam'
            ? Math.max(
                0.1,
                raycastColliderDistance(
                  player.x,
                  player.z,
                  dirX,
                  dirZ,
                  abilityRange(def),
                  this.world.colliders
                )
              )
            : def.shape === 'melee' || def.shape === 'projectile'
              ? abilityRange(def)
              : 0;
      targetX = player.x + dirX * reach;
      targetZ = player.z + dirZ * reach;
    }
    const teamAccent = TEAM_INFO[player.team].accent;
    // Las barreras enemigas solo recortan la telegrafía de los conos. La fuente
    // dinámica deja que la marca siga el recorte si la barrera se mueve con su
    // lanzador durante la preparación.
    const aoeSight: AoeSightSource =
      def.shape === 'aoe' && def.area.kind === 'cone'
        ? () => this.abilitySightColliders(player)
        : this.world.colliders;
    // Las marcas propias se pueden ocultar a los aliados: la vista del lanzador
    // las dibuja, pero las demás vistas de su mismo equipo no (ver
    // `CONFIG.telegraphs.hideAllied`).
    const owner: TelegraphOwner = { slot: player.slot, team: player.team };
    // Las marcas solo existen si hay preparación visible. Las habilidades
    // instantáneas crean su propio aviso en el ejecutor.
    const marker =
      def.startUp.time > 0 && def.shape === 'melee'
        ? this.combatFx.spawnAoeConeTelegraph(
            player.x,
            player.z,
            dirX,
            dirZ,
            abilityRange(def) + maxHitRadius(),
            abilityHalfAngle(def),
            teamAccent,
            def.startUp.time,
            0.15,
            owner,
            this.world.colliders
          )
        : def.startUp.time > 0 && def.shape === 'aoe'
          ? this.spawnAoeMarker(
              def,
              targetX,
              targetZ,
              dirX,
              dirZ,
              teamAccent,
              owner,
              def.startUp.time,
              Math.max(0.1, aoeDuration(def)),
              aoeSight
            )
        : null;
    const lane =
      def.startUp.time > 0 && def.shape === 'beam'
        ? this.combatFx.spawnBeamLane(
            player.x,
            player.z,
            targetX,
            targetZ,
            abilityRadius(def) + maxHitRadius(),
            teamAccent,
            def.startUp.time,
            def.beamStyle,
            owner
          )
        : null;

    const cast: ActiveCast = {
      def,
      slotIndex,
      elapsed: 0,
      plan,
      effectAt: plan.effectAt,
      fired: false,
      canceled: false,
      forcedPose: null,
      forcedFrames: 0,
      hiddenCaster: false,
      invulnerableCaster: false,
      marker,
      lane,
      armorFx: null,
      armorRemaining: abilityArmor(def),
      targetX,
      targetZ,
      originX: targetX,
      originZ: targetZ,
      dirX,
      dirZ,
      aimBaseYaw: Math.atan2(dirX, dirZ),
      reach
    };
    player.activeCast = cast;

    // Aura tenue mientras la armadura está activa. La ventana corta dura el
    // startup; la de `phase: 'entire'` dura todo el casteo. Se destruye al
    // cancelar o terminar el casteo para no dejarla pegada al cuerpo.
    if (abilityArmor(def) > 0) {
      const armorDuration =
        abilityArmorWindow(def) === 'cast'
          ? abilityTotalTime(def)
          : def.startUp.time;
      cast.armorFx = this.combatFx.spawnArmorAura(
        player,
        player.accent,
        Math.max(0.7, player.hitRadius * 1.8),
        armorDuration
      );
    }

    // Las áreas avisan de que empieza el lanzamiento antes de cualquier
    // preparación. El centro todavía es el fijado al pulsar la habilidad.
    if (def.shape === 'aoe') {
      emitAoeEventSystem(
      this.hosts.aoeResolution,
      'start',
      player,
      def,
      targetX,
      targetZ,
      dirX,
      dirZ,
      0
    );
    }

    // Startup cero: el efecto se resuelve en la fase común de este mismo frame.
    if (plan.effectAt <= 0) {
      cast.fired = true;
      this.queueCast(player, def, targetX, targetZ, marker, dirX, dirZ, cast);
      armHitFrame(this.hosts.cast, player, cast);
    }

    applyCastPresentation(this.hosts.cast, player, cast);
  }

  /** ¿Tiene este jugador una habilidad instantánea esperando resolución? */
  private hasQueuedCast(player: MatchPlayerState): boolean {
    return this.queuedCasts.some((cast) => cast.player === player);
  }

  /**
   * Aplaza la ejecución de una habilidad hasta la fase común del final del
   * frame. La preparación y el enfriamiento se cobran en el acto; el efecto
   * (daño, control, proyectil, área o dash) espera a que todos los jugadores
   * hayan tenido su turno.
   */
  private queueCast(
    player: MatchPlayerState,
    def: AbilityDef,
    targetX: number | undefined,
    targetZ: number | undefined,
    marker: TelegraphHandle | null | undefined,
    dirX: number | undefined,
    dirZ: number | undefined,
    activeCast: ActiveCast
  ): void {
    this.queuedCasts.push({
      player,
      def,
      targetX,
      targetZ,
      marker,
      dirX,
      dirZ,
      activeCast
    });
  }

  /** Ejecuta las habilidades instantáneas encoladas en orden de lanzamiento. */
  private resolveQueuedCasts(): void {
    if (this.queuedCasts.length === 0) return;
    const casts = this.queuedCasts;
    const spare = this.queuedCastsSpare;
    // Se intercambian los buffers: lo que se encole durante esta fase va al
    // otro array y el recorrido se libera en el siguiente intercambio. Antes se
    // asignaba un array nuevo por cada tanda de habilidades instantáneas.
    spare.length = 0;
    this.queuedCasts = spare;
    this.queuedCastsSpare = casts;
    for (const cast of casts) {
      // Un golpe anterior de esta misma tanda pudo cerrar la partida.
      if (this.matchOver) break;
      // El casteo pudo cancelarse (control, KO, choque, respawn) entre el
      // encolado y esta fase. En ese caso su efecto ya no debe salir.
      if (cast.activeCast.canceled) continue;
      this.executeAbility(
        cast.player,
        cast.def,
        cast.targetX,
        cast.targetZ,
        cast.marker,
        cast.dirX,
        cast.dirZ,
        cast.activeCast
      );
    }
  }

  /**
   * Ejecuta el efecto de una habilidad cuando su presentación llega al
   * `HitFrame` (`plan.effectAt`). Los bloqueos y la animación ya los lleva el
   * `ActiveCast`; aquí solo se aplica el efecto de gameplay.
   */
  private executeAbility(
    player: MatchPlayerState,
    def: AbilityDef,
    targetX?: number,
    targetZ?: number,
    marker?: TelegraphHandle | null,
    dirX?: number,
    dirZ?: number,
    activeCast?: ActiveCast
  ): void {
    // El sonido va con el efecto real, no con el inicio del startup: en
    // habilidades cargadas el golpe suena cuando sale, no cuando se prepara.
    playAbilityCast(def);

    CAST_EFFECTS({
      player,
      def,
      combatFx: this.combatFx,
      showHealPopup: (target, amount) => {
        this.showHealPopup(target, amount, player);
        this.awardXp(target, 'healing', amount * XP_REWARDS.healingPerHp);
      }
    });

    // Un solo token por lanzamiento: si la forma golpea a varios rivales o
    // tiene varios ticks, `healOnHit` cura una única vez, no por impacto.
    const healToken: HealOnHitToken | undefined = abilityHealOnHit(def)
      ? { healed: false }
      : undefined;

    const deps: AbilityExecutorDeps = {
      combatFx: this.combatFx,
      world: this.world,
      matchPlayers: this.matchPlayers,
      spawnShield: (source, ability) => this.spawnProtectionShield(source, ability),
      canHit: (attacker, target) => this.canHit(attacker, target),
      resolveAbility: (input) =>
        resolveAbilitySystem(this.hosts.aoeResolution, input),
      dashPosition: (source, x, z, dirX, dirZ, distance) =>
        this.dashPosition(source, x, z, dirX, dirZ, distance),
      addProjectile: (projectile) => this.projectiles.push(projectile),
      addGrapple: (grapple) => this.grapples.push(grapple),
      addActiveAoe: (aoe) => this.activeAoes.push(aoe),
      addActiveShield: (shield) => this.activeShields.push(shield),
      shieldHitRay: (owner, x, z, dirX, dirZ, maxDistance, padding) =>
        shieldHitAlongRay(
          this.activeShields,
          owner,
          x,
          z,
          dirX,
          dirZ,
          maxDistance,
          padding
        ),
      damageShield: (shield, amount, x, z) =>
        this.damageShieldAt(shield, amount, x, z),
      aoeSightColliders: (owner) => this.abilitySightColliders(owner),
      activeCast,
      addPendingMeleeHit: (hit) => this.pendingMeleeHits.push(hit),
      marker,
      castDirX: dirX,
      castDirZ: dirZ,
      aimAssist: (source, ability, sourceDirX, sourceDirZ) =>
        this.aimAssistDirection(source, ability, sourceDirX, sourceDirZ),
      resolveAoeHit: (hit) => resolveAoeHitSystem(this.hosts.aoeResolution, hit),
      emitAoeEvent: (
        phase,
        source,
        ability,
        x,
        z,
        eventDirX,
        eventDirZ,
        elapsed
      ) =>
        emitAoeEventSystem(
          this.hosts.aoeResolution,
          phase,
          source,
          ability,
          x,
          z,
          eventDirX,
          eventDirZ,
          elapsed
        ),
      healToken
    };

    ABILITY_EXECUTORS[def.shape](player, def, deps, targetX, targetZ);
    // Si un enemigo o un obstáculo acortó el dash al lanzarlo, la animación
    // debe durar lo mismo que el desplazamiento real, no la ventana completa.
    if (def.shape === 'dash' && player.dash) {
      this.syncDashCast(player, player.dash.duration);
    }
    if (def.shape === 'grapple') {
      this.syncGrappleCast(player, grappleTotalTime(def));
    }
    this.applySelfDamage(player, def);
  }

  /**
   * Reajusta el plan de presentación de un dash a la duración real del
   * desplazamiento. Se llama al lanzarlo (distancia ya recortada) y cuando
   * `stepDash` lo detiene antes de tiempo por un obstáculo dinámico.
   */
  private syncDashCast(player: MatchPlayerState, duration: number): void {
    const cast = player.activeCast;
    if (!cast || cast.def.shape !== 'dash') return;
    const active = Math.max(0, Math.min(cast.def.active.time, duration));
    if (active <= 1e-4) {
      this.cancelCast(player);
      return;
    }
    if (Math.abs(cast.plan.activeEnd - (cast.plan.effectAt + active)) < 0.001) {
      return;
    }
    const asset = this.assetFor(player.pokemonId) ?? null;
    cast.plan = buildCastPlan(
      { ...cast.def, active: { ...cast.def.active, time: active } },
      {
        clipDuration: (clip) =>
          asset
            ? (resolveAbilityModelClip(
                asset.model,
                clip,
                player.terrain
              )?.track.duration ?? null)
            : null
      }
    );
    applyCastPresentation(this.hosts.cast, player, cast);
  }

  /**
   * Reajusta la ventana `active` de un grapple. A diferencia del dash, puede
   * alargarse: el casteo debe seguir vivo durante todo el vuelo y el reel.
   */
  private syncGrappleCast(
    player: MatchPlayerState,
    duration: number
  ): void {
    const cast = player.activeCast;
    if (!cast || cast.def.shape !== 'grapple') return;
    const active = Math.max(0.05, duration);
    if (
      Math.abs(cast.plan.activeEnd - (cast.plan.effectAt + active)) < 0.001
    ) {
      return;
    }
    const asset = this.assetFor(player.pokemonId) ?? null;
    cast.plan = buildCastPlan(
      { ...cast.def, active: { ...cast.def.active, time: active } },
      {
        clipDuration: (clip) =>
          asset
            ? (resolveAbilityModelClip(
                asset.model,
                clip,
                player.terrain
              )?.track.duration ?? null)
            : null
      }
    );
    // La armadura acompaña al casteo mientras siga vivo. El aura se creó con
    // la duración original; al alargar el grapple hay que renovarla.
    if (abilityArmor(cast.def) > 0 && abilityArmorWindow(cast.def) === 'cast') {
      cast.armorFx?.destroy();
      cast.armorFx = this.combatFx.spawnArmorAura(
        player,
        player.accent,
        Math.max(0.7, player.hitRadius * 1.8),
        Math.max(0.1, cast.def.startUp.time + active - cast.elapsed)
      );
    }
    applyCastPresentation(this.hosts.cast, player, cast);
  }

  /**
   * Coste de vida de habilidades como Explosión. Se aplica después del efecto
   * para que el golpe salga aunque el lanzador se quede al borde de la muerte,
   * y nunca le quita la última vida: como mínimo conserva 1 PV.
   */
  private applySelfDamage(
    player: MatchPlayerState,
    def: AbilityDef
  ): void {
    if (def.selfDamage <= 0 || !player.alive) return;
    const raw = Math.round(player.maxHp * def.selfDamage);
    const amount = Math.min(raw, Math.max(0, player.hp - 1));
    if (amount <= 0) return;
    player.hp -= amount;
    player.damageTaken += amount;
    breakRegen(player);
    player.hurtTimer = Math.max(player.hurtTimer, 0.25);
    this.vibrateOnDamage(player, amount);
    this.showDamagePopup(player, amount, 1, false, player);
  }

  /**
   * Vibra el mando del jugador humano que acaba de recibir daño. Los bots
   * llevan `deviceKind: 'gamepad'` para compartir el modelo del lobby, pero no
   * tienen un mando físico detrás, así que se descartan.
   */
  private vibrateOnDamage(target: MatchPlayerState, damage: number): void {
    if (target.isBot || target.deviceKind !== 'gamepad') return;
    rumbleOnDamage(target.deviceId, damage, target.maxHp);
  }

  /** Genera el escudo esférico de Protección con el accent del Pokémon. */
  private spawnProtectionShield(
    player: MatchPlayerState,
    def: SelfAbilityDef
  ): void {
    const asset = this.assetFor(player.pokemonId);
    // `asset.height` mide la caja de bind: en serpientes como Rayquaza incluye
    // la cola estirada y dejaba la esfera flotando por encima del cuerpo. La
    // altura de la pose de espera es la que ocupa el Pokémon en pantalla.
    const bodyHeight = asset ? actorBodyTop(asset) : 1.6;
    const radius = Math.max(0.65, bodyHeight * 0.55);
    const centerY = Math.max(radius + 0.15, bodyHeight * 0.55);
    player.shieldFx?.destroy();
    player.shieldFx = this.combatFx.spawnProtectionShield(
      player,
      player.accent,
      radius,
      centerY,
      abilityShield(def)?.duration ?? 0
    );
  }

  /**
   * Colliders de mundo más las barreras enemigas del jugador, para recortar
   * telegrafías y VFX de área con la misma geometría que bloquea el daño.
   */
  private abilitySightColliders(
    player: MatchPlayerState
  ): readonly Collider[] {
    if (this.activeShields.length === 0) return this.world.colliders;
    const shieldGroups: Array<readonly Collider[]> = [];
    for (const shield of this.activeShields) {
      if (!shieldBlocksAttacker(shield, player)) continue;
      shieldGroups.push(shieldColliders(shield));
    }

    const cached = this.sightColliderCache.get(player);
    if (
      cached &&
      cached.shields.length === shieldGroups.length &&
      cached.shields.every((group, index) => group === shieldGroups[index])
    ) {
      return cached.value;
    }

    let value: readonly Collider[] = this.world.colliders;
    if (shieldGroups.length > 0) {
      const merged: Collider[] = [...this.world.colliders];
      for (const group of shieldGroups) merged.push(...group);
      value = merged;
    }
    this.sightColliderCache.set(player, { shields: shieldGroups, value });
    return value;
  }

  /**
   * Recalcula los colliders de recorte del VFX de un área. Solo toca la máscara
   * cuando el conjunto cambia, para que las barreras creadas después del
   * lanzamiento se apliquen sin regenerar el área cada paso.
   */
  private refreshAoeSight(aoe: ActiveAoe): void {
    // Solo los conos se recortan con barreras; los círculos conservan su VFX.
    if (aoeShapeOf(aoe.def) !== 'cone') return;
    const next = this.abilitySightColliders(aoe.owner);
    const previous = aoe.fxColliders;
    if (
      previous &&
      previous.length === next.length &&
      previous.every((collider, index) => collider === next[index])
    ) {
      return;
    }
    aoe.fxColliders = next;
    aoe.fx?.setColliders?.(next);
  }

  /** Primera barrera enemiga que cruza la línea lanzador → objetivo. */
  private shieldForHit(
    attacker: MatchPlayerState,
    target: MatchPlayerState
  ): ShieldHit | null {
    return shieldHitAlongSegment(
      this.activeShields,
      attacker,
      attacker.x,
      attacker.z,
      target.x,
      target.z
    );
  }

  /**
   * La barrera retiene una fracción del golpe ya calculado. El daño que no
   * absorbe sigue su curso contra el objetivo; aquí solo se descuenta del
   * escudo la parte retenida.
   */
  private absorbShieldHit(
    hit: ShieldHit,
    _attacker: MatchPlayerState,
    _target: MatchPlayerState,
    damage: number
  ): void {
    this.combatFx.spawnImpact(
      hit.x,
      hit.z,
      hit.shield.def.color,
      1,
      hit.shield.def.impact
    );
    this.damageShieldAt(hit.shield, damage, hit.x, hit.z);
  }

  /** Descuenta resistencia a una barrera y la rompe si se agota. */
  private damageShieldAt(
    shield: ActiveShield,
    amount: number,
    x: number,
    z: number
  ): void {
    if (!this.activeShields.includes(shield)) return;
    this.combatFx.spawnArmorPulse(
      x,
      z,
      shield.def.color,
      Math.max(0.5, shield.thickness * 2)
    );
    // Una barrera con `absorb` convierte el daño retenido en vida para su
    // lanzador. El número usa el mismo sistema flotante que la curación y
    // `source: null` lo limita a la vista de quien controla la barrera.
    const absorbs = shield.def.shield.absorb !== undefined;
    const absorbed = Math.max(0, Math.round(amount));
    if (absorbs && absorbed > 0 && shield.owner.alive) {
      const owner = shield.owner;
      const healed = Math.min(absorbed, Math.max(0, owner.maxHp - owner.hp));
      if (healed > 0) {
        owner.hp += healed;
        owner.abilityHealing += healed;
        this.enqueuePopup(owner, null, healed, 'heal');
        this.awardXp(owner, 'healing', healed * XP_REWARDS.healingPerHp);
      }
    }
    if (damageShield(shield, amount)) {
      breakShield(this.hosts.shield, shield, x, z);
    } else {
      shield.fx?.setHealth(
        shield.maxAmount > 0 ? shield.amount / shield.maxAmount : 0
      );
    }
  }

  private canHit(attacker: MatchPlayerState, target: MatchPlayerState): boolean {
    return (
      target !== attacker &&
      target.alive &&
      target.team !== attacker.team &&
      target.invulnerableTimer <= 0
    );
  }

  /**
   * Aplica la ayuda de apuntado de un proyectil, haz, dash o grapple. Solo
   * existe para jugadores humanos con el ajuste activo: los bots conservan el
   * error de su dificultad. Se descartan objetivos no válidos, ocultos o sin
   * línea de visión directa en el instante del disparo; no reutiliza el
   * conjunto de visibilidad del paso para no asistir a través de una pared que
   * acaba de aparecer. Los proyectiles, haces y grapples con ancla de aliado
   * también pueden corregirse hacia un aliado, pero cualquier rival asistible
   * tiene prioridad. Los dashes, en cambio, solo se asisten hacia rivales.
   */
  private aimAssistDirection(
    player: MatchPlayerState,
    def: AbilityDef,
    dirX: number,
    dirZ: number
  ): { dirX: number; dirZ: number } | null {
    if (player.isBot || !isAimAssistEnabled()) return null;
    if (
      def.shape !== 'projectile' &&
      def.shape !== 'beam' &&
      def.shape !== 'dash' &&
      def.shape !== 'grapple'
    ) {
      return null;
    }

    let supportsAllies: boolean;
    let supportsEnemies: boolean;
    if (def.shape === 'grapple') {
      // El gancho se asiste según su ancla real, no según sus efectos. Un
      // `enemyOrWall` solo busca rivales, un `allyOrWall` solo aliados y `any`
      // admite ambos; el orden de grupos de abajo deja al rival por delante.
      const anchors = grappleAnchorSupport(def);
      supportsAllies = anchors.allies;
      supportsEnemies = anchors.enemies;
    } else {
      // El dash solo busca rivales: aunque la definición admita efectos en
      // aliados, la ayuda nunca debe desviarlo hacia un compañero.
      const isDash = def.shape === 'dash';
      supportsAllies = !isDash && abilityTargetsAllies(def);
      supportsEnemies = !!def.target?.enemy;
    }
    const colliders = this.world.colliders;
    const enemyTargets: AimAssistTarget[] = [];
    const allyTargets: AimAssistTarget[] = [];
    for (const target of this.matchPlayers) {
      const isAlly = target.team === player.team;
      if (isAlly) {
        if (!supportsAllies || target === player || !target.alive) continue;
      } else if (!supportsEnemies || !this.canHit(player, target)) {
        continue;
      }
      if (target.hidden) continue;
      // `alreadyVisible = false`: la ayuda exige visibilidad real en este
      // instante, sin la histéresis de render.
      if (
        !observerSeesActor(
          player,
          target,
          false,
          colliders,
          this.atmosphereVision
        )
      ) {
        continue;
      }
      const entry = {
        x: target.x,
        z: target.z,
        hitRadius: target.hitRadius
      };
      (isAlly ? allyTargets : enemyTargets).push(entry);
    }

    const assisted = assistAimDirectionByPriority(
      {
        x: player.x,
        z: player.z,
        facing: Math.atan2(dirX, dirZ),
        range: abilityRange(def),
        shotRadius: Math.max(0, abilityRadius(def)),
        blocked: (target) =>
          segmentBlockedByColliders(
            player.x,
            player.z,
            target.x,
            target.z,
            colliders,
            CONFIG.combat.aimAssist.sightPadding
          )
      },
      [enemyTargets, allyTargets]
    );
    return assisted ? { dirX: assisted.dirX, dirZ: assisted.dirZ } : null;
  }

  /** Recalcula la velocidad con la congelación más fuerte que siga activa. */
  private refreshSlowMultiplier(target: MatchPlayerState): void {
    let slowest = 1;
    for (const status of target.statuses) {
      if (status.kind === 'frozen') {
        slowest = Math.min(slowest, status.multiplier);
      }
    }
    target.slowMultiplier = slowest;
  }

  /** Cancela dash, casteo y animación manual de un objetivo. */
  private interruptPlayer(target: MatchPlayerState): void {
    target.dash = null;
    this.cancelCast(target);
  }

  /**
   * Interrumpe por un impacto válido. Si el efecto del casteo aún no había
   * salido y el golpe no es letal, el enfriamiento de esa habilidad se queda
   * como máximo a la mitad: un casteo cortado no debe costar la habilidad
   * entera. No se aplica a muerte, respawn ni cancelaciones internas, que no
   * pasan por aquí.
   */
  private interruptWithRefund(
    target: MatchPlayerState,
    lethal: boolean
  ): void {
    const cast = target.activeCast;
    const beforeEffect = cast != null && !cast.fired;
    this.interruptPlayer(target);
    if (!cast || !beforeEffect || lethal) return;
    const remaining = target.cooldowns[cast.slotIndex] ?? 0;
    const total =
      target.cooldownTotals[cast.slotIndex] ?? cast.def.cooldown;
    target.cooldowns[cast.slotIndex] = Math.min(remaining, total * 0.5);
  }

  /**
   * Armadura de casteo restante en este instante; 0 si el lanzador no está
   * casteando con armadura, ya la agotó o su ventana se cerró. Lo comparten la
   * resolución del golpe, el HUD y la barra flotante para que todos lean
   * exactamente el mismo estado.
   */
  private activeCastArmor(target: MatchPlayerState): number {
    const cast = target.activeCast;
    if (!cast || abilityArmor(cast.def) <= 0) return 0;
    if (abilityArmorWindow(cast.def) === 'startup' && cast.fired) return 0;
    return cast.armorRemaining;
  }

  /**
   * Feedback visual y sonoro de la armadura de casteo: pulso si absorbe el
   * golpe, fractura si se rompe. Ayuda a que el rival entienda por qué su
   * impacto no canceló la habilidad.
   */
  private spawnArmorFeedback(
    target: MatchPlayerState,
    broke: boolean
  ): void {
    const radius = Math.max(0.7, target.hitRadius * 1.8);
    if (broke) {
      this.combatFx.spawnArmorBreak(target.x, target.z, target.accent, radius);
      return;
    }
    this.combatFx.spawnArmorPulse(target.x, target.z, target.accent, radius);
    playArmorBlock();
  }

  
  
  
  
  
  
  
  

  /**
   * Crea un número de daño en cada viewport donde se ve al objetivo. El texto,
   * el quad y la animación los gestiona `DamageNumbers` dentro de PlayCanvas.
   *
   * `source` es el atacante (o el propio jugador en el autodaño) y `null` para
   * el daño del entorno; el filtro de `CONFIG.damageNumbers.onlyOwn` lo usa para
   * decidir qué vistas muestran el número.
   */
  private showDamagePopup(
    target: MatchPlayerState,
    amount: number,
    effectiveness: number,
    lethal: boolean,
    source: MatchPlayerState | null,
    dotType: PokemonType | null = null
  ): void {
    this.enqueuePopup(
      target,
      source,
      amount,
      'damage',
      effectiveness,
      lethal,
      dotType
    );
  }

  /** Número de curación flotante, con el mismo sistema que el daño. */
  private showHealPopup(
    target: MatchPlayerState,
    amount: number,
    source: MatchPlayerState | null
  ): void {
    this.recordSupport(source, target, 'heal', amount);
    this.enqueuePopup(target, source, amount, 'heal');
  }

  /**
   * Registra la aportación de apoyo de un aliado sobre otro jugador. Se apunta
   * en el jugador ayudado para poder acreditarle la asistencia al aliado si
   * consigue una baja poco después. La ventana se reinicia cuando la última
   * aportación ya está fuera de plazo, así no se acumula curación antigua.
   */
  private recordSupport(
    source: MatchPlayerState | null,
    target: MatchPlayerState,
    kind: 'heal' | 'revive',
    amount = 0
  ): void {
    if (!source || source === target || source.team !== target.team) return;
    if (kind === 'heal' && amount <= 0) return;
    const window = XP_RULES.assistWindowSeconds;
    const now = this.matchElapsed;
    let contribution: SupportContribution | undefined =
      target.supportContributors.get(source.slot);
    if (
      !contribution ||
      now - Math.max(contribution.healAt, contribution.reviveAt) > window
    ) {
      contribution = { heal: 0, healAt: 0, revives: 0, reviveAt: 0 };
      target.supportContributors.set(source.slot, contribution);
    }
    if (kind === 'heal') {
      contribution.heal += amount;
      contribution.healAt = now;
    } else {
      contribution.revives += 1;
      contribution.reviveAt = now;
    }
  }

  /**
   * Encola el número de daño. Componer un número cuesta poco, pero varios
   * impactos en el mismo render se acumulaban en el p99: el render los dibuja
   * con presupuesto y los que sobran salen en el siguiente.
   *
   * Los objetos salen de `popupPool` (números ya dibujados) en vez de asignar
   * uno por impacto; si la cola está llena, se recicla el más viejo.
   */
  private enqueuePopup(
    target: MatchPlayerState,
    source: MatchPlayerState | null,
    amount: number,
    kind: 'damage' | 'heal',
    effectiveness = 1,
    lethal = false,
    dotType: PokemonType | null = null
  ): void {
    const popup =
      (this.pendingPopups.length >= MAX_PENDING_POPUPS
        ? this.pendingPopups.shift()
        : undefined) ??
      this.popupPool.pop() ??
      createPendingPopup(target);
    popup.target = target;
    popup.source = source;
    popup.amount = amount;
    popup.effectiveness = effectiveness;
    popup.heal = kind === 'heal';
    popup.lethal = lethal;
    popup.dotType = dotType;
    this.pendingPopups.push(popup);
  }

  /** Dibuja números pendientes hasta agotar el presupuesto de este render. */
  private flushPendingPopups(): void {
    if (this.pendingPopups.length === 0) return;
    const start = performance.now();
    while (this.pendingPopups.length > 0) {
      const popup = this.pendingPopups.shift();
      if (!popup) break;
      this.drawNumberPopup(popup);
      // El número ya está copiado en `DamageNumbers`: el objeto vuelve al pool.
      this.popupPool.push(popup);
      if (performance.now() - start >= POPUP_RENDER_BUDGET_MS) break;
    }
  }

  private drawNumberPopup(popup: PendingPopup): void {
    const target = popup.target;
    const asset = this.assetFor(target.pokemonId);
    if (!asset) return;

    const worldY = 0.04 + asset.height + 0.2;

    const views = this.damageNumberViews;
    const targetView = this.viewOf(target);
    let count = 0;
    for (let viewIndex = 0; viewIndex < this.views.length; viewIndex++) {
      const viewer = this.views[viewIndex];
      // «Solo los míos»: cada vista muestra lo que hace o recibe su jugador.
      // El autodaño y las pociones cumplen ambas condiciones a la vez.
      if (
        CONFIG.damageNumbers.onlyOwn &&
        viewer !== target &&
        viewer !== popup.source
      ) {
        continue;
      }
      const copy = targetView.copies[viewIndex];
      const camera = this.viewOf(viewer).camera.entity.camera;
      const layer = this.viewDamageLayers[viewIndex];
      // Si la copia no es visible, el número tampoco: el daño no debe delatar
      // la posición de un Pokémon oculto por la niebla o una habilidad.
      if (!copy?.isVisible || !camera || !layer) continue;
      // Ranura reutilizada: `DamageNumbers.spawn` copia cámara y capa antes de
      // volver, así que el array se puede reescribir en el siguiente número.
      const slot = views[count];
      if (slot) {
        slot.camera = camera;
        slot.layerId = layer.id;
      } else {
        views.push({ camera, layerId: layer.id });
      }
      count++;
    }
    views.length = count;

    if (count === 0) return;
    const options = this.damageNumberOptions;
    options.x = target.x;
    options.y = worldY;
    options.z = target.z;
    options.amount = popup.amount;
    options.effectiveness = popup.effectiveness;
    options.heal = popup.heal;
    options.lethal = popup.lethal;
    options.dotType = popup.dotType;
    this.damageNumbers.spawn(options);
  }

  /**
   * Guarda el KO para el feed de las vistas. Se conservan los últimos
   * `KILL_FEED_MAX_ENTRIES`; al entrar uno nuevo se descarta el más antiguo.
   */
  private pushKillFeed(
    killer: MatchPlayerState,
    victim: MatchPlayerState,
    abilityName: string,
    assists: readonly AssistCredit[]
  ): void {
    const entry: KillFeedEntry = {
      id: ++this.killFeedSeq,
      at: this.matchElapsed,
      killerName: killer.name,
      killerTeam: killer.team,
      killerSlot: killer.slot,
      killerPokemonId: killer.pokemonId,
      victimName: victim.name,
      victimTeam: victim.team,
      victimSlot: victim.slot,
      victimPokemonId: victim.pokemonId,
      abilityName,
      assists: assists.flatMap((assist) => {
        const player = this.playerBySlot.get(assist.slot);
        return player
          ? [
              {
                slot: player.slot,
                name: player.name,
                team: player.team,
                pokemonId: player.pokemonId,
                kinds: [...assist.kinds]
              }
            ]
          : [];
      })
    };
    this.killFeed = [entry, ...this.killFeed].slice(0, KILL_FEED_MAX_ENTRIES);
  }

  /** Retira de la feed personal los eventos de XP ya caducados. */
  private pruneXpFeeds(): void {
    const oldestVisible = this.matchElapsed - XP_FEED_TTL_SECONDS;
    for (const player of this.matchPlayers) {
      if (player.xpFeed.length === 0) continue;
      const fresh = player.xpFeed.filter((entry) => entry.at >= oldestVisible);
      if (fresh.length !== player.xpFeed.length) player.xpFeed = fresh;
    }
  }

  /** Retira del feed los KOs que ya superaron su tiempo de vida. */
  private pruneKillFeed(): void {
    if (this.killFeed.length === 0) return;
    const oldestVisible = this.matchElapsed - KILL_FEED_TTL_SECONDS;
    const fresh = this.killFeed.filter((entry) => entry.at >= oldestVisible);
    if (fresh.length !== this.killFeed.length) this.killFeed = fresh;
  }

  /**
   * Suma XP decorativa. No toca vida, stats ni daño: solo alimenta el nivel y
   * el desglose que se muestran en el HUD y en el marcador final.
   */
  private awardXp(
    player: MatchPlayerState,
    source: XpSource,
    amount: number
  ): void {
    if (!Number.isFinite(amount) || amount <= 0) return;
    player.xp += amount;
    player.xpBreakdown[source] += amount;
    // Feed personal del HUD: solo bajas, asistencias y captura del punto.
    // Se conservan los últimos eventos y el array se reemplaza para que el
    // snapshot de estadísticas detecte el cambio. Los bots no tienen vista
    // propia, así que no gastan memoria en la feed.
    if (!player.isBot && XP_FEED_SOURCES.has(source)) {
      const entry: XpFeedEntry = {
        id: ++this.xpFeedSeq,
        at: this.matchElapsed,
        source,
        amount
      };
      player.xpFeed = [entry, ...player.xpFeed].slice(0, XP_FEED_MAX_ENTRIES);
    }
    // La participación se calcula a partir del tiempo y no debe renovar el
    // contador de actividad que la habilita.
    if (source !== 'participation' && source !== 'result') {
      player.lastActionAt = this.matchElapsed;
    }
  }

  /**
   * XP por intercambio de daño. Se normaliza por la vida máxima del objetivo
   * para que pelear contra un tanque no rinda más que contra un frágil, y se
   * limita la XP de daño por víctima y vida para que una curación constante no
   * convierta a un rival en una fuente infinita.
   */
  private awardCombatXp(
    attacker: MatchPlayerState,
    target: MatchPlayerState,
    appliedDamage: number,
    rawDamage: number,
    finalDamage: number
  ): void {
    if (
      appliedDamage <= 0 ||
      attacker === target ||
      attacker.team === target.team
    ) {
      return;
    }
    const maxHp = Math.max(1, target.maxHp);

    const contribution = target.damageContributors.get(attacker.slot) ?? {
      amount: 0,
      at: this.matchElapsed,
      xp: 0
    };
    contribution.amount += appliedDamage;
    contribution.at = this.matchElapsed;
    target.damageContributors.set(attacker.slot, contribution);

    const room = XP_REWARDS.damageCapPerVictim - contribution.xp;
    if (room > 0) {
      const gained = Math.min(
        room,
        (appliedDamage / maxHp) * XP_REWARDS.damagePerMaxHp
      );
      contribution.xp += gained;
      this.awardXp(attacker, 'damage', gained);
    }

    this.awardXp(
      target,
      'taken',
      (appliedDamage / maxHp) * XP_REWARDS.takenPerMaxHp
    );

    // Daño que Protección convirtió en nada: premia el bloqueo sin tocar la
    // fórmula de combate.
    const blocked = Math.max(0, rawDamage - finalDamage);
    if (blocked > 0) {
      this.awardXp(
        target,
        'blocked',
        (blocked / maxHp) * XP_REWARDS.blockedPerMaxHp
      );
    }
  }

  /**
   * Reparte las asistencias de una baja con las reglas puras de
   * `core/match/assists.ts`. Debe llamarse antes de limpiar las aportaciones
   * de la víctima.
   */
  private collectAssists(
    killer: MatchPlayerState,
    victim: MatchPlayerState
  ): AssistCredit[] {
    return collectKillAssists(
      killer,
      victim,
      this.playerBySlot,
      this.matchElapsed
    );
  }

  /** XP de una baja: KO, shutdown, asistencias y multibajas. */
  private awardKillXp(
    killer: MatchPlayerState,
    target: MatchPlayerState,
    assists: readonly AssistCredit[]
  ): void {
    // Farmeo: matar una y otra vez al mismo rival rinde cada vez menos.
    const farm = killer.killFarm.get(target.slot);
    const repeated =
      farm && this.matchElapsed - farm.at <= XP_RULES.killFarmWindowSeconds
        ? farm.count
        : 0;
    const multiplier = repeated === 0 ? 1 : repeated === 1 ? 0.5 : 0.25;
    killer.killFarm.set(target.slot, {
      count: repeated + 1,
      at: this.matchElapsed
    });
    this.awardXp(killer, 'ko', XP_REWARDS.ko * multiplier);

    // Shutdown: la víctima venía en racha.
    if (target.killStreak >= XP_RULES.shutdownStreak) {
      this.awardXp(killer, 'shutdown', XP_REWARDS.shutdown);
    }

    // Asistencias: daño, control, curación o revive recientes. Cada asistente
    // suma una asistencia y cobra el peso mayor de los tipos que aportó, para
    // no premiar dos veces la misma baja.
    for (const assist of assists) {
      const assistant = this.playerBySlot.get(assist.slot);
      if (!assistant) continue;
      assistant.assists += 1;
      this.awardXp(assistant, 'assist', assistXpFor(assist.kinds));
    }

    // Multibajas: se premia la 2.ª, la 3.ª y la 4.ª baja de la cadena. Las
    // siguientes ya no suman para no premiar una carnicería infinita.
    killer.recentKills.push(this.matchElapsed);
    killer.recentKills = killer.recentKills.filter(
      (at) => this.matchElapsed - at <= XP_RULES.multikillWindowSeconds
    );
    const chain = killer.recentKills.length;
    if (chain === 2) {
      this.awardXp(killer, 'multikill', XP_REWARDS.multikill2);
    } else if (chain === 3) {
      this.awardXp(killer, 'multikill', XP_REWARDS.multikill3);
    } else if (chain === 4) {
      this.awardXp(killer, 'multikill', XP_REWARDS.multikill4);
    }

    killer.killStreak += 1;
  }

  /** Reparte la XP de victoria y derrota cuando termina la partida. */
  private awardMatchResult(winner: Team | null): void {
    for (const player of this.matchPlayers) {
      this.awardXp(
        player,
        'result',
        winner !== null && player.team === winner
          ? XP_REWARDS.win
          : XP_REWARDS.loss
      );
    }
  }

  
  /**
   * Empuja al objetivo en dirección opuesta al atacante. El desplazamiento se
   * reparte en los pasos siguientes (`stepKnockback`), no se aplica de golpe.
   */
  private applyKnockback(
    target: MatchPlayerState,
    fromX: number,
    fromZ: number,
    distance: number
  ): void {
    if (distance <= 0 || !target.alive) return;
    const dx = target.x - fromX;
    const dz = target.z - fromZ;
    const length = Math.hypot(dx, dz);
    if (length < 0.0001) return;
    startKnockback(target, dx / length, dz / length, distance);
  }

  private removeProjectile(projectile: Projectile): void {
    const index = this.projectiles.indexOf(projectile);
    if (index < 0) return;
    // Las balas de una salva aún sin lanzar no tienen visual.
    projectile.visual?.destroy();
    this.projectiles.splice(index, 1);
  }

  private emitMatchStats(): void {
    this.pruneKillFeed();
    this.pruneXpFeeds();
    const stats = buildMatchStats({
      players: this.matchPlayers,
      fps: this.fps,
      atmosphereVision: this.atmosphereVision,
      killFeed: this.killFeed,
      teamScores: this.teamScores,
      mode: this.gameMode?.getHud(this.modeContext()) ?? null,
      winner: this.winner,
      xpPacing: this.xpPacing,
      activeCastArmor: (player) => this.activeCastArmor(player)
    });
    this.callbacks.onMatchStats(stats);
  }

  /**
   * Capas de las vistas que deben dibujar un FX situado en `(x, z)`.
   *
   * Un efecto entra en la vista si el punto cae dentro del rango efectivo de
   * ese jugador (descontando la ocultación del terreno) y no hay una montaña o
   * un árbol entre medias. La decisión es por vista, no por equipo: si un aliado
   * ve la zona pero este panel no, el FX no se dibuja detrás del collider.
   * Devuelve `[]` cuando ninguna vista lo ve: el efecto no se dibuja.
   *
   * `owner` solo lo pasan las marcas de área y de haz. Si
   * `CONFIG.telegraphs.hideAllied` está activo, las vistas aliadas del
   * lanzador (mismo equipo y otra plaza) no dibujan su marca; su propia vista
   * y las rivales sí.
   */
  private fxLayersAt(
    x: number,
    z: number,
    ignoreTerrainConcealment = false,
    owner?: TelegraphOwner
  ): number[] {
    if (this.mode !== 'match' || this.views.length === 0) {
      return [this.worldLayerId];
    }
    const hideAllied = owner !== undefined && CONFIG.telegraphs.hideAllied;
    const flags = (ignoreTerrainConcealment ? 1 : 0) | (hideAllied ? 2 : 0);
    const ownerTeam = hideAllied ? owner.team : null;
    const ownerSlot = hideAllied ? owner.slot : -1;
    // Memo por valor y sin claves string: los efectos de una misma habilidad
    // comparten ancla y esta consulta se hace varias veces por paso.
    for (let index = 0; index < this.fxLayerCount; index++) {
      const entry = this.fxLayerEntries[index];
      if (
        entry.x === x &&
        entry.z === z &&
        entry.flags === flags &&
        entry.ownerTeam === ownerTeam &&
        entry.ownerSlot === ownerSlot
      ) {
        return entry.layers;
      }
    }
    const entry = this.acquireFxLayerEntry();
    entry.x = x;
    entry.z = z;
    entry.flags = flags;
    entry.ownerTeam = ownerTeam;
    entry.ownerSlot = ownerSlot;
    const layers = entry.layers;
    layers.length = 0;
    const colliders = this.world.colliders;
    // La ocultación del punto sale del terreno, pero si el ancla cae sobre un
    // Pokémon se usa la suya (terreno + tipos): así el FX se oculta exactamente
    // cuando se oculta su cuerpo, incluso en hierba alta o ciénaga. Los
    // proyectiles ignoran esa ocultación: deben verse mientras cruzan la
    // vegetación, aunque la línea de visión siga limitada por muros y montañas.
    let concealment = ignoreTerrainConcealment
      ? 0
      : terrainConcealment(terrainAt(x, z), NO_TYPES).value;
    if (!ignoreTerrainConcealment) {
      for (const player of this.matchPlayers) {
        if (!player.alive) continue;
        // Solo interesa si el ancla cae dentro del cuerpo: comparación al
        // cuadrado, sin raíz por cada jugador y efecto.
        const dx = player.x - x;
        const dz = player.z - z;
        const reach = player.hitRadius + 0.1;
        if (dx * dx + dz * dz > reach * reach) continue;
        concealment = Math.max(concealment, player.concealment.value);
      }
    }
    // La visión de los FX es por vista, no por equipo. El splitscreen comparte
    // la niebla (los aliados se revelan entre sí), pero un efecto no debe
    // aparecer detrás de un collider en un panel solo porque el otro panel ve la
    // zona. Cada vista usa la línea de visión de su propio jugador. Si ese
    // jugador está KO, su cámara sigue la partida y conserva la visión de equipo
    // para poder espectar.
    for (let index = 0; index < this.views.length; index++) {
      const observer = this.views[index];
      const layer = this.viewLayers[index];
      if (!layer) continue;
      // Marca aliada: solo la dibuja la vista de su lanzador. El resto de su
      // equipo no necesita el aviso, pero los rivales sí para poder esquivar.
      if (
        hideAllied &&
        owner !== undefined &&
        observer.team === owner.team &&
        observer.slot !== owner.slot
      ) {
        continue;
      }
      const seen = observer.alive
        ? observerSeesPoint(
            observer,
            x,
            z,
            concealment,
            colliders,
            this.atmosphereVision
          )
        : teamSeesPoint(
            this.matchPlayers,
            observer.team,
            x,
            z,
            concealment,
            colliders,
            this.atmosphereVision
          );
      if (seen) layers.push(layer.id);
    }
    return layers;
  }

  /** Hueco de la memo de FX, reutilizando arrays y entradas ya creados. */
  private acquireFxLayerEntry(): FxLayerEntry {
    if (this.fxLayerCount < this.fxLayerEntries.length) {
      const entry = this.fxLayerEntries[this.fxLayerCount];
      this.fxLayerCount += 1;
      return entry;
    }
    const entry = this.fxLayerEntries[this.fxLayerWrite];
    this.fxLayerWrite = (this.fxLayerWrite + 1) % this.fxLayerEntries.length;
    return entry;
  }

  /** Invalida la memo de capas de FX: las posiciones pueden haber cambiado. */
  private resetFxVisibilityCache(): void {
    this.fxLayerCount = 0;
    this.fxLayerWrite = 0;
  }

  
  
  
  /**
   * Resuelve la visibilidad compartida por equipo y actualiza `enemiesSeeing`
   * (HUD y Regeneración). No toca niebla, cámaras ni copias: eso se hace una
   * vez por render en `updateVision`.
   *
   * Se llama al terminar cada paso fijo. Un cálculo completo es O(n²) y solo
   * hace falta a 20 Hz mientras los actores se mueven; los cambios de vida,
   * daño, ocultación, casteo, muerte o equipo lo fuerzan en el mismo paso. La
   * foto anterior sigue siendo válida entre medias y la histéresis la tolera.
   */
  private refreshCombatVisibility(): void {
    const step = this.simulationStep;
    if (
      this.visibilityCadence.shouldRefresh(
        this.matchPlayers,
        step,
        this.atmosphereVision
      )
    ) {
      const started = performance.now();
      const previous = this.visibleByTeam;
      const current = this.visibleByTeamScratch;
      const checks = refreshVisibility(
        this.matchPlayers,
        previous,
        current,
        this.world.colliders,
        this.atmosphereVision
      );
      this.visibleByTeam = current;
      this.visibleByTeamScratch = previous;
      this.visibilityCadence.markComputed(
        this.matchPlayers,
        step,
        this.atmosphereVision
      );
      this.publishStat('losChecks', checks);
      this.publishStat('visibilityMs', performance.now() - started);
    }
    // El render reutiliza la última foto aunque este paso no haya recalculado.
    this.visionView.markRefreshed(step);
  }

  private publishStat(name: string, value: number): void {
    this.app.stats?.user.set(name, value);
  }

  /**
   * Resuelve la niebla de cada vista: oculta las copias que no se ven y coloca
   * el degradado fuera de la unión de círculos del equipo. La visibilidad de
   * actores ya viene resuelta por paso; aquí solo se pinta y se sincronizan las
   * copias. La ocultación del objetivo se calcula con el terreno que pisa, no
   * con el del observador.
   */
  private updateVision(dt: number): void {
    this.visionView.update(this.hosts.vision, dt);
  }

  /**
   * Calcula qué objetos ve cada equipo y cuáles están disponibles.
   *
   * Los objetos del mapa no se mueven, así que recalcular su línea de visión
   * cada frame era trabajo repetido. Ahora se hace a 7,5 Hz (o al instante si
   * cambia la disponibilidad de un objeto o el clima, o si la partida/mapa se
   * reinicia) y la visibilidad de cada copia se aplica cada frame desde el
   * conocimiento cacheado. El conocimiento es un array por equipo indexado por
   * `PickupSpawn.id`: los bots no pueden consultar lo que su equipo no ve y no
   * se crean strings por frame.
   */
  private updatePickupKnowledge(colliders: readonly Collider[]): void {
    const pickups = this.pickups;
    if (!pickups) return;
    this.ensurePickupKnowledge();

    const step = this.simulationStep;
    const due =
      this.pickupKnowledgeForce ||
      step < this.pickupKnowledgeStep ||
      pickups.revision !== this.pickupKnowledgeRevision ||
      this.atmosphereVision !== this.pickupAtmosphereVision ||
      (step - this.pickupKnowledgeStep >= CONFIG.vision.pickupRefreshSteps &&
        this.pickupObserversChanged());

    if (due) {
      const started = performance.now();
      this.refreshPickupKnowledge(colliders);
      this.pickupKnowledgeStep = step;
      this.pickupKnowledgeRevision = pickups.revision;
      this.pickupAtmosphereVision = this.atmosphereVision;
      this.pickupKnowledgeForce = false;
      this.rememberPickupObservers();
      this.publishStat(
        'pickupKnowledgeMs',
        performance.now() - started
      );
    }

    // Cada copia de viewport se muestra si su equipo ve el punto. Es un
    // recorrido barato y no repite línea de visión.
    pickups.updateVisibility(this.pickupVisible);
  }

  /** Ajusta el tamaño de los arrays de conocimiento al mapa actual. */
  private ensurePickupKnowledge(): void {
    if (this.pickupSpawnsSource !== this.pickupSpawns) {
      this.pickupSpawnsSource = this.pickupSpawns;
      this.pickupKnowledgeForce = true;
    }
    const size = this.pickupSpawns.length;
    for (const team of ACTIVE_TEAMS) {
      if (this.pickupKnowledge[team].length === size) continue;
      this.pickupKnowledge[team] = new Int8Array(size);
      this.pickupKnowledgeForce = true;
    }
  }

  /** Recalcula la visibilidad y disponibilidad de cada objeto por equipo. */
  private refreshPickupKnowledge(colliders: readonly Collider[]): void {
    const pickups = this.pickups;
    if (!pickups) return;
    for (const team of ACTIVE_TEAMS) {
      this.pickupKnowledge[team].fill(PICKUP_UNKNOWN);
    }

    let checks = 0;
    pickups.forEachSpawn((spawn, available) => {
      const id = pickupId(spawn);
      if (id < 0) return;
      const state = available ? PICKUP_AVAILABLE : PICKUP_USED;
      for (const team of ACTIVE_TEAMS) {
        checks += 1;
        // Misma regla geométrica que los actores: círculo de visión y línea de
        // visión. Los objetos no aplican la ocultación del terreno.
        if (
          teamSeesPickupPoint(
            this.matchPlayers,
            team,
            spawn.x,
            spawn.z,
            colliders,
            this.atmosphereVision
          )
        ) {
          const knowledge = this.pickupKnowledge[team];
          if (id < knowledge.length) knowledge[id] = state;
        }
      }
    });
    this.publishStat('pickupLosChecks', checks);
  }

  /** ¿Se movió o cambió el estado de algún observador desde la última foto? */
  private pickupObserversChanged(): boolean {
    const players = this.matchPlayers;
    if (this.pickupObservers.size !== players.length) return true;
    const epsilonSq = CONFIG.vision.moveEpsilon * CONFIG.vision.moveEpsilon;
    for (const player of players) {
      const previous = this.pickupObservers.get(player.slot);
      if (!previous) return true;
      if (
        previous.alive !== player.alive ||
        previous.team !== player.team ||
        previous.visionRange !== player.visionRange ||
        previous.visionFactor !== player.visionFactor
      ) {
        return true;
      }
      const dx = player.x - previous.x;
      const dz = player.z - previous.z;
      if (dx * dx + dz * dz > epsilonSq) return true;
    }
    return false;
  }

  /** Guarda la posición de los observadores tras un cálculo de objetos. */
  private rememberPickupObservers(): void {
    for (const player of this.matchPlayers) {
      const previous = this.pickupObservers.get(player.slot);
      if (previous) {
        previous.x = player.x;
        previous.z = player.z;
        previous.alive = player.alive;
        previous.team = player.team;
        previous.visionRange = player.visionRange;
        previous.visionFactor = player.visionFactor;
      } else {
        this.pickupObservers.set(player.slot, {
          x: player.x,
          z: player.z,
          alive: player.alive,
          team: player.team,
          visionRange: player.visionRange,
          visionFactor: player.visionFactor
        });
      }
    }
  }

  
  /**
   * Resuelve la posición contra colliders, agua profunda, santuarios y otros
   * jugadores.
   *
   * El objeto devuelto **se reutiliza** en la siguiente llamada, igual que el
   * de `dashPosition`: el llamador debe copiar `x/z` antes de volver a resolver
   * una posición. Es la ruta más caliente de la simulación (cada jugador y cada
   * tramo de dash la recorren una vez por paso), así que un objeto nuevo por
   * llamada generaba miles de asignaciones por frame.
   */
  private resolvePosition(
    self: Pick<MatchPlayerState, 'types' | 'team'>,
    x: number,
    z: number
  ): { x: number; z: number } {
    const radius = CONFIG.player.radius;
    const colliders: Collider[] = this.world.colliders;
    const nearest = this.nearestPoint;
    let px = x;
    let pz = z;

    for (let iteration = 0; iteration < 4; iteration++) {
      let pushed = false;

      for (const collider of colliders) {
        closestPointOnColliderInto(collider, px, pz, nearest);
        const dx = px - nearest.x;
        const dz = pz - nearest.z;
        const minimum = collider.radius + radius;
        const distanceSq = dx * dx + dz * dz;
        // La mayoría de colliders no solapan: se compara al cuadrado y la raíz
        // solo se calcula cuando hay que empujar. `minimum > 0` conserva la
        // regla anterior para radios degenerados.
        if (minimum > 0 && distanceSq < minimum * minimum) {
          const distance = Math.sqrt(distanceSq);
          if (distance < 0.0001) {
            px += minimum;
          } else {
            px = nearest.x + (dx / distance) * minimum;
            pz = nearest.z + (dz / distance) * minimum;
          }
          pushed = true;
        }
      }

      // Aguas profundas: las cruzan los Pokémon de tipo Agua (nadan) y los de
      // tipo Volador (la sobrevuelan). El resto la trata como un muro.
      if (!canCrossDeepWater(self.types)) {
        const resolved = resolveDeepWaterInto(px, pz, radius, this.waterResolution);
        if (resolved[0] !== px || resolved[1] !== pz) {
          px = resolved[0];
          pz = resolved[1];
          pushed = true;
        }
      }

      // Santuarios de equipo: solo los Pokémon del equipo propietario pueden
      // pisarlos. El resto los trata como un muro infranqueable.
      const resolvedTeam = resolveTeamTerrainInto(
        px,
        pz,
        radius,
        self.team,
        this.teamResolution
      );
      if (resolvedTeam[0] !== px || resolvedTeam[1] !== pz) {
        px = resolvedTeam[0];
        pz = resolvedTeam[1];
        pushed = true;
      }

      // Colisión entre jugadores vivos; un KO no bloquea el paso.
      const playerMinimum = radius * 2;
      const playerMinimumSq = playerMinimum * playerMinimum;
      for (const other of this.matchPlayers) {
        if (other === self || !other.alive) continue;
        const dx = px - other.x;
        const dz = pz - other.z;
        const distanceSq = dx * dx + dz * dz;
        if (distanceSq < playerMinimumSq) {
          const distance = Math.sqrt(distanceSq);
          if (distance < 0.0001) {
            px += playerMinimum;
          } else {
            px = other.x + (dx / distance) * playerMinimum;
            pz = other.z + (dz / distance) * playerMinimum;
          }
          pushed = true;
        }
      }

      if (!pushed) break;
    }

    const bounds = this.world.bounds;
    const out = this.resolvedPosition;
    out.x = clamp(px, -bounds.x, bounds.x);
    out.z = clamp(pz, -bounds.z, bounds.z);
    return out;
  }

  /**
   * Avanza un dash en pasos pequeños comprobando colisiones en cada tramo.
   *
   * Resolver solo el destino final permitiría que un dash de 4,5 u saltase al
   * otro lado de un separador fino. Aquí cada paso comprueba el segmento
   * recorrido: si un separador, árbol o muro lo bloquea, el dash se detiene en
   * el último punto seguro.
   *
   * Devuelve un objeto reutilizado (ver `resolvedDash`): copia `x/z` antes de
   * volver a llamar.
   */
  private dashPosition(
    self: MatchPlayerState,
    startX: number,
    startZ: number,
    dirX: number,
    dirZ: number,
    distance: number
  ): { x: number; z: number } {
    const stepLength = 0.15;
    const steps = Math.max(1, Math.ceil(distance / stepLength));
    const stepX = (dirX * distance) / steps;
    const stepZ = (dirZ * distance) / steps;
    // Umbral de avance al cuadrado (`moved < stepSize * 0.35`): la raíz solo
    // haría falta para el valor, no para la comparación.
    const minMoveSq = (stepX * stepX + stepZ * stepZ) * (0.35 * 0.35);
    const colliders = this.world.colliders;
    let x = startX;
    let z = startZ;

    for (let index = 0; index < steps; index++) {
      const targetX = x + stepX;
      const targetZ = z + stepZ;
      if (
        segmentBlockedByColliders(
          x,
          z,
          targetX,
          targetZ,
          colliders,
          CONFIG.player.radius
        )
      ) {
        break;
      }

      const next = this.resolvePosition(self, targetX, targetZ);
      const nx = next.x;
      const nz = next.z;
      const movedX = nx - x;
      const movedZ = nz - z;
      // También frena si el paso se queda atascado contra otro jugador, un
      // límite del mapa o un agua profunda.
      if (movedX * movedX + movedZ * movedZ < minMoveSq) break;
      x = nx;
      z = nz;
    }

    const out = this.resolvedDash;
    out.x = x;
    out.z = z;
    return out;
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.app.off('update', this.onUpdate);
    this.input.dispose();
    this.clearMatch();
    this.pickups?.dispose();
    this.pickups = null;
    if (this.itemModels) {
      disposeItemModels(this.app, this.itemModels);
      this.itemModels = null;
    }
    this.combatFx.destroy();
    this.damageNumbers.destroy();
    this.castDebug?.destroy();
    this.fogMesh?.destroy();
    this.fogMesh = null;
    this.menuCamera?.dispose();
    for (const asset of this.assets.values()) {
      disposeModelAsset(this.app, asset.model);
      disposeActorAsset(asset);
    }
    this.assets.clear();
    this.world?.dispose();
    clearGroundCanvasCache();
    // El manager pertenece a la aplicación: se sueltan las referencias antes
    // de destruirla para que ningún sonido tardío toque un contexto cerrado.
    disposeAudio(this.app);
    this.app.destroy();
  }
}

