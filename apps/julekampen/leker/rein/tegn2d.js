// Reinsdyrløpet i 2D, reserven for TV-er uten 3D. Dyrene er bilder av de samme modellene: bilder/dyr.webp er hodene, bilder/lop.webp er løpestegene.
import { DYR, MOSE, odds as od } from './dyr.js';
import { LENGDE, TUER } from './lop.js';
let ark, hoder; const TAU = Math.PI * 2, klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), glatt = x => { x = klem(x); return x * x * (3 - 2 * x); };
const last = () => { ark ||= Object.assign(new Image(), { src: '/bilde-rein-lop.webp' }); hoder ||= Object.assign(new Image(), { src: '/bilde-rein-dyr.webp' }); };
const klart = i => i.complete && i.naturalWidth > 0;
// Et løpesteg: s er piksler per meter, x er mulen, y er bakken. rute: 0-3 galopp, 4 står, 5 spiser, 6 på magen
function dyret(c, d, rute, x, y, s, vri = 0) { if (!klart(ark)) return; const b = ark.naturalWidth / 7, h = ark.naturalHeight / 6, w = 3.2 * s, k = w * h / b; c.save(); c.translate(x - 1.05 * s, y); c.rotate(vri); c.drawImage(ark, rute * b, d * h, b, h, -w * .5 - .12 * s, -k + .11 * s, w, k); c.restore(); }
function hodet(c, d, x, y, s) { if (klart(hoder)) { const b = hoder.naturalWidth / 3, h = hoder.naturalHeight / 2; c.drawImage(hoder, d % 3 * b, (d > 2 ? 1 : 0) * h, b, h, x - s / 2, y - s / 2, s, s); } }
const plate = (c, x, y, b, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, b, h, r); c.fill(); };
function skriv(c, t, x, y, s, f, { maks = 1e4, just = 'center', kant = 0, type = "'Titan One'" } = {}) { c.font = `${type[0] === "'" ? 400 : 800} ${s}px ${type},sans-serif`; const b = c.measureText(t).width; if (b > maks) c.font = `${type[0] === "'" ? 400 : 800} ${s * maks / b}px ${type},sans-serif`; c.textAlign = just; c.textBaseline = 'middle'; if (kant) { c.lineJoin = 'round'; c.lineWidth = kant; c.strokeStyle = '#1c0a14'; c.strokeText(t, x, y); } c.fillStyle = f; c.fillText(t, x, y); }
function rekke(c, hj, l, x, y, s, b, hopp) { const n = l.length, dx = Math.min(s * .92, n > 1 ? (b - s) / (n - 1) : 0); l.forEach((p, i) => { const q = hj.spiller(p); if (q) c.drawImage(hj.ikon(q.fig), x + (i - (n - 1) / 2) * dx - s / 2, y - s - (hopp?.(p, i) || 0), s, s); }); }

export function tegn(c, W, H, m, S, hj, dt, siden) {
  last(); const M = hj.minne.b ||= { x: DYR.map(() => 0), v: DYR.map(() => 0), fase: DYR.map((_, d) => d * .17), cx: 0, u: 0, luft: [], sno: Array.from({ length: 46 }, () => [Math.random(), Math.random(), .4 + Math.random()]), sprut: [] }, t = performance.now() / 1000, F = S.fase === 'fasit' ? S.fasit : null, lek = S.spor?.lek || {};
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0c123f'); g.addColorStop(.42, '#3b3f94'); g.addColorStop(1, '#6a4a8c'); c.fillStyle = g; c.fillRect(0, 0, W, H);
  if (F) return pall(c, W, H, F, S, hj, t); if (!m) return; if (m.d === 0) return tavle(c, W, H, m, S, hj, t, lek);
  loype(c, W, H, m, S, hj, dt, siden, t, M, lek);
}

