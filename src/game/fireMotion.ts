/** El eje Z de la malla recorre el suelo (0), la llama (1) o la brasa (2). */
export const FIRE_AOE = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) { return base; }

vec3 effectLocalPosition(vec3 p, vec4 a0, vec4 a1) {
  float u = p.z;
  float t = uEffectTime / uEffectLife;
  if (a1.w < 0.5) return vec3(p.x * u, 0.003, p.y * u) * uEffectRadius;
  float age = clamp((t - a1.z) / (1.0 - a1.z), 0.0, 1.0);
  float phase = a1.x + uEffectTime * a1.y;
  vec2 dir = vec2(cos(a0.x), sin(a0.x));
  vec2 side = vec2(-dir.y, dir.x);
  float r = a0.y;
  float h = a0.w;
  float w = a0.z;
  if (a1.w > 1.5) {
    float lift = age * (1.55 - 0.63 * age);
    vec2 pos = dir * (r + 0.15 * lift) + side * (0.12 * lift * sin(phase * 0.42));
    pos += p.xy * w * sin(u * EFFECT_PI);
    return vec3(pos.x, h * lift + 4.0 * w * u, pos.y) * uEffectRadius;
  }
  float burn = smoothstep(0.0, 0.24, age) * (1.0 - smoothstep(0.56, 1.0, age));
  float wave = 9.0 * u - phase;
  float ripple = sin(wave) + 0.32 * sin(wave * 2.4 + a1.x);
  float width = w * (1.0 - u) * smoothstep(0.0, 0.14, u);
  width *= sqrt(burn) * (1.0 + 0.32 * sin(wave + 2.0 * p.y));
  float sweep = u * (0.32 + 0.068 * ripple) * sqrt(burn);
  float bend = u * (0.074 * sin(wave * 0.7) - 0.23 * r * u) * burn;
  vec2 pos = dir * (r + bend + width * p.x) + side * (sweep + width * p.y);
  float y = u * h * burn * (0.88 + 0.12 * sin(phase * 0.71));
  return vec3(pos.x, y, pos.y) * uEffectRadius;
}

