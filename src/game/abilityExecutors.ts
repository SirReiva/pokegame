/**
 * Estrategias de ejecución por forma de habilidad.
 *
 * Cada forma (`melee`, `projectile`, `beam`, `aoe`, `dash`, `self`) tiene un
 * ejecutor registrado en `ABILITY_EXECUTORS`. `Game` solo resuelve el contexto
 * y delega; añadir una forma nueva es registrar una estrategia, no añadir otro
 * `case` al orquestador.
 */

import type {
  AbilityDef,
  AbilityHitInput,
  AbilityShape,
  AbilityTarget,
  AoeAbilityDef,
  AnyAbilityDef,
  GrappleStyle,
  ProjectileStyle,
  SelfAbilityDef
} from './abilities';
import {
  abilityDashDistance,
  abilityDashStopsOnEnemies,
  abilityHalfAngle,
  abilityHealsSelf,
  abilityPower,
  abilityProjectileSpeed,
  abilityRadius,
  abilityRange,
  abilityShield,
  aoeCastRange,
  aoeCirclesOf,
  aoeDuration,
  aoeMode,
  aoeMovement,
  aoeRadius,
  aoeShapeOf,
  aoeTickInterval,
  SHIELD_WALL_THICKNESS
} from './abilityRuntime';
import type { AoeHitInput } from './aoeEffect';
import { spawnGroupedAoe, spawnGroupedAoeTelegraph } from './aoeGroupFx';
import { CONFIG, DEG } from './config';
import {
  clipSegmentToColliders,
  pointBlockedByColliders,
  raycastColliderDistance,
  sectorOverlapsCircle,
  segmentBlockedByColliders
} from './combat';
import { isOvertimeMode } from './core/abilities/styles';
import type { CombatFxPort as CombatFx, TelegraphHandle } from './core/ports/fx';
import type { Collider } from './core/world';
import type {
  ActiveAoe,
  ActiveCast,
  ActiveGrapple,
  ActiveShield,
  HealOnHitToken,
  MatchPlayerState,
  PendingMeleeHit,
  Projectile
} from './matchState';
import { attackYaw } from './matchState';
import { TEAM_INFO } from './multiplayer';
import { maxHitRadius } from './roster';
import { shieldDamageTaken, type ShieldHit } from './sim/shields';
import type { World } from './world';

/**
 * Servicios del motor que necesitan los ejecutores. Se pasan explícitamente
 * para que las estrategias no dependan de la clase `Game` ni de sus campos
 * privados.
 */
