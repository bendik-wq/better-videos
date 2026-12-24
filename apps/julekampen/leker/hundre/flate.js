// Platene, potten og skiltene tegnes likt i 3D (på små lerret) og i 2D (rett på flaten).
import { tone } from './lag.js';
const TF = "'Titan One','Arial Black',sans-serif", BF = 'Figtree,system-ui,sans-serif';
export const boks = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
export function tekst(c, t, x, y, maks, str, { f = TF, v = 400, farge = '#fff', kant = '', just = 'center', bred = .14 } = {}) { // krymper til den får plass
  c.font = `${v} ${str}px ${f}`; const b = c.measureText(t).width; if (b > maks) { str *= maks / b; c.font = `${v} ${str}px ${f}`; } c.textAlign = just; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (kant) { c.strokeStyle = kant; c.lineWidth = str * bred; c.strokeText(t, x, y + str * .04); } c.fillStyle = farge; c.fillText(t, x, y + str * .04); return str;
}
const halver = t => { const o = t.split(' '); let b = null; for (let i = 1; i < o.length; i++) { const l = [o.slice(0, i).join(' '), o.slice(i).join(' ')], m = Math.max(l[0].length, l[1].length); if (!b || m < b.m) b = { l, m }; } return b?.l; };
export function lukket(c, x, y, w, h, nr, lys = 0) { // forsiden: plassen på lista
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#3b4aa6'); g.addColorStop(1, '#1b2466'); c.fillStyle = '#ffd98a'; boks(c, x, y, w, h, h * .24); c.fill(); c.fillStyle = g; const k = h * .055; boks(c, x + k, y + k, w - 2 * k, h - 2 * k, h * .2); c.fill();
  c.save(); boks(c, x + k, y + k, w - 2 * k, h - 2 * k, h * .2); c.clip(); c.fillStyle = '#ffffff12'; for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(x + w * ((i * .37 + .08) % 1), y + h * ((i * .61 + .14) % 1), h * (.03 + i % 3 * .02), 0, 7); c.fill(); } c.restore();
  c.fillStyle = '#ffc93c'; c.beginPath(); c.arc(x + w / 2, y + h / 2, h * .34, 0, 7); c.fill(); c.fillStyle = '#fff3c4'; c.beginPath(); c.arc(x + w / 2, y + h / 2, h * .28, 0, 7); c.fill(); tekst(c, String(nr), x + w / 2, y + h / 2, h * .5, h * .46, { farge: '#a5122a' }); if (lys) { c.fillStyle = `rgba(255,240,190,${lys})`; boks(c, x, y, w, h, h * .24); c.fill(); }
}
export function aapen(c, x, y, w, h, [svar, n], farge, under) { // baksiden: svaret, antall nisser og hvem som fant det
  const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, tone(farge, .16)); g.addColorStop(1, tone(farge, -.3)); c.fillStyle = '#fff8ea'; boks(c, x, y, w, h, h * .24); c.fill(); const k = h * .055; c.fillStyle = g; boks(c, x + k, y + k, w - 2 * k, h - 2 * k, h * .2); c.fill();
  const b = Math.min(h * 1.12, w * .27), maks = w - b - h * .36, tx = x + (w - b) / 2 + h * .04, kant = tone(farge, -.6); c.fillStyle = '#fff8ea'; boks(c, x + w - b - h * .03, y + h * .13, b - h * .1, h * .74, h * .2); c.fill(); tekst(c, String(n), x + w - b / 2 - h * .08, y + h * .5, b * .7, h * .62, { farge: tone(farge, -.35) });
  c.font = `400 ${h * .46}px ${TF}`; const to = c.measureText(svar).width > maks * 1.3 && halver(svar); if (to) { c.font = `400 ${h * .33}px ${TF}`; const st = h * .33 * Math.min(1, maks / Math.max(...to.map(l => c.measureText(l).width))); to.forEach((l, i) => tekst(c, l, tx, y + h * (under ? [.27, .56] : [.33, .68])[i], maks, st, { kant })); } else tekst(c, svar, tx, y + h * (under ? .4 : .5), maks, h * .46, { kant });
  if (under) tekst(c, under, tx, y + h * (to ? .82 : .775), maks, h * (to ? .165 : .2), { f: BF, v: 800, farge: '#ffe9b8' });
}
export function maaler(c, x, y, r, { pott, ganger, u = 1, ran = false, over = 'POTTEN' }) { // den store runde potten med lyspærer som teller ned
  c.fillStyle = '#7a3a1c'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillStyle = '#ffc93c'; c.beginPath(); c.arc(x, y, r * .95, 0, 7); c.fill();
  const g = c.createRadialGradient(x, y - r * .3, 0, x, y, r * .8); g.addColorStop(0, ran ? '#e0304a' : '#3a49a8'); g.addColorStop(1, ran ? '#6d0a1c' : '#141b4d'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * .75, 0, 7); c.fill();
  tekst(c, over, x, y - r * .43, r * 1.05, r * .2, { f: BF, v: 800, farge: '#ffe9b8' }); tekst(c, String(pott), x, y + r * .03, r * 1.3, r * .66, { farge: '#ffd84f', kant: '#5a2400' }); if (ganger) tekst(c, `Gang ${ganger}`, x, y + r * .5, r * .8, r * .2, { f: BF, v: 800 });
}
export const paerer = (c, x, y, r, n, u) => { for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (i + .5) / n * Math.PI * 2, paa = i / n >= 1 - u; c.fillStyle = paa ? '#fff2b0' : '#5a3216'; c.beginPath(); c.arc(x + Math.cos(a) * r * .85, y + Math.sin(a) * r * .85, r * .055, 0, 7); c.fill(); } };
export function pultskilt(c, x, y, w, h, { navn, farge, pot, sum }) { // skiltet foran på pulten
  c.fillStyle = '#ffd98a'; boks(c, x, y, w, h, h * .26); c.fill(); const k = h * .06; c.fillStyle = tone(farge, -.5); boks(c, x + k, y + k, w - 2 * k, h - 2 * k, h * .2); c.fill();
  if (w / h < 5.5) { tekst(c, navn, x + w / 2, y + h * .29, w * .9, h * .36, { kant: tone(farge, -.75) }); c.fillStyle = '#fff8ea'; boks(c, x + w * .07, y + h * .5, w * .44, h * .4, h * .13); c.fill(); tekst(c, String(sum), x + w * .29, y + h * .7, w * .38, h * .36, { farge: tone(farge, -.3) }); tekst(c, pot ? '+' + pot : '', x + w * .74, y + h * .7, w * .4, h * .36, { farge: '#ffd84f', kant: '#00000060' }); return; } // smale pulter når det er tre eller fire lag
  tekst(c, navn, x + w * .27, y + h * .5, w * .46, h * .4, { kant: tone(farge, -.75) }); c.fillStyle = '#fff8ea'; boks(c, x + w * .53, y + h * .14, w * .22, h * .72, h * .18); c.fill(); tekst(c, String(sum), x + w * .64, y + h * .5, w * .2, h * .56, { farge: tone(farge, -.3) }); tekst(c, pot ? '+' + pot : '', x + w * .87, y + h * .5, w * .21, h * .5, { farge: '#ffd84f', kant: '#00000060' });
}
export function lagkort(c, x, y, w, h, { navn, farge, pot, sum, lys }) { // lagets felt på siden av tavla i 2D. Gir tilbake plassen til figurene
  const t = Math.min(h * .24, 46), b = Math.min(h * .3, 76); c.fillStyle = lys ? '#ffc93c' : tone(farge, .25); boks(c, x, y, w, h, 18); c.fill(); c.fillStyle = tone(farge, -.5); boks(c, x + 5, y + 5, w - 10, h - 10, 14); c.fill(); c.fillStyle = farge; boks(c, x + 5, y + 5, w - 10, t, 14); c.fill(); tekst(c, navn, x + w / 2, y + 5 + t / 2, w - 34, t * .58, { kant: tone(farge, -.7) });
  const by = y + h - b - 3, bw = pot ? (w - 22) * .56 : w - 22; c.fillStyle = '#fff8ea'; boks(c, x + 11, by, bw, b - 8, 12); c.fill(); tekst(c, String(sum), x + 11 + bw / 2, by + (b - 8) / 2, bw - 14, b * .56, { farge: tone(farge, -.4) }); if (pot) tekst(c, '+' + pot, x + 11 + bw + (w - 22 - bw) / 2, by + (b - 8) / 2, w - 30 - bw, b * .5, { farge: '#ffd84f', kant: '#0007' }); return [x + 10, y + t + 9, w - 20, h - t - b - 14];
}
