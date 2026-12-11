import {
  memo,
  useCallback,
  useMemo,
  useSyncExternalStore,
  type CSSProperties
} from 'react';
import type { BuffStat } from '../game/abilities';
import type { AtmosphereState } from '../game/atmosphere';
import { ASSIST_KIND_LABELS } from '../game/core/match/assists';
import {
  TEAM_INFO,
  computeSplitLayout,
  splitRectToStyle,
  type KillFeedEntry,
  type LobbyPlayer,
  type PlayerMatchStats,
  type SplitRect
} from '../game/multiplayer';
import { GAME_MODE_INFO, type GameModeId } from '../game/modes';
import type { PokemonEntry, PokemonManifest } from '../game/types';
import type { Team } from '../game/terrain';
import { CONCEALMENT_REASON_LABEL } from '../game/vision';
import { XP_SOURCE_LABELS, type XpFeedEntry } from '../game/xp';
import { PokemonPortrait } from './PokemonPortrait';
import { TypeBadge } from './TypeBadge';
import { TYPE_COLORS, TYPE_LABELS, TYPE_SHORT_LABELS, typeStyle } from './typeInfo';
import type { MatchStatsStore } from './matchStatsStore';

interface MatchHudProps {
  manifest: PokemonManifest;
  players: LobbyPlayer[];
  statsStore: MatchStatsStore;
  teams: Team[];
  modeId: GameModeId;
  scoreTarget: number | null;
  timeLimitSeconds: number;
  /** Clima sorteado para esta partida, si ya ha empezado. */
  atmosphere: AtmosphereState | null;
  onPause: () => void;
}

const splitPause =
  'pointer-events-auto fixed top-14 left-1/2 z-7 inline-flex -translate-x-1/2 animate-fade-in cursor-pointer items-center justify-center gap-2 rounded-xl border border-line-strong bg-night-850/80 px-[13px] py-1.75 text-12.16 font-[650] text-ink backdrop-blur-sm transition-colors duration-[120ms] ease-out hover:bg-white/10';

/** Color del porcentaje de ocultación: verde si el tipo ayuda, rojo si delata. */
function concealmentClassFor(stats: PlayerMatchStats | undefined): string {
  if (!stats || stats.concealment <= 0) return '';
  if (stats.concealmentReason === 'hostile') return 'text-danger-100';
  if (stats.concealmentReason === 'home' || stats.concealmentReason === 'comfortable') {
    return 'text-accent-soft';
  }
  return '';
}

/**
 * Tramo de vida que separa cada muesca de la barra, en PV. Las barras se
 * dividen en escalones como la de LoL para leer de un vistazo cuántos tramos
 * quedan.
 */
const HP_STEP = 25;

/** Degradado vertical de la barra de vida: verde (100%) a amarillo y rojo (0%). */
function hpGradientFor(pct: number): string {
  const clamped = Math.max(0, Math.min(100, pct));
  const hue = (clamped * 1.2).toFixed(1);
  return (
    `linear-gradient(90deg, rgb(255 255 255 / 0.10) 0%, transparent 9%, ` +
    `transparent 91%, rgb(0 0 0 / 0.20) 100%), ` +
    `linear-gradient(180deg, hsl(${hue} 90% 64%) 0%, hsl(${hue} 82% 50%) 45%, ` +
    `hsl(${hue} 72% 35%) 100%)`
  );
}

/** Líneas de escalón cada `HP_STEP` PV sobre el ancho total de la barra. */
function hpTicksFor(maxHp: number): string {
  const stepPct = Math.max(6, Math.min(50, (HP_STEP / Math.max(1, maxHp)) * 100));
  return (
    `repeating-linear-gradient(to right, transparent 0 calc(${stepPct}% - 1.5px), ` +
    `rgb(0 0 0 / 0.5) calc(${stepPct}% - 1.5px), rgb(0 0 0 / 0.5) ${stepPct}%)`
  );
}

const COUNT_FORMAT = new Intl.NumberFormat('es-ES');

/** Formatea contadores grandes con separador de miles. */
function formatCount(value: number): string {
  return COUNT_FORMAT.format(Math.round(value));
}

/** Cantidad de XP: entera si es grande y con decimales si es un goteo. */
function formatXpAmount(value: number): string {
  if (value >= 10) return formatCount(value);
  return value.toFixed(value >= 1 ? 1 : 2).replace('.', ',');
}

/** Reloj de partida en formato m:ss. */
function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds)) return '∞';
  const total = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

/** Tooltip del nivel: rango, progreso y desglose de XP por fuente. */
function xpTitleFor(stats: PlayerMatchStats | undefined): string | undefined {
  if (!stats) return undefined;
  const breakdown = (
    Object.keys(stats.xpBreakdown) as (keyof PlayerMatchStats['xpBreakdown'])[]
  )
    .filter((source) => stats.xpBreakdown[source] >= 0.5)
    .map(
      (source) =>
        `${XP_SOURCE_LABELS[source]}: ${formatCount(stats.xpBreakdown[source])}`
    )
    .join(' · ');
  return (
    `${stats.rank} · Nivel ${stats.level}/10 · ${formatCount(stats.xp)} XP` +
    (stats.xpToNext > 0
      ? ` · ${formatCount(stats.xpToNext - stats.xpIntoLevel)} XP para el siguiente`
      : ' · Nivel máximo') +
    (breakdown ? ` · ${breakdown}` : '')
  );
}

/** Etiquetas cortas de las estadísticas que pueden llevar buff. */
const BUFF_LABEL: Record<BuffStat, string> = {
  speed: 'VEL',
  attack: 'ATQ',
  defense: 'DEF',
  spAttack: 'ATQ.ESP',
  spDefense: 'DEF.ESP'
};

/** Nombre corto de cada estado para el HUD. */
const STATUS_LABEL: Record<string, string> = {
  poisoned: 'VENENO',
  burned: 'QUEMA',
  seeded: 'SEMILLA',
  frozen: 'CONGELADO',
  asleep: 'DORMIDO',
  paralyzed: 'PARALIZADO'
};

/** Color de cada estado, reutilizando la paleta de tipos. */
const STATUS_COLOR: Record<string, string> = {
  poisoned: TYPE_COLORS.Poison,
  burned: TYPE_COLORS.Fire,
  seeded: TYPE_COLORS.Grass,
  frozen: TYPE_COLORS.Ice,
  asleep: TYPE_COLORS.Psychic,
  paralyzed: TYPE_COLORS.Electric
};

const EMPTY_FEED: readonly KillFeedEntry[] = [];
const EMPTY_XP_FEED: readonly XpFeedEntry[] = [];

/**
 * Escala de presentación de la feed de XP. La XP real del motor no cambia;
 * solo las cantidades que aparecen en el HUD se muestran ×100.
 */
const XP_FEED_DISPLAY_SCALE = 100;

/**
 * Feed de KOs de una vista. Cada jugador recibe la misma lista global de la
 * partida, pero la pinta dentro de su propio viewport para no compartir un
 * único panel entre todas las cámaras del splitscreen.
 */
