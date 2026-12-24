// Teksten, lydene og 2D-utgaven av Snøballduellen. Alt følger tiden i meldingene fra serveren, så bilde, tekst og lyd er enige.
import { dekod, hvem, tidel, vises, VALG, tegning } from './regi.js';
import { LAD, KAST, DUKK, BYTTER, STORM } from './regler.js';
const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), glatt = u => { u = klem(u); return u * u * (3 - 2 * u); }, sprett = x => x >= 1 ? 1 : x <= 0 ? 0 : 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2, bue = u => Math.sin(klem(u) * Math.PI), TAU = Math.PI * 2;
const pips = '<div class="bytter" aria-hidden="true" hidden>' + Array.from({ length: BYTTER }, (_, i) => `<i class="${i >= STORM ? 'storm' : ''}"></i>`).join('') + '</div>';

// --- Hva overskriften skal si akkurat nå: [tekst, klasse]. Med «ned» ligger den nederst i bildet, som teksten i en film, og med «opp» helt øverst, så den aldri dekker banene. ---
function overskrift(m, S, M, tre) {
  const navn = p => hvem(S, p).navn; if (M.si && m.t < M.si.til && m.t >= M.si.fra) return [M.si.t, `${m.f === 't' ? 'opp' : 'ned'} ${M.si.k || ''}`];
  if (m.f === 'i') return !m.r ? ['Først til to treff stjeler poeng!', 'opp'] : m.om > 4300 ? ['Runde to: toppen mot bunnen!', 'opp'] : ['Tør dere doble? Begge må våge!', 'ned gull'];
  if (m.f === 'v') return m.n >= BYTTER || !m.d.some(q => !q[9]) ? ['', 'tom'] : m.n === BYTTER - 1 ? ['Siste kast!', 'ned gull'] : m.n === STORM ? ['Snøstorm! Nå gir lading to baller', 'ned storm'] : !m.n ? ['Lad, kast eller dukk! Velg på mobilen', 'ned'] : tre ? ['', 'tom'] : ['Lad, kast eller dukk?', ''];
  if (m.f === 't') return m.tk < 3 ? ['Vent på grønt lys …', 'opp'] : ['KAST!', 'opp kast'];
  const s = m.d.reduce((a, q) => a + (q[9] && q[9] < 3 ? q[11] : 0), 0); return [s ? `Vinnerne stjal ${s.toLocaleString('nb-NO')} poeng!` : 'Vinnerne får sin belønning', 'ned gull'];
}
function hendelser(m, S, hj, M) { // tekst og lyd for det som nettopp skjedde
  const { lyd } = hj, navn = p => hvem(S, p).navn, si = (t, til, k = '', fra = 0) => { M.si = { t, k, fra: m.t + fra, til: m.t + fra + til }; };
  for (const e of m.h || []) {
    const q = m.d[e.i], A = M.akt ||= {};
    if (e.t === 'runde') { lyd.runde(); if (e.r) { lyd.glitter?.(); hj.om(.9, () => lyd.stemme?.('bakerst')); } M.akt = {}; M.seier = {}; M.si = null; }
    else if (e.t === 'start') { lyd.bjelle?.(); lyd.klokke(84, .12, .7, .2); }
    else if (e.t === 'smell') {
      M.lys = m.t; let kast = 0, dukk = 0, lad = 0, traff = 0, krasj = 0, borg = 0, stor = 0; for (const [i, va, vb, ut, k, ms] of e.u) { A[i] = { t0: m.t, T: ms, v: [va, vb], ut, k, fok: i === e.fok, storm: e.n >= STORM }; for (const v of [va, vb]) v === KAST ? kast++ : v === DUKK ? dukk++ : lad++; if (i === e.fok) continue; traff += ut === 1 || ut === 2; krasj += ut === 3; borg += ut > 3; stor += k > 0; }
      lyd.klokke(88, 0, .35, .22); lyd.klokke(95, .04, .5, .14); if (kast) { lyd.stoy({ t: .1, l: .34, f: 500, til: 2600, v: .3, q: 1.4 }); lyd.kast?.(); } if (lad) for (const t of [.02, .11, .2]) lyd.stoy({ t, l: .07, f: 2400, til: 1500, v: .13, q: .8 }); if (dukk) lyd.glid(60, 48, { l: .16, v: .12, type: 'sine' });
      if (traff) hj.om(.48, () => { lyd.splatt(); lyd.dunk?.(); if (stor) lyd.eksplosjon?.(); }); else if (krasj) hj.om(.48, () => { lyd.splatt(); lyd.klokke(91, 0, .5, .2); lyd.klokke(97, .03, .5, .14); }); else if (borg) hj.om(.48, () => { lyd.dunk?.(); lyd.stoy({ l: .22, f: 900, til: 300, v: .3 }); });
      if (e.fok >= 0) { const [i, va, vb, ut, k, ms] = e.u.find(u => u[0] === e.fok), d = m.d[i], w = ut === 2 ? 1 : 0, igjen = d[4 + w] >= 1; si(k ? `Kjempeball fra ${navn(d[w])}!` : `${navn(d[w])} kan avgjøre!`, ms - 420, 'sakte', 420); lyd.stoy({ t: .4, l: ms / 1000 - .5, f: 240, til: 900, v: .22, q: .7, type: 'lowpass' }); lyd.glid(64, 40, { t: .4, l: ms / 1000 - .45, v: .16, type: 'sine' }); for (let t = .55; t < ms / 1000 - .15; t += .42) hj.om(t, () => lyd.hjerte?.()); hj.om(ms / 1000, () => { lyd.smell(); lyd.splatt(); if (k) lyd.eksplosjon?.(); if (!igjen) lyd.oi?.(); }); M.treff = { i, w, til: m.t + ms }; }
      if (e.n === STORM - 1) hj.om(2, () => lyd.vind?.());
    } else if (e.t === 'seier') {
      const a = navn(q[e.v]), b = navn(q[1 - e.v]), tall = hj.tall(e.sum); (M.seier ||= {})[e.i] = { t0: m.t, ...e }; const t = e.g === 4 ? `${b} tyvstartet! ${a} tar ${tall}` : e.g === 3 ? `${a} var raskest: ${tidel(q[14 + e.v])} sekunder!` : !q[e.v] ? `Kullnissen lurte ${b}!` : q[1 - e.v] ? `${a} tar ${tall} fra ${b}!` : `${a} slo Kullnissen: +${tall}!`;
      if (!M.si || M.si.k !== 'vant' || m.t > M.si.til || e.i === M.treff?.i) si(t, 1700, 'vant'); if (q[e.v]) { hj.om(.5, () => { lyd.mynter?.(); if (e.sum >= 600) lyd.stikk?.('gevinst'); else lyd.gull(); }); lyd.applaus?.(1.4); if (q[12] && !M.sagt) { M.sagt = m.t; hj.om(1.1, () => lyd.stemme?.('doblet')); } } else lyd.latter?.();
    } else if (e.t === 'uavgjort') si('Ingen kastet! Uavgjort', 1500);
    else if (e.t === 'vent') { lyd.gong?.(); lyd.musikk?.(null); M.stille = 1; hj.om(.3, () => lyd.vind?.()); } // musikken stopper: bare vind og hjerteslag
    else if (e.t === 'kast') { M.lys = m.t; lyd.stikk?.('smell'); lyd.klokke(91, 0, .8, .3); lyd.klokke(96, .03, .8, .25); }
    else if (e.t === 'skudd') { A[e.i] = { t0: m.t, T: 480, v: e.v ? [0, KAST] : [KAST, 0], ut: e.v + 1, k: 0, duell: true }; lyd.stoy({ l: .4, f: 500, til: 2600, v: .35, q: 1.4 }); hj.om(.48, () => { lyd.splatt(); lyd.dunk?.(); }); if (e.g === 4) { lyd.feil?.(); si(`${navn(q[1 - e.v])} tyvstartet!`, 900, 'tyv'); } }
    else if (e.t === 'tor') { lyd.klokke(79, 0, .5, .2); lyd.klokke(83, .09, .6, .2); if (!M.si || m.t > M.si.til) si(`${navn(q[e.j])} vil doble!`, 1100, 'gull'); }
    else if (e.t === 'dobbel') { lyd.kasse?.(); lyd.stas(4); (M.dob ||= {})[e.i] = m.t; si(`${navn(q[0])} og ${navn(q[1])} dobler!`, 1500, 'gull'); }
    else if (e.t === 'hei') { if (m.t - (M.heiT || 0) > 260) { M.heiT = m.t; lyd.klokke(e.v ? 79 : 76, 0, .16, .1); } (M.hopp ||= {})[e.p] = m.t; }
    else if (e.t === 'oppgjor') { lyd.mynter?.(); hj.om(.5, () => lyd.mynter?.()); hj.om(.9, () => lyd.kasse?.()); lyd.applaus?.(2.2); if (M.stille) { M.stille = 0; lyd.musikk?.('fort' + (2 + m.r)); } if (m.r && !(m.t - M.sagt < 4500) && m.d.some(d => d[11])) hj.om(.2, () => lyd.stemme?.('stjalet')); }
  }
  if (M.treff && m.t >= M.treff.til) { const { i, w } = M.treff, d = m.d[i]; if (!d[9]) si(`${navn(d[w])} traff! 1 av 2`.replace('1 av 2', d[4 + w] === 1 ? 'Ett til, så er det over' : ''), 1100, 'vant'); M.treff = null; }
  if (m.f === 't' && m.tk < 3 && !(m.t - M.hjerte < 700)) { M.hjerte = m.t; lyd.hjerte?.(); }
  // Nedtellingen til det smeller: to like toner, og så den høye når valgene låses
  const s = m.f === 'v' && m.n < BYTTER && m.d.some(q => !q[9]) ? (m.om < 1050 ? 2 : m.om < 1900 ? 1 : 0) : 0, nr = m.r * 100 + m.n * 10 + s; if (s && nr !== M.tikk) { M.tikk = nr; lyd.klokke(76, 0, .2, .2); }
}

