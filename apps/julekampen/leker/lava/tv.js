// Teksten, lydene og 2D-utgaven av Lavahuset.
import { B, BOMBE, FLY, H, HYLLE, KLOSS, NYS, hoy, hoyde, les, loft, niva, nissen } from './hus.js';
import { fjell, kloss, uri } from './tegninger.js';
const kr = t => t.toFixed(1).replace('.', ','), bilde = {}, hent = (n, f) => { if (!bilde[n]) { bilde[n] = new Image(); bilde[n].src = uri(f()); } return bilde[n]; }, klar = i => i.complete && i.naturalWidth;
const RYKER = { p: ['Der smeltet pepperkaken', 'Det lukter pepperkake'], t: ['Det brenner'], s: ['Snøen ble til en vanndam'], v: ['Pssst! Vanntønna sprakk'], m: ['Muren sprekker'], j: ['Selv stålet gir seg'], o: ['En påle røk, huset synker'], w: ['Vollen ga etter'] };

export default {
  musikk: 'fort',
  spor: () => ({ topp: '<h2 id="lavatopp">Vulkanen er forkjøla. Bygg før den nyser!</h2>', ned: '<div class="pille" id="lavaned">Alle har 100 kroner</div>' }),
  ramme(m, S, hj) {
    const M = hj.minne, { lyd } = hj, topp = hj.q('#lavatopp'), ned = hj.q('#lavaned'), n = Object.keys(m.hus).length, igjen = n - Object.keys(m.ut).length, si = (e, t) => { if (e && e.textContent !== t) e.textContent = t; }, navn = p => hj.spiller(p)?.navn || 'Noen', naa = performance.now(), sjelden = (id, ms) => naa - (M['t' + id] || -1e9) > ms && (M['t' + id] = naa, true);
    const nys = i => { if (M.nys === i) return; M.nys = i; lyd.stoy({ l: .42, f: 5200, til: 700, v: .5, q: .8 }); lyd.glid(69, 41, { l: .38, v: .3, type: 'sawtooth' }); lyd.stoy({ t: .1, l: 1.6, f: 700, til: 60, v: .55, type: 'lowpass' }); }, ah = i => { if (M.ah === i) return; M.ah = i; lyd.glid(50, 57, { l: .4, v: .12, type: 'sawtooth' }); lyd.stoy({ l: .4, f: 500, til: 1500, v: .12, q: 3 }); lyd.glid(54, 64, { t: .5, l: .5, v: .15, type: 'sawtooth' }); lyd.stoy({ t: .5, l: .5, f: 700, til: 2600, v: .16, q: 3 }); };
    if (m.f === 'bygg') {
      const om = m.s / 1000, ant = Object.values(m.hus).reduce((a, t) => a + [...t.slice(0, 30)].filter(c => c !== '.').length, 0); if (ant > (M.ant || 0) && sjelden('klikk', 140)) lyd['skrot-klikk']?.(); M.ant = ant;
      if (om > BOMBE / 1000) { const s = Math.ceil(om - BOMBE / 1000); si(ned, s > 26 ? 'Alle har 100 kroner' : s > 18 ? 'Lavaen kommer fra venstre' : s > 10 ? 'Høye hus holder lenger' : `${s} sekunder igjen å bygge`); if (s <= 5 && M.tell !== s) { M.tell = s; lyd.tikk?.(); } }
      else { si(topp, om < 1.4 ? 'Ah … ah …' : n > 1 ? 'Velg hvem som får lavabomba di!' : 'Vulkanen har ei bombe til deg!'); const l = Object.values(m.hus).filter(t => t[31] === '1').length; si(ned, om < 1.4 ? 'Hold på hatten!' : n > 1 ? `${l} av ${n} bomber er klare` : 'Hold på hatten!'); if (sjelden('snufs', 2600)) lyd.stoy({ l: .3, f: 900, til: 3200, v: .14, q: 4 }); if (om < 1.15) ah(-1); }
    } else {
      const i = Math.min(NYS.length - 1, Math.floor(m.u / 5)), v = m.u - NYS[i]; if (v < .8) nys(i); if (NYS[i + 1] && NYS[i + 1] - m.u < 1.1 && !m.slutt) ah(i);
      const sist = Object.keys(m.hus).filter(p => !m.ut[p]); ned?.classList.add('varm'); if (v < 1.1 && !m.slutt) si(topp, i ? 'ATSJO!' : 'ATSJO! Der kom lavaen!'); else if (m.slutt) si(topp, n > 1 && sist.length === 1 ? `Huset til ${navn(sist[0])} står!` : 'Der gikk det siste huset!'); else if (naa > (M.fri || 0)) si(topp, n > 2 && igjen === 2 ? `${navn(sist[0])} mot ${navn(sist[1])}!` : v > 3.9 ? 'Ah … ah …' : ['Pump alt dere kan!', 'Se opp for bombene!', 'Hvem har bygd sterkest?'][i % 3]); si(ned, n === 1 ? `${Math.floor(m.u)} sekunder` : igjen === 1 ? 'Ett hus står igjen' : `${igjen} hus står igjen`);
    }
    for (const h of m.h) {
      const p = h.p && hj.spiller(h.p), a = h.fra && hj.spiller(h.fra);
      if (h.t === 'smelt') { if (h.k === 'v') { lyd.stoy({ l: .9, f: 6500, til: 2500, v: .3, q: .7 }); } else if (sjelden('smelt', 220)) lyd.stoy({ l: .3, f: 2800, til: 500, v: .16, q: 1.5 }); if (p && naa > (M.fri || 0) && sjelden('prat', 3000)) { const l = RYKER[h.k]; M.fri = naa + 1900; si(topp, `${l[Math.floor(Math.random() * l.length)]} hos ${p?.navn || 'noen'}!`); } }
      if (h.t === 'kast' && sjelden('kast', 250)) { lyd.sus?.(); lyd.glid(88, 60, { l: 1.4, v: .07, type: 'sine' }); }
      if (h.t === 'treff') { if (sjelden('treff', 200)) lyd.eksplosjon?.(); if (p && (h.ko || naa > (M.ko || 0))) { if (h.ko) M.ko = naa + 1800; M.fri = naa + 1500; si(topp, `${a?.navn || 'Vulkanen'} ${h.ko ? 'slo ut' : 'bombet'} ${p.navn}!`); } }
      if (h.t === 'ute' && p) { if (sjelden('ute', 300)) { lyd.oi?.(); lyd.splatt?.(); } if (naa > (M.ko || 0)) { M.fri = naa + 1700; si(topp, `${p.navn} hoppet i snøen!`); } }
    }
  },
  tegn2d(c, W, HO, m, S, hj, dt) {
    const F = S.fase === 'fasit' ? S.fasit : null, M = hj.minne, hus = (F ? F.hus : m?.hus) || {}, ut = F ? Object.fromEntries(F.rekke.filter(q => !F.vinnere.includes(q[0]))) : m?.ut || {}, bygg = !F && m?.f === 'bygg'; if (m !== M.m) { M.m = m; M.tm = performance.now(); }
    const u = F ? F.u : bygg || !m ? 0 : m.u + (m.slutt ? 0 : Math.min(.3, (performance.now() - M.tm) / 1000)), L = (M.niv = (M.niv ?? 0) + ((F ? .25 : m?.slutt ? 1 : niva(u)) - (M.niv ?? 0)) * Math.min(1, dt * (F || m?.slutt ? 1.5 : 12))), l = S.spillere.filter(p => hus[p.pid]), n = l.length || 1, R = n <= 8 ? 1 : n <= 24 ? 2 : 3, per = Math.ceil(n / R), tid = performance.now() / 1000;
    const g = c.createLinearGradient(0, 0, 0, HO); g.addColorStop(0, '#0d1340'); g.addColorStop(.6, '#4a2f6e'); g.addColorStop(1, '#a8586a'); c.fillStyle = g; c.fillRect(0, 0, W, HO);
    const om = bygg ? m.s / 1000 : 9, v = u % 5, f = F || m?.slutt ? 0 : bygg ? (om < 1.3 ? 1 : 0) : v < .9 && u < 26 ? 2 : v > 3.9 ? 1 : 0, fj = hent('fjell' + f, () => fjell(f)), fh = HO * .92, fb = fh * 200 / 172, rist = f === 2 ? Math.sin(tid * 70) * 5 : 0; if (klar(fj)) c.drawImage(fj, W * .3 - fb / 2 + rist, HO * (f === 1 ? .0 : .03), fb, fh * (f === 1 ? 1.03 : 1));
    if (f === 2) for (let i = 0; i < 26; i++) { const a = i * 2.4, q = v / .9, x = W * .3 + Math.sin(a) * q * 150 * (1 + i % 3 * .4), y = HO * .2 - Math.sin(q * 2.6) * HO * .17 * (.6 + i % 4 * .2); c.fillStyle = i % 2 ? '#ffd257' : '#ff6a1a'; c.beginPath(); c.arc(x, y, 9 - q * 5, 0, 7); c.fill(); }
    const cel = Math.min(W / (per * 6.1), HO * (R === 1 ? .083 : R === 2 ? .058 : .043)), pitch = W / per;
    for (let r = R - 1; r >= 0; r--) {
      const y0 = HO * (R === 1 ? .84 : [.88, .47, .3][r] + (R === 3 ? [0, .13, .02][r] : 0)); c.fillStyle = ['#eef4ff', '#d3e0f7', '#b9c9ec'][r]; c.beginPath(); c.moveTo(0, y0); for (let i = 0; i <= 30; i++) c.lineTo(i / 30 * W, y0 - Math.sin(i * .7 + r * 2) * cel * .12); c.lineTo(W, HO); c.lineTo(0, HO); c.fill();
      const flate = (a, h) => { if (L < .05) return; c.globalAlpha = a; const q = c.createLinearGradient(0, y0 - h, 0, y0 + 8); q.addColorStop(0, '#ffb02e'); q.addColorStop(.25, '#ff6a1a'); q.addColorStop(1, '#c4260c'); c.fillStyle = q; c.beginPath(); c.moveTo(0, y0 + cel * .4); for (let i = 0; i <= 60; i++) c.lineTo(i / 60 * W, y0 - h - Math.sin(i * .9 + tid * 3 + r) * cel * .09 - Math.sin(i * .37 - tid * 2) * cel * .09); c.lineTo(W, y0 + cel * .4); c.fill(); c.globalAlpha = 1; };
      flate(1, L * cel); const rad = l.slice(r * per, r * per + per);
      rad.forEach((p, i) => {
        const t = hus[p.pid], X = (i + .5 + (per - rad.length) / 2) * pitch, s = les(t.slice(0, 30)), lo = loft(s), x0 = X - 2.5 * cel, ute = ut[p.pid] && !F?.vinnere.includes(p.pid);
        s.forEach((k, x) => { let y = 0; k.forEach((q, j) => { const h = hoy(q), b = hent(q[0], () => kloss(q[0])), pale = q[0] === 'o' && !j ? lo : 0, yy = y0 - (lo + y + h) * cel; if (klar(b)) c.drawImage(b, x0 + x * cel, yy, cel, (h + pale) * cel + .5); const v = q[1] / KLOSS[q[0]].taal; if (v > .1) { c.globalAlpha = v * .75; c.fillStyle = v > .6 && Math.sin(tid * 14 + x + j) > 0 ? '#ffd257' : '#ff4a12'; c.beginPath(); c.roundRect(x0 + x * cel, yy, cel, h * cel, cel * .15); c.fill(); c.globalAlpha = 1; } y += h; }); });
        const [b, h] = nissen(s), st = cel * 1.45, fx = x0 + (b + .5) * cel, fy = y0 - (lo + h) * cel, ik = hj.ikon(p.fig), hopp = M['h' + p.pid] ||= { v: 0 };
        if (ute) hopp.v = Math.min(1, hopp.v + dt * 1.2); const q = hopp.v, sx = fx + (X + cel * 1.9 - fx) * q, sy = fy + (y0 + cel * (R === 1 ? 1.35 : .5) - fy) * q - Math.sin(q * Math.PI) * cel * 3; p._ = [sx, sy, st, ik, q, X];
      }); flate(.42, L * cel * .55);
      rad.forEach(p => { const [x, y, st, ik, q] = p._; c.save(); c.translate(x, y - st / 2); if (q > 0 && q < 1) c.rotate(q * 6.28); c.drawImage(ik, -st / 2, -st / 2, st, st); c.restore(); if (q === 1) { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y - st * .02, st * .62, st * .2, 0, 0, 7); c.fill(); for (let i = 0; i < 3; i++) { const v = (tid * .7 + i / 3) % 1; c.globalAlpha = .55 * (1 - v); c.fillStyle = '#5b5566'; c.beginPath(); c.arc(x + st * .3 + Math.sin(v * 5 + i) * 6, y - st * .3 - v * st, st * (.08 + v * .14), 0, 7); c.fill(); c.globalAlpha = 1; } }
        const px = Math.max(12, Math.min(24, cel * .55)); c.font = `800 ${px}px Figtree,sans-serif`; c.textAlign = 'center'; const nv = p.navn, b = c.measureText(nv).width + px, ny = y - st - px * .5; c.fillStyle = '#10143cd9'; c.beginPath(); c.roundRect(x - b / 2, ny - px * .75, b, px * 1.45, px); c.fill(); c.fillStyle = '#fff'; c.fillText(nv, x, ny + px * .32); });
    }
    if (!F && m) { const sted = p => S.spillere.find(q => q.pid === p)?._; for (const h of m.h || []) if (h.t === 'kast' && !(M.sett ||= {})[h.id]) { M.sett[h.id] = 1; (M.bomber ||= []).push({ p: h.p, t: tid }); } M.bomber = (M.bomber || []).filter(b => { const v = (tid - b.t) / FLY, a = sted(b.p); if (v >= 1 || !a) return false; const x = W * .3 + (a[0] - W * .3) * v, y = HO * .2 + (a[1] - a[2] * .3 - HO * .2) * v * v - Math.sin(v * Math.PI) * HO * .16; c.fillStyle = '#ff8a1e'; c.beginPath(); c.arc(x, y, cel * .5, 0, 7); c.fill(); c.fillStyle = '#3a1a26'; c.beginPath(); c.arc(x, y, cel * .36, 0, 7); c.fill(); return true; }); }
  },
  fasit(S, hj) { const F = S.fasit, v = hj.fs(F.vinnere), t = F.rekke[0]?.[1] || 0; return { topp: `<h2>${v.length === 1 ? `Huset til ${hj.esc(v[0].navn)} sto ${F.rekke.length > 1 ? 'lengst' : 'fjellstøtt'}!` : v.length > 1 ? `${v.length} hus sto like lenge!` : 'Lavaen tok alt!'}</h2>`, ned: `<div class="pille">${kr(t)} sekunder i lavaen</div>${hj.lapper(hj.beste())}` }; },
};
