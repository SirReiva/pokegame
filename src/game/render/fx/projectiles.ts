import type { FxRuntime } from './fxRuntime';
import * as pc from 'playcanvas';
import { DEG } from '../../config';
import type { EffectHandle } from '../../core/ports/fx';
import {
  EffectBatch,
  MOTION_PROJECTILE_ARCS,
  MOTION_PROJECTILE_LEAF_RING,
  MOTION_PROJECTILE_ORBIT_XZ,
  MOTION_PROJECTILE_SPIN_RING,
  MOTION_TINT_PROJECTILE_BODY,
  MOTION_TINT_PROJECTILE_FLAME_TAIL,
  MOTION_TINT_PROJECTILE_ORBIT_WISPS
} from '../../effectBatch';
import type { EffectBatchInstance } from '../../effectBatch';
import { EffectTintBatch } from './effectTintBatch';
import type { TintEffectInstance } from './effectTintBatch';
import type { ProjectileVisual } from './fxGeometry';
import { createLightningMesh, tintColor } from './fxGeometry';
import { updateMaterialIfChanged } from './materialUpdates';

/** Proyectil genérico: esfera emisiva del color de la habilidad. */
export function spawnOrbProjectile(ctx: FxRuntime, x: number,
    z: number,
    color: readonly [number, number, number],
    radius: number): EffectHandle {
const material = ctx.createWaterMaterial(color, 0.56);
    const coreMaterial = ctx.createMaterial(tintColor(color, 0.68), 0.82);
    const entity = new pc.Entity('orb-projectile');
    ctx.app.root.addChild(entity);
    entity.setPosition(x, 0.7, z);
    const body = ctx.createEntity(ctx.sphereMesh, [material], entity);
    const core = ctx.createEntity(ctx.sphereMesh, [coreMaterial], entity);
    const scale = Math.max(0.12, radius * 2);
    body.setLocalScale(scale, scale, scale);
    let time = 0;
    const visual: ProjectileVisual = {
      entity,
      materials: [material, coreMaterial],
      update: dt => {
        time += dt;
        const pulse = scale * (0.56 + 0.09 * Math.sin(time * 21));
        core.setLocalScale(pulse, pulse, pulse);
      }
    };
    visual.update(0);
    ctx.projectiles.add(visual);

    return {
      setPosition: (nextX, nextZ) => entity.setPosition(nextX, 0.7, nextZ),
      update: visual.update,
      destroy: () => {
        if (!ctx.projectiles.delete(visual)) return;
        ctx.destroyFxRoot(entity);
        ctx.releaseMaterial(material);
        ctx.releaseMaterial(coreMaterial);
      }
    };
}

/**
   * Proyectil eléctrico: núcleo, halo, tres arcos zigzagueantes y una estela
   * orientada hacia la dirección de vuelo. Los arcos giran y parpadean.
   */
