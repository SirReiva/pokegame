/**
 * Ciclo de un casteo activo.
 *
 * Avanza el reloj, dispara el efecto una sola vez, fuerza la pose de impacto y
 * aplica el plan de animación. El host aporta el encolado, la cámara y el asset
 * del cuerpo.
 */

import type { AbilityDef } from '../abilities';
import type { Collider } from '../core/world';
import type { TelegraphHandle } from '../core/ports/fx';
import { abilityRange, aoePrepareMovement } from '../abilityRuntime';
import {
  clipSegmentToColliders,
  raycastColliderDistance
} from '../combat';
import { CONFIG } from '../config';
import {
  castMovementMultiplier,
  phaseAimYaw
} from '../core/abilities/movement';
import type {
  ActiveCast,
  MatchPlayerState
} from '../matchState';
import { attackYaw } from '../matchState';
import type { DeviceInputSnapshot } from '../input';
import type { ActorAsset } from '../actorAsset';
import {
  castPoseProgress,
  segmentAt
} from '../castPlan';
import { resolveAbilityModelClip } from '../modelClips';
import { terrainAt } from '../terrain';
import { terrainSpeedEffect } from '../terrainSpeed';
import { terrainConcealment } from '../vision';

export interface CastSystemHost {
  isMatchOver(): boolean;
  assetFor(pokemonId: string): ActorAsset | undefined;
  /** Colliders del mundo para recortar el alcance de los haces. */
  colliders: readonly Collider[];
  queueCast(
    player: MatchPlayerState,
    def: AbilityDef,
    targetX: number | undefined,
    targetZ: number | undefined,
    marker: TelegraphHandle | null | undefined,
    dirX: number | undefined,
    dirZ: number | undefined,
    activeCast: ActiveCast
  ): void;
  updateCamera(
    player: MatchPlayerState,
    input: DeviceInputSnapshot,
    dt: number
  ): void;
}

/**
 * Gira el apuntado de la fase actual y recoloca su aviso.
 *
 * El rumbo nunca sale de los límites de `startUp.aim`/`active.aim`; el cuerpo
 * (`facing`) usa ese mismo rumbo, no el stick derecho en crudo. `aim: false`
 * deja el rumbo fijado salvo en las áreas circulares, cuyo cuerpo sigue
 * mirando al centro del área (ver `faceAoeCenter`); el aviso sigue al lanzador
 * cuando la fase permite moverse. Los haces recalculan su alcance contra los
 * colliders desde la posición actual y los conos de área mantienen el vértice
 * en el cuerpo.
 */
function updateCastAim(
  host: CastSystemHost,
  cast: ActiveCast,
  player: MatchPlayerState,
  dt: number
): void {
  const def = cast.def;
  const inStartup = cast.elapsed < def.startUp.time;
  const aim = inStartup ? def.startUp.aim : def.active?.aim;
  if (aim) {
    const yaw = phaseAimYaw(
      aim,
      cast.aimBaseYaw,
      Math.atan2(cast.dirX, cast.dirZ),
      attackYaw(player),
      dt
    );
    cast.dirX = Math.sin(yaw);
    cast.dirZ = Math.cos(yaw);
    player.facing = yaw;
  }

  // La recolocación del aviso solo tiene sentido durante la preparación.
  if (!inStartup || cast.fired) return;

  if (def.shape === 'beam') {
    // El carril nace en el lanzador: si se mueve durante la carga, lo acompaña
    // y vuelve a recortarse contra los colliders desde la posición actual.
    const reach = Math.max(
      0.1,
      raycastColliderDistance(
        player.x,
        player.z,
        cast.dirX,
        cast.dirZ,
        abilityRange(def),
        host.colliders
      )
    );
    cast.targetX = player.x + cast.dirX * reach;
    cast.targetZ = player.z + cast.dirZ * reach;
    cast.lane?.setSegment?.(
      player.x,
      player.z,
      cast.targetX,
      cast.targetZ
    );
    return;
  }

  const marker = cast.marker;
  if (!marker) return;
  if (def.shape === 'melee') {
    marker.setCenter?.(player.x, player.z);
  } else if (def.shape === 'aoe' && def.area.kind === 'cone') {
    cast.targetX = player.x;
    cast.targetZ = player.z;
    marker.setCenter?.(player.x, player.z);
  }
  if (aim) marker.setDirection?.(cast.dirX, cast.dirZ);
}

