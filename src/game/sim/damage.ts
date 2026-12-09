/**
 * Resolución de un golpe de habilidad.
 *
 * Inmunidad de tipo, sonido, slow, control, fórmula de daño, clima, escudo,
 * estadísticas, XP, KO y curación por impacto. El host aporta los avisos y las
 * reglas que ya viven en `Game`.
 */

import type { AbilityDef, BuffStat, StatusSpec } from '../abilities';
import {
  abilityHealOnHit,
  abilityHitstun,
  abilityKnockback,
  abilityPower,
  abilityStatuses
} from '../abilityRuntime';
import {
  atmosphereIncomingMultiplier,
  atmosphereMoveMultiplier,
  atmosphereShapeMultiplier,
  type AtmosphereId
} from '../atmosphere';
import type { CombatFxPort } from '../core/ports/fx';
import { isChannelingCast } from '../core/abilities/movement';
import type {
  ActiveDamageOverTimeStatus,
  ActiveSeededStatus,
  ActiveStatus,
  HealOnHitToken,
  MatchPlayerState
} from '../matchState';
import { statusPokemonType } from '../core/abilities/specs';
import { computeDamage, rollCritical, rollRandomFactor } from '../combat';
import { applyHealSelf } from '../effects';
import { typeEffectiveness, type PokemonType } from '../core/typeChart';
import { XP_REWARDS, type XpSource } from '../xp';
import { breakRegen } from './passives';
import { shieldAbsorbRatio, type ShieldHit } from './shields';

export interface DamageOptions {
  power?: number;
  control?: boolean;
  cancel?: boolean;
  hitstun?: number;
  knockback?: number | null;
  /**
   * Estado o estados del golpe. `null` los desactiva. Por defecto,
   * `target.enemy.status`.
   */
  status?: StatusSpec | readonly StatusSpec[] | null;
  healToken?: HealOnHitToken;
  impactX?: number;
  impactZ?: number;
  sourceX?: number;
  sourceZ?: number;
  /** Objetivos que ya pagaron el `+2` de la fórmula en este lanzamiento. */
  flatBonusApplied?: Set<number>;
}

export interface HitControlOptions {
  cancel: boolean;
  hitstun: number;
  knockback: number;
  /** Daño final del golpe; decide si la armadura del casteo lo absorbe. */
  damage: number;
  /** El golpe mata al objetivo; interrumpir no debe reembolsar cooldown. */
  lethal?: boolean;
  /** Estado o control duro: ignora la armadura del casteo. */
  force?: boolean;
  sourceX?: number;
  sourceZ?: number;
}

export interface DamageSystemHost {
  readonly combatFx: CombatFxPort;
  readonly atmosphere: AtmosphereId;
  buffMultiplier(player: MatchPlayerState, stat: BuffStat): number;
  /** Recalcula la velocidad tras aplicar o quitar una congelación. */
  refreshSlowMultiplier(target: MatchPlayerState): void;
  /**
   * Acredita una asistencia de control al lanzador. Lo usan los estados que
   * ralentizan, como `frozen`, para que cuenten igual que el antiguo `slow`.
   */
  recordControlAssist(
    target: MatchPlayerState,
    source: MatchPlayerState
  ): void;
  activeCastArmor(target: MatchPlayerState): number;
  spawnArmorFeedback(target: MatchPlayerState, broke: boolean): void;
  interruptWithRefund(target: MatchPlayerState, lethal: boolean): void;
  applyKnockback(
    target: MatchPlayerState,
    fromX: number,
    fromZ: number,
    distance: number
  ): void;
  playImpactSound(effectiveness: number): void;
  showDamagePopup(
    target: MatchPlayerState,
    amount: number,
    critical: boolean,
    effectiveness: number,
    lethal: boolean,
    source: MatchPlayerState,
    /** Tipo del estado en un tick de daño en el tiempo; null en daño directo. */
    dotType?: PokemonType | null
  ): void;
  showHealPopup(
    target: MatchPlayerState,
    amount: number,
    source: MatchPlayerState
  ): void;
  awardCombatXp(
    attacker: MatchPlayerState,
    target: MatchPlayerState,
    appliedDamage: number,
    rawDamage: number,
    finalDamage: number
  ): void;
  awardXp(player: MatchPlayerState, source: XpSource, amount: number): void;
  vibrateOnDamage(target: MatchPlayerState, amount: number): void;
  knockOut(
    target: MatchPlayerState,
    killer: MatchPlayerState,
    abilityName: string
  ): void;
  /** Primera barrera enemiga que cruza el tramo lanzador → objetivo. */
  shieldForHit?(
    attacker: MatchPlayerState,
    target: MatchPlayerState
  ): ShieldHit | null;
  /** La barrera retiene `damage`, la fracción del golpe que absorbe. */
  absorbShieldHit?(
    hit: ShieldHit,
    attacker: MatchPlayerState,
    target: MatchPlayerState,
    damage: number
  ): void;
}

