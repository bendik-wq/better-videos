// Velgeren på mobilen: åtte dyr med hver sin superkraft. Trykk på et dyr sender { dyr: nummer }, og man kan bytte så lenge tida går.
//   const V = dyrevelger(el, hj, { felt: 'om', tittel: 'Adopter et dyr' });   felt: 'om' (slåsskamp), 'tog' (Dyretoget) eller '' (bare navnet)
//   V.ramme([d, n, fin] eller null);                                          det serveren sier at du har
import { DYR, hode, kjeledyrnavn } from './dyr.js';
export function dyrevelger(el, hj, { felt = 'om', tittel = 'Adopter et dyr' } = {}) {
  el.innerHTML = `<div class="dyrvelg${felt ? '' : ' enkel'}"><h2>${tittel}</h2><p></p><div class="dyrkort">${DYR.map((d, i) => `<button data-d="${i}" style="--f:${d.farge};--l:${d.lys};--m:${d.mork}">${hode(i)}<span><b>${d.navn}</b>${felt ? `<i>${d.kraft}</i><small>${d[felt]}</small>` : ''}</span></button>`).join('')}</div></div>`;
  const p = el.querySelector('p'), knapper = [...el.querySelectorAll('button')]; let har = -2, trykket = -1;
  const vis = d => knapper.forEach((b, i) => b.classList.toggle('valgt', i === d));
  el.querySelector('.dyrkort').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; trykket = +b.dataset.d; vis(trykket); hj.vibrer?.(25); hj.send({ dyr: trykket }); });
  return { ramme(v) { const d = v ? v[0] : -1, q = d + ':' + (v?.[1] ?? ''); if (q === har) return; har = q; if (d === trykket) trykket = -1; if (trykket < 0) vis(d); p.innerHTML = v ? `<b>${hj.esc(kjeledyrnavn(v))}</b> er din! Trykk på et annet dyr for å bytte.` : 'Trykk på dyret du vil ha med deg hjem.'; } };
}
