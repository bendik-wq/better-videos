import { START, MAL, KLAR, SVEIP, FALL, HINDER, vei } from './bane.js';
import { ikon, pil } from './ikoner.js';
const RING = 1500; // ms før trykket ringen begynner å krympe
export default {
  start(rot, S, hj) {
    const bane = S.spor.lek.bane; let m = null, mott = 0, vist = -1, ferdig = 0, sperr = 0, stopp = 0, raf = 0, glimtT = 0;
    rot.innerHTML = `<div class="stat"><b class="plass">–</b><i class="strek"><u></u></i><b class="rekke"></b></div><div class="vindu"><div class="ring"></div><div class="ting"></div><p class="ord"></p></div><button class="hopp" aria-label="Hopp">${pil()}<span>Hopp</span></button><button class="dukk" aria-label="Dukk">${pil(1)}<span>Dukk</span></button>`;
    const q = s => rot.querySelector(s), vindu = q('.vindu'), ring = q('.ring'), ting = q('.ting'), ord = q('.ord'), kn = [q('.hopp'), q('.dukk')], plass = q('.plass'), rekke = q('.rekke'), strek = q('.strek u');
    const trykk = g => { if (ferdig || hj.tid() < KLAR - 100) return; hj.send({ g }); hj.vibrer(12); const e = kn[g - 1]; e.classList.remove('na'); void e.offsetWidth; e.classList.add('na'); };
    kn.forEach((e, i) => e.addEventListener('pointerdown', ev => { ev.preventDefault(); trykk(i + 1); }));
    let y0 = null; vindu.addEventListener('pointerdown', e => { y0 = e.clientY; vindu.setPointerCapture?.(e.pointerId); }); vindu.addEventListener('pointermove', e => { if (y0 === null || Math.abs(e.clientY - y0) < 28) return; trykk(e.clientY < y0 ? 1 : 2); y0 = null; }); vindu.addEventListener('pointerup', () => { y0 = null; });
    const glimt = (k, t) => { rot.dataset.glimt = k; ord.textContent = t; glimtT = performance.now() + (k === 'treff' ? FALL : 480); };
    const bilde = () => { // 60 ganger i sekundet, så ikonet vokser jevnt selv om serveren bare melder fra noen ganger i sekundet
      if (stopp) return; raf = requestAnimationFrame(bilde); if (ferdig) return; const naa = performance.now(), t = hj.tid();
      if (glimtT && naa > glimtT) { glimtT = 0; delete rot.dataset.glimt; ord.textContent = ''; }
      const x = m ? m.x + m.v * Math.min(600, naa - mott) / 1000 : START; let i = m ? m.i : 0; while (bane[i] && bane[i][0] + .35 < x) i++; const h = bane[i];
      strek.style.width = Math.max(0, Math.min(100, (x - START) / (MAL - START) * 100)) + '%';
      if (i !== vist) { vist = i; if (h) { ting.innerHTML = ikon(h[1]); rot.dataset.vei = vei(h[1]); } else { ting.innerHTML = '<span class="flagg"></span>'; rot.dataset.vei = 0; } }
      if (t < KLAR) { ord.textContent = t < KLAR - 3000 ? 'Gjør deg klar' : `Løpet starter om ${Math.ceil((KLAR - t) / 1000)}`; ting.style.transform = 'scale(.6)'; ring.style.opacity = 0; return; }
      if (!glimtT && ord.textContent) ord.textContent = '';
      const om = h ? (h[0] - .4 - x) / Math.max(3, m?.v || 5) * 1000 - SVEIP - 50 : 900, n = Math.max(0, Math.min(1, 1 - om / RING)); // 1 = trykk nå
      ting.style.transform = `scale(${(.42 + .58 * n * n).toFixed(3)})`; ring.style.opacity = h ? Math.min(1, n * 2) : 0; ring.style.transform = `scale(${(1 + (1 - n) * 1.25).toFixed(3)})`; const naaTrykk = !!h && om < 110 && om > -260; if (naaTrykk !== !!sperr) { sperr = naaTrykk; rot.classList.toggle('trykk', naaTrykk); }
    }; raf = requestAnimationFrame(bilde);
    return {
      ramme(ny) {
        if (ny.h) { const h = ny.h; if (h.t === 'treff') { hj.vibrer([140, 50, 90]); glimt('treff', 'Au!'); } if (h.t === 'ren') { hj.vibrer(28); glimt('ren', h.n > 2 ? `${h.n} på rad` : 'Fint!'); } if (h.t === 'perf') { hj.vibrer([25, 35, 45]); glimt('perf', 'Perfekt!'); } return; }
        if (ferdig) return; m = ny; mott = performance.now(); plass.textContent = `${m.plass}. plass`; rekke.textContent = m.rekke > 1 ? `${m.rekke} på rad` : ''; rot.dataset.fyr = m.rekke >= 9 ? 3 : m.rekke >= 6 ? 2 : m.rekke >= 3 ? 1 : 0;
        if (m.mal) { ferdig = m.mal; hj.vibrer([80, 60, 80, 60, 200]); if (m.mal <= 3) hj.regn(80); rot.classList.add('ferdig'); rot.innerHTML = `<div class="imal"><div>${hj.figur(hj.jeg.fig)}</div><h2>${m.mal === 1 ? 'Du kom først i mål!' : `Du ble nummer ${m.mal}`}</h2><p>${m.mal < m.n ? 'Følg med på TV-en og hei på dem som er igjen.' : 'Alle er i mål.'}</p></div>`; }
      },
      slutt() { stopp = 1; cancelAnimationFrame(raf); },
    };
  },
  resultat(S, hj) { const i = S.fasit.rekke.findIndex(r => r[0] === hj.meg), r = S.fasit.rekke[i]; if (!r) return {}; return { tittel: i === 0 ? 'Du vant løpet!' : `Nummer ${i + 1} av ${S.fasit.rekke.length}`, under: `Du kom deg helskinnet forbi ${r[2]} av ${S.fasit.tot} hindre${r[4] ? `, ${r[4]} av dem perfekt` : ''}.` }; },
};
