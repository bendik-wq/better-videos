// Teksten, lyden og 2D-utgaven. TV-en vet ikke hva noen har valgt før skiltet er snudd (m.r), så her finnes det ingenting å røpe.
import { oppsett, vinnerRom, SNU, KISTE } from './plan.js';
import { BOBLER, RYKTE } from './bobler.js';
import { TING } from './ting.js';
const KULL = 'kull', klem = x => Math.max(0, Math.min(1, x)), myk = x => { x = klem(x); return x * x * (3 - 2 * x); }, sprett = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
const bilde = {}, tegning = n => bilde[n] ||= Object.assign(new Image(), { src: 'data:image/svg+xml,' + encodeURIComponent(TING[n]) });
const tyver = l => l.join('').split('s').length - 1;

// --- Det som står øverst: kort nok til å leses i farta ---
function overskrift(m, L, S, hj, leder) {
  const n = p => p === KULL ? 'Kullnissen' : hj.esc(S.spillere.find(q => q.pid === p)?.navn || 'Noen'), pott = hj.tall(L.pott), en = L.par.length === 1;
  if (m.f === 'par') return m.o !== L.o || (m.o && m.u < 900) ? [L.par.length > 1 ? 'Nye par!' : 'En gang til!'] : m.u < 1200 ? ['Hvem møter hvem?'] : [m.o ? `Nå er det <b>${pott}</b> i ${en ? 'kista' : 'hver kiste'}!` : `<b>${pott}</b> i ${en ? 'kista' : 'hver kiste'}!`, 'gull'];
  if (m.f === 'valg') { const ig = Math.ceil((m.v - m.u) / 1000); return !m.l.replace(/1/g, '') ? ['Alt er låst!', 'gull'] : ig <= 5 ? ['Velg nå!', 'hast'] : ['Snakk sammen! Del eller stjel?']; }
  if (m.f !== 'avs') return null; const nu = m.akt[m.a] || [], r = nu.map(i => m.r[i]), u = m.ua / m.D, ferdig = u >= KISTE && r.every(x => !x.includes('_'));
  if (nu.length === 1) {
    const [a, b] = L.par[nu[0]], v = r[0]; if (v === '__') return [`${n(a)} og ${n(b)} …`]; if (!ferdig) return !v.includes('_') ? null : [`${n(v[0] !== '_' ? a : b)} ${v.includes('d') ? 'deler …' : 'stjeler …'}`, v.includes('d') ? 'gronn' : 'rod'];
    if (v === 'dd') return [`Begge deler! <b>${hj.tall(L.pott / 2)}</b> hver`, 'gronn']; if (v === 'ss') return ['Begge stjal! Kullnissen tar kista', 'kull']; const [t, o] = v[0] === 's' ? [a, b] : [b, a]; return [o === leder && t !== KULL ? `${n(t)} lurte lederen for <b>${pott}</b>!` : `${n(t)} stjal <b>${pott}</b>!`, 'rod'];
  }
  if (!ferdig) return [u < SNU[0] ? 'Hvem deler?' : u < SNU[1] ? 'Hvem deler? Hvem …' : 'Hvem deler? Hvem stjeler?']; const t = tyver(r), aer = nu.length * 2 - t; return t === 0 ? ['Alle delte! Det er jul!', 'gronn'] : aer === 0 ? ['Bare tyver! Kullnissen jubler', 'kull'] : [`${t} ${t === 1 ? 'tyv' : 'tyver'} og ${aer} ${aer === 1 ? 'ærlig' : 'ærlige'}!`, 'rod'];
}

