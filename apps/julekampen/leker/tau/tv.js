// Lyden, teksten og 2D-utgaven på TV-en. Tromma spiller refrenget i takt med slagene (melodi fra 1857, fri for rettigheter).
import { slag, mot, INN, LAG } from './takt.js';
const FARGE = ['#d8203a', '#168a4e'], E = 76, D = 74, C = 72, F = 77, G = 79;
const SANG = [[E], [E], [E], [], [E], [E], [E], [], [E], [G], [C], [0, D], [E], [], [], [], [F], [F], [F], [0, F], [F], [E], [E], [E, E], [E], [D], [D], [E], [D], [], [G], [], [E], [E], [E], [], [E], [E], [E], [], [E], [G], [C], [0, D], [E], [], [], [], [F], [F], [F], [0, F], [F], [E], [E], [E, E], [G], [G], [F], [D], [C], [], [], []];
const klem = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), dramm = (l, t, v = .6) => { l.glid(46, 27, { t, l: .26, v, type: 'sine' }); l.stoy({ t, l: .07, f: 900, til: 200, v: v * .45, type: 'lowpass' }); };
const tavle = (g, S) => `<div class="lagtavle l${g}"><b>${LAG[g]}</b><span class="sj"><i></i><i></i></span><em>Hiv ohoi!</em></div>`;
const og = l => l.length > 1 ? l.slice(0, -1).join(', ') + ' og ' + l.at(-1) : l[0] || '';
export default {
  musikk: false,
  spor: S => ({ topp: '<h2 class="rop">Trykk i takt med tromma!</h2>', ned: `<div class="tavler">${tavle(0, S)}${tavle(1, S)}</div>` }),
  ramme(m, S, hj) {
    const o = hj.minne, l = hj.lyd, u = m.t - m.f, s = slag(m.d), rop = hj.q('.rop'), si = t => { if (rop && rop.textContent !== t) { rop.textContent = t; rop.classList.remove('hopp'); void rop.offsetWidth; if (t.length < 9) rop.classList.add('hopp'); } };
    if (o.d !== m.d) { o.d = m.d; o.n = 0; while (s[o.n] < u - 40) o.n++; o.sang ??= 0; }
    while (m.w === null && o.n < s.length && s[o.n] < u + 170) { // slagene legges i kø litt på forhånd, så de treffer nøyaktig
      const t = Math.max(0, s[o.n] - u) / 1000, len = ((s[o.n + 1] ?? s[o.n] + 440) - s[o.n]) / 1000;
      if (o.n < INN) { l.klokke(o.n === INN - 1 ? 91 : 86, t, .12, .22, 'triangle'); dramm(l, t, .4); }
      else { dramm(l, t, .75); l.stoy({ t: t + len / 2, l: .05, f: 7000, v: .09, q: 2 }); const n = SANG[o.sang++ % SANG.length]; n.forEach((x, i) => x && (l.klokke(x, t + i * len / 2, .8, .13), i || l.klokke(x - 24, t, .4, .08, 'triangle'))); }
      o.n++;
    }
    if (m.w === null) { const j = s.findIndex(x => x > u) - 1; si(u < 0 ? (m.d === 2 ? 'Nå gjelder det!' : m.d ? 'Klar for neste drag?' : 'Trykk i takt med tromma!') : j >= 0 && j < INN ? String(INN - j) : j === INN || j === INN + 1 ? 'Dra!' : Math.abs(m.x) > .72 ? `${LAG[m.x > 0 ? 0 : 1]} er på kanten!` : j > 12 ? 'Siste krefter!' : 'Følg tromma!'); }
    for (const g of [0, 1]) { const t = hj.q('.l' + g); if (t) t.querySelectorAll('.sj i').forEach((e, i) => e.classList.toggle('pa', m.s[g] > i)); }
    for (const h of m.h) {
      if (h.t === 'hiv') { const e = hj.q('.l' + h.g); if (e) { e.classList.remove('hiv'); void e.offsetWidth; e.classList.add('hiv'); } l.glid(h.g ? 57 : 52, h.g ? 60 : 55, { l: .22, v: .13, type: 'sawtooth' }); }
      if (h.t === 'tak') { const sk = h.l.find(x => !x[1]); if (sk && !(o.skli > m.t - 700)) { o.skli = m.t; l.glid(80, 66, { l: .13, v: .08 }); } }
      if (h.t === 'slutt') { if (h.w < 0) { si('Ingen dro!'); continue; } si(`${LAG[h.w]} vant draget!`); l.stoy({ l: .5, f: 600, til: 2600, v: .2 }); l.glid(74, 45, { l: .6, v: .16 }); hj.om(.62, () => { l.splatt(); l.stoy({ l: .9, f: 2600, til: 300, v: .4, type: 'lowpass' }); }); hj.om(.8, () => l.splatt()); hj.om(1.3, () => l.stas(m.s[h.w] * 3)); }
    }
  },
  tegn2d(c, W, H, m, S, hj, dt) {
    const o = hj.minne, lag = S.spor.lek.lag, L = [0, 1].map(g => S.spillere.filter(p => lag[p.pid] === g)), fas = S.fase === 'fasit', w = fas ? S.fasit.vinner : m?.w ?? null, slutt = fas || (m && m.w !== null);
    if (m && o.mt !== m.t) { o.tn = Math.abs(m.t - (o.tn || 0)) > 260 ? m.t : o.tn + (m.t - o.tn) * .2; o.mt = m.t; for (const h of m.h) { if (h.t === 'tak') for (const [p, q] of h.l) (o.sp ||= {})[p] = q ? 1 : -1; if (h.t === 'slutt') o.st = 0; } } o.tn = (o.tn || 0) + dt * 1000; o.st = (o.st || 0) + dt; o.x = (o.x || 0) + ((m && !fas ? m.x : 0) - (o.x || 0)) * Math.min(1, dt * 9);
    const y = H * .64, per = Math.max(...L.map(l => l.length)), rad = per > 6 ? 2 : 1, n = Math.ceil(per / rad), str = Math.min(H * .3 / (rad > 1 ? 1.25 : 1), W * .3 / (n * .92 + .8)), kast = W * .06, xm = W / 2 + o.x * kast, hull = W * .075, e = klem(o.st / .7);
    const him = c.createLinearGradient(0, 0, 0, H); him.addColorStop(0, '#101848'); him.addColorStop(.6, '#33459a'); c.fillStyle = him; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; for (let i = 0; i < 50; i++) c.fillRect((i * i * 53.7 + i * 131 + o.tn * .012 * (1 + i % 3)) % W, (i * i * 37.3 + o.tn * .03 * (1 + i % 3)) % (H * .8), 3, 3); c.fillStyle = '#5b70b8'; for (const [x, r] of [[.12, .5], [.42, .42], [.8, .55]]) { c.beginPath(); c.ellipse(W * x, H * .86, W * .3, H * r, 0, 0, 7); c.fill(); } for (let i = 0; i < 13; i++) { const x = W * (.02 + i * .08), h = H * (.3 + .1 * Math.sin(i * 2.3)), b = y + str * .42; if (Math.abs(x - W / 2) < W * .09) continue; for (let q = 0; q < 3; q++) { c.fillStyle = ['#164b3f', '#1b5a49', '#226b55'][q]; c.beginPath(); c.moveTo(x, b - h + q * h * .22); c.lineTo(x - h * (.17 + q * .07), b - h + h * (.46 + q * .24)); c.lineTo(x + h * (.17 + q * .07), b - h + h * (.46 + q * .24)); c.fill(); } }
    c.fillStyle = '#e8f1ff'; c.fillRect(0, y + str * .42, W, H); for (const g of [0, 1]) { c.fillStyle = FARGE[g] + '2e'; c.fillRect(g ? W / 2 : 0, y + str * .42, W / 2, H); }
    c.fillStyle = '#8fd0ff'; c.beginPath(); c.ellipse(W / 2, y + str * .62, hull * 1.12, str * .3, 0, 0, 7); c.fill(); c.fillStyle = '#17539c'; c.beginPath(); c.ellipse(W / 2, y + str * .65, hull, str * .24, 0, 0, 7); c.fill();
    // Tromma med ringen som treffer på slaget
    const ty = H * .24, tr = H * .12, u = m ? o.tn - m.f : -1, [j, f] = m ? mot(m.d, u) : [0, 0], sl = slag(m?.d || 0), p = !slutt && u >= 0 && j <= sl.length ? klem(1 - (u - sl[j - 1]) / 180) : 0; c.fillStyle = '#d11f38'; c.beginPath(); c.arc(W / 2, ty, tr * (1.1 + p * .12), 0, 7); c.fill(); c.fillStyle = '#fff1d6'; c.beginPath(); c.arc(W / 2, ty, tr * (.92 + p * .12), 0, 7); c.fill(); if (!slutt && j < sl.length && f >= 0) { c.strokeStyle = `rgba(255,201,40,${.2 + .8 * f})`; c.lineWidth = H * .016; c.beginPath(); c.arc(W / 2, ty, tr * (1.1 + (1 - f) * 1), 0, 7); c.stroke(); }
    // Tauet og folkene
    const X = g => (g ? 1 : -1), forst = hull + kast + str * .62, slakk = slutt ? str * .35 : 0; for (const [b, fa] of [[str * .15, '#8a5426'], [str * .1, '#f3d59a']]) { c.strokeStyle = fa; c.lineWidth = b; c.lineCap = 'round'; c.beginPath(); c.moveTo(xm - forst - n * str * .92, y + str * .2 + slakk * .4); c.lineTo(xm - forst, y + slakk * .5); c.quadraticCurveTo(xm, y + str * .1 + slakk, xm + forst, y + slakk * .5); c.lineTo(xm + forst + n * str * .92, y + str * .2 + slakk * .4); c.stroke(); }
    c.font = `800 ${Math.max(12, Math.min(22, str * .22))}px Figtree,sans-serif`; c.textAlign = 'center';
    L.forEach((l, g) => l.forEach((q, i) => { const r = i % rad, k = Math.floor(i / rad), v = (o.sp ||= {})[q.pid] || 0; o.sp[q.pid] = v * Math.exp(-dt * 5); let x = xm + X(g) * (forst + k * str * .92 + r * str * .46 + Math.max(0, v) * str * .12), yy = y - str * .1 - r * str * .6, a = X(g) * (.24 + Math.abs(v) * .22), a2 = 1; if (slutt && w >= 0 && w !== null) { if (g !== w) { const i4 = i < 4; x += ((i4 ? W / 2 + (i - Math.min(3, l.length - 1) / 2) * str * .5 : W / 2 + X(g) * (hull * 1.4 + (i - 4) * str * .5)) - x) * e; yy += (i4 ? str * .55 : str * .2) * e - Math.sin(e * 3.14) * str * .8; a = -X(g) * e * .5; a2 = i4 ? 1 - .25 * e : 1; } else { yy -= Math.abs(Math.sin(o.tn / 160 + i)) * str * .25; a = 0; } }
      c.save(); c.translate(x, yy); c.rotate(a); c.globalAlpha = a2; c.drawImage(hj.ikon(q.fig), -str / 2, -str / 2, str, str); c.lineWidth = str * .06; c.strokeStyle = FARGE[g]; c.beginPath(); c.arc(0, 0, str * .5, 0, 7); c.stroke(); c.restore(); if (per < 7 && !(slutt && g !== w && w >= 0)) { c.fillStyle = '#1c1430'; c.fillText(q.navn, x, y + str * (.72 + .24 * (k % 2))); } }));
    c.fillStyle = '#e8213c'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(xm, y + str * .06 + slakk * .7); c.lineTo(xm + s * str * .36, y - str * .14 + slakk * .7); c.lineTo(xm + s * str * .36, y + str * .26 + slakk * .7); c.fill(); } c.fillStyle = '#ffc22e'; c.beginPath(); c.arc(xm, y + str * .3 + slakk * .7, str * .15, 0, 7); c.fill();
  },
  fasit(S, hj) { const f = S.fasit, v = f.vinner, b = hj.spiller(f.best); return { topp: `<h2>${v < 0 ? 'Uavgjort! Tauet rørte seg ikke.' : f.s[0] === f.s[1] ? `${LAG[v]} var best i takten og vinner!` : `${LAG[v]} vant ${Math.max(...f.s)}–${Math.min(...f.s)}!`}</h2>`, ned: `${b && f.pr[f.best] ? `<div class="pille">Best i takten: ${hj.esc(b.navn)} med ${f.pr[f.best]} prosent</div>` : ''}${hj.tre && S.spillere.length < 9 ? '' : hj.lapper(hj.beste().slice(0, 4))}` }; },
};