export function spawnElectricProjectile(ctx: FxRuntime, x: number,
    z: number,
    radius: number,
    dirX: number,
    dirZ: number): EffectHandle {
const root = new pc.Entity('electric-projectile');
    root.setPosition(x, 0.7, z);
    root.setEulerAngles(0, Math.atan2(dirX, dirZ) / DEG, 0);
    ctx.app.root.addChild(root);

    const arcMaterial = ctx.createMaterial([255, 245, 170], 0.9);
    const materials = [arcMaterial];

    // El halo se dibuja junto a la estela.
    const bodyBatch = new EffectTintBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.sphereMesh,
      instances: [
        {
          color: [255, 255, 220],
          alpha: 0.9,
          sx: radius * 1.9,
          sy: radius * 1.9,
          sz: radius * 1.9,
          anim0: [35, 0, 0.06, 0]
        }
      ],
      motion: MOTION_TINT_PROJECTILE_BODY,
      additive: true,
      boundsHalf: [radius * 5, radius * 5, radius * 9]
    });

    const arcMesh = ctx.cachedMesh(
      `electric-arc:${radius.toFixed(3)}`,
      () =>
        createLightningMesh(
          ctx.device,
          radius * 5,
          Math.max(0.012, radius * 0.13),
          5,
          1000
        )
    );
    const arcBatch = new EffectBatch({
      app: ctx.app,
      parent: root,
      mesh: arcMesh,
      material: arcMaterial,
      instances: [0, 1, 2].map((index) => ({
        anim0: [index * 70, index * 130, index * 110, 0],
        anim1: [420, 560, 300, 1]
      })),
      motion: MOTION_PROJECTILE_ARCS,
      radius
    });

    let time = 0;
    const visual: ProjectileVisual = {
      entity: root,
      materials,
      update: (dt) => {
        time += dt;
        arcMaterial.opacity = 0.6 + Math.sin(time * 74) * 0.15;
        bodyBatch.setTime(time);
        updateMaterialIfChanged(arcMaterial);
        arcBatch.setTime(time);
      }
    };
    ctx.projectiles.add(visual);

    return {
      setPosition: (nextX, nextZ) => root.setPosition(nextX, 0.7, nextZ),
      update: (dt) => visual.update(dt),
      destroy: () => {
        if (!ctx.projectiles.delete(visual)) return;
        ctx.destroyFxRoot(root);
        ctx.releaseMaterials(materials);
      }
    };
}

/**
   * Proyectil de fuego: núcleo blanco-amarillo, dos halos naranjas y una cola
   * de llamas texturizadas que parpadea. La cola apunta hacia atrás (−Z local).
   */
export function spawnFireProjectile(ctx: FxRuntime, x: number,
    z: number,
    radius: number,
    dirX: number,
    dirZ: number): EffectHandle {
const root = new pc.Entity('fire-projectile');
    root.setPosition(x, 0.7, z);
    root.setEulerAngles(0, Math.atan2(dirX, dirZ) / DEG, 0);
    ctx.app.root.addChild(root);

    // Núcleo y halo interior comparten la malla esférica y se
    // dibujan en un lote con color y alfa por instancia.
    const bodyBatch = new EffectTintBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.sphereMesh,
      instances: [
        {
          color: [255, 248, 216],
          alpha: 0.9,
          sx: radius * 1.5,
          sy: radius * 1.5,
          sz: radius * 1.5,
          anim0: [32, 0, 0.07, 0]
        },
        {
          color: [255, 176, 64],
          alpha: 0.45,
          sx: radius * 2.6,
          sy: radius * 2.6,
          sz: radius * 2.6,
          anim0: [22, 0, 0.09, 0]
        }
      ],
      motion: MOTION_TINT_PROJECTILE_BODY,
      additive: true,
      boundsHalf: [radius * 5.5, radius * 5.5, radius * 5.5]
    });

    // Dos lenguas tumbadas hacia atrás: la exterior ancha y la interior más
    // corta y clara, para que la estela tenga cuerpo y no sea un halo.
    const tailBatch = new EffectTintBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.flameMesh,
      instances: [
        {
          z: radius * 0.35,
          color: [255, 255, 255],
          alpha: 0.37,
          anim0: [21, 27, 0, 0],
          anim1: [radius * 3.4, radius * 7.6, 0, 0.82],
          anim2: [0.14, 12, 13, 0]
        },
        {
          y: radius * 0.2,
          z: radius * 0.45,
          color: [255, 244, 205],
          alpha: 0.44,
          anim0: [29, 33, 1.2, 0.5],
          anim1: [radius * 2, radius * 4.6, 35, 0.78],
          anim2: [0.2, 18, 19, 0]
        }
      ],
      motion: MOTION_TINT_PROJECTILE_FLAME_TAIL,
      additive: true,
      texture: ctx.flameTexture,
      intensity: 1.12,
      boundsHalf: [radius * 5, radius * 5, radius * 9]
    });

    let time = 0;
    const visual: ProjectileVisual = {
      entity: root,
      materials: [],
      update: (dt) => {
        time += dt;
        bodyBatch.setTime(time);
        tailBatch.setTime(time);
      }
    };
    visual.update(0);
    ctx.projectiles.add(visual);

    return {
      setPosition: (nextX, nextZ) => root.setPosition(nextX, 0.7, nextZ),
      update: (dt) => visual.update(dt),
      destroy: () => {
        if (!ctx.projectiles.delete(visual)) return;
        ctx.destroyFxRoot(root);
        ctx.releaseMaterials(visual.materials);
      }
    };
}

