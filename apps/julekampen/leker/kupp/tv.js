// Teksten, lyden og 2D-utgaven. TV-en får bare vite hvem som er klare, og så én hendelse om gangen.
import { TELL } from './kort.js';
import { TING } from './ting.js';
import { tekst, og } from './tekst.js';
const bilde = {}, tegning = n => bilde[n] ||= Object.assign(new Image(), { src: 'data:image/svg+xml,' + encodeURIComponent(TING[n]) }), glatt = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const navnAv = (S, hj) => p => { const x = S.spillere.find(q => q.pid === p); return x ? hj.esc(x.navn) : 'noen som har gått'; };

function lyder(lyd, hj, a, d) { // d: sekunder fra start til pengene skifter hender
  const mynter = (n, t = 0) => { for (let i = 0; i < n; i++) lyd.klokke(84 + [0, 4, 7, 12, 9][i % 5], t + i * .075, .35, .09); }, voff = t => { for (const q of [0, .2]) { lyd.glid(52, 40, { t: t + q, l: .13, v: .42, type: 'sawtooth' }); lyd.stoy({ t: t + q, l: .12, f: 900, til: 400, v: .4, q: .9 }); } }, snik = () => { for (let i = 0; i < 4; i++) lyd.klokke(45 + (i % 2) * 3, .15 + i * .17, .14, .16, 'triangle'); };
  if (a.t === 'alarm') { lyd.alarm(); lyd.smell(); }
  if (a.t === 'ran') { snik(); hj.om(d - .1, () => { if (a.r.some(x => x[3])) voff(0); if (a.r.some(x => !x[3] && x[1] === 'kull')) lyd.kull(); if (a.r.some(x => !x[3] && x[1] !== 'kull')) { lyd.kast(); lyd.glid(72, 60, { l: .3, v: .2 }); } mynter(10, .15); }); }
  if (a.t === 'magnet') { lyd.glid(38, 52, { l: d, v: .22, type: 'sawtooth' }); hj.om(d, () => { lyd.smell(); mynter(16); }); }
  if (a.t === 'robin') { [67, 72, 76, 79].forEach((n, i) => lyd.klokke(n, i * .1, .5, .16, 'triangle')); hj.om(d, () => mynter(14)); }
  if (a.t === 'agent') { [57, 56, 55, 54].forEach((n, i) => lyd.klokke(n, i * .16, .3, .16, 'triangle')); hj.om(d, () => { lyd.kast(); lyd.mal(); mynter(8, .2); }); }
  if (a.t === 'bytte') { lyd.virvel(d); hj.om(d, () => { lyd.stoy({ l: .7, f: 400, til: 4000, v: .3, q: 1.5 }); lyd.glid(55, 79, { l: .7, v: .2 }); lyd.glid(79, 55, { l: .7, v: .2 }); }); hj.om(d + .9, () => { lyd.smell(); lyd.stas(3); }); }
  if (a.t === 'strom') for (let i = 0; i < 5; i++) hj.om(i * .32, () => { lyd.kast(); mynter(4, .1); });
  if (a.t === 'slutt') { lyd.virvel(d); hj.om(d + .1, () => a.ny === a.gml ? lyd.mal() : lyd.seier()); }
}
export default {
  musikk: 'tenk',
  spor: () => ({ topp: '<h2 id="ktopp">Hvem vil du stjele fra? Velg i smug på mobilen</h2>', ned: '<div class="pille" id="kned"><span></span><i class="bar"></i></div>' }),
  ramme(m, S, hj) {
    const { lyd, minne } = hj, topp = hj.q('#ktopp'), ned = hj.q('#kned'); if (!topp) return; const si = (t, k = '') => { if (minne.si === t) return; minne.si = t; topp.innerHTML = t; topp.className = k; void topp.offsetWidth; topp.classList.add('nytt'); };
    for (const h of m.h) { if (h.t === 'klar') lyd.klokke(70 + (minne.n = (minne.n || 0) + 1) % 9, 0, .35, .12); if (h.t === 'hopp' && !(minne.g > m.t)) { minne.g = m.t + 400; lyd.glid(66, 78, { l: .16, v: .08 }); } }
    ned.style.display = m.f === 'valg' ? '' : 'none';
    if (m.f === 'valg') { const s = Math.ceil(m.ig / 1000), t = `${m.klar.length} av ${S.spillere.length} har lagt en plan. Alarmen går om ${s}`, e = ned.firstChild; if (e.textContent !== t) e.textContent = t; ned.lastChild.style.transform = `scaleX(${Math.min(1, m.ig / 14000)})`; if (s !== minne.s) { minne.s = s; if (s <= 5) lyd.tikk(); } return; }
    const [foer, ut, farge] = tekst(m.a, navnAv(S, hj), hj.tall), d = m.a.D * TELL[0]; if (minne.i !== m.i) { minne.i = m.i; lyder(lyd, hj, m.a, Math.max(0, d - m.u) / 1000); } m.u >= d && ut ? si(ut, farge) : si(foer, m.a.t === 'alarm' ? 'rod' : '');
  },
  fasit(S, hj) {
    const F = S.fasit, n = navnAv(S, hj), b = hj.beste(), tyv = b.filter(p => p.pluss > 0).slice(0, 3), tap = b.filter(p => p.pluss < 0).at(-1);
    return { topp: `<h2 class="gull">${F.ny === F.gml ? `${n(F.ny)} holder på ledelsen!` : `${n(F.ny)} er ny leder!`}</h2>`, ned: b.length ? hj.lapper([...tyv, ...(tap ? [tap] : [])]) : '<div class="pille">Ingen mistet et eneste poeng</div>' };
  },
  tegn2d(c, W, H, m, S, hj, dt, siden) {
    const F = S.fase === 'fasit' ? S.fasit : null, a = !F && m?.f === 'avsl' ? m.a : null, M = hj.minne, nå = performance.now() / 1000, u = a ? Math.min(a.D, m.u + siden * 1000) : 0, e = a ? glatt((u / a.D - TELL[0]) / (TELL[1] - TELL[0])) : 0, P = {}, rod = a && !['slutt'].includes(a.t); for (const p of S.spillere) P[p.pid] = F ? F.slutt[p.pid] ?? p.poeng : a ? (a && m.p[p.pid] || 0) + (a.d[p.pid] || 0) * e : p.poeng;
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, rod ? '#3a0d24' : '#0b1034'); g.addColorStop(1, rod ? '#6a1626' : '#26327a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (!F && (!a || a.t !== 'slutt')) for (const i of [0, 1, 2]) { const x = W * (.2 + .3 * i), z = W / 2 + Math.sin(nå * (.8 + i * .2) + i * 2) * W * .4; c.fillStyle = rod ? '#ff5a3a22' : '#bcd4ff22'; c.beginPath(); c.moveTo(x - 4, 0); c.lineTo(x + 4, 0); c.lineTo(z + H * .16, H); c.lineTo(z - H * .16, H); c.fill(); }
    // søylene
    const orden = [...S.spillere].sort((x, y) => P[y.pid] - P[x.pid]), n = Math.min(orden.length, orden.length > 14 ? 10 : 14), d = Math.min(W * .94 / n, H * .3), topp = Math.max(1, P[orden[0].pid]), bunn = Math.min(topp * .9, P[orden[n - 1].pid]) * .7, vis = M.v2 ||= {}, y0 = H * .97, liten = a && ['ran', 'agent', 'bytte', 'magnet', 'robin'].includes(a.t), hk = liten ? .16 : F ? .4 : .5;
    orden.slice(0, n).forEach((p, i) => { const mx = W / 2 + (i - (n - 1) / 2) * d, mh = H * (.05 + hk * (P[p.pid] - bunn) / (topp - bunn)), v = vis[p.pid] ||= [mx, mh]; v[0] += (mx - v[0]) * Math.min(1, dt * 6); v[1] += (mh - v[1]) * Math.min(1, dt * 7); const [x, h] = v, b = d * .7, s = Math.min(d * .8, H * (liten ? .12 : .2)); c.fillStyle = i ? '#c98e20' : '#ffc928'; c.beginPath(); c.roundRect(x - b / 2, y0 - h, b, h, [b * .15, b * .15, 0, 0]); c.fill(); c.strokeStyle = '#8a5c14'; c.lineWidth = 2; for (let q = y0 - h + 12; q < y0; q += 12) { c.beginPath(); c.moveTo(x - b / 2, q); c.lineTo(x + b / 2, q); c.stroke(); } if (liten) { c.drawImage(hj.ikon(p.fig), x - s / 2, y0 - h - s, s, s); return; } mann(p, x, y0 - h - s / 2, s, P[p.pid], a?.d[p.pid] ? a.d[p.pid] * e : F ? p.pluss : 0, d, i === 0); });
    function mann(p, x, y, s, tall, delta, b, krone, kost) {
      c.drawImage(hj.ikon(p.fig), x - s / 2, y - s / 2, s, s); if (kost) c.drawImage(tegning(kost), x + s * .2, y + s * .05, s * .55, s * .55); const f = Math.max(11, Math.min(H * .045, s * .26)), ty = y - s * .5 - f * .8 - (krone ? s * .3 : 0); if (krone) c.drawImage(tegning('krone'), x - s * .22, y - s * .82, s * .44, s * .44); c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; c.strokeStyle = '#0a0d2c'; c.lineWidth = f * .3;
      const skriv = (t, yy, ff, farge, font) => { c.font = font.replace('#', ff); let q = t; while (q.length > 2 && c.measureText(q).width > b * .96) q = q.replace(/…$/, '').slice(0, -1) + '…'; c.strokeText(q, x, yy); c.fillStyle = farge; c.fillText(q, x, yy); };
      skriv(hj.tall(Math.round(tall / 10) * 10), ty + f * .5, Math.min(f * 1.1, b * .26), '#ffc928', "400 #px 'Titan One',sans-serif"); skriv(p.navn, ty - f * .65, f * .85, '#fff', '800 #px Figtree,sans-serif'); if (delta) skriv((delta > 0 ? '+' : '−') + hj.tall(Math.abs(Math.round(delta / 10) * 10)), ty - f * 1.75, f * 1.35, delta > 0 ? '#4dff9d' : '#ff6a6a', "400 #px 'Titan One',sans-serif");
    }
    // selve hendelsen, stort i midten
    if (!liten) return; const finn = p => S.spillere.find(q => q.pid === p), s = H * .29, y = H * .47, inn = glatt(u / 500), L = [], mynt = (x0, y0, x1, y1, ant) => { for (let i = 0; i < ant; i++) { const v = (u / 1000 - a.D * TELL[0] / 1000 - i * .045) / .5; if (v <= 0 || v >= 1) continue; c.fillStyle = i % 2 ? '#ffc928' : '#ffe07a'; c.strokeStyle = '#8a5c14'; c.lineWidth = 2; c.beginPath(); c.arc(x0 + (x1 - x0) * v, y0 + (y1 - y0) * v - Math.sin(v * Math.PI) * H * .16, H * .02, 0, 7); c.fill(); c.stroke(); } }, legg = (p, x, z = 1, kost, fra = x) => { const q = finn(p); if (q) L.push([q, fra + (x - fra) * inn, z, kost]); return x; };
    if (a.t === 'ran') { const o = legg(a.o, W / 2, 1.15), r = a.r.slice(0, 6); r.forEach((x, i) => { const k = i % 2 ? 1 : -1, xx = legg(x[0], W / 2 + k * (W * .16 + (i >> 1) * W * .14), .9, x[1], k > 0 ? W * 1.1 : -W * .1); x[3] ? mynt(xx, y, o, y, 10) : x[1] !== 'kull' && mynt(o, y, xx, y, 10); }); if (a.h) { const v = a.h === 1 ? glatt((u / a.D - TELL[0] + .1) * 8) : 1; c.save(); c.translate(o, y + s * .75); c.scale(v, a.h === 2 ? .7 : v * (1 + .06 * Math.sin(nå * 20))); c.drawImage(tegning('hund'), -s * .4, -s * .4, s * .8, s * .8); c.restore(); if (a.h === 1 && v > .5) { c.font = `400 ${H * .07}px 'Titan One',sans-serif`; c.textAlign = 'left'; c.fillStyle = '#fff'; c.fillText('Voff!', o + s * .45, y + s * .9); } } }
    if (a.t === 'magnet') { const x = legg(a.p, W / 2, 1.2, 'magnet'); for (const p of orden.slice(0, n)) if (p.pid !== a.p) mynt(vis[p.pid][0], y0 - vis[p.pid][1], x, y, 6); }
    if (a.t === 'robin') { const x = legg(a.p, W / 2, 1.2, 'robin'); a.gir.forEach(([p, v]) => v && vis[p] && mynt(vis[p][0], y0 - vis[p][1], x, y, 12)); a.faar.forEach(p => p !== a.p && vis[p] && mynt(x, y, vis[p][0], y0 - vis[p][1], 14)); }
    if (a.t === 'agent') { const x = legg(a.o, W * .36, 1.1, 'sekk'), z = legg(a.p, W * .64, 1.1, 'agent', W * 1.1); mynt(x, y, z, y, 14); }
    if (a.t === 'bytte') { const x = legg(a.p, W * .32, 1.2), z = legg(a.o, W * .68, 1.2), v = glatt((u / a.D - TELL[0]) / .32); for (const [f, t, k, h] of [[x, z, .4, .1], [z, x, .8, -.22]]) c.drawImage(tegning('sekk'), f + (t - f) * v + (f < t ? 1 - v : v) * s * .6 - (f < t ? v : 1 - v) * s * .6 - s * k / 2, y + s * .3 + Math.sin(v * Math.PI) * H * h - s * k / 2, s * k, s * k); }
    for (const [p, x, z, k] of L) mann(p, x, y, s * z, P[p.pid], (a.d[p.pid] || 0) * e, W * .15, p.pid === orden[0].pid, k);
  },
};
void og;