/** Intervalo por defecto entre ticks de un estado. */
const DEFAULT_STATUS_INTERVAL = 1;

/** `true` si el estado activo reparte daño por tick. */
function isDamageStatusActive(
  status: ActiveStatus
): status is ActiveDamageOverTimeStatus {
  return (
    status.kind === 'poisoned' ||
    status.kind === 'burned' ||
    status.kind === 'seeded'
  );
}

/** Intervalo efectivo de un estado que lo declare. */
function statusInterval(status: StatusSpec): number {
  if ('interval' in status && status.interval !== undefined && status.interval > 0) {
    return status.interval;
  }
  return DEFAULT_STATUS_INTERVAL;
}

/**
 * Aplica un estado al objetivo.
 *
 * Solo puede haber una instancia por `kind`: reaplicar el mismo estado
 * reemplaza la anterior. El primer tick de daño se resuelve en el siguiente
 * paso de simulación, no dentro del golpe que lo aplica.
 */
export function applyStatus(
  host: DamageSystemHost,
  target: MatchPlayerState,
  source: MatchPlayerState,
  spec: StatusSpec,
  abilityName: string,
  color: readonly [number, number, number]
): void {
  if (!target.alive || spec.duration <= 0) return;

  // La ralentización de un área no renueva su duración en cada tick: la
  // misma habilidad del mismo lanzador solo aplica una vez. Otras fuentes
  // comparten el estado y ganan si son más fuertes.
  if (spec.kind === 'frozen') {
    const existing = target.statuses.find((status) => status.kind === 'frozen');
    if (existing?.kind === 'frozen') {
      if (existing.source === source && existing.abilityName === abilityName) {
        return;
      }
      if (spec.multiplier < existing.multiplier) {
        existing.multiplier = spec.multiplier;
        existing.source = source;
        existing.abilityName = abilityName;
      }
      existing.remaining = Math.max(existing.remaining, spec.duration);
      host.refreshSlowMultiplier(target);
      host.recordControlAssist(target, source);
      return;
    }
  }

  removeStatus(target, spec.kind);
  const interval = statusInterval(spec);

  switch (spec.kind) {
    case 'poisoned':
    case 'burned': {
      if (spec.damage <= 0) return;
      target.statuses.push({
        kind: spec.kind,
        damage: spec.damage,
        interval,
        remaining: spec.duration,
        nextTick: 0,
        source,
        abilityName
      });
      break;
    }
    case 'seeded': {
      if (spec.damage <= 0) return;
      target.statuses.push({
        kind: 'seeded',
        damage: spec.damage,
        interval,
        remaining: spec.duration,
        nextTick: 0,
        healRatio: spec.healRatio,
        source,
        abilityName
      });
      break;
    }
    case 'frozen': {
      target.statuses.push({
        kind: 'frozen',
        multiplier: spec.multiplier,
        remaining: spec.duration,
        source,
        abilityName
      });
      host.refreshSlowMultiplier(target);
      host.recordControlAssist(target, source);
      break;
    }
    case 'asleep': {
      target.statuses.push({
        kind: 'asleep',
        remaining: spec.duration,
        source,
        abilityName
      });
      // Dormirse corta el casteo en curso y el dash: no puede seguir actuando.
      host.interruptWithRefund(target, false);
      target.dash = null;
      break;
    }
    case 'paralyzed': {
      target.statuses.push({
        kind: 'paralyzed',
        extraCooldown: spec.extraCooldown,
        mode: spec.mode,
        interval,
        remaining: spec.duration,
        nextTick: 0,
        source,
        abilityName
      });
      // `once` cobra al entrar; `overtime` empieza en el siguiente paso y
      // repite cada intervalo.
      if (spec.mode === 'once' && spec.extraCooldown > 0) {
        addCooldownPenalty(target, spec.extraCooldown);
      }
      break;
    }
  }
  host.combatFx.spawnBuff(target.x, target.z, color, 0.8);
}

/** Quita la instancia activa de un estado, si existe. */
export function removeStatus(
  target: MatchPlayerState,
  kind: ActiveStatus['kind']
): void {
  const index = target.statuses.findIndex((status) => status.kind === kind);
  if (index < 0) return;
  target.statuses.splice(index, 1);
}