export interface AbilityExecutorDeps {
  readonly combatFx: CombatFx;
  readonly world: World;
  readonly matchPlayers: MatchPlayerState[];
  spawnShield(player: MatchPlayerState, def: SelfAbilityDef): void;
  addActiveShield(shield: ActiveShield): void;
  canHit(attacker: MatchPlayerState, target: MatchPlayerState): boolean;
  /** Ejecuta la resolución de la habilidad con los objetivos ya reunidos. */
  resolveAbility(input: AbilityHitInput<MatchPlayerState, AnyAbilityDef>): void;
  /** Tramo de dash resuelto; el objeto devuelto es compartido (copiar x/z). */
  dashPosition(
    player: MatchPlayerState,
    x: number,
    z: number,
    dirX: number,
    dirZ: number,
    distance: number
  ): { x: number; z: number };
  addProjectile(projectile: Projectile): void;
  addGrapple(grapple: ActiveGrapple): void;
  addActiveAoe(aoe: ActiveAoe): void;
  /**
   * Casteo que está ejecutando el efecto. Permite que las áreas persistentes
   * queden ligadas a su casteo y se retiren si este se interrumpe.
   */
  readonly activeCast?: ActiveCast;
  addPendingMeleeHit(hit: PendingMeleeHit): void;
  /**
   * Marca de área creada durante el `windup`, si la hubo. El ejecutor la
   * reutiliza en vez de crear otra y la mueve junto al centro del área.
   */
  readonly marker?: TelegraphHandle | null;
  /** Dirección fijada al empezar la preparación, si la hubo. */
  readonly castDirX?: number;
  readonly castDirZ?: number;
  /**
   * Ayuda de apuntado opcional. El motor la ofrece solo a jugadores humanos y
   * devuelve `null` cuando el ajuste está desactivado o no hay un objetivo
   * válido dentro del cono. Los proyectiles la consultan al salir, no al
   * iniciar la carga: si el lanzador gira durante el startup, el disparo sale
   * donde apunta. Los haces y dashes la fijan al iniciar el casteo; los dashes
   * solo se asisten hacia rivales.
   */
  readonly aimAssist?: (
    player: MatchPlayerState,
    def: AnyAbilityDef,
    dirX: number,
    dirZ: number
  ) => { dirX: number; dirZ: number } | null;
  /**
   * Resuelve el golpe de un área: reúne a todos los Pokémon dentro del radio y
   * delega en la resolución de la habilidad.
   */
  resolveAoeHit(hit: AoeHitInput<MatchPlayerState, AoeAbilityDef>): void;
  /**
   * Dispara un evento del ciclo de vida del área. El ejecutor lo usa para
   * avisar de `onCast` justo cuando el área aparece.
   */
  emitAoeEvent(
    phase: 'start' | 'cast' | 'end',
    player: MatchPlayerState,
    def: AoeAbilityDef,
    x: number,
    z: number,
    dirX: number,
    dirZ: number,
    elapsed: number
  ): void;
  /**
   * Token de `healOnHit` del lanzamiento en curso. Las formas que crean
   * proyectiles, áreas o golpes diferidos lo guardan para que la curación se
   * aplique cuando el impacto ocurra de verdad.
   */
  readonly healToken?: HealOnHitToken;
  /** Primer impacto de un rayo contra una barrera enemiga. */
  readonly shieldHitRay?: (
    owner: MatchPlayerState,
    x: number,
    z: number,
    dirX: number,
    dirZ: number,
    maxDistance: number,
    padding?: number
  ) => ShieldHit | null;
  /** Resta resistencia a la barrera y reproduce el impacto. */
  readonly damageShield?: (
    shield: ActiveShield,
    amount: number,
    x: number,
    z: number
  ) => void;
  /**
   * Colliders de recorte vigentes para un área: mundo más las barreras
   * enemigas del lanzador. Se llama durante el casteo y, como fuente dinámica,
   * mientras vive el VFX para seguir a una barrera que se mueve.
   */
  readonly aoeSightColliders?: (
    owner: MatchPlayerState
  ) => readonly Collider[];
}

export type AbilityExecutor = (
  player: MatchPlayerState,
  def: AbilityDef,
  deps: AbilityExecutorDeps,
  targetX?: number,
  targetZ?: number
) => void;

const executeMelee: AbilityExecutor = (player, def, deps) => {
  if (def.shape !== 'melee') return;
  // El arco sale con el rumbo ya limitado por el casteo: el stick derecho no
  // puede desviarlo fuera de los límites de la fase.
  const yaw =
    deps.castDirX !== undefined && deps.castDirZ !== undefined
      ? Math.atan2(deps.castDirX, deps.castDirZ)
      : attackYaw(player);
  player.facing = yaw;
  // El arco dibuja el radio máximo de golpe (`range` + el mayor hurtbox) y el
  // golpe cuenta el cuerpo del rival desde el borde hacia dentro: si su hurtbox
  // roza el cono, recibe daño. Así no hay franjas donde el aviso cubra al rival
  // pero el centro quede fuera del alcance.
  deps.combatFx.spawnMelee(
    player.x,
    player.z,
    yaw,
    abilityRange(def) + maxHitRadius(),
    abilityHalfAngle(def),
    def.color,
    def.impact,
    TEAM_INFO[player.team].accent,
    def.id
  );
  for (const target of deps.matchPlayers) {
    if (!deps.canHit(player, target)) continue;
    // Cualquier obstáculo entre ambos corta el golpe: ni cordilleras ni muros,
    // pero tampoco árboles, rocas o el pedestal de la base. Sin esto se podía
    // pegar a través de ellos aunque el objetivo estuviera dentro del arco.
    if (
      segmentBlockedByColliders(
        player.x,
        player.z,
        target.x,
        target.z,
        deps.world.colliders,
        CONFIG.combat.meleeSightPadding
      )
    ) {
      continue;
    }
    if (
      !sectorOverlapsCircle(
        player.x,
        player.z,
        yaw,
        abilityHalfAngle(def) * DEG,
        abilityRange(def) + maxHitRadius(),
        target.x,
        target.z,
        target.hitRadius
      )
    ) {
      continue;
    }
    deps.addPendingMeleeHit({
      attacker: player,
      target,
      def,
      healToken: deps.healToken
    });
  }
};

