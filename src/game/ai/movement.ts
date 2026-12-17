/**
 * Movimiento táctico de los bots.
 *
 * Mantiene el estado de navegación (ruta, rastro, lado de órbita y cesión de
 * paso) y decide la dirección de avance. No conoce la toma de decisiones, el
 * combate ni la percepción: el controlador le entrega esos datos y las
 * operaciones que dependen de esas capas mediante `BotMovementContext`.
 */

import type { BotNavGrid, NavHazard, NavPoint } from '../botNav';
import { segmentBlockedByColliders } from '../combat';
import { CONFIG } from '../config';
import type { MatchPlayerState } from '../matchState';
import { canCrossDeepWater } from '../terrainTraversal';
import type { Collider } from '../world';
import { directionTo, type Vec2 } from './math';
import type { BotTuning } from './tuning';

/** Distancia a la que dos aliados empiezan a empujarse para no solaparse. */
const ALLY_SEPARATION_RADIUS = 1.15;
/** Distancia a la que un aliado en frente empieza a desviar el rumbo. */
const ALLY_AVOID_RADIUS = 1.7;
/** Fuerza del desvío lateral al rodear a un aliado. */
const ALLY_AVOID_STRENGTH = 1.1;
/** Distancia a la que el bot con menos prioridad cede el paso de frente. */
const ALLY_YIELD_RADIUS = 1.25;
/** Tiempo que se mantiene la cesión aunque el aliado se aleje un poco. */
const ALLY_YIELD_HOLD = 0.6;
/** Distancia a la que se deja de ceder el paso. */
const ALLY_YIELD_RELEASE = 2.6;
/** Distancia que se retrocede por el rastro para salir de un bloqueo. */
const BACK_OFF_DISTANCE = 1.6;

/**
 * Desvío lateral máximo para reutilizar una comprobación de línea recta. Al
 * avanzar por una recta ya validada, el tramo que queda es un subconjunto del
 * que se comprobó; solo un desvío real invalida el resultado.
 */
const STRAIGHT_CACHE_LATERAL = 0.1;
/** Variación máxima del destino para conservar la comprobación anterior. */
const STRAIGHT_CACHE_GOAL = 0.05;

/** Estado de navegación que comparte con el controlador. */
export interface BotMovementState {
  path: NavPoint[];
  pathGoal: Vec2;
  pathTimer: number;
  orbitSide: number;
  detourSide: number;
  trail: Vec2[];
  yieldSource: MatchPlayerState | null;
  yieldUntil: number;
}

/**
 * Datos y operaciones del controlador que necesita el movimiento.
 *
 * Solo incluye lo que usan estos métodos; la decisión, el combate y la
 * percepción siguen viviendo en `BotController`.
 */
export interface BotMovementContext {
  readonly nav: BotNavGrid;
  readonly tuning: BotTuning;
  readonly slot: number;
  /** Destino actual de las decisiones (patrulla, poción, retirada...). */
  currentGoal(): Vec2;
  /** Poción que ocupa el destino, o `null` si el destino no es una poción. */
  currentPickupGoal(): Vec2 | null;
  /** El destino ya no es una poción (ruta inalcanzable durante una huida). */
  clearPickupGoal(): void;
  isRetreating(): boolean;
  isRecovering(): boolean;
  isTargetVisible(): boolean;
  now(): number;
  hazardPathBlocked(self: MatchPlayerState, point: Vec2): boolean;
  /**
   * Peligros persistentes para la ruta. Devuelve un buffer compartido: solo
   * lectura, no lo guardes ni lo modifiques.
   */
  navHazards(self: MatchPlayerState): readonly NavHazard[] | undefined;
  avoidCurrentPickupGoal(self: MatchPlayerState): void;
  abandonGoal(self: MatchPlayerState): void;
  isAllyStill(other: MatchPlayerState): boolean;
}

export class BotMovement implements BotMovementState {
  path: NavPoint[] = [];
  pathGoal: Vec2 = { x: 0, z: 0 };
  pathTimer = 0;
  orbitSide: number;
  detourSide = 1;
  readonly trail: Vec2[] = [];
  yieldSource: MatchPlayerState | null = null;
  yieldUntil = 0;

