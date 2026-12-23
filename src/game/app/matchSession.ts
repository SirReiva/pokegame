/**
 * Ciclo de vida de la partida: empezar, terminar y limpiar.
 *
 * `Game` conserva la API pública (`startMatch`/`endMatch`) y delega aquí. El
 * módulo no conoce la clase completa: recibe un host explícito con el estado
 * mutable de la sesión y las acciones de presentación que sí dependen del
 * motor (cámaras, niebla, atmósfera, resolución).
 */

import * as pc from 'playcanvas';
import {
  ABILITY_DEFS,
  DEFAULT_COMMON_ABILITY,
  MOVESETS,
  abilityMaxCharges,
  isCommonAbilityId,
  passiveIdOf
} from '../abilities';
import { Actor } from '../actor';
import {
  ACTOR_ANIMATION_ORDER,
  actorWorldHeight,
  type ActorAsset
} from '../actorAsset';
import { rollAtmosphere, type AtmosphereId } from '../atmosphere';
import {
  prepareMatchAudio,
  releaseMatchAudio,
  startMatchMusic,
  stopMatchMusic
} from '../audio';
import { BotController, botVisionFactor, createBotSquad } from '../bot';
import { BotDirector } from '../ai/director/BotDirector';
import type {
  DirectorActor,
  DirectorMode,
  DirectorObjective,
  DirectorSnapshot,
  DirectorTeam
} from '../ai/director/prompt';
import { abilityClipsOf, isAbilityMontage } from '../core/abilityMontage';
import type { AbilityClip } from '../core/animationScript';
import type { TerrainId } from '../core/terrain';
import { BotNavGrid } from '../botNav';
import { CameraRig } from '../camera';
import { CONFIG } from '../config';
import type { TelegraphHandle } from '../core/ports/fx';
import type { PokemonType } from '../core/typeChart';
import { DamageNumbers } from '../damageNumbers';
import { DeathMarker } from '../deathMarker';
import { FogMask, FogView } from '../fog';
import { HealthBarArt, healthBarLayoutFor } from '../healthBar';
import type { HealthBarOverlay } from '../healthBarOverlay';
import type { HumanInputBuffer } from '../inputBuffer';
import type { PickupSpawn } from '../items';
import { createPickupKnowledge, type PickupKnowledge } from '../pickupKnowledge';
import type {
  ActiveAoe,
  ActiveGrapple,
  ActiveShield,
  MatchPlayerState,
  PendingInstantHit,
  PendingMeleeHit,
  Projectile,
  QueuedCast
} from '../matchState';
import {
  KOTH_DEFAULT_RADIUS,
  GAME_MODE_INFO,
  createGameMode,
  modeScoreTarget,
  type GameModeId,
  type GameModeRuntime,
  type ModeContext,
  type ModeHudSnapshot,
  type ModeSettings,
  type ObjectiveZone
} from '../modes';
import {
  MAX_PLAYERS,
  TEAM_INFO,
  cameraYawForTeam,
  computeSplitLayout,
  createTeamRecord,
  facingToCenter,
  matchResolutionBaseline,
  spawnForTeam,
  type KillFeedEntry,
  type MatchPlayerConfig,
  type PlayerMatchStats,
  type PokemonSkin
} from '../multiplayer';
import type { PickupField } from '../pickups';
import { baseStatsFor, combatStatsFor } from '../pokedex';
import { evolutionFor } from '../core/evolution';
import { ActorShadowBatch } from '../render/actorShadows';
import { createPlayerView, type PlayerView } from '../render/playerView';
import type { CombatFx } from '../render/fx/CombatFx';
import { TeamOutline } from '../render/teamOutline';
import type { VisionView } from '../render/visionView';
import { hitRadiusForPokemon, speedForPokemon } from '../roster';
import type { PendingAoeEnd } from '../sim/aoes';

import { terrainAt, type Team } from '../terrain';
import { terrainSpeedEffect } from '../terrainSpeed';
import type { BaseAnimation } from '../types';
import { terrainConcealment, visionForPokemon } from '../vision';
import type { World } from '../world';
import { emptyXpBreakdown } from '../xp';

/** Callbacks de la sesión que consume la pantalla de juego. */
export interface MatchSessionCallbacks {
  onError(message: string): void;
  onCountdown(remaining: number | null): void;
  onMatchStats(stats: PlayerMatchStats[]): void;
}

/** Número de daño que espera a que el render tenga hueco. */
export interface PendingPopup {
  target: MatchPlayerState;
  /**
   * Quién provocó el número: el atacante o el lanzador de la curación. `null`
   * cuando la fuente es el entorno (por ejemplo, el clima). Se usa para el
   * filtro de «solo los míos»: cada vista muestra lo que hace o recibe su
   * jugador, incluido el autodaño y las pociones.
   */
  source: MatchPlayerState | null;
  amount: number;
  effectiveness: number;
  heal: boolean;
  lethal: boolean;
  /** Tipo del estado si el número es un tick de daño en el tiempo. */
  dotType: PokemonType | null;
}

/**
 * Tarea de precarga de un clip en una copia concreta. Las cachés de PlayCanvas
 * (targets, binding de curvas) son por `AnimComponent`, no por modelo, así que
 * hay que calentar cada copia de cada viewport.
 */
