// Writes the version and file fingerprints into sw.js, so phones fetch the update.
// Run after changing any file: node dev/stamp.mjs    (--check only reports)
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const at = f => fileURLToPath(new URL(`../${f}`, import.meta.url));
const FILES = ['./', 'index.html', 'style.css', 'text.js', 'levels.js', 'tiles.js', 'scenes.js', 'effects.js', 'game.js',
  'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-mask.png'];
const all = createHash('sha256');
const lines = FILES.map(f => {
  const body = readFileSync(at(f === './' ? 'index.html' : f));
  if (!f.endsWith('.png') && body.includes('\r\n')) throw new Error(`${f} has Windows line endings; GitHub would serve it differently`);
  all.update(f).update(body);
  return `  '${f === './' ? f : `./${f}`}': 'sha256-${createHash('sha256').update(body).digest('base64')}',`;
});
const old = readFileSync(at('sw.js'), 'utf8');
// The worker's own code counts too, but not the lines written here.
const code = old.replace(/const VERSION = .*\n/, '').replace(/const FILES = \{[^}]*\};\n/, '');
const print = all.update(code).digest('hex').slice(0, 8);
if (old.includes(`-${print}'`) && lines.every(l => old.includes(l))) { console.log('sw.js is up to date'); process.exit(0); }
if (process.argv.includes('--check')) { console.log('sw.js is out of date: run node dev/stamp.mjs'); process.exit(1); }
const d = new Date(), two = n => String(n).padStart(2, '0');
const version = `mahjong-${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}-${print}`;
writeFileSync(at('sw.js'), old.replace(/const VERSION = .*\n/, `const VERSION = '${version}';\n`).replace(/const FILES = \{[^}]*\};\n/, `const FILES = {\n${lines.join('\n')}\n};\n`));
console.log(`stamped ${version}`);
