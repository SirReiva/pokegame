/** El canal Y de la rejilla guarda el radio normalizado. La fase avanza
 * un periodo por pulso; las gotas recorren la misma cresta que las genera. */
export const TIDE = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) { return base; }

vec3 tideWave(vec2 pos, float r) {
  float phase = uEffectTime * 6.283185 / uEffectParam0;
  float chop = sin(pos.x * 13.0 + pos.y * 8.0 - phase * 0.46)
             + sin(pos.y * 17.0 - pos.x * 6.0 + phase * 0.33);
  float swell = 0.5 + 0.5 * cos(12.56637 * r - phase + 0.38 * chop);
  float crest = swell * swell * swell;
  float rim = 1.0 - smoothstep(0.78, 0.995, r);
  float weight = smoothstep(0.0, 0.25, r) * rim;
  float height = (0.03 + 0.014 * chop + weight * (0.05 * swell + 0.16 * crest * (1.0 + 0.25 * chop))) * rim;
  return vec3(height, crest * weight, chop);
}

vec3 effectLocalPosition(vec3 p, vec4 a0, vec4 a1) {
  float alive = effectEnvelope(0.14, 0.26);
  if (a0.x > 0.5) {
    float cycle = uEffectTime / uEffectParam0;
    float age = fract(cycle + a0.z);
    float r = fract(0.5 * cycle + a0.w);
    float arc = 4.0 * age * (1.0 - age);
    float angle = a0.y + cycle * 0.31;
    vec2 pos = vec2(cos(angle), sin(angle)) * r;
    vec3 wave = tideWave(pos, r);
    float size = a1.x * arc * wave.y * alive;
    vec3 drop = p * vec3(size, size * (1.0 + arc), size);
    float h = (wave.x + arc * a1.y * wave.y) * alive;
    return (vec3(pos.x, h, pos.y) + drop) * uEffectRadius;
  }
  vec3 wave = tideWave(p.xz, p.y);
  vec2 pos = p.xz * (1.0 + 0.068 * wave.y * alive);
  return vec3(pos.x, wave.x * alive, pos.y) * uEffectRadius;
}

vec4 tideTint(vec4 tint, vec3 p) {
  if (instance_anim0.x > 0.5) return tint;
  vec3 wave = tideWave(p.xz, p.y);
  float detail = sin(p.x * 49.0 + wave.z * 2.0) * sin(p.z * 56.0 - uEffectTime * 7.0);
  float foam = smoothstep(0.62, 1.02, wave.y + 0.23 * detail + 0.09 * wave.z);
  float light = clamp(wave.x * 4.5 + 0.07 * detail, 0.0, 1.0);
  vec3 water = mix(tint.rgb * vec3(0.05, 0.12, 0.37), vec3(0.015, 0.83, 0.94), light);
  float alpha = (0.53 + 0.31 * light + 0.16 * foam) * (1.0 - smoothstep(0.88, 1.0, p.y));
  return vec4(mix(water, vec3(0.86, 1.0, 1.0), foam), tint.a * alpha);
}
`;

export const TIDE_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f { return base; }

fn tideWave(pos: vec2f, r: f32) -> vec3f {
  let phase = uniform.uEffectTime * 6.283185 / uniform.uEffectParam0;
  let chop = sin(pos.x * 13.0 + pos.y * 8.0 - phase * 0.46)
           + sin(pos.y * 17.0 - pos.x * 6.0 + phase * 0.33);
  let swell = 0.5 + 0.5 * cos(12.56637 * r - phase + 0.38 * chop);
  let crest = swell * swell * swell;
  let rim = 1.0 - smoothstep(0.78, 0.995, r);
  let weight = smoothstep(0.0, 0.25, r) * rim;
  let height = (0.03 + 0.014 * chop + weight * (0.05 * swell + 0.16 * crest * (1.0 + 0.25 * chop))) * rim;
  return vec3f(height, crest * weight, chop);
}

fn effectLocalPosition(p: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  let alive = effectEnvelope(0.14, 0.26);
  if (a0.x > 0.5) {
    let cycle = uniform.uEffectTime / uniform.uEffectParam0;
    let age = fract(cycle + a0.z);
    let r = fract(0.5 * cycle + a0.w);
    let arc = 4.0 * age * (1.0 - age);
    let angle = a0.y + cycle * 0.31;
    let pos = vec2f(cos(angle), sin(angle)) * r;
    let wave = tideWave(pos, r);
    let size = a1.x * arc * wave.y * alive;
    let drop = p * vec3f(size, size * (1.0 + arc), size);
    let h = (wave.x + arc * a1.y * wave.y) * alive;
    return (vec3f(pos.x, h, pos.y) + drop) * uniform.uEffectRadius;
  }
  let wave = tideWave(p.xz, p.y);
  let pos = p.xz * (1.0 + 0.068 * wave.y * alive);
  return vec3f(pos.x, wave.x * alive, pos.y) * uniform.uEffectRadius;
}

fn tideTint(tint: vec4f, p: vec3f) -> vec4f {
  if (instance_anim0.x > 0.5) { return tint; }
  let wave = tideWave(p.xz, p.y);
  let detail = sin(p.x * 49.0 + wave.z * 2.0) * sin(p.z * 56.0 - uniform.uEffectTime * 7.0);
  let foam = smoothstep(0.62, 1.02, wave.y + 0.23 * detail + 0.09 * wave.z);
  let light = clamp(wave.x * 4.5 + 0.07 * detail, 0.0, 1.0);
  let water = mix(tint.rgb * vec3f(0.05, 0.12, 0.37), vec3f(0.015, 0.83, 0.94), light);
  let alpha = (0.53 + 0.31 * light + 0.16 * foam) * (1.0 - smoothstep(0.88, 1.0, p.y));
  return vec4f(mix(water, vec3f(0.86, 1.0, 1.0), foam), tint.a * alpha);
}
`;
