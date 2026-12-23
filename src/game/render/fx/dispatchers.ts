import type { FxRuntime } from './fxRuntime';
import { spawnAreaFlow, spawnBeamFlow } from './elementalFlow';
import { attachProjectileTrail } from './projectileTrails';
import * as pc from 'playcanvas';
import { AOE_CONE_FACTORIES, AOE_FACTORIES, BEAM_FACTORIES, IMPACT_FACTORIES, PROJECTILE_FACTORIES } from './factories';
import type { AoeStyle, BeamStyle, ImpactStyle, ProjectileStyle } from '../../abilities';
import type { Collider } from '../../core/world';
import { aoeCircleLosRadii, aoeConeLosRadii, aoeSightColliders, changedAoeSight } from '../../aoeGeometry';
import {
  AOE_CLIP_SEGMENTS,
  aoeClipRefreshDue,
  aoeClipStaggerOffset,
  AOE_CLIP_TEST,
  type AoeClipResources
} from './aoeClip';
import { CONFIG, DEG } from '../../config';
import { attachProjectileHitbox } from '../../hitboxDebug';
import type { AoeFxHandle, AoeSightSource, EffectHandle } from '../../core/ports/fx';
import type { ActiveEffect, FxAnchors, ProjectileVisual } from './fxGeometry';
import { areaAnchors, coneAnchors } from './fxGeometry';
import { acquireDynamicFanMesh, acquireDynamicWallMesh, releaseDynamicFanMesh, releaseDynamicWallMesh } from './fxDynamicShapes';

/** Recoge los mesh instances de una entidad y sus hijos. */
function collectMeshInstances(
  entity: pc.Entity,
  out: pc.MeshInstance[]
): void {
  const render = entity.render;
  if (render) out.push(...render.meshInstances);
  for (const child of entity.children) {
    collectMeshInstances(child as pc.Entity, out);
  }
}

/** Cuerpo y estela comparten orientación, visibilidad y vida útil. */
export function spawnProjectile(ctx: FxRuntime, x: number,
    z: number,
    color: readonly [number, number, number],
    radius: number,
    style: ProjectileStyle,
    dirX: number,
    dirZ: number): EffectHandle {
const factory =
      PROJECTILE_FACTORIES[style] ?? PROJECTILE_FACTORIES.orb;
    // Las fábricas registran su `ProjectileVisual`; se compara el conjunto para
    // recuperar el nodo recién creado sin cambiar la firma de cada una.
    const known = new Set(ctx.projectiles);
    const handle = factory(ctx, x, z, color, radius, dirX, dirZ);
    let visual: ProjectileVisual | undefined;
    for (const candidate of ctx.projectiles) {
      if (!known.has(candidate)) {
        visual = candidate;
        break;
      }
    }
    if (!visual) return handle;
    const root = visual.entity;
    let heading = Math.atan2(dirX, dirZ);
    root.setEulerAngles(0, heading / DEG, 0);
    const trail = attachProjectileTrail(ctx, root, PROJECTILE_FACTORIES[style] ? style : 'orb', color, radius);
    let step = 0;
    const update = handle.update;
    handle.update = dt => {
      update(dt);
      trail(dt, step);
      step = 0;
    };

    if (CONFIG.debug.showHitboxes) {
      const cleanup = attachProjectileHitbox(ctx.app, visual.entity, radius);
      const destroy = handle.destroy;
      let disposed = false;
      handle.destroy = () => {
        if (!disposed) {
          disposed = true;
          cleanup();
        }
        destroy();
      };
    }

    ctx.applyVisibility(visual.entity, [[x, z]], true);

    // Capas recalculadas en cada paso: así el proyectil se oculta en cuanto un
    // separador corta la línea de visión, sin esperar a recorrer 0,4 u. La
    // ocultación por terreno (hierba alta) sí se ignora a propósito.
    const setPosition = handle.setPosition;
    handle.setPosition = (nextX, nextZ) => {
      const position = root.getPosition();
      const dx = nextX - position.x;
      const dz = nextZ - position.z;
      const delta = Math.hypot(dx, dz);
      if (delta > 0.00001) {
        step += delta;
        const yaw = Math.atan2(dx, dz);
        if (Math.abs(yaw - heading) > 0.001) {
          heading = yaw;
          root.setEulerAngles(0, yaw / DEG, 0);
        }
      }
      setPosition(nextX, nextZ);
      ctx.applyVisibility(visual.entity, [[nextX, nextZ]], true);
    };
    return handle;
}

