// Every component keeps its HTML in its own file (D46 of Musa). Exits with 1 if one is written inside a .ts file.
//   npm run templates
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = process.argv[2] ?? 'src/app';
const files = readdirSync(root, { recursive: true })
  .map(String)
  .filter((file) => file.endsWith('.ts') && !file.endsWith('.spec.ts'));
const offenders = files.filter((file) => /^\s*(template|styles):/m.test(readFileSync(join(root, file), 'utf8')));

if (offenders.length) {
  console.error(offenders.map((file) => `${file}: its HTML and styles go in their own files (templateUrl, styleUrl)`).join('\n'));
  process.exit(1);
}
console.log(`Templates: ${files.length} files, none with HTML inside.`);
