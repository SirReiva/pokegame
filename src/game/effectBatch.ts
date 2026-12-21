/**
 * Lotes de efectos dibujados con GPU Instancing.
 *
 * La animación de cada instancia vive en el vertex shader: la CPU solo escribe
 * una vez la matriz base y los parámetros de fase. Así un enjambre de hojas,
 * nubes o llamas se dibuja con un único draw call por material y no necesita
 * recorrer entidades cada frame.
 *
 * El patrón es el mismo que usa la hierba de `world.ts`: un `VertexBuffer` con
 * el formato de instancing y un chunk `transformCoreVS` propio. La diferencia
 * es que aquí cada lote lleva dos atributos extra (`instance_anim0` e
 * `instance_anim1`) para guardar fase, velocidad, tamaño y demás datos de la
 * animación procedural.
 */

import * as pc from 'playcanvas';
import * as wgslMotions from './effectMotionsWGSL';
import { AREA_FLOW, AREA_FLOW_WGSL, BEAM_FLOW, BEAM_FLOW_WGSL } from './effectFlow';
import { PROJECTILE_FLOW, PROJECTILE_FLOW_WGSL } from './projectileFlow';
import { TIDE, TIDE_WGSL } from './tideMotion';

const ATTR_ANIM0 = pc.SEMANTIC_ATTR13;
const ATTR_ANIM1 = pc.SEMANTIC_ATTR10;
const ATTR_ANIM2 = pc.SEMANTIC_ATTR9;

/** Datos de una instancia. Las componentes no indicadas usan su valor neutro. */
export interface EffectBatchInstance {
  x?: number;
  y?: number;
  z?: number;
  sx?: number;
  sy?: number;
  sz?: number;
  /** Rotación en grados, igual que `Entity.setLocalEulerAngles`. */
  rx?: number;
  ry?: number;
  rz?: number;
  anim0?: readonly [number, number, number, number];
  anim1?: readonly [number, number, number, number];
  anim2?: readonly [number, number, number, number];
}

export interface EffectBatchOptions {
  app: pc.AppBase;
  parent: pc.Entity;
  mesh: pc.Mesh;
  material: pc.StandardMaterial;
  instances: readonly EffectBatchInstance[];
  /** Código GLSL que define `effectModel` y `effectLocalPosition`. */
  motion: string;
  radius?: number;
  life?: number;
  /** Valores de `uEffectParam0..3`, usados por algunas animaciones. */
  params?: readonly [number, number, number, number];
}

const INSTANCE_FLOATS = 16 + 4 + 4 + 4;

const instanceFormats = new WeakMap<pc.GraphicsDevice, pc.VertexFormat>();

/**
 * Pool de buffers de instancia.
 *
 * Cada `EffectBatch` creaba y destruía su `VertexBuffer` en cada casteo. Con
 * varias áreas solapadas eso son decenas de buffers nuevos en el mismo frame
 * (11 en `Pulso Primigenio`, 6 en `Ciclón`) y el coste aparece como un tirón de
 * 40-65 ms aunque el trabajo JS de creación sea < 1 ms. Los buffers se prestan
 * por número exacto de instancias y se reutilizan cuando el efecto anterior ya
 * lleva un frame destruido, para no pisar datos todavía en vuelo en la GPU.
 */
const INSTANCE_BUFFER_POOL_DELAY_MS = 100;
const INSTANCE_BUFFER_POOL_PER_COUNT = 64;
const instanceBufferPools = new WeakMap<
  pc.GraphicsDevice,
  Map<number, Array<{ buffer: pc.VertexBuffer; releasedAt: number }>>
>();

function instanceBufferPool(
  device: pc.GraphicsDevice
): Map<number, Array<{ buffer: pc.VertexBuffer; releasedAt: number }>> {
  let pool = instanceBufferPools.get(device);
  if (!pool) {
    pool = new Map();
    instanceBufferPools.set(device, pool);
  }
  return pool;
}

function acquireInstanceBuffer(
  device: pc.GraphicsDevice,
  format: pc.VertexFormat,
  count: number,
  data: Float32Array
): pc.VertexBuffer {
  const now = performance.now();
  const pool = instanceBufferPool(device);
  const available = pool.get(count);
  if (available) {
    for (let index = available.length - 1; index >= 0; index--) {
      const entry = available[index];
      if (now - entry.releasedAt < INSTANCE_BUFFER_POOL_DELAY_MS) continue;
      available.splice(index, 1);
      entry.buffer.setData(data);
      return entry.buffer;
    }
  }
  return new pc.VertexBuffer(device, format, count, {
    data,
    usage: pc.BUFFER_DYNAMIC
  });
}

function releaseInstanceBuffer(
  device: pc.GraphicsDevice,
  buffer: pc.VertexBuffer
): void {
  const pool = instanceBufferPool(device);
  const available = pool.get(buffer.numVertices) ?? [];
  if (available.length >= INSTANCE_BUFFER_POOL_PER_COUNT) {
    buffer.destroy();
    return;
  }
  available.push({ buffer, releasedAt: performance.now() });
  pool.set(buffer.numVertices, available);
}

/** Destruye los buffers ociosos de un dispositivo (fin de partida/juego). */
export function disposeInstanceBufferPool(device: pc.GraphicsDevice): void {
  const pool = instanceBufferPools.get(device);
  if (!pool) return;
  for (const available of pool.values()) {
    for (const entry of available) entry.buffer.destroy();
  }
  pool.clear();
  instanceBufferPools.delete(device);
}

function getInstanceFormat(device: pc.GraphicsDevice): pc.VertexFormat {
  let format = instanceFormats.get(device);
  if (format) return format;
  format = new pc.VertexFormat(device, [
    // Columnas de la matriz de instancia, igual que el formato por defecto.
    { semantic: pc.SEMANTIC_ATTR11, components: 4, type: pc.TYPE_FLOAT32 },
    { semantic: pc.SEMANTIC_ATTR12, components: 4, type: pc.TYPE_FLOAT32 },
    { semantic: pc.SEMANTIC_ATTR14, components: 4, type: pc.TYPE_FLOAT32 },
    { semantic: pc.SEMANTIC_ATTR15, components: 4, type: pc.TYPE_FLOAT32 },
    // Datos procedurales de la animación.
    { semantic: ATTR_ANIM0, components: 4, type: pc.TYPE_FLOAT32 },
    { semantic: ATTR_ANIM1, components: 4, type: pc.TYPE_FLOAT32 },
    { semantic: ATTR_ANIM2, components: 4, type: pc.TYPE_FLOAT32 }
  ]);
  instanceFormats.set(device, format);
  return format;
}

/** Declaraciones y utilidades comunes a todos los shaders de efecto. */
export const EFFECT_SHADER_COMMON = `
attribute vec4 vertex_position;
uniform mat4 matrix_viewProjection;
uniform mat4 matrix_model;
uniform float uEffectTime;
uniform float uEffectLife;
uniform float uEffectOpacity;
uniform float uEffectRadius;
uniform float uEffectParam0;
uniform float uEffectParam1;
uniform float uEffectParam2;
uniform float uEffectParam3;

const float EFFECT_PI = 3.141592653589793;
const float EFFECT_DEG = 0.017453292519943295;

mat4 effectScale(vec3 s) {
  return mat4(
    s.x, 0.0, 0.0, 0.0,
    0.0, s.y, 0.0, 0.0,
    0.0, 0.0, s.z, 0.0,
    0.0, 0.0, 0.0, 1.0
  );
}

mat4 effectRotX(float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return mat4(
    1.0, 0.0, 0.0, 0.0,
    0.0, c, s, 0.0,
    0.0, -s, c, 0.0,
    0.0, 0.0, 0.0, 1.0
  );
}

mat4 effectRotY(float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return mat4(
    c, 0.0, -s, 0.0,
    0.0, 1.0, 0.0, 0.0,
    s, 0.0, c, 0.0,
    0.0, 0.0, 0.0, 1.0
  );
}

mat4 effectRotZ(float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return mat4(
    c, s, 0.0, 0.0,
    -s, c, 0.0, 0.0,
    0.0, 0.0, 1.0, 0.0,
    0.0, 0.0, 0.0, 1.0
  );
}

mat4 effectEuler(float x, float y, float z) {
  return effectRotY(y) * effectRotX(x) * effectRotZ(z);
}

/** Composición intrínseca ZYX, la que usa Entity.setLocalEulerAngles. */
mat4 effectEulerZYX(float x, float y, float z) {
  return effectRotZ(z) * effectRotY(y) * effectRotX(x);
}

mat4 effectTRS(vec3 translation, vec3 scale, mat4 rotation) {
  mat4 result = rotation;
  result[0] *= scale.x;
  result[1] *= scale.y;
  result[2] *= scale.z;
  result[3] = vec4(translation, 1.0);
  return result;
}

float effectEnvelope(float fadeIn, float fadeOut) {
  float inValue = min(1.0, uEffectTime / max(fadeIn, 0.0001));
  float outValue = min(1.0, max(0.0, (uEffectLife - uEffectTime) / max(fadeOut, 0.0001)));
  return min(inValue, outValue);
}

/**
 * Curva de un pulso: sube desde birth, se mantiene hold segundos y cae durante
 * fall. Devuelve 0 fuera de la ventana, de modo que la geometría puede nacer y
 * colapsar sin escribir opacidades por frame.
 */
float effectBeat(float birth, float rise, float hold, float fall) {
  float local = uEffectTime - birth;
  if (local <= 0.0) return 0.0;
  float up = smoothstep(0.0, max(rise, 0.0001), local);
  float down = 1.0 - smoothstep(hold, hold + max(fall, 0.0001), local);
  return max(0.0, up * down);
}
`;

function instancedChunk(motion: string): string {
  return `${EFFECT_SHADER_COMMON}
#ifdef INSTANCING
attribute vec4 instance_line1;
attribute vec4 instance_line2;
attribute vec4 instance_line3;
attribute vec4 instance_line4;
attribute vec4 instance_anim0;
attribute vec4 instance_anim1;
attribute vec4 instance_anim2;

${motion}

mat4 getModelMatrix() {
  mat4 base = mat4(instance_line1, instance_line2, instance_line3, instance_line4);
  return matrix_model * effectModel(base, instance_anim0, instance_anim1);
}

vec3 getLocalPosition(vec3 vertexPosition) {
  return effectLocalPosition(vertexPosition, instance_anim0, instance_anim1);
}
#else
mat4 getModelMatrix() {
  return matrix_model;
}

vec3 getLocalPosition(vec3 vertexPosition) {
  return vertexPosition;
}
#endif
`;
}

function vertexChunk(motion: string): string {
  return `${EFFECT_SHADER_COMMON}

${motion}

mat4 getModelMatrix() {
  return matrix_model;
}

vec3 getLocalPosition(vec3 vertexPosition) {
  return effectLocalPosition(vertexPosition);
}
`;
}

/** Equivalentes WGSL de las utilidades y uniforms de `EFFECT_SHADER_COMMON`. */
export const EFFECT_SHADER_COMMON_WGSL = `
attribute vertex_position: vec4f;
uniform matrix_viewProjection: mat4x4f;
uniform uEffectTime: f32;
uniform uEffectLife: f32;
uniform uEffectOpacity: f32;
uniform uEffectRadius: f32;
uniform uEffectParam0: f32;
uniform uEffectParam1: f32;
uniform uEffectParam2: f32;
uniform uEffectParam3: f32;

const EFFECT_PI: f32 = 3.141592653589793;
const EFFECT_DEG: f32 = 0.017453292519943295;

fn effectScale(s: vec3f) -> mat4x4f {
  return mat4x4f(
    s.x, 0.0, 0.0, 0.0,
    0.0, s.y, 0.0, 0.0,
    0.0, 0.0, s.z, 0.0,
    0.0, 0.0, 0.0, 1.0
  );
}

fn effectRotX(angle: f32) -> mat4x4f {
  let c = cos(angle);
  let s = sin(angle);
  return mat4x4f(
    1.0, 0.0, 0.0, 0.0,
    0.0, c, s, 0.0,
    0.0, -s, c, 0.0,
    0.0, 0.0, 0.0, 1.0
  );
}

fn effectRotY(angle: f32) -> mat4x4f {
  let c = cos(angle);
  let s = sin(angle);
  return mat4x4f(
    c, 0.0, -s, 0.0,
    0.0, 1.0, 0.0, 0.0,
    s, 0.0, c, 0.0,
    0.0, 0.0, 0.0, 1.0
  );
}

fn effectRotZ(angle: f32) -> mat4x4f {
  let c = cos(angle);
  let s = sin(angle);
  return mat4x4f(
    c, s, 0.0, 0.0,
    -s, c, 0.0, 0.0,
    0.0, 0.0, 1.0, 0.0,
    0.0, 0.0, 0.0, 1.0
  );
}

fn effectEuler(x: f32, y: f32, z: f32) -> mat4x4f {
  return effectRotY(y) * effectRotX(x) * effectRotZ(z);
}

/** Composición intrínseca ZYX, la que usa Entity.setLocalEulerAngles. */
fn effectEulerZYX(x: f32, y: f32, z: f32) -> mat4x4f {
  return effectRotZ(z) * effectRotY(y) * effectRotX(x);
}

fn effectTRS(translation: vec3f, scale: vec3f, rotation: mat4x4f) -> mat4x4f {
  var result = rotation;
  result[0] = result[0] * scale.x;
  result[1] = result[1] * scale.y;
  result[2] = result[2] * scale.z;
  result[3] = vec4f(translation, 1.0);
  return result;
}

fn effectEnvelope(fadeIn: f32, fadeOut: f32) -> f32 {
  let inValue = min(1.0, uniform.uEffectTime / max(fadeIn, 0.0001));
  let outValue = min(1.0, max(0.0, (uniform.uEffectLife - uniform.uEffectTime) / max(fadeOut, 0.0001)));
  return min(inValue, outValue);
}

/** Curva de un pulso: nace en birth, se mantiene hold y cae fall. */
fn effectBeat(birth: f32, rise: f32, hold: f32, fall: f32) -> f32 {
  let local = uniform.uEffectTime - birth;
  if (local <= 0.0) {
    return 0.0;
  }
  let up = smoothstep(0.0, max(rise, 0.0001), local);
  let down = 1.0 - smoothstep(hold, hold + max(fall, 0.0001), local);
  return max(0.0, up * down);
}
`;

function instancedChunkWGSL(motion: string): string {
  return `${EFFECT_SHADER_COMMON_WGSL}
#ifdef INSTANCING
attribute instance_line1: vec4f;
attribute instance_line2: vec4f;
attribute instance_line3: vec4f;
attribute instance_line4: vec4f;
attribute instance_anim0: vec4f;
attribute instance_anim1: vec4f;
attribute instance_anim2: vec4f;
uniform matrix_model: mat4x4f;

${motion}

fn getModelMatrix() -> mat4x4f {
  let base = mat4x4f(instance_line1, instance_line2, instance_line3, instance_line4);
  return uniform.matrix_model * effectModel(base, instance_anim0, instance_anim1);
}

fn getLocalPosition(vertexPosition: vec3f) -> vec3f {
  return effectLocalPosition(vertexPosition, instance_anim0, instance_anim1);
}
#else
#ifdef MESH_INSTANCE_STORAGE
  #include "meshInstanceStorageVS"
  fn getModelMatrix() -> mat4x4f {
    return getStoredModelMatrix();
  }
#else
  uniform matrix_model: mat4x4f;
  fn getModelMatrix() -> mat4x4f {
    return uniform.matrix_model;
  }
#endif

fn getLocalPosition(vertexPosition: vec3f) -> vec3f {
  return vertexPosition;
}
#endif
`;
}

function vertexChunkWGSL(motion: string): string {
  return `${EFFECT_SHADER_COMMON_WGSL}

${motion}

#ifdef MESH_INSTANCE_STORAGE
  #include "meshInstanceStorageVS"
  fn getModelMatrix() -> mat4x4f {
    return getStoredModelMatrix();
  }
#else
  uniform matrix_model: mat4x4f;
  fn getModelMatrix() -> mat4x4f {
    return uniform.matrix_model;
  }
#endif

fn getLocalPosition(vertexPosition: vec3f) -> vec3f {
  return effectLocalPosition(vertexPosition);
}
`;
}

/**
 * Empareja cada movimiento GLSL con su gemelo WGSL. Es explícito para que
 * añadir un `MOTION_*` sin versión WebGPU se detecte en `applyEffectShader`.
 * Se construye de forma perezosa porque las constantes `MOTION_*` se declaran
 * más abajo en este mismo módulo.
 */
let motionWgslSources: Map<string, string> | null = null;

/** Gemelo WGSL de un movimiento GLSL, o `undefined` si falta. */
export function effectMotionWgsl(motion: string): string | undefined {
  return getMotionWgslSources().get(motion);
}

