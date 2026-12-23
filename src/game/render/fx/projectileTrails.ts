import type { Entity } from 'playcanvas';
import type { ProjectileStyle } from '../../abilities';
import { PROJECTILE_FLOW } from '../../projectileFlow';
import { EffectTintBatch, type TintEffectInstance } from './effectTintBatch';
import type { FxRuntime } from './fxRuntime';
import { tintColor } from './fxGeometry';
import { createFlowMesh } from './sacredFlame';

type Color = readonly [number, number, number];
interface Trail {
  accent: Color;
  length: number;
  strands: number;
  twist: number;
  spread: number;
  width: number;
  arcs: number;
}

// Longitudes en radios de colisión, giro en radianes a lo largo de la estela.
const trails: Record<ProjectileStyle, Trail> = {
  orb:      { accent: [112,255,242], length: 5, strands: 2, twist: 3, spread: 0.6, width: 0.19, arcs: 1 },
  electric: { accent: [255,173,8], length: 7, strands: 3, twist: 1, spread: 0.85, width: 0.16, arcs: 0 },
  fire:     { accent: [255,54,4], length: 6, strands: 6, twist: 2, spread: 0.98, width: 0.46, arcs: 0 },
  grass:    { accent: [151,248,33], length: 5, strands: 3, twist: 5, spread: 1.15, width: 0.23, arcs: 0 },
  poison:   { accent: [198,45,250], length: 4, strands: 2, twist: 4, spread: 0.68, width: 0.45, arcs: 1 },
  psychic:  { accent: [255,102,227], length: 6, strands: 2, twist: 8, spread: 1.03, width: 0.16, arcs: 3 },
  water:    { accent: [25,172,255], length: 5, strands: 3, twist: 4, spread: 1.26, width: 0.2, arcs: 1 },
  waterJet: { accent: [4,137,255], length: 8, strands: 4, twist: 7, spread: 0.86, width: 0.25, arcs: 0 },
  aura:     { accent: [120,209,255], length: 6, strands: 3, twist: 5, spread: 1.18, width: 0.2, arcs: 0 },
  shuriken: { accent: [44,198,255], length: 6, strands: 4, twist: 4, spread: 1.37, width: 0.13, arcs: 2 },
  shadow:   { accent: [98,22,182], length: 7, strands: 3, twist: -6, spread: 1.08, width: 0.34, arcs: 2 },
  ghost:    { accent: [166,74,255], length: 6, strands: 4, twist: -2, spread: 1.13, width: 0.28, arcs: 1 },
  air:      { accent: [137,241,255], length: 7, strands: 3, twist: 8, spread: 1.68, width: 0.14, arcs: 0 },
  ice:      { accent: [39,183,255], length: 6, strands: 5, twist: 0.6, spread: 1.16, width: 0.14, arcs: 0 },
  rock:     { accent: [247,153,64], length: 4, strands: 2, twist: 0.3, spread: 0.85, width: 0.12, arcs: 0 },
  bone:     { accent: [252,215,143], length: 4, strands: 2, twist: 4, spread: 0.77, width: 0.09, arcs: 2 }
};

function linear(rgb: Color): Color {
  const channel = (v: number) => 255 * (v / 255) ** 2.2;
  return [channel(rgb[0]), channel(rgb[1]), channel(rgb[2])];
}

export function projectileLayers(style: ProjectileStyle, color: Color) {
  const { accent, length, strands, twist, spread, width, arcs } = trails[style];
  const layers: TintEffectInstance[] = [];
  const base = linear(color);
  const edge = linear(accent);
  const hot = linear(tintColor(color, 0.69));
  const solid = style === 'bone' || style === 'rock';
  const liquid = style === 'water' || style === 'poison';
  const flame = style === 'fire';
  const turbulence = flame || style === 'ghost' ? 0.68 : liquid ? 0.21 : 0.04;
  const spin = style === 'ice' ? 9 : style === 'shuriken' ? 15.7 : twist * 1.6;
  // El disco suave mira a la cámara de cada vista, incluso en pantalla dividida.
  if (!solid) layers.push({
    color: edge, alpha: 0.56, anim0: [2.87, 0, 0, 0], anim1: [4, 0, 0, 0]
  });
  // anim0: largo, grosor, fase y giro. anim1: tipo, separación, velocidad y oleaje.
  if (!solid && !liquid) {
    layers.push({
      color: edge, alpha: 0.22, anim0: [length, 1.03, 0, 0], anim1: [0, 0, 0, 0]
    }, {
      color: style === 'shadow' ? [10, 1, 21] : hot, alpha: 0.72,
      anim0: [length * 0.83, 0.32, 0, 0], anim1: [0, 0, 0, 0]
    });
  }
  for (let i = 0; i < strands; i++) {
    layers.push({
      color: i % 2 ? flame ? [255, 139, 5] : base : edge, alpha: solid ? 0.46 : 0.88,
      anim0: [length * (1 - 0.085 * i), width, i * Math.PI * 2 / strands, twist],
      anim1: [style === 'electric' ? 3 : 0, spread, -spin, turbulence]
    });
  }
  for (let i = 0; i < arcs; i++) {
    layers.push({
      color: i % 2 ? hot : edge, alpha: solid ? 0.52 : 0.92,
      anim0: [(solid ? 1 : 1.48) + i * 0.22, 0.092, i * 2.4, solid ? 2.2 : 4.9],
      anim1: [1, i % 2 ? -0.91 : 0.84, i % 2 ? -8 : 10, 0]
    });
  }
  // Las gotas se redondean, las brasas ascienden y los escombros caen.
  for (let i = 0; i < 9; i++) {
    layers.push({
      color: i % 3 ? edge : hot, alpha: 0.89,
      anim0: [length, (liquid ? 0.24 : 0.108) * (1 + i % 3 * 0.3), (i / 9 + spread) % 1, i * 2.4 + twist],
      anim1: [2, 0.65 + i % 4 * 0.36, 2.7 + i % 5 * 0.43, flame ? 1.6 : solid ? -1.5 : 0],
      anim2: [liquid ? 2.4 : solid ? 3 : 6, 0, 0, 0]
    });
  }
  return layers;
}

export function attachProjectileTrail(ctx: FxRuntime, root: Entity, style: ProjectileStyle,
    color: Color, radius: number) {
  const length = trails[style].length;
  const batch = new EffectTintBatch({
    app: ctx.app, parent: root, motion: PROJECTILE_FLOW, radius,
    cullBack: true,
    mesh: ctx.cachedMesh('projectile-flow', () => createFlowMesh(ctx.device, 16, 5)),
    instances: projectileLayers(style, color),
    boundsCenter: [0, 0, -length * radius / 2],
    boundsHalf: [radius * 4, radius * 4, radius * (length / 2 + 3)]
  });
  let time = 0;
  let distance = 0;
  return (dt: number, step: number) => {
    time += dt;
    batch.setTime(time);
    if (distance < length && step > 0) {
      distance = Math.min(length, distance + step / Math.max(0.001, radius));
      batch.setParams(distance, 0, 0, 0);
    }
  };
}
