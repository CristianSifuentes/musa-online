// The structure of ARCHITECTURE.md, as far as reading the code can tell (D47 to D49 of Musa). Exits with 1 if a rule is broken.
//   npm run boundaries            checks src/app
//   node tools/boundaries.mjs X   checks another folder (to see a rule fail on a copy)
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const root = resolve(process.argv[2] ?? 'src/app');
const files = readdirSync(root, { recursive: true })
  .map(String)
  .filter((file) => file.endsWith('.ts') && !file.endsWith('.spec.ts'));

// What each layer may import, besides itself.
const ALLOWED = { features: ['core', 'shared'], core: ['shared'], shared: [] };
const SHELL = ['app.component.ts', 'app.config.ts', 'app.routes.ts'];
const layerOf = (file) => file.split('/')[0];
const featureOf = (file) => file.split('/')[1];

const problems = [];

// A component's files live together and alone, in a folder with its name (D50). The root component stays in src/app.
const all = readdirSync(root, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => relative(root, join(entry.parentPath, entry.name)));
const nameOf = (file) => file.split('/').at(-1).split('.')[0];
for (const file of all.filter((f) => /\.(html|css)$/.test(f) && f.includes('/'))) {
  const name = nameOf(file);
  const parts = dirname(file).split('/');
  const alone = all.every((other) => dirname(other) !== dirname(file) || nameOf(other) === name);
  if (parts.at(-1) !== name || !alone) {
    const folder = (parts.at(-1) === name ? parts.slice(0, -1) : parts).join('/');
    problems.push(`${file}: goes in ${folder}/${name}/, alone with its own files`);
  }
}
for (const file of files) {
  const code = readFileSync(join(root, file), 'utf8');
  const layer = layerOf(file);
  if (!ALLOWED[layer] && !SHELL.includes(file)) problems.push(`${file}: belongs in core, shared or features`);

  for (const [, type, target] of code.matchAll(/(?:import (type )?[^;]*? from|import\()\s*'(\.[^']+)'/g)) {
    const to = relative(root, resolve(root, dirname(file), target));
    if (!ALLOWED[layer]) continue;
    if (layer === 'features' && layerOf(to) === 'features' && featureOf(to) !== featureOf(file)) {
      problems.push(`${file}: a feature imports another one (${to})`);
    } else if (layerOf(to) !== layer && !ALLOWED[layer].includes(layerOf(to))) {
      // shared may know the shape of the data, never who brings it.
      if (!(layer === 'shared' && type && to.startsWith('core/models/'))) problems.push(`${file}: ${layer} can't import ${to}`);
    }
  }

  // Pages talk to the services; a component only receives and emits.
  if (/(^|\/)components\//.test(file) && /httpResource|\/services\//.test(code)) problems.push(`${file}: a component doesn't call services; its page does`);
  if (/\bHttpClient\b/.test(code) && !/(^|\/)services\//.test(file)) problems.push(`${file}: writing to Musa goes in a service`);
  if (file === 'app.routes.ts' && /loadComponent/.test(code)) problems.push(`${file}: pages go in their feature's routes (loadChildren)`);
  if (/^\s*(template|styles):/m.test(code)) problems.push(`${file}: its HTML and styles go in their own files (templateUrl, styleUrl)`);
}

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`Boundaries: ${files.length} files, no rule broken.`);
