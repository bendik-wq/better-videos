// Teksten, lydene og 2D-utgaven av auksjonen.
import { nb, ROP } from './server.js';
const rad = (...d) => `<div class="auksjon-rad">${d.join('')}</div>`, PAPIR = ['#18a565', '#e23a55', '#8a45e0'];
const klubbe = (l, hardt) => { l.stoy({ l: .12, f: 1400, til: 200, v: hardt ? .7 : .4, type: 'lowpass' }); l.glid(hardt ? 50 : 55, 34, { l: .16, v: hardt ? .5 : .3, type: 'sine' }); };
export default {
  musikk: 'kasino',
  spor: S => ({ topp: rad(`<h2 id="aord">${S.spor.lek.stor ? 'Den store pakka! Gull eller kull?' : 'Hva skjuler seg i pakka?'}</h2>`, `<div class="pille" id="amed">Verdt fra <b>${nb(S.spor.lek.lav)}</b> til <b>${nb(S.spor.lek.hoy)}</b></div>`) }),
  forhand: S => { const v = S.spillere.find(p => p.pid === S.fasit.vinner); return { topp: rad(`<h2>${v ? 'Gull eller kull …?' : 'Hva gikk dere glipp av …?'}</h2>`) }; },
  ramme(m, S, hj) {
    const o = hj.q('#aord'), n = hj.q('#amed'), M = hj.minne, l = hj.lyd, med = Object.values(m.sp).filter(x => x[0] === 1).length, sett = (e, t, k = '') => { if (e && (e.dataset.t !== t + k)) { e.dataset.t = t + k; e.textContent = t; e.className = (e.id === 'amed' ? 'pille ' : '') + k; } };
    if (m.f === 0 && m.start < 3500) sett(o, 'Hold inne på mobilen for å by!');
    if (m.f === 1) { sett(o, m.apen ? 'Hold inne nå!' : med === 2 ? 'Bare to igjen!' : 'Hvem holder lengst?'); sett(n, `${med} er med`); const s = Math.floor(m.pris / 50); if (s > (M.s || 0)) { M.s = s; l.klokke(62 + s, 0, .16, .12, 'triangle'); if (s % 2 === 0) l.glid(40, 30, { l: .1, v: .22, type: 'sine' }); } }
    if (m.f === 2) { const v = m.vinner && hj.spiller(m.vinner); if (!v) { sett(o, 'Ingen ville ha den!'); sett(n, 'Da åpner vi den selv'); } else { sett(o, ['Går det mot salg?', 'Første …', 'Andre …', 'Solgt!'][m.slag], m.slag === 3 ? 'slag solgt' : m.slag ? 'slag' : ''); sett(n, m.slag === 3 ? `${v.navn} betaler ${nb(m.pris)}` : `${v.navn} har budet på ${nb(m.pris)}`, 'navn'); } }
    for (const h of m.h) {
      const p = h.p && hj.spiller(h.p);
      if (h.t === 'ned') h.i ? l.tikk() : l.klokke(84, 0, .8, .25);
      if (h.t === 'ut') { l.glid(66, 52, { l: .4, v: .12, type: 'triangle' }); l.stoy({ l: .4, f: 1500, til: 400, v: .1, q: 1 }); if (p && !hj.tre && S.spillere.length <= 12) hj.stas(`${hj.figur(p.fig)}<span>${hj.esc(p.navn)}<b>ga seg på ${nb(h.v)}</b></span>`, 'brutt'); }
      if (h.t === 'slag') { klubbe(l, h.i === 3); if (h.i === 3) l.gull(); }
      if (h.t === 'lodd') { l.runde(); hj.stas(`<span>${h.n} slapp til slutt samtidig<b>Loddet avgjør!</b></span>`, 'gave'); }
      if (h.t === 'rop') l.glid(60 + h.i * 4, 66 + h.i * 3, { l: .14, v: .1, type: 'square' });
      if (h.t === 'rop' && !hj.tre && p) (M.rop ||= {})[h.p] = [h.i, performance.now()];
    }
  },
  tegn2d(c, W, H, m, S, hj, dt) {
    const F = S.fase === 'fasit' ? S.fasit : null, M = hj.minne, t = performance.now() / 1000, x0 = W / 2, y0 = H * .37, R = H * .31, pr = F ? F.pris : m.pris, L = S.spor.lek; if (F) M.f0 ||= t; const inn = F ? t - M.f0 : 0, apen = F && inn > 2.6;
    const skrift = (s, x, y, h, f = '#fff', maks = 1e4) => { c.font = `400 ${h}px 'Titan One',sans-serif`; c.fillStyle = f; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y, maks); }, rute = (x, y, b, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, b, h, r); c.fill(); };
    c.fillStyle = '#141b45'; c.fillRect(0, 0, W, H); for (let i = 0; i < 24; i++) { c.fillStyle = i % 2 ? '#2d3c96' : '#1f2a70'; c.beginPath(); c.moveTo(x0, y0); c.arc(x0, y0, R, i / 24 * 6.2832, (i + 1) / 24 * 6.2832); c.fill(); }
    c.lineWidth = R * .13; c.strokeStyle = '#a5122a'; c.beginPath(); c.arc(x0, y0, R, 0, 7); c.stroke(); for (let i = 0; i < 48; i++) { const a = i / 48 * 6.2832, pa = F || m.f === 0 ? (i + Math.floor(t * 6)) % 4 < 2 : i < pr / L.tak * 48; c.fillStyle = pa ? '#ffd257' : '#5b2430'; c.beginPath(); c.arc(x0 + Math.sin(a) * R, y0 - Math.cos(a) * R, R * .042, 0, 7); c.fill(); }
    // Pakka
    const b = R * (L.stor ? 1.12 : .94), uro = F && !apen ? inn / 2.6 : 0, px = x0 + Math.sin(t * 40) * uro * b * .04, bunn = y0 + R * .74, h = b * .72; rute(x0 - R * 1.02, bunn, R * 2.04, R * .16, R * .05, '#ffc93c'); rute(x0 - R * .9, bunn + R * .16, R * 1.8, R * .2, R * .04, '#a5122a');
    if (apen) { const g = c.createLinearGradient(0, bunn - h, 0, bunn - h * 3); const kull = F.v < 0; g.addColorStop(0, kull ? '#00000088' : '#ffd257bb'); g.addColorStop(1, '#ffd25700'); c.fillStyle = g; c.beginPath(); c.moveTo(x0 - b * .45, bunn - h); c.lineTo(x0 - b, bunn - h * 3); c.lineTo(x0 + b, bunn - h * 3); c.lineTo(x0 + b * .45, bunn - h); c.fill(); for (let i = 0; i < 9; i++) { c.fillStyle = kull ? ['#19151f', '#3a3346', '#ff5a14'][i % 3] : F.v >= 400 ? ['#ffc93c', '#fff2c0', '#e09a1c'][i % 3] : ['#e23a55', '#fff2dc', '#1c8f62'][i % 3]; c.beginPath(); c.arc(x0 + ((i % 5) - 2) * b * .17, bunn - h - (i > 4 ? b * .14 : 0), b * .12, 0, 7); c.fill(); } }
    const f = PAPIR[(S.q - 1) % 3] || PAPIR[0]; rute(px - b / 2, bunn - h, b, h, b * .05, f); rute(px - b * .08, bunn - h, b * .16, h, 0, '#ffc93c'); if (!apen) { rute(px - b * .55, bunn - h - b * .17 - uro * Math.abs(Math.sin(t * 30)) * b * .06, b * 1.1, b * .2, b * .04, f); rute(px - b * .09, bunn - h - b * .17, b * .18, b * .2, 0, '#ffc93c'); c.strokeStyle = '#ffc93c'; c.lineWidth = b * .06; for (const s of [-1, 1]) { c.beginPath(); c.ellipse(px + s * b * .15, bunn - h - b * .25, b * .14, b * .08, s * -.4, 0, 7); c.stroke(); } }
    // Prisen til høyre, verdien til venstre når den er kjent
    const tb = Math.min(W * .27, x0 - R - W * .05), kort = (x, over, tall, farge) => { rute(x, y0 - H * .15, tb, H * .3, H * .03, '#0c1238'); c.strokeStyle = '#ffc93c'; c.lineWidth = H * .008; c.stroke(); skrift(over, x + tb / 2, y0 - H * .095, H * .045, '#fff', tb * .9); skrift(tall, x + tb / 2, y0 + H * .035, H * .15, farge, tb * .88); };
    kort(W * .97 - tb, m && !F && m.f === 0 && m.start < 3000 ? 'Starter om' : 'Prisen nå', m && !F && m.f === 0 && m.start < 3000 ? String(Math.ceil(m.start / 1000)) : nb(pr), '#ffc928'); kort(W * .03, 'Verdien', apen ? nb(F.v) : '?', apen && F.v < 0 ? '#ff7a6a' : '#7df0a8');
    // Budgiverne
    const n = S.spillere.length, per = n > 24 ? 20 : n > 12 ? 12 : n, dx = W / (per + .4), s = Math.min(dx * .82, H * (n > 12 ? .085 : .19));
    S.spillere.forEach((p, i) => { const q = F ? (p.pid === F.vinner ? [1] : p.pid in F.ute ? [2, F.ute[p.pid]] : [0]) : m.sp[p.pid] || [0], r = i / per | 0, ant = Math.min(per, n - r * per), x = x0 + (i % per - (ant - 1) / 2) * dx, Y = H * (n > 12 ? .75 + r * .15  : .84), v = M['v' + p.pid] = (M['v' + p.pid] ?? 0) + ((q[0] === 1 ? 1 : q[0] === 2 ? -1 : 0) - (M['v' + p.pid] ?? 0)) * Math.min(1, dt * 9), y = Y - v * s * .12;
      if (v > .05) { c.strokeStyle = '#8a4f2a'; c.lineWidth = s * .07; c.beginPath(); c.moveTo(x + s * .42, y + s * .2); c.lineTo(x + s * .5, y - s * .5 * v); c.stroke(); c.fillStyle = '#fff2dc'; c.beginPath(); c.arc(x + s * .5, y - s * .55 * v, s * .24, 0, 7); c.fill(); c.fillStyle = '#c91f35'; c.beginPath(); c.arc(x + s * .5, y - s * .55 * v, s * .18, 0, 7); c.fill(); }
      c.globalAlpha = q[0] === 2 ? .5 : 1; c.drawImage(hj.ikon(p.fig), x - s / 2, y - s / 2, s, s); c.globalAlpha = 1; c.textBaseline = 'middle'; c.textAlign = 'center'; c.font = `800 ${Math.max(12, s * .25)}px Figtree,sans-serif`; c.fillStyle = q[0] === 1 ? '#ffc928' : '#fff'; c.fillText(apen && p.pluss ? (p.pluss > 0 ? '+' : '') + nb(p.pluss) : q[0] === 2 ? `Ga seg: ${nb(q[1])}` : p.navn, x, Y + s * .63, dx * .95);
      const ro = M.rop?.[p.pid]; if (ro && t * 1000 - ro[1] < 1500 && !F) { rute(x - s * .8, y - s * .95, s * 1.6, s * .34, s * .12, '#ffc928'); c.fillStyle = '#1c1430'; c.fillText(ROP[ro[0]], x, y - s * .78, s * 1.5); } });
  },
  fasit(S, hj) {
    const F = S.fasit, v = F.vinner && hj.spiller(F.vinner), kull = F.v < 0, hva = kull ? 'kull' : F.v >= 400 ? 'en skatt' : 'et par votter';
    if (kull) hj.lyd.kull(); else if (F.v >= 400) hj.lyd.gull();
    const h = !v ? (kull ? 'Bare kull! Lurt at ingen bød.' : F.v >= 400 ? 'Dere gikk glipp av en skatt!' : 'Bare et par votter. Ingen skade skjedd.') : kull ? `${hj.esc(v.navn)} kjøpte kull!` : F.netto > 0 ? `${hj.esc(v.navn)} fikk ${hva} og gikk i pluss!` : F.netto < 0 ? `${hj.esc(v.navn)} fikk ${hva}, men betalte for mye!` : `${hj.esc(v.navn)} fikk ${hva} og gikk i null.`;
    return { topp: rad(`<h2>${h}</h2>`), ned: rad(`<div class="pille">${v ? `Betalte <b>${nb(F.pris)}</b>, ` : ''}verdt <b>${nb(F.v)}</b></div>`, F.nese.length ? `<div class="pille">God nese! <b>+150</b> ekstra til ${F.nese.length === 1 ? hj.esc(hj.spiller(F.nese[0])?.navn || 'en') : `${F.nese.length} som ga seg i tide`}</div>` : '') };
  },
};