export type ActorPrewarmTask =
  | {
      kind: 'animation';
      actor: Actor;
      animation: BaseAnimation;
      /** `true` fuerza el bind del clip; `false` solo crea el estado. */
      bind: boolean;
    }
  | {
      kind: 'ability';
      actor: Actor;
      /** Clip visual exacto de un montaje. */
      clip: AbilityClip;
      /** Variante de terreno declarada por el clip, si la hay. */
      terrain?: TerrainId;
      bind: boolean;
    };

/** Variante de precalentado de un clip de montaje. */
interface AbilityPrewarmClip {
  clip: AbilityClip;
  terrain?: TerrainId;
}

/** Claves de terreno que puede declarar un `AbilityClip`. */
function declaredTerrains(clip: AbilityClip): TerrainId[] {
  return Object.keys(clip.terrain ?? {}) as TerrainId[];
}

/** Firma estable para no precalentar dos veces el mismo clip visual. */
function abilityPrewarmKey(clip: AbilityClip): string {
  const parts = [clip.name];
  for (const terrain of declaredTerrains(clip).sort()) {
    parts.push(`${terrain}=${clip.terrain?.[terrain]}`);
  }
  return parts.join('|');
}

/**
 * Con varias vistas cada viewport es más pequeño y hay más copias animadas.
 * Los cuerpos que no controla cada jugador pueden actualizar su esqueleto algo
 * menos para que la suma de copias no sature el hilo principal.
 */
function animationLodScaleForViews(viewCount: number): number {
  if (viewCount >= 8) return 1.5;
  if (viewCount >= 4) return 1.25;
  return 1;
}

/**
 * Clips de montaje que puede reproducir un jugador, incluidos los de su
 * habilidad común. Se resuelven contra el modelo al precalentar, así que aquí
 * solo se deduplican las declaraciones.
 */
function abilityPrewarmClips(player: MatchPlayerState): AbilityPrewarmClip[] {
  const seen = new Set<string>();
  const result: AbilityPrewarmClip[] = [];
  for (const id of player.abilityIds) {
    if (!id) continue;
    const def = ABILITY_DEFS[id];
    if (!def) continue;
    if (!isAbilityMontage(def.animation)) continue;
    for (const clip of abilityClipsOf(def.animation)) {
      const key = abilityPrewarmKey(clip);
      if (seen.has(key)) continue;
      seen.add(key);
      result.push({ clip });
      for (const terrain of declaredTerrains(clip)) {
        result.push({ clip, terrain });
      }
    }
  }
  return result;
}

/**
 * Estado mutable de la sesión y acciones que dependen del motor. Los getters y
 * setters viven en `Game`; el host es el único contrato que ve este módulo.
 */
export interface MatchSessionHost {
  readonly app: pc.AppBase;
  readonly callbacks: MatchSessionCallbacks;

  /** Manifiesto y modelos listos: sin ellos no se puede empezar. */
  readonly ready: boolean;

  /** Mundo y objetos del mapa activo. */
  readonly world: World;
  readonly pickups: PickupField | null;
  /** Cámara del menú; se deshabilita durante la partida y se recupera al salir. */
  readonly menuCamera: CameraRig;
  /** Objetos que superaron la validación de posición del mapa. */
  readonly pickupSpawns: readonly PickupSpawn[];

  /** Modelo y retrato de una especie (y skin opcional). */
  assetFor(pokemonId: string, skin?: PokemonSkin): ActorAsset | undefined;

  // --- Fase y contadores ---
  mode: 'menu' | 'match';
  paused: boolean;
  statsTimer: number;
  fps: number;
  countdown: number;
  countdownGo: number;
  countdownShown: number | null;
  matchElapsed: number;
  simAccumulator: number;
  matchOver: boolean;
  winner: Team | null;

  // --- Modo y objetivos ---
  readonly gameModeId: GameModeId;
  readonly modeSettings: ModeSettings;
  /** Tope de tiempo de la partida; `0` lo desactiva. */
  readonly timeLimitSeconds: number;
  readonly atmosphereEnabled: boolean;
  gameMode: GameModeRuntime | null;
  objectiveZone: ObjectiveZone | null;
  objectiveMarker: TelegraphHandle | null;
  objectiveMarkerTeam: Team | null | undefined;
  teamScores: Record<Team, number>;
  killFeed: KillFeedEntry[];
  killFeedSeq: number;
  /** Secuencia de la feed de XP; se reinicia con cada partida. */
  xpFeedSeq: number;

  // --- Colecciones de simulación que se vacían en `clearMatch` ---
  projectiles: Projectile[];
  activeAoes: ActiveAoe[];
  activeShields: ActiveShield[];
  grapples: ActiveGrapple[];
  pendingAoeEnds: PendingAoeEnd[];
  pendingMeleeHits: PendingMeleeHit[];
  queuedCasts: QueuedCast[];
  pendingInstantHits: PendingInstantHit[];
  pendingPopups: PendingPopup[];

  // --- Presentación y niebla ---
  /** Capas base de la cámara que comparten todas las vistas humanas. */
  readonly baseCameraLayers: number[];
  readonly combatFx: CombatFx;
  readonly damageNumbers: DamageNumbers;
  readonly healthBars: HealthBarOverlay;
  readonly inputBuffer: HumanInputBuffer;
  readonly visionView: VisionView;
  fogViews: FogView[];
  fogMesh: pc.Mesh | null;
  readonly fogMasks: Map<Team, FogMask>;
  deathMarkers: Map<number, Array<DeathMarker | null>>;
  readonly viewSkies: Map<CameraRig, pc.Entity>;
  readonly viewSkyLayers: pc.Layer[];
  viewLayers: pc.Layer[];
  /**
   * Capa de números flotantes, una por viewport. Va después de la capa de la
   * vista para que el daño y la curación se dibujen por encima de la niebla y
   * de cualquier transparencia del mundo.
   */
  viewDamageLayers: pc.Layer[];
  /** Contorno de equipo, una instancia por viewport. */
  viewOutlines: TeamOutline[];
  viewOf(player: MatchPlayerState): PlayerView;
  createViewSky(layerId: number, index: number, camera: CameraRig): pc.Entity;
  ensureFogMask(team: Team): FogMask;
  ensureFogMesh(): pc.Mesh;

