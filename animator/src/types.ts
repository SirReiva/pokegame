import type * as pc from 'playcanvas';

/** Terrenos que pueden variar el clip de una habilidad. */
export const TERRAINS = [
  'waterLow',
  'waterHigh',
  'jungle',
  'lane',
  'road',
  'sand',
  'base',
  'tallGrass'
] as const;

export type TerrainId = (typeof TERRAINS)[number];
export type PreviewTerrain = 'default' | TerrainId;

export type Fit = 'natural' | 'stretch' | 'trimStart' | 'trimEnd';

export type SlotKey =
  | 'windup'
  | 'active-single'
  | 'active-loop'
  | 'active-tail';

export type ActiveMode = 'single' | 'loop-tail';

/** Un clip del montage con sus variantes de terreno. */
export interface ClipDraft {
  default: string;
  /** Fracción 0..1 del clip donde ocurre el impacto. */
  hitAt: number;
  variants: Partial<Record<TerrainId, string>>;
  fit: Fit;
  hold: boolean;
  playback: number;
}

export interface MontageDraft {
  modelId: string;
  abilityId: string;
  startup: number;
  activeTime: number;
  windup: ClipDraft | null;
  active: {
    mode: ActiveMode;
    single: ClipDraft | null;
    loop: ClipDraft | null;
    tail: ClipDraft | null;
  };
}

export interface ModelClipInfo {
  /** Estado interno de PlayCanvas. */
  state: string;
  /** Nombre literal del clip en el GLB. */
  name: string;
  track: pc.AnimTrack;
  duration: number;
  loop: boolean;
}

export interface PreviewSegment {
  slot: SlotKey;
  clipInfo: ModelClipInfo;
  startAt: number;
  endAt: number;
  /** Fracción inicial/final del clip que se dibuja. */
  clipFrom: number;
  clipTo: number;
  loop: boolean;
  /** Velocidad del bucle; 1 en los tramos que no repiten. */
  playback: number;
}

export interface PreviewBuild {
  segments: PreviewSegment[];
  endAt: number;
  warnings: string[];
}
