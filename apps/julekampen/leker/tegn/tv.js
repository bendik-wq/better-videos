// Teksten, lydene og 2D-utgaven av Snøtegneren.
import { Maler, BX, BY, FARGER } from './strek.js';
const maske = (m, esc) => m.split(' ').map(o => `<span>${[...o].map(c => c === '_' ? '<i></i>' : `<i class="b">${esc(c)}</i>`).join('')}</span>`).join('');
const FAST = S => S.fase === 'fasit';
function linje(m, S, hj) {
  const p = m && hj.spiller(m.p), navn = hj.esc(p?.navn || 'Tegneren'); if (!m) return ['', ''];
  return m.f === 'velg' ? [`<h2>${navn} velger et ord …</h2>`, ''] : [`<h2 class="maske">${maske(m.mk, hj.esc)}</h2>`, `<div class="pille">${navn} tegner. ${m.r.length ? `<b>${m.r.length} av ${m.n}</b> har sett det` : 'Hva kan det være?'}</div>`];
}
export default {
  musikk: 'rolig',
  spor(S, hj) { const p = hj.spiller(S.spor.lek.tegner); return { topp: `<div class="linje"><h2>${hj.esc(p?.navn || 'Tegneren')} skal tegne!</h2></div>` }; },
  ramme(m, S, hj) {
    const rot = document.querySelector('.lek-tegn'), M = hj.minne, L = hj.lyd; if (!rot) return; rot.classList.toggle('i3d', hj.tre);
    const h = linje(m, S, hj).join(''), e = rot.querySelector('.linje'); if (e && M.html !== h) { M.html = h; e.innerHTML = h; }
    if (!hj.tre) { (M.maler ||= nyMaler()).m.ta(m); }
    M.n = (M.n || 0) + 1; const nye = m.d.reduce((a, d) => a + (d[4].length < 40 ? 1 : 0), 0), id = m.d[0]?.[0] + ':' + m.d[0]?.[3] + m.d[0]?.[4].length; if (nye && id !== M.sid && M.n % 3 === 0) L.stoy({ l: .13, f: 3600 + Math.random() * 2600, til: 2400, v: .055, q: 5 }); M.sid = id;
    for (const x of m.h) {
      const p = x.p && hj.spiller(x.p), kort = (t, k) => p && hj.stas(`${hj.figur(p.fig)}<span>${hj.esc(p.navn)}<b>${t}</b></span>`, k);
      if (x.t === 'rett') { L.stas(x.n - 1); L.stoy({ l: .5, f: 2500, til: 8000, v: .1 }); if (x.n === 1 && hj.tre) kort('så det først!', 'gave'); }
      if (x.t === 'nesten') { if ((M.nest || 0) < m.t) { M.nest = m.t + 700; L.klokke(71, 0, .25, .14, 'triangle'); L.klokke(76, .09, .3, .14, 'triangle'); } }
      if (x.t === 'feil' && (M.feil || 0) < m.t) { M.feil = m.t + 450; L.glid(58, 52, { l: .12, v: .1, type: 'sine' }); }
      if (x.t === 'hint') { L.klokke(88, 0, .7, .16); L.klokke(95, .1, .8, .12); }
      if (x.t === 'start') { L.glid(60, 79, { l: .3, v: .12 }); L.klokke(84, .25, .8, .16); }
      if (x.t === 'visk') L.stoy({ l: .45, f: 900, til: 3800, v: .22, q: 1.5 });
      if (x.t === 'bytte') { L.lur(); kort('får blyanten!', 'rekke'); }
      if (x.t === 'jubel' && (M.jub || 0) < m.t) { M.jub = m.t + 500; L.klokke(79 + Math.random() * 9, 0, .4, .08); }
      if (!hj.tre && ['feil', 'nesten', 'rett', 'jubel'].includes(x.t)) (M.bobler = (M.bobler || []).filter(b => b.p !== x.p)).push({ p: x.p, x: x.t === 'feil' ? x.x : x.t === 'nesten' ? 'Nesten!' : x.t === 'rett' ? 'Ja!' : '', k: x.t, u: 0 });
    }
  },
  tegn2d(c, W, H, m, S, hj, dt) {
    const M = hj.minne, fasit = FAST(S), T = M.maler ||= nyMaler(); if (fasit && !M.hel) { M.hel = true; if (S.fasit.d.length) T.m.alt(S.fasit.d); M.alt = true; }
    const fw = Math.min(W * .64, (H - 26) * BX / BY), fh = fw * BY / BX, x0 = (W - fw) / 2, y0 = (H - fh) / 2, pr = Math.min(2, devicePixelRatio);
    const w = Math.round(fw * pr); if (T.l.width !== w) { T.l.width = w; T.l.height = Math.round(fh * pr); T.m.nullstilt = true; }
    T.steg(dt, M.alt); M.alt = false;
    const him = c.createLinearGradient(0, 0, 0, H); him.addColorStop(0, '#0b1238'); him.addColorStop(1, '#24407c'); c.fillStyle = him; c.fillRect(0, 0, W, H); c.fillStyle = '#e8f1ff'; c.beginPath(); c.ellipse(W / 2, H + H * .12, W * .75, H * .3, 0, 0, 7); c.fill();
    c.fillStyle = '#6d351d'; c.beginPath(); c.roundRect(x0 - 11, y0 - 11, fw + 22, fh + 22, 16); c.fill(); c.fillStyle = '#ffc93c'; c.fillRect(x0 - 4, y0 - 4, fw + 8, fh + 8);
    const is = c.createRadialGradient(W / 2, y0 + fh * .35, 0, W / 2, y0 + fh * .4, fw * .6); is.addColorStop(0, '#17508f'); is.addColorStop(1, '#0a2450'); c.fillStyle = is; c.fillRect(x0, y0, fw, fh); c.strokeStyle = '#ffffff55'; c.lineWidth = 10; c.strokeRect(x0 + 5, y0 + 5, fw - 10, fh - 10);
    const g = M.glo ||= document.createElement('canvas'); g.width = 64; g.height = 48; const gc = g.getContext('2d'); gc.drawImage(T.l, 0, 0, 64, 48); c.save(); c.beginPath(); c.rect(x0, y0, fw, fh); c.clip(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = .5; c.drawImage(g, x0, y0, fw, fh); c.restore(); c.drawImage(T.l, x0, y0, fw, fh);
    const tg = fasit ? S.fasit.tegner : m.p, rett = fasit ? S.fasit.rekke : m.r;
    if (!fasit && m.f === 'velg') { c.fillStyle = '#ffd02e'; c.font = `400 ${fh * .5}px 'Titan One',sans-serif`; c.textAlign = 'center'; c.fillText('?', W / 2, y0 + fh * .66); }
    else if (!fasit && T.tip) { const s = fh * .16, x = x0 + T.tip.x / BX * fw, y = y0 + T.tip.y / BY * fh; c.save(); c.translate(x, y); c.rotate(.6 + Math.sin(performance.now() / 90) * (T.stille ? 0 : .05)); c.fillStyle = FARGER[T.tip.f]; c.beginPath(); c.moveTo(0, 0); c.lineTo(-s * .14, -s * .34); c.lineTo(s * .14, -s * .34); c.fill(); for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#fff' : '#e02038'; c.fillRect(-s * .14, -s * (.34 + (i + 1) * .16), s * .28, s * .17); } c.restore(); }
    // Tegneren øverst til høyre, gjetterne på begge sider av isen
    const p = hj.spiller(tg), side = x0 - 30, fs = Math.min(side * .5, H * .36), hoyre = W - side / 2 - 8; if (p) { c.drawImage(hj.ikon(p.fig), hoyre - fs / 2, 14, fs, fs); }
    const rad = S.spillere.filter(q => q.pid !== tg), X = {}, halv = Math.ceil(rad.length / 2), grupper = [[rad.slice(0, halv), side / 2 + 8, 34, H - 44], [rad.slice(halv), hoyre, 14 + fs + 24, H - fs - 48]];
    for (const [l, mx, y1, hh] of grupper) { if (!l.length) continue; let kol = 1; while (kol < 6 && Math.ceil(l.length / kol) * Math.min(side / kol, 110) * 1.15 > hh) kol++; const rk = Math.ceil(l.length / kol), cb = Math.min(side / kol, 150), ch = Math.min(hh / rk, 130), st = Math.min(cb * .8, ch * .72);
      l.forEach((q, i) => { const r = Math.floor(i / kol), m = Math.min(kol, l.length - r * kol), ok = rett.includes(q.pid), x = mx + (i % kol - (m - 1) / 2) * cb, y = y1 + (r + .5) * ch + (hh - rk * ch) / 2 - (ok ? Math.abs(Math.sin(performance.now() / 160 + i)) * st * .12 : 0); X[q.pid] = [x, y - st / 2]; if (ok) { c.fillStyle = '#ffc928'; c.beginPath(); c.arc(x, y, st * .57, 0, 7); c.fill(); } c.drawImage(hj.ikon(q.fig), x - st / 2, y - st / 2, st, st); }); }
    M.bobler = fasit ? [] : (M.bobler || []).filter(q => (q.u += dt) < 2 && q.x).slice(-6); c.textAlign = 'center';
    for (const q of M.bobler) { const [x, y] = X[q.p] || [W / 2, H]; c.font = '800 19px Figtree,sans-serif'; const w = c.measureText(q.x).width + 26, bx = Math.max(6, Math.min(W - w - 6, x - w / 2)), by = Math.max(4, y - 28 - q.u * 5); c.fillStyle = q.k === 'feil' ? '#fff' : '#ffc928'; c.beginPath(); c.roundRect(bx, by, w, 32, 16); c.fill(); c.fillStyle = '#1c1430'; c.fillText(q.x, bx + w / 2, by + 23); }
  },
  fasit(S, hj) {
    const F = S.fasit, p = hj.spiller(F.tegner), n = F.rekke.length; setTimeout(() => document.querySelector('.lek-tegn')?.classList.toggle('i3d', hj.tre));
    return { topp: `<div class="linje slutt"><h2>${F.ord ? `${hj.esc(F.ord)}!` : 'Isen ble stående tom!'}</h2><div class="pille">${!F.begynt ? 'Ingen fikk tegnet noe denne gangen' : n === F.n ? `Alle skjønte hva ${hj.esc(p?.navn || 'tegneren')} tegnet` : n ? `${n} av ${F.n} skjønte tegningen til ${hj.esc(p?.navn || 'tegneren')}` : 'Ingen skjønte det. Moderne kunst!'}</div></div>`, ned: hj.lapper(hj.beste().slice(0, 4)) };
  },
};
function nyMaler() { const l = document.createElement('canvas'); l.width = 640; l.height = 480; return new Maler(l); }