  // --- Jugadores y bots ---
  matchPlayers: MatchPlayerState[];
  playerBySlot: Map<number, MatchPlayerState>;
  playerViews: Map<MatchPlayerState, PlayerView>;
  views: MatchPlayerState[];
  bots: Map<number, BotController>;
  botNav: BotNavGrid | null;
  /** Director LLM opcional de la partida; `null` si no se pidió o no hay API. */
  botDirector: BotDirector | null;
  prewarmTasks: ActorPrewarmTask[];
  prewarmIndex: number;

  // --- Visibilidad ---
  visibleByTeam: Record<Team, Set<number>>;
  visibleByTeamScratch: Record<Team, Set<number>>;
  simulationStep: number;
  pickupKnowledge: PickupKnowledge;

  // --- Acciones de `Game` ---
  /** Zonas declaradas por el mapa, para los modos de control. */
  resolveObjectiveZones(): ObjectiveZone[];
  /**
   * Resuelve una posición contra colliders, límites y agua profunda. El
   * objeto devuelto es compartido: copia `x/z` antes de volver a llamar.
   */
  resolvePosition(
    self: Pick<MatchPlayerState, 'types' | 'team'>,
    x: number,
    z: number
  ): { x: number; z: number };
  /** Ajusta el plano lejano de cada vista al final de la niebla. */
  updateViewFarClip(): void;
  /** Rehornea el shadow map del sol si hay sombras activas. */
  refreshSunShadows(): void;
  /** Deja una foto de visibilidad para la cuenta atrás y el primer paso. */
  refreshCombatVisibility(): void;
  /** Aro permanente de la zona de control para que el objetivo sea legible. */
  spawnObjectiveMarker(): void;
  /** Aplica un clima a la escena y avisa al HUD. */
  setAtmosphere(id: AtmosphereId): void;
  /** Vuelve al aspecto despejado y retira el aviso del HUD. */
  clearAtmosphere(): void;
  /** Fija el presupuesto de píxeles del modo actual. */
  setResolutionBaseline(baseline: number): void;
}

/** Convierte el `accent` hexadecimal del manifiesto a 0-255. */
export function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace('#', '');
  if (value.length !== 6) return [255, 255, 255];
  return [
    parseInt(value.slice(0, 2), 16),
    parseInt(value.slice(2, 4), 16),
    parseInt(value.slice(4, 6), 16)
  ];
}

/** Cuenta atrás antes de que los jugadores puedan moverse al empezar. */
export const MATCH_COUNTDOWN_SECONDS = 5;

/** Vuelve al menú de selección y destruye la partida actual. */
export function endMatch(host: MatchSessionHost): void {
  clearMatch(host);
  stopMatchMusic();
  // Los efectos del roster dejan de ser útiles: se descargan para que una
  // partida con otras especies no acumule AudioBuffer.
  releaseMatchAudio();
  host.pickups?.reset();
  host.mode = 'menu';
  host.paused = false;
  host.statsTimer = 0;
  host.setResolutionBaseline(Math.min(window.devicePixelRatio || 1, 1.75));
  host.menuCamera.setEnabled(true);
  host.refreshSunShadows();
  host.clearAtmosphere();
  host.callbacks.onMatchStats([]);
  host.callbacks.onCountdown(null);
}

