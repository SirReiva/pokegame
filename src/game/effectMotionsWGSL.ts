/**
 * Versiones WGSL de los `MOTION_*` de `effectBatch.ts`.
 *
 * Cada constante define las mismas funciones que su gemela GLSL:
 * `effectModel(base, a0, a1)` y `effectLocalPosition(vertexPosition, a0, a1)`.
 * Las utilidades comunes (`effectTRS`, `effectEuler`, `EFFECT_PI`…) las aporta
 * el chunk que las envuelve en `effectBatch.ts`.
 *
 * Se mantienen en un archivo aparte para que el par GLSL/WGSL sea fácil de
 * revisar sin que `effectBatch.ts` crezca hasta las dos mil líneas, pero el
 * emparejamiento es explícito en `MOTION_WGSL_SOURCES` (allí se detecta si
 * falta alguno).
 */

/** Lote estático: la transformación de cada instancia ya viene en su matriz. */
export const MOTION_STATIC_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  return base;
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Animación de hojas en espiral de `Lluevehojas`. */
export const MOTION_GRASS_LEAVES_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let p = fract(uniform.uEffectTime * a0.w + a0.z);
  let angle = a0.x + uniform.uEffectTime * 7.2 + p * 2.6 * EFFECT_PI;
  let funnel = 0.45 + 0.55 * p;
  let dist = uniform.uEffectRadius * a0.y * funnel;
  let y = 0.05 + p * uniform.uEffectRadius * 0.45;
  let fade = min(1.0, p / 0.1) * min(1.0, (1.0 - p) / 0.18);
  let envelope = effectEnvelope(0.12, 0.25);
  let pulse = 0.8 + sin(uniform.uEffectTime * 6.0 + a0.z * 10.0) * 0.2;
  let s = max(0.0001, a1.y * fade * pulse * envelope);
  let pitch = sin(uniform.uEffectTime * 2.4 + a0.z * 6.28318530718) * 22.0 * EFFECT_DEG;
  let yaw = (a1.z + uniform.uEffectTime * 900.0 * a1.x + p * 540.0) * EFFECT_DEG;
  let roll = cos(uniform.uEffectTime * 2.0 + a0.z * 6.28318530718) * 18.0 * EFFECT_DEG;
  return effectTRS(
    vec3f(cos(angle) * dist, y, sin(angle) * dist),
    vec3f(s, s * 1.75, s),
    effectEuler(pitch, yaw, roll)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Nubes del huracán de `Ciclón`: suben y bajan y respiran en escala. */
export const MOTION_CYCLONE_PUFFS_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let bob = sin(uniform.uEffectTime * 2.6 + a0.x) * (0.03 + a0.y * 0.012);
  let pulse = 0.9 + sin(uniform.uEffectTime * 3.2 + a0.x) * 0.1;
  var result = base;
  result[3].y = result[3].y + bob;
  return result * effectScale(vec3f(pulse));
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Llamas de `Onda Ígnea` y `Llama Final`: crecen, parpadean y se mecen. */
export const MOTION_HEAT_FLAMES_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let growIn = max(0.0001, uniform.uEffectParam2);
  let delay = fract(a0.x) * growIn * 0.3;
  let localIn = clamp((uniform.uEffectTime - delay) / growIn, 0.0, 1.0);
  let envelope = effectEnvelope(uniform.uEffectParam0, uniform.uEffectParam1);
  let flicker = 0.88 + sin(uniform.uEffectTime * 11.0 + a0.x * 1.7) * 0.12;
  let sway = sin(uniform.uEffectTime * 6.5 + a0.x) * 0.2;
  let scale = max(0.001, localIn * envelope);
  let yaw = (a0.w + uniform.uEffectTime * 10.0 + sin(uniform.uEffectTime * 3.0 + a0.x) * 10.0) * EFFECT_DEG;
  let roll = sin(uniform.uEffectTime * 4.0 + a0.x) * 7.0 * EFFECT_DEG;
  let pos = vec3f(
    cos(a0.y) * a0.z,
    max(0.0, sway * uniform.uEffectRadius * 0.05),
    sin(a0.y) * a0.z
  );
  return effectTRS(
    pos,
    vec3f(a1.x * scale * flicker, a1.y * scale * (1.05 + sway), a1.x * scale * flicker),
    effectEuler(0.0, yaw, roll)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Brasas de `Onda Ígnea`: suben, se abren y se apagan. */
export const MOTION_HEAT_EMBERS_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let progress = min(1.0, uniform.uEffectTime / max(0.2, uniform.uEffectLife * 0.8));
  let angle = a0.x + uniform.uEffectTime * 1.6;
  let dist = a0.y * (0.5 + progress * 0.7);
  let fade = max(0.0, 1.0 - progress);
  let s = max(0.0001, a1.x * fade);
  return effectTRS(
    vec3f(cos(angle) * dist, 0.18 + progress * a0.z, sin(angle) * dist),
    vec3f(s),
    effectRotY(0.0)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Aspas de viento sobre las llamas: giran, crecen y respiran. */
export const MOTION_HEAT_BLADES_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let envelope = effectEnvelope(uniform.uEffectParam0, uniform.uEffectParam1);
  let grow = 1.0 - pow(1.0 - min(1.0, uniform.uEffectTime / max(0.0001, uniform.uEffectParam2)), 2.0);
  let scale = a0.x * uniform.uEffectRadius * (0.7 + grow * 0.45) * (0.85 + sin(uniform.uEffectTime * 7.0 + a0.y) * 0.12) * envelope;
  let yaw = (uniform.uEffectTime * 40.0 + a0.y * 60.0) * EFFECT_DEG;
  let roll = sin(uniform.uEffectTime * 4.0 + a0.y) * 18.0 * EFFECT_DEG;
  return effectTRS(
    base[3].xyz,
    vec3f(max(0.0001, scale)),
    effectEuler(90.0 * EFFECT_DEG, yaw, roll)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Salpicaduras de Marea: emergen brevemente al paso de la cresta. */
export const MOTION_WATER_JETS_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let phase = uniform.uEffectTime * a0.w * 6.283185;
  let pos = a0.xy / max(0.001, uniform.uEffectRadius);
  let chop = sin(pos.x * 13.0 + pos.y * 8.0 - phase * 0.46)
           + sin(pos.y * 17.0 - pos.x * 6.0 + phase * 0.33);
  let wave = smoothstep(0.28, 1.0, sin(phase + a0.z - 0.38 * chop));
  let burst = max(0.0001, wave * effectEnvelope(0.14, 0.26));
  let height = a1.y * burst * (1.0 + 0.18 * chop);
  let width = a1.x * burst;
  let yaw = (a1.z + sin(uniform.uEffectTime * 1.2 + a0.z) * 5.0) * EFFECT_DEG;
  return effectTRS(
    vec3f(a0.x, 0.0, a0.y) * (1.0 + 0.068 * burst),
    vec3f(width, height, width),
    effectRotY(yaw)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/**
 * Anillos de `Pulso Primigenio`: expansión con retardo y fundido contrayendo
 * el tubo del toro hacia su línea central.
 * `anim0 = [nacimiento, crecimiento, escala inicial, escala final]`.
 * `anim1 = [fundido de entrada, altura, deriva vertical, 0]`.
 * `uEffectParam0` espera antes del fundido y `uEffectParam1` su duración.
 */
export const MOTION_PRIMORDIAL_RING_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let local = max(0.0, uniform.uEffectTime - a0.x);
  let progress = clamp(local / max(a0.y, 0.0001), 0.0, 1.0);
  let ease = 1.0 - pow(1.0 - progress, 3.0);
  let scale = uniform.uEffectRadius * 2.0 * mix(a0.z, a0.w, ease);
  let y = a1.y + a1.z * ease;
  return effectTRS(
    vec3f(base[3].x, y, base[3].z),
    vec3f(scale, 1.0, scale),
    effectRotY(0.0)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  let local = uniform.uEffectTime - a0.x;
  let rise = clamp(local / max(a1.x, 0.0001), 0.0, 1.0);
  let fall = clamp(
    (a0.y + uniform.uEffectParam0 + uniform.uEffectParam1 - local) /
      max(uniform.uEffectParam1, 0.0001),
    0.0,
    1.0
  );
  let fade = min(rise, fall);
  let radial = vertexPosition.xz;
  let dir = radial / max(length(radial), 0.0001);
  let center = vec3f(dir.x * 0.5, 0.0, dir.y * 0.5);
  return center + (vertexPosition - center) * max(0.0, fade);
}
`;

/**
 * Cúpula de presión de `Pulso Primigenio`: crecimiento, ondulación por latitud
 * y colapso. `anim0 = [nacimiento, subida, mantenimiento, caída]`.
 * `anim1 = [escala máxima, escala en Y, amplitud, fase]`.
 */
export const MOTION_PRESSURE_DOME_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let beat = effectBeat(a0.x, a0.y, a0.z, a0.w);
  let breathe = 1.0 + sin(uniform.uEffectTime * 9.0 + a1.w) * a1.z * beat;
  let scale = max(0.0001, uniform.uEffectRadius * a1.x * beat * breathe);
  return effectTRS(
    base[3].xyz,
    vec3f(scale, scale * a1.y, scale),
    effectRotY(0.0)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  let lat = asin(clamp(vertexPosition.y, 0.0, 1.0));
  let wave = sin(lat * 12.0 - uniform.uEffectTime * 10.0 + a1.w);
  let weight = smoothstep(0.0, 0.18, vertexPosition.y);
  let bulge = 1.0 + wave * a1.z * 0.9 * weight;
  return vec3f(
    vertexPosition.x * bulge,
    vertexPosition.y * (1.0 + wave * a1.z * 0.35 * weight),
    vertexPosition.z * bulge
  );
}
`;

/**
 * Banda de refracción pegada a la cúpula de `Pulso Primigenio`.
 * `anim0 = [nacimiento, subida, mantenimiento, caída]`.
 * `anim1 = [altura 0..1, escala XZ, escala Y, retardo]`.
 */
export const MOTION_PRESSURE_BAND_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let birth = a0.x + a1.w;
  let hold = max(0.0, a0.z - a1.w);
  let fall = max(0.0001, a0.w - a1.w);
  let beat = effectBeat(birth, a0.y, hold, fall);
  let h = clamp(a1.x, 0.0, 0.995);
  let xzScale = max(0.0001, uniform.uEffectRadius * a1.y * beat);
  let yScale = max(0.0001, uniform.uEffectRadius * a1.z * beat);
  let ringRadius = xzScale * sqrt(max(0.0, 1.0 - h * h));
  let y = yScale * h;
  return effectTRS(
    vec3f(base[3].x, y, base[3].z),
    vec3f(max(0.0001, ringRadius * 2.0), 1.0, max(0.0001, ringRadius * 2.0)),
    effectRotY(0.0)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  let r = length(vertexPosition.xz);
  if (r <= 0.0001) {
    return vertexPosition;
  }
  let wave = sin(atan2(vertexPosition.z, vertexPosition.x) * 5.0 + uniform.uEffectTime * 3.0 + a1.w);
  let dir = vertexPosition.xz / r;
  let offset = dir * wave * 0.008;
  return vec3f(vertexPosition.x + offset.x, vertexPosition.y, vertexPosition.z + offset.y);
}
`;

/**
 * Gotas suspendidas dentro de la cúpula de `Pulso Primigenio`.
 * `anim0 = [ángulo, radio 0..1, altura 0..1, velocidad angular]`.
 * `anim1 = [tamaño, fase vertical, 0, 0]`.
 */
export const MOTION_PRESSURE_ORBIT_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  // Los dos beats replican los tiempos de spawnPrimordialPulseAoe.
  let beat = max(
    effectBeat(0.0, 0.06, 0.3, 0.16),
    effectBeat(0.36, 0.14, 0.64, 0.32)
  );
  let angle = a0.x + uniform.uEffectTime * a0.w;
  let heightNorm = clamp(0.08 + a0.z * 0.84, 0.0, 0.96);
  let height = uniform.uEffectRadius * 0.42 * beat;
  let radius = uniform.uEffectRadius * a0.y * sqrt(max(0.0, 1.0 - heightNorm * heightNorm)) * beat;
  let bob = sin(uniform.uEffectTime * 3.1 + a1.y) * 0.06 * beat;
  let size = max(
    0.0001,
    a1.x * beat * (0.72 + 0.28 * sin(uniform.uEffectTime * 5.0 + a1.y))
  );
  return effectTRS(
    vec3f(
      base[3].x + cos(angle) * radius,
      heightNorm * height + bob,
      base[3].z + sin(angle) * radius
    ),
    vec3f(size),
    effectRotY(angle)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/**
 * Estanque de `Pulso Primigenio`: crecimiento, respiración y envelope global.
 * `anim0 = [velocidad de respiración, fase, 0, 0]`;
 * `anim1 = [escala inicial, escala final, amplitud, 0]`.
 */
export const MOTION_PRIMORDIAL_POOL_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let grow = clamp(uniform.uEffectTime / max(uniform.uEffectParam0, 0.0001), 0.0, 1.0);
  let ease = 1.0 - pow(1.0 - grow, 3.0);
  let breathe = 1.0 + sin(uniform.uEffectTime * a0.x * 6.28318530718 + a0.y) * a1.z;
  let envelope = effectEnvelope(uniform.uEffectParam1, uniform.uEffectParam2);
  let scale = uniform.uEffectRadius * 2.0 * mix(a1.x, a1.y, ease) * breathe * envelope;
  return effectTRS(base[3].xyz, vec3f(scale, 1.0, scale), effectRotY(0.0));
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Esquirlas de `Psíquico`: salen del centro, giran y se desvanecen. */
export const MOTION_PSYCHIC_SHARDS_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let travel = max(0.0001, a1.x);
  let local = clamp((uniform.uEffectTime - a0.w) / travel, 0.0, 1.0);
  let ease = 1.0 - (1.0 - local) * (1.0 - local);
  let distance = a0.z * ease;
  let angle = a0.x + sin(uniform.uEffectTime * 3.0 + a1.z) * 0.06;
  let y = 0.4 + a0.y * ease * uniform.uEffectRadius * 0.45;
  let fadeOut = min(1.0, max(0.0, (uniform.uEffectLife - uniform.uEffectTime) / max(0.0001, uniform.uEffectLife * 0.45)));
  let fade = min(1.0, local / 0.1) * min(1.0, (1.0 - local) / 0.25);
  let s = max(0.0001, a1.y * (0.6 + ease * 0.9) * max(0.0, fade) * fadeOut);
  let pitch = (uniform.uEffectTime * 160.0 + a1.z * 30.0) * EFFECT_DEG;
  let yaw = (uniform.uEffectTime * 210.0 + a1.z * 40.0) * EFFECT_DEG;
  let roll = sin(uniform.uEffectTime * 5.0 + a1.z) * 24.0 * EFFECT_DEG;
  return effectTRS(
    vec3f(cos(angle) * distance, y, sin(angle) * distance),
    vec3f(s),
    effectEuler(pitch, yaw, roll)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/**
 * Cuerpo del haz de `Psíquico`: tres esferas estiradas crecen desde el
 * lanzador hasta la punta. La longitud viaja en `uEffectParam0`.
 */
export const MOTION_PSYCHIC_BEAM_BODY_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let reveal = 1.0 - pow(1.0 - min(1.0, uniform.uEffectTime / 0.1), 2.0);
  let length = max(0.0001, uniform.uEffectParam0 * reveal);
  let pulse = 0.9 + sin(uniform.uEffectTime * 34.0) * 0.08;
  let fade = effectEnvelope(0.05, 0.22);
  let width = max(0.0001, a0.x * pulse * fade);
  return effectTRS(
    vec3f(0.0, 0.0, length * 0.5),
    vec3f(width, width, length),
    effectRotY(0.0)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/**
 * Aros del haz de `Psíquico`: recorren la línea, se mecen, giran y se ondulan.
 * `anim0 = [offset, inclinación, giro, fase]`; `anim1.x` es la escala base.
 */
export const MOTION_PSYCHIC_BEAM_RINGS_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let time = uniform.uEffectTime;
  let reveal = 1.0 - pow(1.0 - min(1.0, time / 0.1), 2.0);
  let path = fract(time * 2.5 + a0.x);
  let sway = uniform.uEffectParam1 * 0.22;
  let pulse = 0.9 + sin(time * 34.0) * 0.08;
  let fade = effectEnvelope(0.04, 0.22);
  let scale = max(
    0.0001,
    a1.x * (0.7 + pulse * 0.5) *
    (0.55 + sin(path * EFFECT_PI) * 0.9) * fade
  );
  let position = vec3f(
    sin(time * 9.0 + a0.x * 6.28318530718) * sway,
    cos(time * 7.0 + a0.x * 6.28318530718) * sway,
    uniform.uEffectParam0 * reveal * (0.06 + path * 0.94)
  );
  let tilt = (90.0 + a0.y) * EFFECT_DEG;
  let swayYaw = sin(time * 5.0 + a0.x * 6.0) * 18.0 * EFFECT_DEG;
  let spin = (time * a0.z + a0.x * 180.0) * EFFECT_DEG;
  return effectTRS(position, vec3f(scale), effectEuler(tilt, swayYaw, spin));
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  let angle = atan2(vertexPosition.x, vertexPosition.z);
  let wave = sin(angle * 4.0 + uniform.uEffectTime * 11.0 + a0.w * 6.28318530718);
  return vec3f(
    vertexPosition.x,
    vertexPosition.y + wave * uniform.uEffectParam2,
    vertexPosition.z
  );
}
`;

/** Fogonazos del haz de `Psíquico`: `anim0 = [z, retardo, escala, giroX]`. */
export const MOTION_PSYCHIC_BEAM_FLASH_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let local = clamp((uniform.uEffectTime - a0.y) / 0.16, 0.0, 1.0);
  let ease = 1.0 - pow(1.0 - local, 2.0);
  let fade = effectEnvelope(0.02, 0.2);
  let scale = max(
    0.0001,
    a0.z * (0.35 + ease * 0.65) * (1.0 - local) * fade
  );
  return effectTRS(
    vec3f(0.0, 0.0, a0.x),
    vec3f(scale),
    effectRotX(a0.w * EFFECT_DEG)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/**
 * Aros de la esfera de `Psíquico`: miran a cámara, giran, crecen y se ondulan.
 * `anim0 = [offsetX, offsetY, tamaño, retardo]`; `anim1 = [giro, fase, 0, 0]`.
 */
export const MOTION_PSYCHIC_ORB_RINGS_WGSL = `
#ifndef LINEAR_DEPTH
uniform matrix_view: mat4x4f;
#endif

fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let time = uniform.uEffectTime;
  let local = clamp((time - a0.w) / 0.22, 0.0, 1.0);
  let ease = 1.0 - pow(1.0 - local, 2.0);
  let fade = effectEnvelope(0.04, 0.26);
  let scale = max(
    0.0001,
    a0.z * (0.22 + 0.78 * ease) *
    (0.98 + sin(time * 11.0 + a1.y) * 0.02) * fade
  );
  let right = vec3f(uniform.matrix_view[0][0], uniform.matrix_view[1][0], uniform.matrix_view[2][0]);
  let up = vec3f(uniform.matrix_view[0][1], uniform.matrix_view[1][1], uniform.matrix_view[2][1]);
  let forward = vec3f(uniform.matrix_view[0][2], uniform.matrix_view[1][2], uniform.matrix_view[2][2]);
  let spin = (time * a1.x + a1.y * 41.0) * EFFECT_DEG;
  let spinRight = right * cos(spin) + up * sin(spin);
  let spinUp = up * cos(spin) - right * sin(spin);
  let billboard = mat4x4f(
    vec4f(spinRight, 0.0),
    vec4f(forward, 0.0),
    vec4f(spinUp, 0.0),
    vec4f(0.0, 0.0, 0.0, 1.0)
  );
  let position = vec3f(0.0, uniform.uEffectParam0, 0.0) + right * a0.x + up * a0.y;
  return effectTRS(position, vec3f(scale), billboard);
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  let angle = atan2(vertexPosition.x, vertexPosition.z);
  let wave = sin(angle * 5.0 + uniform.uEffectTime * 11.0 + a1.y * 6.28318530718);
  let radial = normalize(vertexPosition.xz);
  return vec3f(
    vertexPosition.x + radial.x * wave * uniform.uEffectParam2,
    vertexPosition.y,
    vertexPosition.z + radial.y * wave * uniform.uEffectParam2
  );
}
`;

/** Rayos del impacto psíquico: `anim0 = [ángulo, longitud, altura, retardo]`. */
export const MOTION_PSYCHIC_RAYS_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let local = clamp((uniform.uEffectTime - a0.w) / 0.24, 0.0, 1.0);
  let ease = 1.0 - pow(1.0 - local, 3.0);
  let fadeIn = min(1.0, local * 4.0);
  let fadeOut = min(
    1.0,
    max(0.0, (uniform.uEffectLife - uniform.uEffectTime) / 0.28)
  );
  let fade = fadeIn * fadeOut;
  let length = max(0.0001, a0.y * ease);
  let distance = 0.08 + length * 0.5;
  let thickness = max(0.0001, a1.x * fade);
  return effectTRS(
    vec3f(
      sin(a0.x) * distance,
      uniform.uEffectParam0 + a0.z * ease,
      cos(a0.x) * distance
    ),
    vec3f(thickness, thickness, max(0.0001, length * fade)),
    effectRotY(a0.x)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Esfera de `Psíquico`: `anim0 = [diámetro, retardo, crecimiento, fundido]`. */
export const MOTION_PSYCHIC_SHELL_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let local = clamp((uniform.uEffectTime - a0.y) / max(0.0001, a0.z), 0.0, 1.0);
  let ease = 1.0 - pow(1.0 - local, 2.0);
  let lifeFade = effectEnvelope(0.05, uniform.uEffectParam1);
  var earlyFade = 1.0;
  if (a0.w > 0.0) {
    earlyFade = max(0.0, 1.0 - (uniform.uEffectTime - a0.y) / max(0.0001, a0.w));
  }
  let scale = max(0.0001, a0.x * (0.35 + 0.65 * ease) * lifeFade * earlyFade);
  return effectTRS(
    vec3f(0.0, uniform.uEffectParam0, 0.0),
    vec3f(scale),
    effectRotY(0.0)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/**
 * Aro exterior de `Psíquico` orientado a cámara. Usa `matrix_view` para que el
 * círculo mire a la cámara de cada vista.
 */
export const MOTION_PSYCHIC_RIM_WGSL = `
#ifndef LINEAR_DEPTH
uniform matrix_view: mat4x4f;
#endif

fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let local = clamp((uniform.uEffectTime - a0.y) / max(0.0001, a0.z), 0.0, 1.0);
  let ease = 1.0 - pow(1.0 - local, 2.0);
  let lifeFade = effectEnvelope(0.05, uniform.uEffectParam1);
  var earlyFade = 1.0;
  if (a0.w > 0.0) {
    earlyFade = max(0.0, 1.0 - (uniform.uEffectTime - a0.y) / max(0.0001, a0.w));
  }
  let scale = max(0.0001, a0.x * (0.35 + 0.65 * ease) * lifeFade * earlyFade);
  let right = vec3f(uniform.matrix_view[0][0], uniform.matrix_view[1][0], uniform.matrix_view[2][0]);
  let up = vec3f(uniform.matrix_view[0][1], uniform.matrix_view[1][1], uniform.matrix_view[2][1]);
  let forward = vec3f(uniform.matrix_view[0][2], uniform.matrix_view[1][2], uniform.matrix_view[2][2]);
  let billboard = mat4x4f(
    vec4f(right, 0.0),
    vec4f(forward, 0.0),
    vec4f(up, 0.0),
    vec4f(0.0, 0.0, 0.0, 1.0)
  );
  return effectTRS(
    vec3f(0.0, uniform.uEffectParam0, 0.0),
    vec3f(scale),
    billboard
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Cristales de `Ventisca`: caen, se clavan y se asientan. */
export const MOTION_BLIZZARD_CRYSTALS_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let local = (uniform.uEffectTime - a0.z) / max(0.0001, a0.w);
  if (local <= 0.0) {
    return effectTRS(base[3].xyz, vec3f(0.0001), effectRotY(0.0));
  }
  let fall = min(1.0, local);
  let eased = fall * fall * fall;
  let y = a0.x + (a0.y - a0.x) * eased;
  let landed = local >= 1.0;
  let settle = select(0.0, min(1.0, (uniform.uEffectTime - (a0.z + a0.w)) / 0.16), landed);
  let endFade = min(1.0, max(0.0, (uniform.uEffectLife - uniform.uEffectTime) / 0.22));
  let appear = min(1.0, local * 6.0);
  let scale = appear * endFade;
  let extraTilt = select(0.0, sin(settle * EFFECT_PI) * 4.0 * EFFECT_DEG, landed);
  var result = base;
  result[3].y = result[3].y + y;
  result = result * effectEuler(extraTilt, 0.0, 0.0);
  return result * effectScale(
    vec3f(
      max(0.0001, a1.x * scale),
      max(0.0001, a1.y * scale),
      max(0.0001, a1.x * scale)
    )
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Puffs de nieve que levantan los cristales al clavarse. */
export const MOTION_BLIZZARD_PUFFS_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let puffLocal = clamp((uniform.uEffectTime - a0.y - a0.z) / 0.3, 0.0, 1.0);
  let envelope = effectEnvelope(0.12, 0.24);
  let scale = a0.x * (0.3 + puffLocal * 1.1) * max(0.0, 1.0 - puffLocal) * envelope;
  return effectTRS(
    base[3].xyz,
    vec3f(max(0.0001, scale), max(0.0001, scale * 0.7), max(0.0001, scale)),
    effectRotY(0.0)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Copos de `Ventisca`: caen con deriva y se encogen. */
export const MOTION_SNOWFLAKES_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let fall = min(1.0, uniform.uEffectTime / max(0.0001, a0.y));
  let drift = sin(uniform.uEffectTime * 1.7 + a0.z) * uniform.uEffectRadius * 0.07;
  let side = cos(uniform.uEffectTime * 1.4 + a0.z) * uniform.uEffectRadius * 0.07;
  let scale = a0.w * (1.0 - fall * 0.5) * max(0.0, 1.0 - fall);
  let pos = vec3f(
    base[3].x + drift,
    0.1 + a0.x * (1.0 - fall),
    base[3].z + side
  );
  return effectTRS(pos, vec3f(max(0.0001, scale)), effectRotY(0.0));
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Grietas de `Fisura`: se abren desde el centro y se afinan hacia la punta. */
export const MOTION_FISSURE_BRANCHES_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let local = clamp((uniform.uEffectTime - a0.x) / 0.16, 0.0, 1.0);
  let open = 1.0 - pow(1.0 - local, 2.0);
  let fadeOut = min(
    1.0,
    max(0.0, (uniform.uEffectLife - uniform.uEffectTime) / 0.16)
  );
  let scale = max(0.001, open * fadeOut);
  return base * effectScale(vec3f(0.3 + scale * 0.7, 1.0, scale));
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  // z = 0 en el extremo interior y z = 1 en la punta.
  let z = vertexPosition.z + 0.5;
  let taper = 1.0 - z * 0.72;
  return vec3f(vertexPosition.x * taper, vertexPosition.y, z);
}
`;

/** Losas del suelo que saltan y vuelven a posarse en `Fisura`. */
export const MOTION_FISSURE_SLABS_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let local = clamp((uniform.uEffectTime - a0.x) / 0.18, 0.0, 1.0);
  let pop = 1.0 - pow(1.0 - local, 3.0);
  let fadeOut = min(
    1.0,
    max(0.0, (uniform.uEffectLife - uniform.uEffectTime) / 0.16)
  );
  let scale = max(0.001, (0.35 + pop * 0.65) * fadeOut);
  let lift = sin(local * EFFECT_PI);
  let tilt = a0.y * lift * EFFECT_DEG;
  var result = base;
  result[3].y = result[3].y + uniform.uEffectRadius * 0.018 * lift;
  result = result * effectScale(vec3f(scale, scale, scale));
  result = result * effectEuler(tilt, 0.0, tilt * 0.45);
  return result;
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Estalagmitas de `Fisura`: brotan del fondo y se afilan al crecer. */
export const MOTION_FISSURE_SPIKES_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let local = clamp((uniform.uEffectTime - a0.z) / 0.15, 0.0, 1.0);
  let pop = 1.0 - pow(1.0 - local, 3.0);
  let fadeOut = min(
    1.0,
    max(0.0, (uniform.uEffectLife - uniform.uEffectTime) / 0.16)
  );
  let height = max(0.001, a0.x * pop * fadeOut);
  let width = max(0.001, a0.y * (0.55 + pop * 0.45) * fadeOut);
  var result = base;
  // El cono está centrado: subirlo media altura deja la base en el fondo.
  result[3].y = result[3].y + height * 0.5;
  result = result * effectScale(vec3f(width, height, width));
  result = result * effectEuler(
    a0.w * pop * EFFECT_DEG,
    0.0,
    a0.w * 0.3 * pop * EFFECT_DEG
  );
  return result;
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Piedras que salen despedidas del fondo en `Fisura`. */
export const MOTION_FISSURE_PEBBLES_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let local = clamp((uniform.uEffectTime - a0.w) / 0.45, 0.0, 1.0);
  if (local <= 0.0) {
    return effectTRS(vec3f(0.0), vec3f(0.001), effectRotY(0.0));
  }
  let ease = 1.0 - pow(1.0 - local, 2.0);
  let distance = a0.y * ease;
  let y = -0.015 + sin(local * EFFECT_PI) * a0.z;
  let fadeOut = min(
    1.0,
    max(0.0, (uniform.uEffectLife - uniform.uEffectTime) / 0.16)
  );
  let fadeIn = min(1.0, local * 6.0);
  let scale = a1.x * (1.0 - local * 0.35) * fadeOut * fadeIn;
  let pitch = local * 320.0 * EFFECT_DEG;
  let yaw = a0.x * EFFECT_DEG;
  let roll = local * a1.y * EFFECT_DEG;
  return effectTRS(
    vec3f(sin(a0.x) * distance, y, cos(a0.x) * distance),
    vec3f(max(0.001, scale), max(0.001, scale * 0.82), max(0.001, scale * 0.9)),
    effectEuler(pitch, yaw, roll)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Llamas del remolino de `Torbellino Ígneo`. */
export const MOTION_FIRE_WHIRL_FLAMES_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let growIn = max(0.0001, uniform.uEffectParam2);
  let delay = fract(a0.w) * growIn * 0.25;
  let localIn = clamp((uniform.uEffectTime - delay) / growIn, 0.0, 1.0);
  let envelope = effectEnvelope(uniform.uEffectParam0, uniform.uEffectParam1);
  let scale = localIn * envelope;
  let angle = a0.x + uniform.uEffectTime * 2.8;
  let flicker = 0.85 + sin(uniform.uEffectTime * 9.0 + a0.w) * 0.15;
  let sway = sin(uniform.uEffectTime * 6.0 + a0.w) * 0.18;
  let size = vec3f(
    a1.x * scale * flicker,
    a1.y * scale * (1.05 + sway),
    a1.x * scale * flicker
  );
  let yaw = (90.0 - (angle * 180.0 / EFFECT_PI)) * EFFECT_DEG;
  let roll = sin(uniform.uEffectTime * 4.0 + a0.w) * 10.0 * EFFECT_DEG;
  return effectTRS(
    vec3f(cos(angle) * a0.y, 0.0, sin(angle) * a0.y),
    size,
    effectEuler(a0.z * EFFECT_DEG, yaw, roll)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Llamarada de `Fuego Sagrado`: las lenguas viajan del vértice a la base del cono. */
export const MOTION_FLAME_JET_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let p = fract(uniform.uEffectTime * max(0.0001, a0.w) + a0.x);
  let distance = p * uniform.uEffectRadius;
  // uEffectParam0 = tan(semiángulo); a1.z = factor radial 0..1.
  let radius = distance * uniform.uEffectParam0 * a1.z;
  let azimuth = a0.y;
  let grow = mix(0.85, 1.45, p);
  let flicker = 0.86 + sin(uniform.uEffectTime * 19.0 + a0.x * 53.0) * 0.14;
  let fadeIn = smoothstep(0.0, 0.06, p);
  let fadeOut = 1.0 - smoothstep(0.86, 1.0, p);
  let envelope = effectEnvelope(uniform.uEffectParam1, uniform.uEffectParam2) * fadeIn * fadeOut;
  let scale = max(0.0001, envelope * grow * flicker);
  let yaw = (azimuth / EFFECT_DEG + uniform.uEffectTime * 100.0 + a0.x * 360.0) * EFFECT_DEG;
  let pitch = (20.0 + sin(uniform.uEffectTime * 4.5 + a0.x * 6.28318530718) * 12.0) * EFFECT_DEG;
  let roll = sin(uniform.uEffectTime * 5.5 + a0.x * 6.28318530718) * 13.0 * EFFECT_DEG;
  let pos = vec3f(
    sin(azimuth) * radius,
    max(0.12, uniform.uEffectParam3 + cos(azimuth) * radius * 0.72),
    distance
  );
  let size = uniform.uEffectRadius * scale;
  return effectTRS(
    pos,
    vec3f(a1.x * size, a1.y * size, a1.x * size),
    effectEuler(pitch, yaw, roll)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/**
 * Cuerpo del chorro de `Fuego Sagrado`: crecimiento, ondulación y retracción
 * geométrica. `anim0 = [longitud, radio, fase, velocidad]`.
 * `uEffectParam0/1` son los fundidos de entrada y salida.
 */
export const MOTION_SACRED_FLAME_BODY_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let reveal = smoothstep(0.0, 0.12, uniform.uEffectTime);
  let fade = effectEnvelope(uniform.uEffectParam0, uniform.uEffectParam1);
  let flicker = 0.94 + sin(uniform.uEffectTime * a0.w + a0.z) * 0.06;
  let lengthScale = max(0.0001, uniform.uEffectRadius * a0.x * reveal * fade);
  let radialScale = max(0.0001, uniform.uEffectRadius * a0.y * flicker * reveal * fade);
  return effectTRS(
    base[3].xyz,
    vec3f(radialScale, radialScale, lengthScale),
    effectRotY(0.0)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  let wave = sin(vertexPosition.z * 7.0 - uniform.uEffectTime * 16.0 + a0.z);
  let widen = 1.0 + wave * 0.07 * (0.25 + vertexPosition.z * 0.75);
  let twist = sin(vertexPosition.z * 5.0 - uniform.uEffectTime * 9.0 + a0.z) * 0.18;
  let angle = atan2(vertexPosition.y, vertexPosition.x) + twist;
  let radius = length(vertexPosition.xy) * widen;
  return vec3f(cos(angle) * radius, sin(angle) * radius, vertexPosition.z);
}
`;

/**
 * Cuerpo del aliento de `Frío Polar`: crecimiento, ondulación radial y
 * retracción geométrica. `anim0 = [longitud, radio, fase, velocidad]`.
 * `uEffectParam0/1` son los fundidos de entrada y salida.
 */
export const MOTION_SHEER_COLD_BODY_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let reveal = smoothstep(0.0, 0.12, uniform.uEffectTime);
  let fade = effectEnvelope(uniform.uEffectParam0, uniform.uEffectParam1);
  let ripple = sin(uniform.uEffectTime * a0.w + a0.z) * 0.035;
  let lengthScale = max(0.0001, uniform.uEffectRadius * a0.x * reveal * fade);
  let radialScale = max(0.0001, uniform.uEffectRadius * a0.y * (1.0 + ripple) * reveal * fade);
  return effectTRS(
    base[3].xyz,
    vec3f(radialScale, radialScale, lengthScale),
    effectRotY(0.0)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  let ripple = sin(
    vertexPosition.z * 8.0 - uniform.uEffectTime * 22.0 + a0.z
  ) * 0.06;
  let widen = 1.0 + ripple * (0.2 + vertexPosition.z * 0.8);
  let jet = vec3f(vertexPosition.xy * widen, vertexPosition.z);
  let lateral = jet.x * a0.y;
  return jet * inverseSqrt(1.0 + lateral * lateral);
}
`;

/**
 * Esfera pulsante de la boquilla de `Frío Polar`.
 * `anim0 = [escala, velocidad, amplitud, fase]`; `anim1.x` es la escala en Y.
 */
export const MOTION_PULSE_SPHERE_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let pulse = 1.0 + sin(uniform.uEffectTime * a0.y + a0.w) * a0.z;
  let fade = effectEnvelope(uniform.uEffectParam0, uniform.uEffectParam1);
  let yScale = select(1.0, a1.x, a1.x > 0.001);
  let scale = max(0.0001, a0.x * pulse * fade);
  return effectTRS(
    base[3].xyz,
    vec3f(scale, scale * yScale, scale),
    effectRotY(0.0)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Rocío de `Paralizador`: viaja del vértice al borde del cono. */
export const MOTION_SPORE_SWARM_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let travel = max(0.0001, a1.x);
  let local = clamp((uniform.uEffectTime - a0.w) / travel, 0.0, 1.0);
  let ease = 1.0 - (1.0 - local) * (1.0 - local);
  let distance = a0.y * ease;
  let angle = a0.x + sin(uniform.uEffectTime * 2.4 + a1.z) * 0.035;
  let y = 0.55 + (a0.z - 0.55) * ease + sin(local * EFFECT_PI) * 0.18;
  let fade = min(1.0, local / 0.1) * min(1.0, (1.0 - local) / 0.15);
  let s = max(0.0001, a1.y * (0.7 + ease * 0.7) * max(0.0, fade));
  let pitch = sin(uniform.uEffectTime * 2.1 + a1.z) * 18.0 * EFFECT_DEG;
  let yaw = (uniform.uEffectTime * 150.0 + a1.z * 40.0) * EFFECT_DEG;
  let roll = cos(uniform.uEffectTime * 1.8 + a1.z) * 18.0 * EFFECT_DEG;
  return effectTRS(
    vec3f(sin(angle) * distance, y, cos(angle) * distance),
    vec3f(s),
    effectEuler(pitch, yaw, roll)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Burbujas y brillos del charco de `Bomba Lodo`. */
export const MOTION_POISON_BUBBLES_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let local = uniform.uEffectTime - a0.w;
  if (local < 0.0 || local >= a1.x) {
    return base * effectScale(vec3f(0.0001));
  }
  let riseT = local / max(0.0001, a1.x);
  let emerge = min(1.0, local / 0.22);
  let grow = 0.42 + 0.58 * (1.0 - pow(1.0 - emerge, 2.0));
  let breathe = 1.0 + sin(uniform.uEffectTime * 11.0 + a1.w) * 0.07;
  let scale = a0.z * grow * breathe;
  let height = a1.y * pow(riseT, 0.85);
  let driftX = sin(uniform.uEffectTime * 3.4 + a1.w) * a1.z * riseT;
  let driftZ = cos(uniform.uEffectTime * 2.9 + a1.w) * a1.z * riseT;
  let pos = vec3f(a0.x + driftX, 0.05 + height, a0.y + driftZ);
  let rot = effectEuler(
    (uniform.uEffectTime * 95.0 + a1.w * 40.0) * EFFECT_DEG,
    (uniform.uEffectTime * 130.0 + a1.w * 30.0) * EFFECT_DEG,
    0.0
  );
  return effectTRS(pos, vec3f(max(0.0001, scale)), rot) * base;
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Aros que se abren cuando revientan las burbujas de `Bomba Lodo`. */
export const MOTION_POISON_POP_RINGS_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let local = uniform.uEffectTime - a0.w;
  if (local < a1.x || local >= a1.x + 0.3) {
    return effectTRS(vec3f(0.0), vec3f(0.0001), effectRotY(0.0));
  }
  let popT = (local - a1.x) / 0.3;
  let popTime = a0.w + a1.x;
  let popX = a0.x + sin(popTime * 3.4 + a1.w) * a1.z;
  let popZ = a0.y + cos(popTime * 2.9 + a1.w) * a1.z;
  let popY = 0.05 + a1.y;
  let scale = a0.z * (1.4 + popT * 2.6);
  return effectTRS(
    vec3f(popX, popY, popZ),
    vec3f(max(0.001, scale), 1.0, max(0.001, scale)),
    effectRotY(0.0)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Gotas que salen despedidas al reventar una burbuja de `Bomba Lodo`. */
export const MOTION_POISON_DROPS_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let local = uniform.uEffectTime - a0.w;
  if (local < a1.x || local >= a1.x + 0.3) {
    return effectTRS(vec3f(0.0), vec3f(0.0001), effectRotY(0.0));
  }
  let popT = (local - a1.x) / 0.3;
  let popTime = a0.w + a1.x;
  let popX = a0.x + sin(popTime * 3.4 + a1.w) * a1.z;
  let popZ = a0.y + cos(popTime * 2.9 + a1.w) * a1.z;
  let popY = 0.05 + a1.y;
  let dropAngle = a1.w + (instance_anim2.x / 3.0) * 6.28318530718;
  let spread = a0.z * (0.8 + popT * 2.4);
  let dropScale = a0.z * 0.24 * (1.0 - popT);
  let pos = vec3f(
    popX + cos(dropAngle) * spread,
    popY + sin(popT * EFFECT_PI) * a0.z * 1.2,
    popZ + sin(dropAngle) * spread
  );
  return effectTRS(
    pos,
    vec3f(max(0.001, dropScale)),
    effectRotY(0.0)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Grietas del suelo de `Terremoto` y `Filo del Abismo`. */
export const MOTION_GROUND_CRACKS_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let yaw = (a1.y + sin(uniform.uEffectTime * 2.0 + a1.z) * 1.4) * EFFECT_DEG;
  return effectTRS(
    vec3f(a0.x, a0.y, a0.z),
    vec3f(a0.w, 0.02, a1.x),
    effectRotY(yaw)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Rocas que caen en `Terremoto` y `Filo del Abismo`. */
export const MOTION_GROUND_ROCKS_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  var local = (uniform.uEffectTime - a0.w) / max(0.0001, a1.y);
  if (local <= 0.0) {
    return effectTRS(vec3f(0.0), vec3f(0.0001), effectRotY(0.0));
  }
  local = min(1.0, local);
  let endFade = min(1.0, max(0.0, (uniform.uEffectLife - uniform.uEffectTime) / 0.3));
  let drop = local * local;
  let scale = max(0.001, a0.z * (0.85 + local * 0.15) * endFade);
  let pos = vec3f(
    sin(a0.x) * a0.y,
    a1.x * (1.0 - drop) + a0.z * 0.45,
    cos(a0.x) * a0.y
  );
  let yaw = (a0.x / EFFECT_DEG + local * a1.z) * EFFECT_DEG;
  return effectTRS(
    pos,
    vec3f(scale, max(0.001, scale * 0.78), max(0.001, scale * 0.92)),
    effectEuler(local * 320.0 * EFFECT_DEG, yaw, local * 210.0 * EFFECT_DEG)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Polvo que levantan las rocas al impactar en `Terremoto` y `Filo del Abismo`. */
export const MOTION_GROUND_PUFFS_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let puffLocal = clamp(
    (uniform.uEffectTime - (a0.w + a1.x)) / 0.35,
    0.0,
    1.0
  );
  if (puffLocal <= 0.0) {
    return effectTRS(vec3f(0.0), vec3f(0.0001), effectRotY(0.0));
  }
  let puffFade = max(0.0, 1.0 - puffLocal);
  let envelope = effectEnvelope(0.16, 0.3);
  let scale = max(
    0.001,
    a0.z * (0.5 + puffLocal * 1.2) * puffFade * envelope
  );
  let pos = vec3f(
    sin(a0.x) * a0.y,
    0.07 + puffLocal * 0.08,
    cos(a0.x) * a0.y
  );
  return effectTRS(
    pos,
    vec3f(scale, max(0.001, scale * 0.55), scale),
    effectRotY(0.0)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Motas del efecto de recuperación que comparten `Recuperación` y `Deseo`. */
export const MOTION_RECOVERY_MOTES_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let span = max(0.05, uniform.uEffectLife - a0.z);
  let local = clamp((uniform.uEffectTime - a0.z) / span, 0.0, 1.0);
  let angle = a0.x + local * 0.45;
  let pos = vec3f(
    cos(angle) * a0.y,
    0.12 + a0.w * local,
    sin(angle) * a0.y
  );
  let fade = min(1.0, local / 0.15) * max(0.0, 1.0 - local);
  let scale = max(
    0.0001,
    a1.x * (0.7 + sin(local * EFFECT_PI) * 0.6) * fade
  );
  return effectTRS(pos, vec3f(scale), effectRotY(0.0));
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Púas de hielo de `Viento Gélido`. */
export const MOTION_ICE_SPIKES_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let local = clamp((uniform.uEffectTime - a0.w) / 0.22, 0.0, 1.0);
  let ease = 1.0 - pow(1.0 - local, 3.0);
  let height = a1.x * ease;
  let pos = vec3f(a0.x, height * 0.5, a0.y);
  return effectTRS(
    pos,
    vec3f(max(0.001, a0.z), max(0.001, height), max(0.001, a0.z)),
    effectEuler(
      a1.y * EFFECT_DEG,
      a1.z * EFFECT_DEG,
      a1.w * EFFECT_DEG
    )
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Niebla baja de `Viento Gélido`. */
export const MOTION_ICE_MIST_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let local = min(1.0, uniform.uEffectTime / max(0.2, uniform.uEffectLife * 0.8));
  let angle = a0.x + uniform.uEffectTime * 1.3;
  let distance = a0.y * (0.5 + local * 0.7);
  let scale = max(0.0001, a0.w * (0.7 + local * 0.8) * max(0.0, 1.0 - local));
  let pos = vec3f(cos(angle) * distance, 0.15 + local * a0.z, sin(angle) * distance);
  return effectTRS(
    pos,
    vec3f(scale, max(0.0001, scale * 0.7), scale),
    effectRotY(0.0)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Chispas de `Viento Gélido`. */
export const MOTION_ICE_SPARKS_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let local = min(1.0, uniform.uEffectTime / max(0.2, uniform.uEffectLife * 0.8));
  let angle = a0.x + uniform.uEffectTime * 1.8;
  let pos = vec3f(
    cos(angle) * a0.y,
    0.15 + local * a0.z,
    sin(angle) * a0.y
  );
  let scale = max(0.0001, a0.w * max(0.0, 1.0 - local));
  return effectTRS(pos, vec3f(scale), effectRotY(0.0));
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Escombros de `Explosión`. */
export const MOTION_EXPLOSION_DEBRIS_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let t = clamp(uniform.uEffectTime / max(0.0001, uniform.uEffectLife), 0.0, 1.0);
  let local = clamp((t - 0.04) / 0.7, 0.0, 1.0);
  let distance = a0.y * local;
  let pos = vec3f(
    cos(a0.x) * distance,
    0.25 + sin(local * EFFECT_PI) * a0.z,
    sin(a0.x) * distance
  );
  let fade = max(0.0, 1.0 - local);
  return effectTRS(
    pos,
    vec3f(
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

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Humo de `Explosión`. */
export const MOTION_EXPLOSION_SMOKE_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let t = clamp(uniform.uEffectTime / max(0.0001, uniform.uEffectLife), 0.0, 1.0);
  let local = min(1.0, t / 0.9);
  let distance = a0.y * (0.35 + local * 1.2);
  let pos = vec3f(
    cos(a0.x) * distance,
    0.35 + local * a0.z,
    sin(a0.x) * distance
  );
  let grow = 0.85 + local * 1.1;
  let fade = max(0.0, 1.0 - local);
  return effectTRS(
    pos,
    vec3f(
      max(0.001, a0.w * grow * fade),
      max(0.001, a0.w * 0.7 * grow * fade),
      max(0.001, a0.w * grow * fade)
    ),
    effectRotY(0.0)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Aspas de viento de `Ataque Celeste`. */
export const MOTION_AIR_BLADES_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let grow = 1.0 - pow(1.0 - min(1.0, uniform.uEffectTime / 0.35), 2.0);
  let angle = a0.x + uniform.uEffectTime * a0.y;
  let distance = a0.z * (0.7 + grow * 0.6);
  let pos = vec3f(
    cos(angle) * distance,
    0.18 + sin(uniform.uEffectTime * 2.2 + a0.x) * 0.06,
    sin(angle) * distance
  );
  let scale = a0.w * (0.7 + grow * 0.5);
  return effectTRS(
    pos,
    vec3f(max(0.0001, scale)),
    effectEuler(
      90.0 * EFFECT_DEG,
      (angle / EFFECT_DEG + 90.0) * EFFECT_DEG,
      sin(uniform.uEffectTime * 3.0 + a0.x) * 18.0 * EFFECT_DEG
    )
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Plumas de `Ataque Celeste`. */
export const MOTION_AIR_FEATHERS_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let local = clamp((uniform.uEffectTime - a0.w) / 1.15, 0.0, 1.0);
  let distance = a0.y * (0.4 + local * 0.8);
  let angle = a0.x + uniform.uEffectTime * 1.4 + a1.y * 0.2;
  let envelope = effectEnvelope(0.16, 0.3);
  let fade = max(0.0, 1.0 - local) * envelope;
  let pos = vec3f(
    cos(angle) * distance,
    0.12 + local * a0.z,
    sin(angle) * distance
  );
  return effectTRS(
    pos,
    vec3f(
      max(0.0001, a1.x * fade),
      max(0.0001, a1.x * 2.4 * fade),
      max(0.0001, a1.x * fade)
    ),
    effectEuler(
      sin(uniform.uEffectTime * 4.0 + a1.y) * 35.0 * EFFECT_DEG,
      (angle / EFFECT_DEG + uniform.uEffectTime * 120.0) * EFFECT_DEG,
      cos(uniform.uEffectTime * 3.5 + a1.y) * 40.0 * EFFECT_DEG
    )
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Brasas de `Ataque Celeste`. */
export const MOTION_AIR_EMBERS_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let progress = min(1.0, uniform.uEffectTime / max(0.0001, uniform.uEffectLife));
  let angle = a0.x + uniform.uEffectTime * 2.4;
  let pos = vec3f(
    cos(angle) * a0.y,
    0.14 + progress * uniform.uEffectRadius * 0.55,
    sin(angle) * a0.y
  );
  let scale = max(0.0001, uniform.uEffectRadius * 0.05 * (1.0 - progress * 0.7));
  return effectTRS(pos, vec3f(scale), effectRotY(0.0));
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Movimientos de proyectiles, separados por tamaño. */
export * from './effectMotionsProjectilesWGSL';
/** Movimientos de impactos, separados por tamaño. */
export * from './effectMotionsImpactWGSL';
/** Movimientos de áreas con muchos escombros, separados por tamaño. */
export * from './effectMotionsAoeWGSL';
/** Movimientos del lote con tinte por instancia. */
export * from './effectMotionsTintWGSL';

/** Púas de roca que emergen del suelo en el haz de Roca. */
export const MOTION_ROCK_BEAM_SPIKES_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let local = clamp((uniform.uEffectTime - a1.x) / 0.16, 0.0, 1.0);
  let pop = 1.0 - pow(1.0 - local, 3.0);
  let fade = max(0.0, 1.0 - max(0.0, uniform.uEffectTime - 0.34) / 0.24);
  let height = a0.z * pop * fade;
  let width = a0.w * (0.45 + pop * 0.55) * fade;
  let tilt = a1.y * pop;
  return effectTRS(
    vec3f(a0.y, height * (pop - 0.5), a0.x),
    vec3f(max(0.001, width), max(0.001, height), max(0.001, width)),
    effectEulerZYX(
      tilt * EFFECT_DEG,
      a1.z * EFFECT_DEG,
      tilt * 0.4 * EFFECT_DEG
    )
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Jirones que orbitan la línea de un haz oscuro o fantasma. */
export const MOTION_BEAM_WISPS_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let reveal = 1.0 - pow(1.0 - min(1.0, uniform.uEffectTime / 0.1), 2.0);
  let path = fract(uniform.uEffectTime * a0.y + a0.x);
  let angle = uniform.uEffectTime * a1.x + a0.x * 6.28318530718;
  let orbit = a0.z * uniform.uEffectRadius;
  let size = a0.w * uniform.uEffectRadius;
  return effectTRS(
    vec3f(
      cos(angle) * orbit,
      sin(angle) * orbit,
      a1.z * reveal * path
    ),
    vec3f(max(0.0001, size), max(0.0001, size * 0.4), max(0.0001, size * 4.6)),
    effectEulerZYX(
      0.0,
      angle / EFFECT_DEG,
      sin(angle * 1.5) * a1.y * EFFECT_DEG
    )
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Anillos que recorren la línea del haz. */
export const MOTION_BEAM_RINGS_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let reveal = 1.0 - pow(1.0 - min(1.0, uniform.uEffectTime / 0.1), 2.0);
  let path = fract(uniform.uEffectTime * a1.y + a0.x);
  let pulse = 0.92 + sin(uniform.uEffectTime * 34.0 + a0.x * 6.28318530718) * 0.08;
  let scale = uniform.uEffectRadius * a1.z * (1.3 + pulse * 0.8) *
    (0.6 + sin(path * EFFECT_PI) * 0.8);
  return effectTRS(
    vec3f(0.0, 0.0, a1.x * reveal * (0.1 + path * 0.9)),
    vec3f(max(0.0001, scale)),
    effectEulerZYX(
      90.0 * EFFECT_DEG,
      0.0,
      (uniform.uEffectTime * a1.w + a0.y) * EFFECT_DEG
    )
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Ojos que parpadean en la boca del haz fantasma. */
export const MOTION_BEAM_EYES_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let reveal = 1.0 - pow(1.0 - min(1.0, uniform.uEffectTime / 0.1), 2.0);
  let blink = select(1.0, 0.15, sin(uniform.uEffectTime * 9.0 + a0.x) > 0.9);
  return effectTRS(
    vec3f(a0.x * uniform.uEffectRadius * 0.45, uniform.uEffectRadius * 0.3, a1.x * reveal),
    vec3f(
      max(0.0001, uniform.uEffectRadius * 0.3 * blink),
      max(0.0001, uniform.uEffectRadius * 0.3 * blink),
      max(0.0001, uniform.uEffectRadius * 0.2 * blink)
    ),
    effectRotY(0.0)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Hojas del golpe melee de Planta. */
export const MOTION_MELEE_LEAVES_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let t = clamp(uniform.uEffectTime / max(uniform.uEffectLife, 0.001), 0.0, 1.0);
  return effectTRS(
    vec3f(a0.x * (1.0 + t * 0.35), 0.05 + t * 0.9, a0.y + t * 1.1),
    vec3f(max(0.0001, a1.x), max(0.0001, a1.y), max(0.0001, a1.x)),
    effectEulerZYX(
      t * 80.0 * EFFECT_DEG,
      (a0.z + t * 260.0) * EFFECT_DEG,
      (a0.w + t * 140.0) * EFFECT_DEG
    )
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Nube de puffs del golpe melee de Veneno. */
export const MOTION_MELEE_PUFFS_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let t = clamp(uniform.uEffectTime / max(uniform.uEffectLife, 0.001), 0.0, 1.0);
  let grow = 0.65 + min(1.0, t * 2.2) * 0.55;
  let size = max(0.0001, a1.x * grow);
  return effectTRS(
    vec3f(
      a0.x * (1.0 + t * 0.45),
      a0.y + t * 0.45,
      a0.z + t * 0.85
    ),
    vec3f(size, size * 0.82, size),
    effectEulerZYX(
      0.0,
      (a0.w + t * 40.0) * EFFECT_DEG,
      sin(t * 12.0 + a0.x) * 12.0 * EFFECT_DEG
    )
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Anillo de hojas que gira alrededor de un proyectil de Planta. */
export const MOTION_PROJECTILE_LEAF_RING_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let ring = uniform.uEffectTime * 420.0 * EFFECT_DEG;
  let angle = a0.x + ring;
  let radius = uniform.uEffectRadius * a0.y;
  return effectTRS(
    vec3f(cos(angle) * radius, 0.0, sin(angle) * radius),
    vec3f(max(0.0001, a1.x), max(0.0001, a1.y), max(0.0001, a1.x)),
    effectRotY(ring) *
      effectRotZ(a0.w * EFFECT_DEG) *
      effectRotY(a0.z * EFFECT_DEG)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Arcos de un proyectil eléctrico. */
export const MOTION_PROJECTILE_ARCS_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  return effectTRS(
    base[3].xyz,
    vec3f(max(0.0001, a1.w)),
    effectEulerZYX(
      (a0.x + uniform.uEffectTime * a1.x) * EFFECT_DEG,
      (a0.y + uniform.uEffectTime * a1.y) * EFFECT_DEG,
      (a0.z + uniform.uEffectTime * a1.z) * EFFECT_DEG
    )
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Jirones del área fantasma. */
export const MOTION_GHOST_WISPS_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let local = clamp((uniform.uEffectTime - a0.z) / 1.2, 0.0, 1.0);
  let pos = vec3f(
    cos(a0.x) * a0.y,
    0.1 + local * a0.w,
    sin(a0.x) * a0.y
  );
  let fade = max(0.0, 1.0 - local);
  return effectTRS(
    pos,
    vec3f(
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

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Ojos que parpadean en el área fantasma. */
export const MOTION_SPECTRAL_EYES_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let blink = select(0.18, 1.0, sin(uniform.uEffectTime * 2.8 + a0.x) > 0.1);
  let size = max(0.0001, uniform.uEffectRadius * a1.x * blink);
  return effectTRS(
    base[3].xyz,
    vec3f(size, size * 0.62, size * 0.62),
    effectRotY(0.0)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

export const MOTION_GHOST_EYES_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let blink = select(0.02, 0.09, sin(uniform.uEffectTime * 3.2 + a0.x) > 0.2);
  return effectTRS(
    base[3].xyz,
    vec3f(blink, blink, blink * 0.6),
    effectRotY(0.0)
  );
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/** Anillo de área genérico (`ring`). */
export const MOTION_RING_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f {
  let grow = 1.0 - pow(1.0 - min(1.0, uniform.uEffectTime / 0.3), 2.0);
  let scale = max(0.2, uniform.uEffectRadius * 2.0) * (0.4 + 0.6 * grow);
  return effectTRS(base[3].xyz, vec3f(scale, 1.0, scale), effectRotY(0.0));
}

fn effectLocalPosition(vertexPosition: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  return vertexPosition;
}
`;

/**
 * Onda psíquica del golpe melee. Se aplica a un material normal (sin
 * instancing): el desplazamiento en Y depende del ángulo y del borde del arco.
 * `uEffectParam0` es la fase, `uEffectParam1` la amplitud y `uEffectParam2` el
 * número de ondulaciones.
 */
export const MOTION_PSYCHIC_WAVE_WGSL = `
fn effectLocalPosition(vertexPosition: vec3f) -> vec3f {
  let angle = atan2(vertexPosition.x, vertexPosition.z);
  let edge = step(0.97, length(vertexPosition.xz));
  let wave = sin(
    angle * uniform.uEffectParam2 +
    uniform.uEffectTime * 11.0 +
    uniform.uEffectParam0 +
    edge * 0.9
  ) * uniform.uEffectParam1;
  return vec3f(vertexPosition.x, wave, vertexPosition.z);
}
`;