  /**
   * Última comprobación de línea recta despejada: desde qué punto se hizo y
   * hacia qué destino. Solo se reutiliza un resultado positivo mientras el bot
   * siga sobre ese mismo segmento, porque el tramo restante ya está validado.
   */
  private straightFromX = 0;
  private straightFromZ = 0;
  private straightGoalX = 0;
  private straightGoalZ = 0;
  private straightValid = false;
  /**
   * `true` si la ruta actual es parcial (búsqueda cortada por presupuesto o
   * destino inalcanzable). Al consumir su último punto no se avanza a ciegas
   * hacia el destino real: primero hay que volver a buscar ruta.
   */
  private pathPartial = false;

  private readonly ctx: BotMovementContext;

  constructor(context: BotMovementContext) {
    this.ctx = context;
    this.orbitSide = context.slot % 2 === 0 ? 1 : -1;
  }

  moveTowards(
    self: MatchPlayerState,
    goal: Vec2,
    dt: number,
    colliders?: readonly Collider[]
  ): Vec2 {
    const distance = Math.hypot(goal.x - self.x, goal.z - self.z);
    if (distance < 0.12) return { x: 0, z: 0 };
    // Si el atajo cruza un área persistente, se usa A* con coste de peligro
    // aunque la línea esté despejada.
    const directBlockedByHazard = this.ctx.hazardPathBlocked(self, goal);
    if (distance < 1.6) {
      // El último tramo hacia una poción se hace en línea recta si los
      // colliders reales lo permiten. La rejilla de navegación infla los
      // obstáculos con el radio del cuerpo y puede marcar como bloqueada la
      // celda del objeto aunque se alcance a pie; A* entonces nunca cierra la
      // distancia y el bot se queda empujando al lado hasta descartarlo.
      const pickupGoal = this.ctx.currentPickupGoal();
      const directPickup =
        pickupGoal !== null &&
        goal.x === pickupGoal.x &&
        goal.z === pickupGoal.z &&
        (colliders === undefined ||
          !segmentBlockedByColliders(
            self.x,
            self.z,
            goal.x,
            goal.z,
            colliders
          ));
      // El steering local solo vale si no hay un obstáculo entre medias. Si lo
      // hay, se rodea con la navegación: atajar en línea recta dejaría al bot
      // empujando contra un muro fino.
      if (
        !directBlockedByHazard &&
        (directPickup || this.straightClear(self, goal))
      ) {
        this.path = [];
        this.pathTimer = 0;
        this.pathPartial = false;
        return directionTo(self, goal);
      }
      return this.followPath(self, goal, dt);
    }
    if (!directBlockedByHazard && this.straightClear(self, goal)) {
      this.path = [];
      this.pathTimer = 0;
      this.pathPartial = false;
      return directionTo(self, goal);
    }
    return this.followPath(self, goal, dt);
  }

  /**
   * ¿La línea recta hasta `goal` está despejada en la rejilla?
   *
   * Recorrerla cuesta una muestra cada 0,28 u, y se consultaba en cada paso.
   * Mientras el bot avanza en recta hacia un destino fijo, el tramo que queda
   * es un subconjunto del ya validado, así que se reutiliza el resultado. Un
   * destino nuevo o un empujón lateral invalidan la caché; los peligros los
   * comprueba el llamador aparte y, si bloquean el atajo, ni se llega aquí. Un
   * resultado bloqueado no se guarda: conviene volver a probar en cuanto el bot
   * se mueva.
   */
  private straightClear(self: MatchPlayerState, goal: Vec2): boolean {
    if (
      this.straightValid &&
      Math.abs(goal.x - this.straightGoalX) <= STRAIGHT_CACHE_GOAL &&
      Math.abs(goal.z - this.straightGoalZ) <= STRAIGHT_CACHE_GOAL
    ) {
      const toGoalX = goal.x - this.straightFromX;
      const toGoalZ = goal.z - this.straightFromZ;
      const length = Math.hypot(toGoalX, toGoalZ);
      if (length > 0.001) {
        const offsetX = self.x - this.straightFromX;
        const offsetZ = self.z - this.straightFromZ;
        const along = (offsetX * toGoalX + offsetZ * toGoalZ) / length;
        const lateral =
          Math.abs(offsetX * toGoalZ - offsetZ * toGoalX) / length;
        if (along >= 0 && along <= length && lateral <= STRAIGHT_CACHE_LATERAL) {
          return true;
        }
      }
    }

    const clear = this.ctx.nav.lineClear(
      self.x,
      self.z,
      goal.x,
      goal.z,
      undefined,
      self.team,
      canCrossDeepWater(self.types)
    );
    this.straightValid = clear;
    if (clear) {
      this.straightFromX = self.x;
      this.straightFromZ = self.z;
      this.straightGoalX = goal.x;
      this.straightGoalZ = goal.z;
    }
    return clear;
  }