const KillFeed = memo(function KillFeed({
  entries,
  compact,
  pokemonNames,
  ownSlot
}: {
  entries: readonly KillFeedEntry[];
  compact: boolean;
  pokemonNames: ReadonlyMap<string, string>;
  /** Plaza del jugador de esta vista: su nombre se pinta en blanco. */
  ownSlot: number;
}) {
  const visible = entries.slice(0, 4);
  if (visible.length === 0) return null;

  return (
    <ol
      className={`pointer-events-none absolute right-2 top-1/4 z-10 flex max-w-[72%] flex-col items-end gap-1.5`}
      aria-label="Últimos KOs"
    >
      {visible.map((entry) => {
        const killerColor = TEAM_INFO[entry.killerTeam].color;
        const victimColor = TEAM_INFO[entry.victimTeam].color;
        const killerPokemon =
          pokemonNames.get(entry.killerPokemonId) ?? entry.killerPokemonId;
        const victimPokemon =
          pokemonNames.get(entry.victimPokemonId) ?? entry.victimPokemonId;
        const killerIsOwn = entry.killerSlot === ownSlot;
        const victimIsOwn = entry.victimSlot === ownSlot;
        const ownAssist = entry.assists.some(
          (assist) => assist.slot === ownSlot
        );
        const assistTitle =
          entry.assists.length > 0
            ? 'Asistencias: ' +
              entry.assists
                .map((assist) => {
                  const pokemon =
                    pokemonNames.get(assist.pokemonId) ??
                    assist.pokemonId;
                  const kinds = assist.kinds
                    .map((kind) => ASSIST_KIND_LABELS[kind])
                    .join(', ');
                  return `${assist.name} (${pokemon}${kinds ? `, ${kinds}` : ''})`;
                })
                .join(' · ')
            : undefined;
        return (
          <li
            key={entry.id}
            className={`flex max-w-full animate-fade-in items-center gap-2 rounded-lg border border-line bg-night-850/80 px-2.5 py-1.5 leading-none shadow-[0_6px_16px_rgb(0_0_0/0.3)] backdrop-blur-[5px] ${
              compact ? 'text-9.6' : 'text-11.2'
            }`}
            title={`${entry.killerName} (${killerPokemon}) eliminó a ${entry.victimName} (${victimPokemon}) con ${entry.abilityName}`}
          >
            <span
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: killerColor }}
            />
            <span className="min-w-0 truncate font-mono">
              <span
                className="font-semibold"
                style={{ color: killerIsOwn ? '#ffffff' : killerColor }}
              >
                {entry.killerName}
              </span>{' '}
              <span className="text-steel-450">({killerPokemon})</span>
            </span>
            {entry.assists.length > 0 && (
              <span
                className={`shrink-0 rounded-full px-1 py-px font-mono font-bold leading-none ${
                  compact ? 'text-6.4' : 'text-7.36'
                } ${
                  ownAssist
                    ? 'bg-success-deep/70 text-accent-soft'
                    : 'bg-white/10 text-steel-300'
                }`}
                title={assistTitle}
              >
                +{entry.assists.length}
              </span>
            )}
            <span className="shrink-0 font-mono text-7.36 font-bold tracking-[0.08em] text-steel-450 uppercase">
              KO
            </span>
            <span className="max-w-28 shrink-0 truncate font-mono text-9.6 text-steel-450">
              ({entry.abilityName})
            </span>
            <span
              className="size-2 shrink-0 rounded-full"
              style={{ backgroundColor: victimColor }}
            />
            <span className="min-w-0 truncate font-mono">
              <span style={{ color: victimIsOwn ? '#ffffff' : victimColor }}>
                {entry.victimName}
              </span>{' '}
              <span className="text-steel-450">({victimPokemon})</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
});

/**
 * Feed personal de XP de una vista. Muestra como máximo las tres últimas
 * ganancias del jugador, alineadas a la izquierda justo encima del panel
 * inferior. El motor solo envía bajas, multibajas, asistencias y capturas
 * del punto.
 */
const XpFeed = memo(function XpFeed({
  entries,
  compact
}: {
  entries: readonly XpFeedEntry[];
  compact: boolean;
}) {
  // Igual que el feed de KOs, pero con tres huecos en vez de cuatro.
  const visible = entries.slice(0, 3);
  if (visible.length === 0) return null;

  return (
    <ol
      className="absolute bottom-full left-1/2 mb-1 flex max-w-[72%] -translate-x-1/2 flex-col items-center gap-1"
      aria-label="Últimas ganancias de experiencia"
    >
      {visible.map((entry) => {
        const amount = formatXpAmount(entry.amount * XP_FEED_DISPLAY_SCALE);
        return (
          <li
            key={entry.id}
            className={`flex items-center gap-1.5 rounded-lg border border-line bg-night-850/80 px-2.5 py-1 leading-none shadow-[0_6px_16px_rgb(0_0_0/0.3)] backdrop-blur-[5px] animate-fade-in ${
              compact ? 'text-9.6' : 'text-11.2'
            }`}
            title={`${XP_SOURCE_LABELS[entry.source]} · ${amount} XP`}
          >
            <span className="font-mono font-bold tabular-nums text-(--team)">
              +{amount} XP
            </span>
            <span className="truncate font-mono tracking-[0.04em] text-steel-300 uppercase">
              {XP_SOURCE_LABELS[entry.source]}
            </span>
          </li>
        );
      })}
    </ol>
  );
});

/**
 * Identidad de una vista: nivel, retrato y nombre. Es estable durante toda la
 * partida, así que se memoriza para que los ticks del HUD no vuelvan a reconciliar
 * esta rama cuando solo cambian vida, cooldowns o velocidad.
 */
const PlayerIdentity = memo(function PlayerIdentity({
  name,
  entry,
  level,
  xpTitle,
  compact
}: {
  name: string;
  entry: PokemonEntry | undefined;
  level: number;
  xpTitle: string | undefined;
  compact: boolean;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span
        className={`grid shrink-0 place-items-center rounded-md bg-(--team) px-1 font-display font-extrabold leading-none text-ink-dark-strong ${
          compact ? 'h-5 min-w-7 text-8.32' : 'h-6 min-w-8 text-9.6'
        }`}
        title={xpTitle}
      >
        NV {level}
      </span>
      {entry && (
        <PokemonPortrait entry={entry} height={compact ? 22 : 28} />
      )}
      <span className="flex flex-col leading-[1.05]">
        <strong className="font-mono text-9.92 tracking-[0.08em] uppercase">
          {name}
        </strong>
        <span
          className={`flex items-center gap-1 text-steel-250 ${
            compact ? 'text-9.6' : 'text-10.88'
          }`}
        >
          {entry?.name ?? '—'}
        </span>
      </span>
    </div>
  );
});

/** KOs, daño y curación de una vista; solo cambia con eventos de combate. */
const CombatRow = memo(function CombatRow({
  kills,
  deaths,
  assists,
  damageDealt,
  abilityHealing,
  pickupHealing,
  invulnerable,
  compact,
  title
}: {
  kills: number;
  deaths: number;
  assists: number;
  damageDealt: number;
  abilityHealing: number;
  pickupHealing: number;
  invulnerable: boolean;
  compact: boolean;
  title: string | undefined;
}) {
  return (
    <div
      className={`ml-auto flex items-center whitespace-nowrap font-mono tabular-nums ${
        compact ? 'gap-1.5 text-8' : 'gap-2 text-8.8'
      }`}
      title={title}
    >
      <span className="text-steel-650">
        K{kills} D{deaths} A{assists}
      </span>
      {!compact && (
        <span className="text-steel-500">DÑO {formatCount(damageDealt)}</span>
      )}
      {!compact && (
        <span className="text-success">
          CUR HAB {formatCount(abilityHealing)}
        </span>
      )}
      {!compact && (
        <span className="text-success">CUR OBJ {formatCount(pickupHealing)}</span>
      )}
      {invulnerable && (
        <span className="rounded bg-white/10 px-1 text-7.36 tracking-[0.06em] text-steel-150">
          INV
        </span>
      )}
    </div>
  );
});

interface PlayerHudProps {
  player: LobbyPlayer;
  stats: PlayerMatchStats | undefined;
  entry: PokemonEntry | undefined;
  rect: SplitRect;
  index: number;
  compact: boolean;
  pokemonNames: ReadonlyMap<string, string>;
}

function sameBuffs(
  a: PlayerMatchStats['buffs'],
  b: PlayerMatchStats['buffs']
): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i].stat !== b[i].stat) return false;
    if (a[i].multiplier !== b[i].multiplier) return false;
    if (Math.round(a[i].remaining * 10) !== Math.round(b[i].remaining * 10)) {
      return false;
    }
  }
  return true;
}

