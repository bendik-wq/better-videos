// Videoene på den svære mobilen på TV-en, tegnet på en flate. Brukes både i 3D og 2D.
export const VID = [
  ['dyr-gris-1', 'Danseutfordring: ribbedansen', '#a566e0', '#3a1670'], ['portrett-0', 'Fem ting nissen ikke forteller deg', '#f0475c', '#7b0a1d'], ['dyr-rev-0', 'Rev prøver surkål for første gang', '#35b57a', '#0c4a30'], ['dyr-elg-1', 'Elg i heis', '#6a5fc0', '#151034'],
  ['dyr-katt-0', 'Katten bestemte seg for nei', '#3fc8d4', '#0e4f66'], ['portrett-2', 'Badstue for snømenn. Første kunde!', '#ffb84a', '#b8451a'], ['dyr-hund-1', 'Hund hører ordet «tur»', '#7fd8a8', '#1a6e52'], ['dyr-kanin-1', 'Kanin teller til ti. Nesten.', '#ff9cc2', '#a8265f'],
];
const B = {}, vent = {};
export const hent = (navn, ved) => { let b = B[navn]; if (!b) { b = B[navn] = new Image(); b.src = `/${navn}.webp`; } const ok = b.complete && b.naturalWidth; if (!ok && ved && !vent[navn]) { vent[navn] = 1; b.addEventListener('load', () => { vent[navn] = 0; ved(); }, { once: true }); } return ok ? b : null; };
export const hjerte = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.9, y - r * .1, x - r * .95, y - r * 1.35, x, y - r * .42); c.bezierCurveTo(x + r * .95, y - r * 1.35, x + r * 1.9, y - r * .1, x, y + r); c.fill(); };
export const kronen = (c, x, y, r) => { c.fillStyle = '#ffc928'; c.strokeStyle = '#8a5200'; c.lineWidth = r * .1; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x - r, y - r * .5); c.lineTo(x - r * .5, y - r * .02); c.lineTo(x, y - r); c.lineTo(x + r * .5, y - r * .02); c.lineTo(x + r, y - r * .5); c.lineTo(x + r * .8, y + r * .55); c.lineTo(x - r * .8, y + r * .55); c.closePath(); c.fill(); c.stroke(); for (const [a, b, f] of [[-r, -r * .58, '#fff2c0'], [0, -r * 1.05, '#e8343f'], [r, -r * .58, '#fff2c0']]) { c.fillStyle = f; c.beginPath(); c.arc(x + a, y + b, r * .15, 0, 7); c.fill(); } };
const linjer = (c, tekst, b) => { const ut = ['']; for (const o of tekst.split(' ')) { const p = ut.at(-1) ? ut.at(-1) + ' ' + o : o; if (c.measureText(p).width > b && ut.at(-1)) ut.push(o); else ut[ut.length - 1] = p; } return ut; };
// Én video i firkanten (x, y, w, h). konge: { navn, fig } gir kongebildet i stedet. Teksten står øverst, for tommelen dekker bunnen.
export function tegnVideo(c, i, x, y, w, h, { ved, konge, vri = 0 } = {}) {
  const [navn, tekst, a, b] = konge ? [`portrett-${konge.fig}`, konge.navn, '#ffcf52', '#b8451a'] : VID[(i % VID.length + VID.length) % VID.length], cx = x + w / 2, cy = y + h * (konge ? .62 : .53);
  c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(x, y, w, h);
  c.fillStyle = '#ffffff2b'; for (let s = 0; s < 12; s++) { const q = s * Math.PI / 6 + vri; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(q) * h, cy + Math.sin(q) * h); c.lineTo(cx + Math.cos(q + .2) * h, cy + Math.sin(q + .2) * h); c.fill(); }
  const im = hent(navn, ved), s = w * (navn.startsWith('dyr') ? .98 : .82); if (im) c.drawImage(im, cx - s / 2, cy - s / 2, s, s); if (konge) kronen(c, cx, cy - s * .56, s * .25);
  const gg = c.createLinearGradient(0, y, 0, y + h * .34); gg.addColorStop(0, '#000a'); gg.addColorStop(1, '#0000'); c.fillStyle = gg; c.fillRect(x, y, w, h * .34);
  c.font = `400 ${w * .16}px 'Titan One',sans-serif`; const fz = konge ? w * .16 * Math.min(1, w * .86 / c.measureText(tekst).width) : w * .108; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = `400 ${w * .085}px 'Titan One',sans-serif`; c.fillStyle = '#ffe08a'; c.fillText(konge ? 'Skrollekongen' : 'NisseSnutt', cx, y + h * .072);
  c.font = `400 ${fz}px 'Titan One',sans-serif`; (konge ? [tekst] : linjer(c, tekst, w * .88).slice(0, 3)).forEach((t, j) => { const ty = y + h * .1 + fz * (1 + j * 1.08); c.lineWidth = fz * .22; c.lineJoin = 'round'; c.strokeStyle = '#1c1430'; c.strokeText(t, cx, ty, w * .92); c.fillStyle = konge ? '#ffc928' : '#fff'; c.fillText(t, cx, ty, w * .92); });
  if (!konge) hjerte(c, x + w * .14, y + h * .9, w * .08, '#ff3d57'); c.restore();
}
// Tommelen til 2D: spissen står i (x, y), r er halve bredden
export function tegnTommel(c, x, y, r, { vri = 0, bandasje, varm } = {}) {
  const boks = (a, b, w, h, q, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(a * r, b * r, w * r, h * r, q * r); c.fill(); };
  c.save(); c.translate(x, y); c.rotate(vri); c.lineWidth = r * .1; c.strokeStyle = '#8a4326'; boks(-1, -.1, 2, 4, 1, varm ? '#ff7a4a' : '#f4a878'); c.stroke(); boks(-.58, .14, 1.16, 1.3, .52, '#ffe3dc');
  if (bandasje) { for (let i = 0; i < 4; i++) { c.save(); c.rotate((i % 2 ? 1 : -1) * .07); boks(-1.14, .3 + i * .46, 2.28, .52, .24, i % 2 ? '#e4eafa' : '#ffffff'); c.restore(); } boks(-.42, 1.06, .84, .28, .06, '#e8343f'); boks(-.14, .78, .28, .84, .06, '#e8343f'); }
  boks(-1.3, 3, 2.6, 1.7, .3, '#d8202f'); boks(-1.5, 2.65, 3, .75, .37, '#ffffff'); c.restore();
}
// Kulissene til 2D: [bredde i forhold til høyden, farge, omriss fra bakken og opp]
const FORM = {
  juletreet: [.7, '#2a9462', [[-.08, 0], [-.08, .12], [-.5, .12], [-.2, .45], [-.36, .45], [-.12, .75], [-.24, .75], [0, 1], [.24, .75], [.12, .75], [.36, .45], [.2, .45], [.5, .12], [.08, .12], [.08, 0]]], 'Oslo rådhus': [.85, '#b8623f', [[-.5, 0], [-.5, 1], [-.16, 1], [-.16, .5], [.16, .5], [.16, .95], [.5, .95], [.5, 0]]],
  Frihetsgudinnen: [.4, '#6fbfa4', [[-.5, 0], [-.5, .2], [-.3, .22], [-.3, .45], [-.2, .46], [-.16, .78], [-.1, .87], [.06, .87], [.22, 1], [.34, .96], [.2, .8], [.14, .72], [.2, .46], [.3, .45], [.3, .22], [.5, .2], [.5, 0]]], 'Eiffeltårnet': [.5, '#c08a4e', [[-.5, 0], [-.26, .3], [-.12, .6], [-.04, .9], [0, 1], [.04, .9], [.12, .6], [.26, .3], [.5, 0], [.26, 0], [0, .16], [-.26, 0]]],
  Holmenkollen: [1.1, '#eef4ff', [[-.42, 0], [-.4, 1], [-.29, 1], [-.12, .52], [.1, .34], [.5, 0]]], Preikestolen: [.8, '#a79dac', [[-.5, 0], [-.42, .5], [-.5, 1], [.4, 1], [.34, .7], [.22, .5], [.3, .25], [.2, 0]]],
};
export function tegnKulisse(c, navn, x, y0, h) {
  const [b, f, l] = FORM[navn] || [1.25, '#7986c4', [[-.5, 0], [-.27, .42], [-.18, .4], [0, 1], [.12, .74], [.2, .78], [.5, 0]]], form = p => { c.beginPath(); p.forEach(([a, z], i) => c[i ? 'lineTo' : 'moveTo'](x + a * b * h, y0 - z * h)); c.closePath(); c.fill(); };
  c.fillStyle = f; form(l); if (!FORM[navn]) { c.fillStyle = '#fff'; form([[-.11, .64], [0, 1], [.12, .74], [.06, .68], [0, .76], [-.05, .66]]); }
}
