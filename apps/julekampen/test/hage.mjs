// Prøver «Hagen»: at reglene holder, at ingen kan jukse, og at hverken dyr, frø eller steder er best hver gang.
// node test/hage.mjs
import * as H from '../src/hage.js';
import { DYR } from '../leker/felles/dyr/dyr.js';
const rnd = n => Math.floor(Math.random() * n), feil = [], sjekk = (navn, ok, mer = '') => { console.log((ok ? 'OK   ' : 'FEIL ') + navn + (mer ? ' ' + mer : '')); if (!ok) feil.push(navn); };
const lag = (n, fase = 'lobby', poeng = 0) => ({ fase, spillere: Object.fromEntries(Array.from({ length: n }, (_, i) => ['p' + (i + 1), { navn: 'S' + (i + 1), poeng, stat: { stj: 0, tapt: 0 } }])) });
const json = S => JSON.parse(JSON.stringify(S)), sum = S => Object.values(S.spillere).reduce((s, p) => s + p.poeng, 0), F = Object.keys(H.FRO);
// Tving fram ett bestemt utfall: tilfeldig() som gir disse tallene etter tur, siden 1 (som aldri er gullfunn)
const fast = (...l) => n => Math.min(n - 1, l.length ? l.shift() : 1), i = (S, p, m) => H.inn(S, p, { t: 'hage', ...m }, rnd);

