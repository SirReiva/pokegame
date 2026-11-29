#!/usr/bin/env node
/**
 * Copia animaciones de un GLB a otro retargeteando el esqueleto.
 *
 * Los modelos de Pokémon Unite y los de Leyendas Z-A no comparten rig: Unite usa
 * un Biped de 3ds Max (`Bip001 ...`) y los juegos de Game Freak usan su propio
 * esqueleto (`waist`, `spine_01`, `left_leg_01`...). Una animación glTF apunta a
 * nodos por nombre, así que copiarla tal cual no hace nada. Este script:
 *
 *   1. Empareja los huesos de origen y destino (`BONE_MAP`).
 *   2. Para cada fotograma calcula la rotación *mundial* de cada hueso de origen
 *      y su delta respecto a la pose de reposo.
 *   3. Aplica ese delta mundial a la pose de reposo del hueso destino y vuelve a
 *      coordenadas locales. Así funciona aunque los ejes locales de los huesos
 *      no coincidan.
 *   4. Copia la traslación de la raíz, escalada por la diferencia de altura.
 *   5. Escribe los clips en el GLB destino sin tocar malla, skin ni materiales.
 *
 * Uso:
 *   node tools/models/retarget-glb-anim.mjs \
 *     --source %TEMP%/unite_pm0001_00.glb \
 *     --target public/models/pm0001/pm0001_00.glb \
 *     --clips atk1,atk2,atk3 --out %TEMP%/pm0001_retarget.glb
 *
 * Opciones:
 *   --source <glb>    GLB del que se copian las animaciones (obligatorio)
 *   --target <glb>    GLB al que se añaden (obligatorio)
 *   --clips <lista>   nombres separados por comas (por defecto atk1,atk2,atk3)
 *   --fps <n>         fotogramas por segundo al hornear (por defecto 30)
 *   --whip-scale <n>  largo de los látigos (por defecto 1.6)
 *   --whip-thickness <n>  grosor de los látigos (por defecto 1.15)
 *   --out <glb>       escribe en otra ruta; sin esto solo muestra el informe
 *   --write           escribe sobre --target
 *   --force           reemplaza clips que ya existan en el destino
 *   --map <json>      sustituye el mapa de huesos, p. ej.
 *                     '{"Bip001 Pelvis":"waist","Bip001 Head":"head"}'
 *
 * El GLB de Unite no se guarda en el repositorio: se descarga del dataset
 * `aqi94/pokemon-unite-models` de Hugging Face y se pasa con --source.
 */

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const GLB_MAGIC = 0x46546c67;
const JSON_CHUNK = 0x4e4f534a;
const BIN_CHUNK = 0x004e4942;
const IDENTITY = [0, 0, 0, 1];

/**
 * Huesos de Unite -> huesos del modelo de Game Freak.
 *
 * Los de Unite son un Biped genérico; los de GF varían un poco por especie.
 * Este mapa cubre a Bulbasaur (el modelo actual). Para otra especie hay que
 * revisar los nombres con `--map` o editando esta tabla.
 */
