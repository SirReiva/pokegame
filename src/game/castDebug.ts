/**
 * Overlay de depuración de las fases de casteo.
 *
 * Muestra, para cada jugador humano, el tiempo dentro de startup/active, el
 * clip visual del plan y el tiempo que está dibujando el billboard. Se activa
 * con `CONFIG.debug.showCastTimings`.
 */

import { segmentAt } from './castPlan';
import type { MatchPlayerState } from './matchState';

const STYLE = [
  'position:fixed',
  'left:8px',
  'bottom:8px',
  'z-index:9999',
  'pointer-events:none',
  'font:12px/1.35 ui-monospace,Menlo,Consolas,monospace',
  'color:#eaf2ff',
  'background:rgba(8,12,20,0.72)',
  'border:1px solid rgba(160,200,255,0.35)',
  'border-radius:6px',
  'padding:6px 8px',
  'white-space:pre',
  'max-width:46vw',
  'max-height:40vh',
  'overflow:hidden'
].join(';');

export class CastDebugOverlay {
  private readonly root: HTMLDivElement;

  constructor() {
    this.root = document.createElement('div');
    this.root.style.cssText = STYLE;
    this.root.textContent = '';
    this.root.style.display = 'none';
    document.body.appendChild(this.root);
  }

  update(players: readonly MatchPlayerState[]): void {
    const lines: string[] = [];
    for (const player of players) {
      if (player.isBot) continue;
      const cast = player.activeCast;
      if (!cast) {
        lines.push(`${player.name} · idle`);
        continue;
      }
      const phase =
        cast.elapsed < cast.def.startUp.time
          ? 'startup'
          : cast.elapsed < cast.plan.activeEnd
            ? 'active'
            : 'end';
      lines.push(
        `${player.name} · ${cast.def.id} · ${phase} ${cast.elapsed.toFixed(2)}/${cast.plan.endAt.toFixed(2)}s`
      );
      const segment = segmentAt(cast.plan, cast.elapsed);
      const draw =
        player.castClipTime !== null
          ? `${player.castClipTime.toFixed(2)}s`
          : 'auto';
      if (segment) {
        lines.push(
          `  ${segment.clip.name} ${Math.round(segment.clipFrom * 100)}%..${Math.round(segment.clipTo * 100)}% clip-rate ${segment.clipRate.toFixed(2)}/s  draw ${draw}`
        );
      } else {
        lines.push(`  (hueco) draw ${draw}`);
      }
      const impact = cast.plan.impact;
      if (impact) {
        lines.push(
          `  hit ${impact.clip.name} @ ${Math.round(impact.at * 100)}% @ ${cast.effectAt.toFixed(2)}s${cast.fired ? ' · fired' : ''}`
        );
      } else {
        lines.push(`  sin clip de lanzamiento · efecto @ ${cast.effectAt.toFixed(2)}s${cast.fired ? ' · fired' : ''}`);
      }
    }
    this.root.textContent = lines.join('\n');
    this.root.style.display = lines.length > 0 ? 'block' : 'none';
  }

  destroy(): void {
    this.root.remove();
  }
}