/** Proyectil de hojas: núcleo verde y un anillo de hojas que gira. */
export function spawnGrassProjectile(ctx: FxRuntime, x: number,
    z: number,
    radius: number,
    dirX: number,
    dirZ: number,
    color: readonly [number, number, number]): EffectHandle {
const root = new pc.Entity('grass-projectile');
    root.setPosition(x, 0.7, z);
    root.setEulerAngles(0, Math.atan2(dirX, dirZ) / DEG, 0);
    ctx.app.root.addChild(root);

    const leafMaterial = ctx.createLeafMaterial(color, 0.95);
    const materials = [leafMaterial];

    const bodyBatch = new EffectTintBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.sphereMesh,
      instances: [
        {
          color: [230, 255, 200],
          alpha: 0.9,
          sx: radius * 1.7,
          sy: radius * 1.7,
          sz: radius * 1.7,
          anim0: [26, 0, 0.08, 0]
        }
      ],
      motion: MOTION_TINT_PROJECTILE_BODY,
      additive: true,
      boundsHalf: [radius * 5, radius * 5, radius * 5]
    });

    const leafInstances: EffectBatchInstance[] = [];
    for (let index = 0; index < 5; index++) {
      const angle = (index / 5) * Math.PI * 2;
      leafInstances.push({
        anim0: [
          angle,
          1.7,
          90 - (angle * 180) / Math.PI,
          20
        ],
        anim1: [radius * 1.1, radius * 1.8, 0, 0]
      });
    }
    const leafBatch = new EffectBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.leafMesh,
      material: leafMaterial,
      instances: leafInstances,
      motion: MOTION_PROJECTILE_LEAF_RING,
      radius
    });

    let time = 0;
    const visual: ProjectileVisual = {
      entity: root,
      materials,
      update: (dt) => {
        time += dt;
        bodyBatch.setTime(time);
        leafBatch.setTime(time);
        leafMaterial.opacity = 0.875 + Math.sin(time * 23) * 0.125;
        updateMaterialIfChanged(leafMaterial);
      }
    };
    visual.update(0);
    ctx.projectiles.add(visual);

    return {
      setPosition: (nextX, nextZ) => root.setPosition(nextX, 0.7, nextZ),
      update: (dt) => visual.update(dt),
      destroy: () => {
        if (!ctx.projectiles.delete(visual)) return;
        ctx.destroyFxRoot(root);
        ctx.releaseMaterials(materials);
      }
    };
}

/** Proyectil de veneno: orbe turbio con una nube de esporas a su alrededor. */
export function spawnPoisonProjectile(ctx: FxRuntime, x: number,
    z: number,
    radius: number,
    dirX: number,
    dirZ: number,
    color: readonly [number, number, number]): EffectHandle {
const root = new pc.Entity('poison-projectile');
    root.setPosition(x, 0.7, z);
    root.setEulerAngles(0, Math.atan2(dirX, dirZ) / DEG, 0);
    ctx.app.root.addChild(root);

    // Núcleo pulsante rodeado de esporas.
    const bodyBatch = new EffectTintBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.sphereMesh,
      instances: [
        {
          color,
          alpha: 0.9,
          sx: radius * 1.9,
          sy: radius * 1.9,
          sz: radius * 1.9,
          anim0: [22, 0, 0.1, 0]
        }
      ],
      motion: MOTION_TINT_PROJECTILE_BODY,
      additive: true,
      boundsHalf: [radius * 5, radius * 5, radius * 5]
    });

    ctx.spawnSporeParticles(
      root,
      {
        extents: [radius * 1.4, radius * 1.4, radius * 1.4],
        velocity: [0, 0.15, 0],
        velocityEnd: [0, 0.5, 0],
        sizeStart: radius * 0.18,
        sizeMid: radius * 0.31,
        sizeEnd: radius * 0.08,
        opacity: 0.36,
        lifetime: 0.13,
        rate: 0.03,
        numParticles: 36,
        localSpace: false,
        worldSpaceTrail: true,
        preWarm: false
      },
      color
    );

    let time = 0;
    const visual: ProjectileVisual = {
      entity: root,
      materials: [],
      update: (dt) => {
        time += dt;
        bodyBatch.setTime(time);
      }
    };
    visual.update(0);
    ctx.projectiles.add(visual);

    return {
      setPosition: (nextX, nextZ) => root.setPosition(nextX, 0.7, nextZ),
      update: (dt) => visual.update(dt),
      destroy: () => {
        if (!ctx.projectiles.delete(visual)) return;
        ctx.destroyFxRoot(root);
        ctx.releaseMaterials(visual.materials);
      }
    };
}

