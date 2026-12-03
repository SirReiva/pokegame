import { useSyncExternalStore } from 'react';
import {
  dismissToast,
  getToasts,
  subscribeToasts,
  type ToastTone
} from './toastStore';

const toneStyles: Record<
  ToastTone,
  { card: string; icon: string; title: string; body: string }
> = {
  error: {
    card: 'border-danger/35 bg-night-700/97',
    icon: 'text-danger',
    title: 'text-danger-200',
    body: 'text-danger-100/90'
  },
  info: {
    card: 'border-line-strong bg-night-700/97',
    icon: 'text-info',
    title: 'text-steel-150',
    body: 'text-ink/90'
  }
};

/** Pila de avisos flotantes compartida por toda la aplicación. */
export function GlobalToasts() {
  const toasts = useSyncExternalStore(subscribeToasts, getToasts);
  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-100 flex flex-col items-center gap-2 px-4">
      {toasts.map((toast) => {
        const style = toneStyles[toast.tone];
        return (
          <div
            key={toast.id}
            role={toast.tone === 'error' ? 'alert' : 'status'}
            aria-atomic="true"
            className={`pointer-events-auto flex w-[min(560px,100%)] animate-rise-in items-start gap-2.5 rounded-xl border px-3.5 py-2.5 shadow-[0_18px_40px_rgb(0_0_0/0.5)] backdrop-blur-[10px] ${style.card}`}
          >
            <span aria-hidden className={`mt-0.5 text-12.8 ${style.icon}`}>
              {toast.tone === 'error' ? '⚠' : 'ⓘ'}
            </span>

            <div className="min-w-0 flex-1">
              {toast.title && (
                <p className={`font-display text-12.48 font-[650] ${style.title}`}>
                  {toast.title}
                </p>
              )}
              <p
                className={`wrap-break-word font-mono text-11.84/normal ${style.body} ${
                  toast.title ? 'mt-0.5' : ''
                }`}
              >
                {toast.message}
              </p>
            </div>

            <button
              type="button"
              aria-label="Cerrar aviso"
              className="shrink-0 cursor-pointer rounded-md px-1 text-14.4 leading-none text-muted transition-colors hover:text-ink"
              onClick={() => dismissToast(toast.id)}
            >
              ×
            </button>
          </div>
        );
      })}
    </div>
  );
}
