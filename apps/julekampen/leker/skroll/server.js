// Skrollekongen: den som får flest meter film forbi tommelen, vinner. Mobilen viser videoene med én gang; serveren får bare hvor mange som er dyttet forbi og hvilke gullvideoer som er likt, og regner ut meterne selv.
import { TID, TURBO, HJERTE, MERKER, slag, dytt } from './felles.js';
const FART = 6.5, SPAR = 8, LAAS = 450, FAST = 2600; // dytt i sekundet, hvor mange som kan spares opp, kortest tid i en reklame, når noen sitter fast
const hel = x => Number.isInteger(x) && x >= 0 && x < 1e6;

export default {
  id: 'skroll', navn: 'Skrollekongen', regel: 'Skroll så langt tommelen klarer. Lik gullvideoene, og hopp over reklamen!',
  tid: TID, fasitTid: 10, spenn: 0, antall: 1, minSpillere: 1, hz: 10, mobilHver: 2,
  // n: videoer forbi, v: så mange sier mobilen, m: meter, g: gullhjerter, l: siste gullvideo som ble likt, x: doble dytt igjen, b: dytt i banken, r: når reklamen startet, f: sitter fast, o: på hodet til, k: høyder passert
  start: k => ({ fro: k.tilfeldig(1e6), turbo: 0, merke: 0, sp: Object.fromEntries(k.pids.map(p => [p, { n: 0, v: 0, m: 0, g: 0, l: 0, x: 0, b: 4, r: 0, f: 0, o: 0, k: 0 }])) }),
  apent: L => ({ fro: L.fro }),
  inn(k, L, pid, v, t) {
    const p = L.sp[pid]; if (!p || !v || typeof v !== 'object') return;
    if (hel(v.n)) p.v = Math.max(p.v, Math.min(v.n, p.n + 40));
    if (Array.isArray(v.l)) for (const i of v.l.slice(-6)) if (hel(i) && i > p.l && i <= p.n + 8 && slag(L.fro, i) === 'g') { p.l = i; p.g++; p.m += HJERTE * (t >= TURBO ? 2 : 1); k.hendelse({ t: 'gull', p: pid }); }
  },
  tikk(k, L, t, dt) {
    if (!L.turbo && t >= TURBO) { L.turbo = 1; k.hendelse({ t: 'turbo' }); }
    for (const id of k.pids) {
      const p = L.sp[id]; if (!p) continue; p.b = Math.min(SPAR, Math.round((p.b + dt / 1000 * FART) * 100) / 100);
      while (p.n < p.v && p.b >= 1 && (!p.r || t >= p.r + LAAS)) {
        p.b--; p.r = p.f = 0; dytt(p, L.fro, L.turbo); const s = slag(L.fro, p.n);
        if (s === 'r') p.r = Math.max(1, Math.round(t)); if (s === 'k') { p.o = Math.round(t) + 2000; k.hendelse({ t: 'katt', p: id }); }
      }
      if (p.r && !p.f && t > p.r + FAST) { p.f = 1; k.hendelse({ t: 'fast', p: id }); }
      while (p.k < MERKER.length && p.m >= MERKER[p.k][0]) if (++p.k > L.merke) { L.merke = p.k; k.hendelse({ t: 'merke', p: id, i: p.k - 1 }); }
    }
  },
  // sp: pid → [meter, videoer, tilstand]. Tilstand: 0 skroller, 1 i en reklame, 2 på hodet, 3 superflikk
  tv: (k, L, t) => ({ tu: L.turbo, sp: Object.fromEntries(k.pids.filter(p => L.sp[p]).map(id => { const p = L.sp[id]; return [id, [p.m, p.n, t < p.o ? 2 : p.r ? 1 : p.x ? 3 : 0]]; })) }),
  mobil(k, L, pid) {
    const p = L.sp[pid]; if (!p) return null; let pl = 1, foran = null; for (const id of k.pids) { const q = L.sp[id]; if (q && q.m > p.m) { pl++; if (!foran || q.m < L.sp[foran].m) foran = id; } }
    return { n: p.n, m: p.m, x: p.x, l: p.l, g: p.g, tu: L.turbo, pl, ...(foran ? { bak: [k.spiller(foran)?.navn || '', L.sp[foran].m - p.m] } : {}) };
  },
  fasit(k, L) {
    const rekke = k.pids.filter(p => L.sp[p]).sort((a, b) => L.sp[b].m - L.sp[a].m || L.sp[b].g - L.sp[a].g), best = Math.max(700, L.sp[rekke[0]]?.m || 0);
    return { gi: Object.fromEntries(rekke.map(p => [p, L.sp[p].n ? Math.round((60 + 940 * (L.sp[p].m / best) ** 1.8) / 10) * 10 : 0])), rekke: rekke.map(p => [p, L.sp[p].m, L.sp[p].g, L.sp[p].n]) };
  },
};
