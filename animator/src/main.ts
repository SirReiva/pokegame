import { POKEMON_MODELS, modeledPokemonIds } from '../../src/game/modelCatalog';
import { AnimatorScene } from './scene';
import {
  buildPreview,
  clipForSlot,
  createDraft,
  emptyClip,
  exportJson,
  exportTs,
  fitLabel,
  loadDraft,
  resolveClipName,
  saveDraft,
  segmentAt,
  setClipForSlot
} from './draft';
import {
  TERRAINS,
  type ActiveMode,
  type Fit,
  type ModelClipInfo,
  type MontageDraft,
  type PreviewBuild,
  type PreviewTerrain,
  type SlotKey
} from './types';

interface ManifestPokemon {
  id: string;
  name: string;
}

interface Manifest {
  pokemon: ManifestPokemon[];
}

const SLOT_LABELS: Record<SlotKey, string> = {
  windup: 'Windup',
  'active-single': 'Activo',
  'active-loop': 'Loop',
  'active-tail': 'Tail'
};

const FIT_OPTIONS: Array<{ value: Fit; label: string }> = [
  { value: 'stretch', label: fitLabel('stretch') },
  { value: 'natural', label: fitLabel('natural') },
  { value: 'trimStart', label: fitLabel('trimStart') },
  { value: 'trimEnd', label: fitLabel('trimEnd') }
];

function $<T extends HTMLElement>(id: string): T {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Falta #${id} en animator/index.html`);
  return element as T;
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function field(label: string, control: HTMLElement): HTMLLabelElement {
  const wrapper = el('label', 'field');
  wrapper.append(el('span', undefined, label), control);
  return wrapper;
}

function select(
  options: Array<{ value: string; label: string }>,
  value: string,
  onChange: (value: string) => void
): HTMLSelectElement {
  const element = el('select');
  for (const option of options) {
    const item = el('option', undefined, option.label);
    item.value = option.value;
    element.append(item);
  }
  element.value = value;
  element.addEventListener('change', () => onChange(element.value));
  return element;
}

function numeric(
  value: number,
  min: number,
  max: number,
  step: number,
  onChange: (value: number) => void
): HTMLInputElement {
  const input = el('input');
  input.type = 'number';
  input.min = String(min);
  input.max = String(max);
  input.step = String(step);
  input.value = String(value);
  input.addEventListener('input', () => {
    const parsed = Number(input.value);
    if (!Number.isFinite(parsed)) return;
    onChange(Math.max(min, Math.min(max, parsed)));
  });
  return input;
}

const canvas = $<HTMLCanvasElement>('viewport');
const modelSelect = $<HTMLSelectElement>('model-select');
const abilityInput = $<HTMLInputElement>('ability-id');
const clipSearch = $<HTMLInputElement>('clip-search');
const clipList = $<HTMLDivElement>('clip-list');
const clipCount = $<HTMLSpanElement>('clip-count');
const stageStatus = $<HTMLDivElement>('stage-status');
const playButton = $<HTMLButtonElement>('play');
const timeLabel = $<HTMLSpanElement>('time-label');
const timeline = $<HTMLDivElement>('timeline');
const timelineWindup = $<HTMLDivElement>('timeline-windup');
const timelineActive = $<HTMLDivElement>('timeline-active');
const timelineSegments = $<HTMLDivElement>('timeline-segments');
const timelinePlayhead = $<HTMLDivElement>('timeline-playhead');
const previewTerrainSelect = $<HTMLSelectElement>('preview-terrain');
const previewModeSelect = $<HTMLSelectElement>('preview-mode');
const startupInput = $<HTMLInputElement>('startup');
const activeTimeInput = $<HTMLInputElement>('active-time');
const activeModeSelect = $<HTMLSelectElement>('active-mode');
const slotTabs = $<HTMLDivElement>('slot-tabs');
const clipEditor = $<HTMLElement>('clip-editor');
const warningsBox = $<HTMLElement>('warnings');
const summaryBox = $<HTMLElement>('summary');
const draftStatus = $<HTMLSpanElement>('draft-status');
const toast = $<HTMLDivElement>('toast');

let scene: AnimatorScene | null = null;
let manifest: Manifest = { pokemon: [] };
let models: Array<{ id: string; name: string }> = [];
let clips: ModelClipInfo[] = [];
let draft: MontageDraft | null = null;
let previewBuild: PreviewBuild = { segments: [], endAt: 0, warnings: [] };
let focusedSlot: SlotKey = 'windup';
let editingVariant: PreviewTerrain = 'default';
let previewTerrain: PreviewTerrain = 'default';
let previewMode: 'montage' | 'clip' = 'montage';
let selectedClipName: string | null = null;
let previewTime = 0;
let previewPlaying = true;
let toastTimer = 0;
let modelLoadToken = 0;

function setStatus(text: string): void {
  stageStatus.textContent = text;
}

function showToast(text: string): void {
  toast.textContent = text;
  toast.classList.add('is-visible');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2200);
}

