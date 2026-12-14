#!/usr/bin/env node
/**
 * Genera clips de locomoción para los casteos con movimiento.
 *
 * Para cada GLB con un clip `walk` crea:
 *
 * - `strafe_left01_loop`: el walk con las patas giradas -90° en el mundo.
 * - `strafe_right01_loop`: el walk con las patas giradas +90°.
 * - `backwalk01_loop`: el walk reproducido al revés (retroceso).
 *
 * En los dos `strafe` la articulación inferior se contrarrota para que la
 * espinilla y el pie sigan mirando al frente. El resultado es un horneado de la
 * misma aproximación procedural que usa el runtime, pero como clip: la base ya
 * no necesita girar huesos cada frame.
 *
 * Uso:
 *   node tools/models/generate-cast-locomotion.mjs
 *   node tools/models/generate-cast-locomotion.mjs --only pm0004 --write
 *   node tools/models/generate-cast-locomotion.mjs --write --force
 *
 * Opciones:
 *   --input <dir>  carpeta raíz de modelos (por defecto public/models)
 *   --only <id>    limita a una carpeta (`pm0004` o `0004`)
 *   --fps <n>      muestras por segundo al hornear (por defecto 30)
 *   --write        escribe los GLB; sin esto solo muestra el informe
 *   --force        reemplaza clips que ya existan. No compacta el bin: los
 *                  accessors antiguos quedan huérfanos. Para un GLB limpio,
 *                  parte del original (`git checkout -- public/models`) y
 *                  vuelve a generar sin `--force`.
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const GLB_MAGIC = 0x46546c67;
const JSON_CHUNK = 0x4e4f534a;
const BIN_CHUNK = 0x004e4942;
const IDENTITY = [0, 0, 0, 1];

/**
 * Voladores y levitadores de `AIRBORNE_MODELS` (`src/game/modelCatalog.ts`).
 * No usan ciclo de patas; generar clips para ellos solo ocuparía espacio.
 * Actualizar esta lista si cambia la del catálogo.
 */
const AIRBORNE = new Set([
  '0130',
  '0144',
  '0145',
  '0146',
  '0149',
  '0151',
  '0227',
  '0249',
  '0250',
  '0251',
  '0330',
  '0350',
  '0382',
  '0384',
  '0487',
  '0491'
]);

const args = parseArgs(process.argv.slice(2));
const input = resolve(args.input ?? 'public/models');
const only = args.only?.replace(/^pm/i, '').padStart(4, '0');
const write = args.write === true;
const force = args.force === true;
const fps = Math.max(1, Number(args.fps ?? 30));

const files = collectGlbs(input, only);
if (files.length === 0) {
  console.error(`No hay GLB en ${input}${only ? ` para ${only}` : ''}.`);
  process.exit(1);
}

let totalAdded = 0;
let totalBytes = 0;
for (const file of files) {
  const before = readFileSync(file).length;
  const glb = readGlb(file);
  const added = generate(glb, file);
  if (added.length === 0) continue;
  totalAdded += added.length;
  console.log(
    `${file.replace(/\\/g, '/')}: ${added.join(', ')}` +
      (write ? '' : ' (informe)')
  );
  if (!write) continue;
  writeGlb(file, glb);
  const after = readFileSync(file).length;
  totalBytes += Math.max(0, after - before);
  console.log(
    `  ${(before / 1e6).toFixed(2)} MB -> ${(after / 1e6).toFixed(2)} MB`
  );
}

console.log(
  `\n${totalAdded} clips ${write ? 'escritos' : 'pendientes'}` +
    (write ? ` · +${(totalBytes / 1e6).toFixed(2)} MB` : '')
);
if (!write && totalAdded > 0) {
  console.log('Usa --write para guardar los cambios.');
}

// ---------------------------------------------------------------------------