function getMotionWgslSources(): Map<string, string> {
  motionWgslSources ??= new Map<string, string>([
    [MOTION_STATIC, wgslMotions.MOTION_STATIC_WGSL],
    [MOTION_GRASS_LEAVES, wgslMotions.MOTION_GRASS_LEAVES_WGSL],
    [MOTION_CYCLONE_PUFFS, wgslMotions.MOTION_CYCLONE_PUFFS_WGSL],
    [MOTION_HEAT_FLAMES, wgslMotions.MOTION_HEAT_FLAMES_WGSL],
    [MOTION_HEAT_EMBERS, wgslMotions.MOTION_HEAT_EMBERS_WGSL],
    [MOTION_HEAT_BLADES, wgslMotions.MOTION_HEAT_BLADES_WGSL],
    [MOTION_WATER_JETS, wgslMotions.MOTION_WATER_JETS_WGSL],
    [MOTION_PRIMORDIAL_RING, wgslMotions.MOTION_PRIMORDIAL_RING_WGSL],
    [MOTION_PRIMORDIAL_POOL, wgslMotions.MOTION_PRIMORDIAL_POOL_WGSL],
    [MOTION_PRESSURE_DOME, wgslMotions.MOTION_PRESSURE_DOME_WGSL],
    [MOTION_PRESSURE_BAND, wgslMotions.MOTION_PRESSURE_BAND_WGSL],
    [MOTION_PRESSURE_ORBIT, wgslMotions.MOTION_PRESSURE_ORBIT_WGSL],
    [MOTION_PULSE_SPHERE, wgslMotions.MOTION_PULSE_SPHERE_WGSL],
    [MOTION_SACRED_FLAME_BODY, wgslMotions.MOTION_SACRED_FLAME_BODY_WGSL],
    [MOTION_SACRED_TONGUES, wgslMotions.MOTION_SACRED_TONGUES_WGSL],
    [AREA_FLOW, AREA_FLOW_WGSL],
    [BEAM_FLOW, BEAM_FLOW_WGSL],
    [PROJECTILE_FLOW, PROJECTILE_FLOW_WGSL],
    [TIDE, TIDE_WGSL],
    [MOTION_SHEER_COLD_BODY, wgslMotions.MOTION_SHEER_COLD_BODY_WGSL],
    [MOTION_PSYCHIC_SHARDS, wgslMotions.MOTION_PSYCHIC_SHARDS_WGSL],
    [MOTION_PSYCHIC_BEAM_BODY, wgslMotions.MOTION_PSYCHIC_BEAM_BODY_WGSL],
    [MOTION_PSYCHIC_BEAM_RINGS, wgslMotions.MOTION_PSYCHIC_BEAM_RINGS_WGSL],
    [MOTION_PSYCHIC_BEAM_FLASH, wgslMotions.MOTION_PSYCHIC_BEAM_FLASH_WGSL],
    [MOTION_PSYCHIC_ORB_RINGS, wgslMotions.MOTION_PSYCHIC_ORB_RINGS_WGSL],
    [MOTION_PSYCHIC_RAYS, wgslMotions.MOTION_PSYCHIC_RAYS_WGSL],
    [MOTION_PSYCHIC_SHELL, wgslMotions.MOTION_PSYCHIC_SHELL_WGSL],
    [MOTION_PSYCHIC_RIM, wgslMotions.MOTION_PSYCHIC_RIM_WGSL],
    [MOTION_BLIZZARD_CRYSTALS, wgslMotions.MOTION_BLIZZARD_CRYSTALS_WGSL],
    [MOTION_BLIZZARD_PUFFS, wgslMotions.MOTION_BLIZZARD_PUFFS_WGSL],
    [MOTION_SNOWFLAKES, wgslMotions.MOTION_SNOWFLAKES_WGSL],
    [MOTION_FISSURE_BRANCHES, wgslMotions.MOTION_FISSURE_BRANCHES_WGSL],
    [MOTION_FISSURE_SLABS, wgslMotions.MOTION_FISSURE_SLABS_WGSL],
    [MOTION_FISSURE_SPIKES, wgslMotions.MOTION_FISSURE_SPIKES_WGSL],
    [MOTION_FISSURE_PEBBLES, wgslMotions.MOTION_FISSURE_PEBBLES_WGSL],
    [MOTION_PSYCHIC_RINGS, wgslMotions.MOTION_PSYCHIC_RINGS_WGSL],
    [MOTION_DARK_VORTEX_INFALL, wgslMotions.MOTION_DARK_VORTEX_INFALL_WGSL],
    [MOTION_BURROW_WAVES, wgslMotions.MOTION_BURROW_WAVES_WGSL],
    [MOTION_BURROW_CRACKS, wgslMotions.MOTION_BURROW_CRACKS_WGSL],
    [MOTION_BURROW_SLABS, wgslMotions.MOTION_BURROW_SLABS_WGSL],
    [MOTION_BURROW_ROCKS, wgslMotions.MOTION_BURROW_ROCKS_WGSL],
    [MOTION_BURROW_PUFFS, wgslMotions.MOTION_BURROW_PUFFS_WGSL],
    [MOTION_MELEE_TRAIL, wgslMotions.MOTION_MELEE_TRAIL_WGSL],
    [MOTION_MELEE_DEBRIS, wgslMotions.MOTION_MELEE_DEBRIS_WGSL],
    [MOTION_TINT_MELEE_ARCS, wgslMotions.MOTION_TINT_MELEE_ARCS_WGSL],
    [MOTION_TINT_MELEE_WAVES, wgslMotions.MOTION_TINT_MELEE_WAVES_WGSL],
    [MOTION_TINT_SHOCKWAVE, wgslMotions.MOTION_TINT_SHOCKWAVE_WGSL],
    [MOTION_TINT_BEAM_LAYER, wgslMotions.MOTION_TINT_BEAM_LAYER_WGSL],
    [MOTION_TINT_BEAM_BULGES, wgslMotions.MOTION_TINT_BEAM_BULGES_WGSL],
    [MOTION_TINT_BEAM_STREAKS, wgslMotions.MOTION_TINT_BEAM_STREAKS_WGSL],
    [MOTION_TINT_BEAM_FOAM, wgslMotions.MOTION_TINT_BEAM_FOAM_WGSL],
    [MOTION_TINT_BEAM_DROPS, wgslMotions.MOTION_TINT_BEAM_DROPS_WGSL],
    [MOTION_TINT_BEAM_FIRE_LICKS, wgslMotions.MOTION_TINT_BEAM_FIRE_LICKS_WGSL],
    [MOTION_TINT_BEAM_CYLINDER, wgslMotions.MOTION_TINT_BEAM_CYLINDER_WGSL],
    [MOTION_TINT_BEAM_RIBBONS, wgslMotions.MOTION_TINT_BEAM_RIBBONS_WGSL],
    [MOTION_TINT_BEAM_LEAVES, wgslMotions.MOTION_TINT_BEAM_LEAVES_WGSL],
    [MOTION_TINT_BEAM_RINGS, wgslMotions.MOTION_TINT_BEAM_RINGS_WGSL],
    [MOTION_TINT_BEAM_FEATHERS, wgslMotions.MOTION_TINT_BEAM_FEATHERS_WGSL],
    [MOTION_ICE_BEAM_CRYSTALS, wgslMotions.MOTION_ICE_BEAM_CRYSTALS_WGSL],
    [MOTION_TINT_BEAM_MIST, wgslMotions.MOTION_TINT_BEAM_MIST_WGSL],
    [MOTION_TINT_PROJECTILE_BODY, wgslMotions.MOTION_TINT_PROJECTILE_BODY_WGSL],
    [MOTION_TINT_PROJECTILE_FLAME_TAIL, wgslMotions.MOTION_TINT_PROJECTILE_FLAME_TAIL_WGSL],
    [MOTION_TINT_PROJECTILE_ORBIT_WISPS, wgslMotions.MOTION_TINT_PROJECTILE_ORBIT_WISPS_WGSL],
    [MOTION_PROJECTILE_ROCK, wgslMotions.MOTION_PROJECTILE_ROCK_WGSL],
    [MOTION_FIRE_WHIRL_FLAMES, wgslMotions.MOTION_FIRE_WHIRL_FLAMES_WGSL],
    [MOTION_FLAME_JET, wgslMotions.MOTION_FLAME_JET_WGSL],
    [MOTION_SPORE_SWARM, wgslMotions.MOTION_SPORE_SWARM_WGSL],
    [MOTION_POISON_BUBBLES, wgslMotions.MOTION_POISON_BUBBLES_WGSL],
    [MOTION_POISON_POP_RINGS, wgslMotions.MOTION_POISON_POP_RINGS_WGSL],
    [MOTION_POISON_DROPS, wgslMotions.MOTION_POISON_DROPS_WGSL],
    [MOTION_GROUND_CRACKS, wgslMotions.MOTION_GROUND_CRACKS_WGSL],
    [MOTION_GROUND_ROCKS, wgslMotions.MOTION_GROUND_ROCKS_WGSL],
    [MOTION_GROUND_PUFFS, wgslMotions.MOTION_GROUND_PUFFS_WGSL],
    [MOTION_RECOVERY_MOTES, wgslMotions.MOTION_RECOVERY_MOTES_WGSL],
    [MOTION_ICE_SPIKES, wgslMotions.MOTION_ICE_SPIKES_WGSL],
    [MOTION_ICE_RINGS, wgslMotions.MOTION_ICE_RINGS_WGSL],
    [MOTION_ICE_MIST, wgslMotions.MOTION_ICE_MIST_WGSL],
    [MOTION_ICE_SPARKS, wgslMotions.MOTION_ICE_SPARKS_WGSL],
    [MOTION_EXPLOSION_DEBRIS, wgslMotions.MOTION_EXPLOSION_DEBRIS_WGSL],
    [MOTION_EXPLOSION_SMOKE, wgslMotions.MOTION_EXPLOSION_SMOKE_WGSL],
    [MOTION_AIR_BLADES, wgslMotions.MOTION_AIR_BLADES_WGSL],
    [MOTION_AIR_FEATHERS, wgslMotions.MOTION_AIR_FEATHERS_WGSL],
    [MOTION_AIR_EMBERS, wgslMotions.MOTION_AIR_EMBERS_WGSL],
    [MOTION_PROJECTILE_WAKE, wgslMotions.MOTION_PROJECTILE_WAKE_WGSL],
    [MOTION_PROJECTILE_ORBIT, wgslMotions.MOTION_PROJECTILE_ORBIT_WGSL],
    [MOTION_PROJECTILE_RING, wgslMotions.MOTION_PROJECTILE_RING_WGSL],
    [MOTION_PROJECTILE_BLADES, wgslMotions.MOTION_PROJECTILE_BLADES_WGSL],
    [MOTION_PROJECTILE_FEATHERS, wgslMotions.MOTION_PROJECTILE_FEATHERS_WGSL],
    [MOTION_PROJECTILE_TRAIL, wgslMotions.MOTION_PROJECTILE_TRAIL_WGSL],
    [MOTION_PROJECTILE_ORBIT_XZ, wgslMotions.MOTION_PROJECTILE_ORBIT_XZ_WGSL],
    [MOTION_PROJECTILE_SPIN_RING, wgslMotions.MOTION_PROJECTILE_SPIN_RING_WGSL],
    [MOTION_PROJECTILE_WISPS, wgslMotions.MOTION_PROJECTILE_WISPS_WGSL],
    [MOTION_PROJECTILE_EYES, wgslMotions.MOTION_PROJECTILE_EYES_WGSL],
    [MOTION_PROJECTILE_BUBBLE, wgslMotions.MOTION_PROJECTILE_BUBBLE_WGSL],
    [MOTION_ROCK_BEAM_SPIKES, wgslMotions.MOTION_ROCK_BEAM_SPIKES_WGSL],
    [MOTION_BEAM_WISPS, wgslMotions.MOTION_BEAM_WISPS_WGSL],
    [MOTION_BEAM_RINGS, wgslMotions.MOTION_BEAM_RINGS_WGSL],
    [MOTION_BEAM_EYES, wgslMotions.MOTION_BEAM_EYES_WGSL],
    [MOTION_MELEE_LEAVES, wgslMotions.MOTION_MELEE_LEAVES_WGSL],
    [MOTION_MELEE_PUFFS, wgslMotions.MOTION_MELEE_PUFFS_WGSL],
    [MOTION_PROJECTILE_LEAF_RING, wgslMotions.MOTION_PROJECTILE_LEAF_RING_WGSL],
    [MOTION_PROJECTILE_ARCS, wgslMotions.MOTION_PROJECTILE_ARCS_WGSL],
    [MOTION_IMPACT_RADIAL, wgslMotions.MOTION_IMPACT_RADIAL_WGSL],
    [MOTION_IMPACT_RINGS, wgslMotions.MOTION_IMPACT_RINGS_WGSL],
    [MOTION_FIGHTING_LINES, wgslMotions.MOTION_FIGHTING_LINES_WGSL],
    [MOTION_FIGHTING_CORES, wgslMotions.MOTION_FIGHTING_CORES_WGSL],
    [MOTION_IMPACT_PUFFS, wgslMotions.MOTION_IMPACT_PUFFS_WGSL],
    [MOTION_FIRE_BURST_FLAMES, wgslMotions.MOTION_FIRE_BURST_FLAMES_WGSL],
    [MOTION_FIRE_BURST_SPARKS, wgslMotions.MOTION_FIRE_BURST_SPARKS_WGSL],
    [MOTION_JAW_SHARDS, wgslMotions.MOTION_JAW_SHARDS_WGSL],
    [MOTION_GHOST_WISPS, wgslMotions.MOTION_GHOST_WISPS_WGSL],
    [MOTION_GHOST_EYES, wgslMotions.MOTION_GHOST_EYES_WGSL],
    [MOTION_SPECTRAL_EYES, wgslMotions.MOTION_SPECTRAL_EYES_WGSL],
    [MOTION_RING, wgslMotions.MOTION_RING_WGSL],
    [MOTION_PSYCHIC_WAVE, wgslMotions.MOTION_PSYCHIC_WAVE_WGSL]
  ]);
  return motionWgslSources;
}

/** Identificador corto y estable de un `MOTION_*` (el código GLSL es largo). */
export function effectMotionKey(motion: string): string {
  let hash = 0;
  for (let index = 0; index < motion.length; index++) {
    hash = (hash * 31 + motion.charCodeAt(index)) | 0;
  }
  return (hash >>> 0).toString(36);
}

function applyEffectShader(
  material: pc.StandardMaterial,
  motion: string,
  buildGLSL: (motion: string) => string,
  buildWGSL: (motion: string) => string,
  mode: 'instanced' | 'vertex'
): void {
  // El nombre viaja hasta `getShaderVariant`: la instrumentación GPU lo usa
  // para decir qué animación estrena el programa (en vez de `fx:basic` a
  // secas). Se conserva el prefijo del material y se sustituye el sufijo.
  const baseName = material.name.split('|')[0] || 'fx';
  material.name = `${baseName}|${mode}:m${effectMotionKey(motion)}`;
  material
    .getShaderChunks(pc.SHADERLANGUAGE_GLSL)
    .set('transformCoreVS', buildGLSL(motion));

  const wgslMotion = getMotionWgslSources().get(motion);
  if (wgslMotion) {
    material
      .getShaderChunks(pc.SHADERLANGUAGE_WGSL)
      .set('transformCoreVS', buildWGSL(wgslMotion));
  } else {
    // Sin gemelo WGSL el material se quedaría con el chunk del motor en
    // WebGPU: no falla, pero la animación desaparece. Mejor avisar.
    console.error(
      'Efecto sin versión WGSL; en WebGPU no se animará. Añádelo a effectMotionsWGSL.ts y a MOTION_WGSL_SOURCES.'
    );
  }
  material.update();
}

/** Añade a un material el shader de instancing con la animación indicada. */
export function applyInstancedEffectShader(
  material: pc.StandardMaterial,
  motion: string
): void {
  material.userAttributes.set(ATTR_ANIM0, 'instance_anim0');
  material.userAttributes.set(ATTR_ANIM1, 'instance_anim1');
  material.userAttributes.set(ATTR_ANIM2, 'instance_anim2');
  applyEffectShader(material, motion, instancedChunk, instancedChunkWGSL, 'instanced');
}

/** Añade a un material una deformación de vértices por shader, sin instancing. */
export function applyVertexEffectShader(
  material: pc.StandardMaterial,
  motion: string
): void {
  applyEffectShader(material, motion, vertexChunk, vertexChunkWGSL, 'vertex');
}

/**
 * Lote de instancias.
 *
 * El material se comparte con el efecto: `CombatFx.update()` sigue llamando a
 * `material.update()` una vez por material, no una por instancia. El buffer de
 * instancias es estático; la animación se resuelve con `uEffectTime`.
 */
export class EffectBatch {
  readonly entity: pc.Entity;
  readonly material: pc.StandardMaterial;
  private readonly buffer: pc.VertexBuffer | null;

