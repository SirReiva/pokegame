import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

/** Lee los nombres de animación del chunk JSON de un GLB. */
function animationNames(file: string): string[] {
  const buffer = readFileSync(file);
  const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  assert.equal(view.getUint32(0, true), 0x46546c67, `${file} no es un GLB`);
  let offset = 12;
  while (offset + 8 <= buffer.byteLength) {
    const length = view.getUint32(offset, true);
    const type = view.getUint32(offset + 4, true);
    if (type === 0x4e4f534a) {
      const json = JSON.parse(
        new TextDecoder().decode(buffer.subarray(offset + 8, offset + 8 + length))
      ) as { animations?: Array<{ name?: string }> };
      return (json.animations ?? []).map((animation) => animation.name ?? '');
    }
    offset += 8 + length;
  }
  throw new Error(`${file} no contiene chunk JSON`);
}

const MODELS = join(process.cwd(), 'public', 'models');
const CLIPS = [
  'strafe_left01_loop',
  'strafe_right01_loop',
  'backwalk01_loop'
];

test('las skins normal y shiny tienen los clips de locomoción', () => {
  for (const file of [
    'pm0004/pm0004_00.glb',
    'pm0004/pm0004_00_rare.glb'
  ]) {
    const names = animationNames(join(MODELS, file));
    for (const clip of CLIPS) {
      assert.ok(names.includes(clip), `${file} no tiene ${clip}`);
    }
  }
});

test('las especies sin patas solo reciben el retroceso', () => {
  const names = animationNames(join(MODELS, 'pm0095/pm0095_00.glb'));
  assert.ok(names.includes('backwalk01_loop'));
  assert.equal(names.includes('strafe_left01_loop'), false);
  assert.equal(names.includes('strafe_right01_loop'), false);
});

test('los voladores/levitadores no reciben clips de locomoción', () => {
  const names = animationNames(join(MODELS, 'pm0251/pm0251_00.glb'));
  for (const clip of CLIPS) {
    assert.equal(names.includes(clip), false, `Celebi no debería tener ${clip}`);
  }
});