function generate(glb, file) {
  const json = glb.json;
  const animations = json.animations ?? [];
  const walk = findWalkClip(animations);
  if (!walk) return [];

  const graph = graphOf(json);
  const tracks = collectTracks(glb, walk);
  const duration = Math.max(
    ...[...tracks.values()].flatMap((track) =>
      Object.values(track).map((channel) => channel.input.at(-1) ?? 0)
    )
  );
  if (!(duration > 0)) return [];

  const legs = findLegs(json, graph);
  // Algunos rigs dejan la pata izquierda en huesos auxiliares que no están en
  // `skins[].joints` (`left_leg_01`) y la piel cuelga de sus hijos `_scale`.
  // Hay que escribir también esos huesos animados o la pata no se mueve.
  const writeNodes = new Set([...graph.joints, ...tracks.keys()]);
  for (const leg of legs) {
    writeNodes.add(leg.leg);
    if (leg.lower !== undefined) writeNodes.add(leg.lower);
    if (leg.foot !== undefined) writeNodes.add(leg.foot);
  }
  const nodeOrder = graph.order.filter((index) => writeNodes.has(index));

  const requested = [];
  if (legs.length > 0) {
    requested.push(
      { name: 'strafe_left01_loop', yaw: -Math.PI / 2 },
      { name: 'strafe_right01_loop', yaw: Math.PI / 2 }
    );
  }
  requested.push({ name: 'backwalk01_loop', yaw: 0, reverse: true });

  const added = [];
  for (const clip of requested) {
    const existing = animations.findIndex(
      (animation) => animation.name === clip.name
    );
    if (existing >= 0 && !force) continue;
    if (existing >= 0) animations.splice(existing, 1);

    const frames = sampleFrames(
      glb,
      graph,
      tracks,
      duration,
      legs,
      clip,
      nodeOrder
    );
    animations.push(writeAnimation(glb, clip.name, frames, nodeOrder));
    added.push(clip.name);
  }
  json.animations = animations;
  return added;
}

function findWalkClip(animations) {
  const candidates = animations.filter(
    (animation) =>
      animation.name &&
      /walk/i.test(animation.name) &&
      !/backwalk/i.test(animation.name)
  );
  return (
    candidates.find((animation) => /walk0?1_loop/i.test(animation.name)) ??
    candidates.find((animation) => /^walk$/i.test(animation.name)) ??
    candidates[0] ??
    null
  );
}

function sampleFrames(glb, graph, tracks, duration, legs, clip, nodeOrder) {
  const count = Math.max(1, Math.ceil(duration * fps));
  const times = new Array(count + 1);
  const rotations = new Map();
  const translations = new Map();
  const scales = new Map();
  for (const index of nodeOrder) {
    rotations.set(index, []);
    translations.set(index, []);
    scales.set(index, []);
  }

  const yaw = clip.yaw ? axisAngleY(clip.yaw) : null;

  for (let frame = 0; frame <= count; frame += 1) {
    const time = Math.min(duration, frame / fps);
    times[frame] = time;
    const sampleTime = clip.reverse ? duration - time : time;

    const localRotations = new Map();
    for (const index of graph.order) {
      const node = glb.json.nodes[index];
      const track = tracks.get(index)?.rotation;
      localRotations.set(
        index,
        track ? sampleTrack(track, sampleTime, 'rotation') : node.rotation ?? IDENTITY
      );
    }

    if (yaw) {
      const world = worldRotations(graph, localRotations);
      for (const leg of legs) {
        const legWorld = world.get(leg.leg) ?? IDENTITY;
        const desired = qmul(yaw, legWorld);
        const parent = graph.parentOf.get(leg.leg);
        const parentWorld = parent === undefined ? IDENTITY : world.get(parent) ?? IDENTITY;
        localRotations.set(leg.leg, qmul(qconj(parentWorld), desired));

        // La articulación inferior conserva su mundo original: el muslo se
        // abre, pero la espinilla y el pie no giran con él.
        const counter = leg.lower ?? leg.foot;
        if (counter === undefined) continue;
        const counterWorld = world.get(counter) ?? IDENTITY;
        localRotations.set(counter, qmul(qconj(desired), counterWorld));
      }
    }

    for (const index of nodeOrder) {
      const node = glb.json.nodes[index];
      const track = tracks.get(index);
      rotations.get(index).push(localRotations.get(index) ?? node.rotation ?? IDENTITY);
      translations
        .get(index)
        .push(
          track?.translation
            ? sampleTrack(track.translation, sampleTime, 'translation')
            : node.translation ?? [0, 0, 0]
        );
      scales
        .get(index)
        .push(
          track?.scale
            ? sampleTrack(track.scale, sampleTime, 'translation')
            : node.scale ?? [1, 1, 1]
        );
    }
  }

  return { times, rotations, translations, scales };
}

