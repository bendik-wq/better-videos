// Robotene og kravene til Snøballduellen. På bildene følger alle et manus, så kjempeball, sluttreff, trekkduell og dobling kommer til samme tid hver gang.
import def from './server.js';
import { LAD, KAST, DUKK, BYTTER, lov, bytt, nySide, kullvalg } from './regler.js';
const BILDER = process.argv[2] === 'bilder', { STUNDER } = process.env, sum = l => l.reduce((a, b) => a + b, 0), lekk = new Set(); let par = {}, provd = false;

// --- Vanlige roboter: jo flinkere, jo oftere det kloke valget ---
const klok = (a, b, r) => { if (a.b >= 3) return KAST; if (b.b >= 3) return a.b && r(2) ? KAST : LAD; if (!b.b) return a.b && r(100) < 62 ? KAST : LAD; if (!a.b) return a.d < 2 && r(100) < 55 ? DUKK : LAD; const x = r(100); return x < 30 ? LAD : x < 62 || a.d >= 2 ? KAST : DUKK; };
const vill = (a, r) => { const l = [LAD, KAST, DUKK].filter(v => lov(a, v)); return l[r(l.length)]; };

// --- Manuset til bildene. Hver duell er to rader med ett valg per bytte: L lader, K kaster, D dukker ---
const MANUS = [
  [['LLKLLK', 'LDDKLL'], ['KLLK', 'LKLL'], ['LKKLKDKL', 'DDKLDLDL'], ['LLKLKLKK', '']], // runde én: kjempeball, 2–1, trekkduell og Kullnissen
  [['LDKLLK', 'LLLKLD'], ['KKLK', 'LDKL'], ['LKKLKDKL', 'DDKLDLDL'], ['LLKLKLKK', '']]];
const TEGN = { L: LAD, K: KAST, D: DUKK };
function manus(L, pid, minne, t) {
  const i = L.d.findIndex(d => d.p.includes(pid)); if (i < 0) return; const d = L.d[i], j = d.p.indexOf(pid), nr = i % 4 + i % 3 * 0;
  if (d.fe) { if (L.hv < 0) return; if (L.hei[pid] === undefined) return t - L.s > 700 + i * 90 ? [{ hei: (i + j) % 3 ? 0 : 1 }] : undefined; return Math.floor(t / 100) % 6 === (i + j) % 6 ? [{ hopp: 1 }] : undefined; }
  if (L.f === 'i' && L.r && !d.dob[j] && (i === 0 || i === 2) && t - L.s > 2300 + j * 900 + i * 200) return [{ dob: 1 }];
  if (L.f === 'v' && !d.u && !d.v[j] && L.n < BYTTER && t - L.s > 800 + (i * 2 + j) * 137 % 1100) { const v = TEGN[MANUS[L.r][nr][j]?.[L.n]] || LAD; return [{ v: lov(d.s[j], v) ? v : LAD }]; }
  if (L.f === 't' && L.gitt && !d.tt[j] && t - L.kt > 300 + j * 110) return [{ k: 1 }];
}
if (BILDER) { // samme tilfeldigheter hver gang
  const { start } = def; def.start = k => { let fro = 20261224; k.rnd = () => (fro = fro * 16807 % 2147483647) / 2147483647; k.stokk = a => [...a]; return start(k); };
}
// Spiller manuset én gang uten bilder for å finne ut når alt skjer. STUNDER=smell2+1500,vent+900 eller bare tall i millisekunder velger egne øyeblikk.
function stunder(n) {
  const NP = [5200, 7900, 3100, 6400, 900, 7000, 4300], S = Object.fromEntries(Array.from({ length: n }, (_, i) => ['p' + i, { navn: 'x', fig: 0, poeng: NP[i % 7] + i * 10 }])), logg = {}; let t = 0, h = [], ferdig = false;
  const k = { pids: Object.keys(S), spiller: p => S[p], paa: () => true, hendelse: e => h.push(e), til() {}, tilfeldig: n => Math.floor(k.rnd() * n) }, L = def.start(k), m = {};
  while (!ferdig && t < def.tid * 1000) { t += 100; for (const p of k.pids) for (const v of manus(L, p, m[p] ||= {}, t) || []) def.inn(k, L, p, v, t); h = h.filter(e => e.t === 'runde' && t === 100); ferdig = def.tikk(k, L, t, 100); for (const e of h.splice(0)) (logg[e.t] ||= []).push([t, e]); }
  const naar = s => { if (/^\d+$/.test(s)) return +s; const [, navn, nr, ms] = s.match(/^([a-z]+)(\d*)(?:\+(\d+))?$/) || []; return logg[navn]?.[+nr || 0] ? logg[navn][+nr || 0][0] + (+ms || 0) : -1; };
  const nar = (logg.smell || []).findIndex(([, e]) => e.fok >= 0);
  const valgt = STUNDER ? STUNDER.split(',') : ['900', '2700', 'start+1700', 'smell0+300', 'smell0+700', 'smell1+350', 'smell1+800', `smell${nar}+700`, `smell${nar}+1300`, `smell${nar}+1800`, `smell${nar}+2100`, `smell${nar}+2900`, 'smell5+2200', 'vent+1600', 'kast+100', 'skudd0+300', 'skudd0+900', 'oppgjor+900', 'runde1+1000', 'runde1+3900', 'start1+1200', 'smell9+2000', 'seier4+700', 'oppgjor1+700'];
  return [...new Set(valgt.map(naar).filter(x => x > 0))].sort((a, b) => a - b);
}

