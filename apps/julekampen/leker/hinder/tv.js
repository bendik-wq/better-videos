// Tekst, lyd og 2D-utgaven av hinderløpet.
import { START, MAL, KLAR, VARER, SVEIP, FART, vei } from './bane.js';
import { ikon } from './ikoner.js';
const andel = x => Math.max(0, Math.min(1, (x - START) / (MAL - START))), sek = ms => (ms / 1000).toFixed(1).replace('.', ','); let bilder;
const forst = sp => Object.entries(sp).sort((a, b) => (a[1][5] || 99) - (b[1][5] || 99) || b[1][0] - a[1][0]);
export default {
  spor: (S, hj) => ({ topp: '<h2 id="hltopp">Gult hopper du over, blått dukker du under</h2><div class="nedtelling" id="hlned"></div><div class="blits" id="hlblits"></div>', ned: `<div class="kart">${S.spillere.map(p => `<span data-p="${hj.esc(p.pid)}">${hj.figur(p.fig)}</span>`).join('')}<i></i></div>` }),
  klar(el, S, hj) { hj.minne.kart = Object.fromEntries([...el.querySelectorAll('.kart span')].map(e => [e.dataset.p, e])); },
  ramme(m, S, hj) {
    const M = hj.minne, l = hj.lyd, orden = forst(m.sp), topp = hj.q('#hltopp'), tekst = s => { if (topp && M.tekst !== s) { M.tekst = s; topp.textContent = s; } };
    orden.forEach(([id, q], i) => { const e = M.kart?.[id]; if (e) { e.style.left = andel(q[5] ? MAL : q[0]) * 100 + '%'; e.style.zIndex = 99 - i; e.classList.toggle('leder', i === 0 && m.t > KLAR); } });
    const n = m.t < KLAR - 3000 ? '' : m.t < KLAR ? String(Math.ceil((KLAR - m.t) / 1000)) : m.t < KLAR + 800 ? 'Løp!' : '', ned = hj.q('#hlned'); if (ned && M.n !== n) { M.n = n; ned.textContent = n; ned.classList.remove('sprett'); void ned.offsetWidth; ned.classList.add('sprett'); if (n) n === 'Løp!' ? (l.klokke(84, 0, .9, .3), l.stoy({ l: .5, f: 600, til: 5000, v: .25 })) : l.klokke(72, 0, .35, .28); }
    if (m.t > KLAR + 1600 && orden[0]) { const navn = hj.spiller(orden[0][0])?.navn, igjen = orden.filter(o => !o[1][5]).length; if (orden[0][1][5]) tekst(igjen ? `${navn} er først i mål. ${igjen} igjen i løypa` : 'Alle er i mål'); else if (M.leder !== orden[0][0] && m.t > (M.byttet || 0)) { M.leder = orden[0][0]; M.byttet = m.t + 1500; tekst(orden[0][1][0] > MAL - 30 ? `${navn} leder, og målet er rett der framme` : `${navn} leder løpet`); } }
    let treff = 0, perf = 0; for (const h of m.h) {
      const p = hj.spiller(h.p); if (!p) continue;
      if (h.t === 'treff') treff++; if (h.t === 'perf') perf++;
      if (h.t === 'brutt' && h.n > 5 && m.t > (M.stas || 0) && orden[0][1][0] < MAL - 12) { M.stas = m.t + 6000; hj.stas(`${hj.figur(p.fig)}<span>${hj.esc(p.navn)}<b>Snublet etter ${h.n} på rad</b></span>`, 'brutt'); }
      if (h.t === 'mal') { l.mal(); if (h.n === 1) { l.gull(); const b = hj.q('#hlblits'); if (b && !hj.rolig) b.classList.add('na'); } if (h.n <= 3) hj.stas(`${hj.figur(p.fig)}<span>${hj.esc(p.navn)}<b>${h.n}. plass</b></span>`, h.n === 1 ? 'gave' : 'treff'); }
    }
    for (const [id, q] of orden) { if (q[4] >= 6 && !(M['r' + id] >= 6) && m.t > (M.stas || 0) && orden[0][1][0] < MAL - 12) { M.stas = m.t + 6000; const p = hj.spiller(id); if (p) hj.stas(`${hj.figur(p.fig)}<span>${hj.esc(p.navn)}<b>${q[4]} hindre på rad</b></span>`, 'rekke'); } M['r' + id] = q[4]; }
    if (treff && m.t > (M.dunk || 0)) { M.dunk = m.t + 160; l.glid(52, 34, { l: .18, v: .3, type: 'sine' }); l.stoy({ l: .24, f: 2200, til: 240, v: .28, type: 'lowpass' }); }
    if (perf && m.t > (M.pling || 0)) { M.pling = m.t + 220; const r = Math.min(8, orden[0]?.[1][4] || 0); l.klokke(79 + r, 0, .3, .1); l.klokke(86 + r, .05, .35, .08); }
    if (m.t > (M.svusj || 0) && orden.slice(0, 5).some(([id, q]) => q[2] === 1 && q[3] < 90)) { M.svusj = m.t + 320; l.stoy({ l: .22, f: 500, til: 1900, v: .09, q: 2 }); }
  },
  tegn2d(c, W, H, m, S, hj, dt, siden) {
    bilder ||= Array.from({ length: 8 }, (_, t) => { const i = new Image(); i.src = 'data:image/svg+xml,' + encodeURIComponent(ikon(t)); return i; });
    const bane = S.spor.lek.bane, M = hj.minne, V = M.vis ||= {}, fas = S.fase === 'fasit', sp = fas ? Object.fromEntries(S.fasit.rekke.map((r, i) => [r[0], [r[1] ? MAL + 2 + (S.fasit.rekke.length - i) * 5 / S.fasit.rekke.length : r[5], 0, 0, 0, 0, i + 1]])) : m.sp, L = S.spillere.filter(p => sp[p.pid]), n = L.length || 1;
    for (const p of L) { const q = sp[p.pid], v = V[p.pid] ||= { x: q[0] }, mx = q[5] && !fas ? MAL + 1.5 + q[5] % 5 * .8 : q[0] + q[1] * Math.min(.3, siden); v.x += (q[5] ? 0 : q[1] * dt) + (mx - v.x) * Math.min(1, dt * 7); }
    const xs = L.map(p => V[p.pid].x), leder = Math.max(START, ...xs), u = H / 7.6, bredde = W / u, mal = Math.min(MAL + 10 - bredde / 2, leder - Math.min(5, leder - Math.min(...xs)) * .4 + bredde * .14); M.cx = M.cx === undefined ? mal : M.cx + (mal - M.cx) * Math.min(1, dt * 3);
    const X = x => W / 2 + (x - M.cx) * u, top = H * .24, Y = i => top + u * .5 + (i + .5) * (H - top - u * .8) / n, t = performance.now() / 1000;
    const g = c.createLinearGradient(0, 0, 0, top); g.addColorStop(0, '#0d1440'); g.addColorStop(1, '#3a4b9c'); c.fillStyle = g; c.fillRect(0, 0, W, top);
    for (const [fart, st, f] of [[.25, 2.6, '#22306f'], [.55, 1.8, '#1d5a48']]) { const a = 3.2 * u, o = ((M.cx * u * fart) % a + a) % a; c.fillStyle = f; for (let x = -o - a; x < W + a; x += a) { c.beginPath(); c.moveTo(x, top); c.lineTo(x + a * .45, top - st * u); c.lineTo(x + a * .9, top); c.fill(); } }
    c.fillStyle = '#dce9fb'; c.fillRect(0, top, W, H - top); c.fillStyle = '#c3d6f1'; for (let i = 1; i < n && n < 16; i++) c.fillRect(0, (Y(i) + Y(i - 1)) / 2 + u * .3, W, 2);
    for (let x = Math.floor(M.cx / 4) * 4 - 24; x < M.cx + 24; x += 4) { c.fillStyle = (x / 4) & 1 ? '#d8202f' : '#fff'; c.fillRect(X(x), top - u * .5, u * .14, u * .7); }
    for (let i = 0; i < 24; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) & 1 ? '#1c1430' : '#fff'; c.fillRect(X(MAL) + j * u * .3, top + i * (H - top) / 24, u * .3, (H - top) / 24); }
    for (const [x, ty] of bane) { if (Math.abs(x - M.cx) > bredde / 2 + 3) continue; const ned = vei(ty) === 2; c.fillStyle = ned ? '#2f8dffaa' : '#ffb813bb'; c.fillRect(X(x - .4 - FART * SVEIP / 1000 - .75), top, u, H - top); }
    const ting = n > 10 ? 6 : n, s = Math.min(u * 1.7, (H - top) / n * 1.5), stor = n > 10 ? u * 1.3 : Math.min(u * 1.5, (H - top) / n * 1.25), tegnH = (fra, til) => { for (const [x, ty] of bane) { if (Math.abs(x - M.cx) > bredde / 2 + 3) continue; const h = vei(ty) === 2 ? stor * 1.45 : stor * .9; for (let i = 0; i < ting; i++) { const y = top + u * .5 + (i + .5) * (H - top - u * .8) / ting + s * .4; if (y >= fra && y < til) c.drawImage(bilder[ty], X(x) - h / 2, y - h, h, h); } } };
    L.forEach((p, i) => {
      const q = sp[p.pid], v = V[p.pid], y = Y(i) + s * .4, a = q[3] / 1000 + (fas ? 0 : siden), hopp = q[2] === 1 && a < VARER / 1000 ? 4 * (a / .62) * (1 - a / .62) * s * .8 : 0; tegnH(i ? Y(i - 1) + s * .4 : -1e9, y); const kant = X(v.x) < s * .6;
      c.save(); c.translate(kant ? s * .55 : X(v.x), y - hopp); if (q[2] === 2) c.scale(1.15, .58); if (q[2] === 3) { c.translate(0, -s / 2); c.rotate(Math.min(1, a / .6) * Math.PI * 2); c.translate(0, s / 2); } if (kant) c.globalAlpha = .75; if (!q[2] && q[1] > 1) c.translate(0, -Math.abs(Math.sin(t * 11 + i)) * s * .09);
      if (q[4] >= 3) { c.fillStyle = q[4] >= 6 ? '#ff9a2e' : '#7cc4ff'; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(-s * (.5 + k * .16), -s * (.12 + .1 * Math.sin(t * 19 + k * 2)), s * (.13 - k * .025), 0, 7); c.fill(); } }
      c.drawImage(hj.ikon(p.fig), -s / 2, -s, s, s); c.restore();
      if (n <= 16) { c.font = `800 ${Math.max(12, Math.min(u * .4, s * .34))}px Figtree,sans-serif`; c.textAlign = 'left'; const tx = (kant ? s * 1.05 : X(v.x) + s * .5), txt = (kant ? '‹ ' : '') + p.navn, b = c.measureText(txt).width; c.fillStyle = kant ? '#ffc928' : '#10143cdd'; c.beginPath(); c.roundRect(tx - 6, y - s * .62, b + 12, s * .42, 8); c.fill(); c.fillStyle = kant ? '#1c1430' : '#fff'; c.textBaseline = 'middle'; c.fillText(txt, tx, y - s * .4); c.textBaseline = 'alphabetic'; }
    }); tegnH(Y(n - 1) + s * .4, 1e9);
  },
  fasit(S, hj) {
    const [a, b] = S.fasit.rekke, v = a && hj.spiller(a[0]); if (!v) return { topp: '<h2>Løpet er over</h2>' }; const d = a[1] && b?.[1] ? b[1] - a[1] : 0;
    return { topp: `<h2>${hj.esc(v.navn)} ${!a[1] ? 'kom lengst' : d && d < 150 ? 'vant på målstreken' : d && d < 950 ? `vant med ${sek(Math.max(100, d))} sekunder` : `vant på ${sek(a[1])} sekunder`}</h2>`, ned: hj.lapper(S.fasit.rekke.slice(0, 3).map(r => hj.spiller(r[0])).filter(Boolean), p => { const r = S.fasit.rekke.find(r => r[0] === p.pid); return `${r[2]} av ${S.fasit.tot} hindre`; }) };
  },
};
