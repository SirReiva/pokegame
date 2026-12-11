/**
 * Avance de un jugador en un paso fijo.
 *
 * Temporizadores, hitstun, casteo, dash, movimiento relativo a la cámara,
 * colisiones, animación y lanzamiento de habilidades. El host aporta las
 * acciones del motor (cámara, respawn, casteo y colisión).
 */

import type { AtmosphereId } from '../atmosphere';
import type { BuffStat } from '../abilities';
import { CONFIG, DEG } from '../config';
import { isPassiveCommonAbility } from '../core/abilities/passives';
import type { DeviceInputSnapshot } from '../input';
import type { MatchPlayerState } from '../matchState';
import { atmosphereSpeedMultiplier } from '../atmosphere';
import { terrainAt } from '../terrain';
import { terrainSpeedEffect } from '../terrainSpeed';
import { terrainSubmergeFraction } from '../terrainTraversal';
import { terrainConcealment } from '../vision';
import { stepChargeRecharge } from './charges';
import { knockbackSpeed, stepKnockback } from './knockback';
import { isAsleep } from './status';

/** A partir de esta fracción de la velocidad máxima se usa el clip de correr. */
const RUN_SPEED_RATIO = 0.5;

export interface PlayerSystemHost {
  readonly atmosphere: AtmosphereId;
  refreshSlowMultiplier(player: MatchPlayerState): void;
  respawnPlayer(player: MatchPlayerState): void;
  updateCamera(
    player: MatchPlayerState,
    input: DeviceInputSnapshot,
    dt: number
  ): void;
  /**
   * Colocación previa de un área: el stick derecho mueve el aviso, mientras
   * el cuerpo conserva su movimiento normal. El host confirma o cancela según
   * la entrada.
   */
  stepAoeAim(
    player: MatchPlayerState,
    input: DeviceInputSnapshot,
    dt: number
  ): void;
  stepActiveCast(
    player: MatchPlayerState,
    input: DeviceInputSnapshot,
    dt: number
  ): number | null;
  stepDash(
    player: MatchPlayerState,
    input: DeviceInputSnapshot,
    dt: number
  ): boolean;
  buffMultiplier(player: MatchPlayerState, stat: BuffStat): number;
  /**
   * Resuelve la posición contra el mundo. El objeto devuelto puede ser
   * reutilizado por la siguiente llamada: copia `x/z` antes de volver a
   * resolver otra posición.
   */
  resolvePosition(
    player: MatchPlayerState,
    x: number,
    z: number
  ): { x: number; z: number };
  /** Avanza un tramo de un empuje con colisiones (mismo contrato que dash). */
  dashPosition(
    player: MatchPlayerState,
    x: number,
    z: number,
    dirX: number,
    dirZ: number,
    distance: number
  ): { x: number; z: number };
  castAbility(player: MatchPlayerState, slotIndex: number): void;
  /**
   * Intenta evolucionar al Pokémon del jugador. El host comprueba nivel, que
   * esté oculto y que no haya una acción de combate en curso; devuelve `true`
   * si la evolución se aplicó.
   */
  evolvePlayer(player: MatchPlayerState): boolean;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function angleLerp(current: number, target: number, t: number): number {
  const delta = Math.atan2(
    Math.sin(target - current),
    Math.cos(target - current)
  );
  return current + delta * t;
}

/**
 * Convierte el stick derecho (relativo a la cámara) en un rumbo de mundo. Sin
 * desviación devuelve `null` para que los ataques vuelvan a seguir `facing`.
 */
export function aimYawFromInput(
  cameraYaw: number,
  aimX: number,
  aimY: number
): number | null {
  if (Math.hypot(aimX, aimY) < 0.001) return null;
  const forwardX = -Math.sin(cameraYaw);
  const forwardZ = -Math.cos(cameraYaw);
  const rightX = Math.cos(cameraYaw);
  const rightZ = -Math.sin(cameraYaw);
  const dirX = rightX * aimX + forwardX * aimY;
  const dirZ = rightZ * aimX + forwardZ * aimY;
  return Math.atan2(dirX, dirZ);
}

export function stepPlayer(
  host: PlayerSystemHost,
  player: MatchPlayerState,
  input: DeviceInputSnapshot,
  dt: number
): void {
  // Se resuelve antes de cualquier retorno temprano: así apuntar sigue
  // funcionando durante un casteo o un aturdimiento.
  player.aimYaw = aimYawFromInput(player.cameraYaw, input.aimX, input.aimY);

  // Temporizadores de combate: corren también mientras el jugador está KO.
  // Cada cooldown vencido devuelve una carga hasta el máximo de la habilidad.
  stepChargeRecharge(player, dt);
  for (const buff of player.buffs) buff.duration -= dt;
  // Compactar en sitio: filtrar creaba un array nuevo por jugador y paso
  // (60 Hz × 8 jugadores) aunque no hubiera nada que expirar.
  let buffCount = 0;
  for (const buff of player.buffs) {
    if (buff.duration > 0) player.buffs[buffCount++] = buff;
  }
  player.buffs.length = buffCount;
  if (player.invulnerableTimer > 0) {
    player.invulnerableTimer = Math.max(0, player.invulnerableTimer - dt);
  }
  if (player.damageReductionTimer > 0) {
    player.damageReductionTimer = Math.max(0, player.damageReductionTimer - dt);
    if (player.damageReductionTimer === 0) player.shieldSpeedMultiplier = 1;
  }
  if (player.stunTimer > 0) {
    player.stunTimer = Math.max(0, player.stunTimer - dt);
  }
  if (player.hurtTimer > 0) player.hurtTimer = Math.max(0, player.hurtTimer - dt);

  if (player.deathFade > 0) player.deathFade = Math.max(0, player.deathFade - dt);

  if (!player.alive) {
    player.vx = 0;
    player.vz = 0;
    player.knockback = null;
    player.respawnTimer = Math.max(0, player.respawnTimer - dt);
    if (player.respawnTimer <= 0) host.respawnPlayer(player);
    host.updateCamera(player, input, dt);
    return;
  }

  // El empuje avanza aunque el jugador esté aturdido o dormido: el cuerpo lo
  // mueve el golpe, no la entrada.
  stepKnockback(host, player, dt);

  // Hitstun: bloquea movimiento y habilidades, pero deja girar la cámara.
  if (player.stunTimer > 0) {
    if (!player.knockback) {
      player.vx = 0;
      player.vz = 0;
    }
    player.animation = 'hurt';
    player.playback = 1;
    player.castClip = null;
    player.castClipTime = null;
    const terrain = terrainAt(player.x, player.z);
    player.terrain = terrain;
    player.concealment = terrainConcealment(terrain, player.types);
    host.updateCamera(player, input, dt);
    return;
  }

  // Sueño: mismo bloqueo que el hitstun, pero el golpe que lo despierta se
  // resuelve antes de este paso y retira el estado.
  if (isAsleep(player)) {
    if (!player.knockback) {
      player.vx = 0;
      player.vz = 0;
    }
    player.animation = 'sleep';
    player.playback = 1;
    player.castClip = null;
    player.castClipTime = null;
    const terrain = terrainAt(player.x, player.z);
    player.terrain = terrain;
    player.concealment = terrainConcealment(terrain, player.types);
    host.updateCamera(player, input, dt);
    return;
  }

  // Con un área pendiente de confirmar, el stick derecho mueve el aviso sin
  // bloquear el movimiento normal del cuerpo. El host consume aquí el segundo
  // toque, la cancelación y el cambio de habilidad.
  host.stepAoeAim(player, input, dt);

  // Un casteo bloquea movimiento y otras habilidades mientras se reproduce.
  // El multiplicador devuelto escala la velocidad o la anula (`0`).
  const castSpeed = host.stepActiveCast(player, input, dt);
  if (castSpeed === 0) return;
  const castSpeedMultiplier = castSpeed ?? 1;

  // Un grapple que está moviendo al jugador manda sobre la entrada normal.
  // El sistema de grapple avanza la posición en la fase común del frame.
  if (player.grapplePinned) {
    player.vx = 0;
    player.vz = 0;
    host.updateCamera(player, input, dt);
    return;
  }

  // Un dash consume el frame: no se mezcla con el movimiento normal.
  if (host.stepDash(player, input, dt)) return;

  // Un empuje activo sustituye a la entrada: ya aplicó su tramo en
  // `stepKnockback` y aquí solo se conserva para fijar velocidad y rumbo.
  const knockback = player.knockback;

  const yaw = player.cameraYaw;
  const forwardX = -Math.sin(yaw);
  const forwardZ = -Math.cos(yaw);
  const rightX = Math.cos(yaw);
  const rightZ = -Math.sin(yaw);

  // El bloqueo de movimiento lo consume `stepActiveCast`: si el casteo está en
  // startup o en la ventana activa de una melee, este bloque no se ejecuta.
  const moveX = knockback ? 0 : input.moveX;
  const moveY = knockback ? 0 : input.moveY;
  const desiredX = rightX * moveX + forwardX * moveY;
  const desiredZ = rightZ * moveX + forwardZ * moveY;
  const magnitude = Math.hypot(desiredX, desiredZ);

  const terrainEffect = terrainSpeedEffect(
    terrainAt(player.x, player.z),
    player.types
  );
  player.terrainMultiplier = terrainEffect.multiplier;
  player.terrainSpeedReason = terrainEffect.reason;
  const shieldSpeed =
    player.damageReductionTimer > 0 ? player.shieldSpeedMultiplier : 1;
  const maxSpeed =
    player.maxSpeed *
    terrainEffect.multiplier *
    atmosphereSpeedMultiplier(host.atmosphere, player.types) *
    host.buffMultiplier(player, 'speed') *
    player.slowMultiplier *
    shieldSpeed *
    castSpeedMultiplier;

  const targetSpeed = maxSpeed * Math.min(1, magnitude);
  const currentSpeed = Math.hypot(player.vx, player.vz);

  if (magnitude > 0.001) {
    // El rumbo de avance gira hacia la entrada en vez de interpolar cada eje
    // por separado. Al mezclar `vx` y `vz` la inercia lateral sobrevive al giro
    // y el Pokémon derrapa: sigue desplazándose hacia el lado anterior mientras
    // ya mira hacia el nuevo. Girando el vector se conserva la rapidez y el
    // cuerpo traza un arco corto.
    const dirX = desiredX / magnitude;
    const dirZ = desiredZ / magnitude;
    // De entrada se apunta a la dirección exacta pedida. Solo se sustituye por
    // un rumbo intermedio si hace falta girar poco a poco.
    let headingX = dirX;
    let headingZ = dirZ;

    if (currentSpeed > 0.0001) {
      const currentX = player.vx / currentSpeed;
      const currentZ = player.vz / currentSpeed;
      const dot = clamp(currentX * dirX + currentZ * dirZ, -1, 1);
      const angle = Math.acos(dot);
      const maxStep = CONFIG.player.turnRate * dt;
      // Los giros casi opuestos se invierten en seco: girar el vector poco a
      // poco los desviaba hacia un lado trazando un arco en vez de volver.
      const snap = angle > CONFIG.player.turnSnapAngle * DEG;
      if (!snap && angle > maxStep) {
        const side = currentX * dirZ - currentZ * dirX >= 0 ? 1 : -1;
        const cos = Math.cos(maxStep);
        const sin = Math.sin(maxStep) * side;
        const nextX = currentX * cos - currentZ * sin;
        const nextZ = currentX * sin + currentZ * cos;
        headingX = nextX;
        headingZ = nextZ;
      }
    }

    const rate =
      (targetSpeed >= currentSpeed
        ? CONFIG.player.acceleration
        : CONFIG.player.deceleration) * dt;
    const nextSpeed =
      currentSpeed + clamp(targetSpeed - currentSpeed, -rate, rate);
    player.vx = headingX * nextSpeed;
    player.vz = headingZ * nextSpeed;
  } else if (currentSpeed > 0.0001) {
    // Sin entrada se frena en línea recta, conservando el rumbo.
    const nextSpeed = Math.max(0, currentSpeed - CONFIG.player.deceleration * dt);
    const scale = nextSpeed / currentSpeed;
    player.vx *= scale;
    player.vz *= scale;
  } else {
    player.vx = 0;
    player.vz = 0;
  }

  if (knockback) {
    // `stepKnockback` ya movió el cuerpo en este paso; aquí solo se fija la
    // velocidad visible (HUD y predicción de bots). Volver a resolver la
    // posición sumaría el desplazamiento dos veces.
    const knockbackVelocity = knockbackSpeed(knockback.remaining);
    player.vx = knockback.dirX * knockbackVelocity;
    player.vz = knockback.dirZ * knockbackVelocity;
  } else {
    const resolved = host.resolvePosition(
      player,
      player.x + player.vx * dt,
      player.z + player.vz * dt
    );
    player.x = resolved.x;
    player.z = resolved.z;
  }

  const speed = Math.hypot(player.vx, player.vz);
  // Sin casteo el cuerpo sigue su dirección de avance. Durante una colocación
  // de área también: el stick derecho solo mueve el aviso y el cuerpo adopta
  // ese rumbo al empezar el startup, no antes. Durante una habilidad el rumbo
  // queda fijado salvo que el stick derecho lo cambie (ver arriba).
  if (player.activeCast === null && speed > CONFIG.player.minFacingSpeed) {
    const targetFacing = Math.atan2(player.vx, player.vz);
    player.facing = angleLerp(
      player.facing,
      targetFacing,
      1 - Math.exp(-CONFIG.player.turnLerp * dt)
    );
  }

  // Prioridad de animación: daño > ataque > andar > reposo. Mientras hay un
  // casteo con animación, el plan de presentación manda aunque el Pokémon se
  // mueva: no se sustituye por caminar.
  if (player.hurtTimer > 0) {
    player.animation = 'hurt';
    player.playback = 1;
    player.castClip = null;
    player.castClipTime = null;
  } else if (player.castClipTime === null) {
    if (speed > CONFIG.player.minFacingSpeed) {
      // Por debajo de la mitad del máximo actual se camina; por encima se
      // corre. El máximo incluye terreno, buffs y penalizaciones, así que la
      // animación cambia con la velocidad real del cuerpo.
      player.animation = speed < maxSpeed * RUN_SPEED_RATIO ? 'walk' : 'run';
      player.playback = clamp(
        speed / CONFIG.actor.walkRateRefSpeed,
        CONFIG.actor.walkRateMin,
        CONFIG.actor.walkRateMax
      );
    } else {
      player.animation = 'idle';
      player.playback = 1;
    }
  }

  const terrain = terrainAt(player.x, player.z);
  player.terrain = terrain;
  // La velocidad de este frame se calculó con el terreno de partida, pero el
  // HUD debe mostrar el del punto al que se ha llegado: si no, durante un frame
  // enseña el terreno nuevo con el multiplicador anterior.
  const movedTerrainEffect = terrainSpeedEffect(terrain, player.types);
  player.terrainMultiplier = movedTerrainEffect.multiplier;
  player.terrainSpeedReason = movedTerrainEffect.reason;
  player.concealment = terrainConcealment(terrain, player.types);
  const targetSubmerge = terrainSubmergeFraction(terrain, player.types);
  player.submerge +=
    (targetSubmerge - player.submerge) *
    (1 - Math.exp(-CONFIG.player.submergeLerp * dt));
  if (player.submerge < 0.0005) player.submerge = 0;

  // Las habilidades se lanzan después de mover y girar: así salen siempre en
  // la dirección real a la que apunta el Pokémon en este frame.
  if (input.evolve) host.evolvePlayer(player);
  if (input.ability1) host.castAbility(player, 0);
  if (input.ability2) host.castAbility(player, 1);
  if (input.ability3) host.castAbility(player, 2);
  if (input.ability4) host.castAbility(player, 3);
  if (input.commonAbility && !isPassiveCommonAbility(player.commonAbilityId)) {
    host.castAbility(player, 4);
  }

  host.updateCamera(player, input, dt);
}
