import { svarknapper, kvissResultat } from '../felles/mobil.js';
import { VENT, verdi } from './poeng.js';
const start = svarknapper({ over: () => '<div class="verdt" aria-hidden="true"><i></i><b>1000</b></div>' });
export default {
  start(rot, S, hj) {
    const o = start(rot, S, hj), el = rot.querySelector('.verdt'), b = el.querySelector('b'), i = el.querySelector('i'); let laast = false;
    const ur = setInterval(() => { if (laast) return; laast = !!rot.querySelector('.valgt'); const v = verdi(hj.tid()); b.textContent = v; i.style.transform = `scaleX(${(v - 200) / 800})`; el.classList.toggle('laast', laast); }, 120);
    return { ramme: m => o.ramme(m), slutt() { clearInterval(ur); o.slutt(); } };
  },
  resultat: kvissResultat,
};