const BONE_MAP = new Map([
  ['Bip001', 'origin'],
  ['Bip001 Pelvis', 'waist'],
  ['Bip001 Spine', 'spine_01'],
  ['Bip001 Spine1', 'spine_02'],
  ['Bip001 Head', 'head'],
  ['Bip001 L Clavicle', 'left_shoulder'],
  ['Bip001 L UpperArm', 'left_arm_01'],
  ['Bip001 L Forearm', 'left_arm_02'],
  ['Bip001 L Hand', 'left_hand'],
  ['Bip001 L Finger0', 'left_index'],
  ['Bip001 R Clavicle', 'right_shoulder'],
  ['Bip001 R UpperArm', 'right_arm_01'],
  ['Bip001 R Forearm', 'right_arm_02'],
  ['Bip001 R Hand', 'right_hand'],
  ['Bip001 R Finger0', 'right_index'],
  ['Bip001 L Thigh', 'left_leg_01'],
  ['Bip001 L Calf', 'left_leg_02'],
  ['Bip001 L Foot', 'left_foot'],
  ['Bip001 L Toe0', 'left_foot_index'],
  ['Bip001 R Thigh', 'right_leg_01'],
  ['Bip001 R Calf', 'right_leg_02'],
  ['Bip001 R Foot', 'right_foot'],
  ['Bip001 R Toe0', 'right_foot_index'],
  ['Bone_Mouth01', 'jaw'],
  ['Bone_Ear01', 'right_ear'],
  ['Bone_Ear02', 'left_ear'],
  ['Bone_Flower02', 'feeler'],
  // Los dos látigos de Unite son cadenas de 7 huesos `Bone_Tail*`. En el rig
  // de Game Freak son las cadenas `left_feeler_*` / `right_feeler_*` de 10
  // huesos que deforman `left_tuta_mesh` y `right_tuta_mesh`. Se reparten los
  // 7 huesos de origen sobre los 10 del destino para que el látigo se curve a
  // lo largo de toda la longitud.
  ['Bone_Tail04', 'left_feeler_01'],
  ['Bone_Tail01', 'left_feeler_02'],
  ['Bone_Tail13', 'left_feeler_04'],
  ['Bone_Tail12', 'left_feeler_05'],
  ['Bone_Tail11', 'left_feeler_07'],
  ['Bone_Tail10', 'left_feeler_08'],
  ['Bone_Tail08', 'left_feeler_10'],
  ['Bone_Tail02', 'right_feeler_01'],
  ['Bone_Tail03', 'right_feeler_02'],
  ['Bone_Tail09', 'right_feeler_04'],
  ['Bone_Tail06', 'right_feeler_05'],
  ['Bone_Tail05', 'right_feeler_07'],
  ['Bone_Tail07', 'right_feeler_08'],
  ['Bone_Tail14', 'right_feeler_10']
]);

const args = parseArgs(process.argv.slice(2));
if (!args.source || !args.target) {
  console.error(
    'Uso: node tools/models/retarget-glb-anim.mjs --source <unite.glb> --target <modelo.glb> [--clips atk1,atk2,atk3] [--out <salida.glb>]'
  );
  process.exit(1);
}

const source = readGlb(resolve(args.source));
const target = readGlb(resolve(args.target));
const targetSize = readFileSync(resolve(args.target)).length;
const clips = (args.clips ?? 'atk1,atk2,atk3')
  .split(',')
  .map((name) => name.trim())
  .filter(Boolean);
const fps = Number(args.fps ?? 30);
const whipScale = Number(args['whip-scale'] ?? 1.6);
const whipThickness = Number(args['whip-thickness'] ?? 1.15);
const map = args.map ? new Map(Object.entries(JSON.parse(args.map))) : BONE_MAP;

const sourceGraph = graph(source.json);
const targetGraph = graph(target.json);
const sourceRest = restWorldQuats(source.json, sourceGraph);
const targetRest = restWorldQuats(target.json, targetGraph);
const targetByName = new Map();
for (const [index, node] of target.json.nodes.entries()) {
  if (node.name && !targetByName.has(node.name)) targetByName.set(node.name, index);
}

const heightScale = meshHeight(target.json) / meshHeight(source.json);
const originIndex = targetGraph.byName.get('origin');
if (originIndex === undefined) {
  console.error('El destino no tiene un hueso `origin` para la traslación de raíz.');
  process.exit(1);
}

console.log(`Origen:  ${source.json.nodes.length} nodos, ${source.json.animations?.length ?? 0} clips`);
console.log(`Destino: ${target.json.nodes.length} nodos, ${target.json.animations?.length ?? 0} clips`);
console.log(`Altura:  destino/origen = ${heightScale.toFixed(3)}`);
console.log('');

