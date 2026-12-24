// Teksten, lyden og 2D-utgaven av Reinsdyrløpet. Øverst snakker speakeren, nederst ligger stillingen, og til venstre dukker kastene opp med hvem som gjorde hva.
import { DYR, MOSE, TAKT, GULROT, SNO, hode, odds as od } from './dyr.js';
import { LENGDE } from './lop.js';
import { tegn } from './tegn2d.js';

const NAVN = d => DYR[d].navn, SI = { // speakeren. {n} er dyret
  mose: ['{n} stopper for å spise mose!', 'Matpause! {n} fant mer mose', '{n} glemte at det er et løp!'], forbi: ['{n} klarte å løpe forbi maten!', 'Sterkt! {n} lot mosen stå'], snubl: ['{n} gikk rett på snuten!', 'Au! {n} snublet!'],
  byks: ['{n} bykser av gårde!', 'For et hopp av {n}!'], tet: ['{n} tar ledelsen!', 'Nå er det {n} som leder!', 'Ny leder: {n}!'],
};
const lapp = (hj, h, d, ting) => { const p = hj.spiller(h.p); return p ? `${hj.figur(p.fig)}<b>${hj.esc(p.navn)}</b>${ting}${hode(d)}` : ''; };
// Speakeren sier én ting om gangen. Det som er viktigst, får avbryte.
function si(hj, tekst, vekt = 1, klasse = '') { const M = hj.minne, n = M.naa || 0, h = hj.q('#rtopp'); if (!h || (M.sagt === tekst) || (n < (M.fri || 0) && vekt <= (M.vekt || 0))) return false; M.sagt = tekst; M.vekt = vekt; M.fri = n + 1500 + vekt * 350; h.innerHTML = tekst; h.className = klasse; void h.offsetWidth; h.classList.add('nytt'); return true; }
const velg = (hj, q, d) => { const M = hj.minne; M.nr = (M.nr || 0) + 1; return SI[q][M.nr % SI[q].length].replace('{n}', NAVN(d)); };
function meld(hj, html, klasse) { const m = hj.q('#rmeld'); if (!html || !m) return; const e = document.createElement('div'); e.className = 'rkast ' + klasse; e.innerHTML = html; m.append(e); while (m.children.length > 4) m.firstChild.remove(); setTimeout(() => e.remove(), 2700); }
// Hvem som har satset på hvert dyr: [[pid, …], …]
const folk = m => { const f = DYR.map(() => []); for (const [p, v] of Object.entries(m?.p || {})) f[Array.isArray(v) ? v[0] : v]?.push(p); return f; };
const fans = (hj, l, plass = 4) => l.slice(0, l.length > plass ? plass - 1 : plass).map(p => `<span data-p="${hj.esc(p)}">${hj.figur(hj.spiller(p)?.fig ?? 0)}</span>`).join('') + (l.length > plass ? `<i>+${l.length - plass + 1}</i>` : '');
const meter = cm => cm < 100 ? `${cm} cm` : `${(cm / 100).toFixed(1).replace('.', ',')} meter`;