  constructor(options: EffectBatchOptions) {
    const { app, parent, mesh, material, instances, motion } = options;
    const device = app.graphicsDevice;
    const count = instances.length;
    if (count === 0) {
      this.entity = new pc.Entity('gpu-effect-batch-empty');
      this.material = material;
      this.buffer = null;
      return;
    }

    const data = new Float32Array(count * INSTANCE_FLOATS);
    const position = new pc.Vec3();
    const rotation = new pc.Quat();
    const scale = new pc.Vec3();
    const matrix = new pc.Mat4();

    for (let index = 0; index < count; index++) {
      const instance = instances[index];
      const offset = index * INSTANCE_FLOATS;
      position.set(instance.x ?? 0, instance.y ?? 0, instance.z ?? 0);
      rotation.setFromEulerAngles(
        instance.rx ?? 0,
        instance.ry ?? 0,
        instance.rz ?? 0
      );
      scale.set(instance.sx ?? 1, instance.sy ?? 1, instance.sz ?? 1);
      matrix.setTRS(position, rotation, scale);
      data.set(matrix.data, offset);

      const anim0 = instance.anim0 ?? [0, 0, 0, 0];
      const anim1 = instance.anim1 ?? [0, 0, 0, 0];
      const anim2 = instance.anim2 ?? [0, 0, 0, 0];
      data[offset + 16] = anim0[0];
      data[offset + 17] = anim0[1];
      data[offset + 18] = anim0[2];
      data[offset + 19] = anim0[3];
      data[offset + 20] = anim1[0];
      data[offset + 21] = anim1[1];
      data[offset + 22] = anim1[2];
      data[offset + 23] = anim1[3];
      data[offset + 24] = anim2[0];
      data[offset + 25] = anim2[1];
      data[offset + 26] = anim2[2];
      data[offset + 27] = anim2[3];
    }

    this.buffer = acquireInstanceBuffer(
      device,
      getInstanceFormat(device),
      count,
      data
    );

    applyInstancedEffectShader(material, motion);
    material.setParameter('uEffectTime', 0);
    material.setParameter('uEffectLife', options.life ?? 1);
    material.setParameter('uEffectRadius', options.radius ?? 1);
    material.setParameter('uEffectOpacity', 1);
    const params = options.params ?? [0, 0, 0, 0];
    material.setParameter('uEffectParam0', params[0]);
    material.setParameter('uEffectParam1', params[1]);
    material.setParameter('uEffectParam2', params[2]);
    material.setParameter('uEffectParam3', params[3]);
    material.update();

    const instance = new pc.MeshInstance(mesh, material);
    instance.castShadows = false;
    instance.receiveShadows = false;
    instance.setInstancing(this.buffer, false);

    const entity = new pc.Entity('gpu-effect-batch');
    entity.addComponent('render');
    const render = entity.render!;
    render.castShadows = false;
    render.receiveShadows = false;
    render.meshInstances = [instance];
    parent.addChild(entity);
    entity.on('destroy', () => {
      if (this.buffer) releaseInstanceBuffer(device, this.buffer);
    });

    this.entity = entity;
    this.material = material;
  }

  setTime(time: number): void {
    this.material.setParameter('uEffectTime', time);
  }

  setOpacity(opacity: number): void {
    this.material.opacity = opacity;
    this.material.setParameter('uEffectOpacity', opacity);
  }

  setRadius(radius: number): void {
    this.material.setParameter('uEffectRadius', radius);
  }

  setParams(a: number, b: number, c: number, d: number): void {
    this.material.setParameter('uEffectParam0', a);
    this.material.setParameter('uEffectParam1', b);
    this.material.setParameter('uEffectParam2', c);
    this.material.setParameter('uEffectParam3', d);
  }
}

