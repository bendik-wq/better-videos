// Teksten, lyden og 2D-utgaven. 2D tegner den samme 3D-modellen med ren JavaScript (glb.js): snurrer den inn i lav oppløsning og bytter til et skarpt bilde når den stopper.
import { kvissTv } from '../felles/tv.js'; import { lesGlb, tegnTing, SKJULT } from './glb.js'; import { BANK, FARGE } from './bank.js'; import VINKEL from './vinkler.js';
const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), glatt = (a, b, x) => { x = klem((x - a) / (b - a)); return x * x * (3 - 2 * x); }, ut3 = x => 1 - (1 - klem(x)) ** 3, Q = kvissTv(), STOPP = 1.6, NAER = 2.5;
let modell; const hentModell = () => modell ||= fetch('/lek-delen.glb').then(r => r.arrayBuffer()).then(lesGlb).catch(() => { modell = null; return null; });
const flate = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// Et bilde av tingen: hele i farger, hele dempet, og delen i gull
function foto(deler, del, W, H, v, bare) {
  const o = tegnTing(deler, W, H, v), n = o.navn.indexOf(del) + 1, lag = f => { const c = flate(W, H), x = c.getContext('2d'), d = x.createImageData(W, H); for (let i = 0; i < W * H; i++) if (o.nr[i]) f(o.farge, d.data, i * 4, o.nr[i] === n); x.putImageData(d, 0, 0); return c; }, hel = lag((a, b, i) => { for (let e = 0; e < 4; e++) b[i + e] = a[i + e]; }); if (bare) return { hel };
  return { hel, demp: lag((a, b, i) => { const g = a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11; b[i] = (g * .5 + a[i] * .5) * .52; b[i + 1] = (g * .5 + a[i + 1] * .5) * .54; b[i + 2] = (g * .5 + a[i + 2] * .5) * .68; b[i + 3] = 255; }), gull: lag((a, b, i, m) => { if (!m) return; const g = (a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11) / 255; b[i] = 150 + g * 150; b[i + 1] = 84 + g * 170; b[i + 2] = g * g * 120; b[i + 3] = 255; }) };
}
function tegn2d(c, W, H, m, S, hj, dt, siden) {
  const M = hj.minne, F = S.fase === 'fasit' ? S.fasit : null, r = BANK[S.spor.lek.nr], V = VINKEL[r.ting], [gir, tipp, ax, ay, az, R] = V[r.del], pr = Math.min(1.5, c.getTransform().a || 1), f = FARGE[r.ting]; M.t = F ? 99 : m ? m.t / 1000 + Math.min(.5, siden) : 0; if (F) M.ft = (M.ft || 0) + dt;
  c.save(); c.beginPath(); c.roundRect(0, 0, W, H, 18); c.clip(); c.fillStyle = '#1c1230'; c.fillRect(0, 0, W, H); const g = c.createRadialGradient(W / 2, H * .48, 10, W / 2, H * .48, W * .55); g.addColorStop(0, '#ffffff'); g.addColorStop(.18, f); g.addColorStop(1, '#1c1230'); c.globalAlpha = .75; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalAlpha = .16; c.fillStyle = '#000'; for (let x = 0; x < W; x += 74) c.fillRect(x, 0, 3, H); c.globalAlpha = 1; c.fillStyle = '#3a2430'; c.fillRect(0, H * .86, W, H * .14); c.fillStyle = '#d99a2e'; c.fillRect(0, H * .86, W, 4);
  if (!M.ber) { M.ber = 1; hentModell().then(a => { if (a) M.D = Object.fromEntries(Object.entries(a[r.ting]).filter(([d]) => d === r.del || !SKJULT.has(r.ting + '_' + d))); }); }
  if (M.D) {
    const z0 = Math.min(H * .84 / V.storst, W * .6 / V.storst), z1 = Math.max(z0 * 1.02, Math.min(z0 * 2.1, H * .24 / R)), bl = klem((z1 / z0 - 1) * 1.1, .35, .85), fk = [ax, ay, az].map((a, i) => V.midt[i] + (a - V.midt[i]) * bl), n = [W, H, pr].map(Math.round).join();
    if (M.n !== n) { M.n = n; M.A = M.B = null; M.fq = tegnPunkt(fk, V.midt, gir, tipp); }
    if (M.t < STOPP) { const q = .34, w = Math.round(W * q), h = Math.round(H * q), u = ut3(M.t / STOPP), b = foto(M.D, r.del, w, h, { gir: gir - (1 - u) * Math.PI * 5, tipp, zoom: z0 * q * (.5 + .5 * u), x: V.midt[0], y: V.midt[1], z: V.midt[2] }, true); c.imageSmoothingQuality = 'high'; c.drawImage(b.hel, 0, (1 - u) * H * .8, W, H); }
    else {
      const ww = Math.round(W * pr), hh = Math.round(H * pr); M.A ||= foto(M.D, r.del, ww, hh, { gir, tipp, zoom: z0 * pr, x: V.midt[0], y: V.midt[1], z: V.midt[2] }, true); if (!M.B) { M.B = foto(M.D, r.del, ww, hh, { gir, tipp, zoom: z1 * pr, x: fk[0], y: fk[1], z: fk[2] }); M.P = tegnPunkt([ax, ay, az], fk, gir, tipp); }
      const u = glatt(STOPP, NAER, M.t), k = Math.exp(Math.log(z0) + (Math.log(z1) - Math.log(z0)) * u), ap = F ? glatt(1.2, 1.9, M.ft) : 0, [fx, fy] = M.fq, sA = k / z0, ox = -fx * k * u, oy = fy * k * u; if (u < 1) c.drawImage(M.A.hel, W / 2 - W * sA / 2 + ox, H / 2 - H * sA / 2 + oy, W * sA, H * sA);
      const sB = k / z1, bx = W / 2 - W * sB / 2 + fx * k * (1 - u), by = H / 2 - H * sB / 2 - fy * k * (1 - u); c.globalAlpha = glatt(.3, 1, u) * (1 - ap); c.drawImage(M.B.demp, bx, by, W * sB, H * sB); if (ap) { c.globalAlpha = ap; c.drawImage(M.B.hel, bx, by, W * sB, H * sB); }
      const x = W / 2 + M.P[0] * z1, y = H / 2 - M.P[1] * z1, puls = .5 + .5 * Math.sin((F ? M.ft : M.t) * 5), rr = klem(R * z1 * .72, H * .075, H * .17); c.globalAlpha = u; c.save(); c.shadowColor = '#ffb000'; c.shadowBlur = (14 + puls * 26) * pr; const lf = 1 + .16 * ap; c.translate(x, y - ap * H * .02); c.scale(lf, lf); c.translate(-x, -y); c.drawImage(M.B.gull, bx, by, W * sB, H * sB); c.restore(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = u * puls * .3 * (1 - ap); c.drawImage(M.B.gull, bx, by, W * sB, H * sB); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
      const p = ut3((M.t - NAER) / .35) * (1 - ap); if (p > 0) { let dx = x - W / 2, dy = y - H / 2; if (y < H * .5) { dx = Math.sign(dx || 1); dy = .15; } else if (dy > 0 || Math.hypot(dx, dy) < 12) { dx = Math.sign(dx || 1); dy = -.4; } const vk = Math.atan2(dy, dx), s = H / 560, av = rr + 6 + Math.abs(Math.sin((F ? M.ft : M.t) * 3.6)) * 18 * s + (1 - p) * H * .6; c.globalAlpha = p; for (const [fa, b] of [['#fff6e0', 13], ['#ff2a3c', 7]]) { c.strokeStyle = fa; c.lineWidth = b * s; c.beginPath(); c.arc(x, y, rr * (1 + .06 * puls), 0, 7); c.stroke(); }
        c.save(); c.translate(x + Math.cos(vk) * av, y + Math.sin(vk) * av); c.rotate(vk + Math.PI / 2); c.scale(s, s); c.beginPath(); [[0, 0], [34, -42], [14, -42], [14, -96], [-14, -96], [-14, -42], [-34, -42]].forEach(q => c.lineTo(...q)); c.closePath(); c.lineJoin = 'round'; c.strokeStyle = '#fff6e0'; c.lineWidth = 12; c.stroke(); c.fillStyle = '#ff2a3c'; c.fill(); c.restore(); }
      if (ap > 0) M.skilt = [x, y, ap, Math.sign(x - W / 2 || 1), Math.min(R * z1, W * .2) + 24];
    }
  } else { c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '800 26px Figtree,sans-serif'; c.fillText('Henter tingen fra lageret …', W / 2, H / 2); }
  c.restore();
  if (M.skilt) { const [x0, y, a, sd, av] = M.skilt, t = S.spor.lek.valg[F.rett], fz = Math.min(52, H * .11); c.save(); c.font = `400 ${fz}px 'Titan One',sans-serif`; const b = c.measureText(t).width + fz * 1.2; const x = x0 + sd * (av + b / 2); c.translate(klem(x, b / 2 + 10, W - b / 2 - 10), klem(y, fz, H - fz)); c.scale(a, a); c.fillStyle = '#ffc928'; c.shadowColor = '#000a'; c.shadowBlur = 18; c.beginPath(); c.roundRect(-b / 2, -fz * .85, b, fz * 1.7, fz * .6); c.fill(); c.shadowBlur = 0; c.fillStyle = '#1c1430'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 0, 2); c.restore(); }
}
// Hvor et punkt havner i bildet, i enheter fra midtpunktet (samme regnestykke som i tegnTing)
function tegnPunkt(p, m, gir, tipp, avst = 16) { const a = p[0] - m[0], b = p[1] - m[1], c = p[2] - m[2], X = a * Math.cos(gir) + c * Math.sin(gir), Z = -a * Math.sin(gir) + c * Math.cos(gir), D = b * Math.sin(tipp) + Z * Math.cos(tipp), f = avst / (avst - D); return [X * f, (b * Math.cos(tipp) - Z * Math.sin(tipp)) * f]; }
export default {
  ...Q, tegn2d,
  ramme(m, S, hj) {
    const M = hj.minne, t = m.t / 1000, { lyd } = hj; if (!M.inn) { M.inn = 1; if (t < 1) { lyd.stoy({ l: 1.5, f: 2400, til: 300, v: .16 }); lyd.glid(76, 45, { l: 1.5, v: .07, type: 'triangle' }); for (let i = 0; i < 9; i++) lyd.stoy({ t: 1.5 * (i / 9) ** 1.5, l: .04, f: 1700, v: .12, type: 'bandpass' }); } }
    if (!M.klonk && t > STOPP) { M.klonk = 1; if (t < 3) { lyd.stoy({ l: .3, f: 900, til: 90, v: .35, type: 'lowpass' }); lyd.glid(45, 28, { l: .3, v: .35, type: 'sine' }); } } if (!M.ding && t > NAER - .1) { M.ding = 1; if (t < 4) [79, 83, 86, 91].forEach((n, i) => lyd.klokke(n, i * .06, .8, .12)); }
    (m.h || []).filter(h => h.t === 'svar').slice(0, 3).forEach((h, i) => lyd.klokke(88, i * .07, .4, .14));
  },
  fasit(S, hj) { hj.lyd.stoy({ l: .4, f: 3200, til: 200, v: .3, type: 'lowpass' }); [72, 76, 79, 84, 88].forEach((n, i) => hj.lyd.klokke(n, .04 + i * .07, .9, .13)); return { ...Q.fasit(S, hj), topp: `<p class="fordi">${hj.esc(S.fasit.fordi)}</p>` }; },
};
