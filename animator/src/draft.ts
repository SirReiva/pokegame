import { compileAbilityMontage } from '../../src/game/abilityMontage';
import type { AbilityMontage } from '../../src/game/core/abilityMontage';
import type { ClipSection } from '../../src/game/core/abilityMontage';
import type { CastSegment } from '../../src/game/core/castPlan';
import {
  TERRAINS,
  type ActiveMode,
  type ClipDraft,
  type Fit,
  type ModelClipInfo,
  type MontageDraft,
  type PreviewBuild,
  type PreviewTerrain,
  type SlotKey,
  type TerrainId
} from './types';

export function emptyClip(clipName: string, hitAt = 0.5): ClipDraft {
  return {
    default: clipName,
    hitAt,
    variants: {},
    fit: 'stretch',
    hold: false,
    playback: 1
  };
}

export function createDraft(
  modelId: string,
  abilityId: string,
  clips: ModelClipInfo[]
): MontageDraft {
  const fallback =
    clips.find((clip) => /attack01|attack02|attack03/i.test(clip.name)) ??
    clips.find((clip) => /attack/i.test(clip.name)) ??
    clips[0] ??
    null;

  return {
    modelId,
    abilityId,
    startup: 0.2,
    activeTime: 0.3,
    windup: fallback ? emptyClip(fallback.name) : null,
    active: {
      mode: 'single',
      single: fallback ? emptyClip(fallback.name) : null,
      loop: null,
      tail: null
    }
  };
}

export function resolveClipName(
  clip: ClipDraft,
  terrain: PreviewTerrain
): string {
  if (terrain === 'default') return clip.default;
  return clip.variants[terrain] ?? clip.default;
}

export function clipForSlot(
  draft: MontageDraft,
  slot: SlotKey
): ClipDraft | null {
  switch (slot) {
    case 'windup':
      return draft.windup;
    case 'active-single':
      return draft.active.mode === 'single' ? draft.active.single : null;
    case 'active-loop':
      return draft.active.mode === 'loop-tail' ? draft.active.loop : null;
    case 'active-tail':
      return draft.active.mode === 'loop-tail' ? draft.active.tail : null;
  }
}

export function setClipForSlot(
  draft: MontageDraft,
  slot: SlotKey,
  clip: ClipDraft | null
): void {
  switch (slot) {
    case 'windup':
      draft.windup = clip;
      break;
    case 'active-single':
      draft.active.single = clip;
      if (clip) draft.active.mode = 'single';
      break;
    case 'active-loop':
      draft.active.loop = clip;
      if (clip) draft.active.mode = 'loop-tail';
      break;
    case 'active-tail':
      draft.active.tail = clip;
      if (clip) draft.active.mode = 'loop-tail';
      break;
  }
}

function findClipInfo(
  name: string,
  clips: ModelClipInfo[]
): ModelClipInfo | null {
  return clips.find((clip) => clip.name === name) ?? null;
}

function clipNaturalDuration(
  clip: ClipDraft,
  clips: ModelClipInfo[],
  terrain: PreviewTerrain
): number {
  const info = findClipInfo(resolveClipName(clip, terrain), clips);
  return info?.duration ?? 0;
}

/**
 * Compila un borrador a segmentos de preview usando el mismo compilador que el
 * juego. Así `fit`, `hold`, `playback` y `hitAt` se ven exactamente como se
 * reproducirán en partida.
 *
 * Las dos únicas ventanas de gameplay son:
 * - `[0, startup]` para windup.
 * - `[startup, startup + active]` para active.
 */
