// Packs the library, installs the tarball in a scratch project and checks that a bundler can build a consumer that uses it
// and that the bundle runs. Usage: node scripts/smoke-bundler.mjs <esbuild|webpack> <rxjs-version> <redux-observable-version>
// The bundler is installed in the scratch project, not in this repository. Run it in CI; it needs network access.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const [bundler, rxjs, observable] = process.argv.slice(2);
const versions = {
  esbuild: 'esbuild@0.28.2',
  webpack: 'webpack@5.113.0 webpack-cli@7.3.3',
};
if (!versions[bundler] || !rxjs || !observable) {
  console.error(
    'usage: smoke-bundler.mjs <esbuild|webpack> <rxjs> <redux-observable>',
  );
  process.exit(2);
}
const run = (cmd, args, cwd) =>
  execFileSync(cmd, args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'inherit'],
  });

const root = resolve(import.meta.dirname, '..');
const tmp = mkdtempSync(join(tmpdir(), 'smoke-'));
run('npm', ['run', 'types'], root);
run('npm', ['pack', '--pack-destination', tmp], root);
const tarball = join(
  tmp,
  readdirSync(tmp).find((f) => f.endsWith('.tgz')),
);

writeFileSync(
  join(tmp, 'package.json'),
  JSON.stringify({ name: 'smoke', private: true, type: 'module' }),
);
run(
  'npm',
  [
    'install',
    '--no-audit',
    '--no-fund',
    tarball,
    `rxjs@${rxjs}`,
    `redux-observable@${observable}`,
    'redux@4.2.1',
    ...versions[bundler].split(' '),
  ],
  tmp,
);

writeFileSync(
  join(tmp, 'entry.js'),
  `import { Subject, of } from 'rxjs';
import { buildEpic, successType, errorType } from '@pcmnac/redux-fetch-epic-builder';

const epic = buildEpic('X', (action) => Promise.resolve(action.n * 2));
const action$ = new Subject();
const out = [];
epic(action$, { value: {} }).subscribe((a) => out.push(a));
action$.next({ type: 'X', n: 21 });
await new Promise((r) => setTimeout(r, 10));
if (out.length !== 1 || out[0].type !== successType('X') || out[0].payload !== 42) {
  throw new Error('unexpected output ' + JSON.stringify(out) + errorType('X'));
}
console.log('bundle ok');
`,
);

if (bundler === 'esbuild') {
  run(
    'npx',
    [
      'esbuild',
      'entry.js',
      '--bundle',
      '--format=esm',
      '--platform=node',
      '--outfile=out.mjs',
    ],
    tmp,
  );
} else {
  writeFileSync(
    join(tmp, 'webpack.config.mjs'),
    `export default { mode: 'production', module: { rules: [{ test: /\\.m?js$/, resolve: { fullySpecified: false } }] }, entry: './entry.js', target: 'node', experiments: { outputModule: true }, output: { filename: 'out.mjs', module: true, chunkFormat: 'module', library: { type: 'module' } } };`,
  );
  run('npx', ['webpack', '--config', 'webpack.config.mjs'], tmp);
  run('mv', ['dist/out.mjs', 'out.mjs'], tmp);
}
const result = run('node', ['out.mjs'], tmp).trim();
if (result !== 'bundle ok') throw new Error(`bundle printed: ${result}`);
console.log(
  `${bundler} with rxjs ${rxjs} and redux-observable ${observable}: ok`,
);
