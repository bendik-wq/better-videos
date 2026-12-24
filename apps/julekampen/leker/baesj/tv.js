// Teksten, lydene og 2D-utgaven. Alt i avsløringen følger klokka i tid.js, så lyd og bilde treffer likt i 2D og 3D.
import { kvissTv, boks } from '../felles/tv.js';
import { rute, HOY } from './dyrene.js';
import { SPENN, INNE, APNE, TELL, LAND, PRUTT, storrelser, telling } from './tid.js';
const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), glatt = (a, b, x) => { x = klem((x - a) / (b - a)); return x * x * (3 - 2 * x); }, sprett = x => x >= 1 ? 1 : 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2, stor = s => s[0].toUpperCase() + s.slice(1), TAU = Math.PI * 2;
const Q = kvissTv(), rad = (S, f) => `<div class="valg kvvalg" style="--n:4">${S.spor.lek.valg.map(f).join('')}</div>`, liten = (html, v) => v ? html.replace('</span>', `<small>${v}</small></span>`) : html;
const nar = (f, i) => { const n = f.rekke.indexOf(i); return n ? APNE[3 - n] : SPENN; }; // når døra til plass i går opp

// --- 2D: samme historie med bilder av dyrene ---
const BILDER = {}, hent = fil => { let b = BILDER[fil]; if (!b) { b = BILDER[fil] = new Image(); b.src = fil; } return b.complete && b.naturalWidth ? b : null; };
function dyret(c, id, x, y, h, { rot = 0, sx = 1, sy = 1 } = {}) {
  const q = rute(id), im = hent(q.fil); c.save(); c.translate(x, y); c.rotate(rot); c.scale(sx, sy); if (im) { const w = im.naturalWidth / q.kol, k = im.naturalHeight / q.rad; c.drawImage(im, q.k * w, q.r * k, w, k, -h / 2, -h * .97, h, h); } else { c.fillStyle = '#c98a4b'; c.beginPath(); c.ellipse(0, -h * .42, h * .34, h * .4, 0, 0, 7); c.fill(); } if (q.fil !== '/baesjdyr.webp') { el(c, -h * .16, h * .01, h * .32, h * .10, '#ffffff'); el(c, h * .18, h * .02, h * .28, h * .09, '#eef4ff'); } c.restore(); // kjæledyrene har bare bryst og hode på bildet, så de får litt snø foran seg
}
const el = (c, x, y, a, b, f, r = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), r, 0, 7); c.fill(); };
const tone = (hex, k) => { const n = parseInt(hex.slice(1), 16), f = v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
const fro = i => { const x = Math.sin(i * 91.7 + 3.1) * 43758.5; return x - Math.floor(x); };
// En haug med midten i x, bunnen i y og bredden b. u: hvor mye av den som har landet
const HAUG = {
  ruke(c, b, f, l, m) { [[.5, .13, .13], [.4, .13, .33], [.28, .12, .51], [.16, .10, .66]].forEach(([w, h, y], i) => { el(c, 0, -b * y, b * w, b * h * 1.12, m, -.05); el(c, 0, -b * (y + .015), b * w * .96, b * h, f, -.05); el(c, -b * w * .4, -b * (y + .06), b * w * .3, b * h * .22, l, -.2); }); c.fillStyle = f; c.beginPath(); c.moveTo(-b * .1, -b * .7); c.quadraticCurveTo(-b * .02, -b * .92, b * .1, -b * .9); c.quadraticCurveTo(b * .03, -b * .8, b * .1, -b * .68); c.fill(); },
  kuler(c, b, f, l, m) { for (const [x, y] of [[-.38, .15], [.38, .15], [-.13, .15], [.13, .15], [-.26, .36], [0, .37], [.26, .36], [-.12, .57], [.12, .57], [0, .76]]) { el(c, b * x, -b * y, b * .155, b * .15, m); el(c, b * x, -b * (y + .01), b * .143, b * .138, f); el(c, b * (x - .05), -b * (y + .06), b * .045, b * .03, l, -.5); } },
  perler(c, b, f, l, m) { for (let i = 0; i < 46; i++) { const r = (1 - i / 46) ** .5 * .46, x = (fro(i) * 2 - 1) * r, y = .05 + (.5 - Math.abs(x)) * (i / 46) * .9; el(c, b * x, -b * y, b * .062, b * .055, m); el(c, b * x, -b * (y + .006), b * .054, b * .046, f); el(c, b * (x - .02), -b * (y + .022), b * .015, b * .011, l); } },
  terninger(c, b, f, l, m) { [[-.36, 0], [-.1, 0], [.16, 0], [.4, .0], [-.24, .24], [.03, .24], [.28, .24], [-.1, .48], [.15, .48], [.02, .72]].forEach(([x, y], i) => { const s = b * .23; c.save(); c.translate(b * x, -b * y - s / 2); c.rotate((fro(i) - .5) * .22); c.fillStyle = m; c.beginPath(); c.roundRect(-s / 2, -s / 2, s, s, s * .16); c.fill(); c.fillStyle = f; c.beginPath(); c.roundRect(-s / 2, -s / 2, s * .9, s * .9, s * .16); c.fill(); c.fillStyle = l; c.beginPath(); c.roundRect(-s * .4, -s * .4, s * .3, s * .14, s * .06); c.fill(); c.restore(); }); },
  klatt(c, b, f, l, m) { [[.5, .1, .06], [.4, .1, .17], [.28, .09, .28], [.16, .08, .37]].forEach(([w, h, y], i) => { el(c, b * (i % 2 ? .03 : -.02), -b * y, b * w, b * h, m); el(c, b * (i % 2 ? .03 : -.02), -b * (y + .02), b * w * .95, b * h * .85, f); el(c, -b * w * .35, -b * (y + .05), b * w * .3, b * h * .2, l); }); },
  polse(c, b, f, l, m) { [[-.2, .1, .06], [.22, .1, -.05], [0, .27, .12], [-.12, .43, -.16], [.12, .55, .1]].forEach(([x, y, r]) => { for (const [k, q] of [[m, 1.12], [f, 1]]) { c.save(); c.translate(b * x, -b * y); c.rotate(r); c.fillStyle = k; c.beginPath(); c.roundRect(-b * .27 * q, -b * .085 * q, b * .54 * q, b * .17 * q, b * .09); c.fill(); if (q === 1) el(c, -b * .1, -b * .035, b * .1, b * .018, l); c.restore(); } }); },
  sprut(c, b, f, l, m) { for (let i = 0; i < 13; i++) { const a = i / 13 * TAU, r = .34 + fro(i) * .16; c.save(); c.translate(0, -b * .13); c.rotate(a * 1); c.fillStyle = m; c.beginPath(); c.ellipse(b * r * .55, 0, b * r * .5, b * .055, 0, 0, 7); c.fill(); c.restore(); } el(c, 0, -b * .13, b * .33, b * .17, m); el(c, 0, -b * .15, b * .29, b * .13, f); el(c, -b * .08, -b * .19, b * .1, b * .03, l); },
  krill(c, b, f, l, m) { for (const [x, y, r] of [[-.32, .14, .17], [.33, .15, .18], [0, .16, .22], [-.18, .32, .18], [.19, .33, .19], [0, .48, .17]]) { el(c, b * x, -b * y, b * r * 1.06, b * r, m); el(c, b * x, -b * (y + .015), b * r * .97, b * r * .9, f); el(c, b * (x - .06), -b * (y + .08), b * r * .35, b * r * .2, l); } },
  sand(c, b, f, l, m) { c.fillStyle = m; c.beginPath(); c.moveTo(-b * .52, 0); c.quadraticCurveTo(-b * .2, -b * .1, 0, -b * .58); c.quadraticCurveTo(b * .2, -b * .1, b * .52, 0); c.fill(); c.fillStyle = f; c.beginPath(); c.moveTo(-b * .5, 0); c.quadraticCurveTo(-b * .2, -b * .1, 0, -b * .55); c.quadraticCurveTo(b * .06, -b * .1, b * .2, 0); c.fill(); for (let i = 0; i < 20; i++) el(c, b * (fro(i) - .5) * .7, -b * fro(i + 40) * .16, b * .012, b * .01, l); },
};
function haug(c, [form, farge], x, y, b, u) { if (u <= 0 || b < 1) return; const f = farge || '#7a4f2a', s = sprett(klem(u)); c.save(); c.translate(x, y); el(c, 0, 0, b * .56 * klem(u), b * .07, '#26306a55'); c.scale(1 + (1 - s) * .5, Math.max(.02, s)); (HAUG[form] || HAUG.ruke)(c, b, f, tone(f, .55), tone(f, -.38)); c.restore(); }
// Utedoen: røde planker, snø på taket og et hjerte i døra. apen 0-1, hoven 0-1
function doen(c, x, y, b, h, apen, vri, hoven, lys) {
  c.save(); c.translate(x, y); c.rotate(vri); c.scale(1 + hoven * .2, 1 + hoven * .1); el(c, 0, 0, b * .68, b * .07, '#26306a55'); c.fillStyle = '#8e1f2b'; c.fillRect(-b / 2, -h * .8, b, h * .8); c.fillStyle = '#b8323c'; for (let i = 0; i < 6; i++) c.fillRect(-b / 2 + i * b / 6 + 1.5, -h * .8, b / 6 - 3, h * .8); c.fillStyle = '#fff6e6'; c.fillRect(-b / 2 - 2, -h * .8, b * .06, h * .8); c.fillRect(b / 2 - b * .06 + 2, -h * .8, b * .06, h * .8);
  c.fillStyle = '#5b2a22'; c.beginPath(); c.moveTo(-b * .68, -h * .76); c.lineTo(0, -h * 1.02); c.lineTo(b * .68, -h * .76); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-b * .72, -h * .755); c.quadraticCurveTo(-b * .3, -h * .98, 0, -h * 1.1); c.quadraticCurveTo(b * .3, -h * .98, b * .72, -h * .755); c.quadraticCurveTo(b * .35, -h * .84, 0, -h * .97); c.quadraticCurveTo(-b * .35, -h * .84, -b * .72, -h * .755); c.fill();
  const db = b * .58, dh = h * .64; c.fillStyle = lys ? '#ffcf6a' : '#1c1226'; c.fillRect(-db / 2, -dh, db, dh); if (lys) { c.fillStyle = '#3a1e24cc'; c.fillRect(-db / 2, -dh * .34, db, dh * .34); el(c, 0, -dh * .36, db * .3, dh * .05, '#1c1226'); }
  const k = 1 - apen * 1.35, dx = -db / 2; c.save(); c.translate(dx, 0); c.scale(k, 1); c.fillStyle = '#7c1a26'; c.fillRect(0, -dh, db, dh); c.fillStyle = '#cf4450'; for (let i = 0; i < 4; i++) c.fillRect(i * db / 4 + 1.5, -dh + 2, db / 4 - 3, dh - 4); c.fillStyle = '#ffe08a'; const r = db * .13, q = -dh * .7; c.beginPath(); c.moveTo(db / 2, q + r * 1.5); c.bezierCurveTo(db / 2 - r * 2.2, q, db / 2 - r * 1.1, q - r * 1.5, db / 2, q - r * .3); c.bezierCurveTo(db / 2 + r * 1.1, q - r * 1.5, db / 2 + r * 2.2, q, db / 2, q + r * 1.5); c.fill(); c.restore(); c.restore();
}
// Dorullen i gull, som vinneren får på hodet
function rullen(c, x, y, r, rot) { c.save(); c.translate(x, y); c.rotate(rot); c.fillStyle = '#c98a12'; c.fillRect(-r, -r * .7, r * 2, r * 1.2); el(c, 0, r * .5, r, r * .36, '#c98a12'); c.fillStyle = '#ffc928'; c.fillRect(-r, -r * .7, r * 1.5, r * 1.2); el(c, -r * .25, r * .5, r * .75, r * .30, '#ffc928'); el(c, 0, -r * .7, r, r * .38, '#ffe38a'); el(c, 0, -r * .7, r * .42, r * .16, '#7a4a10'); c.restore(); }
function skiltet(c, x, y, t, gull, H, s, W) { if (s <= 0 || !t) return; c.save(); const fz = H * (gull ? .14 : .10); c.font = `400 ${fz}px 'Titan One',sans-serif`; const b = c.measureText(t).width + fz * 1.1; c.translate(klem(x, b / 2 + 6, W - b / 2 - 6), y); c.scale(s, s); c.fillStyle = gull ? '#ffc928' : '#f3dcb4'; c.strokeStyle = gull ? '#fff3c4' : '#8a5a34'; c.lineWidth = fz * .1; c.shadowColor = '#0009'; c.shadowBlur = 12; c.beginPath(); c.roundRect(-b / 2, -fz * .82, b, fz * 1.64, fz * .4); c.fill(); c.shadowBlur = 0; c.stroke(); c.fillStyle = '#3a1c14'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 0, fz * .05); c.restore(); }
function tegn2d(c, W, H, m, S, hj, dt, siden) {
  const M = hj.minne, L = S.spor.lek, f = S.fase === 'fasit' ? S.fasit : null, t = (M.t2 = (M.t2 || 0) + dt), T = f ? (performance.now() - (M.f0 ??= performance.now())) / 1000 : -1, ts = f ? 99 : m ? m.t / 1000 + Math.min(.5, siden) : 0, mest = L.type === 'mest', sw = W / 4, yb = H * .84;
  c.save(); c.beginPath(); c.roundRect(0, 0, W, H, 18); c.clip(); const smell = f ? T - SPENN : -1; if (smell > 0 && smell < .5 && !hj.rolig) c.translate(Math.sin(smell * 90) * 9 * (1 - smell * 2), Math.cos(smell * 77) * 7 * (1 - smell * 2));
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#141b52'); g.addColorStop(.72, '#4a4a9c'); g.addColorStop(1, '#8a7ac0'); c.fillStyle = g; c.fillRect(-20, -20, W + 40, H + 40); for (let i = 0; i < 50; i++) { c.globalAlpha = .3 + .5 * Math.abs(Math.sin(t * .7 + i)); el(c, fro(i) * W, fro(i + 60) * H * .5, 1.6, 1.6, '#fff'); } c.globalAlpha = 1; el(c, W * .07, H * .16, H * .07, H * .07, '#ffeec4');
  for (let i = 0; i < 17; i++) { const x = (i + fro(i) * .7) / 16 * W, h = H * (.26 + fro(i + 9) * .18), y = H * .68; c.fillStyle = i % 2 ? '#1f4a5c' : '#1a3d54'; for (const [a, b] of [[1, .55], [.72, .82], [.42, 1]]) { c.beginPath(); c.moveTo(x - h * .26 * a, y - h * (b - .55)); c.lineTo(x, y - h * b); c.lineTo(x + h * .26 * a, y - h * (b - .55)); c.fill(); } }
  c.fillStyle = '#dfe8ff'; c.beginPath(); c.moveTo(-20, H * .68); c.quadraticCurveTo(W * .3, H * .60, W * .55, H * .67); c.quadraticCurveTo(W * .8, H * .72, W + 20, H * .64); c.lineTo(W + 20, H + 20); c.lineTo(-20, H + 20); c.fill(); c.fillStyle = '#f7faff'; c.beginPath(); c.moveTo(-20, H * .82); c.quadraticCurveTo(W * .5, H * .74, W + 20, H * .82); c.lineTo(W + 20, H + 20); c.lineTo(-20, H + 20); c.fill();
  const stt = f ? storrelser(f.haug.map(h => h[2]), Math.min(sw * .8, H * .62)) : null, vinner = f?.rekke[0], ordn = L.dyr.map((_, i) => i).sort((a, b) => (a === vinner) - (b === vinner));
  for (const i of ordn) {
    const id = L.dyr[i], x = sw * (i + .5), dx = x + sw * .12, h = H * .60, b = Math.min(sw * .44, h * .6), dh = H * (.17 + .115 * HOY[id]), T0 = f ? nar(f, i) : 99, u = T - T0, inne = f ? klem(T / .7) : 0, vin = i === vinner, borte = vin && u > 0;
    const trang = klem(ts / 16) * .6 + .4, uro = !f ? 0 : T < INNE || u > 0 ? 0 : (vin ? .35 + 1.5 * glatt(APNE[2], SPENN, T) : .35 + .9 * glatt(T0 - 1.1, T0, T)), dor = f ? Math.max(1 - glatt(.6, .95, T), vin ? 0 : glatt(0, .28, u)) : 0;
    if (!borte) doen(c, dx, yb - H * .05, b, h, dor, Math.sin(t * 34 + i) * .035 * uro, vin && f ? glatt(APNE[2], SPENN, T) : 0, f && u > 0);
    if (!f) { const inn = sprett(klem((ts - i * .18) / .6)), tr = Math.sin(t * (8 + 5 * trang) + i * 1.7); dyret(c, id, x - sw * .2, yb + H * .07 + (1 - inn) * H * .7 - Math.abs(tr) * H * .02 * trang, dh, { rot: tr * .07 * trang, sx: 1 + tr * .03, sy: 1 - tr * .03 }); }
    else if (T < .75) dyret(c, id, x - sw * .2 + sw * .32 * inne, yb + H * .07 - H * .1 * inne - Math.sin(inne * Math.PI) * H * .12, dh * (1 - .55 * inne), { rot: inne * .4 });
    if (f && T > INNE && u < 0 && !vin && uro > .8) el(c, dx + Math.sin(t * 9) * 8, yb - h - H * .02 - (t * 60 % 30), 9, 8, '#a9c94a66');
    if (!f || u < 0) continue;
    if (vin) { for (let j = 0; j < 22; j++) { const a = fro(j) * Math.PI, v = H * (1 + fro(j + 7) * 1.1), px = dx + Math.cos(a) * v * u * .8, py = yb - h * .4 - Math.sin(a) * v * u * 1.3 + H * 1.9 * u * u; if (py > yb + H * .1 || u > 2.4) continue; c.save(); c.translate(px, py); c.rotate(u * (6 + fro(j) * 8)); c.fillStyle = j % 4 ? '#c23a46' : '#fff6e6'; c.fillRect(-b * .24, -b * .045, b * .48, b * .09); c.restore(); } }
    const v = vin ? klem((u - LAND) / .4) : klem((u - .15) / .35), bw = mest || vin ? stt[i] : 0, hx = vin ? x + sw * .17 : x + sw * .16, hoy = bw * ({ sprut: .22, klatt: .42, krill: .6, sand: .55, polse: .62 }[f.haug[i][0]] || .85);
    if (vin) { if (u > LAND) { const s = klem((u - LAND) / .5), o = L.dyr.length && Math.sin(t * 5) * H * .01; for (let j = 0; j < 12; j++) { c.save(); c.translate(hx, yb - hoy * .6); c.rotate(j / 12 * TAU + t * .35); c.globalAlpha = .20 * s; c.fillStyle = '#ffe27a'; c.beginPath(); c.moveTo(0, 0); c.lineTo(-H * .07, -H * .8); c.lineTo(H * .07, -H * .8); c.fill(); c.restore(); } const ax = x - sw * .27, ay = yb + H * .09 - (1 - s * s) * H * 1.3 + (s >= 1 ? -Math.abs(o) : 0); dyret(c, id, ax, ay, dh * 1.06, { rot: Math.sin(t * 6) * .05, sy: 1 + Math.sin(t * 12) * .03 }); const g = klem((u - LAND - .7) / .4); if (g > 0) rullen(c, ax + dh * .06, ay - dh * .98 - (1 - g * g) * H * .6, H * .10, Math.sin(t * 6) * .12); } }
    else dyret(c, id, x - sw * .22, yb + H * .08 - Math.sin(klem(u / .4) * Math.PI) * H * .1, dh * .95, mest ? { rot: Math.sin(t * 4 + i) * .04 } : { rot: Math.sin(t * 9) * .05, sy: .93 });
    haug(c, f.haug[i], hx, yb + H * .10, bw, v);
    if (bw && v >= 1) for (let j = 0; j < (vin ? 5 : 2); j++) { const q = (t * .4 + j * .37) % 1; el(c, hx + (j - (vin ? 2 : .5)) * bw * .16 + Math.sin(q * 6 + j) * 6, yb + H * .06 - hoy - q * H * .18, H * .022 * (1 + q * 2), H * .02 * (1 + q * 2), `rgba(240,248,220,${(.34 * (1 - q)).toFixed(2)})`); }
    skiltet(c, vin ? hx : x, vin ? Math.max(H * .12, yb + H * .02 - hoy - H * .06) : H * .13, mest ? telling(f.vis[i], (u - (vin ? LAND : .25)) / (vin ? TELL * 1.5 : TELL)) : vin ? f.vis[i] || stor(L.den[i]) + '!' : 'Ikke meg!', vin, H, sprett(klem((u - (vin ? LAND : .1)) / .3)), W);
  }
  if (smell > 0 && smell < .35 && !hj.rolig) { c.globalAlpha = 1 - smell / .35; c.fillStyle = '#fff6d8'; c.fillRect(-20, -20, W + 40, H + 40); } c.restore();
}

