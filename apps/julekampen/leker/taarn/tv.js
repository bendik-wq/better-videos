import { sving } from './server.js';
import { plate, FARGE } from './plate2d.js';
const et = n => n === 1 ? '1 etasje' : `${n} etasjer`;
export default {
  spor: () => ({ topp: '<h2 id="taarntekst">Slipp plata midt på tårnet!</h2>' }),
  ramme(m, S, hj) {
    const M = hj.minne, e = hj.q('#taarntekst'), L = Object.entries(m.sp), topp = Math.max(0, ...L.map(([, a]) => a[0])), forst = L.filter(([, a]) => a[0] === topp).map(([p]) => p), igjen = 38000 - m.t; // samme lengde som tid i server.js
    M.taarn ||= {}; if (!forst.includes(M.leder)) { if (topp > 3 && M.leder && m.t > (M.byttet || 0) + 2500) { M.byttet = m.t; hj.lyd.lur(); } M.leder = forst[0]; }
    const l = hj.spiller(M.leder), tekst = m.t < 2300 ? 'Gjør dere klare …' : topp < 3 ? 'Slipp plata midt på tårnet!' : igjen < 8000 ? (forst.length > 1 ? "Sluttspurt! Dødt løp i toppen" : `Sluttspurt! ${l?.navn} leder`) : forst.length > 1 ? `Dødt løp på ${et(topp)}` : `${l?.navn} leder med ${et(topp)}`;
    if (e && e.textContent !== tekst) e.textContent = tekst;
    // Lyd: høyst noen få i sekundet, og de fineste treffene går foran
    const per = m.h.filter(h => h.t === 'per').sort((a, b) => b.c - a.c)[0], bom = m.h.some(h => h.t === 'bom'), ok = m.h.find(h => h.t === 'ok'), S_ = hj.lyd;
    if (bom && m.t > (M.lb || 0)) { M.lb = m.t + 500; S_.glid(66, 38, { l: .5, v: .16, type: 'triangle' }); S_.stoy({ t: .45, l: .3, f: 700, til: 160, v: .3, type: 'lowpass' }); }
    if (per && (m.t > (M.lp || 0) || per.c > 3 && m.t > (M.lp || 0) - 150)) { M.lp = m.t + 260; const n = [72, 74, 76, 79, 81, 84, 86, 88, 91][Math.min(8, per.c - 1)]; S_.klokke(n, .1, .7, .15); if (per.c > 2) S_.klokke(n + 7, .16, .7, .09); S_.glid(50, 40, { t: .08, l: .1, v: .2, type: 'sine' }); }
    else if (ok && m.t > (M.lo || 0)) { M.lo = m.t + 200; S_.glid(47, 34, { t: .1, l: .12, v: .22, type: 'sine' }); S_.stoy({ t: .1, l: .09, f: 2600, til: 900, v: .15, q: 2 }); }
    for (const h of m.h) if (!hj.tre) { const q = M.taarn[h.p]; if (!q) continue; q.glo = h.t === 'per' ? .8 : 0; q.ord = h.t === 'per' ? (h.c > 2 ? `${h.c} på rad!` : 'Perfekt!') : h.t === 'bom' ? 'Bom!' : ''; q.ordT = m.t; if (h.t !== 'bom') { while (q.r.length > h.h * 3) q.r.length -= 3; q.r.push(h.x, h.w, h.t === 'per' ? 1 : 0); } else { q.r.length = h.h * 3 + 3; q.r[h.h * 3] = h.x; q.r[h.h * 3 + 1] = h.w; } }
    for (const [p] of L) M.taarn[p] ||= { r: [0, 100, 0], glo: 0 }; if (m.hel) (M.taarn[m.hel[0]] ||= { glo: 0 }).r = m.hel[1];
  },
  tegn2d(c, W, H, m, S, hj, dt, siden) {
    const M = hj.minne, fasit = S.fase === 'fasit', g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0d1440'); g.addColorStop(1, '#3a4a96'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#ffffff88'; for (let i = 0; i < 50; i++) c.fillRect((i * 191 % 1000) / 1000 * W + Math.sin(performance.now() / 1500 + i) * 9, (performance.now() / (28 + i % 5 * 6) + i * 71) % H, 3, 3);
    const n = S.spillere.length, luft = W / n, w = Math.min(luft * .56, H * .28), bunn = H * .88, F = fasit ? Object.fromEntries(S.fasit.rekke) : null, topp = Math.max(8, ...S.spillere.map(p => fasit ? F[p.pid] || 0 : m?.sp[p.pid]?.[0] || 0)), fig = Math.min(w * .85, H * .16, luft * .8), ledig = bunn - H * .02 - fig * 1.5; M.hh = (M.hh || w * .2) + (Math.min(w * .2, ledig / (topp + 2)) - (M.hh || w * .2)) * Math.min(1, dt * 3); const h = M.hh;
    c.fillStyle = '#eef4ff'; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= 40; x++) c.lineTo(x / 40 * W, bunn + H * .012 + Math.sin(x * .9) * H * .008); c.lineTo(W, H); c.fill(); c.textAlign = 'center';
    S.spillere.forEach((p, i) => {
      const X = (i + .5) * luft, q = M.taarn?.[p.pid], r = fasit ? S.fasit.taarn[p.pid] || Array(F[p.pid] + 1 || 1).fill([0, 100, 0]).flat() : q?.r || [0, 100, 0], k = r.length / 3, f = FARGE[i % 8], sv = !fasit && m?.sp[p.pid];
      c.fillStyle = '#8a481b'; c.beginPath(); c.roundRect(X - w * .58, bunn - h * .5, w * 1.16, h * .9, h * .15); c.fill(); c.fillStyle = '#fff6ee'; c.fillRect(X - w * .58, bunn - h * .55, w * 1.16, h * .22);
      const by = bunn - h * .5; for (let j = 1; j < k; j++) { const x = r[j * 3] / 100, b = r[j * 3 + 1] / 100; plate(c, X + (x - .5) * w, by - (j - 1) * h, w, h, -b / 2, b / 2, i * 3 + j, f, q && j === k - 1 && !fasit ? q.glo : 0); }
      if (q) q.glo *= Math.exp(-dt * 3); let fx = X + r[k * 3 - 3] / 100 * w, fy = by - (k - 1) * h; const t = (m?.t || 0) + siden * 1000, b = r[k * 3 - 2] / 100;
      if (sv && t >= sv[2]) { const maks = (luft - w * .3) / 2, x = Math.max(-maks, Math.min(maks, sving(t - sv[2], sv[0], sv[1]) * w)); plate(c, X + x - w / 2, fy - h * .35, w, h, -b / 2, b / 2, i * 3 + k, f); fx = X + x; fy -= h * 1.35; }
      c.drawImage(hj.ikon(p.fig), fx - fig / 2, fy - fig, fig, fig);
      if (q?.ord && t - q.ordT < 800 && !fasit) { c.font = `400 ${Math.max(13, Math.min(34, luft * .2))}px 'Titan One',sans-serif`; c.lineWidth = 6; c.strokeStyle = '#10143c'; c.strokeText(q.ord, X, Math.min(bunn - h * 1.2, by - (k - 2) * h + h * 2)); c.fillStyle = q.ord === 'Bom!' ? '#fff' : '#ffc928'; c.fillText(q.ord, X, Math.min(bunn - h * 1.2, by - (k - 2) * h + h * 2)); }
      const s = Math.max(9, Math.min(H * .05, luft * .19)); c.font = `800 ${s}px Figtree,sans-serif`; c.fillStyle = '#1c1430'; let navn = p.navn; while (navn.length > 3 && c.measureText(navn).width > luft * .96 * (n > 12 ? 1.9 : 1)) navn = navn.slice(0, -2) + '…'; c.fillText(navn, X, bunn + H * .075 + (n > 12 && i % 2 ? s * 1.05 : 0));
      if (n <= 12) { c.font = `400 ${s * 1.35}px 'Titan One',sans-serif`; c.fillStyle = '#ffc928'; c.lineWidth = 5; c.strokeStyle = '#10143c'; c.strokeText(k - 1, X, bunn + H * .012); c.fillText(k - 1, X, bunn + H * .012); }
    });
  },
  fasit(S, hj) {
    const r = S.fasit.rekke, [v, h] = r[0] || [], p = hj.spiller(v), like = r.filter(x => x[1] === h).length, H = Object.fromEntries(r);
    return { topp: `<h2>${!h ? 'Ingen fikk bygd noe som helst!' : `${hj.esc(p?.navn)} bygde høyest: ${et(h)}!${like > 1 ? ' Flest perfekte slipp avgjorde.' : ''}`}</h2>`, ned: hj.lapper(hj.beste().slice(0, 4), p => et(H[p.pid] ?? 0)) };
  },
};