/** Destruye la partida actual sin tocar el mundo ni los objetos del mapa. */
export function clearMatch(host: MatchSessionHost): void {
  for (const projectile of host.projectiles) projectile.visual?.destroy();
  host.projectiles = [];
  for (const shield of host.activeShields) shield.fx?.destroy();
  host.activeShields = [];
  for (const grapple of host.grapples) {
    grapple.visual?.destroy();
    grapple.link?.destroy();
    grapple.owner.grapplePinned = false;
    if (grapple.target) grapple.target.grapplePinned = false;
  }
  host.grapples = [];
  host.activeAoes = [];
  host.pendingAoeEnds = [];
  host.pendingMeleeHits = [];
  host.queuedCasts = [];
  host.pendingInstantHits = [];
  host.combatFx.clear();
  host.damageNumbers.clear();
  host.pendingPopups.length = 0;
  host.objectiveMarker?.destroy();
  host.objectiveMarker = null;
  host.objectiveMarkerTeam = undefined;
  host.gameMode = null;
  host.objectiveZone = null;
  host.teamScores = createTeamRecord(() => 0);
  host.killFeed = [];
  host.killFeedSeq = 0;
  host.xpFeedSeq = 0;
  host.matchElapsed = 0;
  host.simAccumulator = 0;
  host.inputBuffer.clear();
  host.matchOver = false;
  host.winner = null;
  host.countdown = 0;
  host.countdownGo = 0;
  host.countdownShown = null;

  host.pickups?.clearViewLayers();

  for (const fog of host.fogViews) fog.destroy();
  host.fogViews = [];
  // Las vistas comparten esta malla. Al destruir sus instancias, PlayCanvas
  // libera la malla cuando se queda sin referencias, así que no se puede
  // conservar para la revancha: se recrea al empezar la siguiente partida.
  host.fogMesh?.destroy();
  host.fogMesh = null;
  for (const mask of host.fogMasks.values()) mask.destroy();
  host.fogMasks.clear();
  host.visionView.clear();
  host.visibleByTeam = createTeamRecord(() => new Set<number>());
  host.visibleByTeamScratch = createTeamRecord(() => new Set<number>());
  host.simulationStep = 0;
  host.pickupKnowledge = createPickupKnowledge();

  for (const markers of host.deathMarkers.values()) {
    for (const marker of markers) marker?.destroy();
  }
  host.deathMarkers.clear();

  for (const sky of host.viewSkies.values()) sky.destroy();
  host.viewSkies.clear();
  for (const layer of host.viewSkyLayers) host.app.scene.layers.remove(layer);
  host.viewSkyLayers.length = 0;

  // Los contornos se retiran antes de destruir a los actores: el renderer
  // interno guarda sus mallas en una capa propia y debe soltarlas primero.
  for (const outline of host.viewOutlines) outline.destroy();
  host.viewOutlines.length = 0;

  for (const player of host.matchPlayers) {
    const view = host.playerViews.get(player);
    if (view) {
      for (const copy of view.copies) copy.destroy();
      view.bar.dispose();
      view.camera.dispose();
    }
  }
  // Los lotes de sombras son de la vista, no de la copia: se destruyen una vez
  // liberadas todas las ranuras de sus actores.
  for (const view of host.playerViews.values()) view.shadowBatch?.destroy();
  host.playerViews.clear();
  for (const layer of host.viewLayers) host.app.scene.layers.remove(layer);
  for (const layer of host.viewDamageLayers) host.app.scene.layers.remove(layer);
  host.world?.resetLightLayers();
  host.matchPlayers = [];
  host.playerBySlot.clear();
  host.views = [];
  host.bots.clear();
  host.botNav = null;
  host.botDirector?.stop();
  host.botDirector = null;
  host.viewLayers = [];
  host.viewDamageLayers = [];
  host.prewarmTasks = [];
  host.prewarmIndex = 0;
  host.healthBars.clear();
}

/**
 * Convierte al Pokémon de `player` en su evolución.
 *
 * Sustituye especie, tipos, stats, velocidad, visión y moveset en el estado de
 * simulación, rehace las copias visuales con el nuevo modelo y reemplaza la
 * barra de vida (su anclaje depende del alto del cuerpo). Las copias se crean
 * con `deferLayers` y se encolan sus estados de animación para que el cambio
 * no pague la creación de clips en mitad del combate.
 *
 * No comprueba nivel ni visibilidad: eso lo decide `Game.evolvePlayer`.
 */
export function evolvePlayer(
  host: MatchSessionHost,
  player: MatchPlayerState
): boolean {
  const evolution = evolutionFor(player.pokemonId);
  if (!evolution) return false;
  const asset = host.assetFor(evolution.to, player.skin);
  if (!asset) return false;

  const previousMaxHp = player.maxHp;
  const missingHp = Math.max(0, previousMaxHp - player.hp);
  const combat = combatStatsFor(baseStatsFor(evolution.to));
  const moveset = MOVESETS[evolution.to] ?? [null, null, null, null];

  player.pokemonId = evolution.to;
  player.types = asset.entry.types;
  player.accent = hexToRgb(asset.entry.accent);
  player.maxSpeed = speedForPokemon(evolution.to);
  player.hitRadius = hitRadiusForPokemon(evolution.to);
  player.visionRange = visionForPokemon(evolution.to);
  player.combat = combat;
  player.maxHp = combat.hp;
  // Conserva el daño recibido: la evolución sube el techo de vida, no cura.
  player.hp = player.alive
    ? Math.max(1, Math.min(combat.hp, combat.hp - missingHp))
    : combat.hp;
  player.abilityIds = [...moveset, player.commonAbilityId];
  // El moveset nuevo empieza con todo listo, incluidas todas sus cargas; los
  // contadores de repetición y penalización pertenecían a las habilidades
  // antiguas.
  player.charges = player.abilityIds.map((id) =>
    abilityMaxCharges(id ? ABILITY_DEFS[id] : null)
  );
  player.cooldowns.fill(0);
  player.cooldownTotals.fill(0);
  player.repeatAbilityId = null;
  player.repeatAbilityCount = 0;
  player.repeatAbilityAt = 0;
  player.activeCast = null;
  player.aoeAim = null;
  player.dash = null;
  player.knockback = null;
  player.castClip = null;
  player.castClipTime = null;
  player.animation = 'idle';
  player.playback = 1;
  player.submerge = 0;

  const view = host.viewOf(player);
  const previousCopies = [...view.copies];
  previousCopies.forEach((copy, index) => {
    const viewer = host.views[index];
    const replacement = new Actor({
      app: host.app,
      asset,
      position: { x: player.x, z: player.z },
      facing: player.facing,
      // La ranura de sombra pertenece al viewport, no al modelo: se reutiliza.
      shadow: copy.shadowSlot,
      withMarker: viewer.slot === player.slot,
      silhouette: false,
      accent: TEAM_INFO[player.team].accent,
      withOutline: viewer.slot !== player.slot,
      outline: host.viewOutlines[index] ?? null,
      hitRadius: player.hitRadius,
      fullRateAnimation: viewer.slot === player.slot,
      animationLodScale: animationLodScaleForViews(host.views.length),
      deferLayers: true
    });
    const layer = host.viewLayers[index];
    if (layer) replacement.setLayer(layer.id);
    replacement.play('idle');
    replacement.setVisible(host.visibleByTeam[viewer.team].has(player.slot));
    copy.destroy();
    view.copies[index] = replacement;
  });

  // Las animaciones del modelo nuevo se crean por tandas en los siguientes
  // frames (mismo presupuesto que la precarga de la cuenta atrás).
  view.copies.forEach((copy, index) => {
    if (!host.views[index]) return;
    for (const animation of ACTOR_ANIMATION_ORDER) {
      host.prewarmTasks.push({
        kind: 'animation',
        actor: copy,
        animation,
        bind: false
      });
    }
    for (const { clip, terrain } of abilityPrewarmClips(player)) {
      host.prewarmTasks.push({
        kind: 'ability',
        actor: copy,
        clip,
        terrain,
        bind: false
      });
    }
  });

  view.bar.dispose();
  view.bar = new HealthBarArt(
    healthBarLayoutFor(actorWorldHeight(asset)),
    TEAM_INFO[player.team].accent
  );
  return true;
}