function sameSlows(
  a: PlayerMatchStats['slows'],
  b: PlayerMatchStats['slows']
): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i].multiplier !== b[i].multiplier) return false;
    if (Math.round(a[i].remaining * 10) !== Math.round(b[i].remaining * 10)) {
      return false;
    }
  }
  return true;
}

function sameStatuses(
  a: PlayerMatchStats['statuses'],
  b: PlayerMatchStats['statuses']
): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i].kind !== b[i].kind) return false;
    if (a[i].damage !== b[i].damage) return false;
    if (a[i].interval !== b[i].interval) return false;
    if (a[i].multiplier !== b[i].multiplier) return false;
    if (Math.round(a[i].remaining * 10) !== Math.round(b[i].remaining * 10)) {
      return false;
    }
  }
  return true;
}

function sameAbilities(
  a: PlayerMatchStats['abilities'],
  b: PlayerMatchStats['abilities']
): boolean {
  if (a === b) return true;
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    const x = a[i];
    const y = b[i];
    if (
      x.slot !== y.slot ||
      x.id !== y.id ||
      x.name !== y.name ||
      x.type !== y.type ||
      x.category !== y.category ||
      x.duration !== y.duration ||
      x.charges !== y.charges ||
      x.maxCharges !== y.maxCharges ||
      Math.round(x.cooldown * 10) !== Math.round(y.cooldown * 10)
    ) {
      return false;
    }
  }
  return true;
}

function sameCommon(
  a: PlayerMatchStats['commonAbility'],
  b: PlayerMatchStats['commonAbility']
): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  const sameReadyIn =
    a.readyIn === null || b.readyIn === null
      ? a.readyIn === b.readyIn
      : Math.round(a.readyIn * 10) === Math.round(b.readyIn * 10);
  return (
    a.id === b.id &&
    a.name === b.name &&
    a.short === b.short &&
    a.passive === b.passive &&
    a.duration === b.duration &&
    a.charges === b.charges &&
    a.maxCharges === b.maxCharges &&
    a.active === b.active &&
    a.hidden === b.hidden &&
    a.description === b.description &&
    Math.round(a.cooldown * 10) === Math.round(b.cooldown * 10) &&
    sameReadyIn
  );
}

function sameEvolution(
  a: PlayerMatchStats['evolution'],
  b: PlayerMatchStats['evolution']
): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return (
    a.targetId === b.targetId &&
    a.minLevel === b.minLevel &&
    a.level === b.level &&
    a.levelMet === b.levelMet &&
    a.hidden === b.hidden &&
    a.ready === b.ready
  );
}

function sameXpBreakdown(
  a: PlayerMatchStats['xpBreakdown'],
  b: PlayerMatchStats['xpBreakdown']
): boolean {
  if (a === b) return true;
  const aKeys = Object.keys(a) as (keyof PlayerMatchStats['xpBreakdown'])[];
  const bKeys = Object.keys(b);
  if (aKeys.length !== bKeys.length) return false;
  for (const key of aKeys) {
    if (a[key] !== b[key]) return false;
  }
  return true;
}

/**
 * Campos que el panel pinta de verdad. Se ignoran los volátiles que el HUD no
 * usa (fps, yaw, row, direction, facing, x, z, animation): así una vista no se
 * re-renderiza cuando solo cambia telemetría invisible.
 */
function sameVisibleStats(a: PlayerMatchStats, b: PlayerMatchStats): boolean {
  return (
    a.hp === b.hp &&
    a.maxHp === b.maxHp &&
    a.alive === b.alive &&
    Math.ceil(a.respawnIn) === Math.ceil(b.respawnIn) &&
    a.invulnerable === b.invulnerable &&
    a.kills === b.kills &&
    a.deaths === b.deaths &&
    a.assists === b.assists &&
    a.damageDealt === b.damageDealt &&
    a.damageTaken === b.damageTaken &&
    a.abilityHealing === b.abilityHealing &&
    a.pickupHealing === b.pickupHealing &&
    a.level === b.level &&
    a.xp === b.xp &&
    a.rank === b.rank &&
    a.xpIntoLevel === b.xpIntoLevel &&
    a.xpToNext === b.xpToNext &&
    a.xpProgress === b.xpProgress &&
    a.visionRange === b.visionRange &&
    a.detectionRange === b.detectionRange &&
    a.concealment === b.concealment &&
    a.concealmentBase === b.concealmentBase &&
    a.concealmentMultiplier === b.concealmentMultiplier &&
    a.concealmentReason === b.concealmentReason &&
    a.enemiesSeeing === b.enemiesSeeing &&
    a.discovered === b.discovered &&
    a.terrainType === b.terrainType &&
    a.terrainName === b.terrainName &&
    a.terrainSpeedMultiplier === b.terrainSpeedMultiplier &&
    Math.round(a.speed * 10) === Math.round(b.speed * 10) &&
    a.gamepad === b.gamepad &&
    a.shieldActive === b.shieldActive &&
    a.armorRemaining === b.armorRemaining &&
    a.armorMax === b.armorMax &&
    a.feed === b.feed &&
    a.xpFeed === b.xpFeed &&
    sameBuffs(a.buffs, b.buffs) &&
    sameSlows(a.slows, b.slows) &&
    sameStatuses(a.statuses, b.statuses) &&
    sameAbilities(a.abilities, b.abilities) &&
    sameCommon(a.commonAbility, b.commonAbility) &&
    sameEvolution(a.evolution, b.evolution) &&
    sameXpBreakdown(a.xpBreakdown, b.xpBreakdown)
  );
}