const executeProjectile: AbilityExecutor = (player, def, deps) => {
  if (def.shape !== 'projectile') return;
  // Sale con el rumbo limitado por el casteo; sin casteo, con el apuntado.
  const yaw =
    deps.castDirX !== undefined && deps.castDirZ !== undefined
      ? Math.atan2(deps.castDirX, deps.castDirZ)
      : attackYaw(player);
  let dirX = Math.sin(yaw);
  let dirZ = Math.cos(yaw);
  // Ayuda de apuntado suave: se aplica al salir el proyectil. Si corrige el
  // tiro, el cuerpo gira con él para que el disparo y el modelo coincidan.
  const assisted = deps.aimAssist?.(player, def, dirX, dirZ);
  if (assisted) {
    dirX = assisted.dirX;
    dirZ = assisted.dirZ;
    player.facing = Math.atan2(dirX, dirZ);
  }
  // Cada bala de la salva se lanza en su propio tick con la posición y el
  // rumbo que tenga el lanzador entonces; aquí solo se fija su desfase dentro
  // del abanico total `spreadDeg`.
  const baseYaw = Math.atan2(dirX, dirZ);
  const originX = player.x + dirX * 0.4;
  const originZ = player.z + dirZ * 0.4;
  const speed = abilityProjectileSpeed(def) > 0 ? abilityProjectileSpeed(def) : 12;
  const volley = def.volley;
  const count = volley
    ? Math.max(1, Math.floor(Number.isFinite(volley.count) ? volley.count : 1))
    : 1;
  const interval =
    volley && Number.isFinite(volley.interval)
      ? Math.max(0, volley.interval)
      : 0;
  const spread =
    volley && Number.isFinite(volley.spreadDeg)
      ? Math.max(0, volley.spreadDeg) * DEG
      : 0;
  // El abanico se centra en el rumbo del lanzador: con 3 balas y 20° salen a
  // -10°, 0° y +10° respecto al rumbo que tenga en el momento de cada disparo.
  const step = count > 1 ? spread / (count - 1) : 0;
  for (let index = 0; index < count; index++) {
    const angleOffset = (index - (count - 1) / 2) * step;
    const shotYaw = baseYaw + angleOffset;
    const shotDirX = Math.sin(shotYaw);
    const shotDirZ = Math.cos(shotYaw);
    const delay = index * interval;
    // La primera bala sale en el acto; las demás esperan su turno y se
    // recolocan y reorientan en `stepProjectiles` con el lanzador actual.
    const deferred = index > 0;
    const visual = deferred
      ? null
      : deps.combatFx.spawnProjectile(
          originX,
          originZ,
          def.color,
          abilityRadius(def),
          def.projectileStyle,
          shotDirX,
          shotDirZ
        );
    deps.addProjectile({
      owner: player,
      def,
      x: originX,
      z: originZ,
      vx: shotDirX * speed,
      vz: shotDirZ * speed,
      traveled: 0,
      enemyPierce: def.target?.enemy?.pierce ?? 0,
      allyPierce: def.target?.ally?.pierce ?? 0,
      hit: new Set(),
      delay: deferred ? delay : 0,
      volleyAngle: deferred ? angleOffset : undefined,
      cast: deps.activeCast,
      visual,
      healToken: deps.healToken
    });
  }
};