  private followPath(self: MatchPlayerState, goal: Vec2, dt: number): Vec2 {
    this.pathTimer += dt;
    const goalMoved = Math.hypot(goal.x - this.pathGoal.x, goal.z - this.pathGoal.z);
    const needsPath =
      goalMoved > 1.2 || this.pathTimer > this.ctx.tuning.pathInterval;
    if (needsPath) {
      const result = this.ctx.nav.findPath(self.x, self.z, goal.x, goal.z, {
        types: self.types,
        preferConcealment: this.ctx.isRetreating() || this.ctx.isRecovering(),
        hazards: this.ctx.navHazards(self),
        team: self.team
      });
      this.path = result.points;
      this.pathGoal = { ...goal };
      this.pathTimer = 0;
      this.pathPartial = result.status !== 'ok';
      if (result.status === 'unreachable') {
        if (this.ctx.isRetreating()) {
          // En plena huida no se cambia a patrulla: si el destino era una
          // poción inalcanzable, se descarta, y se sigue la ruta parcial.
          if (this.ctx.currentPickupGoal() !== null) {
            this.ctx.avoidCurrentPickupGoal(self);
            this.ctx.clearPickupGoal();
          }
        } else {
          // Destino inalcanzable: se descarta la poción si era el objetivo, se
          // libera su reclamación y se vuelve a patrullar en vez de empujar
          // contra la pared hasta el siguiente recálculo.
          this.ctx.abandonGoal(self);
          this.pathTimer = this.ctx.tuning.pathInterval;
          return directionTo(self, this.ctx.currentGoal());
        }
      }
      if (this.path.length === 0) {
        // Sin puntos que seguir no se avanza en línea recta: `moveTowards` ya
        // comprobó que la recta hasta el destino no está despejada. Se espera
        // al siguiente intento en vez de empujar contra el muro.
        return { x: 0, z: 0 };
      }
    } else if (this.path.length === 0) {
      // Ruta vacía hasta el próximo recálculo: no hay una recta válida que
      // seguir, así que detenerse es mejor que caminar a ciegas hacia el muro.
      return { x: 0, z: 0 };
    }

    while (this.path.length > 0) {
      const waypoint = this.path[0];
      if (Math.hypot(waypoint.x - self.x, waypoint.z - self.z) > 0.55) break;
      this.path.shift();
    }

    if (this.path.length === 0) {
      if (this.pathPartial) {
        // La ruta parcial terminó antes de llegar al destino: no se sigue a
        // ciegas hacia él; se espera a la próxima búsqueda.
        return { x: 0, z: 0 };
      }
      const cell = this.ctx.nav.worldToCell(goal.x, goal.z);
      const goalWalkable = this.ctx.nav.isWalkable(
        cell.row,
        cell.col,
        self.team,
        canCrossDeepWater(self.types)
      );
      if (!goalWalkable) {
        // El destino estaba dentro de una celda bloqueada (por ejemplo, una
        // posición recordada dentro de un santuario rival o el fondo de una
        // bolsa sin salida). A* llegó a la celda transitable más cercana; no
        // hay que seguir empujando hacia el destino real.
        if (this.ctx.isRetreating()) {
          if (this.ctx.currentPickupGoal() !== null) {
            this.ctx.avoidCurrentPickupGoal(self);
            this.ctx.clearPickupGoal();
          }
          return { x: 0, z: 0 };
        }
        this.ctx.abandonGoal(self);
        this.pathTimer = this.ctx.tuning.pathInterval;
        return directionTo(self, this.ctx.currentGoal());
      }
      return directionTo(self, goal);
    }
    return directionTo(self, this.path[0]);
  }

