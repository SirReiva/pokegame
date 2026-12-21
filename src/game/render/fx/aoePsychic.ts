import type { FxRuntime } from './fxRuntime';
import { areaFlowBatch } from './elementalFlow';
import * as pc from 'playcanvas';
import { DEG } from '../../config';
import { EffectBatch, MOTION_GHOST_EYES, MOTION_GHOST_WISPS, MOTION_HEAT_FLAMES, MOTION_PSYCHIC_RINGS, MOTION_PSYCHIC_SHARDS, MOTION_PULSE_SPHERE, MOTION_SPECTRAL_EYES, MOTION_SPORE_SWARM } from '../../effectBatch';
import type { EffectBatchInstance } from '../../effectBatch';
import type { AoeFxHandle } from '../../core/ports/fx';
import { coneAnchors, tintColor } from './fxGeometry';

/**
   * Área psíquica: implosión central y estallido de ondas y esquirlas de
   * energía que se abren hasta el borde del círculo. Un disco tenue marca el
   * radio.
   */
export function spawnPsychicAoe(ctx: FxRuntime, x: number,
    z: number,
    radius: number,
    color: readonly [number, number, number],
    duration: number): void {
const life = Math.max(0.2, duration);
    const root = new pc.Entity('psychic-aoe');
    root.setPosition(x, 0.03, z);
    ctx.app.root.addChild(root);

    const fillMaterial = ctx.createMaterial([148, 88, 220], 0.12);
    const coreMaterial = ctx.createMaterial([255, 232, 255], 0.95);
    const shardMaterial = ctx.createMaterial([240, 186, 255], 0.9);
    const materials = [
      fillMaterial,
      coreMaterial,
      shardMaterial
    ];

    const fill = ctx.createEntity(ctx.discMesh, [fillMaterial], root);
    fill.setLocalPosition(0, 0.03, 0);
    fill.setLocalScale(radius * 2, 1, radius * 2);

    // Tres ondas de choque que se expanden hacia el borde.
    const waveMaterial = ctx.createMaterial(color, 0.42);
    materials.push(waveMaterial);
    const waveBatch = new EffectBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.psychicRingMesh,
      material: waveMaterial,
      instances: [0, 1, 2].map((index) => ({
        anim0: [index * 0.09, 0.42, 0.14 + index * 0.06, 0]
      })),
      motion: MOTION_PSYCHIC_RINGS,
      radius,
      life
    });

    const core = ctx.createEntity(ctx.sphereMesh, [coreMaterial], root);
    core.setLocalPosition(0, 0.7, 0);
    core.setLocalScale(0.4, 0.4, 0.4);

    const shardInstances: EffectBatchInstance[] = [];
    const shardCount = 54;
    for (let index = 0; index < shardCount; index++) {
      shardInstances.push({
        anim0: [
          Math.random() * Math.PI * 2,
          0.15 + Math.random() * 0.8,
          radius * (0.45 + Math.random() * 0.55),
          Math.random() * 0.1
        ],
        anim1: [
          0.38 + Math.random() * 0.24,
          0.08 + Math.random() * 0.1,
          Math.random() * Math.PI * 2,
          0
        ]
      });
    }
    const shardBatch = new EffectBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.sphereMesh,
      material: shardMaterial,
      instances: shardInstances,
      motion: MOTION_PSYCHIC_SHARDS,
      radius,
      life
    });

    let time = 0;
    ctx.addEffect(root, materials, life, (_t, dt) => {
      time += dt;
      const fadeOut = Math.min(1, Math.max(0, (life - time) / (life * 0.45)));
      const pulse = 0.5 + Math.sin(time * 24) * 0.2;

      fillMaterial.opacity = (0.06 + pulse * 0.06) * fadeOut;
      waveMaterial.opacity = (0.12 + pulse * 0.13) * fadeOut;
      waveBatch.setTime(time);

      // El núcleo se contrae durante la implosión y luego estalla.
      const implosion = Math.min(1, time / 0.14);
      const burst = Math.max(0, Math.min(1, (time - 0.14) / 0.32));
      const coreScale =
        radius *
        (0.5 * (1 - implosion) + 0.34 * Math.sin(burst * Math.PI));
      core.setLocalScale(
        Math.max(0.01, coreScale),
        Math.max(0.01, coreScale),
        Math.max(0.01, coreScale)
      );
      core.setLocalPosition(0, 0.7 + Math.sin(burst * Math.PI) * 0.6, 0);
      coreMaterial.opacity =
        0.95 * (implosion < 1 ? 1 : Math.max(0, 1 - burst));

      shardBatch.setTime(time);
    });
}

