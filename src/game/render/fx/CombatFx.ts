import * as pc from 'playcanvas';
import { FxRuntime } from './fxRuntime';
import type { AoeStyle, BeamStyle, GrappleStyle, ImpactStyle, ProjectileStyle } from '../../abilities';
import type { Collider } from '../../core/world';
import type { FxLayerResolver } from '../../core/ports/fx';
import { spawnAoe, spawnAoeCone, spawnBeam, spawnImpact, spawnProjectile } from './dispatchers';
import { spawnMelee } from './melee';
import { spawnAoeConeTelegraph, spawnAoeTelegraph, spawnBeamLane } from './telegraphs';
import { spawnArmorAura, spawnArmorBreak, spawnArmorPulse, spawnBuff, spawnDash, spawnHeal, spawnProtectionShield, spawnShieldBarrier } from './support';
import { applyShieldBorderShader } from './shieldBorderShader';
import { spawnGrassBurst, spawnPoisonBurst, spawnPsychicBurst, spawnWaterBurst } from './bursts';
import { spawnElectricBurst, spawnFireBurst, spawnHit } from './impacts';
import type { BarrierFxHandle, EffectHandle, FxHandle, AoeFxHandle, AoeSightSource, GrappleLinkHandle, TelegraphHandle, TelegraphOwner } from '../../core/ports/fx';
import { spawnGrappleLink } from './grappleLink';

export class CombatFx {
  private readonly runtime: FxRuntime;

  constructor(
    app: pc.AppBase,
    layerId: number,
    resolveLayers: FxLayerResolver = () => [layerId],
    aoeClipLayerId: number | null = null
  ) {
    this.runtime = new FxRuntime(app, layerId, resolveLayers, aoeClipLayerId);
  }

setWarmupLayer(layerId: number | null): void {
    return this.runtime.setWarmupLayer(layerId);
  }

  spawnProjectile(
    x: number,
    z: number,
    color: readonly [number, number, number],
    radius: number,
    style: ProjectileStyle,
    dirX: number,
    dirZ: number
  ): EffectHandle {
    return spawnProjectile(this.runtime, x, z, color, radius, style, dirX, dirZ);
  }

  spawnGrappleLink(
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    color: readonly [number, number, number],
    style: GrappleStyle
  ): GrappleLinkHandle {
    return spawnGrappleLink(this.runtime, x1, z1, x2, z2, color, style);
  }

  spawnMelee(
    x: number,
    z: number,
    yaw: number,
    range: number,
    halfAngleDeg: number,
    color: readonly [number, number, number],
    style: ImpactStyle = 'hit',
    markerColor?: readonly [number, number, number],
    abilityId?: string
  ): void {
    return spawnMelee(
      this.runtime,
      x,
      z,
      yaw,
      range,
      halfAngleDeg,
      color,
      style,
      markerColor,
      abilityId
    );
  }

  spawnBeam(
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    color: readonly [number, number, number],
    width: number,
    style: BeamStyle = 'electric'
  ): void {
    return spawnBeam(this.runtime, x1, z1, x2, z2, color, width, style);
  }

  spawnAoe(
    x: number,
    z: number,
    radius: number,
    color: readonly [number, number, number],
    style: AoeStyle = 'ring',
    duration = 0.65,
    colliders?: readonly Collider[]
  ): AoeFxHandle {
    return spawnAoe(
      this.runtime,
      x,
      z,
      radius,
      color,
      style,
      duration,
      colliders
    );
  }

  spawnAoeCone(
    x: number,
    z: number,
    dirX: number,
    dirZ: number,
    length: number,
    halfAngleDeg: number,
    color: readonly [number, number, number],
    style: AoeStyle = 'ring',
    duration = 0.65,
    colliders?: AoeSightSource
  ): AoeFxHandle {
    return spawnAoeCone(this.runtime, x, z, dirX, dirZ, length, halfAngleDeg, color, style, duration, colliders);
  }