/** Elige la fábrica de impacto según el estilo de la habilidad. */
export function spawnImpact(ctx: FxRuntime, x: number,
    z: number,
    color: readonly [number, number, number],
    effectiveness: number,
    style: ImpactStyle = 'hit'): void {
const effect = IMPACT_FACTORIES[style] ?? IMPACT_FACTORIES.hit;
    ctx.withAnchors([[x, z]] as FxAnchors, () =>
      effect(ctx, x, z, color, effectiveness)
    );
}

/**
   * Haz instantáneo: dos rayos zigzagueantes que giran en sentidos opuestos,
   * cruzándose mientras el haz se extiende desde el lanzador hacia delante.
   */
export function spawnBeam(ctx: FxRuntime, x1: number,
    z1: number,
    x2: number,
    z2: number,
    color: readonly [number, number, number],
    width: number,
    style: BeamStyle = 'electric'): void {
const factory = BEAM_FACTORIES[style] ?? BEAM_FACTORIES.electric;
    // Origen y destino: el haz se ve si cualquiera de los dos extremos (o su
    // punto medio) cae dentro de la visión del observador.
    ctx.withAnchors(
      [
        [x1, z1],
        [(x1 + x2) / 2, (z1 + z2) / 2],
        [x2, z2]
      ],
      () => {
        factory(ctx, x1, z1, x2, z2, color, width);
        spawnBeamFlow(ctx, x1, z1, x2 - x1, z2 - z1, color, width,
          BEAM_FACTORIES[style] ? style : 'electric');
      }
    );
}

