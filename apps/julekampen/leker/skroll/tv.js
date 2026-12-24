// Teksten, lydene og 2D-utgaven av Skrollekongen.
import { MERKER, HJERTE, forbi } from './felles.js';
import { tegnVideo, tegnTommel, tegnKulisse, kronen } from './tegninger.js';
const STREK = ['#e8455a', '#2f6fd6', '#1d8a5b', '#ffb02e', '#8a4bc4', '#1fc4c9', '#ff7ad9', '#ff7a1a'], rekken = m => Object.entries(m?.sp || {}).sort((a, b) => b[1][0] - a[1][0]);
const toppen = (l, hj) => l.map(([p, m], i) => `<span class="pille">${hj.figur(p.fig)}<span>${i + 1}. ${hj.esc(p.navn)}</span><b>${hj.tall(m)} m</b></span>`).join('');

export default {
  musikk: 'fort',
  spor: () => ({ topp: '<h2 class="ord">Skroll på mobilen! Hvem kommer høyest?</h2><div class="varsel"></div>', ned: '<div class="toppen"></div>' }),
  ramme(m, S, hj) {
    const M = hj.minne, n = performance.now(), { lyd } = hj, r = rekken(m), navn = id => hj.esc(hj.spiller(id)?.navn || ''), si = (t, ms = 2300) => { M.til = n + ms; const e = hj.q('.ord'); if (!e || M.ord === t) return; M.ord = t; e.innerHTML = t; e.classList.remove('blink'); void e.offsetWidth; e.classList.add('blink'); };
    const kort = (id, tekst, kl, i = '') => { const p = hj.spiller(id); if (!p || n < (M.kort || 0)) return false; M.kort = n + 1700; const e = hj.q('.varsel'); if (e) { e.innerHTML = `<div class="stas ${kl}">${hj.figur(p.fig)}<span>${hj.esc(p.navn)}<b>${tekst}</b></span>${i}</div>`; M.bort = n + 2600; } return true; }; if (M.bort && n > M.bort) { M.bort = 0; hj.q('.varsel')?.replaceChildren(); }
    for (const h of m.h || []) {
      if (h.t === 'turbo') { si('Tomlene koker! Alt teller dobbelt!', 3200); lyd.alarm?.(); lyd.glid(48, 84, { l: .9, v: .12, type: 'sawtooth' }); }
      if (h.t === 'merke' && MERKER[h.i][0] > 60) { si(`${navn(h.p)} er forbi ${MERKER[h.i][1]}!`); [0, 4, 7, 12].forEach((d, i) => lyd.klokke(67 + Math.min(12, h.i) + d, i * .07, .5, .16)); }
      if (h.t === 'gull' && n > (M.gull || 0)) { M.gull = n + 260; lyd.klokke(84 + Math.floor(Math.random() * 3) * 4, 0, .4, .1); lyd.klokke(96, .06, .4, .07); }
      if (h.t === 'gull') kort(h.p, 'fant gull!', 'gave', `<i>+${HJERTE * (m.tu ? 2 : 1)} m</i>`);
      if (h.t === 'fast' && kort(h.p, 'fast i reklamen!', 'brutt')) lyd.glid(55, 43, { l: .4, v: .12 });
      if (h.t === 'katt' && kort(h.p, 'snudd på hodet!', 'treff')) lyd.glid(76, 58, { l: .45, v: .1, type: 'sine' });
    }
    const sum = r.reduce((a, [, x]) => a + x[1], 0); if (sum > (M.sum || 0) && n > (M.sveip || 0)) { M.sveip = n + (m.tu ? 190 : 260); lyd.stoy({ l: .05, f: 1500, til: 3400, q: 2, v: .035 }); } M.sum = sum;
    if (n > (M.tavle || 0)) { M.tavle = n + 400; const e = hj.q('.toppen'); if (e) e.innerHTML = toppen(r.slice(0, 3).map(([id, x]) => [hj.spiller(id), x[0]]).filter(x => x[0] && x[1]), hj); }
    if (M.til && n > M.til && r[0]) { si(m.tu ? r[1] ? `Innspurt! Klarer noen å ta ${navn(r[0][0])}?` : 'Innspurt! Skroll, skroll, skroll!' : r[0][0] === M.leder || !r[1] ? 'Lik gullvideoene, og finn krysset i reklamen!' : `${navn(r[0][0])} tar ledelsen!`, 3500); M.leder = r[0][0]; } M.til ||= n + 3500;
  },
  tegn2d(c, W, H, m, S, hj, dt) {
    const M = hj.minne, F = S.fase === 'fasit' ? S.fasit : null, med = S.spor.med.filter(p => hj.spiller(p)), n = med.length, sp = F ? Object.fromEntries(F.rekke.map(([p, a, , b]) => [p, [a, b, 0]])) : m?.sp || {}, t = M.t2 = (M.t2 || 0) + dt, st = M.st ||= {}, mot = (a, b, f) => a + (b - a) * (1 - Math.exp(-dt * f));
    for (const p of med) { const q = st[p] ||= { m: F ? sp[p]?.[0] || 0 : 0, n: 0 }, x = sp[p] || [0, 0, 0]; q.m = mot(q.m, x[0], 6); q.n = mot(q.n, x[1], 8); q.s = x[2]; }
    const orden = [...med].sort((a, b) => (sp[b]?.[0] || 0) - (sp[a]?.[0] || 0)), leder = orden[0], topp = sp[leder]?.[0] || 0; M.skala = mot(M.skala || 50, Math.max(50, topp * 1.06), 2.6); const y0 = H * .9, hoy = H * .66, Y = x => y0 - x / M.skala * hoy;
    c.save(); c.beginPath(); c.roundRect(0, 0, W, H, 18); c.clip(); const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0f1550'); g.addColorStop(1, '#4a55b0'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#fff'; for (let i = 0; i < 46; i++) { const x = (i * 97.3 + Math.sin(t * .6 + i) * 14) % W, y = (i * 61.7 + t * (16 + i % 5 * 6)) % H; c.globalAlpha = .35 + i % 4 * .14; c.beginPath(); c.arc(x, y, 1.4 + i % 3, 0, 7); c.fill(); } c.globalAlpha = 1;
    // Høydene bak, i samme mål som klatrerne
    const neste = MERKER.findIndex(x => x[0] > topp), smal = n > 10; for (let i = MERKER.length - 1; i >= 0; i--) { const [mm, navn] = MERKER[i], h = mm / M.skala * hoy, y = y0 - h; if (y < H * .02 || h < H * .06) continue; const x = W * (i % 2 ? .905 - i % 3 * .025 : .095 + i % 3 * .025); c.globalAlpha = .85; tegnKulisse(c, navn, x, y0, h); c.globalAlpha = 1;
      if (i !== neste && i !== neste - 1) continue; c.setLineDash([9, 10]); c.strokeStyle = i === neste ? '#ffe08acc' : '#ffffff66'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); c.setLineDash([]); if (smal && i !== neste) continue;
      const fz = Math.max(14, H * .042), s = [navn[0].toUpperCase() + navn.slice(1), hj.tall(mm) + ' m']; c.font = `800 ${fz}px Figtree,sans-serif`; const w = Math.min(W * .108, Math.max(...s.map(o => c.measureText(o).width)) + fz * 1.1), a = i % 2 ? W - w - 7 : 7, z = Math.max(6, Math.min(y0 - fz * 2.6, y - fz * 1.25)); c.fillStyle = i === neste ? '#ffc928' : '#0b0f30e8'; c.beginPath(); c.roundRect(a, z, w, fz * 2.5, fz * .6); c.fill(); c.fillStyle = i === neste ? '#1c1430' : '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; s.forEach((o, j) => c.fillText(o, a + w / 2, z + fz * (.75 + j * 1.08), w - fz * .6)); }
    c.fillStyle = '#eef4ff'; c.beginPath(); c.moveTo(0, y0 + 4); c.quadraticCurveTo(W / 2, y0 - H * .05, W, y0 + 4); c.lineTo(W, H); c.lineTo(0, H); c.fill();
    // Mobilen i midten
    const pw = Math.min(W * .19, H * .43), ph = pw * 1.78, px = W / 2 - pw / 2, py = y0 - ph + H * .02; c.fillStyle = '#c4203a'; c.beginPath(); c.roundRect(px - 13, py - 13, pw + 26, ph + 26, 30); c.fill(); c.strokeStyle = '#ffc928'; c.lineWidth = 5; c.stroke(); c.fillStyle = '#171226'; c.beginPath(); c.roundRect(px - 5, py - 5, pw + 10, ph + 10, 22); c.fill();
    c.save(); c.beginPath(); c.roundRect(px, py, pw, ph, 18); c.clip(); if (F) { const k = hj.spiller(F.rekke[0]?.[0]); tegnVideo(c, 0, px, py, pw, ph, topp && k ? { konge: { navn: k.navn, fig: k.fig }, vri: t * .3 } : {}); c.restore(); if (topp) tegnTommel(c, px + pw * 1.15, py + ph * .34, pw * .2, { bandasje: true, vri: Math.sin(t * 2.4) * .08 }); } else { const s = M.sk = mot(M.sk || 0, Math.floor((sp[leder]?.[1] || 0) / 2), 9), i = Math.floor(s), f = s - i; tegnVideo(c, i, px, py - f * ph, pw, ph, { vri: t * .3 }); if (f > .002) tegnVideo(c, i + 1, px, py + (1 - f) * ph, pw, ph, { vri: t * .3 }); c.restore(); const o = Math.sin(f * Math.PI); tegnTommel(c, px + pw * (.74 + o * .04), py + ph * (.8 - o * .26), pw * .17, { vri: -.14 + o * .1, varm: m?.tu }); }
    // Filmstripene og klatrerne
    const per = Math.ceil(n / 2), inne = smal ? pw / 2 + 26 : Math.max(pw / 2 + 26, W * .122), d = Math.min(W * .1, (W / 2 - inne - (smal ? 8 : W * .112)) / Math.max(1, per)), rad = Math.min(d * .44, H * .075); med.forEach((p, i) => { const q = st[p], x = W / 2 + (i % 2 ? 1 : -1) * (inne + d * (Math.floor(i / 2) + .5)), b = d * .5, f = q.n - Math.floor(q.n), dy = b * .82; q.x = x; c.fillStyle = '#171226'; c.fillRect(x - b / 2, 0, b, y0); for (let j = -1; j < H / dy + 1; j++) { const y = y0 - (j + 1 - f) * dy; if (y > y0 - dy * .5 || y < -dy) continue; c.fillStyle = STREK[((Math.floor(q.n) + j) % 8 + 8) % 8]; c.fillRect(x - b * .3, y, b * .6, dy * .78); c.fillStyle = '#fff8ea'; for (const v of [.18, .62]) { c.fillRect(x - b * .45, y + dy * v - 2, b * .09, dy * .16); c.fillRect(x + b * .36, y + dy * v - 2, b * .09, dy * .16); } } });
    [...orden].reverse().forEach(p => { const q = st[p], P = hj.spiller(p), y = Math.min(y0 - rad * .8, Y(q.m) - rad), im = hj.ikon(P.fig); c.save(); c.translate(q.x, y); c.rotate(q.s === 2 ? Math.PI : Math.sin(q.n * Math.PI) * .16); if (q.s === 3) { c.shadowColor = '#ffc928'; c.shadowBlur = 24; } if (im.complete && im.naturalWidth) c.drawImage(im, -rad, -rad, rad * 2, rad * 2); c.restore(); if (p === leder && topp) kronen(c, q.x, y - rad * 1.1, rad * .62);
      if (n <= 16 || orden.indexOf(p) < 8) { const fz = Math.max(12, Math.min(H * .036, d * .24)); c.font = `800 ${fz}px Figtree,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const l = F ? `${hj.tall(sp[p][0])} m` : q.s === 1 ? 'Reklame!' : P.navn, w = Math.min(d * 1.2, c.measureText(l).width + fz); c.fillStyle = q.s === 1 ? '#ffc928' : '#0b0f30e0'; c.beginPath(); c.roundRect(q.x - w / 2, y + rad * 1.04, w, fz * 1.5, fz * .7); c.fill(); c.fillStyle = q.s === 1 ? '#1c1430' : '#fff'; c.fillText(l, q.x, y + rad * 1.04 + fz * .78, w - fz * .5); } });
    c.restore();
  },
  fasit(S, hj) {
    const r = S.fasit.rekke, [v, m, g] = r[0] || [], p = hj.spiller(v), f = forbi(m); if (!m || !p) return { topp: '<h2>Ingen skrollet. Tomlene er uthvilt!</h2>', ned: '' };
    return { topp: `<h2>${hj.esc(p.navn)} er kveldens Skrollekonge!</h2>`, ned: `<p class="pille">${hj.tall(m)} meter film${f ? `, forbi ${f}` : ''}${g ? `, og ${g} ${g > 1 ? 'gullhjerter' : 'gullhjerte'}` : ''}. Tommelen må i bandasje!</p>${hj.lapper(hj.beste().slice(0, 4))}` };
  },
};
