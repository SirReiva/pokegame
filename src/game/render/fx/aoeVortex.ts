import type { FxRuntime } from './fxRuntime';
import * as pc from 'playcanvas';
import { EffectBatch, MOTION_DARK_VORTEX_INFALL } from '../../effectBatch';
import type { EffectBatchInstance } from '../../effectBatch';
import { createFlameConeMesh, tintColor } from './fxGeometry';

/**
 * Cinta vertical que asciende en hélice alrededor del embudo. La usan los
 * brazos del vórtice: `turns` vueltas, de `innerRadius` a `outerRadius`, con
 * una banda de altura `bandHeight` que se inclina hacia fuera.
 */
function createHelixRibbon(
  device: pc.GraphicsDevice,
  turns: number,
  innerRadius: number,
  outerRadius: number,
  bandHeight: number,
  segments: number
): pc.Mesh {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let index = 0; index <= segments; index++) {
    const t = index / segments;
    const angle = t * turns * Math.PI * 2;
    const radius = innerRadius + (outerRadius - innerRadius) * t;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const inner = radius - bandHeight * 0.25;
    const outer = radius + bandHeight * 0.25;
    const bottom = Math.max(0, t - bandHeight * 0.5);
    const top = Math.min(1, t + bandHeight * 0.5);
    positions.push(
      cos * inner,
      bottom,
      sin * inner,
      cos * outer,
      top,
      sin * outer
    );
    normals.push(cos, 0, sin, cos, 0, sin);
    uvs.push(t, 0, t, 1);
  }

  for (let index = 0; index < segments; index++) {
    const base = index * 2;
    indices.push(base, base + 1, base + 2);
    indices.push(base + 1, base + 3, base + 2);
  }

  const mesh = new pc.Mesh(device);
  mesh.setPositions(positions);
  mesh.setNormals(normals);
  mesh.setUvs(0, uvs);
  mesh.setIndices(indices);
  mesh.update();
  return mesh;
}

/**
 * Foso Oscuro: un vórtice de energía oscura.
 *
 * El suelo se abre en un pozo negro con borde violeta; encima se levanta un
 * embudo abierto, tres cintas helicoidales y cuatro anillos descendentes que
 * giran a distinta velocidad. Las estrías y chispas caen en espiral por el
 * interior del embudo. Todo se anima con lotes o transformaciones simples.
 */