{ const S = lag(3); sjekk('velger dyr og frø i lobbyen', i(S, 'p1', { dyr: 5 }) && i(S, 'p1', { fro: 'bonne' }) && S.show.dyr.p1.d === 5 && S.hage.v.p1.fro === 'bonne'); sjekk('ombestemmer seg', i(S, 'p1', { dyr: 2 }) && i(S, 'p1', { fro: 'karse' }) && S.show.dyr.p1.d === 2 && !i(S, 'p1', { fro: 'karse' }));
  sjekk('ingen vanning i lobbyen', !i(S, 'p1', { vann: 1 }) && S.hage.v.p1.s === 0); H.start(S, rnd); sjekk('alle får dyr og plante ved start, og valgene står', Object.keys(S.spillere).every(p => DYR[S.show.dyr[p].d] && H.FRO[S.hage.v[p].fro]) && S.show.dyr.p1.d === 2 && S.hage.v.p1.fro === 'karse');
  S.fase = 'spor'; sjekk('ingenting skjer midt i en lek', !i(S, 'p1', { vann: 1 }) && H.meg(S, 'p1') === undefined && H.aapent(S) === undefined); }
{ const S = lag(2); i(S, 'p1', { fro: 'karse' }); i(S, 'p1', { dyr: 1 }); H.start(S, rnd); S.fase = 'intro'; sjekk('vann én gang per pause', i(S, 'p1', { vann: 1 }) && !i(S, 'p1', { vann: 1 }) && S.hage.v.p1.s === 1 && !i(S, 'p1', { host: 1 }) && !i(S, 'p1', { fro: 'bonne' }));
  S.fase = 'stilling'; H.pause(S, rnd); const p0 = S.spillere.p1.poeng; i(S, 'p1', { vann: 1 }); sjekk('moden karse kan høstes med en gang', i(S, 'p1', { host: 1 }) && S.spillere.p1.poeng === p0 + H.FRO.karse.poeng && !i(S, 'p1', { host: 1 })); sjekk('så nytt frø, men vannet er brukt', i(S, 'p1', { fro: 'stjerne' }) && S.hage.v.p1.fro === 'stjerne' && !i(S, 'p1', { vann: 1 }));
  i(S, 'p2', { fro: 'gulrot' }); S.hage.v.p1.fro = ''; H.pause(S, rnd); sjekk('tom potte får samme frø som sist', S.hage.v.p1.fro === 'karse'); }
{ const lagTyv = (tyv, offer) => { const S = lag(2, 'stilling', 1000); S.show = { dyr: { p1: { d: tyv, n: 0, fin: 0 }, p2: { d: offer, n: 0, fin: 0 } } }; H.start(S, rnd); S.hage.v.p2 = { ...S.hage.v.p2, fro: 'gulrot', s: 2 }; S.hage.v.p1.ute = 'nabo'; return S; }, tatt = S => S.hage.v.p2.s === 1 && S.hage.v.p2.av === 'p1';
  let S = lagTyv(6, 6); S.hage.v.p2.ute = 'skog'; H.pause(S, fast()); sjekk('grisen spiser ett steg når dyret er ute', tatt(S) && S.spillere.p1.poeng === 1100 && H.meg(S, 'p2').nytt.length > 1, H.meg(S, 'p2').nytt.map(x => x[1]).join(' '));
  S = lagTyv(6, 6); H.pause(S, fast()); sjekk('dyret som er hjemme, jager tyven', !tatt(S) && S.spillere.p1.poeng === 1000 && S.spillere.p2.poeng > 1000); S = lagTyv(2, 6); H.pause(S, fast()); sjekk('reven lister seg forbi', tatt(S));
  S = lagTyv(2, 0); S.hage.v.p2.ute = 'skog'; H.pause(S, fast()); sjekk('hunden jager alle', !tatt(S)); S = lagTyv(6, 3); S.hage.v.p2.ute = 'skog'; H.pause(S, fast()); sjekk('pinnsvinet får halve byttet', tatt(S) && S.spillere.p1.poeng === 1050);
  S = lagTyv(2, 6); S.hage.v.p2 = { ...S.hage.v.p2, fro: 'kjott', s: 3 }; H.pause(S, fast()); sjekk('en voksen kjøtteter biter tyven', S.hage.v.p2.s === 3 && S.spillere.p1.poeng === 1000);
  S = lag(3, 'stilling', 500); H.start(S, rnd); S.hage.v.p1 = { ...S.hage.v.p1, fro: 'kjott', s: 3 }; const f = sum(S); sjekk('kjøtteteren biter når den får vann', i(S, 'p1', { vann: 1 }) && sum(S) === f && S.spillere.p1.poeng === 500 + H.FRO.kjott.biter && S.spillere.p1.stat.stj === H.FRO.kjott.biter && !i(S, 'p1', { vann: 1 }));
  S = lag(2, 'stilling', 100); S.spillere.p1.lag = S.spillere.p2.lag = 0; H.start(S, rnd); S.hage.v.p2.s = 1; S.hage.v.p1.ute = 'nabo'; H.pause(S, fast()); sjekk('stjeler ikke fra sitt eget lag', S.hage.v.p2.s === 1); }
{ const S = lag(3, 'intro'); H.start(S, rnd); Object.assign(S.hage.v.p1, { fro: 'stjerne', s: 2 }); Object.assign(S.hage.v.p2, { fro: 'gulrot', s: 3 }); H.slutt(S, fast()); sjekk('ved slutten gir halvvoksne planter sin del', S.hage.siste.p1 === H.FRO.stjerne.poeng / 2 && S.hage.siste.p2 === H.FRO.gulrot.poeng); S.fase = 'slutt'; sjekk('nytt show starter på nytt med samme frø', (H.start(S, rnd), S.hage.v.p1.fro === 'stjerne' && S.hage.v.p1.s === 0)); }
{ let S = lag(6), ok = true; const rart = [null, undefined, NaN, -1, 1e9, '', '__proto__', 'constructor', 'toString', {}, [], true, 'karse', 'skog', 3, 1.5]; for (let j = 0; j < 30000; j++) { if (j % 50 === 0) { S.fase = ['lobby', 'stilling', 'intro', 'spor', 'fasit', 'slutt'][rnd(6)]; if (S.fase === 'stilling') H.pause(S, rnd); if (S.fase === 'slutt') H.slutt(S, rnd); if (!rnd(9)) H.start(S, rnd); S = json(S); }
    const m = {}; for (let q = 0; q < 1 + rnd(2); q++) m[['dyr', 'fro', 'vann', 'host', 'send'][rnd(5)]] = rart[rnd(rart.length)]; H.inn(S, rnd(9) ? 'p' + (1 + rnd(7)) : '__proto__', rnd(20) ? m : rart[rnd(rart.length)], rnd); H.aapent(S); H.meg(S, 'p1'); H.robot({ fase: S.fase, meg: { pid: 'p1', hage: H.meg(S, 'p1') } }, rnd);
    for (const p of Object.values(S.spillere)) if (!Number.isInteger(p.poeng) || p.poeng < 0) ok = false; for (const h of Object.values(S.hage?.v || {})) if (h.s < 0 || h.fro && h.s > H.FRO[h.fro].vann) ok = false; }
  sjekk('30 000 rare meldinger gjør ingen skade', ok && JSON.stringify(json(S)) === JSON.stringify(S)); }
{ const S = lag(40, 'stilling', 9000); for (const p in S.spillere) S.spillere[p].navn = 'Bestemor Ingrid'; H.start(S, rnd); for (let r = 0; r < 4; r++) { for (const p in S.spillere) { i(S, p, { vann: 1 }); i(S, p, { send: 'nabo' }); } H.pause(S, rnd); } for (const p in S.spillere) i(S, p, { vann: 1 });
  const a = JSON.stringify(H.aapent(S)).length, b = Math.max(...Object.keys(S.spillere).map(p => JSON.stringify(H.meg(S, p)).length)); sjekk('små meldinger med 40 spillere', a < 5200 && b < 700, `${a} og ${b} tegn`); }

