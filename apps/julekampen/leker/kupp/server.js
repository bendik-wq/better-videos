// Julekuppet: alle velger ett trekk i smug, og så gjøres alt opp på én gang. Delene er valg → avsl (i spor-fasen).
// Hemmelig til avsløringen: L.kort (det utdelte kortet) og L.valg. TV-en får bare vite HVEM som er klare, aldri hva de valgte.
import { PST, KORT, magnetPst, TELL } from './kort.js';
export const T = { valg: 14000, siste: 3000, alarm: 1500, akt: 2500, aktMaks: 3300, strom: 1900, slutt: 2600, maks: 16000 }; // ms
const GULV = 2500, TAKN = n => Math.max(.2, Math.min(.4, 3.2 / n)), BOT = 600, HUNDTAK = [900, .15]; // minste grunnlag for prosentene, mest man kan miste i tyveri, bot per tyv og mest en hund kan tjene
const ti = n => Math.floor(n / 10 + 1e-6) * 10, sum = l => l.reduce((a, b) => a + b, 0);

// --- Oppgjøret. Ren funksjon: samme valg gir alltid samme svar ---
// poeng: { pid: tall }, valg: { pid: { t, o } } (den som mangler, har en sovende vakthund), rang: pid-er fra best til dårligst.
// Alle prosenter regnes av poengsummen FØR kuppet. Rekkefølge: 1 tyveri (med tak per offer, 40 % for små gjenger og 20 % for store), 2 bøter til vakthundene, 3 dobbeltagenter, 4 bytter.
export function oppgjor(poeng, valg, rang) {
  const n = rang.length, TAK = TAKN(n), P = p => Math.max(0, Math.round(poeng[p] || 0)), med = new Set(rang), hund = p => valg[p]?.t === 'hund' ? 1 : valg[p] ? 0 : 2;
  const andel = (o, pst) => Math.min(P(o), ti(Math.max(P(o), GULV) * pst / 100)), offer = p => { const o = valg[p].o; return med.has(o) && o !== p ? o : rang.find(q => q !== p); };
  const F = []; // forsøk: { f: tyv, o: offer, k: kort, n: sum, b: stoppet, bot }
  const prov = (f, o, k, pst) => { const h = k === 'bein' ? 0 : hund(o), s = andel(o, pst); F.push({ f, o, k, n: h === 1 ? 0 : h === 2 ? ti(s / 2) : s, b: h === 1 ? 1 : 0, bot: h === 1 && k !== 'robin' ? Math.min(BOT, s) : 0 }); };
  const m = Math.min(3, n >> 1), topp = rang.slice(0, m), bunn = rang.slice(n - m), bytter = [], agenter = [];
  for (const p of rang) {
    const t = valg[p]?.t; if (!t || t === 'hund') continue;
    if (t === 'magnet') for (const o of rang) o !== p && prov(p, o, t, magnetPst(n));
    else if (t === 'robin') for (const o of topp) o !== p && prov(p, o, t, PST.robin);
    else { const o = offer(p); if (!o) continue; if (t === 'agent') agenter.push([p, o]); else if (t === 'bytte') { if (hund(o) === 1) F.push({ f: p, o, k: t, n: 0, b: 1, bot: Math.min(BOT, Math.max(0, P(o) - P(p))) }); else bytter.push([p, o]); } else prov(p, o, t, PST[t]); }
  }
  // 1: taket for hvor mye ett offer kan miste
  const tapt = Object.fromEntries(rang.map(p => [p, 0]));
  for (const o of rang) { const l = F.filter(x => x.o === o && x.n), s = sum(l.map(x => x.n)), tak = Math.max(P(o) * TAK, Math.min(P(o) * .6, GULV * TAK)); if (s > tak) for (const x of l) x.n = ti(x.n * tak / s); tapt[o] = sum(l.map(x => x.n)); }
  // 2: bøtene. Hunden har et tak, og ingen kan betale mer enn de har igjen
  for (const o of rang) { const l = F.filter(x => x.o === o && x.bot), s = sum(l.map(x => x.bot)), tak = Math.max(HUNDTAK[0], P(o) * HUNDTAK[1]); if (s > tak) for (const x of l) x.bot = ti(x.bot * tak / s); }
  for (const f of rang) { const l = F.filter(x => x.f === f && x.bot), s = sum(l.map(x => x.bot)), har = P(f) - tapt[f]; if (s > har) for (const x of l) x.bot = ti(x.bot * har / s); }

  const D = Object.fromEntries(rang.map(p => [p, P(p)])), akter = [], flytt = {}, linjer = Object.fromEntries(rang.map(p => [p, []])); // linjer: det hver mobil får vite, [nr på akten, kode, hvem, sum]
  const flyt = (f, t, s) => { if (s && f !== t) { const q = f + '\n' + (t ?? ''); flytt[q] = (flytt[q] || 0) + s; } };
  const akt = (a, e) => { a.d = {}; for (const [p, v] of e) if (v) a.d[p] = (a.d[p] || 0) + v; for (const p in a.d) { D[p] += a.d[p]; if (!a.d[p]) delete a.d[p]; } a.vekt = sum(Object.values(a.d).filter(v => v > 0)) + sum(a.kull || [0]); a.id = akter.length; akter.push(a); return a; };
  const si = (p, a, kode, hvem, s) => linjer[p].push([a.id, kode, hvem, s]);
  const etter = {}; // tyv → akten der byttet ble tatt, så agenten kan komme rett etter
  const fangst = {}; for (const x of F) if (x.n && !['kull', 'robin'].includes(x.k)) (fangst[x.f] ||= []).push(x);
  const ranere = o => F.filter(x => x.o === o && !['magnet', 'robin'].includes(x.k));
  for (const o of rang) {
    const l = ranere(o); if (!l.length) continue; l.sort((a, b) => (b.n || b.bot) - (a.n || a.bot));
    const a = akt({ t: 'ran', o, h: hund(o), r: l.map(x => [x.f, x.k, x.b ? x.bot : x.n, x.b]) }, l.flatMap(x => x.b ? [[x.f, -x.bot], [o, x.bot]] : [[o, -x.n], ...(x.k === 'kull' ? [] : [[x.f, x.n]])])); a.kull = [sum(l.filter(x => x.k === 'kull').map(x => x.n))]; a.vekt = sum(l.map(x => x.n + x.bot));
    for (const x of l) { etter[x.f] = a; if (x.b) { flyt(x.f, o, x.bot); si(x.f, a, 'bitt', o, -x.bot); } else { if (x.k === 'kull') flyt(o, null, x.n); si(x.f, a, x.k === 'kull' ? 'kullet' : 'tok', o, x.n); } }
    const tyver = l.filter(x => !x.b), tatt = l.filter(x => x.b); if (tyver.length) si(o, a, 'ranet', tyver.length > 1 ? tyver.length : tyver[0].f, -sum(tyver.map(x => x.n))); if (tatt.length) si(o, a, 'voff', tatt.length > 1 ? tatt.length : tatt[0].f, sum(tatt.map(x => x.bot)));
  }
  for (const p of rang) if (valg[p]?.t === 'magnet') {
    const l = F.filter(x => x.f === p), tatt = sum(l.map(x => x.n)), bot = sum(l.map(x => x.bot)), a = akt({ t: 'magnet', p, n: tatt, bot, b: l.filter(x => x.b).map(x => x.o) }, l.flatMap(x => x.b ? [[p, -x.bot], [x.o, x.bot]] : [[x.o, -x.n], [p, x.n]])); a.vekt = tatt + bot; etter[p] = a;
    si(p, a, 'dro', null, tatt - bot); for (const x of l) if (x.b) { flyt(p, x.o, x.bot); si(x.o, a, 'voff', p, x.bot); } else si(x.o, a, 'dratt', p, -x.n);
  }
  for (const p of rang) if (valg[p]?.t === 'robin') {
    const l = F.filter(x => x.f === p), e = [], faar = Object.fromEntries(bunn.map(q => [q, 0]));
    for (const x of l) { e.push([x.o, -x.n]); const del = ti(x.n / m); bunn.forEach((q, i) => { const s = i ? del : x.n - del * (m - 1); e.push([q, s]); faar[q] += s; flyt(x.o, q, s); }); } // resten etter deling går til den første av de nederste
    const a = akt({ t: 'robin', p, gir: l.map(x => [x.o, x.n]), faar: bunn }, e); a.vekt = sum(l.map(x => x.n)); for (const x of l) si(x.o, a, x.b ? 'neirobin' : 'ga', p, -x.n); for (const q of bunn) si(q, a, 'fikk', p, faar[q]);
  }
  // 3: agentene får det tyven tok. Er de flere om samme tyv, deler de. Fra nå av hører byttet til agenten i regnskapet
  const eier = {}; for (const [d, t] of agenter) (eier[t] ||= []).push(d);
  for (const t of rang) {
    const l = fangst[t] || [], A = eier[t] || []; if (!A.length) { for (const x of l) flyt(x.o, t, x.n); continue; }
    if (!l.length) { for (const d of A) linjer[d].push([-1, 'tom', t, 0]); continue; }
    A.forEach((d, i) => { let s = 0; for (const x of l) { const v = i ? ti(x.n / A.length) : x.n - ti(x.n / A.length) * (A.length - 1); s += v; flyt(x.o, d, v); } const a = akt({ t: 'agent', p: d, o: t, n: s, etter: etter[t].id }, [[t, -s], [d, s]]); si(d, a, 'snappet', t, s); si(t, a, 'snytt', d, -s); });
  }
  // 4: byttesekkene, helt til slutt og på det som faktisk står der da. Ingen bytter seg nedover
  for (const [p, o] of bytter) { const v = D[o] - D[p]; if (v <= 0) { linjer[p].push([-1, 'forbi', o, 0]); continue; } const a = akt({ t: 'bytte', p, o, n: v }, [[p, v], [o, -v]]); flyt(o, p, v); si(p, a, 'byttet', o, v); si(o, a, 'byttetbort', p, -v); }
  const best = Math.max(...rang.map(p => D[p])), gml = rang[0], ny = D[gml] === best ? gml : rang.find(p => D[p] === best);
  return { akter, slutt: D, gml, ny, linjer, flytt: Object.entries(flytt).map(([q, s]) => { const [f, t] = q.split('\n'); return [f, t || null, s]; }) };
}