export function spawnDarkVortexAoe(
  ctx: FxRuntime,
  x: number,
  z: number,
  radius: number,
  color: readonly [number, number, number],
  duration: number
): void {
  const life = Math.max(0.3, duration);
  // Vórtice plano: el embudo apenas se levanta del suelo y los brazos giran
  // casi en horizontal.
  const height = Math.max(0.3, radius * 0.2);
  const root = new pc.Entity('dark-vortex-aoe');
  root.setPosition(x, 0.03, z);
  ctx.app.root.addChild(root);

  // Pozo del suelo: disco oscuro, ojo central y aro violeta.
  const floorMaterial = ctx.createWaterMaterial([6, 2, 14], 0.72);
  const eyeMaterial = ctx.createWaterMaterial([0, 0, 0], 0.95);
  eyeMaterial.useFog = false;
  eyeMaterial.update();
  const rimMaterial = ctx.createMaterial(tintColor(color, 0.4), 0.55);
  const materials: pc.StandardMaterial[] = [
    floorMaterial,
    eyeMaterial,
    rimMaterial
  ];

  const floor = ctx.createEntity(ctx.discMesh, [floorMaterial], root);
  floor.setLocalPosition(0, 0.012, 0);

  const eye = ctx.createEntity(ctx.discMesh, [eyeMaterial], root);
  eye.setLocalPosition(0, 0.02, 0);

  const rim = ctx.createEntity(ctx.psychicRingMesh, [rimMaterial], root);
  rim.setLocalPosition(0, 0.04, 0);

  // Embudo: cono abierto que se ensancha de la boca al suelo. La capa interior
  // oscurece el volumen y la exterior añade el brillo violáceo.
  const funnelMesh = ctx.cachedMesh('dark-vortex-funnel', () =>
    createFlameConeMesh(ctx.device, 0.16, 1, 40, 8)
  );
  const funnelMaterial = ctx.createMaterial(tintColor(color, 0.24), 0.14);
  const innerMaterial = ctx.createWaterMaterial([3, 1, 10], 0.5);
  innerMaterial.useFog = false;
  innerMaterial.update();
  materials.push(funnelMaterial, innerMaterial);

  const funnelSpin = new pc.Entity('dark-vortex-funnel-spin');
  root.addChild(funnelSpin);
  const funnel = ctx.createEntity(funnelMesh, [funnelMaterial], funnelSpin);
  funnel.setLocalEulerAngles(-90, 0, 0);
  const innerFunnel = ctx.createEntity(
    funnelMesh,
    [innerMaterial],
    funnelSpin
  );
  innerFunnel.setLocalEulerAngles(-90, 0, 0);

  // Brazos helicoidales: tres cintas con distinto número de vueltas, grosor y
  // sentido de giro. La malla es unitaria y se escala con el radio del área.
  const ribbonSpecs: {
    turns: number;
    band: number;
    tone: readonly [number, number, number];
    opacity: number;
    speed: number;
    phase: number;
  }[] = [
    {
      turns: 1.2,
      band: 0.16,
      tone: tintColor(color, 0.2),
      opacity: 0.4,
      speed: 18,
      phase: 0
    },
    {
      turns: 1.6,
      band: 0.12,
      tone: tintColor(color, 0.55),
      opacity: 0.55,
      speed: -32,
      phase: 120
    },
    {
      turns: 2,
      band: 0.08,
      tone: [255, 226, 255],
      opacity: 0.65,
      speed: 46,
      phase: 240
    }
  ];
  const ribbons: {
    entity: pc.Entity;
    material: pc.StandardMaterial;
    opacity: number;
    speed: number;
    phase: number;
  }[] = [];
  for (const spec of ribbonSpecs) {
    const mesh = ctx.cachedMesh(
      `dark-vortex-ribbon:${spec.turns}:${spec.band}`,
      () =>
        createHelixRibbon(
          ctx.device,
          spec.turns,
          0.16,
          1,
          spec.band,
          96
        )
    );
    const material = ctx.createMaterial(spec.tone, spec.opacity);
    materials.push(material);
    const entity = ctx.createEntity(mesh, [material], root);
    entity.setLocalScale(radius, height, radius);
    entity.setLocalEulerAngles(0, spec.phase, 0);
    ribbons.push({
      entity,
      material,
      opacity: spec.opacity,
      speed: spec.speed,
      phase: spec.phase
    });
  }

  // Anillos descendentes: marcan la boca y el descenso del embudo.
  const ringSpecs = [0.18, 0.42, 0.68, 1];
  const rings: {
    entity: pc.Entity;
    material: pc.StandardMaterial;
    opacity: number;
    speed: number;
    fraction: number;
  }[] = [];
  for (let index = 0; index < ringSpecs.length; index++) {
    const fraction = ringSpecs[index];
    const material = ctx.createMaterial(
      index === ringSpecs.length - 1
        ? tintColor(color, 0.62)
        : tintColor(color, 0.28 + index * 0.1),
      index === ringSpecs.length - 1 ? 0.7 : 0.28 + index * 0.08
    );
    materials.push(material);
    const ring = ctx.createEntity(ctx.psychicRingMesh, [material], root);
    rings.push({
      entity: ring,
      material,
      opacity: index === ringSpecs.length - 1 ? 0.7 : 0.28 + index * 0.08,
      speed: index % 2 === 0 ? 22 + index * 9 : -28 - index * 7,
      fraction
    });
  }

  // Materia atrapada: estrías largas y chispas pequeñas caen en espiral desde
  // la boca del embudo hasta el ojo central.
  const streaks: EffectBatchInstance[] = [];
  const specks: EffectBatchInstance[] = [];
  for (let index = 0; index < 52; index++) {
    const angle = (index / 52) * Math.PI * 2 + Math.random() * 0.5;
    const phase = Math.random();
    const start = 0.72 + Math.random() * 0.3;
    const speed = 0.55 + Math.random() * 0.7;
    streaks.push({
      anim0: [phase, angle, start, speed],
      anim1: [
        radius * (0.014 + Math.random() * 0.018),
        0.45 + Math.random() * 0.55,
        Math.random() * 360,
        Math.random() * Math.PI * 2
      ]
    });
    if (index % 2 === 0) {
      specks.push({
        anim0: [phase, angle + 0.2, start * 0.95, speed * 1.15],
        anim1: [
          radius * (0.012 + Math.random() * 0.014),
          0.12,
          0,
          Math.random() * Math.PI * 2
        ]
      });
    }
  }

  const streakMaterial = ctx.createMaterial(tintColor(color, 0.62), 0.9);
  const speckMaterial = ctx.createMaterial([255, 226, 255], 0.92);
  materials.push(streakMaterial, speckMaterial);
  const streakBatch = new EffectBatch({
    app: ctx.app,
    parent: root,
    mesh: ctx.boxMesh,
    material: streakMaterial,
    instances: streaks,
    motion: MOTION_DARK_VORTEX_INFALL,
    radius,
    life,
    params: [height, 0, 0, 0]
  });
  const speckBatch = new EffectBatch({
    app: ctx.app,
    parent: root,
    mesh: ctx.sphereMesh,
    material: speckMaterial,
    instances: specks,
    motion: MOTION_DARK_VORTEX_INFALL,
    radius,
    life,
    params: [height, 0, 0, 0]
  });

  let time = 0;
  const smoothstep = (edge0: number, edge1: number, value: number): number => {
    const t = Math.min(1, Math.max(0, (value - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  };

  const animate = (t: number, dt: number): void => {
    time += dt;
    const open = smoothstep(0, 0.14, time);
    const hold = smoothstep(0, life * 0.08, time);
    const collapse = 1 - smoothstep(life * 0.72, life, time);
    const alive = open * collapse;
    const pulse = 0.86 + Math.sin(time * 21) * 0.14;
    // El embudo se abre, gira y se traga a sí mismo al final.
    const funnelScale = (0.35 + hold * 0.65) * (0.7 + collapse * 0.3);

    const floorScale = radius * 2 * (0.4 + hold * 0.6) * funnelScale;
    floor.setLocalScale(floorScale, 1, floorScale);
    floorMaterial.opacity = 0.72 * alive;
    eye.setLocalScale(floorScale * 0.42, 1, floorScale * 0.42);
    eyeMaterial.opacity = 0.95 * alive;
    rim.setLocalScale(floorScale * 0.98, 1, floorScale * 0.98);
    rim.setLocalEulerAngles(0, time * -16, 0);
    rimMaterial.opacity = 0.55 * alive * pulse;

    const radial = radius * funnelScale;
    const axial = height * funnelScale;
    funnel.setLocalScale(radial, radial, axial);
    innerFunnel.setLocalScale(radial * 0.96, radial * 0.96, axial * 0.9);
    funnelMaterial.opacity = 0.14 * alive * pulse;
    innerMaterial.opacity = 0.5 * alive;
    funnelSpin.setLocalEulerAngles(0, time * 26, 0);

    for (const ribbon of ribbons) {
      ribbon.entity.setLocalScale(radial, axial, radial);
      ribbon.entity.setLocalEulerAngles(
        0,
        ribbon.phase + time * ribbon.speed,
        0
      );
      ribbon.material.opacity = ribbon.opacity * alive * pulse;
    }

    for (const ring of rings) {
      const ringRadius = radius * (0.16 + 0.84 * ring.fraction) * funnelScale;
      ring.entity.setLocalPosition(0, height * ring.fraction * funnelScale, 0);
      // La malla del anillo tiene radio 0,5: el doble del radio la lleva al
      // borde del embudo en esa altura.
      ring.entity.setLocalScale(ringRadius * 2, 1, ringRadius * 2);
      ring.entity.setLocalEulerAngles(0, time * ring.speed, 0);
      ring.material.opacity = ring.opacity * alive * pulse * 0.58;
    }

    streakMaterial.opacity = 0.9 * alive;
    speckMaterial.opacity = 0.92 * alive;
    streakBatch.setTime(time);
    speckBatch.setTime(time);

    // El cierre deja un último fogonazo en el borde de la boca.
    if (t > 0.82) {
      rimMaterial.opacity = 0.55 * (1 - (t - 0.82) / 0.18) * pulse;
    }
  };

  // Fija el estado inicial antes del primer frame para que el vórtice no
  // aparezca con las escalas por defecto de PlayCanvas.
  animate(0, 0);
  ctx.addEffect(root, materials, life, animate);
}
