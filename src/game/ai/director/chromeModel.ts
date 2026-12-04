/**
 * Puente con la Prompt API de Chrome (`LanguageModel`, Gemini Nano local).
 *
 * Todo el módulo es opcional por diseño: si el navegador no expone la API, el
 * modelo no está descargado o el usuario lo rechaza, se devuelve `unavailable`
 * y los bots siguen con su IA de reglas.
 */

import { DIRECTOR_SYSTEM_PROMPT } from './prompt';

export type DirectorAvailability =
  | 'unavailable'
  | 'downloadable'
  | 'downloading'
  | 'available';

interface DownloadProgressEvent {
  loaded: number;
}

interface LanguageModelMonitor {
  addEventListener(
    type: 'downloadprogress',
    listener: (event: DownloadProgressEvent) => void
  ): void;
}

interface LanguageModelOptions {
  expectedInputs?: ReadonlyArray<{
    type: 'text';
    languages?: readonly string[];
  }>;
  expectedOutputs?: ReadonlyArray<{
    type: 'text';
    languages?: readonly string[];
  }>;
  initialPrompts?: ReadonlyArray<{
    role: 'system' | 'user' | 'assistant';
    content: string;
  }>;
  monitor?: (monitor: LanguageModelMonitor) => void;
  signal?: AbortSignal;
}

/** Superficie mínima de una sesión; no depende de los tipos del DOM. */
export interface DirectorSession {
  prompt(
    text: string,
    options?: { responseConstraint?: unknown; signal?: AbortSignal }
  ): Promise<string>;
  destroy(): void;
}

interface LanguageModelApi {
  availability(options?: LanguageModelOptions): Promise<string>;
  create(options?: LanguageModelOptions): Promise<DirectorSession>;
}

const MODEL_OPTIONS: LanguageModelOptions = {
  // `es` está entre los idiomas admitidos por la Prompt API.
  expectedInputs: [{ type: 'text', languages: ['es'] }],
  expectedOutputs: [{ type: 'text', languages: ['es'] }]
};

function languageModelApi(): LanguageModelApi | null {
  const api = (globalThis as { LanguageModel?: LanguageModelApi }).LanguageModel;
  return api ?? null;
}

function normalize(status: string): DirectorAvailability {
  if (status === 'available' || status === 'downloadable' || status === 'downloading') {
    return status;
  }
  return 'unavailable';
}

/** Estado actual sin descargar ni crear ninguna sesión. */
export async function directorAvailability(): Promise<DirectorAvailability> {
  const api = languageModelApi();
  if (!api) return 'unavailable';
  try {
    return normalize(await api.availability(MODEL_OPTIONS));
  } catch {
    return 'unavailable';
  }
}

/**
 * Fuerza la descarga inicial del modelo desde un gesto de usuario. Crea una
 * sesión efímera con `monitor` para poder mostrar el progreso y la destruye:
 * la sesión real se abre al empezar la partida.
 */
export async function prepareDirectorModel(
  onProgress?: (loaded: number) => void
): Promise<DirectorAvailability> {
  const api = languageModelApi();
  if (!api) return 'unavailable';
  const current = await directorAvailability();
  if (current === 'available' || current === 'unavailable') return current;

  let session: DirectorSession | null = null;
  try {
    session = await api.create({
      ...MODEL_OPTIONS,
      monitor: (monitor) => {
        if (!onProgress) return;
        monitor.addEventListener('downloadprogress', (event) => {
          onProgress(Math.min(1, Math.max(0, event.loaded)));
        });
      }
    });
  } catch {
    return directorAvailability();
  } finally {
    session?.destroy();
  }
  return directorAvailability();
}

/** Abre la sesión del director con el prompt de sistema ya cargado. */
export async function openDirectorSession(
  signal?: AbortSignal
): Promise<DirectorSession | null> {
  const api = languageModelApi();
  if (!api) return null;
  if ((await directorAvailability()) !== 'available') return null;
  try {
    return await api.create({
      ...MODEL_OPTIONS,
      initialPrompts: [{ role: 'system', content: DIRECTOR_SYSTEM_PROMPT }],
      signal
    });
  } catch {
    return null;
  }
}