// Oddstavla: ett kort per dyr, med dem som har satset nederst
function tavle(c, W, H, m, S, hj, t, lek) {
  const b = W / 6, p = Math.min(10, b * .05), f = DYR.map(() => []); for (const [q, v] of Object.entries(m.p)) f[v[0]].push(q);
  plate(c, 0, 0, W, H, 18, '#5b2f18'); for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#0000001c' : '#ffffff0a'; c.fillRect(0, i * H / 9, W, H / 9); }
  DYR.forEach((q, d) => {
    const x = d * b + p, w = b - 2 * p, mx = x + w / 2, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, q.lys); g.addColorStop(.5, q.farge); g.addColorStop(1, q.mork); plate(c, x, p + 4, w, H - 2 * p, 20, '#0006'); plate(c, x, p, w, H - 2 * p, 20, g);
    skriv(c, q.kort, mx, H * .085, H * .068, '#fff', { maks: w * .9, kant: 5 }); hodet(c, d, mx, H * .315 + Math.sin(t * 2 + d) * 3, Math.min(w * 1.04, H * .44)); skriv(c, '×' + od(lek.odds?.[d] ?? 2), mx, H * .625, H * .155, '#ffd24a', { maks: w * .92, kant: 8 });
    plate(c, x + 6, H * .735, w - 12, H * .235 - p, 16, '#0000004d'); const l = f[d]; if (l.length) { const s = Math.min(H * .15, w * .5); rekke(c, hj, l.slice(0, 12), mx, H * .945 - p, s, w - 20, (_, i) => Math.abs(Math.sin(t * 3 + i)) * 4); }
  });
  c.fillStyle = '#ffb648'; for (let i = 0; i < 48; i++) { c.globalAlpha = .45 + .55 * Math.max(0, Math.sin(t * 4 + i * .8)); c.beginPath(); c.arc((i + .5) * W / 48, 5, 3.4, 0, 7); c.arc((i + .5) * W / 48, H - 5, 3.4, 0, 7); c.fill(); } c.globalAlpha = 1;
}

