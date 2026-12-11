/**
 * Hosts de los sistemas de juego.
 *
 * Agrupan el estado mutable de la sesión (`RuntimeState`) y construyen los
 * adaptadores que consumen `sim/**`, `render/**` y `ai/**`. Así `Game` no
 * mantiene una docena de objetos proxy: construye un único estado y un único
 * grupo de hosts.
 */

import type { AbilityDef, BuffStat } from '../abilities';
import type { AtmosphereId } from '../atmosphere';
import type { AoeFallenAlly } from '../aoeEffect';
import type { AoeHitInput } from '../aoeEffect';
import type { AbilityHitInput, AnyAbilityDef } from '../abilities';
import type { CombatFxPort } from '../core/ports/fx';
import type { Team } from '../core/team';
import type { FogMask, FogView } from '../fog';
import type { DeviceInputSnapshot } from '../input';
import type { ActorAsset } from '../actorAsset';
import type {
  ActiveAoe,
  ActiveGrapple,
  ActiveShield,
  MatchPlayerState,
  PendingInstantHit,
  PendingMeleeHit
} from '../matchState';
import type { World } from '../world';
import type { XpSource } from '../xp';
import type {
  AoeSystemHost,
  PendingAoeEnd
} from '../sim/aoes';
import type { AoeResolutionHost } from '../sim/aoeResolution';
import type { AtmosphereSystemHost } from '../sim/atmosphere';
import type { CastSystemHost } from '../sim/cast';
import type { DamageSystemHost, DamageOptions } from '../sim/damage';
import type { DashSystemHost } from '../sim/dash';
import type { GrappleSystemHost } from '../sim/grapple';
import type { HitSystemHost } from '../sim/hits';
import type { KnockoutHost } from '../sim/knockout';
import type { PlayerSystemHost } from '../sim/player';
import type { ProjectileSystemHost } from '../sim/projectiles';
import type { ShieldHit, ShieldSystemHost } from '../sim/shields';
import type { StatusSystemHost } from '../sim/status';
import type { VisionViewHost } from '../render/visionView';

/** Estado interno que comparten todos los hosts. */
export interface RuntimeState {
  readonly projectiles: ProjectileSystemHost['projectiles'];
  readonly matchPlayers: readonly MatchPlayerState[];
  readonly world: World;
  readonly activeAoes: ActiveAoe[];
  readonly activeShields: ActiveShield[];
  readonly grapples: ActiveGrapple[];
  readonly pendingAoeEnds: PendingAoeEnd[];
  readonly pendingInstantHits: PendingInstantHit[];
  readonly pendingMeleeHits: PendingMeleeHit[];
  readonly views: readonly MatchPlayerState[];
  readonly visibleByTeam: Record<Team, ReadonlySet<number>>;
  readonly fogMasks: ReadonlyMap<Team, FogMask>;
  readonly fogViews: readonly FogView[];
  readonly simulationStep: number;
  readonly atmosphereVision: number;
  readonly atmosphere: AtmosphereId;
  readonly combatFx: CombatFxPort;

