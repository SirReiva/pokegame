import { CONFIG } from './config';
import { gamepadIdentity } from './gamepadIdentity';

/** Acción de interfaz (menús) emitida por un dispositivo concreto. */
export type MenuAction =
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'confirm'
  | 'cancel'
  | 'editName'
  | 'flip'
  | 'prevMap'
  | 'nextMap';

export interface InputDeviceInfo {
  /**
   * Identidad estable del dispositivo: `kbd` o `pad-<n>`. En un mando se
   * conserva al desconectar y volver a conectar, aunque cambie de índice.
   */
  id: string;
  kind: 'keyboard' | 'gamepad';
  label: string;
  /** Familia del mando, deducida de su `id`; `null` en el teclado. */
  family: GamepadFamily | null;
  /** Índice actual del Gamepad API cuando es un mando. */
  index: number | null;
}

/** Familias de mando con distribución de botones conocida. */
export type GamepadFamily = 'xbox' | 'playstation' | 'nintendo' | 'generic';

/** Familias reconocidas, en orden de prioridad. Cada una declara sus patrones. */
const GAMEPAD_FAMILIES: Array<{
  family: Exclude<GamepadFamily, 'generic'>;
  patterns: RegExp[];
}> = [
  {
    family: 'playstation',
    patterns: [/dualsense|dualshock|playstation|sony/, /\b054c\b/]
  },
  {
    family: 'xbox',
    patterns: [/xbox|xinput|microsoft/, /\b045e\b/]
  },
  {
    family: 'nintendo',
    patterns: [/nintendo|switch|joy-?con|pro controller/, /\b057e\b/]
  }
];

/**
 * Deduce la familia a partir del identificador que expone la Gamepad API.
 * Los formatos varían por navegador, así que se aceptan tanto nombres
 * ("DualSense", "Xbox Wireless Controller") como ids de fabricante
 * ("Vendor: 054c", "045e-0b13-...").
 */
export function detectGamepadFamily(id: string): GamepadFamily {
  const name = id.toLowerCase();
  const match = GAMEPAD_FAMILIES.find((entry) =>
    entry.patterns.some((pattern) => pattern.test(name))
  );
  return match?.family ?? 'generic';
}

export interface DeviceInputSnapshot {
  moveX: number;
  moveY: number;
  /** Stick derecho en partida: apuntado relativo a la cámara. */
  aimX: number;
  aimY: number;
  /** Cruceta horizontal: gira la cámara. */
  cameraX: number;
  /** Cruceta vertical: acerca (positivo) o aleja (negativo). */
  zoom: number;
  wheel: number;
  pointerYaw: number;
  gamepad: boolean;
  startPressed: boolean;
  /** Pulsaciones de borde, no estados mantenidos. */
  confirm: boolean;
  cancel: boolean;
  /** Habilidades de combate: J/K/L/U o RT/L2/RB/LB. */
  ability1: boolean;
  ability2: boolean;
  ability3: boolean;
  ability4: boolean;
  /** Instinto común activo: I o X. */
  commonAbility: boolean;
  /**
   * Evolución: pulsar ambos sticks a la vez en mando (`L3` + `R3`) o `V` en
   * teclado. Es un flanco, no un estado mantenido.
   */
  evolve: boolean;
  navX: -1 | 0 | 1;
  navY: -1 | 0 | 1;
}

export interface MenuInputEvent {
  deviceId: string;
  action: MenuAction;
}

export interface InputFrame {
  devices: InputDeviceInfo[];
  changed: boolean;
  snapshots: Map<string, DeviceInputSnapshot>;
  actions: MenuInputEvent[];
}

const KEYBOARD_ID = 'kbd';
const DEADZONE = 0.18;
const NAV_DEADZONE = 0.55;

const NAV_KEYS = {
  up: ['w', 'arrowup'],
  down: ['s', 'arrowdown'],
  left: ['a', 'arrowleft'],
  right: ['d', 'arrowright']
} as const;

