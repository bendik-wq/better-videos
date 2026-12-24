// Dyretoget: alle velger i smug hvilken vei toget skal ta over juvet. Kommer det flere tog enn brua tåler, ramler alle på den i elva.
// Fasene (L.f): adopt (bare hvis noen mangler dyr) → vis (hvem kjører hva) → fire ganger velg og kryss → slutt.
// Hemmelig til hver bru blir kjørt: L.valg og L.tiss. TV-en får bare vite hvem som er klar, og aldri noe om en bru før den står for tur.
import { HUND, KATT, REV, PINNSVIN, SKUNK, ELG, GRIS, KANIN, DYR, adopsjonFerdig, adopsjonInn, delUtResten, dyrene, kjeledyr, nyAdopsjon, stell } from '../felles/dyr/dyr.js';
import { RUNDER, T, TUNNEL, IS, TRE, GULL, stinkTap, taket, tissTap, timeplan } from './bane.js';

// Tallene som balanserer dyrene. bitt: det hunden tar fra hvert tog, og høyst hvor mange. bad: det grisen får for å havne i elva.
export const P = { bitt: 75, bittMaks: 2, bad: 120, heng: .5, tiss: 100, tissMaks: 300, elg: 2, tak: 1500 };
const VERDI = [[50, 100, 200, 300], [50, 100, 200, 350], [50, 150, 200, 300], [100, 200, 400, 600]]; // den siste runden er dobbel
const tyngde = d => d === KANIN ? 0 : d === ELG ? 2 : 1;

// Oppgjøret for én runde. Ren funksjon: samme inndata gir samme svar.
// veier: [{ v, tak }] der nummer 0 er tunnelen. tog: [{ p, d, vei, tiss, liv }], tiss er en bru (1–3) eller 0, liv er 1 så lenge katten har livet sitt.
// tap: så mange tog mindre brua tåler for hvert tiss. gang: 2 i den siste runden. trekk(n): et tall fra 0 til n-1, avgjør hvem som snur for stanken.
// stink: så mange tog for mye skunken klarer å skremme bort. Gir { veier: [{ tog, foer, tak, last, ok, kull, snu, stinker, stj }], ut: { pid: { vei, hva, p, tiss } } }
// hva: 'tunnel' 'over' 'snudd' 'elva' 'beina' (katten) 'hang' (pinnsvinet) 'bad' (grisen)
export function oppgjor(veier, tog, { tap = 1, gang = 1, stink = 1, trekk = () => 0 } = {}) {
  const ut = Object.fromEntries(tog.map(q => [q.p, { vei: q.vei, hva: 'tunnel', p: 0, tiss: 0 }]));
  const res = veier.map(({ v, tak }, i) => {
    let med = tog.filter(q => q.vei === i); const alle = med.map(q => q.p), kull = i ? tog.filter(q => q.tiss === i).map(q => q.p) : [], R = { tog: alle, foer: tak, tak: i ? Math.max(0, tak - kull.length * tap) : 0, last: 0, ok: true, kull, snu: [], stinker: null, stj: [] };
    if (i === TUNNEL) { for (const q of med) ut[q.p].p = v; return R; }
    R.last = med.reduce((a, q) => a + tyngde(q.d), 0);
    // Skunken: er det akkurat ett tog for mye på brua, snur et av de andre på grunn av lukta (noen flere når vi er mange)
    const skunk = med.find(q => q.d === SKUNK); let andre = med.filter(q => q !== skunk && tyngde(q.d));
    if (skunk && R.last > R.tak && R.last <= R.tak + stink && andre.length >= R.last - R.tak) {
      R.stinker = skunk.p; while (R.last > R.tak && andre.length) { const valg = andre.filter(q => q.d !== SKUNK), l = valg.length ? valg : andre, s = l[trekk(l.length)]; R.snu.push(s.p); R.last -= tyngde(s.d); ut[s.p].hva = 'snudd'; andre = andre.filter(q => q !== s); }
      med = med.filter(q => !R.snu.includes(q.p));
    }
    R.ok = R.last <= R.tak;
    if (R.ok) {
      for (const q of med) Object.assign(ut[q.p], { hva: 'over', p: v * (q.d === ELG ? P.elg : 1) });
      for (const h of med.filter(q => q.d === HUND)) for (const q of med.filter(q => q !== h && q.d !== HUND).slice(0, P.bittMaks)) { const n = Math.min(P.bitt * gang, ut[q.p].p); if (n > 0) { ut[q.p].p -= n; ut[h.p].p += n; R.stj.push([q.p, h.p, n]); } }
    } else for (const q of med) Object.assign(ut[q.p], q.d === KATT && q.liv ? { hva: 'beina', p: v } : q.d === PINNSVIN ? { hva: 'hang', p: Math.round(v * P.heng / 5) * 5 } : q.d === GRIS ? { hva: 'bad', p: P.bad * gang } : { hva: 'elva', p: 0 });
    // Den som tisset, tjener på hvert tog som ramlet (ikke sitt eget)
    if (!R.ok) for (const s of kull) { const n = med.filter(q => q.p !== s).length; ut[s].tiss += Math.min(P.tissMaks, n * P.tiss); }
    return R;
  });
  return { veier: res, ut };
}