// --- Regien: de største hendelsene én og én, resten samlet, bytter til slutt. Aldri over 16 sekunder ---
export function regi(r) {
  const bytte = r.akter.filter(a => a.t === 'bytte'), enheter = r.akter.filter(a => !['bytte', 'agent'].includes(a.t) && a.vekt > 0).map(a => { const l = [a, ...r.akter.filter(b => b.t === 'agent' && b.etter === a.id)]; return { l, v: Math.max(...l.map(x => x.vekt)) + (l.some(x => r.gml in x.d) ? 1500 : 0) + (l.some(x => r.ny in x.d) ? 700 : 0) + (a.t !== 'ran' ? 500 : 0) }; }).sort((a, b) => b.v - a.v);
  const alt = sum(enheter.map(e => e.l.length)) + bytte.length, plass = 4 - bytte.length, store = []; let brukt = 0;
  for (const e of enheter) if (brukt + e.l.length <= (alt <= 4 ? 9 : plass)) { store.push(e); brukt += e.l.length; }
  const smaa = enheter.filter(e => !store.includes(e)).flatMap(e => e.l), vis = [...store.reverse().flatMap(e => e.l), ...bytte], plan = [{ t: 'alarm', D: T.alarm }]; // den største til slutt
  if (smaa.length) { const d = {}; for (const a of smaa) for (const p in a.d) d[p] = (d[p] || 0) + a.d[p]; const strek = []; for (const a of smaa) { if (a.t === 'ran') for (const [f, k, s, b] of a.r) k !== 'kull' && s && strek.push(b ? [f, a.o] : [a.o, f]); if (a.t === 'agent') strek.push([a.o, a.p]); if (a.t === 'magnet') for (const p of Object.keys(a.d)) p !== a.p && strek.push([p, a.p]); if (a.t === 'robin') a.gir.forEach(([p], i) => a.faar[i] && strek.push([p, a.faar[i]])); } plan.push({ t: 'strom', D: T.strom, ant: smaa.length, d, s: strek.slice(0, 60), ids: smaa.map(a => a.id) }); }
  const D = Math.min(T.aktMaks, Math.max(T.akt, (T.maks - 300 - T.alarm - T.slutt - (smaa.length ? T.strom : 0)) / Math.max(1, vis.length))) | 0;
  for (const { vekt, kull, etter, id, ...a } of vis) plan.push({ ...a, D, ids: [id] });
  plan.push({ t: 'slutt', D: T.slutt, d: {}, gml: r.gml, ny: r.ny }); let t = 0; for (const a of plan) { a.t0 = t; t += a.D; a.d ||= {}; } return plan;
}

