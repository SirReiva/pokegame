/**
 * Sistema de grapple.
 *
 * Un gancho nace con el casteo, vuela en línea recta, se ancla a una unidad o
 * a un muro y recoge al objetivo o al lanzador. El casteo permanece vivo
 * durante todo el ciclo para que la armadura de `interruption.entire` cubra
 * también el vuelo y la recogida.
 */

import type {
  AbilityHitInput,
  AbilityTarget,
  AnyAbilityDef,
  GrappleAbilityDef
} from '../abilities';
import { abilityPower } from '../abilityRuntime';
import {
  closestPointOnSegment,
  pointSegmentDistance,
  raycastColliderDistance,
  segmentBlockedByColliders
} from '../combat';
import type { CombatFxPort } from '../core/ports/fx';
import type { ActiveGrapple, MatchPlayerState } from '../matchState';
import { terrainAt } from '../terrain';
import { terrainSpeedEffect } from '../terrainSpeed';
import { terrainConcealment } from '../vision';
import type { World } from '../world';
import {
  shieldDamageTaken,
  shieldImpactDamage,
  type ShieldHit
} from './shields';

const ANCHOR_DELAY = 0.06;
const RETRACT_TIME = 0.2;
const MIN_STEP = 0.0001;

export interface GrappleSystemHost {
  readonly grapples: ActiveGrapple[];
  readonly matchPlayers: readonly MatchPlayerState[];
  readonly world: World;
  readonly combatFx: CombatFxPort;
  isMatchOver(): boolean;
  canHit(attacker: MatchPlayerState, target: MatchPlayerState): boolean;
  resolveAbility(input: AbilityHitInput<MatchPlayerState, AnyAbilityDef>): void;
  dashPosition(
    player: MatchPlayerState,
    x: number,
    z: number,
    dirX: number,
    dirZ: number,
    distance: number
  ): { x: number; z: number };
  syncGrappleCast(player: MatchPlayerState, duration: number): void;
  removeGrapple(grapple: ActiveGrapple): void;
  /** Primera barrera enemiga que cruza el tramo del gancho. */
  shieldHitSegment?(
    owner: MatchPlayerState,
    ax: number,
    az: number,
    bx: number,
    bz: number,
    padding?: number
  ): ShieldHit | null;
  /** Resta resistencia a la barrera y reproduce el impacto. */
  damageShield?(
    shield: ShieldHit['shield'],
    amount: number,
    x: number,
    z: number
  ): void;
}

/** Recorre los ganchos activos un paso fijo. */
export function stepGrapples(host: GrappleSystemHost, dt: number): void {
  if (host.isMatchOver()) return;

  for (const grapple of host.grapples.slice()) {
    if (host.isMatchOver()) return;
    if (!grapple.owner.alive) {
      cancelGrapple(host, grapple);
      continue;
    }
    const cast = grapple.owner.activeCast;
    if (!cast || cast.def.shape !== 'grapple') {
      cancelGrapple(host, grapple);
      continue;
    }

    grapple.elapsed += dt;
    grapple.phaseTime += dt;

    switch (grapple.phase) {
      case 'travel':
        stepTravel(host, grapple, dt);
        break;
      case 'anchor':
        stepAnchor(grapple);
        break;
      case 'reel':
        stepReel(host, grapple, dt);
        break;
      case 'release':
        releaseGrapple(host, grapple);
        break;
      case 'retract':
        stepRetract(host, grapple, dt);
        break;
    }

    grapple.visual?.update(dt);
    grapple.link?.setEndpoints(
      grapple.owner.x,
      grapple.owner.z,
      grapple.x,
      grapple.z
    );
  }
}

/** `true` si el jugador es el lanzador de un grapple que lo está moviendo. */
export function isGrapplePullingSelf(player: MatchPlayerState): boolean {
  return player.grapplePinned;
}