const start = (L, f, t, varer) => { L.f = f; L.fra = Math.round(t); L.til = Math.round(t + varer); };
function nyRunde(k, L, t, r) {
  const n = k.pids.length, elger = k.pids.filter(p => L.dyr[p]?.[0] === ELG).length, rekke = k.stokk([0, 1, 2]); Object.assign(L, { r, valg: {}, tiss: {}, sist: 0, sikter: 0, res: null, plan: [] });
  // sp: hvilket spor veien ligger i, 0 er nærmest. Tunnelen er alltid innerst, inne i fjellet. Bruene bytter plass for hver runde
  L.veier = [0, 1, 2, 3].map(i => ({ v: VERDI[r][i], tak: i ? taket(n, i, elger) + (n > 9 && i < GULL && r % 2 ? 1 : 0) : 0, sp: i ? rekke[i - 1] : 3 }));
  start(L, 'velg', t, r ? T.velg : T.forst); k.hendelse({ t: 'runde', r });
}
function kryss(k, L, t) {
  const her = k.pids, tog = k.stokk(her).map(p => ({ p, d: L.dyr[p]?.[0] ?? 0, vei: L.valg[p] ?? TUNNEL, tiss: L.tiss[p] || 0, liv: L.liv[p] ? 0 : 1 })), gang = L.r === RUNDER - 1 ? 2 : 1, R = oppgjor(L.veier, tog, { tap: tissTap(her.length), gang, stink: stinkTap(her.length), trekk: k.tilfeldig });
  L.res = R; let u = 500; L.plan = R.veier.map((q, i) => { const p = timeplan(i, q.tog.length, q.kull.length, q.ok, q.snu.length), fra = u; u += p.slutt; return { fra: Math.round(fra), ...Object.fromEntries(Object.entries(p).map(([a, b]) => [a, Math.round(b)])) }; });
  for (const p of her) { const x = R.ut[p]; if (!x) continue; if (L.tiss[p]) L.brukt[p] = 1; if (x.hva === 'beina') L.liv[p] = 1; if (['elva', 'bad'].includes(x.hva)) { L.fall[p] = (L.fall[p] || 0) + 1; stell(k, p, -12); } L.sum[p] = (L.sum[p] || 0) + x.p + x.tiss; }
  for (const v of R.veier) for (const [a, b, n] of v.stj) L.flytt.push([a, b, n]);
  start(L, 'kryss', t, u + T.pust);
}
const naar = (L, i) => L.plan[i].fra; // når vei i begynner, målt fra starten av kryssingen
const vist = (L, p, u) => { const x = L.res?.ut[p]; return !!x && u >= naar(L, x.vei) + L.plan[x.vei].dom + 350; }; // har TV-en vist hvordan det gikk med p?
const tissVist = (L, p, u) => L.tiss[p] && u >= naar(L, L.tiss[p]) + L.plan[L.tiss[p]].dom + 350;
const synlig = (L, p, u) => Math.min(P.tak, L.f === 'kryss' ? L.sum[p] - (vist(L, p, u) ? 0 : L.res.ut[p]?.p || 0) - (tissVist(L, p, u) ? 0 : L.res.ut[p]?.tiss || 0) : L.sum[p] || 0); // poengene slik de står på skjermen nå