/** Anillo de área en el suelo, centrado delante del lanzador. */
export function spawnAoe(ctx: FxRuntime, x: number,
    z: number,
    radius: number,
    color: readonly [number, number, number],
    style: AoeStyle = 'ring',
    duration = 0.65,
    colliders?: readonly Collider[]): AoeFxHandle {
const life = Math.max(0.2, duration);
    const factory = AOE_FACTORIES[style] ?? AOE_FACTORIES.ring;
    // Las fábricas crean una o varias entidades en coordenadas de mundo. Se
    // recuerdan para poder desplazar el conjunto cuando el área se mueva sin
    // reiniciar sus animaciones.
    const firstEffect = ctx.effects.length;
    ctx.withAnchors(areaAnchors(x, z, radius), () => {
      factory(ctx, x, z, radius, color, life);
      // Estos estilos ya dibujan su propio frente de expansión.
      if (style !== 'water' && style !== 'fire' && style !== 'heat' && style !== 'air') {
        spawnAreaFlow(ctx, x, z, radius, color, AOE_FACTORIES[style] ? style : 'ring', life);
      }
    });
    const created = ctx.effects.slice(firstEffect);
    const bases = created.map((effect) => {
      const position = effect.entity.getPosition();
      return { effect, x: position.x, z: position.z };
    });

    // Recorte LOS del VFX: un polígono invisible escribe el esténcil y los mesh
    // instances del efecto solo se dibujan donde cae dentro. El esténcil se
    // limpia por cámara (CameraRig), igual que el de la niebla.
    let maskEntity: pc.Entity | null = null;
    let maskMesh: AoeClipResources['circle'] | null = null;
    let maskFx: { destroy(): void } | null = null;
    let clipInstances: pc.MeshInstance[] = [];
    let clipActive = false;
    let applyClipActive = (_active: boolean): void => {};
    let lastMaskRefresh = -Infinity;
    let refreshMask = (
      _nextX: number,
      _nextZ: number,
      _force = false
    ): void => {};
    // Las barreras pueden aparecer después del lanzamiento: el conjunto se
    // reemplaza en caliente y la máscara se regenera sin recrear el efecto.
    let currentColliders: readonly Collider[] = colliders ?? [];
    let currentX = x;
    let currentZ = z;
    // Durante la precarga las máscaras se dibujan en la capa de warmup, igual
    // que el resto de efectos: así se compilan también los pipelines con
    // esténcil (WebGPU los incluye en la clave del pipeline).
    const maskLayer = ctx.warmupLayer ?? ctx.aoeClipLayerId;
    const canClip =
      colliders !== undefined &&
      ctx.device.supportsStencil &&
      maskLayer !== null;
    if (canClip) {
      const clipSegments = AOE_CLIP_SEGMENTS;
      // Material y mallas se reciclan entre casteos: solo cambia la geometría
      // del recorte, que se reescribe sobre los mismos buffers.
      const clipResources = ctx.acquireAoeClip();
      const { radii: clipRadii, points: clipPoints } = clipResources;
      const clipHeight = 12;
      maskMesh = clipResources.circle;
      const maskWall = clipResources.wall;
      const maskMaterial = ctx.aoeClipMaterial();
      const mask = new pc.Entity('aoe-clip-mask');
      mask.setPosition(x, 0, z);
      const wall = ctx.createEntity(maskWall.mesh, [maskMaterial], mask);
      wall.setLocalScale(1, clipHeight, 1);
      const top = ctx.createEntity(maskMesh.mesh, [maskMaterial], mask);
      top.setLocalPosition(0, clipHeight, 0);
      ctx.app.root.addChild(mask);
      maskEntity = mask;
      // La máscara solo se dibuja cuando algún rayo queda recortado. En campo
      // abierto el área se pinta con los materiales normales, sin esténcil.
      mask.enabled = false;
      for (const instance of mask.render?.meshInstances ?? []) {
        instance.drawOrder = -1000;
      }
      for (const child of [wall, top]) {
        const instance = child.render?.meshInstances[0];
        if (instance) instance.drawOrder = -1000;
      }
      for (const effect of created) {
        collectMeshInstances(effect.entity, clipInstances);
      }
      applyClipActive = (active: boolean): void => {
        if (clipActive === active) return;
        clipActive = active;
        if (maskEntity) maskEntity.enabled = active;
        const stencil = active ? AOE_CLIP_TEST : null;
        for (const effect of created) effect.stencilTest = stencil ?? undefined;
        for (const instance of clipInstances) {
          instance.stencilFront = stencil;
          instance.stencilBack = stencil;
        }
      };
      maskFx = ctx.withAnchors(areaAnchors(x, z, radius), () =>
        ctx.addEffect(
          mask,
          [maskMaterial],
          life,
          () => {},
          undefined,
          maskLayer ?? undefined
        )
      );
      mask.once('destroy', () => {
        // La entidad ya destruyó sus MeshInstance; el pool conserva la malla y
        // la reutiliza en el siguiente casteo. Las referencias se anulan para
        // que un `setCenter` tardío no escriba sobre una máscara ya reciclada.
        maskEntity = null;
        maskMesh = null;
        maskFx = null;
        clipInstances = [];
        ctx.releaseAoeClip(clipResources);
      });
      refreshMask = (nextX, nextZ, force = false) => {
        if (!maskEntity || !maskMesh) return;
        // La máscara acompaña al área en cada frame: mover la entidad solo
        // cambia su transform. La silueta LOS (raycasts + subida de mallas) se
        // recalcula a `AOE_CLIP_REFRESH_MS`, que es lo caro cuando hay varias
        // áreas móviles vivas.
        maskEntity.setPosition(nextX, 0, nextZ);
        const now = performance.now();
        if (!aoeClipRefreshDue(now, lastMaskRefresh, force)) return;
        lastMaskRefresh = now;
        const clipped = aoeCircleLosRadii(
          nextX,
          nextZ,
          radius,
          currentColliders,
          clipSegments,
          clipRadii
        );
        applyClipActive(clipped);
        // Sin recorte no hace falta reescribir la geometría de una máscara que
        // ni siquiera se dibuja; se hará en cuanto el área vuelva a cortarse.
        if (!clipped) return;
        for (let index = 0; index < clipSegments; index++) {
          const angle = (index / clipSegments) * Math.PI * 2;
          const safe = clipRadii[index];
          const point = clipPoints[index];
          point[0] = Math.sin(angle) * safe;
          point[1] = Math.cos(angle) * safe;
        }
        maskMesh.setRadii(clipRadii, 0);
        maskWall.setPoints(clipPoints);
      };
      refreshMask(x, z, true);
      // Reparte los refrescos de un patrón de varios círculos para que no
      // recalculen todos en el mismo frame.
      lastMaskRefresh = performance.now() + aoeClipStaggerOffset();
    }

    return {
      setCenter: (nextX, nextZ) => {
        const dx = nextX - x;
        const dz = nextZ - z;
        for (const base of bases) {
          const position = base.effect.entity.getPosition();
          base.effect.entity.setPosition(base.x + dx, position.y, base.z + dz);
          // La visibilidad se decide por las anclas del área: si el centro se
          // mueve a otra vista, el efecto debe aparecer ahí.
          base.effect.anchors = areaAnchors(nextX, nextZ, radius);
        }
        currentX = nextX;
        currentZ = nextZ;
        refreshMask(nextX, nextZ);
      },
      setColliders: (nextColliders) => {
        currentColliders = nextColliders;
        refreshMask(currentX, currentZ, true);
      },
      destroy: () => {
        for (const effect of created) ctx.disposeEffect(effect);
        maskFx?.destroy();
      }
    };
}