/**
   * Proyectil de aura: núcleo blanco, cuerpo azul translúcido, dos anillos
    * girados que envuelven la esfera y cuatro motas que orbitan.
   */
export function spawnAuraProjectile(ctx: FxRuntime, x: number,
    z: number,
    color: readonly [number, number, number],
    radius: number,
    dirX: number,
    dirZ: number): EffectHandle {
const root = new pc.Entity('aura-projectile');
    root.setPosition(x, 0.7, z);
    root.setEulerAngles(0, Math.atan2(dirX, dirZ) / DEG, 0);
    ctx.app.root.addChild(root);

    const coreMaterial = ctx.createMaterial([238, 250, 255], 0.95);
    const bodyMaterial = ctx.createAuraMaterial(color, 0.55);
    const ringMaterial = ctx.createAuraMaterial([194, 226, 255], 0.7);
    const moteMaterial = ctx.createAuraMaterial([220, 240, 255], 0.85);
    const materials = [
      coreMaterial,
      bodyMaterial,
      ringMaterial,
      moteMaterial
    ];

    const core = ctx.createEntity(ctx.sphereMesh, [coreMaterial], root);
    core.setLocalScale(radius * 1.5, radius * 1.5, radius * 1.5);

    const body = ctx.createEntity(ctx.sphereMesh, [bodyMaterial], root);
    body.setLocalScale(radius * 2.7, radius * 2.7, radius * 2.7);

    // Aros, motas y estela se dibujan con lotes instanciados: la rotación, la
    // órbita y el pulso viven en el vertex shader.
    const ringInstances: EffectBatchInstance[] = [
      {
        anim0: [70, 0, 0, 0],
        anim1: [0, 210, 120, radius * 3.6]
      },
      {
        anim0: [-60, 90, 0, 0],
        anim1: [0, 260, 90, radius * 4.1]
      }
    ];
    const ringBatch = new EffectBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.psychicRingMesh,
      material: ringMaterial,
      instances: ringInstances,
      motion: MOTION_PROJECTILE_SPIN_RING,
      radius
    });

    const moteInstances: EffectBatchInstance[] = [];
    for (let index = 0; index < 4; index++) {
      moteInstances.push({
        anim0: [
          (index / 4) * Math.PI * 2,
          4.6,
          2.6 + (index % 3) * 0.35,
          index * 1.6
        ],
        anim1: [radius * (0.28 + (index % 2) * 0.1), 1.6, 0.9, 0]
      });
    }
    const moteBatch = new EffectBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.sphereMesh,
      material: moteMaterial,
      instances: moteInstances,
      motion: MOTION_PROJECTILE_ORBIT_XZ,
      radius
    });

    let time = 0;
    const visual: ProjectileVisual = {
      entity: root,
      materials,
      update: (dt) => {
        time += dt;
        const corePulse = 1 + Math.sin(time * 24) * 0.1;
        const bodyPulse = 1 + Math.sin(time * 16) * 0.07;
        core.setLocalScale(
          radius * 1.5 * corePulse,
          radius * 1.5 * corePulse,
          radius * 1.5 * corePulse
        );
        body.setLocalScale(
          radius * 2.7 * bodyPulse,
          radius * 2.7 * bodyPulse,
          radius * 2.7 * bodyPulse
        );

        ringBatch.setTime(time);
        moteBatch.setTime(time);

        coreMaterial.opacity = 0.9 + Math.sin(time * 30) * 0.08;
        bodyMaterial.opacity = 0.48 + Math.sin(time * 14) * 0.08;
        ringMaterial.opacity = 0.42 + Math.sin(time * 18) * 0.09;
        for (const material of materials) updateMaterialIfChanged(material);
      }
    };
    visual.update(0);
    ctx.projectiles.add(visual);

    return {
      setPosition: (nextX, nextZ) => root.setPosition(nextX, 0.7, nextZ),
      update: (dt) => visual.update(dt),
      destroy: () => {
        if (!ctx.projectiles.delete(visual)) return;
        ctx.destroyFxRoot(root);
        ctx.releaseMaterials(materials);
      }
    };
}

