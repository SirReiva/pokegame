#!/usr/bin/env node
/**
 * Importa los modelos de Pokémon Legends Z-A (`H:\pokemon-models\za`) al
 * catálogo del juego.
 *
 * Los GLB de ZA ya vienen montados (mallas, esqueleto, skins y animaciones),
 * pero traen tres cosas que el runtime no quiere:
 *
 *   - Cuatro niveles de LOD por malla. El juego no tiene LOD de malla, así que
 *     solo se conserva el LOD 0; el resto se descarta antes del atlas.
 *   - Un material `@rare` gemelo por material, con la textura shiny ya
 *     horneada. La geometría solo referencia el material normal.
 *   - Materiales por pieza (cuerpo, ojos, tuta…). Se pasan por el mismo atlas
 *     que el resto de modelos para dejar 1-2 draw calls por cuerpo.
 *
 * Del resultado se generan dos GLB por especie:
 *
 *   - `<archivo>`: la skin normal, la que usa el juego por defecto.
 *   - `<archivo>_rare.glb`: la skin shiny, idéntica en geometría y clips.
 *
 * Uso:
 *   pnpm models:za                    # informe, sin escribir
 *   pnpm models:za -- --write         # escribe en public/models
 *   pnpm models:za -- --only 0001     # una especie
 *   pnpm models:za -- --variant normal
 *   pnpm models:za -- --input H:/pokemon-models/za
 *   pnpm models:za -- --out .cache/za
 */

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildGlb, decodePng, encodePng, parseGlb, rebuildModel } from './atlas-glb.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DEFAULT_INPUT = 'H:/pokemon-models/za';
const DEFAULT_OUT = join(ROOT, 'public', 'models');

/**
 * Especies del roster actual que existen en el volcado de ZA.
 *
 * `file` es la ruta ya publicada en `public/models` (se conserva para no
 * cambiar el catálogo); `rare` es el GLB shiny que se genera al lado.
 */
const MODELS = [
  { id: '0001', za: 'pm0001_00_00', file: 'pm0001/pm0001_00.glb' },
  { id: '0002', za: 'pm0002_00_00', file: 'pm0002/pm0002_00.glb' },
  { id: '0004', za: 'pm0004_00_00', file: 'pm0004/pm0004_00.glb' },
  { id: '0007', za: 'pm0007_00_00', file: 'pm0007/pm0007_00.glb' },
  { id: '0025', za: 'pm0025_00_00', file: 'pm0025/pm0025.glb' },
  { id: '0065', za: 'pm0065_00_00', file: 'pm0065/pm0065_00.glb' },
  { id: '0094', za: 'pm0094_00_00', file: 'pm0094/pm0094_00.glb' },
  { id: '0095', za: 'pm0095_00_00', file: 'pm0095/pm0095_00.glb' },
  { id: '0104', za: 'pm0104_00_00', file: 'pm0104/pm0104_00.glb' },
  { id: '0123', za: 'pm0123_00_00', file: 'pm0123/pm0123.glb' },
  { id: '0130', za: 'pm0130_00_00', file: 'pm0130/pm0130.glb' },
  { id: '0133', za: 'pm0133_00_00', file: 'pm0133/pm0133_00.glb' },
  { id: '0149', za: 'pm0149_00_00', file: 'pm0149/pm0149_00.glb' },
  { id: '0150', za: 'pm0150_00_00', file: 'pm0150/pm0150_00.glb' },
  { id: '0181', za: 'pm0181_00_00', file: 'pm0181/pm0181_00.glb' },
  { id: '0208', za: 'pm0208_00_00', file: 'pm0208/pm0208_00.glb' },
  { id: '0212', za: 'pm0212_00_00', file: 'pm0212/pm0212_00.glb' },
  { id: '0227', za: 'pm0227_00_00', file: 'pm0227/pm0227_00.glb' },
  { id: '0248', za: 'pm0248_00_00', file: 'pm0248/pm0248.glb' },
  { id: '0257', za: 'pm0257_00_00', file: 'pm0257/pm0257_00.glb' },
  { id: '0282', za: 'pm0282_00_00', file: 'pm0282/pm0282_00.glb' },
  { id: '0306', za: 'pm0306_00_00', file: 'pm0306/pm0306_00.glb' },
  { id: '0335', za: 'pm0335_00_00', file: 'pm0335/pm0335_00.glb' },
  { id: '0350', za: 'pm0350_00_00', file: 'pm0350/pm0350_00.glb' },
  { id: '0359', za: 'pm0359_00_00', file: 'pm0359/pm0359_00.glb' },
  { id: '0382', za: 'pm0382_00_00', file: 'pm0382/pm0382.glb' },
  { id: '0383', za: 'pm0383_00_00', file: 'pm0383/pm0383_00.glb' },
  { id: '0384', za: 'pm0384_00_00', file: 'pm0384/pm0384.glb' },
  { id: '0445', za: 'pm0445_00_00', file: 'pm0445/pm0445_00.glb' },
  { id: '0448', za: 'pm0448_00_00', file: 'pm0448/pm0448.glb' },
  { id: '0491', za: 'pm0491_00_00', file: 'pm0491/pm0491_00.glb' },
  { id: '0654', za: 'pm0718_00_00', file: 'pm0654/pm0654_00.glb' }
];