function samePlayerHud(prev: PlayerHudProps, next: PlayerHudProps): boolean {
  if (prev.player !== next.player) return false;
  if (prev.entry !== next.entry) return false;
  if (prev.rect !== next.rect) return false;
  if (prev.index !== next.index) return false;
  if (prev.compact !== next.compact) return false;
  if (prev.pokemonNames !== next.pokemonNames) return false;
  if (prev.stats === next.stats) return true;
  if (!prev.stats || !next.stats) return false;
  return sameVisibleStats(prev.stats, next.stats);
}

/**
 * Panel de una vista. El límite memorizado evita reconciliar todo el HUD cuando
 * la única diferencia con el tick anterior son campos que no se pintan.
 */
const PlayerHud = memo(function PlayerHud({
  player,
  stats: playerStats,
  entry,
  rect,
  index,
  compact,
  pokemonNames
}: PlayerHudProps) {
  const info = TEAM_INFO[player.team];
  const common = playerStats?.commonAbility ?? null;
  const hpPct = playerStats
    ? Math.max(0, Math.min(100, (playerStats.hp / Math.max(1, playerStats.maxHp)) * 100))
    : 0;
  const isDead = playerStats ? !playerStats.alive : false;
  const isAsleep =
    playerStats?.statuses.some((status) => status.kind === 'asleep') ?? false;
  const armorRemaining = playerStats?.armorRemaining ?? 0;
  const armorMax = playerStats?.armorMax ?? 0;
  const armorPct = playerStats
    ? Math.max(
        0,
        Math.min(
          100,
          (armorRemaining / Math.max(1, playerStats.maxHp)) * 100
        )
      )
    : 0;
  // La franja se alinea a la derecha con el tramo verde de la vida actual
  // y se recorta contra su borde izquierdo si la armadura restante lo
  // supera.
  const armorVisiblePct = Math.max(0, Math.min(armorPct, hpPct));
  const armorLeftPct = Math.max(0, hpPct - armorVisiblePct);
  const hpTitle = playerStats
    ? `${Math.ceil(playerStats.hp)}/${playerStats.maxHp} PV` +
      (armorRemaining > 0
        ? ` · Armadura de casteo: ${Math.ceil(armorRemaining)}/${armorMax} PV; el daño acumulado la rompe`
        : '')
    : undefined;
  const concealmentPct = playerStats ? Math.round(playerStats.concealment * 100) : 0;
  const concealmentClass = concealmentClassFor(playerStats);
  const concealmentTitle = playerStats
    ? `Visión ${playerStats.visionRange.toFixed(1)} u. ` +
      `Ocultación ${concealmentPct}% (base ${Math.round(
        playerStats.concealmentBase * 100
      )}% ×${playerStats.concealmentMultiplier.toFixed(2)}, ` +
      `${CONCEALMENT_REASON_LABEL[playerStats.concealmentReason]}). ` +
      `Con el mismo rango base, te detectan a ${playerStats.detectionRange.toFixed(1)} u.`
    : undefined;
  const combatTitle = playerStats
    ? `KOs ${playerStats.kills} · Asistencias ${playerStats.assists} · ` +
      `Muertes ${playerStats.deaths} · ` +
      `Daño hecho ${formatCount(playerStats.damageDealt)} · ` +
      `Daño recibido ${formatCount(playerStats.damageTaken)} · ` +
      `Curación con habilidades ${formatCount(playerStats.abilityHealing)} · ` +
      `Curación con objetos ${formatCount(playerStats.pickupHealing)}`
    : undefined;
  const xpTitle = xpTitleFor(playerStats);

  // Aviso de evolución: solo aparece en especies que aún pueden evolucionar.
  // El color distingue «listo» (verde), «ya tienes nivel, pero te ven» (ámbar)
  // y «aún falta nivel» (neutro). El nombre de la evolución sale del manifiesto.
  const evolution = playerStats?.evolution ?? null;
  const evolutionTarget = evolution
    ? pokemonNames.get(evolution.targetId) ?? evolution.targetId
    : null;
  const evolveKeyShort = playerStats?.gamepad ? 'L3+R3' : 'V';
  const evolveKeyLong = playerStats?.gamepad ? 'L3 + R3' : 'V';
  const evolutionText = !evolution
    ? null
    : evolution.ready
      ? compact
        ? `EVO · ${evolveKeyShort}`
        : `Evolución lista · ${evolveKeyLong}`
      : evolution.levelMet
        ? compact
          ? 'EVO: ocúltate'
          : 'Evolución: ocúltate para evolucionar'
        : compact
          ? `EVO · Nv. ${evolution.minLevel}`
          : `Evoluciona al nivel ${evolution.minLevel}`;
  const evolutionTitle =
    evolution && evolutionTarget
      ? evolution.ready
        ? `${entry?.name ?? 'Tu Pokémon'} puede evolucionar a ${evolutionTarget}: pulsa ${evolveKeyLong} mientras estás oculto.`
        : evolution.levelMet
          ? `Ya tienes el nivel ${evolution.level}: ocúltate de los rivales y pulsa ${evolveKeyLong} para evolucionar a ${evolutionTarget}.`
          : `Evoluciona a ${evolutionTarget} al alcanzar el nivel ${evolution.minLevel}. Después pulsa ${evolveKeyLong} estando oculto; ahora vas por el nivel ${evolution.level}.`
      : undefined;

  return (
    <section
      key={player.slot}
      className="absolute animate-fade-in bg-[linear-gradient(180deg,color-mix(in_srgb,var(--team)_9%,transparent),transparent_16%)] shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--team)_58%,transparent)] after:pointer-events-none after:absolute after:inset-0 after:shadow-[inset_0_0_26px_rgb(0_0_0/0.22)]"
      style={
        {
          ...splitRectToStyle(rect),
          '--team': info.color,
          animationDelay: `${index * 40}ms`
        } as CSSProperties
      }
    >
      {playerStats &&
        (playerStats.buffs.length > 0 ||
          playerStats.slows.length > 0 ||
          playerStats.statuses.length > 0) && (
          <div className="pointer-events-none absolute top-2 left-2 z-10 flex max-w-[72%] flex-wrap gap-1">
            {playerStats.buffs.map((buff, buffIndex) => {
              const delta = Math.round((buff.multiplier - 1) * 100);
              const positive = delta >= 0;
              return (
                <span
                  key={`buff-${buff.stat}-${buffIndex}`}
                  className={`flex items-center gap-1 rounded-md border bg-night-850/82 px-2 py-1 font-mono leading-none backdrop-blur-[6px] ${
                    positive
                      ? 'border-[color-mix(in_srgb,#8ee08a_45%,var(--color-line))]'
                      : 'border-[color-mix(in_srgb,#ff5f63_45%,var(--color-line))]'
                  } ${compact ? 'text-8.32' : 'text-9.6'}`}
                  title={`${BUFF_LABEL[buff.stat]} ${positive ? '+' : ''}${delta}% durante ${buff.remaining.toFixed(1)} s`}
                >
                  <span
                    className={
                      positive ? 'text-accent-soft' : 'text-danger-100'
                    }
                  >
                    {BUFF_LABEL[buff.stat]} {positive ? '+' : ''}
                    {delta}%
                  </span>
                  <span className="text-steel-500">
                    {buff.remaining.toFixed(1)}s
                  </span>
                </span>
              );
            })}
            {playerStats.statuses.map((status, statusIndex) => {
              const label =
                STATUS_LABEL[status.kind] ?? status.kind.toUpperCase();
              const color = STATUS_COLOR[status.kind] ?? '#8a93a6';
              let detail = '';
              if (status.kind === 'poisoned' || status.kind === 'burned') {
                detail = `${status.damage ?? 0} PV cada ${status.interval ?? 1} s`;
              } else if (status.kind === 'seeded') {
                const ratio = Math.round((status.healRatio ?? 0) * 100);
                detail = `${status.damage ?? 0} PV cada ${status.interval ?? 1} s · cura ${ratio} %`;
              } else if (status.kind === 'frozen') {
                detail = `-${Math.round((1 - (status.multiplier ?? 1)) * 100)}% velocidad`;
              } else if (status.kind === 'paralyzed') {
                detail = 'no puede usar habilidades';
              }
              return (
                <span
                  key={`status-${status.kind}-${statusIndex}`}
                  className={`flex items-center gap-1 rounded-md border bg-night-850/82 px-2 py-1 font-mono leading-none backdrop-blur-[6px] ${
                    compact ? 'text-8.32' : 'text-9.6'
                  }`}
                  style={{ borderColor: color }}
                  title={`${label}${detail ? `: ${detail}` : ''} durante ${status.remaining.toFixed(1)} s`}
                >
                  <span style={{ color }}>{label}</span>
                  <span className="text-steel-500">
                    {status.remaining.toFixed(1)}s
                  </span>
                </span>
              );
            })}
            {playerStats.slows.map((slow, slowIndex) => {
              const delta = Math.round((1 - slow.multiplier) * 100);
              return (
                <span
                  key={`slow-${slow.multiplier}-${slowIndex}`}
                  className={`flex items-center gap-1 rounded-md border border-[color-mix(in_srgb,#ff5f63_45%,var(--color-line))] bg-night-850/82 px-2 py-1 font-mono leading-none backdrop-blur-[6px] ${
                    compact ? 'text-8.32' : 'text-9.6'
                  }`}
                  title={`Ralentizado ${delta}% durante ${slow.remaining.toFixed(1)} s`}
                >
                  <span className="text-danger-100">LENTO -{delta}%</span>
                  <span className="text-steel-500">
                    {slow.remaining.toFixed(1)}s
                  </span>
                </span>
              );
            })}
          </div>
        )}
      <div
        className={`pointer-events-none absolute flex flex-col rounded-[10px] border border-line bg-night-850/84 shadow-[0_10px_24px_rgb(0_0_0/0.4)] backdrop-blur-[7px] ${
          compact
            ? 'inset-x-1 bottom-1 gap-1 px-1.5 py-1'
            : 'inset-x-2 bottom-2 gap-1.25 px-2 py-1.5'
        }`}
      >
        <XpFeed
          entries={playerStats?.xpFeed ?? EMPTY_XP_FEED}
          compact={compact}
        />
        {/* Fila 1: identidad y vida. */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <PlayerIdentity
            name={player.name}
            entry={entry}
            level={playerStats?.level ?? 1}
            xpTitle={xpTitle}
            compact={compact}
          />

          {playerStats && (
            <div className="grid min-w-30 flex-1 gap-0.5">
              <div
                className={`relative w-full overflow-hidden rounded-full bg-black/60 ${
                  compact ? 'h-3' : 'h-3.5'
                }`}
                title={hpTitle}
              >
                <div
                  className="h-full rounded-full transition-[width] duration-150"
                  style={{
                    width: `${hpPct}%`,
                    backgroundImage: isDead
                      ? 'linear-gradient(180deg, #7b8492 0%, #5b6675 45%, #3d4651 100%)'
                      : hpGradientFor(hpPct),
                    boxShadow:
                      'inset 0 1px 0 rgb(255 255 255 / 0.3), inset 0 -1px 0 rgb(0 0 0 / 0.35)'
                  }}
                />
                {/* Líneas de escalón: tramos de HP_STEP PV fijos sobre el ancho
                    máximo, como en la barra de LoL. */}
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{ backgroundImage: hpTicksFor(playerStats.maxHp) }}
                  aria-hidden="true"
                />
                {/* Franja metálica de la armadura de casteo: alineada a
                    la derecha con el tramo verde de la vida actual,
                    comparte su altura y se recorta si la armadura
                    restante la supera. */}
                {armorVisiblePct > 0 && (
                  <>
                    <div
                      className="pointer-events-none absolute inset-y-0 border-x border-white/60"
                      style={{
                        left: `${armorLeftPct}%`,
                        width: `${armorVisiblePct}%`,
                        backgroundImage:
                          'repeating-linear-gradient(115deg, rgb(20 30 40 / 0.28) 0 1px, transparent 1px 5px), linear-gradient(180deg, #eef6fd 0%, #a9bccd 45%, #5f7285 100%)'
                      }}
                      aria-hidden="true"
                    />
                    <svg
                      className="pointer-events-none absolute bottom-0.5 size-2 text-night-950/80"
                      style={{ left: `calc(${armorLeftPct}% + 2px)` }}
                      viewBox="0 0 12 14"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path d="M6 .5 1.5 2.4v4c0 2.8 1.9 5.6 4.5 7 2.6-1.4 4.5-4.2 4.5-7v-4L6 .5Z" />
                    </svg>
                  </>
                )}
                <span
                  className={`absolute inset-0 grid place-items-center font-mono font-bold tabular-nums leading-none text-ink drop-shadow-[0_1px_1px_rgb(0_0_0/0.85)] ${
                    compact ? 'text-7.36' : 'text-8'
                  }`}
                >
                  {Math.ceil(playerStats.hp)}/{playerStats.maxHp}
                </span>
                {isAsleep && (
                  <span
                    className="pointer-events-none absolute top-1/2 right-1 -translate-y-1/2 text-9.6 leading-none drop-shadow-[0_1px_1px_rgb(0_0_0/0.85)]"
                    title="Dormido"
                    aria-label="Dormido"
                  >
                    💤
                  </span>
                )}
              </div>
              <div
                className={`h-0.75 overflow-hidden rounded-full bg-black/60 ${
                  compact ? 'mx-1.5' : 'mx-1.75'
                }`}
                title={xpTitle}
              >
                <div
                  className="h-full rounded-full bg-(--team) transition-[width] duration-200"
                  style={{ width: `${playerStats.xpProgress * 100}%` }}
                />
              </div>
            </div>
          )}

        </div>

        {playerStats && (
          <>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <div
                className={`pointer-events-auto flex items-center whitespace-nowrap rounded-md border border-line bg-night-850/55 font-mono text-steel-375 ${
                  compact
                    ? 'gap-1 px-1.5 py-0.5 text-8'
                    : 'gap-2 px-2 py-0.75 text-8.8'
                }`}
                title={concealmentTitle}
              >
                <span className="text-steel-150">
                  {compact ? 'V' : 'Visión'} {playerStats.visionRange.toFixed(1)} u
                </span>
                <span className={concealmentClass || 'text-steel-340'}>
                  {compact ? 'O' : 'Ocultación'} {concealmentPct}%
                </span>
                {!compact && (
                  <span className="text-steel-650 max-[760px]:hidden">
                    te ven a {playerStats.detectionRange.toFixed(1)} u
                  </span>
                )}
              </div>

              <div
                className={`flex items-center gap-1.5 whitespace-nowrap font-mono text-steel-340 ${
                  compact ? 'text-8' : 'text-8.8'
                }`}
              >
                {playerStats.terrainType && (
                  <TypeBadge type={playerStats.terrainType} />
                )}
                {!compact && <span>{playerStats.terrainName}</span>}
                <span
                  className={`whitespace-nowrap ${
                    playerStats.terrainSpeedMultiplier > 1
                      ? 'text-accent-soft'
                      : playerStats.terrainSpeedMultiplier < 1
                        ? 'text-danger-100'
                        : 'text-steel-450'
                  }`}
                >
                  {playerStats.speed.toFixed(1)} u/s · ×
                  {playerStats.terrainSpeedMultiplier.toFixed(2)}
                </span>
              </div>

              <CombatRow
                kills={playerStats.kills}
                deaths={playerStats.deaths}
                assists={playerStats.assists}
                damageDealt={playerStats.damageDealt}
                abilityHealing={playerStats.abilityHealing}
                pickupHealing={playerStats.pickupHealing}
                invulnerable={playerStats.invulnerable}
                compact={compact}
                title={combatTitle}
              />

              {playerStats.alive && (
                <div
                  className={`pointer-events-auto flex items-center rounded-md border font-mono tracking-[0.08em] uppercase ${
                    compact
                      ? 'gap-1 px-1.5 py-0.5 text-7.36'
                      : 'gap-1.5 px-2 py-0.75 text-8.32'
                  } ${
                    playerStats.discovered
                      ? 'border-[color-mix(in_srgb,#ff5f63_50%,transparent)] bg-danger-deep/78 text-danger-100'
                      : 'border-[color-mix(in_srgb,#8ee08a_42%,transparent)] bg-success-deep/76 text-accent-soft'
                  }`}
                  title={
                    playerStats.discovered
                      ? `Te ve${playerStats.enemiesSeeing === 1 ? '' : 'n'} ${
                          playerStats.enemiesSeeing
                        } rival${playerStats.enemiesSeeing === 1 ? '' : 'es'} enemigo${playerStats.enemiesSeeing === 1 ? '' : 's'}. ` +
                        `Ocultación del terreno ${concealmentPct}%.`
                      : 'Ningún rival te ve ahora mismo: estás oculto para los demás equipos. ' +
                        `Ocultación del terreno ${concealmentPct}%.`
                  }
                >
                  <span className="relative inline-flex items-center">
                    {/* Reserva el ancho máximo para que el estado no mueva el resto del HUD. */}
                    <span
                      className={`invisible flex items-center ${
                        compact ? 'gap-1' : 'gap-1.5'
                      }`}
                      aria-hidden="true"
                    >
                      <span className="size-1.5 shrink-0 rounded-full" />
                      Descubierto
                      <span>×4</span>
                    </span>
                    <span
                      className={`absolute inset-0 flex items-center justify-center ${
                        compact ? 'gap-1' : 'gap-1.5'
                      }`}
                    >
                      <span
                        className={`size-1.5 shrink-0 rounded-full ${
                          playerStats.discovered ? 'bg-team-red' : 'bg-success'
                        }`}
                      />
                      {playerStats.discovered ? 'Descubierto' : 'Oculto'}
                      {playerStats.discovered && playerStats.enemiesSeeing > 1 && (
                        <span className="text-danger-300">×{playerStats.enemiesSeeing}</span>
                      )}
                    </span>
                  </span>
                </div>
              )}

              {playerStats.alive && evolution && evolutionText && (
                <div
                  className={`pointer-events-auto flex items-center gap-1 rounded-md border font-mono tracking-[0.08em] uppercase ${
                    compact
                      ? 'px-1.5 py-0.5 text-7.36'
                      : 'px-2 py-0.75 text-8.32'
                  } ${
                    evolution.ready
                      ? 'animate-pulse border-[color-mix(in_srgb,#8ee08a_65%,transparent)] bg-success-deep/82 text-accent-soft'
                      : evolution.levelMet
                        ? 'border-[color-mix(in_srgb,#f4c95d_55%,transparent)] bg-night-850/72 text-[#f4c95d]'
                        : 'border-line bg-night-850/55 text-steel-450'
                  }`}
                  title={evolutionTitle}
                >
                  <span
                    className={`size-1.5 shrink-0 rounded-full ${
                      evolution.ready
                        ? 'bg-success'
                        : evolution.levelMet
                          ? 'bg-[#f4c95d]'
                          : 'bg-steel-550'
                    }`}
                  />
                  {evolutionText}
                </div>
              )}
            </div>

            <div className="flex items-stretch gap-1">
              {playerStats.abilities.map((ability, abilityIndex) => {
                const ready = ability.charges > 0;
                const recharging =
                  ability.charges < ability.maxCharges && ability.duration > 0;
                const pct = recharging
                  ? Math.min(100, (ability.cooldown / ability.duration) * 100)
                  : 0;
                const keys = playerStats.gamepad
                  ? ['RT', 'L2', 'RB', 'LB']
                  : ['J', 'K', 'L', 'U'];
                const typeLabel = TYPE_LABELS[ability.type] ?? ability.type;
                const typeBadge = compact
                  ? (TYPE_SHORT_LABELS[ability.type] ??
                    typeLabel.slice(0, 3).toUpperCase())
                  : typeLabel;
                const categoryLabel =
                  ability.category === 'physical'
                    ? 'Físico'
                    : ability.category === 'special'
                      ? 'Especial'
                      : 'Estado';
                return (
                  <div
                    key={ability.slot}
                    className={`relative flex min-w-0 flex-1 items-center overflow-hidden rounded-lg border bg-night-850/82 backdrop-blur-[6px] ${
                      compact
                        ? 'gap-1 py-0.5 pr-1 pl-1'
                        : 'gap-1.5 py-1 pr-1.5 pl-1'
                    } ${
                      playerStats.shieldActive
                        ? 'opacity-40'
                        : ready && ability.id
                          ? 'border-[color-mix(in_srgb,var(--team)_55%,var(--color-line))]'
                          : 'border-line opacity-75'
                    }`}
                    title={
                      playerStats.shieldActive
                        ? 'Protección activa: no puedes usar otras habilidades'
                        : `${ability.name}${ability.type ? ` · ${typeLabel} · ${categoryLabel}` : ''}${
                            ability.maxCharges > 1
                              ? ` · ${ability.charges}/${ability.maxCharges} cargas`
                              : ''
                          }`
                    }
                  >
                    <span
                      className={`grid shrink-0 place-items-center rounded-sm border border-white/15 bg-white/8 font-mono font-bold leading-none text-(--team) ${
                        compact
                          ? 'h-4 min-w-4 px-0.75 text-7.36'
                          : 'h-5 min-w-5 px-1 text-8.32'
                      }`}
                    >
                      {keys[abilityIndex]}
                    </span>
                    <span
                      className={`min-w-0 flex-1 truncate font-mono font-semibold tracking-[-0.01em] text-steel-100 ${
                        compact ? 'text-8.32' : 'text-9.6'
                      }`}
                    >
                      {ability.name}
                    </span>
                    {ability.type && (
                      <span
                        className={`shrink-0 rounded-full px-1 py-px font-mono font-bold uppercase leading-none tracking-[0.03em] ${
                          compact ? 'text-6.4' : 'text-8'
                        }`}
                        style={typeStyle(ability.type)}
                        title={typeLabel}
                      >
                        {typeBadge}
                      </span>
                    )}
                    {ability.maxCharges > 1 && (
                      <span
                        className={`shrink-0 rounded-sm border border-white/15 bg-white/8 px-1 font-mono font-bold leading-none ${
                          ready ? 'text-(--team)' : 'text-steel-450'
                        } ${compact ? 'text-6.4' : 'text-7.36'}`}
                        title={`${ability.charges}/${ability.maxCharges} cargas`}
                      >
                        {ability.charges}/{ability.maxCharges}
                      </span>
                    )}
                    {!ready && (
                      <span className="absolute inset-0 grid place-items-center bg-night-950/74 font-mono text-11.52 font-bold text-steel-50">
                        {Math.max(0, ability.cooldown).toFixed(1)}
                      </span>
                    )}
                    {recharging && (
                      <span
                        className="absolute bottom-0 left-0 h-0.5 bg-(--team)"
                        style={{ width: `${pct}%` }}
                      />
                    )}
                  </div>
                );
              })}
              {common && !common.hidden && (
                <div
                  className={`relative flex min-w-0 flex-1 items-center overflow-hidden rounded-lg border bg-night-850/82 backdrop-blur-[6px] ${
                    compact ? 'gap-1 py-0.5 pr-1 pl-1' : 'gap-1.5 py-1 pr-1.5 pl-1'
                  } ${
                    common.passive
                      ? common.active
                        ? 'border-[color-mix(in_srgb,#8ee08a_55%,var(--color-line))]'
                        : 'border-line opacity-80'
                      : common.charges > 0
                        ? 'border-[color-mix(in_srgb,var(--team)_55%,var(--color-line))]'
                        : 'border-line opacity-75'
                  }`}
                  title={`${common.name} · Instinto común · ${common.description}${
                    common.maxCharges > 1
                      ? ` · ${common.charges}/${common.maxCharges} cargas`
                      : ''
                  }`}
                >
                  <span
                    className={`grid shrink-0 place-items-center rounded-sm border border-white/15 bg-white/8 font-mono font-bold leading-none text-(--team) ${
                      compact
                        ? 'h-4 min-w-4 px-0.75 text-7.36'
                        : 'h-5 min-w-5 px-1 text-8.32'
                    }`}
                  >
                    {common.passive ? 'PAS' : playerStats.gamepad ? 'X' : 'I'}
                  </span>
                  <span
                    className={`min-w-0 flex-1 truncate font-mono font-semibold tracking-[-0.01em] text-steel-100 ${
                      compact ? 'text-8.32' : 'text-9.6'
                    }`}
                  >
                    {common.short}
                  </span>
                  {!common.passive && common.maxCharges > 1 && (
                    <span
                      className={`shrink-0 rounded-sm border border-white/15 bg-white/8 px-1 font-mono font-bold leading-none ${
                        common.charges > 0 ? 'text-(--team)' : 'text-steel-450'
                      } ${compact ? 'text-6.4' : 'text-7.36'}`}
                      title={`${common.charges}/${common.maxCharges} cargas`}
                    >
                      {common.charges}/{common.maxCharges}
                    </span>
                  )}
                  {common.passive && common.active && (
                    <span className="shrink-0 rounded-full bg-success-deep/70 px-1 py-px font-mono text-6.4 font-bold uppercase leading-none text-accent-soft">
                      ACT
                    </span>
                  )}
                  {!common.passive && common.charges <= 0 && (
                    <span className="absolute inset-0 grid place-items-center bg-night-950/74 font-mono text-11.52 font-bold text-steel-50">
                      {Math.max(0, common.cooldown).toFixed(1)}
                    </span>
                  )}
                  {!common.passive &&
                    common.charges < common.maxCharges &&
                    common.duration > 0 && (
                      <span
                        className="absolute bottom-0 left-0 h-0.5 bg-(--team)"
                        style={{
                          width: `${Math.min(
                            100,
                            (common.cooldown / common.duration) * 100
                          )}%`
                        }}
                      />
                    )}
                  {common.passive &&
                    common.readyIn !== null &&
                    playerStats &&
                    playerStats.hp < playerStats.maxHp && (
                      <span className="absolute inset-0 grid place-items-center bg-night-950/55 font-mono text-8.32 font-bold text-steel-100">
                        {common.active ? 'ACT' : `${common.readyIn.toFixed(1)}s`}
                      </span>
                    )}
                </div>
              )}
            </div>
          </>
        )}
      </div>

      <KillFeed
        entries={playerStats?.feed ?? EMPTY_FEED}
        compact={compact}
        pokemonNames={pokemonNames}
        ownSlot={player.slot}
      />

      {playerStats && !playerStats.alive && (
        <div className="absolute inset-0 grid place-items-center bg-night-950/46">
          <div className="flex flex-col items-center gap-1 rounded-2xl border border-line bg-night-850/86 px-6 py-4 text-center backdrop-blur-[6px]">
            <span className="font-display text-25.6 font-extrabold tracking-[0.16em] text-danger-100">
              KO
            </span>
            <span className="font-mono text-11.2 text-steel-250">
              Reapareces en {Math.ceil(playerStats.respawnIn)} s
            </span>
          </div>
        </div>
      )}
    </section>
  );
}, samePlayerHud);