/** Suma segundos extra a las habilidades que ya están en enfriamiento. */
function addCooldownPenalty(target: MatchPlayerState, amount: number): void {
  if (amount <= 0) return;
  for (let index = 0; index < target.cooldowns.length; index++) {
    if (target.cooldowns[index] <= 0.0001) continue;
    target.cooldowns[index] += amount;
    target.cooldownPenalties[index] =
      (target.cooldownPenalties[index] ?? 0) + amount;
  }
}

/**
 * Cura al lanzador de una semilla una fracción del daño real del tick. La
 * curación se recorta a la vida que falta y solo cuenta si el lanzador sigue
 * vivo.
 */
function healFromSeededStatus(
  host: DamageSystemHost,
  status: ActiveSeededStatus,
  damage: number
): void {
  if (status.healRatio <= 0) return;
  const source = status.source;
  if (!source.alive || source.hp >= source.maxHp) return;

  const amount = Math.round(damage * status.healRatio);
  if (amount <= 0) return;
  const healed = Math.min(amount, source.maxHp - source.hp);
  if (healed <= 0) return;

  source.hp += healed;
  source.abilityHealing += healed;
  host.showHealPopup(source, healed, source);
  host.awardXp(source, 'healing', healed * XP_REWARDS.healingPerHp);
}

/**
 * Resuelve un tick de daño en el tiempo. Es daño fijo: no aplica STAB,
 * crítico, efectividad, armadura de casteo ni hitstun. Protección sí lo
 * reduce, y cada tick corta la regeneración pasiva. Una semilla además cura
 * al lanzador.
 */
function applyDamageStatusTick(
  host: DamageSystemHost,
  target: MatchPlayerState,
  status: ActiveDamageOverTimeStatus
): void {
  if (!target.alive || target.invulnerableTimer > 0) return;

  const reduction =
    target.damageReductionTimer > 0 ? target.damageReduction : 0;
  const finalDamage = Math.max(1, Math.round(status.damage * (1 - reduction)));
  const lethal = finalDamage >= target.hp;
  const appliedDamage = Math.min(finalDamage, target.hp);

  host.showDamagePopup(
    target,
    finalDamage,
    false,
    1,
    lethal,
    status.source,
    statusPokemonType(status)
  );
  target.hp = Math.max(0, target.hp - finalDamage);
  target.damageTaken += appliedDamage;
  if (status.source.team !== target.team) {
    status.source.damageDealt += appliedDamage;
  }
  host.awardCombatXp(
    status.source,
    target,
    appliedDamage,
    status.damage,
    finalDamage
  );
  if (status.kind === 'seeded') {
    healFromSeededStatus(host, status, appliedDamage);
  }
  breakRegen(target);
  host.vibrateOnDamage(target, appliedDamage);
  if (target.hp <= 0) {
    host.knockOut(target, status.source, status.abilityName);
  }
}

/**
 * Avanza los estados activos: ticks de daño, parálisis `overtime`, duración de
 * los estados y compactado de la lista. Corre una vez por paso de simulación.
 */
export function stepStatuses(
  players: readonly MatchPlayerState[],
  dt: number,
  host: DamageSystemHost,
  isMatchOver: () => boolean
): void {
  for (const player of players) {
    if (player.statuses.length === 0) continue;
    if (!player.alive) {
      player.statuses.length = 0;
      continue;
    }

    // El array puede reemplazarse durante el recorrido: `knockOut` limpia los
    // estados de la víctima al morir. Compactamos siempre sobre el array que
    // estamos recorriendo y no sobre uno nuevo, que quedaría con huecos.
    const statuses = player.statuses;
    const hadFrozen = statuses.some((status) => status.kind === 'frozen');
    let count = 0;
    for (const status of statuses) {
      if (isMatchOver()) {
        player.statuses.length = 0;
        return;
      }

      // Los ticks vencidos se cobran antes de avanzar los temporizadores.
      if (isDamageStatusActive(status)) {
        while (status.nextTick <= 0 && status.remaining > 0) {
          status.nextTick += status.interval;
          applyDamageStatusTick(host, player, status);
          if (!player.alive || isMatchOver()) break;
        }
        status.nextTick -= dt;
      } else if (status.kind === 'paralyzed' && status.mode === 'overtime') {
        while (status.nextTick <= 0 && status.remaining > 0) {
          status.nextTick += status.interval;
          addCooldownPenalty(player, status.extraCooldown);
          if (isMatchOver()) break;
        }
        status.nextTick -= dt;
      }

      status.remaining -= dt;
      if (player.alive && status.remaining > 0) {
        statuses[count++] = status;
      }
    }
    // Si un KO reemplazó o vació la lista, no la rellenamos con huecos ni
    // resucitamos estados de una vida que acaba de terminar.
    if (!player.alive) {
      player.statuses.length = 0;
    } else if (player.statuses === statuses) {
      player.statuses.length = count;
    }
    // Una congelación que expira deja de ralentizar en el mismo paso.
    if (hadFrozen) host.refreshSlowMultiplier(player);
  }
}

