/** Corrientes polares, ondas rasantes y plumas sobre la misma malla tubular.
 * a0: ángulo, radio, anchura, elevación. a1: inicio, duración, arco, tipo. */
export const AIR_GUST = `
mat4 effectModel(mat4 base, vec4 a0, vec4 a1) { return base; }
vec3 effectLocalPosition(vec3 p, vec4 a0, vec4 a1) {
  float t = clamp((uEffectTime / uEffectLife - a1.x) / a1.y, 0.0, 1.0);
  float u = p.z;
  float arc = max(0.0, sin(EFFECT_PI * u));
  float open = 1.0 - pow(max(0.0, 1.0 - t * 1.8), 3.0);
  float spin = t * (8.2 - 3.6 * t);
  float angle = a0.x + spin - u * a1.z;
  float width = a0.z * arc;
  float r = a0.y * open;
  float h = 0.016;
  if (a1.w < 0.5) {
    float lift = smoothstep(0.05, 1.0, t);
    float curl = sin(u * 4.2 + t * 5.0 + a0.x);
    width *= open * (1.42 - u);
    r *= 1.0 - 0.66 * u * u - 0.19 * lift + 0.035 * curl;
    r += width * p.x;
    h += a0.w * (0.18 * open + lift) * (1.0 - 0.74 * u) +
         arc * open * (0.09 + 0.07 * curl) + width * (0.44 * p.x + 0.22 * p.y);
  } else if (a1.w < 1.5) {
    r = a0.y * t * (2.0 - t) + width * p.x;
    h += width * p.y * 0.35;
  } else {
    float flutter = sin(t * 14.0 + a0.x);
    angle += t * a0.y + 0.06 * flutter;
    r += width * p.x * flutter + 0.035 * arc;
    h += a0.w * t * (1.7 - 0.7 * t) + (0.5 - u) * a1.z * 0.48 +
         width * (p.x + 0.32 * p.y);
  }
  r = clamp(r, 0.0, 0.96);
  return vec3(cos(angle) * r, max(h, 0.008), sin(angle) * r) * uEffectRadius;
}
vec4 airTint(vec4 tint, vec3 p) {
  float rim = smoothstep(0.32, 1.0, p.x) * (1.0 - 0.65 * p.z);
  float sheen = 0.5 + 0.5 * sin(p.z * 8.0 + uEffectTime * 16.0 + instance_anim0.x);
  vec3 rgb = mix(tint.rgb, vec3(0.88, 1.0, 1.0), 0.78 * rim + 0.07 * sheen);
  return vec4(rgb, tint.a * (0.63 + 0.37 * p.x) * (1.0 - p.z * 0.54));
}
`;

export const AIR_GUST_WGSL = `
fn effectModel(base: mat4x4f, a0: vec4f, a1: vec4f) -> mat4x4f { return base; }
fn effectLocalPosition(p: vec3f, a0: vec4f, a1: vec4f) -> vec3f {
  let t = clamp((uniform.uEffectTime / uniform.uEffectLife - a1.x) / a1.y, 0.0, 1.0);
  let u = p.z;
  let arc = max(0.0, sin(EFFECT_PI * u));
  let open = 1.0 - pow(max(0.0, 1.0 - t * 1.8), 3.0);
  let spin = t * (8.2 - 3.6 * t);
  var angle = a0.x + spin - u * a1.z;
  var width = a0.z * arc;
  var r = a0.y * open;
  var h = 0.016;
  if (a1.w < 0.5) {
    let lift = smoothstep(0.05, 1.0, t);
    let curl = sin(u * 4.2 + t * 5.0 + a0.x);
    width *= open * (1.42 - u);
    r *= 1.0 - 0.66 * u * u - 0.19 * lift + 0.035 * curl;
    r += width * p.x;
    h += a0.w * (0.18 * open + lift) * (1.0 - 0.74 * u) +
         arc * open * (0.09 + 0.07 * curl) + width * (0.44 * p.x + 0.22 * p.y);
  } else if (a1.w < 1.5) {
    r = a0.y * t * (2.0 - t) + width * p.x;
    h += width * p.y * 0.35;
  } else {
    let flutter = sin(t * 14.0 + a0.x);
    angle += t * a0.y + 0.06 * flutter;
    r += width * p.x * flutter + 0.035 * arc;
    h += a0.w * t * (1.7 - 0.7 * t) + (0.5 - u) * a1.z * 0.48 +
         width * (p.x + 0.32 * p.y);
  }
  r = clamp(r, 0.0, 0.96);
  return vec3f(cos(angle) * r, max(h, 0.008), sin(angle) * r) * uniform.uEffectRadius;
}
fn airTint(tint: vec4f, p: vec3f) -> vec4f {
  let rim = smoothstep(0.32, 1.0, p.x) * (1.0 - 0.65 * p.z);
  let sheen = 0.5 + 0.5 * sin(p.z * 8.0 + uniform.uEffectTime * 16.0 + instance_anim0.x);
  let rgb = mix(tint.rgb, vec3f(0.88, 1.0, 1.0), 0.78 * rim + 0.07 * sheen);
  return vec4f(rgb, tint.a * (0.63 + 0.37 * p.x) * (1.0 - p.z * 0.54));
}
`;
