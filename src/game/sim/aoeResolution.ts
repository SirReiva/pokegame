/**
 * Resolución de áreas: geometría, objetivos, ticks por objetivo y eventos de
 * ciclo de vida. La aplicación de efectos vive en `abilityResolve.ts`; aquí
 * solo se reúnen los objetivos y se llama a la resolución de la habilidad.
 */

import type {
  AoeAbilityDef,
  AnyAbilityDef
} from '../abilities';
import {
  abilityHalfAngle,
  abilityPower,
  aoeDuration,
  aoeMode,
  aoeRadialEdge,
  aoeRadius,
  aoeShapeOf,
  aoeTurnRate
} from '../abilityRuntime';
import type {
  AoeEventContext,
  AoeFallenAlly,
  AoeHitInput,
  AoeTarget
} from '../core/abilities/aoe';
import { aoeAreaFrom, aoeConeReach, aoeContains, aoeDistance, aoeHitPadding, aoeRadialFalloff } from '../aoeGeometry';
import {
  clipSegmentToColliders,
  segmentBlockedByColliders
} from '../combat';
import { CONFIG, DEG } from '../config';
import { phaseAimYaw } from '../core/abilities/movement';
import type { ActiveAoe, MatchPlayerState } from '../matchState';
import { attackYaw } from '../matchState';
import type { World } from '../world';
import {
  buildResolveContext,
  resolveAbility,
  type AbilityResolveHost
} from './abilityResolve';

type PlayerAoeTarget = AoeTarget<MatchPlayerState>;
type PlayerAoeFallenAlly = AoeFallenAlly<MatchPlayerState>;
type PlayerAoeHitInput = AoeHitInput<MatchPlayerState, AoeAbilityDef>;

/** `onEnd` de un área instantánea que espera a terminar su duración visual. */
export interface PendingAoeEnd {
  caster: MatchPlayerState;
  def: AoeAbilityDef;
  x: number;
  z: number;
  dirX: number;
  dirZ: number;
  /** Segundos que faltan para disparar el evento. */
  remaining: number;
  /** Tiempo transcurrido desde que apareció el área. */
  elapsed: number;
}

/** Host de resolución de área: añade la cola de `onEnd` diferidos. */
export interface AoeResolutionHost extends AbilityResolveHost {
  readonly pendingAoeEnds: PendingAoeEnd[];
}

interface BuiltTargets {
  targets: PlayerAoeTarget[];
  fallenAllies: PlayerAoeFallenAlly[];
}

function radialDamageMultiplier(
  def: AoeAbilityDef,
  falloff: number
): number {
  const edge = aoeRadialEdge(def);
  if (edge <= 0) return 1;
  const t = Math.min(1, Math.max(0, falloff));
  const min = Math.min(1, Math.max(0, edge));
  return 1 - (1 - min) * t;
}

