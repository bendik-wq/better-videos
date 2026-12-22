// Tegner pepperkakeplater på en flate. Brukes av mobilen og av TV-en i 2D.
export const FARGE = ['#ff3b52', '#2fa8ff', '#ffc21f', '#2fd07a', '#c86bff', '#ff8a2a', '#ff6fb8', '#3fe0d8'];
// x er venstre kant, y er bunnen, W er bredden på ei hel plate. a og b er hvilken del av plata som er igjen (-.5 til .5).
export function plate(c, x, y, W, h, a, b, nr, farge, glo = 0) {
  const x0 = x + (a + .5) * W, w = (b - a) * W; if (w < 1) return; const r = Math.min(h * .2, w / 3), t = y - h;
  c.save(); c.beginPath(); c.roundRect(x0, t - h * .08, w, h * 1.08, r); c.clip();
  const g = c.createLinearGradient(0, t, 0, y); g.addColorStop(0, '#b9692e'); g.addColorStop(1, '#8a481b'); c.fillStyle = g; c.fillRect(x0, t, w, h);
  c.fillStyle = '#6b3512'; for (let i = 0; i < 9; i++) { const q = x + ((i * .137 + nr * .29) % 1) * W; c.fillRect(q, t + h * (.45 + (i * 37 % 50) / 100), h * .06, h * .06); }
  const m = t + h * .62; // pynten følger plata, så den kappes av når kanten knekker
  if (nr % 4 === 0) for (const q of [.17, .5, .83]) { const X = x + q * W, s = h * .5; c.fillStyle = '#fff6ee'; c.fillRect(X - s * .75, m - s * .5, s * 1.5, s); c.fillStyle = '#ffc04a'; c.fillRect(X - s * .58, m - s * .35, s * 1.16, s * .7); c.fillStyle = '#fff6ee'; c.fillRect(X - s * .05, m - s * .5, s * .1, s); }
  if (nr % 4 === 1) for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#ffd23c' : farge; c.beginPath(); c.arc(x + (i + .5) / 7 * W, m, h * .2, 0, 7); c.fill(); c.fillStyle = '#ffffff88'; c.beginPath(); c.arc(x + (i + .5) / 7 * W - h * .06, m - h * .07, h * .05, 0, 7); c.fill(); }
  if (nr % 4 === 2) for (const [q, f] of [[.15, '#fff6ee'], [.5, farge], [.85, '#fff6ee']]) { const X = x + q * W, s = h * .25; c.fillStyle = f; c.beginPath(); c.moveTo(X, m + s); c.bezierCurveTo(X - s * 2, m - s * .3, X - s * .8, m - s * 1.5, X, m - s * .5); c.bezierCurveTo(X + s * .8, m - s * 1.5, X + s * 2, m - s * .3, X, m + s); c.fill(); for (const e of [-1, 1]) { c.fillStyle = q === .5 ? '#fff6ee' : farge; c.beginPath(); c.arc(X + e * h * .5, m, h * .07, 0, 7); c.fill(); } }
  if (nr % 4 === 3) for (const q of [.13, .38, .62, .87]) { const X = x + q * W, s = h * .27; for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fff' : farge; c.beginPath(); c.moveTo(X, m); c.arc(X, m, s, i * Math.PI / 4, (i + 1) * Math.PI / 4); c.fill(); } }
  c.fillStyle = '#fff6ee'; c.beginPath(); c.moveTo(x, t - h * .1); c.lineTo(x, t + h * .2); for (let i = 0; i <= 28; i++) { const u = i / 28; c.lineTo(x + u * W, t + h * (.2 + .17 * Math.sin(u * 25 + nr * 1.7))); } c.lineTo(x + W, t - h * .1); c.fill();
  if (glo > .02) { c.fillStyle = `rgba(255,214,90,${Math.min(.85, glo)})`; c.fillRect(x0, t - h, w, h * 2); }
  c.restore();
}