// --- Lyden følger det som skjer på bildet, ikke klokka i nettleseren ---
function lyder(m, L, S, hj) {
  const { lyd, minne: M } = hj, ny = (k, v) => { if (M[k] === v) return false; M[k] = v; return true; };
  if (ny('fase', m.f + m.o)) { M.ap = 0; if (m.f === 'valg') { M.l = ''; lyd.gong(); lyd.spenning?.(.25); } if (m.f === 'avs') { lyd.spenning?.(.7); if (m.o && (M.l || '').includes('0')) lyd.stemme?.('tida-er-ute-2'); } if (m.f === 'par' && m.o) lyd.sus2(); if (m.f === 'slutt') lyd.applaus(2); }
  if (m.f === 'par') { // forhengene går opp ett for ett
    const P = L.par.length, d = Math.min(.2, 1.3 / P), n = m.o !== L.o ? 0 : Math.max(0, Math.min(P, Math.floor((m.u / 1000 - (m.o ? 1.15 : 1)) / d) + 1)); if (n > (M.ap || 0)) { if (!M.ap) lyd.sus(); lyd.klokke(67 + [0, 4, 7, 12, 16][Math.min(4, Math.round((n - 1) / Math.max(1, P - 1) * 4))], 0, .5, .13); if (n === P) lyd.mynter(); M.ap = n; }
  }
  if (m.f === 'valg') {
    const ig = Math.ceil((m.v - m.u) / 1000); if (ny('sek', ig)) { lyd.spenning?.(klem(1.05 - ig / 16)); if (ig <= 5 && ig > 0) { lyd.tikk(); if (ig <= 3) lyd.hjerte(); } }
    for (let i = 0; i < m.l.length; i++) if (m.l[i] === '1' && (M.l || '')[i] !== '1') { lyd.stoy({ l: .04, f: 2300, v: .34, q: 5 }); lyd.klokke(55, .05, .12, .2, 'square'); break; } M.l = m.l;
    let sagt = 0; for (const [sete, id, nr] of m.b) if (nr > (M.nr || 0)) { M.nr = Math.max(M.nr || 0, nr); if (sagt++ < 2) { const t0 = sagt * .05, tone = 62 + sete * 5 % 14, ned = BOBLER[id][1] === 't' ? -1 : 1; [0, 1, 2].slice(0, 2 + nr % 2).forEach(i => lyd.glid(tone + ned * i * 2, tone + ned * (i * 2 + 3), { t: t0 + i * .095, l: .075, v: .075, type: 'triangle' })); } } // en liten «prat» per boble
  }
  if (m.f === 'avs') {
    const nu = m.akt[m.a] || [], r = nu.map(i => m.r[i]).join(''), snudd = r.replace(/_/g, '').length, u = m.ua / m.D, nr = m.o + '.' + m.a;
    if (ny('akt', nr)) { M.sn = 0; M.apen = false; lyd.virvel(Math.max(.4, (SNU[0] - u) * m.D / 1000)); }
    if (snudd > (M.sn || 0)) { const foerste = !M.sn; M.sn = snudd; lyd.kort(); lyd.smell(); r.includes('s') && (!foerste || !r.includes('d')) ? lyd.tyv() : [67, 71, 74].forEach((t, i) => lyd.klokke(t, i * .05, .6, .14)); if (foerste && u < SNU[1]) lyd.virvel(Math.max(.2, (SNU[1] - u) * m.D / 1000)); }
    if (!M.apen && u >= KISTE && !r.includes('_')) {
      M.apen = true; const t = nu.map(i => m.r[i]), ss = t.includes('ss'), dd = t.every(x => x === 'dd'); if (dd) { lyd.stikk?.('gevinst'); lyd.mynter(); lyd.applaus(1.4); } else if (ss && t.length === 1) { lyd.stikk?.('tap'); lyd.kull(); hj.om(.35, () => lyd.latter()); } else { lyd.stikk?.('tyveri'); lyd.mynter(); hj.om(.25, () => lyd.oi()); if (ss) hj.om(.5, () => lyd.kull()); } if (m.a === m.akt.length - 1 && !dd) hj.om(.7, () => lyd.stemme?.(ss && t.length === 1 ? 'tapte-1' : 'stjalet'));
    }
    let k = 0; for (const h of m.h || []) if (h.t === 'kast' && k++ < 2) { lyd.kast(); const hjerte = h.h; hj.om(.45, () => hjerte ? lyd.klokke(84, 0, .3, .08) : lyd.splatt()); }
  }
}