vec4 fireTint(vec4 tint, vec3 p) {
  float u = p.z;
  float t = uEffectTime / uEffectLife;
  if (instance_anim1.w < 0.5) {
    vec2 q = p.xy * u;
    float noise = sin(q.x * 17.0 + t * 9.0) * sin(q.y * 19.0 - t * 7.0)
                + 0.45 * sin(36.0 * (q.x + q.y) - t * 12.0);
    float front = 0.92 * (1.0 - pow(max(0.0, 1.0 - t * 2.0), 2.0));
    float d = u - front + 0.022 * noise;
    float glow = exp(-abs(d) * 17.0);
    float flash = (1.0 - smoothstep(0.04, 0.39, t)) * (1.0 - u);
    float heat = clamp(glow + flash + 0.21 * noise, 0.0, 1.0);
    vec3 coal = mix(vec3(0.18, 0.004, 0.001), tint.rgb * vec3(1.0, 0.19, 0.02), heat);
    vec3 rgb = mix(coal, vec3(1.0, 0.64, 0.055), smoothstep(0.72, 1.0, heat));
    float alpha = (1.0 - smoothstep(0.0, 0.12, d)) * (1.0 - smoothstep(0.89, 0.99, u));
    return vec4(rgb, tint.a * alpha * (0.48 + 0.48 * heat));
  }
  if (instance_anim1.w > 1.5) return tint;
  float ripple = sin(12.0 * u - uEffectTime * instance_anim1.y + instance_anim1.x);
  float hot = clamp(1.0 - u + 0.1 * ripple + 0.09 * p.y, 0.0, 1.0);
  vec3 rgb = mix(vec3(0.98, 0.006, 0.001), tint.rgb * vec3(1.0, 0.64, 0.24), hot * hot);
  rgb = mix(rgb, vec3(1.0, 0.84, 0.16), smoothstep(0.64, 1.0, hot));
  return vec4(rgb, tint.a * (1.0 - smoothstep(0.72, 1.0, u)));
}
`;

export const FIRE_AOE_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f { return base; }

fn effectLocalPosition(p: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  let u = p.z;
  let t = uniform.uEffectTime / uniform.uEffectLife;
  if (a1.w < 0.5) { return vec3f(p.x * u, 0.003, p.y * u) * uniform.uEffectRadius; }
  let age = clamp((t - a1.z) / (1.0 - a1.z), 0.0, 1.0);
  let phase = a1.x + uniform.uEffectTime * a1.y;
  let dir = vec2f(cos(a0.x), sin(a0.x));
  let side = vec2f(-dir.y, dir.x);
  let r = a0.y;
  let h = a0.w;
  let w = a0.z;
  if (a1.w > 1.5) {
    let lift = age * (1.55 - 0.63 * age);
    var pos = dir * (r + 0.15 * lift) + side * (0.12 * lift * sin(phase * 0.42));
    pos += p.xy * w * sin(u * EFFECT_PI);
    return vec3f(pos.x, h * lift + 4.0 * w * u, pos.y) * uniform.uEffectRadius;
  }
  let burn = smoothstep(0.0, 0.24, age) * (1.0 - smoothstep(0.56, 1.0, age));
  let wave = 9.0 * u - phase;
  let ripple = sin(wave) + 0.32 * sin(wave * 2.4 + a1.x);
  var width = w * (1.0 - u) * smoothstep(0.0, 0.14, u);
  width *= sqrt(burn) * (1.0 + 0.32 * sin(wave + 2.0 * p.y));
  let sweep = u * (0.32 + 0.068 * ripple) * sqrt(burn);
  let bend = u * (0.074 * sin(wave * 0.7) - 0.23 * r * u) * burn;
  let pos = dir * (r + bend + width * p.x) + side * (sweep + width * p.y);
  let y = u * h * burn * (0.88 + 0.12 * sin(phase * 0.71));
  return vec3f(pos.x, y, pos.y) * uniform.uEffectRadius;
}

fn fireTint(tint: vec4f, p: vec3f) -> vec4f {
  let u = p.z;
  let t = uniform.uEffectTime / uniform.uEffectLife;
  if (instance_anim1.w < 0.5) {
    let q = p.xy * u;
    let noise = sin(q.x * 17.0 + t * 9.0) * sin(q.y * 19.0 - t * 7.0)
              + 0.45 * sin(36.0 * (q.x + q.y) - t * 12.0);
    let front = 0.92 * (1.0 - pow(max(0.0, 1.0 - t * 2.0), 2.0));
    let d = u - front + 0.022 * noise;
    let glow = exp(-abs(d) * 17.0);
    let flash = (1.0 - smoothstep(0.04, 0.39, t)) * (1.0 - u);
    let heat = clamp(glow + flash + 0.21 * noise, 0.0, 1.0);
    let coal = mix(vec3f(0.18, 0.004, 0.001), tint.rgb * vec3f(1.0, 0.19, 0.02), heat);
    let rgb = mix(coal, vec3f(1.0, 0.64, 0.055), smoothstep(0.72, 1.0, heat));
    let alpha = (1.0 - smoothstep(0.0, 0.12, d)) * (1.0 - smoothstep(0.89, 0.99, u));
    return vec4f(rgb, tint.a * alpha * (0.48 + 0.48 * heat));
  }
  if (instance_anim1.w > 1.5) { return tint; }
  let ripple = sin(12.0 * u - uniform.uEffectTime * instance_anim1.y + instance_anim1.x);
  let hot = clamp(1.0 - u + 0.1 * ripple + 0.09 * p.y, 0.0, 1.0);
  var rgb = mix(vec3f(0.98, 0.006, 0.001), tint.rgb * vec3f(1.0, 0.64, 0.24), hot * hot);
  rgb = mix(rgb, vec3f(1.0, 0.84, 0.16), smoothstep(0.64, 1.0, hot));
  return vec4f(rgb, tint.a * (1.0 - smoothstep(0.72, 1.0, u)));
}
`;
