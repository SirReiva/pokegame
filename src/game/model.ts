import * as pc from 'playcanvas';
import { resolveAnimationName } from './animationTimeline';
import { DEG } from './config';
import type { PokemonSkin } from './core/match/config';
import type { TerrainId } from './core/terrain';
import {
  BASE_ANIMATIONS,
  baseAnimationClipName,
  modelEntryFor,
  modelFileFor,
  type PokemonModelEntry
} from './modelCatalog';
import { publicUrl } from './publicUrl';
import type { AnimationName, PokemonEntry } from './types';

/**
 * Carga de los GLB de Pokémon y traducción de sus clips a los nombres de
 * animación que usa el juego.
 *
 * El juego no reproduce frames: solo usa las duraciones y marcadores
 * (`HitFrame`, etc.) del manifiesto como reloj de gameplay. El modelo reparte
 * esos mismos tiempos sobre el clip que le corresponde.
 */

export interface ModelClip {
  /** Nombre original del clip en el GLB, para depurar. */
  name: string;
  track: pc.AnimTrack;
  /** Pista de si el clip está pensado para repetirse (sufijo `_loop`). */
  loop: boolean;
}

export interface ModelBounds {
  minX: number;
  minY: number;
  minZ: number;
  maxX: number;
  maxY: number;
  maxZ: number;
  width: number;
  height: number;
  depth: number;
}

/**
 * Caja de la pose de espera horneada en el GLB (`extras.newpoke.grounding`).
 *
 * Se mide al generar el atlas, con el clip `idle` en t = 0. El runtime solo
 * aplica estos valores: ninguna copia mide el apoyo por su cuenta, así que un
 * bot revelado tarde no puede quedarse con otra altura.
 */
export interface ModelGrounding {
  /** Punto más bajo de la pose, en unidades del GLB. */
  readonly minY: number;
  /** Punto más alto de la pose, en unidades del GLB. */
  readonly maxY: number;
}

export interface ModelAsset {
  readonly entryId: string;
  /** Skin cargada (`rare` = shiny). */
  readonly skin: PokemonSkin;
  readonly asset: pc.Asset;
  readonly container: pc.ContainerResource;
  readonly clips: Partial<Record<AnimationName, ModelClip>>;
  /**
   * Variantes de las animaciones base por terreno. Si un terreno no aparece,
   * se usa el clip `default` de `clips`.
   */
  readonly terrainClips: Partial<
    Record<AnimationName, Partial<Record<TerrainId, ModelClip>>>
  >;
  /** Escala que hay que aplicar a la entidad instanciada. */
  readonly scale: number;
  /** Desplazamiento vertical para que la base del modelo apoye en y = 0. */
  readonly offsetY: number;
  /** Corrección de orientación, en radianes. */
  readonly yawOffset: number;
  /** Multiplicador de la fracción de altura que se hunde en el agua. */
  readonly submergeScale: number;
  readonly bounds: ModelBounds;
  /** Apoyo de la pose de espera; `null` en GLB sin hornear. */
  readonly grounding: ModelGrounding | null;
}

export interface ModelTargetSize {
  /** Altura de referencia en unidades de mundo. */
  height: number;
  /** Ancho de referencia del cuerpo. */
  width: number;
}

/**
 * Sufijos de clip por animación del juego, en orden de preferencia.
 *
 * Los GLB mezclan tres esquemas de nombres:
 * - rutinas de PMD con prefijo (`00030_walk01_loop`, `20030_walk01_loop`...);
 * - PMD sin prefijo (`fi20_walk01`, `ba20_buturi01`...);
 * - clips con hash (Onix) que no se pueden mapear y se ignoran.
 *
 * Algunos exportadores (Sketchfab) anteponen el nombre del armature y la
 * variante (`pm0725_11_00_00030_walk01_loop`); `stripSourcePrefix` los deja en
 * el esquema de rutina antes de mapearlos.
 */
const CLIP_PATTERNS: Readonly<
  Record<
    Exclude<AnimationName, 'idle' | 'hurt' | 'walk' | 'run' | 'faint'>,
    readonly string[]
  >
