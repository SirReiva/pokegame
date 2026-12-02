import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

import { ABILITY_DEFS } from '../abilities.ts';
import { resolveAnimationName } from '../animationTimeline.ts';
import { buildCastPlan } from '../castPlan.ts';
import type { AbilityDef } from '../core/abilities/contract.ts';
import type { CastSegment, ClipResolver } from '../core/castPlan.ts';
import type { AnimationTiming } from '../core/types.ts';

interface ManifestPokemon {
  id: string;
  animations: Record<string, AnimationTiming>;
}

const MANIFEST = JSON.parse(
  readFileSync(
    new URL('../../../public/data/pokemon.json', import.meta.url),
    'utf8'
  )
) as { pokemon: ManifestPokemon[] };

/**
 * Golden master de los planes de animación.
 *
 * Cubre todas las habilidades contra todas las especies del manifiesto. Si un
 * script o el compilador cambia, el hash cambia: revisa el diff de los planes
 * y actualiza la constante a propósito.
 */
const EXPECTED_HASH =
  '24d801b5e8430195085c6d9f83cb459f811a03581134ab376b327d89f95d6034';

function resolverFor(
  animations: Record<string, AnimationTiming>
): ClipResolver {
  // El runtime añade un alias `run` sobre `walk` (ver loadActorAsset); el
  // snapshot debe ver el mismo repertorio para no divergir de la partida.
  const withRun: Record<string, AnimationTiming> = animations.run
    ? animations
    : { ...animations, run: animations.walk };
  return (name) => {
    const resolved = resolveAnimationName(
      name,
      (candidate) => !!withRun[candidate]
    );
    const animation = withRun[resolved];
    return animation ? { name: resolved, animation } : null;
  };
}

function round(value: number): number {
  return Math.round(value * 1e6) / 1e6;
}

function segmentSnapshot(segment: CastSegment): Record<string, unknown> {
  return {
    animation: segment.animation,
    startFrame: segment.startFrame,
    endFrame: segment.endFrame,
    startAt: round(segment.startAt),
    endAt: round(segment.endAt),
    playback: round(segment.playback),
    clipStartAt: round(segment.clipStartAt),
    loop: segment.loop
  };
}

function planHash(): string {
  const pokemon = [...MANIFEST.pokemon].sort((a, b) =>
    a.id.localeCompare(b.id)
  );
  const abilities = Object.entries(ABILITY_DEFS).sort(([a], [b]) =>
    a.localeCompare(b)
  );
  const snapshot = abilities.map(([id, def]) => ({
    id,
    // El tipo se estrecha al leer `presentation`, pero el objeto real es un
    // `AbilityDef` completo.
    plans: pokemon.map((entry) => {
      const plan = buildCastPlan(
        def as AbilityDef,
        resolverFor(entry.animations),
        entry.id
      );
      return {
        species: entry.id,
        effectAt: round(plan.effectAt),
        activeEnd: round(plan.activeEnd),
        endAt: round(plan.endAt),
        animationEndAt: round(plan.animationEndAt),
        hitFrame: plan.hitFrame,
        hitClip: plan.hitClip,
        segments: plan.segments.map(segmentSnapshot)
      };
    })
  }));
  return createHash('sha256')
    .update(JSON.stringify(snapshot))
    .digest('hex');
}

test('los planes de animación no cambian sin querer', () => {
  assert.equal(planHash(), EXPECTED_HASH);
});

test('Latigo Cepa usa atk3 cuando el modelo lo aporta', () => {
  const bulbasaur = MANIFEST.pokemon.find((entry) => entry.id === '0001');
  assert.ok(bulbasaur);

  // `loadActorAsset` clona el timing de `attack` en `atk3` solo si el GLB
  // trae ese clip. Aqui se simula ese repertorio.
  const withAtk3 = { ...bulbasaur.animations, atk3: bulbasaur.animations.attack };
  const plan = buildCastPlan(
    ABILITY_DEFS.latigoCepa as AbilityDef,
    resolverFor(withAtk3),
    '0001'
  );
  assert.equal(plan.hitClip, 'atk3');
  assert.ok(plan.segments.length > 0);
  assert.ok(plan.segments.every((segment) => segment.animation === 'atk3'));

  // Sin el clip en el GLB, el plan cae a `attack` como cualquier otro modelo.
  const fallback = buildCastPlan(
    ABILITY_DEFS.latigoCepa as AbilityDef,
    resolverFor(bulbasaur.animations),
    '0001'
  );
  assert.equal(fallback.hitClip, 'attack');
});