let added = 0;
for (const name of clips) {
  const clip = (source.json.animations ?? []).find((animation) => animation.name === name);
  if (!clip) {
    console.error(`El origen no tiene el clip \`${name}\`.`);
    continue;
  }

  const tracks = collectTracks(source, clip);
  const duration = Math.max(
    ...[...tracks.values()].flatMap((track) => Object.values(track)).map((track) => track.input.at(-1))
  );
  const frames = bakeClip({
    name,
    clip,
    duration,
    tracks,
    source,
    target,
    sourceGraph,
    targetGraph,
    sourceRest,
    targetRest,
    targetByName,
    heightScale,
    originIndex,
    fps,
    whipScale,
    whipThickness,
    map
  });

  const existing = (target.json.animations ?? []).findIndex((animation) => animation.name === name);
  if (existing >= 0) {
    if (!args.force) {
      console.error(`El destino ya tiene \`${name}\`; usa --force para reemplazarlo.`);
      continue;
    }
    target.json.animations.splice(existing, 1);
  }

  const animation = writeAnimation(target, name, frames, targetGraph.joints);
  target.json.animations ??= [];
  target.json.animations.push(animation);
  added += 1;

  console.log(
    `${name}: ${duration.toFixed(3)} s · ${frames.times.length} fotogramas · ` +
      `${frames.rotations.size} huesos · raíz ${frames.rootDistance.toFixed(3)} u`
  );
}

if (added === 0) {
  console.log('Nada que escribir.');
  process.exit(0);
}

const output = args.write ? resolve(args.target) : args.out ? resolve(args.out) : null;
if (!output) {
  console.log('\nInforme solamente: usa --out <glb> o --write para guardar.');
  process.exit(0);
}
writeGlb(output, target);
const outputSize = readFileSync(output).length;
console.log(`\nEscrito: ${output}`);
console.log(
  `Tamaño: ${(outputSize / 1e6).toFixed(2)} MB (+${((outputSize - targetSize) / 1e6).toFixed(2)} MB)`
);

// ---------------------------------------------------------------------------

function parseArgs(argv) {
  const result = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--write') result.write = true;
    else if (arg === '--force') result.force = true;
    else if (arg.startsWith('--')) {
      result[arg.slice(2)] = argv[i + 1];
      i += 1;
    }
  }
  return result;
}

function readGlb(path) {
  const buffer = readFileSync(path);
  if (buffer.readUInt32LE(0) !== GLB_MAGIC) throw new Error(`${path}: no es un GLB`);
  let offset = 12;
  let json = null;
  let bin = Buffer.alloc(0);
  while (offset < buffer.length) {
    const length = buffer.readUInt32LE(offset);
    const type = buffer.readUInt32LE(offset + 4);
    const data = buffer.subarray(offset + 8, offset + 8 + length);
    if (type === JSON_CHUNK) json = JSON.parse(data.toString('utf8'));
    else if (type === BIN_CHUNK) bin = data;
    offset += 8 + length;
  }
  if (!json) throw new Error(`${path}: falta el chunk JSON`);
  return { json, bin };
}