/** Altura del prisma de recorte de los conos. */
const AOE_CONE_JET_HEIGHT = 1.2;

/**
 * Aplastamiento vertical del VFX de cono. El aviso de suelo marca una superficie
 * plana: si el chorro mantiene toda su altura, su silueta sobresale del cono al
 * mirarlo en oblicuo. Bajar el volumen mantiene el efecto reconocible y hace
 * que encaje con el área real.
 */
const CONE_VFX_FLATTEN = 0.55;

/**
 * Altura del prisma de recorte de un cono. Se ajusta a la altura real del
 * efecto (el cuerpo del chorro alcanza `radio = alcance · tan(semiángulo)`
 * sobre la boca, ya aplastada por `verticalScale`). Un prisma mucho más alto
 * que el efecto produce falsos positivos al mirar desde detrás: la parte
 * cercana tapa en pantalla a la que quedó detrás del obstáculo.
 */
function coneClipHeight(
  reach: number,
  half: number,
  verticalScale: number
): number {
  return Math.min(
    10,
    Math.max(
      1.4,
      (AOE_CONE_JET_HEIGHT + reach * Math.tan(half)) * verticalScale + 0.6
    )
  );
}

/** Actualizadores de la máscara de esténcil de un cono. */
interface ConeClipMask {
  refresh(
    x: number,
    z: number,
    dirX: number,
    dirZ: number,
    reach: number
  ): void;
  setColliders(colliders: readonly Collider[]): void;
  destroy(): void;
}

/**
 * Aplica el recorte LOS de los círculos a un cono: crea un prisma con forma de
 * abanico (techo + pared) que escribe el esténcil y deja que los mesh instances
 * del efecto solo se dibujen dentro. Devuelve `null` si el dispositivo o los
 * colliders no permiten recortar.
 */
