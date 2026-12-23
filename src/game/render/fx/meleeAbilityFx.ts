/**
 * Capas de VFX propias de cada habilidad melee.
 *
 * El arco base marca el área; estas capas cuentan qué ataque es. Se construyen
 * con `EffectTintBatch`, que anima cada instancia en el vertex shader: la CPU
 * solo crea la receta y avanza un reloj, sin partículas por frame ni una
 * entidad por mota.
 *
 * Capas disponibles por habilidad:
 * - **Slash**: filos de garra o aspas cruzadas.
 * - **Motion trail**: motas de chispa, hoja, pluma, gota o roca.
 * - **Whoosh**: frentes de aire que recorren el cono.
 * - **Shockwave**: ondas de suelo que se abren desde el impacto.
 */

import * as pc from 'playcanvas';
import type { FxRuntime } from './fxRuntime';
import { EffectTintBatch } from './effectTintBatch';
import type { TintEffectInstance } from './effectTintBatch';
import {
  MOTION_MELEE_DEBRIS,
  MOTION_MELEE_TRAIL,
  MOTION_TINT_MELEE_ARCS,
  MOTION_TINT_SHOCKWAVE
} from '../../effectBatch';
import { DEG } from '../../config';
import { coneAnchors, tintColor } from './fxGeometry';
import { meleeTrails, sampleTrail } from './meleeTrails';
import type { TrailStroke } from './meleeTrails';
import { ABILITY_DEFS } from '../../abilities';
import { MELEE_ABILITY_FX } from './meleeAbilityFxSpecs';
import type {
  MeleeAbilityFxSpec,
  MeleeMoteKind,
  Rgb
} from './meleeAbilityFxSpecs';

export interface MeleeAbilitySpawn {
  x: number;
  z: number;
  yaw: number;
  range: number;
  halfAngle: number;
  color: Rgb;
}

interface MoteVisual {
  mesh: pc.Mesh;
  texture?: pc.Texture;
  additive: boolean;
  intensity: number;
}

function moteVisual(ctx: FxRuntime, kind: MeleeMoteKind): MoteVisual {
  switch (kind) {
    case 'leaf':
      return {
        mesh: ctx.leafMesh,
        texture: ctx.leafTexture,
        additive: false,
        intensity: 1
      };
    case 'feather':
      return {
        mesh: ctx.leafMesh,
        texture: ctx.leafTexture,
        additive: false,
        intensity: 1.05
      };
    case 'ember':
      return {
        mesh: ctx.flameMesh,
        texture: ctx.flameTexture,
        additive: true,
        intensity: 1.15
      };
    case 'rock':
      return { mesh: ctx.rockSpikeMesh, additive: false, intensity: 1 };
    case 'shard':
      return { mesh: ctx.iceCrystalMesh, additive: true, intensity: 1.1 };
    case 'dust':
      return {
        mesh: ctx.sphereMesh,
        texture: ctx.dustTexture,
        additive: false,
        intensity: 1
      };
    case 'drop':
      return { mesh: ctx.sphereMesh, additive: true, intensity: 1.05 };
    case 'rune':
    case 'spark':
      return { mesh: ctx.sphereMesh, additive: true, intensity: 1.15 };
  }
}

interface BuildContext {
  ctx: FxRuntime;
  root: pc.Entity;
  range: number;
  halfAngle: number;
  color: Rgb;
  batches: EffectTintBatch[];
  /** Instante en el que termina la capa más larga. */
  life: number;
}

function addBatch(
  build: BuildContext,
  options: {
    mesh: pc.Mesh;
    instances: readonly TintEffectInstance[];
    motion: string;
    additive: boolean;
    cullBack?: boolean;
    texture?: pc.Texture;
    intensity?: number;
    radius?: number;
    life: number;
    bounds: readonly [number, number, number];
  }
): void {
  if (options.instances.length === 0) return;
  const batch = new EffectTintBatch({
    app: build.ctx.app,
    parent: build.root,
    mesh: options.mesh,
    instances: options.instances,
    motion: options.motion,
    additive: options.additive,
    cullBack: options.cullBack,
    texture: options.texture,
    intensity: options.intensity,
    radius: options.radius,
    life: options.life,
    boundsHalf: options.bounds
  });
  build.batches.push(batch);
  build.life = Math.max(build.life, options.life);
}

