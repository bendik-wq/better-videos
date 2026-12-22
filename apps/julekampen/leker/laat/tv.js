import { kvissTv } from '../felles/tv.js';
import { LAATER } from './laater.js';
import { arr, STILER } from './arrangement.js';
import { lagBand } from './band.js';
import { Folger, tittelLinjer, stilFest } from './folger.js';
import { tegnScene } from './flate.js';
// Orkesteret: legger tonene i kø et lite stykke fram i tid, og følger showet ved pause, neste spørsmål og slutt.
const FRAM = .3; let p = null;
const nrAv = S => [S.runde, S.q, S.fase === 'fasit' ? 'f' : 's'].join();
function stans(x, s = .25) { if (!x || x.dod) return; x.dod = true; clearInterval(x.ur); if (p === x) p = null; x.band?.demp(s); const b = x.band; setTimeout(() => b?.lukk(), s * 1000 + 300); }
function spill(S, hj, l, stil, T) { // T: sekunder ut i arrangementet
  const nr = nrAv(S), forr = S.fase === 'fasit';
  if (p?.nr === nr) { if (!forr && Math.abs(p.T - T) > .35 && !S.pause) settT(p, T); return; } // i fasiten går klokka av seg selv
  stans(p); const x = p = { nr, a: arr(LAATER[l], stil), T, i: 0, band: null, c: null, anker: 0, klokke: performance.now(), stille: false };
  const lyd = () => { if (x.band) return; const b = hj.lyd.buss(); if (!b) return; x.c = b.c; x.band = lagBand(b.c, b.ut); settT(x, x.T); };
  x.ur = setInterval(() => {
    const N = hj.S; if (!N || nrAv(N) !== nr || N.type !== 'laat' || !['spor', 'fasit'].includes(N.fase)) return stans(x, forr ? .5 : .2);
    const naa = performance.now(), dt = Math.min(2, (naa - x.klokke) / 1000); x.klokke = naa;
    if (N.pause) { if (!x.stille) { x.stille = true; x.band?.demp(.15); } return; }
    if (x.stille) { x.stille = false; settT(x, x.T); }
    lyd(); if (x.c && x.c.state === 'running') x.T = x.c.currentTime - x.anker; else x.T += dt;
    const h = x.a.hend; while (x.i < h.length && h[x.i].t < x.T + FRAM) { const e = h[x.i++]; if (x.band && e.t > x.T - .06) x.band.spill(e, x.anker + e.t); }
  }, 45);
  lyd();
}
function settT(x, T) { x.T = T; if (x.c) x.anker = x.c.currentTime - T; const i = x.a.hend.findIndex(h => h.t >= T - .02); x.i = i < 0 ? x.a.hend.length : i; if (x.band?.antall()) { x.band.demp(.04); setTimeout(() => !x.dod && !x.stille && x.band.apne(), 80); } else x.band?.apne(); }
globalThis.jkLaat = () => p && !p.dod && !p.stille ? { T: p.T, nr: p.nr } : null; // scene.js retter klokka si etter lyden
const hvem = g => { const t = g.map(x => x.navn).join(' og '); return g.length < 3 && t.length < 26 ? t : g.length === 1 ? 'Én' : `${g.length} spillere`; };
const overskrift = S => S.spor.lek.st === 'vanlig' ? S.spor.lek.tekst : STILER[S.spor.lek.st], pott = '<div class="pott"><i></i><b>1000</b><small>i potten</small></div>';
const felles = kvissTv({
  tekst: overskrift, musikk: false,
  ramme(m, S, hj) {
    hj.minne.l = m.l; spill(S, hj, m.l, S.spor.lek.st, m.t / 1000);
    const po = hj.q('.pott'); if (po) { po.children[1].textContent = m.pott; po.firstElementChild.style.transform = `scaleX(${(m.pott - 340) / 660})`; po.classList.toggle('lav', m.pott < 600); }
const st = hj.q('.stum'); if (st) st.hidden = !!hj.lyd.buss();
  },
  tegn2d: tegnScene({ klokke: () => globalThis.jkLaat?.() }),
});
export default {
  ...felles,
  spor(S, hj) { const r = felles.spor(S, hj); return { ...r, topp: r.topp + pott + '<p class="pille stum" hidden>Trykk på TV-siden for å slå på lyden</p>' }; },
  forhand(S, hj) { fasitLyd(S, hj); return felles.forhand(S, hj); },
  fasit(S, hj) {
    fasitLyd(S, hj); const F = S.fasit, r = kvissTv({ tekst: () => F.fordi }).fasit({ ...S, fasit: { ...F, fordi: '' } }, hj), g = F.gehor.map(x => hj.spiller(x)).filter(Boolean);
    return { ...r, topp: r.topp.replace('<h2>', '<h2 class="fakta">') + (g.length ? `<p class="pille gehor">${g.slice(0, 6).map(x => hj.figur(x.fig)).join('')}<span>${hj.esc(hvem(g))} har absolutt gehør</span></p>` : '') };
  },
};
function fasitLyd(S, hj) { spill(S, hj, S.fasit.l, stilFest(S.fasit.st), Math.max(0, (S.varighet - S.igjen) / 1000)); }