function selectClip(name: string | null): ModelClipInfo | null {
  return clips.find((clip) => clip.name === name) ?? null;
}

function previewDuration(): number {
  if (previewMode === 'clip') return selectClip(selectedClipName)?.duration ?? 0;
  return previewBuild.endAt;
}

function updatePlayButton(): void {
  playButton.textContent = previewPlaying ? '❚❚' : '▶';
  playButton.classList.toggle('is-playing', previewPlaying);
  playButton.setAttribute(
    'aria-label',
    previewPlaying ? 'Pausar previsualización' : 'Reproducir previsualización'
  );
}

function renderTimeline(): void {
  timelineSegments.replaceChildren();

  const duration = previewDuration();
  const showMontage = previewMode === 'montage' && duration > 0;

  timelineWindup.style.width = showMontage
    ? `${(Math.max(0, draft?.startup ?? 0) / duration) * 100}%`
    : '0%';
  timelineActive.style.width = showMontage
    ? `${(Math.max(0, draft?.activeTime ?? 0) / duration) * 100}%`
    : '0%';

  if (duration <= 0) {
    timelinePlayhead.style.left = '0%';
    timeLabel.textContent = '0.00 / 0.00 s';
    return;
  }

  if (previewMode === 'montage') {
    for (const segment of previewBuild.segments) {
      const block = el('div', 'tl-segment');
      block.style.left = `${(segment.startAt / duration) * 100}%`;
      block.style.width = `${((segment.endAt - segment.startAt) / duration) * 100}%`;
      block.classList.add(`slot-${segment.slot}`);
      block.title = `${SLOT_LABELS[segment.slot]} · ${segment.clipInfo.name} · ${segment.startAt.toFixed(2)}–${segment.endAt.toFixed(2)}s${segment.loop ? ' · loop' : ''}`;
      block.append(el('span', undefined, segment.clipInfo.name));
      timelineSegments.append(block);
    }
  } else if (selectedClipName) {
    const block = el('div', 'tl-segment slot-clip');
    block.style.left = '0%';
    block.style.width = '100%';
    block.append(el('span', undefined, selectedClipName));
    timelineSegments.append(block);
  }

  updatePlayhead();
}

function updatePlayhead(): void {
  const duration = previewDuration();
  const fraction = duration > 0 ? Math.min(1, Math.max(0, previewTime / duration)) : 0;
  timelinePlayhead.style.left = `${fraction * 100}%`;
  timeLabel.textContent = `${previewTime.toFixed(2)} / ${duration.toFixed(2)} s`;
}

function applyPreview(): void {
  if (!scene || !draft) return;

  if (previewMode === 'clip') {
    const clip = selectClip(selectedClipName);
    if (!clip) {
      scene.setIdle();
      return;
    }
    const time = clip.duration > 0 ? previewTime % clip.duration : 0;
    scene.setManualClip(clip, time, true);
    return;
  }

  const segment = segmentAt(previewBuild.segments, previewTime);
  if (!segment) {
    scene.setIdle();
    return;
  }

  const window = segment.endAt - segment.startAt;
  const duration = segment.clipInfo.duration;
  const from = segment.clipFrom * duration;
  const to = segment.clipTo * duration;
  let local = previewTime - segment.startAt;
  if (segment.loop) {
    const span = Math.max(0, to - from);
    local =
      span > 0
        ? from + ((local * Math.max(0.05, segment.playback)) % span)
        : from;
  } else {
    local = window > 0 ? from + (local / window) * (to - from) : from;
  }
  scene.setManualClip(segment.clipInfo, local, segment.loop);
}

function onFrame(dt: number): void {
  if (!draft) return;
  const duration = previewDuration();
  if (previewPlaying && duration > 0) {
    previewTime += dt;
    if (previewTime >= duration) previewTime = 0;
  }
  applyPreview();
  updatePlayhead();
}

