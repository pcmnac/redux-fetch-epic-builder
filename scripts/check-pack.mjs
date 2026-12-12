// Fails if the tarball npm would publish lacks the sources or the generated type definitions (run `npm run types` first).
// `ignore-scripts=true` in .npmrc disables `prepack`, so types are generated explicitly, never implicitly.
import { execFileSync } from 'node:child_process';

const out = execFileSync('npm', ['pack', '--dry-run', '--json'], {
  encoding: 'utf8',
});
const files = JSON.parse(out)[0].files.map((f) => f.path);
const required = [
  'src/index.js',
  'types/index.d.ts',
  'skills/redux-fetch-epic-builder/SKILL.md',
  'llms.txt',
  'package.json',
  'README.md',
  'LICENSE',
];
const missing = required.filter((f) => !files.includes(f));
const unexpected = files.filter(
  (f) => !/^(src|types|skills)\//.test(f) && !required.includes(f),
);

if (missing.length > 0 || unexpected.length > 0) {
  console.error(
    `missing: ${missing.join(', ') || '-'}\nunexpected: ${unexpected.join(', ') || '-'}`,
  );
  process.exit(1);
}
console.log(`package ok (${files.length} files)`);
