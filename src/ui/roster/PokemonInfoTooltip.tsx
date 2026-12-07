import type { CSSProperties, RefObject } from 'react';
import { createPortal } from 'react-dom';
import {
  ABILITY_SLOTS,
  ABILITY_SLOT_LABEL,
  COMMON_ABILITY_OPTIONS,
  abilityForSlot,
  commonAbilityOption
} from '../../game/abilities';
import { abilityPower } from '../../game/abilityRuntime';
import { hasRareModel } from '../../game/modelCatalog';
import { TEAM_INFO, type LobbyPlayer } from '../../game/multiplayer';
import { baseStatsFor, combatStatsFor } from '../../game/pokedex';
import { speedForPokemon } from '../../game/roster';
import type { PokemonEntry } from '../../game/types';
import { TypeBadge } from '../TypeBadge';
import {
  CATEGORY_LABEL,
  INSTINCT_META,
  STAT_LABEL,
  STAT_ORDER
} from './rosterMeta';

export interface TooltipPosition {
  left: number;
  width: number;
  top?: number;
  bottom?: number;
  maxHeight: number;
  above: boolean;
  arrowLeft: number;
}

interface PokemonInfoTooltipProps {
  player: LobbyPlayer;
  entry: PokemonEntry;
  position: TooltipPosition;
  /** Contenedor desplazable; la cruceta lo mueve con la ficha abierta. */
  scrollRef: RefObject<HTMLDivElement | null>;
  onClose: () => void;
}

/**
 * Ficha de consulta del Pokémon seleccionado por un jugador. Es de solo
 * lectura: no cambia instinto ni skin. Se ancla a la tile del tablero y se
 * recoloca cuando el cursor del jugador se mueve.
 */
