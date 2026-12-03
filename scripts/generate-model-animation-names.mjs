/**
 * Extrae los nombres de clip de los GLB de cada Pokémon y genera los tipos de
 * TypeScript que usa `modelCatalog.ts`.
 *
 * Cuando una especie tiene varias skins (normal y shiny), solo se conservan los
 * clips presentes en todas ellas: el catálogo debe poder usar el mismo nombre
 * con cualquier skin.
 *
 * Uso: `pnpm models:animations`
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MODELS_DIR = path.join(ROOT, 'public', 'models');
const OUTPUT_FILE = path.join(ROOT, 'src', 'game', 'modelAnimationNames.ts');

/** Lee los nombres de animación del chunk JSON de un GLB. */
function readGlbAnimationNames(file) {
  const buffer = fs.readFileSync(file);
  const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  if (buffer.byteLength < 12 || view.getUint32(0, true) !== 0x46546c67) {
    throw new Error(`No es un GLB válido: ${file}`);
  }

  let offset = 12;
  while (offset + 8 <= buffer.byteLength) {
    const length = view.getUint32(offset, true);
    const type = view.getUint32(offset + 4, true);
    if (type === 0x4e4f534a) {
      const json = JSON.parse(
        new TextDecoder().decode(
          buffer.subarray(offset + 8, offset + 8 + length)
        )
      );
      return (json.animations ?? [])
        .map((animation) => animation.name ?? '')
        .filter((name) => name.length > 0);
    }
    offset += 8 + length;
  }
  throw new Error(`El GLB no contiene chunk JSON: ${file}`);
}

function commonAnimationNames(files) {
  const sets = files.map((file) => readGlbAnimationNames(file));
  if (sets.length === 0) return [];
  if (sets.length === 1) return sets[0];
  return sets[0].filter((name) => sets.every((set) => set.includes(name)));
}

const models = fs
  .readdirSync(MODELS_DIR, { withFileTypes: true })
  .filter((entry) => entry.isDirectory() && /^pm\d{4}$/.test(entry.name))
  .map((entry) => entry.name)
  .sort();

if (models.length === 0) {
  throw new Error(`No se encontraron modelos en ${MODELS_DIR}`);
}

const blocks = models.map((directory) => {
  const id = directory.slice(2);
  const files = fs
    .readdirSync(path.join(MODELS_DIR, directory))
    .filter((file) => file.endsWith('.glb'))
    .sort()
    .map((file) => path.join(MODELS_DIR, directory, file));

  if (files.length === 0) {
    throw new Error(`${directory} no contiene ningún GLB`);
  }

  const names = commonAnimationNames(files);
  if (names.length === 0) {
    throw new Error(`${directory} no tiene clips comunes entre skins`);
  }

  // Varios nombres por línea: el archivo es puro tipo y así no supera el
  // límite de tamaño del comprobador de arquitectura.
  const chunks = [];
  for (let index = 0; index < names.length; index += 3) {
    chunks.push(
      `    | ${names
        .slice(index, index + 3)
        .map((name) => JSON.stringify(name))
        .join(' | ')}`
    );
  }
  return `  /** ${directory} (${files.length} skin${files.length === 1 ? '' : 's'}) */\n  readonly '${id}':\n${chunks.join('\n')};`;
});

const output = `/**
 * Nombres de animación de cada modelo, extraídos de los GLB.
 *
 * GENERADO AUTOMÁTICAMENTE por \`pnpm models:animations\`
 * (scripts/generate-model-animation-names.mjs). No editar a mano.
 *
 * Si una especie tiene varias skins, el tipo solo incluye los clips comunes a
 * todas: un nombre del catálogo debe existir en la skin normal y en la shiny.
 */

export interface PokemonModelAnimationNames {
${blocks.join('\n\n')}
}

/** Ids de Pokédex con modelo 3D registrado. */
export type PokemonModelId = keyof PokemonModelAnimationNames;

/** Un nombre de clip válido para la especie \`Id\`. */
export type PokemonModelAnimationName<Id extends PokemonModelId> =
  PokemonModelAnimationNames[Id];
`;

fs.writeFileSync(OUTPUT_FILE, output, 'utf8');
console.log(
  `Escritos ${models.length} modelos en ${path.relative(ROOT, OUTPUT_FILE)}`
);