export function buildPreview(
  draft: MontageDraft,
  clips: ModelClipInfo[],
  terrain: PreviewTerrain
): PreviewBuild {
  const warnings: string[] = [];
  const effectAt = Math.max(0, draft.startup);
  const endAt = effectAt + Math.max(0, draft.activeTime);

  if (effectAt > 0 && !draft.windup) {
    warnings.push('Hay startup pero el windup está vacío: se verá un hueco.');
  } else if (effectAt <= 0 && draft.windup) {
    warnings.push('Hay windup pero startup es 0: no tiene ventana.');
  }
  if (draft.windup && effectAt > 0) {
    const hitAt = Math.max(0, Math.min(1, draft.windup.hitAt));
    const natural =
      clipNaturalDuration(draft.windup, clips, terrain) * hitAt;
    if (natural > effectAt + 1e-4) {
      warnings.push(
        `El windup dura ${natural.toFixed(2)}s y la ventana de startup solo ${effectAt.toFixed(2)}s: se recortará.`
      );
    }
  }

  if (draft.active.mode === 'single' && !draft.active.single) {
    warnings.push('La ventana activa está vacía.');
  }
  if (draft.active.mode === 'loop-tail' && !draft.active.loop) {
    if (draft.active.tail) {
      warnings.push('No hay loop: el tail ocupa toda la ventana activa.');
    } else {
      warnings.push('El modo loop + tail no tiene clips.');
    }
  }
  if (draft.active.mode === 'loop-tail' && draft.active.tail) {
    const tailNatural = clipNaturalDuration(
      draft.active.tail,
      clips,
      terrain
    );
    if (tailNatural > draft.activeTime + 1e-4) {
      warnings.push(
        `El tail dura ${tailNatural.toFixed(2)}s y la ventana activa solo ${draft.activeTime.toFixed(2)}s: se recortará.`
      );
    }
  }
  if (endAt <= effectAt) {
    warnings.push('La ventana activa es 0: no se verá ningún clip.');
  }

  const montage = montageOf(draft, terrain);
  if (!montage) return { segments: [], endAt, warnings };

  const plan = compileAbilityMontage(
    montage,
    { startup: effectAt, active: Math.max(0, draft.activeTime) },
    {
      clipDuration: (clip) =>
        findClipInfo(clip.name, clips)?.duration ?? null
    }
  );

  const segments: PreviewBuild['segments'] = [];
  for (const segment of plan.segments) {
    const info = findClipInfo(segment.clip.name, clips);
    if (!info) {
      warnings.push(`Falta el clip "${segment.clip.name}" en el GLB seleccionado.`);
      continue;
    }
    segments.push({
      slot: slotFor(segment, draft, effectAt, terrain),
      clipInfo: info,
      startAt: segment.startAt,
      endAt: segment.endAt,
      clipFrom: segment.clipFrom,
      clipTo: segment.clipTo,
      loop: segment.loop,
      playback: segment.playback
    });
  }

  return { segments, endAt, warnings };
}

function sectionOf(
  clip: ClipDraft,
  terrain: PreviewTerrain
): ClipSection {
  return {
    clip: { name: resolveClipName(clip, terrain), hitAt: clip.hitAt },
    fit: clip.fit,
    hold: clip.hold,
    playback: clip.playback
  };
}

function montageOf(
  draft: MontageDraft,
  terrain: PreviewTerrain
): AbilityMontage | null {
  if (draft.active.mode === 'single') {
    if (!draft.active.single) return null;
    if (draft.windup && sameSection(draft.windup, draft.active.single)) {
      return { cast: sectionOf(draft.windup, terrain) };
    }
    const active = sectionOf(draft.active.single, terrain);
    return draft.windup
      ? { windup: sectionOf(draft.windup, terrain), active }
      : { active };
  }

  const loop = draft.active.loop;
  const tail = draft.active.tail;
  if (!loop) {
    return tail ? { active: sectionOf(tail, terrain) } : null;
  }
  return {
    active: tail
      ? { loop: sectionOf(loop, terrain), tail: sectionOf(tail, terrain) }
      : { loop: sectionOf(loop, terrain) }
  };
}

function slotFor(
  segment: CastSegment,
  draft: MontageDraft,
  effectAt: number,
  terrain: PreviewTerrain
): SlotKey {
  if (effectAt > 1e-5 && segment.endAt <= effectAt + 1e-5) return 'windup';
  if (draft.active.mode === 'single') return 'active-single';
  if (segment.loop) return 'active-loop';
  const tail = draft.active.tail;
  if (!draft.active.loop && tail) return 'active-tail';
  if (tail && segment.clip.name === resolveClipName(tail, terrain)) {
    return 'active-tail';
  }
  return 'active-loop';
}

export function segmentAt(
  segments: PreviewBuild['segments'],
  time: number
): PreviewBuild['segments'][number] | null {
  for (const segment of segments) {
    if (time >= segment.startAt && time < segment.endAt) return segment;
  }
  return null;
}

export function draftKey(modelId: string, abilityId: string): string {
  return `newpoke:animator:${modelId}:${abilityId}`;
}

export function saveDraft(draft: MontageDraft): void {
  localStorage.setItem(draftKey(draft.modelId, draft.abilityId), JSON.stringify(draft));
}

