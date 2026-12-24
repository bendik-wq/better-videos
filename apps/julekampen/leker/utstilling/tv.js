// Teksten, lydene og 2D-utgaven av Dyreutstillingen.
import { DYR, hode, kjeledyrnavn } from '../felles/dyr/dyr.js';
import { tegnDyr } from '../felles/dyr/tegn2d.js';
import { bilde, SITT } from './ikoner.js';
import { STELL, PYNTTID, INN, PYNT, TALL, DOM, KAST, VASK, BORST, MAT, KOS, fint, finAv, trinn, poeng } from './regler.js';
const TAU = Math.PI * 2, klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), glatt = u => { u = klem(u); return u * u * (3 - 2 * u); }, ramse = l => l.length < 2 ? l[0] || '' : l.slice(0, -1).join(', ') + ' og ' + l[l.length - 1], stor = t => t[0].toUpperCase() + t.slice(1);
const dyrAv = (S, p) => (S.fasit?.dyr || S.spor?.lek?.dyr)?.[p];

function linje(m, S, hj) {
  const lek = S.spor.lek, esc = hj.esc; if (!m) return ['Dyreutstillingen', ''];
  if (m.f === 'adopt') { const n = Object.keys(lek.dyr || {}).length; return ['Adopter et dyr!', n ? `<b>${n} av ${S.spillere.length}</b> har funnet seg en venn` : 'Velg på mobilen. Det blir med deg resten av kvelden']; }
  if (m.f === 'stell') { const s = Math.ceil((STELL - m.ft) / 1000); return ['Stell dyret ditt!', s > 28 ? 'Vask, børst, mat og kos på mobilen' : s > 6 ? `Catwalken åpner om <b>${s}</b> sekunder` : `Skynd dere! <b>${Math.max(0, s)}</b>`]; }
  if (m.f === 'pynt') return ['Velg pynt!', 'Dommerne liker best det ingen andre har på seg'];
  const l = lek.ko?.[m.g]?.filter(p => dyrAv(S, p) && hj.spiller(p)); if (!l?.length) return [m.g < 0 ? 'Velkommen til catwalken!' : 'Hvem blir kveldens fineste?', m.g < 0 ? 'Kast hjerter og tomater fra mobilen' : ''];
  const topp = m.topp && dyrAv(S, m.topp[0]) ? `Leder: <b>${esc(kjeledyrnavn(dyrAv(S, m.topp[0])))}</b> ${hj.tall(m.topp[1])}` : '';
  if (l.length > 1) return [esc(ramse(l.map(p => kjeledyrnavn(dyrAv(S, p))))), m.u >= TALL + .04 ? l.map(p => `${esc(hj.spiller(p).navn)} <b>${hj.tall(Math.max(0, poeng(m.dom[p] || [0, 0, 0]) + ((m.k[p]?.[0] || 0) - (m.k[p]?.[1] || 0)) * KAST))}</b>`).join(' · ') : 'Dyrene til ' + esc(ramse(l.map(p => hj.spiller(p).navn)))];
  const p = l[0], d = dyrAv(S, p), py = lek.py?.[p], dom = m.dom?.[p], ks = ((m.k[p]?.[0] || 0) - (m.k[p]?.[1] || 0)) * KAST;
  return [esc(kjeledyrnavn(d)), m.u >= TALL + .1 && dom ? `${dom.join(' + ')} fra dommerne: <b>${hj.tall(Math.max(0, poeng(dom) + klem(ks, -160, 160)))} poeng</b>` : `${stor(DYR[d[0]].den)} til ${esc(hj.spiller(p).navn)}${py != null ? `, med ${PYNT[py][1].toLowerCase()}` : ''}`, topp];
}
const html = ([a, b, c]) => `<h2>${a}</h2>${b ? `<div class="pille">${b}</div>` : ''}${c ? `<div class="pille leder">${c}</div>` : ''}`;

