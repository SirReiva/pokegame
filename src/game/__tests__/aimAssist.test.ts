import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  assistAimDirectionByPriority,
  type AimAssistQuery,
  type AimAssistTarget
} from '../aimAssist.ts';

const target = (x: number, z: number): AimAssistTarget => ({
  x,
  z,
  hitRadius: 0.3
});

const query = (): Omit<AimAssistQuery, 'targets'> => ({
  x: 0,
  z: 0,
  facing: 0,
  range: 10,
  shotRadius: 0.2,
  blocked: () => false
});

test('la ayuda prefiere al rival aunque el aliado esté más centrado', () => {
  const enemy = target(0.4, 5);
  const ally = target(0, 5);

  const result = assistAimDirectionByPriority(query(), [[enemy], [ally]]);

  assert.equal(result?.target, enemy);
});

test('la ayuda usa al aliado si no hay ningún rival asistible', () => {
  const enemy = target(4, 5);
  const ally = target(0, 5);

  const result = assistAimDirectionByPriority(query(), [[enemy], [ally]]);

  assert.equal(result?.target, ally);
});

test('un rival bloqueado deja paso a la ayuda hacia el aliado', () => {
  const enemy = target(0.4, 5);
  const ally = target(0, 5);
  const blocked = (candidate: AimAssistTarget) => candidate === enemy;

  const result = assistAimDirectionByPriority(
    { ...query(), blocked },
    [[enemy], [ally]]
  );

  assert.equal(result?.target, ally);
});

test('sin candidatos la dirección no cambia', () => {
  assert.equal(assistAimDirectionByPriority(query(), [[], []]), null);
});
