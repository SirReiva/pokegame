import * as pc from 'playcanvas';
import type { ModelClipInfo } from './types';

/** Lee los nombres glTF de las animaciones desde el JSON embebido del GLB. */
function readGlbAnimationNames(buffer: ArrayBuffer): string[] {
  const view = new DataView(buffer);
  if (buffer.byteLength < 12 || view.getUint32(0, true) !== 0x46546c67) {
    return [];
  }

  let offset = 12;
  while (offset + 8 <= buffer.byteLength) {
    const length = view.getUint32(offset, true);
    const type = view.getUint32(offset + 4, true);
    if (type === 0x4e4f534a) {
      try {
        const json = JSON.parse(
          new TextDecoder().decode(new Uint8Array(buffer, offset + 8, length))
        ) as { animations?: Array<{ name?: string }> };
        return (json.animations ?? []).map(
          (animation) => animation.name ?? ''
        );
      } catch {
        return [];
      }
    }
    offset += 8 + length;
  }
  return [];
}

function loadContainer(
  app: pc.AppBase,
  blob: Blob
): Promise<pc.Asset> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    app.assets.loadFromUrl(url, 'container', (error, asset) => {
      URL.revokeObjectURL(url);
      if (error || !asset) {
        reject(new Error(`PlayCanvas no pudo procesar el GLB. ${error ?? ''}`));
        return;
      }
      resolve(asset);
    });
  });
}

interface Viewer {
  asset: pc.Asset;
  root: pc.Entity;
  model: pc.Entity;
  anim: pc.AnimComponent;
  layer: pc.AnimComponentLayer;
  clips: ModelClipInfo[];
  state: string | null;
  loop: boolean;
}

type ModelBounds = {
  min: pc.Vec3;
  max: pc.Vec3;
};

function modelBounds(model: pc.Entity): ModelBounds | null {
  let box: pc.BoundingBox | null = null;
  let initialized = false;
  for (const render of model.findComponents('render')) {
    for (const meshInstance of render.meshInstances) {
      if (!box) box = new pc.BoundingBox();
      if (!initialized) {
        box.copy(meshInstance.aabb);
        initialized = true;
      } else {
        box.add(meshInstance.aabb);
      }
    }
  }
  if (!box || !initialized) return null;
  return { min: box.getMin(), max: box.getMax() };
}

export class AnimatorScene {
  readonly app: pc.AppBase;
  onUpdate: ((dt: number) => void) | null = null;

  private readonly camera: pc.Entity;
  private viewer: Viewer | null = null;
  private yaw = 0.6;
  private pitch = 0.22;
  private distance = 5;
  private target = new pc.Vec3(0, 1.1, 0);
  private dragging = false;
  private readonly canvas: HTMLCanvasElement;

  private constructor(app: pc.AppBase, canvas: HTMLCanvasElement) {
    this.app = app;
    this.canvas = canvas;

    this.camera = new pc.Entity('animator-camera');
    this.camera.addComponent('camera', {
      clearColor: new pc.Color(0.018, 0.035, 0.03),
      fov: 35,
      nearClip: 0.05,
      farClip: 80,
      toneMapping: pc.TONEMAP_NEUTRAL
    });
    app.root.addChild(this.camera);

    this.setupScene();
    this.setupOrbit();
    this.updateCamera();

    app.on('update', (dt: number) => {
      this.onUpdate?.(dt);
    });
  }

  static async create(canvas: HTMLCanvasElement): Promise<AnimatorScene> {
    const device = await pc.createGraphicsDevice(canvas, {
      deviceTypes: [pc.DEVICETYPE_WEBGL2],
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance'
    });

    const app = new pc.AppBase(canvas);
    const options = new pc.AppOptions();
    options.graphicsDevice = device;
    options.componentSystems = [
      pc.RenderComponentSystem,
      pc.CameraComponentSystem,
      pc.LightComponentSystem,
      pc.AnimComponentSystem
    ];
    options.resourceHandlers = [pc.ContainerHandler, pc.TextureHandler];
    app.init(options);
    app.setCanvasFillMode(pc.FILLMODE_FILL_WINDOW);
    app.setCanvasResolution(pc.RESOLUTION_AUTO);
    app.start();

    return new AnimatorScene(app, canvas);
  }

