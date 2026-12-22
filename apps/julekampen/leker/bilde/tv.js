// TV-en: spørsmålet med et ur som viser hva svaret er verdt, lydene, og en full 2D-utgave når skjermkortet ikke holder.
import { kvissTv } from '../felles/tv.js';
import { verdi, avsloring } from './poeng.js';
import TINGBILDER from './tingbilder.js';
import { flagg, tegnSvg, bilde, FLAGGENE } from './kunst.js';
import { TEGN } from './bank.js';
const FARGE = { zoom: ['#4da3ea', '#142c68'], frost: ['#66b6f2', '#17376f'], fliser: ['#f3ab48', '#7a2a1e'], flagg: ['#8accf7', '#2a62b4'], is: ['#f6bd6c', '#8c3a3a'], skygge: ['#8a5cc6', '#23123f'] };
const klem = x => x < 0 ? 0 : x > 1 ? 1 : x, myk = x => x * x * (3 - 2 * x), fro = (n, i) => { const x = Math.sin((n + 1) * 91.7 + i * 47.3) * 43758.5; return x - Math.floor(x); }, flate = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
let mel = null; // bildet beholdes fra spørsmålet til fasiten
function hent(R) {
  const nokkel = `${R.slag}${R.n}`; if (mel?.nokkel === nokkel) return mel; const o = mel = { nokkel, im: null, fart: 0 }, satt = im => { o.im = im; o.a = R.slag === 'flagg' ? flagg(FLAGGENE[R.n]).a : im.width / im.height; };
  if (R.slag === 'foto') { const im = new Image(); im.onload = () => satt(im); im.src = `/bilde-bilde-${String(R.n + 1).padStart(2, '0')}.webp`; }
  else if (R.slag === 'ting') { const im = new Image(); im.onload = () => { o.svart = flate(520, 400); const c = o.svart.getContext('2d'); c.drawImage(im, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#331733'; c.fillRect(0, 0, 520, 400); satt(im); }; im.src = TINGBILDER[R.n]; }
  else bilde(R.slag === 'flagg' ? flagg(FLAGGENE[R.n]).svg : tegnSvg(TEGN[R.n].id)).then(satt); return o;
}
const FORM = {
  zoom(c, o, R, u, b, h) { const s = 1 / 10 ** (1 - u ** .9), iw = o.im.width, ih = o.im.height, x = Math.min(1 - s, Math.max(0, R.z[0] - s / 2)), y = Math.min(1 - s, Math.max(0, R.z[1] - s / 2)); c.drawImage(o.im, x * iw, y * ih, s * iw, s * ih, 0, 0, b, h); },
  fliser(c, o, R, u, b, h) { const ra = 7, ko = Math.max(5, Math.round(ra * o.a)), N = ra * ko, w = b / ko, t = h / ra; o.rekke ??= Array.from({ length: N }, (_, i) => i).sort((p, q) => fro(R.n, p) - fro(R.n, q)); o.rekke.forEach((i, nr) => { const x = i % ko, y = i / ko | 0, p = myk(klem((u - nr / N * .93) / .055)), s = Math.abs(1 - 2 * p); c.save(); c.translate((x + .5) * w, (y + .5) * t); c.scale(Math.max(.02, s), 1); if (p > .5) c.drawImage(o.im, x / ko * o.im.width, y / ra * o.im.height, o.im.width / ko, o.im.height / ra, -w / 2, -t / 2, w + .6, t + .6); else { c.fillStyle = ['#c8283a', '#1f7a48', '#e0a02a'][Math.floor(fro(R.n, i + 99) * 3)]; c.fillRect(-w / 2 + 1, -t / 2 + 1, w - 2, t - 2); c.strokeStyle = '#fff3d8cc'; c.lineWidth = w * .07; c.lineCap = 'round'; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3 + .52; c.beginPath(); c.moveTo(Math.cos(a) * w * .26, Math.sin(a) * w * .26); c.lineTo(-Math.cos(a) * w * .26, -Math.sin(a) * w * .26); c.stroke(); } } c.restore(); }); },
  frost(c, o, R, u, b, h) {
    c.drawImage(o.im, 0, 0, b, h); if (u >= 1) return; const N = 11, W = 640, H = Math.round(W * h / b);
    if (!o.is) { o.is = flate(W, H); const x = o.is.getContext('2d'), g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#e2f1fc'); g.addColorStop(.5, '#b9d8ef'); g.addColorStop(1, '#eef7ff'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.strokeStyle = '#ffffffb0'; for (let i = 0; i < 90; i++) { let px = fro(3, i) * W, py = fro(4, i) * H, a = fro(5, i) * 6.3; x.lineWidth = 1 + fro(6, i) * 3; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 9; k++) { a += (fro(i, k) - .5) * .8; px += Math.cos(a) * 14; py += Math.sin(a) * 14; x.lineTo(px, py); } x.stroke(); } o.nr = 0; o.rekke = Array.from({ length: N }, (_, i) => i).sort((p, q) => fro(R.n, p) - fro(R.n, q)); }
    const x = o.is.getContext('2d'), v = u * N, i = Math.min(N - 1, Math.floor(v)); x.globalCompositeOperation = 'destination-out'; x.lineWidth = H / N * 1.25; x.lineCap = 'round'; const stryk = (k, e) => { const y = (o.rekke[k] + .5) / N * H, d = fro(R.n, k + 30) > .5, fra = d ? -20 : W + 20, til = d ? W + 20 : -20; x.beginPath(); x.moveTo(fra, y); x.lineTo(fra + (til - fra) * e, y + (fro(R.n, k + 50) - .5) * 20 * e); if (e > 0) x.stroke(); return [fra + (til - fra) * e, y, d]; }; for (; o.nr < i; o.nr++) stryk(o.nr, 1); const [px, py, d] = stryk(i, myk(klem((v - i) / .72))); x.globalCompositeOperation = 'source-over'; c.drawImage(o.is, 0, 0, b, h); o.fart || (c.save(), c.translate(px / W * b, py / H * h), c.rotate(d ? .25 : -.25), c.fillStyle = '#e23b4a', c.fillRect(-h * .02, -h * .06, h * .04, h * .12), c.fillStyle = '#2b2f45', c.fillRect(d ? -h * .2 : h * .02, -h * .017, h * .18, h * .034), c.restore());
  },
  flagg(c, o, R, u, b, h) { const lo = ['it', 'ie', 'be', 'fr'].includes(FLAGGENE[R.n]), N = 9, iw = o.im.width, ih = o.im.height; o.rekke ??= Array.from({ length: N }, (_, i) => i).sort((p, q) => fro(R.n, p) - fro(R.n, q)); o.rekke.forEach((s, nr) => { const p = myk(klem((u - nr / N * .86) / .2)); if (lo) { if (p > 0) c.drawImage(o.im, s / N * iw, 0, iw / N, ih * p, s / N * b, 0, b / N + .6, h * p); c.fillStyle = '#d8cdb4'; if (p < 1) c.fillRect(s / N * b, h * p, b / N, h * .05 * (1.3 - p)); } else { if (p > 0) c.drawImage(o.im, 0, s / N * ih, iw * p, ih / N, 0, s / N * h, b * p, h / N + .6); c.fillStyle = '#d8cdb4'; if (p < 1) c.fillRect(b * p, s / N * h, h * .05 * (1.3 - p), h / N); } }); },
  skygge(c, o, R, u, b, h, fasit) { if (fasit) return tingen(c, o.im, b, h, 1, 0); const k = (1 - u) ** 1.35; const g = c.createRadialGradient(b / 2, h / 2, 0, b / 2, h / 2, b * .6); g.addColorStop(0, '#fff3cf'); g.addColorStop(1, '#d99a58'); c.fillStyle = g; c.fillRect(0, 0, b, h); c.filter = `blur(${(k ** 1.5 * h * .035).toFixed(1)}px)`; tingen(c, o.svart, b, h, Math.cos(k * 14) * (1 - .3 * k) || .02, k * 2); c.filter = 'none'; },
  is(c, o, R, u, b, h, fasit) { const k = 1 - u; c.filter = k > .02 && !fasit ? `blur(${(k * h * .1).toFixed(1)}px)` : 'none'; tingen(c, o.im, b, h, 1, 0); c.filter = 'none'; if (fasit || k <= 0) return; const topp = h * (1 - k ** .55) * .9; c.globalAlpha = .25 + .55 * k; const g = c.createLinearGradient(0, topp, b, h); g.addColorStop(0, '#f4fbff'); g.addColorStop(.5, '#a9d4f2'); g.addColorStop(1, '#e6f5ff'); c.fillStyle = g; c.beginPath(); c.roundRect(b * .12, topp, b * .76, h - topp, h * .07); c.fill(); c.globalAlpha = .9; c.strokeStyle = '#ffffff'; c.lineWidth = h * .008; c.stroke(); c.globalAlpha = 1; },
};
const tingen = (c, im, b, h, sx, v) => { const s = Math.min(b / im.width, h / im.height) * .98; c.save(); c.translate(b / 2, h / 2); c.rotate(v); c.scale(sx * s, s); c.drawImage(im, -im.width / 2, -im.height / 2); c.restore(); };
function tegn2d(c, W, H, m, S, hj, dt, siden) {
  const R = S.spor.lek, o = hent(R), fasit = S.fase === 'fasit', [f1, f2] = FARGE[R.form], bak = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * .62); bak.addColorStop(0, f1); bak.addColorStop(1, f2); c.fillStyle = bak; c.beginPath(); c.roundRect(0, 0, W, H, 24); c.fill(); if (!o.im) return;
  const t = fasit ? 1e9 : (m?.t || 0) + siden * 1000; o.fart = Math.min(1, o.fart + (fasit ? dt * 1.4 : 0)); const u = Math.max(avsloring(fasit ? 0 : t), o.fart, fasit ? o.u || 0 : 0); if (!fasit) o.u = u;
  const a = R.slag === 'ting' ? 1.62 : o.a, fri = R.form === 'is' || (R.form === 'skygge' && fasit), kant = Math.max(8, H * .032), h = Math.min(H - kant * 3, (W - kant * 3) / a), b = h * a, x = (W - b) / 2, y = (H - h) / 2;
  if (R.form === 'flagg') { c.fillStyle = '#fbfbf7'; c.fillRect(x - kant * .7, y - kant * .7, kant * .55, H); c.fillStyle = '#f0b93a'; c.beginPath(); c.arc(x - kant * .42, y - kant * .75, kant * .55, 0, 7); c.fill(); }
  else if (!fri) { c.fillStyle = '#0004'; c.fillRect(x - kant + 6, y - kant + 10, b + kant * 2, h + kant * 2); c.fillStyle = '#c98a3f'; c.beginPath(); c.roundRect(x - kant, y - kant, b + kant * 2, h + kant * 2, kant * .4); c.fill(); c.strokeStyle = '#ffd76a'; c.lineWidth = kant * .16; c.strokeRect(x - 2, y - 2, b + 4, h + 4); c.fillStyle = '#2a1418'; c.fillRect(x, y, b, h); }
  c.save(); c.translate(x, y); if (!fri && R.form !== 'flagg') { c.beginPath(); c.rect(0, 0, b, h); c.clip(); } c.imageSmoothingQuality = 'high'; FORM[R.form](c, o, R, u, b, h, fasit); c.restore();
}
const kv = kvissTv({ tegn2d });
// Én myk lyd for hvert trinn i avsløringen, høyst ett i sekundet
const LYD = {
  zoom: (l, i) => l.glid(50 + i, 47 + i, { l: .5, v: .05, type: 'sine' }), fliser: (l, i) => { l.stoy({ l: .05, f: 1900, q: 2, v: .12 }); l.klokke(64 + [0, 3, 5, 7, 10][i % 5] + (i > 4 ? 12 : 0), .03, .4, .06, 'triangle'); },
  frost: (l, i) => l.stoy({ l: .55, f: i % 2 ? 3800 : 2600, til: i % 2 ? 2500 : 4200, q: 1.2, v: .13 }), flagg: l => { l.stoy({ l: .45, f: 500, til: 1300, q: .8, v: .16 }); l.stoy({ t: .42, l: .07, f: 900, q: 1, v: .2 }); },
  skygge: (l, i) => l.glid(38 + (i % 3) * 2, 45 + (i % 3) * 2, { l: .6, v: .05, type: 'sine' }), is: (l, i) => l.glid(88 - i % 4 * 3, 79 - i % 4 * 3, { l: .12, v: .07, type: 'sine' }),
};
export default {
  ...kv,
  spor: (S, hj) => { const o = kv.spor(S, hj); return { ...o, topp: `${o.topp}<div class="verdt"><small>verdt nå</small><span>1000</span></div>` }; },
  ramme(m, S, hj) {
    if (S.fase !== 'spor') return; const e = hj.q('.verdt'), v = verdi(m.t), i = Math.floor(avsloring(m.t) * 11); if (e && hj.minne.v !== v) { hj.minne.v = v; e.querySelector('span').textContent = v; e.classList.toggle('lav', v < 550); }
    if (i !== (hj.minne.i ?? i) && i < 11) LYD[S.spor.lek.form](hj.lyd, i); hj.minne.i = i;
  },
};
