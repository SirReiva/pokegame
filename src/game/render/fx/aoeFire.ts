import type { FxRuntime } from './fxRuntime';
import { buildHeatWave } from './heatWave';
import * as pc from 'playcanvas';
import { DEG } from '../../config';
import { EffectBatch, MOTION_FIRE_WHIRL_FLAMES, MOTION_FLAME_JET, MOTION_HEAT_FLAMES, MOTION_PULSE_SPHERE, MOTION_SACRED_FLAME_BODY } from '../../effectBatch';
import type { EffectBatchInstance } from '../../effectBatch';
import type { AoeFxHandle } from '../../core/ports/fx';
import { coneAnchors, createFlameConeMesh } from './fxGeometry';
import { buildSacredFlame, createFlowMesh } from './sacredFlame';
import { EffectTintBatch, type TintEffectInstance } from './effectTintBatch';
import { FIRE_AOE } from '../../fireMotion';

/** Inversa de la expansión del frente en fireMotion: cada llama nace
 * cuando el suelo se enciende bajo ella, incluso en los ataques cortos. */
export function fireLayers(color: readonly [number, number, number], life: number) {
  const flames: TintEffectInstance[] = [];
  const embers: TintEffectInstance[] = [];
  const rings = [
    { count: 4, radius: 0.09, width: 0.14, height: 0.83 },
    { count: 8, radius: 0.35, width: 0.11, height: 0.47 },
    { count: 12, radius: 0.55, width: 0.086, height: 0.33 },
    { count: 20, radius: 0.75, width: 0.096, height: 0.46 }
  ];
  for (const [ring, spec] of rings.entries()) {
    for (let i = 0; i < spec.count; i++) {
      const seed = (ring * 0.37 + i * 0.618034) % 1;
      const angle = (i + seed * 0.35) * Math.PI * 2 / spec.count + ring * 1.7;
      const r = spec.radius + 0.035 * Math.sin(i * 5 + ring);
      const delay = 0.5 * (1 - Math.sqrt(1 - r / 0.92));
      const start = delay * life;
      const duration = life - start;
      const width = spec.width * (0.68 + 0.27 * seed);
      const height = spec.height * (0.67 + 0.63 * seed);
      const phase = seed * Math.PI * 2;
      const speed = 16 + (i % 5) * 2.4;
      // Ángulo, distancia, grosor y altura relativos al radio de juego.
      flames.push({
        anim0: [angle, r, width, height],
        anim1: [phase, speed, delay, 1],
        color: i % 2 ? color : [255, 124, 9], alpha: 0.78,
        fade: [start, duration * 0.12, duration * 0.59, duration * 0.41]
      }, {
        anim0: [angle, r, width * 0.44, height * 0.71],
        anim1: [phase + 0.7, speed * 1.1, delay, 1],
        color: [255, 237, 96], alpha: 0.9,
        fade: [start, duration * 0.1, duration * 0.53, duration * 0.41]
      });
      for (let j = 0; j < 2; j++) {
        const birth = delay + 0.18 * j + seed * 0.13;
        const flight = (1 - birth) * life;
        embers.push({
          anim0: [angle + j * 0.17, r, 0.006 + 0.007 * seed, 0.42 + seed * 0.73],
          anim1: [phase + j, speed, birth, 2],
          color: j ? [255, 96, 5] : [255, 215, 54], alpha: 0.97,
          fade: [birth * life, flight * 0.13, flight * 0.63, flight * 0.37]
        });
      }
    }
  }
  return { flames, embers };
}