function rebuildPreview(): void {
  if (!draft) return;
  previewBuild = buildPreview(draft, clips, previewTerrain);
  if (previewMode === 'montage' && previewTime > previewBuild.endAt) {
    previewTime = 0;
  }
}

function refreshPreview(): void {
  if (!draft) return;
  saveDraft(draft);
  rebuildPreview();
  renderTimeline();
  renderSummary();
  renderWarnings();
  applyPreview();
}

function renderAll(): void {
  if (!draft) return;
  syncInputs();
  renderInspector();
  renderClipList();
  rebuildPreview();
  renderTimeline();
  renderSummary();
  renderWarnings();
  applyPreview();
  updatePlayButton();
}

function syncInputs(): void {
  if (!draft) return;
  startupInput.value = String(draft.startup);
  activeTimeInput.value = String(draft.activeTime);
  activeModeSelect.value = draft.active.mode;
  previewModeSelect.value = previewMode;
  previewTerrainSelect.value = previewTerrain;
  abilityInput.value = draft.abilityId;
  draftStatus.textContent = `${draft.modelId}/${draft.abilityId}`;
}

function renderClipList(): void {
  const query = clipSearch.value.trim().toLowerCase();
  const visible = clips.filter((clip) => clip.name.toLowerCase().includes(query));
  clipCount.textContent = `${visible.length}/${clips.length}`;
  clipList.replaceChildren();

  if (visible.length === 0) {
    clipList.append(el('p', 'empty', 'No hay clips que coincidan.'));
    return;
  }

  for (const clip of visible) {
    const row = el('div', 'clip-row');
    if (clip.name === selectedClipName) row.classList.add('is-selected');

    const main = el('button', 'clip-main');
    const name = el('span', 'clip-name', clip.name);
    const meta = el(
      'span',
      'clip-meta',
      `${clip.duration.toFixed(2)}s${clip.loop ? ' · loop' : ''}`
    );
    main.append(name, meta);
    main.title = 'Asignar al slot seleccionado';
    main.addEventListener('click', () => {
      selectedClipName = clip.name;
      assignClipToFocused(clip.name);
    });

    const play = el('button', 'clip-play', '▶');
    play.title = 'Previsualizar este clip suelto';
    play.setAttribute('aria-label', `Previsualizar ${clip.name}`);
    play.addEventListener('click', (event) => {
      event.stopPropagation();
      selectedClipName = clip.name;
      previewMode = 'clip';
      previewModeSelect.value = 'clip';
      previewTime = 0;
      previewPlaying = true;
      updatePlayButton();
      renderTimeline();
      applyPreview();
    });

    row.append(main, play);
    clipList.append(row);
  }
}

function assignClipToFocused(name: string): void {
  if (!draft) return;

  if (focusedSlot === 'active-loop' || focusedSlot === 'active-tail') {
    draft.active.mode = 'loop-tail';
  } else if (focusedSlot === 'active-single') {
    draft.active.mode = 'single';
  }

  let clip = clipForSlot(draft, focusedSlot);
  if (!clip) {
    clip = emptyClip(name);
    setClipForSlot(draft, focusedSlot, clip);
  }

  if (editingVariant === 'default') {
    clip.default = name;
  } else {
    clip.variants[editingVariant] = name;
  }

  saveDraft(draft);
  renderAll();
}

function renderInspector(): void {
  if (!draft) return;

  if (
    (draft.active.mode === 'single' && focusedSlot.startsWith('active-') &&
      focusedSlot !== 'active-single') ||
    (draft.active.mode === 'loop-tail' && focusedSlot === 'active-single')
  ) {
    focusedSlot = draft.active.mode === 'single' ? 'active-single' : 'active-loop';
  }

  for (const button of slotTabs.querySelectorAll<HTMLButtonElement>('[data-slot]')) {
    const slot = button.dataset.slot as SlotKey;
    button.classList.toggle('is-active', slot === focusedSlot);
    const unavailable =
      (draft.active.mode === 'single' && slot !== 'active-single' && slot.startsWith('active-')) ||
      (draft.active.mode === 'loop-tail' && slot === 'active-single');
    button.disabled = unavailable;
  }

  renderClipEditor();
}