function stepTravel(
  host: GrappleSystemHost,
  grapple: ActiveGrapple,
  dt: number
): void {
  const def = grapple.def;
  const previousX = grapple.x;
  const previousZ = grapple.z;
  const remaining = Math.max(0, def.range - grapple.traveled);
  const step = Math.min(def.speed * dt, remaining);
  const nextX = grapple.x + grapple.dirX * step;
  const nextZ = grapple.z + grapple.dirZ * step;

  const bounds = host.world.bounds;
  if (
    Math.abs(nextX) > bounds.x ||
    Math.abs(nextZ) > bounds.z
  ) {
    startRetract(host, grapple);
    return;
  }

  const radius = Math.max(0.05, def.radius);
  const blocked = segmentBlockedByColliders(
    previousX,
    previousZ,
    nextX,
    nextZ,
    host.world.colliders,
    radius
  );
  let wallDistance = Infinity;
  let wallX = nextX;
  let wallZ = nextZ;
  if (blocked) {
    const travelX = nextX - previousX;
    const travelZ = nextZ - previousZ;
    const travelLength = Math.hypot(travelX, travelZ);
    if (travelLength > MIN_STEP) {
      const contact = raycastColliderDistance(
        previousX,
        previousZ,
        travelX,
        travelZ,
        travelLength,
        host.world.colliders,
        radius
      );
      const ratio = contact / travelLength;
      wallDistance = contact;
      wallX = previousX + travelX * ratio;
      wallZ = previousZ + travelZ * ratio;
    }
  }

  const target = findFirstTarget(
    host,
    grapple,
    previousX,
    previousZ,
    nextX,
    nextZ
  );
  const targetDistance = target
    ? Math.hypot(target.x - previousX, target.z - previousZ)
    : Infinity;

  const shieldHit =
    host.shieldHitSegment?.(
      grapple.owner,
      previousX,
      previousZ,
      nextX,
      nextZ,
      radius
    ) ?? null;
  const shieldDistance = shieldHit ? shieldHit.distance : Infinity;
  const stepLength = Math.hypot(nextX - previousX, nextZ - previousZ);

  // La barrera enemiga es un obstáculo más, pero nunca un ancla de tipo muro:
  // detiene el gancho, consume su fracción de resistencia y lo retrae.
  if (
    shieldHit &&
    shieldDistance <= stepLength &&
    shieldDistance <= targetDistance &&
    shieldDistance <= wallDistance
  ) {
    grapple.x = shieldHit.x;
    grapple.z = shieldHit.z;
    grapple.traveled = def.range;
    grapple.visual?.setPosition(grapple.x, grapple.z);
    host.combatFx.spawnImpact(
      shieldHit.x,
      shieldHit.z,
      def.color,
      1,
      def.impact
    );
    host.damageShield?.(
      shieldHit.shield,
      shieldDamageTaken(shieldHit.shield, shieldImpactDamage(def)),
      shieldHit.x,
      shieldHit.z
    );
    startRetract(host, grapple);
    return;
  }

  if (target && targetDistance <= wallDistance) {
    grapple.x = target.x;
    grapple.z = target.z;
    startAnchor(host, grapple, target.team === grapple.owner.team ? 'ally' : 'enemy', target);
    grapple.visual?.setPosition(grapple.x, grapple.z);
    return;
  }

  if (blocked) {
    if (!anchorAllows(grapple.def, 'wall')) {
      startRetract(host, grapple);
      return;
    }
    grapple.x = wallX;
    grapple.z = wallZ;
    startAnchor(host, grapple, 'wall', null);
    grapple.visual?.setPosition(grapple.x, grapple.z);
    return;
  }

  grapple.x = nextX;
  grapple.z = nextZ;
  grapple.traveled += step;
  grapple.visual?.setPosition(grapple.x, grapple.z);

  if (grapple.traveled >= def.range - 0.001) {
    startRetract(host, grapple);
  }
}

function findFirstTarget(
  host: GrappleSystemHost,
  grapple: ActiveGrapple,
  ax: number,
  az: number,
  bx: number,
  bz: number
): MatchPlayerState | null {
  let best: MatchPlayerState | null = null;
  let bestDistance = Infinity;
  const def = grapple.def;
  const radius = Math.max(0.05, def.radius);

  for (const target of host.matchPlayers) {
    if (target === grapple.owner || !target.alive) continue;
    if (target.grapplePinned) continue;
    const ally = target.team === grapple.owner.team;
    if (!anchorAllows(def, ally ? 'ally' : 'enemy')) continue;
    if (!ally && !host.canHit(grapple.owner, target)) continue;

    const hitRadius = radius + target.hitRadius;
    if (
      pointSegmentDistance(target.x, target.z, ax, az, bx, bz) > hitRadius
    ) {
      continue;
    }
    const contact = closestPointOnSegment(target.x, target.z, ax, az, bx, bz);
    if (
      segmentBlockedByColliders(
        contact.x,
        contact.z,
        target.x,
        target.z,
        host.world.colliders
      )
    ) {
      continue;
    }
    const distance = Math.hypot(target.x - ax, target.z - az);
    if (distance < bestDistance) {
      best = target;
      bestDistance = distance;
    }
  }

  return best;
}

function anchorAllows(
  def: GrappleAbilityDef,
  kind: 'enemy' | 'ally' | 'wall'
): boolean {
  const mode = def.mode;
  if (mode.pull === 'target') return mode.anchor === kind;
  switch (mode.anchor) {
    case 'enemy':
      return kind === 'enemy';
    case 'ally':
      return kind === 'ally';
    case 'wall':
      return kind === 'wall';
    case 'enemyOrWall':
      return kind === 'enemy' || kind === 'wall';
    case 'allyOrWall':
      return kind === 'ally' || kind === 'wall';
    case 'any':
      return true;
  }
}

