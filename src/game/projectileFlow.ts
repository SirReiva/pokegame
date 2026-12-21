/** Sección XY, recorrido en Z. Cada instancia dibuja una hebra, un arco
 * inclinado alrededor del núcleo o una partícula que se desprende de él. */
export const PROJECTILE_FLOW = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) { return base; }
vec3 effectLocalPosition(vec3 p, vec4 a0, vec4 a1) {
  float u = p.z;
  float t = uEffectTime;
  float phase = a0.z + t * a1.z;
  float edge = max(0.0, sin(EFFECT_PI * u));
  float size = a0.y;
  float reach = min(a0.x, uEffectParam0);
  if (a1.x == 4.0) {
    mat3 view = mat3(matrix_view * matrix_model);
    vec2 disc = vec2(cos(u * 6.283185), sin(u * 6.283185)) * (0.5 + 0.5 * p.x);
    return (vec3(disc, 0.0) * view) * (a0.x + 0.12 * sin(t * 19.0)) * uEffectRadius;
  }
  if (a1.x == 1.0) {
    float angle = a0.z + a0.w * u;
    vec2 axis = vec2(cos(phase), sin(phase));
    vec2 side = vec2(-axis.y, axis.x);
    float r = a0.x + p.x * size * edge;
    vec2 xy = axis * cos(angle) * r + side * (sin(angle) * r * cos(a1.y) + p.y * size * edge);
    return vec3(xy, sin(angle) * r * sin(a1.y)) * uEffectRadius;
  }
  if (a1.x == 2.0) {
    float age = fract(a0.z + t * a1.z);
    float width = size * sin(EFFECT_PI * age) * edge;
    vec2 xy = vec2(cos(a0.w), sin(a0.w)) * (0.65 + age * a1.y);
    xy.y += a1.w * age * age;
    return vec3(xy + width * p.xy, -reach * age - u * size * instance_anim2.x) * uEffectRadius;
  }
  float wave = sin(14.0 * u - 27.0 * t + a0.z);
  float angle = phase + a0.w * u + a1.w * wave;
  vec2 offset = vec2(cos(angle), sin(angle)) * a1.y * (0.35 + 0.65 * edge);
  if (a1.x == 3.0) {
    float jitter = floor(24.0 * t) + floor(12.0 * u) * 58.1 + a0.z;
    offset += vec2(sin(jitter), cos(jitter * 4.7)) * 0.48 * edge;
  }
  float taper = smoothstep(0.0, 0.15, u) * (1.0 - u) * (0.87 + 0.13 * wave);
  return vec3(offset + p.xy * size * taper, -reach * u) * uEffectRadius;
}
vec4 projectileTint(vec4 tint, vec3 p) {
  if (instance_anim1.x == 4.0) {
    float falloff = 0.5 - p.x * 0.5;
    return vec4(tint.rgb, tint.a * falloff * falloff);
  }
  float opacity = instance_anim1.x == 1.0 ? 1.0 : 1.0 - p.z * p.z;
  return vec4(tint.rgb * (0.84 + 0.28 * p.y), tint.a * opacity);
}
`;

export const PROJECTILE_FLOW_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f { return base; }
fn effectLocalPosition(p: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  let u = p.z;
  let t = uniform.uEffectTime;
  let phase = a0.z + t * a1.z;
  let edge = max(0.0, sin(EFFECT_PI * u));
  let size = a0.y;
  let reach = min(a0.x, uniform.uEffectParam0);
  if (a1.x == 4.0) {
    let view = uniform.matrix_view * uniform.matrix_model;
    let disc = vec2f(cos(u * 6.283185), sin(u * 6.283185)) * (0.5 + 0.5 * p.x);
    return (vec4f(disc, 0.0, 0.0) * view).xyz * (a0.x + 0.12 * sin(t * 19.0)) * uniform.uEffectRadius;
  }
  if (a1.x == 1.0) {
    let angle = a0.z + a0.w * u;
    let axis = vec2f(cos(phase), sin(phase));
    let side = vec2f(-axis.y, axis.x);
    let r = a0.x + p.x * size * edge;
    let xy = axis * cos(angle) * r + side * (sin(angle) * r * cos(a1.y) + p.y * size * edge);
    return vec3f(xy, sin(angle) * r * sin(a1.y)) * uniform.uEffectRadius;
  }
  if (a1.x == 2.0) {
    let age = fract(a0.z + t * a1.z);
    let width = size * sin(EFFECT_PI * age) * edge;
    var xy = vec2f(cos(a0.w), sin(a0.w)) * (0.65 + age * a1.y);
    xy.y += a1.w * age * age;
    return vec3f(xy + width * p.xy, -reach * age - u * size * instance_anim2.x) * uniform.uEffectRadius;
  }
  let wave = sin(14.0 * u - 27.0 * t + a0.z);
  let angle = phase + a0.w * u + a1.w * wave;
  var offset = vec2f(cos(angle), sin(angle)) * a1.y * (0.35 + 0.65 * edge);
  if (a1.x == 3.0) {
    let jitter = floor(24.0 * t) + floor(12.0 * u) * 58.1 + a0.z;
    offset += vec2f(sin(jitter), cos(jitter * 4.7)) * 0.48 * edge;
  }
  let taper = smoothstep(0.0, 0.15, u) * (1.0 - u) * (0.87 + 0.13 * wave);
  return vec3f(offset + p.xy * size * taper, -reach * u) * uniform.uEffectRadius;
}
fn projectileTint(tint: vec4f, p: vec3f) -> vec4f {
  if (instance_anim1.x == 4.0) {
    let falloff = 0.5 - p.x * 0.5;
    return vec4f(tint.rgb, tint.a * falloff * falloff);
  }
  let opacity = select(1.0 - p.z * p.z, 1.0, instance_anim1.x == 1.0);
  return vec4f(tint.rgb * (0.84 + 0.28 * p.y), tint.a * opacity);
}
`;
