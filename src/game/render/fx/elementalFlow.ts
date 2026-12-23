import * as pc from 'playcanvas';
import type { AoeStyle, BeamStyle } from '../../abilities';
import { DEG } from '../../config';
import { AREA_FLOW, BEAM_FLOW } from '../../effectFlow';
import { EffectTintBatch, type TintEffectInstance } from './effectTintBatch';
import { createFlowMesh } from './sacredFlame';
import type { FxRuntime } from './fxRuntime';
import { tintColor } from './fxGeometry';

type Color = readonly [number, number, number];
const TAU = Math.PI * 2;

interface BeamProfile {
  tint: Color;
  strands: number;
  turns: number;
  spread: number;
  reveal: number;
  height: number;
}

export const BEAM_FLOW_PROFILES: Record<BeamStyle, BeamProfile> = {
  electric: { tint: [255, 181, 5], strands: 3, turns: 0, spread: 1.65, reveal: 0.116, height: 0.7 },
  fire: { tint: [255, 52, 4], strands: 6, turns: 1.5, spread: 1.42, reveal: 0.081, height: 0.7 },
  water: { tint: [8, 151, 255], strands: 4, turns: 2.4, spread: 1.6, reveal: 0.09, height: 0.7 },
  grass: { tint: [143, 241, 18], strands: 3, turns: 1.7, spread: 1.34, reveal: 0.1, height: 0.75 },
  ghost: { tint: [171, 83, 255], strands: 4, turns: -1.2, spread: 1.68, reveal: 0.1, height: 0.75 },
  dark: { tint: [91, 29, 183], strands: 3, turns: -3, spread: 1.3, reveal: 0.1, height: 0.7 },
  psychic: { tint: [255, 127, 231], strands: 2, turns: 1.25, spread: 1.55, reveal: 0.09, height: 0.7 },
  air: { tint: [107, 229, 255], strands: 5, turns: 3.2, spread: 1.76, reveal: 0.1, height: 0.8 },
  ice: { tint: [29, 199, 255], strands: 3, turns: 0.72, spread: 1.38, reveal: 0.1, height: 0.8 },
  rock: { tint: [234, 133, 34], strands: 2, turns: 0, spread: 0.86, reveal: 0.14, height: 0.13 }
};

function linear(color: Color): Color {
  const channel = (v: number) => 255 * (v / 255) ** 2.2;
  return [channel(color[0]), channel(color[1]), channel(color[2])];
}

export function beamFlowInstances(style: BeamStyle, color: Color, life: number) {
  const { tint, strands, turns, spread, reveal } = BEAM_FLOW_PROFILES[style];
  const instances: TintEffectInstance[] = [];
  const jagged = style === 'electric' || style === 'rock';
  const hot = linear(tintColor(color, 0.68));
  const body = linear(style === 'psychic' ? color : tint);
  const fade = [0, 0.025, life * 0.55, life * 0.45] as const;
  const width = style === 'fire' ? 1.12 : style === 'rock' ? 0.45 : 0.74;
  const core: Color = style === 'dark' ? [10, 1, 21] : hot;
  for (const [size, alpha, shade] of [[2.3, 0.12, body], [1, 0.66, body], [0.42, 0.97, core]] as const) {
    instances.push({ color: shade, alpha, fade,
      anim0: [0, width * size, 0, 0], anim1: [0, 0, 0, 1] });
  }
  for (let i = 0; i < strands; i++) {
    const reverse = i % 2 === 0 ? 1 : -1;
    const thickness = style === 'fire' ? 0.48 : i % 2 ? 0.1 : 0.17;
    instances.push({
      color: i % 2 ? style === 'fire' ? [255, 151, 9] : hot : body, alpha: 0.92, fade,
      anim0: [spread, thickness, TAU * i / strands, TAU * turns * reverse],
      anim1: [reverse * (12 + i * 1.7), jagged ? 1 : 0, 0, 1]
    });
  }
  // El estallido del extremo espera a que el cuerpo alcance el destino.
  for (let i = 0; i < 17; i++) {
    const source = i >= 11;
    const at = source ? 0 : reveal;
    const duration = Math.min(life - at, source ? 0.13 : 0.22);
    instances.push({
      color: i % 3 ? body : hot, alpha: 0.95,
      fade: [at, 0.018, duration * 0.46, duration * 0.54],
      anim0: [(source ? 2 : 3.6) * (0.67 + i % 5 * 0.12), 0.21, i * 2.4, 0.11],
      anim1: [0, source ? 3 : 2, at, duration]
    });
  }
  return instances;
}

