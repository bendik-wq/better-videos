// Tegner et glass med alt som er i, på en canvas. Brukes på mobilen og i 2D-utgaven på TV-en.
// tegnGlass(c, { x, y, h, lag, glass, pynt, is, boble, varm, t, skvulp, nivaa, blek }): x er midten, y er bordet, h er høyden på hele tegningen.
const P = [ // y0: hvor skåla begynner, y1: hvor kanten er (andel av høyden), b(t): halve bredden fra bunnen til kanten, full: hvor høyt 10 mål når
  { y0: .4, y1: .84, b: (t) => .03 + .33 * t ** .92, full: .94, stett: 1 },
  { y0: .035, y1: .84, b: (t) => .172 + .03 * t, full: .93 },
  { y0: .035, y1: .6, b: (t) => .235 + .035 * t, full: .92 },
  { y0: .3, y1: .84, b: (t) => .27 * Math.sin(Math.min(1, .16 + t * 1.02) * Math.PI * .62) ** .8 * (t > .62 ? 1 - (t - .62) * .3 : 1), full: .9, stett: 1 },
  { y0: .035, y1: .64, b: (t) => .25 - .012 * Math.sin(t * Math.PI), full: .93, kobber: 1 },
  { y0: .06, y1: .66, b: (t) => .2 + .055 * Math.sin(Math.min(1, t * 1.5) * Math.PI / 2), full: .92, kopp: 1 },
];
const TAB = P.map((p) => { const a = [0]; for (let i = 1; i <= 48; i++) a.push(a[i - 1] + p.b((i - .5) / 48) ** 1.6); return a.map((x) => x / a[48]); });
// Hvor høyt væsken står når andelen u av glasset er fylt
export const hoyde = (glass, u) => { const T = TAB[glass] || TAB[1], x = Math.max(0, Math.min(1, u)); let i = 1; while (i < 48 && T[i] < x) i++; return ((i - 1 + (x - T[i - 1]) / Math.max(1e-6, T[i] - T[i - 1])) / 48) * (P[glass] || P[1]).full; };
const tall = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), lys = (h, u) => { const c = tall(h); return `rgb(${c.map((x) => Math.round(u > 0 ? x + (255 - x) * u : x * (1 + u))).join()})`; }, gjennom = (h, a) => `rgba(${tall(h).join()},${a})`;
const kast = (i, s) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };

