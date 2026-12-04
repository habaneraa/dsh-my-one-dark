import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { root } from './build.mjs';
import { pack } from './pack.mjs';
import { parseArchiveArg, verify } from './verify.mjs';

const argv = process.argv.slice(2);
const release = argv[0] === '--release';
const archive = parseArchiveArg(release ? argv.slice(1) : argv);
if (release && !archive) throw new Error('Release checks require --dsh-asar <path> or --dsh-dir <installed CLI directory>');
for (const step of [
  ['--check', join(root, 'index.js')],
  ['--check', join(root, 'client.js')],
  // Direct node:test execution runs in this process; --test would spawn a pipe-captured worker.
  [join(root, 'tests/theme.test.mjs')],
]) {
  // Inherit stdio: no child-process pipe capture, no sandbox named-pipe dependency.
  const result = spawnSync(process.execPath, step, { cwd: root, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
await verify({ archive });
if (release) await pack();
console.log(archive
  ? 'Source and DSH installation checks passed. Installation and visual QA were not performed.'
  : 'Offline source checks passed. No DSH host inspected.');
