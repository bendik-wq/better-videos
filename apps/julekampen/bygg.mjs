// Lager 3D-bokstavene, bunter 3D-koden og lekene, og pakker alt inn i Workeren, så alt legges ut i ett kall.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { build } from 'esbuild';
import opentype from 'opentype.js';

export const alleLeker = () => readdirSync('leker', { withFileTypes: true }).filter(d => d.isDirectory() && existsSync(`leker/${d.name}/server.js`)).map(d => d.name).sort();
const skriv = (sti, tekst) => { if (!existsSync(sti) || readFileSync(sti, 'utf8') !== tekst) writeFileSync(sti, tekst); };

export async function bygg(leker = alleLeker()) {
  // Titan One (OFL) blir til omrisspunkter i formatet Three.js leser. Endepunktet står før kontrollpunktene.
  const woff = readFileSync('node_modules/@fontsource/titan-one/files/titan-one-latin-400-normal.woff');
  const font = opentype.parse(woff.buffer.slice(woff.byteOffset, woff.byteOffset + woff.byteLength)), glyphs = {};
  for (const t of 'ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅabcdefghijklmnopqrstuvwxyzæøå0123456789 !?.,-') {
    const g = font.charToGlyph(t);
    glyphs[t] = { ha: g.advanceWidth, o: g.path.commands.map(c => c.type === 'Z' ? '' : c.type === 'Q' ? `q ${c.x} ${c.y} ${c.x1} ${c.y1}` : c.type === 'C' ? `b ${c.x} ${c.y} ${c.x1} ${c.y1} ${c.x2} ${c.y2}` : `${c.type.toLowerCase()} ${c.x} ${c.y}`).filter(Boolean).join(' ') };
  }
  mkdirSync('.gen', { recursive: true });
  skriv('.gen/font.json', JSON.stringify({ glyphs, resolution: font.unitsPerEm, boundingBox: { yMin: font.descender, yMax: font.ascender }, underlineThickness: 50 }));

  const type = { html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', glb: 'model/gltf-binary', webp: 'image/webp' };
  const filer = {}, merke = d => `"${createHash('sha256').update(d).digest('hex').slice(0, 16)}"`;
  const ta = (sti, tekst, fast) => { filer[sti] = { type: type[sti === '/' || sti === '/tv' ? 'html' : sti.split('.').pop()] + ';charset=utf-8', etag: merke(tekst), fast, tekst }; };
  const binaer = (sti, fil) => { const d = readFileSync(fil); filer[sti] = { type: type[sti.split('.').pop()], etag: merke(d), b64: d.toString('base64') }; };
  for (const f of readdirSync('public').sort()) ta({ 'index.html': '/', 'tv.html': '/tv' }[f] || '/' + f, readFileSync('public/' + f, 'utf8'));

  // import ... from 'leker:tv' samler tv.js fra alle lekene, og tilsvarende for mobil og scene.
  const plugg = { name: 'leker', setup(b) {
    b.onResolve({ filter: /^leker:/ }, a => ({ path: a.path.slice(6), namespace: 'leker' }));
    b.onLoad({ filter: /.*/, namespace: 'leker' }, a => {
      if (a.path === 'modeller') return { contents: `export default ${JSON.stringify(leker.filter(l => existsSync(`leker/${l}/modell.glb`)).map(l => `/lek-${l}.glb`))}`, loader: 'js' };
      const har = leker.filter(l => existsSync(`leker/${l}/${a.path}.js`));
      return { contents: har.map((l, i) => `import l${i} from './leker/${l}/${a.path}.js';`).join('') + `export default {${har.map((l, i) => `${JSON.stringify(l)}:l${i}`).join(',')}};`, resolveDir: process.cwd(), loader: 'js' };
    });
  } };
  const felles = { bundle: true, format: 'esm', minify: true, write: false, target: 'es2020', external: ['/delt.js', '/lyd.js'], legalComments: 'none', plugins: [plugg] };
  const [ut, klient] = await Promise.all([
    build({ ...felles, entryPoints: ['scene/scene.js', 'scene/mobil3d.js'], splitting: true, outdir: '/', chunkNames: 'del-[hash]' }),
    build({ ...felles, entryPoints: { 'leker-tv': 'leker:tv', 'leker-mobil': 'leker:mobil' }, outdir: '/' }),
  ]);
  for (const f of [...ut.outputFiles, ...klient.outputFiles]) { const sti = '/' + f.path.split('/').pop(); ta(sti, f.text, sti.startsWith('/del-')); }
  for (const d of ['tv', 'mobil']) ta(`/leker-${d}.css`, leker.map(l => `leker/${l}/${d}.css`).filter(existsSync).map(f => readFileSync(f, 'utf8')).join('\n'));
  // Modellene fra Blender ligger ferdig pakket, så byggingen trenger ikke Blender.
  for (const f of readdirSync('modeller/ut').sort()) binaer('/' + f, 'modeller/ut/' + f);
  for (const l of leker) if (existsSync(`leker/${l}/modell.glb`)) binaer(`/lek-${l}.glb`, `leker/${l}/modell.glb`);
  return filer;
}

if (process.argv[1]?.endsWith('bygg.mjs')) {
  const leker = alleLeker(), filer = await bygg(leker);
  writeFileSync('src/filer.gen.js', 'export default ' + JSON.stringify(filer) + ';\n');
  writeFileSync('src/leker.gen.js', leker.map((l, i) => `import l${i} from '../leker/${l}/server.js';\n`).join('') + `export default [${leker.map((_, i) => 'l' + i)}];\n`);
  for (const [s, f] of Object.entries(filer)) if (f.tekst && s.endsWith('.js')) console.log(s, Math.round(f.tekst.length / 1024) + ' kB');
  console.log('leker:', leker.join(' ') || 'ingen');
}