/**
 * Suscribe un `PlayerHud` a su plaza. El armazón del HUD no se entera de los
 * ticks de estadísticas: solo se vuelve a renderizar el panel cuya plaza ha
 * cambiado, y `PlayerHud` sigue aplicando su comparador de campos visibles.
 */
function PlayerHudHost({
  statsStore,
  slot,
  ...props
}: Omit<PlayerHudProps, 'stats'> & {
  statsStore: MatchStatsStore;
  slot: number;
}) {
  const subscribe = useCallback(
    (listener: () => void) => statsStore.subscribeSlot(slot, listener),
    [statsStore, slot]
  );
  const getSnapshot = useCallback(
    () => statsStore.getSlotSnapshot(slot),
    [statsStore, slot]
  );
  const stats = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return <PlayerHud {...props} stats={stats} />;
}

interface MatchHeaderProps {
  statsStore: MatchStatsStore;
  teams: Team[];
  modeId: GameModeId;
  fallbackScoreTarget: number | null;
  timeLimitSeconds: number;
  atmosphere: AtmosphereState | null;
}

/**
 * Cabecera del marcador. Se suscribe al snapshot global porque el reloj y la
 * puntuación cambian aunque ninguna plaza concreta lo haga.
 */
function MatchHeader({
  statsStore,
  teams,
  modeId,
  fallbackScoreTarget,
  timeLimitSeconds,
  atmosphere
}: MatchHeaderProps) {
  const stats = useSyncExternalStore(
    statsStore.subscribe,
    statsStore.getSnapshot,
    statsStore.getSnapshot
  );
  const current = stats[0];
  const scores = current?.scores;
  const mode = current?.mode ?? null;
  const effectiveModeName = mode?.name ?? GAME_MODE_INFO[modeId].name;
  const effectiveUnit = mode?.scoreUnit ?? GAME_MODE_INFO[modeId].scoreUnit;
  const scoreTarget = mode?.scoreTarget ?? fallbackScoreTarget;
  const effectiveTimeLimit = mode?.timeLimitSeconds ?? timeLimitSeconds;
  const timeRemaining = mode?.timeRemaining ?? effectiveTimeLimit;
  const leader = teams.reduce<Team | null>((best, team) => {
    if (!scores) return best;
    if (best === null) return team;
    return (scores[team] ?? 0) > (scores[best] ?? 0) ? team : best;
  }, null);
  const objective = mode?.objective ?? null;
  const objectiveLabel = objective
    ? objective.contested
      ? 'EN DISPUTA'
      : objective.owner
        ? TEAM_INFO[objective.owner].short.toUpperCase()
        : 'NEUTRAL'
    : null;
  const objectiveColor = objective?.contested
    ? '#ff5f63'
    : objective?.owner
      ? TEAM_INFO[objective.owner].color
      : '#8b9aad';

  return (
    <div className="fixed top-2.5 left-1/2 z-8 flex max-w-[92vw] -translate-x-1/2 flex-wrap items-center justify-center gap-2.5 rounded-xl border border-line-strong bg-night-850/85 px-4 py-1.5 shadow-[0_10px_30px_rgb(0_0_0/0.35)] backdrop-blur-sm">
      <span
        className="font-mono text-8.8 tracking-[0.12em] text-steel-650 uppercase"
        title={effectiveModeName}
      >
        {modeId === 'koth' ? 'Colina' : 'KOs'}
      </span>
      {teams.map((team, index) => (
        <span key={team} className="flex items-center gap-2.5">
          {index > 0 && (
            <span className="font-mono text-8.8 tracking-[0.12em] text-steel-750 uppercase">
              vs
            </span>
          )}
          <span
            className="font-display text-14.72 font-extrabold tabular-nums"
            style={{ color: TEAM_INFO[team].color }}
            title={`${TEAM_INFO[team].label} · ${scores?.[team] ?? 0} ${effectiveUnit}`}
          >
            {Math.floor(scores?.[team] ?? 0)}
          </span>
        </span>
      ))}
      {scoreTarget !== null && (
        <span className="font-mono text-9.28 tracking-[0.12em] text-steel-650 uppercase">
          a {scoreTarget} {effectiveUnit}
        </span>
      )}
      {effectiveTimeLimit > 0 && (
        <span
          className={`border-l border-line-strong pl-2.5 font-mono text-11.2 font-bold tabular-nums ${
            timeRemaining <= 30 ? 'text-danger-100' : 'text-steel-150'
          }`}
          title="Tiempo restante"
        >
          {formatClock(timeRemaining)}
        </span>
      )}
      {objective && (
        <span
          className="flex items-center gap-2 border-l border-line-strong pl-2.5 font-mono text-9.28 tracking-[0.08em] uppercase"
          style={{ color: objectiveColor }}
          title={`Zona de control · ${objective.contested ? 'varios equipos dentro' : objective.owner ? `${TEAM_INFO[objective.owner].label} controla` : 'sin control'}`}
        >
          <span>{objectiveLabel}</span>
          <span className="h-1.5 w-20 overflow-hidden rounded-full bg-black/55">
            <span
              className="block h-full rounded-full transition-[width] duration-200"
              style={{
                width: `${objective.progress * 100}%`,
                backgroundColor:
                  leader !== null ? TEAM_INFO[leader].color : '#8b9aad'
              }}
            />
          </span>
        </span>
      )}
      {atmosphere && (
        <span
          className="flex items-center gap-1.5 border-l border-line-strong pl-2.5 font-mono text-9.28 tracking-[0.08em] uppercase"
          style={{ color: atmosphere.color }}
          title={`${atmosphere.name}: ${atmosphere.description}`}
        >
          <span aria-hidden="true" className="text-11.2 leading-none">
            {atmosphere.icon}
          </span>
          {atmosphere.short}
        </span>
      )}
    </div>
  );
}

