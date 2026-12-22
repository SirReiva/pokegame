import type { TintEffectInstance } from './effectTintBatch';
import type { MeleeSlashSpec, Rgb } from './meleeAbilityFxSpecs';

type Point = [number, number, number];
export type Curve = [Point, Point, Point];

/** +Z hacia el objetivo. Los extremos están en el cono; el control puede
 * sobresalir para que la panza del arco llegue hasta la zona de contacto. */
function trajectory(spec: MeleeSlashSpec, range: number, angle: number, i: number, count: number): Curve {
  const side = i % 2 ? -1 : 1;
  const dir = spec.direction ?? 1;
  const lane = i - (count - 1) / 2;
  const x = Math.sin(angle) * range;
  const z = Math.cos(angle) * range;
  const y = 0.6 + (spec.lift ?? 0);
  if (spec.cross) {
    return [
      [side * x * 0.46, 1.36, z * 0.46],
      [side * x * 0.18, 0.84, range * 1.28],
      [-side * x * 0.82, 0.22, z * 0.82]
    ];
  }
  switch (spec.path) {
    case 'thrust': {
      const offset = lane * x * 0.19;
      return [[offset, y, z * 0.2], [offset * 1.6, y + 0.18, range * 0.6], [offset * 0.35, y, range * 0.97]];
    }
    case 'rise':
      return [[-x * 0.25, 0.18, z * 0.26], [-x * 0.16, 0.36, range * 1.22], [x * 0.55, 1.95 + (spec.lift ?? 0), range * 0.81]];
    case 'kick':
      return [[-x * 0.24, 1.32, z * 0.26], [x * 0.06, 1.22, range * 1.36], [x * 0.62, 0.16, z * 0.82]];
    case 'slam':
      return [[0, 2.45, 0.14], [0, 2.25, range * 0.65], [0, 0.12, range * 0.82]];
    case 'bite':
      return [[0, 1 + side * 0.75, 0.36], [0, 1 + side * 0.88, range * 0.87], [0, 1, range * 0.82]];
    case 'wing':
      return [[side * x * 0.52, 1.42, z * 0.52], [side * x, 0.8, z], [side * x * 0.09, 0.48, range * 0.89]];
    case 'whip':
      return [[0, y, 0.15], [dir * x * 0.86, y + 0.52, range * 0.6], [-dir * x * 0.28, 0.46, range * 0.91]];
    case 'drain':
      return [[side * x * 0.44, 0.38, range * 0.86], [side * x * 0.72, 1.54, range * 0.52], [0, y, 0.18]];
    default: {
      const radius = 0.94 - (count - 1 - i) * 0.13;
      const slope = spec.slope ?? -0.46;
      const h = y + lane * 0.08;
      return [
        [-dir * x * radius, h - slope / 2, z * radius],
        [0, h + range * (spec.bow ?? 0.06), (2 * range - z) * radius],
        [dir * x * radius, h + slope / 2, z * radius]
      ];
    }
  }
}

/** El instante de paso se obtiene invirtiendo el avance de la punta en el shader. */
export function sampleTrail(curve: Curve, t: number) {
  const [a, b, c] = curve;
  const u = 1 - t;
  const point: Point = [0, 0, 0];
  const tangent: Point = [0, 0, 0];
  for (let k = 0; k < 3; k++) {
    point[k] = u * u * a[k] + 2 * t * u * b[k] + t * t * c[k];
    tangent[k] = u * (b[k] - a[k]) + t * (c[k] - b[k]);
  }
  const phase = trailPhase(t);
  return { point, tangent, phase };
}

function trailPhase(t: number) {
  return 0.64 * (1 - Math.pow(Math.min(1, (1 - t) / 0.78), 1 / 1.6));
}

// Fracción del recorrido que ya ha hecho la punta en el frame de daño.
function contactPoint(spec: MeleeSlashSpec) {
  if (spec.cross) return 0.5;
  switch (spec.path) {
    case 'bite': case 'slam': return 1;
    case 'thrust': case 'whip': return 0.94;
    case 'rise': case 'kick': case 'wing': return 0.7;
    case 'drain': return 0.22;
    default: return 0.55;
  }
}

export interface TrailStroke {
  curve: Curve;
  delay: number;
  duration: number;
  phaseAtHit: number;
}

/** Un lote para halo, cuerpo y núcleo. El reloj comienza en hitAt, nunca
 * incluye la preparación. Al repetir un ataque no queda un filo fijo. */
