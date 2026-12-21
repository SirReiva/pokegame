import type { FxRuntime } from './fxRuntime';
import { areaFlowBatch } from './elementalFlow';
import * as pc from 'playcanvas';
import { DEG } from '../../config';
import { EffectBatch, MOTION_BLIZZARD_CRYSTALS, MOTION_BLIZZARD_PUFFS, MOTION_FLAME_JET, MOTION_ICE_MIST, MOTION_ICE_RINGS, MOTION_ICE_SPARKS, MOTION_ICE_SPIKES, MOTION_PULSE_SPHERE, MOTION_SHEER_COLD_BODY, MOTION_SNOWFLAKES } from '../../effectBatch';
import type { EffectBatchInstance } from '../../effectBatch';
import type { AoeFxHandle } from '../../core/ports/fx';
import { coneAnchors, createFlameConeMesh, createSlashStreakSetMesh } from './fxGeometry';
import type { SlashStreakSpec } from './fxGeometry';

/**
   * Área de hielo: anillos de escarcha, púas de cristal que brotan del suelo,
   * niebla fría y destellos. Es el visual de Viento Gélido y Ventisca.
   */
export function spawnIceAoe(ctx: FxRuntime, x: number,
    z: number,
    radius: number,
    color: readonly [number, number, number],
    duration: number): void {
const life = Math.max(0.2, duration);
    const root = new pc.Entity('ice-aoe');
    root.setPosition(x, 0.03, z);
    ctx.app.root.addChild(root);

    const ringMaterial = ctx.createWaterMaterial([150, 220, 255], 0.55);
    const floorMaterial = ctx.createWaterMaterial([120, 200, 250], 0.12);
    const spikeMaterial = ctx.createIceCrystalMaterial(
      [205, 242, 255],
      0.9
    );
    const deepMaterial = ctx.createIceCrystalMaterial(color, 0.74);
    const mistMaterial = ctx.createWaterMaterial([225, 248, 255], 0.26);
    const sparkMaterial = ctx.createMaterial([235, 250, 255], 0.8);
    const materials = [
      ringMaterial,
      floorMaterial,
      spikeMaterial,
      deepMaterial,
      mistMaterial,
      sparkMaterial
    ];

    const floor = ctx.createEntity(ctx.discMesh, [floorMaterial], root);
    floor.setLocalPosition(0, 0.02, 0);
    floor.setLocalScale(radius * 2, 1, radius * 2);

    const ringBatch = new EffectBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.cachedArcBand(0.955, 1, Math.PI, 64),
      material: ringMaterial,
      instances: [0, 1].map((index) => ({
        anim0: [index === 0 ? 80 : -60, 0.1 + index * 0.03, 0.3, 0.5],
        anim1: [0.5, 0, 0, 0]
      })),
      motion: MOTION_ICE_RINGS,
      radius,
      life
    });

    const spikeInstances: EffectBatchInstance[] = [];
    const deepSpikeInstances: EffectBatchInstance[] = [];
    for (let index = 0; index < 26; index++) {
      // Ángulo áureo + raíz del índice: cubre el disco de forma uniforme en
      // vez de amontonar las púas cerca del centro.
      const angle = index * 2.399963 + Math.random() * 0.35;
      const distance =
        Math.sqrt((index + 0.5) / 26) * radius * 0.92;
      const height = radius * (0.24 + Math.random() * 0.36);
      const width = radius * (0.1 + Math.random() * 0.06);
      const instance: EffectBatchInstance = {
        anim0: [
          Math.cos(angle) * distance,
          Math.sin(angle) * distance,
          width,
          Math.random() * 0.2
        ],
        anim1: [
          height,
          (Math.random() - 0.5) * 24,
          Math.random() * 360,
          (Math.random() - 0.5) * 24
        ]
      };
      if (index % 4 === 0) deepSpikeInstances.push(instance);
      else spikeInstances.push(instance);
    }
    const spikeBatches = [
      new EffectBatch({
        app: ctx.app,
        parent: root,
        mesh: ctx.iceCrystalMesh,
        material: spikeMaterial,
        instances: spikeInstances,
        motion: MOTION_ICE_SPIKES,
        radius,
        life
      }),
      new EffectBatch({
        app: ctx.app,
        parent: root,
        mesh: ctx.iceCrystalMesh,
        material: deepMaterial,
        instances: deepSpikeInstances,
        motion: MOTION_ICE_SPIKES,
        radius,
        life
      })
    ];

    const mistInstances: EffectBatchInstance[] = [];
    for (let index = 0; index < 10; index++) {
      const angle = (index / 10) * Math.PI * 2 + Math.random() * 0.4;
      const size = radius * (0.1 + Math.random() * 0.09);
      mistInstances.push({
        anim0: [
          angle,
          radius * (0.2 + Math.random() * 0.65),
          radius * (0.25 + Math.random() * 0.4),
          size
        ]
      });
    }
    const mistBatch = new EffectBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.sphereMesh,
      material: mistMaterial,
      instances: mistInstances,
      motion: MOTION_ICE_MIST,
      radius,
      life
    });

    const sparkInstances: EffectBatchInstance[] = [];
    for (let index = 0; index < 12; index++) {
      const angle = (index / 12) * Math.PI * 2 + Math.random() * 0.4;
      sparkInstances.push({
        anim0: [
          angle,
          radius * (0.15 + Math.random() * 0.7),
          radius * (0.4 + Math.random() * 0.5),
          radius * (0.018 + Math.random() * 0.018)
        ]
      });
    }
    const sparkBatch = new EffectBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.sphereMesh,
      material: sparkMaterial,
      instances: sparkInstances,
      motion: MOTION_ICE_SPARKS,
      radius,
      life
    });

    let time = 0;
    ctx.addEffect(root, materials, life, (_t, dt) => {
      time += dt;
      const fadeIn = Math.min(1, time / 0.16);
      const fadeOut = Math.min(1, Math.max(0, (life - time) / 0.3));
      const envelope = Math.min(fadeIn, fadeOut);
      const pulse = 0.55 + Math.sin(time * 8) * 0.2;

      ringMaterial.opacity = (0.3 + pulse * 0.15) * envelope;
      floorMaterial.opacity = 0.1 * envelope;
      ringBatch.setTime(time);

      for (const batch of spikeBatches) batch.setTime(time);
      mistBatch.setTime(time);
      sparkBatch.setTime(time);

      spikeMaterial.opacity = 0.68 * envelope;
      deepMaterial.opacity = 0.46 * envelope;
      mistMaterial.opacity = 0.22 * envelope;
      sparkMaterial.opacity = 0.72 * envelope;
    });
}

