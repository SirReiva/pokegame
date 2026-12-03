import { Component, type ErrorInfo, type ReactNode } from 'react';
import { btnClass } from './buttonStyles';
import { describeError } from './globalErrors';
import { eyebrow } from './styles';
import { showToast } from './toastStore';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Red de seguridad para errores durante el render de React. Los errores de
 * eventos y promesas los cubre `installGlobalErrorToasts`; este límite evita
 * que un fallo de render deje la aplicación en blanco.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: unknown): ErrorBoundaryState {
    return { error: error instanceof Error ? error : new Error(String(error)) };
  }

  componentDidCatch(error: unknown, info: ErrorInfo): void {
    console.error('Error no controlado en la interfaz', error, info.componentStack);
    showToast(describeError(error) || 'La interfaz ha dejado de responder.', {
      title: 'Error inesperado',
      tone: 'error'
    });
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <div className="fixed inset-0 z-50 flex animate-fade-in items-center justify-center bg-night-850 p-6">
        <div className="w-[min(560px,92vw)] animate-rise-in rounded-panel border border-line bg-panel-strong px-6 py-5.5">
          <span className={eyebrow}>Error inesperado</span>
          <h2 className="mt-1 text-21.6">Algo ha ido mal</h2>
          <p className="mt-2 wrap-break-word rounded-[10px] border border-danger/25 bg-danger/9 px-3 py-2.5 font-mono text-12.16 text-danger-200">
            {error.message || 'Error sin descripción.'}
          </p>
          <p className="mt-2 text-12.48/normal text-muted">
            Recarga la página para volver a empezar. El detalle técnico queda registrado en la
            consola.
          </p>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              className={btnClass('primary', 'small')}
              onClick={() => window.location.reload()}
            >
              Recargar
            </button>
          </div>
        </div>
      </div>
    );
  }
}