  spawnAoeTelegraph(
    x: number,
    z: number,
    radius: number,
    color: readonly [number, number, number],
    duration: number,
    effectDuration = 0,
    owner?: TelegraphOwner,
    colliders?: readonly Collider[]
  ): TelegraphHandle {
    return spawnAoeTelegraph(
      this.runtime,
      x,
      z,
      radius,
      color,
      duration,
      effectDuration,
      owner,
      colliders
    );
  }

  spawnAoeConeTelegraph(
    x: number,
    z: number,
    dirX: number,
    dirZ: number,
    length: number,
    halfAngleDeg: number,
    color: readonly [number, number, number],
    duration: number,
    effectDuration = 0,
    owner?: TelegraphOwner,
    colliders?: AoeSightSource
  ): TelegraphHandle {
    return spawnAoeConeTelegraph(this.runtime, x, z, dirX, dirZ, length, halfAngleDeg, color, duration, effectDuration, owner, colliders);
  }

  spawnBeamLane(
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    halfWidth: number,
    color: readonly [number, number, number],
    windup: number,
    style: BeamStyle,
    owner?: TelegraphOwner
  ): TelegraphHandle {
    return spawnBeamLane(this.runtime, x1, z1, x2, z2, halfWidth, color, windup, style, owner);
  }

  spawnDash(
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    color: readonly [number, number, number]
  ): void {
    return spawnDash(this.runtime, x1, z1, x2, z2, color);
  }

  spawnBuff(
    x: number,
    z: number,
    color: readonly [number, number, number],
    radius: number
  ): void {
    return spawnBuff(this.runtime, x, z, color, radius);
  }

  spawnArmorAura(
    position: { x: number; z: number },
    color: readonly [number, number, number],
    radius: number,
    duration: number
  ): FxHandle {
    return spawnArmorAura(this.runtime, position, color, radius, duration);
  }

  spawnArmorPulse(
    x: number,
    z: number,
    color: readonly [number, number, number],
    radius: number
  ): void {
    return spawnArmorPulse(this.runtime, x, z, color, radius);
  }

  spawnArmorBreak(
    x: number,
    z: number,
    color: readonly [number, number, number],
    radius: number
  ): void {
    return spawnArmorBreak(this.runtime, x, z, color, radius);
  }

  spawnProtectionShield(
    position: { x: number; z: number },
    color: readonly [number, number, number],
    radius: number,
    centerY: number,
    duration: number
  ): FxHandle {
    return spawnProtectionShield(this.runtime, position, color, radius, centerY, duration);
  }

  spawnShieldBarrier(
    position: { x: number; z: number },
    color: readonly [number, number, number],
    borderColor: readonly [number, number, number],
    curvature: number,
    angleDeg: number,
    thickness: number,
    duration: number
  ): BarrierFxHandle {
    return spawnShieldBarrier(
      this.runtime,
      position,
      color,
      borderColor,
      curvature,
      angleDeg,
      thickness,
      duration
    );
  }