/** Empieza una partida con los jugadores ya elegidos en React. */
export function startMatch(
  host: MatchSessionHost,
  configs: MatchPlayerConfig[]
): boolean {
  if (!host.ready || configs.length === 0) return false;

  // Nunca se descarta a un jugador en silencio: un modelo que no llegó a
  // cargarse dejaría la partida en 1v0 y el HUD repartiría los paneles con
  // otro número de jugadores. Mejor abortar y avisar para volver al roster.
  const missing = configs.filter(
    (config) => !host.assetFor(config.pokemonId, config.skin)
  );
  if (missing.length > 0) {
    const ids = [...new Set(missing.map((config) => config.pokemonId))];
    host.callbacks.onError(
      `No se pudo cargar el modelo de ${ids.join(', ')}. Vuelve al roster e inténtalo de nuevo.`
    );
    return false;
  }

  clearMatch(host);
  host.pickups?.reset();

  // El lobby ya limita el número de jugadores; se recorta por seguridad.
  const valid = configs.slice(0, MAX_PLAYERS);
  if (valid.length === 0) return false;

  // Una partida necesita al menos una vista humana. Los bots completan los
  // equipos, pero no sustituyen al jugador local.
  const humanConfigs = valid.filter((config) => !config.isBot);
  if (humanConfigs.length === 0) {
    host.callbacks.onError('Añade al menos un jugador humano antes de empezar.');
    return false;
  }

  host.mode = 'match';
  host.paused = false;
  const objectives = host.resolveObjectiveZones();
  host.objectiveZone = objectives[0] ?? {
    x: 0,
    z: 0,
    radius: KOTH_DEFAULT_RADIUS
  };
  host.gameMode = createGameMode({
    modeId: host.gameModeId,
    settings: host.modeSettings,
    objective: host.objectiveZone,
    objectives
  });
  // El clima se sortea una vez por partida y se mantiene hasta el final.
  // Si el lobby desactiva los cambios atmosféricos, siempre se juega en
  // despejado y no se aplica ningún efecto de combate.
  host.setAtmosphere(host.atmosphereEnabled ? rollAtmosphere() : 'clear');
  // Solo las habilidades del roster, los instintos comunes y los impactos.
  // La cuenta atrás da margen a que terminen de decodificar.
  prepareMatchAudio(valid);
  startMatchMusic();
  host.statsTimer = 0;
  host.fps = 0;
  host.countdown = MATCH_COUNTDOWN_SECONDS;
  host.countdownGo = 0;
  host.countdownShown = MATCH_COUNTDOWN_SECONDS;
  host.callbacks.onCountdown(MATCH_COUNTDOWN_SECONDS);
  host.menuCamera.setEnabled(false);
  host.setResolutionBaseline(
    matchResolutionBaseline(
      window.devicePixelRatio || 1,
      humanConfigs.length,
      window.innerWidth,
      window.innerHeight
    )
  );

  const layout = computeSplitLayout(humanConfigs.length);
  const hasBots = valid.some((config) => config.isBot);
  const botNav = hasBots ? new BotNavGrid(host.world.colliders) : null;
  const botSquad = hasBots ? createBotSquad() : null;
  host.botNav = botNav;
  const wantsDirector = valid.some(
    (config) => config.isBot === true && config.botBrain === 'director'
  );
  host.botDirector = wantsDirector
    ? new BotDirector(() => buildDirectorSnapshot(host))
    : null;
  host.botDirector?.start();
  const teamIndex: Record<Team, number> = createTeamRecord(() => 0);
  let viewIndex = 0;

  valid.forEach((config) => {
    const asset = host.assetFor(config.pokemonId, config.skin);
    if (!asset) return;

    const isBot = config.isBot === true;
    const currentView = isBot ? -1 : viewIndex++;
    const indexInTeam = teamIndex[config.team];
    const spawn = spawnForTeam(config.team, indexInTeam);
    teamIndex[config.team] += 1;
    // El punto de aparición se resuelve también aquí, no solo al reaparecer:
    // si un collider o el agua profunda invaden la base, la primera copia y
    // la cámara deben nacer ya en una posición válida.
    const resolvedSpawn = host.resolvePosition(
      { types: asset.entry.types, team: config.team },
      spawn.x,
      spawn.z
    );
    const spawnPoint = { x: resolvedSpawn.x, z: resolvedSpawn.z };
    const facing = facingToCenter(config.team, spawnPoint.x, spawnPoint.z);
    const terrain = terrainAt(spawnPoint.x, spawnPoint.z);
    const spawnTerrainEffect = terrainSpeedEffect(terrain, asset.entry.types);
    const combat = combatStatsFor(baseStatsFor(config.pokemonId));
    const moveset = MOVESETS[config.pokemonId] ?? [null, null, null, null];
    const commonAbilityId = isCommonAbilityId(config.commonAbilityId)
      ? config.commonAbilityId
      : DEFAULT_COMMON_ABILITY;
    const passiveId = passiveIdOf(commonAbilityId);

    let layer: pc.Layer | null = null;
    let skyLayer: pc.Layer | null = null;
    let damageLayer: pc.Layer | null = null;
    let shadowBatch: ActorShadowBatch | null = null;
    if (!isBot) {
      const layerComposition = host.app.scene.layers;
      layer = new pc.Layer({ name: `match-view-${currentView + 1}` });
      skyLayer = new pc.Layer({ name: `match-sky-${currentView + 1}` });
      damageLayer = new pc.Layer({ name: `match-damage-${currentView + 1}` });
      // El cielo va primero: al no escribir profundidad, el mundo lo tapa sin
      // necesidad de ordenar por distancia.
      layerComposition.insertOpaque(skyLayer, 0);
      const worldLayer = layerComposition.getLayerByName('World');
      // El cuerpo del modelo es opaco (alphaTest): debe ir antes de las
      // transparencias del mundo (agua, partículas) para que el agua pueda
      // taparle las piernas al sumergirse. El anillo y la sombra son
      // transparentes y van al final, por encima del agua.
      const worldTransparent = worldLayer
        ? layerComposition.getTransparentIndex(worldLayer)
        : -1;
      layerComposition.insertOpaque(
        layer,
        worldTransparent >= 0 ? worldTransparent : layerComposition.layerList.length
      );
      layerComposition.pushTransparent(layer);
      // Los números flotantes van en su propia capa, la última de las
      // transparencias: así se dibujan después de la niebla de guerra y de todo
      // lo transparente de la vista, sin que nada los tape.
      layerComposition.pushTransparent(damageLayer);
      host.viewLayers.push(layer);
      host.viewDamageLayers.push(damageLayer);
      host.viewSkyLayers.push(skyLayer);
      // Contorno de equipo de esta vista. Va en una capa propia para que solo
      // lo renderice su cámara interna y se componga antes de los cuerpos.
      host.viewOutlines.push(
        new TeamOutline(
          host.app,
          `match-outline-${currentView + 1}`,
          layer
        )
      );
      // Las luces del mundo solo alumbran las capas que tienen declaradas.
      // Sin esto, los modelos de esta vista solo recibirían ambiente.
      host.world.addLightLayer(layer.id);
      // Todas las sombras de esta vista comparten un draw call.
      shadowBatch = new ActorShadowBatch(
        host.app,
        host.world.shadowMaterial,
        layer.id,
        MAX_PLAYERS
      );
    }

    const camera = new CameraRig(host.app, spawnPoint);
    if (layer && skyLayer && damageLayer) {
      const skyboxId = host.app.scene.layers.getLayerByName('Skybox')?.id;
      const viewBaseLayers = host.baseCameraLayers.filter(
        (id) => id !== skyboxId
      );
      camera.setViewport(layout[currentView]);
      camera.setLayers([
        ...viewBaseLayers,
        layer.id,
        skyLayer.id,
        damageLayer.id
      ]);
      camera.setEnabled(true);
      host.viewSkies.set(
        camera,
        host.createViewSky(skyLayer.id, currentView, camera)
      );
    } else {
      // Los bots conservan una cámara deshabilitada porque `stepPlayer` usa
      // su yaw para convertir la entrada en movimiento relativo.
      camera.setEnabled(false);
    }
    camera.yaw = cameraYawForTeam(config.team, spawnPoint.x, spawnPoint.z);
    camera.distance =
      CONFIG.camera.distance *
      (humanConfigs.length > 2 ? CONFIG.camera.splitDistanceScale : 1);

    // Una sola barra por jugador: el estado es idéntico en todas las vistas,
    // así que no se duplican canvas, texturas ni redibujados por copia.
    const bar = new HealthBarArt(
      healthBarLayoutFor(actorWorldHeight(asset)),
      TEAM_INFO[config.team].accent
    );

    const player: MatchPlayerState = {
      ...config,
      commonAbilityId,
      types: asset.entry.types,
      accent: hexToRgb(asset.entry.accent),
      maxSpeed: speedForPokemon(config.pokemonId),
      hitRadius: hitRadiusForPokemon(config.pokemonId),
      x: spawnPoint.x,
      z: spawnPoint.z,
      facing,
      aimYaw: null,
      cameraYaw: camera.yaw,
      vx: 0,
      vz: 0,
      submerge: 0,
      animation: 'idle',
      playback: 1,
      hidden: false,
      terrain,
      terrainMultiplier: spawnTerrainEffect.multiplier,
      terrainSpeedReason: spawnTerrainEffect.reason,
      visionRange: visionForPokemon(config.pokemonId),
      visionFactor: isBot ? botVisionFactor(config.botDifficulty ?? 'normal') : 1,
      concealment: terrainConcealment(terrain, asset.entry.types),
      enemiesSeeing: 0,
      spawn,
      combat,
      hp: combat.hp,
      maxHp: combat.hp,
      damageReduction: 0,
      shieldSpeedMultiplier: 1,
      damageReductionTimer: 0,
      shieldFx: null,
      grapplePinned: false,
      hiddenTimer: 0,
      regenGraceTimer: 0,
      regenAccumulator: 0,
      regenerating: false,
      alive: true,
      respawnTimer: 0,
      invulnerableTimer: 0,
      stunTimer: 0,
      hurtTimer: 0,
      castClip: null,
      castClipTime: null,
      dash: null,
      knockback: null,
      activeCast: null,
      aoeAim: null,
      deathFade: 0,
      kills: 0,
      deaths: 0,
      assists: 0,
      damageDealt: 0,
      damageTaken: 0,
      abilityHealing: 0,
      pickupHealing: 0,
      xp: 0,
      xpBreakdown: emptyXpBreakdown(),
      xpFeed: [],
      killStreak: 0,
      recentKills: [],
      damageContributors: new Map(),
      slowContributors: new Map(),
      supportContributors: new Map(),
      killFarm: new Map(),
      participationTimer: 0,
      participationAwarded: 0,
      lastActionAt: 0,
      cooldowns: [0, 0, 0, 0, 0],
      charges: [...moveset, commonAbilityId].map((id) =>
        abilityMaxCharges(id ? ABILITY_DEFS[id] : null)
      ),
      cooldownTotals: [0, 0, 0, 0, 0],
      repeatAbilityId: null,
      repeatAbilityCount: 0,
      repeatAbilityAt: 0,
      buffs: [],
      slowMultiplier: 1,
      statuses: [],
      abilityIds: [...moveset, commonAbilityId],
      passiveIds: passiveId ? [passiveId] : []
    };
    host.matchPlayers.push(player);
    host.playerBySlot.set(player.slot, player);
    host.playerViews.set(
      player,
      createPlayerView(
        camera,
        bar,
        layer ? layout[currentView] : { x: 0, y: 0, w: 1, h: 1 },
        shadowBatch
      )
    );

    if (isBot) {
      if (botNav && botSquad) {
        host.bots.set(
          config.slot,
          new BotController(
            config.slot,
            config.botDifficulty ?? 'normal',
            botNav,
            botSquad,
            // Los bots conocen las posiciones de los objetos, pero no su
            // estado disponible/usado. Solo reciben los que superaron la
            // validación de posición del mapa.
            host.pickupSpawns,
            // Solo los bots con cerebro `director` leen la pizarra del LLM.
            config.botBrain === 'director'
              ? (host.botDirector?.board ?? null)
              : null
          )
        );
      }
    } else {
      host.views.push(player);
    }

    if (layer) {
      const mask = host.ensureFogMask(config.team);
      host.fogViews.push(
        new FogView(
          host.app.graphicsDevice,
          host.ensureFogMesh(),
          camera.entity,
          layer.id,
          currentView,
          mask.texture
        )
      );
    }
  });

  // Cada actor tiene una copia por vista (no por jugador): los bots se ven
  // en las pantallas humanas, pero no generan una vista propia.
  host.matchPlayers.forEach((player) => {
    const asset = host.assetFor(player.pokemonId, player.skin);
    if (!asset) return;
    host.views.forEach((viewer, viewIndex) => {
      const viewerView = host.viewOf(viewer);
      const copy = new Actor({
        app: host.app,
        asset,
        position: { x: player.x, z: player.z },
        facing: player.facing,
        // La sombra se dibuja en el lote del viewport: una instancia para todos.
        shadow: viewerView.shadowBatch?.allocate() ?? null,
        // Solo la copia del dueño lleva anillo de rumbo. Antes lo llevaban
        // todas (también los rivales), lo que añadía un draw call y una
        // textura por copia sin aportar información nueva.
        withMarker: viewer.slot === player.slot,
        // La silueta de oclusión aún no existe en 3D.
        silhouette: false,
        accent: TEAM_INFO[player.team].accent,
        // Solo el Pokémon que controla este viewport va sin contorno; el
        // resto (aliados, rivales y bots) lleva el borde de su equipo.
        withOutline: viewer.slot !== player.slot,
        outline: host.viewOutlines[viewIndex] ?? null,
        hitRadius: player.hitRadius,
        // Solo el cuerpo que controla el jugador de esta vista anima a 60 Hz.
        // Las demás copias reparten su esqueleto a 30/20 Hz (ver animationLod).
        fullRateAnimation: viewer.slot === player.slot,
        animationLodScale: animationLodScaleForViews(host.views.length),
        // Los estados de animación se crean por tandas durante la cuenta atrás.
        deferLayers: true
      });
      const layer = host.viewLayers[viewIndex];
      if (layer) copy.setLayer(layer.id);
      copy.play('idle');
      host.viewOf(player).copies.push(copy);
    });
  });

  // Calienta primero el idle de todas las copias y después los clips
  // secundarios. Después de asignar todos los estados se fuerza el bind de cada
  // clip en su copia real, porque las cachés del `AnimComponent` no se comparten
  // entre copias.
  //
  // Los montajes usan clips visuales exactos (`ability:<clip>`), no solo los
  // nombres base. Se precalientan también para que el primer casteo no asigne
  // el estado ni pague el bind en mitad del combate.
  const abilityClips = new Map<MatchPlayerState, AbilityPrewarmClip[]>();
  for (const player of host.matchPlayers) {
    abilityClips.set(player, abilityPrewarmClips(player));
  }

  host.prewarmTasks = [];
  for (const animation of ACTOR_ANIMATION_ORDER) {
    for (const player of host.matchPlayers) {
      for (const copy of host.viewOf(player).copies) {
        host.prewarmTasks.push({
          kind: 'animation',
          actor: copy,
          animation,
          bind: false
        });
      }
    }
  }
  for (const player of host.matchPlayers) {
    for (const copy of host.viewOf(player).copies) {
      for (const { clip, terrain } of abilityClips.get(player) ?? []) {
        host.prewarmTasks.push({
          kind: 'ability',
          actor: copy,
          clip,
          terrain,
          bind: false
        });
      }
    }
  }
  if (CONFIG.performance.warmUpAnimations) {
    for (const player of host.matchPlayers) {
      for (const copy of host.viewOf(player).copies) {
        for (const animation of ACTOR_ANIMATION_ORDER) {
          // El idle ya está reproduciéndose en todas las copias.
          if (animation === 'idle') continue;
          host.prewarmTasks.push({
            kind: 'animation',
            actor: copy,
            animation,
            bind: true
          });
        }
        for (const { clip, terrain } of abilityClips.get(player) ?? []) {
          host.prewarmTasks.push({
            kind: 'ability',
            actor: copy,
            clip,
            terrain,
            bind: true
          });
        }
      }
    }
  }
  host.prewarmIndex = 0;

  // Cada vista humana ya ha creado la máscara de niebla de su equipo en el
  // bucle anterior. La visibilidad de actores y objetos no usa la máscara, así
  // que un equipo sin vistas humanas no necesita ninguna.

  // Copias de los objetos por viewport: cada una vive en la capa de su vista
  // y se muestra únicamente cuando el equipo de esa vista ve el objeto.
  host.pickups?.setViewLayers(host.viewLayers.map((layer) => layer.id));
  host.updateViewFarClip();

  // Con sombras del sol activas, el encuadre depende de la cámara: se
  // rehornean al empezar para cubrir las bases de ambos equipos.
  host.refreshSunShadows();

  // Deja una primera foto de visibilidad para la cuenta atrás y para el
  // primer paso de simulación, antes de que exista ningún render.
  host.refreshCombatVisibility();

  host.spawnObjectiveMarker();
  host.callbacks.onMatchStats([]);
  return true;
}