  private setupScene(): void {
    const app = this.app;
    const bg = new pc.Color(0.018, 0.035, 0.03);
    app.scene.ambientLight = new pc.Color(0.26, 0.3, 0.28);
    app.scene.exposure = 1.12;
    app.scene.fog.type = pc.FOG_LINEAR;
    app.scene.fog.color = bg;
    app.scene.fog.start = 8;
    app.scene.fog.end = 24;

    const key = new pc.Entity('key-light');
    key.addComponent('light', {
      type: 'directional',
      color: new pc.Color(1, 0.97, 0.92),
      intensity: 2.05,
      castShadows: true,
      shadowDistance: 12,
      shadowResolution: 2048,
      shadowBias: 0.18,
      normalOffsetBias: 0.35
    });
    key.setPosition(3.2, 5.4, 4.2);
    key.lookAt(0, 0.7, 0);
    app.root.addChild(key);

    const fill = new pc.Entity('fill-light');
    fill.addComponent('light', {
      type: 'directional',
      color: new pc.Color(0.78, 0.88, 0.94),
      intensity: 0.7,
      castShadows: false
    });
    fill.setPosition(-4, 2.5, 2.4);
    fill.lookAt(0, 0.8, 0);
    app.root.addChild(fill);

    const rim = new pc.Entity('rim-light');
    rim.addComponent('light', {
      type: 'directional',
      color: new pc.Color(0.8, 1, 0.88),
      intensity: 1.05,
      castShadows: false
    });
    rim.setPosition(-0.5, 3.2, -5.5);
    rim.lookAt(0, 0.9, 0);
    app.root.addChild(rim);

    const floor = new pc.Entity('floor');
    const material = new pc.StandardMaterial();
    material.diffuse = new pc.Color(0.035, 0.055, 0.05);
    material.metalness = 0;
    material.gloss = 0.35;
    material.update();
    const mesh = pc.Mesh.fromGeometry(
      app.graphicsDevice,
      new pc.PlaneGeometry({
        halfExtents: new pc.Vec2(24, 24),
        widthSegments: 1,
        lengthSegments: 1
      })
    );
    floor.addComponent('render', {
      meshInstances: [new pc.MeshInstance(mesh, material)]
    });
    floor.setPosition(0, -0.002, 0);
    app.root.addChild(floor);
  }

