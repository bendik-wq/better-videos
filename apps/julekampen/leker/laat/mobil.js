import { svarknapper, kvissResultat } from '../felles/mobil.js';
import { STILER } from './arrangement.js';
const knapper = svarknapper({ over: S => `<div class="rad"><div class="pott"><i></i><b>1000</b></div><button class="hjelp"><b>Hjelp</b><small>to svar bort, halv pott</small></button></div>`, tekst: S => S.spor.lek.st === 'vanlig' ? S.spor.lek.tekst : STILER[S.spor.lek.st] });
export default {
  start(rot, S, hj) {
    const k = knapper(rot, S, hj), h = rot.querySelector('.hjelp'), pott = rot.querySelector('.pott'), b = [...rot.querySelectorAll('[data-s]')], ord = rot.querySelector('.kvord'); let bedt = false, borte = null, laast = false;
    h.onclick = () => { if (bedt || laast || hj.tid() < (S.spor.lek.vent || 0)) return; bedt = true; h.disabled = true; hj.vibrer([20, 40, 20]); hj.send({ hjelp: 1 }); };
    return {
      ramme(m) {
        k.ramme(m); laast = Number.isInteger(m.s); h.disabled = bedt || laast || !!m.b || hj.tid() < (S.spor.lek.vent || 0);
        if (m.b && !borte) { borte = m.b; bedt = true; h.classList.add('brukt'); h.innerHTML = '<b>Hjelp brukt</b><small>halv pott</small>'; b.forEach((x, i) => x.classList.toggle('vekk', borte.includes(i))); if (!laast) ord.textContent = 'To gale svar er borte.'; }
        if (borte && !laast) borte.forEach(i => { b[i].disabled = true; });
        const v = Math.round(m.pott * (borte ? .5 : 1)); pott.lastElementChild.textContent = v; pott.firstElementChild.style.transform = `scaleX(${v / 1000})`; pott.classList.toggle('laast', laast);
      },
      slutt() { k.slutt(); },
    };
  },
  resultat(S, hj) { const r0 = kvissResultat(S, hj), r = S.fasit.stemmer?.[S.fasit.rett]?.includes(hj.meg) ? { ...r0, tittel: 'Riktig!' } : r0; return S.fasit.gehor?.includes(hj.meg) ? { tittel: 'Absolutt gehør!', under: 'Du kjente den igjen nesten med en gang' } : S.fasit.hjelp?.includes(hj.meg) && !r.under ? { ...r, under: 'Med litt hjelp, og halv pott' } : r; },
};