export function PokemonInfoTooltip({
  player,
  entry,
  position,
  scrollRef,
  onClose
}: PokemonInfoTooltipProps) {
  const team = TEAM_INFO[player.team];
  const common = commonAbilityOption(player.commonAbilityId);
  const stats = combatStatsFor(baseStatsFor(entry.id));
  const speed = speedForPokemon(entry.id);
  const rareAvailable = hasRareModel(entry.id);

  return createPortal(
    <div
      role="dialog"
      aria-label={`Información de ${entry.name}`}
      className="pointer-events-auto fixed z-50 flex flex-col overflow-visible rounded-2xl border bg-[linear-gradient(168deg,rgb(18_27_40/0.99),rgb(7_12_19/0.99))] shadow-[0_24px_70px_rgb(0_0_0/0.6)] animate-pop-in"
      style={
        {
          left: position.left,
          top: position.top,
          bottom: position.bottom,
          width: position.width,
          maxHeight: position.maxHeight,
          borderColor: `color-mix(in srgb, ${team.color} 52%, var(--color-line))`
        } as CSSProperties
      }
    >
      <span
        aria-hidden="true"
        className={`absolute size-3 rotate-45 border bg-night-820 ${
          position.above
            ? '-bottom-1.5 border-l border-b'
            : '-top-1.5 border-r border-t'
        }`}
        style={{
          left: position.arrowLeft,
          borderColor: `color-mix(in srgb, ${team.color} 52%, var(--color-line))`
        }}
      />

      <div
        ref={scrollRef}
        className="min-h-0 flex-1 overflow-y-auto p-2.5 pr-2 [scrollbar-color:var(--color-line-strong)_transparent] scrollbar-thin"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
              <span
                className="font-mono text-8.32 font-bold tracking-[0.08em] uppercase"
                style={{ color: team.color }}
              >
                J{player.slot} · {team.short}
              </span>
              <span className="font-mono text-7.36 tracking-[0.08em] text-steel-650">
                #{String(entry.dex).padStart(3, '0')}
              </span>
            </div>
            <h3 className="mt-0.5 truncate text-16.8/tight">{entry.name}</h3>
            <span className="mt-0.5 flex flex-wrap gap-1">
              {entry.types.map((type) => (
                <TypeBadge key={type} type={type} size="sm" />
              ))}
            </span>
          </div>
          <button
            type="button"
            aria-label="Cerrar información"
            title="Cerrar · X / B"
            className="grid size-6 flex-none place-items-center rounded-md border border-line bg-white/4 font-mono text-11.04 text-steel-400 transition-colors hover:border-line-strong hover:bg-white/9 hover:text-ink"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="mt-2 grid grid-cols-3 gap-1">
          {STAT_ORDER.map((stat) => (
            <div
              key={stat}
              className="rounded-md border border-line/60 bg-white/2.5 px-1 py-0.5 text-center"
            >
              <span className="block font-mono text-7.36 tracking-[0.06em] uppercase text-steel-650">
                {STAT_LABEL[stat]}
              </span>
              <strong className="block font-display text-11.84 leading-none text-ink">
                {stats[stat]}
              </strong>
            </div>
          ))}
        </div>
        <div className="mt-1 flex items-center justify-between gap-2 font-mono text-7.36 tracking-[0.06em] uppercase text-steel-600">
          <span>Nv. 50 · IV 31</span>
          <span>Vel. real {speed.toFixed(1)} u/s</span>
        </div>

        <div className="mt-2 rounded-lg border border-line/70 bg-night-820/70 p-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-7.36 tracking-[0.12em] uppercase text-steel-600">
              Instinto
            </span>
            <span
              className="font-mono text-7.36 tracking-[0.06em] uppercase"
              style={{ color: INSTINCT_META[player.commonAbilityId].color }}
            >
              {common?.name ?? '—'}
            </span>
          </div>
          <div className="mt-1 grid grid-cols-2 gap-1">
            {COMMON_ABILITY_OPTIONS.map((option) => {
              const selected = option.id === player.commonAbilityId;
              const meta = INSTINCT_META[option.id];
              return (
                <span
                  key={option.id}
                  className={`flex min-w-0 items-center gap-1 rounded-md border px-1 py-0.5 ${
                    selected ? 'bg-white/8' : 'border-line/50 bg-white/2'
                  }`}
                  style={
                    selected
                      ? {
                          color: meta.color,
                          borderColor: `${meta.color}88`
                        }
                      : { color: selected ? meta.color : '#71859b' }
                  }
                  title={option.description}
                >
                  <span aria-hidden="true" className="flex-none text-8.32">
                    {meta.glyph}
                  </span>
                  <span className="truncate font-mono text-7.36 tracking-wider uppercase">
                    {option.short}
                  </span>
                  {selected && (
                    <span className="ml-auto font-mono text-7.36">✓</span>
                  )}
                </span>
              );
            })}
          </div>
          <p className="mt-1 text-8.96 leading-[1.35] text-steel-450">
            {common?.description ?? ''}
          </p>
        </div>

        <div className="mt-1.5 flex items-center justify-between gap-2 rounded-lg border border-line/70 bg-night-820/70 px-1.5 py-1">
          <span className="font-mono text-7.36 tracking-[0.12em] uppercase text-steel-600">
            Skin
          </span>
          <span
            className={`rounded-md border px-1.5 py-0.5 font-mono text-7.36 tracking-[0.06em] uppercase ${
              player.skin === 'rare'
                ? 'border-warning/60 bg-warning/12 text-warning'
                : 'border-line bg-white/3 text-steel-400'
            }`}
          >
            {player.skin === 'rare' ? '✦ Shiny' : 'Normal'}
          </span>
          {!rareAvailable && (
            <span className="font-mono text-7.36 tracking-[0.06em] uppercase text-steel-700">
              Sin variante
            </span>
          )}
        </div>

        <ul className="m-0 mt-2 flex list-none flex-col gap-1 p-0">
          {ABILITY_SLOTS.map((slot, slotIndex) => {
            const ability = abilityForSlot(entry.id, slotIndex);
            return (
              <li
                key={slot}
                className="rounded-md border border-line/60 bg-night-820/70 px-1.5 py-1"
              >
                {ability ? (
                  <>
                    <div className="flex items-center gap-1.5">
                      <span className="flex-none font-mono text-7.36 tracking-[0.08em] uppercase text-steel-700">
                        {ABILITY_SLOT_LABEL[slot]}
                      </span>
                      <strong className="min-w-0 flex-1 truncate font-display text-10.56 text-ink">
                        {ability.name}
                      </strong>
                      <TypeBadge
                        type={ability.type}
                        size="sm"
                        className="flex-none"
                      />
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 font-mono text-7.36 tracking-wider uppercase text-steel-550">
                      <span>{CATEGORY_LABEL[ability.category]}</span>
                      {abilityPower(ability) > 0 && (
                        <span>Pot. {abilityPower(ability)}</span>
                      )}
                      <span>{ability.cooldown.toFixed(1)} s</span>
                    </div>
                    <p className="mt-0.5 text-8.96 leading-[1.35] text-steel-450">
                      {ability.description}
                    </p>
                  </>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-7.36 tracking-[0.08em] uppercase text-steel-700">
                      {ABILITY_SLOT_LABEL[slot]}
                    </span>
                    <span className="text-8.96 text-steel-650">
                      Sin asignar
                    </span>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="shrink-0 border-t border-line/70 px-2.5 py-1 font-mono text-7.36 tracking-wider uppercase text-steel-650">
        ↑↓ desplaza · ←→ otro · Y / F instinto · X / B cerrar
      </div>
    </div>,
    document.body
  );
}
