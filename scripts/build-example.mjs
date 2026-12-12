// Builds examples/vite-app against the packed tarball (the dependency on the published version is replaced), so the example
// keeps working with every change. Run in CI; needs network access.
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const run = (cmd, args, cwd) =>
  execFileSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'inherit', 'inherit'],
  });
const root = resolve(import.meta.dirname, '..');
const tmp = mkdtempSync(join(tmpdir(), 'example-'));
run('npm', ['run', 'types'], root);
run('npm', ['pack', '--pack-destination', tmp], root);
const tarball = join(
  tmp,
  readdirSync(tmp).find((f) => f.endsWith('.tgz')),
);
const app = join(tmp, 'app');
cpSync(join(root, 'examples/vite-app'), app, {
  recursive: true,
  filter: (src) => !src.includes('node_modules'),
});
run('npm', ['install', '--no-audit', '--no-fund', tarball], app);
run('npm', ['run', 'build'], app);
console.log('example builds');
