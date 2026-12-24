// Teksten, lyden og 2D-utgaven. Rutenettet er det samme i 2D, i 3D og på mobilen.
import { figurTegning } from '../../public/delt.js';
import { kull } from './kull.js';
const KOL = 8, RAD = 5, navn = i => 'ABCDEFGH'[i % KOL] + (1 + Math.floor(i / KOL));
const HINT = ['Horn, røde øyne og bitte liten nisselue', 'Pass deg for svarte katter og sorte sauer', 'Strømmen gikk! Følg lyskasterne'];
const slump = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const latter = lyd => { for (let i = 0; i < 6; i++) lyd.glid(58 - i * 1.5, 50 - i * 1.5, { t: 1.15 + i * .15, l: .13, v: .3, type: 'sawtooth' }); };
export default {
  musikk: 'tenk',
  spor: (S, hj) => ({ topp: `<h2>${kull()}Hvor er Kullnissen?</h2>`, ned: `<div class="flokk${S.spillere.length > 16 ? ' mange' : ''}" style="--b:${Math.min(1.75, 41 / S.spillere.length - .15).toFixed(2)}rem"><span class="pille">${!hj.tre && S.spor.lek.nr > 1 ? 'Kattene er overalt. Se etter hornene' : HINT[S.spor.lek.nr || 0]}</span><div class="leter">${S.spillere.map(p => `<span data-p="${hj.esc(p.pid)}">${hj.figur(p.fig)}<b>Funnet!</b></span>`).join('')}</div></div>` }),
  ramme(m, S, hj) {
    const M = hj.minne; if (!M.apnet) { M.apnet = 1; hj.lyd.stoy({ l: .9, f: 700, til: 3200, v: .12 }); if (hj.tre && S.spor.lek.nr > 1) hj.om(1.7, () => { hj.lyd.glid(60, 34, { l: .7, v: .24, type: 'sawtooth' }); hj.lyd.stoy({ l: .3, f: 1800, til: 300, v: .25 }); }); }
    for (const p of m.f) if (!(M.f ||= {})[p]) { M.f[p] = 1; const e = [...document.querySelectorAll('.lek-finn .leter span')].find(x => x.dataset.p === p); e?.classList.add('fant'); }
    for (const h of m.h) if (h.t === 'funnet') [79, 84, 91].forEach((n, i) => hj.lyd.klokke(n, i * .06, .6, .16));
    if (m.t > 21500 && !M.haster) { M.haster = 1; const e = hj.q('.pille'); if (e && m.f.length < S.spillere.length) { e.textContent = hj.tre ? 'Skynd dere! Se etter sot i lufta' : 'Skynd dere, tida renner ut!'; e.classList.add('haster'); } }
  },
  tegn2d(c, W, H, m, S, hj, dt) {
    const M = hj.minne, fasit = S.fase === 'fasit', rute = fasit ? S.fasit.rute : m?.c, uv = fasit ? S.fasit : m; if (rute == null || !uv) return; const { fro, nr } = S.spor.lek, mx = Math.max(26, W * .035), my = Math.max(22, H * .055), bx = (W - 2 * mx) / KOL, by = (H - my * 1.5) / RAD, X0 = mx, Y0 = my;
    if (!M.kull || M.W !== W || M.H !== H) {
      M.W = W; M.H = H; const lag = svg => { const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(svg); return im; }; M.kull ||= lag(kull('').replace('<svg ', '<svg width="232" height="232" '));
      M.hoder ||= Array.from({ length: 12 }, (_, i) => lag(figurTegning(i).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="232" height="232" ').replace(/<circle cx="50" cy="50" r="58" fill="[^"]*"\/>/, '')));
      const r = slump(fro), rader = 11, s = by * .62, han = { k: 1, x: X0 + (rute % KOL + .36 + .28 * uv.u) * bx, y: Y0 + (Math.floor(rute / KOL) + .5 + .1 * (uv.v - .5)) * by, s: s * .98 }, F = []; M.han = han;
      for (let i = 0; i < rader; i++) { const y = Y0 + (i + .35) * (H - Y0) / rader; for (let x = -s * .2 + r() * s * .5; x < W; x += s * (.72 + r() * .25)) { const o = { x, y: y + (r() - .5) * s * .25, s: s * (.92 + r() * .16), i: r() < [.06, .2, .34][nr] ? 8 : Math.floor(r() * 12), f: r() * 6 }; const dx = Math.abs(o.x - han.x), foran = o.y > han.y; if (foran ? dx < s * .82 && o.y - han.y < s * .8 && !(nr && dx > s * .5) : dx < s * .3 && han.y - o.y < s * .3) continue; F.push(o); } }
      F.push(han); F.sort((a, b) => a.y - b.y); M.F = F; M.farger = ['#c23b52', '#1f7a5c', '#2f6fd6', '#d98a1c', '#8a4bc4', '#e0703a'];
    }
    M.t = (M.t || 0) + dt; if (fasit) M.ft = (M.ft || 0) + dt; const u = fasit ? Math.min(1, Math.max(0, (M.ft - .6) / .8)) : 0, e = u * u * (3 - 2 * u), z = 1 + e * 2.2, han = M.han;
    c.save(); c.beginPath(); c.roundRect(0, 0, W, H, 18); c.clip(); c.fillStyle = '#1b2c66'; c.fillRect(0, 0, W, H); { const fx = Math.min(W - W / 2 / z, Math.max(W / 2 / z, han.x)), fy = Math.min(H - H / 2 / z, Math.max(H / 2 / z, han.y)); c.translate(W / 2 * e, H / 2 * e); c.scale(z, z); c.translate(-fx * e, -fy * e); } // aldri utenfor bildet
    for (let i = 0; i < 11; i++) { c.fillStyle = i % 2 ? '#c7d6f6' : '#dfe9ff'; const y = Y0 + (i + .35) * (H - Y0) / 11 - by * .12; c.beginPath(); c.moveTo(-20, H + 20); for (let x = -20; x <= W + 60; x += 40) c.lineTo(x, y + Math.sin(x * .008 + i * 1.7) * 7); c.lineTo(W + 60, H + 20); c.fill(); }
    for (const o of M.F) {
      const h = o.k && fasit, hopp = h && M.ft > 1.2 ? Math.abs(Math.sin(M.ft * 5)) * o.s * .5 : Math.abs(Math.sin(M.t * 3 + (o.f || 0))) * o.s * .05, s = o.s * (h ? 1 + e * .4 : 1), y = o.y - hopp; c.fillStyle = o.k ? '#33253a' : M.farger[Math.floor(o.f * 7) % 6]; c.beginPath(); c.roundRect(o.x - s * .23, y + s * .18, s * .46, s * .46, s * .16); c.fill();
      c.save(); c.translate(o.x, y); c.rotate(Math.sin(M.t * 2 + (o.f || 1)) * .07); const im = o.k ? M.kull : M.hoder[o.i]; if (im.complete) c.drawImage(im, -s / 2, -s / 2, s, s); c.restore();
    }
    c.lineWidth = 1.5; c.strokeStyle = `rgba(16,20,60,${.5 * (1 - e)})`; c.beginPath(); for (let i = 0; i <= KOL; i++) { c.moveTo(X0 + i * bx, Y0); c.lineTo(X0 + i * bx, Y0 + RAD * by); } for (let i = 0; i <= RAD; i++) { c.moveTo(X0, Y0 + i * by); c.lineTo(X0 + KOL * bx, Y0 + i * by); } c.stroke();
    if (fasit) { c.lineWidth = 6 / z; c.strokeStyle = '#ffb400'; c.strokeRect(X0 + rute % KOL * bx, Y0 + Math.floor(rute / KOL) * by, bx, by); } c.restore();
    if (e < .5) { c.fillStyle = '#10143c'; c.beginPath(); c.roundRect(0, 0, W, Y0 - 1, [18, 18, 0, 0]); c.fill(); c.fillRect(0, Y0, X0 - 1, H - Y0); c.fillRect(X0 + KOL * bx + 1, Y0, X0, H - Y0); c.fillStyle = '#ffc928'; c.font = `${Math.round(my * .8)}px 'Titan One',sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < KOL; i++) c.fillText('ABCDEFGH'[i], X0 + (i + .5) * bx, Y0 * .54); for (let i = 0; i < RAD; i++) for (const x of [X0 / 2, W - X0 / 2]) c.fillText(i + 1, x, Y0 + (i + .5) * by); }
  },
  fasit(S, hj) {
    const F = S.fasit, v = F.funn.length && hj.spiller(F.funn[0][0]); if (!hj.minne.ledd) { hj.minne.ledd = 1; hj.lyd.stoy({ l: .8, f: 400, til: 3600, v: .2 }); latter(hj.lyd); hj.lyd.stoy({ t: 1, l: .4, f: 1500, til: 160, v: .4, type: 'lowpass' }); }
    return { topp: `<h2>${kull()}${v ? `Der, i ${navn(F.rute)}! ${hj.esc(v.navn)} så ham først` : `Han sto i ${navn(F.rute)}, og ingen så ham!`}</h2>`, ned: hj.lapper(hj.beste()) };
  },
};