// --- Kortene. Lederen får et svakt kort, og de bakerste de beste ---
const VEKT = [ // [front, midten, bak]
  ['kull', [5, 1, 0]], ['agent', [4, 2.5, .6]], ['bein', [.6, 2.5, 3]], ['stor', [.5, 2.5, 3]], ['magnet', [.6, 1.5, 2]],
];
function delUt(k, rang) {
  const n = rang.length, m = Math.min(3, n >> 1), kort = {}, robin = n > 3 && k.tilfeldig(5) < 2 ? n - 1 - k.tilfeldig(m) : -1; let forrige = -9, sekker = 0;
  const bytteStart = 1 + k.tilfeldig(Math.max(1, n - 1));
  for (const i of [...rang.keys()].map(i => (i + bytteStart) % n)) if (i > (n > 12 ? n * .2 : n * .4) && i !== robin && sekker < (n > 9 && n < 20 ? 2 : 1) && Math.abs(i - forrige) > 4 && k.tilfeldig(10) < 5) { kort[rang[i]] = 'bytte'; forrige = i; sekker++; }
  rang.forEach((p, i) => {
    if (kort[p]) return; if (i === robin) { kort[p] = 'robin'; return; } if (!i) { kort[p] = n > 2 && k.tilfeldig(2) ? 'agent' : 'kull'; return; }
    const u = i / (n - 1) * 2, a = Math.floor(Math.min(1, u)), v = VEKT.map(([id, w]) => [id, (id === 'magnet' && n < 4) || (id === 'agent' && n < 3) ? 0 : w[a] + (w[a + 1] - w[a]) * (u - a)]); let x = k.rnd() * sum(v.map(q => q[1])); kort[p] = (v.find(q => (x -= q[1]) <= 0) || v[2])[0];
  });
  return kort;
}
const rangert = k => k.stokk(k.pids).sort((a, b) => k.spiller(b).poeng - k.spiller(a).poeng);
const foran = (L, p) => { const i = L.rang.indexOf(p); return L.rang.slice(Math.max(0, i - 2), i); };

