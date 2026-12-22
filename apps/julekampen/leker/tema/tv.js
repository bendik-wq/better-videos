// Teksten, lyden og 2D-utgaven på TV-en. HTML-en skiftes i ramme(), for spørsmålet finnes ikke før temaet er valgt.
import { boks } from '../felles/tv.js';
import { NAVN, TEMA, IKON } from './navn.js';
import { mal, tegn, hentFoto } from './tegninger.js';
const TAU = Math.PI * 2, rad = (S, hj, f) => `<div class="valg kvvalg" style="--n:4">${S.spor.lek.valg.map(f).join('')}</div>`, navn = (hj, p) => { const s = p && hj.spiller(p); return s ? hj.esc(s.navn) : 'Noen'; };
const DEL = {
  hjul: (S, hj, m) => { const p = hj.spiller(m.v); return { topp: '<h2>Hvilke tre temaer stopper karusellen på?</h2>', ned: p ? `<div class="pille venter">${hj.figur(p.fig)}<span>${navn(hj, m.v)} ligger sist, og får velge tema</span></div>` : '' }; },
  velg: (S, hj, m) => { const p = hj.spiller(m.v); return { topp: `<h2>${navn(hj, m.v)} ligger sist og bestemmer!</h2><div class="pille tid"><i></i></div>`, ned: `<div class="trekort">${S.spor.lek.tema.map(t => `<div class="kort">${NAVN[t]}</div>`).join('')}</div>` }; },
  vis: (S, hj, m) => { const l = S.spor.lek; return { topp: `<h2>${l.selv ? `${navn(hj, m.v)} valgte ${NAVN[l.tema[m.ti]]}` : `Tiden gikk ut! Det blir ${NAVN[l.tema[m.ti]]}`}</h2>`, ned: `<div class="pille">Riktig svar fra ${navn(hj, m.v)} stjeler poeng fra lederen!</div>` }; },
  spor: (S, hj) => ({ topp: `<h2>${hj.esc(S.spor.lek.tekst)}</h2>`, ned: rad(S, hj, (v, i) => boks(hj, v, i)) }),
};
const tilstand = S => ({ f: S.spor.lek.f, v: S.spor.lek.velger, ti: S.spor.lek.valgt });
const ferdig = (S, hj, slutt) => {
  const F = S.fasit, L = S.spor.lek; if (!L.valg || F.rett < 0) return { topp: '<h2>Det ble ikke noe spørsmål denne gangen</h2>', ned: '' };
  const r = F.flytt[0], v = F.velger && hj.spiller(F.velger), ran = !slutt || !v ? '' : r ? `<p class="fordi ran">${navn(hj, r[1])} stjal ${hj.tall(r[2])} fra ${navn(hj, r[0])}!</p>` : `<p class="fordi">${navn(hj, F.velger)} ${F.klarte ? 'klarte det, men det var ingenting å stjele' : 'bommet, så lederen slipper unna'}</p>`;
  return { topp: `<h2>${hj.esc(L.tekst)}</h2>${ran}`, ned: (slutt && F.fordi ? `<p class="fordi">${hj.esc(F.fordi)}</p>` : '') + rad(S, hj, (x, i) => boks(hj, x, i, { klasse: slutt ? i === F.rett ? 'rett' : 'feil' : '', hvem: F.stemmer[i] })) };
};
export default {
  musikk: 'tenk',
  spor: (S, hj) => DEL[S.spor.lek.f === 'spor' && !S.spor.lek.valg ? 'vis' : S.spor.lek.f](S, hj, tilstand(S)),
  klar(el, S, hj) { hj.minne.f = S.spor.lek.f; hj.minne.v = S.spor.lek.velger; },
  ramme(m, S, hj) {
    const { lyd, minne } = hj, topp = hj.q('.lektopp'), ned = hj.q('.lekned'); if (!topp) return; const nytt = m.f + m.v;
    if (S.spor.lek.b) hentFoto(S.spor.lek.b); // hentes med en gang, så lerretet er klart
    if (minne.f + minne.v !== nytt && (m.f !== 'spor' || S.spor.lek.valg) && (m.ti === null || S.spor.lek.valgt !== null)) {
      const foer = minne.f; minne.f = m.f; minne.v = m.v; const d = DEL[m.f](S, hj, m); topp.innerHTML = d.topp; ned.innerHTML = d.ned; if (foer !== m.f) { if (m.f === 'velg') lyd.stas(2); if (m.f === 'vis') { lyd.gull(); } if (m.f === 'spor') lyd.stas(1); }
    }
    if (m.f === 'hjul') { const u = Math.min(1, m.t / 4600), v = Math.pow(1 - u, 1.6), nr = Math.floor((1 - Math.pow(1 - u, 2.6)) * 31); if (nr !== minne.nr) { minne.nr = nr; lyd.klokke(62 + nr % 5 * 3 + (1 - v) * 6, 0, .16, .1, 'triangle'); } if (u >= 1 && !minne.stopp) { minne.stopp = 1; [67, 71, 74].forEach((n, i) => lyd.klokke(n, i * .13, .9, .2)); } }
    if (m.f === 'velg') { const b = hj.q('.tid i'); if (b) b.style.transform = `scaleX(${m.ig / 7000})`; const s = Math.ceil(m.ig / 1000); if (s !== minne.s && s <= 3) { minne.s = s; lyd.klokke(60, 0, .12, .16, 'square'); } }
    for (const h of m.h) if (h.t === 'svar') lyd.klokke(74 + (minne.n = (minne.n || 0) + 1) % 8, 0, .25, .09);
  },
  forhand: (S, hj) => ferdig(S, hj, false),
  fasit(S, hj) { if (S.fasit.flytt[0]) { const { lyd } = hj; hj.om(1.9, () => lyd.gull()); for (let i = 0; i < 12; i++) hj.om(3.3 + i * .13, () => lyd.klokke(79 + i % 5 * 2, 0, .3, .1)); } return ferdig(S, hj, true); },
  tegn2d(c, W, H, m, S, hj, dt) {
    const L = S.spor.lek, F = S.fase === 'fasit' ? S.fasit : null, M = hj.minne, f = F ? 'spor' : m?.f || L.f, naa = performance.now() / 1000, X = W / 2, trz = L.tema, g = c.createRadialGradient(X, H * .45, 0, X, H * .45, W * .7); g.addColorStop(0, '#8a1836'); g.addColorStop(1, '#2b0f38'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.save(); c.translate(X, H * .5); c.fillStyle = '#ffffff0b'; for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(0, 0); c.lineTo(W, -W * .13); c.lineTo(W, W * .13); c.fill(); } c.restore();
    const ik = t => { const q = M['i' + t]; if (q) return q; const e = document.createElement('canvas'); e.width = 300; e.height = 200; tegn(e.getContext('2d'), 300, 200, IKON[t]); return M['i' + t] = e; };
    const kort = (t, x, y, b, s = 1, lys = 0) => { const h = b * .667; c.save(); c.translate(x, y); c.scale(s, s); c.shadowColor = '#0008'; c.shadowBlur = b * .08; c.fillStyle = lys ? '#fff2b0' : '#ffc63a'; c.beginPath(); c.roundRect(-b / 2 - b * .04, -h / 2 - b * .04, b * 1.08, h + b * .08, b * .07); c.fill(); c.shadowBlur = 0; c.beginPath(); c.roundRect(-b / 2, -h / 2, b, h, b * .04); c.clip(); c.drawImage(ik(t), -b / 2, -h / 2, b, h); c.restore(); };
    if (f === 'hjul') { // hjulet: tolv felt, og de tre som er trukket, stopper øverst
      const t0 = naa - (m?.t || 0) / 1000; if (m && m !== M.m2) { M.m2 = m; if (M.t2 === undefined || Math.abs(M.t2 - t0) > .35) M.t2 = t0; } const u = Math.min(1, (naa - M.t2) / 4.6), rot = -(1 - (1 - Math.pow(1 - u, 2.6))) * TAU * 2.6, r = H * .455, rest = TEMA.filter(t => !trz.includes(t)), alle = [trz[1], trz[2], ...rest, trz[0]];
      alle.forEach((t, i) => { const a = i / 12 * TAU + rot - TAU / 4; c.fillStyle = i % 2 ? '#ffefcf' : '#d9263c'; c.beginPath(); c.moveTo(X, H / 2); c.arc(X, H / 2, r, a - TAU / 24, a + TAU / 24); c.fill(); }); c.lineWidth = H * .02; c.strokeStyle = '#ffc63a'; c.beginPath(); c.arc(X, H / 2, r, 0, TAU); c.stroke();
      alle.forEach((t, i) => { const a = i / 12 * TAU + rot - TAU / 4, tr = u >= 1 && trz.includes(t); kort(t, X + Math.cos(a) * r * .76, H / 2 + Math.sin(a) * r * .76, H * .15, tr ? 1.25 + Math.sin(naa * 8) * .06 : 1, tr); }); c.fillStyle = '#ffc63a'; c.beginPath(); c.arc(X, H / 2, r * .16, 0, TAU); c.fill();
    } else if (f === 'velg' || f === 'vis') {
      const p = hj.spiller(m?.v ?? L.velger), b = Math.min(W * .22, H * .85), ti = m?.ti; if (p) { const s = H * .62, i = hj.ikon(p.fig); try { c.drawImage(i, W * .13 - s / 2, H * .5 - s / 2 + Math.sin(naa * 5) * H * .02, s, s); } catch { /* bildet er ikke lastet ennå */ } }
      trz.forEach((t, i) => { if (f === 'velg') kort(t, W * (.375 + i * .25), H * .5 + Math.sin(naa * 3 + i * 2) * H * .015, b, 1, 1); else if (i === ti) { M.t3 ??= naa; const u = Math.min(1, (naa - M.t3) / .5); kort(t, W * .6, H * .5, Math.min(W * .5, H * 1.15), .4 + .6 * (1 - (1 - u) ** 3), 1); } });
    } else { // spørsmålet: bildet stort, ellers temaets eget
      const b = L.b, h = H * .92, w = h * 1.5; M.c2 ||= Object.assign(document.createElement('canvas'), { width: 1200, height: 800 }); if (b && M.b2 !== b) { if (mal(M.c2.getContext('2d'), 1200, 800, b)) M.b2 = b; }
      c.fillStyle = '#ffc63a'; c.shadowColor = '#000a'; c.shadowBlur = H * .05; c.beginPath(); c.roundRect(X - w / 2 - H * .025, H / 2 - h / 2 - H * .025 + H * .02, w + H * .05, h + H * .01, H * .03); c.fill(); c.shadowBlur = 0; c.drawImage(b ? M.c2 : ik(trz[L.valgt] || trz[0]), X - w / 2, H / 2 - h / 2 + H * .015, w, h - H * .03);
      const r = F?.flytt?.[0]; if (r && S.fase === 'fasit') { M.r2 ??= naa; const u = naa - M.r2 - 1.9; if (u > 0) { c.fillStyle = '#10143ce8'; c.fillRect(0, H * .1, W, H * .8); [[r[1], .24], [r[0], .76]].forEach(([p, x]) => { const q = hj.spiller(p), s = H * .55; if (q) try { c.drawImage(hj.ikon(q.fig), W * x - s / 2, H * .5 - s / 2, s, s); } catch { /* ikke lastet */ } }); for (let i = 0; i < 16; i++) { const v = (u - i * .12) / .9; if (v > 0 && v < 1) { c.fillStyle = '#ffc63a'; c.strokeStyle = '#b8720a'; c.lineWidth = H * .008; c.beginPath(); c.arc(W * (.7 - .4 * v), H * .5 - Math.sin(v * Math.PI) * H * .28, H * .04, 0, TAU); c.fill(); c.stroke(); } } c.fillStyle = '#ffc63a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `${H * .15}px 'Titan One',sans-serif`; c.fillText('+' + hj.tall(r[2]), X, H * .74); } }
    }
  },
};
