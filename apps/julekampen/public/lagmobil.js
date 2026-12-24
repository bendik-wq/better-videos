// Lag på mobilen: velg lag før start, se hvordan laget ligger an, og stem ut en av dine egne mellom lekene.
import { esc, tall, figur, medAdj } from '/delt.js';

export function lagLag({ send }) {
  const ark = document.createElement('div'); ark.id = 'lagark'; ark.hidden = true; ark.setAttribute('role', 'dialog'); ark.setAttribute('aria-label', 'Stem ut noen fra laget'); document.body.append(ark);
  let S = null, tegnet = '', arkS = '', motFor = 0; const vibrer = m => navigator.vibrate?.(m), jeg = () => S.spillere.find(p => p.pid === S.meg.pid), mitt = () => S.lag?.[jeg()?.lag];
  const lukk = () => { ark.hidden = true; ark.replaceChildren(); arkS = ''; };
  const html = m => m.lag ? '<div id="mittlag"></div>' : '';
  function vis(m) {
    S = m; const l = mitt(); document.body.classList.toggle('paalag', !!l); if (l) document.body.style.setProperty('--lag', l.farge);
    if (!l || !S.meg.utstem || S.pause) { if (!ark.hidden) lukk(); if (!l) return; }
    const u = S.meg.utstem, el = document.querySelector('#mittlag'), plass = 1 + S.lag.filter(x => x.poeng > l.poeng).length;
    if (el) {
      const ny = S.fase === 'lobby' ? 'L' + JSON.stringify(S.spillere.map(p => [p.navn, p.lag])) + S.lag.length : [l.navn, plass, l.poeng, u?.stemt, u?.mot, !!u].join('|');
      if (ny !== tegnet || !el.firstChild) { tegnet = ny; if (S.fase === 'lobby') lobby(el); else {
        el.innerHTML = `<p class="laglinje"><b>${l.navn}</b>${S.lag.length > 1 ? (plass === 1 ? 'leder' : `ligger på ${plass}. plass`) + ` med ${tall(l.poeng)}` : ''}</p>${u ? `${u.mot ? `<p class="lagfare">${u.mot > 1 ? `${u.mot} på laget` : 'Noen på laget'} vil ha deg ut!</p>` : ''}<button class="knapp stille" id="stemut">${u.stemt ? `Du vil ha ut ${esc(S.spillere.find(p => p.pid === u.stemt)?.navn)}` : 'Stem ut noen fra laget'}</button>` : ''}`;
        const k = el.querySelector('#stemut'); if (k) k.onclick = () => { vibrer(15); apne(); }; } }
    }
    if (u?.mot > motFor) vibrer([120, 60, 120]); motFor = u?.mot || 0; if (!ark.hidden) apne();
  }
  function lobby(el) {
    const min = jeg().lag; el.innerHTML = `<h3>Velg lag</h3><div class="lagvelg">${S.lag.map((l, i) => `<button data-l="${i}" style="--lag:${l.farge}" aria-pressed="${i === min}"><b>${l.navn}</b><span>${S.spillere.filter(p => p.lag === i).map(p => figur(p.fig)).join('') || '<i>Ingen ennå</i>'}</span></button>`).join('')}</div>`;
    el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { if (+b.dataset.l !== jeg().lag && send({ t: 'lag', v: +b.dataset.l })) vibrer(20); });
  }
  function apne() {
    const u = S.meg.utstem, l = mitt(); if (!u) return lukk(); const andre = S.spillere.filter(p => p.lag === jeg().lag && p.pid !== S.meg.pid).sort((a, b) => b.poeng - a.poeng), ny = JSON.stringify([andre.map(p => [p.pid, p.poeng]), u]); if (ny === arkS) return; arkS = ny; ark.hidden = false;
    ark.innerHTML = `<div class="lagarket"><h2>Hvem skal ut av ${l.navn}?</h2><p>${u.trengs > 1 ? `Det trengs ${u.trengs} stemmer.` : 'Din stemme er nok!'} Den som ryker, må bytte lag og får sluttpakke av dere. Ingen får vite hvem som stemte.</p><div class="ofre">${andre.map(p => `<button data-p="${p.pid}" aria-pressed="${u.stemt === p.pid}">${figur(p.fig)}<span>${medAdj(p)}</span><i>${u.har[p.pid] ? `${u.har[p.pid]} av ${u.trengs}` : tall(p.poeng)}</i></button>`).join('')}</div><button class="knapp" id="lagferdig">${u.stemt ? 'Ferdig' : 'Vi beholder alle'}</button></div>`;
    ark.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { vibrer(30); send({ t: 'stemut', paa: u.stemt === b.dataset.p ? null : b.dataset.p }); if (u.trengs === 1) lukk(); }); ark.querySelector('#lagferdig').onclick = lukk; ark.onclick = e => { if (e.target === ark) lukk(); };
  }
  return { html, vis, nullstill: () => { lukk(); tegnet = ''; document.body.classList.remove('paalag'); } };
}
