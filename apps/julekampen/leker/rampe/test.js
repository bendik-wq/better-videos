import def, { antRampe } from './server.js';
import { Motor } from '../../src/motor.js';
// ROLLE=rampe|snill bestemmer rollen til spilleren MEG på bildene, og KIKK=1 viser kortet som om fingeren holdt det nede. Gjelder bare prøvebenken.
if (process.env.ROLLE) { const meg = 'p' + (process.env.MEG || 0), { start } = def; def.start = k => { const L = start(k), i = L.rampe.indexOf(meg); if (process.env.ROLLE === 'rampe' && i < 0) L.rampe[0] = meg; if (process.env.ROLLE === 'snill' && i >= 0) L.rampe[i] = k.pids.find(p => !L.rampe.includes(p)); return L; }; }
if (process.env.KIKK) { const { mobil } = def; def.mobil = (...a) => ({ ...mobil(...a), kikk: 1 }); }

const TV = new Set(['t', 'h', 'f', 'nr', 'ig', 'tot', 'logg', 'sett', 'mann', 'klar', 'ant', 'vist', 'res', 'stemt', 'kand', 'ekte', 'd']), HEND = new Set(['del', 'pakket', 'gisp']);
const SNILL = new Set(['t', 'f', 'nr', 'ig', 'tot', 'r', 'n', 'med', 'v', 'res', 's', 'kikk']), snitt = l => l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : 0;
const lekk = new Set();
// Vakta: ser på alt som sendes ut, mens leken går, og roper hvis noe hemmelig er med.
function vakt(rom) {
  const S = rom.S, fra = rom.motor.vert, { tilTv, tilMobil } = fra;
  fra.tilTv = o => {
    const m = o.lek, L = S.lek; tilTv(o); for (const x of Object.keys(m)) if (!TV.has(x)) lekk.add(`TV-en får «${x}»`);
    for (const h of m.h) if (!HEND.has(h.t) || Object.keys(h).some(x => !['t', 'f', 'nr', 'p'].includes(x))) lekk.add(`hendelsen ${JSON.stringify(h)} er ukjent`);
    if (m.f !== 'avsl' && (m.kand || m.ekte)) lekk.add('kandidatene kom for tidlig'); if (m.vist && !L.sekk.startsWith(m.vist)) lekk.add('feil innhold');
    if (m.f === 'aapne' && m.res && m.vist.length < m.ant) lekk.add('resultatet kom før alt var vist');
    for (const q of m.kand || []) if (q.r !== null && q.r !== (L.rampe.includes(q.p) ? 1 : 0)) lekk.add('feil sannhet');
    if (JSON.stringify(def.apent(L)) !== `{"n":${L.n}}`) lekk.add('apent() sier for mye');
  };
  fra.tilMobil = (p, o) => { const m = o.lekmeg, L = S.lek; tilMobil(p, o); if (m.h) lekk.add('engangsmelding til mobilen'); if (!L.rampe.includes(p)) { if (m.r !== 0) lekk.add('snill får feil rolle'); for (const x of Object.keys(m)) if (!SNILL.has(x)) lekk.add(`en snill mobil får «${x}»`); } };
}
const lek = {
  bot({ pid, m, info, minne, t, flink, tilfeldig, pids, tv }) {
    if (!m || !tv) return; const ny = m.f + m.nr, ut = []; if (minne.del !== ny) { minne.del = ny; minne.naar = t + 900 + tilfeldig(m.f === 'stem' ? 11000 : 4500); minne.gjort = 0; }
    if (['aapne', 'avsl'].includes(m.f) && tilfeldig(40) === 0) return [{ gisp: 1 }];
    if (t < minne.naar || minne.gjort) return; minne.gjort = 1;
    if (m.f === 'rolle') return [{ sett: 1 }];
    if (m.f === 'pakk' && m.med) return [{ valg: tilfeldig(100) < (m.r ? 72 : 22) ? 'l' : 'g' }];
    if (m.f === 'pakk' || m.f === 'stem') { // de flinke mistenker dem som var med når det kom kull
      const vekt = pids.filter(p => p !== pid && !(m.mk || []).includes(p)).map(p => { let v = 1; for (const l of tv.logg.slice(1)) if (l.k) v *= l.m.includes(p) ? 1 + 3 * flink : 1 - .8 * flink; return [p, m.r ? 1 : v]; });
      let x = tilfeldig(1e6) / 1e6 * vekt.reduce((a, [, v]) => a + v, 0); for (const [p, v] of vekt) if ((x -= v) <= 0) { ut.push({ stem: p }); break; } if (!ut.length) minne.gjort = 0;
    }
    return ut;
  },
  stunder: (process.env.STUNDER || '4500,12500,17500,25500,28000,35000,45500,58500,66000,73000,78500,81500,84500').split(',').map(Number),
  sjekk({ rom, S, gi, n, nr, ok }) {
    const F = S.fasit, r = F.rampe; if (nr < 3) { ok(r.length === antRampe(n), 'feil antall rampenisser'); ok(F.logg.length === 3, 'det skal være tre lass'); }
    if (nr === 2) { ok(F.logg.every(l => l.k === 0 && l.t === 0), 'den som ikke gjør noe, skal legge en gave'); ok(!F.kand.length, 'ingen stemmer skal gi ingen kandidat'); }
    ok(r.every(p => gi[p] <= 1100), 'for mange poeng til rampenissen');
    if (nr === 5) { // mange egne partier med vakt på, så snittet for rollene blir til å stole på
      const s = proveMange(n); ok(!lekk.size, 'LEKKASJE: ' + [...lekk].join(', ')); console.log(`${n} spillere, 200 partier: rampenissen ${s.r}, snill ${s.s} (best ${s.maks}), slapp unna ${s.unna} %, kull i ${s.kull} % av lassene, lengste ${s.tid} s`);
    }
  },
};
function proveMange(n) {
  const R = [], G = [], { bot } = lek; let slapp = 0, tot = 0, kull = 0, lengst = 0;
  for (let i = 0; i < 200; i++) {
    let naa = 1e6, slutt = false, tv = null; const mob = {}, minne = {}, S = { fase: 'spor', svar: {}, varighet: 0, frist: 0, spillere: Object.fromEntries(Array.from({ length: n }, (_, j) => ['p' + j, { navn: 'x', fig: 0, poeng: 5000 }])) };
    const rom = { S }; rom.motor = new Motor(def, { S: () => S, klokke: () => naa, tilkoblet: () => new Set(Object.keys(S.spillere)), oppdater() {}, lagre() { S.lek = JSON.parse(JSON.stringify(S.lek)); }, ferdig() { slutt = true; }, tilTv: o => { tv = JSON.parse(JSON.stringify(o.lek)); }, tilMobil: (p, o) => { mob[p] = JSON.parse(JSON.stringify(o.lekmeg)); } }); vakt(rom);
    rom.motor.forbered(); S.varighet = 1000 * def.tid(rom.motor.k); S.frist = naa + S.varighet; rom.motor.start(); const pids = Object.keys(S.spillere);
    while (!slutt && naa < S.frist) { naa += 100; for (const [j, p] of pids.entries()) for (const v of bot({ pid: p, m: mob[p], info: {}, minne: minne[p] ||= {}, t: naa - 1e6, flink: [.95, .7, .5, .3, .85, .6, .15][j % 7], tilfeldig: rom.motor.k.tilfeldig, pids, tv }) || []) rom.motor.inn(p, v); rom.motor.tikk(); }
    if (!slutt) lekk.add('fristen kom før avsløringen var ferdig'); lengst = Math.max(lengst, (naa - 1e6) / 1000); const { gi, fasit } = rom.motor.fasit(); for (const p of pids) (fasit.rampe.includes(p) ? R : G).push(gi[p]); slapp += fasit.rampe.length - fasit.tatt.length; tot += fasit.rampe.length; kull += fasit.logg.filter(l => l.k).length;
  }
  return { r: snitt(R), s: snitt(G), maks: Math.max(...G), unna: Math.round(slapp / tot * 100), kull: Math.round(kull / 6), tid: lengst };
}
export default lek;
