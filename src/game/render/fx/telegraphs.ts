import type { FxRuntime } from './fxRuntime';
import * as pc from 'playcanvas';
import type { BeamStyle } from '../../abilities';
import { aoeCircleLosRadii, aoeConeLosRadii, aoeSightColliders, changedAoeSight } from '../../aoeGeometry';
import { DEG } from '../../config';
import type { Collider } from '../../core/world';
import type { AoeSightSource, TelegraphHandle, TelegraphOwner } from '../../core/ports/fx';
import type { FxAnchors, GroundTelegraph } from './fxGeometry';
import { TELEGRAPH_WALL_DRAW_BUCKET, TELEGRAPH_WALL_DRAW_ORDER, TELEGRAPH_WALL_HEIGHT, TELEGRAPH_WALL_OPACITY, areaAnchors, coneAnchors, createArcBandMesh, createArcMesh, createWallMesh } from './fxGeometry';
import { createDynamicCircleMesh, createDynamicFanMesh, createDynamicWallMesh } from './fxDynamicShapes';
import { AOE_CLIP_SEGMENTS, aoeClipRefreshDue } from './aoeClip';

/**
   * Marca de área para las habilidades con retardo. El aro del borde (color
   * del equipo) es la parte persistente: se mantiene desde el inicio de la
   * preparación hasta que termina el efecto o se cancela el lanzamiento. El
   * relleno, el disco de carga y el destello final solo acompañan al `windup`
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

    const ringMaterial = ctx.createMaterial(color, 0.5);
    const hot: [number, number, number] = [
      Math.round(color[0] + (255 - color[0]) * 0.62),
      Math.round(color[1] + (255 - color[1]) * 0.62),
      Math.round(color[2] + (255 - color[2]) * 0.62)
    ];
    const dashMaterial = ctx.createMaterial(hot, 0.85);
    const fillMaterial = ctx.createMaterial(color, 0.08);
    const sweepMaterial = ctx.createMaterial(hot, 0.4);
    const wallMaterial = ctx.createTelegraphWallMaterial(color);
    const materials = [
      ringMaterial,
      dashMaterial,
      fillMaterial,
      sweepMaterial,
      wallMaterial
    ];

    const ring = ctx.createEntity(ctx.telegraphRingMesh, [ringMaterial], root);
    ring.setLocalScale(radius * 2, 1, radius * 2);

    const dash = ctx.createEntity(ctx.dashRingMesh, [dashMaterial], root);
    dash.setLocalScale(radius * 2, 1, radius * 2);

    const fill = ctx.createEntity(ctx.discMesh, [fillMaterial], root);
    fill.setLocalScale(radius * 2, 1, radius * 2);

    const sweep = ctx.createEntity(ctx.discMesh, [sweepMaterial], root);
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
    let clipBand: pc.Entity | null = null;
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
      const disc = createDynamicCircleMesh(ctx.device, clipSegments);
      const band = createDynamicCircleMesh(ctx.device, clipSegments);
      const wallMesh = createDynamicWallMesh(ctx.device, clipSegments);
      clipFill = ctx.createEntity(disc.mesh, [fillMaterial], root);
      clipFill.setLocalPosition(0, 0.002, 0);
      clipSweep = ctx.createEntity(disc.mesh, [sweepMaterial], root);
      clipSweep.setLocalPosition(0, 0.004, 0);
      clipBand = ctx.createEntity(band.mesh, [ringMaterial], root);
      clipBand.setLocalPosition(0, 0.006, 0);
      clipWall = ctx.createEntity(
        wallMesh.mesh,
        [wallMaterial],
        root,
        TELEGRAPH_WALL_DRAW_ORDER,
        TELEGRAPH_WALL_DRAW_BUCKET
      );
      root.on('destroy', () => {
        disc.mesh.destroy();
        band.mesh.destroy();
        wallMesh.mesh.destroy();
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
        band.setRadii(clipRadii, 0.95);
        wallMesh.setPoints(clipPoints);
        ring.enabled = !clipped;
        dash.enabled = !clipped;
        fill.enabled = !clipped;
        sweep.enabled = !clipped;
        if (clipFill) clipFill.enabled = clipped;
        if (clipSweep) clipSweep.enabled = clipped;
        if (clipBand) clipBand.enabled = clipped;
        if (clipWall) clipWall.enabled = clipped;
      };
      refreshClip(x, z, true);
    }

    const charge = Math.max(0, duration);
    const effect = Math.max(0, effectDuration);
    const total = Math.max(0.05, charge + effect);

    const record: GroundTelegraph = {
      entity: root,
      materials,
      elapsed: 0,
      duration: total,
      active: true,
      anchors: areaAnchors(x, z, radius),
      owner,
      update: (_progress, elapsed) => {
        const pulse = 0.5 + Math.sin(elapsed * 14) * 0.18;
        // El aro se apaga en el último tramo del efecto, a la vez que el
        // residuo visual del área, para que no desaparezca de golpe.
        const fade = Math.max(0, Math.min(1, (total - elapsed) / 0.3));
        ringMaterial.opacity = (0.3 + pulse * 0.35) * fade;
        dashMaterial.opacity = (0.55 + pulse * 0.35) * fade;
        wallMaterial.opacity = TELEGRAPH_WALL_OPACITY * fade;
        wall.enabled = !clipped && fade > 0.001;
        if (clipWall) clipWall.enabled = clipped && fade > 0.001;
        dash.setLocalEulerAngles(0, -elapsed * 32, 0);

        const chargeProgress =
          charge > 0 ? Math.min(1, elapsed / charge) : 1;
        if (charge > 0 && elapsed < charge) {
          fillMaterial.opacity = (0.06 + pulse * 0.05) * fade;
          // Durante la preparación el disco crece hasta el radio real. Con el
          // recorte LOS la malla ya tiene la forma correcta y solo se escala
          // desde el centro.
          const sweepScale = Math.max(0.01, radius * 2 * chargeProgress);
          sweep.setLocalScale(sweepScale, 1, sweepScale);
          clipSweep?.setLocalScale(chargeProgress, 1, chargeProgress);
          sweepMaterial.opacity = 0.34 * (1 - chargeProgress * 0.55);

          // Destello final: avisa del impacto inminente.
          if (chargeProgress > 0.82) {
            const flash = (chargeProgress - 0.82) / 0.18;
            ringMaterial.opacity += flash * 0.45 * fade;
            dashMaterial.opacity += flash * 0.35 * fade;
            sweepMaterial.opacity += flash * 0.3;
          }
        } else {
          // Ya impactó: el aro queda solo como límite del área mientras dura
          // el efecto, sin relleno de carga ni destello. El efecto del área
          // (por ejemplo, el charco de Bomba Lodo) rellena el interior, así
          // que este disco no debe sumarse encima.
          fillMaterial.opacity = 0;
          sweep.setLocalScale(0.01, 1, 0.01);
          clipSweep?.setLocalScale(0.01, 1, 0.01);
          sweepMaterial.opacity = 0;
        }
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
        radius = Math.max(0.1, nextRadius);
        ring.setLocalScale(radius * 2, 1, radius * 2);
        dash.setLocalScale(radius * 2, 1, radius * 2);
        fill.setLocalScale(radius * 2, 1, radius * 2);
        wall.setLocalScale(radius, TELEGRAPH_WALL_HEIGHT, radius);
        const position = record.entity.getPosition();
        record.anchors = areaAnchors(position.x, position.z, radius);
        refreshClip(position.x, position.z);
      },
      setColor: (nextColor) => {
        const nextHot: [number, number, number] = [
          Math.round(nextColor[0] + (255 - nextColor[0]) * 0.62),
          Math.round(nextColor[1] + (255 - nextColor[1]) * 0.62),
          Math.round(nextColor[2] + (255 - nextColor[2]) * 0.62)
        ];
        ctx.setMaterialColor(ringMaterial, nextColor);
        ctx.setMaterialColor(dashMaterial, nextHot);
        ctx.setMaterialColor(fillMaterial, nextColor);
        ctx.setMaterialColor(sweepMaterial, nextHot);
        ctx.setMaterialColor(wallMaterial, nextColor);
      }
    };
}

/**
   * Marca de área en forma de cono. Funciona como la circular: el borde del
   * equipo se ve desde el inicio de la preparación y un relleno crece hasta el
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

    const hot: [number, number, number] = [
      Math.round(color[0] + (255 - color[0]) * 0.62),
      Math.round(color[1] + (255 - color[1]) * 0.62),
      Math.round(color[2] + (255 - color[2]) * 0.62)
    ];
    const bandMaterial = ctx.createMaterial(color, 0.5);
    const edgeMaterial = ctx.createMaterial(hot, 0.85);
    const fillMaterial = ctx.createMaterial(color, 0.08);
    const sweepMaterial = ctx.createMaterial(hot, 0.4);
    const wallMaterial = ctx.createTelegraphWallMaterial(color);
    const materials = [
      bandMaterial,
      edgeMaterial,
      fillMaterial,
      sweepMaterial,
      wallMaterial
    ];

    const angleKey = Math.round(halfAngleDeg * 10);
    const wedgeMesh = ctx.cachedMesh(`aoe-cone-fill-${angleKey}`, () =>
      createArcMesh(ctx.device, 1, half, 32)
    );
    const bandMesh = ctx.cachedMesh(`aoe-cone-band-${angleKey}`, () =>
      createArcBandMesh(ctx.device, 0.955, 1, half, 32).mesh
    );

    const fill = ctx.createEntity(wedgeMesh, [fillMaterial], root);
    fill.setLocalPosition(0, 0.002, 0);
    fill.setLocalScale(reach, 1, reach);

    const band = ctx.createEntity(bandMesh, [bandMaterial], root);
    band.setLocalPosition(0, 0.006, 0);
    band.setLocalScale(reach, 1, reach);

    const sweep = ctx.createEntity(wedgeMesh, [sweepMaterial], root);
    sweep.setLocalPosition(0, 0.004, 0);
    sweep.setLocalScale(0.01, 1, 0.01);

    // Raíles laterales: marcan las dos aristas del cono desde el primer frame.
    // Con recorte LOS cada raíl se acorta hasta el primer obstáculo de su
    // arista, igual que el borde del abanico.
    const setRail = (
      rail: { entity: pc.Entity; angle: number },
      railReach: number
    ): void => {
      rail.entity.setLocalScale(0.035, 0.012, railReach);
      rail.entity.setLocalPosition(
        Math.sin(rail.angle) * railReach * 0.5,
        0.008,
        Math.cos(rail.angle) * railReach * 0.5
      );
    };
    const rails: Array<{ entity: pc.Entity; angle: number }> = [];
    for (const side of [-1, 1]) {
      const angle = side * half;
      const rail = ctx.createEntity(ctx.boxMesh, [edgeMaterial], root);
      rail.setLocalEulerAngles(0, angle / DEG, 0);
      const railRecord = { entity: rail, angle };
      setRail(railRecord, reach);
      rails.push(railRecord);
    }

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
    let clipBand: pc.Entity | null = null;
    let clipWall: pc.Entity | null = null;
    let cacheX = Number.NaN;
    let cacheZ = Number.NaN;
    let cacheReach = Number.NaN;
    let cacheDirX = Number.NaN;
    let cacheDirZ = Number.NaN;
    let lastClipRefresh = -Infinity;
    let refreshClip = (_nextX: number, _nextZ: number, _force = false): void => {};
    if (canClip) {
      const disc = createDynamicFanMesh(ctx.device, clipSegments, half);
      const bandFan = createDynamicFanMesh(ctx.device, clipSegments, half);
      const wallMesh = createDynamicWallMesh(ctx.device, clipSegments + 2);
      clipFill = ctx.createEntity(disc.mesh, [fillMaterial], root);
      clipFill.setLocalPosition(0, 0.002, 0);
      clipSweep = ctx.createEntity(disc.mesh, [sweepMaterial], root);
      clipSweep.setLocalPosition(0, 0.004, 0);
      clipBand = ctx.createEntity(bandFan.mesh, [bandMaterial], root);
      clipBand.setLocalPosition(0, 0.006, 0);
      clipWall = ctx.createEntity(
        wallMesh.mesh,
        [wallMaterial],
        root,
        TELEGRAPH_WALL_DRAW_ORDER,
        TELEGRAPH_WALL_DRAW_BUCKET
      );
      root.on('destroy', () => {
        disc.mesh.destroy();
        bandFan.mesh.destroy();
        wallMesh.mesh.destroy();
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
        bandFan.setRadii(clipRadii, 0.955);
        wallMesh.setPoints(wallPoints);
        setRail(rails[0], clipped ? clipRadii[0] : reach);
        setRail(rails[1], clipped ? clipRadii[clipSegments] : reach);
        fill.enabled = !clipped;
        band.enabled = !clipped;
        sweep.enabled = !clipped;
        if (clipFill) clipFill.enabled = clipped;
        if (clipSweep) clipSweep.enabled = clipped;
        if (clipBand) clipBand.enabled = clipped;
        if (clipWall) clipWall.enabled = clipped;
      };
      refreshClip(x, z, true);
    }

    const charge = Math.max(0, duration);
    const effect = Math.max(0, effectDuration);
    const total = Math.max(0.05, charge + effect);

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
        const pulse = 0.5 + Math.sin(elapsed * 14) * 0.18;
        const fade = Math.max(0, Math.min(1, (total - elapsed) / 0.3));
        bandMaterial.opacity = (0.3 + pulse * 0.35) * fade;
        edgeMaterial.opacity = (0.55 + pulse * 0.35) * fade;
        wallMaterial.opacity = TELEGRAPH_WALL_OPACITY * fade;
        wall.enabled = !clipped && fade > 0.001;
        if (clipWall) clipWall.enabled = clipped && fade > 0.001;

        const chargeProgress = charge > 0 ? Math.min(1, elapsed / charge) : 1;
        if (charge > 0 && elapsed < charge) {
          fillMaterial.opacity = (0.06 + pulse * 0.05) * fade;
          // El relleno crece desde el vértice hasta el borde, igual que el
          // disco de la marca circular.
          const sweepLength = Math.max(0.01, reach * chargeProgress);
          sweep.setLocalScale(sweepLength, 1, sweepLength);
          clipSweep?.setLocalScale(
            Math.max(0.01, chargeProgress),
            1,
            Math.max(0.01, chargeProgress)
          );
          sweepMaterial.opacity = 0.34 * (1 - chargeProgress * 0.55);

          if (chargeProgress > 0.82) {
            const flash = (chargeProgress - 0.82) / 0.18;
            bandMaterial.opacity += flash * 0.45 * fade;
            edgeMaterial.opacity += flash * 0.35 * fade;
            sweepMaterial.opacity += flash * 0.3;
          }
        } else {
          // Ya impactó: queda solo el contorno. El relleno propio del efecto
          // ocupa el abanico y no debe sumarse con este.
          fillMaterial.opacity = 0;
          sweep.setLocalScale(0.01, 1, 0.01);
          clipSweep?.setLocalScale(0.01, 1, 0.01);
          sweepMaterial.opacity = 0;
        }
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
      reach = Math.max(0.1, nextReach);
      fill.setLocalScale(reach, 1, reach);
      band.setLocalScale(reach, 1, reach);
      for (const rail of rails) setRail(rail, reach);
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
   * desde el primer frame del `windup`; el relleno crece desde el lanzador y se
   * completa al disparar. Después permanece encendido hasta que termina el
   * efecto visual del haz, de modo que el aviso y el golpe se solapan.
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

    const hot: [number, number, number] = [
      Math.round(color[0] + (255 - color[0]) * 0.62),
      Math.round(color[1] + (255 - color[1]) * 0.62),
      Math.round(color[2] + (255 - color[2]) * 0.62)
    ];
    const fillMaterial = ctx.createMaterial(color, 0.08);
    const railMaterial = ctx.createMaterial(color, 0.45);
    const edgeMaterial = ctx.createMaterial(hot, 0.8);
    const wallMaterial = ctx.createTelegraphWallMaterial(color);
    const materials = [fillMaterial, railMaterial, edgeMaterial, wallMaterial];

    // Relleno que avanza desde el lanzador: marca el carril y su dirección.
    const fill = ctx.createEntity(ctx.boxMesh, [fillMaterial], root);
    fill.setLocalScale(width, 0.01, 0.01);
    fill.setLocalPosition(0, 0.002, 0.005);

    // Raíles completos desde el primer frame: el rival ve el ancho real.
    const railWidth = Math.max(0.04, width * 0.06);
    const railOffset = Math.max(0, width / 2 - railWidth / 2);
    const rails: Array<{ entity: pc.Entity; side: number }> = [];
    for (const side of [-1, 1]) {
      const rail = ctx.createEntity(ctx.boxMesh, [railMaterial], root);
      rail.setLocalScale(railWidth, 0.012, length);
      rail.setLocalPosition(side * railOffset, 0.006, length / 2);
      rails.push({ entity: rail, side });
    }

    // Remate del extremo para leer hasta dónde llega el haz.
    const cap = ctx.createEntity(ctx.boxMesh, [edgeMaterial], root);
    cap.setLocalScale(width, 0.014, Math.max(0.05, railWidth * 1.4));
    cap.setLocalPosition(0, 0.008, length);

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
        const firing = elapsed >= windup;
        const sinceFire = firing ? elapsed - windup : 0;
        const charge = Math.min(1, elapsed / Math.max(0.001, windup));
        const visibleLength = Math.max(0.02, length * (firing ? 1 : charge));
        fill.setLocalScale(width, 0.01, visibleLength);
        fill.setLocalPosition(0, 0.002, visibleLength / 2);

        const pulse = 0.5 + Math.sin(elapsed * 14) * 0.2;
        // Destello al disparar y permanencia hasta el final del haz.
        const flash = firing ? Math.max(0, 1 - sinceFire / 0.14) : 0;
        const fadeStart = beamDuration * 0.5;
        const fade = firing
          ? 1 -
            Math.max(
              0,
              Math.min(1, (sinceFire - fadeStart) / (beamDuration - fadeStart))
            )
          : 1;
        fillMaterial.opacity =
          (firing ? 0.2 + flash * 0.18 : 0.06 + charge * 0.1) * fade;
        railMaterial.opacity = (0.35 + pulse * 0.2 + flash * 0.4) * fade;
        edgeMaterial.opacity = (0.6 + pulse * 0.22 + flash * 0.4) * fade;
        wallMaterial.opacity = TELEGRAPH_WALL_OPACITY * fade;
        wall.enabled = fade > 0.001;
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
        length = Math.max(0.1, Math.hypot(nextDx, nextDz));
        root.setPosition(nextX1, 0.07, nextZ1);
        root.setEulerAngles(0, Math.atan2(nextDx, nextDz) / DEG, 0);
        for (const rail of rails) {
          rail.entity.setLocalScale(railWidth, 0.012, length);
          rail.entity.setLocalPosition(
            rail.side * railOffset,
            0.006,
            length / 2
          );
        }
        cap.setLocalPosition(0, 0.008, length);
        wall.setLocalScale(width, TELEGRAPH_WALL_HEIGHT, length);
        record.anchors = anchorsFor(nextX1, nextZ1, nextX2, nextZ2);
      }
    };
}