/** Sección elíptica cerrada: el filo sigue siendo visible visto de canto. */
function createMeleeTrailMesh(device: pc.GraphicsDevice): pc.Mesh {
  const positions: number[] = [];
  const indices: number[] = [];
  const segments = 22;
  const sides = 5;
  for (let i = 0; i <= segments; i++) {
    for (let j = 0; j < sides; j++) {
      const angle = j * Math.PI * 2 / sides;
      positions.push(i / segments, Math.cos(angle), 0.76 * Math.sin(angle));
      if (!i) continue;
      const a = i * sides + j;
      const b = i * sides + (j + 1) % sides;
      indices.push(a - sides, b - sides, a, a, b - sides, b);
    }
  }
  const mesh = new pc.Mesh(device);
  mesh.setPositions(positions);
  mesh.setIndices(indices);
  mesh.update();
  return mesh;
}

function buildSlash(
  build: BuildContext,
  spec: NonNullable<MeleeAbilityFxSpec['slash']>,
  active: number
): TrailStroke[] {
  const { ctx, range, halfAngle, color } = build;
  const { instances, life, strokes } = meleeTrails(spec, range, halfAngle, active, color);
  addBatch(build, {
    mesh: ctx.cachedMesh('melee-trail', () => createMeleeTrailMesh(ctx.device)),
    instances,
    motion: MOTION_MELEE_TRAIL,
    additive: spec.additive ?? false,
    cullBack: true,
    intensity: 1.05,
    life,
    bounds: [range + 1, 3, range + 1]
  });
  return strokes;
}

function buildMotes(
  build: BuildContext,
  spec: NonNullable<MeleeAbilityFxSpec['motes']>,
  strokes: TrailStroke[]
): void {
  const { ctx, range, color } = build;
  const visual = moteVisual(ctx, spec.kind);
  const count = Math.max(1, Math.round(spec.count ?? 12));
  const spread = spec.spread ?? 0.94;
  const distanceScale = spec.distance ?? 1;
  const baseColor = spec.color ?? color;
  const accent = spec.accent ?? tintColor(color, 0.75);
  const baseSize = spec.size ?? 0.1;
  const baseTravel = spec.travel ?? 0.32;
  const alpha = spec.alpha ?? 0.85;
  const instances: TintEffectInstance[] = [];
  let end = 0;

  const heavy = spec.kind === 'rock' || spec.kind === 'shard' || spec.kind === 'drop';
  const floating = spec.kind === 'ember' || spec.kind === 'rune' || spec.kind === 'feather';
  for (let index = 0; index < count; index++) {
    const stroke = strokes[index % strokes.length];
    const t = 0.24 + 0.75 * ((index * 0.618034) % 1);
    const { point, tangent, phase } = sampleTrail(stroke.curve, t);
    const angle = Math.atan2(tangent[0], tangent[2]) + Math.sin(index * 4.7) * spread;
    const distance = range * distanceScale * (0.1 + ((index * 7) % 11) * 0.019);
    const travel = baseTravel * (0.8 + ((index * 5) % 7) / 10 * 0.5);
    const size = baseSize * (0.7 + ((index * 3) % 9) / 10 * 0.7);
    const delay = (spec.delay ?? 0) + stroke.delay +
      Math.max(0, phase - stroke.phaseAtHit) * stroke.duration;
    const lift = (spec.rise ?? (floating ? 0.78 : 0.46)) * (0.35 + (index % 7) * 0.12);
    instances.push({
      x: point[0], y: point[1], z: point[2],
      anim0: [Math.sin(angle) * distance, lift, Math.cos(angle) * distance,
        heavy ? 0.59 : floating ? 0.08 : 0.32],
      anim1: [delay, travel, size, index * 1.7],
      anim2: [spec.kind === 'spark' ? 2.5 : 1, angle, 0, 0],
      color: index % 4 === 0 ? accent : baseColor,
      alpha,
      fade: [delay, 0.018, travel * 0.5, travel * 0.5]
    });
    end = Math.max(end, delay + travel);
  }

  addBatch(build, {
    mesh: visual.mesh,
    texture: visual.texture,
    instances,
    motion: MOTION_MELEE_DEBRIS,
    additive: visual.additive,
    intensity: visual.intensity,
    life: end,
    bounds: [range * 1.5, 4, range * 1.5]
  });
}

