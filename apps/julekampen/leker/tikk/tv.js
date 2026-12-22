// Lyd, tekst og 2D-utgaven på TV-en.
import { ventetid, FLY } from './server.js';
const TAU = Math.PI * 2, UT = ['Pang!', 'Kabom!', 'Smell!', 'Poff!'], hopp = u => Math.sin(Math.max(0, Math.min(1, u)) * Math.PI);
function sted(i, n) { if (n === 1) return [0, 0]; const g = Math.max(TAU / n, n > 12 ? .55 : 1.5), a = g / 2 + i / (n - 1) * (TAU - g); return [Math.sin(a), Math.cos(a)]; }
function tegnGave(c, x, y, s, takt, slag, tid) {
  const hast = takt / 9; c.save(); c.translate(x, y); c.rotate(Math.sin(tid * 9) * (.06 + hast * .12)); s *= .9 + hast * .4 + slag * .12; c.scale(s, s);
  if (hast > .2) { const g = c.createRadialGradient(0, 0, .2, 0, 0, 1.5); g.addColorStop(0, `rgba(255,60,30,${hast * (.35 + slag * .5)})`); g.addColorStop(1, 'rgba(255,60,30,0)'); c.fillStyle = g; c.fillRect(-1.5, -1.5, 3, 3); }
  c.strokeStyle = '#e8d2a6'; c.lineWidth = .09; c.beginPath(); c.moveTo(.1, -.7); c.quadraticCurveTo(.7, -.8, .5, -1.2); c.stroke(); c.fillStyle = Math.sin(tid * 40) > 0 ? '#fff2c0' : '#ff8a2e'; c.beginPath(); c.arc(.5, -1.22, .12 + hast * .08, 0, TAU); c.fill();
  c.fillStyle = '#6a2bd9'; c.beginPath(); c.roundRect(-.62, -.45, 1.24, 1.05, .14); c.fill(); c.fillStyle = '#ffc22e'; c.fillRect(-.12, -.45, .24, 1.05); c.fillStyle = '#7d3ff0'; c.beginPath(); c.roundRect(-.72, -.66, 1.44, .32, .1); c.fill(); c.fillStyle = '#ffc22e'; c.fillRect(-.13, -.66, .26, .32);
  for (const q of [-1, 1]) { c.beginPath(); c.ellipse(q * .27, -.8, .27, .15, q * -.35, 0, TAU); c.fill(); }
  if (hast) { c.globalAlpha = hast * hast * slag * .7; c.fillStyle = '#ff2a1a'; c.beginPath(); c.roundRect(-.72, -.66, 1.44, 1.26, .14); c.fill(); c.globalAlpha = 1; }
  c.fillStyle = '#ffc22e'; c.beginPath(); c.arc(0, .12, .42, 0, TAU); c.fill(); c.fillStyle = '#fff3d6'; c.beginPath(); c.arc(0, .12, .34, 0, TAU); c.fill(); c.strokeStyle = '#c4162e'; c.lineWidth = .08; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, .12); c.lineTo(Math.sin(tid * 3) * .25, .12 - Math.cos(tid * 3) * .25); c.stroke(); c.restore();
}
export default {
  musikk: false, // tikkingen er musikken
  spor: S => ({ topp: '<h2>Kast gaven videre før den smeller!</h2>', ned: `<div class="pille igjen">${S.spillere.length} igjen i ringen</div>` }),
  ramme(m, S, hj) {
    const M = hj.minne, L = hj.lyd, igjen = S.spor.lek.ring.filter(p => hj.spiller(p) && !m.ute.includes(p)).length, e = hj.q('.igjen'); if (e && M.n !== igjen) { M.n = igjen; e.textContent = igjen > 2 ? `${igjen} igjen i ringen` : igjen === 2 ? 'Bare to igjen!' : 'Vi har en vinner!'; }
    if (hj.tre && m.t > 6500 && !M.ryddet) { M.ryddet = 1; hj.q('.lektopp')?.classList.add('vekk'); } // plass til høye buer når alle har lest regelen
    // Bare den heteste gaven høres. Tikkene legges nøyaktig der serveren sier at de skal være.
    const g = [...m.g].sort((a, b) => b[4] - a[4] || a[0] - b[0])[0];
    if (g) { const [id, , , , takt, fase] = g, nr = Math.floor(fase), ms = (nr + 1 - fase) * ventetid(takt); if (M.id !== id) { M.id = id; M.slo = nr; }
      const slaa = t => { const s = .10 + takt * .018, tonn = ++M.slo % 2; L.klokke((tonn ? 91 : 86) + takt * .6, t, .07, s, 'triangle'); L.stoy({ t, l: .03, f: 5200, v: s, q: 2 }); L.glid(40 + takt * .5, 27, { t, l: .13, v: .16 + takt * .03, type: 'sine' }); if (takt < 7) L.glid(36, 25, { t: t + .13, l: .12, v: .1 + takt * .015, type: 'sine' }); };
      if (nr > M.slo) { M.slo = nr - 1; slaa(0); } if (ms <= 100 && nr + 1 > M.slo) slaa(ms / 1000); }
    for (const h of m.h) {
      const p = hj.spiller(h.p);
      if (h.t === 'ny') L.glid(96, 67, { l: 1, v: .08, type: 'sine' });
      if (h.t === 'kast') { L.kast(); if (h.rask) L.klokke(96, .05, .35, .08); }
      if (h.t === 'kil') [0, 3, 0, 4].forEach((d, i) => L.klokke(98 + d, i * .05, .1, .05));
      if (h.t === 'smell') { L.smell(); L.stoy({ t: .02, l: 1.5, f: 900, til: 60, v: .5, type: 'lowpass' }); L.glid(72, 50, { t: .55, l: .5, v: .1 }); if (p && (igjen <= 8 || S.spillere.length <= 12)) hj.stas(`${hj.figur(p.fig)}<span>${hj.esc(p.navn)}<b>${UT[(h.plass + h.g) % 4]}</b></span>`, 'brutt'); }
      if (h.t === 'pff') L.stoy({ l: .5, f: 3000, til: 500, v: .15 });
      if (h.t === 'smell') (M.smell ||= []).push({ p: h.p, t: performance.now() });
    }
  },
  tegn2d(c, W, H, m, S, hj, dt) {
    const M = hj.minne, F = S.fase === 'fasit' ? S.fasit : null, ute = F ? F.ute : m?.ute || [], ring = S.spor.lek.ring.filter(p => hj.spiller(p)), alle = ring.filter(p => !ute.includes(p)), n = alle.length, naa = performance.now(), tid = naa / 1000, pos = M.pos ||= {}, r = Math.min(H * .115, W * .5 / Math.max(6, n) * 1.35), gaver = F ? [] : m?.g || [];
    const bg = c.createRadialGradient(W / 2, H * .55, 0, W / 2, H * .55, W * .6); bg.addColorStop(0, '#3e6fc4'); bg.addColorStop(1, '#101a4c'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    const X = W / 2, Y = H * .57, RX = Math.min(W * .41, r * (3.4 + n * .75)), RY = H * .2; c.strokeStyle = '#ffffff55'; c.lineWidth = 3; c.beginPath(); c.ellipse(X, Y + r * .8, RX * .8, RY * .75, 0, 0, TAU); c.stroke();
    const mot = (p, x, y, s) => { const q = pos[p] ||= [x, y, s], f = 1 - Math.exp(-dt * 6); q[0] += (x - q[0]) * f; q[1] += (y - q[1]) * f; q[2] += (s - q[2]) * f; return q; };
    ute.forEach((p, i) => { if (!hj.spiller(p)) return; const s = Math.min(H * .055, W / ute.length * .42), q = mot(p, W / 2 + (i - (ute.length - 1) / 2) * Math.min(s * 2.4, W * .94 / ute.length), H - s * 1.15, s); c.drawImage(hj.ikon(hj.spiller(p).fig), q[0] - q[2], q[1] - q[2], q[2] * 2, q[2] * 2); c.fillStyle = '#0a0710a8'; c.beginPath(); c.arc(q[0], q[1], q[2], 0, TAU); c.fill(); });
    const orden = alle.map((p, i) => [p, ...sted(i, n)]).sort((a, b) => a[2] - b[2]); c.textAlign = 'center';
    for (const [p, x, y] of orden) { const har = gaver.some(g => g[1] === p && !g[3]), st = F ? r * 1.9 : har ? r * 1.12 : r, q = mot(p, X + x * RX, Y + y * RY * (F ? 0 : 1), st), sp = hj.spiller(p), hy = F ? Math.abs(Math.sin(tid * 5)) * r * .4 : 0; c.drawImage(hj.ikon(sp.fig), q[0] - q[2], q[1] - q[2] - hy, q[2] * 2, q[2] * 2); c.font = `800 ${Math.max(13, r * .42)}px Figtree,sans-serif`; const w = c.measureText(sp.navn).width + r * .4; c.fillStyle = har ? '#ffc928' : '#10143cdd'; c.beginPath(); c.roundRect(q[0] - w / 2, q[1] + q[2] * .92, w, r * .6, r * .3); c.fill(); c.fillStyle = har ? '#1c1430' : '#fff'; c.fillText(sp.navn, q[0], q[1] + q[2] * .92 + r * .44); }
    const G = M.g ||= {}; for (const [id, h, fra, luft, takt, fase] of gaver) {
      const q = pos[h]; if (!q) continue; const g = G[id] ||= { h: null }; if (g.h !== h) { g.fra = fra && pos[fra] ? [pos[fra][0], pos[fra][1]] : [q[0], -H * .3]; g.h = h; g.land = naa + luft; g.l = fra ? FLY : 1100; } if (g.f !== fase) { g.f = fase; g.t = naa; }
      const u = naa < g.land ? 1 - (g.land - naa) / g.l : 1, x = g.fra[0] + (q[0] - g.fra[0]) * u, y = g.fra[1] + (q[1] - g.fra[1]) * u - hopp(u) * H * .22 - r * 1.35, fa = fase + (naa - g.t) / ventetid(takt); tegnGave(c, x, y, r * .95, takt, Math.exp(-(fa % 1) * 4.5), tid);
    }
    for (const s of M.smell || []) { const u = (naa - s.t) / 900, q = pos[s.p]; if (u > 1 || !q) continue; s.x ??= q[0]; s.y ??= q[1]; c.globalAlpha = 1 - u; for (let i = 0; i < 18; i++) { const a = i * 2.4, d = r * (1 + i % 4) * (1 - (1 - u) ** 3); c.fillStyle = ['#ff8a2e', '#ffc22e', '#1c1430', '#7d3ff0'][i % 4]; c.beginPath(); c.arc(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d, r * .5 * (1.2 - u), 0, TAU); c.fill(); } c.globalAlpha = 1; }
  },
  fasit(S, hj) {
    const v = hj.fs(S.fasit.vinnere), k = S.fasit.kast, p = k && hj.spiller(k[0]);
    return { topp: `<h2>${v.length === 1 ? `${hj.esc(v[0].navn)} slapp unna med rene klær!` : v.length ? `${v.length} slapp unna med rene klær!` : 'Alle ble sotete!'}</h2>` + (p ? `<div class="pille">Flest kast: ${hj.esc(p.navn)} med ${k[1]}</div>` : ''), ned: hj.lapper(hj.beste().slice(0, 4)) };
  },
};
