// Teksten, lydene og 2D-utgaven av Hundre nisser svarte.
import { lagene, tone } from './lag.js';
import { lukket, aapen, maaler, paerer, lagkort, tekst, boks } from './flate.js';
const GANG = ['', 'Alt teller dobbelt!', 'Alt teller tredobbelt!'], sum = l => l.reduce((a, b) => a + b, 0), over = (hj, t) => `<h2 style="--n:${Math.max(18, t.length)}">${hj.esc(t)}</h2>`; // lange overskrifter blir mindre, så de holder seg på én linje
function linje(m, S, hj) {
  const lag = lagene(S), e = hj.esc, L = i => `<b>${e(lag[i]?.navn || '')}</b>`, spm = over(hj, m.s), pille = t => `<div class="pille">${t}</div>`, igjen = m.pl.filter(p => !p).length;
  if (m.f === 'lag') return over(hj, 'Hundre nisser svarte') + pille(lag.map((_, i) => L(i)).join(' mot '));
  if (m.f === 'svar') return spm + pille(igjen < 3 ? `Bare ${igjen} svar igjen. Skynd dere!` : m.v - m.u < 5000 && m.q ? GANG[m.q] : 'Hva svarte nissene? Skriv eller trykk på mobilen');
  if (m.f === 'tyv') return spm + `<div class="pille hran">${L(m.tyv)} kan stjele ${hj.tall(m.pot[m.off])} poeng! Hva mangler?</div>`;
  if (m.f === 'ran') return over(hj, `${lag[m.tyv]?.navn} stjal ${hj.tall(m.stjal)} poeng!`) + pille('Hele potten skifter lag');
  return m.f === 'vis' ? spm + pille('Slik svarte de hundre nissene') : over(hj, 'Da er det avgjort!');
}
export default {
  musikk: 'fort',
  spor: (S, hj) => ({ topp: `<div class="linje">${over(hj, 'Hundre nisser svarte')}<div class="pille">${lagene(S).map(l => `<b>${hj.esc(l.navn)}</b>`).join(' mot ')}</div></div>` }),
  ramme(m, S, hj) {
    const rot = document.querySelector('.lek-hundre'), M = hj.minne, L = hj.lyd; if (!rot) return; rot.classList.toggle('i3d', hj.tre); const h = linje(m, S, hj), e = rot.querySelector('.linje'); if (e && M.html !== h) { M.html = h; e.innerHTML = h; }
    const kan = (n, ms) => (M[n] || 0) < m.t && (M[n] = m.t + ms);
    if (m.f === 'tyv' && kan('hj', m.u < 4000 ? 480 : 850)) L.hjerte?.();
    if (m.f === 'svar' && m.u < 5200 && m.u > 200 && kan('tikk', 950)) L.klokke(84, 0, .09, .12, 'square');
    for (const x of m.h) {
      if (x.t === 'treff') { const g = Math.min(7, 5 - x.i); [0, 4, 7, 12].forEach((d, i) => L.klokke(60 + g + d, i * .085, i === 3 ? .6 : .13, .15, 'sawtooth')); L.stas(5 - x.i); L.mynt?.(5 - x.i); } // et gladere horn jo vanligere svaret er
      if (x.t === 'bom' && kan('bom', 1100)) { L.glid(53, 50, { l: .2, v: .17, type: 'sawtooth' }); L.glid(48, 38, { t: .24, l: .5, v: .19, type: 'sawtooth' }); }
      if (x.t === 'nytt') L.runde(); if (x.t === 'siste') { L.oi?.(); L.gong?.(); } if (x.t === 'apne') { L.dunk?.(); L.klokke(67, .05, .4, .1); }
      if (x.t === 'sjanse') { L.tyv?.(); L.stoy({ l: .8, f: 300, til: 2600, v: .2, q: 1.2 }); } if (x.t === 'ran') { L.smell(); L.mynter?.(); hj.om(.7, () => { L.mynter?.(); L.jubel?.(); }); } if (x.t === 'trygt') { L.buu?.(); hj.om(.6, () => L.applaus?.(2)); }
      if (x.t === 'hei' && kan('hei', m.f === 'tyv' ? 900 : 1500)) (m.f === 'tyv' ? [L.buu, L.latter, L.bjelle, L['dyr-elg']] : [L.bjelle, L.oi])[Math.floor(Math.random() * (m.f === 'tyv' ? 4 : 2))]?.();
      if (!hj.tre && ['bom', 'hei', 'treff'].includes(x.t)) (M.bobler = (M.bobler || []).filter(b => b.p !== x.p)).push({ p: x.p, x: x.t === 'bom' ? x.x : x.t === 'treff' ? 'Ja!' : 'Hei!', bom: x.t === 'bom', u: 0 });
    }
  },
  tegn2d(c, W, H, m, S, hj, dt) {
    const M = hj.minne, F = S.fase === 'fasit' ? S.fasit : null, lag = lagene(S), n = lag.length || 2, pl = F ? F.pl : m.pl, tid = performance.now() / 1000, D = M.d ||= { v: Array.from({ length: 6 }, () => ({ d: 0, u: 1, l: -2 })), pot: 0, s: [] }; M.bobler = (M.bobler || []).filter(b => (b.u += dt) < 1.9).slice(-7);
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#18205c'); g.addColorStop(1, '#3a1630'); c.fillStyle = g; c.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { const x = (i + .5) / 26 * W; c.fillStyle = i % 2 ? '#ffffff08' : '#00000016'; c.fillRect(x - W / 52, 0, W / 26, H); }
    // Tavla i midten, lagene på hver sin side
    const bh = H * .93, bw = Math.min(W * .64, bh * 3.1), x0 = (W - bw) / 2, y0 = H * .045, r = bh * .235, k = bh * .042, cw = (bw - 2 * r - 6 * k) / 2, ch = (bh - 5.2 * k) / 3; c.fillStyle = '#b06a34'; boks(c, x0, y0, bw, bh, k * 1.6); c.fill(); c.fillStyle = '#6b3418'; boks(c, x0 + k * .85, y0 + k * .85, bw - k * 1.7, bh - k * 1.7, k); c.fill();
    c.fillStyle = '#fff'; for (let i = 0; i < 24; i++) { const a = i * 2.399, q = k * (.8 + (a % 1) * .8); c.beginPath(); c.ellipse(x0 + (i + .5) / 24 * bw, y0 + k * .05, q * 1.7, q * .6, 0, 0, 7); c.fill(); } const pb = 40; for (let i = 0; i < pb; i++) { c.fillStyle = (i + Math.floor(tid * 4)) % 2 ? '#ffe08a' : '#8a4a1c'; const u = i / pb * 2; c.beginPath(); c.arc(x0 + (u < 1 ? u : 2 - u) * (bw - k) + k / 2, u < 1 ? y0 + k * .42 : y0 + bh - k * .42, k * .19, 0, 7); c.fill(); }
    D.v.forEach((v, i) => {
      const d = pl?.[i] || 0, l = d ? d[2] : -2; if (l !== v.l) { v.forrige = v.d; v.d = d; v.l = l; v.u = 0; } v.u = Math.min(1, v.u + dt * 2.2); const s = Math.abs(Math.cos(v.u * Math.PI)), vis = v.u < .5 ? v.forrige : v.d, x = x0 + (i < 3 ? 2 * k : bw - 2 * k - cw), y = y0 + k * 1.6 + (i % 3) * (ch + k); c.save(); c.translate(x, y + ch / 2); c.scale(1, Math.max(.02, s)); c.translate(0, -ch / 2);
      if (vis) { const p = hj.spiller(vis[3]); aapen(c, 0, 0, cw, ch, vis, vis[2] >= 0 ? lag[vis[2]].farge : '#6b7396', p ? p.navn + (vis[4] ? ' med nissehjelp' : '') : ''); } else lukket(c, 0, 0, cw, ch, i + 1); c.restore();
    });
    const pot = F ? F.sum[F.v] ?? sum(F.sum) : m.f === 'tyv' ? m.pot[m.off] : m.f === 'ran' ? m.stjal : sum(m.pot), ran = !F && (m.f === 'tyv' || m.f === 'ran'); D.pot += (pot - D.pot) * Math.min(1, dt * 7); const mx = W / 2, my = y0 + bh / 2, puls = ran ? 1 + Math.sin(tid * 9) * .03 : 1;
    maaler(c, mx, my, r * 1.12 * puls, { pott: Math.round(D.pot), ganger: F ? 0 : m.q + 1, ran, over: F ? (F.v < 0 ? 'UAVGJORT' : 'VINNER') : ran ? 'STÅR PÅ SPILL' : 'POTTEN' }); paerer(c, mx, my, r * 1.12 * puls, 24, !F && ['svar', 'tyv'].includes(m.f) ? m.u / m.v : 1);
    const X = {}, sb = x0 - 20, venstre = Math.ceil(n / 2); lag.forEach((l, i) => {
      const f = l.p.map(p => hj.spiller(p)).filter(Boolean), v = i < venstre, ant = v ? venstre : n - venstre, ph = (bh - (ant - 1) * 10) / ant, s = D.s[i] ||= { a: 0, b: 0 }, ma = F ? F.sum[i] : m.sum[i], mb = F ? 0 : m.pot[i], tyv = !F && m.tyv === i && ran, vant = F && F.v === i;
      s.a += (ma - s.a) * Math.min(1, dt * 6); s.b += (mb - s.b) * Math.min(1, dt * 6); const [ix, iy, iw, ih] = lagkort(c, v ? 10 : W - sb - 10, y0 + (v ? i : i - venstre) * (ph + 10), sb, ph, { navn: l.navn, farge: l.farge, sum: Math.round(s.a), pot: Math.round(s.b), lys: vant || (tyv && Math.sin(tid * 9) > 0) });
      let kol = 1, st = 0; for (let q = 1; q <= f.length; q++) { const u = Math.min(iw / q, ih / Math.ceil(f.length / q)); if (u > st + .5) { st = u; kol = q; } } st = Math.min(st, 96); const rad = Math.ceil(f.length / kol), navn = st > 46;
      f.forEach((p, j) => { const rk = Math.floor(j / kol), a = Math.min(kol, f.length - rk * kol), hopp = vant || (tyv && m.f === 'ran') ? Math.abs(Math.sin(tid * 6 + j)) * st * .12 : 0, x = ix + iw / 2 + (j % kol - (a - 1) / 2) * Math.min(iw / kol, st * 1.3), y = iy + ih / 2 + (rk - (rad - 1) / 2) * st - (navn ? st * .1 : 0) - hopp, z = st * (navn ? .76 : .94); X[p.pid] = [x, y - z * .45]; c.drawImage(hj.ikon(p.fig), x - z / 2, y - z / 2, z, z); if (navn) tekst(c, p.navn, x, y + st * .47 + hopp, Math.min(iw / kol, st * 1.3) - 6, Math.min(17, st * .22), { f: 'Figtree,sans-serif', v: 800 }); });
    });
    for (const b of M.bobler) { const [x, y] = X[b.p] || [W / 2, H * .7]; c.font = '800 18px Figtree,sans-serif'; const w = Math.max(c.measureText(b.x).width, b.bom ? 84 : 0) + 24, bx = Math.max(5, Math.min(W - w - 5, x - w / 2)), h = b.bom ? 46 : 30, by = y - h - b.u * 6; c.fillStyle = b.bom ? '#fff' : '#ffc928'; boks(c, bx, by, w, h, 14); c.fill(); tekst(c, b.x, bx + w / 2, by + 15, w - 12, 18, { f: 'Figtree,sans-serif', v: 800, farge: '#1c1430' }); if (b.bom) tekst(c, 'Null nisser!', bx + w / 2, by + 34, w - 10, 15, { farge: '#c2182f' }); }
  },
  fasit(S, hj) {
    const F = S.fasit, l = lagene(S), mest = Math.max(0, ...Object.values(F.funn)), p = Object.keys(F.funn).filter(q => F.funn[q] === mest).map(q => hj.spiller(q)).filter(Boolean).map(q => hj.esc(q.navn)), k = F.kupp.reduce((a, x) => a + x[1], 0); setTimeout(() => document.querySelector('.lek-hundre')?.classList.toggle('i3d', hj.tre));
    return { topp: `<div class="linje slutt">${over(hj, F.v < 0 ? 'Uavgjort mellom lagene!' : `${l[F.v].navn} vant ${F.sum.length === 2 ? `${hj.tall(F.sum[F.v])} mot ${hj.tall(F.sum[1 - F.v])}` : `med ${hj.tall(F.sum[F.v])}`}!`)}<div class="pille">${mest && p.length ? `${p.length > 2 ? 'Flest svar på én spiller' : p.join(' og ') + ' fant flest svar'}: ${mest}${k ? `. ${hj.tall(k)} poeng ble stjålet` : ''}` : 'Ingen nisser ble hørt i kveld'}</div></div>`, ned: hj.lapper(hj.beste().slice(0, 4)) };
  },
};