/**
 * Resumen que recibe el director. Solo incluye lo que cada equipo ve: la
 * inferencia no debe conceder información que un jugador no tendría.
 */
function buildDirectorSnapshot(
  host: MatchSessionHost
): DirectorSnapshot | null {
  if (
    host.paused ||
    host.matchOver ||
    host.mode !== 'match' ||
    host.countdown > 0
  ) {
    return null;
  }

  const teams = new Map<Team, DirectorTeam>();
  for (const player of host.matchPlayers) {
    if (teams.has(player.team)) continue;
    teams.set(player.team, {
      team: player.team,
      score: host.teamScores[player.team] ?? 0,
      allies: [],
      enemies: []
    });
  }

  for (const player of host.matchPlayers) {
    if (!player.alive) continue;
    const actor = actorOf(player);
    for (const entry of teams.values()) {
      if (entry.team === player.team) {
        entry.allies.push(actor);
      } else if (host.visibleByTeam[entry.team]?.has(player.slot)) {
        entry.enemies.push(actor);
      }
    }
  }

  const hud = host.gameMode?.getHud(directorModeContext(host)) ?? null;
  return {
    elapsedSeconds: host.matchElapsed,
    mode: directorMode(host, hud),
    objective: directorObjective(hud),
    teams: [...teams.values()]
  };
}