const executeBeam: AbilityExecutor = (player, def, deps, targetX, targetZ) => {
  if (def.shape !== 'beam') return;
  const yaw = attackYaw(player);
  let dirX = deps.castDirX ?? Math.sin(yaw);
  let dirZ = deps.castDirZ ?? Math.cos(yaw);
  let distance: number;
  if (targetX !== undefined && targetZ !== undefined) {
    // Extremo recalculado por el carril durante el windup: el haz termina donde
    // quedó dibujado el aviso cuando el lanzador se movió.
    const toX = targetX - player.x;
    const toZ = targetZ - player.z;
    distance = Math.max(0.1, Math.hypot(toX, toZ));
    if (distance > 0.001) {
      dirX = toX / distance;
      dirZ = toZ / distance;
    }
  } else {
    // El haz se corta en el primer separador, muro o roca: ni el visual ni el
    // daño atraviesan obstáculos.
    distance = Math.max(
      0.1,
      raycastColliderDistance(
        player.x,
        player.z,
        dirX,
        dirZ,
        abilityRange(def),
        deps.world.colliders
      )
    );
  }
  // Una barrera enemiga también detiene el haz y absorbe la fracción de su
  // potencia que declare `shield.absorb`.
  const shieldHit = deps.shieldHitRay?.(
    player,
    player.x,
    player.z,
    dirX,
    dirZ,
    abilityRange(def)
  );
  if (shieldHit && shieldHit.distance < distance) {
    distance = Math.max(0.1, shieldHit.distance);
    deps.damageShield?.(
      shieldHit.shield,
      shieldDamageTaken(
        shieldHit.shield,
        Math.max(1, abilityPower(def))
      ),
      shieldHit.x,
      shieldHit.z
    );
  }
  const endX = player.x + dirX * distance;
  const endZ = player.z + dirZ * distance;
  // Los haces con startup ya dibujaron su carril al empezar la carga. Los
  // instantáneos lo crean aquí para que también se vea hasta el final del haz.
  if (def.startUp.time <= 0) {
    deps.combatFx.spawnBeamLane(
      player.x,
      player.z,
      endX,
      endZ,
      abilityRadius(def) + maxHitRadius(),
      TEAM_INFO[player.team].accent,
      0,
      def.beamStyle,
      { slot: player.slot, team: player.team }
    );
  }
  deps.combatFx.spawnBeam(
    player.x,
    player.z,
    endX,
    endZ,
    def.color,
    Math.max(0.08, abilityRadius(def)),
    def.beamStyle
  );
  const targets: AbilityTarget<MatchPlayerState>[] = [];
  for (const target of deps.matchPlayers) {
    if (!deps.canHit(player, target)) continue;
    // Comprobación en el marco del haz: el objetivo debe estar delante del
    // lanzador y dentro del tramo. El carril dibuja el radio máximo y el cuerpo
    // del rival cuenta desde el borde hacia dentro: si su hurtbox roza el
    // carril o la punta, recibe el golpe.
    const toX = target.x - player.x;
    const toZ = target.z - player.z;
    const along = toX * dirX + toZ * dirZ;
    const lateral = Math.abs(toX * dirZ - toZ * dirX);
    if (along < 0 || along > distance + target.hitRadius) continue;
    if (lateral > abilityRadius(def) + maxHitRadius() + target.hitRadius) continue;
    if (
      segmentBlockedByColliders(
        player.x,
        player.z,
        target.x,
        target.z,
        deps.world.colliders
      )
    ) {
      continue;
    }
    // La resolución por defecto aplica el golpe solo si quita vida de verdad y
    // comparte el token de `healOnHit` del lanzamiento.
    targets.push({
      player: target,
      distance: along,
      radialMultiplier: 1,
      damagePower: abilityPower(def),
      isAlly: target.team === player.team,
      isEnemy: target.team !== player.team,
      isSelf: target === player,
      lineOfSight: true,
      hittable: deps.canHit(player, target)
    });
  }
  if (targets.length === 0) return;
  deps.resolveAbility({
    owner: player,
    def,
    x: player.x,
    z: player.z,
    radius: abilityRadius(def),
    shape: 'circle',
    dirX,
    dirZ,
    halfAngle: 0,
    mode: 'once',
    tick: 0,
    elapsed: 0,
    power: abilityPower(def),
    targets,
    healToken: deps.healToken
  });
};

