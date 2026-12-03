import { showToast } from './toastStore';

const ERROR_TITLE = 'Error inesperado';
const ERROR_DURATION = 8000;

/**
 * Ruido benigno del navegador. El bucle de `ResizeObserver` se dispara al
 * redimensionar y no indica que la aplicación se haya roto, así que no merece
 * un aviso que tape la interfaz.
 */
const IGNORED_MESSAGES = [/ResizeObserver loop/i];

/** Extrae un texto legible de cualquier valor lanzado o rechazado. */
export function describeError(value: unknown): string {
  if (value instanceof Error) return value.message || value.name;
  if (typeof value === 'string') return value.trim();
  if (value === null || value === undefined) return '';

  if (typeof value === 'object') {
    const message = (value as { message?: unknown }).message;
    if (typeof message === 'string' && message.trim()) return message;
    try {
      return JSON.stringify(value);
    } catch {
      return String(value);
    }
  }

  return String(value);
}

function report(value: unknown): void {
  const detail = describeError(value);
  if (detail && IGNORED_MESSAGES.some((pattern) => pattern.test(detail))) return;

  showToast(detail || 'Ha ocurrido un error no controlado.', {
    title: ERROR_TITLE,
    tone: 'error',
    durationMs: ERROR_DURATION
  });
}

/**
 * Instala los avisos para errores no controlados: excepciones sueltas y
 * promesas rechazadas sin `catch`. Devuelve la función para desinstalarlos.
 */
export function installGlobalErrorToasts(): () => void {
  const onError = (event: ErrorEvent): void => {
    report(event.error ?? event.message);
  };
  const onUnhandledRejection = (event: PromiseRejectionEvent): void => {
    report(event.reason);
  };

  window.addEventListener('error', onError);
  window.addEventListener('unhandledrejection', onUnhandledRejection);
  return () => {
    window.removeEventListener('error', onError);
    window.removeEventListener('unhandledrejection', onUnhandledRejection);
  };
}