function attachConeClipMask(
  ctx: FxRuntime,
  created: readonly ActiveEffect[],
  x: number,
  z: number,
  dirX: number,
  dirZ: number,
  reach: number,
  half: number,
  life: number,
  colliders: AoeSightSource | undefined,
  verticalScale: number
): ConeClipMask | null {
  const maskLayer = ctx.warmupLayer ?? ctx.aoeClipLayerId;
  const canClip =
    colliders !== undefined &&
    (typeof colliders === 'function' || colliders.length > 0) &&
    created.length > 0 &&
    ctx.device.supportsStencil &&
    maskLayer !== null;
  if (!canClip) return null;

  let currentColliders: readonly Collider[] =
    colliders === undefined ? [] : aoeSightColliders(colliders);
  const segments = AOE_CLIP_SEGMENTS;
  const fan = acquireDynamicFanMesh(ctx.device, segments, half);
  const wallMesh = acquireDynamicWallMesh(ctx.device, segments + 2);
  const radii = new Array<number>(segments + 1);
  const points: Array<[number, number]> = new Array(segments + 2);
  const maskMaterial = ctx.aoeClipMaterial();

  const mask = new pc.Entity('aoe-cone-clip-mask');
  let clipHeight = coneClipHeight(reach, half, verticalScale);
  const wall = ctx.createEntity(wallMesh.mesh, [maskMaterial], mask);
  wall.setLocalScale(1, clipHeight, 1);
  const top = ctx.createEntity(fan.mesh, [maskMaterial], mask);
  top.setLocalPosition(0, clipHeight, 0);
  ctx.app.root.addChild(mask);
  // Solo se dibuja cuando el abanico queda cortado por algún obstáculo.
  mask.enabled = false;
  for (const child of [wall, top]) {
    const instance = child.render?.meshInstances[0];
    if (instance) instance.drawOrder = -1000;
  }

  const instances: pc.MeshInstance[] = [];
  for (const effect of created) {
    collectMeshInstances(effect.entity, instances);
  }
  let clipActive = false;
  const applyClipActive = (active: boolean): void => {
    if (clipActive === active) return;
    clipActive = active;
    mask.enabled = active;
    const stencil = active ? AOE_CLIP_TEST : null;
    for (const effect of created) effect.stencilTest = stencil ?? undefined;
    for (const instance of instances) {
      instance.stencilFront = stencil;
      instance.stencilBack = stencil;
    }
  };

  const maskFx = ctx.withAnchors(
    coneAnchors(x, z, dirX, dirZ, reach, half),
    () =>
      ctx.addEffect(
        mask,
        [maskMaterial],
        life,
        () => pollMask(),
        undefined,
        maskLayer ?? undefined
      )
  );
  mask.once('destroy', () => {
    releaseDynamicFanMesh(ctx.device, fan);
    releaseDynamicWallMesh(ctx.device, wallMesh);
  });

  let lastX = x;
  let lastZ = z;
  let lastDirX = dirX;
  let lastDirZ = dirZ;
  let lastReach = reach;
  let lastMaskRefresh = -Infinity;
  const refresh = (
    nextX: number,
    nextZ: number,
    nextDirX: number,
    nextDirZ: number,
    nextReach: number,
    force = false
  ): void => {
    lastX = nextX;
    lastZ = nextZ;
    lastDirX = nextDirX;
    lastDirZ = nextDirZ;
    lastReach = nextReach;
    mask.setPosition(nextX, 0, nextZ);
    mask.setEulerAngles(0, Math.atan2(nextDirX, nextDirZ) / DEG, 0);
    const nextHeight = coneClipHeight(nextReach, half, verticalScale);
    if (nextHeight !== clipHeight) {
      clipHeight = nextHeight;
      wall.setLocalScale(1, clipHeight, 1);
      top.setLocalPosition(0, clipHeight, 0);
    }
    // Igual que en las áreas circulares: el transform sigue al cono cada frame
    // y la geometría LOS se recalcula a `AOE_CLIP_REFRESH_MS`.
    const now = performance.now();
    if (!aoeClipRefreshDue(now, lastMaskRefresh, force)) return;
    lastMaskRefresh = now;
    const clipped = aoeConeLosRadii(
      nextX,
      nextZ,
      nextDirX,
      nextDirZ,
      half,
      nextReach,
      currentColliders,
      segments,
      radii
    );
    applyClipActive(clipped);
    if (!clipped) return;
    points[0] = [0, 0];
    for (let index = 0; index <= segments; index++) {
      const angle = -half + (2 * half * index) / segments;
      points[index + 1] = [
        Math.sin(angle) * radii[index],
        Math.cos(angle) * radii[index]
      ];
    }
    fan.setRadii(radii, 0);
    wallMesh.setPoints(points);
  };
  // Una barrera móvil cambia la geometría de recorte sin que la máscara reciba
  // `setCenter` ni `setColliders`: se sondea la fuente en cada frame y solo se
  // rehace la malla cuando el conjunto de colliders cambia de verdad.
  const pollMask = (): void => {
    const next = changedAoeSight(colliders, currentColliders);
    if (!next) return;
    currentColliders = next;
    refresh(lastX, lastZ, lastDirX, lastDirZ, lastReach, true);
  };
  refresh(x, z, dirX, dirZ, reach, true);
  lastMaskRefresh = performance.now() + aoeClipStaggerOffset();

  return {
    refresh,
    setColliders: (nextColliders) => {
      currentColliders = nextColliders;
    },
    destroy: () => maskFx.destroy()
  };
}