function renderClipEditor(): void {
  clipEditor.replaceChildren();
  if (!draft) return;
  const target = draft;

  const clip = clipForSlot(target, focusedSlot);
  const head = el('div', 'editor-head');
  head.append(
    el('h3', undefined, SLOT_LABELS[focusedSlot]),
    el('span', 'hint', target.active.mode === 'loop-tail' ? 'loop + tail' : 'clip único')
  );
  clipEditor.append(head);

  if (!clip) {
    clipEditor.append(
      el('p', 'empty', 'Sin clip. Elige uno para este slot:')
    );
    const picker = select(
      [
        { value: '', label: '(vacío)' },
        ...clips.map((item) => ({ value: item.name, label: item.name }))
      ],
      '',
      (value) => {
        if (!value) return;
        const created = emptyClip(value);
        setClipForSlot(target, focusedSlot, created);
        saveDraft(target);
        renderAll();
      }
    );
    clipEditor.append(field('Clip', picker));
    return;
  }

  const variantPicker = select(
    [
      { value: 'default', label: 'default' },
      ...TERRAINS.map((terrain) => ({ value: terrain, label: terrain }))
    ],
    editingVariant,
    (value) => {
      editingVariant = value === 'default' ? 'default' : (value as PreviewTerrain);
      renderClipEditor();
    }
  );
  clipEditor.append(field('Variante', variantPicker));

  const current =
    editingVariant === 'default'
      ? clip.default
      : (clip.variants[editingVariant] ?? '');
  const clipPicker = select(
    [
      {
        value: '',
        label: editingVariant === 'default' ? '(vacío)' : '(heredar default)'
      },
      ...clips.map((item) => ({ value: item.name, label: item.name }))
    ],
    current,
    (value) => {
      if (!value) {
        if (editingVariant === 'default') {
          setClipForSlot(target, focusedSlot, null);
        } else {
          delete clip.variants[editingVariant];
        }
        saveDraft(target);
        renderAll();
        return;
      }
      if (editingVariant === 'default') {
        clip.default = value;
      } else {
        clip.variants[editingVariant] = value;
      }
      saveDraft(target);
      refreshPreview();
      renderClipEditor();
    }
  );
  clipEditor.append(field('Clip visual', clipPicker));

  const info = clips.find(
    (item) => item.name === resolveClipName(clip, previewTerrain)
  );
  if (info) {
    const badge = el(
      'p',
      'clip-info',
      `${info.duration.toFixed(2)}s${info.loop ? ' · loop' : ''} · ${info.name}`
    );
    clipEditor.append(badge);
  }

  clipEditor.append(
    field(
      'Impacto (0-1)',
      numeric(clip.hitAt, 0, 1, 0.01, (value) => {
        clip.hitAt = value;
        saveDraft(target);
        refreshPreview();
      })
    )
  );

  const fitPicker = select(
    FIT_OPTIONS.map((item) => ({ value: item.value, label: item.label })),
    clip.fit,
    (value) => {
      clip.fit = value as Fit;
      saveDraft(target);
      refreshPreview();
      renderClipEditor();
    }
  );
  clipEditor.append(field('Ajuste', fitPicker));

  const hold = el('input');
  hold.type = 'checkbox';
  hold.checked = clip.hold;
  hold.addEventListener('change', () => {
    clip.hold = hold.checked;
    saveDraft(target);
    refreshPreview();
  });
  clipEditor.append(field('Mantener último frame', hold));

  clipEditor.append(
    field(
      'Playback',
      numeric(clip.playback, 0.1, 2, 0.05, (value) => {
        clip.playback = value;
        saveDraft(target);
        refreshPreview();
      })
    )
  );

  const actions = el('div', 'editor-actions');
  const preview = el('button', 'ghost', 'Previsualizar clip');
  preview.addEventListener('click', () => {
    selectedClipName = resolveClipName(clip, previewTerrain);
    previewMode = 'clip';
    previewModeSelect.value = 'clip';
    previewTime = 0;
    previewPlaying = true;
    updatePlayButton();
    renderTimeline();
    applyPreview();
  });

  const clear = el('button', 'ghost', 'Vaciar slot');
  clear.addEventListener('click', () => {
    setClipForSlot(target, focusedSlot, null);
    saveDraft(target);
    renderAll();
  });

  actions.append(preview, clear);
  clipEditor.append(actions);
}

