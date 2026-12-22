/** Frente curvo y estelas en coordenadas polares. La apertura cero representa
 * un disco; el cono usa el mismo recorrido radial desde la boca del lanzador. */
export const HEAT_WAVE = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) { return base; }
vec3 effectLocalPosition(vec3 p, vec4 a0, vec4 a1) {
  float u = p.z;
  float t = uEffectTime / uEffectLife;
  if (a1.w == 3.0) return vec3(p.x * u, 0.008, p.y * u) * uEffectRadius;
  float age = clamp((t - a1.x) / a1.y, 0.0, 1.0);
  float front = 1.0 - (1.0 - age) * (1.0 - age);
  float cone = step(0.001, uEffectParam0);
  float phase = uEffectTime * 24.0 + a1.z;
  float arc = max(0.0, sin(EFFECT_PI * u));
  float angle = a0.x;
  float r = front * 0.91;
  float h = 0.0;
  float width = a0.z * arc;
  float radial = 0.0;
  if (a1.w < 0.5) {
    angle += a0.y * u + (1.0 - cone) * age * 1.42;
    float ripple = sin(angle * 11.0 - phase) + 0.48 * sin(angle * 23.0 + phase);
    width *= front * (1.0 + 0.21 * ripple);
    radial = width * p.x;
    r *= 1.0 + 0.017 * ripple;
    h = front * a0.w * (0.72 + 0.28 * arc + 0.18 * ripple) + p.y * width * 0.67;
  } else if (a1.w < 1.5) {
    float wave = sin(11.0 * u - phase) + 0.42 * sin(21.0 * u - phase * 1.4);
    float tail = mix(0.55, 0.99, cone);
    r *= 1.0 - cone * 0.16 * (0.5 + 0.5 * sin(a1.z + age * 5.0));
    r *= 1.0 - u * tail;
    angle += u * a0.y + (1.0 - cone) * age * 1.42 + arc * wave * mix(0.09, 0.068, cone);
    width *= (1.38 - u) * (1.0 + 0.26 * wave) * front;
    width *= mix(1.0, 0.13 + r, cone);
    angle += p.x * width / max(0.12, r);
    h = front * a0.w * (0.18 + u * (1.0 + 0.18 * wave)) + p.y * width + cone * 0.042 * arc * wave;
  } else {
    r *= a0.y;
    angle += (1.0 - cone) * age * 0.86;
    h = a0.w * age * (1.6 - age) + u * a0.z * 5.0;
    radial = p.x * width;
    angle += p.y * width / max(0.12, r);
  }
  if (cone > 0.5) angle = clamp(angle, -uEffectParam0, uEffectParam0);
  vec2 pos = vec2(sin(angle), cos(angle)) * clamp(r + radial, 0.0, 0.98);
  float y = uEffectParam1 * (1.0 - r) + max(0.004, h) * uEffectRadius;
  return vec3(pos.x * uEffectRadius, y, pos.y * uEffectRadius);
}

