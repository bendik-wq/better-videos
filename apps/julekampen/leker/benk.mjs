// Prøvebenk for lekene. Kjøres fra apps/julekampen:
//   node leker/benk.mjs logikk <id>                          roboter i hurtigtid med 2 til 40 spillere, juks og frakoblinger
//   node leker/benk.mjs bilder <id> [spillere] [3d|2d] [ut]  spiller leken gjennom TV- og mobilsidene og tar bilder (KVALITET=0|1|2, FIREK=1, SPOK=1: annethvert kjæledyr er et spøkelse)
//   node leker/benk.mjs modell <id>                          bygger leker/<id>/modell.py i Blender og pakker modell.glb
import { mkdirSync, rmdirSync, statSync, utimesSync, existsSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { Motor, lekSpor } from '../src/motor.js';
const [, , hva, id, ...resten] = process.argv, sov = ms => new Promise(r => setTimeout(r, ms));
const last = async f => (await import(new URL(`./${id}/${f}.js`, import.meta.url))).default;
const NAVN = ['Ingrid', 'Bestemor', 'Onkel Tor', 'Lars', 'Fatima', 'Emil', 'Mormor Gerd', 'Kari', 'Ola', 'Per', 'Nora', 'Jakob'];

// Tunge jobber deler på to plasser, så maskinen ikke kneler når flere jobber samtidig.
async function plass(f) {
  const rot = '/tmp/lek-benk'; mkdirSync(rot, { recursive: true }); let min;
  while (!min) { for (const i of [0, 1]) { const d = `${rot}/${i}`; try { mkdirSync(d); min = d; break; } catch { try { if (Date.now() - statSync(d).mtimeMs > 60e3) rmdirSync(d); } catch {} } } if (!min) await sov(700); }
  const puls = setInterval(() => { try { utimesSync(min, new Date(), new Date()); } catch {} }, 5e3);
  try { return await f(); } finally { clearInterval(puls); try { rmdirSync(min); } catch {} }
}

// Ett rom uten nettverk, med en klokke vi styrer selv.
function lagRom(def, n, { q = 0, antall = def.antall || 1, poeng = i => [5200, 7900, 3100, 6400, 900, 7000, 4300][i % 7] + i * 10 } = {}) {
  let naa = 1e6; const borte = new Set(), rom = { tv: [], mobil: {}, storst: { tv: 0, mobil: 0 }, frem: ms => { naa += ms; }, borte, ferdig: false, oppdatert: 0 };
  const S = rom.S = { ...def.prove, fase: 'spor', q, svar: {}, frist: 0, varighet: 0, spillere: Object.fromEntries(Array.from({ length: n }, (_, i) => ['p' + i, { navn: NAVN[i % 12] + (i > 11 ? ' ' + (1 + i / 12 | 0) : ''), fig: (i + 1) % 12, poeng: poeng(i), pluss: 0 }])) };
  if (process.env.SPOK) S.show = { dyr: Object.fromEntries(Object.keys(S.spillere).map((p, i) => [p, { d: i % 8, n: 0, fin: 20, ...(i % 2 ? {} : { sp: 1 }) }])) }; // annethvert kjæledyr går igjen
  rom.lytter = {}; // { tv, mobil, oppdater }
  rom.motor = new Motor(def, { S: () => S, klokke: () => naa, tilkoblet: () => new Set(Object.keys(S.spillere).filter(p => !borte.has(p))), oppdater: () => { rom.oppdatert++; rom.lytter.oppdater?.(); }, ferdig: () => { rom.ferdig = true; },
    lagre: () => { const t = JSON.stringify(S.lek); if (t.length > 1e5) throw Error(`S.lek er ${t.length} tegn`); S.lek = JSON.parse(t); }, // tåler tilstanden å bli lagret og hentet igjen?
    tilTv: o => { const t = JSON.stringify(o); rom.storst.tv = Math.max(rom.storst.tv, t.length); rom.sisteTv = JSON.parse(t).lek; rom.lytter.tv?.(JSON.parse(t)); },
    tilMobil: (p, o) => { const t = JSON.stringify(o); rom.storst.mobil = Math.max(rom.storst.mobil, t.length); const m = JSON.parse(t); if (!m.lekmeg.h) rom.mobil[p] = m.lekmeg; else (rom.hendMobil ||= {})[p] = m.lekmeg.h; rom.lytter.mobil?.(p, m); } }, q, antall);
  rom.motor.forbered(); S.varighet = 1000 * (typeof def.tid === 'function' ? def.tid(rom.motor.k) : def.tid); S.frist = naa + S.varighet; rom.motor.start();
  rom.melding = fase => { S.fase = fase; const fr = Math.max(0, S.frist - naa); return { kode: 'JULE', fase, pause: false, igjen: fase === 'spor' ? fr : (def.fasitTid || 9) * 1000, varighet: fase === 'spor' ? S.varighet : (def.fasitTid || 10) * 1000, type: def.id, runde: 2, runder: 9, q: q + 1, antall, navn: def.navn, regel: def.regel,
    spillere: Object.entries(S.spillere).map(([pid, p]) => ({ pid, navn: p.navn, fig: p.fig, poeng: p.poeng, pluss: p.pluss, rekke: 0, på: !borte.has(pid), svart: !!S.svar[pid] })), spor: lekSpor(def, S), ...(S.fasit ? { fasit: S.fasit, ekstra: {} } : {}) }; };
  rom.avslutt = () => { const { gi, fasit } = rom.motor.fasit(); for (const [p, g] of Object.entries(gi)) { S.spillere[p].pluss = g; S.spillere[p].poeng += g; } S.fasit = JSON.parse(JSON.stringify(fasit)); return gi; };
  return rom;
}
// Robotene kommer fra leker/<id>/test.js: bot({ pid, m, h, info, minne, t, flink, tilfeldig, pids, tv }) gir en liste med det mobilen ville sendt.
function lagRoboter(rom, prove, flink = i => [.95, .7, .5, .3, .85, .6, .15][i % 7]) {
  const minne = {}; return { flink, steg: t => { for (const [i, pid] of Object.keys(rom.S.spillere).entries()) { if (rom.borte.has(pid)) continue; const h = rom.hendMobil?.[pid]; if (h) delete rom.hendMobil[pid]; const ut = prove.bot({ pid, i, m: rom.mobil[pid], h, info: lekSpor(rom.motor.def, rom.S).lek, minne: minne[pid] ||= {}, t, flink: flink(i), tilfeldig: rom.motor.k.tilfeldig, pids: Object.keys(rom.S.spillere), tv: rom.sisteTv, L: rom.S.lek }) || []; for (const v of ut) rom.motor.inn(pid, JSON.parse(JSON.stringify(v === undefined ? null : v))); } } };
}
const SKROT = [null, 1, -1, 1e99, 'x', '', 'x'.repeat(3000), [], {}, [null], { x: 'NaN', y: null }, { x: 1e99, y: -1e99 }, { t: '__proto__' }, true, [1e9, -5], { v: [[[[]]]] }, 'constructor', '__proto__', 2.5];

async function logikk() {
  const prove = await last('test'), def = { ...await last('server'), prove: prove.rom }, feil = [], ok = (b, t) => { if (!b && !feil.includes(t)) feil.push(t); }, hz = def.hz || 10, rapport = [];
  for (const f of ['id', 'navn', 'regel', 'tid', 'start', 'inn', 'tikk', 'tv', 'mobil', 'fasit']) ok(def[f] != null, `server.js mangler ${f}`); ok(def.id === id, 'id må være mappenavnet'); if (feil.length) throw Error(feil.join('\n'));
  for (const n of [2, 3, 7, 24, 40]) { if (n < (def.minSpillere || 1)) continue;
    const sumF = {}; let tider = [];
    for (let nr = 0; nr < 6; nr++) {
      const rom = lagRom(def, n, { q: nr % (def.antall || 1), poeng: nr === 5 ? () => 0 : undefined }), rob = lagRoboter(rom, prove), S = rom.S, kaos = nr >= 3; let t = 0;
      try {
        while (!rom.ferdig && t < S.varighet) {
          rom.frem(1000 / hz); t += 1000 / hz; if (nr !== 2) rob.steg(t); // runde 2: ingen gjør noe som helst
          if (kaos && rom.motor.k.tilfeldig(4) === 0) rom.motor.inn('p' + rom.motor.k.tilfeldig(n), SKROT[rom.motor.k.tilfeldig(SKROT.length)]);
          if (nr === 4 && t > S.varighet * .3 && n > 3) { rom.borte.add('p1'); delete S.spillere.p2; }
          rom.motor.tikk();
        }
        const gi = rom.avslutt(); tider.push(t / 1000); ok(rom.ferdig || t >= S.varighet, 'ble aldri ferdig');
        for (const [p, g] of Object.entries(gi)) { ok(Number.isFinite(g), 'ugyldige poeng'); ok(def.flytter ? Math.abs(g) < 1e5 : def.risiko ? g <= 6000 && g >= -S.spillere[p].poeng - Math.abs(g) : g <= 1500 && g >= -1000, `for mange poeng: ${g}`); if (!kaos && nr !== 2) (sumF[rob.flink(+p.slice(1))] ||= []).push(g); }
        const f = JSON.stringify(S.fasit); ok(f.length < 12000, `fasit er ${f.length} tegn`); ok(rom.storst.tv < 9000, `TV-meldingen er ${rom.storst.tv} tegn med ${n} spillere`); ok(rom.storst.mobil < 2500, `mobilmeldingen er ${rom.storst.mobil} tegn`);
        prove.sjekk?.({ rom, S, gi, n, nr, ok, flink: rob.flink });
        if (nr === 0) rapport.push(`${n} spillere: ${(t / 1000).toFixed(1)} s, TV ${rom.storst.tv} tegn, mobil ${rom.storst.mobil}, ${rom.oppdatert} full oppdatering`);
      } catch (e) { feil.push(`${n} spillere, runde ${nr}, ${Math.round(t)} ms: ${e.stack.split('\n').slice(0, 4).join(' | ')}`); break; }
    }
    rapport.push(`   snittpoeng etter ferdighet: ${Object.entries(sumF).sort().map(([f, l]) => `${f}→${Math.round(l.reduce((a, b) => a + b, 0) / l.length)}`).join('  ')}  (varighet ${tider.map(x => x.toFixed(0)).join('/')} s)`);
  }
  console.log(rapport.join('\n')); if (feil.length) { console.log('FEIL:\n' + feil.join('\n')); process.exit(1); } console.log('LOGIKK OK');
}

async function bilder() {
  const n = +(resten[0] || 7), tre = resten[1] !== '2d', tatt = [], prove = await last('test'), def = { ...await last('server'), prove: prove.rom }, ut = resten[2] || `/tmp/lek-benk/bilder/${id}`; mkdirSync(ut, { recursive: true });
  const { bygg } = await import('../bygg.mjs'), filer = await bygg([id, ...(['skihopp', 'flaate'].includes(id) ? ['skrot'] : ['tog', 'baesj', 'utstilling', 'promp'].includes(id) ? ['dyr'] : [])]); // leker som låner modeller av en annen
  const { chromium } = createRequire('/tmp/pw/package.json')('playwright-core'), feil = [];
  await plass(async () => {
    const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    try {
      const svar = r => { const u = new URL(r.request().url()).pathname, f = filer[u]; return u === '/api/rom' ? r.fulfill({ json: { kode: 'JULE', nokkel: 'x' } }) : f ? r.fulfill({ body: f.b64 ? Buffer.from(f.b64, 'base64') : f.tekst, contentType: f.type }) : r.fulfill({ status: 404 }); };
      const side = async (o, navn) => { const c = await b.newContext(o), p = await c.newPage(); p.on('pageerror', e => feil.push(`${navn}: ${e.message}`)); p.on('console', m => ['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver|fonts\.g|ERR_|Failed to load/.test(m.text()) && feil.push(`${navn}: ${m.text().slice(0, 300)}`)); p.ws = new Promise(ok => p.routeWebSocket(/ws/, ws => { ws.onMessage(t => p.inn?.(JSON.parse(t))); p.til = o => ws.send(JSON.stringify(o)); ok(); })); await p.route('http://jul.test/**', svar); return p; };
      const tv = await side({ viewport: process.env.FIREK ? { width: 3840, height: 2160 } : { width: 1280, height: 720 } }, 'TV'), mob = await side({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true }, 'mobil');
      await mob.addInitScript(() => { try { localStorage.setItem('jk-hem', 'a'); localStorage.setItem('jk-rom', 'JULE'); } catch {} });
      await Promise.all([tv.goto(`http://jul.test/tv?frys=1&kvalitet=${process.env.KVALITET || 1}${tre ? '' : '&3d=0'}`), mob.goto('http://jul.test/?k=JULE')]);
      if (tre) await tv.waitForFunction(() => window.verden, null, { timeout: 40e3 }).catch(() => { throw Error('3D kom aldri i gang'); }); await Promise.race([Promise.all([tv.ws, mob.ws]), sov(8000).then(() => { throw Error('en side koblet seg aldri til'); })]);
      const rom = lagRom(def, n, { q: +(process.env.Q || 0) }), rob = lagRoboter(rom, prove), S = rom.S, hz = def.hz || 10, meg = 'p' + (process.env.MEG || 0); let ko = [];
      const full = async fase => { const m = rom.melding(fase); tv.til(m); mob.til({ ...m, meg: { pid: meg, svar: S.svar[meg]?.v ?? null, plass: 2, forPlass: 3 } }); };
      let maFull = false; rom.lytter = { tv: o => ko.push([tv, o]), mobil: (p, o) => { if (p === meg) ko.push([mob, o]); }, oppdater: () => { maFull = true; } };
      const spol = async s => { if (tre) await tv.evaluate(s => window.verden.spol(s, false), s); };
      const knips = async (navn, tilMobil = true) => { if (tre) await tv.evaluate(() => window.verden.spol(1 / 60, true)); await tv.waitForTimeout(120); await tv.screenshot({ path: `${ut}/tv-${navn}.png`, timeout: 120e3 }); tatt.push(navn); if (tilMobil) await mob.screenshot({ path: `${ut}/mobil-${navn}.png` });
        const ov = await tv.evaluate(() => { const a = document.querySelector('#app'); return [a.scrollHeight - a.clientHeight, a.scrollWidth - a.clientWidth]; }), mo = await mob.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (ov.some(x => x > 2)) feil.push(`TV flyter over ved ${navn}: ${ov}`); if (mo > 0) feil.push(`mobil for bred ved ${navn}: ${mo}`); console.log(navn, `bilde ${Math.round(+performance.now())} ms`, tre ? await tv.evaluate(() => JSON.stringify(window.verden.info())) : ''); };
      mob.til({ ...rom.melding('lobby'), type: undefined, spor: undefined, meg: { pid: meg, svar: null } }); await sov(100);
      await full('spor'); await sov(250); const stunder = process.env.STUNDER?.split(',').map(Number) || prove.stunder || [.08, .35, .65, .92].map(f => f * S.varighet), igjen = [...stunder]; let t = 0;
      while (!rom.ferdig && t < S.varighet) {
        rom.frem(1000 / hz); t += 1000 / hz; rob.steg(t); rom.motor.tikk();
        for (const [p, o] of ko.splice(0)) p.til(o); if (maFull) { maFull = false; await full('spor'); }
        await sov(4); await spol(1 / hz); if (igjen.length && t >= igjen[0]) { igjen.shift(); await sov(150); await knips(`${Math.round(t / 100) / 10}s`); }
      }
      await knips('siste'); rom.avslutt(); await full('fasit'); await sov(150); const sp = def.spenn || 0; if (sp) { await spol(sp * .6); await knips('spenning'); await sov(sp * 1000); await spol(sp * .5); } await spol(1.2); await sov(700); await knips('fasit'); await spol(3); await knips('fasit2');
    } catch (e) { feil.push(e.message); } finally { await b.close(); }
  });
  // Ett samleark å se på i stedet for mange bilder
  const ark = `from PIL import Image\nimport sys\nut,*n=sys.argv[1:]\ndef rad(p,w,c):\n    im=[Image.open(f'{ut}/{p}-{x}.png').convert('RGB') for x in n]; im=[i.resize((w,i.height*w//i.width)) for i in im]; h=im[0].height; a=Image.new('RGB',(w*c,h*-(-len(im)//c)))\n    for k,i in enumerate(im): a.paste(i,(k%c*w,k//c*h))\n    a.save(f'{ut}/ark-{p}.png')\nrad('tv',640,3); rad('mobil',250,len(n))`;
  if (tatt.length) execFileSync('python3', ['-c', ark, ut, ...tatt]);
  console.log(`se ${ut}/ark-tv.png og ${ut}/ark-mobil.png (enkeltbildene ligger i samme mappe)`); if (feil.length) { console.log('FEIL:\n' + [...new Set(feil)].slice(0, 20).join('\n')); process.exit(1); } console.log('BILDER OK');
}

async function modell() {
  await plass(async () => { const t = execFileSync('/tmp/bl/bin/python', ['modeller/lek.py', id], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }); console.log(t.split('\n').filter(l => l.startsWith('lek-')).join('\n')); });
  const { NodeIO } = await import('@gltf-transform/core'), { ALL_EXTENSIONS } = await import('@gltf-transform/extensions'), F = await import('@gltf-transform/functions'), { MeshoptEncoder, MeshoptDecoder } = await import('meshoptimizer'); await MeshoptEncoder.ready; await MeshoptDecoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder }), d = await io.read(`.gen/lek-${id}.glb`);
  await d.transform(F.dedup(), F.weld(), F.prune({ keepAttributes: true }), F.meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 13, quantizeNormal: 9, quantizeColor: 12 })); await io.write(`leker/${id}/modell.glb`, d);
  console.log(`leker/${id}/modell.glb`, Math.round(statSync(`leker/${id}/modell.glb`).size / 1024) + ' kB', d.getRoot().listNodes().filter(n => n.getMesh()).map(n => n.getName()).join(' '));
}
await ({ logikk, bilder, modell }[hva] || (() => { console.log('Bruk: node leker/benk.mjs logikk|bilder|modell <id>'); process.exit(2); }))();
process.exit(0);
