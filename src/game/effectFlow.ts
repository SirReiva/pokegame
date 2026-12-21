/** Tubos paramétricos en el espacio del lanzador. XY describe la sección y
 * Z recorre el eje del haz o el arco de una corriente de área. */
export const BEAM_FLOW = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) { return base; }
vec3 effectLocalPosition(vec3 p, vec4 a0, vec4 a1) {
  float u = p.z;
  float time = uEffectTime;
  float front = 1.0 - pow(max(0.0, 1.0 - time / uEffectParam1), 2.0);
  float taper = max(0.0, sin(EFFECT_PI * u));
  float angle = a0.z + a0.w * u - time * a1.x;
  float pulse = sin(17.0 * u - time * 32.0 + a0.z);
  float w = uEffectParam0;
  float r = a0.x * (0.7 + 0.3 * pulse) * taper;
  angle += uEffectParam2 * sin(u * 23.0 - time * 28.0 + a0.z);
  float z = u * front;
  float thickness = a0.y * (0.84 + 0.16 * pulse) * (0.35 + 0.65 * taper);
  if (a0.x > 0.0) thickness *= taper * (1.0 + uEffectParam2 * pulse);
  if (a1.y > 0.5 && a1.y < 1.5) {
    float node = floor(u * 23.0);
    angle = sin(node * 82.3 + floor(time * 29.0) + a0.z) * 7.0;
    r *= 1.35;
  }
  if (a1.y >= 1.5) {
    float t = clamp((time - a1.z) / a1.w, 0.0, 1.0);
    r = a0.x * (0.18 + 0.82 * u) * (1.0 - (1.0 - t) * (1.0 - t));
    z = a1.y > 2.5 ? 0.0 : front;
    float trail = w * (0.12 + u * (3.4 + 2.7 * cos(a0.z * 3.1))) * sqrt(t);
    z = mix(z, 0.5, min(0.8, trail / uEffectRadius));
    thickness = a0.y * taper * (1.0 - t);
    vec2 dir = vec2(cos(angle), sin(angle));
    vec2 ray = dir * r + vec2(dir.y, -dir.x) * p.x * thickness;
    return vec3(ray * w, z * uEffectRadius + p.y * w * thickness);
  }
  vec2 section = vec2(cos(angle), sin(angle)) * r + p.xy * thickness;
  return vec3(section * w, z * uEffectRadius);
}
`;

export const BEAM_FLOW_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f { return base; }
fn effectLocalPosition(p: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  let u = p.z;
  let time = uniform.uEffectTime;
  let front = 1.0 - pow(max(0.0, 1.0 - time / uniform.uEffectParam1), 2.0);
  let taper = max(0.0, sin(EFFECT_PI * u));
  var angle = a0.z + a0.w * u - time * a1.x;
  let pulse = sin(17.0 * u - time * 32.0 + a0.z);
  let w = uniform.uEffectParam0;
  var r = a0.x * (0.7 + 0.3 * pulse) * taper;
  angle += uniform.uEffectParam2 * sin(u * 23.0 - time * 28.0 + a0.z);
  var z = u * front;
  var thickness = a0.y * (0.84 + 0.16 * pulse) * (0.35 + 0.65 * taper);
  if (a0.x > 0.0) { thickness *= taper * (1.0 + uniform.uEffectParam2 * pulse); }
  if (a1.y > 0.5 && a1.y < 1.5) {
    let node = floor(u * 23.0);
    angle = sin(node * 82.3 + floor(time * 29.0) + a0.z) * 7.0;
    r *= 1.35;
  }
  if (a1.y >= 1.5) {
    let t = clamp((time - a1.z) / a1.w, 0.0, 1.0);
    r = a0.x * (0.18 + 0.82 * u) * (1.0 - (1.0 - t) * (1.0 - t));
    z = select(front, 0.0, a1.y > 2.5);
    let trail = w * (0.12 + u * (3.4 + 2.7 * cos(a0.z * 3.1))) * sqrt(t);
    z = mix(z, 0.5, min(0.8, trail / uniform.uEffectRadius));
    thickness = a0.y * taper * (1.0 - t);
    let dir = vec2f(cos(angle), sin(angle));
    let ray = dir * r + vec2f(dir.y, -dir.x) * p.x * thickness;
    return vec3f(ray * w, z * uniform.uEffectRadius + p.y * w * thickness);
  }
  let section = vec2f(cos(angle), sin(angle)) * r + p.xy * thickness;
  return vec3f(section * w, z * uniform.uEffectRadius);
}
`;

/** a0: ángulo, barrido, radios inicial/final. a1: altura, elevación,
 * giro, ancho. anim2: fase, frecuencia, turbulencia, avance radial. */
export const AREA_FLOW = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) { return base; }
vec3 effectLocalPosition(vec3 p, vec4 a0, vec4 a1) {
  vec4 a2 = instance_anim2;
  float u = p.z;
  float time = uEffectTime;
  float cycle = fract(a2.x + time * a2.y);
  float moving = abs(a2.w);
  float travel = mix(cycle, 1.0 - cycle, step(a2.w, -0.5));
  float wave = sin(8.0 * u + 6.283185 * cycle);
  float noise = sin(31.0 * u + a2.x * 17.0) * cos(13.0 * u);
  float angle = a0.x + u * a0.y + time * a1.z + noise * a2.z;
  float radius = mix(a0.z, a0.w, u) * mix(1.0, 0.12 + 0.88 * travel, moving);
  float edge = sin(EFFECT_PI * u);
  float size = a1.w * edge * (0.86 + 0.14 * wave) * mix(1.0, sin(EFFECT_PI * cycle), moving);
  vec2 dir = vec2(sin(angle), cos(angle));
  vec2 normal = abs(a0.y) > 0.45 ? dir : vec2(dir.y, -dir.x);
  vec2 pos = dir * radius + normal * p.x * size;
  float height = a1.x + a1.y * (u + 0.16 * wave * edge) + p.y * size;
  return vec3(pos.x, height, pos.y) * uEffectRadius;
}
`;

export const AREA_FLOW_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f { return base; }
fn effectLocalPosition(p: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  let a2 = instance_anim2;
  let u = p.z;
  let time = uniform.uEffectTime;
  let cycle = fract(a2.x + time * a2.y);
  let moving = abs(a2.w);
  let travel = select(cycle, 1.0 - cycle, a2.w < -0.5);
  let wave = sin(8.0 * u + 6.283185 * cycle);
  let noise = sin(31.0 * u + a2.x * 17.0) * cos(13.0 * u);
  let angle = a0.x + u * a0.y + time * a1.z + noise * a2.z;
  let radius = mix(a0.z, a0.w, u) * mix(1.0, 0.12 + 0.88 * travel, moving);
  let edge = sin(EFFECT_PI * u);
  let size = a1.w * edge * (0.86 + 0.14 * wave) * mix(1.0, sin(EFFECT_PI * cycle), moving);
  let dir = vec2f(sin(angle), cos(angle));
  let normal = select(vec2f(dir.y, -dir.x), dir, abs(a0.y) > 0.45);
  let pos = dir * radius + normal * p.x * size;
  let height = a1.x + a1.y * (u + 0.16 * wave * edge) + p.y * size;
  return vec3f(pos.x, height, pos.y) * uniform.uEffectRadius;
}
`;