function renderSummary(): void {
  summaryBox.replaceChildren();
  if (!draft) return;

  summaryBox.append(
    el(
      'p',
      'summary-meta',
      `startup ${draft.startup.toFixed(2)}s · active ${draft.activeTime.toFixed(2)}s · ${draft.active.mode === 'single' ? 'un clip' : 'loop + tail'}`
    )
  );

  if (previewBuild.segments.length === 0) {
    summaryBox.append(el('p', 'empty', 'Sin segmentos en el montaje.'));
    return;
  }

  for (const segment of previewBuild.segments) {
    const row = el('div', 'summary-row');
    row.append(
      el('span', `slot-dot slot-${segment.slot}`),
      el(
        'span',
        'summary-text',
        `${segment.startAt.toFixed(2)}–${segment.endAt.toFixed(2)}s · ${SLOT_LABELS[segment.slot]} · ${segment.clipInfo.name}${segment.loop ? ' (loop)' : ''}`
      )
    );
    summaryBox.append(row);
  }
}

function renderWarnings(): void {
  warningsBox.replaceChildren();
  if (previewBuild.warnings.length === 0) {
    warningsBox.append(el('p', 'ok', 'Sin avisos.'));
    return;
  }
  const list = el('ul', 'warning-list');
  for (const warning of previewBuild.warnings) {
    list.append(el('li', undefined, warning));
  }
  warningsBox.append(list);
}

async function copyText(text: string, label: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    showToast(`${label} copiado.`);
  } catch {
    const area = el('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    document.execCommand('copy');
    area.remove();
    showToast(`${label} copiado.`);
  }
}

function populateModelSelect(): void {
  modelSelect.replaceChildren(
    ...models.map((model) => {
      const option = el('option', undefined, `${model.id} · ${model.name}`);
      option.value = model.id;
      return option;
    })
  );
}

function populateTerrainSelect(): void {
  previewTerrainSelect.replaceChildren(
    el('option', undefined, 'default'),
    ...TERRAINS.map((terrain) => {
      const option = el('option', undefined, terrain);
      option.value = terrain;
      return option;
    })
  );
  previewTerrainSelect.value = 'default';
}

function bindStaticUi(): void {
  playButton.addEventListener('click', () => {
    previewPlaying = !previewPlaying;
    updatePlayButton();
  });

  let scrubbing = false;
  const scrub = (event: PointerEvent): void => {
    const rect = timeline.getBoundingClientRect();
    const fraction = Math.max(
      0,
      Math.min(1, (event.clientX - rect.left) / Math.max(1, rect.width))
    );
    previewTime = fraction * previewDuration();
    previewPlaying = false;
    updatePlayButton();
    applyPreview();
    updatePlayhead();
  };
  timeline.addEventListener('pointerdown', (event) => {
    scrubbing = true;
    timeline.setPointerCapture(event.pointerId);
    scrub(event);
  });
  timeline.addEventListener('pointermove', (event) => {
    if (scrubbing) scrub(event);
  });
  const stopScrub = (event: PointerEvent): void => {
    if (!scrubbing) return;
    scrubbing = false;
    timeline.releasePointerCapture(event.pointerId);
  };
  timeline.addEventListener('pointerup', stopScrub);
  timeline.addEventListener('pointercancel', stopScrub);

  previewModeSelect.addEventListener('change', () => {
    previewMode = previewModeSelect.value === 'clip' ? 'clip' : 'montage';
    previewTime = 0;
    renderTimeline();
    applyPreview();
  });

  previewTerrainSelect.addEventListener('change', () => {
    previewTerrain = previewTerrainSelect.value as PreviewTerrain;
    rebuildPreview();
    renderTimeline();
    renderSummary();
    renderWarnings();
    renderClipEditor();
    applyPreview();
  });

  startupInput.addEventListener('input', () => {
    if (!draft) return;
    draft.startup = Math.max(0, Number(startupInput.value) || 0);
    refreshPreview();
  });

  activeTimeInput.addEventListener('input', () => {
    if (!draft) return;
    draft.activeTime = Math.max(0, Number(activeTimeInput.value) || 0);
    refreshPreview();
  });

  activeModeSelect.addEventListener('change', () => {
    if (!draft) return;
    const mode = activeModeSelect.value as ActiveMode;
    draft.active.mode = mode;
    if (mode === 'single' && !draft.active.single && draft.active.loop) {
      draft.active.single = draft.active.loop;
    }
    if (mode === 'loop-tail' && !draft.active.loop && draft.active.single) {
      draft.active.loop = draft.active.single;
    }
    saveDraft(draft);
    renderAll();
  });

  slotTabs.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>(
      '[data-slot]'
    );
    if (!button || button.disabled) return;
    focusedSlot = button.dataset.slot as SlotKey;
    renderInspector();
  });

  abilityInput.addEventListener('change', () => {
    if (!draft) return;
    saveDraft(draft);
    const nextId = abilityInput.value.trim() || 'nueva';
    const modelId = draft.modelId;
    const loaded = loadDraft(modelId, nextId);
    draft = loaded ?? { ...draft, abilityId: nextId };
    previewTime = 0;
    renderAll();
  });

  modelSelect.addEventListener('change', () => {
    void selectModel(modelSelect.value);
  });

  clipSearch.addEventListener('input', () => renderClipList());

  $<HTMLButtonElement>('save').addEventListener('click', () => {
    if (!draft) return;
    saveDraft(draft);
    showToast('Borrador guardado.');
  });

  $<HTMLButtonElement>('copy-ts').addEventListener('click', () => {
    if (!draft) return;
    void copyText(exportTs(draft), 'TS');
  });

  $<HTMLButtonElement>('copy-json').addEventListener('click', () => {
    if (!draft) return;
    void copyText(exportJson(draft), 'JSON');
  });

  window.addEventListener('keydown', (event) => {
    if (event.code !== 'Space') return;
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === 'INPUT' ||
        target.tagName === 'SELECT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable)
    ) {
      return;
    }
    event.preventDefault();
    previewPlaying = !previewPlaying;
    updatePlayButton();
  });
}

