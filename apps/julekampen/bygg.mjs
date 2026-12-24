// Lager 3D-bokstavene, bunter 3D-koden og lekene, og pakker alt inn i Workeren, så alt legges ut i ett kall.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { build } from 'esbuild';
import opentype from 'opentype.js';

const LAGRE = 20;
export const alleLeker = () => readdirSync('leker', { withFileTypes: true }).filter(d => d.isDirectory() && existsSync(`leker/${d.name}/server.js`)).map(d => d.name).sort();
// Stiler som flere leker deler, ligger i leker/felles/<navn>/ og tas med når en av lekene bruker mappa.
const fellesCss = (leker, d) => { const bruk = leker.flatMap(l => ['tv', 'mobil', 'scene'].map(f => `leker/${l}/${f}.js`)).filter(existsSync).map(f => readFileSync(f, 'utf8')).join('\n'); return !existsSync('leker/felles') ? [] : readdirSync('leker/felles', { withFileTypes: true }).filter(m => m.isDirectory() && bruk.includes(`felles/${m.name}/`)).map(m => `leker/felles/${m.name}/${d}.css`); };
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

  const type = { html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', glb: 'model/gltf-binary', webp: 'image/webp', mp3: 'audio/mpeg' };
  const filer = {}, merke = d => `"${createHash('sha256').update(d).digest('hex').slice(0, 16)}"`;
  const ta = (sti, tekst, fast) => { filer[sti] = { type: type[['/', '/tv', '/her', '/kreditering'].includes(sti) ? 'html' : sti.split('.').pop()] + ';charset=utf-8', etag: merke(tekst), fast, tekst }; };
  const binaer = (sti, fil) => { const d = readFileSync(fil); filer[sti] = { type: type[sti.split('.').pop()], etag: merke(d), b64: d.toString('base64') }; };
  for (const f of readdirSync('public').sort()) ta({ 'index.html': '/', 'tv.html': '/tv', 'her.html': '/her' }[f] || '/' + f, readFileSync('public/' + f, 'utf8'));
  ta('/dyr.js', readFileSync('leker/felles/dyr/dyr.js', 'utf8')); // kjæledyrene, til hagen på mobilen og TV-en

  // import ... from 'leker:tv' samler tv.js fra alle lekene, og tilsvarende for mobil og scene.
  const plugg = { name: 'leker', setup(b) {
    b.onResolve({ filter: /^leker:/ }, a => ({ path: a.path.slice(6), namespace: 'leker' }));
    b.onResolve({ filter: /^node:/ }, a => ({ path: a.path, namespace: 'tom' }));
    b.onLoad({ filter: /.*/, namespace: 'tom' }, () => ({ contents: 'export const readFileSync = () => "", existsSync = () => true;' }));
    b.onLoad({ filter: /.*/, namespace: 'leker' }, a => {
      if (a.path === 'robot') { const har = leker.filter(l => existsSync(`leker/${l}/test.js`)); return { contents: har.map((l, i) => `import l${i} from './leker/${l}/test.js';`).join('') + `export default {${har.map((l, i) => `${JSON.stringify(l)}:l${i}.bot`).join(',')}};`, resolveDir: process.cwd(), loader: 'js' }; }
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
  // Robotvennene: robotene fra prøvebenken pakket for nettleseren. Bare bot() brukes, så alt som hører til testene, blir tomt.
  const uten3d = { name: 'uten3d', setup(b) { b.onResolve({ filter: /^three(\/|$)/ }, a => ({ path: a.path, namespace: 'uten3d' })); b.onLoad({ filter: /.*/, namespace: 'uten3d' }, () => ({ contents: 'module.exports = {}' })); } };
  const robot = await build({ ...felles, plugins: [uten3d, plugg], format: 'iife', external: [], entryPoints: ['src/robot.js'], outdir: '/', define: { 'process.env': '{}', 'process.argv': '[]', 'import.meta.url': '"http://x/"' } });
  for (const f of [...ut.outputFiles, ...klient.outputFiles, ...robot.outputFiles]) { const sti = '/' + f.path.split('/').pop(); ta(sti, f.text, sti.startsWith('/del-')); }
  for (const d of ['tv', 'mobil']) ta(`/leker-${d}.css`, [...fellesCss(leker, d), ...leker.map(l => `leker/${l}/${d}.css`)].filter(existsSync).map(f => readFileSync(f, 'utf8')).join('\n'));
  // Modellene fra Blender ligger ferdig pakket, så byggingen trenger ikke Blender.
  for (const f of readdirSync('modeller/ut').sort()) binaer('/' + f, 'modeller/ut/' + f);
  for (const l of leker) if (existsSync(`leker/${l}/modell.glb`)) binaer(`/lek-${l}.glb`, `leker/${l}/modell.glb`);
  if (existsSync('lyd')) for (const f of readdirSync('lyd').filter(f => f.endsWith('.mp3')).sort()) binaer('/lyd-' + f, 'lyd/' + f);
  // Fotografier: leker/<id>/bilder/*.webp blir til /bilde-<id>-<navn>.webp. Hvert bilde MÅ stå i kreditering.json, og alle vises på /kreditering.
  const html = s => String(s).replace(/[&<>"]/g, t => `&#${t.charCodeAt(0)};`), kred = [];
  for (const l of leker) {
    const d = `leker/${l}/bilder`; if (!existsSync(d)) continue; const liste = JSON.parse(readFileSync(`${d}/kreditering.json`, 'utf8'));
    for (const f of readdirSync(d).filter(f => f.endsWith('.webp')).sort()) { const k = liste.find(k => k.fil === f); if (!k?.tittel || !k.opphav || !k.lisens || !/^https:\/\//.test(k.url)) throw Error(`${d}/${f} mangler kreditering`); binaer(`/bilde-${l}-${f}`, `${d}/${f}`); kred.push(k); }
  }
  ta('/kreditering', `<!doctype html><html lang="nb"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Bilder i Julekampen</title><style>body{font:16px/1.6 system-ui;max-width:46rem;margin:2rem auto;padding:0 1rem}</style><h1>Bilder i Julekampen</h1><p>Bildene er beskåret og nedskalert.</p><ul>${kred.map(k => `<li><a href="${html(k.url)}">${html(k.tittel)}</a>, ${html(k.opphav)}. ${html(k.lisens)}</li>`).join('')}</ul><h2>Kart</h2><p>Bylys og koordinater: <a href="https://www.geonames.org/">GeoNames</a>, CC BY 4.0. Land og elver: Natural Earth. Relieff: Terrain Tiles (USGS, NOAA m.fl.).</p></html>`);
  return filer;
}

if (process.argv[1]?.endsWith('bygg.mjs')) {
  const leker = process.env.LEKER ? process.env.LEKER.split(',') : alleLeker(), filer = await bygg(leker);
  // En Worker får bare ta 3 MB pakket, så modellene ligger i egne lager-Workere som hovedprogrammet henter fra. De lages her og legges ut av legg-ut.mjs.
  const lager = Array.from({ length: LAGRE }, () => ({})), fylt = lager.map(() => 0), kart = { ...filer };
  for (const [sti, f] of Object.entries(filer).filter(([, f]) => f.b64).sort((a, b) => b[1].b64.length - a[1].b64.length)) { const i = fylt.indexOf(Math.min(...fylt)); lager[i][sti] = f; fylt[i] += f.b64.length * .75; kart[sti] = { type: f.type, etag: f.etag, lager: i }; }
  lager.forEach((l, i) => {
    const d = `.gen/lager/${i}`; mkdirSync(d, { recursive: true }); skriv(`${d}/filer.gen.js`, 'export default ' + JSON.stringify(l) + ';\n');
    skriv(`${d}/worker.js`, "import filer from './filer.gen.js';\nexport default { fetch(req) { const f = filer[new URL(req.url).pathname]; return f ? new Response(f.bytes ||= Uint8Array.from(atob(f.b64), c => c.charCodeAt(0))) : new Response('Finnes ikke', { status: 404 }); } };\n");
    skriv(`${d}/wrangler.jsonc`, JSON.stringify({ name: `julekampen-lager-${i}`, main: 'worker.js', compatibility_date: '2026-09-01', workers_dev: false }, null, 2) + '\n');
  });
  console.log('lager:', fylt.map(n => Math.round(n / 1024) + ' kB').join(' '));
  if (Math.max(...fylt) > 2.7e6) throw Error('Modellene får ikke plass. Øk LAGRE og legg til flere bindinger i wrangler.jsonc.');
  writeFileSync('src/filer.gen.js', 'export default ' + JSON.stringify(kart) + ';\n');
  writeFileSync('src/leker.gen.js', leker.map((l, i) => `import l${i} from '../leker/${l}/server.js';\n`).join('') + `export default [${leker.map((_, i) => 'l' + i)}];\n`);
  for (const [s, f] of Object.entries(filer)) if (f.tekst && s.endsWith('.js')) console.log(s, Math.round(f.tekst.length / 1024) + ' kB');
  console.log('leker:', leker.join(' ') || 'ingen');
}