  /**
   * Evita que los aliados se bloqueen entre ellos. Hay tres capas:
   * 1. Empuje radial para no solaparse.
   * 2. Desvío lateral hacia el lado libre cuando un aliado va delante.
   * 3. Cesión de paso si van de frente: el bot con la plaza más alta retrocede
   *    hasta que el otro pase. Sin esto, la colisión física los deja apoyados
   *    el uno contra el otro sin que ninguno pueda avanzar.
   */
  addSeparation(
    self: MatchPlayerState,
    players: readonly MatchPlayerState[],
    direction: Vec2,
    colliders?: readonly Collider[]
  ): Vec2 {
    let x = direction.x;
    let z = direction.z;
    const length = Math.hypot(x, z);
    if (length < 0.0001) return { x, z };
    const dirX = x / length;
    const dirZ = z / length;

    let yieldSource: MatchPlayerState | null = null;

    for (const other of players) {
      if (other === self || !other.alive || other.team !== self.team) continue;
      const dx = self.x - other.x;
      const dz = self.z - other.z;
      const distance = Math.hypot(dx, dz);
      if (distance <= 0.001) continue;

      if (distance < ALLY_SEPARATION_RADIUS) {
        const push = (ALLY_SEPARATION_RADIUS - distance) * 0.9;
        x += (dx / distance) * push;
        z += (dz / distance) * push;
      }

      const toX = -dx;
      const toZ = -dz;
      const ahead = toX * dirX + toZ * dirZ;
      if (ahead <= 0.05 || distance > ALLY_AVOID_RADIUS) continue;

      // Choque frontal contra un aliado con prioridad: se aparta hacia atrás
      // en diagonal para abrirle el paso en vez de empujarse mutuamente. Solo
      // cuenta si el aliado se mueve de verdad: uno atascado conserva `vx`/`vz`
      // altas y, si no se comprueba el avance real, provoca una cesión infinita.
      const still = this.ctx.isAllyStill(other);
      const otherSpeed = Math.hypot(other.vx, other.vz);
      const approaching =
        !still &&
        otherSpeed > 0.2 &&
        (other.vx * dirX + other.vz * dirZ) / otherSpeed < -0.35;
      if (
        !this.ctx.isTargetVisible() &&
        approaching &&
        self.slot > other.slot &&
        distance < ALLY_YIELD_RADIUS
      ) {
        yieldSource = other;
        continue;
      }

      // Desviarse al lado contrario al que ocupa el aliado. En un choque
      // frontal exacto ambos usan su misma perpendicular relativa, que en
      // coordenadas absolutas apunta a lados opuestos, así que se cruzan.
      let perpX = -dirZ;
      let perpZ = dirX;
      const side = toX * perpX + toZ * perpZ;
      if (side > 0.12) {
        perpX = -perpX;
        perpZ = -perpZ;
      }
      const proximity = 1 - distance / ALLY_AVOID_RADIUS;
      const strength = proximity * ALLY_AVOID_STRENGTH;
      x += perpX * strength;
      z += perpZ * strength;
    }

    if (yieldSource) {
      this.yieldSource = yieldSource;
      this.yieldUntil = this.ctx.now() + ALLY_YIELD_HOLD;
    }

    const active = this.yieldSource;
    if (
      active &&
      active.alive &&
      !this.ctx.isAllyStill(active) &&
      this.ctx.now() < this.yieldUntil
    ) {
      const dx = self.x - active.x;
      const dz = self.z - active.z;
      const distance = Math.hypot(dx, dz);
      if (distance > 0.001 && distance < ALLY_YIELD_RELEASE) {
        const awayX = dx / distance;
        const awayZ = dz / distance;
        let sideX = -awayZ * this.orbitSide;
        let sideZ = awayX * this.orbitSide;
        if (!this.sideOpen(self, sideX, sideZ, colliders)) {
          sideX = -sideX;
          sideZ = -sideZ;
        }
        return { x: awayX + sideX * 0.55, z: awayZ + sideZ * 0.55 };
      }
    }

    return { x, z };
  }

  /** Dirección perpendicular libre para intentar salir de un bloqueo. */
  pickDetour(
    self: MatchPlayerState,
    desired: Vec2,
    colliders?: readonly Collider[]
  ): Vec2 {
    const length = Math.hypot(desired.x, desired.z);
    if (length < 0.0001) return { x: -this.orbitSide, z: 0 };
    const dx = desired.x / length;
    const dz = desired.z / length;
    const side = this.detourSide;
    const first = { x: -dz * side, z: dx * side };
    const second = { x: dz * side, z: -dx * side };
    if (this.sideOpen(self, first.x, first.z, colliders)) return first;
    if (this.sideOpen(self, second.x, second.z, colliders)) return second;
    return first;
  }