export function tegnGlass(c, o) {
  const g = o.glass ?? 1, p = P[g] || P[1], H = o.h, X = o.x, Y = o.y, t = o.t || 0, lag = o.lag || [], sum = lag.reduce((s, l) => s + l[1], 0), u = Math.min(1, (o.nivaa ?? sum) / 10), fyll = sum > 0 ? Math.max(u > 0 ? .05 : 0, hoyde(g, u)) : 0;
  const b = (s) => p.b(s) * H, yy = (s) => Y - (p.y0 + (p.y1 - p.y0) * s) * H, flat = .16, lw = Math.max(1.2, H * .011), pynt = Array.isArray(o.pynt) ? o.pynt : o.pynt >= 0 ? [o.pynt] : [];
  const side = (fra, til, utenpaa = 0) => { c.beginPath(); for (let i = 0; i <= 14; i++) { const s = fra + (til - fra) * i / 14; c[i ? 'lineTo' : 'moveTo'](X - b(s) - utenpaa, yy(s)); } c.ellipse(X, yy(til), b(til) + utenpaa, (b(til) + utenpaa) * flat, 0, Math.PI, 0, true); for (let i = 14; i >= 0; i--) { const s = fra + (til - fra) * i / 14; c.lineTo(X + b(s) + utenpaa, yy(s)); } c.ellipse(X, yy(fra), b(fra) + utenpaa, (b(fra) + utenpaa) * flat, 0, 0, Math.PI); c.closePath(); };
  c.save(); c.lineJoin = c.lineCap = 'round';
  c.fillStyle = '#0005'; c.beginPath(); c.ellipse(X, Y, H * .3, H * .045, 0, 0, 7); c.fill();
  if (p.stett) { c.strokeStyle = '#ffffffb8'; c.lineWidth = H * .024; c.beginPath(); c.moveTo(X, yy(0)); c.lineTo(X, Y - H * .02); c.stroke(); c.fillStyle = '#dff1ff55'; c.strokeStyle = '#ffffffc8'; c.lineWidth = lw; c.beginPath(); c.ellipse(X, Y - H * .015, H * .17, H * .032, 0, 0, 7); c.fill(); c.stroke(); }
  if (p.kobber || p.kopp) { c.strokeStyle = p.kobber ? '#b8622c' : '#ffffffb0'; c.lineWidth = H * .045; c.beginPath(); c.ellipse(X + b(.5) + H * .035, yy(.52), H * .085, H * .14, 0, -1.7, 1.7); c.stroke(); if (p.kobber) { c.strokeStyle = '#f0a469'; c.lineWidth = H * .012; c.stroke(); } }
  side(0, 1); c.fillStyle = '#e6f5ff1f'; c.fill();
  // Pynt som stikker opp av glasset ligger bak væsken
  if (pynt.includes(4)) stang(c, X + b(1) * .1, yy(.04), X - b(1) * .62, yy(1) - H * .17, H * .034, ['#e0213a', '#fff']);
  if (pynt.includes(5)) stang(c, X - b(1) * .1, yy(.1), X + b(1) * .55, yy(1) - H * .12, H * .05, ['#8a4a22', '#b56a35']);
  if (pynt.includes(2)) paraply(c, X - b(.9) * .3, yy(.35), X - b(1) * .85, yy(1) - H * .11, H);
  // Væsken: ett forløp fra bunnen til toppen, med myke overganger mellom lagene
  if (fyll > 0) {
    const y0 = yy(0) + b(0) * flat, y1 = yy(fyll), f = c.createLinearGradient(0, y0, 0, y1); let s = 0; const N = lag.length;
    lag.forEach(([h, n], i) => { const a = hoyde(g, s / sum * u) / fyll; s += n; const z = Math.min(1, hoyde(g, s / sum * u) / fyll), m = Math.min(.045, (z - a) * .35); f.addColorStop(Math.min(1, Math.max(0, i ? a + m : 0)), h); f.addColorStop(Math.min(1, Math.max(0, i < N - 1 ? z - m : 1)), h); });
    side(0, fyll); c.save(); c.clip(); c.globalAlpha = .97; c.fillStyle = f; c.fillRect(X - H * .5, y1 - H * .1, H, y0 - y1 + H * .2); c.globalAlpha = 1;
    const B = Math.max(b(fyll), b(fyll * .5)), k = c.createLinearGradient(X - B, 0, X + B, 0); k.addColorStop(0, '#0000002e'); k.addColorStop(.2, '#ffffff52'); k.addColorStop(.5, '#ffffff2b'); k.addColorStop(.82, '#ffffff08'); k.addColorStop(1, '#00000038'); c.fillStyle = k; c.fillRect(X - B, y1 - H * .1, B * 2, y0 - y1 + H * .2);
    if (o.boble) { c.fillStyle = '#ffffffb0'; const n = Math.round(9 + 13 * o.boble); for (let i = 0; i < n; i++) { const v = (t * (.22 + kast(i, 1) * .3) + kast(i, 2)) % 1, q = v * fyll, r = H * (.004 + .007 * kast(i, 3)) * (.6 + v * .6); c.globalAlpha = .75 * Math.min(1, v * 6); c.beginPath(); c.arc(X + (kast(i, 4) * 2 - 1) * b(q) * .84 + Math.sin(t * 3 + i) * H * .006, yy(q), r, 0, 7); c.fill(); } c.globalAlpha = 1; }
    c.restore();
    // Overflaten, som vipper litt når det skvulper
    const topp = lag[N - 1][0], v = Math.sin(t * 11) * (o.skvulp || 0) * .13; c.save(); c.translate(X, y1); c.rotate(v); c.fillStyle = lys(topp, .28); c.beginPath(); c.ellipse(0, 0, b(fyll), b(fyll) * flat, 0, 0, 7); c.fill(); c.strokeStyle = lys(topp, .6); c.lineWidth = lw * .8; c.globalAlpha = .8; c.stroke(); c.globalAlpha = 1; c.restore();
    if (o.is) { side(0, 1); c.save(); c.clip(); const n = g === 0 ? 2 : 3, a = H * (g === 2 || g === 4 ? .15 : g === 0 ? .1 : .125); for (let i = 0; i < n; i++) { const q = Math.max(a / H, fyll - .02 - (i % 3) * (g === 1 ? .17 : .06)); c.save(); c.translate(X + (n < 3 ? (i - .5) * 1.1 : (i - 1) * .92) * Math.max(a * .62, b(q) * .55), yy(q) + Math.sin(t * 1.7 + i * 2) * H * .006 + (i === 1 ? a * .3 : 0)); c.rotate(kast(i, 9) * 1.4 - .7 + Math.sin(t + i) * .05); rund(c, -a / 2, -a / 2, a, a, a * .24); const j = c.createLinearGradient(-a / 2, -a / 2, a / 2, a / 2); j.addColorStop(0, '#ffffffc4'); j.addColorStop(.5, '#d8f0ff57'); j.addColorStop(1, '#ffffff8a'); c.fillStyle = j; c.fill(); c.strokeStyle = '#ffffffd0'; c.lineWidth = lw * .8; c.stroke(); c.restore(); } c.restore(); }
  }
  // Glasset foran
  if (p.kobber) { side(0, 1, lw); const k = c.createLinearGradient(X - b(.5), 0, X + b(.5), 0); k.addColorStop(0, '#8a4318d9'); k.addColorStop(.2, '#e89a5cc4'); k.addColorStop(.42, '#c6733680'); k.addColorStop(.75, '#a85a28b8'); k.addColorStop(1, '#6f3310e6'); c.fillStyle = k; c.fill(); c.strokeStyle = '#f3b27c'; c.lineWidth = lw * 1.6; c.beginPath(); c.ellipse(X, yy(1), b(1) + lw, (b(1) + lw) * flat, 0, 0, 7); c.stroke(); }
  else { side(0, 1); c.strokeStyle = '#ffffffb5'; c.lineWidth = lw; c.stroke(); c.beginPath(); c.ellipse(X, yy(1), b(1), b(1) * flat, 0, 0, 7); c.strokeStyle = '#fffffff0'; c.lineWidth = lw * 1.25; c.stroke(); if (g === 1 || g === 2) { c.fillStyle = '#e9f7ff40'; c.beginPath(); c.ellipse(X, yy(0) + lw, b(0), b(0) * flat * 1.2, 0, 0, 7); c.fill(); } if (p.kopp) { c.strokeStyle = '#e0213a'; c.lineWidth = H * .035; c.beginPath(); c.ellipse(X, yy(.04), b(.04), b(.04) * flat, 0, .1, Math.PI - .1); c.stroke(); } }
  c.strokeStyle = '#ffffff9a'; c.lineWidth = H * .02; c.beginPath(); for (let i = 0; i <= 8; i++) { const s = .16 + .62 * i / 8; c[i ? 'lineTo' : 'moveTo'](X - b(s) * .78, yy(s)); } c.stroke();
  // Pynt på kanten
  if (pynt.includes(0)) sitron(c, X + b(1) * .92, yy(1) - H * .005, H * .095);
  if (pynt.includes(1)) kirsebaer(c, X + b(1) * .55, yy(1) - H * .035, H * .05);
  if (pynt.includes(3)) mynte(c, X - b(1) * .35, yy(1) - H * .01, H * .11);
  if (o.varm && fyll > 0) { c.strokeStyle = '#ffffff'; c.lineWidth = H * .02; for (let i = -1; i < 2; i++) { const f = (t * .45 + kast(i + 2, 5)) % 1; c.globalAlpha = .42 * Math.sin(f * Math.PI); c.beginPath(); for (let j = 0; j <= 10; j++) c[j ? 'lineTo' : 'moveTo'](X + i * H * .1 + Math.sin(j * .9 + t * 2.4 + i) * H * .02, yy(1) - H * (.02 + f * .1 + j * .016)); c.stroke(); } c.globalAlpha = 1; }
  c.restore();
  return { topp: yy(1), flate: fyll > 0 ? yy(fyll) : yy(0), b: b(1), bunn: yy(0) };
}
function rund(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
export { rund, lys, gjennom, kast };
function stang(c, x0, y0, x1, y1, b, [f, g]) { c.strokeStyle = f; c.lineWidth = b; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = g; c.lineWidth = b * .9; c.setLineDash([b * .5, b * 1.3]); c.lineCap = 'butt'; c.stroke(); c.setLineDash([]); c.lineCap = 'round'; }
function paraply(c, x0, y0, x1, y1, H) { c.strokeStyle = '#d9b27a'; c.lineWidth = H * .014; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); const r = H * .15, v = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2; c.save(); c.translate(x1, y1); c.rotate(v); const F = ['#ff4f7b', '#ffc928', '#2fc3e8', '#ff4f7b', '#ffc928', '#2fc3e8']; for (let i = 0; i < 6; i++) { c.fillStyle = F[i]; c.beginPath(); c.moveTo(0, -r * .34); c.lineTo(-r + i * r / 3, r * .22 + (i === 0 ? 0 : Math.sin(i / 6 * Math.PI) * r * .12)); c.lineTo(-r + (i + 1) * r / 3, r * .22 + (i === 5 ? 0 : Math.sin((i + 1) / 6 * Math.PI) * r * .12)); c.closePath(); c.fill(); } c.restore(); }
function sitron(c, x, y, r) { c.save(); c.translate(x, y); c.rotate(.25); c.fillStyle = '#ffce2e'; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.fillStyle = '#fff6c9'; c.beginPath(); c.arc(0, 0, r * .84, 0, 7); c.fill(); c.fillStyle = '#ffdf55'; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; c.beginPath(); c.moveTo(Math.cos(a + .39) * r * .1, Math.sin(a + .39) * r * .1); c.arc(0, 0, r * .74, a + .08, a + .71); c.closePath(); c.fill(); } c.restore(); }
function kirsebaer(c, x, y, r) { c.strokeStyle = '#3f8f3a'; c.lineWidth = r * .22; c.beginPath(); c.moveTo(x, y - r * .7); c.quadraticCurveTo(x + r * .3, y - r * 2.4, x + r * 1.5, y - r * 2.9); c.stroke(); const g = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r * 1.1); g.addColorStop(0, '#ff8a96'); g.addColorStop(.35, '#e0162f'); g.addColorStop(1, '#8f0719'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function mynte(c, x, y, r) { for (const [a, s] of [[-2.5, .8], [-.7, .85], [-2, 1], [-1.15, 1], [-1.57, 1.15]]) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = s > 1 ? '#5fd06a' : '#36a84b'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(r * .55 * s, -r * .42, r * 1.15 * s, 0); c.quadraticCurveTo(r * .55 * s, r * .42, 0, 0); c.fill(); c.strokeStyle = '#1f7a35'; c.lineWidth = r * .05; c.beginPath(); c.moveTo(r * .1, 0); c.lineTo(r * s, 0); c.stroke(); c.restore(); } }

