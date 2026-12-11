import { useMemo, type CSSProperties, type RefObject } from 'react';
import { hasAssignedAbilities } from '../../game/abilities';
import { evolutionLine } from '../../game/core/evolution';
import {
  TEAM_INFO,
  cursorPokemonIdOf,
  type LobbyPlayer
} from '../../game/multiplayer';
import type { PokemonEntry } from '../../game/types';
import { PokemonPortrait } from '../PokemonPortrait';
import { TypeBadge } from '../TypeBadge';
import { ROSTER_COLUMNS } from './rosterMeta';

interface PokemonBoardProps {
  entries: PokemonEntry[];
  players: LobbyPlayer[];
  focusedSlot: number | null;
  infoSlot: number | null;
  boardRef: RefObject<HTMLDivElement | null>;
  onPick: (pokemonId: string) => void;
}

/**
 * Tablero único de especies. Todos los jugadores comparten este grid, pero
 * cada uno conserva su propio cursor: los marcadores de colores indican qué
 * especie ha elegido cada slot. El tooltip de información se ancla a la tile
 * mediante `data-pokemon-id`.
 */
export function PokemonBoard({
  entries,
  players,
  focusedSlot,
  infoSlot,
  boardRef,
  onPick
}: PokemonBoardProps) {
  const ownersByPokemon = useMemo(() => {
    const map = new Map<string, LobbyPlayer[]>();
    for (const player of players) {
      const id = cursorPokemonIdOf(player);
      const list = map.get(id);
      if (list) list.push(player);
      else map.set(id, [player]);
    }
    return map;
  }, [players]);

  const focusedPlayer =
    players.find((player) => player.slot === focusedSlot) ?? null;
  // Especies que ya lleva el equipo del jugador enfocado: el cursor puede
  // pasar por encima, pero no se pueden elegir.
  const reservedByFocusedTeam = useMemo(() => {
    const ids = new Set<string>();
    if (!focusedPlayer) return ids;
    for (const player of players) {
      if (
        player.team !== focusedPlayer.team ||
        player.slot === focusedPlayer.slot
      ) {
        continue;
      }
      for (const id of evolutionLine(player.pokemonId)) ids.add(id);
    }
    return ids;
  }, [players, focusedPlayer]);
  const rows = Math.max(1, Math.ceil(entries.length / ROSTER_COLUMNS));

  return (
    <div
      ref={boardRef}
      role="group"
      aria-label="Tablero compartido de Pokémon"
      className="grid min-h-0 w-full flex-1 gap-1.5"
      style={{
        gridTemplateColumns: `repeat(${ROSTER_COLUMNS}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`
      }}
    >
      {entries.map((entry) => {
        const owners = ownersByPokemon.get(entry.id) ?? [];
        const available = !entry.comingSoon && hasAssignedAbilities(entry.id);
        const reserved = reservedByFocusedTeam.has(entry.id);
        const selectedByFocused = focusedPlayer
          ? cursorPokemonIdOf(focusedPlayer) === entry.id
          : false;
        const infoOpen = owners.some((owner) => owner.slot === infoSlot);
        const stateLabel = entry.comingSoon
          ? 'Próximamente'
          : !available
            ? 'Habilidades sin definir'
            : reserved
              ? 'Reservado por tu equipo'
              : '';

        return (
          <button
            key={entry.id}
            type="button"
            data-pokemon-id={entry.id}
            aria-pressed={
              focusedPlayer ? focusedPlayer.pokemonId === entry.id : false
            }
            aria-label={`${entry.name}${stateLabel ? ` · ${stateLabel}` : ''}`}
            title={`${entry.name}${stateLabel ? ` · ${stateLabel}` : ''}`}
            onClick={() => {
              if (available) onPick(entry.id);
            }}
            className={`group relative flex min-h-0 min-w-0 flex-col items-center justify-center overflow-hidden rounded-xl border p-1.5 text-center transition-[border-color,background-color,box-shadow,transform] duration-150 ${
              !available
                ? selectedByFocused
                  ? 'cursor-not-allowed border-[color-mix(in_srgb,var(--accent)_55%,var(--color-line))] bg-[color-mix(in_srgb,var(--accent)_9%,transparent)] opacity-75 shadow-[inset_0_0_20px_color-mix(in_srgb,var(--accent)_12%,transparent)]'
                  : 'cursor-not-allowed border-line/60 bg-white/1 opacity-45 hover:border-line-strong/80 hover:bg-white/4'
                : selectedByFocused
                  ? 'border-[color-mix(in_srgb,var(--accent)_68%,var(--color-line))] bg-[color-mix(in_srgb,var(--accent)_13%,transparent)] shadow-[inset_0_0_24px_color-mix(in_srgb,var(--accent)_12%,transparent)]'
                  : 'border-line bg-white/2.5 hover:-translate-y-px hover:border-line-strong hover:bg-white/6'
            } ${infoOpen ? 'ring-1 ring-white/55' : ''}`}
            style={
              {
                '--accent': entry.accent
              } as CSSProperties
            }
          >
            <span className="absolute top-1 left-1.5 font-mono text-7.36 tracking-[0.08em] text-steel-650">
              #{String(entry.dex).padStart(3, '0')}
            </span>

            <span className="pointer-events-none absolute top-1 right-1 z-1 flex max-w-[calc(100%-2.4rem)] flex-wrap justify-end gap-0.5">
              {owners.map((owner) => {
                const team = TEAM_INFO[owner.team];
                const isFocused = owner.slot === focusedSlot;
                const isInfo = owner.slot === infoSlot;
                return (
                  <span
                    key={owner.slot}
                    title={`${owner.name} · ${team.short}${
                      owner.rosterReady ? ' · Listo' : ''
                    }${owner.skin === 'rare' ? ' · Shiny' : ''}`}
                    className={`relative grid size-4.5 place-items-center rounded-full border border-night-725 font-mono text-7.36 font-extrabold text-ink-dark-strong ${
                      isInfo
                        ? 'ring-2 ring-white/90'
                        : isFocused
                          ? 'ring-1 ring-white/75'
                          : ''
                    }`}
                    style={{ backgroundColor: team.color }}
                  >
                    {owner.slot}
                    {owner.rosterReady && (
                      <span className="absolute -top-1 -right-1 grid size-2.5 place-items-center rounded-full bg-accent-soft text-5.44 leading-none text-ink-dark-strong">
                        ✓
                      </span>
                    )}
                    {owner.skin === 'rare' && (
                      <span className="absolute -right-1 -bottom-1 text-7.36 leading-none text-warning">
                        ✦
                      </span>
                    )}
                  </span>
                );
              })}
            </span>

            {!available && (
              <span className="absolute top-1/2 left-1/2 z-1 -translate-1/2 rounded-full border border-warning/60 bg-night-900/90 px-1.5 py-px font-mono text-7.36 font-bold tracking-[0.08em] uppercase text-warning">
                Pronto
              </span>
            )}

            <PokemonPortrait
              entry={entry}
              fluid
              className={`size-[clamp(26px,5.2vh,72px)] ${
                !available ? 'opacity-40' : ''
              }`}
            />
            <span
              className={`w-full truncate font-display text-[clamp(0.58rem,1vh,0.78rem)] leading-tight font-bold ${
                !available
                  ? 'text-steel-700'
                  : selectedByFocused
                    ? 'text-ink'
                    : 'text-steel-350'
              }`}
            >
              {entry.name}
            </span>
            <span className="flex flex-wrap justify-center gap-0.5">
              {entry.types.map((type) => (
                <TypeBadge key={type} type={type} size="sm" />
              ))}
            </span>
          </button>
        );
      })}
    </div>
  );
}