  isMatchOver: () => boolean;
  canHit: (
    attacker: MatchPlayerState,
    target: MatchPlayerState
  ) => boolean;
  applyAbilityDamage: (
    attacker: MatchPlayerState,
    target: MatchPlayerState,
    def: AnyAbilityDef,
    options?: DamageOptions
  ) => boolean;
  resolveAbility: (
    input: AbilityHitInput<MatchPlayerState, AnyAbilityDef>
  ) => void;
  tickAoeTargets: (aoe: ActiveAoe, dt: number) => void;
  removeProjectile: ProjectileSystemHost['removeProjectile'];
  shieldForHit: (
    attacker: MatchPlayerState,
    target: MatchPlayerState
  ) => ShieldHit | null;
  absorbShieldHit: (
    hit: ShieldHit,
    attacker: MatchPlayerState,
    target: MatchPlayerState,
    damage: number
  ) => void;
  shieldHitSegment: NonNullable<ProjectileSystemHost['shieldHitSegment']>;
  shieldHitRay: (
    owner: MatchPlayerState,
    x: number,
    z: number,
    dirX: number,
    dirZ: number,
    maxDistance: number,
    padding?: number
  ) => ShieldHit | null;
  damageShield: (
    shield: ActiveShield,
    amount: number,
    x: number,
    z: number
  ) => void;
  playImpactSound: (effectiveness?: number) => void;
  resolveAoeHit: AoeSystemHost['resolveAoeHit'];
  refreshAoeSight: NonNullable<AoeSystemHost['refreshAoeSight']>;
  emitAoeEvent: AoeSystemHost['emitAoeEvent'];
  takeInstantHits: HitSystemHost['takeInstantHits'];
  takeMeleeHits: HitSystemHost['takeMeleeHits'];
  dashSweepHits: HitSystemHost['dashSweepHits'];
  applyKnockback: HitSystemHost['applyKnockback'];
  cancelCast: HitSystemHost['cancelCast'];
  refreshSlowMultiplier: PlayerSystemHost['refreshSlowMultiplier'];
  recordControlAssist: DamageSystemHost['recordControlAssist'];
  respawnPlayer: PlayerSystemHost['respawnPlayer'];
  updateCamera: PlayerSystemHost['updateCamera'];
  stepAoeAim: PlayerSystemHost['stepAoeAim'];
  stepActiveCast: PlayerSystemHost['stepActiveCast'];
  stepDash: PlayerSystemHost['stepDash'];
  buffMultiplier: PlayerSystemHost['buffMultiplier'];
  resolvePosition: PlayerSystemHost['resolvePosition'];
  castAbility: PlayerSystemHost['castAbility'];
  evolvePlayer: PlayerSystemHost['evolvePlayer'];
  awardXp: StatusSystemHost['awardXp'];
  showHeal: StatusSystemHost['showHeal'];
  assetFor: CastSystemHost['assetFor'];
  queueCast: CastSystemHost['queueCast'];
  dashPosition: DashSystemHost['dashPosition'];
  syncDashCast: DashSystemHost['syncDashCast'];
  syncGrappleCast: (player: MatchPlayerState, duration: number) => void;
  showDamage: AtmosphereSystemHost['showDamage'];
  vibrate: AtmosphereSystemHost['vibrate'];
  emitStats: AtmosphereSystemHost['emitStats'];
  activeCastArmor: DamageSystemHost['activeCastArmor'];
  spawnArmorFeedback: DamageSystemHost['spawnArmorFeedback'];
  interruptWithRefund: DamageSystemHost['interruptWithRefund'];
  showDamagePopup: DamageSystemHost['showDamagePopup'];
  showHealPopup: DamageSystemHost['showHealPopup'];
  awardCombatXp: DamageSystemHost['awardCombatXp'];
  vibrateOnDamage: DamageSystemHost['vibrateOnDamage'];
  knockOut: DamageSystemHost['knockOut'];
  clearRepeatCooldown: KnockoutHost['clearRepeatCooldown'];
  playDeathCopies: KnockoutHost['playDeathCopies'];
  spawnDeathMarker: KnockoutHost['spawnDeathMarker'];
  collectAssists: KnockoutHost['collectAssists'];
  pushKillFeed: KnockoutHost['pushKillFeed'];
  awardKillXp: KnockoutHost['awardKillXp'];
  handleModeKnockout: KnockoutHost['handleModeKnockout'];
  firePassiveTriggers: KnockoutHost['firePassiveTriggers'];
  viewOf: VisionViewHost['viewOf'];
  refreshCombatVisibility: VisionViewHost['refreshCombatVisibility'];
  updatePickupKnowledge: VisionViewHost['updatePickupKnowledge'];
  reviveAoeAlly: AoeResolutionHost['reviveAoeAlly'];
}