// Shakeren i stål, som ristes opp og ned
export function tegnShaker(c, x, y, h, v = 0) {
  c.save(); c.translate(x, y - h * .5); c.rotate(v); c.translate(0, h * .5); const f = c.createLinearGradient(-h * .2, 0, h * .2, 0); f.addColorStop(0, '#6f7c92'); f.addColorStop(.25, '#fdfefe'); f.addColorStop(.5, '#b4c0d2'); f.addColorStop(.75, '#e9eff7'); f.addColorStop(1, '#55617a'); c.fillStyle = f; c.strokeStyle = '#2b3350'; c.lineWidth = h * .012;
  c.beginPath(); c.moveTo(-h * .135, 0); c.lineTo(-h * .19, -h * .56); c.lineTo(h * .19, -h * .56); c.lineTo(h * .135, 0); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-h * .2, -h * .56); c.quadraticCurveTo(-h * .17, -h * .78, -h * .07, -h * .8); c.lineTo(h * .07, -h * .8); c.quadraticCurveTo(h * .17, -h * .78, h * .2, -h * .56); c.closePath(); c.fill(); c.stroke(); rund(c, -h * .075, -h * .93, h * .15, h * .14, h * .04); c.fill(); c.stroke(); c.fillStyle = '#d5162f'; c.fillRect(-h * .174, -h * .36, h * .348, h * .075); c.restore();
}
// Skjea som rører rundt
export function tegnSkje(c, x, y, h, a) { c.save(); c.translate(x + Math.cos(a) * h * .11, y); c.rotate(Math.cos(a) * .2); c.strokeStyle = '#ffe08a'; c.lineCap = 'round'; c.lineWidth = h * .022; c.beginPath(); c.moveTo(0, -h * .06); c.lineTo(0, -h * .95); c.stroke(); c.fillStyle = '#ffd257'; c.beginPath(); c.arc(0, -h * .97, h * .03, 0, 7); c.fill(); c.restore(); }