const executeAoe: AbilityExecutor = (player, def, deps, targetX, targetZ) => {
  if (def.shape !== 'aoe') return;
  // En las áreas con preparación se conserva la dirección del lanzamiento; el
  // jugador pudo girar durante un `windup` móvil y el centro ya estaba fijado.
  const yaw = attackYaw(player);
  const dirX = deps.castDirX ?? Math.sin(yaw);
  const dirZ = deps.castDirZ ?? Math.cos(yaw);
  // El centro no puede quedar detrás de un obstáculo: se detiene antes del
  // primer collider para que el telegraph y el daño coincidan con lo que ve el
  // jugador.
  const reach = Math.min(
    aoeCastRange(def),
    raycastColliderDistance(
      player.x,
      player.z,
      dirX,
      dirZ,
      aoeCastRange(def),
      deps.world.colliders,
      CONFIG.combat.aoeSightPadding
    )
  );
  // El centro nunca puede caer dentro de un collider. El casteo ya lo detiene
  // antes del primer obstáculo, pero el punto puede llegar obsoleto
  // (seguimiento del lanzador, un `aoeMovement` que arranca en otra posición o
  // un cambio de colliders). En ese caso se retrocede por el tramo desde el
  // lanzador hasta el borde libre, para que el aviso y el daño coincidan.
  const requestedX = targetX ?? player.x + dirX * reach;
  const requestedZ = targetZ ?? player.z + dirZ * reach;
  const center = pointBlockedByColliders(
    requestedX,
    requestedZ,
    deps.world.colliders
  )
    ? clipSegmentToColliders(
        player.x,
        player.z,
        requestedX,
        requestedZ,
        deps.world.colliders,
        CONFIG.combat.aoeSightPadding
      )
    : { x: requestedX, z: requestedZ };
  const centerX = center.x;
  const centerZ = center.z;
  const duration = Math.max(0.1, aoeDuration(def));
  const shape = aoeShapeOf(def);
  const halfAngle = shape === 'cone' ? abilityHalfAngle(def) * DEG : 0;
  // Un área con círculos se dibuja como la unión de sus círculos: un efecto y
  // una marca por círculo, agrupados en un solo handle.
  const grouped = shape === 'circle' && aoeCirclesOf(def).length > 0;
  // Las barreras enemigas solo recortan el VFX de los conos: las áreas
  // circulares son explosiones/zonas no direccionales y no deben quedar
  // partidas por un muro. El ejecutor recibe la geometría vigente y, para el
  // VFX, una fuente que la reevalúa mientras vive para seguir a una barrera
  // móvil.
  const sightSource =
    shape === 'cone' && deps.aoeSightColliders
      ? () => deps.aoeSightColliders!(player)
      : undefined;
  const sightColliders = sightSource
    ? sightSource()
    : deps.world.colliders;
  // Las áreas sin preparación no pasan por la marca de `castAbility`: el aro
  // del equipo se crea aquí junto al efecto para que el límite del área se vea
  // durante toda la habilidad, no solo durante el impacto. Las áreas con
  // `windup` reciben la marca ya creada para poder moverla junto al centro.
  const marker =
    deps.marker ??
    (def.startUp.time <= 0
      ? shape === 'cone'
        ? deps.combatFx.spawnAoeConeTelegraph(
            centerX,
            centerZ,
            dirX,
            dirZ,
            aoeRadius(def) + maxHitRadius(),
            abilityHalfAngle(def),
            TEAM_INFO[player.team].accent,
            0,
            duration,
            { slot: player.slot, team: player.team },
            sightSource ?? sightColliders
          )
        : grouped
          ? spawnGroupedAoeTelegraph(
              deps.combatFx,
              def,
              centerX,
              centerZ,
              dirX,
              dirZ,
              TEAM_INFO[player.team].accent,
              0,
              duration,
              { slot: player.slot, team: player.team },
              sightColliders
            )
          : deps.combatFx.spawnAoeTelegraph(
              centerX,
              centerZ,
              aoeRadius(def) + maxHitRadius(),
              TEAM_INFO[player.team].accent,
              0,
              duration,
              { slot: player.slot, team: player.team },
              sightColliders
            )
      : null);
  // El aro y el efecto dibujan el radio máximo de golpe (área + el mayor
  // hurtbox) y la comprobación usa el mismo valor: todo el interior del aro es
  // golpeable y el borde coincide con el límite real.
  const areaFx =
    shape === 'cone'
      ? deps.combatFx.spawnAoeCone(
          centerX,
          centerZ,
          dirX,
          dirZ,
          aoeRadius(def) + maxHitRadius(),
          abilityHalfAngle(def),
          def.color,
          def.aoeStyle,
          duration,
          sightSource ?? sightColliders
        )
      : grouped
        ? spawnGroupedAoe(
            deps.combatFx,
            def,
            centerX,
            centerZ,
            dirX,
            dirZ,
            def.color,
            def.aoeStyle,
            duration,
            sightColliders
          )
        : deps.combatFx.spawnAoe(
            centerX,
            centerZ,
            aoeRadius(def) + maxHitRadius(),
            def.color,
            def.aoeStyle,
            duration,
            sightColliders
          );
  // El área ya está dibujada en su centro definitivo: los eventos ven la
  // posición y los objetivos reales del primer golpe.
  deps.emitAoeEvent('cast', player, def, centerX, centerZ, dirX, dirZ, 0);
  if (isOvertimeMode(aoeMode(def))) {
    const tickInterval = Math.max(0.05, Math.min(aoeTickInterval(def), duration));
    deps.addActiveAoe({
      owner: player,
      def,
      cast: deps.activeCast,
      fx: areaFx,
      fxColliders: sightColliders,
      x: centerX,
      z: centerZ,
      radius: aoeRadius(def),
      shape,
      halfAngle,
      elapsed: 0,
      duration,
      tickInterval,
      tickTimer: 0,
      tick: 0,
      healToken: deps.healToken,
      flatBonusApplied: new Set(),
      movement: aoeMovement(def),
      originX: centerX,
      originZ: centerZ,
      dirX,
      dirZ,
      originDirX: dirX,
      originDirZ: dirZ,
      moveVisual: (x, z, nextDirX, nextDirZ, reach) => {
        areaFx.setCenter(x, z);
        marker?.setCenter?.(x, z);
        areaFx.setDirection?.(nextDirX, nextDirZ);
        marker?.setDirection?.(nextDirX, nextDirZ);
        if (reach !== undefined) {
          areaFx.setReach?.(reach);
          marker?.setReach?.(reach);
        }
      }
    });
    return;
  }
  // El área instantánea resuelve un único golpe. El callback de la habilidad
  // decide qué efectos se aplican a cada Pokémon dentro del radio.
  deps.resolveAoeHit({
    owner: player,
    def,
    x: centerX,
    z: centerZ,
    radius: aoeRadius(def),
    shape,
    dirX,
    dirZ,
    halfAngle,
    mode: 'once',
    tick: 0,
    elapsed: 0,
    power: abilityPower(def),
    healToken: deps.healToken
  });
};

