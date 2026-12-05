// Deterministic, dependency-free npm-compatible .tgz writer. No install/lifecycle scripts.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build, root } from './build.mjs';

function tarHeader(name, length) {
  if (Buffer.byteLength(name) > 100) throw new Error('Tar path too long: ' + name);
  const out = Buffer.alloc(512);
  const text = (value, offset, size) => out.write(value, offset, size, 'ascii');
  const octal = (value, offset, size) => text(value.toString(8).padStart(size - 1, '0') + '\0', offset, size);
  text(name, 0, 100); octal(0o644, 100, 8); octal(0, 108, 8); octal(0, 116, 8);
  octal(length, 124, 12); octal(0, 136, 12); out.fill(32, 148, 156);
  text('0', 156, 1); text('ustar\0', 257, 6); text('00', 263, 2);
  const sum = out.reduce((a,b) => a + b, 0);
  text(sum.toString(8).padStart(6, '0') + '\0 ', 148, 8);
  return out;
}

export async function pack() {
  await build({ check: true });
  const pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
  const files = ['package.json', ...pkg.files].sort();
  if (new Set(files).size !== files.length) throw new Error('Duplicate package path');
  const blocks = [];
  for (const name of files) {
    if (name.includes('..') || name.startsWith('/')) throw new Error('Unsafe package path: ' + name);
    const bytes = await readFile(join(root, name));
    blocks.push(tarHeader('package/' + name, bytes.length), bytes, Buffer.alloc((512 - bytes.length % 512) % 512));
  }
  blocks.push(Buffer.alloc(1024));
  const bytes = gzipSync(Buffer.concat(blocks), { level: 9 });
  const filename = `${pkg.name.replace(/^@/, '').replace(/\//g, '-')}-${pkg.version}.tgz`;
  await mkdir(join(root, 'dist'), { recursive: true });
  await writeFile(join(root, 'dist', filename), bytes);
  const result = { filename, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), files };
  await writeFile(join(root, 'dist/package-contents.json'), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result, null, 2));
  return result;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await pack();
