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
  MOTION_SPORE_SWARM,
  MOTION_STATIC,
  MOTION_TINT_MELEE_ARCS,
  MOTION_TINT_SHOCKWAVE
} from '../../effectBatch';
import { DEG } from '../../config';
import { coneAnchors, createSlashStreakSetMesh, tintColor } from './fxGeometry';
import type { SlashStreakSpec } from './fxGeometry';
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
    texture: options.texture,
    intensity: options.intensity,
    radius: options.radius,
    life: options.life,
    boundsHalf: options.bounds
  });
  build.batches.push(batch);
  build.life = Math.max(build.life, options.life);
}

function buildSlash(
  build: BuildContext,
  spec: NonNullable<MeleeAbilityFxSpec['slash']>
): void {
  const { ctx, range, halfAngle, color } = build;
  const span = Math.max(10 * DEG, (spec.span ?? halfAngle / DEG * 0.95) * DEG);
  const thickness = range * Math.max(0.02, spec.thickness ?? 0.055);
  const count = Math.max(1, Math.round(spec.count ?? 3));
  const specs: SlashStreakSpec[] = [];

  if (spec.cross) {
    // Dos filos opuestos que se cruzan en el centro del cono: la X de Tijera X.
    for (let index = 0; index < 2; index++) {
      const direction = index === 0 ? 1 : -1;
      specs.push({
        innerRadius: range * 0.16,
        outerRadius: range * 0.98,
        halfThickness: thickness,
        angleStart: direction * span,
        angleSweep: -direction * 2 * span,
        segments: 34,
        liftStart: spec.lift ?? 0.12,
        liftEnd: (spec.lift ?? 0.12) + 0.08,
        bow: spec.bow ?? 0.05,
        phase: index * 2.1
      });
    }
  } else {
    for (let index = 0; index < count; index++) {
      const t = count === 1 ? 0.72 : index / (count - 1);
      const inner = (0.12 + 0.62 * t) * (spec.inner ?? 1);
      const outer = (0.36 + 0.63 * t) * (spec.outer ?? 1);
      specs.push({
        innerRadius: range * inner,
        outerRadius: range * Math.min(1, outer),
        halfThickness: thickness,
        angleStart: -span,
        angleSweep: 2 * span,
        segments: 30,
        liftStart: spec.lift ?? 0.12,
        liftEnd: (spec.lift ?? 0.12) + 0.08,
        bow: spec.bow ?? 0.04,
        phase: index * 1.9
      });
    }
  }

  const key = `ability-slash:${range.toFixed(3)}:${span.toFixed(3)}:${thickness.toFixed(3)}:${spec.cross ? 'x' : count}:${spec.lift ?? 'd'}:${spec.bow ?? 'd'}:${spec.inner ?? 'd'}:${spec.outer ?? 'd'}`;
  const mesh = ctx.cachedMesh(key, () =>
    createSlashStreakSetMesh(ctx.device, specs)
  );
  const delay = Math.max(0, spec.delay ?? 0.02);
  const rise = Math.max(0.01, spec.rise ?? 0.035);
  const hold = Math.max(rise, spec.hold ?? 0.14);
  const fall = Math.max(0.02, spec.fall ?? 0.2);

  addBatch(build, {
    mesh,
    instances: [
      {
        rz: spec.tilt ?? 0,
        color: spec.color ?? tintColor(color, 0.35),
        alpha: spec.opacity ?? 0.9,
        fade: [delay, rise, hold, fall]
      }
    ],
    motion: MOTION_STATIC,
    additive: spec.additive ?? false,
    intensity: 1.05,
    life: delay + hold + fall,
    bounds: [range + 1, 1.4, range + 1]
  });
}

function buildMotes(
  build: BuildContext,
  spec: NonNullable<MeleeAbilityFxSpec['motes']>
): void {
  const { ctx, range, halfAngle, color } = build;
  const visual = moteVisual(ctx, spec.kind);
  const count = Math.max(1, Math.round(spec.count ?? 12));
  const spread = Math.min(Math.PI, (spec.spread ?? 0.94) * halfAngle);
  const distanceScale = spec.distance ?? 1;
  const baseColor = spec.color ?? tintColor(color, 0.35);
  const accent = spec.accent ?? tintColor(color, 0.75);
  const baseSize = spec.size ?? 0.1;
  const baseTravel = spec.travel ?? 0.32;
  const alpha = spec.alpha ?? 0.85;
  const instances: TintEffectInstance[] = [];
  let end = 0;

  for (let index = 0; index < count; index++) {
    const t = count === 1 ? 0.5 : index / (count - 1);
    const jitter = Math.sin(index * 12.9898) * 0.06;
    const angle = -spread + 2 * spread * t + jitter;
    const distance =
      range * distanceScale * (0.5 + ((index * 7) % 11) / 10 * 0.55);
    const travel = baseTravel * (0.8 + ((index * 5) % 7) / 10 * 0.5);
    const size = baseSize * (0.7 + ((index * 3) % 9) / 10 * 0.7);
    const delay = (spec.delay ?? 0) + ((index * 13) % 10) * 0.006;
    instances.push({
      anim0: [angle, distance, spec.rise ?? 0.85, delay],
      anim1: [travel, size, index * 1.7, 0],
      color: index % 4 === 0 ? accent : baseColor,
      alpha,
      fade: [delay, 0.04, travel * 0.72, travel * 0.4]
    });
    end = Math.max(end, delay + travel);
  }

  addBatch(build, {
    mesh: visual.mesh,
    texture: visual.texture,
    instances,
    motion: MOTION_SPORE_SWARM,
    additive: visual.additive,
    intensity: visual.intensity,
    life: end,
    bounds: [range * distanceScale + 1.5, 2.4, range * distanceScale + 1.5]
  });
}

function buildWhoosh(
  build: BuildContext,
  spec: NonNullable<MeleeAbilityFxSpec['whoosh']>
): void {
  const { ctx, range, halfAngle, color } = build;
  const count = Math.max(1, Math.round(spec.count ?? 2));
  const duration = Math.max(0.06, spec.duration ?? 0.18);
  const mesh = ctx.cachedArcBand(0.92, 1, halfAngle, 28);
  const tint = spec.color ?? tintColor(color, 0.55);
  const instances: TintEffectInstance[] = [];
  let end = 0;

  for (let index = 0; index < count; index++) {
    const delay = (spec.at ?? 0) + index * 0.032;
    instances.push({
      anim0: [delay, duration, spec.startScale ?? 0.14, spec.lift ?? 0.5],
      color: tint,
      alpha: (spec.alpha ?? 0.55) * (1 - index * 0.16),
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

  if (spec.slash) buildSlash(build, spec.slash);
  if (spec.motes) buildMotes(build, spec.motes);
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