  /**
   * Dirección de paso lateral para rodear a un aliado que bloquea el camino.
   * Se elige el sentido de la tangente que más acerca al destino y se añade un
   * poco de separación para no rozar el cuerpo. A diferencia del desvío normal,
   * este vector se mantiene fijo durante `ALLY_DETOUR_SECONDS`: si se recalcula
   * cada frame, el bot gira en círculo alrededor del aliado en vez de pasarlo.
   */
  allySideStep(
    self: MatchPlayerState,
    ally: MatchPlayerState,
    goal: Vec2,
    colliders?: readonly Collider[]
  ): Vec2 {
    const toX = ally.x - self.x;
    const toZ = ally.z - self.z;
    const distance = Math.hypot(toX, toZ);
    if (distance < 0.001) return { x: -this.detourSide, z: 0 };
    const nx = toX / distance;
    const nz = toZ / distance;
    let sideX = -nz;
    let sideZ = nx;
    const goalX = goal.x - self.x;
    const goalZ = goal.z - self.z;
    const towardGoal = sideX * goalX + sideZ * goalZ;
    if (Math.abs(towardGoal) < 0.05) {
      if (this.detourSide < 0) {
        sideX = -sideX;
        sideZ = -sideZ;
      }
    } else if (towardGoal < 0) {
      sideX = -sideX;
      sideZ = -sideZ;
    }
    // 90 % tangente + 45 % alejándose del aliado: pasa de largo sin quedar
    // pegado a su cuerpo.
    const x = sideX * 0.9 - nx * 0.45;
    const z = sideZ * 0.9 - nz * 0.45;
    const length = Math.hypot(x, z) || 1;
    const step = { x: x / length, z: z / length };
    // Si ese lado da contra una pared, se prueba el contrario.
    if (!this.sideOpen(self, step.x, step.z, colliders)) {
      return { x: -step.x, z: -step.z };
    }
    return step;
  }

  /** Olvida la comprobación de línea recta (muerte, respawn o teletransporte). */
  invalidateStraightLine(): void {
    this.straightValid = false;
  }

  /** ¿Hay sitio transitable para desplazarse un poco en esta dirección? */
  private sideOpen(
    self: MatchPlayerState,
    x: number,
    z: number,
    colliders?: readonly Collider[]
  ): boolean {
    const length = Math.hypot(x, z);
    if (length < 0.0001) return false;
    const dx = x / length;
    const dz = z / length;
    if (colliders) {
      // La rejilla infla los obstáculos y marca como bloqueada la celda en la
      // que queda el cuerpo pegado a un separador; el comprobante físico
      // permite detectar el movimiento tangente a la pared sin dar por bueno
      // empujarla de frente.
      const padding = Math.max(0.05, CONFIG.player.radius - 0.06);
      return !segmentBlockedByColliders(
        self.x,
        self.z,
        self.x + dx * 1.4,
        self.z + dz * 1.4,
        colliders,
        padding
      );
    }
    return this.ctx.nav.lineClear(
      self.x,
      self.z,
      self.x + dx * 1.4,
      self.z + dz * 1.4,
      undefined,
      self.team,
      canCrossDeepWater(self.types)
    );
  }

  /**
   * Punto del rastro reciente a unos 1,6 unidades por detrás. Retroceder por
   * el camino ya recorrido es la salida más fiable cuando dos aliados se
   * encuentran de frente en un paso estrecho.
   */
  trailBackOff(self: MatchPlayerState): Vec2 {
    let previousX = self.x;
    let previousZ = self.z;
    let travelled = 0;
    for (let index = this.trail.length - 1; index >= 0; index--) {
      const point = this.trail[index];
      travelled += Math.hypot(point.x - previousX, point.z - previousZ);
      previousX = point.x;
      previousZ = point.z;
      if (travelled >= BACK_OFF_DISTANCE) {
        return { x: point.x, z: point.z };
      }
    }
    const away = directionTo(this.ctx.currentGoal(), { x: self.x, z: self.z });
    return {
      x: self.x + away.x * BACK_OFF_DISTANCE,
      z: self.z + away.z * BACK_OFF_DISTANCE
    };
  }
}