export default {
  musikk: 'fort',
  spor: () => ({ topp: `<h2>Snøballduellen</h2>${pips}`, ned: '' }),
  ramme(m, S, hj) {
    const M = hj.minne; hendelser(m, S, hj, M); const h = hj.q('h2'), [t, kl0] = overskrift(m, S, M, hj.tre), kl = hj.tre ? kl0 : kl0.replace(/ned|opp/, '').trim(); if (h && (h.dataset.t !== t || h.dataset.k !== kl)) { h.dataset.t = t; h.dataset.k = kl; h.textContent = t; h.className = kl; }
    const p = hj.q('.bytter'); if (p) { const vis = m.f === 'v', n = `${vis}${m.n}`; if (p.dataset.n !== n) { p.dataset.n = n; p.hidden = !vis; [...p.children].forEach((e, i) => e.classList.toggle('paa', i < m.n)); } }
  },
  fasit(S, hj) {
    const F = S.fasit, [p, sum, seiere] = F.rekke[0] || [], v = p && hj.spiller(p), [fra, til, n] = F.storst || []; if (!v || sum <= 0) return { topp: '<h2>Ingen vant snøballduellen i dag</h2>' };
    const best = [...F.rekke].sort((a, b) => b[3] - a[3])[0]; return { topp: `<h2>${hj.esc(v.navn)} får den gylne snøballen!</h2>`, ned: `${n ? `<div class="pille">Største kupp: ${hj.esc(hvem(S, til).navn)} stjal ${hj.tall(n)} fra ${hj.esc(hvem(S, fra).navn)}</div>` : seiere ? `<div class="pille">${best[2]} ${best[2] === 1 ? 'seier' : 'seiere'}</div>` : ''}` };
  },

  // --------------------------------- 2D ---------------------------------
  tegn2d(c, W, H, m, S, hj, dt, siden) {
    const M = hj.minne; if (S.fase === 'fasit' || !m) return fasit2d(c, W, H, S, hj, dt); const nå = m.t + Math.min(300, siden * 1000), n = m.d.length;
    let kol = 1, K = 0; for (let k = 1; k <= Math.min(n, 5); k++) { const q = Math.min(W / k / 11.1, H / Math.ceil(n / k) / 6.5); if (q > K) { K = q; kol = k; } } K = Math.min(K, H / 6.9); const rad = Math.ceil(n / kol), hb = klem((W / kol / K - .7) / 2, 5.25, 6.9), bx = (hb * 2 + klem(W / kol / K - hb * 2, .7, 2.3)) * K, by = Math.min(H / rad, 6.9 * K), sted = i => { const r = Math.floor(i / kol), ir = Math.min(kol, n - r * kol); return [W / 2 + (i - r * kol - (ir - 1) / 2) * bx, H / 2 + (r - (rad - 1) / 2) * by + K * .16]; };
    himmel(c, W, H, nå, m.f === 'v' && m.n >= STORM);
    // Kameraet går nær den duellen som avgjøres
    const fo = Object.entries(M.akt || {}).find(([, A]) => A.fok && nå - A.t0 > 380 && nå - A.t0 < A.T + 1000), v = vises(m), naer = fo ? +fo[0] : v >= 0 ? v : -1, k = M.k2 ||= { x: W / 2, y: H / 2, z: 1 }, til = naer >= 0 ? (() => { const [x, y] = sted(naer); return { x, y: y - K * .16, z: Math.min(2.6, W / ((hb * 2 + .8) * K), H / (6.6 * K)) }; })() : { x: W / 2, y: H / 2, z: 1 }, u = Math.min(1, dt * 7); for (const f of 'xyz') k[f] += (til[f] - k[f]) * u;
    const en = i => { const q = m.d[i]; if (q[9] === 4) return; const [x, y] = sted(i); c.save(); c.translate(W / 2, H / 2); c.scale(k.z, k.z); c.translate(x - k.x, y - k.y); tegnBane(c, K, hb, dekod(q), i, m, S, hj, M, nå, dt); c.restore(); };
    m.d.forEach((q, i) => i !== naer && en(i)); if (naer >= 0) { c.globalAlpha = .8 * klem((k.z - 1) * 2.5); c.fillStyle = '#0a1030'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; en(naer); } // de andre ligger i mørket så lenge
    if (m.f === 't' || (m.f === 'v' && naer < 0)) lys2d(c, W, H, m, M, nå, n % kol === 0 && kol % 2 === 0 ? W / 2 : W - 34);
  },
};