/**
   * Área con forma de cono: conserva el efecto 3D propio del estilo, colocado
   * en el interior del abanico, mientras el aro/telegraph dibuja la geometría
   * exacta. `x/z` es el vértice, `length` la longitud y `halfAngleDeg` la
   * apertura. Con `colliders` el efecto se recorta por línea de visión con el
   * mismo esténcil que usan las áreas circulares.
   */
export function spawnAoeCone(ctx: FxRuntime, x: number,
    z: number,
    dirX: number,
    dirZ: number,
    length: number,
    halfAngleDeg: number,
    color: readonly [number, number, number],
    style: AoeStyle = 'ring',
    duration = 0.65,
    colliders?: AoeSightSource): AoeFxHandle {
const life = Math.max(0.2, duration);
    const rawLength = Math.hypot(dirX, dirZ);
    const nx = rawLength > 0.0001 ? dirX / rawLength : 0;
    const nz = rawLength > 0.0001 ? dirZ / rawLength : 1;
    const half = Math.max(8, Math.min(89, halfAngleDeg)) * DEG;
    const reach = Math.max(0.1, length);
    const firstEffect = ctx.effects.length;
    // Los estilos con un efecto propio de cono (p. ej. Fuego Sagrado) no usan
    // el disco inscrito: registran su fábrica en `aoeConeFactories`.
    const coneFactory = AOE_CONE_FACTORIES[style];
    let handle: AoeFxHandle;
    if (coneFactory) {
      handle = coneFactory(ctx, x, z, nx, nz, reach, halfAngleDeg, color, life);
    } else {
      // El efecto del estilo se centra en la mitad del cono con un radio que
      // cabe dentro del abanico; la telegrafía sigue marcando el borde real.
      const effectCenterX = x + nx * reach * 0.5;
      const effectCenterZ = z + nz * reach * 0.5;
      // Radio del círculo inscrito en el cono a media longitud: el efecto del
      // estilo se queda dentro del abanico sin tapar la telegrafía.
      const effectRadius = Math.max(
        0.35,
        reach * 0.5 * Math.tan(Math.min(half, Math.PI / 4))
      );
      const anchors = coneAnchors(x, z, nx, nz, reach, half);
      const factory = AOE_FACTORIES[style] ?? AOE_FACTORIES.ring;
      ctx.withAnchors(anchors, () =>
        factory(ctx, effectCenterX, effectCenterZ, effectRadius, color, life)
      );
      const created = ctx.effects.slice(firstEffect);
      const bases = created.map((effect) => {
        const position = effect.entity.getPosition();
        return {
          effect,
          x: position.x,
          z: position.z,
          yaw: effect.entity.getEulerAngles().y * DEG
        };
      });
      let vertexX = x;
      let vertexZ = z;
      let currentDirX = nx;
      let currentDirZ = nz;
      // Coloca el conjunto relativo al vértice actual. `setCenter` mueve y
      // `setDirection` gira; ambas operaciones comparten el mismo cálculo para no
      // desincronizar las posiciones de los efectos con la dirección del cono.
      const place = (): void => {
        const delta = Math.atan2(currentDirX, currentDirZ) - Math.atan2(nx, nz);
        const cos = Math.cos(delta);
        const sin = Math.sin(delta);
        for (const base of bases) {
          const offsetX = base.x - x;
          const offsetZ = base.z - z;
          const position = base.effect.entity.getPosition();
          base.effect.entity.setPosition(
            vertexX + offsetX * cos + offsetZ * sin,
            position.y,
            vertexZ + offsetZ * cos - offsetX * sin
          );
          base.effect.entity.setEulerAngles(0, (base.yaw + delta) / DEG, 0);
          base.effect.anchors = coneAnchors(
            vertexX,
            vertexZ,
            currentDirX,
            currentDirZ,
            reach,
            half
          );
        }
      };
      handle = {
        setCenter: (nextX, nextZ) => {
          vertexX = nextX;
          vertexZ = nextZ;
          place();
        },
        setDirection: (nextDirX, nextDirZ) => {
          const length = Math.hypot(nextDirX, nextDirZ);
          if (length < 0.0001) return;
          currentDirX = nextDirX / length;
          currentDirZ = nextDirZ / length;
          place();
        },
        destroy: () => {
          for (const effect of created) ctx.disposeEffect(effect);
        }
      };
    }

    const coneEffects = ctx.effects.slice(firstEffect);
    // El aviso de suelo es plano: bajar el volumen del chorro hace que su
    // silueta no sobresalga del cono al mirarlo en oblicuo.
    const verticalScale = coneFactory ? CONE_VFX_FLATTEN : 1;
    if (coneFactory) {
      for (const effect of coneEffects) {
        effect.entity.setLocalScale(1, verticalScale, 1);
      }
    }

    const mask = attachConeClipMask(
      ctx,
      coneEffects,
      x,
      z,
      nx,
      nz,
      reach,
      half,
      life,
      colliders,
      verticalScale
    );
    if (!mask) return handle;

    // La máscara sigue al vértice, la dirección y el alcance del efecto.
    let maskX = x;
    let maskZ = z;
    let maskDirX = nx;
    let maskDirZ = nz;
    let maskReach = reach;
    const refreshMask = (): void =>
      mask.refresh(maskX, maskZ, maskDirX, maskDirZ, maskReach);

    const baseSetCenter = handle.setCenter.bind(handle);
    handle.setCenter = (nextX, nextZ) => {
      baseSetCenter(nextX, nextZ);
      maskX = nextX;
      maskZ = nextZ;
      refreshMask();
    };
    const baseSetDirection = handle.setDirection?.bind(handle);
    if (baseSetDirection) {
      handle.setDirection = (nextDirX, nextDirZ) => {
        baseSetDirection(nextDirX, nextDirZ);
        const length = Math.hypot(nextDirX, nextDirZ);
        if (length < 0.0001) return;
        maskDirX = nextDirX / length;
        maskDirZ = nextDirZ / length;
        refreshMask();
      };
    }
    const baseSetReach = handle.setReach?.bind(handle);
    if (baseSetReach) {
      handle.setReach = (nextReach) => {
        baseSetReach(nextReach);
        maskReach = Math.max(0.1, nextReach);
        refreshMask();
      };
    }
    const baseDestroy = handle.destroy.bind(handle);
    handle.destroy = () => {
      baseDestroy();
      mask.destroy();
    };
    handle.setColliders = (nextColliders) => {
      mask.setColliders(nextColliders);
      refreshMask();
    };
    return handle;
}