/**
 * Distancia máxima del dash antes de chocar con un enemigo. Se descuenta el
 * radio de ambos cuerpos para que el desplazamiento se detenga al contacto.
 */
function dashEnemyLimit(
  player: MatchPlayerState,
  dirX: number,
  dirZ: number,
  maxDistance: number,
  deps: AbilityExecutorDeps
): number {
  let limit = maxDistance;
  const clearance = CONFIG.player.radius * 2;
  for (const target of deps.matchPlayers) {
    if (target === player || !target.alive || target.team === player.team) continue;
    const dx = target.x - player.x;
    const dz = target.z - player.z;
    const projection = dx * dirX + dz * dirZ;
    if (projection <= 0 || projection > maxDistance + clearance) continue;
    const perpendicular = Math.abs(dx * dirZ - dz * dirX);
    if (perpendicular > clearance) continue;
    limit = Math.min(limit, Math.max(0, projection - clearance));
  }
  return limit;
}

const executeDash: AbilityExecutor = (player, def, deps) => {
  if (def.shape !== 'dash') return;
  // La dirección se fija al empezar el casteo. Durante la preparación el
  // jugador puede seguir girando (y el frame del lanzamiento mueve antes de
  // resolver el efecto), pero el dash debe salir hacia donde apuntaba la
  // habilidad al iniciarse, como las áreas con `windup`.
  const yaw = attackYaw(player);
  const dirX = deps.castDirX ?? Math.sin(yaw);
  const dirZ = deps.castDirZ ?? Math.cos(yaw);
  const dashDistance = abilityDashStopsOnEnemies(def)
    ? dashEnemyLimit(player, dirX, dirZ, abilityDashDistance(def), deps)
    : abilityDashDistance(def);
  if (dashDistance <= 0.01) return;
  // El cuerpo mira hacia donde sale el dash: el giro del frame de lanzamiento
  // no debe desviar ni el desplazamiento ni la orientación visible.
  player.facing = Math.atan2(dirX, dirZ);
  // El desplazamiento real se reparte en `stepDash` durante la animación.
  const resolved = deps.dashPosition(
    player,
    player.x,
    player.z,
    dirX,
    dirZ,
    dashDistance
  );
  const distance = Math.hypot(resolved.x - player.x, resolved.z - player.z);
  // El desplazamiento real se reparte durante `active`. Si un obstáculo
  // acorta el dash, también se acorta la distancia recorrida; la animación la
  // lleva el plan de casteo.
  const active = Math.max(0.08, def.active.time);
  const duration =
    distance > 0.01 && dashDistance > 0.01
      ? Math.max(0.08, Math.min(active, (distance / dashDistance) * active))
      : 0.08;
  const speed = distance > 0.01 ? distance / duration : 0;
  player.dash = {
    def,
    elapsed: 0,
    duration,
    dirX,
    dirZ,
    speed,
    distance,
    traveled: 0,
    trailTimer: 0,
    hit: new Set(),
    healToken: deps.healToken
  };
  // Un dash gana a cualquier empuje en curso: el desplazamiento de la habilidad
  // sustituye al que quedara, en vez de sumarse a él.
  player.knockback = null;
  player.vx = 0;
  player.vz = 0;
};

