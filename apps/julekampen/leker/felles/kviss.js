// Felles regler for alle leker med fire svar: kart, delen, bilde, tema og låt. Brukes fra server.js (ingen nettleserting her).
//   export default kviss({ id, navn, regel, antall, bank, spor(rad, L) → det alle får se, … })
// En rad er { valg: [riktig, feil, feil, feil], fordi: 'én setning', … }. Rekkefølgen stokkes, og fasiten sendes aldri før tiden er ute.
export function kviss(o) {
  const tid = o.tid || 18, vent = o.vent || 0; // vent: ms før svarene kan brukes
  return {
    fasitTid: 9, spenn: 1.2, antall: 4, hz: 5, mobilHver: 5, kunnskap: true, musikk: 'tenk', ...o, tid,
    start(k) { const L = { i: o.velg ? o.velg(k, o.bank) : k.trekk(o.bank.length), svar: {}, ...(o.ekstra?.(k) || {}) }; stokkValg(k, L, o.bank[L.i].valg); return L; },
    apent: L => ({ valg: L.valg, vent, ...o.spor(o.bank[L.i], L) }),
    inn(k, L, pid, v, t) { if (t < vent || !v || !Number.isInteger(v.s) || v.s < 0 || v.s >= L.valg.length || Object.hasOwn(L.svar, pid)) return; L.svar[pid] = [v.s, Math.round(t)]; k.svart(pid); k.hendelse({ t: 'svar', p: pid }); },
    tikk: (k, L, t) => t > vent + 600 && k.alleSvart(),
    tv: (k, L, t) => ({ n: Object.keys(L.svar).length, ...(o.tvEkstra?.(k, L, t) || {}) }),
    mobil: (k, L, pid) => ({ s: L.svar[pid]?.[0] ?? null }),
    fasit(k, L) {
      const gi = {}, ms = tid * 1000, r = o.bank[L.i];
      for (const p of k.pids) { const s = L.svar[p]; gi[p] = s && s[0] === L.rett ? 500 + Math.round(50 * (1 - Math.min(1, Math.max(0, s[1] - vent) / (ms - vent)))) * 10 : 0; }
      return { gi, rett: L.rett, fordi: r.fordi || '', stemmer: L.valg.map((_, i) => k.pids.filter(p => L.svar[p]?.[0] === i)), ...(o.fasitEkstra?.(r, L) || {}) };
    },
  };
}
export function stokkValg(k, L, valg) { L.valg = k.stokk(valg); L.rett = L.valg.indexOf(valg[0]); }
export const bot = ({ info, minne, t, flink, tilfeldig, L }) => { // L er den hemmelige tilstanden. Bare prøvebenken gir den til robotene
  if (minne.gjort || t < (info.vent || 0) + 1500 + (minne.om ??= tilfeldig(6000) * (1.3 - flink))) return [];
  minne.gjort = 1; return [{ s: tilfeldig(100) < 25 + flink * 72 && L ? L.rett : tilfeldig(info.valg.length) }];
};
