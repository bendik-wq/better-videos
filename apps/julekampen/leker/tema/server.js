// Sisteplassen bestemmer: karusellen trekker tre temaer, og den som ligger sist, velger ett. Svarer velgeren riktig, stjeler den i tillegg poeng fra lederen.
import { BANK } from './sporsmal.js';
import { TEMA } from './navn.js';
export const HJUL = 5200, VELG = 7000, VIS = 2100, SPOR = 16000, TID = 31;
const forrige = new Map(); // pid → når den valgte sist. Tilstanden er ny hver omgang, så dette huskes her. Går det tapt, kan samme spiller i verste fall velge to ganger på rad
export function finnVelger(k) {
  const naa = Date.now(); for (const [p, x] of forrige) if (naa - x.naar > 150e3) forrige.delete(p);
  const her = k.pids.filter(p => k.paa(p)), alle = her.length ? her : k.pids, uten = alle.filter(p => !(k.q > 0 && forrige.get(p)?.q === k.q - 1)), l = uten.length ? uten : alle, bunn = Math.min(...l.map(p => k.spiller(p).poeng)), v = k.stokk(l.filter(p => k.spiller(p).poeng === bunn))[0] ?? null;
  if (v) forrige.set(v, { q: k.q, naar: naa }); return v;
}
export function finnTyveri(k, velger) { // lederen og summen velgeren kan stjele. Null når det ikke er noe å ta
  const a = k.pids.filter(p => p !== velger).sort((x, y) => k.spiller(y).poeng - k.spiller(x).poeng)[0], har = a ? Math.max(0, k.spiller(a).poeng) : 0;
  return har > 0 && velger && k.spiller(velger) ? [a, velger, Math.min(har, 400, Math.max(100, Math.round(har * .005) * 10))] : null;
}
function til(k, L, f, t) { L.f = f; L.t0 = Math.round(t); k.hendelse({ t: 'del', f }); k.apentEndret(); }
function velg(k, L, i, t, selv) {
  L.valgt = i; L.selv = selv ? 1 : 0; const tema = L.tema[i], niva = k.q > 1 && k.tilfeldig(4) ? 2 : 1, l = BANK.map((_, j) => j).filter(j => BANK[j].tema === tema && BANK[j].niva === niva);
  L.i = l[k.trekk(l.length, tema + niva, i => BANK[l[i]].tekst + (BANK[l[i]].b || ''))]; L.valg = k.stokk(BANK[L.i].valg); L.rett = L.valg.indexOf(BANK[L.i].valg[0]); til(k, L, 'vis', t);
}
export default {
  id: 'tema', navn: 'Sisteplassen bestemmer', regel: 'Den som ligger sist, velger tema. Svarer den riktig, stjeler den poeng fra lederen!', tid: TID, fasitTid: 9, spenn: 1.2, antall: 4, hz: 10, mobilHver: 2, kunnskap: true, musikk: 'tenk',
  start(k) {
    const tema = []; for (let i = 0; tema.length < 3 && i < 40; i++) { const x = TEMA[k.trekk(TEMA.length, 'tema')]; if (!tema.includes(x)) tema.push(x); }
    return { f: 'hjul', t0: 0, tema, velger: finnVelger(k), valgt: null, selv: 0, i: null, valg: null, rett: -1, svar: {}, fro: k.tilfeldig(1000) };
  },
  apent: L => ({ f: L.f, tema: L.tema, velger: L.velger, valgt: L.valgt, selv: L.selv, fro: L.fro, ...(L.f === 'spor' ? { tekst: BANK[L.i].tekst, valg: L.valg, b: BANK[L.i].b, t0: L.t0 } : {}) }),
  inn(k, L, pid, v, t) {
    if (!v || typeof v !== 'object') return;
    if (L.f === 'velg' && pid === L.velger && Number.isInteger(v.v) && v.v >= 0 && v.v < 3) return velg(k, L, v.v, t, true);
    if (L.f !== 'spor' || !Number.isInteger(v.s) || v.s < 0 || v.s > 3 || Object.hasOwn(L.svar, pid)) return;
    L.svar[pid] = [v.s, Math.max(0, Math.round(t - L.t0))]; k.svart(pid); k.hendelse({ t: 'svar', p: pid });
  },
  tikk(k, L, t) {
    const u = t - L.t0;
    if (L.f === 'hjul' && u > HJUL) { if (!L.velger || !k.spiller(L.velger)) L.velger = finnVelger(k); til(k, L, 'velg', t); }
    else if (L.f === 'velg' && (u > VELG || (u > 1500 && !k.paa(L.velger)))) velg(k, L, k.tilfeldig(3), t, false);
    else if (L.f === 'vis' && u > VIS) til(k, L, 'spor', t);
    return L.f === 'spor' && t - L.t0 > 600 && k.alleSvart();
  },
  tv: (k, L, t) => ({ f: L.f, ig: Math.max(0, Math.round((L.f === 'velg' ? VELG : 0) - (t - L.t0))), v: L.velger, ti: L.valgt, n: Object.keys(L.svar).length }),
  mobil: (k, L, pid, t) => ({ f: L.f, v: L.velger, ti: L.valgt, s: L.svar[pid]?.[0] ?? null, ig: L.f === 'velg' ? Math.max(0, Math.round(VELG - (t - L.t0))) : 0 }),
  fasit(k, L) {
    const gi = {}, spurt = L.f === 'spor'; for (const p of k.pids) { const s = L.svar[p]; gi[p] = spurt && s && s[0] === L.rett ? 500 + Math.round(50 * (1 - Math.min(1, s[1] / SPOR))) * 10 : 0; }
    const klarte = spurt && L.svar[L.velger]?.[0] === L.rett, ty = klarte && finnTyveri(k, L.velger); if (ty) { gi[ty[0]] -= ty[2]; gi[ty[1]] += ty[2]; }
    return { gi, rett: spurt ? L.rett : -1, fordi: spurt ? BANK[L.i].fordi : '', stemmer: [0, 1, 2, 3].map(i => spurt ? k.pids.filter(p => L.svar[p]?.[0] === i) : []), velger: L.velger, klarte: !!klarte, tema: L.valgt === null ? null : L.tema[L.valgt], flytt: ty ? [ty] : [] };
  },
};