/** Lote estático: la transformación de cada instancia ya viene en su matriz. */
export const MOTION_STATIC = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  return base;
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Animación de hojas en espiral de `Lluevehojas`. */
export const MOTION_GRASS_LEAVES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float p = fract(uEffectTime * a0.w + a0.z);
  float angle = a0.x + uEffectTime * 7.2 + p * 2.6 * EFFECT_PI;
  float funnel = 0.45 + 0.55 * p;
  float dist = uEffectRadius * a0.y * funnel;
  float y = 0.05 + p * uEffectRadius * 0.45;
  float fade = min(1.0, p / 0.1) * min(1.0, (1.0 - p) / 0.18);
  float envelope = effectEnvelope(0.12, 0.25);
  float pulse = 0.8 + sin(uEffectTime * 6.0 + a0.z * 10.0) * 0.2;
  float s = max(0.0001, a1.y * fade * pulse * envelope);
  float pitch = sin(uEffectTime * 2.4 + a0.z * 6.28318530718) * 22.0 * EFFECT_DEG;
  float yaw = (a1.z + uEffectTime * 900.0 * a1.x + p * 540.0) * EFFECT_DEG;
  float roll = cos(uEffectTime * 2.0 + a0.z * 6.28318530718) * 18.0 * EFFECT_DEG;
  return effectTRS(
    vec3(cos(angle) * dist, y, sin(angle) * dist),
    vec3(s, s * 1.75, s),
    effectEuler(pitch, yaw, roll)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Nubes del huracán de `Ciclón`: suben y bajan y respiran en escala. */
export const MOTION_CYCLONE_PUFFS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float bob = sin(uEffectTime * 2.6 + a0.x) * (0.03 + a0.y * 0.012);
  float pulse = 0.9 + sin(uEffectTime * 3.2 + a0.x) * 0.1;
  mat4 result = base;
  result[3].y += bob;
  return result * effectScale(vec3(pulse));
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Llamas de `Onda Ígnea` y `Llama Final`: crecen, parpadean y se mecen. */
export const MOTION_HEAT_FLAMES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float growIn = max(0.0001, uEffectParam2);
  float delay = fract(a0.x) * growIn * 0.3;
  float localIn = clamp((uEffectTime - delay) / growIn, 0.0, 1.0);
  float envelope = effectEnvelope(uEffectParam0, uEffectParam1);
  float flicker = 0.88 + sin(uEffectTime * 11.0 + a0.x * 1.7) * 0.12;
  float sway = sin(uEffectTime * 6.5 + a0.x) * 0.2;
  float scale = max(0.001, localIn * envelope);
  float yaw = (a0.w + uEffectTime * 10.0 + sin(uEffectTime * 3.0 + a0.x) * 10.0) * EFFECT_DEG;
  float roll = sin(uEffectTime * 4.0 + a0.x) * 7.0 * EFFECT_DEG;
  vec3 pos = vec3(
    cos(a0.y) * a0.z,
    max(0.0, sway * uEffectRadius * 0.05),
    sin(a0.y) * a0.z
  );
  return effectTRS(
    pos,
    vec3(a1.x * scale * flicker, a1.y * scale * (1.05 + sway), a1.x * scale * flicker),
    effectEuler(0.0, yaw, roll)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Brasas de `Onda Ígnea`: suben, se abren y se apagan. */
export const MOTION_HEAT_EMBERS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float progress = min(1.0, uEffectTime / max(0.2, uEffectLife * 0.8));
  float angle = a0.x + uEffectTime * 1.6;
  float dist = a0.y * (0.5 + progress * 0.7);
  float fade = max(0.0, 1.0 - progress);
  float s = max(0.0001, a1.x * fade);
  return effectTRS(
    vec3(cos(angle) * dist, 0.18 + progress * a0.z, sin(angle) * dist),
    vec3(s),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Aspas de viento sobre las llamas: giran, crecen y respiran. */
export const MOTION_HEAT_BLADES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float envelope = effectEnvelope(uEffectParam0, uEffectParam1);
  float grow = 1.0 - pow(1.0 - min(1.0, uEffectTime / max(0.0001, uEffectParam2)), 2.0);
  float scale = a0.x * uEffectRadius * (0.7 + grow * 0.45) * (0.85 + sin(uEffectTime * 7.0 + a0.y) * 0.12) * envelope;
  float yaw = (uEffectTime * 40.0 + a0.y * 60.0) * EFFECT_DEG;
  float roll = sin(uEffectTime * 4.0 + a0.y) * 18.0 * EFFECT_DEG;
  return effectTRS(
    base[3].xyz,
    vec3(max(0.0001, scale)),
    effectEuler(90.0 * EFFECT_DEG, yaw, roll)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Salpicaduras de Marea: emergen brevemente al paso de la cresta. */
export const MOTION_WATER_JETS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float phase = uEffectTime * a0.w * 6.283185;
  vec2 pos = a0.xy / max(0.001, uEffectRadius);
  float chop = sin(pos.x * 13.0 + pos.y * 8.0 - phase * 0.46)
             + sin(pos.y * 17.0 - pos.x * 6.0 + phase * 0.33);
  float wave = smoothstep(0.28, 1.0, sin(phase + a0.z - 0.38 * chop));
  float burst = max(0.0001, wave * effectEnvelope(0.14, 0.26));
  float height = a1.y * burst * (1.0 + 0.18 * chop);
  float width = a1.x * burst;
  float yaw = (a1.z + sin(uEffectTime * 1.2 + a0.z) * 5.0) * EFFECT_DEG;
  return effectTRS(
    vec3(a0.x, 0.0, a0.y) * (1.0 + 0.068 * burst),
    vec3(width, height, width),
    effectRotY(yaw)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/**
 * Anillos de `Pulso Primigenio`: cada instancia se expande con su propio
 * retardo y se funde contrayendo el tubo del toro hacia su línea central. Así
 * el anillo se afina sin encogerse y la onda no parece retroceder.
 * `anim0 = [nacimiento, crecimiento, escala inicial, escala final]`.
 * `anim1 = [fundido de entrada, altura, deriva vertical, 0]`.
 * `uEffectParam0` es la espera antes de fundirse y `uEffectParam1` el fundido.
 */
export const MOTION_PRIMORDIAL_RING = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = max(0.0, uEffectTime - a0.x);
  float progress = clamp(local / max(a0.y, 0.0001), 0.0, 1.0);
  float ease = 1.0 - pow(1.0 - progress, 3.0);
  float scale = uEffectRadius * 2.0 * mix(a0.z, a0.w, ease);
  float y = a1.y + a1.z * ease;
  return effectTRS(
    vec3(base[3].x, y, base[3].z),
    vec3(scale, 1.0, scale),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  float local = uEffectTime - a0.x;
  float rise = clamp(local / max(a1.x, 0.0001), 0.0, 1.0);
  float fall = clamp(
    (a0.y + uEffectParam0 + uEffectParam1 - local) /
      max(uEffectParam1, 0.0001),
    0.0,
    1.0
  );
  float fade = min(rise, fall);
  vec2 radial = vertexPosition.xz;
  vec2 dir = dot(radial, radial) > 0.000001 ? normalize(radial) : vec2(0.0);
  vec3 center = vec3(dir.x * 0.5, 0.0, dir.y * 0.5);
  return center + (vertexPosition - center) * max(0.0, fade);
}
`;

/**
 * Cúpula de presión de `Pulso Primigenio`: cada pulso abre una semiesfera de
 * agua comprimida que crece desde el suelo, respira con una ondulación por
 * latitud y colapsa antes del golpe siguiente. No hay columnas ni chorros: el
 * volumen es la propia cúpula.
 *
 * `anim0 = [nacimiento, subida, mantenimiento, caída]`.
 * `anim1 = [escala máxima, escala en Y, amplitud de ondulación, fase]`.
 */
export const MOTION_PRESSURE_DOME = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float beat = effectBeat(a0.x, a0.y, a0.z, a0.w);
  float breathe = 1.0 + sin(uEffectTime * 9.0 + a1.w) * a1.z * beat;
  float scale = max(0.0001, uEffectRadius * a1.x * beat * breathe);
  return effectTRS(
    base[3].xyz,
    vec3(scale, scale * a1.y, scale),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  // Ondulación por latitud: la cáscara vibra como una membrana a presión. La
  // base queda anclada al suelo para que la cúpula no se despegue.
  float lat = asin(clamp(vertexPosition.y, 0.0, 1.0));
  float wave = sin(lat * 12.0 - uEffectTime * 10.0 + a1.w);
  float weight = smoothstep(0.0, 0.18, vertexPosition.y);
  float bulge = 1.0 + wave * a1.z * 0.9 * weight;
  return vec3(
    vertexPosition.x * bulge,
    vertexPosition.y * (1.0 + wave * a1.z * 0.35 * weight),
    vertexPosition.z * bulge
  );
}
`;

/**
 * Banda de refracción sobre la cúpula de `Pulso Primigenio`: un toro que sigue
 * la escala del pulso y se coloca a una latitud concreta de la semiesfera.
 * Así el anillo queda pegado a la superficie mientras la cúpula crece.
 *
 * `anim0 = [nacimiento, subida, mantenimiento, caída]`.
 * `anim1 = [altura 0..1, escala XZ, escala Y, retardo]`.
 */
export const MOTION_PRESSURE_BAND = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float birth = a0.x + a1.w;
  float hold = max(0.0, a0.z - a1.w);
  float fall = max(0.0001, a0.w - a1.w);
  float beat = effectBeat(birth, a0.y, hold, fall);
  float h = clamp(a1.x, 0.0, 0.995);
  float xzScale = max(0.0001, uEffectRadius * a1.y * beat);
  float yScale = max(0.0001, uEffectRadius * a1.z * beat);
  float ringRadius = xzScale * sqrt(max(0.0, 1.0 - h * h));
  float y = yScale * h;
  return effectTRS(
    vec3(base[3].x, y, base[3].z),
    vec3(max(0.0001, ringRadius * 2.0), 1.0, max(0.0001, ringRadius * 2.0)),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  // Pequeña ondulación azimutal para que la banda no sea un círculo rígido.
  float r = length(vertexPosition.xz);
  if (r <= 0.0001) return vertexPosition;
  float wave = sin(atan(vertexPosition.z, vertexPosition.x) * 5.0 + uEffectTime * 3.0 + a1.w);
  vec2 dir = vertexPosition.xz / r;
  vec2 offset = dir * wave * 0.008;
  return vec3(vertexPosition.x + offset.x, vertexPosition.y, vertexPosition.z + offset.y);
}
`;

/**
 * Gotas suspendidas dentro de la cúpula de `Pulso Primigenio`: orbitan a
 * distintas alturas y radios, siempre dentro del volumen, sin salir hacia
 * arriba. Se encogen en los huecos entre pulsos.
 *
 * `anim0 = [ángulo, radio 0..1, altura 0..1, velocidad angular]`.
 * `anim1 = [tamaño, fase vertical, 0, 0]`.
 */
export const MOTION_PRESSURE_ORBIT = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  // Los dos beats replican los tiempos de spawnPrimordialPulseAoe. Las gotas
  // siguen el máximo para no desaparecer en el cruce entre pulsos.
  float beat = max(
    effectBeat(0.0, 0.06, 0.3, 0.16),
    effectBeat(0.36, 0.14, 0.64, 0.32)
  );
  float angle = a0.x + uEffectTime * a0.w;
  float heightNorm = clamp(0.08 + a0.z * 0.84, 0.0, 0.96);
  float height = uEffectRadius * 0.42 * beat;
  float radius = uEffectRadius * a0.y * sqrt(max(0.0, 1.0 - heightNorm * heightNorm)) * beat;
  float bob = sin(uEffectTime * 3.1 + a1.y) * 0.06 * beat;
  float size = max(
    0.0001,
    a1.x * beat * (0.72 + 0.28 * sin(uEffectTime * 5.0 + a1.y))
  );
  return effectTRS(
    vec3(
      base[3].x + cos(angle) * radius,
      heightNorm * height + bob,
      base[3].z + sin(angle) * radius
    ),
    vec3(size),
    effectRotY(angle)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/**
 * Estanque de `Pulso Primigenio`: disco que crece, respira y se desvanece con
 * el envelope global. `anim0 = [velocidad de respiración, fase, 0, 0]`;
 * `anim1 = [escala inicial, escala final, amplitud, 0]`.
 * `uEffectParam0` es la duración del crecimiento y `uEffectParam1/2` los
 * fundidos de entrada y salida.
 */
export const MOTION_PRIMORDIAL_POOL = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float grow = clamp(uEffectTime / max(uEffectParam0, 0.0001), 0.0, 1.0);
  float ease = 1.0 - pow(1.0 - grow, 3.0);
  float breathe = 1.0 + sin(uEffectTime * a0.x * 6.28318530718 + a0.y) * a1.z;
  float envelope = effectEnvelope(uEffectParam1, uEffectParam2);
  float scale = uEffectRadius * 2.0 * mix(a1.x, a1.y, ease) * breathe * envelope;
  return effectTRS(base[3].xyz, vec3(scale, 1.0, scale), effectRotY(0.0));
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Esquirlas de `Psíquico`: salen del centro, giran y se desvanecen. */
export const MOTION_PSYCHIC_SHARDS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float travel = max(0.0001, a1.x);
  float local = clamp((uEffectTime - a0.w) / travel, 0.0, 1.0);
  float ease = 1.0 - (1.0 - local) * (1.0 - local);
  float distance = a0.z * ease;
  float angle = a0.x + sin(uEffectTime * 3.0 + a1.z) * 0.06;
  float y = 0.4 + a0.y * ease * uEffectRadius * 0.45;
  float fadeOut = min(1.0, max(0.0, (uEffectLife - uEffectTime) / max(0.0001, uEffectLife * 0.45)));
  float fade = min(1.0, local / 0.1) * min(1.0, (1.0 - local) / 0.25);
  float s = max(0.0001, a1.y * (0.6 + ease * 0.9) * max(0.0, fade) * fadeOut);
  float pitch = (uEffectTime * 160.0 + a1.z * 30.0) * EFFECT_DEG;
  float yaw = (uEffectTime * 210.0 + a1.z * 40.0) * EFFECT_DEG;
  float roll = sin(uEffectTime * 5.0 + a1.z) * 24.0 * EFFECT_DEG;
  return effectTRS(
    vec3(cos(angle) * distance, y, sin(angle) * distance),
    vec3(s),
    effectEuler(pitch, yaw, roll)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/**
 * Cuerpo del haz de `Psíquico`: tres esferas estiradas (halo, cuerpo y núcleo)
 * crecen desde el lanzador hasta la punta. La longitud viaja en
 * `uEffectParam0`; el ancho de cada capa en `anim0.x`. Todo se anima en el
 * vertex shader, sin transformar entidades por frame.
 */
export const MOTION_PSYCHIC_BEAM_BODY = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float reveal = 1.0 - pow(1.0 - min(1.0, uEffectTime / 0.1), 2.0);
  float length = max(0.0001, uEffectParam0 * reveal);
  float pulse = 0.9 + sin(uEffectTime * 34.0) * 0.08;
  float fade = effectEnvelope(0.05, 0.22);
  float width = max(0.0001, a0.x * pulse * fade);
  return effectTRS(
    vec3(0.0, 0.0, length * 0.5),
    vec3(width, width, length),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/**
 * Aros del haz de `Psíquico`: recorren la línea, se mecen, giran y se ondulan
 * en el vertex shader. `uEffectParam0` es la longitud del haz, `uEffectParam1`
 * el ancho de la habilidad y `uEffectParam2` la amplitud de la ondulación.
 * `anim0 = [offset, inclinación, giro, fase]`; `anim1.x` es la escala base.
 */
export const MOTION_PSYCHIC_BEAM_RINGS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float time = uEffectTime;
  float reveal = 1.0 - pow(1.0 - min(1.0, time / 0.1), 2.0);
  float path = fract(time * 2.5 + a0.x);
  float sway = uEffectParam1 * 0.22;
  float pulse = 0.9 + sin(time * 34.0) * 0.08;
  float fade = effectEnvelope(0.04, 0.22);
  float scale = max(
    0.0001,
    a1.x * (0.7 + pulse * 0.5) *
    (0.55 + sin(path * EFFECT_PI) * 0.9) * fade
  );
  vec3 position = vec3(
    sin(time * 9.0 + a0.x * 6.28318530718) * sway,
    cos(time * 7.0 + a0.x * 6.28318530718) * sway,
    uEffectParam0 * reveal * (0.06 + path * 0.94)
  );
  float tilt = (90.0 + a0.y) * EFFECT_DEG;
  float swayYaw = sin(time * 5.0 + a0.x * 6.0) * 18.0 * EFFECT_DEG;
  float spin = (time * a0.z + a0.x * 180.0) * EFFECT_DEG;
  return effectTRS(position, vec3(scale), effectEuler(tilt, swayYaw, spin));
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  float angle = atan(vertexPosition.x, vertexPosition.z);
  float wave = sin(angle * 4.0 + uEffectTime * 11.0 + a0.w * 6.28318530718);
  return vec3(
    vertexPosition.x,
    vertexPosition.y + wave * uEffectParam2,
    vertexPosition.z
  );
}
`;

/**
 * Fogonazos del haz de `Psíquico`: `anim0 = [z, retardo, escala, giroX]`.
 * Las esferas y los aros crecen y se apagan al alcanzar su punto.
 */
export const MOTION_PSYCHIC_BEAM_FLASH = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = clamp((uEffectTime - a0.y) / 0.16, 0.0, 1.0);
  float ease = 1.0 - pow(1.0 - local, 2.0);
  float fade = effectEnvelope(0.02, 0.2);
  float scale = max(
    0.0001,
    a0.z * (0.35 + ease * 0.65) * (1.0 - local) * fade
  );
  return effectTRS(
    vec3(0.0, 0.0, a0.x),
    vec3(scale),
    effectRotX(a0.w * EFFECT_DEG)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/**
 * Aros de la esfera de `Psíquico`: miran a cámara, giran y crecen alrededor
 * del objetivo y se ondulan en el vertex shader. `anim0 = [offsetX, offsetY,
 * tamaño, retardo]`; `anim1 = [giro, fase, 0, 0]`. `uEffectParam0` es la altura
 * del centro y `uEffectParam2` la amplitud de la ondulación.
 */
export const MOTION_PSYCHIC_ORB_RINGS = `
#ifndef LINEAR_DEPTH
uniform mat4 matrix_view;
#endif

mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float time = uEffectTime;
  float local = clamp((time - a0.w) / 0.22, 0.0, 1.0);
  float ease = 1.0 - pow(1.0 - local, 2.0);
  float fade = effectEnvelope(0.04, 0.26);
  float scale = max(
    0.0001,
    a0.z * (0.22 + 0.78 * ease) *
    (0.98 + sin(time * 11.0 + a1.y) * 0.02) * fade
  );
  vec3 right = vec3(matrix_view[0][0], matrix_view[1][0], matrix_view[2][0]);
  vec3 up = vec3(matrix_view[0][1], matrix_view[1][1], matrix_view[2][1]);
  vec3 forward = vec3(matrix_view[0][2], matrix_view[1][2], matrix_view[2][2]);
  float spin = (time * a1.x + a1.y * 41.0) * EFFECT_DEG;
  vec3 spinRight = right * cos(spin) + up * sin(spin);
  vec3 spinUp = up * cos(spin) - right * sin(spin);
  mat4 billboard = mat4(
    vec4(spinRight, 0.0),
    vec4(forward, 0.0),
    vec4(spinUp, 0.0),
    vec4(0.0, 0.0, 0.0, 1.0)
  );
  vec3 position = vec3(0.0, uEffectParam0, 0.0) + right * a0.x + up * a0.y;
  return effectTRS(position, vec3(scale), billboard);
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  float angle = atan(vertexPosition.x, vertexPosition.z);
  float wave = sin(angle * 5.0 + uEffectTime * 11.0 + a1.y * 6.28318530718);
  vec2 radial = normalize(vertexPosition.xz);
  return vec3(
    vertexPosition.x + radial.x * wave * uEffectParam2,
    vertexPosition.y,
    vertexPosition.z + radial.y * wave * uEffectParam2
  );
}
`;

/**
 * Rayos del impacto psíquico: salen del núcleo, se estiran y se apagan.
 * `anim0 = [ángulo, longitud, altura, retardo]`; `anim1.x` es el grosor.
 * `uEffectParam0` es la altura del centro.
 */
export const MOTION_PSYCHIC_RAYS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = clamp((uEffectTime - a0.w) / 0.24, 0.0, 1.0);
  float ease = 1.0 - pow(1.0 - local, 3.0);
  float fadeIn = min(1.0, local * 4.0);
  float fadeOut = min(
    1.0,
    max(0.0, (uEffectLife - uEffectTime) / 0.28)
  );
  float fade = fadeIn * fadeOut;
  float length = max(0.0001, a0.y * ease);
  float distance = 0.08 + length * 0.5;
  float thickness = max(0.0001, a1.x * fade);
  return effectTRS(
    vec3(
      sin(a0.x) * distance,
      uEffectParam0 + a0.z * ease,
      cos(a0.x) * distance
    ),
    vec3(thickness, thickness, max(0.0001, length * fade)),
    effectRotY(a0.x)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/**
 * Esfera de `Psíquico`: crece de golpe alrededor del objetivo y se apaga.
 * `anim0 = [diámetro, retardo, tiempo de crecimiento, fundido temprano]`.
 * `uEffectParam0` es la altura del centro y `uEffectParam1` la duración del
 * fundido final. Un `anim0.w` mayor que cero permite que el núcleo se apague
 * antes que la esfera.
 */
export const MOTION_PSYCHIC_SHELL = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = clamp((uEffectTime - a0.y) / max(0.0001, a0.z), 0.0, 1.0);
  float ease = 1.0 - pow(1.0 - local, 2.0);
  float lifeFade = effectEnvelope(0.05, uEffectParam1);
  float earlyFade = a0.w > 0.0
    ? max(0.0, 1.0 - (uEffectTime - a0.y) / max(0.0001, a0.w))
    : 1.0;
  float scale = max(0.0001, a0.x * (0.35 + 0.65 * ease) * lifeFade * earlyFade);
  return effectTRS(
    vec3(0.0, uEffectParam0, 0.0),
    vec3(scale),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/**
 * Aro exterior de `Psíquico` orientado a cámara: usa la matriz de vista para
 * que el círculo se lea de frente en cada vista del splitscreen. Comparte la
 * animación de crecimiento de la esfera. `anim0 = [diámetro, retardo,
 * crecimiento, fundido temprano]`; `uEffectParam0` es la altura del centro.
 */
export const MOTION_PSYCHIC_RIM = `
#ifndef LINEAR_DEPTH
uniform mat4 matrix_view;
#endif

mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = clamp((uEffectTime - a0.y) / max(0.0001, a0.z), 0.0, 1.0);
  float ease = 1.0 - pow(1.0 - local, 2.0);
  float lifeFade = effectEnvelope(0.05, uEffectParam1);
  float earlyFade = a0.w > 0.0
    ? max(0.0, 1.0 - (uEffectTime - a0.y) / max(0.0001, a0.w))
    : 1.0;
  float scale = max(0.0001, a0.x * (0.35 + 0.65 * ease) * lifeFade * earlyFade);
  vec3 right = vec3(matrix_view[0][0], matrix_view[1][0], matrix_view[2][0]);
  vec3 up = vec3(matrix_view[0][1], matrix_view[1][1], matrix_view[2][1]);
  vec3 forward = vec3(matrix_view[0][2], matrix_view[1][2], matrix_view[2][2]);
  mat4 billboard = mat4(
    vec4(right, 0.0),
    vec4(forward, 0.0),
    vec4(up, 0.0),
    vec4(0.0, 0.0, 0.0, 1.0)
  );
  return effectTRS(
    vec3(0.0, uEffectParam0, 0.0),
    vec3(scale),
    billboard
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Cristales de `Ventisca`: caen, se clavan y se asientan. */
export const MOTION_BLIZZARD_CRYSTALS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = (uEffectTime - a0.z) / max(0.0001, a0.w);
  if (local <= 0.0) {
    return effectTRS(base[3].xyz, vec3(0.0001), effectRotY(0.0));
  }
  float fall = min(1.0, local);
  float eased = fall * fall * fall;
  float y = a0.x + (a0.y - a0.x) * eased;
  bool landed = local >= 1.0;
  float settle = landed ? min(1.0, (uEffectTime - (a0.z + a0.w)) / 0.16) : 0.0;
  float endFade = min(1.0, max(0.0, (uEffectLife - uEffectTime) / 0.22));
  float appear = min(1.0, local * 6.0);
  float scale = appear * endFade;
  float extraTilt = landed ? sin(settle * EFFECT_PI) * 4.0 * EFFECT_DEG : 0.0;
  mat4 result = base;
  result[3].y += y;
  result = result * effectEuler(extraTilt, 0.0, 0.0);
  return result * effectScale(
    vec3(
      max(0.0001, a1.x * scale),
      max(0.0001, a1.y * scale),
      max(0.0001, a1.x * scale)
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Puffs de nieve que levantan los cristales al clavarse. */
export const MOTION_BLIZZARD_PUFFS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float puffLocal = clamp((uEffectTime - a0.y - a0.z) / 0.3, 0.0, 1.0);
  float envelope = effectEnvelope(0.12, 0.24);
  float scale = a0.x * (0.3 + puffLocal * 1.1) * max(0.0, 1.0 - puffLocal) * envelope;
  return effectTRS(
    base[3].xyz,
    vec3(max(0.0001, scale), max(0.0001, scale * 0.7), max(0.0001, scale)),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Copos de `Ventisca`: caen con deriva y se encogen. */
export const MOTION_SNOWFLAKES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float fall = min(1.0, uEffectTime / max(0.0001, a0.y));
  float drift = sin(uEffectTime * 1.7 + a0.z) * uEffectRadius * 0.07;
  float side = cos(uEffectTime * 1.4 + a0.z) * uEffectRadius * 0.07;
  float scale = a0.w * (1.0 - fall * 0.5) * max(0.0, 1.0 - fall);
  vec3 pos = vec3(
    base[3].x + drift,
    0.1 + a0.x * (1.0 - fall),
    base[3].z + side
  );
  return effectTRS(pos, vec3(max(0.0001, scale)), effectRotY(0.0));
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/**
 * Grietas de `Fisura`: se abren desde el centro y se afinan hacia la punta. El
 * pivote está en el extremo interior de la caja, así cada tramo crece hacia
 * fuera en lugar de estirarse simétricamente.
 */
export const MOTION_FISSURE_BRANCHES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = clamp((uEffectTime - a0.x) / 0.16, 0.0, 1.0);
  float open = 1.0 - pow(1.0 - local, 2.0);
  float fadeOut = min(1.0, max(0.0, (uEffectLife - uEffectTime) / 0.16));
  float scale = max(0.001, open * fadeOut);
  return base * effectScale(vec3(0.3 + scale * 0.7, 1.0, scale));
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  // z = 0 en el extremo interior y z = 1 en la punta.
  float z = vertexPosition.z + 0.5;
  float taper = 1.0 - z * 0.72;
  return vec3(vertexPosition.x * taper, vertexPosition.y, z);
}
`;

/** Losas del suelo que saltan y vuelven a posarse en `Fisura`. */
export const MOTION_FISSURE_SLABS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = clamp((uEffectTime - a0.x) / 0.18, 0.0, 1.0);
  float pop = 1.0 - pow(1.0 - local, 3.0);
  float fadeOut = min(1.0, max(0.0, (uEffectLife - uEffectTime) / 0.16));
  float scale = max(0.001, (0.35 + pop * 0.65) * fadeOut);
  float lift = sin(local * EFFECT_PI);
  float tilt = a0.y * lift * EFFECT_DEG;
  mat4 result = base;
  result[3].y += uEffectRadius * 0.018 * lift;
  result = result * effectScale(vec3(scale, scale, scale));
  result = result * effectEuler(tilt, 0.0, tilt * 0.45);
  return result;
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Estalagmitas de `Fisura`: brotan del fondo y se afilan al crecer. */
export const MOTION_FISSURE_SPIKES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = clamp((uEffectTime - a0.z) / 0.15, 0.0, 1.0);
  float pop = 1.0 - pow(1.0 - local, 3.0);
  float fadeOut = min(1.0, max(0.0, (uEffectLife - uEffectTime) / 0.16));
  float height = max(0.001, a0.x * pop * fadeOut);
  float width = max(0.001, a0.y * (0.55 + pop * 0.45) * fadeOut);
  mat4 result = base;
  // El cono está centrado: subirlo media altura deja la base en el fondo.
  result[3].y += height * 0.5;
  result = result * effectScale(vec3(width, height, width));
  result = result * effectEuler(
    a0.w * pop * EFFECT_DEG,
    0.0,
    a0.w * 0.3 * pop * EFFECT_DEG
  );
  return result;
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Piedras que salen despedidas del fondo en `Fisura`. */
export const MOTION_FISSURE_PEBBLES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = clamp((uEffectTime - a0.w) / 0.45, 0.0, 1.0);
  if (local <= 0.0) {
    return effectTRS(vec3(0.0), vec3(0.001), effectRotY(0.0));
  }
  float ease = 1.0 - pow(1.0 - local, 2.0);
  float distance = a0.y * ease;
  float y = -0.015 + sin(local * EFFECT_PI) * a0.z;
  float fadeOut = min(1.0, max(0.0, (uEffectLife - uEffectTime) / 0.16));
  float fadeIn = min(1.0, local * 6.0);
  float scale = a1.x * (1.0 - local * 0.35) * fadeOut * fadeIn;
  float pitch = local * 320.0 * EFFECT_DEG;
  float yaw = a0.x * EFFECT_DEG;
  float roll = local * a1.y * EFFECT_DEG;
  return effectTRS(
    vec3(sin(a0.x) * distance, y, cos(a0.x) * distance),
    vec3(max(0.001, scale), max(0.001, scale * 0.82), max(0.001, scale * 0.9)),
    effectEuler(pitch, yaw, roll)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Olas de choque del área psíquica: tres frentes con retardo. */
export const MOTION_PSYCHIC_RINGS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float progress = clamp(
    (uEffectTime - a0.x) / max(a0.y, 0.001),
    0.0,
    1.0
  );
  float ease = 1.0 - (1.0 - progress) * (1.0 - progress);
  float scale = max(0.01, uEffectRadius * 2.0 * ease);
  return effectTRS(
    vec3(0.0, a0.z, 0.0),
    vec3(scale, 1.0, scale),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/**
 * Materia atrapada por `Foso Oscuro`: nace en el borde alto del embudo, gira
 * alrededor del eje mientras cae y se estira en la tangente.
 *
 * anim0 = (fase, ángulo inicial, radio inicial, velocidad)
 * anim1 = (grosor, largo, inclinación, desfase)
 */
export const MOTION_DARK_VORTEX_INFALL = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float speed = max(0.12, a0.w);
  float p = fract(a0.x + uEffectTime * speed);
  float fall = p * p;
  float dist = mix(
    uEffectRadius * a0.z,
    uEffectRadius * 0.06,
    fall
  );
  float angle = a0.y + p * 8.4 + sin(p * 6.28318530718 + a1.w) * 0.18;
  float y = mix(uEffectParam0, 0.03, p) +
    sin(p * 3.14159265359) * a1.w * 0.025;
  float fadeIn = min(1.0, p / 0.08);
  float fadeOut = min(1.0, (1.0 - p) / 0.16);
  float envelope = effectEnvelope(0.05, 0.18);
  float s = max(0.0001, a1.x * fadeIn * fadeOut * envelope);
  float stretch = s * (1.0 + a1.y * 3.2);
  float yaw = -angle;
  float pitch = 12.0 * EFFECT_DEG + sin(angle) * 6.0 * EFFECT_DEG;
  float roll = sin(angle * 2.0 + uEffectTime) * 12.0 * EFFECT_DEG;
  return effectTRS(
    vec3(cos(angle) * dist, y, sin(angle) * dist),
    vec3(s, s, stretch),
    effectEuler(pitch, yaw, roll)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Olas de choque del cráter de `Excavar`. */
export const MOTION_BURROW_WAVES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float waveT = min(1.0, uEffectTime / 0.4);
  float wave = 1.0 - pow(1.0 - waveT, 3.0);
  float scale = max(
    0.001,
    uEffectRadius * 2.0 * (0.16 + wave * (0.56 + a0.x * 0.19))
  );
  return effectTRS(
    vec3(0.0, a0.y, 0.0),
    vec3(scale, 1.0, scale),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Grietas que se abren en el cráter de `Excavar`. */
export const MOTION_BURROW_CRACKS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float burst = 1.0 - pow(1.0 - min(1.0, uEffectTime / 0.12), 3.0);
  float reach = a0.y * burst;
  float width = max(0.001, a0.w * burst);
  return effectTRS(
    vec3(sin(a0.x) * reach * 0.5, 0.03, cos(a0.x) * reach * 0.5),
    vec3(width, 0.02, max(0.001, reach)),
    effectRotY(a0.x)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Losas que saltan del cráter de `Excavar`. */
export const MOTION_BURROW_SLABS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = clamp((uEffectTime - a1.y) / 0.55, 0.0, 1.0);
  float ease = 1.0 - pow(1.0 - local, 2.0);
  float distance = a0.y * ease;
  float height = sin(local * EFFECT_PI) * a0.w;
  float fade = min(1.0, local / 0.08) *
    max(0.0, 1.0 - max(0.0, local - 0.72) / 0.28);
  float scale = a0.z * fade;
  return effectTRS(
    vec3(sin(a0.x) * distance, 0.04 + height, cos(a0.x) * distance),
    vec3(
      max(0.001, scale),
      max(0.001, scale * 0.38),
      max(0.001, scale * 0.8)
    ),
    effectEulerZYX(
      a1.x * local * EFFECT_DEG,
      a0.x,
      a1.x * 0.45 * local * EFFECT_DEG
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Rocas despedidas por el cráter de `Excavar`. */
export const MOTION_BURROW_ROCKS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = clamp((uEffectTime - a1.y) / 0.7, 0.0, 1.0);
  float ease = 1.0 - pow(1.0 - local, 2.0);
  float distance = a0.y * ease;
  float height = sin(local * EFFECT_PI) * a0.w;
  float fade = max(0.0, 1.0 - local);
  float scale = a0.z * (1.0 - local * 0.35) * fade;
  return effectTRS(
    vec3(sin(a0.x) * distance, 0.1 + height, cos(a0.x) * distance),
    vec3(
      max(0.001, scale),
      max(0.001, scale * 0.82),
      max(0.001, scale * 0.94)
    ),
    effectEulerZYX(
      local * 300.0 * EFFECT_DEG,
      a0.x + local * a1.x * EFFECT_DEG,
      local * 190.0 * EFFECT_DEG
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Puffs de polvo que suben del cráter de `Excavar`. */
export const MOTION_BURROW_PUFFS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = clamp((uEffectTime - a1.y) / 0.6, 0.0, 1.0);
  float ease = 1.0 - pow(1.0 - local, 2.0);
  float distance = a0.y * ease;
  float rise = a0.w * ease;
  float fade = max(0.0, 1.0 - local);
  float scale = a0.z * (0.5 + ease * 1.5) * fade;
  return effectTRS(
    vec3(sin(a0.x) * distance, 0.12 + rise, cos(a0.x) * distance),
    vec3(max(0.001, scale), max(0.001, scale * 0.72), max(0.001, scale)),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Llamas del remolino de `Torbellino Ígneo`. */
export const MOTION_FIRE_WHIRL_FLAMES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float growIn = max(0.0001, uEffectParam2);
  float delay = fract(a0.w) * growIn * 0.25;
  float localIn = clamp((uEffectTime - delay) / growIn, 0.0, 1.0);
  float envelope = effectEnvelope(uEffectParam0, uEffectParam1);
  float scale = localIn * envelope;
  float angle = a0.x + uEffectTime * 2.8;
  float flicker = 0.85 + sin(uEffectTime * 9.0 + a0.w) * 0.15;
  float sway = sin(uEffectTime * 6.0 + a0.w) * 0.18;
  vec3 size = vec3(
    a1.x * scale * flicker,
    a1.y * scale * (1.05 + sway),
    a1.x * scale * flicker
  );
  float yaw = (90.0 - (angle * 180.0 / EFFECT_PI)) * EFFECT_DEG;
  float roll = sin(uEffectTime * 4.0 + a0.w) * 10.0 * EFFECT_DEG;
  return effectTRS(
    vec3(cos(angle) * a0.y, 0.0, sin(angle) * a0.y),
    size,
    effectEuler(a0.z * EFFECT_DEG, yaw, roll)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Llamarada de `Fuego Sagrado`: las lenguas viajan del vértice a la base del cono. */
export const MOTION_FLAME_JET = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float p = fract(uEffectTime * max(0.0001, a0.w) + a0.x);
  float distance = p * uEffectRadius;
  // uEffectParam0 = tan(semiángulo); a1.z = factor radial 0..1.
  float radius = distance * uEffectParam0 * a1.z;
  float azimuth = a0.y;
  float grow = mix(0.85, 1.45, p);
  float flicker = 0.86 + sin(uEffectTime * 19.0 + a0.x * 53.0) * 0.14;
  float fadeIn = smoothstep(0.0, 0.06, p);
  float fadeOut = 1.0 - smoothstep(0.86, 1.0, p);
  float envelope = effectEnvelope(uEffectParam1, uEffectParam2) * fadeIn * fadeOut;
  float scale = max(0.0001, envelope * grow * flicker);
  float yaw = (azimuth / EFFECT_DEG + uEffectTime * 100.0 + a0.x * 360.0) * EFFECT_DEG;
  float pitch = (20.0 + sin(uEffectTime * 4.5 + a0.x * 6.28318530718) * 12.0) * EFFECT_DEG;
  float roll = sin(uEffectTime * 5.5 + a0.x * 6.28318530718) * 13.0 * EFFECT_DEG;
  vec3 pos = vec3(
    sin(azimuth) * radius,
    max(0.12, uEffectParam3 + cos(azimuth) * radius * 0.72),
    distance
  );
  float size = uEffectRadius * scale;
  return effectTRS(
    pos,
    vec3(a1.x * size, a1.y * size, a1.x * size),
    effectEuler(pitch, yaw, roll)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/**
 * Cuerpo del chorro de `Aliento Ígneo`: tres conos anidados que crecen desde
 * la boca, ondulan como llamas y se retraen al final. La textura de llama queda
 * estática; el movimiento viene de la deformación de vértices.
 * `anim0 = [longitud, radio, fase, velocidad]`.
 * `uEffectParam0/1` son los fundidos de entrada y salida.
 */
export const MOTION_SACRED_FLAME_BODY = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float reveal = smoothstep(0.0, 0.12, uEffectTime);
  float fade = effectEnvelope(uEffectParam0, uEffectParam1);
  float flicker = 0.94 + sin(uEffectTime * a0.w + a0.z) * 0.06;
  float lengthScale = max(0.0001, uEffectRadius * a0.x * reveal * fade);
  float radialScale = max(0.0001, uEffectRadius * a0.y * flicker * reveal * fade);
  return effectTRS(
    base[3].xyz,
    vec3(radialScale, radialScale, lengthScale),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  // Ondulación y torsión de la superficie: las lenguas parecen subir por el
  // cono sin mover la textura ni escribir materiales por frame.
  float wave = sin(vertexPosition.z * 7.0 - uEffectTime * 16.0 + a0.z);
  float widen = 1.0 + wave * 0.07 * (0.25 + vertexPosition.z * 0.75);
  float twist = sin(vertexPosition.z * 5.0 - uEffectTime * 9.0 + a0.z) * 0.18;
  float angle = atan(vertexPosition.y, vertexPosition.x) + twist;
  float radius = length(vertexPosition.xy) * widen;
  return vec3(cos(angle) * radius, sin(angle) * radius, vertexPosition.z);
}
`;

/** Fuego Sagrado: ondas que viajan desde la boca a lo largo de cada lengua. */
export const MOTION_SACRED_TONGUES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) { return base; }

vec3 effectLocalPosition(vec3 p, vec4 a0, vec4 a1) {
  float time = uEffectTime * a1.y;
  float phase = a1.z * 6.2831853;
  float front = smoothstep(0.0, min(0.16, uEffectLife * 0.4), uEffectTime);
  float heat = effectEnvelope(0.065, min(0.24, uEffectLife * 0.4));
  float travel = fract(time * 1.9 + a1.z);
  float wisp = step(1.5, a1.w);
  float u = p.z;
  float flicker = 0.94 + 0.06 * sin(time * 18.0 + phase);
  float z = mix(a0.z, min(1.0, a0.z + a0.w * flicker), u);
  float profile = pow(max(0.0, sin(u * EFFECT_PI)), 0.58) * (1.48 - u);
  if (a1.w > 0.5) {
    z = travel * (1.0 - a0.w) + u * a0.w;
    profile *= sin(travel * EFFECT_PI);
  }
  z *= front;
  float wave = z * 13.0 - time * 21.0 + phase;
  float swirl = sin(wave * 0.54) * 0.52 + sin(wave) * 0.36 + sin(2.4 * wave) * 0.13;
  float angle = a0.x + z * (swirl + 0.65);
  float cone = uEffectRadius * z * uEffectParam0;
  float radius = (0.12 + cone) * a0.y * (0.95 + 0.08 * sin(wave));
  float width = (0.41 + cone) * a1.x * profile * (1.0 + 0.31 * sin(wave + 2.0 * p.y));
  vec2 section = vec2(cos(angle), sin(angle)) * radius + p.xy * width;
  section.x += cone * wisp * sin(u * 5.3 + phase) * 0.19;
  float rise = mix(u * u, travel * travel, min(a1.w, 1.0)) * (0.24 + 0.52 * a1.z);
  rise += wisp * u * u * heat * (0.25 + a1.z * 0.42);
  float y = uEffectParam1 + heat * (section.y * 0.63 + rise * front);
  return vec3(section.x * heat, max(0.07, y), z * uEffectRadius);
}

vec4 sacredTint(vec4 tint, vec3 p) {
  float hot = 1.0 - smoothstep(0.25, 0.97, p.z);
  float pulse = sin(p.z * 18.0 - uEffectTime * 24.0 + 6.28 * instance_anim1.z);
  float light = 0.92 + 0.21 * p.y + 0.18 * pulse;
  vec3 rgb = mix(tint.rgb * vec3(1.0, 0.12, 0.03), tint.rgb, hot) * light;
  rgb.gb *= 0.86 + 0.36 * pulse;
  return vec4(rgb, tint.a * (1.0 - smoothstep(0.68, 1.0, p.z) * 0.88));
}
`;

/**
 * Cuerpo del aliento de `Frío Polar`: el cono crece desde la boca, respira con
 * una ondulación radial y se retrae al final. La opacidad es estática; todo el
 * fundido es geométrico para no escribir materiales por frame.
 * `anim0 = [longitud, radio, fase, velocidad de ondulación]`.
 * `uEffectParam0/1` son los fundidos de entrada y salida.
 */
export const MOTION_SHEER_COLD_BODY = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float reveal = smoothstep(0.0, 0.12, uEffectTime);
  float fade = effectEnvelope(uEffectParam0, uEffectParam1);
  float ripple = sin(uEffectTime * a0.w + a0.z) * 0.035;
  float lengthScale = max(0.0001, uEffectRadius * a0.x * reveal * fade);
  float radialScale = max(0.0001, uEffectRadius * a0.y * (1.0 + ripple) * reveal * fade);
  return effectTRS(
    base[3].xyz,
    vec3(radialScale, radialScale, lengthScale),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  // Ondulación del radio a lo largo del cono: la niebla parece avanzar en
  // oleadas desde la boca hasta la base.
  float ripple = sin(
    vertexPosition.z * 8.0 - uEffectTime * 22.0 + a0.z
  ) * 0.06;
  float widen = 1.0 + ripple * (0.2 + vertexPosition.z * 0.8);
  vec3 jet = vec3(vertexPosition.xy * widen, vertexPosition.z);
  // Redondea el frente de la niebla conservando el ángulo del abanico.
  float lateral = jet.x * a0.y;
  return jet * inversesqrt(1.0 + lateral * lateral);
}
`;

/**
 * Esfera pulsante de la boquilla de `Frío Polar`.
 * `anim0 = [escala, velocidad, amplitud, fase]`; `anim1.x` es la escala en Y.
 * `uEffectParam0/1` son los fundidos de entrada y salida.
 */
export const MOTION_PULSE_SPHERE = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float pulse = 1.0 + sin(uEffectTime * a0.y + a0.w) * a0.z;
  float fade = effectEnvelope(uEffectParam0, uEffectParam1);
  float yScale = a1.x > 0.001 ? a1.x : 1.0;
  float scale = max(0.0001, a0.x * pulse * fade);
  return effectTRS(
    base[3].xyz,
    vec3(scale, scale * yScale, scale),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Rocío de `Paralizador`: viaja del vértice al borde del cono. */
export const MOTION_SPORE_SWARM = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float travel = max(0.0001, a1.x);
  float local = clamp((uEffectTime - a0.w) / travel, 0.0, 1.0);
  float ease = 1.0 - (1.0 - local) * (1.0 - local);
  float distance = a0.y * ease;
  float angle = a0.x + sin(uEffectTime * 2.4 + a1.z) * 0.035;
  float y = 0.55 + (a0.z - 0.55) * ease + sin(local * EFFECT_PI) * 0.18;
  float fade = min(1.0, local / 0.1) * min(1.0, (1.0 - local) / 0.15);
  float s = max(0.0001, a1.y * (0.7 + ease * 0.7) * max(0.0, fade));
  float pitch = sin(uEffectTime * 2.1 + a1.z) * 18.0 * EFFECT_DEG;
  float yaw = (uEffectTime * 150.0 + a1.z * 40.0) * EFFECT_DEG;
  float roll = cos(uEffectTime * 1.8 + a1.z) * 18.0 * EFFECT_DEG;
  return effectTRS(
    vec3(sin(angle) * distance, y, cos(angle) * distance),
    vec3(s),
    effectEuler(pitch, yaw, roll)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Burbujas y brillos del charco de `Bomba Lodo`. */
export const MOTION_POISON_BUBBLES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = uEffectTime - a0.w;
  if (local < 0.0 || local >= a1.x) {
    return base * effectScale(vec3(0.0001));
  }
  float riseT = local / max(0.0001, a1.x);
  float emerge = min(1.0, local / 0.22);
  float grow = 0.42 + 0.58 * (1.0 - pow(1.0 - emerge, 2.0));
  float breathe = 1.0 + sin(uEffectTime * 11.0 + a1.w) * 0.07;
  float scale = a0.z * grow * breathe;
  float height = a1.y * pow(riseT, 0.85);
  float driftX = sin(uEffectTime * 3.4 + a1.w) * a1.z * riseT;
  float driftZ = cos(uEffectTime * 2.9 + a1.w) * a1.z * riseT;
  vec3 pos = vec3(a0.x + driftX, 0.05 + height, a0.y + driftZ);
  mat4 rot = effectEuler(
    (uEffectTime * 95.0 + a1.w * 40.0) * EFFECT_DEG,
    (uEffectTime * 130.0 + a1.w * 30.0) * EFFECT_DEG,
    0.0
  );
  return effectTRS(pos, vec3(max(0.0001, scale)), rot) * base;
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Aros que se abren cuando revientan las burbujas de `Bomba Lodo`. */
export const MOTION_POISON_POP_RINGS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = uEffectTime - a0.w;
  if (local < a1.x || local >= a1.x + 0.3) {
    return effectTRS(vec3(0.0), vec3(0.0001), effectRotY(0.0));
  }
  float popT = (local - a1.x) / 0.3;
  float popTime = a0.w + a1.x;
  float popX = a0.x + sin(popTime * 3.4 + a1.w) * a1.z;
  float popZ = a0.y + cos(popTime * 2.9 + a1.w) * a1.z;
  float popY = 0.05 + a1.y;
  float scale = a0.z * (1.4 + popT * 2.6);
  return effectTRS(
    vec3(popX, popY, popZ),
    vec3(max(0.001, scale), 1.0, max(0.001, scale)),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Gotas que salen despedidas al reventar una burbuja de `Bomba Lodo`. */
export const MOTION_POISON_DROPS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = uEffectTime - a0.w;
  if (local < a1.x || local >= a1.x + 0.3) {
    return effectTRS(vec3(0.0), vec3(0.0001), effectRotY(0.0));
  }
  float popT = (local - a1.x) / 0.3;
  float popTime = a0.w + a1.x;
  float popX = a0.x + sin(popTime * 3.4 + a1.w) * a1.z;
  float popZ = a0.y + cos(popTime * 2.9 + a1.w) * a1.z;
  float popY = 0.05 + a1.y;
  float dropAngle = a1.w + (instance_anim2.x / 3.0) * 6.28318530718;
  float spread = a0.z * (0.8 + popT * 2.4);
  float dropScale = a0.z * 0.24 * (1.0 - popT);
  vec3 pos = vec3(
    popX + cos(dropAngle) * spread,
    popY + sin(popT * EFFECT_PI) * a0.z * 1.2,
    popZ + sin(dropAngle) * spread
  );
  return effectTRS(
    pos,
    vec3(max(0.001, dropScale)),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Grietas del suelo de `Terremoto` y `Filo del Abismo`. */
export const MOTION_GROUND_CRACKS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float yaw = (a1.y + sin(uEffectTime * 2.0 + a1.z) * 1.4) * EFFECT_DEG;
  return effectTRS(
    vec3(a0.x, a0.y, a0.z),
    vec3(a0.w, 0.02, a1.x),
    effectRotY(yaw)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Rocas que caen en `Terremoto` y `Filo del Abismo`. */
export const MOTION_GROUND_ROCKS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = (uEffectTime - a0.w) / max(0.0001, a1.y);
  if (local <= 0.0) {
    return effectTRS(vec3(0.0), vec3(0.0001), effectRotY(0.0));
  }
  local = min(1.0, local);
  float endFade = min(1.0, max(0.0, (uEffectLife - uEffectTime) / 0.3));
  float drop = local * local;
  float scale = max(0.001, a0.z * (0.85 + local * 0.15) * endFade);
  vec3 pos = vec3(
    sin(a0.x) * a0.y,
    a1.x * (1.0 - drop) + a0.z * 0.45,
    cos(a0.x) * a0.y
  );
  float yaw = (a0.x / EFFECT_DEG + local * a1.z) * EFFECT_DEG;
  return effectTRS(
    pos,
    vec3(scale, max(0.001, scale * 0.78), max(0.001, scale * 0.92)),
    effectEuler(local * 320.0 * EFFECT_DEG, yaw, local * 210.0 * EFFECT_DEG)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Polvo que levantan las rocas al impactar en `Terremoto` y `Filo del Abismo`. */
export const MOTION_GROUND_PUFFS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float puffLocal = clamp(
    (uEffectTime - (a0.w + a1.x)) / 0.35,
    0.0,
    1.0
  );
  if (puffLocal <= 0.0) {
    return effectTRS(vec3(0.0), vec3(0.0001), effectRotY(0.0));
  }
  float puffFade = max(0.0, 1.0 - puffLocal);
  float envelope = effectEnvelope(0.16, 0.3);
  float scale = max(
    0.001,
    a0.z * (0.5 + puffLocal * 1.2) * puffFade * envelope
  );
  vec3 pos = vec3(
    sin(a0.x) * a0.y,
    0.07 + puffLocal * 0.08,
    cos(a0.x) * a0.y
  );
  return effectTRS(
    pos,
    vec3(scale, max(0.001, scale * 0.55), scale),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Motas del efecto de recuperación que comparten `Recuperación` y `Deseo`. */
export const MOTION_RECOVERY_MOTES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float span = max(0.05, uEffectLife - a0.z);
  float local = clamp((uEffectTime - a0.z) / span, 0.0, 1.0);
  float angle = a0.x + local * 0.45;
  vec3 pos = vec3(
    cos(angle) * a0.y,
    0.12 + a0.w * local,
    sin(angle) * a0.y
  );
  float fade = min(1.0, local / 0.15) * max(0.0, 1.0 - local);
  float scale = max(
    0.0001,
    a1.x * (0.7 + sin(local * EFFECT_PI) * 0.6) * fade
  );
  return effectTRS(pos, vec3(scale), effectRotY(0.0));
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Púas de hielo de `Viento Gélido`. */
export const MOTION_ICE_SPIKES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = clamp((uEffectTime - a0.w) / 0.22, 0.0, 1.0);
  float ease = 1.0 - pow(1.0 - local, 3.0);
  float height = a1.x * ease;
  vec3 pos = vec3(a0.x, height * 0.5, a0.y);
  return effectTRS(
    pos,
    vec3(max(0.001, a0.z), max(0.001, height), max(0.001, a0.z)),
    effectEuler(
      a1.y * EFFECT_DEG,
      a1.z * EFFECT_DEG,
      a1.w * EFFECT_DEG
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Aros de escarcha de `Viento Gélido` y `Ventisca`. */
export const MOTION_ICE_RINGS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float grow = 1.0 - pow(
    1.0 - min(1.0, uEffectTime / max(a0.z, 0.001)),
    2.0
  );
  float scale = max(0.001, uEffectRadius * (a0.w + grow * a1.x));
  return effectTRS(
    vec3(0.0, a0.y, 0.0),
    vec3(scale, 1.0, scale),
    effectRotY(uEffectTime * a0.x * EFFECT_DEG)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Niebla baja de `Viento Gélido`. */
export const MOTION_ICE_MIST = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = min(1.0, uEffectTime / max(0.2, uEffectLife * 0.8));
  float angle = a0.x + uEffectTime * 1.3;
  float distance = a0.y * (0.5 + local * 0.7);
  float scale = max(0.0001, a0.w * (0.7 + local * 0.8) * max(0.0, 1.0 - local));
  vec3 pos = vec3(cos(angle) * distance, 0.15 + local * a0.z, sin(angle) * distance);
  return effectTRS(
    pos,
    vec3(scale, max(0.0001, scale * 0.7), scale),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Chispas de `Viento Gélido`. */
export const MOTION_ICE_SPARKS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = min(1.0, uEffectTime / max(0.2, uEffectLife * 0.8));
  float angle = a0.x + uEffectTime * 1.8;
  vec3 pos = vec3(
    cos(angle) * a0.y,
    0.15 + local * a0.z,
    sin(angle) * a0.y
  );
  float scale = max(0.0001, a0.w * max(0.0, 1.0 - local));
  return effectTRS(pos, vec3(scale), effectRotY(0.0));
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Escombros de `Explosión`. */
export const MOTION_EXPLOSION_DEBRIS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float t = clamp(uEffectTime / max(0.0001, uEffectLife), 0.0, 1.0);
  float local = clamp((t - 0.04) / 0.7, 0.0, 1.0);
  float distance = a0.y * local;
  vec3 pos = vec3(
    cos(a0.x) * distance,
    0.25 + sin(local * EFFECT_PI) * a0.z,
    sin(a0.x) * distance
  );
  float fade = max(0.0, 1.0 - local);
  return effectTRS(
    pos,
    vec3(
      max(0.001, a0.w * 2.0 * fade),
      max(0.001, a0.w * 1.2 * fade),
      max(0.001, a0.w * 2.6 * fade)
    ),
    effectEuler(
      (a1.x + t * 260.0) * EFFECT_DEG,
      (a1.x + t * 190.0) * EFFECT_DEG,
      (a1.y + t * 140.0) * EFFECT_DEG
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Humo de `Explosión`. */
export const MOTION_EXPLOSION_SMOKE = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float t = clamp(uEffectTime / max(0.0001, uEffectLife), 0.0, 1.0);
  float local = min(1.0, t / 0.9);
  float distance = a0.y * (0.35 + local * 1.2);
  vec3 pos = vec3(
    cos(a0.x) * distance,
    0.35 + local * a0.z,
    sin(a0.x) * distance
  );
  float grow = 0.85 + local * 1.1;
  float fade = max(0.0, 1.0 - local);
  return effectTRS(
    pos,
    vec3(
      max(0.001, a0.w * grow * fade),
      max(0.001, a0.w * 0.7 * grow * fade),
      max(0.001, a0.w * grow * fade)
    ),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Aspas de viento de `Ataque Celeste`. */
export const MOTION_AIR_BLADES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float grow = 1.0 - pow(1.0 - min(1.0, uEffectTime / 0.35), 2.0);
  float angle = a0.x + uEffectTime * a0.y;
  float distance = a0.z * (0.7 + grow * 0.6);
  vec3 pos = vec3(
    cos(angle) * distance,
    0.18 + sin(uEffectTime * 2.2 + a0.x) * 0.06,
    sin(angle) * distance
  );
  float scale = a0.w * (0.7 + grow * 0.5);
  return effectTRS(
    pos,
    vec3(max(0.0001, scale)),
    effectEuler(
      90.0 * EFFECT_DEG,
      (angle / EFFECT_DEG + 90.0) * EFFECT_DEG,
      sin(uEffectTime * 3.0 + a0.x) * 18.0 * EFFECT_DEG
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Plumas de `Ataque Celeste`. */
export const MOTION_AIR_FEATHERS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = clamp((uEffectTime - a0.w) / 1.15, 0.0, 1.0);
  float distance = a0.y * (0.4 + local * 0.8);
  float angle = a0.x + uEffectTime * 1.4 + a1.y * 0.2;
  float envelope = effectEnvelope(0.16, 0.3);
  float fade = max(0.0, 1.0 - local) * envelope;
  vec3 pos = vec3(
    cos(angle) * distance,
    0.12 + local * a0.z,
    sin(angle) * distance
  );
  return effectTRS(
    pos,
    vec3(
      max(0.0001, a1.x * fade),
      max(0.0001, a1.x * 2.4 * fade),
      max(0.0001, a1.x * fade)
    ),
    effectEuler(
      sin(uEffectTime * 4.0 + a1.y) * 35.0 * EFFECT_DEG,
      (angle / EFFECT_DEG + uEffectTime * 120.0) * EFFECT_DEG,
      cos(uEffectTime * 3.5 + a1.y) * 40.0 * EFFECT_DEG
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Brasas de `Ataque Celeste`. */
export const MOTION_AIR_EMBERS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float progress = min(1.0, uEffectTime / max(0.0001, uEffectLife));
  float angle = a0.x + uEffectTime * 2.4;
  vec3 pos = vec3(
    cos(angle) * a0.y,
    0.14 + progress * uEffectRadius * 0.55,
    sin(angle) * a0.y
  );
  float scale = max(0.0001, uEffectRadius * 0.05 * (1.0 - progress * 0.7));
  return effectTRS(pos, vec3(scale), effectRotY(0.0));
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/**
 * Estela de un proyectil: cuentas alineadas en −Z que se mecen y laten.
 * `anim0 = [fase, z local, tamaño, alargamiento]`;
 * `anim1 = [vaivén X, vaivén Y, velocidad de pulso, 0]`.
 */
export const MOTION_PROJECTILE_WAKE = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float pulse = 1.0 + sin(uEffectTime * a1.z + a0.x) * 0.12;
  float size = max(0.0001, a0.z * pulse);
  vec3 pos = vec3(
    sin(uEffectTime * 8.0 + a0.x) * a1.x,
    cos(uEffectTime * 10.0 + a0.x) * a1.y,
    a0.y
  );
  return effectTRS(
    pos,
    vec3(size, size, size * a0.w),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/**
 * Gotas o motas que orbitan alrededor del eje del proyectil. La componente Z
 * base viaja en la posición de la instancia.
 * `anim0 = [ángulo base, velocidad angular, factor de órbita, fase]`;
 * `anim1 = [tamaño, frecuencia vertical, amplitud vertical, vaivén Z]`;
 * `anim2 = [alargamiento Z, fase vertical, 0, 0]` (1 y 0 si no se indican).
 */
export const MOTION_PROJECTILE_ORBIT = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float angle = a0.x + uEffectTime * a0.y;
  float orbit = uEffectRadius * a0.z;
  float zStretch = instance_anim2.x > 0.0 ? instance_anim2.x : 1.0;
  float yPhase = instance_anim2.y;
  return effectTRS(
    vec3(
      cos(angle) * orbit,
      sin(angle * a1.y + yPhase) * uEffectRadius * a1.z,
      base[3].z + sin(uEffectTime * 13.0 + a0.w) * uEffectRadius * a1.w
    ),
    vec3(max(0.0001, a1.x), max(0.0001, a1.x), max(0.0001, a1.x * zStretch)),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/**
 * Aros de presión que se expanden y avanzan por el eje del proyectil.
 * `anim0.x` es el desfase; `anim1 = [radio base, crecimiento, velocidad, avance]`.
 * La Z base viaja en la posición de la instancia. Se aplica a un toro en XZ.
 */
export const MOTION_PROJECTILE_RING = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float phase = fract(uEffectTime * a1.z + a0.x);
  float scale = uEffectRadius * (a1.x + phase * a1.y);
  float z = base[3].z + phase * uEffectRadius * a1.w;
  return effectTRS(
    vec3(0.0, 0.0, z),
    vec3(max(0.0001, scale)),
    effectRotX(90.0 * EFFECT_DEG)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/**
 * Aspas de viento que giran sobre el eje de vuelo. `anim0 = [ángulo base,
 * grados por segundo, giro del plano, 0]`; `anim1.x` es la escala.
 */
export const MOTION_PROJECTILE_BLADES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float angle = (a0.x + uEffectTime * a0.y) * EFFECT_DEG;
  float yaw = a0.z * EFFECT_DEG;
  return effectTRS(
    vec3(0.0),
    vec3(max(0.0001, a1.x)),
    effectEuler(0.0, yaw, angle)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/**
 * Plumas que flotan detrás de un proyectil. `anim0 = [x, y, z en radios,
 * fase]`; `anim1 = [vaivén X, vaivén Y, tamaño, giro por segundo]`.
 */
export const MOTION_PROJECTILE_FEATHERS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float radius = uEffectRadius;
  float size = max(0.0001, a1.z);
  return effectTRS(
    vec3(
      a0.x * radius + sin(uEffectTime * 9.0 + a0.w) * a1.x,
      a0.y * radius + sin(uEffectTime * 7.0 + a0.w) * a1.y,
      a0.z * radius
    ),
    vec3(size, size * 2.444, size),
    effectEulerZYX(
      sin(uEffectTime * 8.0 + a0.w) * 25.0 * EFFECT_DEG,
      (uEffectTime * a1.w + a0.w * 40.0) * EFFECT_DEG,
      cos(uEffectTime * 7.0 + a0.w) * 30.0 * EFFECT_DEG
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/**
 * Jirones rectangulares de la estela. `anim0 = [fase, lado Y, inclinación, 0]`;
 * `anim1 = [ancho, alto, largo, 0]`.
 */
export const MOTION_PROJECTILE_TRAIL = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float radius = uEffectRadius;
  return effectTRS(
    vec3(0.0, a0.y * radius * 0.45, -radius * 2.2),
    vec3(a1.x, a1.y, a1.z),
    effectEulerZYX(
      0.0,
      sin(uEffectTime * 10.0 + a0.x) * 14.0 * EFFECT_DEG,
      a0.z * EFFECT_DEG
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/**
 * Motas que orbitan en el plano XZ con un vaivén vertical.
 * `anim0 = [ángulo base, velocidad angular, factor de órbita, fase vertical]`;
 * `anim1 = [tamaño, frecuencia vertical, amplitud vertical, 0]`.
 */
export const MOTION_PROJECTILE_ORBIT_XZ = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float angle = a0.x + uEffectTime * a0.y;
  float orbit = uEffectRadius * a0.z;
  return effectTRS(
    vec3(
      cos(angle) * orbit,
      sin(angle * a1.y + a0.w) * uEffectRadius * a1.z,
      sin(angle) * orbit
    ),
    vec3(max(0.0001, a1.x)),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/**
 * Aros que giran sobre su centro con una velocidad por eje.
 * `anim0 = [giro X base, giro Y base, giro Z base, 0]`;
 * `anim1 = [velocidad X, velocidad Y, velocidad Z, escala]`.
 */
export const MOTION_PROJECTILE_SPIN_RING = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  vec3 angles = vec3(
    a0.x + uEffectTime * a1.x,
    a0.y + uEffectTime * a1.y,
    a0.z + uEffectTime * a1.z
  ) * EFFECT_DEG;
  return effectTRS(
    base[3].xyz,
    vec3(max(0.0001, a1.w)),
    effectEulerZYX(angles.x, angles.y, angles.z)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/**
 * Jirones que ondean detrás de un proyectil fantasma. `anim0 = [fase, z en
 * radios, tamaño en radios, 0]`; el resto se calcula con `uEffectRadius`.
 */
export const MOTION_PROJECTILE_WISPS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float wave = sin(uEffectTime * 8.0 + a0.x);
  float scale = max(
    0.0001,
    uEffectRadius * a0.z *
      (0.85 + sin(uEffectTime * 13.0 + a0.x) * 0.15)
  );
  return effectTRS(
    vec3(
      wave * uEffectRadius * 0.55,
      sin(uEffectTime * 5.0 + a0.x) * uEffectRadius * 0.45,
      a0.y * uEffectRadius
    ),
    vec3(scale, scale, scale * 2.4),
    effectEulerZYX(
      0.0,
      wave * 22.0 * EFFECT_DEG,
      sin(uEffectTime * 7.0 + a0.x) * 18.0 * EFFECT_DEG
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/**
 * Ojos que parpadean. `anim0 = [x, y, z en radios, 0]`;
 * `anim1 = [ancho, alto, fondo en radios, 0]`.
 */
export const MOTION_PROJECTILE_EYES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float blink = sin(uEffectTime * 4.2) > 0.965 ? 0.08 : 1.0;
  return effectTRS(
    vec3(
      a0.x * uEffectRadius,
      a0.y * uEffectRadius,
      a0.z * uEffectRadius
    ),
    vec3(
      a1.x * uEffectRadius,
      a1.y * uEffectRadius * blink,
      a1.z * uEffectRadius
    ),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/**
 * Grupo de burbujas: cada instancia orbita con su grupo y aplica un
 * desplazamiento local rotado con él.
 * `anim0 = [fase, velocidad angular, factor de órbita, fase del vaivén]`;
 * `anim1 = [tamaño, offset X, offset Y, offset Z]`;
 * `anim2.x` es la amplitud del pulso de escala (0 en los brillos).
 */
export const MOTION_PROJECTILE_BUBBLE = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float angle = a0.x + uEffectTime * a0.y;
  float orbit = uEffectRadius * a0.z;
  vec3 group = vec3(
    cos(angle) * orbit,
    sin(angle) * orbit + sin(uEffectTime * 6.0 + a0.w) * uEffectRadius * 0.12,
    sin(angle * 2.0 + a0.x) * uEffectRadius * 0.3
  );
  mat4 rot = effectEuler(
    (uEffectTime * 150.0 + a0.x * 40.0) * EFFECT_DEG,
    (uEffectTime * 210.0 + a0.x * 30.0) * EFFECT_DEG,
    0.0
  );
  vec3 offset = (rot * vec4(a1.yzw, 0.0)).xyz;
  float pulse = 1.0 + sin(uEffectTime * 14.0 + a0.x) * instance_anim2.x;
  return effectTRS(
    group + offset,
    vec3(max(0.0001, a1.x * pulse)),
    rot
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Púas de roca que emergen del suelo en el haz de Roca. */
export const MOTION_ROCK_BEAM_SPIKES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = clamp((uEffectTime - a1.x) / 0.16, 0.0, 1.0);
  float pop = 1.0 - pow(1.0 - local, 3.0);
  float fade = max(0.0, 1.0 - max(0.0, uEffectTime - 0.34) / 0.24);
  float height = a0.z * pop * fade;
  float width = a0.w * (0.45 + pop * 0.55) * fade;
  float tilt = a1.y * pop;
  return effectTRS(
    vec3(a0.y, height * (pop - 0.5), a0.x),
    vec3(max(0.001, width), max(0.001, height), max(0.001, width)),
    effectEulerZYX(
      tilt * EFFECT_DEG,
      a1.z * EFFECT_DEG,
      tilt * 0.4 * EFFECT_DEG
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Jirones que orbitan la línea de un haz oscuro o fantasma. */
export const MOTION_BEAM_WISPS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float reveal = 1.0 - pow(1.0 - min(1.0, uEffectTime / 0.1), 2.0);
  float path = fract(uEffectTime * a0.y + a0.x);
  float angle = uEffectTime * a1.x + a0.x * 6.28318530718;
  float orbit = a0.z * uEffectRadius;
  float size = a0.w * uEffectRadius;
  return effectTRS(
    vec3(
      cos(angle) * orbit,
      sin(angle) * orbit,
      a1.z * reveal * path
    ),
    vec3(max(0.0001, size), max(0.0001, size * 0.4), max(0.0001, size * 4.6)),
    effectEulerZYX(
      0.0,
      angle / EFFECT_DEG,
      sin(angle * 1.5) * a1.y * EFFECT_DEG
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Anillos que recorren la línea del haz. */
export const MOTION_BEAM_RINGS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float reveal = 1.0 - pow(1.0 - min(1.0, uEffectTime / 0.1), 2.0);
  float path = fract(uEffectTime * a1.y + a0.x);
  float pulse = 0.92 + sin(uEffectTime * 34.0 + a0.x * 6.28318530718) * 0.08;
  float scale = uEffectRadius * a1.z * (1.3 + pulse * 0.8) *
    (0.6 + sin(path * EFFECT_PI) * 0.8);
  return effectTRS(
    vec3(0.0, 0.0, a1.x * reveal * (0.1 + path * 0.9)),
    vec3(max(0.0001, scale)),
    effectEulerZYX(
      90.0 * EFFECT_DEG,
      0.0,
      (uEffectTime * a1.w + a0.y) * EFFECT_DEG
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Ojos que parpadean en la boca del haz fantasma. */
export const MOTION_BEAM_EYES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float reveal = 1.0 - pow(1.0 - min(1.0, uEffectTime / 0.1), 2.0);
  float blink = sin(uEffectTime * 9.0 + a0.x) > 0.9 ? 0.15 : 1.0;
  return effectTRS(
    vec3(a0.x * uEffectRadius * 0.45, uEffectRadius * 0.3, a1.x * reveal),
    vec3(
      max(0.0001, uEffectRadius * 0.3 * blink),
      max(0.0001, uEffectRadius * 0.3 * blink),
      max(0.0001, uEffectRadius * 0.2 * blink)
    ),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Hojas del golpe melee de Planta: se abren, suben y giran. */
export const MOTION_MELEE_LEAVES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float t = clamp(uEffectTime / max(uEffectLife, 0.001), 0.0, 1.0);
  return effectTRS(
    vec3(a0.x * (1.0 + t * 0.35), 0.05 + t * 0.9, a0.y + t * 1.1),
    vec3(max(0.0001, a1.x), max(0.0001, a1.y), max(0.0001, a1.x)),
    effectEulerZYX(
      t * 80.0 * EFFECT_DEG,
      (a0.z + t * 260.0) * EFFECT_DEG,
      (a0.w + t * 140.0) * EFFECT_DEG
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Nube de puffs del golpe melee de Veneno. */
export const MOTION_MELEE_PUFFS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float t = clamp(uEffectTime / max(uEffectLife, 0.001), 0.0, 1.0);
  float grow = 0.65 + min(1.0, t * 2.2) * 0.55;
  float size = max(0.0001, a1.x * grow);
  return effectTRS(
    vec3(
      a0.x * (1.0 + t * 0.45),
      a0.y + t * 0.45,
      a0.z + t * 0.85
    ),
    vec3(size, size * 0.82, size),
    effectEulerZYX(
      0.0,
      (a0.w + t * 40.0) * EFFECT_DEG,
      sin(t * 12.0 + a0.x) * 12.0 * EFFECT_DEG
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Anillo de hojas que gira alrededor de un proyectil de Planta. */
export const MOTION_PROJECTILE_LEAF_RING = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float ring = uEffectTime * 420.0 * EFFECT_DEG;
  float angle = a0.x + ring;
  float radius = uEffectRadius * a0.y;
  return effectTRS(
    vec3(cos(angle) * radius, 0.0, sin(angle) * radius),
    vec3(max(0.0001, a1.x), max(0.0001, a1.y), max(0.0001, a1.x)),
    effectRotY(ring) *
      effectRotZ(a0.w * EFFECT_DEG) *
      effectRotY(a0.z * EFFECT_DEG)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Arcos de un proyectil eléctrico: giran con velocidades por eje. */
export const MOTION_PROJECTILE_ARCS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  return effectTRS(
    base[3].xyz,
    vec3(max(0.0001, a1.w)),
    effectEulerZYX(
      (a0.x + uEffectTime * a1.x) * EFFECT_DEG,
      (a0.y + uEffectTime * a1.y) * EFFECT_DEG,
      (a0.z + uEffectTime * a1.z) * EFFECT_DEG
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Motas y jirones que salen del centro de un impacto. */
export const MOTION_IMPACT_RADIAL = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float t = clamp(uEffectTime / max(uEffectLife, 0.001), 0.0, 1.0);
  float local = clamp((t - a1.x) / max(a1.y, 0.001), 0.0, 1.0);
  float distance = a0.y * local;
  float angle = a0.x + local * instance_anim2.x;
  float fade = max(0.0, 1.0 - local);
  float size = a0.w * fade;
  return effectTRS(
    vec3(
      cos(angle) * distance,
      a1.z + sin(local * EFFECT_PI) * a0.z,
      sin(angle) * distance
    ),
    vec3(size, size, size * instance_anim2.y),
    effectEulerZYX(
      local * a1.w * EFFECT_DEG,
      angle / EFFECT_DEG,
      local * instance_anim2.z * EFFECT_DEG
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Aros que se expanden desde el centro de un impacto. */
export const MOTION_IMPACT_RINGS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float t = clamp(uEffectTime / max(uEffectLife, 0.001), 0.0, 1.0);
  float ease = 1.0 - pow(1.0 - t, 3.0);
  float scale = (a1.y + ease * (a1.z + a0.y)) * a1.x;
  return effectTRS(
    vec3(0.0, a0.x, 0.0),
    vec3(max(0.0001, scale), 1.0, max(0.0001, scale)),
    effectEulerZYX(a0.z * EFFECT_DEG, t * a0.w * EFFECT_DEG, 0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Líneas de impacto de un clúster de Lucha. */
export const MOTION_FIGHTING_LINES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float t = clamp(uEffectTime / max(uEffectLife, 0.001), 0.0, 1.0);
  float local = clamp((t - a1.x) / max(a1.y, 0.001), 0.0, 1.0);
  float fade = max(0.0, 1.0 - local);
  float distance = (0.1 + local * 0.45) * a1.z;
  return effectTRS(
    vec3(
      a0.x + sin(a0.w) * distance,
      a0.y,
      a0.z + cos(a0.w) * distance
    ),
    vec3(0.035 * fade, 0.035 * fade, (0.16 + local * 0.42) * fade),
    effectRotY(a0.w)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Núcleos de los clústeres de Lucha. */
export const MOTION_FIGHTING_CORES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float t = clamp(uEffectTime / max(uEffectLife, 0.001), 0.0, 1.0);
  float local = clamp((t - a0.w) / 0.32, 0.0, 1.0);
  float appear = local <= 0.0 ? 0.0 : 1.0;
  float scale = (0.08 + local * 0.42) * appear * a1.x;
  return effectTRS(
    vec3(a0.x, a0.y, a0.z),
    vec3(max(0.0001, scale)),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Puffs que crecen y se dispersan en un impacto. */
export const MOTION_IMPACT_PUFFS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float t = clamp(uEffectTime / max(uEffectLife, 0.001), 0.0, 1.0);
  float local = clamp((t - a1.x) / max(a1.y, 0.001), 0.0, 1.0);
  float distance = a0.y * local;
  float grow = 1.0 + local * instance_anim2.x;
  float fade = max(0.0, 1.0 - local);
  float size = max(0.0001, a0.w * grow * fade);
  return effectTRS(
    vec3(
      cos(a0.x) * distance,
      a1.z + sin(local * EFFECT_PI) * a0.z,
      sin(a0.x) * distance
    ),
    vec3(size, size * a1.w, size),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Llamas del impacto de fuego. */
export const MOTION_FIRE_BURST_FLAMES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float t = clamp(uEffectTime / max(uEffectLife, 0.001), 0.0, 1.0);
  float life = min(1.0, t / 0.12) * (1.0 - max(0.0, (t - 0.3) / 0.7));
  float sway = sin(t * 21.0 + a0.z) * 0.2;
  float scaleNow = max(0.001, life);
  return effectTRS(
    vec3(a0.x * (1.0 + t * 0.4), 0.08 + t * 1.05, a0.y * (1.0 + t * 0.4)),
    vec3(
      max(0.0001, a1.x * scaleNow * (1.0 + sway * 0.3)),
      max(0.0001, a1.y * scaleNow * (1.05 + sway)),
      max(0.0001, a1.x * scaleNow * (1.0 + sway * 0.3))
    ),
    effectEulerZYX(
      0.0,
      (a0.w + t * 70.0) * EFFECT_DEG,
      sin(t * 18.0 + a0.z) * 10.0 * EFFECT_DEG
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Chispas del impacto de fuego. */
export const MOTION_FIRE_BURST_SPARKS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float t = clamp(uEffectTime / max(uEffectLife, 0.001), 0.0, 1.0);
  float travel = t * 0.42;
  float y = a0.w * travel - 4.2 * travel * travel;
  float sparkLife =
    max(0.0, 1.0 - t) * (0.8 + sin(t * 30.0 + a1.x) * 0.2);
  float size = max(0.0001, sparkLife * a1.y);
  return effectTRS(
    vec3(
      a0.x * a0.z * travel,
      max(0.03, 0.35 + y),
      a0.y * a0.z * travel
    ),
    vec3(size),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Esquirlas del impacto de mordida. */
export const MOTION_JAW_SHARDS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float t = clamp(uEffectTime / max(uEffectLife, 0.001), 0.0, 1.0);
  float local = clamp((t - a1.x) / 0.7, 0.0, 1.0);
  float travel = 1.0 - (1.0 - local) * (1.0 - local);
  float grow = 1.0 - local * 0.6;
  return effectTRS(
    vec3(
      cos(a0.x) * a0.y * travel,
      0.1 + a0.z * travel,
      sin(a0.x) * a0.y * travel
    ),
    vec3(
      max(0.0001, 0.09 * a1.z * grow),
      max(0.0001, a0.w * grow),
      max(0.0001, 0.09 * a1.z * grow)
    ),
    effectEulerZYX(
      local * 320.0 * EFFECT_DEG,
      local * a1.y * EFFECT_DEG,
      local * 180.0 * EFFECT_DEG
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Partículas desprendidas de un filo: origen en la curva, impulso y caída. */
export const MOTION_MELEE_DEBRIS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float t = clamp((uEffectTime - a1.x) / a1.y, 0.0, 1.0);
  vec3 pos = base[3].xyz + a0.xyz * (t * (1.7 - 0.7 * t));
  pos.y -= a0.w * t * t;
  float size = a1.z * (1.0 - t * t);
  return effectTRS(pos, vec3(size, size, size * instance_anim2.x),
    effectEuler(a1.w + t * 3.0, instance_anim2.y, t * 4.0));
}
vec3 effectLocalPosition(vec3 p, vec4 a0, vec4 a1) {
  return p;
}
`;

// Cinta sobre una Bézier cuadrática. La punta ya está en movimiento en hitAt;
// la cola persigue a la punta durante la recuperación. La sección se calcula
// en local; la entidad aplica el rumbo una sola vez. Para las curvas en el
// plano YZ el eje lateral siempre es X, incluso al pasar por la vertical.
export const MOTION_MELEE_TRAIL = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  return base;
}

vec3 effectLocalPosition(vec3 p, vec4 a0, vec4 a1) {
  vec4 a2 = instance_anim2;
  float phase = clamp((uEffectTime - a1.w) / a2.w, 0.0, 1.0);
  float head = 1.0 - 0.78 * pow(max(0.0, 1.0 - phase / 0.64), 1.6);
  float tail = smoothstep(0.2, 1.0, phase);
  float t = mix(tail, head, p.x);
  vec3 l = mix(a0.xyz, a1.xyz, t);
  vec3 r = mix(a1.xyz, a2.xyz, t);
  vec3 tangent = normalize(r - l);
  vec3 side = abs(a2.x - a0.x) + abs(a1.x - a0.x) < 0.001
    ? vec3(1.0, 0.0, 0.0) : normalize(vec3(tangent.z, 0.0, -tangent.x));
  vec3 section = side * p.y + cross(tangent, side) * p.z;
  float taper = sin(EFFECT_PI * p.x) * (0.28 + 1.36 * p.x) * smoothstep(0.0, 0.48, head - tail);
  return mix(l, r, t) + section * (a0.w * taper);
}

vec4 trailTint(vec4 tint, float u) {
  float hot = smoothstep(0.54, 0.96, u);
  vec3 rgb = mix(tint.rgb * (0.26 + 0.74 * u), vec3(1.0), hot * 0.42);
  return vec4(rgb, tint.a * (0.14 + 0.86 * smoothstep(0.0, 0.48, u)));
}
`;

/** Arcos de golpe del melee: cada frente sale con su propio retardo. */
export const MOTION_TINT_MELEE_ARCS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = clamp((uEffectTime - a0.x) / max(a0.y, 0.001), 0.0, 1.0);
  float ease = 1.0 - pow(1.0 - local, 3.0);
  float radius = uEffectRadius * (a0.z + (1.0 - a0.z) * ease);
  return effectTRS(
    vec3(0.0, a0.w, 0.0),
    vec3(max(0.001, radius), 1.0, max(0.001, radius)),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Ondas psíquicas del melee: frentes curvos con fase y ritmo propios. */
export const MOTION_TINT_MELEE_WAVES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = clamp((uEffectTime - a0.x) / max(a0.y, 0.001), 0.0, 1.0);
  float ease = 1.0 - (1.0 - local) * (1.0 - local);
  float radius = uEffectRadius * (0.1 + 0.95 * ease);
  float lift = a0.z + sin(uEffectTime * 8.0 + a1.y) * 0.025;
  return effectTRS(
    vec3(0.0, lift, 0.0),
    vec3(max(0.001, radius), 1.0, max(0.001, radius)),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  float angle = atan(vertexPosition.x, vertexPosition.z);
  float edge = step(0.97, length(vertexPosition.xz));
  float wave = sin(
    angle * a1.z +
    uEffectTime * 11.0 +
    a1.y +
    edge * 0.9
  ) * a1.x;
  return vec3(vertexPosition.x, wave, vertexPosition.z);
}
`;

/**
 * Onda de choque en el suelo: se abre de `a0.z` a `a0.w` y se aplasta contra el
 * terreno. `a0 = [retardo, duración, radio inicial, radio final]`;
 * `a1 = [desplazamiento frontal, altura, escala vertical, giro]`.
 */
export const MOTION_TINT_SHOCKWAVE = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = clamp((uEffectTime - a0.x) / max(a0.y, 0.001), 0.0, 1.0);
  float ease = 1.0 - pow(1.0 - local, 2.2);
  float scale = a0.z + (a0.w - a0.z) * ease;
  return effectTRS(
    vec3(0.0, a1.y, a1.x),
    vec3(max(0.001, scale), max(0.001, a1.z), max(0.001, scale)),
    effectRotY(a1.w * EFFECT_DEG)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Capas del cuerpo de un haz: se revelan desde el lanzador a la punta. */
export const MOTION_TINT_BEAM_LAYER = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float revealDur = max(uEffectParam0, 0.001);
  float reveal = 1.0 - pow(1.0 - min(1.0, uEffectTime / revealDur), 2.0);
  float visible = max(0.04, uEffectRadius * reveal);
  return effectTRS(
    vec3(0.0, 0.0, visible * 0.5),
    vec3(a0.x, a0.x, visible),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Bultos que viajan por el cuerpo del haz. */
export const MOTION_TINT_BEAM_BULGES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float revealDur = max(uEffectParam0, 0.001);
  float reveal = 1.0 - pow(1.0 - min(1.0, uEffectTime / revealDur), 2.0);
  float visible = max(0.04, uEffectRadius * reveal);
  float phase = fract(a0.x + uEffectTime * a0.y);
  float wobble = sin(uEffectTime * a0.z + a0.x * 6.2831853);
  float size = a0.w * (0.82 + wobble * 0.22);
  return effectTRS(
    vec3(
      sin(uEffectTime * 13.0 + a0.x * 6.2831853) * a1.x * 0.7,
      cos(uEffectTime * 11.0 + a0.x * 6.2831853) * a1.x * 0.5,
      phase * visible
    ),
    vec3(size, size, size * 1.6),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Vetas blancas que recorren el núcleo del haz. */
export const MOTION_TINT_BEAM_STREAKS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float revealDur = max(uEffectParam0, 0.001);
  float reveal = 1.0 - pow(1.0 - min(1.0, uEffectTime / revealDur), 2.0);
  float visible = max(0.04, uEffectRadius * reveal);
  float phase = fract(a0.x + uEffectTime * a0.y);
  float thickness = max(0.02, a1.x * 0.09);
  return effectTRS(
    vec3(a0.z, a0.w, phase * visible),
    vec3(thickness, thickness, max(0.04, a1.y)),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Espuma que pulsa en la boca del haz. */
export const MOTION_TINT_BEAM_FOAM = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float revealDur = max(uEffectParam0, 0.001);
  float reveal = 1.0 - pow(1.0 - min(1.0, uEffectTime / revealDur), 2.0);
  float pulse = 0.8 + sin(uEffectTime * 34.0 + a0.y) * 0.28;
  float size = a0.x * pulse;
  return effectTRS(
    vec3(
      sin(uEffectTime * 18.0 + a0.y) * a1.x * 0.28,
      cos(uEffectTime * 16.0 + a0.y) * a1.x * 0.22,
      a0.z * reveal
    ),
    vec3(size, size, size),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Gotas de la salpicadura de la punta del haz. */
export const MOTION_TINT_BEAM_DROPS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float revealDur = max(uEffectParam0, 0.001);
  float reveal = 1.0 - pow(1.0 - min(1.0, uEffectTime / revealDur), 2.0);
  float visible = max(0.04, uEffectRadius * reveal);
  float phase = fract(a0.w + uEffectTime * a1.y);
  float distance = a0.y * phase;
  float fade = max(0.0, 1.0 - phase);
  float scale = max(0.001, a1.x * fade);
  return effectTRS(
    vec3(
      cos(a0.x) * distance,
      sin(phase * EFFECT_PI) * a0.z,
      visible + sin(a0.x) * distance * 0.55
    ),
    vec3(scale),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Lenguas de fuego que cubren el chorro del haz ígneo. */
export const MOTION_TINT_BEAM_FIRE_LICKS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float revealDur = max(uEffectParam0, 0.001);
  float reveal = 1.0 - pow(1.0 - min(1.0, uEffectTime / revealDur), 2.0);
  float visible = max(0.04, uEffectRadius * reveal);
  if (a0.y > visible) {
    return effectTRS(vec3(0.0), vec3(0.0001), effectRotY(0.0));
  }
  float phase = a0.x;
  float pulse = 0.78 + sin(uEffectTime * 21.0 + phase) * 0.24;
  float stretch = 0.86 + sin(uEffectTime * 17.0 + phase * 1.3) * 0.22;
  float sway = sin(uEffectTime * 11.0 + phase) * uEffectParam1 * 0.55;
  float rise = cos(uEffectTime * 8.0 + phase) * uEffectParam1 * 0.55;
  float widthNow = a1.x * pulse;
  float heightNow = a1.y * stretch;
  float yaw = a1.w * EFFECT_DEG;
  mat4 rotation;
  if (instance_anim2.y > 0.5) {
    rotation = effectEulerZYX(
      0.0,
      yaw + sin(uEffectTime * 6.0 + phase) * 18.0 * EFFECT_DEG,
      sin(uEffectTime * 13.0 + phase) * 8.0 * EFFECT_DEG
    );
  } else {
    rotation = effectEulerZYX(
      a1.z * EFFECT_DEG,
      yaw + sin(uEffectTime * 9.0 + phase) * 14.0 * EFFECT_DEG,
      instance_anim2.x * EFFECT_DEG + sin(uEffectTime * 15.0 + phase) * 12.0 * EFFECT_DEG
    );
  }
  return effectTRS(
    vec3(a0.z + sway, a0.w + rise, a0.y),
    vec3(widthNow, heightNow, widthNow),
    rotation
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Cilindro del cuerpo de un haz (eje Y rotado al eje del haz). */
export const MOTION_TINT_BEAM_CYLINDER = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float revealDur = max(uEffectParam0, 0.001);
  float reveal = 1.0 - pow(1.0 - min(1.0, uEffectTime / revealDur), 2.0);
  float visible = max(0.02, uEffectRadius * reveal);
  float pulse = uEffectParam1;
  return effectTRS(
    vec3(0.0, 0.0, visible * 0.5),
    vec3(a0.x * pulse, visible, a0.y * pulse),
    effectRotX(90.0 * EFFECT_DEG)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Segmentos rectangulares en hélice de los haces de aire. */
export const MOTION_TINT_BEAM_RIBBONS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float revealDur = max(uEffectParam0, 0.001);
  float reveal = 1.0 - pow(1.0 - min(1.0, uEffectTime / revealDur), 2.0);
  float visible = max(0.02, uEffectRadius * reveal);
  float angle =
    a0.x + uEffectTime * uEffectParam1 + a0.y * EFFECT_PI * uEffectParam2;
  float radius = a0.z * (0.85 + uEffectParam3 * 0.2);
  return effectTRS(
    vec3(cos(angle) * radius, sin(angle) * radius, a0.y * visible),
    vec3(a1.x, a1.x, a1.y),
    effectEulerZYX(0.0, -angle, angle + 20.0 * EFFECT_DEG)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Hojas en hélice de los haces de Planta. */
export const MOTION_TINT_BEAM_LEAVES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float revealDur = max(uEffectParam0, 0.001);
  float reveal = 1.0 - pow(1.0 - min(1.0, uEffectTime / revealDur), 2.0);
  float visible = max(0.02, uEffectRadius * reveal);
  float angle =
    a0.x + uEffectTime * uEffectParam1 + a0.y * EFFECT_PI * uEffectParam2;
  float radius = a0.z;
  float scale = a1.x * (0.8 + uEffectParam3 * 0.2);
  return effectTRS(
    vec3(cos(angle) * radius, sin(angle) * radius, a0.y * visible),
    vec3(scale, scale * 1.8, scale),
    effectEulerZYX(
      sin(uEffectTime * 10.0 + a0.w) * 35.0 * EFFECT_DEG,
      angle + uEffectTime * 220.0 * EFFECT_DEG,
      cos(uEffectTime * 8.0 + a0.w) * 45.0 * EFFECT_DEG
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Anillos que recorren el haz de aire, planta o hielo. */
export const MOTION_TINT_BEAM_RINGS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float revealDur = max(uEffectParam0, 0.001);
  float reveal = 1.0 - pow(1.0 - min(1.0, uEffectTime / revealDur), 2.0);
  float visible = max(0.02, uEffectRadius * reveal);
  float path = fract(uEffectTime * uEffectParam1 + a0.x * 0.25);
  float scale =
    uEffectParam2 * (1.4 + sin(path * EFFECT_PI) * 1.1) * uEffectParam3;
  return effectTRS(
    vec3(0.0, 0.0, visible * (0.08 + path * 0.92)),
    vec3(scale, scale, scale),
    effectEulerZYX(
      90.0 * EFFECT_DEG,
      0.0,
      (uEffectTime * 180.0 + a0.x * 40.0) * EFFECT_DEG
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Plumas que escoltan el haz de aire. */
export const MOTION_TINT_BEAM_FEATHERS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float revealDur = max(uEffectParam0, 0.001);
  float reveal = 1.0 - pow(1.0 - min(1.0, uEffectTime / revealDur), 2.0);
  float visible = max(0.02, uEffectRadius * reveal);
  float local = min(1.0, uEffectTime / 0.4);
  float angle = a0.x + uEffectTime * 3.2;
  float radius = uEffectParam1 * (1.2 + local * 0.7);
  float scale = a0.z * max(0.0, 1.0 - local * 0.7);
  return effectTRS(
    vec3(cos(angle) * radius, sin(angle) * radius, a0.y * visible),
    vec3(scale, scale * 2.1, scale),
    effectEulerZYX(
      sin(uEffectTime * 9.0 + a0.w) * 35.0 * EFFECT_DEG,
      angle + uEffectTime * 160.0 * EFFECT_DEG,
      cos(uEffectTime * 8.0 + a0.w) * 45.0 * EFFECT_DEG
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Cristales incrustados y de la punta del haz de hielo. */
export const MOTION_ICE_BEAM_CRYSTALS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float revealDur = max(uEffectParam0, 0.001);
  float reveal = 1.0 - pow(1.0 - min(1.0, uEffectTime / revealDur), 2.0);
  float visible = max(0.02, uEffectRadius * reveal);
  float pulse = uEffectParam1;
  float angle;
  vec3 pos;
  mat4 rotation;
  vec3 size;
  if (a1.y > 0.5) {
    angle = a0.y + uEffectTime * 3.0;
    pos = vec3(
      cos(angle) * uEffectParam2,
      sin(angle) * uEffectParam2,
      visible
    );
    rotation = effectEulerZYX(
      uEffectTime * 160.0 * EFFECT_DEG,
      angle,
      uEffectTime * 90.0 * EFFECT_DEG
    );
    size = vec3(a0.w * 0.65, a0.w * 2.0, a0.w * 0.65);
  } else {
    angle = a0.y + uEffectTime * 4.5 + a1.x;
    float radius = a0.z * (0.85 + pulse * 0.25);
    float scale = a0.w * (0.75 + sin(uEffectTime * 8.0 + a1.x) * 0.2);
    pos = vec3(cos(angle) * radius, sin(angle) * radius, a0.x * visible);
    rotation = effectEulerZYX(
      (uEffectTime * 120.0 + a1.x * 40.0) * EFFECT_DEG,
      angle,
      uEffectTime * 80.0 * EFFECT_DEG
    );
    size = vec3(scale * 0.7, scale * 1.9, scale * 0.7);
  }
  return effectTRS(pos, size, rotation);
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Neblina que gira alrededor del haz de hielo. */
export const MOTION_TINT_BEAM_MIST = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float revealDur = max(uEffectParam0, 0.001);
  float reveal = 1.0 - pow(1.0 - min(1.0, uEffectTime / revealDur), 2.0);
  float visible = max(0.02, uEffectRadius * reveal);
  float angle = a0.y + uEffectTime * 2.4;
  float scale =
    a0.z * (0.7 + sin(uEffectTime * 5.0 + a0.y) * 0.2);
  return effectTRS(
    vec3(
      cos(angle) * uEffectParam1 * 1.2,
      sin(angle) * uEffectParam1 * 0.8,
      a0.x * visible
    ),
    vec3(scale, scale * 0.7, scale),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Núcleo y halos de un proyectil que laten a distinta velocidad. */
export const MOTION_TINT_PROJECTILE_BODY = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float pulse = 1.0 + sin(uEffectTime * a0.x + a0.y) * a0.z;
  mat4 result = base;
  result[0] *= pulse;
  result[1] *= pulse;
  result[2] *= pulse;
  return result;
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Dos lenguas de fuego que forman la cola de un proyectil. */
export const MOTION_TINT_PROJECTILE_FLAME_TAIL = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float stretch = a1.w + sin(uEffectTime * a0.x + a0.z) * 0.2;
  float sway = 1.0 + sin(uEffectTime * a0.y + a0.w) * instance_anim2.x;
  float roll =
    a1.z + sin(uEffectTime * instance_anim2.z + a0.w) * instance_anim2.y;
  return effectTRS(
    base[3].xyz,
    vec3(a1.x * sway, a1.y * stretch, a1.x * sway),
    effectEulerZYX(-90.0 * EFFECT_DEG, 0.0, roll * EFFECT_DEG)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Jirones que orbitan el proyectil de sombra. */
export const MOTION_TINT_PROJECTILE_ORBIT_WISPS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float angle = a0.x + uEffectTime * 5.2;
  return effectTRS(
    vec3(
      cos(angle) * a0.y,
      sin(angle * 1.4) * uEffectRadius * 0.8,
      sin(angle) * a0.y
    ),
    vec3(a1.x, a1.x, a1.y),
    effectEulerZYX(
      0.0,
      -angle,
      sin(angle * 2.0) * 40.0 * EFFECT_DEG
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Piedras del proyectil de roca: giran como un único boulder. */
export const MOTION_PROJECTILE_ROCK = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  return effectTRS(
    base[3].xyz,
    vec3(instance_anim2.x, instance_anim2.y, instance_anim2.z),
    effectEulerZYX(
      (a0.x + uEffectTime * a1.x) * EFFECT_DEG,
      (a0.y + uEffectTime * a1.y) * EFFECT_DEG,
      (a0.z + uEffectTime * a1.z) * EFFECT_DEG
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Jirones del área fantasma. */
export const MOTION_GHOST_WISPS = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float local = clamp((uEffectTime - a0.z) / 1.2, 0.0, 1.0);
  vec3 pos = vec3(
    cos(a0.x) * a0.y,
    0.1 + local * a0.w,
    sin(a0.x) * a0.y
  );
  float fade = max(0.0, 1.0 - local);
  return effectTRS(
    pos,
    vec3(
      max(0.0001, a1.x * fade),
      max(0.0001, a1.x * fade),
      max(0.0001, a1.x * 3.4 * fade)
    ),
    effectEuler(
      local * 60.0 * EFFECT_DEG,
      a0.x / EFFECT_DEG,
      local * 35.0 * EFFECT_DEG
    )
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Ojos que parpadean en el área fantasma. */
export const MOTION_GHOST_EYES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float blink = sin(uEffectTime * 3.2 + a0.x) > 0.2 ? 0.09 : 0.02;
  return effectTRS(
    base[3].xyz,
    vec3(blink, blink, blink * 0.6),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/**
 * Ojos del estallido de almas: escalan con el radio del área para que sigan
 * leyéndose en definitivas grandes. `anim0.x` es la fase de parpadeo y
 * `anim1.x` el tamaño relativo al radio.
 */
export const MOTION_SPECTRAL_EYES = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float blink = sin(uEffectTime * 2.8 + a0.x) > 0.1 ? 1.0 : 0.18;
  float size = max(0.0001, uEffectRadius * a1.x * blink);
  return effectTRS(
    base[3].xyz,
    vec3(size, size * 0.62, size * 0.62),
    effectRotY(0.0)
  );
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/** Anillo de área genérico (`ring`). */
export const MOTION_RING = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) {
  float grow = 1.0 - pow(1.0 - min(1.0, uEffectTime / 0.3), 2.0);
  float scale = max(0.2, uEffectRadius * 2.0) * (0.4 + 0.6 * grow);
  return effectTRS(base[3].xyz, vec3(scale, 1.0, scale), effectRotY(0.0));
}

vec3 effectLocalPosition(vec3 vertexPosition, vec4 a0, vec4 a1) {
  return vertexPosition;
}
`;

/**
 * Onda psíquica del golpe melee. Se aplica a un material normal (sin
 * instancing): el desplazamiento en Y depende del ángulo y del borde del arco.
 * `uEffectParam0` es la fase, `uEffectParam1` la amplitud y `uEffectParam2` el
 * número de ondulaciones.
 */
export const MOTION_PSYCHIC_WAVE = `
vec3 effectLocalPosition(vec3 vertexPosition) {
  float angle = atan(vertexPosition.x, vertexPosition.z);
  float edge = step(0.97, length(vertexPosition.xz));
  float wave = sin(
    angle * uEffectParam2 +
    uEffectTime * 11.0 +
    uEffectParam0 +
    edge * 0.9
  ) * uEffectParam1;
  return vec3(vertexPosition.x, wave, vertexPosition.z);
}
`;