/**
 * Estallido de almas: pozo oscuro, ondas de fuego frío, corona de llamas
 * fantasmales, almas que suben en espiral y ojos que se abren a distintas
 * alturas. Sustituye el disco plano anterior para que el área se lea desde
 * cualquier cámara.
 */
export function spawnGhostAoe(ctx: FxRuntime, x: number,
    z: number,
    radius: number,
    color: readonly [number, number, number],
    duration: number): void {
const life = Math.max(0.25, duration);
    const root = new pc.Entity('soul-burst-aoe');
    root.setPosition(x, 0.03, z);
    ctx.app.root.addChild(root);

    const pale = tintColor(color, 0.55);
    const cold = tintColor(color, 0.82);
    const poolMaterial = ctx.createWaterMaterial([16, 7, 30], 0.55);
    const innerPoolMaterial = ctx.createWaterMaterial([6, 2, 16], 0.8);
    const rimMaterial = ctx.createMaterial(pale, 0.7);
    const domeMaterial = ctx.createWaterMaterial(tintColor(color, 0.15), 0.1);
    const flashMaterial = ctx.createMaterial(cold, 0.85);
    const materials = [
      poolMaterial,
      innerPoolMaterial,
      rimMaterial,
      domeMaterial,
      flashMaterial
    ];

    const pool = ctx.createEntity(ctx.discMesh, [poolMaterial], root);
    pool.setLocalPosition(0, 0.012, 0);
    const innerPool = ctx.createEntity(ctx.discMesh, [innerPoolMaterial], root);
    innerPool.setLocalPosition(0, 0.022, 0);
    const rim = ctx.createEntity(ctx.psychicRingMesh, [rimMaterial], root);
    rim.setLocalPosition(0, 0.04, 0);
    const dome = ctx.createEntity(ctx.sphereMesh, [domeMaterial], root);
    dome.setLocalPosition(0, 0.02, 0);
    dome.setLocalScale(radius * 1.55, radius * 0.42, radius * 1.55);
    const flash = ctx.createEntity(ctx.sphereMesh, [flashMaterial], root);
    flash.setLocalPosition(0, radius * 0.26, 0);

    // Tres ondas de choque que barren el área.
    const waveMaterial = ctx.createMaterial(pale, 0.55);
    materials.push(waveMaterial);
    const waveBatch = new EffectBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.psychicRingMesh,
      material: waveMaterial,
      instances: [0, 1, 2].map((index) => ({
        anim0: [index * 0.07, 0.45, 0.05 + index * 0.04, 0]
      })),
      motion: MOTION_PSYCHIC_RINGS,
      radius,
      life
    });

    // Corona de llamas frías: tres anillos que cubren el área de dentro afuera.
    const flameMaterial = ctx.createFlameMaterial(tintColor(color, 0.42), 0.52);
    const hotMaterial = ctx.createFlameMaterial(cold, 0.62);
    materials.push(flameMaterial, hotMaterial);
    const flameRings = [
      { count: 8, dist: 0.52, width: 0.2, height: 0.38 },
      { count: 12, dist: 0.74, width: 0.22, height: 0.52 },
      { count: 16, dist: 0.9, width: 0.18, height: 0.66 }
    ];
    const flameInstances: EffectBatchInstance[] = [];
    const hotFlameInstances: EffectBatchInstance[] = [];
    for (let ringIndex = 0; ringIndex < flameRings.length; ringIndex++) {
      const spec = flameRings[ringIndex];
      for (let index = 0; index < spec.count; index++) {
        const angle = ((index + ringIndex * 0.5) / spec.count) * Math.PI * 2;
        const variation = ((index * 7 + ringIndex * 3) % 10) / 10;
        const instance: EffectBatchInstance = {
          anim0: [
            index * 1.3 + ringIndex * 2.1,
            angle,
            radius * spec.dist * (0.92 + variation * 0.16),
            (index * 47 + ringIndex * 31) % 360
          ],
          anim1: [
            radius * spec.width * (0.9 + variation * 0.2),
            radius * spec.height * (0.88 + variation * 0.24),
            0,
            0
          ]
        };
        if ((index + ringIndex) % 4 === 0) hotFlameInstances.push(instance);
        else flameInstances.push(instance);
      }
    }
    const flameParams: [number, number, number, number] = [
      Math.min(0.18, life * 0.3),
      Math.min(0.32, life * 0.35),
      Math.min(0.22, life * 0.3),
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

    // Columna central de almas.
    const centerWidth = radius * 0.48;
    const centerHeight = radius * 0.82;
    const centerFlame = ctx.createFlame(root, hotMaterial, {
      x: 0,
      y: 0,
      z: 0,
      width: centerWidth,
      height: centerHeight,
      yaw: 18
    });

    // Almas: jirones largos y orbes pequeños que suben y se abren.
    const wispInstances: EffectBatchInstance[] = [];
    const orbInstances: EffectBatchInstance[] = [];
    for (let index = 0; index < 40; index++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = radius * (0.18 + Math.random() * 0.72);
      const delay = Math.random() * Math.min(0.25, life * 0.3);
      const rise = radius * (0.32 + Math.random() * 0.55);
      wispInstances.push({
        anim0: [angle, dist, delay, rise],
        anim1: [radius * (0.018 + Math.random() * 0.022), 0, 0, 0]
      });
      if (index % 2 === 0) {
        orbInstances.push({
          anim0: [angle + 0.3, dist * 0.9, delay, rise * 1.15],
          anim1: [radius * (0.015 + Math.random() * 0.015), 0, 0, 0]
        });
      }
    }
    const wispMaterial = ctx.createMaterial(pale, 0.7);
    const orbMaterial = ctx.createMaterial(cold, 0.8);
    materials.push(wispMaterial, orbMaterial);
    const wispBatch = new EffectBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.boxMesh,
      material: wispMaterial,
      instances: wispInstances,
      motion: MOTION_GHOST_WISPS,
      radius,
      life
    });
    const orbBatch = new EffectBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.sphereMesh,
      material: orbMaterial,
      instances: orbInstances,
      motion: MOTION_GHOST_WISPS,
      radius,
      life
    });

    // Ojos dentro del volumen, a distintas alturas.
    const eyeMaterial = ctx.createMaterial(cold, 0.9);
    materials.push(eyeMaterial);
    const eyeInstances: EffectBatchInstance[] = [];
    for (let index = 0; index < 7; index++) {
      const angle = (index / 7) * Math.PI * 2 + Math.random() * 0.4;
      const dist = radius * (0.22 + Math.random() * 0.55);
      eyeInstances.push({
        x: Math.cos(angle) * dist,
        y: radius * (0.16 + Math.random() * 0.46),
        z: Math.sin(angle) * dist,
        anim0: [Math.random() * Math.PI * 2, 0, 0, 0],
        anim1: [0.045 + Math.random() * 0.02, 0, 0, 0]
      });
    }
    const eyeBatch = new EffectBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.sphereMesh,
      material: eyeMaterial,
      instances: eyeInstances,
      motion: MOTION_SPECTRAL_EYES,
      radius,
      life
    });

    let time = 0;
    const smoothstep = (
      edge0: number,
      edge1: number,
      value: number
    ): number => {
      const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
      return t * t * (3 - 2 * t);
    };

    const animate = (_t: number, dt: number): void => {
      time += dt;
      const open = smoothstep(0, 0.1, time);
      const collapse = 1 - smoothstep(life * 0.68, life, time);
      const alive = open * collapse;
      const pulse = 0.85 + Math.sin(time * 18) * 0.15;
      const grow = 1 - Math.pow(
        1 - Math.min(1, time / Math.max(0.12, life * 0.4)),
        2
      );

      const poolScale = radius * 2 * (0.45 + 0.55 * grow);
      pool.setLocalScale(poolScale, 1, poolScale);
      innerPool.setLocalScale(poolScale * 0.68, 1, poolScale * 0.68);
      poolMaterial.opacity = 0.55 * alive;
      innerPoolMaterial.opacity = 0.8 * alive;
      rim.setLocalScale(poolScale * 0.98, 1, poolScale * 0.98);
      rim.setLocalEulerAngles(0, time * 24, 0);
      rimMaterial.opacity = 0.7 * alive * pulse;

      const domeScale = 0.6 + 0.4 * grow;
      dome.setLocalScale(
        radius * 1.55 * domeScale,
        radius * 0.42 * domeScale,
        radius * 1.55 * domeScale
      );
      domeMaterial.opacity = 0.1 * alive;

      const flashFade = Math.max(0, 1 - time / Math.max(0.18, life * 0.45));
      const flashScale = radius * (0.2 + grow * 0.95);
      flash.setLocalScale(flashScale, flashScale * 0.72, flashScale);
      flashMaterial.opacity = 0.85 * flashFade;

      waveMaterial.opacity = 0.55 * alive;
      waveBatch.setTime(time);

      flameMaterial.opacity = 0.52 * alive;
      hotMaterial.opacity = 0.62 * alive;
      flameBatch.setTime(time);
      hotFlameBatch.setTime(time);

      const centerScale =
        Math.min(1, time / Math.max(0.12, life * 0.35)) * alive;
      centerFlame.setLocalScale(
        centerWidth * centerScale,
        centerHeight * centerScale,
        centerWidth * centerScale
      );
      centerFlame.setLocalEulerAngles(0, 18 + time * 12, Math.sin(time * 7) * 6);

      wispMaterial.opacity = 0.7 * alive;
      orbMaterial.opacity = 0.8 * alive;
      eyeMaterial.opacity = 0.9 * alive;
      wispBatch.setTime(time);
      orbBatch.setTime(time);
      eyeBatch.setTime(time);
    };

    animate(0, 0);
    ctx.addEffect(root, materials, life, animate);
}