/** Teclas de las cuatro habilidades, en orden de slot. */
const KEYBOARD_ABILITY_KEYS = ['j', 'k', 'l', 'u'] as const;

/** Tecla del instinto común activo. */
const KEYBOARD_COMMON_KEY = 'i' as const;

/** Botones de mando de las cuatro habilidades: RT, L2, RB y LB. */
const PAD_ABILITY_BUTTONS = [7, 6, 5, 4] as const;

/**
 * Umbral del gatillo izquierdo analógico (L2/LT). El navegador marca `pressed`
 * bastante tarde, así que se usa el valor para que la habilidad salga al
 * empezar a apretar. `Y` (Triángulo) deja de lanzar habilidades.
 */
const ANALOG_PRESS = 0.35;

/** Botón X del mando para el instinto común. */
const PAD_COMMON_BUTTON = 2 as const;

/** Orden de prioridad cuando varias acciones de menú coinciden. */
const MENU_ACTION_PRIORITY: readonly MenuAction[] = [
  'confirm',
  'cancel',
  'editName',
  'flip',
  'prevMap',
  'nextMap',
  'up',
  'down',
  'left',
  'right'
];

function resolveMenuAction(
  active: Partial<Record<MenuAction, boolean>>
): MenuAction | null {
  return MENU_ACTION_PRIORITY.find((action) => active[action]) ?? null;
}

function applyDeadzone(value: number, deadzone = DEADZONE): number {
  const magnitude = Math.abs(value);
  if (magnitude < deadzone) return 0;
  return Math.sign(value) * ((magnitude - deadzone) / (1 - deadzone));
}

interface PadNavState {
  up: boolean;
  down: boolean;
  left: boolean;
  right: boolean;
}

interface PadState {
  /** Índice físico que tenía el mando al crear el estado. */
  index: number;
  buttons: boolean[];
  nav: PadNavState;
}

/**
 * Entrada local para 1-8 jugadores: un teclado y varios mandos estándar.
 *
 * Cada dispositivo conserva su propia identidad y snapshot. Los menús reciben
 * acciones de borde (`confirm`, `cancel`, `up`...) para que un jugador pueda
 * unirse, elegir equipo y elegir Pokémon sin que React tenga que leer el mando
 * en cada frame.
 */
export class Input {
  private readonly canvas: HTMLCanvasElement | null;
  private readonly keys = new Set<string>();
  /** Teclas pulsadas desde el último poll (captura toques entre frames). */
  private readonly keyTaps = new Set<string>();
  private previousKeys = new Set<string>();

  private pointerYaw = 0;
  private wheel = 0;
  private dragging = false;
  private lastPointerX = 0;
  private pointerId: number | null = null;

  private readonly padStates = new Map<string, PadState>();
  private lastDeviceIds = '';

