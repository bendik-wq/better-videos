import { FARGER, FARGENAVN, TID, GULL } from './server.js';
const PAKKE = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="16" width="30" height="21" rx="3" fill="currentColor"/><rect x="3" y="11" width="34" height="8" rx="2.5" fill="currentColor"/><path d="M17 11h6v26h-6zM20 11C14 11 9 8 11 4.500S19 5 20 11C21 5 27 1 29 4.500S26 11 20 11z" fill="#ffc928" stroke="#1c1430" stroke-width="1"/></svg>';
const SLEDE = '<svg viewBox="0 0 44 40" aria-hidden="true"><path d="M5 9c1 9 4 14 11 14h13c5 0 7-3 8-9l3-1c0 11-4 17-11 17H15C7 30 3 21 2 10z" fill="currentColor"/><path d="M4 36h31c5 0 7-3 6-7M13 30v6M29 30v6" fill="none" stroke="#ffc928" stroke-width="3" stroke-linecap="round"/></svg>';
export default {
  start(rot, S, hj) {
    const h = S.spor.lek.hjem[hj.meg] ?? 0; rot.style.setProperty('--f', FARGER[h]);
    rot.innerHTML = `<h2></h2><div class="flate"></div><div class="tall"><div class="bar">${PAKKE}<b>0</b><small>på hodet</small></div><div class="heim">${SLEDE}<b>0</b><small>hjemme</small></div></div>`;
    const t = rot.querySelector('h2'), flate = rot.querySelector('.flate'), bar = rot.querySelector('.bar b'), heim = rot.querySelector('.heim b'), boks = q => rot.querySelector(q); let gul = 0, sett = '', til = 0;
    hj.spak(flate, (x, y) => hj.jevnt({ x, y }));
    flate.insertAdjacentHTML('beforeend', `<div class="pil"><i>${SLEDE}</i><svg viewBox="0 0 60 44" aria-hidden="true"><path d="M30 2 57 41 30 32 3 41z" fill="var(--f)" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg></div>`); const pil = flate.querySelector('.pil'), ikon = pil.firstElementChild;
    const blink = (el, k) => { el.classList.remove(k); void el.offsetWidth; el.classList.add(k); }, si = (tekst, ms = 1100) => { sett = tekst; til = performance.now() + ms; t.textContent = tekst; };
    si(`Sleden din er ${FARGENAVN[h]}`, 2600);
    return { ramme(m) {
      if (m.h) { const e = m.h;
        if (e.t === 'tok') { hj.vibrer(e.k === 3 ? [30, 30, 80] : e.k === 2 || e.k === 6 ? 60 : 28); blink(boks('.bar'), 'hopp'); if (e.k === 3) si('Gullstjerne! Få den hjem!'); }
        if (e.t === 'lev') { hj.vibrer([40, 40, 90]); blink(boks('.heim'), 'hopp'); si(`+${e.v} hjemme!`); if (e.v >= 7) hj.regn(24); }
        if (e.t === 'kull') { hj.vibrer([220, 50, 220]); blink(flate, 'sot'); si('Au, kull!', 1300); }
        if (e.t === 'dult') { hj.vibrer([90, 40, 60]); si(e.av ? `${e.av} dyttet deg!` : 'Du ble dyttet!', 1300); }
        if (e.t === 'dyttet') { hj.vibrer(45); si('Godt dytt! Ta gavene!'); }
        return;
      }
      bar.textContent = m.b; heim.textContent = m.v; rot.classList.toggle('har', m.n > 0); rot.classList.toggle('svimmel', !!m.s);
      pil.style.transform = `rotate(${m.r}deg)`; ikon.style.transform = `translateX(-50%) rotate(${-m.r}deg)`; pil.style.opacity = m.d < 2 ? 0 : m.n ? 1 : .45;
      const gull = m.t >= GULL; if (gull && !gul) { gul = 1; rot.classList.add('gullregn'); hj.vibrer([60, 40, 60, 40, 160]); si('Gullregn! Gullgavene teller dobbelt', 2200); }
      if (performance.now() > til) { const ny = m.igjen <= 6 && m.n ? 'Løp hjem før tida er ute!' : m.n >= 10 ? 'Fullt! Løp hjem!' : m.n >= 5 ? 'Tungt å bære. Løp hjem?' : m.st ? 'En gullstjerne faller!' : m.n ? 'Følg pila hjem' : 'Løp under gavene!'; if (ny !== sett) t.textContent = sett = ny; }
    } };
  },
  resultat(S, hj) { const f = S.fasit, v = f.v[hj.meg] ?? 0, n = f.rekke.indexOf(hj.meg) + 1, tapt = f.igjen[hj.meg]; return n === 1 && v ? { tittel: 'Fullest slede!', under: `Gaver for ${v} poeng kom trygt hjem.` } : { under: `Du fikk hjem ${v} og ble nummer ${n} av ${f.rekke.length}.${tapt ? ` Du rakk ikke hjem med de siste ${tapt}.` : ''}` }; },
};