/**
   * Proyectil de sombra: orbe violeta con un borde oscuro, tres jirones que
   * orbitan y una estela en espiral.
   */
export function spawnShadowProjectile(ctx: FxRuntime, x: number,
    z: number,
    color: readonly [number, number, number],
    radius: number,
    dirX: number,
    dirZ: number): EffectHandle {
const root = new pc.Entity('shadow-projectile');
    root.setPosition(x, 0.7, z);
    root.setEulerAngles(0, Math.atan2(dirX, dirZ) / DEG, 0);
    ctx.app.root.addChild(root);

    // Núcleo blanco aditivo, cuerpo y estela translúcidos, y jirones en órbita.
    const coreBatch = new EffectTintBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.sphereMesh,
      instances: [
        {
          color: [226, 208, 255],
          alpha: 0.95,
          sx: radius * 1.5,
          sy: radius * 1.5,
          sz: radius * 1.5,
          anim0: [20, 0, 0.09, 0]
        }
      ],
      motion: MOTION_TINT_PROJECTILE_BODY,
      additive: true,
      boundsHalf: [radius * 4, radius * 4, radius * 8]
    });

    const bodyInstances: TintEffectInstance[] = [
      {
        color,
        alpha: 0.55,
        sx: radius * 3,
        sy: radius * 3,
        sz: radius * 3,
        anim0: [13, 0, 0.08, 0]
      }
    ];
    const bodyBatch = new EffectTintBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.sphereMesh,
      instances: bodyInstances,
      motion: MOTION_TINT_PROJECTILE_BODY,
      boundsHalf: [radius * 4, radius * 4, radius * 10]
    });

    const wispInstances: TintEffectInstance[] = [];
    for (let index = 0; index < 3; index++) {
      wispInstances.push({
        color: [176, 142, 240],
        alpha: 0.5,
        anim0: [(index / 3) * Math.PI * 2, radius * (2.2 + index * 0.4), 0, 0],
        anim1: [radius * 0.35, radius * 1.6, 0, 0]
      });
    }
    const wispBatch = new EffectTintBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.iceCrystalMesh,
      instances: wispInstances,
      motion: MOTION_TINT_PROJECTILE_ORBIT_WISPS,
      radius,
      boundsHalf: [radius * 4, radius * 4, radius * 4]
    });

    let time = 0;
    const visual: ProjectileVisual = {
      entity: root,
      materials: [],
      update: (dt) => {
        time += dt;
        coreBatch.setTime(time);
        bodyBatch.setTime(time);
        wispBatch.setTime(time);
      }
    };
    visual.update(0);
    ctx.projectiles.add(visual);

    return {
      setPosition: (nextX, nextZ) => root.setPosition(nextX, 0.7, nextZ),
      update: (dt) => visual.update(dt),
      destroy: () => {
        if (!ctx.projectiles.delete(visual)) return;
        ctx.destroyFxRoot(root);
        ctx.releaseMaterials(visual.materials);
      }
    };
}
