// 2D-utgaven: notene triller mot en gyllen strek, orkesteret hopper i takt, og lyset i kanten smelter med potten.
import { LAATER } from './laater.js';
import { arr } from './arrangement.js';
import { Folger, BAND, tonefarge, stilFest, tittelLinjer } from './folger.js';
const bland = (a, b, u) => a + (b - a) * u;
export const tegnScene = ({ klokke }) => (c, W, H, m, S, hj, dt) => {
  const M = hj.minne.flate ||= {}, fest = S.fase === 'fasit', l = fest ? S.fasit.l : m?.l; if (l == null) return;
  const st = fest ? stilFest(S.fasit.st) : S.spor.lek.st, nr = l + st; if (M.nr !== nr) { M.nr = nr; M.F = new Folger(arr(LAATER[l], st)); M.T = fest ? Math.max(0, (S.varighet - S.igjen) / 1000) : (m?.t || 0) / 1000; M.p = {}; M.gnist = []; }
  if (!S.pause) M.T += dt; const k = klokke(), maal = k && Math.abs(k.T - M.T) < 1.5 ? k.T : !fest && m ? m.t / 1000 : M.T; if (Math.abs(maal - M.T) > (k ? .04 : .5)) M.T = Math.abs(maal - M.T) > .5 ? maal : bland(M.T, maal, .2);
  const T = M.T, F = M.F, P = M.p; for (const h of F.til(T)) { P[h.i] = 1; if (h.m) M.gnist.push({ x: 0, n: h.n, a: 0 }); } for (const i in P) P[i] = Math.max(0, P[i] - dt * 3.4);
  // Salen
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1450'); g.addColorStop(.72, '#5b1c5e'); g.addColorStop(.721, '#7a4524'); g.addColorStop(1, '#a8652f'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  const n = BAND.length, bx = i => W * (.12 + .76 * i / (n - 1)), by = H * .8, bs = Math.min(H * .25, W * .105);
  BAND.forEach((b, i) => { const v = Math.max(...b.i.map(q => P[q] || 0)); if (v <= .02) return; const q = c.createLinearGradient(0, 0, 0, by); q.addColorStop(0, `rgba(255,226,150,${.5 * v})`); q.addColorStop(1, 'rgba(255,226,150,0)'); c.fillStyle = q; c.beginPath(); c.moveTo(bx(i) - W * .012, 0); c.lineTo(bx(i) + W * .012, 0); c.lineTo(bx(i) + bs * .8, by + bs * .3); c.lineTo(bx(i) - bs * .8, by + bs * .3); c.fill(); });
  for (const s of [0, 1]) for (let i = 0; i < 4; i++) { const x = s ? W - (i + 1) * W * .02 : i * W * .02; c.fillStyle = i % 2 ? '#a3182b' : '#d1263f'; c.beginPath(); c.roundRect(x, -20, W * .021, H + 40, W * .008); c.fill(); }
  // Notelinjene
  const y0 = H * (fest ? .5 : .11), hh = H * (fest ? .1 : .38), slag = W * .3, fart = W * .16, y = q => y0 + hh * (1 - (q - F.lav) / Math.max(1, F.hoy - F.lav));
  if (!fest) {
    c.strokeStyle = '#ffffff40'; c.lineWidth = Math.max(2, H * .005); for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(W * .1, y0 + hh * i / 4); c.lineTo(W * .9, y0 + hh * i / 4); c.stroke(); }
    c.strokeStyle = '#ffc928'; c.lineWidth = H * .014; c.lineCap = 'round'; c.beginPath(); c.moveTo(slag, y0 - H * .05); c.lineTo(slag, y0 + hh + H * .05); c.stroke();
    for (const q of F.mel) { const x = slag + (q.t - T) * fart; if (x < W * .1 || x > W * .9) continue; const na = Math.max(0, 1 - Math.abs(q.t - T) * 5), r = H * (.026 + .022 * (T >= q.t ? na : 0)), f = tonefarge(q.n, F); c.globalAlpha = Math.min(1, (x - W * .1) / (W * .05), (W * .9 - x) / (W * .08)); c.strokeStyle = f; c.lineWidth = H * .012; c.beginPath(); c.moveTo(x + r, y(q.n)); c.lineTo(x + r, y(q.n) - H * .1); c.stroke(); c.lineWidth = r * .7; c.globalAlpha *= .55; c.beginPath(); c.moveTo(x, y(q.n)); c.lineTo(x + Math.max(0, q.l * fart - r * 2.2), y(q.n)); c.stroke(); c.globalAlpha = Math.min(1, c.globalAlpha / .55); c.fillStyle = f; c.beginPath(); c.ellipse(x, y(q.n), r * 1.25, r * .92, -.35, 0, 7); c.fill(); c.globalAlpha = 1; }
    M.gnist = M.gnist.filter(q => (q.a += dt * 2) < 1); for (const q of M.gnist) { c.strokeStyle = tonefarge(q.n, F); c.globalAlpha = 1 - q.a; c.lineWidth = H * .01 * (1 - q.a) + 1; c.beginPath(); c.arc(slag, y(q.n), H * (.04 + .11 * q.a), 0, 7); c.stroke(); } c.globalAlpha = 1;
  }
  // Orkesteret
  BAND.forEach((b, i) => { const v = Math.max(...b.i.map(q => P[q] || 0)), spiller = v > .02, h = v * H * .035, dans = fest && T > 1.2 ? Math.sin(T * 7 + i) * .12 : 0; c.save(); c.translate(bx(i), by - h); c.rotate(dans); c.globalAlpha = spiller || fest ? 1 : .55; c.drawImage(hj.ikon(b.fig), -bs / 2, -bs * .62, bs, bs); c.restore(); c.globalAlpha = 1; c.font = `800 ${Math.max(12, H * .034)}px Figtree, system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = c.measureText(b.navn).width + H * .04; c.fillStyle = spiller ? '#ffc928' : '#1c1430c0'; c.beginPath(); c.roundRect(bx(i) - w / 2, H * .915, w, H * .058, H * .03); c.fill(); c.fillStyle = spiller ? '#1c1430' : '#fff'; c.fillText(b.navn, bx(i), H * .946); });
  if (!fest) { const u = ((m?.pott ?? 1000) - 250) / 750, lx = W * .945, lb = H * .7, hl = H * .5 * u; c.fillStyle = '#ffc928'; c.beginPath(); c.roundRect(lx - W * .026, lb, W * .052, H * .03, 8); c.fill(); c.fillStyle = '#fff3dc'; c.beginPath(); c.roundRect(lx - W * .015, lb - hl, W * .03, hl, [W * .01, W * .01, 0, 0]); c.fill(); const fl = H * (.075 + .008 * Math.sin(T * 17)), fy = lb - hl - H * .012; c.fillStyle = '#ff9a2e'; c.beginPath(); c.ellipse(lx, fy - fl * .5, fl * .32, fl * .62, 0, 0, 7); c.fill(); c.fillStyle = '#fff3a8'; c.beginPath(); c.ellipse(lx, fy - fl * .36, fl * .17, fl * .36, 0, 0, 7); c.fill(); }
  else if (T > 1.2) { // tittelen, bokstav for bokstav
    const L = tittelLinjer(S.spor.lek.valg[S.fasit.rett], 20), fs = Math.min(H * (L.length > 1 ? .2 : .27), W * 1.3 / Math.max(...L.map(x => x.length))); c.font = `400 ${fs}px ${getComputedStyle(document.documentElement).getPropertyValue('--tittel') || 'system-ui'}`; c.textAlign = 'left'; c.lineJoin = 'round'; let j = 0;
    L.forEach((x, r) => { let px = W / 2 - c.measureText(x).width / 2; for (const b of x) { const u = Math.min(1, Math.max(0, (T - 1.2 - j * .03) * 4)), yy = H * (L.length > 1 ? .16 : .27) + r * fs * 1.08 + Math.sin(T * 5 + j * .5) * fs * .04 - (1 - u) * fs; c.globalAlpha = u; c.strokeStyle = '#1c1430'; c.lineWidth = fs * .2; c.strokeText(b, px, yy); c.fillStyle = ['#ffd23f', '#ffffff', '#ff8fa0', '#9be0ff'][j % 4]; c.fillText(b, px, yy); px += c.measureText(b).width; j++; } }); c.globalAlpha = 1;
  }
};