function writeGlb(path, glb) {
  glb.json.buffers ??= [{}];
  glb.json.buffers[0].byteLength = glb.bin.length;

  let jsonBuffer = Buffer.from(JSON.stringify(glb.json), 'utf8');
  const jsonPadding = (4 - (jsonBuffer.length % 4)) % 4;
  if (jsonPadding) jsonBuffer = Buffer.concat([jsonBuffer, Buffer.alloc(jsonPadding, 0x20)]);

  const binPadding = (4 - (glb.bin.length % 4)) % 4;
  const binBuffer = binPadding ? Buffer.concat([glb.bin, Buffer.alloc(binPadding)]) : glb.bin;

  const total = 12 + 8 + jsonBuffer.length + 8 + binBuffer.length;
  const header = Buffer.alloc(12);
  header.writeUInt32LE(GLB_MAGIC, 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(total, 8);

  const jsonHeader = Buffer.alloc(8);
  jsonHeader.writeUInt32LE(jsonBuffer.length, 0);
  jsonHeader.writeUInt32LE(JSON_CHUNK, 4);

  const binHeader = Buffer.alloc(8);
  binHeader.writeUInt32LE(binBuffer.length, 0);
  binHeader.writeUInt32LE(BIN_CHUNK, 4);

  writeFileSync(path, Buffer.concat([header, jsonHeader, jsonBuffer, binHeader, binBuffer]));
}

function readAccessor(glb, index) {
  const accessor = glb.json.accessors[index];
  if (!accessor) throw new Error(`Accessor ${index} inexistente`);
  if (accessor.sparse) throw new Error(`Accessor ${index}: sparse no soportado`);
  const view = glb.json.bufferViews[accessor.bufferView];
  const components = {
    5120: 1,
    5121: 1,
    5122: 2,
    5123: 2,
    5125: 4,
    5126: 4
  }[accessor.componentType];
  const size = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }[accessor.type];
  const stride = view.byteStride ?? components * size;
  const base = (view.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
  const output = new Array(accessor.count);
  for (let i = 0; i < accessor.count; i += 1) {
    const values = new Array(size);
    for (let c = 0; c < size; c += 1) {
      const offset = base + i * stride + c * components;
      let value;
      if (accessor.componentType === 5126) value = glb.bin.readFloatLE(offset);
      else if (accessor.componentType === 5125) value = glb.bin.readUInt32LE(offset);
      else if (accessor.componentType === 5123) value = glb.bin.readUInt16LE(offset);
      else if (accessor.componentType === 5122) value = glb.bin.readInt16LE(offset);
      else if (accessor.componentType === 5121) value = glb.bin.readUInt8(offset);
      else value = glb.bin.readInt8(offset);
      if (accessor.normalized) {
        const max = { 5121: 255, 5123: 65535, 5120: 127, 5122: 32767 }[accessor.componentType];
        value = Math.max(-1, value / max);
      }
      values[c] = value;
    }
    output[i] = size === 1 ? values[0] : values;
  }
  return output;
}

function addAccessor(glb, values, type) {
  const size = { SCALAR: 1, VEC3: 3, VEC4: 4 }[type];
  const count = values.length;
  const data = Buffer.alloc(count * size * 4);
  let min;
  let max;
  for (let i = 0; i < count; i += 1) {
    const value = size === 1 ? [values[i]] : values[i];
    for (let c = 0; c < size; c += 1) {
      data.writeFloatLE(value[c], (i * size + c) * 4);
      if (size === 1) {
        min = min === undefined ? value[c] : Math.min(min, value[c]);
        max = max === undefined ? value[c] : Math.max(max, value[c]);
      }
    }
  }

  const offset = (glb.bin.length + 3) & ~3;
  if (offset > glb.bin.length) glb.bin = Buffer.concat([glb.bin, Buffer.alloc(offset - glb.bin.length)]);
  glb.bin = Buffer.concat([glb.bin, data]);
  glb.json.bufferViews ??= [];
  glb.json.bufferViews.push({
    buffer: 0,
    byteOffset: offset,
    byteLength: data.length
  });

  glb.json.accessors ??= [];
  const accessor = {
    bufferView: glb.json.bufferViews.length - 1,
    componentType: 5126,
    count,
    type
  };
  if (size === 1) {
    accessor.min = [min];
    accessor.max = [max];
  }
  glb.json.accessors.push(accessor);
  return glb.json.accessors.length - 1;
}

function graph(json) {
  const parentOf = new Map();
  const byName = new Map();
  const children = new Map();
  json.nodes.forEach((node, index) => {
    if (node.name && !byName.has(node.name)) byName.set(node.name, index);
    for (const child of node.children ?? []) {
      parentOf.set(child, index);
      if (!children.has(index)) children.set(index, []);
      children.get(index).push(child);
    }
  });

  const order = [];
  const visit = (index) => {
    order.push(index);
    for (const child of children.get(index) ?? []) visit(child);
  };
  for (const root of json.scenes?.[json.scene ?? 0]?.nodes ?? []) visit(root);
  for (let index = 0; index < json.nodes.length; index += 1) {
    if (!order.includes(index)) visit(index);
  }

  const joints = new Set();
  for (const skin of json.skins ?? []) for (const joint of skin.joints) joints.add(joint);

  return { parentOf, byName, order, joints };
}

function restWorldQuats(json, graph) {
  const world = new Map();
  for (const index of graph.order) {
    const local = json.nodes[index].rotation ?? IDENTITY;
    const parent = graph.parentOf.get(index);
    world.set(index, parent === undefined ? local : qmul(world.get(parent), local));
  }
  return world;
}

function collectTracks(glb, clip) {
  const tracks = new Map();
  for (const channel of clip.channels) {
    const node = channel.target.node;
    if (!tracks.has(node)) tracks.set(node, {});
    const sampler = clip.samplers[channel.sampler];
    if (sampler.interpolation === 'CUBICSPLINE') {
      throw new Error(`${clip.name}: interpolación CUBICSPLINE no soportada`);
    }
    tracks.get(node)[channel.target.path] = {
      input: readAccessor(glb, sampler.input),
      output: readAccessor(glb, sampler.output),
      interpolation: sampler.interpolation ?? 'LINEAR'
    };
  }
  return tracks;
}

function bakeClip(options) {
  const {
    duration,
    tracks,
    source,
    target,
    sourceGraph,
    targetGraph,
    sourceRest,
    targetRest,
    targetByName,
    heightScale,
    originIndex,
    fps,
    whipScale,
    whipThickness,
    map
  } = options;

  const sourceByName = sourceGraph.byName;
  const mapped = [];
  for (const [sourceName, targetName] of map) {
    const sourceIndex = sourceByName.get(sourceName);
    const targetIndex = targetByName.get(targetName);
    if (sourceIndex === undefined) {
      console.warn(`  aviso: el origen no tiene \`${sourceName}\``);
      continue;
    }
    if (targetIndex === undefined) {
      console.warn(`  aviso: el destino no tiene \`${targetName}\``);
      continue;
    }
    mapped.push({ sourceIndex, targetIndex, sourceName, targetName });
  }

  const sourceRoot = mapped.find((pair) => pair.targetName === 'origin')?.sourceIndex;
  if (sourceRoot === undefined) throw new Error('No hay un hueso raíz mapeado a `origin`');

  const rootTrack = tracks.get(sourceRoot)?.translation;
  const rootRest = source.json.nodes[sourceRoot].translation ?? [0, 0, 0];
  const restRotations = new Map(
    source.json.nodes.map((node, index) => [index, node.rotation ?? IDENTITY])
  );
  const rootRestPosition = worldPosition(source.json, sourceGraph, sourceRoot, restRotations);
  const samples = Math.max(1, Math.ceil(duration * fps));
  const times = new Array(samples + 1);
  for (let i = 0; i <= samples; i += 1) times[i] = Math.min(duration, i / fps);

  const rotations = new Map();
  for (const index of targetGraph.joints) rotations.set(index, []);
  const translations = new Map();
  for (const index of targetGraph.joints) translations.set(index, []);
  const scales = new Map();
  for (const index of targetGraph.joints) scales.set(index, []);
  const rootWorldDeltas = [];

  for (const time of times) {
    const sourceLocalRotations = new Map();
    for (const index of sourceGraph.order) {
      const track = tracks.get(index)?.rotation;
      sourceLocalRotations.set(
        index,
        track ? sampleTrack(track, time, 'rotation') : source.json.nodes[index].rotation ?? IDENTITY
      );
    }

    const sourceWorld = new Map();
    for (const index of sourceGraph.order) {
      const parent = sourceGraph.parentOf.get(index);
      const local = sourceLocalRotations.get(index);
      sourceWorld.set(index, parent === undefined ? local : qmul(sourceWorld.get(parent), local));
    }

    const deltas = new Map();
    for (const pair of mapped) {
      deltas.set(pair.sourceIndex, qmul(sourceWorld.get(pair.sourceIndex), qconj(sourceRest.get(pair.sourceIndex))));
    }

    const targetWorld = new Map();
    for (const index of targetGraph.order) {
      const parent = targetGraph.parentOf.get(index);
      const pair = mapped.find((candidate) => candidate.targetIndex === index);
      let world;
      if (pair) {
        world = qmul(deltas.get(pair.sourceIndex), targetRest.get(index));
      } else {
        const local = target.json.nodes[index].rotation ?? IDENTITY;
        world = parent === undefined ? local : qmul(targetWorld.get(parent), local);
      }
      targetWorld.set(index, world);

      if (targetGraph.joints.has(index)) {
        const local = parent === undefined ? world : qmul(qconj(targetWorld.get(parent)), world);
        rotations.get(index).push(local);
      }
    }

    for (const index of targetGraph.joints) {
      const rest = target.json.nodes[index].translation ?? [0, 0, 0];
      translations.get(index).push(rest);
      const scale = target.json.nodes[index].scale ?? [1, 1, 1];
      scales.get(index).push(scale);
    }

    const rootTranslation = rootTrack ? sampleTrack(rootTrack, time, 'translation') : rootRest;
    const rootPosition = worldPosition(
      source.json,
      sourceGraph,
      sourceRoot,
      sourceLocalRotations,
      new Map([[sourceRoot, rootTranslation]])
    );
    const worldDelta = [
      (rootPosition[0] - rootRestPosition[0]) * heightScale,
      (rootPosition[1] - rootRestPosition[1]) * heightScale,
      (rootPosition[2] - rootRestPosition[2]) * heightScale
    ];
    rootWorldDeltas.push(worldDelta);
  }

  // Los clips de Unite empiezan y acaban en una pose de combate que no coincide
  // con la de reposo. Se elimina la deriva lineal para que el ataque empiece y
  // termine en el mismo sitio y no desplace al actor al encadenar con el idle.
  const firstRoot = rootWorldDeltas[0];
  const lastRoot = rootWorldDeltas.at(-1);
  const parent = targetGraph.parentOf.get(originIndex);
  const parentRotation = parent === undefined ? IDENTITY : targetRest.get(parent);
  const rest = target.json.nodes[originIndex].translation ?? [0, 0, 0];
  let rootDistance = 0;
  for (let i = 0; i < rootWorldDeltas.length; i += 1) {
    const t = rootWorldDeltas.length > 1 ? i / (rootWorldDeltas.length - 1) : 0;
    const drift = [
      firstRoot[0] + (lastRoot[0] - firstRoot[0]) * t,
      firstRoot[1] + (lastRoot[1] - firstRoot[1]) * t,
      firstRoot[2] + (lastRoot[2] - firstRoot[2]) * t
    ];
    const delta = [
      rootWorldDeltas[i][0] - drift[0],
      rootWorldDeltas[i][1] - drift[1],
      rootWorldDeltas[i][2] - drift[2]
    ];
    const localDelta = rotate(qconj(parentRotation), delta);
    translations.get(originIndex)[i] = [
      rest[0] + localDelta[0],
      rest[1] + localDelta[1],
      rest[2] + localDelta[2]
    ];
    rootDistance = Math.max(rootDistance, Math.hypot(...delta));
  }

  // Los látigos del modelo de GF son más cortos que los de Unite. Se escala el
  // hueso raíz de cada cadena para que ocupen un espacio parecido al original;
  // el resto de la cadena hereda la escala.
  for (const name of ['left_feeler_01', 'right_feeler_01']) {
    const index = targetByName.get(name);
    if (index !== undefined) {
      scales.set(
        index,
        times.map(() => [whipScale, whipThickness, whipThickness])
      );
    }
  }

  return { times, rotations, translations, scales, rootDistance };
}

function worldPosition(json, graph, index, localRotations, overrides = new Map()) {
  const chain = [];
  for (let current = index; current !== undefined; current = graph.parentOf.get(current)) chain.push(current);
  chain.reverse();

  let position = [0, 0, 0];
  let rotation = IDENTITY;
  for (const current of chain) {
    const translation = overrides.get(current) ?? json.nodes[current].translation ?? [0, 0, 0];
    const local = localRotations.get(current) ?? json.nodes[current].rotation ?? IDENTITY;
    position = [
      position[0] + rotate(rotation, translation)[0],
      position[1] + rotate(rotation, translation)[1],
      position[2] + rotate(rotation, translation)[2]
    ];
    rotation = qmul(rotation, local);
  }
  return position;
}

function writeAnimation(glb, name, frames, joints) {
  const timeAccessor = addAccessor(glb, frames.times, 'SCALAR');
  const samplers = [];
  const channels = [];

  for (const index of joints) {
    const rotations = frames.rotations.get(index);
    if (!rotations) continue;
    for (let i = 1; i < rotations.length; i += 1) {
      const previous = rotations[i - 1];
      const current = rotations[i];
      if (previous[0] * current[0] + previous[1] * current[1] + previous[2] * current[2] + previous[3] * current[3] < 0) {
        rotations[i] = [-current[0], -current[1], -current[2], -current[3]];
      }
    }
    const output = addAccessor(glb, rotations, 'VEC4');
    samplers.push({ input: timeAccessor, output, interpolation: 'LINEAR' });
    channels.push({ sampler: samplers.length - 1, target: { node: index, path: 'rotation' } });
  }

  for (const index of joints) {
    const translations = frames.translations.get(index);
    if (!translations) continue;
    const output = addAccessor(glb, translations, 'VEC3');
    samplers.push({ input: timeAccessor, output, interpolation: 'LINEAR' });
    channels.push({ sampler: samplers.length - 1, target: { node: index, path: 'translation' } });
  }

  for (const index of joints) {
    const scales = frames.scales.get(index);
    if (!scales) continue;
    const output = addAccessor(glb, scales, 'VEC3');
    samplers.push({ input: timeAccessor, output, interpolation: 'LINEAR' });
    channels.push({ sampler: samplers.length - 1, target: { node: index, path: 'scale' } });
  }

  return { name, samplers, channels };
}

function sampleTrack(track, time, kind) {
  const input = track.input;
  if (time <= input[0]) return track.output[0];
  if (time >= input[input.length - 1]) return track.output[track.output.length - 1];

  let low = 0;
  let high = input.length - 1;
  while (low + 1 < high) {
    const middle = (low + high) >> 1;
    if (input[middle] <= time) low = middle;
    else high = middle;
  }
  const a = track.output[low];
  if (track.interpolation === 'STEP') return a;
  const span = input[high] - input[low];
  const t = span > 0 ? (time - input[low]) / span : 0;
  const b = track.output[high];
  if (kind === 'rotation') return qslerp(a, b, t);
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function meshHeight(json) {
  let min = Infinity;
  let max = -Infinity;
  for (const mesh of json.meshes ?? []) {
    for (const primitive of mesh.primitives) {
      const accessor = json.accessors[primitive.attributes.POSITION];
      if (!accessor?.min) continue;
      min = Math.min(min, accessor.min[1]);
      max = Math.max(max, accessor.max[1]);
    }
  }
  if (!Number.isFinite(min) || !Number.isFinite(max) || max <= min) {
    throw new Error('No se pudo medir la altura de la malla');
  }
  return max - min;
}

function qmul(a, b) {
  return [
    a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1],
    a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
    a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3],
    a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]
  ];
}