function avslor(k, L, t) {
  const her = L.rang.filter(p => k.pids.includes(p)), poeng = Object.fromEntries(her.map(p => [p, k.spiller(p).poeng])), valg = Object.fromEntries(her.filter(p => L.valg[p]).map(p => [p, L.valg[p]]));
  const r = oppgjor(poeng, valg, her); L.f = 'avsl'; L.fra = Math.round(t); L.for = poeng; L.r = { slutt: r.slutt, gml: r.gml, ny: r.ny, linjer: r.linjer, flytt: r.flytt }; L.plan = regi(r); L.til = L.fra + L.plan.at(-1).t0 + L.plan.at(-1).D; k.hendelse({ t: 'del' });
}
const naaI = (L, t) => { const u = t - L.fra; let i = L.plan.length - 1; while (i > 0 && L.plan[i].t0 > u) i--; return [i, Math.min(L.plan[i].D, Math.round(u - L.plan[i].t0))]; };
const foerI = (L, i) => { const p = { ...L.for }; for (let j = 0; j < i; j++) for (const [q, v] of Object.entries(L.plan[j].d)) p[q] += v; return p; };


export default {
  id: 'kupp', navn: 'Julekuppet', regel: 'Alle velger ett trekk i smug: stjel fra noen, eller pass på dine egne poeng. Så går alarmen!',
  tid: (T.valg + T.maks) / 1000 + 1.5, fasitTid: 6, spenn: 0, antall: 1, minSpillere: 2, hz: 10, mobilHver: 3, flytter: true, skjult: true,
  start(k) { const rang = rangert(k); return { f: 'valg', fra: 0, til: T.valg, rang, kort: delUt(k, rang), valg: {}, hopp: {} }; },
  apent: () => ({}),
  inn(k, L, pid, v, t) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return;
    if (v.hopp === 1 && L.f === 'avsl' && t > (L.hopp[pid] || 0)) { L.hopp[pid] = Math.round(t + 900); return k.hendelse({ t: 'hopp', p: pid }); }
    if (L.f !== 'valg' || t >= L.til || typeof v.t !== 'string' || !L.kort[pid] || !['lomme', 'hund', L.kort[pid]].includes(v.t)) return;
    let o = null; if (KORT[v.t].m) { const lov = v.t === 'bytte' ? foran(L, pid) : k.pids; if (typeof v.o === 'string' && v.o !== pid && lov.includes(v.o)) o = v.o; else if (v.t === 'bytte') o = lov.at(-1) || null; }
    if (!L.valg[pid]) k.hendelse({ t: 'klar', p: pid }); L.valg[pid] = { t: v.t, o };
  },
  tikk(k, L, t) {
    if (L.f === 'avsl') return t >= L.til;
    const her = k.pids.filter(k.paa); if (t > 7000 && her.length && her.every(p => L.valg[p] && (L.valg[p].o || !KORT[L.valg[p].t].m))) L.til = Math.min(L.til, Math.round(t + T.siste));
    if (t >= L.til) avslor(k, L, t);
  },
  tv(k, L, t) {
    if (L.f === 'valg') return { f: 'valg', ig: Math.max(0, Math.round(L.til - t)), klar: k.pids.filter(p => L.valg[p]) };
    const [i, u] = naaI(L, t), { t0, ids, ...a } = L.plan[i]; return { f: 'avsl', i, u, a, p: foerI(L, i), siste: i === L.plan.length - 1 };
  },
  mobil(k, L, pid, t) {
    if (L.f === 'valg') return { f: 'valg', ig: Math.max(0, Math.round(L.til - t)), k: L.kort[pid] || null, v: L.valg[pid] || null, ...(L.kort[pid] === 'bytte' ? { bm: foran(L, pid) } : {}) };
    const [i, u] = naaI(L, t), vist = new Set(L.plan.slice(0, i + 1).flatMap((a, j) => j < i || u > a.D * TELL[0] ? a.ids || [] : [])), p = foerI(L, i), ferdig = i === L.plan.length - 1; if (u > L.plan[i].D * TELL[0]) for (const [q, v] of Object.entries(L.plan[i].d)) p[q] += v;
    return { f: 'avsl', po: p[pid] ?? 0, pl: 1 + Object.values(p).filter(x => x > (p[pid] ?? 0)).length, l: (L.r.linjer[pid] || []).filter(x => vist.has(x[0]) || (ferdig && x[0] < 0)).slice(-6).map(x => x.slice(1)), sl: ferdig ? 1 : 0 };
  },
  fasit(k, L) {
    if (L.f === 'valg') avslor(k, L, L.til);
    const { slutt, gml, ny, linjer, flytt } = L.r, gi = {}; for (const p of k.pids) if (p in slutt) gi[p] = slutt[p] - L.for[p];
    return { gi, gml, ny, slutt, mitt: Object.fromEntries(k.pids.map(p => [p, (linjer[p] || []).filter(x => x[3] || x[0] < 0).sort((a, b) => Math.abs(b[3]) - Math.abs(a[3])).slice(0, 2).map(x => x.slice(1))])), flytt: flytt.filter(([f]) => k.pids.includes(f)) };
  },
};