/**
 * Mantiene el cuerpo y el rumbo del casteo mirando al centro de un área
 * circular cuyo apuntado está fijado (`aim: false`). Al moverse durante el
 * casteo, el rumbo del lanzamiento deja de señalar al punto elegido; el área,
 * en cambio, no se mueve con el cuerpo, así que tanto `facing` como la flecha
 * del suelo y la orientación del patrón deben recalcularse hacia ese punto.
 *
 * Las áreas pegadas al lanzador (`range` 0, `followCaster` o `prepareMovement`
 * que devuelve al lanzador) no tienen un centro exterior al que mirar y
 * conservan el rumbo con el que empezó el casteo.
 */
function faceAoeCenter(cast: ActiveCast, player: MatchPlayerState): void {
  const def = cast.def;
  if (def.shape !== 'aoe' || def.area.kind !== 'circle') return;
  if (cast.reach <= 0.01) return;
  const dx = cast.targetX - player.x;
  const dz = cast.targetZ - player.z;
  if (Math.hypot(dx, dz) <= 0.1) return;
  const yaw = Math.atan2(dx, dz);
  player.facing = yaw;
  cast.dirX = Math.sin(yaw);
  cast.dirZ = Math.cos(yaw);
  cast.marker?.setDirection?.(cast.dirX, cast.dirZ);
}

export function stepActiveCast(
  host: CastSystemHost,
  player: MatchPlayerState,
  input: DeviceInputSnapshot,
  dt: number
): number | null {
  if (host.isMatchOver()) return 0;
  const cast = player.activeCast;
  if (!cast) return null;

  cast.elapsed += dt;

  // Giro declarado por la fase y seguimiento del lanzador. Se resuelve antes
  // del disparo para que el aviso, el cuerpo y el efecto usen el mismo rumbo.
  updateCastAim(host, cast, player, dt);

  // Las áreas que declaran `prepareMovement` recalculan su centro durante la
  // preparación: el aviso del suelo sigue el punto que devuelve la función.
  // Sin ella, `followCaster` mantiene el aviso pegado al lanzador desde el
  // primer frame, igual que hará el área persistente tras el disparo.
  if (!cast.fired && cast.def.shape === 'aoe') {
    const prepare = aoePrepareMovement(cast.def);
    if (prepare) {
      const next = prepare({
        caster: player,
        def: cast.def,
        originX: cast.originX,
        originZ: cast.originZ,
        dirX: cast.dirX,
        dirZ: cast.dirZ,
        duration: cast.def.startUp.time,
        elapsed: cast.elapsed
      });
      // El aviso no puede cruzar un obstáculo al recolocarse: se recorta el
      // tramo desde su centro anterior hasta el punto que devuelve la función.
      const clipped = clipSegmentToColliders(
        cast.targetX,
        cast.targetZ,
        next.x,
        next.z,
        host.colliders,
        CONFIG.combat.aoeSightPadding
      );
      cast.targetX = clipped.x;
      cast.targetZ = clipped.z;
      cast.marker?.setCenter?.(clipped.x, clipped.z);
      if (next.dirX !== undefined && next.dirZ !== undefined) {
        const length = Math.hypot(next.dirX, next.dirZ);
        if (length > 0.0001) {
          cast.dirX = next.dirX / length;
          cast.dirZ = next.dirZ / length;
          cast.marker?.setDirection?.(cast.dirX, cast.dirZ);
        }
      }
    } else if (cast.def.area.followCaster === true) {
      const clipped = clipSegmentToColliders(
        cast.targetX,
        cast.targetZ,
        player.x,
        player.z,
        host.colliders,
        CONFIG.combat.aoeSightPadding
      );
      cast.targetX = clipped.x;
      cast.targetZ = clipped.z;
      cast.marker?.setCenter?.(clipped.x, clipped.z);
    }
  }

  // Las áreas circulares sin apuntado tienen un centro fijo al que mirar. Se
  // resuelve después de recolocar la telegrafía para usar el centro definitivo
  // del frame: si el lanzador se mueve durante el startup, el rumbo del
  // lanzamiento ya no señala al área y el cuerpo debe girar hacia ella.
  const phaseAim =
    cast.elapsed < cast.def.startUp.time
      ? cast.def.startUp.aim
      : cast.def.active?.aim;
  if (!phaseAim) faceAoeCenter(cast, player);

  // Efecto: una sola vez, al llegar al instante de impacto/lanzamiento.
  if (!cast.fired && cast.elapsed >= cast.effectAt) {
    cast.fired = true;
    host.queueCast(
      player,
      cast.def,
      cast.targetX,
      cast.targetZ,
      cast.marker,
      cast.dirX,
      cast.dirZ,
      cast
    );
    armHitFrame(host, player, cast);
  }

  applyCastPresentation(host, player, cast);

  const terrain = terrainAt(player.x, player.z);
  player.terrain = terrain;
  const castTerrainEffect = terrainSpeedEffect(terrain, player.types);
  player.terrainMultiplier = castTerrainEffect.multiplier;
  player.terrainSpeedReason = castTerrainEffect.reason;
  player.concealment = terrainConcealment(terrain, player.types);

  if (cast.elapsed >= cast.plan.endAt) {
    // Si el impacto forzado aún tiene frames pendientes, se deja vivo un frame
    // más para que se dibuje. Se limpiará en la siguiente pasada.
    if (cast.forcedFrames > 0) {
      cast.elapsed = cast.plan.endAt - 1e-4;
    } else {
      // La marca y el carril se autodestruyen al terminar su propio efecto.
      if (cast.hiddenCaster) player.hidden = false;
      if (cast.invulnerableCaster) player.invulnerableTimer = 0;
      cast.armorFx?.destroy();
      cast.armorFx = null;
      player.activeCast = null;
      player.castClip = null;
      player.castClipTime = null;
      return null;
    }
  }

  // Movimiento: el multiplicador depende de la fase y de los overrides de la
  // habilidad. `0` clava al lanzador; un número intermedio lo mueve más despacio.
  const movement = castMovementMultiplier({
    def: cast.def,
    elapsed: cast.elapsed,
    activeEnd: cast.plan.activeEnd
  });
  if (movement <= 0) {
    player.vx = 0;
    player.vz = 0;
    host.updateCamera(player, input, dt);
    return 0;
  }
  return movement;
}