export function spawnFireAoe(ctx: FxRuntime, x: number,
    z: number,
    radius: number,
    color: readonly [number, number, number],
    duration: number): void {
  const life = Math.max(0.2, duration);
  const root = new pc.Entity('fire-aoe');
  root.setPosition(x, 0.03, z);
  ctx.app.root.addChild(root);
  const { flames, embers } = fireLayers(color, life);
  const common = {
    app: ctx.app, parent: root, motion: FIRE_AOE, radius, life,
    cullBack: true,
    boundsHalf: [radius, radius * 1.3, radius] as const
  };
  const ground = new EffectTintBatch({
    ...common, mesh: ctx.cachedMesh('fire-ground', () => createFlowMesh(ctx.device, 24, 48)),
    instances: [{ color, alpha: 0.96, fade: [0, life * 0.06, life * 0.58, life * 0.42] }]
  });
  const crown = new EffectTintBatch({
    ...common, mesh: ctx.cachedMesh('fire-crown', () => createFlowMesh(ctx.device, 16, 5)),
    instances: flames
  });
  const sparks = new EffectTintBatch({
    ...common, mesh: ctx.cachedMesh('sacred-ember', () => createFlowMesh(ctx.device, 3, 4)),
    instances: embers, additive: true
  });
  ctx.addEffect(root, [], life, t => {
    const time = t * life;
    ground.setTime(time);
    crown.setTime(time);
    sparks.setTime(time);
  });
}

/**
   * Remolino de fuego: tres brazos espirales de llamas que giran alrededor del
   * centro. Las llamas exteriores son más altas y se inclinan ligeramente para
   * dar forma de embudo, mientras una columna central marca el eje.
   */
export function spawnFireWhirl(ctx: FxRuntime, x: number,
    z: number,
    radius: number,
    _color: readonly [number, number, number],
    duration: number): void {
const life = Math.max(0.2, duration);
    const root = new pc.Entity('fire-whirl');
    root.setPosition(x, 0.03, z);
    ctx.app.root.addChild(root);

    const glowMaterial = ctx.createMaterial([255, 104, 30], 0.12);
    const flameMaterial = ctx.createFlameMaterial([255, 200, 140], 0.48);
    const hotMaterial = ctx.createFlameMaterial([255, 232, 185], 0.54);
    const materials = [glowMaterial, flameMaterial, hotMaterial];

    const glow = ctx.createEntity(ctx.sphereMesh, [glowMaterial], root);
    glow.setLocalPosition(0, 0.12, 0);
    glow.setLocalScale(radius * 0.7, radius * 0.16, radius * 0.7);

    ctx.spawnFlameParticles(root, {
      x: 0,
      y: 0.12,
      z: 0,
      extents: [radius * 0.6, 0.12, radius * 0.6],
      velocity: [0, 1.2, 0],
      velocityEnd: [0, 3, 0],
      radialSpeed: 0.15,
      radialSpeedEnd: 0.6,
      sizeStart: radius * 0.14,
      sizeMid: radius * 0.3,
      sizeEnd: radius * 0.1,
      lifetime: 0.5,
      rate: 1.4,
      numParticles: 110,
      localSpace: false
    });
    const flameInstances: EffectBatchInstance[] = [];
    const hotFlameInstances: EffectBatchInstance[] = [];

    const arms = 3;
    const perArm = 9;
    const spiralTurns = 1.35;
    for (let arm = 0; arm < arms; arm++) {
      for (let index = 0; index < perArm; index++) {
        const f = (index + 0.5) / perArm;
        const dist = radius * (0.1 + 0.8 * f);
        const baseAngle =
          (arm / arms) * Math.PI * 2 + f * spiralTurns * Math.PI * 2;
        const baseWidth = radius * (0.26 + 0.22 * f);
        const baseHeight = radius * (0.35 + 0.5 * f);
        const instance: EffectBatchInstance = {
          anim0: [baseAngle, dist, 4 + f * 8, arm * 2.3 + index * 1.1],
          anim1: [baseWidth, baseHeight, 0, 0]
        };
        if ((index + arm) % 4 === 0) hotFlameInstances.push(instance);
        else flameInstances.push(instance);
      }
    }
    const flameParams: [number, number, number, number] = [
      Math.min(0.22, life * 0.3),
      Math.min(0.4, life * 0.35),
      Math.min(0.24, life * 0.3),
      0
    ];
    const flameBatch = new EffectBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.flameMesh,
      material: flameMaterial,
      instances: flameInstances,
      motion: MOTION_FIRE_WHIRL_FLAMES,
      radius,
      life,
      params: flameParams
    });
    const hotFlameBatch = new EffectBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.flameMesh,
      material: hotMaterial,
      instances: hotFlameInstances,
      motion: MOTION_FIRE_WHIRL_FLAMES,
      radius,
      life,
      params: flameParams
    });

    // Columna central más alta: marca el eje del remolino.
    const centerWidth = radius * 0.52;
    const centerHeight = radius * 0.95;
    const centerFlame = ctx.createFlame(root, hotMaterial, {
      x: 0,
      y: 0,
      z: 0,
      width: centerWidth,
      height: centerHeight,
      yaw: 0
    });

    let time = 0;
    const animate = (_t: number, dt: number): void => {
      time += dt;
      const fadeInTime = Math.min(0.22, life * 0.3);
      const fadeOutTime = Math.min(0.4, life * 0.35);
      const fadeIn = Math.min(1, time / fadeInTime);
      const fadeOut = Math.min(1, Math.max(0, (life - time) / fadeOutTime));
      const envelope = Math.min(fadeIn, fadeOut);
      const pulse = 0.5 + Math.sin(time * 8) * 0.2;

      glowMaterial.opacity = (0.08 + pulse * 0.05) * envelope;

      flameBatch.setTime(time);
      hotFlameBatch.setTime(time);

      const centerIn = Math.min(1, time / Math.min(0.3, life * 0.4));
      const centerScale = centerIn * envelope;
      // Un solo seno por frecuencia para las escalas y el balanceo.
      const sin5 = Math.sin(time * 5);
      const sin7 = Math.sin(time * 7);
      centerFlame.setLocalScale(
        centerWidth * centerScale * (1 + sin7 * 0.1),
        centerHeight * centerScale * (1 + sin5 * 0.12),
        centerWidth * centerScale * (1 + sin7 * 0.1)
      );
      centerFlame.setLocalEulerAngles(6, time * 60, sin5 * 8);

      flameMaterial.opacity =
        0.44 * envelope * (0.85 + Math.random() * 0.15);
      hotMaterial.opacity =
        0.5 * envelope * (0.85 + Math.random() * 0.15);
    };
    ctx.addEffect(root, materials, life, animate);
    animate(0, 0);
}

