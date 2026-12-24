// Teksten, lyden og 2D-utgaven av Lykkehjulet. Hjulet regnes ut her med den samme fysikken som på serveren, så hvert klikk lyder akkurat når piggen smetter forbi tunga.
import { FELT, N, SYM, TYV, SLIPP, TUNGE, lagSpinn, tomgang, innsats, netto } from './hjulet.js';
import { IKON } from './ikoner.js';
const bilde = [], tegning = i => bilde[i] ||= Object.assign(new Image(), { src: 'data:image/svg+xml,' + encodeURIComponent(IKON[i].replace('<svg ', '<svg width="200" height="200" ')) });
const klem = x => Math.max(0, Math.min(1, x)), glatt = x => { x = klem(x); return x * x * (3 - 2 * x); }, G = m => SYM[m].ganger, ikon = i => `<span class="ikon">${IKON[i]}</span>`;
const fortegn = (hj, v) => (v > 0 ? '+' : v < 0 ? '−' : '') + hj.tall(Math.abs(v)), liste = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' og ' + l.at(-1);
const bord = gull => `<div class="hbord${gull ? ' gull' : ''}">${SYM.slice(0, 4).map((s, i) => `<div class="hkort hk${i}" style="--f:${s.farge};--m:${s.mork}">${ikon(i)}<b class="hgange">×${s.ganger * (gull ? 2 : 1)}</b><b class="hsum"></b><span class="hfolk"></span></div>`).join('')}</div>`;
// Hvem som ligger på hvert felt: [[pid, poeng], …] med den største innsatsen først
const felter = m => [0, 1, 2, 3].map(i => Object.entries(m.s).filter(([, s]) => +s[i]).map(([p, s]) => [p, s[i] * m.v[p] * (s[4] ? 2 : 1)]).sort((a, b) => b[1] - a[1]));

function si(hj, nokkel, html, klasse = '') { const h = hj.q('#htopp'); if (!h || hj.minne.sagt === nokkel) return; hj.minne.sagt = nokkel; h.innerHTML = html; h.className = klasse; void h.offsetWidth; h.classList.add('nytt'); }
function visBord(m, S, hj) {
  const M = hj.minne, n = JSON.stringify(m.s); if (M.bord === n) return; const ny = M.bord != null; M.bord = n; const F = felter(m), gammel = M.F || [[], [], [], []]; M.F = F;
  F.forEach((l, i) => {
    const el = hj.q('.hk' + i); if (!el) return; const sum = l.reduce((a, x) => a + x[1], 0), for_ = gammel[i].reduce((a, x) => a + x[1], 0), plass = 4; if (sum === for_ && l.length === gammel[i].length) return;
    el.querySelector('.hfolk').innerHTML = l.slice(0, l.length > plass ? plass - 1 : plass).map(([p]) => hj.figur(hj.spiller(p)?.fig ?? 0)).join('') + (l.length > plass ? `<i>+${l.length - plass + 1}</i>` : ''); el.querySelector('.hsum').textContent = sum ? hj.tall(sum) : ''; el.classList.toggle('har', sum > 0);
    if (ny && sum > for_) { el.classList.remove('dunk'); void el.offsetWidth; el.classList.add('dunk'); }
  });
}
// Feltet som er under tunga akkurat nå: kortet lyser, og navnet står øverst
function visNaa(hj, i) { for (let j = 0; j < 4; j++) hj.q('.hk' + j)?.classList.toggle('naa', j === i); hj.q('.hbord')?.classList.toggle('tyv', i === TYV); }
function klikk(hj, i, v, gull) { // sakte klikk: hvert symbol har sin tone, krona er høyest og tyven skurrer
  const { lyd, minne: M } = hj; if (M.f !== 'snurr') return; lyd.hjul?.(); lyd.stoy({ l: .045, f: 1500, til: 700, v: .34, q: 1.4 }); lyd.klokke([64, 67, 71, 79, 58][i], .005, i === TYV ? .3 : .55, i === 3 ? .3 : .2, i === TYV ? 'triangle' : 'sine'); lyd.spenning?.(klem(1 - v / 7)); visNaa(hj, i);
  si(hj, 'n' + M.nr++, `${ikon(i)}${SYM[i].navn}${i === TYV ? '!' : ` ×${G(i) * (gull ? 2 : 1)}`}`, 'naa s' + i);
}