function withHitAt(clip: ClipDraft | null | undefined): ClipDraft | null {
  if (!clip) return null;
  return {
    ...clip,
    hitAt: typeof clip.hitAt === 'number' ? clip.hitAt : 0.5
  };
}

export function loadDraft(
  modelId: string,
  abilityId: string
): MontageDraft | null {
  const raw = localStorage.getItem(draftKey(modelId, abilityId));
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as MontageDraft;
    return {
      ...parsed,
      modelId,
      abilityId,
      windup: withHitAt(parsed.windup),
      active: {
        mode: parsed.active?.mode ?? 'single',
        single: withHitAt(parsed.active?.single),
        loop: withHitAt(parsed.active?.loop),
        tail: withHitAt(parsed.active?.tail)
      }
    };
  } catch {
    return null;
  }
}

function sectionLiteral(clip: ClipDraft): string {
  const hitAt = Math.round(clip.hitAt * 100) / 100;
  const clipParts = [`name: ${JSON.stringify(clip.default)}`];
  const terrainParts: string[] = [];
  for (const terrain of TERRAINS) {
    const value = clip.variants[terrain];
    if (value) terrainParts.push(`${terrain}: ${JSON.stringify(value)}`);
  }
  if (terrainParts.length > 0) {
    clipParts.push(`terrain: { ${terrainParts.join(', ')} }`);
  }
  clipParts.push(`hitAt: ${hitAt}`);

  const parts = [`clip: { ${clipParts.join(', ')} }`];
  if (clip.fit !== 'stretch') parts.push(`fit: ${JSON.stringify(clip.fit)}`);
  if (clip.hold) parts.push('hold: true');
  if (clip.playback !== 1) parts.push(`playback: ${clip.playback}`);
  return `{ ${parts.join(', ')} }`;
}

function sameSection(a: ClipDraft, b: ClipDraft): boolean {
  if (
    a.default !== b.default ||
    a.hitAt !== b.hitAt ||
    a.fit !== b.fit ||
    a.hold !== b.hold ||
    a.playback !== b.playback
  ) {
    return false;
  }
  for (const terrain of TERRAINS) {
    if (a.variants[terrain] !== b.variants[terrain]) return false;
  }
  return true;
}

function constName(abilityId: string): string {
  const cleaned = abilityId
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toUpperCase();
  return cleaned || 'NUEVA_HABILIDAD';
}

export function exportTs(draft: MontageDraft): string {
  const lines: string[] = [];
  lines.push(`// Generado por animator · ${draft.modelId} · ${draft.abilityId}`);
  lines.push(`export const ${constName(draft.abilityId)}: AbilityMontage = {`);

  // Mismo clip en windup y activo = una sola animación para todo el casteo.
  const single =
    draft.active.mode === 'single' ? draft.active.single : null;
  if (draft.windup && single && sameSection(draft.windup, single)) {
    lines.push(`  cast: ${sectionLiteral(draft.windup)}`);
  } else {
    if (draft.windup) {
      lines.push(`  windup: ${sectionLiteral(draft.windup)},`);
    }

    if (draft.active.mode === 'single') {
      if (draft.active.single) {
        lines.push(`  active: ${sectionLiteral(draft.active.single)}`);
      }
    } else if (!draft.active.loop && draft.active.tail) {
      // Un tail sin loop ocupa toda la ventana activa; es la misma lectura que
      // hace la preview y evita exportar un `{ tail }` inválido.
      lines.push(`  active: ${sectionLiteral(draft.active.tail)}`);
    } else {
      lines.push('  active: {');
      if (draft.active.loop) {
        lines.push(`    loop: ${sectionLiteral(draft.active.loop)},`);
      }
      if (draft.active.tail) {
        lines.push(`    tail: ${sectionLiteral(draft.active.tail)}`);
      }
      lines.push('  }');
    }
  }

  lines.push('};');
  return lines.join('\n');
}

export function exportJson(draft: MontageDraft): string {
  return JSON.stringify(draft, null, 2);
}

export function fitLabel(fit: Fit): string {
  switch (fit) {
    case 'natural':
      return 'Natural';
    case 'stretch':
      return 'Estirar';
    case 'trimStart':
      return 'Recortar inicio';
    case 'trimEnd':
      return 'Recortar final';
  }
}

export function modeLabel(mode: ActiveMode): string {
  return mode === 'single' ? 'Un clip' : 'Loop + tail';
}

export function isTerrain(value: string): value is TerrainId {
  return (TERRAINS as readonly string[]).includes(value);
}