function parseArgs(argv) {
  const options = {
    input: DEFAULT_INPUT,
    out: null,
    write: false,
    only: null,
    variant: 'both',
    cell: undefined,
    quiet: false
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--write') options.write = true;
    else if (arg === '--quiet') options.quiet = true;
    else if (arg === '--input') options.input = argv[++i] ?? '';
    else if (arg === '--out') options.out = argv[++i] ?? '';
    else if (arg === '--only') options.only = (argv[++i] ?? '').toLowerCase();
    else if (arg === '--cell') options.cell = Number(argv[++i]);
    else if (arg === '--variant') options.variant = argv[++i] ?? 'both';
    else if (arg === '--help' || arg === '-h') {
      console.log(
        'Uso: node tools/models/import-za.mjs [--write] [--out <dir>] ' +
          '[--input <dir>] [--only <id>] [--variant normal|rare|both] [--cell <px>]'
      );
      process.exit(0);
    } else {
      throw new Error(`Opción desconocida: ${arg}`);
    }
  }
  if (!['normal', 'rare', 'both'].includes(options.variant)) {
    throw new Error('--variant debe ser normal, rare o both');
  }
  if (options.cell !== undefined && (!Number.isFinite(options.cell) || options.cell < 64)) {
    throw new Error('--cell debe ser un número mayor o igual que 64');
  }
  options.input = resolve(options.input);
  if (options.out) options.out = resolve(ROOT, options.out);
  return options;
}

