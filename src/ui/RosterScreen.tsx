import { useLayoutEffect, useRef, useState, type RefObject } from 'react';
import {
  TEAM_INFO,
  countTeams,
  cursorPokemonIdOf,
  type LobbyPlayer
} from '../game/multiplayer';
import type { Team } from '../game/terrain';
import type { PokemonManifest } from '../game/types';
import { Brand } from './Brand';
import { btnClass } from './buttonStyles';
import { KeyPill } from './KeyPill';
import { eyebrow, stepActive, stepDone } from './styles';
import { PokemonBoard } from './roster/PokemonBoard';
import {
  PokemonInfoTooltip,
  type TooltipPosition
} from './roster/PokemonInfoTooltip';
import { RosterPlayerBar } from './roster/RosterPlayerBar';

interface RosterScreenProps {
  manifest: PokemonManifest;
  players: LobbyPlayer[];
  /** Equipos activos del mapa seleccionado. */
  teams: Team[];
  /** Número de bots que completan los equipos y no ocupan panel. */
  botCount?: number;
  /** Slot cuyo tooltip de consulta está abierto. */
  infoSlot: number | null;
  /** Contenedor desplazable de la ficha abierta. */
  infoScrollRef: RefObject<HTMLDivElement | null>;
  onPick: (slot: number, pokemonId: string) => void;
  onToggleInfo: (slot: number) => void;
  onCloseInfo: () => void;
  onCycleCommon: (slot: number, delta: number) => void;
  onCycleSkin: (slot: number, delta: number) => void;
  onToggleReady: (slot: number) => void;
  onStart: () => void;
  onBack: () => void;
  onOptions: () => void;
}

const overlay =
  'fixed inset-0 z-10 flex animate-fade-in overflow-hidden bg-[radial-gradient(circle_at_16%_10%,rgb(22_48_78/0.9),transparent_55%),linear-gradient(112deg,rgb(4_8_14/0.96),rgb(4_8_14/0.84)_55%,rgb(4_8_14/0.55))] p-[clamp(12px,1.8vw,24px)] backdrop-blur-[3px]';
const shell =
  'm-auto flex h-full min-h-0 w-[min(1460px,100%)] animate-rise-in flex-col gap-2.5';

/**
 * Pantalla de selección de Pokémon para multijugador local.
 *
 * El diseño se apoya en tres piezas: un tablero único de especies, una tira de
 * tarjetas compactas por jugador y un tooltip de consulta anclado al cursor.
 * La página no hace scroll: el tablero se ajusta al alto disponible y la tira
 * de jugadores se reparte en una o dos filas.
 */