> = {
  attack: ['attack01', 'ba20_buturi01'],
  quickstrike: ['attack02', 'attack01', 'ba20_buturi01'],
  shock: ['rangeattack01', 'ba21_tokusyu01', 'rangeattack02_loop', 'ba21_tokusyu02'],
  shoot: ['rangeattack01', 'ba21_tokusyu01', 'rangeattack02_start'],
  charge: ['rangeattack02_loop', 'rangeattack02_start', 'ba21_tokusyu02', 'ba21_tokusyu01'],
  strike: ['attack02', 'attack01', 'ba20_buturi01'],
  twirl: ['attack02', 'ba20_buturi01', 'attack01'],
  shake: ['stun01_loop', 'stun01_start', 'ba30_damageS01', 'damage01'],
  punch: ['attack01', 'ba20_buturi01', 'attack02'],
  hop: ['jumpup01_start', 'land02', 'ba01_landA01', 'landA01'],
  // Clip propio de Látigo Cepa en el GLB de Bulbasaur; sin equivalente en el
  // manifiesto, así que solo se usa cuando el modelo lo trae.
  atk3: ['atk3']
};

/** Quita el sufijo de duplicado de Blender (`.001`). */
function withoutDuplicate(name: string): string {
  return name.replace(/\.\d{3}$/, '');
}

/**
 * Normaliza el nombre de un clip: quita el duplicado de Blender y el sufijo de
 * variante de ZA (` [set1]`, ` [set2]`). Sin esto, Gyarados, Kyogre y Rayquaza
 * quedaban sin idle/walk/attack porque todos sus clips llevan ese sufijo.
 */
function normalizeClipName(name: string): string {
  return withoutDuplicate(name).replace(/\s*\[set\d+\]\s*$/i, '');
}

/**
 * Quita el prefijo de exportador tipo `pm0725_11_00_` que añaden algunos GLB
 * (Sketchfab). Los segmentos numéricos se limitan a 1-3 dígitos para no comerse
 * el prefijo de rutina de cinco dígitos (`00030_walk01_loop`).
 *
 * Conserva el sufijo `[set2]`: algunos modelos (Gengar) tienen dos juegos de
 * clips y hay que poder elegir uno concreto desde `clipOverrides`.
 */
function stripSourcePrefix(name: string): string {
  return withoutDuplicate(name).replace(/^pm\d{4}(?:_\d{1,3})*_/i, '');
}

/** Quita el prefijo de rutina (`00000_`, `10000_`, `20000_`) si existe. */
function clipSuffix(name: string): string {
  return normalizeClipName(name).replace(/^\d{5}_/, '');
}

/** Rango de la rutina: sin prefijo (PMD) va primero, luego 00000, 10000... */
function routineRank(name: string): number {
  const match = /^(\d{5})_/.exec(normalizeClipName(name));
  return match ? Number(match[1]) : -1;
}

/** `true` si el clip está pensado para repetirse (sufijo `_loop`). */
function isLoopClip(name: string): boolean {
  return normalizeClipName(name).endsWith('_loop');
}

type TrackEntry = { name: string; track: pc.AnimTrack };

function clipVariants(
  tracks: ReadonlyArray<TrackEntry>,
  suffix: string
): TrackEntry[] {
  return tracks
    .filter((candidate) => clipSuffix(candidate.name) === suffix)
    .sort((a, b) => {
      const rank = routineRank(a.name) - routineRank(b.name);
      return rank !== 0 ? rank : a.name.localeCompare(b.name);
    });
}

function toModelClip(candidate: TrackEntry): ModelClip {
  return {
    name: candidate.name,
    track: candidate.track,
    loop: isLoopClip(candidate.name)
  };
}

/**
 * Busca un clip por su nombre exacto de catálogo. Se comparan los nombres sin
 * el prefijo de exportador para que `pm0725_11_00_00030_walk01_loop` y
 * `00030_walk01_loop` se consideren el mismo clip.
 */
function findClipByName(
  tracks: ReadonlyArray<TrackEntry>,
  clipName: string
): TrackEntry | undefined {
  const target = stripSourcePrefix(clipName);
  return tracks.find(
    (candidate) => stripSourcePrefix(candidate.name) === target
  );
}