const executeSelf: AbilityExecutor = (player, def, deps) => {
  if (def.shape !== 'self') return;
  const shield = abilityShield(def);
  if (shield) {
    player.damageReductionTimer = shield.duration;
    player.damageReduction = Math.min(0.65, Math.max(0, shield.reduction));
    player.shieldSpeedMultiplier = Math.max(
      0.1,
      shield.speedMultiplier ?? 1
    );
    deps.spawnShield(player, def);
  } else if (!abilityHealsSelf(def)) {
    // Recuperación ya tiene su propio estallido de curación.
    deps.combatFx.spawnBuff(
      player.x,
      player.z,
      def.color,
      Math.max(0.8, abilityRadius(def))
    );
  }
  // Una resolución propia puede añadir efectos sobre el lanzador. La lista
  // lleva al propio lanzador para que `applyBuff`, `applyHeal` o `applyHit`
  // tengan un objetivo válido.
  deps.resolveAbility({
    owner: player,
    def,
    x: player.x,
    z: player.z,
    radius: abilityRadius(def),
    shape: 'circle',
    dirX: Math.sin(player.facing),
    dirZ: Math.cos(player.facing),
    halfAngle: 0,
    mode: 'once',
    tick: 0,
    elapsed: 0,
    power: abilityPower(def),
    targets: [
      {
        player,
        distance: 0,
        radialMultiplier: 1,
        damagePower: abilityPower(def),
        isAlly: true,
        isEnemy: false,
        isSelf: true,
        lineOfSight: true,
        hittable: false
      }
    ],
    healToken: deps.healToken
  });
};