export default {
  bot({ pid, m, h, minne, t, flink, tilfeldig: r, tv, L }) {
    se(tv, m); if (L?.d) par[L.r] ||= L.d.map(d => [...d.p]); if (BILDER) return manus(L, pid, minne, t); if (!m) return;
    if (h?.t === 'kast') minne.k = t + 260 + (1 - flink) * 420 + r(160); if (minne.k && t >= minne.k) { minne.k = 0; return [{ k: 1 }]; }
    if (m.mot === -1) return; const nr = m.r * 10 + m.n; if (m.tk === 2 && !m.fe && r(900) > 897) return [{ k: 1 }];
    if (m.dk && !m.dob[0]) return r(100) < (m.dob[1] ? 9 : 3) ? [{ dob: 1 }] : [];
    if (m.fe) return !m.hd ? [] : m.hd[2] < 0 ? r(12) ? [] : [{ hei: m.hd[5] > m.hd[4] ? 1 : 0 }] : r(5) ? [] : [{ hopp: 1 }];
    if (!m.aa || minne.nr === nr || m.om > 1900 - r(700)) return; minne.nr = nr; if (flink < .2 && !r(3)) return; // den som er minst flink, glemmer seg av og til
    const a = { b: m.b[0], tr: m.tr[0], d: m.d }, b = { b: m.b[1], tr: m.tr[1] }; return [{ v: r(100) < flink * 100 ? klok(a, b, r) : vill(a, r) }];
  },
  stunder: BILDER ? stunder(+(process.argv[4] || 7)) : [],
  sjekk({ rom, S, gi, n, nr, ok }) {
    ok(!lekk.size, [...lekk].join(', ')); lekk.clear(); const L = S.lek, F = S.fasit, vanlig = nr !== 4; ok(rom.ferdig && L.r === 1 && L.f === 's', `leken ble ikke ferdig før fristen (runde ${L.r}, ${L.f})`);
    const inn = {}, ut = {}; for (const [f, t, s] of F.flytt) { ok(s > 0 && f !== t && s % 10 === 0 && s <= 1500, 'rar flytting'); ut[f] = (ut[f] || 0) + s; inn[t] = (inn[t] || 0) + s; }
    for (const p in gi) { const bank = gi[p] - (inn[p] || 0) + (ut[p] || 0); ok(S.spillere[p].poeng >= 0, 'noen havnet under 0'); ok(bank >= 0 && bank <= 2400 && bank % 100 >= 0, `banken ga ${bank}`); ok((L.net[p] || 0) === gi[p], 'poengene stemmer ikke med regnskapet'); }
    if (vanlig) { ok(F.rekke.length === n, 'alle skal være med i rekka'); ok(sum(F.rekke.map(r => r[2])) <= 2 * Math.ceil(n / 2), 'for mange seiere'); }
    if (nr === 2) ok(F.flytt.length === 0 && Object.values(gi).every(g => g === 0), 'ingen gjorde noe, men poeng flyttet seg'); if (nr === 5) { ok(Object.values(gi).every(g => g >= 0), 'null poeng kan ikke bli mindre'); ok(Object.values(gi).some(g => g > 0), 'også uten poeng skal det være noe å vinne'); }
    if (nr !== 2 && vanlig && par[0] && par[1]) { const likt = par[1].filter(([a, b]) => par[0].some(([c, d]) => (a === c && b === d) || (a === d && b === c))).length; ok(n === 2 || !likt, 'noen møtte samme motstander to ganger'); for (const r of [0, 1]) ok(new Set(par[r].flat().filter(Boolean)).size === n, 'alle skal ha en duell'); } par = {};
    if (!provd) { provd = true; reglene(ok); }
  },
};

