import type { FxRuntime } from './fxRuntime';
import * as pc from 'playcanvas';
import type { BeamStyle } from '../../abilities';
import { aoeCircleLosRadii, aoeConeLosRadii, aoeSightColliders, changedAoeSight } from '../../aoeGeometry';
import { DEG } from '../../config';
import type { Collider } from '../../core/world';
import type { AoeSightSource, TelegraphHandle, TelegraphOwner } from '../../core/ports/fx';
import type { FxAnchors, GroundTelegraph } from './fxGeometry';
import { TELEGRAPH_WALL_DRAW_BUCKET, TELEGRAPH_WALL_DRAW_ORDER, TELEGRAPH_WALL_HEIGHT, TELEGRAPH_WALL_OPACITY, areaAnchors, coneAnchors, createArcBandMesh, createArcMesh, createWallMesh, tintColor } from './fxGeometry';
import { acquireDynamicCircleMesh, acquireDynamicFanMesh, acquireDynamicWallMesh, releaseDynamicCircleMesh, releaseDynamicFanMesh, releaseDynamicWallMesh } from './fxDynamicShapes';
import { AOE_CLIP_SEGMENTS, aoeClipRefreshDue } from './aoeClip';
import { createTelegraphRim, radialPath } from './telegraphRim';

type Color = readonly [number, number, number];

/** Mezcla normal: solapar varios avisos no quema el color del equipo. */
function guideMaterial(ctx: FxRuntime, color: Color, opacity: number) {
  const material = ctx.createMaterial(color, opacity);
  material.blendType = pc.BLEND_NORMAL;
  material.update();
  return material;
}

/** El borde gana contraste al acercarse el impacto. Después solo queda el
 * perímetro, con un fundido que nunca empieza antes de terminar la carga. */
function guideStyle(ctx: FxRuntime, color: Color, charge: number, total: number) {
  const rim = ctx.createVertexColorMaterial(1);
  rim.opacityVertexColor = true;
  rim.emissiveIntensity = 4.5;
  ctx.setMaterialColor(rim, tintColor(color, 0.12));
  const fill = guideMaterial(ctx, color, 0);
  const sweep = guideMaterial(ctx, tintColor(color, 0.38), 0);
  const wall = ctx.createTelegraphWallMaterial(color);
  const materials = [rim, fill, sweep, wall];
  const fadeDuration = Math.max(0.001, Math.min(0.22, (total - charge) * 0.5));
  const update = (elapsed: number) => {
    const progress = charge > 0 ? Math.min(1, elapsed / charge) : 1;
    const charging = progress < 1;
    const remaining = Math.max(0, total - elapsed);
    const fade = charging ? 1 : Math.min(1, remaining / fadeDuration);
    const afterglow = charge > 0 ? Math.max(0, 1 - (elapsed - charge) / 0.13) : 0;
    const emphasis = charging ? progress ** 3 : afterglow;
    rim.opacity = ((charging ? 0.94 : 0.87) + emphasis * 0.06) * fade;
    fill.opacity = charging ? 0.045 + 0.036 * progress : 0;
    sweep.opacity = charging ? 0.42 + emphasis * 0.22 : 0;
    wall.opacity = TELEGRAPH_WALL_OPACITY * (charging ? 1 : 0.62) * fade;
    return progress;
  };
  update(0);
  return { rim, fill, sweep, wall, materials, update };
}

/**
   * Marca de área para las habilidades con retardo. El aro del borde (color
   * del equipo) es la parte persistente: se mantiene desde el inicio de la
   * preparación hasta que termina el efecto o se cancela el lanzamiento. El
   * relleno y el anillo de carga solo acompañan al `windup`
   * y desaparecen al impactar. Con `windup` 0 (áreas instantáneas) la marca
   * nace directamente como aro.
   */