const executeShield: AbilityExecutor = (player, def, deps) => {
  if (def.shape !== 'shield') return;
  // El arco es un fragmento de un círculo: `radius` es su curvatura y `range`
  // la distancia al vértice del muro. El centro queda `curvature - range` por
  // detrás del lanzador, de modo que el vértice cae a `range` delante.
  const yaw =
    deps.castDirX !== undefined && deps.castDirZ !== undefined
      ? Math.atan2(deps.castDirX, deps.castDirZ)
      : attackYaw(player);
  const dirX = Math.sin(yaw);
  const dirZ = Math.cos(yaw);
  const curvature = Math.max(0.05, def.position.radius);
  const range = Math.max(0, def.position.range);
  const centerOffset = curvature - range;
  const centerX = player.x - dirX * centerOffset;
  const centerZ = player.z - dirZ * centerOffset;
  const duration = Math.max(0.05, def.shield.duration);
  const shield: ActiveShield = {
    owner: player,
    def,
    x: centerX,
    z: centerZ,
    dirX,
    dirZ,
    range,
    curvature,
    halfAngle: (def.position.angle * Math.PI) / 360,
    thickness: SHIELD_WALL_THICKNESS,
    amount: def.shield.amount,
    maxAmount: Math.max(1, def.shield.amount),
    elapsed: 0,
    duration,
    followCaster: def.followCaster === true,
    fx: deps.combatFx.spawnShieldBarrier(
      { x: centerX, z: centerZ },
      def.color,
      TEAM_INFO[player.team].accent,
      curvature,
      def.position.angle,
      SHIELD_WALL_THICKNESS,
      duration
    )
  };
  // El VFX nace orientado a +Z; se coloca con el rumbo real del casteo antes de
  // que lo vea ningún frame.
  shield.fx?.setTransform(centerX, centerZ, dirX, dirZ);
  deps.addActiveShield(shield);
};

/** Traduce el estilo del grapple a un visual de proyectil existente. */
function grappleVisualStyle(style: GrappleStyle): ProjectileStyle {
  switch (style) {
    case 'vine':
      return 'grass';
    case 'tongue':
      return 'poison';
    case 'energy':
      return 'psychic';
    case 'hook':
    case 'chain':
      return 'bone';
  }
}

const executeGrapple: AbilityExecutor = (player, def, deps) => {
  if (def.shape !== 'grapple') return;
  const yaw =
    deps.castDirX !== undefined && deps.castDirZ !== undefined
      ? Math.atan2(deps.castDirX, deps.castDirZ)
      : attackYaw(player);
  let dirX = Math.sin(yaw);
  let dirZ = Math.cos(yaw);
  const assisted = deps.aimAssist?.(player, def, dirX, dirZ);
  if (assisted) {
    dirX = assisted.dirX;
    dirZ = assisted.dirZ;
  }
  player.facing = Math.atan2(dirX, dirZ);
  const originX = player.x + dirX * 0.4;
  const originZ = player.z + dirZ * 0.4;
  const visual = deps.combatFx.spawnProjectile(
    originX,
    originZ,
    def.color,
    abilityRadius(def),
    grappleVisualStyle(def.grappleStyle),
    dirX,
    dirZ
  );
  const link = deps.combatFx.spawnGrappleLink(
    originX,
    originZ,
    originX,
    originZ,
    def.color,
    def.grappleStyle
  );
  deps.addGrapple({
    owner: player,
    def,
    phase: 'travel',
    elapsed: 0,
    phaseTime: 0,
    x: originX,
    z: originZ,
    dirX,
    dirZ,
    traveled: 0,
    anchorX: originX,
    anchorZ: originZ,
    anchorKind: null,
    target: null,
    visual,
    link,
    healToken: deps.healToken,
    hit: false,
    reelBudget: def.maxReelTime,
    arrivalApplied: false
  });
};

/** Registro de estrategias por forma de habilidad. */
export const ABILITY_EXECUTORS: Record<AbilityShape, AbilityExecutor> = {
  melee: executeMelee,
  projectile: executeProjectile,
  beam: executeBeam,
  aoe: executeAoe,
  dash: executeDash,
  self: executeSelf,
  shield: executeShield,
  grapple: executeGrapple
};