// TV-en og mobilen skal aldri få vite hva noen har valgt, eller når «KAST!» kommer, før det skjer.
const TVF = new Set('r f n om fo tk hv hei net d t h'.split(' ')), MF = new Set('r f n om net hd mot b tr d v aa na sum tap x dob dk fe fikk tk tt t'.split(' ')), HF = { runde: 't r', start: 't', smell: 't n fok u', seier: 't i v sum tap g', skudd: 't i v g ms', vent: 't', kast: 't', uavgjort: 't i', oppgjor: 't', dobbel: 't i j', tor: 't i j', hei: 't p v' };
function se(tv, m) {
  if (tv) { for (const f in tv) if (!TVF.has(f)) lekk.add('TV-en får feltet ' + f); if (tv.f === 't' && tv.tk < 3 && tv.om) lekk.add('TV-en får vite når «KAST!» kommer'); for (const d of tv.d || []) if (d.length !== 20) lekk.add('duellraden har feil lengde'); for (const e of tv.h || []) for (const f in e) if (!HF[e.t]?.split(' ').includes(f)) lekk.add(`hendelsen ${e.t} har feltet ${f}`); }
  if (m) { for (const f in m) if (!MF.has(f)) lekk.add('mobilen får feltet ' + f); if (m.f === 't' && m.tk < 3 && m.om) lekk.add('mobilen får vite når «KAST!» kommer'); }
}
function reglene(ok) {
  const s = (b, tr = 0, d = 0) => ({ b, tr, d }), er = (a, b, va, vb, ut, x, y, hva, storm) => { const u = bytt(a, b, va, vb, storm); ok(u.ut === ut && [u.a.b, u.a.tr, u.a.d].join() === x && [u.b.b, u.b.tr, u.b.d].join() === y, `regel: ${hva}: ${JSON.stringify(u)}`); };
  er(s(1), s(1), LAD, LAD, 0, '2,0,0', '2,0,0', 'begge lader'); er(s(1), s(1), KAST, LAD, 1, '0,1,0', '2,0,0', 'kast mot en som lader'); er(s(2), s(1), KAST, DUKK, 4, '1,0,0', '1,0,1', 'kast mot en som dukker'); er(s(2), s(1), KAST, KAST, 3, '1,0,0', '0,0,0', 'krasj i lufta');
  er(s(3), s(1), KAST, DUKK, 1, '0,1,0', '2,0,1', 'kjempeball mot en som dukker'); er(s(3), s(1), KAST, KAST, 1, '0,1,0', '1,0,0', 'kjempeball mot liten ball'); er(s(3), s(3), KAST, KAST, 3, '0,0,0', '0,0,0', 'to kjempeballer'); er(s(1), s(3, 1), LAD, KAST, 2, '2,0,0', '0,2,0', 'kjempeball fra b');
  er(s(3), s(0), LAD, LAD, 0, '3,0,0', '1,0,0', 'høyst tre'); er(s(0), s(1), LAD, DUKK, 0, '2,0,0', '1,0,1', 'dobbel lading i snøstorm', true); ok(!lov(s(0), KAST) && lov(s(1), KAST) && !lov(s(1, 0, 2), DUKK) && lov(s(1, 0, 1), DUKK) && !lov(s(1), 0), 'regel: lovlige valg');
  for (let i = 0; i < 3000; i++) { let a = nySide(), b = nySide(); for (let n = 0; n < BYTTER; n++) { const va = kullvalg(a, b, Math.random), vb = kullvalg(b, a, Math.random); if (!lov(a, va) || !lov(b, vb)) return ok(false, 'Kullnissen jukser'); const u = bytt(a, b, va, vb, n > 3); a = u.a; b = u.b; if (a.b < 0 || a.b > 3 || b.b < 0 || b.b > 3 || a.d > 2) return ok(false, 'umulig stilling'); } }
}