export function RosterScreen({
  manifest,
  players,
  teams,
  botCount = 0,
  infoSlot,
  infoScrollRef,
  onPick,
  onToggleInfo,
  onCloseInfo,
  onCycleCommon,
  onCycleSkin,
  onToggleReady,
  onStart,
  onBack,
  onOptions
}: RosterScreenProps) {
  const counts = countTeams(players);
  const allReady = players.length > 0 && players.every((player) => player.rosterReady);
  const boardRef = useRef<HTMLDivElement>(null);
  const [focusedSlot, setFocusedSlot] = useState<number | null>(
    players[0]?.slot ?? null
  );
  const [tooltip, setTooltip] = useState<TooltipPosition | null>(null);

  const infoPlayer =
    players.find((player) => player.slot === infoSlot) ?? null;
  const infoEntry = infoPlayer
    ? manifest.pokemon.find(
        (entry) => entry.id === cursorPokemonIdOf(infoPlayer)
      ) ?? null
    : null;
  // Mientras hay una ficha abierta, su dueño es también el foco del ratón. Si
  // no, se usa la última tarjeta clicada y, como respaldo, el primer jugador.
  const focusedPlayer =
    infoPlayer ??
    players.find((player) => player.slot === focusedSlot) ??
    players[0] ??
    null;

  // Coloca el tooltip junto a la tile del Pokémon del jugador y lo recoloca
  // cuando cambia el cursor, el tamaño de la ventana o el scroll interno.
  useLayoutEffect(() => {
    if (!infoPlayer) return;

    const update = () => {
      const board = boardRef.current;
      if (!board) return;
      const tile = board.querySelector<HTMLElement>(
        `[data-pokemon-id="${cursorPokemonIdOf(infoPlayer)}"]`
      );
      if (!tile) return;

      const rect = tile.getBoundingClientRect();
      const width = Math.min(360, window.innerWidth - 24);
      const left = Math.min(
        Math.max(rect.left + rect.width / 2 - width / 2, 12),
        window.innerWidth - width - 12
      );
      const above = rect.top > window.innerHeight * 0.45;
      const top = above ? undefined : rect.bottom + 12;
      const bottom = above ? window.innerHeight - rect.top + 12 : undefined;
      const maxHeight = Math.max(
        180,
        (above ? rect.top : window.innerHeight - rect.bottom) - 24
      );

      setTooltip({
        left,
        width,
        top,
        bottom,
        maxHeight,
        above,
        arrowLeft: Math.min(
          Math.max(rect.left + rect.width / 2 - left, 22),
          width - 22
        )
      });
    };

    update();
    window.addEventListener('resize', update);
    const board = boardRef.current;
    board?.addEventListener('scroll', update, { passive: true });
    return () => {
      window.removeEventListener('resize', update);
      board?.removeEventListener('scroll', update);
    };
  }, [infoPlayer]);

  const handlePick = (pokemonId: string) => {
    if (focusedPlayer) onPick(focusedPlayer.slot, pokemonId);
  };

  const handleInfo = (slot: number) => {
    setFocusedSlot(slot);
    onToggleInfo(slot);
  };

  return (
    <div className={overlay}>
      <div className={shell}>
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-3">
          <Brand compact />

          <div className="flex flex-wrap items-center gap-3">
            <ol className="m-0 flex list-none gap-1.5 p-0" aria-label="Pasos de la configuración">
              <li className={stepDone}>1 · Equipos</li>
              <li className={stepActive}>2 · Pokémon</li>
            </ol>
            <div className="flex gap-2">
              <button type="button" className={btnClass('ghost', 'small')} onClick={onBack}>
                ← Equipos
              </button>
              <button type="button" className={btnClass('ghost', 'small')} onClick={onOptions}>
                Opciones
              </button>
            </div>
          </div>
        </header>

        <div className="flex shrink-0 flex-wrap items-end justify-between gap-3">
          <div>
            <span className={eyebrow}>Paso 2 de 2</span>
            <h2 className="mt-0.5 text-[clamp(1.4rem,2.6vw,2.1rem)]">
              Elige tu Pokémon
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-night-750/72 px-4 py-2">
            {teams.map((team, index) => (
              <span key={team} className="flex items-center gap-3">
                {index > 0 && <span className="font-mono text-11.2 text-steel-950">vs</span>}
                <span className="flex items-baseline gap-1.5 font-mono text-11.2 tracking-[0.08em] uppercase">
                  <strong
                    key={counts[team]}
                    className="animate-pop-in font-display text-2xl leading-none"
                    style={{ color: TEAM_INFO[team].color }}
                  >
                    {counts[team]}
                  </strong>{' '}
                  {TEAM_INFO[team].short.toLowerCase()}
                </span>
              </span>
            ))}
          </div>
        </div>

        <main className="flex min-h-0 flex-1 flex-col gap-2">
          <div className="flex min-h-0 flex-1 flex-col gap-1.5">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-9.92 text-steel-550">
              <span className="font-mono text-8.32 tracking-[0.12em] uppercase text-steel-600">
                Tablero compartido
              </span>
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                {focusedPlayer && (
                  <span
                    className="font-mono text-8.32 tracking-[0.04em] uppercase"
                    style={{ color: TEAM_INFO[focusedPlayer.team].color }}
                  >
                    Ratón: J{focusedPlayer.slot} ·{' '}
                    {TEAM_INFO[focusedPlayer.team].short}
                  </span>
                )}
                <span className="font-mono text-8.32 tracking-[0.04em] uppercase text-steel-650">
                  Los números son jugadores
                </span>
                <span className="flex items-center gap-1 font-mono text-8.32 uppercase text-steel-600">
                  <span className="grid size-3 place-items-center rounded-full bg-accent-soft text-7.36 text-ink-dark-strong">
                    ✓
                  </span>
                  listo
                </span>
                <span className="flex items-center gap-1 font-mono text-8.32 uppercase text-warning">
                  ✦ shiny
                </span>
              </span>
            </div>

            <PokemonBoard
              entries={manifest.pokemon}
              players={players}
              focusedSlot={focusedPlayer?.slot ?? null}
              infoSlot={infoSlot}
              boardRef={boardRef}
              onPick={handlePick}
            />
          </div>

          <RosterPlayerBar
            players={players}
            manifest={manifest}
            focusedSlot={focusedPlayer?.slot ?? null}
            onFocus={setFocusedSlot}
            onToggleReady={onToggleReady}
            onCycleCommon={onCycleCommon}
            onCycleSkin={onCycleSkin}
            onInfo={handleInfo}
          />
        </main>

        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-t border-line px-0 pt-2 pb-0.5">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-9.92 text-steel-500">
            <span className="flex items-center gap-1.5">
              <KeyPill>Stick / WASD</KeyPill> mover
            </span>
            <span className="flex items-center gap-1.5">
              <KeyPill>X / Tab</KeyPill> info
            </span>
            <span className="flex items-center gap-1.5">
              <KeyPill>Y / F</KeyPill> instinto
            </span>
            <span className="flex items-center gap-1.5">
              <KeyPill>LB / RB</KeyPill> skin
            </span>
            <span className="flex items-center gap-1.5">
              <KeyPill>A / Espacio</KeyPill> listo
            </span>
            <span className="flex items-center gap-1.5">
              <KeyPill>B / Esc</KeyPill> volver
            </span>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-11.84 text-steel-400">
              {allReady ? (
                <span className="animate-fade-in font-semibold text-accent-soft">
                  Todos listos · pulsa A para empezar
                </span>
              ) : (
                <span className="text-muted">
                  {players.filter((player) => player.rosterReady).length} / {players.length} listos
                </span>
              )}
              {botCount > 0 && (
                <span className="text-steel-600"> · {botCount} bots listos</span>
              )}
            </div>
            <button
              type="button"
              className={btnClass('primary', 'play')}
              disabled={!allReady}
              onClick={onStart}
            >
              Empezar partida
            </button>
          </div>
        </footer>
      </div>

      {infoPlayer && infoEntry && tooltip && (
        <PokemonInfoTooltip
          player={infoPlayer}
          entry={infoEntry}
          position={tooltip}
          scrollRef={infoScrollRef}
          onClose={onCloseInfo}
        />
      )}
    </div>
  );
}