function mapClips(
  tracks: ReadonlyArray<TrackEntry>,
  entry: PokemonModelEntry
): {
  clips: Partial<Record<AnimationName, ModelClip>>;
  terrainClips: Partial<
    Record<AnimationName, Partial<Record<TerrainId, ModelClip>>>
  >;
} {
  const clips: Partial<Record<AnimationName, ModelClip>> = {};
  const terrainClips: Partial<
    Record<AnimationName, Partial<Record<TerrainId, ModelClip>>>
  > = {};

  // Animaciones base: el catálogo manda sobre los patrones. Cada una tiene un
  // `default` y, si existe, una variante por terreno.
  for (const animation of BASE_ANIMATIONS) {
    const config = entry.animations[animation];
    const fallback = findClipByName(tracks, config.default);
    if (fallback) clips[animation] = toModelClip(fallback);

    for (const terrain of Object.keys(config) as Array<
      TerrainId | 'default'
    >) {
      if (terrain === 'default') continue;
      const clipName = baseAnimationClipName(entry, animation, terrain);
      if (clipName === config.default) continue;
      const candidate = findClipByName(tracks, clipName);
      if (!candidate) continue;
      const variants = (terrainClips[animation] ??= {});
      variants[terrain] = toModelClip(candidate);
    }
  }

  for (const [animation, patterns] of Object.entries(CLIP_PATTERNS) as Array<
    [AnimationName, readonly string[]]
  >) {
    for (const suffix of patterns) {
      const candidate = clipVariants(tracks, suffix)[0];
      if (!candidate) continue;
      clips[animation] = toModelClip(candidate);
      break;
    }
  }

  // Overrides exactos: permiten elegir un clip concreto cuando el patrón
  // encontraría otro (por ejemplo `attack01 [set2]` en Gengar).
  for (const [animation, clipName] of Object.entries(
    entry.clipOverrides ?? {}
  ) as Array<[AnimationName, string]>) {
    const exact = findClipByName(tracks, clipName);
    if (!exact) continue;
    clips[animation] = toModelClip(exact);
  }

  // Último recurso: si el GLB no tiene ninguno de los nombres esperados, se usa
  // el primer clip válido como idle para no dejar al actor en T-pose.
  if (!clips.idle) {
    const first = tracks.find((track) => track.track?.duration > 0);
    if (first) clips.idle = toModelClip(first);
  }
  return { clips, terrainClips };
}

interface GlbAnimationInfo {
  animationNames: string[];
  bounds: ModelBounds | null;
  grounding: ModelGrounding | null;
}

/** Caja de apoyo horneada por `tools/models/atlas-glb.mjs`. */
function readGrounding(json: {
  extras?: {
    newpoke?: {
      grounding?: {
        minY?: unknown;
        maxY?: unknown;
      };
    };
  };
}): ModelGrounding | null {
  const raw = json.extras?.newpoke?.grounding;
  if (!raw) return null;
  const minY = Number(raw.minY);
  const maxY = Number(raw.maxY);
  if (!Number.isFinite(minY) || !Number.isFinite(maxY) || maxY < minY) {
    return null;
  }
  return { minY, maxY };
}

/** Lee el JSON embebido del GLB sin depender de la implementación del motor. */
function readGlbInfo(buffer: ArrayBuffer): GlbAnimationInfo {
  const view = new DataView(buffer);
  if (buffer.byteLength < 12 || view.getUint32(0, true) !== 0x46546c67) {
    return { animationNames: [], bounds: null, grounding: null };
  }

  let offset = 12;
  while (offset + 8 <= buffer.byteLength) {
    const length = view.getUint32(offset, true);
    const type = view.getUint32(offset + 4, true);
    if (type === 0x4e4f534a) {
      try {
        const json = JSON.parse(
          new TextDecoder().decode(new Uint8Array(buffer, offset + 8, length))
        ) as {
          animations?: Array<{ name?: string }>;
          accessors?: Array<{
            min?: number[];
            max?: number[];
          }>;
          meshes?: Array<{
            primitives?: Array<{ attributes?: Record<string, number> }>;
          }>;
          extras?: {
            newpoke?: {
              grounding?: {
                minY?: unknown;
                maxY?: unknown;
              };
            };
          };
        };
        return {
          animationNames: (json.animations ?? []).map(
            (animation) => animation.name ?? ''
          ),
          bounds: readBounds(json),
          grounding: readGrounding(json)
        };
      } catch {
        return { animationNames: [], bounds: null, grounding: null };
      }
    }
    offset += 8 + length;
  }
  return { animationNames: [], bounds: null, grounding: null };
}