/**
 * Aullido fantasma en cono (`Alarido`): tres frentes curvos que recorren el
 * abanico del vértice al borde, jirones que viajan por el ángulo real y ojos
 * que parpadean dentro del área. Sustituye el disco inscrito genérico para que
 * el golpe se lea como una onda dirigida.
 */
export function spawnGhostHowlCone(ctx: FxRuntime, x: number,
    z: number,
    dirX: number,
    dirZ: number,
    length: number,
    halfAngleDeg: number,
    color: readonly [number, number, number],
    duration: number): AoeFxHandle {
const life = Math.max(0.2, duration);
    const clampedHalfAngle = Math.max(8, Math.min(70, halfAngleDeg));
    const half = clampedHalfAngle * DEG;
    let reach = Math.max(0.5, length);
    const baseReach = reach;
    const yaw = Math.atan2(dirX, dirZ);

    const root = new pc.Entity('ghost-howl-cone');
    root.setPosition(x, 0, z);
    root.setEulerAngles(0, yaw / DEG, 0);
    ctx.app.root.addChild(root);

    // Frentes y ojos cuelgan de un hijo para escalarlos con `setReach`; los
    // lotes viajeros usan su propio radio y no deben escalarse dos veces.
    const content = new pc.Entity('ghost-howl-content');
    root.addChild(content);

    const wispMaterial = ctx.createWaterMaterial([158, 118, 226], 0.42);
    const deepWispMaterial = ctx.createWaterMaterial(color, 0.32);
    const eyeMaterial = ctx.createMaterial([255, 244, 198], 0.9);
    const glowMaterial = ctx.createMaterial(color, 0.14);
    const materials = [
      wispMaterial,
      deepWispMaterial,
      eyeMaterial,
      glowMaterial
    ];

    // Frentes de aullido: bandas de arco estáticas que se escalan del vértice
    // al borde con un desfase corto, así se leen como una onda que avanza. Se
    // quedan un poco dentro del alcance para no rozar el aviso exterior.
    const waveBand = ctx.cachedArcBand(0.8, 0.94, half, 36);
    const waveMaterials: pc.StandardMaterial[] = [];
    const waves = [0, 1, 2].map((index) => {
      const material = ctx.createMaterial(
        index === 1 ? [206, 178, 255] : color,
        0
      );
      material.blendType = pc.BLEND_NORMAL;
      material.update();
      waveMaterials.push(material);
      materials.push(material);
      const entity = ctx.createEntity(waveBand, [material], content);
      entity.setLocalPosition(0, 0.28 + index * 0.05, 0);
      return entity;
    });

    // Jirones repartidos por todo el abanico: cada uno nace en un ángulo del
    // cono y avanza en línea recta hasta el borde. El movimiento de esporas
    // mantiene la altura baja, así cubren el ángulo completo sin elevarse por
    // encima del aviso plano ni pasarse del alcance.
    const makeWisps = (
      count: number,
      angleMax: number,
      distanceMax: number,
      sizeScale: number,
      seed: number
    ): EffectBatchInstance[] => {
      const instances: EffectBatchInstance[] = [];
      for (let index = 0; index < count; index++) {
        const t = count === 1 ? 0.5 : index / (count - 1);
        const jitter = Math.sin(index * 12.9898 + seed) * 0.05;
        const angle = Math.max(
          -angleMax,
          Math.min(angleMax, -angleMax + 2 * angleMax * t + jitter)
        );
        const distance =
          distanceMax * (0.4 + ((index * 7 + seed * 13) % 10) / 10 * 0.6);
        const travel = 0.5 + ((index * 5 + seed * 11) % 7) / 10 * 0.35;
        const size = sizeScale * (0.7 + ((index * 3) % 9) / 10 * 0.7);
        const delay = ((index * 13 + seed * 17) % 10) * 0.012;
        const rise = 0.3 + ((index * 11) % 7) / 10 * 0.28;
        instances.push({
          anim0: [angle, distance, rise, delay],
          anim1: [travel, size, index * 1.7, 0]
        });
      }
      return instances;
    };

    const batches: Array<Pick<EffectBatch, 'setTime' | 'setRadius'>> = [
      areaFlowBatch(ctx, root, reach, color, 'ghost', life, half),
      new EffectBatch({
        app: ctx.app,
        parent: root,
        mesh: ctx.iceCrystalMesh,
        material: wispMaterial,
        instances: makeWisps(36, half * 0.96, reach * 0.92, 0.16, 0.23),
        motion: MOTION_SPORE_SWARM,
        radius: reach,
        life
      }),
      new EffectBatch({
        app: ctx.app,
        parent: root,
        mesh: ctx.iceCrystalMesh,
        material: deepWispMaterial,
        instances: makeWisps(20, half * 0.9, reach * 0.82, 0.13, 0.67),
        motion: MOTION_SPORE_SWARM,
        radius: reach,
        life
      }),
      new EffectBatch({
        app: ctx.app,
        parent: root,
        mesh: ctx.sphereMesh,
        material: glowMaterial,
        instances: [
          {
            y: 0.5,
            z: 0.12,
            anim0: [0.2, 22, 0.12, 0],
            anim1: [0.8, 0, 0, 0]
          }
        ],
        motion: MOTION_PULSE_SPHERE,
        radius: reach,
        life,
        params: [0.08, 0.2, 0, 0]
      })
    ];

    // Ojos dentro del abanico: se reparten entre ambos bordes y se escalan en
    // XZ con el contenido, así siguen dentro del área si el alcance cambia.
    const eyeInstances: EffectBatchInstance[] = [];
    for (let index = 0; index < 5; index++) {
      const side = index % 2 === 0 ? 1 : -1;
      const angle = side * half * 0.96 * (0.22 + (index % 3) * 0.26);
      const distance =
        baseReach * 0.94 * (0.45 + ((index * 29) % 50) / 100);
      eyeInstances.push({
        x: Math.sin(angle) * distance,
        y: 0.5 + ((index * 13) % 3) * 0.16,
        z: Math.cos(angle) * distance,
        anim0: [index * 1.4, 0, 0, 0]
      });
    }
    batches.push(
      new EffectBatch({
        app: ctx.app,
        parent: content,
        mesh: ctx.sphereMesh,
        material: eyeMaterial,
        instances: eyeInstances,
        motion: MOTION_GHOST_EYES,
        radius: baseReach,
        life
      })
    );

    let time = 0;
    const easeOut = (value: number): number =>
      1 - (1 - value) * (1 - value);
    const animate = (_t: number, dt: number): void => {
      time += dt;
      const fadeOut = Math.max(0, 1 - time / life);
      eyeMaterial.opacity = 0.9 * fadeOut;
      glowMaterial.opacity = 0.16 * fadeOut;
      const travel = Math.max(0.12, life * 0.62);
      const delay = life * 0.14;
      for (let index = 0; index < waves.length; index++) {
        const local = Math.min(
          1,
          Math.max(0, (time - index * delay) / travel)
        );
        const scale = Math.max(
          0.001,
          baseReach * (0.16 + 0.84 * easeOut(local))
        );
        waves[index].setLocalScale(scale, 1, scale);
        waveMaterials[index].opacity =
          time < index * delay
            ? 0
            : 0.52 *
              Math.pow(Math.sin(Math.PI * local), 0.7) *
              fadeOut;
      }
      for (const batch of batches) batch.setTime(time);
    };

    const anchors = coneAnchors(x, z, dirX, dirZ, reach, half);
    const firstEffect = ctx.effects.length;
    ctx.withAnchors(anchors, () =>
      ctx.addEffect(root, materials, life, animate, anchors)
    );
    const created = ctx.effects.slice(firstEffect);
    animate(0, 0);

    let centerX = x;
    let centerZ = z;
    let currentDirX = dirX;
    let currentDirZ = dirZ;
    const updateAnchors = (): void => {
      const nextAnchors = coneAnchors(
        centerX,
        centerZ,
        currentDirX,
        currentDirZ,
        reach,
        half
      );
      for (const effect of created) effect.anchors = nextAnchors;
    };
    return {
      setCenter: (nextX, nextZ) => {
        centerX = nextX;
        centerZ = nextZ;
        root.setPosition(nextX, root.getPosition().y, nextZ);
        updateAnchors();
      },
      setDirection: (nextDirX, nextDirZ) => {
        const length = Math.hypot(nextDirX, nextDirZ);
        if (length < 0.0001) return;
        currentDirX = nextDirX / length;
        currentDirZ = nextDirZ / length;
        root.setEulerAngles(0, Math.atan2(currentDirX, currentDirZ) / DEG, 0);
        updateAnchors();
      },
      setReach: (nextReach) => {
        reach = Math.max(0.5, nextReach);
        const scale = reach / baseReach;
        content.setLocalScale(scale, 1, scale);
        for (const batch of batches) batch.setRadius(reach);
        updateAnchors();
      },
      destroy: () => {
        for (const effect of created) ctx.disposeEffect(effect);
      }
    };
}