function loype(c, W, H, m, S, hj, dt, siden, t, M, lek) {
  const lop = m.d === 2, f = lop ? m.f : 1, tuer = lek.tuer || TUER; if (lop && M.t !== m.t) { M.t = m.t; for (const h of m.h || []) { if (h.t === 'gulrot' || h.t === 'snoball') M.luft.push({ ...h, t0: t }); if (h.t === 'snubl' || h.t === 'mal') for (let i = 0; i < 20; i++) M.sprut.push([M.x[h.d] + Math.random() - 1, 0, h.d, (Math.random() - .3) * 4, 2 + Math.random() * 3, t]); } }
  if (lop) for (let d = 0; d < 6; d++) { const mx = m.x[d] + m.v[d] * f * Math.min(.2, siden); M.x[d] = Math.abs(mx - M.x[d]) > 4 ? mx : M.x[d] + m.v[d] * f * dt + (mx - M.x[d]) * Math.min(1, dt * 8); M.fase[d] += dt * f * m.v[d] / 2.75; }
  const forst = Math.max(...M.x), nr2 = [...M.x].sort((a, b) => b - a)[2], bred = klem((forst - nr2) * .9 + 14, 14, 21), maal = lop ? Math.min(LENGDE - bred * .12, forst - bred * .20) : 1.2; M.cx = lop ? M.cx + (maal - M.cx) * Math.min(1, dt * 3) : maal; M.u = M.u ? M.u + (W / bred - M.u) * Math.min(1, dt * 1.6) : W / bred;
  const u = M.u, X = x => W / 2 + (x - M.cx) * u, topp = H * .40, B = d => topp + (H * .97 - topp) * (([2, 3, 5, 1, 4, 0].indexOf(d) + 1) / 6.1), rek = [5, 3, 0, 1, 4, 2].reverse(); // Sverre bakerst, Bjelle nærmest
  const L = d => topp + (H * .95 - topp) * (rek.indexOf(d) + 1) / 6; void B;
  for (const [fart, h, farge, st] of [[.10, .20, '#262e74', 7], [.24, .15, '#1c4a58', 3.1], [.45, .20, '#123a35', 4.4]]) { const a = st * u, o = ((M.cx * u * fart) % a + a) % a; c.fillStyle = farge; for (let x = -o - a, i = 0; x < W + a; x += a, i++) { c.beginPath(); c.moveTo(x, topp); c.lineTo(x + a * .5, topp - H * h * (1 + .25 * Math.sin(i * 7.7))); c.lineTo(x + a, topp); c.fill(); } } // fjell og skog
  const s2 = c.createLinearGradient(0, topp, 0, H); s2.addColorStop(0, '#b9c8ee'); s2.addColorStop(1, '#eaf1ff'); c.fillStyle = s2; c.fillRect(0, topp, W, H - topp);
  // tribunen med alle spillerne følger feltet
  const alle = S.spillere, ts = Math.min(H * .19, W * .86 / Math.max(6, Math.ceil(alle.length / (alle.length > 16 ? 2 : 1)))), hei = new Set(m.hei || []), rader = alle.length > 16 ? 2 : 1, per = Math.ceil(alle.length / rader);
  for (let r = rader - 1; r >= 0; r--) { const l = alle.slice(r * per, (r + 1) * per).map(p => p.pid); plate(c, W * .05, topp - ts * .62 - r * ts * .55, W * .9, ts * .75, 8, r ? '#6b1426' : '#8f1c30'); rekke(c, hj, l, W / 2, topp - ts * .30 - r * ts * .55, ts, W * .88, p => hei.has(p) ? Math.abs(Math.sin(t * 9)) * ts * .16 : Math.abs(Math.sin(t * 2.4 + p.length)) * ts * .03); } plate(c, W * .05, topp - ts * .34, W * .9, ts * .38, 6, '#c33a2a'); for (let i = 0; i < 30; i++) { c.fillStyle = i % 2 ? '#ffe9c2' : '#c33a2a'; c.fillRect(W * .05 + i * W * .03, topp - ts * .34, W * .03, ts * .12); }
  c.fillStyle = '#9db2e2'; for (let i = 0; i <= 6; i++) c.fillRect(0, topp + (H * .95 - topp) * (i + .16) / 6, W, 2);
  for (let i = Math.floor((M.cx - bred) / 4); i < (M.cx + bred) / 4; i++) { c.fillStyle = i & 1 ? '#d8202f' : '#fff7ea'; c.fillRect(X(i * 4), topp - u * .1, u * .13, u * .55); }
  for (let i = 0; i < 24; i++) for (let j = 0; j < 2; j++) { c.fillStyle = (i + j) & 1 ? '#1c1430' : '#fff'; c.fillRect(X(LENGDE) + j * u * .22, topp + i * (H - topp) / 24, u * .22, (H - topp) / 24); } c.fillStyle = '#e0322f'; c.fillRect(X(0), topp, u * .1, H - topp);
  for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#fff7ea' : '#d8202f'; c.fillRect(X(LENGDE) + u * .1, topp - u * 2.6 + i * u * .3, u * .26, u * .3); } plate(c, X(LENGDE) - u * 1.1, topp - u * 3.3, u * 2.7, u * .85, 10, '#a4142c'); skriv(c, 'MÅL', X(LENGDE) + u * .25, topp - u * 2.86, u * .62, '#ffd24a');
  const RK = [...rek]; for (const d of RK) {
    if (d === MOSE) for (const x of tuer) { const px = X(x), y = L(d); if (px < -u * 2 || px > W + u * 2) continue; for (const [a, r, k] of [[-.4, .3, '#5b8a26'], [0, .42, '#7fae35'], [.42, .28, '#5b8a26']]) { c.fillStyle = k; c.beginPath(); c.ellipse(px + a * u, y, r * u * 1.3, r * u, 0, Math.PI, 0); c.fill(); } plate(c, px - u * .7, y - u * 1.1, u * 1.4, u * .42, 5, '#d8a468'); skriv(c, 'MOSE!', px, y - u * .88, u * .32, '#3b1c0e'); }
    const x = M.x[d], q = lop ? m.s[d] : '-', v = lop ? m.v[d] : 0, y = L(d), galopp = v > 1 && q !== 'm', rute = q === 'm' ? 5 : q === 'n' ? 6 : galopp ? Math.floor((M.fase[d] % 1) * 4) & 3 : 4, hopp = q === 'b' ? u * .8 * Math.abs(Math.sin(t * 5)) : 0, s = u * (d === 5 ? .9 : 1.05);
    c.fillStyle = '#5a6fa866'; c.beginPath(); c.ellipse(X(x) - 1.2 * s, y, 1.2 * s, .16 * s, 0, 0, 7); c.fill(); dyret(c, d, rute, X(x), y - hopp, s, q === 'm' ? .04 * Math.sin(t * 14) : 0);
    if (galopp && Math.random() < dt * 14) M.sprut.push([x - 2.3, 0, d, -1 - Math.random() * 2, 1 + Math.random() * 1.6, t]); const kant = X(x) < u * 1.4; plate(c, (kant ? u * .1 : X(x) - 2.3 * s), y - 2.95 * s - hopp, 1.9 * s, .52 * s, .26 * s, DYR[d].farge); skriv(c, `${kant ? '‹ ' : ''}${d + 1} ${DYR[d].kort}`, (kant ? u * .1 : X(x) - 2.3 * s) + .95 * s, y - 2.68 * s - hopp, .34 * s, '#fff', { maks: 1.7 * s });
  }
  M.sprut = M.sprut.filter(q => t - q[5] < .6); c.fillStyle = '#ffffffd0'; for (const [x, , d, vx, vy, t0] of M.sprut) { const a = t - t0; c.beginPath(); c.arc(X(x + vx * a), L(d) - (vy * a - 5 * a * a) * u, u * .09 * (1 - a), 0, 7); c.fill(); }
  M.luft = M.luft.filter(h => t - h.t0 < 1.5); for (const h of M.luft) { // kastene: fra tribunen til dyret, og så hva som traff
    const a = klem((t - h.t0) / .55), i = Math.max(0, alle.findIndex(p => p.pid === h.p)), x0 = W / 2 + (i % per - (per - 1) / 2) * Math.min(ts * .92, W * .8 / per), y0 = topp - ts, s = u * (h.d === 5 ? .9 : 1.05), x1 = X(M.x[h.d]) - .25 * s, y1 = L(h.d) - 1.5 * s; if (a < 1) { const x = x0 + (x1 - x0) * a, y = y0 + (y1 - y0) * a - Math.sin(a * Math.PI) * H * .12; c.save(); c.translate(x, y); c.rotate(t * 11); if (h.t === 'gulrot') { c.fillStyle = h.gull ? '#ffd24a' : '#ff7f1f'; c.beginPath(); c.moveTo(-u * .35, 0); c.quadraticCurveTo(u * .05, -u * .26, u * .28, -u * .1); c.quadraticCurveTo(u * .36, 0, u * .28, u * .1); c.quadraticCurveTo(u * .05, u * .26, -u * .35, 0); c.fill(); c.fillStyle = '#4fbf4a'; c.fillRect(u * .26, -u * .07, u * .26, u * .14); } else { c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, u * .26, 0, 7); c.fill(); } c.restore(); }
    else { const e = 1 - (t - h.t0 - .55) / .95; c.globalAlpha = Math.min(1, e * 2); if (h.t === 'snoball') { c.fillStyle = '#fff'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(x1 + Math.cos(i * .9) * u * .34, y1 + Math.sin(i * .9) * u * .3, u * .19, 0, 7); c.fill(); } } else for (let i = 0; i < 5; i++) skriv(c, '★', x1 - u * (.4 + i * .42), y1 - u * .3 * Math.sin(i * 2 + t * 9), u * .34, h.gull ? '#ffd24a' : '#ff9a3c'); c.globalAlpha = 1; }
  }
  c.fillStyle = '#ffffffaa'; for (const q of M.sno) { q[1] += dt * .1 * q[2]; q[0] -= dt * (lop ? .10 : .01) * q[2]; if (q[1] > 1) q[1] = 0; if (q[0] < 0) q[0] = 1; c.beginPath(); c.arc(q[0] * W, q[1] * H, 1.4 + q[2] * 1.6, 0, 7); c.fill(); }
  if (m.d === 1) { const k = klem(Math.floor((2400 - m.i) / 800) + 1, 1, 3), r = H * .055; for (let i = 0; i < 3; i++) { plate(c, W / 2 + (i - 1) * r * 2.6 - r * 1.15, H * .05, r * 2.3, r * 2.3, r * .5, '#1c1430'); c.fillStyle = i < k ? (i < 1 ? '#ff4336' : '#ffb02e') : '#4a2436'; c.beginPath(); c.arc(W / 2 + (i - 1) * r * 2.6, H * .05 + r * 1.15, r * .85, 0, 7); c.fill(); } }
}