vec4 heatTint(vec4 tint, vec3 p) {
  if (instance_anim1.w == 3.0) {
    float wave = 0.5 + 0.5 * cos(20.0 * p.z - uEffectTime * 28.0 + p.x * p.z * 2.0);
    float glow = (1.0 - smoothstep(0.0, 0.96, p.z)) * (0.32 + 0.35 * wave);
    return vec4(mix(vec3(1.0, 0.025, 0.002), tint.rgb, wave * 0.48), tint.a * glow);
  }
  if (instance_anim1.w > 1.5) return tint;
  float light = 0.8 + 0.22 * p.y + 0.14 * sin(14.0 * p.z - uEffectTime * 21.0 + instance_anim1.z);
  float trail = step(0.5, instance_anim1.w);
  float cool = mix(0.24 * (1.0 - p.x), smoothstep(0.12, 0.97, p.z), trail);
  vec3 rgb = mix(tint.rgb, vec3(1.0, 0.026, 0.002), cool);
  return vec4(rgb * light, tint.a * (1.0 - cool * 0.87));
}
`;

export const HEAT_WAVE_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f { return base; }
fn effectLocalPosition(p: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  let u = p.z;
  let t = uniform.uEffectTime / uniform.uEffectLife;
  if (a1.w == 3.0) { return vec3f(p.x * u, 0.008, p.y * u) * uniform.uEffectRadius; }
  let age = clamp((t - a1.x) / a1.y, 0.0, 1.0);
  let front = 1.0 - (1.0 - age) * (1.0 - age);
  let cone = step(0.001, uniform.uEffectParam0);
  let phase = uniform.uEffectTime * 24.0 + a1.z;
  let arc = max(0.0, sin(EFFECT_PI * u));
  var angle = a0.x;
  var r = front * 0.91;
  var h = 0.0;
  var width = a0.z * arc;
  var radial = 0.0;
  if (a1.w < 0.5) {
    angle += a0.y * u + (1.0 - cone) * age * 1.42;
    let ripple = sin(angle * 11.0 - phase) + 0.48 * sin(angle * 23.0 + phase);
    width *= front * (1.0 + 0.21 * ripple);
    radial = width * p.x;
    r *= 1.0 + 0.017 * ripple;
    h = front * a0.w * (0.72 + 0.28 * arc + 0.18 * ripple) + p.y * width * 0.67;
  } else if (a1.w < 1.5) {
    let wave = sin(11.0 * u - phase) + 0.42 * sin(21.0 * u - phase * 1.4);
    let tail = mix(0.55, 0.99, cone);
    r *= 1.0 - cone * 0.16 * (0.5 + 0.5 * sin(a1.z + age * 5.0));
    r *= 1.0 - u * tail;
    angle += u * a0.y + (1.0 - cone) * age * 1.42 + arc * wave * mix(0.09, 0.068, cone);
    width *= (1.38 - u) * (1.0 + 0.26 * wave) * front;
    width *= mix(1.0, 0.13 + r, cone);
    angle += p.x * width / max(0.12, r);
    h = front * a0.w * (0.18 + u * (1.0 + 0.18 * wave)) + p.y * width + cone * 0.042 * arc * wave;
  } else {
    r *= a0.y;
    angle += (1.0 - cone) * age * 0.86;
    h = a0.w * age * (1.6 - age) + u * a0.z * 5.0;
    radial = p.x * width;
    angle += p.y * width / max(0.12, r);
  }
  if (cone > 0.5) { angle = clamp(angle, -uniform.uEffectParam0, uniform.uEffectParam0); }
  let pos = vec2f(sin(angle), cos(angle)) * clamp(r + radial, 0.0, 0.98);
  let y = uniform.uEffectParam1 * (1.0 - r) + max(0.004, h) * uniform.uEffectRadius;
  return vec3f(pos.x * uniform.uEffectRadius, y, pos.y * uniform.uEffectRadius);
}

fn heatTint(tint: vec4f, p: vec3f) -> vec4f {
  if (instance_anim1.w == 3.0) {
    let wave = 0.5 + 0.5 * cos(20.0 * p.z - uniform.uEffectTime * 28.0 + p.x * p.z * 2.0);
    let glow = (1.0 - smoothstep(0.0, 0.96, p.z)) * (0.32 + 0.35 * wave);
    return vec4f(mix(vec3f(1.0, 0.025, 0.002), tint.rgb, wave * 0.48), tint.a * glow);
  }
  if (instance_anim1.w > 1.5) { return tint; }
  let light = 0.8 + 0.22 * p.y + 0.14 * sin(14.0 * p.z - uniform.uEffectTime * 21.0 + instance_anim1.z);
  let trail = step(0.5, instance_anim1.w);
  let cool = mix(0.24 * (1.0 - p.x), smoothstep(0.12, 0.97, p.z), trail);
  let rgb = mix(tint.rgb, vec3f(1.0, 0.026, 0.002), cool);
  return vec4f(rgb * light, tint.a * (1.0 - cool * 0.87));
}
`;