export function meleeTrails(spec: MeleeSlashSpec, range: number, halfAngle: number, active: number, color: Rgb) {
  const instances: TintEffectInstance[] = [];
  const strokes: TrailStroke[] = [];
  const count = spec.cross ? 2 : spec.count ?? 1;
  const angle = Math.min(halfAngle, (spec.span ?? 90) * Math.PI / 180);
  const phaseAtHit = trailPhase(contactPoint(spec));
  const visible = Math.min(0.38, Math.max(0.15, active));
  const duration = visible / (1 - phaseAtHit);
  const width = range * (spec.thickness ?? 0.044);
  const body = spec.color ?? color;
  const light = spec.accent ?? [255, 253, 245];
  // Borde saturado para conservar el contraste contra hierba y suelos claros.
  const shade = (v: number) => Math.round(160 * (v / 255) ** 2.4);
  const edge: Rgb = [shade(body[0]), shade(body[1]), shade(body[2])];
  let life = 0;
  for (let i = 0; i < count; i++) {
    const curve = trajectory(spec, range, angle, i, count);
    const [start, control, end] = curve;
    const paired = spec.cross || spec.path === 'bite' || spec.path === 'wing';
    const delay = (spec.delay ?? 0) + (paired ? 0 : i * visible * 0.045);
    strokes.push({ curve, delay, duration, phaseAtHit });
    function layer(scale: number, tint: Rgb, alpha: number, lag: number,
                   path: Curve = curve, travel = duration, initial = phaseAtHit) {
      const at = delay + lag * visible;
      const remaining = travel * (1 - initial);
      // El material dibuja ambas caras de la sección cerrada.
      const opacity = alpha * (spec.opacity ?? 1);
      instances.push({
        anim0: [...path[0], width * scale],
        anim1: [...path[1], at - initial * travel],
        anim2: [...path[2], travel],
        color: tint,
        alpha: spec.additive ? opacity / 2 : 1 - Math.sqrt(1 - opacity),
        fade: [at, 0.008, remaining * 0.5, remaining * 0.5]
      });
      life = Math.max(life, at + remaining);
    }
    layer(2.05, body, 0.19, 0.095);
    layer(1.18, edge, 0.81, 0.052);
    layer(0.93, body, 0.94, 0.023);
    if (spec.detail === 'shadow') {
      layer(0.56, [28, 8, 63], 1, 0.012);
      layer(0.14, [237, 191, 255], 1, 0);
    } else {
      layer(0.29, light, 1, 0);
    }

    // Filamentos retrasados que se desprenden del borde y vuelven a la punta.
    const axial = spec.path === 'thrust' || spec.path === 'slam' || spec.path === 'bite';
    const offset = (p: Point, amount: number): Point => axial
      ? [p[0] + amount, p[1], p[2]]
      : [p[0], p[1] + amount * 0.36, p[2] + amount];
    const sign = i % 2 ? -1 : 1;
    for (const side of count === 1 ? [-1, 1] : [sign]) {
      const gap = side * width * (count === 1 ? 1.8 : 1.45);
      layer(0.14, light, 0.85, 0.11, [
        offset(start, gap * 0.48), offset(control, gap * 1.65), end
      ], duration * 0.91);
    }

    // Destellos cortos y tangenciales sobre el filo, sin crear más lotes.
    const flame = spec.detail === 'flame';
    const electric = spec.detail === 'lightning';
    const cuts = count === 1 ? 6 : 3;
    for (let j = 0; j < cuts; j++) {
      const t = 0.29 + ((j * 7 + i * 3) % 13) / 20;
      const { point, tangent, phase } = sampleTrail(curve, t);
      const lag = Math.max(0, phase - phaseAtHit) / (1 - phaseAtHit);
      const s = ((j + i) % 2 ? -1 : 1) * Math.min(width, 0.14) * (1.7 + (j % 3));
      const step = (flame ? -1 : 1) * (0.18 + (j % 3) * 0.12);
      const tip: Point = [
        point[0] + tangent[0] * step + (axial ? s : 0),
        point[1] + (flame ? 0.32 : 0) + Math.min(width, 0.14) * (1 + j % 3),
        point[2] + tangent[2] * step + (axial ? 0 : s)
      ];
      const mid: Point = [(point[0] + tip[0]) / 2, (point[1] + tip[1]) / 2 + width * 0.4,
        (point[2] + tip[2]) / 2];
      if (electric) {
        const joint: Point = [mid[0] - s, mid[1], mid[2] + s];
        layer(0.24, light, 1, lag, [point, mid, joint], 0.082, 0);
        layer(0.19, body, 1, lag + 0.09, [joint, mid, tip], 0.075, 0);
      } else if (flame) {
        mid[0] += s * 0.56;
        layer(0.3, j % 2 ? [255, 59, 9] : [255, 154, 14], 0.93, lag,
          [point, mid, tip], 0.16 + j * 0.008, 0);
      } else {
        layer(0.09 + (j % 2) * 0.04, j % 2 ? body : light, 0.95, lag,
          [point, mid, tip], 0.105 + j * 0.009, 0);
      }
    }

    // Un único estallido cuando se encuentran las hojas o se cierra la
    // mandíbula. En el martillo los fragmentos se abren a ras del suelo.
    if (i === 0 && (spec.cross || spec.path === 'slam' || spec.path === 'bite')) {
      const slam = spec.path === 'slam';
      const { point } = sampleTrail(curve, contactPoint(spec));
      const rays = slam ? 13 : 7;
      for (let j = 0; j < rays; j++) {
        const theta = j * Math.PI * 2 / rays + 0.25;
        const reach = range * (slam ? 0.32 : 0.18) * (1 - (j % 3) * 0.19);
        const dx = Math.cos(theta) * reach;
        const dz = Math.sin(theta) * reach;
        const lift = slam ? 0.18 + (j % 4) * 0.12 : Math.sin(theta) * 0.32;
        layer(slam ? 0.16 : 0.23, j % 3 ? light : body, 1, 0, [
          point,
          [point[0] + dx * 0.5, point[1] + lift * 0.85, point[2] + dz * 0.5],
          [point[0] + dx, point[1] + lift, point[2] + dz]
        ], slam ? 0.19 : 0.12, 0);
      }
    }
  }
  return { instances, life, strokes };
}
