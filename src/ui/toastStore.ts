/**
 * Avisos flotantes globales.
 *
 * Vive fuera de React para que cualquier módulo (incluidos los manejadores de
 * errores instalados en `main.tsx`) pueda mostrar un toast sin depender de un
 * contexto. Los componentes se suscriben con `useSyncExternalStore`.
 */
export type ToastTone = 'info' | 'error';

export interface ToastEntry {
  id: number;
  title?: string;
  message: string;
  tone: ToastTone;
}

export interface ToastOptions {
  title?: string;
  tone?: ToastTone;
  durationMs?: number;
}

type Listener = () => void;

const DEFAULT_DURATION: Record<ToastTone, number> = {
  info: 3200,
  error: 8000
};
/** Más de tres avisos a la vez tapan la interfaz sin aportar nada. */
const MAX_VISIBLE = 3;
const FALLBACK_MESSAGE = 'Ha ocurrido un error inesperado. Revisa la consola para más detalles.';

let toasts: ToastEntry[] = [];
let nextId = 1;
const listeners = new Set<Listener>();
const timers = new Map<number, number>();

function emit(): void {
  for (const listener of listeners) listener();
}

function clearTimer(id: number): void {
  const timer = timers.get(id);
  if (timer === undefined) return;
  window.clearTimeout(timer);
  timers.delete(id);
}

function removeToast(id: number): void {
  clearTimer(id);
  if (!toasts.some((toast) => toast.id === id)) return;
  toasts = toasts.filter((toast) => toast.id !== id);
  emit();
}

/**
 * Muestra un aviso. Si ya hay uno idéntico visible, solo reinicia su
 * temporizador: así un error repetido en bucle no llena la pantalla de copias.
 */
export function showToast(message: string, options: ToastOptions = {}): number {
  const text = message.trim() || FALLBACK_MESSAGE;
  const tone = options.tone ?? 'info';
  const duration = options.durationMs ?? DEFAULT_DURATION[tone];

  const existing = toasts.find(
    (toast) => toast.message === text && toast.tone === tone && toast.title === options.title
  );
  if (existing) {
    clearTimer(existing.id);
    timers.set(
      existing.id,
      window.setTimeout(() => removeToast(existing.id), duration)
    );
    return existing.id;
  }

  // Descarta los más antiguos (y sus temporizadores) antes de añadir el nuevo.
  const overflow = toasts.length + 1 - MAX_VISIBLE;
  if (overflow > 0) {
    for (const dropped of toasts.slice(0, overflow)) clearTimer(dropped.id);
    toasts = toasts.slice(overflow);
  }

  const entry: ToastEntry = { id: nextId++, message: text, tone, title: options.title };
  toasts = [...toasts, entry];
  timers.set(
    entry.id,
    window.setTimeout(() => removeToast(entry.id), duration)
  );
  emit();
  return entry.id;
}

export function dismissToast(id: number): void {
  removeToast(id);
}

export function getToasts(): ToastEntry[] {
  return toasts;
}

export function subscribeToasts(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