export function spawnAoeTelegraph(ctx: FxRuntime, x: number,
    z: number,
    radius: number,
    color: readonly [number, number, number],
    duration: number,
    effectDuration = 0,
    owner?: TelegraphOwner,
    colliders?: readonly Collider[]): TelegraphHandle {
radius = Math.max(0.1, radius);
    const root = new pc.Entity('aoe-telegraph');
    root.setPosition(x, 0.08, z);
    ctx.app.root.addChild(root);

    const charge = Math.max(0, duration);
    const total = Math.max(0.05, charge + Math.max(0, effectDuration));
    const guide = guideStyle(ctx, color, charge, total);
    const { rim: ringMaterial, fill: fillMaterial, sweep: sweepMaterial, wall: wallMaterial, materials } = guide;

    const updateRim = createTelegraphRim(ctx, root, ringMaterial, radialPath(96, radius));

    const fill = ctx.createEntity(ctx.discMesh, [fillMaterial], root);
    fill.setLocalScale(radius * 2, 1, radius * 2);

    const sweep = ctx.createEntity(ctx.telegraphRingMesh, [sweepMaterial], root);
    sweep.setLocalPosition(0, 0.004, 0);
    sweep.setLocalScale(0.01, 1, 0.01);

    // Pared vertical en el borde del área: convierte el aro plano en un aviso
    // con volumen, legible desde cualquier ángulo de cámara.
    const wall = ctx.createEntity(
      ctx.cachedMesh('telegraph-wall-circle', () => {
        const points: Array<readonly [number, number]> = [];
        const segments = 64;
        for (let i = 0; i < segments; i++) {
          const angle = (i / segments) * Math.PI * 2;
          points.push([Math.sin(angle), Math.cos(angle)]);
        }
        return createWallMesh(ctx.device, points, true);
      }),
      [wallMaterial],
      root,
      TELEGRAPH_WALL_DRAW_ORDER,
      TELEGRAPH_WALL_DRAW_BUCKET
    );
    wall.setLocalScale(radius, TELEGRAPH_WALL_HEIGHT, radius);

    // Recorte por línea de visión: cada rayo desde el centro se detiene en el
    // primer collider. El aro y el relleno se dibujan con una malla propia que
    // sigue esos radios; si no hay obstáculos se usan las mallas circulares
    // originales para conservar el aspecto de siempre.
    const clipSegments = AOE_CLIP_SEGMENTS;
    const clipRadii = new Array<number>(clipSegments + 1);
    const clipPoints: Array<[number, number]> = new Array(clipSegments);
    const canClip = colliders !== undefined && colliders.length > 0;
    let clipped = false;
    let clipFill: pc.Entity | null = null;
    let clipSweep: pc.Entity | null = null;
    let clipWall: pc.Entity | null = null;
    let clipCacheX = Number.NaN;
    let clipCacheZ = Number.NaN;
    let clipCacheRadius = Number.NaN;
    let lastClipRefresh = -Infinity;
    let refreshClip = (
      _nextX: number,
      _nextZ: number,
      _force = false
    ): void => {};
    if (canClip) {
      const disc = acquireDynamicCircleMesh(ctx.device, clipSegments);
      const band = acquireDynamicCircleMesh(ctx.device, clipSegments);
      const wallMesh = acquireDynamicWallMesh(ctx.device, clipSegments);
      clipFill = ctx.createEntity(disc.mesh, [fillMaterial], root);
      clipFill.setLocalPosition(0, 0.002, 0);
      clipSweep = ctx.createEntity(band.mesh, [sweepMaterial], root);
      clipSweep.setLocalScale(0.01, 1, 0.01);
      clipSweep.setLocalPosition(0, 0.004, 0);
      clipWall = ctx.createEntity(
        wallMesh.mesh,
        [wallMaterial],
        root,
        TELEGRAPH_WALL_DRAW_ORDER,
        TELEGRAPH_WALL_DRAW_BUCKET
      );
      clipWall.setLocalScale(1, TELEGRAPH_WALL_HEIGHT, 1);
      root.once('destroy', () => {
        releaseDynamicCircleMesh(ctx.device, disc);
        releaseDynamicCircleMesh(ctx.device, band);
        releaseDynamicWallMesh(ctx.device, wallMesh);
      });
      refreshClip = (nextX, nextZ, force = false) => {
        if (
          !force &&
          nextX === clipCacheX &&
          nextZ === clipCacheZ &&
          radius === clipCacheRadius
        ) {
          return;
        }
        // La marca sigue al área cada frame (su transform), pero la silueta
        // recortada contra colliders se rehace a `AOE_CLIP_REFRESH_MS`. En el
        // laberinto, con paredes cerca, la marca siempre está recortada y
        // recalcularla a 60 fps por cada círculo móvil hunde el frame.
        const now = performance.now();
        if (!force && !aoeClipRefreshDue(now, lastClipRefresh)) return;
        lastClipRefresh = now;
        clipCacheX = nextX;
        clipCacheZ = nextZ;
        clipCacheRadius = radius;
        const wasClipped = clipped;
        clipped = aoeCircleLosRadii(
          nextX,
          nextZ,
          radius,
          colliders,
          clipSegments,
          clipRadii
        );
        for (let index = 0; index < clipSegments; index++) {
          const angle = (index / clipSegments) * Math.PI * 2;
          const safe = clipRadii[index];
          clipPoints[index] = [Math.sin(angle) * safe, Math.cos(angle) * safe];
        }
        disc.setRadii(clipRadii, 0);
        band.setRadii(clipRadii, 0.976);
        wallMesh.setPoints(clipPoints);
        if (clipped) updateRim(clipPoints);
        else if (wasClipped) updateRim(radialPath(96, radius));
        wall.enabled = !clipped;
        fill.enabled = !clipped;
        sweep.enabled = !clipped;
        if (clipFill) clipFill.enabled = clipped;
        if (clipSweep) clipSweep.enabled = clipped;
        if (clipWall) clipWall.enabled = clipped;
      };
      refreshClip(x, z, true);
    }

    const record: GroundTelegraph = {
      entity: root,
      materials,
      elapsed: 0,
      duration: total,
      active: true,
      anchors: areaAnchors(x, z, radius),
      owner,
      update: (_progress, elapsed) => {
        const progress = guide.update(elapsed);
        const scale = Math.max(0.001, progress);
        sweep.setLocalScale(radius * scale, 1, radius * scale);
        clipSweep?.setLocalScale(scale, 1, scale);
      }
    };

    ctx.applyVisibility(root, areaAnchors(x, z, radius), false, owner);
    ctx.telegraphs.add(record);
    return {
      destroy: () => ctx.disposeTelegraph(record),
      setCenter: (nextX, nextZ) => {
        record.entity.setPosition(
          nextX,
          record.entity.getPosition().y,
          nextZ
        );
        record.anchors = areaAnchors(nextX, nextZ, radius);
        refreshClip(nextX, nextZ);
      },
      setReach: (nextRadius) => {
        const next = Math.max(0.1, nextRadius);
        if (next === radius) {
          const position = record.entity.getPosition();
          refreshClip(position.x, position.z);
          return;
        }
        radius = next;
        if (!clipped) updateRim(radialPath(96, radius));
        fill.setLocalScale(radius * 2, 1, radius * 2);
        wall.setLocalScale(radius, TELEGRAPH_WALL_HEIGHT, radius);
        const position = record.entity.getPosition();
        record.anchors = areaAnchors(position.x, position.z, radius);
        refreshClip(position.x, position.z);
      },
      setColor: (nextColor) => {
        ctx.setMaterialColor(ringMaterial, tintColor(nextColor, 0.12));
        ctx.setMaterialColor(fillMaterial, nextColor);
        ctx.setMaterialColor(sweepMaterial, tintColor(nextColor, 0.38));
        ctx.setMaterialColor(wallMaterial, nextColor);
      }
    };
}