function startAnchor(
  host: GrappleSystemHost,
  grapple: ActiveGrapple,
  kind: 'enemy' | 'ally' | 'wall',
  target: MatchPlayerState | null
): void {
  grapple.phase = 'anchor';
  grapple.phaseTime = 0;
  grapple.anchorKind = kind;
  grapple.anchorX = grapple.x;
  grapple.anchorZ = grapple.z;
  grapple.target = target;
  grapple.traveled = grapple.def.range;

  if (!grapple.hit) {
    grapple.hit = true;
    if (target) resolveUnit(host, grapple, target, grapple.def);
  }

  if (target && target.team !== grapple.owner.team) {
    // El impacto ya pasa por armadura al resolver el golpe; aquí solo se anula
    // el desplazamiento, que la armadura no protege.
    target.dash = null;
    target.knockback = null;
  }

  if (target && grapple.def.mode.pull === 'target') {
    target.grapplePinned = true;
  }

  const distance = target
    ? Math.hypot(target.x - grapple.owner.x, target.z - grapple.owner.z)
    : Math.hypot(grapple.anchorX - grapple.owner.x, grapple.anchorZ - grapple.owner.z);
  const reelDistance = Math.max(0, distance - grapple.def.stopDistance);
  grapple.reelBudget = Math.min(
    grapple.def.maxReelTime,
    Math.max(0.05, reelDistance / Math.max(0.01, grapple.def.reelSpeed))
  );

  // Se reserva el máximo de reel: el objetivo sigue al lanzador y puede tardar
  // más de lo estimado. Al soltar se acorta el casteo al tiempo real.
  host.syncGrappleCast(
    grapple.owner,
    grapple.elapsed + ANCHOR_DELAY + grapple.def.maxReelTime + 0.05
  );
}

function stepAnchor(grapple: ActiveGrapple): void {
  if (grapple.phaseTime < ANCHOR_DELAY) return;

  grapple.phase = 'reel';
  grapple.phaseTime = 0;
  if (grapple.def.mode.pull === 'self') {
    grapple.owner.grapplePinned = true;
  }
}

function stepReel(
  host: GrappleSystemHost,
  grapple: ActiveGrapple,
  dt: number
): void {
  if (grapple.phaseTime >= grapple.def.maxReelTime) {
    grapple.phase = 'release';
    return;
  }

  if (grapple.def.mode.pull === 'target') {
    stepTargetPull(host, grapple, dt);
  } else {
    stepSelfPull(host, grapple, dt);
  }
}

function stepTargetPull(
  host: GrappleSystemHost,
  grapple: ActiveGrapple,
  dt: number
): void {
  const target = grapple.target;
  if (!target || !target.alive) {
    cancelGrapple(host, grapple);
    return;
  }
  if (!grapple.owner.alive) {
    cancelGrapple(host, grapple);
    return;
  }

  const dx = grapple.owner.x - target.x;
  const dz = grapple.owner.z - target.z;
  const distance = Math.hypot(dx, dz);
  if (distance <= grapple.def.stopDistance + 0.001) {
    grapple.phase = 'release';
    return;
  }
  if (distance <= MIN_STEP) return;

  const dirX = dx / distance;
  const dirZ = dz / distance;
  const travel = Math.min(
    grapple.def.reelSpeed * dt,
    distance - grapple.def.stopDistance
  );
  const next = host.dashPosition(
    target,
    target.x,
    target.z,
    dirX,
    dirZ,
    travel
  );
  const moved = Math.hypot(next.x - target.x, next.z - target.z);
  if (moved < travel * 0.35) {
    grapple.phase = 'release';
    return;
  }

  target.x = next.x;
  target.z = next.z;
  updateTerrain(target);
  // Mirar al objetivo: los ejes apuntan de él al lanzador, así que se invierten.
  grapple.owner.facing = Math.atan2(-dx, -dz);
  grapple.x = target.x;
  grapple.z = target.z;
  grapple.visual?.setPosition(grapple.x, grapple.z);
}