  /**
   * Calienta los estados de blend de efecto que solo aparecían en partida.
   *
   * El escudo nace casi transparente y vive medio segundo, así que su malla no
   * llega a dibujarse en los frames de precarga. Además, `fx:basic` se usa con
   * mezcla aditiva en casi todos los efectos y con mezcla normal en algunos
   * (p. ej. garras), y `fx:water` comparte shader con el escudo pero puede
   * dibujarse sobre una esfera con mezcla aditiva; son estados que la primera
   * partida compilaba al usarlos. Se instancian esferas con los materiales
   * reales en la capa indicada y se devuelve la función que las retira.
   */
  warmUpBlendStates(layerId: number, x = 0, z = 0): () => void {
    const materials: pc.StandardMaterial[] = [];
    const entities: pc.Entity[] = [];
    const add = (material: pc.StandardMaterial) => {
      const entity = this.runtime.createEntity(this.runtime.sphereMesh, [material]);
      entity.render!.layers = [layerId];
      entity.setPosition(x, 1, z);
      entity.setLocalScale(0.8, 0.8, 0.8);
      materials.push(material);
      entities.push(entity);
    };
    add(this.runtime.createShieldMaterial([255, 255, 255], 0.5, pc.BLEND_NORMAL));
    add(
      this.runtime.createShieldMaterial([255, 255, 255], 0.5, pc.BLEND_ADDITIVEALPHA)
    );
    const water = this.runtime.createWaterMaterial([255, 255, 255], 0.5);
    water.blendType = pc.BLEND_ADDITIVEALPHA;
    water.update();
    add(water);
    const basic = this.runtime.createMaterial([255, 255, 255], 0.5);
    basic.blendType = pc.BLEND_NORMAL;
    basic.update();
    add(basic);
    // El borde del escudo usa un chunk propio para recortar la barra de vida.
    // La geometría no influye en la variante, así que una esfera basta para
    // compilar el pipeline en la capa real de cada vista.
    const shieldBorder = this.runtime.createShieldMaterial(
      [255, 255, 255],
      0.5,
      pc.BLEND_ADDITIVEALPHA
    );
    applyShieldBorderShader(shieldBorder, Math.PI);
    add(shieldBorder);
    return () => {
      for (const entity of entities) entity.destroy();
      for (const material of materials) this.runtime.releaseMaterial(material);
    };
  }

  /**
   * Precompila la máscara de esténcil de las áreas en la capa `AoeClip` real.
   * Devuelve la función que la retira al acabar la cuenta atrás.
   */
  warmUpAoeClipMask(x = 0, z = 0): () => void {
    return this.runtime.warmUpAoeClipMask(x, z);
  }

  spawnHeal(
    x: number,
    z: number,
    color: readonly [number, number, number],
    radius: number
  ): void {
    return spawnHeal(this.runtime, x, z, color, radius);
  }

  spawnGrassBurst(
    x: number,
    z: number,
    color: readonly [number, number, number],
    _effectiveness: number
  ): void {
    return spawnGrassBurst(this.runtime, x, z, color, _effectiveness);
  }

  spawnWaterBurst(
    x: number,
    z: number,
    color: readonly [number, number, number],
    _effectiveness: number
  ): void {
    return spawnWaterBurst(this.runtime, x, z, color, _effectiveness);
  }

  spawnPsychicBurst(
    x: number,
    z: number,
    color: readonly [number, number, number],
    _effectiveness: number
  ): void {
    return spawnPsychicBurst(this.runtime, x, z, color, _effectiveness);
  }

  spawnPoisonBurst(
    x: number,
    z: number,
    color: readonly [number, number, number],
    _effectiveness: number
  ): void {
    return spawnPoisonBurst(this.runtime, x, z, color, _effectiveness);
  }

  spawnImpact(
    x: number,
    z: number,
    color: readonly [number, number, number],
    effectiveness: number,
    style: ImpactStyle = 'hit'
  ): void {
    return spawnImpact(this.runtime, x, z, color, effectiveness, style);
  }

  spawnHit(
    x: number,
    z: number,
    color: readonly [number, number, number],
    effectiveness: number
  ): void {
    return spawnHit(this.runtime, x, z, color, effectiveness);
  }

  spawnElectricBurst(
    x: number,
    z: number,
    color: readonly [number, number, number],
    effectiveness: number
  ): void {
    return spawnElectricBurst(this.runtime, x, z, color, effectiveness);
  }

  spawnFireBurst(
    x: number,
    z: number,
    color: readonly [number, number, number],
    effectiveness: number
  ): void {
    return spawnFireBurst(this.runtime, x, z, color, effectiveness);
  }

  update(dt: number): void {
    return this.runtime.update(dt);
  }

  clear(): void {
    return this.runtime.clear();
  }

  destroy(): void {
    return this.runtime.destroy();
  }
}