export function spawnBeamFlow(ctx: FxRuntime, x: number, z: number, dx: number, dz: number,
    color: Color, width: number, style: BeamStyle) {
  const profile = BEAM_FLOW_PROFILES[style];
  const length = Math.max(0.1, Math.hypot(dx, dz));
  const root = new pc.Entity('beam-flow');
  root.setPosition(x, profile.height, z);
  root.setEulerAngles(0, Math.atan2(dx, dz) / DEG, 0);
  ctx.app.root.addChild(root);
  const life = ctx.beamDurations[style];
  const batch = new EffectTintBatch({
    app: ctx.app, parent: root, radius: length, life, motion: BEAM_FLOW,
    cullBack: true,
    mesh: ctx.cachedMesh('beam-flow', () => createFlowMesh(ctx.device, 26, 5)),
    instances: beamFlowInstances(style, color, life),
    params: [width, profile.reveal, style === 'fire' ? 0.89 : style === 'ghost' ? 0.6 : 0.16, 0],
    boundsHalf: [width * 5, width * 5, length]
  });
  ctx.addEffect(root, [], life, t => batch.setTime(t * life));
}

type Shape = 'spiral' | 'surge' | 'bloom' | 'crack' | 'vortex' | 'crown';
type AreaProfile = [Shape, number, Color];
export const AREA_FLOW_PROFILES: Record<AoeStyle, AreaProfile> = {
  ring: ['surge', 5, [255, 251, 215]],
  grass: ['bloom', 9, [189, 255, 90]],
  poison: ['spiral', 4, [228, 95, 255]],
  psychic: ['spiral', 3, [255, 160, 247]],
  water: ['surge', 6, [90, 227, 255]],
  explosion: ['crack', 13, [255, 220, 107]],
  ghost: ['vortex', 5, [185, 90, 255]],
  air: ['spiral', 5, [196, 247, 255]],
  fire: ['crown', 10, [255, 85, 10]],
  heat: ['crown', 7, [255, 132, 21]],
  sacredFlame: ['crown', 12, [255, 191, 55]],
  whirl: ['vortex', 4, [255, 120, 23]],
  ice: ['bloom', 6, [113, 227, 255]],
  blizzard: ['spiral', 6, [152, 231, 255]],
  sheerCold: ['surge', 5, [152, 246, 255]],
  ground: ['crack', 10, [255, 175, 67]],
  fissure: ['crack', 7, [255, 103, 26]],
  burrow: ['vortex', 3, [241, 185, 106]],
  recovery: ['bloom', 8, [116, 255, 184]],
  cyclone: ['vortex', 4, [128, 218, 255]],
  primordialPulse: ['surge', 7, [71, 214, 255]],
  thunder: ['crack', 10, [255, 244, 79]],
  darkVortex: ['vortex', 5, [166, 68, 255]]
};