// ------------------------------ 2D-tegningene ------------------------------
const bilder = {}; const kort = v => bilder[v] ||= Object.assign(new Image(), { src: 'data:image/svg+xml,' + encodeURIComponent(tegning(v, 'width="200" height="200"')) });
const sirkel = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); }, boks = (c, x, y, b, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, b, h, r); c.fill(); };
const stjerne = (c, x, y, r, f, kant) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, w = i % 2 ? r * .46 : r; c.lineTo(x + Math.cos(a) * w, y + Math.sin(a) * w); } c.closePath(); c.fillStyle = f; c.fill(); if (kant) { c.strokeStyle = kant; c.lineWidth = r * .16; c.lineJoin = 'round'; c.stroke(); } };
const ball = (c, x, y, r) => { sirkel(c, x, y, r, '#b4c7f0'); sirkel(c, x - r * .08, y - r * .1, r * .9, '#f4f8ff'); sirkel(c, x - r * .3, y - r * .35, r * .2, '#fff'); };
function himmel(c, W, H, t, storm) {
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, storm ? '#1a2450' : '#0b1238'); g.addColorStop(1, storm ? '#3d5190' : '#24347a'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#ffffff'; const n = storm ? 90 : 34;
  for (let i = 0; i < n; i++) { const f = storm ? .34 : .012, x = ((i * 173.3 + t * f * (1 + i % 3 * .4)) % (W + 40)) - 20, y = (i * 97.7 + t * .035 * (1 + i % 4 * .3)) % H; c.globalAlpha = storm ? .75 : .45; if (storm) c.fillRect(x, y, 13 + i % 5 * 3, 2.5); else { c.beginPath(); c.arc(x, y, 1 + i % 3 * .7, 0, 7); c.fill(); } } c.globalAlpha = 1;
}
function lys2d(c, W, H, m, M, t, x) { // startlysene
  const gr = t - (M.lys ?? -9e3) < 600 || (m.f === 't' && m.tk === 3), paa = gr ? [0, 0, 1] : m.f === 't' ? [1, 0, 0] : m.d.some(q => !q[9]) ? [m.om < 1900, m.om < 1050, 0] : [0, 0, 0], r = Math.min(24, H * .035), y = H / 2; boks(c, x - r * 1.5, y - r * 4.3, r * 3, r * 8.6, r * 1.1, '#ffc93c'); boks(c, x - r * 1.28, y - r * 4.08, r * 2.56, r * 8.16, r, '#14523a');
  [['#ff2f45', '#4d1019'], ['#ffc928', '#4d3a08'], ['#35e07f', '#0d3d24']].forEach(([a, b], i) => { const yy = y + (i - 1) * r * 2.55; if (paa[i]) { c.globalAlpha = .35; sirkel(c, x, yy, r * 1.5, a); c.globalAlpha = 1; } sirkel(c, x, yy, r, paa[i] ? a : b); });
}
function snomann(c, K, u) { // kroppen, bøtta og gulrota som havner utenpå figuren
  const s = sprett(u); if (s <= 0) return; c.save(); c.scale(s, s); c.strokeStyle = '#6b3d1f'; c.lineWidth = K * .1; c.lineCap = 'round'; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(d * K * .7, -K * .75); c.lineTo(d * K * 1.35, -K * 1.25); c.lineTo(d * K * 1.3, -K * 1.55); c.stroke(); } sirkel(c, 0, -K * .55, K * .92, '#c3d2f3'); sirkel(c, -K * .05, -K * .6, K * .84, '#f4f8ff'); for (const y of [-.9, -.55, -.2]) sirkel(c, 0, K * y, K * .09, '#171226');
  c.fillStyle = '#d3213a'; c.beginPath(); c.moveTo(-K * .55, -K * 2.35); c.lineTo(K * .55, -K * 2.45); c.lineTo(K * .4, -K * 3.05); c.lineTo(-K * .36, -K * 2.98); c.fill(); boks(c, -K * .62, -K * 2.5, K * 1.24, K * .17, K * .08, '#ffc93c'); c.fillStyle = '#f07a1c'; c.beginPath(); c.moveTo(-K * .02, -K * 1.72); c.lineTo(K * .75, -K * 1.5); c.lineTo(0, -K * 1.42); c.fill(); c.restore();
}
function borg(c, K, s, mx, rist, knust) { // muren mellom dem, s = -1 til venstre
  c.save(); c.translate(s * K * mx + rist, 0); c.scale(1, 1 - knust * .7); for (const [x, y, b] of [[-.42, 0, .5], [.1, 0, .42], [-.3, -.42, .66], [-.42, -.84, .36], [.12, -.84, .36]]) { boks(c, x * K, (y - .42) * K, b * K, K * .39, K * .12, '#a9bfea'); boks(c, x * K, (y - .44) * K, b * K, K * .33, K * .11, '#eef4ff'); } c.restore();
}
function tegnBane(c, K, hb, d, i, m, S, hj, M, t, dt) { // hb = halve bredden av banen, målt i K
  const fx = hb - 2.3, mx = hb - 3.5, tx0 = hb - .9, gb = (hb - 1.65) / 1.5, B = (M.b2 ||= {})[i] ||= {}, A = M.akt?.[i], se = M.seier?.[i], gull = d.x; if (B.r !== m.r) Object.assign(B, { r: m.r, b: [...d.b], tr: [...d.tr], n: 0 }); const flyr = A && t - A.t0 < A.T;
  if (A && A.nr !== B.nr) { if (!A.nr) A.nr = (M.nr = (M.nr || 0) + 1); if (A.nr !== B.nr) { B.nr = A.nr; A.for = [...B.b]; A.v.forEach((v, j) => { if (v === KAST) B.b[j] = Math.max(0, B.b[j] - (A.k >> j & 1 ? 3 : 1)); }); } } if (!flyr) { B.b = [...d.b]; B.tr = [...d.tr]; }
  // brettet
  boks(c, -hb * K, -2.55 * K, hb * 2 * K, 4.4 * K, K * .9, gull ? '#e09a00' : '#6b3a1d'); boks(c, (.17 - hb) * K, -2.42 * K, (hb - .17) * 2 * K, 4.12 * K, K * .8, gull ? '#ffd257' : '#9a5a30'); const g = c.createLinearGradient(0, -2.4 * K, 0, 1.7 * K); g.addColorStop(0, '#b9cbf2'); g.addColorStop(1, '#e6eeff'); boks(c, (.33 - hb) * K, -2.28 * K, (hb - .33) * 2 * K, 3.84 * K, K * .68, g);
  c.fillStyle = '#2459c4'; c.beginPath(); c.ellipse(0, K * .55, K * 1.15, K * .72, 0, 0, 7); c.fill(); c.strokeStyle = '#f4f8ff'; c.lineWidth = K * .14; c.stroke(); c.save(); c.translate(0, K * .55); c.scale(1, .62); stjerne(c, 0, 0, K * .6, '#ffc93c'); c.restore();
  c.strokeStyle = '#1d6b45'; c.lineWidth = K * .2; c.lineCap = 'round'; for (let q = 0; q < 3; q++) { c.beginPath(); c.moveTo((q - 1.5) * gb * K, -2.05 * K); c.quadraticCurveTo((q - 1) * gb * K, -1.45 * K, (q - .5) * gb * K, -2.05 * K); c.stroke(); for (let e = 1; e < 4; e++) { const u = e / 4; sirkel(c, (q + u - 1.5) * gb * K, (-2.05 + .6 * 2 * u * (1 - u) + .06) * K, K * .09, ['#ffd27a', '#ff5d70', '#7fc0ff'][(e + q) % 3]); } }
  for (const s of [-1, 1]) { boks(c, s * tx0 * K - K * .55, -1.75 * K, K * 1.1, K * 1.5, K * .16, '#cfdcf8'); boks(c, s * tx0 * K - K * .17, -1.3 * K, K * .34, K * .5, K * .16, '#ffbe5c'); c.fillStyle = s < 0 ? '#c4182f' : '#1c7a4e'; c.beginPath(); c.moveTo((s * tx0 - .8) * K, -1.65 * K); c.lineTo(s * tx0 * K, -3.1 * K); c.lineTo((s * tx0 + .8) * K, -1.65 * K); c.fill(); sirkel(c, s * tx0 * K, -3.12 * K, K * .13, '#ffc93c'); }
  const e = A ? t - A.t0 : 0, u = A ? e / A.T : 9, i2 = A ? (e - A.T) / 1000 : 9;
  for (const j of [0, 1]) {
    const s = j ? 1 : -1, p = hvem(S, d.p[j]), v = A?.v[j], offer = A && A.ut === (j ? 1 : 2), vant = se && se.v === j, tapte = se && se.v !== j; let x = s * fx, y = .75, st = 1, rot = 0, sno = 0, fl = 0;
    if (A && u < 1) { if (v === DUKK) { fl = klem(u * 6); } else if (v === LAD) { y += Math.abs(Math.sin(e / 45)) * .06; rot = -s * .16 * bue(u * 1.2); } else if (v === KAST) rot = u < .35 ? s * .3 * glatt(u / .35) : -s * .28 * bue((u - .35) / .5); }
    else if (offer && i2 < 1.75) { const q = klem(i2 / .5); x += s * .75 * q; y -= bue(q) * 1.1; rot = s * TAU * glatt(q); sno = klem(i2 / .15); if (tapte) sno = 1; } if (tapte && i2 >= .1) { x = s * (hb - 1.55); sno = 1; }
    if (vant || (A && A.ut === j + 1 && i2 < 1)) y -= Math.abs(Math.sin(t / 95)) * .32; else if (M.hopp?.[d.p[j]] && t - M.hopp[d.p[j]] < 350) y -= bue((t - M.hopp[d.p[j]]) / 350) * .5; if (m.f === 'i' && m.r && d.dob[j]) y -= Math.abs(Math.sin(t / 130)) * .3;
    const KF = K * 2.5; c.save(); c.translate(x * K, y * K); c.fillStyle = '#10143c44'; c.beginPath(); c.ellipse(0, (.75 - y) * K, K * .85, K * .22, 0, 0, 7); c.fill(); c.translate(0, -K * 1.1); c.rotate(rot); c.translate(0, K * 1.1); if (fl) c.translate(0, K * .5 * fl); c.scale((j ? -1 : 1) * st, st * (1 - .28 * fl)); c.drawImage(hj.ikon(p.fig), -KF / 2, -KF * .97 - (sno ? K * .25 : 0), KF, KF); if (j) c.scale(-1, 1); if (sno) snomann(c, K, sno); c.restore();
    const r2 = A && (A.ut === 4 + (1 - j)) ? Math.max(0, 1 - i2 * 2.5) : 0; borg(c, K * 1.02, s, mx, i2 > 0 ? Math.sin(t / 22) * r2 * K * .1 : 0, A && offer && i2 > 0 && (A.k || v === DUKK) ? klem(1.6 - i2) : 0);
    // snøballene på rad foran figuren
    const nb = B.b[j], full = nb >= 3 && !d.fe; for (let q = 0; q < 3; q++) { const bx = (s * fx + (q - 1) * .72) * K, yy = 1.27 * K; c.fillStyle = '#23267899'; c.beginPath(); c.ellipse(bx, yy + K * .08, K * .3, K * .17, 0, 0, 7); c.fill(); if (q < nb && !d.fe) { const hop = full ? Math.sin(t / 120 + q) * K * .07 : 0; if (full) { c.globalAlpha = .55; sirkel(c, bx, yy - K * .1 + hop, K * .42, '#ffd257'); c.globalAlpha = 1; } ball(c, bx, yy - K * .1 + hop, K * .3); } }
  }
  if (A && u < 1) for (const j of [0, 1]) if (A.v[j] === KAST) { // ballene i lufta
    const s = j ? 1 : -1, stor = A.k >> j & 1, tr = A.ut === j + 1, kr = A.ut === 3, w = klem((u - .3) / .7); if (A.v[1 - j] === KAST && !tr && !kr && w > .5) continue; const x0 = s * (fx - .35), x1 = tr ? -s * (fx - .15) : kr ? 0 : -s * mx, x = u < .3 ? s * (fx + .45) : x0 + (x1 - x0) * w, y = u < .3 ? -1.4 - (stor ? .9 : 0) : -1.0 + (tr ? .4 : .7) * w - bue(w) * (stor ? 1.1 : .8), r = (stor ? 1.0 * sprett(u / .25) : .34); for (let q = 1; q < 6 && w > 0; q++) { c.globalAlpha = .45 - q * .07; sirkel(c, (x + s * q * .32 * w) * K, (y + q * .03) * K, r * K * (1 - q * .13), '#fff'); } c.globalAlpha = 1; ball(c, x * K, y * K, r * K); }
  if (A && i2 >= 0 && i2 < .6 && A.ut) { const stor = A.k > 0, x = A.ut === 3 ? 0 : (A.ut === 1 ? fx : A.ut === 2 ? -fx : A.ut === 4 ? mx : -mx), y = A.ut > 3 ? -.2 : -.7, q = i2 / .6; c.globalAlpha = 1 - q; for (let z = 0; z < (stor ? 20 : 12); z++) { const a = z * 2.4, l = (stor ? 2.6 : 1.5) * Math.sqrt(q) * (.5 + z % 4 * .2); sirkel(c, (x + Math.cos(a) * l) * K, (y + Math.sin(a) * l * .8 + q * q * .8) * K, K * (.28 - q * .2) * (stor ? 1.5 : 1), '#fff'); } c.globalAlpha = 1; }
  if (se && t - se.t0 > 450 && t - se.t0 < 1900) { const a = se.v ? 1.55 - hb : hb - 1.55, b = se.v ? fx : -fx; for (let q = 0; q < 12; q++) { const w = klem((t - se.t0 - 450 - q * 55) / 650); if (w > 0 && w < 1) { const x = a + (b - a) * glatt(w), y = -.6 - bue(w) * 2; sirkel(c, x * K, y * K, K * .2, '#c98500'); sirkel(c, x * K, y * K, K * .15, '#ffd257'); } } }
  if (A && !A.duell && e < A.T + 450) for (const j of [0, 1]) { const s = j ? 1 : -1, r = K * .72 * sprett(e / 150); if (!A.fok || e < 420) { sirkel(c, s * fx * K, -2.55 * K, r, '#fff'); sirkel(c, s * fx * K, -2.55 * K, r * .89, VALG[A.v[j]].farge); if (kort(A.v[j]).complete) c.drawImage(kort(A.v[j]), s * fx * K - r * .68, -2.55 * K - r * .7, r * 1.36, r * 1.36); } }
  // navneplatene
  for (const j of [0, 1]) {
    const vant = d.fe === j + 1, tapte = d.fe && !vant, x0 = (j ? .3 : .1 - hb) * K, b = (hb - .4) * K, y0 = 1.97 * K, h = K * 1.06, tx = vant ? '#1c1430' : '#fff'; boks(c, x0, y0, b, h, h * .45, '#0d1136'); boks(c, x0 + K * .06, y0 + K * .06, b - K * .12, h - K * .12, h * .4, vant ? '#ffc928' : tapte ? '#2a3263' : j ? '#17794c' : '#b01c34'); const sum = d.fe ? (vant ? (d.p[j] ? '+' + hj.tall(d.fikk) : 'Vant') : d.fe === 3 ? 'Uavgjort' : d.mistet ? '−' + hj.tall(d.mistet) : '') : m.f === 'i' && d.p[j] ? '+' + hj.tall(d.sum[j]) : '', yy = y0 + h * .54; let br = h * 1.32;
    c.textBaseline = 'middle'; if (sum) { c.font = `${h * .54}px 'Titan One',sans-serif`; c.textAlign = j ? 'left' : 'right'; c.fillStyle = vant ? '#1c1430' : tapte ? '#c9d2f5' : '#ffd24a'; c.fillText(sum, j ? x0 + h * .35 : x0 + b - h * .35, yy); br = c.measureText(sum).width + h * .4; } else for (const q of [0, 1]) stjerne(c, j ? x0 + h * (.55 + q * .62) : x0 + b - h * (.55 + q * .62), yy - h * .02, h * .27, B.tr[j] > (j ? q : 1 - q) ? '#ffc928' : '#00000055', B.tr[j] > (j ? q : 1 - q) ? '#fff2c0' : '#ffffff66');
    const nv = hvem(S, d.p[j]).navn; let px = h * .58, t2 = nv; c.textAlign = j ? 'right' : 'left'; const maks = b - br - h * .75; for (; px > h * .34; px--) { c.font = `800 ${px}px Figtree,sans-serif`; if (c.measureText(t2).width <= maks) break; } while (c.measureText(t2).width > maks && t2.length > 2) t2 = t2.replace(/…$/, '').slice(0, -1) + '…'; c.fillStyle = tx; c.fillText(t2, j ? x0 + b - h * .4 : x0 + h * .4, yy);
    if (!d.fe && m.f === 'v' && !flyr && d.klar[j] && d.p[j]) { const kx = j ? x0 + b - h * .4 - c.measureText(t2).width - h * .32 : x0 + h * .4 + c.measureText(t2).width + h * .32; sirkel(c, kx, yy - h * .04, h * .19, '#fff'); c.strokeStyle = '#17794c'; c.lineWidth = h * .075; c.lineCap = 'round'; c.beginPath(); c.moveTo(kx - h * .08, yy - h * .03); c.lineTo(kx - h * .02, yy + h * .04); c.lineTo(kx + h * .09, yy - h * .12); c.stroke(); }
  }
  if (d.x) { sirkel(c, 0, 2.48 * K, K * .56, '#0d1136'); sirkel(c, 0, 2.48 * K, K * .49, '#ffc928'); c.fillStyle = '#1c1430'; c.font = `${K * .55}px 'Titan One',sans-serif`; c.textAlign = 'center'; c.fillText('x2', 0, 2.52 * K); }
}
function fasit2d(c, W, H, S, hj, dt) { // mesteren på pallen med den gylne snøballen, de andre i snøen rundt med navn og tall
  const M = hj.minne, F = S.fasit, t = M.ft = (M.ft || 0) + dt; himmel(c, W, H, t * 1000, false); c.fillStyle = '#cfdcf8'; c.beginPath(); c.ellipse(W / 2, H * 1.2, W * .8, H * .56, 0, 0, 7); c.fill(); const re = F.rekke, en = re[0]?.[1] > 0 ? re[0] : null, K = H / 6.9, x = W / 2, y = H * .8, fortegn = n => (n > 0 ? '+' : n < 0 ? '−' : '') + hj.tall(Math.abs(n));
  c.textAlign = 'center'; c.textBaseline = 'middle'; const skriv = (t2, px, py, st, maks, f, font) => { let q = st; for (; q > 9; q--) { c.font = font.replace('#', q); if (c.measureText(t2).width <= maks) break; } c.fillStyle = f; c.fillText(t2, px, py); };
  const andre = re.slice(en ? 1 : 0, en ? 13 : 12), per = Math.ceil(andre.length / 2) || 1, dx = Math.min(K * 2.35, (W * .47 - K * 2) / per); andre.forEach(([p, sum], i) => { const s = i % 2 ? 1 : -1, nr = i >> 1, px = x + s * (K * 1.95 + (nr + .5) * dx), py = y + K * .12, q = hvem(S, p), st = Math.min(K * 1.95, dx * 1.05), hop = sum > 0 ? Math.abs(Math.sin(t * 6 + i)) * K * .3 : 0; c.save(); c.translate(px, py - hop); c.drawImage(hj.ikon(q.fig), -st / 2, -st * .97 - (sum < 0 ? K * .18 : 0), st, st); if (sum < 0) snomann(c, st * .4, klem(t * 2 - i * .1)); c.restore(); skriv(q.navn, px, py + K * .32, Math.round(K * .36), dx * .94, '#1c1430', "800 #px Figtree,sans-serif"); skriv(fortegn(sum), px, py + K * .74, Math.round(K * .4), dx * .9, sum > 0 ? '#0f6b3f' : sum < 0 ? '#b01c34' : '#3d4a80', "#px 'Titan One',sans-serif"); });
  if (en) { boks(c, x - K * 1.7, y - K * .1, K * 3.4, K * 1.15, K * .2, '#7c4120'); boks(c, x - K * 1.85, y - K * .3, K * 3.7, K * .4, K * .2, '#ffc93c'); skriv(fortegn(en[1]), x, y + K * .58, Math.round(K * .66), K * 3, '#ffd24a', "#px 'Titan One',sans-serif"); const q = hvem(S, en[0]), st = K * 3.1, hop = Math.abs(Math.sin(t * 4)) * K * .15; const gy = y - K * 4.1 - hop; c.save(); c.globalAlpha = .25; for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * .4; c.fillStyle = '#ffd257'; c.beginPath(); c.moveTo(x, gy); c.lineTo(x + Math.cos(a) * K * 3, gy + Math.sin(a) * K * 3); c.lineTo(x + Math.cos(a + .2) * K * 3, gy + Math.sin(a + .2) * K * 3); c.fill(); } c.restore(); c.drawImage(hj.ikon(q.fig), x - st / 2, y - K * .25 - st * .97 - hop, st, st); sirkel(c, x, gy, K * .72, '#c98500'); sirkel(c, x - K * .05, gy - K * .06, K * .64, '#ffd257'); stjerne(c, x, gy, K * .34, '#fff6ea'); }
}