export default {
  musikk: 'fort',
  spor: (S, hj) => ({
    topp: `<h2 id="rtopp">${S.spor.lek.nr ? 'Gulløpet! ' : ''}Hvem vinner? Sats på mobilen <i class="sek"></i></h2><div id="rmeld"></div><div id="rfoto"><i class="strek"></i><b>MÅLFOTO</b><span></span></div>`,
    ned: `<div class="pille" id="rhjelp"><span>Vinner det, får du <b>innsatsen × tallet på tavla</b>. Nummer to gir pengene tilbake.</span></div><div class="stilling vent">${DYR.map((q, d) => `<div class="brikke" data-d="${d}" style="--i:${d};--f:${q.farge};--m:${q.mork}"><b class="pl">${d + 1}</b>${hode(d)}<span class="fans"></span><u>${q.kort}</u></div>`).join('')}</div>`,
  }),
  klar(el, S, hj) { const M = hj.minne; M.br = [...el.querySelectorAll('.brikke')]; M.fans = []; hj.om(0, () => { const k = document.querySelector('#klokke'); if (k) k.style.visibility = 'hidden'; }); void S; }, // klokka i toppen teller hele leken. Vi teller selv til løpet starter
  ramme(m, S, hj) {
    const M = hj.minne, l = hj.lyd, n = performance.now(), naa = M.naa = m.t, ny = M.d !== m.d, forst = M.d == null; M.d = m.d; const kl = document.querySelector('#klokke'); if (kl && kl.style.visibility !== 'hidden') kl.style.visibility = 'hidden';
    if (ny) { hj.q('.stilling')?.classList.toggle('vent', m.d === 0); hj.q('#rhjelp')?.classList.toggle('vekk', m.d > 0); if (m.d === 2) M.slag = n + 60; }
    const F = folk(m), kart = F.map(x => x.join()).join('|'); if (M.kart !== kart) { M.kart = kart; F.forEach((x, d) => { const e = M.br?.[d]?.querySelector('.fans'); if (e) e.innerHTML = fans(hj, x, 3); }); }
    if (m.d === 0) {
      if (m.i < 8500) hj.q('#rhjelp')?.classList.add('vekk'); // forklaringen har stått lenge nok, nå skal hele stallen synes
      const sek = Math.ceil(m.i / 1000), e = hj.q('.sek'), satt = Object.keys(m.p).length, sig = JSON.stringify(m.p); if (e && e.textContent !== String(sek)) { e.textContent = sek; e.classList.toggle('snart', sek < 5); if (sek < 5 && sek > 0) { l.tikk?.(); e.animate?.([{ transform: 'scale(1.5)' }, { transform: 'none' }], 260); } }
      if (sig !== M.sig) { if (!forst && n > (M.sj || 0)) { M.sj = n + 130; l.sjetong?.(); if (satt > (M.satt || 0)) l.klokke(72 + satt % 8 * 2, .04, .3, .12, 'triangle'); } M.sig = sig; M.satt = satt; }
      if (forst) [0, .12, .24, .44].forEach((t, i) => l.klokke([67, 67, 67, 72][i], t, i === 3 ? .7 : .14, .2, 'triangle')); // løpsfanfaren
      return;
    }
    if (m.d === 1) {
      const u = Math.floor((2400 - m.i) / 800); if (ny) si(hj, 'Til startstreken!', 5); if (u !== M.lampe && u >= 0 && u < 3) { M.lampe = u; l.klokke(60, 0, .28, .3, 'triangle'); l.dunk?.(); si(hj, ['På plass …', 'Klar …', 'Ferdig …'][u], 5 + u, 'stor'); } return;
    }
    // --- Løpet ---
    const r = [...m.r].map(Number), ute = !m.n; if (M.r !== m.r) { M.r = m.r; r.forEach((d, i) => { const b = M.br?.[d]; if (!b) return; b.style.setProperty('--i', i); b.classList.toggle('leder', i === 0); b.querySelector('.pl').textContent = i + 1; }); }
    const hei = new Set(m.hei); if (n > (M.heit || 0)) { M.heit = n + 200; for (const e of hj.q('.stilling')?.querySelectorAll('[data-p]') || []) e.classList.toggle('hei', hei.has(e.dataset.p)); }
    if (M.slag && m.f > .5 && !m.las) while (M.slag < n + 130) { const t = Math.max(0, (M.slag - n) / 1000), T = TAKT[m.spurt || 0]; M.slag += T; M.takt = !M.takt; l.glid(M.takt ? 47 : 43, 31, { t, l: .13, v: .34, type: 'sine' }); l.stoy({ t, l: .05, f: 2100, til: 1300, v: M.takt ? .13 : .22, q: 1.1 }); if (T > 550 || M.takt) l.stoy({ t: t + T / 2000, l: .035, f: 420, v: .13, q: .8 }); } // trommen alle kan heie i takt med
    for (const h of m.h) {
      const d = h.d; if (h.t === 'start') { l.smell(); l.jubel?.(); l.stoy({ l: .7, f: 500, til: 3400, v: .22 }); si(hj, 'DER GÅR DE!', 9, 'stor'); }
      if (h.t === 'gulrot') { meld(hj, lapp(hj, h, d, GULROT), h.gull ? 'gull' : 'gulrot'); if (n > (M.kn || 0)) { M.kn = n + 160; for (let i = 0; i < 3; i++) l.stoy({ t: .55 + i * .09, l: .05, f: 2600 - i * 300, til: 900, v: .26, q: 2 }); l.glid(64, 76, { t: .6, l: .22, v: .13, type: 'triangle' }); if (h.gull) hj.om(.5, () => l.gull()); } }
      if (h.t === 'snoball') { meld(hj, lapp(hj, h, d, SNO), 'sno'); l.kast?.(); if (n > (M.sp || 0)) { M.sp = n + 160; hj.om(.55, () => l.splatt()); } }
      if (h.t === 'rop' && n > (M.rop || 0) && h.n >= 16) { M.rop = n + 5000; const p = hj.spiller(h.p); if (p) meld(hj, `${hj.figur(p.fig)}<b>${hj.esc(p.navn)}</b><em>${h.n} heiarop på rad!</em>`, 'rop'); }
      if (h.t === 'mose') { si(hj, velg(hj, 'mose', d), 3); l.oi?.(); for (let i = 0; i < 4; i++) l.stoy({ t: .5 + i * .24, l: .07, f: 900, til: 500, v: .2, q: 1.5 }); }
      if (h.t === 'forbi') si(hj, velg(hj, 'forbi', d), 2);
      if (h.t === 'snubl') { si(hj, velg(hj, 'snubl', d), 4); l.glid(74, 50, { l: .4, v: .2, type: 'triangle' }); hj.om(.2, () => { l.dunk?.(); l.splatt(); }); }
      if (h.t === 'byks') { si(hj, velg(hj, 'byks', d), 1); l.glid(60, 84, { l: .3, v: .17, type: 'triangle' }); }
      if (h.t === 'tet' && !m.las && si(hj, velg(hj, 'tet', d), 2)) [72, 76, 79].forEach((x, i) => l.klokke(x, i * .07, .3, .14, 'triangle'));
      if (h.t === 'spurt') { si(hj, 'Innspurt! Hei alt dere kan!', 6, 'spurt'); l.jubel?.(); l.virvel(2.6); }
      if (h.t === 'las') { if (h.foto) { si(hj, 'Dette blir <b>målfoto!</b>', 8, 'spurt'); l.virvel(1.7); } }
      if (h.t === 'mal') { if (h.n === 1) { if (!m.foto) { M.fri = 0; si(hj, `${NAVN(d)} vinner!`, 9, 'stor vinner'); l.mal(); l.gull(); l.applaus?.(3); } } else if (n > (M.maal || 0)) { M.maal = n + 200; l.klokke(76 - h.n * 2, 0, .3, .12, 'triangle'); } }
      if (h.t === 'foto') foto(hj, d);
    }
    if (m.n && (!m.foto || m.f > 0) && M.vinner == null) { M.vinner = r[0]; M.fri = 0; si(hj, `${NAVN(r[0])} vinner!`, 9, 'stor vinner'); } // uansett hva som ble sagt sist: når første dyr er i mål, står vinneren øverst
    if (ute && m.f && naa > (M.fri || 0) + 500 && r.length) { const gap = m.x[r[0]] - m.x[r[1]], sist = r[5], igjen = LENGDE - m.x[r[0]]; si(hj, gap < .5 ? `${NAVN(r[0])} og ${NAVN(r[1])} side om side!` : m.x[r[0]] - m.x[sist] > 11 ? `${NAVN(sist)} trenger en gulrot!` : igjen > 60 ? `${NAVN(r[0])} leder feltet` : `${NAVN(r[0])} leder, ${Math.round(igjen / 10) * 10} meter igjen`, 0); }
    if (n > (M.hov || 0) && m.f > .3 && ute) { M.hov = n + 330; const v = Math.max(...m.v); if (v > 3) { l.stoy({ l: .05, f: 210, til: 120, v: .15, q: .7 }); l.stoy({ t: .1, l: .05, f: 180, til: 110, v: .12, q: .7 }); } }
  },
  tegn2d: tegn,
  fasit(S, hj) {
    const F = S.fasit, v = F.rekke[0], hvem = d => Object.keys(F.valg).filter(p => F.valg[p][0] === d).sort((a, b) => F.valg[b][1] - F.valg[a][1]), vant = hvem(v), best = vant.map(p => hj.spiller(p)).filter(Boolean).sort((a, b) => b.pluss - a.pluss);
    return { topp: `<h2 class="vinnerord">${hode(v)}<span>${NAVN(v)} vant${F.cm ? ` med ${meter(F.cm)}` : ''}!</span></h2>`, ned: `<div class="premier">${F.rekke.slice(0, 3).map((d, i) => { const h = hvem(d); return `<div class="premie p${i}" style="--f:${DYR[d].farge};--m:${DYR[d].mork}"><b>${i + 1}</b>${hode(d)}<span><u>${DYR[d].kort}</u><em>${i === 0 ? `Innsatsen × ${od(F.odds[d])}` : i === 1 ? 'Penger tilbake' : 'Innsatsen tapt'}</em></span><span class="fans">${fans(hj, h, 3)}</span></div>`; }).join('')}</div>${hj.tre ? '' : hj.lapper(best.slice(0, 6), p => '+' + hj.tall(p.pluss))}` };
  },
};

// Målfotoet: blits, svart ramme og gråtoner. Så kommer navnet, stemplet rett på bildet.
function foto(hj, d) {
  const e = hj.q('#rfoto'), l = hj.lyd; if (!e) return; e.className = 'na'; e.querySelector('span').textContent = ''; l.stoy({ l: .05, f: 5200, til: 2400, v: .5, q: 1 }); l.stoy({ t: .07, l: .06, f: 3000, til: 1500, v: .4, q: 1 }); l.glid(98, 104, { t: .1, l: .9, v: .035, type: 'sine' });
  hj.om(.35, () => l.hjerte?.()); hj.om(1.05, () => { e.querySelector('span').textContent = NAVN(d); e.style.setProperty('--f', DYR[d].farge); e.classList.add('navn'); l.smell(); l.gull(); l.jubel?.(); hj.minne.fri = 0; si(hj, `${NAVN(d)} vinner!`, 9, 'stor vinner'); }); hj.om(2.35, () => { e.className = ''; });
}
void MOSE;