/**
 * Control de un golpe que conecta: puede cancelar dash/preparación, aplicar
 * hitstun y empujar. Devuelve `true` si la armadura del casteo absorbió el golpe.
 */
function applyHitControl(
  host: DamageSystemHost,
  attacker: MatchPlayerState,
  target: MatchPlayerState,
  options: HitControlOptions
): boolean {
  const cast = target.activeCast;
  // Una canalización (movimiento bloqueado en todas las fases y armadura para
  // todo el casteo) se corta con cualquier impacto.
  const channeling = cast ? isChannelingCast(cast.def) : false;
  const armor = host.activeCastArmor(target);
  const armorActive = armor > 0;
  const wouldInterrupt = options.cancel || channeling;
  // La armadura absorbe el golpe mientras le quede pozo. Los estados, el
  // control explícito y los golpes letales pasan por encima.
  const absorbed =
    wouldInterrupt &&
    armorActive &&
    options.force !== true &&
    options.lethal !== true &&
    options.damage < armor;

  if (armorActive && wouldInterrupt) {
    if (absorbed && cast) {
      cast.armorRemaining = Math.max(0, armor - options.damage);
    }
    host.spawnArmorFeedback(target, !absorbed);
  }
  if (wouldInterrupt && !absorbed) {
    host.interruptWithRefund(target, options.lethal === true);
  }
  if (!absorbed) {
    if (options.hitstun > 0) {
      target.stunTimer = Math.max(target.stunTimer, options.hitstun);
    }
    if (options.knockback > 0) {
      host.applyKnockback(
        target,
        options.sourceX ?? attacker.x,
        options.sourceZ ?? attacker.z,
        options.knockback
      );
    }
  }
  return absorbed;
}

/** Normaliza el override de estados de un golpe a una lista. */
function normalizeStatuses(
  value: StatusSpec | readonly StatusSpec[] | null | undefined,
  fallback: readonly StatusSpec[]
): readonly StatusSpec[] {
  if (value === undefined) return fallback;
  if (value === null) return [];
  return Array.isArray(value)
    ? (value as StatusSpec[])
    : [value as StatusSpec];
}