/**
   * Marca de área en forma de cono. Funciona como la circular: el borde del
   * equipo se ve desde el inicio de la preparación y una línea avanza hasta el
   * borde durante el `windup`; después queda solo el contorno mientras dura el
   * efecto. El vértice está en `x/z` y el abanico apunta a `dirX/dirZ`.
   */
export function spawnAoeConeTelegraph(ctx: FxRuntime, x: number,
    z: number,
    dirX: number,
    dirZ: number,
    length: number,
    halfAngleDeg: number,
    color: readonly [number, number, number],
    duration: number,
    effectDuration = 0,
    owner?: TelegraphOwner,
    colliders?: AoeSightSource): TelegraphHandle {
const rawLength = Math.hypot(dirX, dirZ);
    const nx = rawLength > 0.0001 ? dirX / rawLength : 0;
    const nz = rawLength > 0.0001 ? dirZ / rawLength : 1;
    const half = Math.max(8, Math.min(89, halfAngleDeg)) * DEG;
    let reach = Math.max(0.1, length);
    const yaw = Math.atan2(nx, nz);
    let currentDirX = nx;
    let currentDirZ = nz;

    const root = new pc.Entity('aoe-cone-telegraph');
    root.setPosition(x, 0.08, z);
    root.setEulerAngles(0, yaw / DEG, 0);
    ctx.app.root.addChild(root);

    const charge = Math.max(0, duration);
    const total = Math.max(0.05, charge + Math.max(0, effectDuration));
    const guide = guideStyle(ctx, color, charge, total);
    const { rim: bandMaterial, fill: fillMaterial, sweep: sweepMaterial, wall: wallMaterial, materials } = guide;

    const angleKey = Math.round(halfAngleDeg * 10);
    const wedgeMesh = ctx.cachedMesh(`aoe-cone-fill-${angleKey}`, () =>
      createArcMesh(ctx.device, 1, half, 32)
    );
    const bandMesh = ctx.cachedMesh(`aoe-cone-band-${angleKey}`, () =>
      createArcBandMesh(ctx.device, 0.984, 1, half, 32).mesh
    );

    const fill = ctx.createEntity(wedgeMesh, [fillMaterial], root);
    fill.setLocalPosition(0, 0.002, 0);
    fill.setLocalScale(reach, 1, reach);

    const updateRim = createTelegraphRim(ctx, root, bandMaterial, radialPath(32, reach, half));

    const sweep = ctx.createEntity(bandMesh, [sweepMaterial], root);
    sweep.setLocalPosition(0, 0.004, 0);
    sweep.setLocalScale(0.01, 1, 0.01);

    // Pared que recorre el borde del cono (las dos aristas y el arco exterior)
    // para que el abanico también tenga volumen.
    const wall = ctx.createEntity(
      ctx.cachedMesh(`telegraph-wall-cone-${angleKey}`, () => {
        const points: Array<readonly [number, number]> = [[0, 0]];
        const segments = 32;
        for (let i = 0; i <= segments; i++) {
          const angle = -half + (2 * half * i) / segments;
          points.push([Math.sin(angle), Math.cos(angle)]);
        }
        points.push([0, 0]);
        return createWallMesh(ctx.device, points, false);
      }),
      [wallMaterial],
      root,
      TELEGRAPH_WALL_DRAW_ORDER,
      TELEGRAPH_WALL_DRAW_BUCKET
    );
    wall.setLocalScale(reach, TELEGRAPH_WALL_HEIGHT, reach);

    // Recorte por línea de visión: igual que en la marca circular, cada rayo
    // desde el vértice se detiene en el primer collider. El abanico conserva su
    // alcance en las zonas despejadas y solo se recorta la parte que solapa con
    // el obstáculo.
    const clipSegments = 32;
    const clipRadii = new Array<number>(clipSegments + 1);
    const wallPoints: Array<[number, number]> = new Array(clipSegments + 2);
    let currentColliders: readonly Collider[] =
      colliders === undefined ? [] : aoeSightColliders(colliders);
    const canClip =
      colliders !== undefined &&
      (typeof colliders === 'function' || currentColliders.length > 0);
    let clipped = false;
    let clipFill: pc.Entity | null = null;
    let clipSweep: pc.Entity | null = null;
    let clipWall: pc.Entity | null = null;
    let cacheX = Number.NaN;
    let cacheZ = Number.NaN;
    let cacheReach = Number.NaN;
    let cacheDirX = Number.NaN;
    let cacheDirZ = Number.NaN;
    let lastClipRefresh = -Infinity;
    let refreshClip = (_nextX: number, _nextZ: number, _force = false): void => {};
    if (canClip) {
      const disc = acquireDynamicFanMesh(ctx.device, clipSegments, half);
      const bandFan = acquireDynamicFanMesh(ctx.device, clipSegments, half);
      const wallMesh = acquireDynamicWallMesh(ctx.device, clipSegments + 2);
      clipFill = ctx.createEntity(disc.mesh, [fillMaterial], root);
      clipFill.setLocalPosition(0, 0.002, 0);
      clipSweep = ctx.createEntity(bandFan.mesh, [sweepMaterial], root);
      clipSweep.setLocalScale(0.01, 1, 0.01);
      clipSweep.setLocalPosition(0, 0.004, 0);
      clipWall = ctx.createEntity(
        wallMesh.mesh,
        [wallMaterial],
        root,
        TELEGRAPH_WALL_DRAW_ORDER,
        TELEGRAPH_WALL_DRAW_BUCKET
      );
      clipWall.setLocalScale(1, TELEGRAPH_WALL_HEIGHT, 1);
      root.once('destroy', () => {
        releaseDynamicFanMesh(ctx.device, disc);
        releaseDynamicFanMesh(ctx.device, bandFan);
        releaseDynamicWallMesh(ctx.device, wallMesh);
      });
      refreshClip = (nextX, nextZ, force = false) => {
        if (
          !force &&
          nextX === cacheX &&
          nextZ === cacheZ &&
          reach === cacheReach &&
          currentDirX === cacheDirX &&
          currentDirZ === cacheDirZ
        ) {
          return;
        }
        const now = performance.now();
        if (!force && !aoeClipRefreshDue(now, lastClipRefresh)) return;
        lastClipRefresh = now;
        cacheX = nextX;
        cacheZ = nextZ;
        cacheReach = reach;
        cacheDirX = currentDirX;
        cacheDirZ = currentDirZ;
        const wasClipped = clipped;
        clipped = aoeConeLosRadii(
          nextX,
          nextZ,
          currentDirX,
          currentDirZ,
          half,
          reach,
          currentColliders,
          clipSegments,
          clipRadii
        );
        wallPoints[0] = [0, 0];
        for (let index = 0; index <= clipSegments; index++) {
          const angle = -half + (2 * half * index) / clipSegments;
          const radius = clipRadii[index];
          wallPoints[index + 1] = [
            Math.sin(angle) * radius,
            Math.cos(angle) * radius
          ];
        }
        disc.setRadii(clipRadii, 0);
        bandFan.setRadii(clipRadii, 0.984);
        wallMesh.setPoints(wallPoints);
        if (clipped || wasClipped) updateRim(wallPoints);
        fill.enabled = !clipped;
        wall.enabled = !clipped;
        sweep.enabled = !clipped;
        if (clipFill) clipFill.enabled = clipped;
        if (clipSweep) clipSweep.enabled = clipped;
        if (clipWall) clipWall.enabled = clipped;
      };
      refreshClip(x, z, true);
    }

    const record: GroundTelegraph = {
      entity: root,
      materials,
      elapsed: 0,
      duration: total,
      active: true,
      anchors: coneAnchors(x, z, nx, nz, reach, half),
      owner,
      update: (_progress, elapsed) => {
        // La barrera puede moverse con su lanzador mientras la marca sigue en
        // el suelo: se sondea la fuente y se rehace el recorte solo cuando su
        // geometría cambia.
        const nextColliders = changedAoeSight(colliders, currentColliders);
        if (nextColliders) {
          currentColliders = nextColliders;
          const position = root.getPosition();
          refreshClip(position.x, position.z, true);
        }
        const progress = guide.update(elapsed);
        const scale = Math.max(0.001, progress);
        sweep.setLocalScale(reach * scale, 1, reach * scale);
        clipSweep?.setLocalScale(scale, 1, scale);
      }
    };

    const anchors = coneAnchors(x, z, nx, nz, reach, half);
    ctx.applyVisibility(root, anchors, false, owner);
    ctx.telegraphs.add(record);

    const refreshAnchors = (): void => {
      const position = record.entity.getPosition();
      record.anchors = coneAnchors(
        position.x,
        position.z,
        currentDirX,
        currentDirZ,
        reach,
        half
      );
    };
    const applyReach = (nextReach: number): void => {
      const next = Math.max(0.1, nextReach);
      if (next === reach) {
        const position = record.entity.getPosition();
        refreshClip(position.x, position.z);
        return;
      }
      reach = next;
      fill.setLocalScale(reach, 1, reach);
      if (!clipped) updateRim(radialPath(32, reach, half));
      wall.setLocalScale(reach, TELEGRAPH_WALL_HEIGHT, reach);
      refreshAnchors();
      const position = record.entity.getPosition();
      refreshClip(position.x, position.z);
    };

    return {
      destroy: () => ctx.disposeTelegraph(record),
      setCenter: (nextX, nextZ) => {
        record.entity.setPosition(
          nextX,
          record.entity.getPosition().y,
          nextZ
        );
        refreshAnchors();
        refreshClip(nextX, nextZ);
      },
      setDirection: (nextDirX, nextDirZ) => {
        const length = Math.hypot(nextDirX, nextDirZ);
        if (length < 0.0001) return;
        currentDirX = nextDirX / length;
        currentDirZ = nextDirZ / length;
        const nextYaw = Math.atan2(currentDirX, currentDirZ);
        record.entity.setEulerAngles(0, nextYaw / DEG, 0);
        refreshAnchors();
        const position = record.entity.getPosition();
        refreshClip(position.x, position.z);
      },
      setReach: applyReach
    };
}