/**
   * `Fuego Sagrado`: llamarada 3D que sale del vértice del cono y avanza hasta
   * su base.
   *
   * El cuerpo del chorro son lenguas instanciadas que viajan en espacio local
   * desde el vértice (`z = 0`) hasta la punta (`z = reach`), abriéndose en
   * abanico según la apertura del cono. Se suman brasas, chispas y una luz
   * cálida en la boca para que se lea como un aliento de fuego a presión y no
   * como una zona ardiente en el suelo.
   */
export function spawnSacredFlameCone(ctx: FxRuntime, x: number,
    z: number,
    dirX: number,
    dirZ: number,
    length: number,
    halfAngleDeg: number,
    color: readonly [number, number, number],
    duration: number,
    style: 'sacredFlame' | 'heat' = 'sacredFlame'): AoeFxHandle {
    const life = Math.max(0.2, duration);
    const clampedHalfAngle = Math.max(8, Math.min(60, halfAngleDeg));
    const half = clampedHalfAngle * DEG;
    let reach = Math.max(0.5, length);
    const yaw = Math.atan2(dirX, dirZ);
    // Altura de la boca: el chorro vuela a la altura del pecho del lanzador en
    // vez de arrastrarse por el suelo.
    const jetY = 1.1;

    const root = new pc.Entity(style === 'heat' ? 'heat-cone' : 'sacred-flame-cone');
    root.setPosition(x, 0, z);
    root.setEulerAngles(0, yaw / DEG, 0);
    ctx.app.root.addChild(root);

    const { batches, materials } = style === 'sacredFlame'
      ? buildSacredFlame(ctx, root, reach, half, jetY, color, life)
      : buildHeatJet(ctx, root, reach, half, jetY, color, life);
    let time = 0;
    const anchors = coneAnchors(x, z, dirX, dirZ, reach, half);
    const handle = ctx.addEffect(root, materials, life, (_t, dt) => {
      time += dt;
      for (const batch of batches) batch.setTime(time);
    }, anchors);
    const effect = ctx.effects[ctx.effects.length - 1];
    let centerX = x;
    let centerZ = z;
    let currentDirX = dirX;
    let currentDirZ = dirZ;
    const updateAnchors = (): void => {
      const points = coneAnchors(centerX, centerZ, currentDirX, currentDirZ, reach, half);
      effect.anchors = points;
    };
    return {
      setCenter: (nextX, nextZ) => {
        centerX = nextX;
        centerZ = nextZ;
        root.setPosition(nextX, 0, nextZ);
        updateAnchors();
      },
      setDirection: (nextDirX, nextDirZ) => {
        const magnitude = Math.hypot(nextDirX, nextDirZ);
        if (magnitude < 0.0001) return;
        currentDirX = nextDirX / magnitude;
        currentDirZ = nextDirZ / magnitude;
        root.setEulerAngles(0, Math.atan2(currentDirX, currentDirZ) / DEG, 0);
        updateAnchors();
      },
      setReach: (nextReach) => {
        reach = Math.max(0.5, nextReach);
        for (const batch of batches) batch.setRadius(reach);
        updateAnchors();
      },
      destroy: handle.destroy
    };
}

