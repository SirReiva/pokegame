/**
 * Sistema de proyectiles.
 *
 * Avanza cada proyectil, resuelve el primer obstáculo del tramo y reparte los
 * impactos en orden de entrada. Los proyectiles con `target.ally` también
 * alcanzan aliados para aplicar curación, buffs o limpieza. El host aporta el
 * estado mutable y las acciones de combate; este módulo solo contiene la
 * geometría y el orden de resolución.
 */

import type {
  AbilityHitInput,
  AbilityTarget,
  AnyAbilityDef
} from '../abilities';
import type { CombatFxPort } from '../core/ports/fx';
import { abilityPower, abilityTargetsAllies } from '../abilityRuntime';
import type { MatchPlayerState, Projectile } from '../matchState';
import { attackYaw } from '../matchState';
import type { World } from '../world';
import {
  closestPointOnSegment,
  pointSegmentDistance,
  raycastColliderDistance,
  segmentBlockedByColliders
} from '../combat';
import {
  shieldDamageTaken,
  shieldImpactDamage,
  type ShieldHit
} from './shields';

export interface ProjectileSystemHost {
  readonly projectiles: Projectile[];
  readonly matchPlayers: readonly MatchPlayerState[];
  readonly world: World;
  readonly combatFx: CombatFxPort;
  isMatchOver(): boolean;
  canHit(attacker: MatchPlayerState, target: MatchPlayerState): boolean;
  /** Ejecuta la resolución de la habilidad con los impactos del tramo. */
  resolveAbility(input: AbilityHitInput<MatchPlayerState, AnyAbilityDef>): void;
  removeProjectile(projectile: Projectile): void;
  playImpactSound(): void;
  /** Primera barrera enemiga que cruza el tramo del proyectil. */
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

export function stepProjectiles(host: ProjectileSystemHost, dt: number): void {
  // Un KO en un paso anterior del frame cancela los proyectiles restantes.
  if (host.isMatchOver()) return;
  // Se recorre en orden de creación, no del más nuevo al más antiguo: si dos
  // proyectiles alcanzan al mismo objetivo en el mismo frame, el KO se atribuye
  // al más antiguo y el recién creado no puede robarlo. Se usa una copia porque
  // los proyectiles se retiran durante el recorrido.
  for (const projectile of host.projectiles.slice()) {
    // Un impacto de este mismo frame pudo cerrar la partida.
    if (host.isMatchOver()) return;
    // Salvas: las balas que aún esperan su turno no se mueven, no colisionan y
    // todavía no tienen visual propio. Al llegar a cero arrancan desde la
    // posición actual del lanzador y el rumbo del casteo en ese tick.
    if (projectile.delay !== undefined && projectile.delay > 0) {
      projectile.delay -= dt;
      if (projectile.delay > 0) continue;
      projectile.delay = 0;
    }
    // Las balas diferidas de una salva arrancan desde donde esté el lanzador y
    // hacia donde apunte el casteo en este tick. El desfase del abanico se
    // aplica sobre ese rumbo actual y se limpia enseguida para que el proyectil
    // no siga girando durante el vuelo. Si el casteo se interrumpió antes, las
    // balas que aún esperaban turno se descartan.
    if (projectile.volleyAngle !== undefined) {
      const cast = projectile.cast;
      if (cast?.canceled) {
        host.removeProjectile(projectile);
        continue;
      }
      const baseYaw =
        cast !== undefined
          ? Math.atan2(cast.dirX, cast.dirZ)
          : attackYaw(projectile.owner);
      const yaw = baseYaw + projectile.volleyAngle;
      const dirX = Math.sin(yaw);
      const dirZ = Math.cos(yaw);
      const speed = Math.hypot(projectile.vx, projectile.vz);
      projectile.x = projectile.owner.x + dirX * 0.4;
      projectile.z = projectile.owner.z + dirZ * 0.4;
      projectile.vx = dirX * (speed > 0.0001 ? speed : 12);
      projectile.vz = dirZ * (speed > 0.0001 ? speed : 12);
      projectile.volleyAngle = undefined;
    }
    let visual = projectile.visual;
    if (!visual) {
      const launchSpeed = Math.hypot(projectile.vx, projectile.vz);
      visual = host.combatFx.spawnProjectile(
        projectile.x,
        projectile.z,
        projectile.def.color,
        projectile.def.radius,
        projectile.def.projectileStyle,
        launchSpeed > 0.0001 ? projectile.vx / launchSpeed : 1,
        launchSpeed > 0.0001 ? projectile.vz / launchSpeed : 0
      );
      projectile.visual = visual;
    }
    const previousX = projectile.x;
    const previousZ = projectile.z;
    // El último tramo se recorta al alcance restante para que el proyectil
    // termine siempre exactamente en `range`. Sin este recorte, a 20 FPS la
    // muestra final podía saltar de 8 a 9 u, no comprobar ese tramo y
    // desaparecer: el alcance efectivo dependía del framerate.
    const advance = Math.hypot(projectile.vx, projectile.vz) * dt;
    const remaining = Math.max(0, projectile.def.range - projectile.traveled);
    const step = Math.min(advance, remaining);
    const exhausted = step >= remaining;
    const reach = advance > 0 ? step / advance : 0;
    projectile.x += projectile.vx * dt * reach;
    projectile.z += projectile.vz * dt * reach;
    projectile.traveled += step;
    visual.setPosition(projectile.x, projectile.z);
    visual.update(dt);
    const bounds = host.world.bounds;
    const padding = Math.max(0.05, projectile.def.radius);
    // Se comprueba todo el tramo recorrido, no solo la posición final: a 20 FPS
    // (dt 0,05) el shuriken de Greninja avanza 1 u por frame y podía atravesar
    // un árbol de ~0,22 u de radio sin que el punto final tocara nada. El
    // padding es el radio del proyectil, igual que antes.
    const blocked = segmentBlockedByColliders(
      previousX,
      previousZ,
      projectile.x,
      projectile.z,
      host.world.colliders,
      padding
    );
    const travelX = projectile.x - previousX;
    const travelZ = projectile.z - previousZ;
    const travelLength = Math.hypot(travelX, travelZ);

    // Barreras enemigas: se comparan con el primer collider del mundo para que
    // el proyectil se detenga en el obstáculo que esté más cerca.
    const shieldHit =
      host.shieldHitSegment?.(
        projectile.owner,
        previousX,
        previousZ,
        projectile.x,
        projectile.z,
        padding
      ) ?? null;
    const worldContactDistance = blocked
      ? raycastColliderDistance(
          previousX,
          previousZ,
          travelX,
          travelZ,
          travelLength,
          host.world.colliders,
          padding
        )
      : Infinity;
    const shieldFirst =
      shieldHit !== null && shieldHit.distance <= worldContactDistance;

    // Punto de estallido del obstáculo. Se calcula aparte de los objetivos
    // porque el impacto se resuelve por el primer evento del tramo.
    let obstacleImpactX = projectile.x;
    let obstacleImpactZ = projectile.z;
    if (blocked) {
      // La piedra, el orbe o el shuriken también deben estallar al chocar con
      // un separador, muro, roca o árbol. Se busca el primer punto de contacto
      // dentro del tramo, pero se retrasa un poco hacia el lanzador: así el
      // estallido queda fuera del radio de ocultación de la cordillera y se ve,
      // en vez de desaparecer dentro de la niebla del separador.
      const impactPadding = padding + 0.6;
      const contact = raycastColliderDistance(
        previousX,
        previousZ,
        travelX,
        travelZ,
        travelLength,
        host.world.colliders,
        impactPadding
      );
      const ratio = travelLength > 0.000001 ? contact / travelLength : 0;
      obstacleImpactX = previousX + travelX * ratio;
      obstacleImpactZ = previousZ + travelZ * ratio;
    }

    if (
      !blocked &&
      !shieldFirst &&
      (Math.abs(projectile.x) > bounds.x ||
        Math.abs(projectile.z) > bounds.z)
    ) {
      host.removeProjectile(projectile);
      continue;
    }

    const hits: Array<{
      target: MatchPlayerState;
      distance: number;
      impactX: number;
      impactZ: number;
      ally: boolean;
    }> = [];
    const supportsAllies = abilityTargetsAllies(projectile.def);
    const supportsEnemies = !!projectile.def.target?.enemy;
    for (const target of host.matchPlayers) {
      const isAlly = target.team === projectile.owner.team;
      if (isAlly) {
        // Un proyectil solo alcanza a sus aliados si la habilidad declara
        // efectos para ellos (`target.ally`: curación, buffs o limpieza).
        if (!supportsAllies || target === projectile.owner || !target.alive) {
          continue;
        }
      } else if (
        !supportsEnemies ||
        !host.canHit(projectile.owner, target)
      ) {
        continue;
      }
      if (projectile.hit.has(target)) continue;
      const hitRadius = target.hitRadius + projectile.def.radius;
      // La distancia se mide contra todo el tramo recorrido, no solo contra la
      // posición final: con pasos largos un roce lateral podía caer entre dos
      // muestras y perderse.
      if (
        pointSegmentDistance(
          target.x,
          target.z,
          previousX,
          previousZ,
          projectile.x,
          projectile.z
        ) > hitRadius
      ) {
        continue;
      }
      // La línea desde el punto de contacto hasta el objetivo tampoco puede
      // cruzar un obstáculo: un impacto justo al otro lado de un muro no cuenta.
      const contact = closestPointOnSegment(
        target.x,
        target.z,
        previousX,
        previousZ,
        projectile.x,
        projectile.z
      );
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

      // El estallido se dibuja en la superficie de entrada del proyectil, no en
      // el centro del objetivo. Cerca de un separador, ese centro puede caer
      // dentro de su radio de niebla y el impacto desaparecía. La misma
      // distancia de entrada ordena los objetivos dentro del tramo.
      let entryDistance = 0;
      let impactX = target.x;
      let impactZ = target.z;
      if (travelLength > 0.0001) {
        const unitX = travelX / travelLength;
        const unitZ = travelZ / travelLength;
        const toTargetX = target.x - previousX;
        const toTargetZ = target.z - previousZ;
        const along = toTargetX * unitX + toTargetZ * unitZ;
        const perpendicular = Math.abs(
          toTargetX * unitZ - toTargetZ * unitX
        );
        const entryOffset = Math.sqrt(
          Math.max(0, hitRadius * hitRadius - perpendicular * perpendicular)
        );
        entryDistance = Math.min(
          travelLength,
          Math.max(0, along - entryOffset)
        );
        impactX = previousX + unitX * entryDistance;
        impactZ = previousZ + unitZ * entryDistance;
      }
      // Si la barrera queda antes de la superficie de entrada, protege al
      // objetivo: el proyectil no puede golpearlo atravesándola.
      if (shieldHit && entryDistance > shieldHit.distance) {
        continue;
      }
      // Si hay un collider entre el inicio del tramo y la superficie de entrada
      // del objetivo, el obstáculo es anterior: no se puede golpear primero al
      // rival que queda detrás.
      if (
        blocked &&
        segmentBlockedByColliders(
          previousX,
          previousZ,
          impactX,
          impactZ,
          host.world.colliders,
          padding
        )
      ) {
        continue;
      }
      hits.push({
        target,
        distance: entryDistance,
        impactX,
        impactZ,
        ally: isAlly
      });
    }
    hits.sort((a, b) => a.distance - b.distance);

    let removed = false;
    // Cada bando tiene su propio `pierce`: el proyectil impacta como máximo
    // `pierce + 1` rivales y `pierce + 1` aliados. Se recorre en orden de
    // entrada y, al agotar cualquiera de los dos cupos, el proyectil termina.
    const maxEnemyHits = supportsEnemies ? projectile.enemyPierce + 1 : 0;
    const maxAllyHits = supportsAllies ? projectile.allyPierce + 1 : 0;
    const applied: typeof hits = [];
    let enemyHits = 0;
    let allyHits = 0;
    let spent = false;
    for (const hit of hits) {
      if (hit.ally) {
        if (allyHits >= maxAllyHits) {
          spent = true;
          break;
        }
        allyHits += 1;
        applied.push(hit);
        if (allyHits >= maxAllyHits) {
          spent = true;
          break;
        }
      } else {
        if (enemyHits >= maxEnemyHits) {
          spent = true;
          break;
        }
        enemyHits += 1;
        applied.push(hit);
        if (enemyHits >= maxEnemyHits) {
          spent = true;
          break;
        }
      }
    }
    if (applied.length > 0 && !host.isMatchOver()) {
      const def = projectile.def;
      const targets: AbilityTarget<MatchPlayerState>[] = applied.map((hit) => {
        projectile.hit.add(hit.target);
        return {
          player: hit.target,
          distance: hit.distance,
          radialMultiplier: 1,
          damagePower: abilityPower(def),
          isAlly: hit.ally,
          isEnemy: !hit.ally,
          isSelf: hit.target === projectile.owner,
          lineOfSight: true,
          hittable: !hit.ally,
          impactX: hit.impactX,
          impactZ: hit.impactZ,
          // El empuje nace donde entra el proyectil, no donde esté ahora el
          // tirador: si se movió durante el vuelo, la dirección no cambia.
          sourceX: hit.impactX,
          sourceZ: hit.impactZ
        };
      });
      const speed = Math.hypot(projectile.vx, projectile.vz);
      host.resolveAbility({
        owner: projectile.owner,
        def,
        x: projectile.x,
        z: projectile.z,
        radius: def.radius,
        shape: 'circle',
        dirX: speed > 0.0001 ? projectile.vx / speed : 1,
        dirZ: speed > 0.0001 ? projectile.vz / speed : 0,
        halfAngle: 0,
        mode: 'once',
        tick: 0,
        elapsed: 0,
        power: abilityPower(def),
        targets,
        healToken: projectile.healToken
      });
      if (enemyHits > 0) {
        projectile.enemyPierce = Math.max(
          0,
          projectile.enemyPierce - enemyHits
        );
      }
      if (allyHits > 0) {
        projectile.allyPierce = Math.max(0, projectile.allyPierce - allyHits);
      }
      if (spent) {
        host.removeProjectile(projectile);
        removed = true;
      }
    }
    if (removed || host.isMatchOver()) continue;

    // La barrera es el primer obstáculo del tramo: consume la fracción
    // `absorb` de la potencia del proyectil y lo detiene, aunque no llegue a
    // romperse.
    if (shieldFirst && shieldHit) {
      host.damageShield?.(
        shieldHit.shield,
        shieldDamageTaken(
          shieldHit.shield,
          shieldImpactDamage(projectile.def)
        ),
        shieldHit.x,
        shieldHit.z
      );
      host.combatFx.spawnImpact(
        shieldHit.x,
        shieldHit.z,
        projectile.def.color,
        1,
        projectile.def.impact
      );
      host.playImpactSound();
      host.removeProjectile(projectile);
      continue;
    }

    if (blocked) {
      host.combatFx.spawnImpact(
        obstacleImpactX,
        obstacleImpactZ,
        projectile.def.color,
        1,
        projectile.def.impact
      );
      // Un proyectil que choca contra un muro también debe oírse.
      host.playImpactSound();
      host.removeProjectile(projectile);
      continue;
    }

    // El alcance se agota después de revisar el tramo final, no antes.
    if (exhausted) host.removeProjectile(projectile);
  }
}