function stepSelfPull(
  host: GrappleSystemHost,
  grapple: ActiveGrapple,
  dt: number
): void {
  const owner = grapple.owner;
  if (!owner.alive) {
    cancelGrapple(host, grapple);
    return;
  }

  const dx = grapple.anchorX - owner.x;
  const dz = grapple.anchorZ - owner.z;
  const distance = Math.hypot(dx, dz);
  if (distance <= grapple.def.stopDistance + 0.001) {
    grapple.phase = 'release';
    return;
  }
  if (distance <= MIN_STEP) return;

  const dirX = dx / distance;
  const dirZ = dz / distance;
  const travel = Math.min(
    grapple.def.reelSpeed * dt,
    distance - grapple.def.stopDistance
  );
  const next = host.dashPosition(owner, owner.x, owner.z, dirX, dirZ, travel);
  const moved = Math.hypot(next.x - owner.x, next.z - owner.z);
  if (moved < travel * 0.35) {
    grapple.phase = 'release';
    return;
  }

  owner.x = next.x;
  owner.z = next.z;
  owner.facing = Math.atan2(dirX, dirZ);
  updateTerrain(owner);
  grapple.visual?.setPosition(grapple.anchorX, grapple.anchorZ);
}

function startRetract(host: GrappleSystemHost, grapple: ActiveGrapple): void {
  grapple.phase = 'retract';
  grapple.phaseTime = 0;
  host.syncGrappleCast(
    grapple.owner,
    grapple.elapsed + RETRACT_TIME
  );
}

function stepRetract(
  host: GrappleSystemHost,
  grapple: ActiveGrapple,
  dt: number
): void {
  const owner = grapple.owner;
  const dx = owner.x - grapple.x;
  const dz = owner.z - grapple.z;
  const distance = Math.hypot(dx, dz);
  if (distance <= 0.2 || grapple.phaseTime >= RETRACT_TIME) {
    finishGrapple(host, grapple);
    return;
  }
  const travel = Math.min(distance, Math.max(8, grapple.def.speed) * dt);
  grapple.x += (dx / distance) * travel;
  grapple.z += (dz / distance) * travel;
  grapple.visual?.setPosition(grapple.x, grapple.z);
}

function releaseGrapple(
  host: GrappleSystemHost,
  grapple: ActiveGrapple
): void {
  if (!grapple.arrivalApplied) {
    grapple.arrivalApplied = true;
    const target = grapple.target;
    if (target && target.alive && grapple.def.arrival) {
      resolveUnit(host, grapple, target, {
        ...grapple.def,
        target: grapple.def.arrival
      } as AnyAbilityDef);
    }
  }
  host.syncGrappleCast(grapple.owner, grapple.elapsed);
  finishGrapple(host, grapple);
}

function finishGrapple(
  host: GrappleSystemHost,
  grapple: ActiveGrapple
): void {
  grapple.visual?.destroy();
  grapple.visual = null;
  grapple.link?.destroy();
  grapple.link = null;
  grapple.owner.grapplePinned = false;
  if (grapple.target) grapple.target.grapplePinned = false;
  host.removeGrapple(grapple);
}

function cancelGrapple(
  host: GrappleSystemHost,
  grapple: ActiveGrapple
): void {
  grapple.visual?.destroy();
  grapple.visual = null;
  grapple.link?.destroy();
  grapple.link = null;
  grapple.owner.grapplePinned = false;
  if (grapple.target) grapple.target.grapplePinned = false;
  host.syncGrappleCast(grapple.owner, grapple.elapsed);
  host.removeGrapple(grapple);
}

function resolveUnit(
  host: GrappleSystemHost,
  grapple: ActiveGrapple,
  unit: MatchPlayerState,
  def: AnyAbilityDef
): void {
  const owner = grapple.owner;
  const isAlly = unit.team === owner.team;
  const isSelf = unit === owner;
  const target: AbilityTarget<MatchPlayerState> = {
    player: unit,
    distance: Math.hypot(unit.x - grapple.x, unit.z - grapple.z),
    radialMultiplier: 1,
    damagePower: abilityPower(def),
    isAlly,
    isEnemy: !isAlly,
    isSelf,
    lineOfSight: true,
    hittable: !isAlly && unit.alive && host.canHit(owner, unit),
    impactX: grapple.x,
    impactZ: grapple.z,
    sourceX: owner.x,
    sourceZ: owner.z
  };

  host.resolveAbility({
    owner,
    def,
    x: grapple.x,
    z: grapple.z,
    radius: Math.max(0.05, grapple.def.radius),
    shape: 'circle',
    dirX: grapple.dirX,
    dirZ: grapple.dirZ,
    halfAngle: 0,
    mode: 'once',
    tick: 0,
    elapsed: grapple.elapsed,
    power: abilityPower(def),
    targets: [target],
    healToken: grapple.healToken
  });
}

/** Actualiza el terreno después de mover a un jugador con el gancho. */
function updateTerrain(player: MatchPlayerState): void {
  const terrain = terrainAt(player.x, player.z);
  player.terrain = terrain;
  const effect = terrainSpeedEffect(terrain, player.types);
  player.terrainMultiplier = effect.multiplier;
  player.terrainSpeedReason = effect.reason;
  player.concealment = terrainConcealment(terrain, player.types);
}
