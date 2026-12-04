import * as pc from 'playcanvas';

/**
 * Recorte del borde de vida del escudo en el vertex shader.
 *
 * La barra se modela como una sola malla con todos los tramos del arco. Cada
 * vértice conoce su ángulo por su posición local (`atan(x, z)`), así que el
 * uniforme `uShieldHealth` basta para colapsar la parte que ya no tiene
 * resistencia sobre el límite visible. El resultado conserva el aspecto de
 * barra que se apaga desde un extremo, pero con un único draw call.
 */
const SHIELD_BORDER_GLSL = `
attribute vec4 vertex_position;
uniform mat4 matrix_model;
uniform mat4 matrix_viewProjection;
uniform float uShieldHalf;
uniform float uShieldHealth;

mat4 getModelMatrix() {
  return matrix_model;
}

vec3 getLocalPosition(vec3 vertexPosition) {
  float health = clamp(uShieldHealth, 0.0, 1.0);
  float limit = -uShieldHalf + 2.0 * uShieldHalf * health;
  float angle = atan(vertexPosition.x, vertexPosition.z);
  if (angle <= limit) return vertexPosition;
  float radius = length(vertexPosition.xz);
  return vec3(sin(limit) * radius, vertexPosition.y, cos(limit) * radius);
}
`;

const SHIELD_BORDER_WGSL = `
attribute vertex_position: vec4f;
uniform matrix_model: mat4x4f;
uniform matrix_viewProjection: mat4x4f;
uniform uShieldHalf: f32;
uniform uShieldHealth: f32;

fn getModelMatrix() -> mat4x4f {
  return uniform.matrix_model;
}

fn getLocalPosition(vertexPosition: vec3f) -> vec3f {
  let health = clamp(uniform.uShieldHealth, 0.0, 1.0);
  let limit = -uniform.uShieldHalf + 2.0 * uniform.uShieldHalf * health;
  let angle = atan2(vertexPosition.x, vertexPosition.z);
  if (angle <= limit) {
    return vertexPosition;
  }
  let radius = length(vertexPosition.xz);
  return vec3f(sin(limit) * radius, vertexPosition.y, cos(limit) * radius);
}
`;

/** Instala el recorte por salud en el material del borde del escudo. */
export function applyShieldBorderShader(
  material: pc.StandardMaterial,
  halfAngle: number
): void {
  material
    .getShaderChunks(pc.SHADERLANGUAGE_GLSL)
    .set('transformCoreVS', SHIELD_BORDER_GLSL);
  material
    .getShaderChunks(pc.SHADERLANGUAGE_WGSL)
    .set('transformCoreVS', SHIELD_BORDER_WGSL);
  material.setParameter('uShieldHalf', halfAngle);
  material.setParameter('uShieldHealth', 1);
  material.update();
}
