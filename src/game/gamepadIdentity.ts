/**
 * Identidad estable de los mandos durante la sesión de la pestaña.
 *
 * La Gamepad API no expone un serial ni un identificador único del mando: solo
 * el índice (el hueco que ocupa ahora mismo), el `id` del modelo y su
 * configuración de ejes/botones. El índice se reutiliza y cambia al reconectar,
 * así que un jugador perdería su plaza aunque volviese a enchufar el mismo
 * mando.
 *
 * Este registro mantiene una identidad lógica (`pad-0`, `pad-1`…) ligada a una
 * huella del mando. Cuando un mando desaparece, su identidad queda reservada;
 * si vuelve a aparecer —en el mismo índice o en otro— se le devuelve la misma
 * identidad. La huella distingue modelos (Xbox, DualSense…), pero no dos mandos
 * idénticos del mismo modelo: en ese caso la reasignación es ambigua, que es la
 * mejor aproximación posible sin acceso a hardware (WebHID).
 */

const DISCONNECTED = -1;

/** Datos mínimos de un mando que usa el registro (compatible con `Gamepad`). */
export interface GamepadLike {
  readonly index: number;
  readonly id: string;
  readonly mapping: string;
  readonly buttons: ArrayLike<unknown>;
  readonly axes: ArrayLike<number>;
}

interface Binding {
  deviceId: string;
  /** Índice actual, o `DISCONNECTED` si el mando no está conectado. */
  index: number;
  /** Último índice conocido; sirve para preferirlo al reconectar. */
  lastIndex: number;
  fingerprint: string;
  disconnectedAt: number;
}

/**
 * Huella del modelo. Incluye el número de ejes y botones porque algunos
 * navegadores exponen el mismo `id` para variantes con distinto perfil.
 */
export function gamepadFingerprint(pad: GamepadLike): string {
  return `${pad.id}\u0000${pad.mapping}\u0000${pad.buttons.length}x${pad.axes.length}`;
}

export class GamepadIdentityTracker {
  private readonly bindings = new Map<string, Binding>();
  private readonly indexToDevice = new Map<number, string>();
  private nextDeviceNumber = 0;

  /**
   * Sincroniza el registro con los mandos conectados y devuelve el mapa
   * índice físico → identidad lógica. El mapa devuelto se reutiliza en cada
   * llamada para no asignar memoria en el bucle de juego.
   */
  update(
    pads: ReadonlyMap<number, GamepadLike>,
    now = Date.now()
  ): ReadonlyMap<number, string> {
    const assignment = new Map<number, string>();
    const claimed = new Set<string>();
    const indices = [...pads.keys()].sort((a, b) => a - b);

    // 1. Los mandos que siguen en el mismo hueco con la misma huella conservan
    //    su identidad sin pasar por la fase de reconexión.
    for (const index of indices) {
      const pad = pads.get(index);
      if (!pad) continue;
      const fingerprint = gamepadFingerprint(pad);
      const binding = [...this.bindings.values()].find(
        (candidate) =>
          !claimed.has(candidate.deviceId) &&
          candidate.index === index &&
          candidate.fingerprint === fingerprint
      );
      if (!binding) continue;
      assignment.set(index, binding.deviceId);
      claimed.add(binding.deviceId);
    }

    // 2. Un mando nuevo en ese hueco puede ser uno que se desconectó y volvió
    //    en otro índice. Se prefiere la huella y, entre varias, el último
    //    índice conocido y la desconexión más reciente.
    for (const index of indices) {
      if (assignment.has(index)) continue;
      const pad = pads.get(index);
      if (!pad) continue;
      const fingerprint = gamepadFingerprint(pad);
      const candidates = [...this.bindings.values()]
        .filter(
          (candidate) =>
            !claimed.has(candidate.deviceId) &&
            candidate.index === DISCONNECTED &&
            candidate.fingerprint === fingerprint
        )
        .sort(
          (a, b) =>
            Number(b.lastIndex === index) - Number(a.lastIndex === index) ||
            a.disconnectedAt - b.disconnectedAt
        );
      const revived = candidates[0];
      if (!revived) continue;
      revived.index = index;
      revived.lastIndex = index;
      revived.disconnectedAt = 0;
      assignment.set(index, revived.deviceId);
      claimed.add(revived.deviceId);
    }

    // 3. Lo que siga sin asignar es un mando nuevo. Se intenta conservar el
    //    nombre `pad-<índice>` mientras esté libre para que las preferencias
    //    guardadas de versiones anteriores sigan coincidiendo.
    for (const index of indices) {
      if (assignment.has(index)) continue;
      const pad = pads.get(index);
      if (!pad) continue;

      let deviceId = `pad-${index}`;
      if (this.bindings.has(deviceId)) {
        do {
          deviceId = `pad-${this.nextDeviceNumber++}`;
        } while (this.bindings.has(deviceId));
      }

      const binding: Binding = {
        deviceId,
        index,
        lastIndex: index,
        fingerprint: gamepadFingerprint(pad),
        disconnectedAt: 0
      };
      this.bindings.set(deviceId, binding);
      assignment.set(index, deviceId);
      claimed.add(deviceId);
    }

    // 4. Las identidades que no aparecen este frame quedan reservadas para una
    //    futura reconexión; no se borran, porque el jugador puede tardar.
    for (const binding of this.bindings.values()) {
      if (claimed.has(binding.deviceId)) continue;
      if (binding.index === DISCONNECTED) continue;
      binding.lastIndex = binding.index;
      binding.index = DISCONNECTED;
      binding.disconnectedAt = now;
    }

    this.indexToDevice.clear();
    for (const [index, deviceId] of assignment) {
      this.indexToDevice.set(index, deviceId);
    }
    return this.indexToDevice;
  }

  /** Índice físico actual de una identidad lógica, o `null` si no está. */
  indexForDevice(deviceId: string): number | null {
    const binding = this.bindings.get(deviceId);
    if (!binding || binding.index === DISCONNECTED) return null;
    return binding.index;
  }

  /** Identidad lógica asignada a un índice físico. */
  deviceIdForIndex(index: number): string | null {
    return this.indexToDevice.get(index) ?? null;
  }
}

/** Registro compartido por menús y partida dentro de la misma pestaña. */
export const gamepadIdentity = new GamepadIdentityTracker();

/** Índice físico actual del mando que controla un `deviceId`. */
export function gamepadIndexForDevice(deviceId: string): number | null {
  return gamepadIdentity.indexForDevice(deviceId);
}