export default {
  musikk: 'vedde',
  spor: (S, hj) => ({ topp: `<h2 id="dstopp"><span>Hvem møter hvem?</span><b class="ur" hidden></b><i hidden></i></h2>` }),
  klar(el, S, hj) { document.querySelector('#klokke')?.remove(); el.classList.toggle('flat', !hj.tre); if (!hj.tre) Object.keys(TING).forEach(tegning); }, // klokka i hjørnet teller hele leken. Vi viser tida de har til å velge
  ramme(m, S, hj) {
    const L = S.spor.lek, M = hj.minne, topp = hj.q('#dstopp'); if (!topp || !L) return; 
    // hvem som leder når omgangen starter: poengtavla pluss det kistene har gitt til nå
    if (M.lo !== L.o) { M.lo = L.o; const v = p => p.poeng + (M.tj?.[p.pid] || 0), l = [...S.spillere].sort((a, b) => v(b) - v(a)); M.leder = l.length > 2 && v(l[0]) > v(l[1]) ? l[0].pid : null; }
    if (m.f === 'avs' || m.f === 'slutt') m.akt.forEach((a, i) => { if (i < m.a || m.f === 'slutt' || m.ua / m.D >= KISTE) for (const n of a) { const k = L.o + '.' + n, v = m.r[n]; if (v.includes('_') || (M.talt ||= {})[k]) continue; M.talt[k] = 1; L.par[n].forEach((p, j) => { (M.tj ||= {})[p] = (M.tj[p] || 0) + (v === 'dd' ? L.pott / 2 : v[j] === 's' && v !== 'ss' ? L.pott : 0); }); } });
    const o = overskrift(m, L, S, hj, M.leder);
    if (o && M.si !== o[0]) { const e = topp.firstElementChild, helt = !M.si || o[0].replace(/<b>.*/, '') !== M.si.replace(/<b>.*/, ''); M.si = o[0]; e.innerHTML = o[0]; const l = e.textContent.length; topp.style.fontSize = l > 30 ? (2.2 * 30 / l).toFixed(2) + 'rem' : ''; topp.className = o[1] || ''; if (helt) { void topp.offsetWidth; topp.classList.add('nytt'); } }
    const bar = topp.lastElementChild, ur = topp.children[1], sek = m.f === 'valg' && /0/.test(m.l) ? Math.max(0, Math.ceil((m.v - m.u) / 1000)) : null; bar.hidden = m.f !== 'valg'; if (m.f === 'valg') bar.style.transform = `scaleX(${klem((m.v - m.u) / 16000)})`; ur.hidden = sek == null; if (sek != null && M.ur !== sek) { M.ur = sek; ur.textContent = sek; if (sek <= 5) { ur.classList.remove('slag'); void ur.offsetWidth; ur.classList.add('slag'); } } lyder(m, L, S, hj);
  },
  fasit(S, hj) {
    const F = S.fasit, b = hj.beste(), n = p => hj.esc(p.navn), topp = b[0], v = p => (F.u[p.pid] || []).filter(x => x[1] === 's' && x[3] > 0).length, alle = Object.values(F.u).flat(), tyv = b.filter(p => v(p)).sort((x, y) => v(y) - v(x) || y.pluss - x.pluss)[0];
    const t = !topp ? 'Kullnissen tok alt sammen!' : alle.every(x => x[1] === 'd') ? 'Alle delte alt! Det er jul!' : v(topp) ? (b[1]?.pluss === topp.pluss && v(b[1]) ? `${n(topp)} og ${n(b[1])} er mestertyver!` : `${n(topp)} er kveldens mestertyv!`) : `Ærlighet varer lengst! ${n(topp)} fikk mest`; void tyv; if (vinnerRom(S.spillere, S.spor.lek?.par || []) >= 0) hj.om(3.1, () => { hj.lyd.mynter(); hj.lyd.applaus(2); });
    return { topp: `<h2 class="gull">${t}</h2>` };
  },

  // --- 2D: det samme huset, med et lite kamera som går tett på paret det gjelder ---
  tegn2d(c, W, H, m, S, hj, dt, siden) {
    const F = S.fase === 'fasit' ? S.fasit : null, L = S.spor.lek, M = hj.minne; if (!L || (!m && !F)) return; const P = L.par.length, { kol, rad } = P === 4 ? { kol: 4, rad: 1 } : oppsett(P), nå = performance.now() / 1000, RB = 8.5, RH = 5.7, X = n => (n % kol) * RB, Y = n => Math.floor(n / kol) * RH, ms = siden * 1000, u = m ? m.u + ms : 0, avs = !F && m?.f === 'avs', nu = avs ? m.akt[m.a] || [] : F && P > 1 && performance.now() / 1000 - (M.fas ??= performance.now() / 1000) > 3 && vinnerRom(S.spillere, L.par) >= 0 ? [vinnerRom(S.spillere, L.par)] : [], ua = avs ? (m.ua + ms) / m.D : 0;
    const K = M.k2 ||= { t: {}, ap: [], v: {} }, T = (k, paa) => { if (!paa) { delete K.t[k]; return -1; } return nå - (K.t[k] ??= nå); }; if (K.o !== L.o + '') { K.o = L.o + ''; K.t = {}; K.ap = []; }
    const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0c0a2c'); gr.addColorStop(1, '#2c2a72'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; for (let i = 0; i < 46; i++) { const y = ((i * 97.3 + nå * (9 + i % 5 * 4)) % (H + 20)) - 10, x = (i * 173.7 + Math.sin(nå * .6 + i) * 14) % W; c.globalAlpha = .25 + .5 * (i % 3) / 2; c.beginPath(); c.arc(x, y, 1 + i % 3, 0, 7); c.fill(); } c.globalAlpha = 1;
    // kameraet. Er huset bare én etasje, er det plass til gavler og litt høyere rom i det brede bildet
    const LEDIG = rad === 1 ? Math.max(0, H / (W / (kol * RB + .45)) - 6.35) : 0, TAK = Math.min(2.5, LEDIG), eks = K.eks = (K.eks ?? 0) + ((nu.length ? 0 : Math.min(1.5, Math.max(0, LEDIG - 2.5))) - (K.eks ?? 0)) * Math.min(1, dt * 6);
    const vis = nu.length ? nu : Array.from({ length: kol * rad }, (_, i) => i), x0 = Math.min(...vis.map(X)) - .35, x1 = Math.max(...vis.map(X)) + RB + .1, y0 = Math.min(...vis.map(Y)) - (nu.length ? .3 : .5 + TAK), y1 = Math.max(...vis.map(Y)) + RH + .15 + eks, z = Math.min(W / (x1 - x0), H / (y1 - y0)), mal = [(x0 + x1) / 2, (y0 + y1) / 2, z], k = K.kam ||= [...mal]; for (let i = 0; i < 3; i++) k[i] += (mal[i] - k[i]) * Math.min(1, dt * 6);
    c.save(); c.translate(W / 2, H / 2); c.scale(k[2], k[2]); c.translate(-k[0], -k[1]); c.lineJoin = c.lineCap = 'round'; const navnet = p => p === KULL ? 'Kullnissen' : S.spillere.find(q => q.pid === p)?.navn || '', ansikt = p => p === KULL ? tegning('kullnisse') : hj.ikon(S.spillere.find(q => q.pid === p)?.fig || 0);
    const skriv = (t, x, y, px, b, farge, { font = '800', kant, midt = 'center' } = {}) => { c.font = font === 'T' ? `400 ${px}px 'Titan One',sans-serif` : `800 ${px}px Figtree,sans-serif`; let q = t; const w = c.measureText(q).width; if (w > b) { px *= Math.max(.72, b / w); c.font = c.font.replace(/[\d.]+px/, px + 'px'); while (q.length > 2 && c.measureText(q).width > b) q = q.replace(/…$/, '').slice(0, -1) + '…'; } c.textAlign = midt; c.textBaseline = 'middle'; if (kant) { c.strokeStyle = kant; c.lineWidth = px * .22; c.strokeText(q, x, y); } c.fillStyle = farge; c.fillText(q, x, y); return c.measureText(q).width; };
    const VEGG = ['#c8913a', '#4f8fa8', '#b95a66', '#6f9e5c', '#8f6fb8', '#c4774a', '#4f9c8c', '#bd7494'];
    // huset
    const bunn = rad * RH + .2 + eks; c.fillStyle = '#b9c8f4'; c.beginPath(); c.moveTo(-60, bunn + 9); for (let x = -60; x <= 100; x += 4) c.lineTo(x, bunn - .35 + Math.sin(x * .7) * .22); c.lineTo(100, bunn + 9); c.fill();
    for (const [i, x] of [-1.9, -4.6, -7.6, -11, kol * RB + 1.6, kol * RB + 4.4, kol * RB + 7.2, kol * RB + 10.8].entries()) { const h = 3.4 + i * 7 % 4 * .55, b = bunn + .05 + i % 3 * .25; c.fillStyle = '#6d3a1e'; c.fillRect(x - .16, b - .7, .32, .7); for (let j = 0; j < 3; j++) { const y = b - .6 - j * h * .24, w = (1.35 - j * .33) * h / 4; c.fillStyle = '#1b5a40'; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x, y - h * .42); c.lineTo(x + w, y); c.fill(); c.fillStyle = '#eef3ff'; c.beginPath(); c.moveTo(x - w * .36, y - h * .27); c.lineTo(x, y - h * .42); c.lineTo(x + w * .36, y - h * .27); c.quadraticCurveTo(x, y - h * .2, x - w * .36, y - h * .27); c.fill(); } }
    if (rad === 1) for (let i = 0; i < kol; i++) { const x = i * RB + 4; c.fillStyle = ['#7d2a22', '#8a5f28', '#2f5a50', '#6f3b26'][i % 4]; c.beginPath(); c.moveTo(x - 4.2, -.25); c.lineTo(x, -2.55); c.lineTo(x + 4.2, -.25); c.fill(); c.strokeStyle = '#eef3ff'; c.lineWidth = .34; c.beginPath(); c.moveTo(x - 4.3, -.25); c.lineTo(x, -2.6); c.lineTo(x + 4.3, -.25); c.stroke(); c.fillStyle = '#ffe2a0'; c.strokeStyle = '#e4d0a8'; c.lineWidth = .13; c.beginPath(); c.arc(x, -1.15, .5, 0, 7); c.fill(); c.stroke(); c.lineWidth = .07; c.beginPath(); c.moveTo(x - .5, -1.15); c.lineTo(x + .5, -1.15); c.moveTo(x, -1.65); c.lineTo(x, -.65); c.stroke(); }
    c.fillStyle = '#6d3a1e'; c.beginPath(); c.roundRect(-.35, -.3, kol * RB + .3, rad * RH + .5 + eks, .3); c.fill(); c.fillStyle = '#eef3ff'; c.beginPath(); c.roundRect(-.5, -.5, kol * RB + .6, .42, .2); c.fill();
    for (let n = 0; n < kol * rad; n++) {
      const x = X(n), y = Y(n), par = L.par[n], tom = !par || par.every(p => p === KULL), aktiv = nu.includes(n), B = 8, HO = 5.3 + eks, sist = []; c.save(); c.translate(x, y); c.beginPath(); c.roundRect(0, 0, B, HO, .22); c.save(); c.clip(); const g = c.createLinearGradient(0, 0, 0, HO); g.addColorStop(0, '#2a1420'); g.addColorStop(.25, VEGG[(n * 3 + (n / kol | 0)) % 8]); g.addColorStop(1, '#2a1420'); c.fillStyle = g; c.fillRect(0, 0, B, HO); c.fillStyle = '#ffffff12'; for (let i = 0; i < 8; i += 1) c.fillRect(i, 0, .5, 4 + eks); c.fillStyle = '#8a4c27'; c.fillRect(0, 3.95 + eks, B, 1.4); c.fillStyle = '#a0602f'; c.fillRect(0, 3.95 + eks, B, .12); c.save(); c.translate(0, eks);
      const r = m?.r?.[n] || (F && !tom ? par.map(p => { const h = F.u[p]?.at(-1); return h ? h[1] : F.u[par[1 - par.indexOf(p)]]?.at(-1)?.[2] || '_'; }).join('') : '__'), ferdig = !!F || m?.f === 'slutt' || (avs && m.akt.findIndex(a => a.includes(n)) < m.a) || (aktiv && ua >= KISTE), aa = ferdig && !r.includes('_'), ta = T('apen' + n, aa), vise = F || m?.f === 'slutt' || aktiv || aa;
      if (!tom) {
        // kista
        const uro = aktiv && !aa ? klem((ua - .08) / .56) ** 2 : 0, kx = 4 + Math.sin(nå * 41 + n) * .05 * uro, ky = 2.02 - Math.abs(Math.sin(nå * 29)) * .06 * uro; c.fillStyle = '#1c7a4a'; c.beginPath(); c.moveTo(2.7, 3.62); c.lineTo(5.3, 3.62); c.lineTo(5.65, 4.75); c.lineTo(2.35, 4.75); c.fill(); c.strokeStyle = '#ffc93c'; c.lineWidth = .1; c.beginPath(); c.moveTo(2.7, 3.68); c.lineTo(5.3, 3.68); c.moveTo(2.36, 4.72); c.lineTo(5.64, 4.72); c.stroke();
        const borte = aa && r === 'ss' ? myk((ta - .8) / .5) : 0; if (aa && ta < 1.2) { const a = c.createRadialGradient(4, 2.6, .1, 4, 2.6, 3.4); a.addColorStop(0, r === 'ss' ? '#8a3ad0cc' : '#ffe9a0dd'); a.addColorStop(1, '#ffe9a000'); c.globalAlpha = 1 - klem(ta / 1.2); c.fillStyle = a; c.fillRect(0, -1, 8, 6); c.globalAlpha = 1; }
        if (borte < 1) { c.save(); c.translate(kx + borte * 5, ky - Math.sin(borte * 3.14) * 1.2); c.rotate(Math.sin(nå * 37) * .03 * uro + borte * .5); c.drawImage(tegning(aa ? (r === 'ss' || ta > .25 ? 'tom' : 'aapen') : 'kiste'), -1.1, 0, 2.2, 1.835); if (aa && r === 'ss') { const s = sprett(klem(ta / .3)) * 1.7; c.drawImage(tegning('kullnisse'), -s / 2, -.2 - s * .62, s, s); } c.restore(); }
        if (!aa) { c.fillStyle = '#4a1020'; c.strokeStyle = '#ffc93c'; c.lineWidth = .07; c.beginPath(); c.roundRect(3.15, 3.92, 1.7, .62, .14); c.fill(); c.stroke(); skriv(hj.tall(L.pott), 4, 4.25, .5, 1.5, '#ffe9a0', { font: 'T' }); }
        // spillerne
        par.forEach((p, j) => {
          const sete = n * 2 + j, fx = j ? 6.42 : 1.58, v = r[j], d = j ? 1 : -1, vant = aa && v === 's' && r !== 'ss' || aa && r === 'dd', tapt = aa && !vant, hopp = vant ? Math.abs(Math.sin(nå * 7 + j)) * .3 : 0, fall = tapt ? klem(ta / .35) : 0; c.save(); c.translate(fx, 3.15 - hopp + fall * .42); c.rotate(d * fall * .95); c.drawImage(ansikt(p), -.92, -.92, 1.84, 1.84); c.restore();
          const ry = L.ry?.[p], sum = F ? S.spillere.find(q => q.pid === p)?.pluss ?? null : aa ? (r === 'dd' ? L.pott / 2 : v === 's' && r !== 'ss' ? L.pott : 0) : null, last = m?.f === 'valg' && m.l[sete] === '1', nx = j ? 6 : 2, tp = T('laas' + sete, last), pw = 3.8; c.fillStyle = last ? '#ffc928' : '#10143c'; c.strokeStyle = sum ? '#ffc93c' : '#ffffff40'; c.lineWidth = .06; c.beginPath(); c.roundRect(nx - pw / 2, 4.55, pw, .68, .33); c.fill(); c.stroke();
          const ik = last ? 'laas' : ry && !F ? (RYKTE[ry[0]][1] ? 'maske' : 'hjerte') : null, iw = ik ? .56 : 0, ts = sum == null ? '' : sum ? '+' + hj.tall(sum) : '0', tb = ts ? (c.font = "400 .48px 'Titan One',sans-serif", c.measureText(ts).width + .12) : 0; if (last) { const s = .2 * (1 + .8 * Math.max(0, 1 - tp / .25)), lx = nx - pw / 2 + .42; c.strokeStyle = c.fillStyle = '#1c1430'; c.lineWidth = s * .42; c.beginPath(); c.arc(lx, 4.86, s * .55, Math.PI, 0); c.stroke(); c.beginPath(); c.roundRect(lx - s * .85, 4.86, s * 1.7, s * 1.15, s * .3); c.fill(); } else if (ik) c.drawImage(tegning(ik), nx - pw / 2 + .1, 4.62, .54, .54); skriv(navnet(p), nx - pw / 2 + .12 + iw + (pw - .24 - iw - tb) / 2, 4.91, .47, pw - .3 - iw - tb, last ? '#1c1430' : '#fff'); if (ts) skriv(ts, nx + pw / 2 - .16, 4.92, .48, tb, sum ? '#ffc928' : '#9aa3cf', { font: 'T', midt: 'right' });
          // skiltet
          if (vise) { const ts2 = T('snu' + sete, v !== '_'), e = ts2 < 0 ? 0 : klem(ts2 / .4), inn = sprett(klem(T('opp' + sete, true) / .35)), sx = Math.cos(e * Math.PI), s = 1.75 * inn * (1 + .25 * Math.sin(e * Math.PI)); c.save(); c.translate(j ? 5.55 : 2.45, 1.32 + (1 - inn) * 1.5 + fall * .3); c.rotate(d * (.06 + fall * .35)); c.strokeStyle = '#a86a34'; c.lineWidth = .14; c.beginPath(); c.moveTo(0, s * .4); c.lineTo(d * .25, s * .4 + .75); c.stroke(); c.scale(Math.max(.03, Math.abs(sx)), 1); c.drawImage(tegning(e > .5 ? (v === 's' ? 'maske' : 'hjerte') : 'spm'), -s / 2, -s / 2, s, s); c.restore(); } else T('opp' + sete, false);
          // myntene
          if (aa && ta < 1.5 && vant) for (let i = 0; i < (r === 'dd' ? 9 : 18); i++) { const q = (ta - i * .035) / .55; if (q <= 0 || q >= 1) continue; const s = .42; c.drawImage(tegning('mynt'), 4 + (fx - 4) * q - s / 2, 2.6 + (3 - 2.6) * q - Math.sin(q * Math.PI) * 1.7 - s / 2, s, s); }
          // boblene
          const b = m?.f === 'valg' && m.b.find(q => q[0] === sete), tekst = b ? BOBLER[b[1]][0] : m?.f === 'par' && L.o && ry && m.o === L.o ? `${RYKTE[ry[0]][0]} ${navnet(ry[1])}` : ''; if (tekst) {
            if (K.v[sete] !== tekst + (b ? b[2] : '')) { K.v[sete] = tekst + (b ? b[2] : ''); delete K.t['b' + sete]; } const e = sprett(klem(T('b' + sete, true) / .22)), type = b ? BOBLER[b[1]][1] : RYKTE[ry[0]][1] ? 't' : 'l', ord = tekst.split(' '); let l = [tekst]; c.font = '800 .42px Figtree,sans-serif'; if (c.measureText(tekst).width > 2.6 && ord.length > 1) { let best = 99; for (let i = 1; i < ord.length; i++) { const q = [ord.slice(0, i).join(' '), ord.slice(i).join(' ')], w = Math.max(...q.map(t => c.measureText(t).width)); if (w < best) { best = w; l = q; } } } const w = Math.min(3.5, Math.max(...l.map(t => c.measureText(t).width)) + .55), h = l.length * .5 + .32, bs = Math.min(1 + .3 * eks / 1.5, 3.86 / w), bx = Math.max(w * bs / 2 + .08, Math.min(B - w * bs / 2 - .08, j ? 6.15 : 1.85));
            sist.push(() => { c.save(); c.translate(bx, 2.12 + eks); c.scale(e * bs, e * bs); c.fillStyle = b ? '#fffdf6' : '#1a1f52'; c.strokeStyle = type === 'l' ? '#27b562' : type === 't' ? '#e8243c' : '#1c143055'; c.lineWidth = .1; c.beginPath(); c.roundRect(-w / 2, -h, w, h, .3); c.moveTo(-.2, -.02); c.lineTo(d * .3, .3); c.lineTo(.2, -.02); c.stroke(); c.fill(); l.forEach((t, i) => skriv(t, 0, -h + .18 + .5 * (i + .5), .42, w - .4, b ? '#1c1430' : '#fff')); c.restore(); });
          } else T('b' + sete, false);
        });
        if (aa && r === 'ss' && ta < 1.4) for (let i = 0; i < 9; i++) { const a = i / 9 * 6.283, q = klem(ta / .9), s = .45; c.globalAlpha = 1 - q * .6; c.drawImage(tegning('kull'), 4 + Math.cos(a) * 2.6 * q - s / 2, 2.2 + Math.sin(a) * 1.2 * q + q * q * 1.8 - s / 2, s, s); } c.globalAlpha = 1;
      }
      c.restore();
      // kappe og forheng
      const P0 = Math.min(.2, 1.3 / P), vil = tom ? 0 : F || m.f !== 'par' ? 1 : m.o !== L.o ? 0 : +(u / 1000 > (m.o ? 1.15 : 1) + n * P0), ap = K.ap[n] = (K.ap[n] ?? 0) + ((vil ? 1 : 0) - (K.ap[n] ?? 0)) * Math.min(1, dt * 6), fb = .55 + (1 - ap) * 3.5; for (const d of [0, 1]) { const x2 = d ? B - fb : 0; c.fillStyle = '#b3122c'; c.fillRect(x2, 0, fb, 4.5 + eks); c.fillStyle = '#7a0a20'; for (let i = 0; i < 6; i++) c.fillRect(x2 + fb * (i + .55) / 6, 0, fb / 15, 4.5 + eks); c.fillStyle = '#ffc93c'; c.fillRect(x2, 4.4 + eks, fb, .16); }
      c.fillStyle = '#c81934'; c.beginPath(); c.moveTo(0, 0); c.lineTo(B, 0); for (let i = 5; i > 0; i--) c.quadraticCurveTo((i - .5) * B / 5, 1.05, (i - 1) * B / 5, .38); c.fill(); c.strokeStyle = '#ffc93c'; c.lineWidth = .09; c.beginPath(); c.moveTo(0, .38); for (let i = 1; i <= 5; i++) c.quadraticCurveTo((i - .5) * B / 5, 1.05, i * B / 5, .38); c.stroke();
      const mork = K.v['m' + n] = (K.v['m' + n] ?? 0) + ((nu.length && !aktiv ? .72 : 0) - (K.v['m' + n] ?? 0)) * Math.min(1, dt * 6); if (mork > .01) { c.fillStyle = `rgba(6,4,24,${mork})`; c.fillRect(0, 0, B, HO); }
      c.restore(); c.strokeStyle = aktiv ? '#ffd257' : '#e4d0a8'; c.lineWidth = aktiv ? .16 : .12; c.beginPath(); c.roundRect(0, 0, B, HO, .22); c.stroke(); sist.forEach(f => f()); c.restore();
    }
    // snøballer og hjerter
    for (const h of m?.h || []) if (h.t === 'kast' && avs && !(K.sett ||= new WeakSet()).has(h)) { K.sett.add(h); if ((K.kast ||= []).length < 7) K.kast.push({ s: h.s, h: h.h, t0: nå, x: Math.random() * 8 - 4, tx: Math.random() * 1.5 - .75, ty: Math.random() * 1.3 - .35 }); } K.kast = (K.kast || []).filter(q => nå - q.t0 < .75); for (const q of K.kast) { const n = q.s >> 1, e = klem((nå - q.t0) / .45), x = X(n) + (q.s % 2 ? 6.42 : 1.58) + q.tx, y = Y(n) + 3 + q.ty, s = (1 - e * .4) * .9 + (e >= 1 ? .5 : 0); c.globalAlpha = e < 1 ? 1 : 1 - (nå - q.t0 - .45) / .3; c.drawImage(tegning(q.h ? 'sendhjerte' : 'ball'), x + q.x * (1 - e) - s / 2, y + (1 - e) * 4 - Math.sin(e * Math.PI) * 1.5 - s / 2, s, s); } c.globalAlpha = 1;
    c.restore();
  },
};