  private readonly onKeyDown = (event: KeyboardEvent) => {
    if (this.isTypingTarget(event.target)) return;
    const key = event.key.toLowerCase();
    if (
      ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'enter', 'tab'].includes(key)
    ) {
      event.preventDefault();
    }
    this.keys.add(key);
    if (!event.repeat) this.keyTaps.add(key);
  };

  private readonly onKeyUp = (event: KeyboardEvent) => {
    this.keys.delete(event.key.toLowerCase());
  };

  private readonly onPointerDown = (event: PointerEvent) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    this.dragging = true;
    this.lastPointerX = event.clientX;
    this.pointerId = event.pointerId;
    this.canvas?.setPointerCapture?.(event.pointerId);
  };

  private readonly onPointerMove = (event: PointerEvent) => {
    if (!this.dragging) return;
    if (this.pointerId !== null && event.pointerId !== this.pointerId) return;
    const delta = event.clientX - this.lastPointerX;
    this.lastPointerX = event.clientX;
    this.pointerYaw -= delta * CONFIG.camera.pointerSensitivity;
  };

  private readonly onPointerUp = (event: PointerEvent) => {
    if (this.pointerId !== null && event.pointerId !== this.pointerId) return;
    this.dragging = false;
    this.pointerId = null;
    this.canvas?.releasePointerCapture?.(event.pointerId);
  };

  private readonly onWheel = (event: WheelEvent) => {
    event.preventDefault();
    this.wheel += event.deltaY < 0 ? 1 : -1;
  };

  private readonly onBlur = () => {
    this.keys.clear();
    this.keyTaps.clear();
    this.dragging = false;
  };

  /**
   * Sin canvas es una fuente de entrada solo para menús: teclado y mandos
   * siguen funcionando, pero se omiten los eventos de puntero y rueda.
   */
  constructor(canvas?: HTMLCanvasElement | null) {
    this.canvas = canvas ?? null;
    window.addEventListener('keydown', this.onKeyDown, { passive: false });
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
    this.canvas?.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
    this.canvas?.addEventListener('wheel', this.onWheel, { passive: false });
  }

  private isTypingTarget(target: EventTarget | null): boolean {
    const element = target as HTMLElement | null;
    if (!element) return false;
    const tag = element.tagName?.toLowerCase();
    return tag === 'input' || tag === 'textarea' || element.isContentEditable === true;
  }

  private collectDevices(): {
    devices: InputDeviceInfo[];
    pads: Map<number, Gamepad>;
    padDeviceIds: ReadonlyMap<number, string>;
  } {
    const devices: InputDeviceInfo[] = [
      { id: KEYBOARD_ID, kind: 'keyboard', label: 'Teclado', family: null, index: null }
    ];
    const pads = new Map<number, Gamepad>();

    if (navigator.getGamepads) {
      for (const pad of navigator.getGamepads()) {
        if (!pad || !pad.connected) continue;
        pads.set(pad.index, pad);
      }
    }

    // La identidad lógica sobrevive a la desconexión: si el mismo modelo vuelve
    // en otro índice, el jugador conserva su dispositivo y su plaza.
    const padDeviceIds = gamepadIdentity.update(pads);

    for (const [index, pad] of pads) {
      const deviceId = padDeviceIds.get(index);
      if (!deviceId) continue;
      devices.push({
        id: deviceId,
        kind: 'gamepad',
        label: `Mando ${index + 1}`,
        family: detectGamepadFamily(pad.id),
        index
      });
    }

    const present = new Set(padDeviceIds.values());
    for (const deviceId of this.padStates.keys()) {
      if (!present.has(deviceId)) this.padStates.delete(deviceId);
    }

    return { devices, pads, padDeviceIds };
  }

  private keyboardSnapshot(): { snapshot: DeviceInputSnapshot; action: MenuAction | null } {
    const has = (key: string) => this.keys.has(key);
    const tapped = (key: string) => this.keyTaps.has(key);
    const heldNav = (keys: ReadonlyArray<string>) => keys.some(has);
    const tappedNav = (keys: ReadonlyArray<string>) => keys.some(tapped);
    const edgeNav = (keys: ReadonlyArray<string>) =>
      tappedNav(keys) ||
      (heldNav(keys) && !keys.some((key) => this.previousKeys.has(key)));

    let moveX = 0;
    let moveY = 0;
    if (has('a') || has('arrowleft')) moveX -= 1;
    if (has('d') || has('arrowright')) moveX += 1;
    if (has('w') || has('arrowup')) moveY += 1;
    if (has('s') || has('arrowdown')) moveY -= 1;

    const length = Math.hypot(moveX, moveY);
    if (length > 1) {
      moveX /= length;
      moveY /= length;
    }

    const up = edgeNav(NAV_KEYS.up);
    const down = edgeNav(NAV_KEYS.down);
    const left = edgeNav(NAV_KEYS.left);
    const right = edgeNav(NAV_KEYS.right);
    const confirm = tapped(' ') || tapped('enter');
    const cancel = tapped('escape') || tapped('backspace');
    // X/Tab abren la ficha de consulta del roster; Y/F ciclan el instinto.
    // En el lobby X/Tab también monta el teclado en pantalla del nombre.
    const editName = tapped('tab') || tapped('x');
    const flip = tapped('y') || tapped('f');
    const [ability1, ability2, ability3, ability4] =
      KEYBOARD_ABILITY_KEYS.map(tapped);
    const commonAbility = tapped(KEYBOARD_COMMON_KEY);
    // En teclado no existen sticks: `V` mantiene la evolución accesible.
    const evolve = tapped('v');

    const action = resolveMenuAction({
      confirm,
      cancel,
      editName,
      flip,
      up,
      down,
      left,
      right
    });

    const snapshot: DeviceInputSnapshot = {
      moveX,
      moveY,
      aimX: 0,
      aimY: 0,
      cameraX: (has('e') ? 1 : 0) - (has('q') ? 1 : 0),
      zoom: 0,
      wheel: this.wheel,
      pointerYaw: this.pointerYaw,
      gamepad: false,
      startPressed: false,
      confirm,
      cancel,
      ability1,
      ability2,
      ability3,
      ability4,
      commonAbility,
      evolve,
      navX: left ? -1 : right ? 1 : 0,
      navY: up ? 1 : down ? -1 : 0
    };
    return { snapshot, action };
  }

  private padSnapshot(
    pad: Gamepad,
    deviceId: string
  ): { snapshot: DeviceInputSnapshot; action: MenuAction | null } {
    let state = this.padStates.get(deviceId);
    // Al reconectar en otro índice no se deben arrastrar los bordes del estado
    // anterior: el primer frame del mando nuevo empieza limpio.
    if (!state || state.index !== pad.index) {
      state = {
        index: pad.index,
        buttons: [],
        nav: { up: false, down: false, left: false, right: false }
      };
      this.padStates.set(deviceId, state);
    }

    const pressed = (index: number) => {
      const button = pad.buttons[index];
      return button ? button.pressed || button.value >= ANALOG_PRESS : false;
    };
    const edge = (index: number) => pressed(index) && !state.buttons[index];

    const axes = pad.axes;
    const leftX = applyDeadzone(axes[0] ?? 0);
    const leftY = applyDeadzone(axes[1] ?? 0);

    // El stick izquierdo mueve; la cruceta queda para la cámara en partida
    // (y para navegar los menús mediante `navNow`).
    let moveX = leftX;
    let moveY = -leftY;
    const moveLength = Math.hypot(moveX, moveY);
    if (moveLength > 1) {
      moveX /= moveLength;
      moveY /= moveLength;
    }

    const stickUp = (axes[1] ?? 0) < -NAV_DEADZONE;
    const stickDown = (axes[1] ?? 0) > NAV_DEADZONE;
    const stickLeft = (axes[0] ?? 0) < -NAV_DEADZONE;
    const stickRight = (axes[0] ?? 0) > NAV_DEADZONE;

    const navNow: PadNavState = {
      up: pressed(12) || stickUp,
      down: pressed(13) || stickDown,
      left: pressed(14) || stickLeft,
      right: pressed(15) || stickRight
    };
    const up = navNow.up && !state.nav.up;
    const down = navNow.down && !state.nav.down;
    const left = navNow.left && !state.nav.left;
    const right = navNow.right && !state.nav.right;

    const confirm = edge(0);
    const cancel = edge(1);
    // X (Cuadrado) abre el teclado en pantalla del nombre en el lobby y la
    // ficha de consulta en el roster. Y (Triángulo) conserva el cambio de modo
    // de movimiento en el lobby y cicla el instinto en el roster.
    const editName = edge(2);
    const flip = edge(3);
    const startPressed = edge(9);
    // LB y RB cambian de mapa en el lobby. En partida siguen siendo las
    // habilidades 3 y 4; las acciones de menú no afectan al juego.
    const prevMap = edge(4);
    const nextMap = edge(5);
    // RT, L2, RB y LB. El botón B queda reservado para volver/continuar.
    const [ability1, ability2, ability3, ability4] =
      PAD_ABILITY_BUTTONS.map(edge);
    const commonAbility = edge(PAD_COMMON_BUTTON);
    // Evolución: ambos sticks pulsados a la vez (L3 + R3). Se compara con los
    // botones del frame anterior para que sea un flanco y no se repita mientras
    // se mantienen apretados.
    const bothSticks = pressed(10) && pressed(11);
    const evolve = bothSticks && !(state.buttons[10] && state.buttons[11]);

    state.buttons = pad.buttons.map(
      (button) => button.pressed || button.value >= ANALOG_PRESS
    );
    state.nav = navNow;

    const action = resolveMenuAction({
      confirm,
      cancel,
      editName,
      flip,
      prevMap,
      nextMap,
      up,
      down,
      left,
      right
    });

    // La cruceta controla la cámara durante la partida: izquierda/derecha la
    // giran y arriba/abajo acercan o alejan. El stick derecho apunta siempre.
    // RT lanza la habilidad básica y X queda para el instinto común.
    const rightX = applyDeadzone(axes[2] ?? 0);
    const rightY = applyDeadzone(axes[3] ?? 0);
    const cameraX = (pressed(15) ? 1 : 0) - (pressed(14) ? 1 : 0);
    const zoom = (pressed(12) ? 1 : 0) - (pressed(13) ? 1 : 0);

    const snapshot: DeviceInputSnapshot = {
      moveX,
      moveY,
      aimX: rightX,
      aimY: -rightY,
      cameraX,
      zoom,
      wheel: 0,
      pointerYaw: 0,
      gamepad: true,
      startPressed,
      confirm,
      cancel,
      ability1,
      ability2,
      ability3,
      ability4,
      commonAbility,
      evolve,
      navX: left ? -1 : right ? 1 : 0,
      navY: up ? 1 : down ? -1 : 0
    };

    return { snapshot, action };
  }

  /**
   * Debe llamarse una sola vez por frame. Devuelve los dispositivos presentes,
   * si la lista cambió y un snapshot/acciones por dispositivo.
   */
  poll(): InputFrame {
    const { devices, pads, padDeviceIds } = this.collectDevices();
    const snapshots = new Map<string, DeviceInputSnapshot>();
    const actions: MenuInputEvent[] = [];

    const keyboard = this.keyboardSnapshot();
    snapshots.set(KEYBOARD_ID, keyboard.snapshot);
    if (keyboard.action) actions.push({ deviceId: KEYBOARD_ID, action: keyboard.action });

    for (const [index, pad] of pads) {
      const deviceId = padDeviceIds.get(index);
      if (!deviceId) continue;
      const result = this.padSnapshot(pad, deviceId);
      snapshots.set(deviceId, result.snapshot);
      if (result.action) actions.push({ deviceId, action: result.action });
    }

    // El índice forma parte de la firma porque puede cambiar tras reconectar
    // aunque la identidad lógica sea la misma. Se ordena para que el orden de
    // `getGamepads()` no genere avisos falsos de cambio.
    const ids = devices
      .map((device) => `${device.id}:${device.family ?? 'none'}:${device.index ?? 'none'}`)
      .sort()
      .join('|');
    const changed = ids !== this.lastDeviceIds;
    this.lastDeviceIds = ids;

    this.keyTaps.clear();
    this.pointerYaw = 0;
    this.wheel = 0;
    this.previousKeys = new Set(this.keys);

    return { devices, changed, snapshots, actions };
  }

  dispose(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    this.canvas?.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    this.canvas?.removeEventListener('wheel', this.onWheel);
  }
}

export const IDLE_INPUT: DeviceInputSnapshot = {
  moveX: 0,
  moveY: 0,
  aimX: 0,
  aimY: 0,
  cameraX: 0,
  zoom: 0,
  wheel: 0,
  pointerYaw: 0,
  gamepad: false,
  startPressed: false,
  confirm: false,
  cancel: false,
  ability1: false,
  ability2: false,
  ability3: false,
  ability4: false,
  commonAbility: false,
  evolve: false,
  navX: 0,
  navY: 0
};