/**
   * Ventisca: los cristales caen desde arriba, se clavan en el suelo y quedan
   * sobresaliendo mientras el área se enfría. La marca previa ya avisa del
   * radio; este efecto empieza con el impacto.
   */
export function spawnBlizzardAoe(ctx: FxRuntime, x: number,
    z: number,
    radius: number,
    color: readonly [number, number, number],
    duration: number): void {
const life = Math.max(0.3, duration);
    const root = new pc.Entity('blizzard-aoe');
    root.setPosition(x, 0.03, z);
    ctx.app.root.addChild(root);

    const ringMaterial = ctx.createWaterMaterial(color, 0.5);
    const floorMaterial = ctx.createWaterMaterial([120, 200, 250], 0.1);
    const crystalMaterial = ctx.createIceCrystalMaterial(
      [215, 245, 255],
      0.9
    );
    const deepMaterial = ctx.createIceCrystalMaterial([96, 176, 230], 0.76);
    const snowMaterial = ctx.createWaterMaterial([235, 250, 255], 0.34);
    // Copos y puffs comparten aspecto, pero necesitan shaders de animación
    // distintos; un material por lote evita que el último chunk pise al otro.
    const flakeMaterial = ctx.createWaterMaterial([235, 250, 255], 0.34);
    const flashMaterial = ctx.createMaterial([200, 240, 255], 0.55);
    const materials = [
      ringMaterial,
      floorMaterial,
      crystalMaterial,
      deepMaterial,
      snowMaterial,
      flakeMaterial,
      flashMaterial
    ];

    const floor = ctx.createEntity(ctx.discMesh, [floorMaterial], root);
    floor.setLocalPosition(0, 0.02, 0);
    floor.setLocalScale(radius * 2, 1, radius * 2);

    const ringBatch = new EffectBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.cachedArcBand(0.955, 1, Math.PI, 64),
      material: ringMaterial,
      instances: [0, 1].map((index) => ({
        anim0: [index === 0 ? 70 : -50, 0.1 + index * 0.03, 0.4, 0.55],
        anim1: [0.55, 0, 0, 0]
      })),
      motion: MOTION_ICE_RINGS,
      radius,
      life
    });

    const flash = ctx.createEntity(ctx.sphereMesh, [flashMaterial], root);
    flash.setLocalPosition(0, 0.75, 0);

    const crystalInstances: EffectBatchInstance[] = [];
    const deepCrystalInstances: EffectBatchInstance[] = [];
    const puffInstances: EffectBatchInstance[] = [];
    for (let index = 0; index < 26; index++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.sqrt(Math.random()) * radius * 0.9;
      const targetX = Math.cos(angle) * distance;
      const targetZ = Math.sin(angle) * distance;
      const height = radius * (0.24 + Math.random() * 0.34);
      const width = radius * (0.09 + Math.random() * 0.055);
      // El centro queda por debajo de la superficie: la punta inferior se
      // entierra y la superior sobresale, como un cristal clavado.
      const landY = height * 0.28;
      const startY = radius * (1.3 + Math.random() * 1.2) + height;
      const tiltX = (Math.random() - 0.5) * 18;
      const tiltZ = (Math.random() - 0.5) * 18;
      const yaw = Math.random() * 360;
      const delay = Math.random() * 0.06;
      const fall = 0.1 + Math.random() * 0.06;
      const crystal: EffectBatchInstance = {
        x: targetX,
        z: targetZ,
        rx: tiltX,
        ry: yaw,
        rz: tiltZ,
        anim0: [startY, landY, delay, fall],
        anim1: [width, height, 0, 0]
      };
      if (index % 4 === 0) deepCrystalInstances.push(crystal);
      else crystalInstances.push(crystal);

      const puffSize = radius * (0.045 + Math.random() * 0.04);
      puffInstances.push({
        x: targetX,
        y: 0.12,
        z: targetZ,
        anim0: [puffSize, delay, fall, 0]
      });
    }

    const flakeInstances: EffectBatchInstance[] = [];
    for (let index = 0; index < 24; index++) {
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.sqrt(Math.random()) * radius * 0.95;
      const size = radius * (0.014 + Math.random() * 0.016);
      flakeInstances.push({
        x: Math.cos(angle) * distance,
        z: Math.sin(angle) * distance,
        anim0: [
          radius * (1.4 + Math.random() * 1.6),
          0.65 + Math.random() * 0.35,
          Math.random() * Math.PI * 2,
          size
        ]
      });
    }
    const crystalBatch = new EffectBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.iceCrystalMesh,
      material: crystalMaterial,
      instances: crystalInstances,
      motion: MOTION_BLIZZARD_CRYSTALS,
      radius,
      life
    });
    const deepCrystalBatch = new EffectBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.iceCrystalMesh,
      material: deepMaterial,
      instances: deepCrystalInstances,
      motion: MOTION_BLIZZARD_CRYSTALS,
      radius,
      life
    });
    const puffBatch = new EffectBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.sphereMesh,
      material: snowMaterial,
      instances: puffInstances,
      motion: MOTION_BLIZZARD_PUFFS,
      radius,
      life
    });
    const flakeBatch = new EffectBatch({
      app: ctx.app,
      parent: root,
      mesh: ctx.sphereMesh,
      material: flakeMaterial,
      instances: flakeInstances,
      motion: MOTION_SNOWFLAKES,
      radius,
      life
    });

    let time = 0;
    ctx.addEffect(root, materials, life, (_t, dt) => {
      time += dt;
      const fadeIn = Math.min(1, time / 0.12);
      const fadeOut = Math.min(1, Math.max(0, (life - time) / 0.24));
      const envelope = Math.min(fadeIn, fadeOut);
      const pulse = 0.55 + Math.sin(time * 8) * 0.18;

      ringMaterial.opacity = (0.28 + pulse * 0.15) * envelope;
      floorMaterial.opacity = 0.09 * envelope;
      ringBatch.setTime(time);

      const flashIn = Math.min(1, time / 0.14);
      const flashScale = radius * (0.1 + flashIn * 0.28);
      flash.setLocalScale(flashScale, flashScale, flashScale);
      flashMaterial.opacity = 0.5 * Math.max(0, 1 - time / 0.2);

      crystalBatch.setTime(time);
      deepCrystalBatch.setTime(time);
      puffBatch.setTime(time);
      flakeBatch.setTime(time);

      crystalMaterial.opacity = 0.86 * envelope;
      deepMaterial.opacity = 0.72 * envelope;
      snowMaterial.opacity = 0.3 * envelope;
      flakeMaterial.opacity = 0.3 * envelope;
    });
}