export default {
  musikk: 'kasino',
  spor: (S, hj) => ({ topp: `<h2 id="htopp"></h2>`, ned: bord(S.spor.lek.gull) }),
  ramme(m, S, hj) {
    const { lyd, minne: M } = hj, gull = S.spor.lek.gull, ny = M.f !== m.f, forst = M.f == null, sek = Math.ceil(m.i / 1000), navn = p => `<b>${hj.esc(hj.spiller(p)?.navn || 'Noen')}</b>`, ansikt = p => hj.figur(hj.spiller(p)?.fig ?? 0); M.f = m.f; M.nr ??= 0;
    document.querySelector('#klokke')?.remove(); // klokka teller hele omgangen, og ville tikket og ropt midt i spinnet. Vi har vår egen, som teller til bordet stenger
    const lagt = Object.values(m.s).reduce((a, s) => a + [...s.slice(0, 4)].reduce((x, y) => x + +y, 0), 0); if (m.f === 'sats' && lagt > (M.lagt || 0) && !forst) lyd.sjetong?.(); M.lagt = lagt; visBord(m, S, hj);
    if (ny) { visNaa(hj, -1); M.siden = m.t; }
    if (m.f === 'sats') {
      si(hj, 'sats', gull ? '<span>GULLSPINN! Alt er verdt dobbelt</span><i class="sek"></i>' : '<span>Hvor stopper hjulet? Legg sjetonger!</span><i class="sek"></i>', gull ? 'gullt' : ''); if (ny && gull && !forst) lyd.gull?.(); if (ny) lyd.spenning?.(0);
      const e = hj.q('.sek'); if (e && e.textContent !== String(sek)) { e.textContent = sek; e.classList.toggle('snart', sek < 4); if (sek < 4 && sek > 0) { lyd.tikk?.(); e.animate?.([{ transform: 'scale(1.45)' }, { transform: 'scale(1)' }], 260); } }
    }
    if (m.f === 'dra') { si(hj, 'dra', `${ansikt(m.drar)}<span>${navn(m.drar)} drar i hjulet!</span>`); if (ny) { lyd.virvel?.(1.6); lyd.sus?.(); } if (m.tar && !M.tar) { M.tar = 1; lyd.stoy({ l: .5, f: 240, til: 420, v: .3, q: 5 }); } }
    if (m.f === 'snurr') {
      if (ny) { lyd.sus2?.(); lyd.dunk?.(); lyd.spenning?.(.2); M.sp = lagSpinn(m.fra, m.v0); M.sp.ved = (t, c, v) => M.ko.push([t, c, v]); M.ko = []; M.sist = -1; }
      const u = (m.t - m.t0) / 1000; M.sp.til(u + .24); const mellom = M.sp.v > 0 ? 1 / M.sp.v : 1;
      for (const [t, c, v] of M.ko.splice(0)) { const om = t - u; if (om < -.12) continue; if (v < 7.4) { const i = FELT[((c % N) + N) % N]; hj.om(Math.max(0, om), () => klikk(hj, i, v, gull)); } else if (t - M.sist > .046) { M.sist = t; const h = klem((v - 7) / 40); lyd.stoy({ t: Math.max(0, om), l: .035, f: 1500 + 900 * h, v: .24 - .1 * h, q: 1.8 }); } } void mellom;
      if (u < 4) {
        const n = Object.values(m.s).filter(s => s[4]).length; if (u < 1.1) si(hj, 'kraft', m.selv ? '<span>Der gikk det av seg selv!</span>' : `<span>${m.kraft > 82 ? 'For et drag!' : m.kraft > 50 ? 'Der snurrer det!' : 'Et forsiktig lite dytt'}</span><i class="maaler"><i style="--k:${m.kraft}%"></i></i>`);
        else { si(hj, 'doble', '<span>Tør du å doble?</span><span class="dbl"></span><i class="sek"></i>', 'dobl'); const e = hj.q('.sek'); if (e) e.textContent = sek; if (n !== M.dbl) { M.dbl = n; const d = hj.q('.dbl'); if (d) d.innerHTML = Object.entries(m.s).filter(([, s]) => s[4]).slice(0, 6).map(([p]) => ansikt(p)).join(''); } }
      } else if (M.sp.v > 7.4) si(hj, 'stengt', '<span>Ingen flere innsatser!</span>');
      if (M.sp.v < 2.6 && M.sp.v > 0 && !(M.slag > m.t)) { M.slag = m.t + 640; lyd.hjerte?.(); }
    }
    for (const h of m.h || []) if (h.t === 'doble') { M.opp = (M.opp || 0) + 1; lyd.stas?.(Math.min(7, M.opp)); } else if (h.t === 'kast') { lyd.kast?.(); hj.om(.5, () => lyd.splatt?.()); }
    if (m.f === 'ut' && ny) {
      const i = FELT[m.felt], v = Object.entries(m.s).map(([p, s]) => [p, netto([...s.slice(0, 4)].map(Number), m.v[p], s[4], gull, i), +s[i]]).filter(x => x[2]).sort((a, b) => b[1] - a[1]); visNaa(hj, i); hj.q('.hk' + i)?.classList.add('vant'); hj.q('.hbord')?.classList.add('ferdig'); lyd.spenning?.(0);
      si(hj, 'ut', `${ikon(i)}<span>${v.length ? `${SYM[i].navn}! ${v.length === 1 ? `${navn(v[0][0])} får` : v.length < 4 ? `${liste(v.map(x => navn(x[0])))} får` : `${v.length} spillere traff`}${v.length < 4 ? ` ${G(i) * (gull ? 2 : 1)} ganger innsatsen` : '!'}` : `${SYM[i].navn}! Men der lå det ingen sjetonger …`}</span>`, 'vant s' + i);
      if (v.length) { lyd.stikk?.(i > 1 ? 'jackpot' : 'gevinst'); hj.om(.15, () => lyd.jubel?.()); if (i === 3) hj.om(1.1, () => lyd.stemme?.('jackpot')); for (let j = 0; j < 14; j++) hj.om(.85 + j * .085, () => lyd.mynt?.(j)); hj.om(2.1, () => lyd.kasse?.()); } else { lyd.stikk?.('tap'); hj.om(.2, () => lyd.oi?.()); }
    }
    if (m.f === 'tyv') {
      const u = (m.t - m.t0) / 1000, offer = Object.keys(m.s).filter(p => p !== m.tyv).length; if (ny) { visNaa(hj, TYV); lyd.alarm?.(); lyd.stikk?.('ran'); lyd.spenning?.(1); hj.om(3.4, () => lyd.stikk?.('tyveri')); hj.om(4.2, () => offer && lyd.stemme?.('stjalet')); hj.om(4.6, () => lyd.latter?.()); [.5, .68, .88, 1.1, 1.36, 1.68].forEach((t, j) => hj.om(t, () => lyd.tone?.(j % 4))); hj.om(2.05, () => { lyd.tyv?.(); lyd.gong?.(); }); }
      if (u < 2.02) si(hj, 'hvem', `${ikon(TYV)}<span>TYVEN! Hvem tar alt på bordet?</span>`, 'rod'); else if (u < 4.15) si(hj, 'tyv', `${ansikt(m.tyv)}<span>${navn(m.tyv)} er tyven!</span>`, 'rod'); else { si(hj, 'sekk', `${ansikt(m.tyv)}<span>${offer ? `${navn(m.tyv)} tar` : 'Tomt bord! Tyven finner'} <b class="tell">0</b> poeng</span>`, 'rod'); const e = hj.q('.tell'), x = Math.round(m.sekk * klem((u - 4) / 2.3) / 10) * 10; if (e && e.textContent !== hj.tall(x)) { e.textContent = hj.tall(x); lyd.mynt?.(Math.floor(12 * x / m.sekk)); hj.q('.hbord')?.classList.toggle('tomt', u > 5.6); } }
    }
  },
  fasit(S, hj) {
    const F = S.fasit, gull = S.spor.lek.gull, best = [...S.spillere].filter(p => p.pluss > 0).sort((a, b) => b.pluss - a.pluss), navn = p => `<b>${hj.esc(p?.navn || 'Noen')}</b>`; if (F.felt == null) return { topp: '<h2>Hjulet rakk ikke å stoppe</h2>', ned: '' };
    const i = FELT[F.felt], lapp = p => `<div class="lapp">${hj.figur(p.fig)}<span>${hj.esc(p.navn)} <i>${fortegn(hj, p.pluss)}</i></span></div>`;
    if (F.tyv) { const tap = [...S.spillere].filter(p => p.pluss < 0).sort((a, b) => a.pluss - b.pluss), t = S.spillere.find(p => p.pid === F.tyv); return { topp: `<h2 class="rod">${hj.figur(t?.fig ?? 0)}<span>${navn(t)} stakk av med ${hj.tall(F.sekk)} poeng!</span></h2>`, ned: tap.length ? `<div class="lapper tapte">${tap.slice(0, tap.length > 5 ? 4 : 5).map(lapp).join('')}${tap.length > 5 ? `<div class="lapp"><span>og ${tap.length - 4} til</span></div>` : ''}</div>` : '<div class="pille">Ingen hadde satset noe, så Nissen ga tyven en trøstepenge</div>' }; }
    return { topp: `<h2 class="vant s${i}">${ikon(i)}<span>${best.length ? `${navn(best[0])} vant ${hj.tall(best[0].pluss)} poeng!` : Object.values(F.s).some(s => +s[i]) ? `${SYM[i].navn}! Men det ble ikke pluss for noen` : `${SYM[i].navn}! Ingen hadde satset på den`}</span></h2>`, ned: best.length > 1 ? `<div class="lapper">${best.slice(0, best.length > 5 ? 4 : 5).map(lapp).join('')}${best.length > 5 ? `<div class="lapp"><span>og ${best.length - 4} til</span></div>` : ''}</div>` : best.length ? '' : `<div class="pille">${gull ? 'Det var det siste spinnet' : 'Neste spinn blir bedre!'}</div>` };
  },

  // --- 2D: hjulet på et lerret, med folk på begge sider. Når det går sakte, går vi tett på tunga ---
  tegn2d(c, W, H, m, S, hj, dt, siden) {
    const M = hj.minne, F = S.fase === 'fasit' ? S.fasit : null, D = M.d2 ||= { zoom: 0, boy: 0, bf: 0, sist: 0, glod: 0, bit: [], felt: -1 }, gull = S.spor.lek.gull, t = m ? m.t / 1000 + Math.min(.4, siden) : 0, naa = performance.now() / 1000; let f = 0, v = .34, cc;
    if (F) { f = F.hvile ?? 0; v = 0; } else if (m?.v0 != null) { D.sp ||= lagSpinn(m.fra, m.v0); if (m.f === 'snurr') { D.sp.til(t - m.t0 / 1000); } else D.sp.til(D.sp.t + dt * 1.0001); f = D.sp.f; v = D.sp.v; cc = D.sp.c; } else f = tomgang(S.spor.lek.base, t);
    cc ??= Math.floor(f + (F ? .25 : 0)); const i = ((cc % N) + N) % N, s0 = FELT[i], ferdig = !!F && F.felt != null || m?.f === 'ut' || m?.f === 'tyv', sakte = m?.f === 'snurr' && v < 5.5 && !F, tyv = F ? F.tyv : m?.tyv;
    const w = c.createLinearGradient(0, 0, 0, H); w.addColorStop(0, tyv ? '#4a0614' : '#131b52'); w.addColorStop(1, tyv ? '#1a0208' : '#2a1238'); c.fillStyle = w; c.fillRect(0, 0, W, H); for (let x = 0, b = W / 30; x < W; x += b) { c.fillStyle = Math.round(x / b) % 2 ? '#ffffff09' : '#00000022'; c.fillRect(x, 0, b, H); }
    for (const q of [0, 1]) for (let j = 0; j < 3; j++) { const b = W * .035, x = q ? W - (j + 1) * b : j * b, g = c.createLinearGradient(x, 0, x + b, 0); g.addColorStop(0, '#5c0716'); g.addColorStop(.5, '#c2203a'); g.addColorStop(1, '#5c0716'); c.fillStyle = g; c.fillRect(x, 0, b + 1, H); }
    c.fillStyle = '#5a2c14'; c.fillRect(0, H * .9, W, H * .1); c.fillStyle = '#e0a02c'; c.fillRect(0, H * .9, W, H * .012);
    D.zoom += ((sakte && v < 3.4 ? 1 : 0) - D.zoom) * Math.min(1, dt * (sakte ? 1.6 : 6)); const R = Math.min(H * .43, W * .24), z = 1 + 1.15 * glatt(D.zoom), cx = W / 2, cy = H * .53; c.save(); c.translate(cx, H * .42 * (z - 1) / 1.15 * .62 + cy); c.scale(z, z); c.translate(0, (z - 1) * R * .08);
    // foten
    c.fillStyle = '#7a4220'; c.beginPath(); c.moveTo(-R * .28, 0); c.lineTo(R * .28, 0); c.lineTo(R * .62, H * .45); c.lineTo(-R * .62, H * .45); c.fill();
    const g = c.createRadialGradient(0, 0, R * .8, 0, 0, R * 1.08); g.addColorStop(0, gull ? '#8a5200' : '#5c0a18'); g.addColorStop(.7, gull ? '#ffcf4a' : '#c41c36'); g.addColorStop(1, gull ? '#a86a08' : '#7a0c20'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, R * 1.08, 0, 7); c.fill();
    for (let j = 0; j < 32; j++) { const a = j / 32 * 6.283, p = ferdig ? Math.floor(naa * 6 + j) % 2 : (j + Math.floor(naa * (m?.f === 'snurr' ? 5 + Math.min(20, v) : 5))) % 4 < 2; c.fillStyle = p ? (tyv ? '#ff5a40' : '#fff3c4') : '#8a5a1c'; c.beginPath(); c.arc(Math.sin(a) * R * 1.03, -Math.cos(a) * R * 1.03, R * .024, 0, 7); c.fill(); }
    c.save(); c.rotate((f + SLIPP) * Math.PI * 2 / N); const st = Math.PI * 2 / N;
    for (let j = 0; j < N; j++) { const s = FELT[j]; c.save(); c.rotate(-(j + .5) * st); const her = j === i && (ferdig || sakte); c.fillStyle = her && ferdig && Math.sin(naa * 9) > 0 ? '#fff0b0' : SYM[s].farge; c.globalAlpha = 1; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R * .97, -Math.PI / 2 - st / 2, -Math.PI / 2 + st / 2); c.fill(); if ((ferdig || sakte) && !her) { c.fillStyle = ferdig ? '#0009' : '#0005'; c.fill(); } c.strokeStyle = '#ffcf5a'; c.lineWidth = R * .008; c.stroke();
      if (v < 24) { const q = R * (her ? .2 : .165); c.drawImage(tegning(s), -q / 2, -R * .87 - (q - R * .165) / 2, q, q); if (s !== TYV) { c.fillStyle = '#fff4dc'; c.font = `400 ${R * .105}px 'Titan One',sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(G(s) * (gull ? 2 : 1)), 0, -R * .61); } } c.restore(); }
    for (let j = 0; j < N; j++) { const a = j * st; c.fillStyle = '#ffe08a'; c.beginPath(); c.arc(-Math.sin(a) * R * .95, -Math.cos(a) * R * .95, R * .018, 0, 7); c.fill(); }
    const n = c.createRadialGradient(-R * .08, -R * .1, 0, 0, 0, R * .34); n.addColorStop(0, '#fff2b0'); n.addColorStop(.5, '#ffc93c'); n.addColorStop(1, '#a8640a'); c.fillStyle = n; c.beginPath(); c.arc(0, 0, R * .32, 0, 7); c.fill(); c.fillStyle = '#c41c36'; c.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? .1 : .22, a = j * Math.PI / 5; c.lineTo(Math.sin(a) * R * r, -Math.cos(a) * R * r); } c.fill(); c.restore();
    // lærtunga
    const x = f - cc, vil = x > 1 - TUNGE ? klem((x - 1 + TUNGE) / TUNGE) : 0; D.bf += (-D.boy * 900 - D.bf * 13) * Math.min(dt, .03); D.boy += D.bf * Math.min(dt, .03); if (vil > D.boy) { D.boy = vil; D.bf = 0; } const b = v > 9 ? .7 + .25 * Math.sin(naa * 80) : D.boy; c.strokeStyle = '#8a4a1c'; c.lineCap = 'round'; c.lineWidth = R * .07; c.beginPath(); c.moveTo(0, -R * 1.12); c.quadraticCurveTo(R * .01, -R * 1.02, R * .075 * b, -R * (.92 + .015 * Math.abs(b))); c.stroke(); c.fillStyle = '#ffc93c'; c.beginPath(); c.arc(0, -R * 1.12, R * .055, 0, 7); c.fill(); c.restore();
    if (D.bilde !== (ferdig ? 1 : 0)) { D.bilde = ferdig ? 1 : 0; if (ferdig && s0 !== TYV && !F) for (let j = 0; j < 70; j++) D.bit.push({ x: W / 2, y: H * .2, vx: (Math.random() - .5) * W * .9, vy: -Math.random() * H * .7, f: ['#ffc928', '#fff', SYM[s0].farge][j % 3], r: Math.random() * 6 }); }
    // spillerne, med sjetongene sine
    if (D.zoom < .6) { c.globalAlpha = 1 - D.zoom / .6; const l = S.spillere, h = Math.ceil(l.length / 2), sats = F ? F.s : m?.s || {}, kol = h <= 6 ? 1 : h <= 14 ? 2 : 3, rad = Math.ceil(h / kol), bh = Math.min(H * .23, H * .84 / rad), r = bh * .40, bw = W * .235 / kol; c.textBaseline = 'middle'; l.forEach((p, j) => { const v = j < h, q = v ? j : j - h, k = Math.floor(q / rad), x = v ? W * .125 + k * bw + bw * .22 : W * .875 - k * bw - bw * .22, y = H * .5 + (q % rad - (rad - 1) / 2) * bh, e = p.pid === tyv ? Math.sin(naa * 14) * r * .08 : 0; c.drawImage(hj.ikon(p.fig), x - r + e, y - r, r * 2, r * 2); if (p.pid === tyv) c.drawImage(tegning(TYV), x - r * .7 + e, y - r * .8, r * 1.4, r * 1.4); c.textAlign = v ? 'left' : 'right'; const tx = x + (v ? 1 : -1) * r * 1.25, pl = F && S.spillere.find(a => a.pid === p.pid)?.pluss; if (kol < 3) { c.fillStyle = '#fff'; c.font = `800 ${bh * .29}px Figtree,sans-serif`; c.fillText(p.navn, tx, y - bh * .17, bw * .74); if (pl) { c.fillStyle = pl > 0 ? '#ffd23f' : '#ff9a9a'; c.font = `400 ${bh * .33}px 'Titan One',sans-serif`; c.fillText(fortegn(hj, pl), tx, y + bh * .19, bw * .74); } } if (!F && sats[p.pid]) { let q = 0; [...sats[p.pid].slice(0, 4)].forEach((a, i) => { for (let j = 0; j < +a; j++) { c.fillStyle = SYM[i].farge; c.strokeStyle = '#fff'; c.lineWidth = r * .07; c.beginPath(); c.arc(tx + (v ? 1 : -1) * (q++ + .5) * r * .42, y + bh * .2, r * .24, 0, 7); c.fill(); c.stroke(); } }); if (sats[p.pid][4]) { c.fillStyle = '#ffd23f'; c.font = `400 ${bh * .24}px 'Titan One',sans-serif`; c.fillText('×2', tx + (v ? 1 : -1) * (q + .5) * r * .42, y + bh * .21); } } }); c.globalAlpha = 1; }
    if (m?.f === 'dra' && !F) { const p = hj.spiller(m.drar), r = H * .12, x = cx + R * 1.28, y = cy - R * .15 + (m.tar ? Math.sin(naa * 12) * 4 : 0); if (p) { c.drawImage(hj.ikon(p.fig), x - r, y - r, r * 2, r * 2); c.strokeStyle = '#ffd23f'; c.lineWidth = r * .12; c.lineCap = 'round'; c.beginPath(); c.arc(cx, cy, R * 1.2, -.75, .15 + Math.sin(naa * 5) * .08); c.stroke(); } }
    for (const b of D.bit) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += H * 1.3 * dt; c.save(); c.translate(b.x, b.y); c.rotate(b.r + naa * 5); c.fillStyle = b.f; c.fillRect(-W * .005, -W * .003, W * .01, W * .006); c.restore(); } D.bit = D.bit.filter(b => b.y < H * 1.1);
  },
};
