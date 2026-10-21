import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { build, root } from './build.mjs';
import { verify } from './verify.mjs';
await build();
for (const args of [
  ['--check', join(root, 'index.js')],
  ['--check', join(root, 'client.js')],
  // Direct node:test execution runs in this process; --test would spawn a pipe-captured worker.
  [join(root, 'tests/theme.test.mjs')],
]) {
  // Inherit stdio: no child-process pipe capture, no sandbox named-pipe dependency.
  const result = spawnSync(process.execPath, args, { cwd: root, stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
await verify();
console.log('All offline checks passed. No plugin installed and no browser rendering claimed.');
