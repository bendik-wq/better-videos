// Skrotraketten på mobilen: verkstedet mens det bygges, og et eget lite kamera med turboknapp mens det flys.
import { RUTER, pakkUt } from '../felles/skrot/deler.js';
import { kjor, sted } from '../felles/skrot/fysikk.js';
import { farkostHtml, verksted } from '../felles/skrot/mobil.js';
import { BANE, METER, meter } from './bane.js';
const R = RUTER.rakett;
const dom = (f, b) => { if (!f.length) return 'Trykk på skrot i haugen, eller dra det på plass'; let a = 9, z = -9; const l = b.land < 0 ? b.n : Math.min(b.n, Math.floor(b.land * 60)); for (let i = 0; i < l; i++) { a = Math.min(a, b.R[i]); z = Math.max(z, b.R[i]); } const m = meter(b); return b.land < 0 ? 'Den kommer aldri ned igjen!' : m < 5 ? 'Feil vei, sjef!' : z - a > 6.3 ? 'Den kommer til å snurre' : m < 90 ? 'Mangler litt trøkk' : m < 200 ? 'Den flyr, i hvert fall' : m < 340 ? 'Dette kan bli bra!' : 'Dette kan bli STORT!'; };
export default {
  start(rot, S, hj) {
    let vis = '', v = null, m = null, mott = 0, raf = 0, tur = null, turN = '', sagt = false, landet = false; const $ = s => rot.querySelector(s);
    const bytt = n => { if (vis === n) return false; vis = n; v?.slutt(); v = null; cancelAnimationFrame(raf); return true; };
    function fly() {
      raf = requestAnimationFrame(fly); if (!tur || !m) return; const u = m.f === 'fly' ? (m.ft + performance.now() - mott) / 1000 : 0, p = sted(tur, u), r = 26, el = $('.skfly'); if (!el) return; const H = el.clientHeight, bakke = Math.min(H * .72, H * .5 + p[1] * r);
      $('.skrakett').style.transform = `translate(-50%,-50%) rotate(${-p[2]}rad)`; $('.sksno').style.transform = `translateY(${Math.min(H * 1.6, H * .5 + p[1] * r + 18)}px)`; $('.sksno').style.backgroundPositionX = -p[0] * r + 'px'; $('.skhimmel').style.backgroundPosition = `${-p[0] * 5}px ${p[1] * 5}px`; $('.skm').textContent = Math.round(p[0] * METER) + ' m'; $('.skh').textContent = `${Math.max(0, Math.round(p[1] * METER))} m over snøen`; void bakke;
      if (m.f === 'fly' && u >= tur.tid && !landet) { landet = true; hj.vibrer([60, 40, 120]); const k = $('.skturbo'); k.disabled = true; k.textContent = 'Landet!'; }
    }
    return {
      ramme(n) {
        if (n.h) { v?.ramme(n); return; } m = n; mott = performance.now();
        if (n.f === 'bygg' || n.f === 'intro') { if (bytt('bygg' + n.r)) v = verksted(rot, S, hj, { R, meter, dom, kjor: f => kjor(R, f, { ...BANE, trygg: true }), over: n.r ? 'Skru på noe bedre. Den lengste turen teller!' : 'Trykk på skrot for å skru det på. Trykk igjen for å ta det av.' }); v.ramme(n); return; }
        if (n.f === 'vis') { if (bytt('vis')) rot.innerHTML = `<div class="skres"><h2>Du fløy</h2><div class="skstor">${hj.tall(n.m)} m</div><p>Det er nummer ${n.pl} av ${n.n}. Nå får du stjele en del og skru litt til!</p></div>`; return; }
        if (bytt('fly' + n.r)) { sagt = landet = false; turN = ''; rot.innerHTML = `<div class="skfly"><div class="skhimmel"></div><div class="sksno"></div><div class="skrakett" style="width:${R.B * 26}px;height:${R.H * 26}px">${farkostHtml(R, pakkUt(n.c).map((q, i) => [i, ...q]), 26, hj.figur(hj.jeg.fig))}</div><div class="skm">0 m</div><div class="skh"></div></div><button type="button" class="skturbo" disabled>Gjør deg klar …</button>`; $('.skturbo').addEventListener('pointerdown', () => { if (sagt || m.f !== 'fly') return; sagt = true; hj.send({ n: 1 }); hj.vibrer([40, 20, 200]); const k = $('.skturbo'); k.disabled = true; k.textContent = 'TURBO!'; }); fly(); }
        const nn = [n.c, n.fr, n.tu].join(); if (nn !== turN) { turN = nn; tur = kjor(R, pakkUt(n.c), { ...BANE, fro: n.fr, turbo: n.tu == null ? [] : [n.tu] }); } if (n.f === 'fly' && !sagt && !landet) { const k = $('.skturbo'); if (n.tu != null) { sagt = true; k.disabled = true; k.textContent = 'TURBO!'; } else if (k.disabled) { k.disabled = false; k.textContent = 'TURBO'; } }
      }, slutt() { v?.slutt(); cancelAnimationFrame(raf); },
    };
  },
  resultat(S, hj) { const r = S.fasit.rekke, i = r.findIndex(q => q[0] === hj.meg); if (i < 0) return {}; const m = Math.max(...r[i].slice(1).filter(x => x !== null)); return { tittel: `${hj.tall(m)} meter!`, under: i ? `Nummer ${i + 1} av ${r.length}. ${hj.esc(hj.spiller(r[0][0])?.navn || '')} fløy lengst.` : 'Ingen fløy lenger enn deg!' }; },
};