// --- Hele kvelder: sju spillere, sytten pauser. flid er hvor ofte de husker å vanne og sende dyret ---
const FLID = [.95, .85, .75, .7, .6, .45, .15];
function kveld({ pauser = 17, n = 7, alleFro, vaneFor } = {}) {
  const S = lag(n), L = Object.keys(S.spillere), ned = {}; const vane = Object.fromEntries(L.map((p, j) => [p, { flid: vaneFor ?? FLID[(j + rnd(7)) % 7], fro: alleFro?.[j % alleFro.length] || F[rnd(5)], sted: ['skog', 'fjos', 'nabo'][rnd(3)], blandet: rnd(2) }]));
  for (const p of L) { H.velg(S, p, { dyr: rnd(8), fro: vane[p].fro }, rnd); } H.start(S, rnd); for (const p of L) S.show.dyr[p].fin = rnd(121) - 50; const lek = Object.fromEntries(L.map(p => [p, 0]));
  for (let r = 0; r <= pauser; r++) {
    if (r) { for (const p of L) { const g = 150 + rnd(90) * 10; lek[p] += g; S.spillere[p].poeng += g; } S.fase = 'stilling'; H.pause(S, rnd); } else S.fase = 'intro';
    for (const p of stokkL(L)) { const v = vane[p]; if (Math.random() < v.flid) { i(S, p, { host: 1 }); if (!S.hage.v[p].fro) i(S, p, { fro: v.fro }); i(S, p, { vann: 1 }); i(S, p, { host: 1 }); if (!S.hage.v[p].fro) i(S, p, { fro: v.fro }); } if (Math.random() < v.flid * .9) i(S, p, { send: v.blandet ? ['skog', 'fjos', 'nabo'][rnd(3)] : v.sted }); }
  }
  H.slutt(S, rnd); for (const p of L) ned[p] = { ...vane[p], d: S.show.dyr[p].d, hage: S.spillere[p].poeng - lek[p], lek: lek[p], alt: S.spillere[p].poeng }; return Object.values(ned);
}
const stokkL = l => [...l].sort(() => Math.random() - .5), snitt = (l, f) => l.reduce((s, x) => s + f(x), 0) / l.length, KV = 200, alt = Array.from({ length: KV }, () => kveld()).flat(), per = x => x.hage / 18;
const tabell = (navn, grupper) => { const r = Object.entries(grupper).map(([k, l]) => [k, Math.round(snitt(l, per)), l.length]); console.log(navn.padEnd(9), r.map(([k, s]) => `${k} ${s}`).join('  ')); return r.map(x => x[1]); }, del = (l, f) => { const g = {}; for (const x of l) (g[f(x)] ||= []).push(x); return g; };
const middels = alt.filter(x => x.flid >= .6 && x.flid <= .85), m = snitt(middels, per); console.log(`\n${KV} kvelder. Poeng per pause:`); tabell('flid', del(alt, x => x.flid)); sjekk('en middels spiller får 70 til 110 poeng per pause', m >= 70 && m <= 110, Math.round(m));
{ // likt stell, så bare valget skiller
  const l = Array.from({ length: 1500 }, () => kveld({ vaneFor: .8 })).flat(), fr = tabell('frø', del(l, x => x.fro)), dy = tabell('dyr', del(l, x => DYR[x.d].id)), st = tabell('sted', del(l.filter(x => !x.blandet), x => x.sted)), jevnt = (a, k) => Math.max(...a) / Math.min(...a) < k;
  sjekk('ingen frø er klart best', jevnt(fr, 1.35)); sjekk('ingen dyr er klart best', jevnt(dy, 1.25)); sjekk('ingen steder er klart best', jevnt(st, 1.3));
  const r = Object.fromEntries(F.map(f => [f, 0])), en = Array.from({ length: 1500 }, () => kveld({ vaneFor: .8, alleFro: stokkL(F), n: 5 })); for (const k of en) r[[...k].sort((a, b) => b.hage - a.hage)[0].fro]++; console.log('best av fem:', Object.entries(r).map(([k, v]) => `${k} ${Math.round(v / 15)} %`).join('  ')); sjekk('alle frøene kan vinne', Math.min(...Object.values(r)) > 90 && Math.max(...Object.values(r)) < 675); }
{ const kv = Array.from({ length: 600 }, () => kveld()); let bytte = 0; for (const k of kv) { const a = [...k].sort((x, y) => y.lek - x.lek)[0], b = [...k].sort((x, y) => y.alt - x.alt)[0]; if (a !== b) bytte++; } const andel = snitt(alt, x => x.hage / x.alt); console.log(`hagen er ${Math.round(andel * 100)} % av poengene, og endrer vinneren i ${Math.round(bytte / 6)} % av kveldene`); sjekk('hagen avgjør ikke kvelden alene', andel < .2 && bytte / 600 < .5); }
console.log(feil.length ? 'FEIL: ' + feil.join(', ') : 'HAGEN OK'); process.exit(feil.length ? 1 : 0);