export interface RuntimeHosts {
  projectile: ProjectileSystemHost;
  aoe: AoeSystemHost;
  shield: ShieldSystemHost;
  grapple: GrappleSystemHost;
  hit: HitSystemHost;
  player: PlayerSystemHost;
  status: StatusSystemHost;
  cast: CastSystemHost;
  dash: DashSystemHost;
  atmosphere: AtmosphereSystemHost;
  damage: DamageSystemHost;
  knockout: KnockoutHost;
  vision: VisionViewHost;
  aoeResolution: AoeResolutionHost;
}

export function createRuntimeHosts(state: RuntimeState): RuntimeHosts {
  return {
    projectile: {
      get projectiles() {
        return state.projectiles;
      },
      get matchPlayers() {
        return state.matchPlayers;
      },
      get world() {
        return state.world;
      },
      combatFx: state.combatFx,
      isMatchOver: state.isMatchOver,
      canHit: state.canHit,
      resolveAbility: state.resolveAbility,
      removeProjectile: state.removeProjectile,
      shieldHitSegment: state.shieldHitSegment,
      damageShield: state.damageShield,
      playImpactSound: state.playImpactSound
    },
    shield: {
      get activeShields() {
        return state.activeShields;
      },
      combatFx: state.combatFx,
      isMatchOver: state.isMatchOver
    },
    grapple: {
      get grapples() {
        return state.grapples;
      },
      get matchPlayers() {
        return state.matchPlayers;
      },
      get world() {
        return state.world;
      },
      combatFx: state.combatFx,
      isMatchOver: state.isMatchOver,
      canHit: state.canHit,
      resolveAbility: state.resolveAbility,
      dashPosition: state.dashPosition,
      syncGrappleCast: state.syncGrappleCast,
      removeGrapple: (grapple) => {
        const index = state.grapples.indexOf(grapple);
        if (index >= 0) state.grapples.splice(index, 1);
      },
      shieldHitSegment: state.shieldHitSegment,
      damageShield: state.damageShield
    },
    aoe: {
      get activeAoes() {
        return state.activeAoes;
      },
      get pendingAoeEnds() {
        return state.pendingAoeEnds;
      },
      get world() {
        return state.world;
      },
      isMatchOver: state.isMatchOver,
      resolveAoeHit: state.resolveAoeHit,
      refreshAoeSight: state.refreshAoeSight,
      tickAoeTargets: state.tickAoeTargets,
      emitAoeEvent: state.emitAoeEvent
    },
    hit: {
      takeInstantHits: state.takeInstantHits,
      takeMeleeHits: state.takeMeleeHits,
      get world() {
        return state.world;
      },
      combatFx: state.combatFx,
      isMatchOver: state.isMatchOver,
      canHit: state.canHit,
      dashSweepHits: state.dashSweepHits,
      resolveAbility: state.resolveAbility,
      applyKnockback: state.applyKnockback,
      cancelCast: state.cancelCast
    },
    player: {
      get atmosphere() {
        return state.atmosphere;
      },
      refreshSlowMultiplier: state.refreshSlowMultiplier,
      respawnPlayer: state.respawnPlayer,
      updateCamera: state.updateCamera,
      stepAoeAim: state.stepAoeAim,
      stepActiveCast: state.stepActiveCast,
      stepDash: state.stepDash,
      buffMultiplier: state.buffMultiplier,
      resolvePosition: state.resolvePosition,
      dashPosition: state.dashPosition,
      castAbility: state.castAbility,
      evolvePlayer: state.evolvePlayer
    },
    status: {
      isMatchOver: state.isMatchOver,
      awardXp: state.awardXp,
      showHeal: state.showHeal
    },
    cast: {
      isMatchOver: state.isMatchOver,
      assetFor: state.assetFor,
      get colliders() {
        return state.world.colliders;
      },
      queueCast: state.queueCast,
      updateCamera: state.updateCamera
    },
    dash: {
      get matchPlayers() {
        return state.matchPlayers;
      },
      get pendingInstantHits() {
        return state.pendingInstantHits;
      },
      combatFx: state.combatFx,
      isMatchOver: state.isMatchOver,
      dashPosition: state.dashPosition,
      canHit: state.canHit,
      dashSweepHits: state.dashSweepHits,
      syncDashCast: state.syncDashCast,
      updateCamera: state.updateCamera
    },
    atmosphere: {
      isMatchOver: state.isMatchOver,
      showDamage: state.showDamage,
      vibrate: state.vibrate,
      emitStats: state.emitStats
    },
    damage: {
      combatFx: state.combatFx,
      get atmosphere() {
        return state.atmosphere;
      },
      buffMultiplier: state.buffMultiplier,
      refreshSlowMultiplier: state.refreshSlowMultiplier,
      recordControlAssist: state.recordControlAssist,
      activeCastArmor: state.activeCastArmor,
      spawnArmorFeedback: state.spawnArmorFeedback,
      interruptWithRefund: state.interruptWithRefund,
      applyKnockback: state.applyKnockback,
      playImpactSound: state.playImpactSound,
      shieldForHit: state.shieldForHit,
      absorbShieldHit: state.absorbShieldHit,
      showDamagePopup: state.showDamagePopup,
      showHealPopup: state.showHealPopup,
      awardCombatXp: state.awardCombatXp,
      awardXp: state.awardXp,
      vibrateOnDamage: state.vibrateOnDamage,
      knockOut: state.knockOut
    },
    knockout: {
      isMatchOver: state.isMatchOver,
      assetFor: state.assetFor,
      cancelCast: state.cancelCast,
      clearRepeatCooldown: state.clearRepeatCooldown,
      playDeathCopies: state.playDeathCopies,
      spawnDeathMarker: state.spawnDeathMarker,
      collectAssists: state.collectAssists,
      pushKillFeed: state.pushKillFeed,
      awardKillXp: state.awardKillXp,
      handleModeKnockout: state.handleModeKnockout,
      firePassiveTriggers: state.firePassiveTriggers,
      emitStats: state.emitStats
    },
    vision: {
      get players() {
        return state.matchPlayers;
      },
      get views() {
        return state.views;
      },
      get colliders() {
        return state.world.colliders;
      },
      get atmosphereVision() {
        return state.atmosphereVision;
      },
      get simulationStep() {
        return state.simulationStep;
      },
      get visibleByTeam() {
        return state.visibleByTeam;
      },
      get fogMasks() {
        return state.fogMasks;
      },
      get fogViews() {
        return state.fogViews;
      },
      viewOf: state.viewOf,
      refreshCombatVisibility: state.refreshCombatVisibility,
      updatePickupKnowledge: state.updatePickupKnowledge
    },
    aoeResolution: {
      get combatFx() {
        return state.combatFx;
      },
      get matchPlayers() {
        return state.matchPlayers;
      },
      get world() {
        return state.world;
      },
      get pendingAoeEnds() {
        return state.pendingAoeEnds;
      },
      isMatchOver: state.isMatchOver,
      canHit: state.canHit,
      applyAbilityDamage: state.applyAbilityDamage,
      interruptWithRefund: state.interruptWithRefund,
      applyKnockback: state.applyKnockback,
      reviveAoeAlly: state.reviveAoeAlly,
      showHealPopup: state.showHealPopup,
      awardXp: state.awardXp,
      refreshSlowMultiplier: state.refreshSlowMultiplier
    }
  };
}

// Tipos auxiliares re-exportados para que `Game` construya el estado con las
// mismas firmas que los hosts.
export type {
  AbilityDef,
  AoeFallenAlly,
  AoeHitInput,
  BuffStat,
  DamageOptions,
  DeviceInputSnapshot,
  ActorAsset,
  XpSource
};