/**
 * Fuerza la pose de impacto durante un par de frames de render. Evita que un
 * `dt` grande salte del frame anterior al posterior al impacto sin dibujarlo.
 */
export function armHitFrame(
  host: CastSystemHost,
  player: MatchPlayerState,
  cast: ActiveCast
): void {
  if (cast.def.shape === 'dash') return;
  const impact = cast.plan.impact;
  if (!impact) return;

  // Si la presentación normal ya cae en el impacto, no hace falta forzar: solo
  // se fuerza cuando el salto de `dt` ya lo ha rebasado.
  const asset = host.assetFor(player.pokemonId);
  const segment = segmentAt(cast.plan, cast.elapsed);
  if (segment && asset) {
    const resolved = resolveAbilityModelClip(
      asset.model,
      segment.clip,
      player.terrain
    );
    const progress = castPoseProgress(cast.plan, segment, cast.elapsed, cast.def.shape);
    if (
      resolved &&
      segment.clip.name === impact.clip.name &&
      Math.abs(progress - impact.at) * resolved.track.duration < 1 / 30
    ) {
      return;
    }
  }
  cast.forcedPose = impact;
  cast.forcedFrames = 2;
}

/** Selecciona el clip del plan de casteo para el instante actual. */
export function applyCastPresentation(
  host: CastSystemHost,
  player: MatchPlayerState,
  cast: ActiveCast
): void {
  const asset = host.assetFor(player.pokemonId);

  // Salto de `dt`: mantén la pose de impacto aunque el reloj ya la haya
  // rebasado.
  if (cast.forcedFrames > 0 && cast.forcedPose) {
    const pose = cast.forcedPose;
    const resolved = asset
      ? resolveAbilityModelClip(asset.model, pose.clip, player.terrain)
      : null;
    if (resolved) {
      player.castClip = pose.clip;
      player.castClipTime = pose.at * resolved.track.duration;
      player.playback = 1;
      return;
    }
  }

  const segment = segmentAt(cast.plan, cast.elapsed);
  const resolved =
    segment && asset
      ? resolveAbilityModelClip(asset.model, segment.clip, player.terrain)
      : null;
  if (!segment || !resolved) {
    player.castClip = null;
    player.castClipTime = null;
    player.animation = 'idle';
    player.playback = 1;
    return;
  }

  const progress = castPoseProgress(cast.plan, segment, cast.elapsed, cast.def.shape);
  player.castClip = segment.clip;
  player.castClipTime = progress * resolved.track.duration;
  player.playback = 1;
}