export function applyAbilityDamage(
  host: DamageSystemHost,
  attacker: MatchPlayerState,
  target: MatchPlayerState,
  def: AbilityDef,
  options: DamageOptions = {}
): boolean {
  const power = options.power ?? abilityPower(def);
  const damaging = power > 0 && def.category !== 'status';
  const control = options.control ?? true;
  const cancel = options.cancel ?? control;
  const hitstun =
    options.hitstun ?? (control ? abilityHitstun(def) : 0);
  const knockback =
    options.knockback === undefined
      ? control
        ? abilityKnockback(def)
        : 0
      : options.knockback ?? 0;
  const statuses = normalizeStatuses(options.status, abilityStatuses(def));

  // La efectividad solo escala el daño: ningún tipo anula ya el golpe
  // completo, así que el estado y el control se aplican igual.
  const effectiveness = typeEffectiveness(def.type, target.types);
  // La barrera enemiga se comprueba antes de aplicar cualquier efecto: un
  // golpe bloqueado no daña, no controla y no aplica estados. Proyectiles y
  // haces ya se detienen físicamente contra ella en su propio sistema, y las
  // áreas circulares no son direccionales: solo los conos usan la línea
  // lanzador → objetivo.
  const shieldedShape =
    def.shape !== 'projectile' &&
    def.shape !== 'beam' &&
    (def.shape !== 'aoe' || def.area.kind === 'cone');
  const shieldHit = shieldedShape
    ? host.shieldForHit?.(attacker, target) ?? null
    : null;

  // Una habilidad de estado no resta vida, pero su impacto cuenta como golpe:
  // cancela dash y preparación igual que una dañina.
  if (!damaging) {
    if (shieldHit) {
      host.absorbShieldHit?.(shieldHit, attacker, target, 0);
      return false;
    }
    // El impacto suena para cualquier golpe válido, también los de estado.
    host.playImpactSound(effectiveness);
    applyHitControl(host, attacker, target, {
      cancel,
      hitstun,
      knockback,
      damage: 0,
      force: true,
      sourceX: options.sourceX,
      sourceZ: options.sourceZ
    });
    if (target.alive) {
      for (const status of statuses) {
        applyStatus(host, target, attacker, status, def.name, def.color);
      }
    }
    return false;
  }

  // El `+2` de la fórmula es por golpe; en áreas persistentes el primero que
  // alcanza a cada objetivo lo paga y los siguientes lo desactivan.
  let flatBonus = 2;
  if (options.flatBonusApplied) {
    const alreadyApplied = options.flatBonusApplied.has(target.slot);
    if (!alreadyApplied) options.flatBonusApplied.add(target.slot);
    flatBonus = alreadyApplied ? 0 : 2;
  }

  const critical = rollCritical();
  const category = def.category === 'physical' ? 'physical' : 'special';
  const physical = category === 'physical';
  const result = computeDamage({
    moveType: def.type,
    category,
    power,
    attacker: attacker.combat,
    defender: target.combat,
    attackerTypes: attacker.types,
    defenderTypes: target.types,
    attackMultiplier: host.buffMultiplier(
      attacker,
      physical ? 'attack' : 'spAttack'
    ),
    defenseMultiplier: host.buffMultiplier(
      target,
      physical ? 'defense' : 'spDefense'
    ),
    flatBonus,
    critical,
    randomFactor: rollRandomFactor()
  });

  const reduction =
    target.damageReductionTimer > 0 ? target.damageReduction : 0;
  const weatherMultiplier =
    atmosphereMoveMultiplier(host.atmosphere, def.type) *
    atmosphereShapeMultiplier(host.atmosphere, def.shape) *
    atmosphereIncomingMultiplier(host.atmosphere, target.types);
  let finalDamage = Math.max(
    1,
    Math.round(result.damage * (1 - reduction) * weatherMultiplier)
  );
  // La barrera retiene la fracción `absorb` del daño real que habría recibido
  // el objetivo; el resto lo atraviesa. Con `absorb: 1` bloquea el golpe entero.
  if (shieldHit) {
    const absorbed = Math.round(
      finalDamage * shieldAbsorbRatio(shieldHit.shield)
    );
    host.absorbShieldHit?.(shieldHit, attacker, target, absorbed);
    finalDamage -= absorbed;
    if (finalDamage <= 0) return false;
  }
  const lethal = finalDamage >= target.hp;
  host.playImpactSound(effectiveness);
  host.combatFx.spawnImpact(
    options.impactX ?? target.x,
    options.impactZ ?? target.z,
    def.color,
    result.effectiveness,
    def.impact
  );
  host.showDamagePopup(
    target,
    finalDamage,
    result.critical,
    result.effectiveness,
    lethal,
    attacker
  );

  // El control puede venir del `control` estándar o de los ajustes propios del
  // callback de un área.
  const absorbed = applyHitControl(host, attacker, target, {
    cancel,
    hitstun,
    knockback,
    damage: finalDamage,
    lethal,
    sourceX: options.sourceX,
    sourceZ: options.sourceZ
  });

  // Un golpe directo despierta al objetivo antes de aplicar el estado nuevo.
  removeStatus(target, 'asleep');

  // Solo cuenta el daño que descuenta vida real.
  const appliedDamage = Math.min(finalDamage, target.hp);
  target.hp = Math.max(0, target.hp - finalDamage);
  target.damageTaken += appliedDamage;
  if (attacker.team !== target.team) attacker.damageDealt += appliedDamage;
  host.awardCombatXp(
    attacker,
    target,
    appliedDamage,
    result.damage,
    finalDamage
  );
  breakRegen(target);
  // Un golpe absorbido por la armadura no debe reproducir el flinch.
  if (!absorbed) {
    target.hurtTimer = Math.max(target.hurtTimer, control ? 0.35 : 0.2);
  }
  host.vibrateOnDamage(target, appliedDamage);
  if (target.hp <= 0) host.knockOut(target, attacker, def.name);

  // El estado se aplica después del golpe: un objetivo que muere no lo recibe.
  if (target.alive) {
    for (const status of statuses) {
      applyStatus(host, target, attacker, status, def.name, def.color);
    }
  }

  // `healOnHit` se resuelve aquí, en el único punto donde un golpe resta vida.
  if (abilityHealOnHit(def) && options.healToken && !options.healToken.healed) {
    options.healToken.healed = true;
    applyHealSelf(attacker, def, host.combatFx, (healed, amount) => {
      host.showHealPopup(healed, amount, attacker);
      host.awardXp(healed, 'healing', amount * XP_REWARDS.healingPerHp);
    });
  }
  return true;
}