function buildHeatJet(ctx: FxRuntime, root: pc.Entity, reach: number, half: number,
    jetY: number, color: readonly [number, number, number], life: number) {
    const flameMaterial = ctx.createFlameMaterial([255, 161, 52], 0.29);
    const bodyFlameMaterial = ctx.createFlameMaterial(color, 0.24);
    const glowMaterial = ctx.createMaterial([255, 120, 36], 0.12);
    const materials = [flameMaterial, bodyFlameMaterial, glowMaterial];

    // Una sola capa tenue conserva el calor entre las ráfagas.
    const tanHalf = Math.tan(half);
    const bodyMesh = ctx.cachedMesh('sacred-cone-body', () =>
      createFlameConeMesh(ctx.device, 0.16, 1, 24, 8)
    );
    const batches: Array<Pick<EffectBatch, 'setTime' | 'setRadius'>> = [
      ...buildHeatWave(ctx, root, reach, color, life, half, jetY)
    ];
    batches.push(new EffectBatch({
      app: ctx.app, parent: root, mesh: bodyMesh, material: bodyFlameMaterial,
      instances: [{ y: jetY, anim0: [0.78, tanHalf * 0.49, 1.3, 15] }],
      motion: MOTION_SACRED_FLAME_BODY, radius: reach, life,
      params: [0.09, life * 0.36, 0, 0]
    }));

    // Lenguas del chorro: cada instancia recorre el cono del vértice a la base
    // con fase propia. Las más claras van pegadas al eje y las exteriores se
    // abren hacia los bordes para llenar el abanico completo.
    const makeInstances = (
      count: number,
      radialMax: number,
      widthScale: number,
      heightScale: number,
      seed: number
    ): EffectBatchInstance[] => {
      const instances: EffectBatchInstance[] = [];
      for (let index = 0; index < count; index++) {
        // Reparto determinista en espiral: el chorro no depende de
        // Math.random y todas las vistas dibujan la misma llamarada.
        const phase = (index * 0.61803398875 + seed) % 1;
        const azimuth = index * 2.399963229728653 + seed * Math.PI * 2;
        const radial =
          ((index * 0.754877666 + seed * 0.3) % 1) * radialMax;
        const speed = 0.85 + ((index * 13 + seed * 17) % 9) * 0.055;
        const width = widthScale * (0.8 + radial * 0.45);
        const height = heightScale * (0.75 + radial * 0.5);
        instances.push({
          anim0: [phase, azimuth, 0, speed],
          anim1: [width, height, radial, 0]
        });
      }
      return instances;
    };
    batches.push(
      new EffectBatch({
        app: ctx.app,
        parent: root,
        mesh: ctx.flameMesh,
        material: flameMaterial,
        instances: makeInstances(32, 0.58, 0.031, 0.07, 0.13),
        motion: MOTION_FLAME_JET,
        radius: reach,
        life,
        params: [tanHalf, 0.09, life * 0.36, jetY]
      })
    );

    // Resplandor en la boca con pulso y fundido en GPU.
    batches.push(
      new EffectBatch({
        app: ctx.app,
        parent: root,
        mesh: ctx.sphereMesh,
        material: glowMaterial,
        instances: [
          {
            y: jetY,
            z: 0.18,
            anim0: [0.25, 24, 0.16, 0],
            anim1: [0.75, 0, 0, 0]
          }
        ],
        motion: MOTION_PULSE_SPHERE,
        radius: reach,
        life,
        params: [0.08, 0.2, 0, 0]
      })
    );

    return { batches, materials };
}

