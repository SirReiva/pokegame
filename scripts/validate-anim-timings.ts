#!/usr/bin/env node
/**
 * Valida los planes de casteo de todas las habilidades del catálogo.
 *
 * Uso:
 *   node --import tsx scripts/validate-anim-timings.ts
 *
 * Los montajes usan la duración real del clip del GLB. Este script no carga
 * modelos: fija una duración determinista por clip para comprobar la estructura
 * del plan (efecto, fin, segmentos, `hitAt` y rangos normalizados).
 *
 * Sale con código 1 si hay errores duros.
 */
import process from 'node:process';
import { ABILITY_DEFS, MOVESETS } from '../src/game/abilities.ts';
import {
  buildCastPlan,
  clipProgressForSegment,
  segmentAt
} from '../src/game/castPlan.ts';
import {
  abilityClipsOf,
  isAbilityMontage
} from '../src/game/core/abilityMontage.ts';
import type { AbilityDef } from '../src/game/core/abilities/contract.ts';

const EPSILON = 1e-5;
const CLIP_SECONDS = 1;

interface Issue {
  kind: 'error' | 'warn';
  ability: string;
  message: string;
}

const issues: Issue[] = [];
const seenIssues = new Set<string>();
let checked = 0;

function report(issue: Issue): void {
  const key = `${issue.kind}|${issue.ability}|${issue.message}`;
  if (seenIssues.has(key)) return;
  seenIssues.add(key);
  issues.push(issue);
}

function inUnitRange(value: number): boolean {
  return Number.isFinite(value) && value >= -EPSILON && value <= 1 + EPSILON;
}

for (const [id, def] of Object.entries(ABILITY_DEFS)) {
  checked++;

  if (isAbilityMontage(def.animation)) {
    const clips = abilityClipsOf(def.animation);
    if (clips.length === 0) {
      report({
        kind: 'error',
        ability: id,
        message: 'el montaje no declara ningún clip'
      });
    }
    for (const clip of clips) {
      if (!clip.name) {
        report({
          kind: 'error',
          ability: id,
          message: 'hay un clip sin `default`'
        });
      }
      if (
        clip.hitAt !== undefined &&
        (clip.hitAt < 0 || clip.hitAt > 1)
      ) {
        report({
          kind: 'error',
          ability: id,
          message: `hitAt ${clip.hitAt} fuera de [0, 1] (${clip.name})`
        });
      }
    }
  }

  const plan = buildCastPlan(def as AbilityDef, {
    clipDuration: () => CLIP_SECONDS
  });

  if (Math.abs(plan.effectAt - def.startUp.time) > EPSILON) {
    report({
      kind: 'error',
      ability: id,
      message: `effectAt ${plan.effectAt.toFixed(3)} != startup ${def.startUp.time.toFixed(3)}`
    });
  }
  const expectedEnd = def.startUp.time + def.active.time;
  if (Math.abs(plan.endAt - expectedEnd) > EPSILON) {
    report({
      kind: 'error',
      ability: id,
      message: `endAt ${plan.endAt.toFixed(3)} != total ${expectedEnd.toFixed(3)}`
    });
  }

  const sorted = [...plan.segments].sort((a, b) => a.startAt - b.startAt);
  for (let index = 0; index < sorted.length; index++) {
    const segment = sorted[index];
    if (
      segment.startAt < -EPSILON ||
      segment.endAt > plan.endAt + EPSILON
    ) {
      report({
        kind: 'error',
        ability: id,
        message: `segmento fuera del casteo [${segment.startAt.toFixed(3)}, ${segment.endAt.toFixed(3)}]`
      });
    }
    if (segment.endAt < segment.startAt - EPSILON) {
      report({
        kind: 'error',
        ability: id,
        message: 'segmento con fin anterior al inicio'
      });
    }
    if (index > 0) {
      const previous = sorted[index - 1];
      if (segment.startAt < previous.endAt - EPSILON) {
        report({
          kind: 'error',
          ability: id,
          message: `segmentos solapados ${previous.clip.name} y ${segment.clip.name}`
        });
      }
    }
    const startProgress = clipProgressForSegment(segment, segment.startAt);
    const endProgress = clipProgressForSegment(segment, segment.endAt);
    if (!inUnitRange(startProgress) || !inUnitRange(endProgress)) {
      report({
        kind: 'error',
        ability: id,
        message: `rango de clip fuera de [0, 1] en ${segment.clip.name}`
      });
    }
  }

  if (plan.impact) {
    const hit = plan.impact.at;
    if (hit < 0 || hit > 1) {
      report({
        kind: 'error',
        ability: id,
        message: `hitAt ${hit} fuera de [0, 1]`
      });
    }
    const segment = segmentAt(plan, plan.effectAt);
    if (!segment && plan.segments.length > 0) {
      report({
        kind: 'warn',
        ability: id,
        message: 'el efecto cae en un hueco sin animación'
      });
    }
  }
}

for (const [pokemonId, moveset] of Object.entries(MOVESETS)) {
  for (const abilityId of moveset) {
    if (!abilityId) continue;
    if (!ABILITY_DEFS[abilityId]) {
      report({
        kind: 'error',
        ability: abilityId,
        message: `la habilidad del moveset de ${pokemonId} no existe`
      });
    }
  }
}

const errors = issues.filter((issue) => issue.kind === 'error');
const warnings = issues.filter((issue) => issue.kind === 'warn');

console.log(`Habilidades comprobadas: ${checked}`);
if (warnings.length > 0) {
  console.log(`\nAvisos: ${warnings.length}`);
  for (const warning of warnings) {
    console.log(`  [warn] ${warning.ability}: ${warning.message}`);
  }
}

if (errors.length > 0) {
  console.log(`\nErrores: ${errors.length}`);
  for (const error of errors.slice(0, 40)) {
    console.log(`  [error] ${error.ability}: ${error.message}`);
  }
  if (errors.length > 40) console.log(`  ... ${errors.length - 40} más`);
  process.exitCode = 1;
} else {
  console.log('\nOK: todos los planes cuadran.');
}