/** Diferencia angular normalizada al intervalo (-π, π]. */
function shortestAngle(angle: number): number {
  return (
    (((angle + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) -
    Math.PI
  );
}

/**
 * Recoloca el centro de un área móvil sin atravesar obstáculos ni salir del
 * mapa. El recorte se aplica al tramo recorrido desde el centro anterior, así
 * que un área que avanza contra un muro se detiene en su borde y no reaparece
 * al otro lado.
 */
function moveAoeCenter(
  aoe: ActiveAoe,
  nextX: number,
  nextZ: number,
  world: World
): void {
  const padding = CONFIG.combat.aoeSightPadding;
  const clipped = clipSegmentToColliders(
    aoe.x,
    aoe.z,
    nextX,
    nextZ,
    world.colliders,
    padding
  );
  const limitX = Math.max(0, world.bounds.x - padding);
  const limitZ = Math.max(0, world.bounds.z - padding);
  aoe.x = Math.max(-limitX, Math.min(limitX, clipped.x));
  aoe.z = Math.max(-limitZ, Math.min(limitZ, clipped.z));
}

/**
 * Mueve y gira un área persistente antes de resolver su tick.
 *
 * El centro se aplica de inmediato y se recorta contra colliders y límites del
 * mapa. La dirección que devuelve `aoeMovement` es el objetivo: el área gira
 * hacia ella como máximo `aoeTurnRate` grados por segundo, de modo que un cambio
 * de apuntado se ve como un desplazamiento y no como un salto. Con
 * `aoeTurnRate: 0` el giro es instantáneo.
 */
export function resolveAoeMovement(
  aoe: ActiveAoe,
  dt: number,
  world: World
): void {
  if (aoe.elapsed >= aoe.duration) return;

  const next = aoe.movement?.({
    caster: aoe.owner,
    def: aoe.def,
    originX: aoe.originX,
    originZ: aoe.originZ,
    dirX: aoe.originDirX,
    dirZ: aoe.originDirZ,
    duration: aoe.duration,
    elapsed: aoe.elapsed
  });

  if (next) {
    moveAoeCenter(aoe, next.x, next.z, world);
    if (next.dirX !== undefined && next.dirZ !== undefined) {
      const length = Math.hypot(next.dirX, next.dirZ);
      if (length > 0.0001) {
        const target = Math.atan2(next.dirX / length, next.dirZ / length);
        const current = Math.atan2(aoe.dirX, aoe.dirZ);
        const delta = shortestAngle(target - current);
        const maxStep = Math.max(0, aoeTurnRate(aoe.def)) * DEG * dt;
        const turn =
          maxStep > 0 ? Math.max(-maxStep, Math.min(maxStep, delta)) : delta;
        if (turn !== 0) {
          const angle = current + turn;
          aoe.dirX = Math.sin(angle);
          aoe.dirZ = Math.cos(angle);
        }
      }
    }
    aoe.moveVisual?.(
      aoe.x,
      aoe.z,
      aoe.dirX,
      aoe.dirZ,
      aoe.shape === 'cone'
        ? aoeConeReach(
            aoe.def,
            aoe.x,
            aoe.z,
            aoe.dirX,
            aoe.dirZ,
            world.colliders
          )
        : undefined
    );
    return;
  }

  // Sin `movement` propio: el `aim` de la fase activa y `followCaster` cubren
  // los casos declarativos (el cono de Fuego Sagrado, por ejemplo).
  const followCaster = aoe.def.area.followCaster === true;
  const activeAim = aoe.def.active?.aim;
  if (!followCaster && !activeAim) return;

  if (followCaster) {
    moveAoeCenter(aoe, aoe.owner.x, aoe.owner.z, world);
  }
  if (activeAim) {
    if (aoe.cast && aoe.owner.activeCast === aoe.cast) {
      // `stepActiveCast` ya limita el giro de la fase; el área y el cuerpo
      // comparten ese mismo rumbo.
      aoe.dirX = aoe.cast.dirX;
      aoe.dirZ = aoe.cast.dirZ;
    } else {
      const base = Math.atan2(aoe.originDirX, aoe.originDirZ);
      const current = Math.atan2(aoe.dirX, aoe.dirZ);
      const yaw = phaseAimYaw(
        activeAim,
        base,
        current,
        attackYaw(aoe.owner),
        dt
      );
      aoe.dirX = Math.sin(yaw);
      aoe.dirZ = Math.cos(yaw);
    }
  }
  aoe.moveVisual?.(
    aoe.x,
    aoe.z,
    aoe.dirX,
    aoe.dirZ,
    aoe.shape === 'cone'
      ? aoeConeReach(
          aoe.def,
          aoe.x,
          aoe.z,
          aoe.dirX,
          aoe.dirZ,
          world.colliders
        )
      : undefined
  );
}

/**
 * Reúne los Pokémon vivos dentro del área y los aliados caídos cuyo marcador
 * de KO también está dentro.
 */
function buildAoeTargets(
  host: AoeResolutionHost,
  hit: PlayerAoeHitInput
): BuiltTargets {
  const targets: PlayerAoeTarget[] = [];
  const fallenAllies: PlayerAoeFallenAlly[] = [];
  // El círculo usa `radius` alrededor del centro; el cono usa la misma prueba
  // de sector que el melee desde ese centro hacia delante.
  const area = aoeAreaFrom(hit.def, hit.x, hit.z, hit.dirX, hit.dirZ);
  // Los patrones de círculos usan su radio exacto; el resto de áreas suman el
  // mayor hurtbox para que el aro marque el límite real de golpe.
  const hitPadding = aoeHitPadding(hit.def);
  for (const player of host.matchPlayers) {
    if (!player.alive) {
      // Los aliados caídos siguen en el punto del KO hasta reaparecer.
      if (player.team !== hit.owner.team) continue;
      if (!aoeContains(area, player.x, player.z, player.hitRadius, hitPadding)) {
        continue;
      }
      const distance = aoeDistance(area, player.x, player.z);
      fallenAllies.push({
        player,
        distance,
        lineOfSight: !segmentBlockedByColliders(
          area.x,
          area.z,
          player.x,
          player.z,
          host.world.colliders
        )
      });
      continue;
    }
    if (!aoeContains(area, player.x, player.z, player.hitRadius, hitPadding)) {
      continue;
    }
    const distance = aoeDistance(area, player.x, player.z);
    const radialMultiplier = radialDamageMultiplier(
      hit.def,
      aoeRadialFalloff(area, player.x, player.z)
    );
    targets.push({
      player,
      distance,
      radialMultiplier,
      damagePower: hit.power * radialMultiplier,
      isAlly: player.team === hit.owner.team,
      isEnemy: player.team !== hit.owner.team,
      isSelf: player === hit.owner,
      lineOfSight: !segmentBlockedByColliders(
        area.x,
        area.z,
        player.x,
        player.z,
        host.world.colliders
      ),
      hittable: host.canHit(hit.owner, player)
    });
  }
  return { targets, fallenAllies };
}

/**
 * Resuelve un golpe o tick del área. La resolución recibe la lista completa de
 * objetivos y aliados caídos, aunque el evento sea de un solo tick.
 */
export function resolveAoeHit(
  host: AoeResolutionHost,
  hit: PlayerAoeHitInput
): void {
  const built = buildAoeTargets(host, hit);
  resolveAbility(host, { ...hit, ...built });
}

/**
 * Avanza los ticks por objetivo de un área `overtime-target`.
 *
 * Cada objetivo lleva su propio temporizador desde que entra: el primer tick
 * cae al entrar y al salir se descarta su estado. El contexto recibe el
 * `elapsed` global del área y el `elapsed`/`tick` propios del objetivo.
 */
export function tickAoeTargets(
  host: AoeResolutionHost,
  aoe: ActiveAoe,
  dt: number
): void {
  if (aoe.elapsed >= aoe.duration) return;
  const tickPower = abilityPower(aoe.def) * aoe.tickInterval;
  const built = buildAoeTargets(host, {
    owner: aoe.owner,
    def: aoe.def,
    x: aoe.x,
    z: aoe.z,
    radius: aoe.radius,
    shape: aoe.shape,
    dirX: aoe.dirX,
    dirZ: aoe.dirZ,
    halfAngle: aoe.halfAngle,
    mode: aoeMode(aoe.def),
    tick: 0,
    elapsed: aoe.elapsed,
    power: tickPower,
    healToken: aoe.healToken,
    flatBonusApplied: aoe.flatBonusApplied
  });
  const timers =
    aoe.targetTimers ??
    (aoe.targetTimers = new Map<
      number,
      { elapsed: number; tickTimer: number; tick: number }
    >());
  const inside = new Set<number>();

  for (const target of built.targets) {
    const slot = target.player.slot;
    inside.add(slot);
    let timer = timers.get(slot);
    if (!timer) {
      timer = { elapsed: 0, tickTimer: 0, tick: 0 };
      timers.set(slot, timer);
    }
    timer.elapsed += dt;
    timer.tickTimer -= dt;
    let guard = 0;
    while (
      timer.tickTimer <= 0 &&
      timer.elapsed < aoe.duration &&
      guard < 8
    ) {
      guard += 1;
      resolveAbility(host, {
        owner: aoe.owner,
        def: aoe.def,
        x: aoe.x,
        z: aoe.z,
        radius: aoe.radius,
        shape: aoe.shape,
        dirX: aoe.dirX,
        dirZ: aoe.dirZ,
        halfAngle: aoe.halfAngle,
        mode: aoeMode(aoe.def),
        tick: timer.tick,
        elapsed: aoe.elapsed,
        power: tickPower,
        targets: [
          { ...target, elapsed: timer.elapsed, tick: timer.tick }
        ],
        fallenAllies: [],
        healToken: aoe.healToken,
        flatBonusApplied: aoe.flatBonusApplied
      });
      timer.tickTimer += aoe.tickInterval;
      timer.tick += 1;
    }
  }

  // Al salir del área se descarta el estado: volver a entrar empieza de cero.
  for (const slot of timers.keys()) {
    if (!inside.has(slot)) timers.delete(slot);
  }
}

/**
 * Dispara un evento del ciclo de vida del área (`onStart`, `onCast` o `onEnd`).
 */
export function emitAoeEvent(
  host: AoeResolutionHost,
  phase: 'start' | 'cast' | 'end',
  caster: MatchPlayerState,
  def: AoeAbilityDef,
  x: number,
  z: number,
  dirX: number,
  dirZ: number,
  elapsed: number
): void {
  // Las áreas de un solo golpe no tienen `ActiveAoe` que se retire: su `onEnd`
  // se programa para cuando termine la duración visual del estallido.
  if (phase === 'cast' && aoeMode(def) === 'once' && def.onEnd) {
    host.pendingAoeEnds.push({
      caster,
      def,
      x,
      z,
      dirX,
      dirZ,
      remaining: Math.max(0.1, aoeDuration(def)),
      elapsed: 0
    });
  }
  const event =
    phase === 'start'
      ? def.onStart
      : phase === 'cast'
        ? def.onCast
        : def.onEnd;
  if (!event) return;
  const built = buildAoeTargets(host, {
    owner: caster,
    def,
    x,
    z,
    radius: aoeRadius(def),
    shape: aoeShapeOf(def),
    dirX,
    dirZ,
    halfAngle: abilityHalfAngle(def) * DEG,
    mode: aoeMode(def),
    tick: 0,
    elapsed,
    power: abilityPower(def)
  });
  const base = buildResolveContext(host, {
    owner: caster,
    def,
    x,
    z,
    radius: aoeRadius(def),
    shape: aoeShapeOf(def),
    dirX,
    dirZ,
    halfAngle: abilityHalfAngle(def) * DEG,
    mode: aoeMode(def),
    tick: 0,
    elapsed,
    power: abilityPower(def),
    ...built
  });
  const context: AoeEventContext<MatchPlayerState, AnyAbilityDef> = {
    ...base,
    combatFx: host.combatFx,
    setCasterHidden: (hidden) => {
      caster.hidden = hidden;
      // El casteo recuerda que ocultó al lanzador para volver a mostrarlo si se
      // interrumpe antes de que llegue su `onCast`.
      if (hidden && caster.activeCast) caster.activeCast.hiddenCaster = true;
    },
    setCasterInvulnerable: (invulnerable) => {
      if (invulnerable) {
        // La preparación entera queda cubierta; `onCast` la retira antes de que
        // el margen extra pueda notarse.
        caster.invulnerableTimer = Math.max(
          caster.invulnerableTimer,
          def.startUp.time + 0.1
        );
        if (caster.activeCast) caster.activeCast.invulnerableCaster = true;
      } else if (caster.activeCast?.invulnerableCaster) {
        caster.invulnerableTimer = 0;
      }
    }
  };
  event(context);
}