/** Onda Ígnea: tres pulsos de aire caliente sobre una base de fuego bajo. */
export function spawnHeatAoe(ctx: FxRuntime, x: number,
    z: number,
    radius: number,
    color: readonly [number, number, number],
    duration: number): void {
    const life = Math.max(0.2, duration);
    const root = new pc.Entity('heat-aoe');
    root.setPosition(x, 0.03, z);
    ctx.app.root.addChild(root);

    const flameMaterial = ctx.createFlameMaterial([255, 204, 148], 0.5);
    const hotMaterial = ctx.createFlameMaterial([255, 240, 202], 0.58);
    const materials = [flameMaterial, hotMaterial];
    const waves = buildHeatWave(ctx, root, radius, color, life);

    const flameInstances: EffectBatchInstance[] = [];
    const hotFlameInstances: EffectBatchInstance[] = [];
    const flameRings = [
      { count: 7, dist: 0.16, width: 0.18, height: 0.32 },
      { count: 11, dist: 0.39, width: 0.15, height: 0.24 }
    ];
    for (let ringIndex = 0; ringIndex < flameRings.length; ringIndex++) {
      const spec = flameRings[ringIndex];
      const offset = ringIndex * 0.5;
      for (let index = 0; index < spec.count; index++) {
        const angle = ((index + offset) / spec.count) * Math.PI * 2;
        const variation = ((index * 7 + ringIndex * 3) % 10) / 10;
        const dist = radius * spec.dist * (0.92 + variation * 0.16);
        const baseWidth =
          radius * spec.width * (0.9 + variation * 0.2);
        const baseHeight =
          radius * spec.height * (0.88 + variation * 0.24);
        const yaw = (index * 47 + ringIndex * 31) % 360;
        const instance: EffectBatchInstance = {
          anim0: [index * 1.3 + ringIndex * 2.1, angle, dist, yaw],
          anim1: [baseWidth, baseHeight, 0, 0]
        };
        if ((index + ringIndex) % 4 === 0) hotFlameInstances.push(instance);
        else flameInstances.push(instance);
      }
    }
    const flameParams: [number, number, number, number] = [
      0.16,
      0.3,
      Math.min(0.25, life * 0.3),
      0
    ];
    const flameBatch = new EffectBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.flameMesh,
      material: flameMaterial,
      instances: flameInstances,
      motion: MOTION_HEAT_FLAMES,
      radius,
      life,
      params: flameParams
    });
    const hotFlameBatch = new EffectBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.flameMesh,
      material: hotMaterial,
      instances: hotFlameInstances,
      motion: MOTION_HEAT_FLAMES,
      radius,
      life,
      params: flameParams
    });

    let time = 0;
    const animate = (_t: number, dt: number): void => {
      time += dt;
      const fadeIn = Math.min(1, time / 0.16);
      const fadeOut = Math.min(1, Math.max(0, (life - time) / 0.3));
      const envelope = Math.min(fadeIn, fadeOut);

      for (const batch of waves) batch.setTime(time);
      flameBatch.setTime(time);
      hotFlameBatch.setTime(time);
      flameMaterial.opacity = 0.24 * envelope * (0.87 + Math.sin(time * 23) * 0.13);
      hotMaterial.opacity = 0.32 * envelope * (0.87 + Math.sin(time * 28) * 0.13);
    };
    ctx.addEffect(root, materials, life, animate);
    animate(0, 0);
}