export default {
  musikk: 'kasino',
  spor(S, hj) { return { topp: `<div class="linje">${html(linje(null, S, hj))}</div>` }; },
  ramme(m, S, hj) {
    const rot = document.querySelector('.lek-utstilling'), M = hj.minne, L = hj.lyd; if (!rot) return; rot.classList.toggle('i3d', hj.tre);
    const h = html(linje(m, S, hj)), e = rot.querySelector('.linje'); if (e && M.html !== h) { const nytt = M.html?.split('</h2>')[0] !== h.split('</h2>')[0]; M.html = h; e.innerHTML = h; if (nytt) { e.classList.remove('ny'); void e.offsetWidth; e.classList.add('ny'); } }
    const naa = performance.now() / 1000, sjelden = (n, s, f) => { if ((M[n] || 0) < naa) { M[n] = naa + s; f(); } }, navn = p => hj.esc(kjeledyrnavn(dyrAv(S, p))), kort = (p, t, k) => { const q = hj.spiller(p); if (q) hj.stas(`${hj.figur(q.fig)}<span>${hj.esc(q.navn)}<b>${t}</b></span>`, k); };
    if (m.f === 'stell') { const v = Object.values(m.x).map(x => x[4]), har = i => v.includes(i); if (har(VASK)) sjelden('sk', .75 + Math.random() * .5, () => L['utst-skrubb']?.()); if (har(BORST)) sjelden('bo', .8 + Math.random() * .6, () => L['utst-borst']?.()); if (har(MAT)) sjelden('ma', 1.4, () => [0, .16, .32].forEach(t => L.stoy({ t, l: .06, f: 1500, til: 600, v: .13, q: 2 }))); if (har(KOS)) sjelden('ko', 1.6, () => { L.klokke(79, 0, .5, .07); L.klokke(84, .12, .6, .07); }); const s = Math.ceil((STELL - m.ft) / 1000); if (s <= 5 && s !== M.s && s > 0) { M.s = s; L.klokke(s === 1 ? 91 : 84, 0, .25, .16); } }
    if (m.f === 'vis' && m.g >= 0 && S.spor.lek.ko?.[m.g]) {
      const l = S.spor.lek.ko[m.g], c = Math.max(...l.map(p => fint(S.spor.lek.x[p] || [0, 0, 0, 0]))), lav = Math.min(...l.map(p => fint(S.spor.lek.x[p] || [0, 0, 0, 0]))), t = trinn(c), trapp = (n, u, f) => { const k = n + m.g; if (m.u >= u && !M[k]) { M[k] = 1; f(); } };
      trapp('fon', .03, () => { if (t === 3) L['utst-fon']?.(); else if (trinn(lav) === 0) L.vind?.(); }); trapp('ord', .2, () => { if (t === 3 && Math.random() < .8) L.stemme?.('utst-sexy'); else if (trinn(lav) === 0 && Math.random() < .8) L.stemme?.('utst-skitten'); });
      trapp('pose', .42, () => { L['utst-blits']?.(); if (t === 3) L['utst-wow']?.(); else if (t === 2) L.applaus?.(1.4); else if (trinn(lav) === 0) L.buu?.(); });
      [0, 1, 2].forEach(i => trapp('tavle' + i, TALL + .01 + i * .045, () => { const v = Math.max(...l.map(p => m.dom[p]?.[i] || 1)); L.klokke(60 + v * 2.4, 0, .8, .22); L.dunk?.(); }));
    }
    for (const x of m.h) {
      if (x.t === 'gjorme') { L.splatt(); if ((M.gt || 0) < naa) { M.gt = naa + .5; kort(x.p, `gjørmet ned ${navn(x.til)}!`, 'treff'); } }
      if (x.t === 'stell') { L.lur?.(); L.klokke(79, .1, .6, .16); } if (x.t === 'pynt') { L.glitter?.(); } if (x.t === 'valgt') sjelden('v', .15, () => L.klokke(76 + x.i * 2, 0, .5, .13)); if (x.t === 'vis') { L.gong?.(); L.trom?.(); }
      if (x.t === 'kast') { if (x.i) L['utst-tomat'] ? L['utst-tomat']() : L.splatt(); else { L.klokke(84, 0, .5, .12); L.klokke(91, .08, .6, .12); } if ((M.kt || 0) < naa) { M.kt = naa + .7; kort(x.p, x.i ? `kastet tomat på ${navn(x.til)}!` : `ga hjerte til ${navn(x.til)}`, x.i ? 'brutt' : 'gave'); } if (!hj.tre) (M.kast ||= []).push({ ...x, u: 0, r: Math.random() }); }
      if (x.t === 'pos') { if (x.i === 2) { const f = L['baesj-promp-2'] || L['baesj-promp-1']; if (f) f(); else { L.glid(44, 34, { l: .5, v: .3, type: 'sawtooth' }); L.stoy({ l: .4, f: 220, til: 120, v: .3 }); } } else if (x.i === 1) { L.klokke(88, 0, .4, .14); L.klokke(95, .07, .5, .14); } else L.sus?.(); if (!hj.tre) (M.pos ||= {})[x.p] = { i: x.i, u: 0 }; }
    }
  },
  tegn2d(c, W, H, m, S, hj, dt) {
    const M = hj.minne, t = M.tid = (M.tid || 0) + dt, F = S.fase === 'fasit' ? S.fasit : null, f = F ? 'fasit' : m.f, lek = S.spor.lek, L = S.spillere;
    const g = c.createLinearGradient(0, 0, 0, H); (f === 'vis' || F ? [['#160a2e', 0], ['#4a1440', .75], ['#2a0a24', 1]] : [['#1d6f86', 0], ['#2fa3b0', .62], ['#cfe9ee', .621], ['#a9cfdb', 1]]).forEach(([k, u]) => g.addColorStop(u, k)); c.fillStyle = g; c.fillRect(0, 0, W, H); c.textAlign = 'center';
    const tekst = (x, y, s, st, fa = '#fff', maks = 0) => { c.font = `800 ${st}px Figtree,sans-serif`; while (maks && c.measureText(s).width > maks && st > 9) c.font = `800 ${--st}px Figtree,sans-serif`; c.lineWidth = st * .22; c.strokeStyle = '#1c1430'; c.lineJoin = 'round'; c.strokeText(s, x, y); c.fillStyle = fa; c.fillText(s, x, y); };
    const dyret = (p, x, y, h, o = {}) => { // dyret med pynt
      const d = dyrAv(S, p); if (!d) return; const mo = o.mot || 1; c.save(); if (o.tykk) { c.translate(x, y); c.scale(1 + o.tykk, 1); c.translate(-x, -y); } tegnDyr(c, d[0], x, y, h, { t: t + x, ...o }); const py = o.py ?? -1; if (PYNT[py]) { const [id] = PYNT[py], [hvor, , , b] = SITT[id], s = h / 100, [ax, ay, br] = hvor === 'oyne' ? [33, -78, 34] : hvor === 'hatt' ? [25, -112, 32] : [17, -44, 34], im = bilde(id), w = br * b * s; if (im.complete && im.naturalWidth) { c.translate(x + ax * s * mo, y + ay * s); c.scale(mo, 1); c.drawImage(im, -w / 2, -w / 2, w, w); } } c.restore();
    };
    const boble = (x, y, r) => { c.fillStyle = '#ffffffe8'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = '#cfeaff'; c.beginPath(); c.arc(x + r * .25, y + r * .25, r * .55, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - r * .3, y - r * .3, r * .28, 0, TAU); c.fill(); };
    if (f === 'adopt' || f === 'stell' || f === 'pynt') {
      const n = L.length, rk = n <= 4 ? 1 : n <= 14 ? 2 : n <= 27 ? 3 : 4, per = Math.ceil(n / rk), b = W / per, hh = H / rk, st = Math.min(b * .74, hh * .60);
      if (f !== 'adopt') { c.strokeStyle = '#ffffff22'; c.lineWidth = 2; for (let x = 0; x < W; x += 46) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H * .62); c.stroke(); } for (let y = 0; y < H * .62; y += 46) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } }
      L.forEach((q, i) => {
        const r = Math.floor(i / per), ir = Math.min(per, n - r * per), x = (i % per + .5 + (per - ir) / 2) * b, y = (r + 1) * hh - hh * .17, d = lek.dyr?.[q.pid], v = m.x?.[q.pid], is = st * .52; c.drawImage(hj.ikon(q.fig), x - st * .66, y - st * 1.12, is, is);
        if (!d) { c.fillStyle = '#fff6'; c.font = `400 ${st * .5}px 'Titan One',sans-serif`; c.fillText('?', x + st * .15, y - st * .1); } else if (f === 'adopt') dyret(q.pid, x + st * .1, y, st * .92);
        else {
          const co = fint(v), fin = finAv(co), va = v[4] === VASK, w = st * .60, by = y - st * .02; if (f === 'stell') { c.fillStyle = '#7f8ca0'; c.beginPath(); c.ellipse(x, by - st * .30, w, st * .10, 0, 0, TAU); c.fill(); }
          dyret(q.pid, x, f === 'stell' ? by - st * .12 : by, st * .86, { fin, tykk: klem((v[2] - 100) / 60) * .3, py: m.py?.[q.pid], vinkel: v[4] >= 0 ? Math.sin(t * 16) * .03 : 0 });
          if (f === 'stell') { const z = c.createLinearGradient(x - w, 0, x + w, 0); z.addColorStop(0, '#8d9bb0'); z.addColorStop(.35, '#eef4fb'); z.addColorStop(1, '#7c899c'); c.fillStyle = z; c.beginPath(); c.moveTo(x - w, by - st * .30); c.quadraticCurveTo(x, by - st * .14, x + w, by - st * .30); c.lineTo(x + w * .86, by + st * .02); c.quadraticCurveTo(x, by + st * .12, x - w * .86, by + st * .02); c.fill(); const nb = va ? 9 : 4; for (let j = 0; j < nb; j++) boble(x + (j / (nb - 1) - .5) * w * 1.7, by - st * (.27 - .06 * Math.sin((j / (nb - 1)) * Math.PI)) - (va ? Math.abs(Math.sin(t * 6 + j * 2)) * st * .06 : 0), st * (.045 + .03 * ((j * 7) % 3) / 2)); if (va) for (let j = 0; j < 3; j++) { const u = (t * .7 + j / 3 + i * .13) % 1; boble(x + Math.sin(j * 4 + i + u * 4) * w * .8, by - st * (.35 + u * .7), st * .03 * (1 - u * .5)); } }
          if (v[4] === KOS) for (let j = 0; j < 2; j++) { const u = (t * .8 + j / 2) % 1; c.globalAlpha = 1 - u; c.drawImage(bilde('hjerte'), x + Math.sin(u * 5 + j) * 14 + st * .1, y - st * (.8 + u * .5), st * .17, st * .17); c.globalAlpha = 1; }
          const mb = st * 1.0, my = y + hh * .115; c.fillStyle = '#1c143088'; c.beginPath(); c.roundRect(x - mb / 2, my, mb, 7, 4); c.fill(); c.fillStyle = co > .88 ? '#4fe08a' : co > .5 ? '#ffc928' : '#ff6a4a'; c.beginPath(); c.roundRect(x - mb / 2, my, Math.max(7, mb * co), 7, 4); c.fill();
        }
        tekst(x, y + hh * .095, d ? kjeledyrnavn(d) : q.navn, Math.min(19, b * .13), d ? '#ffe08a' : '#fff', b * .95);
      });
      return;
    }
    // Catwalken og pallen
    const gulv = H * .80; for (let i = 0; i < 4; i++) { const x = W * (.14 + i * .24), a = Math.sin(t * .8 + i * 1.7) * .16, gr = c.createLinearGradient(0, 0, 0, gulv); gr.addColorStop(0, ['#ff7ad960', '#ffd25760', '#7ac8ff60', '#ffffff50'][i]); gr.addColorStop(1, '#ffffff00'); c.fillStyle = gr; c.beginPath(); c.moveTo(x - 8, 0); c.lineTo(x + 8, 0); c.lineTo(x + 100 + a * gulv, gulv); c.lineTo(x - 100 + a * gulv, gulv); c.fill(); }
    for (let i = 0; i < 26; i++) { c.fillStyle = (i + (t * 4 | 0)) % 3 ? '#ffd98a' : '#fff'; c.beginPath(); c.arc((i + .5) * W / 26, 9, 4.500, 0, TAU); c.fill(); } c.fillStyle = '#8d1024'; c.fillRect(0, gulv - H * .02, W, H * .13); c.fillStyle = '#c4203a'; c.fillRect(0, gulv - H * .02, W, H * .09); c.fillStyle = '#ffc93c'; c.fillRect(0, gulv + H * .07, W, 6);
    if (F) {
      const r = F.rekke.filter(q => hj.spiller(q[0])), hoy = [.26, .17, .11]; [1, 2, 0].forEach(i => { const q = r[i]; if (!q) return; const x = W * [.5, .24, .76][i], hh = H * hoy[i], w = W * .2, s = H * [.36, .30, .27][i]; c.fillStyle = ['#ffc93c', '#cfd8e6', '#d08a4a'][i]; c.beginPath(); c.roundRect(x - w / 2, gulv - hh, w, hh + 4, [14, 14, 0, 0]); c.fill(); c.fillStyle = '#1c1430'; c.font = `400 ${H * .085}px 'Titan One',sans-serif`; c.fillText(i + 1, x, gulv - hh + H * .09); const ho = i ? 0 : Math.abs(Math.sin(t * 5)) * 8; dyret(q[0], x, gulv - hh - ho, s, { fin: finAv(q[2] / 100), py: q[5] }); const p = hj.spiller(q[0]); c.drawImage(hj.ikon(p.fig), x - w * .62, gulv - hh - H * .15, H * .14, H * .14); tekst(x, gulv + H * .055, kjeledyrnavn(F.dyr[q[0]]), H * .042, '#ffe08a', w * 1.2); });
      r.slice(3, 27).forEach((q, i, a) => { const b = Math.min(W * .1, W * .94 / a.length), x = W / 2 + (i - (a.length - 1) / 2) * b; dyret(q[0], x, H * .985, Math.min(b * .82, H * .1), { fin: finAv(q[2] / 100), py: q[5] }); }); return;
    }
    const l = (lek.ko?.[m.g] || []).filter(p => dyrAv(S, p) && hj.spiller(p)), u = m.u + 0; M.u = m.g === M.g ? Math.max(M.u ?? 0, u) + (u > (M.u ?? 0) ? 0 : dt * 1000 / (lek.per || 4000) * .9) : u; M.g = m.g; const uu = Math.min(M.u, u + .1), px = uu < .40 ? -.08 + .50 * (uu / .40) : uu < .78 ? .42 : .42 + .8 * ((uu - .78) / .22), gaar = uu < .4 || uu > .78;
    l.forEach((p, i) => {
      const v = lek.x[p] || [0, 0, 0, 0], co = fint(v), tr = trinn(co), s = H * (l.length > 2 ? .34 : l.length > 1 ? .40 : .47), x = W * px - i * s * 1.0 + (l.length - 1) * s * .42, y = gulv + i % 2 * 10, po = M.pos?.[p]; if (po) { po.u += dt; if (po.u > .9) delete M.pos[p]; }
      const snubl = tr === 0 && uu > .18 && uu < .32 ? Math.sin((uu - .18) / .14 * Math.PI) * 1.5 : 0, snurr = po?.i === 0 ? po.u / .9 : -1; if (tr === 3) { const gl = c.createRadialGradient(x, y - s * .5, 0, x, y - s * .5, s * .95); gl.addColorStop(0, '#fff3c488'); gl.addColorStop(1, '#fff3c400'); c.fillStyle = gl; c.fillRect(x - s, y - s * 1.5, s * 2, s * 1.6); }
      dyret(p, x, y, s, { fin: finAv(co), py: lek.py?.[p], gaa: gaar ? (tr ? 1 : .5) : 0, vinkel: snubl + (tr === 3 && !gaar ? Math.sin(t * 3) * .05 : 0), mot: snurr >= 0 && Math.cos(snurr * TAU * 2) < 0 ? -1 : 1, tykk: klem((v[2] - 100) / 60) * .3 });
      if (po?.i === 2) for (let j = 0; j < 5; j++) { c.fillStyle = `rgba(166,207,74,${.7 - po.u * .7})`; c.beginPath(); c.arc(x - s * (.6 + po.u * .4) - j * 9, y - s * .4 - Math.sin(j * 2) * 14 - po.u * 30, 12 + po.u * 26, 0, TAU); c.fill(); }
      if (tr === 3) for (let j = 0; j < 4; j++) { const q = (t * .5 + j / 4) % 1; c.globalAlpha = 1 - q; c.drawImage(bilde('hjerte'), x + Math.sin(j * 5 + t) * s * .6, y - s * (.4 + q * .9), s * .12, s * .12); c.globalAlpha = 1; }
      if (uu > .42 && uu < .82) { c.save(); c.translate(x, y - s * 1.30); c.rotate(-.05); c.scale(klem((uu - .42) * 22), klem((uu - .42) * 22)); tekst(0, 0, DOM[tr], l.length > 1 ? H * .045 : H * .075, ['#c9e06a', '#fff', '#ffd98a', '#ff9ad0'][tr]); c.restore(); }
      tekst(x, y + H * .06, kjeledyrnavn(dyrAv(S, p)), H * .04, '#ffe08a', s * 1.1);
    });
    // Dommerne med tavlene
    const db = W * .085, dx = W * .72; [0, 12, 2].forEach((fg, i) => { const x = dx + i * db, y = H * .66, opp = glatt((uu - TALL - i * .045) * 14) * (l.length ? 1 : 0); c.drawImage(hj.ikon(fg), x - db * .46, y - db * .92, db * .92, db * .92); if (opp > 0) l.forEach((p, j) => { const v = m.dom?.[p]?.[i]; if (!v) return; const w = db * (l.length > 1 ? .62 : .84), ty = y - db * 1.05 - (l.length - 1 - j) * w * .8 - opp * db * .35; c.fillStyle = '#ffc93c'; c.beginPath(); c.roundRect(x - w / 2 - 4, ty - w * .62 - 4, w + 8, w * .76 + 8, 10); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - w / 2, ty - w * .62, w, w * .76, 8); c.fill(); c.fillStyle = v > 7 ? '#1d8a5b' : v > 4 ? '#1c1430' : '#c4203a'; c.font = `400 ${w * .62}px 'Titan One',sans-serif`; c.fillText(v, x, ty - w * .02); }); });
    c.fillStyle = '#5a1030'; c.beginPath(); c.roundRect(dx - db * .7, H * .65, db * 3.4, H * .13, 14); c.fill(); c.fillStyle = '#ffc93c'; c.fillRect(dx - db * .7, H * .65, db * 3.4, 7);
    // Publikum foran, og det de kaster
    const pub = L.filter(q => !l.includes(q.pid)), b = Math.min(H * .15, W * .96 / Math.max(1, pub.length)), X = {}; pub.forEach((q, i) => { const x = W / 2 + (i - (pub.length - 1) / 2) * b, y = H * .955 - Math.abs(Math.sin(t * 5 + i)) * 5; X[q.pid] = [x, y]; c.drawImage(hj.ikon(q.fig), x - b * .44, y - b * .5, b * .88, b * .88); });
    M.kast = (M.kast || []).filter(k => (k.u += dt * 1.6) < 2.4); for (const k of M.kast) { const i = l.indexOf(k.til); if (i < 0) continue; const s = H * (l.length > 1 ? .37 : .47), tx = W * px - i * s + (l.length - 1) * s * .42 + (k.r - .5) * s * .4, ty = gulv - s * (.35 + k.r * .3), [fx, fy] = X[k.p] || [W / 2, H], e = klem(k.u), im = bilde(k.i ? 'tomat' : 'hjerte'), st = H * .09; if (k.u < 1) { c.save(); c.translate(fx + (tx - fx) * e, fy + (ty - fy) * e - Math.sin(e * Math.PI) * H * .2); c.rotate(e * 9 * k.i); c.drawImage(im, -st / 2, -st / 2, st, st); c.restore(); } else if (k.i) { c.globalAlpha = klem(2.4 - k.u); c.fillStyle = '#c22a18'; for (let j = 0; j < 7; j++) { c.beginPath(); c.arc(tx + Math.cos(j * .9) * st * .4, ty + Math.sin(j * .9) * st * .34 + (k.u - 1) * 16, st * (.13 + (j % 3) * .07), 0, TAU); c.fill(); } c.globalAlpha = 1; } else { c.globalAlpha = klem(2.4 - k.u); const z = st * (1 + (k.u - 1)); c.drawImage(im, tx - z / 2, ty - z / 2 - (k.u - 1) * 30, z, z); c.globalAlpha = 1; } }
  },
  fasit(S, hj) {
    const F = S.fasit, [v] = F.rekke, p = v && hj.spiller(v[0]), L = hj.lyd; setTimeout(() => document.querySelector('.lek-utstilling')?.classList.toggle('i3d', hj.tre)); hj.om(1.6, () => { L.stemme?.('utst-best'); }); hj.om(.7, () => L['utst-wow']?.()); hj.om(.2, () => L.applaus?.(2.5));
    return { topp: v ? `<div class="linje slutt"><h2>${hj.esc(kjeledyrnavn(F.dyr[v[0]]))} er kveldens fineste dyr!</h2><div class="pille">${stor(DYR[F.dyr[v[0]][0]].den)} til ${hj.esc(p?.navn || '')} fikk <b>${v[3].join(' + ')}</b> av dommerne</div></div>` : '<h2>Ingen dyr i dag</h2>', ned: hj.lapper(hj.beste().slice(0, 5)) };
  },
};