export default {
  ...Q, musikk: 'rolig', tegn2d,
  ramme(m, S, hj) {
    const M = hj.minne, { lyd } = hj; if (S.fase !== 'spor') return;
    (m.h || []).filter(h => h.t === 'svar').slice(0, 3).forEach((h, i) => lyd.klokke(88, i * .07, .4, .14));
    const n = PRUTT.filter(x => m.t >= x).length; if (n > (M.prutt ??= n)) { M.prutt = n; lyd[`baesj-promp-${1 + (n + S.q) % 2}`]?.(); } // noen klarer ikke å holde seg
  },
  forhand(S, hj) {
    const { lyd } = hj, f = S.fasit, mest = S.spor.lek.type === 'mest', L = (navn, t) => hj.om(t, () => lyd[navn]?.());
    L('baesj-dor', .05); hj.om(.95, () => lyd.dunk?.()); L('baesj-press', 1.15); L('baesj-press', APNE[2] + .55); L('baesj-promp-4', SPENN - .95);
    [3, 2, 1].forEach((p, n) => { const i = f.rekke[p], t = APNE[n]; if (mest) { L(`baesj-promp-${n + 1}`, t - .42); L(n < 2 ? 'baesj-plopp' : 'baesj-klask', t + .22); for (let j = 0; j < 6; j++) hj.om(t + .3 + j * TELL / 6, () => lyd.klokke(72 + n * 2 + j * 2, 0, .22, .08)); } else { L('baesj-dor', t - .1); hj.om(t + .15, () => lyd.feil?.()); }
      hj.om(t + .3, () => { const b = hj.q('.kvvalg')?.children[i]; if (!b) return; b.classList.add('feil'); if (mest) b.querySelector('span').insertAdjacentHTML('beforeend', `<small>${hj.esc(f.vis[i])}</small>`); }); });
    if (mest) hj.om(APNE[0] + .55, () => lyd.stemme?.('baesj-mini'));
    return Q.forhand(S, hj);
  },
  fasit(S, hj) {
    const { lyd } = hj, f = S.fasit, { den, type } = S.spor.lek, v = f.vis[f.rett], n = f.stemmer[f.rett].length; lyd['baesj-bom']?.(); hj.om(LAND, () => lyd['baesj-klask']?.()); hj.om(LAND + .1, () => lyd.trom?.()); if (type === 'mest') for (let j = 0; j < 8; j++) hj.om(LAND + j * .13, () => lyd.klokke(76 + j * 2, 0, .3, .09));
    if (n && n < S.spillere.length) hj.om(LAND + 1.5, () => lyd.stemme?.('baesj-storst'));
    return { topp: `<h2>${hj.esc(type === 'mest' ? `${stor(den[f.rett])}: ${v} på ett døgn!` : `Det er ${den[f.rett]}!`)}</h2>${f.fordi ? `<p class="fordi">${hj.esc(f.fordi)}</p>` : ''}`, ned: rad(S, (navn, i) => liten(boks(hj, navn, i, { klasse: i === f.rett ? 'rett' : 'feil', hvem: f.stemmer[i] }), type === 'mest' ? hj.esc(f.vis[i]) : '')) };
  },
};