/** Reglas visibles del modo, incluido lo que falta para ganar. */
function directorMode(
  host: MatchSessionHost,
  hud: ModeHudSnapshot | null
): DirectorMode {
  const info = GAME_MODE_INFO[host.gameModeId];
  return {
    id: host.gameModeId,
    name: info.name,
    scoreUnit: hud?.scoreUnit ?? info.scoreUnit,
    scoreTarget:
      hud?.scoreTarget ?? modeScoreTarget(host.gameModeId, host.modeSettings),
    timeRemaining:
      hud && Number.isFinite(hud.timeRemaining)
        ? Math.max(0, Math.round(hud.timeRemaining))
        : null
  };
}

function directorObjective(
  hud: ModeHudSnapshot | null
): DirectorObjective | null {
  if (!hud?.objective) return null;
  return {
    x: hud.objective.x,
    z: hud.objective.z,
    radius: hud.objective.radius,
    owner: hud.objective.owner,
    contested: hud.objective.contested
  };
}

/** Contexto mínimo que necesita el HUD del modo para calcular su estado. */
function directorModeContext(host: MatchSessionHost): ModeContext {
  const zone = host.gameMode?.getBotObjective() ?? host.objectiveZone;
  return {
    elapsed: host.matchElapsed,
    timeLimitSeconds: host.timeLimitSeconds,
    scores: host.teamScores,
    players: host.matchPlayers.map((player) => ({
      slot: player.slot,
      team: player.team,
      alive: player.alive,
      x: player.x,
      z: player.z,
      damageDealt: player.damageDealt
    })),
    objective: zone
  };
}

function actorOf(player: MatchPlayerState): DirectorActor {
  return {
    slot: player.slot,
    pokemon: player.pokemonId,
    x: player.x,
    z: player.z,
    hp: player.maxHp > 0 ? player.hp / player.maxHp : 0
  };
}