function formatBytes(bytes) {
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function rarePath(file) {
  return file.replace(/\.glb$/i, '_rare.glb');
}

/**
 * Deja solo los nodos de LOD 0 en la escena y elimina las mallas que ya no
 * referencia ningún nodo. El atlas vuelve a empaquetar solo lo alcanzable, así
 * que el binario de los LOD 1-3 desaparece del GLB final.
 *
 * También se descartan las mallas marcadas `visible: false` (ojos alternativos,
 * lenguas...). La excepción son las `tuta` y la `longtongue` de Gengar: el juego
 * las recoge escalando sus huesos (en idle quedan a escala 0.1) y las saca en
 * los ataques.
 */
function stripLods(json) {
  const scene = json.scenes?.[json.scene ?? 0];
  if (!scene) throw new Error('El GLB no tiene escena');

  const drop = (node) => {
    if (typeof node?.extras?.lod === 'number' && node.extras.lod > 0) return true;
    if (node?.extras?.visible === false) {
      return !/tuta|longtongue/i.test(node.name ?? '');
    }
    return false;
  };
  const isDropped = (index) => drop(json.nodes[index]);

  const visited = new Set();
  const visit = (index) => {
    if (visited.has(index) || isDropped(index)) return;
    visited.add(index);
    for (const child of json.nodes[index].children ?? []) visit(child);
  };
  for (const index of scene.nodes ?? []) visit(index);
  scene.nodes = (scene.nodes ?? []).filter((index) => !isDropped(index));

  // Quita los hijos descartados de cualquier nodo que se conserve.
  for (const node of json.nodes) {
    if (!node.children) continue;
    node.children = node.children.filter((index) => !isDropped(index));
    if (node.children.length === 0) delete node.children;
  }

  // Un nodo descartado que siguiera referenciado pierde la malla.
  for (let index = 0; index < json.nodes.length; index += 1) {
    if (isDropped(index)) {
      delete json.nodes[index].mesh;
      delete json.nodes[index].skin;
    }
  }

  const usedMeshes = new Set();
  for (const node of json.nodes) {
    if (node.mesh !== undefined) usedMeshes.add(node.mesh);
  }
  const remap = new Map();
  const meshes = [];
  for (let index = 0; index < (json.meshes?.length ?? 0); index += 1) {
    if (!usedMeshes.has(index)) continue;
    remap.set(index, meshes.length);
    meshes.push(json.meshes[index]);
  }
  for (const node of json.nodes) {
    if (node.mesh !== undefined) node.mesh = remap.get(node.mesh);
  }
  json.meshes = meshes;
}

/** Cambia cada primitiva por su material `@rare` cuando existe. */
function useRareMaterials(json) {
  const byName = new Map();
  json.materials?.forEach((material, index) => {
    byName.set(material.name ?? `material-${index}`, index);
  });
  for (const mesh of json.meshes ?? []) {
    for (const primitive of mesh.primitives ?? []) {
      const material = json.materials?.[primitive.material];
      if (!material) continue;
      const rare = byName.get(`${material.name}@rare`);
      if (rare !== undefined) primitive.material = rare;
    }
  }
}

function imageBytes(json, bin, imageIndex) {
  const image = json.images?.[imageIndex];
  if (!image || image.bufferView === undefined) return null;
  const view = json.bufferViews[image.bufferView];
  const start = view.byteOffset ?? 0;
  return bin.subarray(start, start + view.byteLength);
}

/** Añade el PNG al final del binario y reapunta la imagen a él. */
function writeImage(json, bin, imageIndex, png) {
  const image = json.images[imageIndex];
  const view = json.bufferViews[image.bufferView];
  const offset = bin.length;
  const next = Buffer.concat([bin, png]);
  view.byteOffset = offset;
  view.byteLength = png.length;
  delete view.byteStride;
  json.buffers[0].byteLength = next.length;
  return next;
}

/**
 * Los ojos de ZA usan color base + una textura emisiva con el blanco/brillo.
 * El atlas del proyecto solo lleva color y normales, así que la emisión se
 * suma al color base antes de empaquetar. Sin esto, Pikachu (cuya base es casi
 * negra) se queda sin el blanco de los ojos.
 */
function bakeEyeEmission(json, bin) {
  const done = new Map();
  for (const material of json.materials ?? []) {
    const baseRef = material.pbrMetallicRoughness?.baseColorTexture;
    const emissiveRef = material.emissiveTexture;
    if (!baseRef || !emissiveRef) continue;

    const baseImage = json.textures?.[baseRef.index]?.source;
    const emissiveImage = json.textures?.[emissiveRef.index]?.source;
    if (baseImage === undefined || emissiveImage === undefined) continue;

    const key = `${baseImage}:${emissiveImage}`;
    if (!done.has(key)) {
      const basePng = imageBytes(json, bin, baseImage);
      const emissivePng = imageBytes(json, bin, emissiveImage);
      if (basePng && emissivePng) {
        const base = decodePng(basePng);
        const emissive = decodePng(emissivePng);
        const factor = material.emissiveFactor ?? [1, 1, 1];
        const out = Buffer.alloc(base.width * base.height * 4);
        for (let y = 0; y < base.height; y += 1) {
          const sy = Math.min(
            emissive.height - 1,
            Math.floor((y * emissive.height) / base.height)
          );
          for (let x = 0; x < base.width; x += 1) {
            const sx = Math.min(
              emissive.width - 1,
              Math.floor((x * emissive.width) / base.width)
            );
            const b = (y * base.width + x) * 4;
            const e = (sy * emissive.width + sx) * 4;
            out[b] = Math.min(255, base.data[b] + emissive.data[e] * factor[0]);
            out[b + 1] = Math.min(
              255,
              base.data[b + 1] + emissive.data[e + 1] * factor[1]
            );
            out[b + 2] = Math.min(
              255,
              base.data[b + 2] + emissive.data[e + 2] * factor[2]
            );
            out[b + 3] = base.data[b + 3];
          }
        }
        bin = writeImage(json, bin, baseImage, encodePng(base.width, base.height, out));
      }
      done.set(key, true);
    }

    delete material.emissiveTexture;
    delete material.emissiveFactor;
  }
  return bin;
}

/**
 * El atlas del proyecto solo funde color base + normales. Los materiales de ZA
 * traen además AO, especular y emisión de ojos:
 *
 *   - El AO ya está horneado en la textura `_baked` (se comprobó que
 *     `alb × ao` coincide con `_baked`), así que la textura suelta se descarta.
 *   - La emisión de los ojos se hornea sobre el color base en `bakeEyeEmission`.
 */
function sanitizeMaterials(json) {
  for (const material of json.materials ?? []) {
    delete material.occlusionTexture;
    if (material.pbrMetallicRoughness) {
      delete material.pbrMetallicRoughness.metallicRoughnessTexture;
    }
    if (
      material.emissiveTexture &&
      material.pbrMetallicRoughness?.baseColorTexture !== undefined
    ) {
      delete material.emissiveTexture;
      delete material.emissiveFactor;
    }
  }
}

function writeModel(destination, json, bin, options) {
  const rebuilt = rebuildModel(json, bin, { cell: options.cell });
  const output = buildGlb(rebuilt.json, rebuilt.bin);
  if (options.out) {
    const target = join(options.out, destination);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, output);
  } else if (options.write) {
    const target = join(DEFAULT_OUT, destination);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, output);
  }
  return { output, rebuilt };
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const models = options.only
    ? MODELS.filter(
        (model) =>
          model.id.includes(options.only) ||
          model.za.toLowerCase().includes(options.only) ||
          model.file.toLowerCase().includes(options.only)
      )
    : MODELS;
  if (models.length === 0) throw new Error(`No hay modelos para --only ${options.only}`);

  console.log(`Modelos ZA: ${models.length}`);
  console.log('especie\torigen -> normal\tshiny\tapoyo');
  for (const model of models) {
    const source = join(options.input, model.za, 'model.glb');
    const original = readFileSync(source);
    const parsed = parseGlb(original);
    stripLods(parsed.json);
    parsed.bin = bakeEyeEmission(parsed.json, parsed.bin);
    sanitizeMaterials(parsed.json);

    const normalJson = structuredClone(parsed.json);
    const normal = writeModel(model.file, normalJson, parsed.bin, options);

    let rare = null;
    if (options.variant !== 'normal') {
      const rareJson = structuredClone(parsed.json);
      useRareMaterials(rareJson);
      rare = writeModel(rarePath(model.file), rareJson, parsed.bin, options);
    }

    if (!options.quiet) {
      const grounding = normal.rebuilt.grounding
        ? `${normal.rebuilt.grounding.minY.toFixed(2)}..${normal.rebuilt.grounding.maxY.toFixed(2)}`
        : 'sin apoyo';
      console.log(
        `${model.id}\t${formatBytes(original.length)} -> ${formatBytes(normal.output.length)}` +
          `\t${rare ? formatBytes(rare.output.length) : '—'}\t${grounding}`
      );
    }
  }

  if (!options.write && !options.out) {
    console.log('\nModo informe: no se ha escrito nada. Usa --write o --out.');
  } else {
    console.log(`\nGLB escritos en ${options.out ?? 'public/models'}.`);
  }
}

main();