/**
   * Aliento helado de `Frío Polar`: un cono de niebla con cristales de hielo y
   * copos que recorren el abanico desde el vértice hasta la base.
   */
export function spawnSheerColdCone(ctx: FxRuntime, x: number,
    z: number,
    dirX: number,
    dirZ: number,
    length: number,
    halfAngleDeg: number,
    color: readonly [number, number, number],
    duration: number): AoeFxHandle {
const life = Math.max(0.2, duration);
    const clampedHalfAngle = Math.max(8, Math.min(60, halfAngleDeg));
    const half = clampedHalfAngle * DEG;
    let reach = Math.max(0.5, length);
    const yaw = Math.atan2(dirX, dirZ);
    // El aliento vuela a la altura del pecho, no pegado al suelo.
    const jetY = 1.05;
    const tanHalf = Math.tan(half);

    const root = new pc.Entity('sheer-cold-cone');
    root.setPosition(x, 0, z);
    root.setEulerAngles(0, yaw / DEG, 0);
    ctx.app.root.addChild(root);

    const hazeMaterial = ctx.createWaterMaterial(color, 0.04);
    const mistMaterial = ctx.createWaterMaterial([64, 170, 239], 0.07);
    const bodyMaterial = ctx.createWaterMaterial([116, 219, 255], 0.12);
    const coreMaterial = ctx.createWaterMaterial([224, 253, 255], 0.19);
    const plumeMaterial = ctx.createWaterMaterial([222, 248, 255], 0.16);
    const puffMaterial = ctx.createWaterMaterial(color, 0.07);
    const shardMaterial = ctx.createIceCrystalMaterial([222, 248, 255], 0.9);
    const deepMaterial = ctx.createIceCrystalMaterial([118, 198, 242], 0.75);
    const snowMaterial = ctx.createWaterMaterial([236, 250, 255], 0.4);
    const glowMaterial = ctx.createMaterial(color, 0.18);
    const materials = [
      hazeMaterial,
      mistMaterial,
      bodyMaterial,
      coreMaterial,
      plumeMaterial,
      puffMaterial,
      shardMaterial,
      deepMaterial,
      snowMaterial,
      glowMaterial
    ];

    // Cuerpo del aliento: cuatro conos anidados de niebla que van del vértice
    // a la base. El más externo sobresale un poco del AoE para que el borde
    // del abanico también tenga volumen y no se lea como una línea fina.
    const bodyMesh = ctx.cachedMesh('sheer-cold-body', () =>
      createFlameConeMesh(ctx.device, 0.06, 1, 28, 10)
    );
    const bodySpecs = [
      { material: hazeMaterial, scale: 1 },
      { material: mistMaterial, scale: 0.92 },
      { material: bodyMaterial, scale: 0.68 },
      { material: coreMaterial, scale: 0.36 }
    ];
    const batches: Array<Pick<EffectBatch, 'setTime' | 'setRadius'>> = [
      areaFlowBatch(ctx, root, reach, color, 'sheerCold', life, half)
    ];
    for (let index = 0; index < bodySpecs.length; index++) {
      const spec = bodySpecs[index];
      batches.push(
        new EffectBatch({
          app: ctx.app,
          parent: root,
          mesh: bodyMesh,
          material: spec.material,
          instances: [
            {
              y: jetY,
              anim0: [
                1,
                tanHalf * spec.scale,
                index * 1.7,
                18 + index * 3
              ]
            }
          ],
          motion: MOTION_SHEER_COLD_BODY,
          radius: reach,
          life,
          params: [0.1, 0.25, 0, 0]
        })
      );
    }

    // Reparto determinista en espiral: cristales y copos no se apelotonan en
    // el eje y todas las vistas dibujan la misma silueta.
    const makeInstances = (
      count: number,
      radialMax: number,
      sizeScale: number,
      seed: number
    ): EffectBatchInstance[] => {
      const instances: EffectBatchInstance[] = [];
      for (let index = 0; index < count; index++) {
        const phase = (index * 0.61803398875 + seed) % 1;
        const azimuth = index * 2.399963229728653 + seed * Math.PI * 2;
        const radial = ((index * 0.754877666 + seed * 0.3) % 1) * radialMax;
        const speed = 1.1 + ((index * 13 + seed * 17) % 9) * 0.06;
        const size = sizeScale * (0.7 + radial * 0.9);
        instances.push({
          anim0: [phase, azimuth, 0, speed],
          anim1: [size, size, radial, 0]
        });
      }
      return instances;
    };

    // Todos los lotes viajan en el espacio local del cono: el vértice queda en
    // z=0 y la base en z=reach. Así la pluma siempre respeta el ángulo del AoE.
    batches.push(
      new EffectBatch({
        app: ctx.app,
        parent: root,
        mesh: ctx.iceCrystalMesh,
        material: shardMaterial,
        instances: makeInstances(90, 0.98, 0.03, 0.17),
        motion: MOTION_FLAME_JET,
        radius: reach,
        life,
        params: [tanHalf * 0.9, 0.12, 0.3, jetY]
      })
    );
    batches.push(
      new EffectBatch({
        app: ctx.app,
        parent: root,
        mesh: ctx.iceCrystalMesh,
        material: deepMaterial,
        instances: makeInstances(36, 1, 0.024, 0.53),
        motion: MOTION_FLAME_JET,
        radius: reach,
        life,
        params: [tanHalf * 0.9, 0.14, 0.32, jetY]
      })
    );
    batches.push(
      new EffectBatch({
        app: ctx.app,
        parent: root,
        mesh: ctx.sphereMesh,
        material: snowMaterial,
        instances: makeInstances(180, 1, 0.01, 0.71),
        motion: MOTION_FLAME_JET,
        radius: reach,
        life,
        params: [tanHalf, 0.18, 0.36, jetY]
      })
    );
    // Niebla media: rellena el cuerpo del cono y sustituye la pluma continua,
    // que podía desalinearse del ángulo del AoE.
    batches.push(
      new EffectBatch({
        app: ctx.app,
        parent: root,
        mesh: ctx.sphereMesh,
        material: plumeMaterial,
        instances: makeInstances(70, 1, 0.045, 0.29),
        motion: MOTION_FLAME_JET,
        radius: reach,
        life,
        params: [tanHalf, 0.12, 0.32, jetY]
      })
    );
    // Velo exterior: puffs grandes y muy transparentes que dan amplitud al
    // abanico y se salen un poco del borde para suavizarlo.
    batches.push(
      new EffectBatch({
        app: ctx.app,
        parent: root,
        mesh: ctx.sphereMesh,
        material: puffMaterial,
        instances: makeInstances(32, 0.92, 0.07, 0.91),
        motion: MOTION_FLAME_JET,
        radius: reach,
        life,
        params: [tanHalf, 0.1, 0.3, jetY]
      })
    );

    // Boca del aliento: núcleo brillante en el vértice, con pulso y fundido
    // también en GPU.
    batches.push(
      new EffectBatch({
        app: ctx.app,
        parent: root,
        mesh: ctx.sphereMesh,
        material: glowMaterial,
        instances: [
          {
            y: jetY,
            z: 0.14,
            anim0: [0.34, 18, 0.12, 0],
            anim1: [0.8, 0, 0, 0]
          }
        ],
        motion: MOTION_PULSE_SPHERE,
        radius: reach,
        life,
        params: [0.08, 0.2, 0, 0]
      })
    );

    let time = 0;
    const animate = (_t: number, dt: number): void => {
      // Toda la animación vive en el vertex shader; solo avanza el reloj.
      time += dt;
      for (const batch of batches) batch.setTime(time);
    };

    const anchors = coneAnchors(x, z, dirX, dirZ, reach, half);
    const firstEffect = ctx.effects.length;
    ctx.withAnchors(anchors, () =>
      ctx.addEffect(root, materials, life, animate, anchors)
    );
    const created = ctx.effects.slice(firstEffect);
    animate(0, 0);
    const updateAnchors = (): void => {
      const position = root.getPosition();
      const nextAnchors = coneAnchors(
        position.x,
        position.z,
        dirX,
        dirZ,
        reach,
        half
      );
      for (const effect of created) effect.anchors = nextAnchors;
    };
    return {
      setCenter: (nextX, nextZ) => {
        root.setPosition(nextX, root.getPosition().y, nextZ);
        updateAnchors();
      },
      setReach: (nextReach) => {
        reach = Math.max(0.5, nextReach);
        for (const batch of batches) batch.setRadius(reach);
        updateAnchors();
      },
      destroy: () => {
        for (const effect of created) ctx.disposeEffect(effect);
      }
    };
}