export function areaFlowInstances(style: AoeStyle, color: Color, life: number, half = 0) {
  const [shape, count, accent] = AREA_FLOW_PROFILES[style];
  const instances: TintEffectInstance[] = [];
  const fadeIn = Math.min(0.1, life * 0.24);
  const fadeOut = Math.min(0.24, life * 0.4);
  const body = linear(color);
  const bright = linear(accent);
  function stroke(a0: [number, number, number, number], a1: [number, number, number, number],
                  a2: [number, number, number, number], tint: Color, alpha: number) {
    instances.push({ anim0: a0, anim1: a1, anim2: a2, color: tint, alpha,
      fade: [0, fadeIn, life - fadeOut, fadeOut] });
  }
  if (half > 0) {
    const rays = style === 'ghost' ? 7 : 11;
    for (let i = 0; i < rays; i++) {
      const angle = half * (2 * i / (rays - 1) - 1) * 0.92;
      stroke([angle, -angle * 0.09, 0.16, 0.98], [0.09, 0.16, 0, i % 2 ? 0.011 : 0.019],
        [(i * 0.618) % 1, 2.1, style === 'ice' ? 0.007 : 0.024, 1], i % 2 ? bright : body, 0.84);
    }
    return instances;
  }
  for (let i = 0; i < count; i++) {
    const angle = TAU * i / count;
    const phase = (i * 0.618034) % 1;
    const tint = i % 2 ? body : bright;
    switch (shape) {
      case 'crack': {
        const path: [number, number, number, number] = [angle, 0.11, 0.07, 0.63 + phase * 0.32];
        const noise: [number, number, number, number] = [phase, 1, 0.125, 0];
        stroke(path, [0.042, 0, 0, 0.043], noise, [13, 6, 4], 0.83);
        stroke(path, [0.052, 0, 0, 0.016], noise, bright, 0.95);
        break;
      }
      case 'surge':
        stroke([angle, TAU * 1.35 / count, 0.92, 0.92], [0.05, 0.07, 1.7, 0.025],
          [0, 1.6, 0.027, 1], bright, 0.78);
        stroke([angle, -TAU / count, 0.85, 0.94], [0.065, 0, -1.1, 0.014],
          [0.48, 1.6, 0, 1], body, 0.87);
        break;
      case 'bloom':
        for (const side of [-1, 1]) {
          stroke([angle, side * 0.28, 0.12, 0.88], [0.05, style === 'recovery' ? 0.38 : 0.17, 0.5, 0.027],
            [i / count, 1.25, 0, 0], side === 1 ? bright : body, 0.74);
        }
        break;
      case 'spiral':
        stroke([angle, 2.4, 0.23, 0.91], [0.046, 0.19 + phase * 0.11, -3.1, 0.029],
          [phase, 1.3, 0.014, 0], tint, 0.72);
        stroke([angle, 1.7, 0.47, 0.89], [0.07, 0.12, 2.8, 0.013],
          [0.4, 1, 0, 1], bright, 0.78);
        break;
      case 'vortex':
        stroke([angle, 3.5, 0.91, 0.12], [0.035, 0.54, 4.1, 0.038],
          [phase, 1.5, 0.03, 0], tint, 0.72);
        stroke([angle, 2.3, 0.9, 0.53], [0.04, 0.36, 4.1, 0.018],
          [phase, 1.6, 0, -1], bright, 0.86);
        break;
      case 'crown':
        stroke([angle, 0.61, 0.79, 0.53], [0.04, 0.27 + phase * 0.32, 2.1, 0.062],
          [phase, 2, 0.046, 0], bright, 0.8);
        stroke([angle, 0.59, 0.78, 0.54], [0.05, 0.26 + phase * 0.31, 2.1, 0.021],
          [phase, 2, 0.046, 0], [255, 202, 53], 0.91);
        break;
    }
  }
  return instances;
}

export function areaFlowBatch(ctx: FxRuntime, root: pc.Entity, reach: number,
    color: Color, style: AoeStyle, life: number, half = 0) {
  return new EffectTintBatch({
    app: ctx.app, parent: root, motion: AREA_FLOW, life, radius: reach,
    cullBack: true,
    mesh: ctx.cachedMesh('area-flow', () => createFlowMesh(ctx.device, 20, 5)),
    instances: areaFlowInstances(style, color, life, half),
    boundsHalf: [reach + 1, reach, reach + 1]
  });
}

export function spawnAreaFlow(ctx: FxRuntime, x: number, z: number, reach: number,
    color: Color, style: AoeStyle, life: number) {
  const root = new pc.Entity('area-flow');
  root.setPosition(x, 0, z);
  ctx.app.root.addChild(root);
  const batch = areaFlowBatch(ctx, root, reach, color, style, life);
  ctx.addEffect(root, [], life, t => batch.setTime(t * life));
}