/**
   * Carril de un haz en el suelo. Los raíles muestran el ancho real de impacto
   * desde el primer frame del `windup`. Una línea transversal avanza hasta
   * el extremo y al disparar solo permanece el contorno del carril.
   */
export function spawnBeamLane(ctx: FxRuntime, x1: number,
    z1: number,
    x2: number,
    z2: number,
    halfWidth: number,
    color: readonly [number, number, number],
    windup: number,
    style: BeamStyle,
    owner?: TelegraphOwner): TelegraphHandle {
const dx = x2 - x1;
    const dz = z2 - z1;
    let length = Math.max(0.1, Math.hypot(dx, dz));
    const width = Math.max(0.12, halfWidth * 2);
    const beamDuration = ctx.beamDurations[style] ?? 0.5;
    const total = Math.max(0.05, windup) + beamDuration;

    const root = new pc.Entity('beam-lane');
    // Mismo plano que la marca de área para no pelearse con el terreno.
    root.setPosition(x1, 0.07, z1);
    root.setEulerAngles(0, Math.atan2(dx, dz) / DEG, 0);
    ctx.app.root.addChild(root);

    const guide = guideStyle(ctx, color, windup, total);
    const { rim: railMaterial, fill: fillMaterial, sweep: sweepMaterial, wall: wallMaterial, materials } = guide;
    for (const material of [fillMaterial, sweepMaterial]) {
      material.cull = pc.CULLFACE_BACK;
      material.update();
    }

    // El carril completo se ve desde el inicio. Solo se mueve el frente de carga.
    const fill = ctx.createEntity(ctx.boxMesh, [fillMaterial], root);
    fill.setLocalScale(width, 0.01, length);
    fill.setLocalPosition(0, 0.002, length / 2);
    const sweep = ctx.createEntity(ctx.boxMesh, [sweepMaterial], root);
    sweep.setLocalScale(width, 0.012, 0.045);

    const lane = () => [[-width / 2, 0], [-width / 2, length],
      [width / 2, length], [width / 2, 0]] as const;
    const updateRim = createTelegraphRim(ctx, root, railMaterial, lane(), false);

    // Paredes verticales en los dos costados y en el extremo del carril. La
    // forma es una U abierta por el lado del lanzador para no taparlo.
    const wall = ctx.createEntity(
      ctx.cachedMesh('telegraph-wall-beam', () => {
        const points: Array<readonly [number, number]> = [
          [-0.5, 0],
          [-0.5, 1],
          [0.5, 1],
          [0.5, 0]
        ];
        return createWallMesh(ctx.device, points, false);
      }),
      [wallMaterial],
      root,
      TELEGRAPH_WALL_DRAW_ORDER,
      TELEGRAPH_WALL_DRAW_BUCKET
    );
    wall.setLocalScale(width, TELEGRAPH_WALL_HEIGHT, length);

    const anchorsFor = (
      ax1: number,
      az1: number,
      ax2: number,
      az2: number
    ): FxAnchors => {
      const adx = ax2 - ax1;
      const adz = az2 - az1;
      const span = Math.max(0.1, Math.hypot(adx, adz));
      const perpX = -adz / span;
      const perpZ = adx / span;
      const midX = (ax1 + ax2) / 2;
      const midZ = (az1 + az2) / 2;
      return [
        [ax1, az1],
        [midX + perpX * halfWidth, midZ + perpZ * halfWidth],
        [midX, midZ],
        [midX - perpX * halfWidth, midZ - perpZ * halfWidth],
        [ax2, az2]
      ];
    };
    const anchors = anchorsFor(x1, z1, x2, z2);

    const record: GroundTelegraph = {
      entity: root,
      materials,
      elapsed: 0,
      duration: total,
      active: true,
      anchors,
      owner,
      update: (_progress, elapsed) => {
        const progress = guide.update(elapsed);
        sweep.setLocalPosition(0, 0.009, length * progress);
      }
    };

    ctx.applyVisibility(root, anchors, false, owner);
    ctx.telegraphs.add(record);
    return {
      destroy: () => ctx.disposeTelegraph(record),
      setSegment: (
        nextX1: number,
        nextZ1: number,
        nextX2: number,
        nextZ2: number
      ) => {
        const nextDx = nextX2 - nextX1;
        const nextDz = nextZ2 - nextZ1;
        const nextLength = Math.max(0.1, Math.hypot(nextDx, nextDz));
        if (length !== nextLength) {
          length = nextLength;
          updateRim(lane());
        }
        root.setPosition(nextX1, 0.07, nextZ1);
        root.setEulerAngles(0, Math.atan2(nextDx, nextDz) / DEG, 0);
        fill.setLocalScale(width, 0.01, length);
        fill.setLocalPosition(0, 0.002, length / 2);
        wall.setLocalScale(width, TELEGRAPH_WALL_HEIGHT, length);
        record.anchors = anchorsFor(nextX1, nextZ1, nextX2, nextZ2);
      }
    };
}
