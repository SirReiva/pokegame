import { useMemo, type CSSProperties } from 'react';
import { commonAbilityOption } from '../../game/abilities';
import { hasRareModel } from '../../game/modelCatalog';
import { TEAM_INFO, type LobbyPlayer } from '../../game/multiplayer';
import type { PokemonManifest } from '../../game/types';
import { btnClass } from '../buttonStyles';
import { PokemonPortrait } from '../PokemonPortrait';
import { INSTINCT_META } from './rosterMeta';

interface RosterPlayerBarProps {
  players: LobbyPlayer[];
  manifest: PokemonManifest;
  focusedSlot: number | null;
  onFocus: (slot: number) => void;
  onToggleReady: (slot: number) => void;
  onCycleCommon: (slot: number, delta: number) => void;
  onCycleSkin: (slot: number, delta: number) => void;
  onInfo: (slot: number) => void;
}

/**
 * Tira compacta de jugadores. Es el "banquillo" del tablero: muestra nombre,
 * equipo, especie, skin, instinto y estado de listo. La información completa
 * vive en el tooltip de consulta.
 */
export function RosterPlayerBar({
  players,
  manifest,
  focusedSlot,
  onFocus,
  onToggleReady,
  onCycleCommon,
  onCycleSkin,
  onInfo
}: RosterPlayerBarProps) {
  const entries = useMemo(
    () => new Map(manifest.pokemon.map((entry) => [entry.id, entry])),
    [manifest]
  );

  return (
    <div className="flex shrink-0 flex-wrap justify-center gap-1.5">
      {players.map((player) => {
        const entry = entries.get(player.pokemonId);
        if (!entry) return null;

        const team = TEAM_INFO[player.team];
        const focused = player.slot === focusedSlot;
        const rareAvailable = hasRareModel(entry.id);
        const common = commonAbilityOption(player.commonAbilityId);
        const instinct = INSTINCT_META[player.commonAbilityId];

        return (
          <article
            key={player.slot}
            onClick={() => onFocus(player.slot)}
            title={`${player.name} · ${team.short}. Clic para elegir con el ratón.`}
            className={`relative flex w-[calc(25%-0.375rem)] min-w-0 cursor-pointer flex-col gap-1 rounded-xl border p-1.5 transition-[border-color,background-color,box-shadow] duration-150 min-[1200px]:w-[calc(12.5%-0.375rem)] min-[1200px]:max-w-[240px] ${
              player.rosterReady
                ? 'border-[color-mix(in_srgb,var(--team)_60%,white_8%)] bg-[linear-gradient(100deg,color-mix(in_srgb,var(--team)_13%,rgb(8_13_21/0.8)),rgb(8_13_21/0.72))]'
                : 'border-line bg-night-820/70'
            } ${focused ? 'ring-1 ring-white/65' : ''}`}
            style={
              {
                '--team': team.color,
                '--accent': entry.accent
              } as CSSProperties
            }
          >
            <div className="flex min-w-0 items-center gap-1">
              <span
                aria-hidden="true"
                className="size-1.5 flex-none rounded-full"
                style={{ backgroundColor: team.color }}
              />
              <strong className="min-w-0 flex-1 truncate font-mono text-9.92 tracking-[0.04em] text-ink">
                {player.name}
              </strong>
              <span
                className="flex-none font-mono text-7.36 font-bold tracking-[0.06em] uppercase"
                style={{ color: team.color }}
              >
                {team.short}
              </span>
              <button
                type="button"
                aria-pressed={player.rosterReady}
                aria-label={
                  player.rosterReady ? 'Listo, desmarcar' : 'Marcar listo'
                }
                title={
                  player.rosterReady ? 'Listo · desmarcar' : 'Marcar listo'
                }
                className={`${btnClass(
                  player.rosterReady ? 'accent' : 'neutral',
                  'tiny'
                )} flex-none`}
                onClick={(event) => {
                  event.stopPropagation();
                  onToggleReady(player.slot);
                }}
              >
                {player.rosterReady ? '✓' : 'Listo'}
              </button>
            </div>

            <div className="flex min-w-0 items-center gap-1.5">
              <span className="grid size-8 flex-none place-items-center overflow-hidden rounded-md bg-[radial-gradient(circle,color-mix(in_srgb,var(--accent)_22%,transparent),transparent_70%)]">
                <PokemonPortrait
                  entry={entry}
                  fluid
                  className="size-[clamp(24px,3.2vh,34px)]"
                />
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-display text-11.84/tight font-bold text-ink">
                  {entry.name}
                </span>
                <span className="font-mono text-7.36 tracking-[0.06em] text-steel-650">
                  #{String(entry.dex).padStart(3, '0')}
                </span>
              </div>
              <button
                type="button"
                aria-label={`Ver información de ${entry.name}`}
                title="Ver habilidades, stats e instinto"
                className={`${btnClass('ghost', 'tiny')} flex-none`}
                onClick={(event) => {
                  event.stopPropagation();
                  onInfo(player.slot);
                }}
              >
                ⓘ
              </button>
            </div>

            <div className="flex min-w-0 items-center gap-1">
              <button
                type="button"
                title="Cambiar instinto"
                aria-label={`Cambiar instinto de ${entry.name}`}
                onClick={(event) => {
                  event.stopPropagation();
                  onCycleCommon(player.slot, 1);
                }}
                className="flex min-w-0 flex-1 items-center gap-1 rounded-md border px-1 py-0.5 text-left transition-colors hover:brightness-110"
                style={{
                  color: instinct.color,
                  borderColor: `${instinct.color}66`,
                  backgroundColor: `${instinct.color}14`
                }}
              >
                <span aria-hidden="true" className="flex-none text-8.32">
                  {instinct.glyph}
                </span>
                <span className="truncate font-mono text-7.36 tracking-[0.06em] uppercase">
                  {common?.short ?? '—'}
                </span>
              </button>

              <button
                type="button"
                disabled={!rareAvailable}
                title={
                  rareAvailable
                    ? 'Cambiar skin normal / shiny'
                    : 'Esta especie no tiene skin shiny'
                }
                aria-label={
                  rareAvailable
                    ? `Cambiar skin de ${entry.name}`
                    : `${entry.name} no tiene skin shiny`
                }
                onClick={(event) => {
                  event.stopPropagation();
                  onCycleSkin(player.slot, 1);
                }}
                className={`flex flex-none items-center gap-0.5 rounded-md border px-1 py-0.5 font-mono text-7.36 tracking-[0.06em] uppercase transition-colors ${
                  player.skin === 'rare'
                    ? 'border-warning/60 bg-warning/12 text-warning'
                    : rareAvailable
                      ? 'border-line bg-white/3 text-steel-500 hover:text-ink'
                      : 'cursor-not-allowed border-transparent text-steel-750'
                }`}
              >
                {player.skin === 'rare' ? '✦ Shiny' : 'Normal'}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
