// Lager 3D-bokstavene, bunter 3D-koden og pakker alt inn i Workeren, så alt legges ut i ett kall.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { build } from 'esbuild';
import opentype from 'opentype.js';

// Titan One (OFL) blir til omrisspunkter i formatet Three.js leser. Endepunktet står før kontrollpunktene.
const woff = readFileSync('node_modules/@fontsource/titan-one/files/titan-one-latin-400-normal.woff');
const font = opentype.parse(woff.buffer.slice(woff.byteOffset, woff.byteOffset + woff.byteLength)), glyphs = {};
for (const t of 'ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅabcdefghijklmnopqrstuvwxyzæøå0123456789 !?.,-') {
  const g = font.charToGlyph(t);
  glyphs[t] = { ha: g.advanceWidth, o: g.path.commands.map(c => c.type === 'Z' ? '' : c.type === 'Q' ? `q ${c.x} ${c.y} ${c.x1} ${c.y1}` : c.type === 'C' ? `b ${c.x} ${c.y} ${c.x1} ${c.y1} ${c.x2} ${c.y2}` : `${c.type.toLowerCase()} ${c.x} ${c.y}`).filter(Boolean).join(' ') };
}
mkdirSync('.gen', { recursive: true });
writeFileSync('.gen/font.json', JSON.stringify({ glyphs, resolution: font.unitsPerEm, boundingBox: { yMin: font.descender, yMax: font.ascender }, underlineThickness: 50 }));

const type = { html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', glb: 'model/gltf-binary', webp: 'image/webp' };
const filer = {};
const ta = (sti, tekst, fast) => { filer[sti] = { type: type[sti === '/' || sti === '/tv' ? 'html' : sti.split('.').pop()] + ';charset=utf-8', etag: `"${createHash('sha256').update(tekst).digest('hex').slice(0, 16)}"`, fast, tekst }; };
for (const f of readdirSync('public').sort()) ta({ 'index.html': '/', 'tv.html': '/tv' }[f] || '/' + f, readFileSync('public/' + f, 'utf8'));
const ut = await build({ entryPoints: ['scene/scene.js', 'scene/mobil3d.js'], bundle: true, splitting: true, format: 'esm', minify: true, write: false, outdir: '/', chunkNames: 'del-[hash]', target: 'es2020', external: ['/delt.js'], legalComments: 'none' });
// Modellene fra Blender ligger ferdig pakket i modeller/ut/, så byggingen trenger ikke Blender.
for (const f of readdirSync('modeller/ut').sort()) { const d = readFileSync('modeller/ut/' + f); filer['/' + f] = { type: type[f.split('.').pop()], etag: `"${createHash('sha256').update(d).digest('hex').slice(0, 16)}"`, b64: d.toString('base64') }; }
for (const f of ut.outputFiles) { const sti = '/' + f.path.split('/').pop(); ta(sti, f.text, sti.startsWith('/del-')); console.log(sti, Math.round(f.text.length / 1024) + ' kB'); }
writeFileSync('src/filer.gen.js', 'export default ' + JSON.stringify(filer) + ';\n');