function qconj(q) {
  return [-q[0], -q[1], -q[2], q[3]];
}

function qnormalize(q) {
  const length = Math.hypot(q[0], q[1], q[2], q[3]) || 1;
  return [q[0] / length, q[1] / length, q[2] / length, q[3] / length];
}

function qslerp(a, b, t) {
  let cosine = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3];
  let target = b;
  if (cosine < 0) {
    cosine = -cosine;
    target = [-b[0], -b[1], -b[2], -b[3]];
  }
  if (cosine > 0.9995) {
    return qnormalize([
      a[0] + (target[0] - a[0]) * t,
      a[1] + (target[1] - a[1]) * t,
      a[2] + (target[2] - a[2]) * t,
      a[3] + (target[3] - a[3]) * t
    ]);
  }
  const angle = Math.acos(Math.min(1, cosine));
  const sine = Math.sin(angle);
  const weightA = Math.sin((1 - t) * angle) / sine;
  const weightB = Math.sin(t * angle) / sine;
  return qnormalize([
    a[0] * weightA + target[0] * weightB,
    a[1] * weightA + target[1] * weightB,
    a[2] * weightA + target[2] * weightB,
    a[3] * weightA + target[3] * weightB
  ]);
}

function rotate(q, vector) {
  const [x, y, z, w] = q;
  const ix = w * vector[0] + y * vector[2] - z * vector[1];
  const iy = w * vector[1] + z * vector[0] - x * vector[2];
  const iz = w * vector[2] + x * vector[1] - y * vector[0];
  const iw = -x * vector[0] - y * vector[1] - z * vector[2];
  return [
    ix * w + iw * -x + iy * -z - iz * -y,
    iy * w + iw * -y + iz * -x - ix * -z,
    iz * w + iw * -z + ix * -y - iy * -x
  ];
}