async function loadManifest(): Promise<void> {
  const response = await fetch(`${import.meta.env.BASE_URL}data/pokemon.json`);
  if (!response.ok) {
    throw new Error(`No se pudo cargar el manifiesto (HTTP ${response.status}).`);
  }
  manifest = (await response.json()) as Manifest;
}

async function selectModel(id: string): Promise<void> {
  if (draft) saveDraft(draft);
  if (!scene) return;

  const token = ++modelLoadToken;
  const entry = POKEMON_MODELS[id];
  if (!entry) {
    setStatus(`El modelo ${id} no existe en modelCatalog.`);
    return;
  }

  const name = manifest.pokemon.find((pokemon) => pokemon.id === id)?.name ?? id;
  modelSelect.value = id;
  setStatus(`Cargando ${name}…`);

  try {
    const nextClips = await scene.loadModel(
      `${import.meta.env.BASE_URL}models/${entry.file}`
    );
    if (token !== modelLoadToken) return;
    clips = nextClips;
    // El editor usa los clips reales del GLB y `hitAt` se ajusta a mano.

    const abilityId = abilityInput.value.trim() || 'nueva';
    draft = loadDraft(id, abilityId) ?? createDraft(id, abilityId, clips);
    selectedClipName = clips[0]?.name ?? null;
    editingVariant = 'default';
    previewTerrain = 'default';
    previewTerrainSelect.value = 'default';
    previewMode = 'montage';
    previewModeSelect.value = 'montage';
    previewTime = 0;
    previewPlaying = true;

    setStatus(`${name} · ${clips.length} clips`);
    renderAll();
  } catch (error) {
    if (token !== modelLoadToken) return;
    setStatus(
      error instanceof Error ? error.message : 'Error al cargar el modelo.'
    );
    showToast('No se pudo cargar el modelo.');
  }
}

async function boot(): Promise<void> {
  populateTerrainSelect();
  bindStaticUi();
  updatePlayButton();

  try {
    scene = await AnimatorScene.create(canvas);
    scene.onUpdate = onFrame;
    await loadManifest();

    models = modeledPokemonIds().map((id) => ({
      id,
      name: manifest.pokemon.find((pokemon) => pokemon.id === id)?.name ?? id
    }));
    populateModelSelect();

    const params = new URLSearchParams(window.location.search);
    const initial =
      params.get('model') ??
      models[0]?.id ??
      null;
    if (!initial) {
      setStatus('No hay modelos 3D registrados.');
      return;
    }
    if (params.get('ability')) abilityInput.value = params.get('ability') ?? '';
    await selectModel(initial);
  } catch (error) {
    setStatus(
      error instanceof Error ? error.message : 'No se pudo iniciar el editor.'
    );
  }
}

void boot();
