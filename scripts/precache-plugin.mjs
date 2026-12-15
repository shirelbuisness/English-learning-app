// Vite build plugin: lists every file the app needs (bundle + public assets incl. audio),
// writes /precache-manifest.json and generates /sw.js from scripts/sw-template.js.
// No dependencies beyond Node.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

function walk(dir) {
  let out = [];
  let entries = [];
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of entries) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) out = out.concat(walk(full));
    else out.push(full);
  }
  return out;
}

export function precachePlugin() {
  let publicDir = '';
  return {
    name: 'ela-precache',
    apply: 'build',
    enforce: 'post',
    configResolved(config) {
      publicDir = config.publicDir;
    },
    generateBundle(_options, bundle) {
      const hash = createHash('sha256');
      const urls = new Set(['/index.html']);
      for (const [fileName, output] of Object.entries(bundle)) {
        if (fileName.endsWith('.map')) continue;
        urls.add('/' + fileName);
        hash.update(fileName);
        if (output.type === 'asset') hash.update(typeof output.source === 'string' ? output.source : Buffer.from(output.source));
        else hash.update(output.code);
      }
      for (const file of walk(publicDir).sort()) {
        const rel = relative(publicDir, file).split(sep).join('/');
        urls.add('/' + rel);
        hash.update(rel);
        hash.update(readFileSync(file));
      }
      const manifest = { version: hash.digest('hex').slice(0, 16), urls: [...urls].sort() };
      const template = readFileSync(new URL('./sw-template.js', import.meta.url), 'utf8');
      this.emitFile({ type: 'asset', fileName: 'precache-manifest.json', source: JSON.stringify(manifest) });
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: template.replace('__PRECACHE_MANIFEST__', JSON.stringify(manifest)) });
    },
  };
}