function worldRotations(graph, localRotations) {
  const world = new Map();
  for (const index of graph.order) {
    const parent = graph.parentOf.get(index);
    const local = localRotations.get(index) ?? IDENTITY;
    world.set(index, parent === undefined ? local : qmul(world.get(parent), local));
  }
  return world;
}

function findLegs(json, graph) {
  const legs = [];
  for (const index of graph.order) {
    const name = json.nodes[index]?.name ?? '';
    if (!isLegRootName(name)) continue;
    const foot = findFoot(index, json, graph);
    const lower = foot === undefined ? undefined : childOnPath(index, foot, graph);
    legs.push({ leg: index, lower, foot });
  }
  return legs;
}

function findFoot(root, json, graph) {
  const children = json.nodes[root]?.children ?? [];
  for (const child of children) {
    if (isFootName(json.nodes[child]?.name ?? '')) return child;
    const nested = findFoot(child, json, graph);
    if (nested !== undefined) return nested;
  }
  return undefined;
}

function childOnPath(root, target, graph) {
  let current = target;
  while (current !== undefined && graph.parentOf.get(current) !== root) {
    current = graph.parentOf.get(current);
  }
  return current;
}

function isLegRootName(name) {
  return (
    /^(left|right)_leg_0?1(_\d+)?$/i.test(name) ||
    /^(left|right)_thigh$/i.test(name) ||
    /^[LR]Thigh$/.test(name)
  );
}

function isFootName(name) {
  return /^(left|right)_foot(_\d+)?$/i.test(name) || /^[LR]Foot$/.test(name);
}

// ---------------------------------------------------------------------------
// GLB y animación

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

function collectGlbs(root, only) {
  const files = [];
  const visit = (dir) => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      const stats = statSync(full);
      if (stats.isDirectory()) {
        if (name === 'items') continue;
        if (/^pm\d{4}$/i.test(name)) {
          if (only && !name.toLowerCase().endsWith(only)) continue;
          if (AIRBORNE.has(name.slice(2))) continue;
          for (const file of readdirSync(full)) {
            if (file.toLowerCase().endsWith('.glb')) files.push(join(full, file));
          }
        } else {
          visit(full);
        }
      }
    }
  };
  visit(root);
  return files.sort();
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
  const components = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 }[
    accessor.componentType
  ];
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
        const max = { 5121: 255, 5123: 65535, 5120: 127, 5122: 32767 }[
          accessor.componentType
        ];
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

function graphOf(json) {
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
      if (
        previous[0] * current[0] +
          previous[1] * current[1] +
          previous[2] * current[2] +
          previous[3] * current[3] <
        0
      ) {
        rotations[i] = [-current[0], -current[1], -current[2], -current[3]];
      }
    }
    const output = addAccessor(glb, rotations, 'VEC4');
    samplers.push({ input: timeAccessor, output, interpolation: 'LINEAR' });
    channels.push({
      sampler: samplers.length - 1,
      target: { node: index, path: 'rotation' }
    });
  }

  for (const index of joints) {
    const translations = frames.translations.get(index);
    if (!translations) continue;
    const output = addAccessor(glb, translations, 'VEC3');
    samplers.push({ input: timeAccessor, output, interpolation: 'LINEAR' });
    channels.push({
      sampler: samplers.length - 1,
      target: { node: index, path: 'translation' }
    });
  }

  for (const index of joints) {
    const scales = frames.scales.get(index);
    if (!scales) continue;
    const output = addAccessor(glb, scales, 'VEC3');
    samplers.push({ input: timeAccessor, output, interpolation: 'LINEAR' });
    channels.push({
      sampler: samplers.length - 1,
      target: { node: index, path: 'scale' }
    });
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

function axisAngleY(angle) {
  const half = angle / 2;
  return [0, Math.sin(half), 0, Math.cos(half)];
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