function pall(c, W, H, F, S, hj, t) {
  const inn = (t - (hj.minne.pt ||= t)), hvem = d => Object.keys(F.valg).filter(p => F.valg[p][0] === d); c.fillStyle = '#eaf1ff'; c.fillRect(0, H * .86, W, H * .14);
  for (let i = 0; i < 26; i++) { c.fillStyle = ['#ffd24a', '#ff5a6e', '#4cc98f', '#6aa6ff'][i % 4]; const y = (i * .137 + t * .22) % 1 * H; c.save(); c.translate((i * 97 % 100) / 100 * W + Math.sin(t * 2 + i) * 14, y); c.rotate(t * 3 + i); c.fillRect(-5, -8, 10, 16); c.restore(); }
  [[1, .19, .30], [2, .81, .23], [0, .5, .42]].forEach(([pl, mx, h]) => {
    const d = F.rekke[pl], x = W * mx, b = W * .27, e = glatt((inn - (2 - pl) * .18) / .4), y = H * (1 - h * e), l = hvem(d), s = Math.min(H * .19, 74); const g = c.createLinearGradient(0, y, 0, H); g.addColorStop(0, DYR[d].farge); g.addColorStop(1, DYR[d].mork); plate(c, x - b / 2, y, b, H, 14, g); c.fillStyle = '#ffd24a'; c.fillRect(x - b / 2, y, b, 7);
    skriv(c, pl + 1, x - b * .38, y + H * .10, H * .13, '#ffd24a', { kant: 6 }); skriv(c, DYR[d].kort, x + b * .08, y + H * .085, H * .075, '#fff', { maks: b * .7, kant: 5 }); hodet(c, d, x, y - H * (pl ? .15 : .19) - (pl ? 0 : Math.abs(Math.sin(t * 4)) * 8), H * (pl ? .36 : .50));
    if (l.length) rekke(c, hj, l.slice(0, 9), x, H * .985, s, b * .92, (_, i) => pl ? 0 : Math.abs(Math.sin(t * 6 + i)) * 9);
  });
  void S; void TAU;
}
