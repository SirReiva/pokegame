import type { Entity } from 'playcanvas';
import { HEAT_WAVE } from '../../heatMotion';
import { EffectTintBatch, type TintEffectInstance } from './effectTintBatch';
import type { FxRuntime } from './fxRuntime';
import { createFlowMesh } from './sacredFlame';

type Color = readonly [number, number, number];

export function heatLayers(color: Color, life: number, half = 0) {
  const waves: TintEffectInstance[] = [];
  const sparks: TintEffectInstance[] = [];
  const span = half ? half * 1.88 : Math.PI * 2;
  const sections = half ? 3 : 7;
  const streaks = half ? 7 : 12;
  const pulses = half ? 2 : 3;
  const gold: Color = [255, 202, 48];
  const red: Color = [255, 40, 4];
  for (let pulse = 0; pulse < pulses; pulse++) {
    const delay = pulse * (half ? 0.32 : 0.235);
    const duration = Math.min(1 - delay, half ? 0.68 : 0.56);
    const fade = [delay * life, duration * life * 0.12, duration * life * 0.55,
      duration * life * 0.45] as const;
    const offset = half ? -span / 2 : pulse * 1.76;
    // Los arcos tienen una envoltura roja, una banda de calor y un filo dorado.
    for (let i = 0; i < sections; i++) {
      const start = offset + span * i / sections;
      const sweep = span / sections;
      const height = half ? 0.06 : 0.095 + 0.03 * Math.sin(i * 3);
      for (const [width, tint, alpha] of [[0.071, red, 0.24], [0.038, color, 0.72], [0.012, gold, 1]] as const) {
        waves.push({
          color: tint, alpha, fade,
          anim0: [start, sweep * (half ? 1 : 1.16), width * (half ? 0.69 : 1), height],
          anim1: [delay, duration, pulse * 1.2, 0]
        });
      }
    }
    for (let i = 0; i < streaks; i++) {
      const seed = (i * 0.618034 + pulse * 0.33) % 1;
      const angle = offset + span * (i + 0.5) / streaks;
      const turn = half ? -angle * 0.32 : -0.5 - seed * 0.64;
      const height = half ? 0.085 * seed : 0.17 + seed * 0.32;
      waves.push({
        color: i % 3 ? red : color, alpha: 0.81, fade,
        anim0: [angle, turn, (0.03 + seed * 0.049) * (half ? 0.95 : 1), height],
        anim1: [delay, duration, seed * 6.28, 1]
      });
      waves.push({
        color: gold, alpha: 0.92, fade,
        anim0: [angle, turn * 0.95, 0.012 + seed * 0.008, height * 0.91],
        anim1: [delay, duration, seed * 6.28, 1]
      });
      for (let j = 0; j < 2; j++) {
        const phase = (seed + j * 0.47) % 1;
        sparks.push({
          color: j ? gold : red, alpha: 0.76, fade,
          anim0: [angle + j * span * 0.4 / streaks, 0.58 + 0.46 * phase,
            (0.005 + 0.005 * phase) * (half ? 0.67 : 1), (half ? 0.27 : 0.82) * (1 - 0.75 * phase)],
          anim1: [delay, duration, phase, 2]
        });
      }
    }
  }
  return { waves, sparks };
}

export function buildHeatWave(ctx: FxRuntime, parent: Entity, radius: number,
    color: Color, life: number, half = 0, jetY = 0) {
  const { waves, sparks } = heatLayers(color, life, half);
  const common = {
    app: ctx.app, parent, radius, life, motion: HEAT_WAVE,
    cullBack: true,
    params: [half, jetY, 0, 0] as const,
    boundsHalf: [radius, radius + jetY, radius] as const
  };
  const batches = [
    new EffectTintBatch({
      ...common, instances: waves,
      mesh: ctx.cachedMesh('heat-wave', () => createFlowMesh(ctx.device, 16, 5))
    }),
    new EffectTintBatch({
      ...common, instances: sparks, additive: true,
      mesh: ctx.cachedMesh('sacred-ember', () => createFlowMesh(ctx.device, 3, 4))
    })
  ];
  if (!half) {
    batches.unshift(new EffectTintBatch({
      ...common, mesh: ctx.cachedMesh('fire-ground', () => createFlowMesh(ctx.device, 24, 48)),
      instances: [{ color, alpha: 0.89, anim1: [0, 1, 0, 3], fade: [0, life * 0.14, life * 0.56, life * 0.44] }]
    }));
  }
  return batches;
}