/**
 * Cruz de zarpazos de hielo en cono (`Tajo Gélido`): dos juegos de tajos que
 * se cruzan sobre el abanico, del vértice al borde, con esquirlas y niebla que
 * recorren el ángulo real del AoE. Sin esta fábrica el estilo `ice` caía en el
 * disco inscrito genérico y el golpe parecía circular.
 */
export function spawnIceSlashCone(ctx: FxRuntime, x: number,
    z: number,
    dirX: number,
    dirZ: number,
    length: number,
    halfAngleDeg: number,
    color: readonly [number, number, number],
    duration: number): AoeFxHandle {
const life = Math.max(0.2, duration);
    const clampedHalfAngle = Math.max(8, Math.min(80, halfAngleDeg));
    const half = clampedHalfAngle * DEG;
    let reach = Math.max(0.5, length);
    const baseReach = reach;
    const yaw = Math.atan2(dirX, dirZ);
    const tanHalf = Math.tan(half);

    const root = new pc.Entity('ice-slash-cone');
    root.setPosition(x, 0, z);
    root.setEulerAngles(0, yaw / DEG, 0);
    ctx.app.root.addChild(root);

    // Dos tintes para encender las diagonales con un pequeño desfase: primero
    // entra el tajo claro y luego el que lo cruza.
    const lightMaterial = ctx.createMaterial([224, 248, 255], 0);
    const deepMaterial = ctx.createMaterial(color, 0);
    for (const material of [lightMaterial, deepMaterial]) {
      material.blendType = pc.BLEND_NORMAL;
      material.opacity = 0;
      material.update();
    }
    const shardMaterial = ctx.createIceCrystalMaterial([222, 248, 255], 0.9);
    const mistMaterial = ctx.createWaterMaterial(color, 0.1);
    const sparkMaterial = ctx.createMaterial([240, 252, 255], 0.85);
    const glowMaterial = ctx.createMaterial(color, 0.16);
    const materials = [
      lightMaterial,
      deepMaterial,
      shardMaterial,
      mistMaterial,
      sparkMaterial,
      glowMaterial
    ];

    // El abanico de los tajos no llega a 180°: en conos muy abiertos las
    // diagonales se cerrarían sobre el lanzador. Se mantiene dentro del AoE.
    const span = Math.min(half * 1.75, Math.PI * 0.7);
    const start = -span * 0.5;
    const claws = [
      { inner: 0.72, outer: 0.99 },
      { inner: 0.4, outer: 0.66 },
      { inner: 0.08, outer: 0.34 }
    ];
    const clawSpecs = (mirror: boolean): SlashStreakSpec[] =>
      claws.map((claw, index) => ({
        innerRadius: baseReach * claw.inner,
        outerRadius: baseReach * claw.outer,
        halfThickness: baseReach * 0.07,
        angleStart: mirror ? start + span : start,
        angleSweep: mirror ? -span : span,
        segments: 28,
        liftStart: 0.12,
        liftEnd: 0.24,
        bow: 0.05,
        phase: index * 1.7
      }));
    const forwardMesh = ctx.cachedMesh(
      `ice-slash-cone:${baseReach.toFixed(3)}:${span.toFixed(3)}:forward`,
      () => createSlashStreakSetMesh(ctx.device, clawSpecs(false))
    );
    const crossMesh = ctx.cachedMesh(
      `ice-slash-cone:${baseReach.toFixed(3)}:${span.toFixed(3)}:cross`,
      () => createSlashStreakSetMesh(ctx.device, clawSpecs(true))
    );
    const clawEntities = [
      ctx.createEntity(forwardMesh, [lightMaterial], root),
      ctx.createEntity(crossMesh, [deepMaterial], root)
    ];

    // Esquirlas, niebla y chispas viajan en el espacio local del cono: el
    // vértice queda en z=0 y la base en z=reach, así respetan la apertura real.
    const makeInstances = (
      count: number,
      radialMax: number,
      sizeScale: number,
      seed: number
    ): EffectBatchInstance[] => {
      const instances: EffectBatchInstance[] = [];
      for (let index = 0; index < count; index++) {
        const phase = (index * 0.61803398875 + seed) % 1;
        const azimuth = index * 2.399963229728653 + seed * Math.PI * 2;
        const radial = ((index * 0.754877666 + seed * 0.3) % 1) * radialMax;
        const speed = 1.2 + ((index * 13 + seed * 17) % 9) * 0.07;
        const size = sizeScale * (0.7 + radial * 0.9);
        instances.push({
          anim0: [phase, azimuth, 0, speed],
          anim1: [size, size, radial, 0]
        });
      }
      return instances;
    };

    const batches: Array<Pick<EffectBatch, 'setTime' | 'setRadius'>> = [
      areaFlowBatch(ctx, root, reach, color, 'ice', life, half),
      new EffectBatch({
        app: ctx.app,
        parent: root,
        mesh: ctx.iceCrystalMesh,
        material: shardMaterial,
        instances: makeInstances(64, 0.95, 0.032, 0.19),
        motion: MOTION_FLAME_JET,
        radius: reach,
        life,
        params: [tanHalf * 0.92, 0.1, 0.26, 0.3]
      }),
      new EffectBatch({
        app: ctx.app,
        parent: root,
        mesh: ctx.sphereMesh,
        material: mistMaterial,
        instances: makeInstances(44, 1, 0.05, 0.61),
        motion: MOTION_FLAME_JET,
        radius: reach,
        life,
        params: [tanHalf, 0.12, 0.3, 0.34]
      }),
      new EffectBatch({
        app: ctx.app,
        parent: root,
        mesh: ctx.sphereMesh,
        material: sparkMaterial,
        instances: makeInstances(24, 0.98, 0.012, 0.83),
        motion: MOTION_FLAME_JET,
        radius: reach,
        life,
        params: [tanHalf * 0.95, 0.16, 0.34, 0.3]
      }),
      new EffectBatch({
        app: ctx.app,
        parent: root,
        mesh: ctx.sphereMesh,
        material: glowMaterial,
        instances: [
          {
            y: 0.45,
            z: 0.1,
            anim0: [0.2, 26, 0.14, 0],
            anim1: [0.7, 0, 0, 0]
          }
        ],
        motion: MOTION_PULSE_SPHERE,
        radius: reach,
        life,
        params: [0.08, 0.2, 0, 0]
      })
    ];

    let time = 0;
    // Las diagonales se encienden escalonadas para que la cruz se dibuje.
    const flash = (delay: number): number => {
      const local = time - delay;
      if (local < 0) return 0;
      const appear = Math.min(1, local / 0.05);
      const fadeOut = 1 - Math.min(1, Math.max(0, (local - 0.22) / 0.36));
      return appear * Math.max(0, fadeOut);
    };
    const animate = (_t: number, dt: number): void => {
      time += dt;
      lightMaterial.opacity = 0.96 * flash(0);
      deepMaterial.opacity = 0.82 * flash(0.07);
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
        for (const entity of clawEntities) {
          entity.setLocalScale(scale, 1, scale);
        }
        for (const batch of batches) batch.setRadius(reach);
        updateAnchors();
      },
      destroy: () => {
        for (const effect of created) ctx.disposeEffect(effect);
      }
    };
}
