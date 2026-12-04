/**
 * Director de bots basado en el modelo local de Chrome.
 *
 * Vive fuera del bucle de simulación: pide una orden cada pocos segundos y la
 * deja en la pizarra. Los bots solo leen la pizarra en su paso fijo, así que la
 * inferencia nunca bloquea un frame.
 */

import { BotOrderBoard, nowSeconds } from './board';
import {
  openDirectorSession,
  type DirectorAvailability,
  type DirectorSession
} from './chromeModel';
import {
  buildDirectorPrompt,
  DIRECTOR_SCHEMA,
  parseDirectorOrders,
  type DirectorSnapshot
} from './prompt';

/** Cada cuánto se pide una orden nueva (ms). */
const REQUEST_INTERVAL_MS = 5000;
/** Corte de seguridad para no acumular peticiones colgadas (ms). */
const PROMPT_TIMEOUT_MS = 9000;

export type BotDirectorStatus = 'loading' | DirectorAvailability;

export class BotDirector {
  /** Órdenes vigentes; la comparten todos los bots con este cerebro. */
  readonly board = new BotOrderBoard();
  private readonly getSnapshot: () => DirectorSnapshot | null;
  private readonly abort = new AbortController();
  private timer: ReturnType<typeof globalThis.setInterval> | null = null;
  private session: DirectorSession | null = null;
  private inFlight = false;
  private stopped = false;
  status: BotDirectorStatus = 'loading';

  constructor(getSnapshot: () => DirectorSnapshot | null) {
    this.getSnapshot = getSnapshot;
  }

  start(): void {
    if (this.timer !== null || this.stopped) return;
    void this.connect();
    this.timer = globalThis.setInterval(() => {
      void this.tick();
    }, REQUEST_INTERVAL_MS);
  }

  stop(): void {
    this.stopped = true;
    this.abort.abort();
    if (this.timer !== null) {
      globalThis.clearInterval(this.timer);
      this.timer = null;
    }
    this.session?.destroy();
    this.session = null;
    this.board.clear();
    this.status = 'unavailable';
  }

  private async connect(): Promise<void> {
    try {
      this.session = await openDirectorSession(this.abort.signal);
      this.status = this.session ? 'available' : 'unavailable';
    } catch {
      this.status = 'unavailable';
    }
  }

  private async tick(): Promise<void> {
    const session = this.session;
    if (!session || this.inFlight || this.stopped) return;
    const snapshot = this.getSnapshot();
    if (!snapshot || snapshot.teams.length === 0) return;
    this.inFlight = true;
    try {
      const raw = await withTimeout(
        session.prompt(buildDirectorPrompt(snapshot), {
          responseConstraint: DIRECTOR_SCHEMA,
          signal: this.abort.signal
        }),
        PROMPT_TIMEOUT_MS
      );
      if (this.stopped) return;
      const issuedAt = nowSeconds();
      for (const [team, order] of parseDirectorOrders(raw, snapshot, issuedAt)) {
        this.board.set(team, order);
      }
    } catch {
      // Sin respuesta válida se conserva la última orden hasta que caduque.
    } finally {
      this.inFlight = false;
    }
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = globalThis.setTimeout(() => {
      reject(new Error('director timeout'));
    }, ms);
    promise.then(
      (value) => {
        globalThis.clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        globalThis.clearTimeout(timer);
        reject(error);
      }
    );
  });
}