  private setupOrbit(): void {
    const canvas = this.canvas;
    let lastX = 0;
    let lastY = 0;

    canvas.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      this.dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
      canvas.setPointerCapture(event.pointerId);
    });

    canvas.addEventListener('pointermove', (event) => {
      if (!this.dragging) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      this.yaw -= dx * 0.006;
      this.pitch = pc.math.clamp(this.pitch + dy * 0.004, 0.02, 1.25);
      this.updateCamera();
    });

    const stop = (event: PointerEvent): void => {
      if (!this.dragging) return;
      this.dragging = false;
      canvas.releasePointerCapture(event.pointerId);
    };
    canvas.addEventListener('pointerup', stop);
    canvas.addEventListener('pointercancel', stop);

    canvas.addEventListener(
      'wheel',
      (event) => {
        event.preventDefault();
        this.distance = pc.math.clamp(
          this.distance * Math.exp(event.deltaY * 0.001),
          1.8,
          14
        );
        this.updateCamera();
      },
      { passive: false }
    );
  }

  private updateCamera(): void {
    const cp = Math.cos(this.pitch);
    const position = new pc.Vec3(
      this.target.x + this.distance * cp * Math.sin(this.yaw),
      this.target.y + this.distance * Math.sin(this.pitch),
      this.target.z + this.distance * cp * Math.cos(this.yaw)
    );
    this.camera.setPosition(position);
    this.camera.lookAt(this.target);
  }

  resetCamera(): void {
    this.yaw = 0.6;
    this.pitch = 0.22;
    this.distance = 5;
    this.updateCamera();
  }

  async loadModel(url: string): Promise<ModelClipInfo[]> {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`No se pudo descargar el GLB (HTTP ${response.status}).`);
    }

    const blob = await response.blob();
    const animationNames = readGlbAnimationNames(await blob.arrayBuffer());
    const asset = await loadContainer(this.app, blob);

    try {
      return this.showModel(asset, animationNames);
    } catch (error) {
      asset.unload();
      this.app.assets.remove(asset);
      throw error;
    }
  }

  private showModel(
    asset: pc.Asset,
    animationNames: string[]
  ): ModelClipInfo[] {
    this.disposeViewer();

    const container = asset.resource as pc.ContainerResource;
    const animations = container.animations ?? [];
    if (animations.length === 0) {
      throw new Error('El GLB no contiene animaciones.');
    }

    const model = container.instantiateRenderEntity({
      castShadows: true,
      receiveShadows: true
    });

    const clips: ModelClipInfo[] = animations
      .map((animationAsset, index) => {
        const track = animationAsset.resource as pc.AnimTrack;
        const name =
          animationNames[index] ?? animationAsset.name ?? `clip-${index}`;
        return {
          state: `clip_${index}`,
          name,
          track,
          duration: track.duration ?? 0,
          loop: /_loop(\s*\[set\d+\])?$/i.test(name)
        };
      })
      .filter((clip) => clip.duration > 0)
      .sort((a, b) => a.name.localeCompare(b.name));

    if (clips.length === 0) {
      model.destroy();
      throw new Error('El GLB no contiene clips con duración válida.');
    }

    const bounds = modelBounds(model);
    const displayHeight = 2.2;
    const height = bounds ? bounds.max.y - bounds.min.y : 0;
    const scale = height > 0.001 ? displayHeight / height : 1;

    const root = new pc.Entity('model-root');
    root.addChild(model);
    root.setLocalScale(scale, scale, scale);
    if (bounds && height > 0.001) {
      root.setLocalPosition(
        -(bounds.min.x + bounds.max.x) * 0.5 * scale,
        -bounds.min.y * scale,
        -(bounds.min.z + bounds.max.z) * 0.5 * scale
      );
    }

    model.addComponent('anim', { activate: true, speed: 0 });
    const anim = model.anim;
    if (!anim) {
      model.destroy();
      throw new Error('No se pudo crear el componente de animación.');
    }

    for (const clip of clips) {
      anim.assignAnimation(
        clip.state,
        clip.track,
        undefined,
        1,
        clip.loop
      );
    }

    const layer = anim.baseLayer;
    if (!layer) {
      model.destroy();
      throw new Error('No se pudo crear el grafo de animación.');
    }

    this.app.root.addChild(root);
    this.viewer = {
      asset,
      root,
      model,
      anim,
      layer,
      clips,
      state: null,
      loop: false
    };

    this.target.set(0, displayHeight * 0.5, 0);
    this.distance = displayHeight * 2.25;
    this.updateCamera();

    const idle =
      clips.find((clip) => /(defaultwait|battlewait|waitA01|waitB01)/i.test(clip.name)) ??
      clips.find((clip) => /idle|wait/i.test(clip.name)) ??
      clips[0];
    this.setManualClip(idle, 0, true);

    return clips;
  }

  setIdle(): void {
    if (!this.viewer) return;
    const idle =
      this.viewer.clips.find((clip) =>
        /(defaultwait|battlewait|waitA01|waitB01)/i.test(clip.name)
      ) ??
      this.viewer.clips.find((clip) => /idle|wait/i.test(clip.name)) ??
      this.viewer.clips[0];
    if (idle) this.setManualClip(idle, 0, true);
  }

  setManualClip(clip: ModelClipInfo, time: number, loop: boolean): void {
    const viewer = this.viewer;
    if (!viewer) return;

    if (viewer.state !== clip.state || viewer.loop !== loop) {
      viewer.anim.assignAnimation(
        clip.state,
        clip.track,
        undefined,
        1,
        loop
      );
      viewer.layer.transition(clip.state, 0);
      viewer.state = clip.state;
      viewer.loop = loop;
    }

    viewer.anim.playing = true;
    viewer.anim.speed = 0;
    viewer.layer.activeStateCurrentTime = Math.max(
      0,
      Math.min(clip.duration, time)
    );
  }

  findClip(name: string): ModelClipInfo | null {
    return this.viewer?.clips.find((clip) => clip.name === name) ?? null;
  }

  disposeViewer(): void {
    if (!this.viewer) return;
    this.viewer.root.destroy();
    this.viewer.asset.unload();
    this.app.assets.remove(this.viewer.asset);
    this.viewer = null;
  }
}
