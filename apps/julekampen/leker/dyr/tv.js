// Teksten, lydene og 2D-utgaven. Serveren har regien: m.a er akten som går nå, og m.u er hvor langt den er kommet.
import { DYR, kjeledyrnavn } from '../felles/dyr/dyr.js';
import { tegnDyr } from '../felles/dyr/tegn2d.js';
import { VALG, SKAAL } from './ikoner.js';
import { tekst } from './tekst.js';
export const TREFF = .46;
const farger = ['#e8455a', '#2f9bff', '#27b36a', '#a15be0', '#ff8a1f', '#14b8b0', '#ff5fa8', '#d9c21a'], glatt = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
export const halsband = i => farger[i % farger.length];
const oppslag = (S, hj) => ({ navn: p => { const x = S.spillere.find(q => q.pid === p); return x ? hj.esc(x.navn) : 'noen'; }, d: p => (S.fasit?.dyr || S.spor.lek.dyr || {})[p]?.[0] });
const kyss = (lyd, d) => lyd['dyr-' + DYR[d]?.id]?.();
function forLyd(lyd, hj, a, d) { // når akten begynner
  if (a.t === 'a' || a.t === 's' || a.t === 'x') { kyss(lyd, d(a.p)); lyd.glid(48, 62, { l: .5, v: .12 }); } if (a.t === 't') lyd.glid(62, 74, { l: .45, v: .1, type: 'triangle' });
  const inn = Math.max(0, a.D * TREFF / 1000 - .32); if (a.t === 's') hj.om(inn, () => lyd['dyr-slaas']?.()); if (a.t === 't' && a.k !== 'bom') hj.om(inn, () => lyd['dyr-tiss']?.()); if (a.k === 'innsjo') hj.om(inn + .5, () => lyd['dyr-tiss']?.()); if (a.k === 'sover') lyd['dyr-snork']?.();
}
function treffLyd(lyd, hj, a, d, M) {
  const mynter = n => { for (let i = 0; i < n; i++) lyd.klokke(84 + [0, 4, 7, 12, 9][i % 5], .1 + i * .07, .35, .09); }, si = (n, sjans = .5) => { if (M.sagt !== a.k && Math.random() < sjans) { M.sagt = a.k; lyd.stemme?.(n); } };
  if (a.t === 'a' || a.t === 's' || a.t === 'x') { if (a.k === 'bom') { lyd.kast(); hj.om(.12, () => kyss(lyd, d(a.o))); return; } lyd['dyr-bitt']?.() ?? lyd.smell(); hj.om(.14, () => kyss(lyd, d(a.k === 'bitt' ? a.p : a.o))); mynter(a.t === 'x' ? 14 : 8); si(a.k === 'bitt' ? 'dyr-vakt' : 'dyr-bitt'); }
  if (a.t === 't') { if (a.k === 'bom') return lyd.kast(); hj.om(.2, () => a.k === 'gris' ? kyss(lyd, 6) : a.o && kyss(lyd, d(a.o))); mynter(6); si('dyr-tisset', .7); hj.om(.9, () => lyd['dyr-rist']?.()); }
  if (a.t === 'k') { kyss(lyd, 7); [72, 76, 79, 84].forEach((n, i) => lyd.klokke(n, i * .08, .5, .16, 'triangle')); }
}
export default {
  musikk: 'kasino',
  spor: () => ({ topp: '<h2 id="dtopp">Velg et dyr på mobilen!</h2>', ned: '<div class="dned"></div>' }),
  ramme(m, S, hj) {
    const { lyd, minne: M } = hj, topp = hj.q('#dtopp'), ned = hj.q('.dned'); if (!topp) return; const F = oppslag(S, hj), si = (t, k = '') => { if (M.si === t) return; M.si = t; topp.innerHTML = t; topp.className = k; void topp.offsetWidth; topp.classList.add('nytt'); }, under = h => { if (M.un !== h) { M.un = h; ned.innerHTML = h; } }, sek = Math.ceil((m.ig || 0) / 1000);
    for (const h of m.h) { if (h.t === 'adopterte') { kyss(lyd, h.d); lyd.klokke(72 + (M.n = (M.n || 0) + 1) % 8, 0, .4, .12); } if (h.t === 'klar') lyd.klokke(70 + (M.n = (M.n || 0) + 1) % 9, 0, .35, .12); if (h.t === 'slag') { lyd.virvel(.5); lyd.smell(); } }
    if (m.f !== 'slag' && sek !== M.s) { M.s = sek; if (sek <= 5 && sek > 0) lyd.tikk(); }
    if (m.f === 'adopter') { const a = S.spillere.filter(p => S.spor.lek.dyr[p.pid]).length; si('Velg et dyr på mobilen!'); under(`<div class="pille">${a} av ${S.spillere.length} har adoptert. ${sek} sekunder igjen</div>`); return; }
    if (m.f === 'valg') { si(m.r === 2 ? 'Siste runde! Nå gjelder det ekstra mye' : m.r ? 'Runde 2 av 3: Hva gjør dyret ditt nå?' : 'Runde 1 av 3: Hva skal dyret ditt gjøre?'); under(`<div class="regel"><span class="a">${VALG.a.svg}Angrip</span><i>slår</i><span class="t">${VALG.t.svg}Tiss</span><i>slår</i><span class="v">${VALG.v.svg}Pass på</span><i>slår</i><span class="a">${VALG.a.svg}Angrip</span></div><div class="pille">${m.klar.length} av ${S.spillere.length} er klare. ${sek} sekunder igjen</div>`); return; }
    const [foer, ut, farge] = tekst(m.a, F, hj.tall), d = m.a.D * TREFF, n = m.r + ':' + m.i; if (M.i !== n) { M.i = n; M.t = 0; forLyd(lyd, hj, m.a, F.d); } if (m.u >= d && !M.t) { M.t = 1; treffLyd(lyd, hj, m.a, F.d, M); } m.u >= d ? si(ut, farge) : si(foer); under('');
  },
  fasit(S, hj) {
    const F = S.fasit, v = F.rekke[0], n = v && kjeledyrnavn(F.dyr[v[0]]); if (!v) return { topp: '<h2>Alle dyrene er slitne</h2>', ned: '' }; const s = S.spillere.find(p => p.pid === v[0]);
    return { topp: `<h2 class="gull">${hj.esc(n)}, ${DYR[F.dyr[v[0]][0]].den} til ${s ? hj.esc(s.navn) : 'noen'}, vant!</h2>`, ned: hj.lapper(hj.beste().slice(0, 4)) };
  },
  tegn2d(c, W, H, m, S, hj, dt, siden) {
    const M = hj.minne, F = S.fase === 'fasit' ? S.fasit : null, D = F?.dyr || S.spor.lek.dyr || {}, L = S.spillere, n = L.length, nå = performance.now() / 1000, rader = n > 16 ? 3 : n > 7 ? 2 : 1, per = Math.ceil(n / rader), h = Math.min(H * .36 / (rader > 1 ? rader * .56 : 1), W * .9 / per * .92), P = M.p2 ||= {}, a = !F && m?.f === 'slag' ? m.a : null, u = a ? Math.min(a.D, m.u + siden * 1000) / a.D : 0, vinner = F?.rekke[0]?.[0], b = F ? Object.fromEntries(F.rekke.map(x => [x[0], x[1]])) : m?.b || {};
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0d1440'); g.addColorStop(.42, '#2c3f8e'); g.addColorStop(.43, '#dfe9ff'); g.addColorStop(1, '#a9bdea'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#16244f'; for (let i = 0; i < 15; i++) { const x = W * (i + .5) / 15, s = H * (.12 + i * 7 % 5 * .018); c.beginPath(); c.moveTo(x, H * .45 - s); c.lineTo(x + s * .42, H * .45); c.lineTo(x - s * .42, H * .45); c.fill(); }
    const hjem = i => { const r = i / per | 0, q = Math.min(per, n - r * per); return [W / 2 + (i % per - (q - 1) / 2 + (r % 2 ? .28 : 0)) * W * .9 / per, H * (rader === 1 ? .74 : .55 + r * .4 / (rader - .6)) ]; }, ix = Object.fromEntries(L.map((p, i) => [p.pid, i])), sprett = [];
    const roller = a ? a.t === 'x' ? a.l : [a] : [], angr = {}, off = {}; for (const q of roller) { if (q.p) angr[q.p] = q; if (q.o) off[q.o] = q; if (q.k === 'innsjo') for (const [o] of q.l) off[o] = q; } const fram = glatt(u / .3) * (1 - glatt((u - .78) / .2)), truffet = u > TREFF;
    L.map((p, i) => [p, i]).sort((x, y) => hjem(x[1])[1] - hjem(y[1])[1]).forEach(([p, i]) => {
      const [x0, y0] = hjem(i), v = D[p.pid], s = P[p.pid] ||= { x: x0, vaat: 0 }; let x = x0, y = y0, mot = x0 < W / 2 ? 1 : -1, gaa = 0, bein = 0, vinkel = 0; const q = angr[p.pid], o = off[p.pid];
      if (q && q.o && q.t !== 'k') { const [tx, ty] = hjem(ix[q.o] ?? 0), side = tx > x0 ? -1 : 1; x += (tx + side * h * (q.t === 't' ? .95 : .8) - x0) * fram; y += (ty + 4 - y0) * fram; mot = q.t === 't' && fram > .9 ? side : u < .8 ? -side : side; gaa = fram > .02 && fram < .98 ? 1 : 0; bein = q.t === 't' && fram > .9 ? 1 : 0; if (q.t !== 't' && fram > .9) x -= side * h * .15 * Math.abs(Math.sin(u * 40)); if (q.k === 'bitt' && truffet) vinkel = side * .4 * Math.sin(Math.min(1, (u - TREFF) * 4) * Math.PI); } else if (q?.k === 'innsjo') bein = u > .2 && u < .85 ? 1 : 0;
      if (o && truffet) { const w = Math.min(1, (u - TREFF) * 3.2); if (o.k === 'bom') y -= Math.sin(w * Math.PI) * h; else x += Math.sin(u * 90) * h * .03 * (1 - w); if (o.t === 't' && o.k !== 'bom') s.vaat = 1; } s.vaat = Math.max(0, s.vaat - dt * .18);
      if (F) { gaa = p.pid === vinner ? .8 : 0; if (p.pid === vinner) y -= Math.abs(Math.sin(nå * 6)) * h * .12; } const klar = m?.f === 'valg' && m.klar.includes(p.pid);
      if (v) tegnDyr(c, v[0], x, y, h * (p.pid === vinner ? 1.18 : 1), { mot, gaa, bein, vinkel, fin: v[2] / 100, vaat: s.vaat, t: nå + i, halsband: halsband(i), sp: v[3] }); else { c.font = `${h * .5}px sans-serif`; c.textAlign = 'center'; c.fillStyle = '#e8455a'; c.fillRect(x - h * .24, y - h * .42, h * .48, h * .42); c.fillStyle = '#ffd257'; c.fillRect(x - h * .05, y - h * .42, h * .1, h * .42); c.fillRect(x - h * .28, y - h * .5, h * .56, h * .12); }
      if (bein && q && u > .28 && u < .82) { const til = q.k === 'innsjo' ? [x + mot * -h * .5, y0] : [hjem(ix[q.o])[0], hjem(ix[q.o])[1] - h * .5]; for (let j = 0; j < 14; j++) { const e = (j / 14 + nå * 2) % 1, sx = x - mot * h * .2, sy = y - h * .38; sprett.push([sx + (til[0] - sx) * e, sy + (til[1] - sy) * e - Math.sin(e * Math.PI) * h * .4]); } }
      const fs = Math.max(13, Math.min(h * .19, W * .9 / per * .17)); c.textAlign = 'center'; c.font = `800 ${fs}px Figtree,sans-serif`; const t = p.navn, tl = Math.min(c.measureText(t).width, W * .86 / per), bt = hj.tall(b[p.pid] ?? 0); c.font = `400 ${fs * 1.15}px 'Titan One',sans-serif`; const bw = Math.max(tl, c.measureText(bt).width) + fs * 1.1; c.fillStyle = klar ? '#1d8a5b' : p.pid === vinner ? '#8a5c00' : '#141a48'; c.beginPath(); c.roundRect(x0 - bw / 2, y0 + fs * .35, bw, fs * 2.65, fs * .5); c.fill(); c.fillStyle = '#ffd257'; c.fillText(bt, x0, y0 + fs * 2.65); c.fillStyle = '#fff'; c.font = `800 ${fs}px Figtree,sans-serif`; c.fillText(t, x0, y0 + fs * 1.4, W * .86 / per);
    });
    c.fillStyle = '#fff06a'; for (const [x, y] of sprett) { c.beginPath(); c.arc(x, y, h * .035, 0, 7); c.fill(); }
    if (a && truffet && u < .9) for (const q of roller) { if (!q.n || !q.o) continue; const [vx, vy] = hjem(ix[q.n > 0 ? q.o : q.p] ?? 0), e = (u - TREFF) * 2; c.globalAlpha = 1 - e * .8; c.textAlign = 'center'; c.font = `400 ${h * .34}px 'Titan One',sans-serif`; c.lineWidth = h * .05; c.strokeStyle = '#3a0d14'; c.fillStyle = '#ff8a8a'; const tx = '−' + hj.tall(Math.abs(q.n)); c.strokeText(tx, vx, vy - h * (.9 + e)); c.fillText(tx, vx, vy - h * (.9 + e)); c.globalAlpha = 1; }
  },
};