/**
 * Caja de la pose base a partir de los accessors de posición del glTF.
 *
 * Se ignoran las transformaciones de nodo: el atlas hornea la escala de bind en
 * `POSITION` cuando no es 1 (ver `tools/models/atlas-glb.mjs`), así que en los
 * GLB publicados el accessor ya está en unidades de mundo. Es solo una
 * referencia para escalar.
 */
function readBounds(json: {
  accessors?: Array<{ min?: number[]; max?: number[] }>;
  meshes?: Array<{ primitives?: Array<{ attributes?: Record<string, number> }> }>;
}): ModelBounds | null {
  const accessors = json.accessors ?? [];
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;

  for (const mesh of json.meshes ?? []) {
    for (const primitive of mesh.primitives ?? []) {
      const index = primitive.attributes?.POSITION;
      if (index === undefined) continue;
      const accessor = accessors[index];
      if (!accessor?.min || !accessor.max) continue;
      minX = Math.min(minX, accessor.min[0]);
      minY = Math.min(minY, accessor.min[1]);
      minZ = Math.min(minZ, accessor.min[2]);
      maxX = Math.max(maxX, accessor.max[0]);
      maxY = Math.max(maxY, accessor.max[1]);
      maxZ = Math.max(maxZ, accessor.max[2]);
    }
  }

  if (!Number.isFinite(minX) || !Number.isFinite(maxX)) return null;
  return {
    minX,
    minY,
    minZ,
    maxX,
    maxY,
    maxZ,
    width: Math.max(0.001, maxX - minX),
    height: Math.max(0.001, maxY - minY),
    depth: Math.max(0.001, maxZ - minZ)
  };
}

/**
 * Escala que conserva el tamaño relativo del roster sin deformar modelos largos
 * (Onix, Gyarados, Rayquaza). Se combina la escala por altura con la escala por
 * huella horizontal mediante una media geométrica: los modelos compactos mandan
 * por altura y las serpientes no se convierten en rascacielos.
 */
function computeScale(
  bounds: ModelBounds,
  target: ModelTargetSize,
  entry: { scale?: number }
): number {
  const footprint = Math.max(bounds.width, bounds.depth);
  const byHeight = target.height / bounds.height;
  const byWidth = target.width / Math.max(0.001, footprint);
  const scale = Math.sqrt(byHeight * byWidth) * (entry.scale ?? 1);
  return Number.isFinite(scale) && scale > 0 ? scale : 1;
}

/** Descarga el GLB con progreso real y lo entrega como blob local. */
async function fetchModelBlob(
  url: string,
  onProgress?: (loaded: number, total: number) => void
): Promise<Blob> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`No se pudo cargar ${url} (HTTP ${response.status})`);
  }

  const total = Number(response.headers.get('content-length')) || 0;
  if (!response.body) {
    return new Blob([await response.arrayBuffer()], {
      type: 'model/gltf-binary'
    });
  }

  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    chunks.push(value);
    received += value.byteLength;
    onProgress?.(received, total);
  }
  return new Blob(chunks as BlobPart[], { type: 'model/gltf-binary' });
}

function loadContainerAsset(
  app: pc.AppBase,
  blob: Blob
): Promise<pc.Asset> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    app.assets.loadFromUrl(url, 'container', (error, asset) => {
      URL.revokeObjectURL(url);
      if (error || !asset) {
        reject(
          new Error(
            `PlayCanvas no pudo procesar el GLB. ${error ?? 'Asset vacío'}`
          )
        );
        return;
      }
      resolve(asset);
    });
  });
}