export default {
  id: 'tog', navn: 'Dyretoget', regel: 'Velg bru til toget ditt i smug. Kommer det flere tog enn brua tåler, ramler alle i elva!',
  tid: k => Math.ceil(((k.pids.every(p => kjeledyr(k, p)) ? 0 : T.adopt) + T.vis + T.forst + 3 * T.velg + 4 * (T.pust + 25000) + T.slutt) / 1000), fasitTid: 9, spenn: 0, antall: 1, minSpillere: 2, hz: 10, mobilHver: 2,
  start(k) {
    const alle = k.pids.every(p => kjeledyr(k, p)), L = { f: '', fra: 0, til: 0, ad: alle ? null : nyAdopsjon(T.adopt), dyr: dyrene(k), r: -1, veier: [], valg: {}, tiss: {}, brukt: {}, liv: {}, sum: {}, fall: {}, flytt: [], res: null, plan: [], sist: 0, sikter: 0 };
    start(L, alle ? 'vis' : 'adopt', 0, alle ? T.vis : T.adopt); return L;
  },
  apent: L => ({ dyr: L.dyr }),
  inn(k, L, pid, v, t) {
    if (!v || typeof v !== 'object' || Array.isArray(v)) return;
    if (L.f === 'adopt') { if (adopsjonInn(k, L.ad, pid, v, t)) { L.dyr = dyrene(k); k.apentEndret(); } return; }
    if (L.f !== 'velg') return; const bru = x => Number.isInteger(x) && x >= 0 && x <= GULL;
    if (bru(v.vei) && L.valg[pid] !== v.vei) { if (!(pid in L.valg)) k.hendelse({ t: 'klar', p: pid }); L.valg[pid] = v.vei; L.sist = Math.round(t); }
    if (v.sikt === 1 && !L.brukt[pid] && !(pid in L.tiss)) L.sikter = Math.round(t + 3000); // leter etter en bru å tisse på: litt mer tid
    if (bru(v.tiss) && !L.brukt[pid]) { if (v.tiss) L.tiss[pid] = v.tiss; else delete L.tiss[pid]; L.sist = Math.round(t); }
  },
  tikk(k, L, t) {
    if (L.f === 'adopt') { if (adopsjonFerdig(k, L.ad, t)) { L.dyr = dyrene(k); k.apentEndret(); start(L, 'vis', t, T.vis); } return false; }
    if (L.f === 'vis') { if (t >= L.til) nyRunde(k, L, t, 0); return false; }
    if (L.f === 'velg') {
      const her = k.pids.filter(k.paa), u = t - L.fra; if (t >= L.til || (u > T.minst && t > L.sist + T.naade && t > L.sikter && her.length && her.every(p => p in L.valg))) kryss(k, L, t); return false;
    }
    if (L.f === 'kryss') { if (t < L.til) return false; if (L.r < RUNDER - 1) { L.dyr = dyrene(k); k.apentEndret(); nyRunde(k, L, t, L.r + 1); return false; } start(L, 'slutt', t, T.slutt); return false; }
    return t >= L.til;
  },
  tv(k, L, t) {
    const m = { f: L.f, ig: Math.max(0, Math.round(L.til - t)), tot: L.til - L.fra, r: L.r }, her = k.pids; if (L.f === 'adopt' || L.f === 'vis') return m;
    m.ve = L.veier.map(q => [q.v, q.tak, q.sp]); const u = t - L.fra; m.sum = Object.fromEntries(her.filter(p => L.sum[p]).map(p => [p, synlig(L, p, u)]));
    if (L.f === 'velg') { m.klar = her.filter(p => p in L.valg); return m; }
    if (!L.res) return m; m.u = Math.round(u); m.nr = L.plan.findLastIndex(q => u >= q.fra && q.slutt); m.pl = {}; // bare veiene som har stått for tur
    L.plan.forEach((q, i) => { if (!q.slutt || (L.f === 'kryss' && u < q.fra)) return; const R = L.res.veier[i], x = p => L.res.ut[p]; m.pl[i] = { fra: q.fra, tid: [q.tiss, q.inn, q.full, q.dom, q.slutt], tog: R.tog.filter(p => her.includes(p)).map(p => [p, x(p).hva, x(p).p]), foer: R.foer, tak: R.tak, last: R.last, ok: R.ok ? 1 : 0, kull: R.kull.filter(p => her.includes(p)).map(p => [p, x(p).tiss]), snu: R.snu, av: R.stinker, stj: R.stj }; });
    return m;
  },
  mobil(k, L, pid, t) {
    const m = { f: L.f, ig: Math.max(0, Math.round(L.til - t)), r: L.r, sum: synlig(L, pid, t - L.fra) }; if (L.f === 'adopt') { m.dyr = L.dyr[pid] || null; return m; } if (L.f === 'vis') return m;
    m.ve = L.veier.map(q => [q.v, q.tak]); m.valg = L.valg[pid] ?? -1; m.tiss = L.tiss[pid] || 0; m.brukt = L.brukt[pid] && L.f === 'velg' ? 1 : 0; m.liv = L.liv[pid] ? 0 : 1;
    if (L.f === 'velg') { if (L.dyr[pid]?.[0] === REV) m.rev = [0, 1, 2, 3].map(i => k.pids.filter(p => p !== pid && L.valg[p] === i).length); m.n = k.pids.filter(p => k.paa(p) && !(p in L.valg)).length; return m; }
    const u = t - L.fra, x = L.res?.ut[pid]; if (!x || (L.f === 'kryss' && !vist(L, pid, u))) { m.vent = 1; return m; }
    m.hva = x.hva; m.p = x.p; m.vei = x.vei; const R = L.res.veier[x.vei]; m.stj = R.stj.filter(s => s[0] === pid || s[1] === pid); m.last = R.last; m.tak = R.tak; if (R.snu.includes(pid)) m.av = R.stinker; if (R.stinker === pid) m.reddet = R.snu.length; m.kull = R.kull.length && !R.ok ? R.kull[0] : null; if (L.tiss[pid] && (L.f !== 'kryss' || tissVist(L, pid, u))) m.bonus = x.tiss; return m;
  },
  fasit(k, L) {
    const her = k.pids, gi = {}; if (!her.every(p => L.dyr[p])) { delUtResten(k); } for (const p of her) gi[p] = Math.max(0, Math.min(P.tak, L.sum[p] || 0));
    const rekke = [...her].sort((a, b) => gi[b] - gi[a]); return { gi, dyr: dyrene(k), rekke: rekke.map(p => [p, gi[p]]), fall: L.fall, flytt: L.flytt.filter(q => her.includes(q[0]) && her.includes(q[1])) };
  },
};
