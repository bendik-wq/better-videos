// Pakker public/ inn i Workeren, så alt legges ut i ett kall uten egen filopplasting.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const type = { html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml' };
const filer = {};
for (const f of readdirSync('public').sort()) {
  const tekst = readFileSync('public/' + f, 'utf8'), sti = { 'index.html': '/', 'tv.html': '/tv' }[f] || '/' + f;
  filer[sti] = { type: type[f.split('.').pop()] + ';charset=utf-8', etag: `"${createHash('sha256').update(tekst).digest('hex').slice(0, 16)}"`, tekst };
}
writeFileSync('src/filer.gen.js', 'export default ' + JSON.stringify(filer) + ';\n');