/**
 * Carga el modelo de una especie y prepara su tabla de clips.
 *
 * Devuelve `null` si la especie no está registrada en el catálogo. Los fallos
 * de red o de parseo se propagan para que la pantalla de carga avise en vez de
 * empezar una partida sin cuerpos.
 */
export async function loadModelAsset(
  app: pc.AppBase,
  entry: PokemonEntry,
  target: ModelTargetSize,
  onProgress?: (fraction: number) => void,
  skin: PokemonSkin = 'normal'
): Promise<ModelAsset | null> {
  const modelEntry = modelEntryFor(entry.id);
  if (!modelEntry) return null;

  const file = modelFileFor(entry.id, skin) ?? modelEntry.file;
  const url = publicUrl(`models/${file}`);
  const blob = await fetchModelBlob(url, (loaded, total) => {
    if (total > 0) onProgress?.(Math.min(1, loaded / total));
  });
  const buffer = await blob.arrayBuffer();
  const info = readGlbInfo(buffer);

  const asset = await loadContainerAsset(app, blob);
  const container = asset.resource as pc.ContainerResource;
  const animationAssets = container.animations ?? [];
  const tracks = animationAssets.map((animationAsset, index) => ({
    name: stripSourcePrefix(
      info.animationNames[index] ?? animationAsset.name ?? `clip-${index}`
    ),
    track: animationAsset.resource as pc.AnimTrack
  }));
  const validTracks = tracks.filter(
    (candidate) => candidate.track && candidate.track.duration > 0
  );

  if (validTracks.length === 0) {
    disposeLoadedAsset(app, asset);
    throw new Error(`El modelo de ${entry.name} no contiene animaciones.`);
  }

  const { clips, terrainClips } = mapClips(validTracks, modelEntry);
  const bounds = info.bounds ?? {
    minX: -0.5,
    minY: 0,
    minZ: -0.5,
    maxX: 0.5,
    maxY: 1,
    maxZ: 0.5,
    width: 1,
    height: 1,
    depth: 1
  };
  const scale = computeScale(bounds, target, modelEntry);

  return {
    entryId: entry.id,
    skin,
    asset,
    container,
    clips,
    terrainClips,
    scale,
    offsetY: -bounds.minY * scale,
    yawOffset: (modelEntry.yawOffsetDeg ?? 0) * DEG,
    submergeScale: modelEntry.submergeScale ?? 1,
    bounds,
    grounding: info.grounding
  };
}

function disposeLoadedAsset(app: pc.AppBase, asset: pc.Asset): void {
  const resource = asset.resource as unknown as {
    animations?: pc.Asset[];
    materials?: pc.Asset[];
    renders?: pc.Asset[];
    textures?: pc.Asset[];
  } | null;
  if (resource) {
    for (const subAsset of [
      ...(resource.animations ?? []),
      ...(resource.materials ?? []),
      ...(resource.renders ?? []),
      ...(resource.textures ?? [])
    ]) {
      subAsset.unload();
      app.assets.remove(subAsset);
    }
  }
  asset.unload();
  app.assets.remove(asset);
}

export function disposeModelAsset(app: pc.AppBase, model: ModelAsset): void {
  disposeLoadedAsset(app, model.asset);
}

/**
 * Clip resuelto del modelo, aplicando los mismos fallbacks que el billboard.
 *
 * `state` identifica el estado del grafo de animación. Las variantes por
 * terreno usan un estado propio (`walk__waterLow`) para que PlayCanvas cambie
 * de clip aunque la animación de gameplay siga siendo `walk`.
 */
export interface ResolvedModelClip {
  animation: AnimationName;
  clip: ModelClip;
  state: string;
}

export function resolveModelClip(
  model: ModelAsset,
  name: AnimationName,
  terrain?: TerrainId
): ResolvedModelClip | null {
  const resolved = resolveAnimationName(name, (candidate) =>
    Boolean(model.clips[candidate])
  );
  const variant = terrain ? model.terrainClips[resolved]?.[terrain] : undefined;
  const clip = variant ?? model.clips[resolved];
  if (!clip) return null;
  return {
    animation: resolved,
    clip,
    state: variant ? `${resolved}__${terrain}` : resolved
  };
}