function buildWhoosh(
  build: BuildContext,
  spec: NonNullable<MeleeAbilityFxSpec['whoosh']>
): void {
  const { ctx, range, halfAngle, color } = build;
  const count = Math.max(1, Math.round(spec.count ?? 2));
  const duration = Math.max(0.06, spec.duration ?? 0.18);
  const mesh = ctx.cachedArcBand(0.973, 1, halfAngle, 28);
  const tint = spec.color ?? color;
  const instances: TintEffectInstance[] = [];
  let end = 0;

  for (let index = 0; index < count; index++) {
    const delay = (spec.at ?? 0) + index * 0.032;
    instances.push({
      anim0: [delay, duration, spec.startScale ?? 0.14, spec.lift ?? 0.5],
      color: tint,
      alpha: (spec.alpha ?? 0.55) * 0.24 * (1 - index * 0.16),
      fade: [delay, 0.02, duration * 0.5, duration * 0.5]
    });
    end = Math.max(end, delay + duration);
  }

  addBatch(build, {
    mesh,
    instances,
    motion: MOTION_TINT_MELEE_ARCS,
    additive: true,
    intensity: 1.1,
    radius: range,
    life: end,
    bounds: [range + 1, 1.4, range + 1]
  });
}

function buildShockwave(
  build: BuildContext,
  spec: NonNullable<MeleeAbilityFxSpec['shockwave']>
): void {
  const { ctx, range, color } = build;
  const rings = Math.max(1, Math.round(spec.rings ?? 1));
  const duration = Math.max(0.08, spec.duration ?? 0.3);
  const mesh = ctx.dashRingMesh;
  const tint = spec.color ?? tintColor(color, 0.3);
  const instances: TintEffectInstance[] = [];
  let end = 0;

  for (let index = 0; index < rings; index++) {
    const delay = (spec.at ?? 0.1) + index * 0.055;
    const endScale = Math.max(0.3, (spec.end ?? 2.6) * (1 - index * 0.14));
    instances.push({
      anim0: [delay, duration, spec.start ?? 0.5, endScale],
      anim1: [
        range * (spec.forward ?? 0.4) * (1 + index * 0.12),
        0.06 + index * 0.012,
        1,
        spec.spin ?? 0
      ],
      color: tint,
      alpha: (spec.alpha ?? 0.5) * (1 - index * 0.16),
      fade: [delay, 0.02, duration * 0.5, duration * 0.5]
    });
    end = Math.max(end, delay + duration);
  }

  addBatch(build, {
    mesh,
    instances,
    motion: MOTION_TINT_SHOCKWAVE,
    additive: true,
    intensity: 1.1,
    life: end,
    bounds: [range * 2 + 4, 1.4, range * 2 + 4]
  });
}

/**
 * Añade las capas custom de una habilidad melee concreta. No hace nada si la
 * habilidad no tiene receta (p. ej. una forma futura todavía sin diseñar).
 */
export function spawnMeleeAbilityFx(
  ctx: FxRuntime,
  abilityId: string | undefined,
  spawn: MeleeAbilitySpawn
): void {
  if (!abilityId) return;
  const spec = MELEE_ABILITY_FX[abilityId];
  if (!spec) return;

  const root = new pc.Entity('melee-ability-fx');
  root.setPosition(spawn.x, 0, spawn.z);
  root.setEulerAngles(0, spawn.yaw / DEG, 0);
  ctx.app.root.addChild(root);

  const build: BuildContext = {
    ctx,
    root,
    range: spawn.range,
    halfAngle: spawn.halfAngle,
    color: spawn.color,
    batches: [],
    life: 0
  };

  const strokes = buildSlash(build, spec.slash, ABILITY_DEFS[abilityId].active.time);
  if (spec.motes) buildMotes(build, spec.motes, strokes);
  if (spec.whoosh) buildWhoosh(build, spec.whoosh);
  if (spec.shockwave) buildShockwave(build, spec.shockwave);

  if (build.batches.length === 0) {
    root.destroy();
    return;
  }

  const anchors = coneAnchors(
    spawn.x,
    spawn.z,
    Math.sin(spawn.yaw),
    Math.cos(spawn.yaw),
    spawn.range,
    spawn.halfAngle
  );
  let time = 0;
  ctx.addEffect(
    root,
    [],
    Math.max(0.2, build.life),
    (_t, dt) => {
      time += dt;
      for (const batch of build.batches) batch.setTime(time);
    },
    anchors
  );
}