/**
 * Capa HTML del splitscreen. Los viewports 3D los dibuja PlayCanvas debajo;
 * aquí solo van los bordes de equipo y las etiquetas de cada jugador, alineadas
 * con el mismo reparto normalizado que usan las cámaras.
 *
 * El armazón no se suscribe a las estadísticas: la cabecera y cada
 * `PlayerHudHost` lo hacen por su cuenta.
 */
export function MatchHud({
  manifest,
  players,
  statsStore,
  teams,
  modeId,
  scoreTarget,
  timeLimitSeconds,
  atmosphere,
  onPause
}: MatchHudProps) {
  const layout = useMemo(
    () => computeSplitLayout(players.length),
    [players.length]
  );
  const pokemonNames = useMemo(
    () => new Map(manifest.pokemon.map((pokemon) => [pokemon.id, pokemon.name])),
    [manifest.pokemon]
  );
  const pokemonById = useMemo(
    () => new Map(manifest.pokemon.map((pokemon) => [pokemon.id, pokemon])),
    [manifest.pokemon]
  );

  return (
    <div className="pointer-events-none fixed inset-0 z-6" aria-hidden="false">
      <MatchHeader
        statsStore={statsStore}
        teams={teams}
        modeId={modeId}
        fallbackScoreTarget={scoreTarget}
        timeLimitSeconds={timeLimitSeconds}
        atmosphere={atmosphere}
      />

      {players.map((player, index) => {
        const rect = layout[index];
        if (!rect) return null;
        return (
          <PlayerHudHost
            key={player.slot}
            statsStore={statsStore}
            slot={player.slot}
            player={player}
            entry={pokemonById.get(player.pokemonId)}
            rect={rect}
            index={index}
            compact={players.length > 4}
            pokemonNames={pokemonNames}
          />
        );
      })}

      <button type="button" className={splitPause} onClick={onPause}>
        Pausa{' '}
        <span className="ml-1.5 font-mono text-8.8 text-steel-650 max-[760px]:hidden">
          Start / Esc
        </span>
      </button>
    </div>
  );
}
