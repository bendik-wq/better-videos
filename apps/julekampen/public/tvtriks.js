// Triksene på TV-en: viser hvert kort stort, i tur og orden, og holder igjen poengene på tavla til øyeblikket de skifter hender.
import { esc, tall, figur, fullt, medAdj } from '/delt.js';
import { KORT, kortHtml, myntHtml } from '/kort.js';
import { stikk } from '/lyd.js';
const TREFF = { tyv: 900, snylter: 700, dobbel: 700, mynt: 2150, storm: 800, bytte: 900, robin: 900, skatt: 900, lodd: 700, vedd: 1100, kvitt: 1700, pott: 600, kastet: 2700 }; // ms fra start til poengene flytter seg

export function lagTriks({ S, lyd, regi, verden, poeng }) {
  const rot = document.querySelector('#triks'); let sett = 0, venter = [], tider = [], rom = '', pottVist = null;
  const om = (ms, f) => { const id = setTimeout(() => { tider = tider.filter(x => x !== id); f(); }, ms); tider.push(id); };
  const p = pid => S().spillere.find(x => x.pid === pid), navn = pid => esc(p(pid)?.navn || 'noen'), hele = pid => esc(p(pid) ? fullt(p(pid), 19) : 'noen'), navner = l => { const n = l.map(navn); return n.length > 1 ? n.slice(0, -1).join(', ') + ' og ' + n.at(-1) : n[0] || ''; };
  const lag = i => S().lag?.[i] || { navn: 'Laget', farge: '#ffc23a' }, lagNaa = q => venter.find(e => e.k === 'kastet' && e.paa === q.pid)?.fra ?? q.lag; // den som er stemt ut, står på det gamle laget til det er avslørt
  const uvist = pid => venter.reduce((s, e) => s + (e.d?.[pid] || 0), 0);

  function motta() {
    const s = S(); if (rom !== s.kode + s.runder || s.fase === 'lobby') { rom = s.kode + s.runder; glem(); sett = 0; }
    if (!['stilling', 'intro', 'fasit', 'vedd'].includes(s.fase)) { if (venter.length || rot.firstChild) glem(); sett = Math.max(sett, ...(s.triks || []).map(e => e.id)); return; }
    for (const e of s.triks || []) { if (e.id <= sett) continue; sett = e.id; if (e.om < -1500) continue; venter.push(e); om(Math.max(0, e.om), () => spill(e)); }
  }
  function glem() { tider.forEach(clearTimeout); tider = []; const n = venter.length; venter = []; rot.replaceChildren(); document.body.classList.remove('triksnaa'); verden()?.triksSlutt?.(); if (n) poeng(); }
  // t: tittel, u: undertekst, slag: farge på båndet, k: kort eller mynt til venstre
  function vis({ k, t, u = '', slag = '', figurer = [], liste = '' }, ms) {
    const d = document.createElement('div'); d.className = 'trikset ' + slag; d.style.setProperty('--ms', ms + 'ms');
    d.innerHTML = `<div class="straaler"></div>${k || ''}<div class="triksbaand"><div class="trikshvem">${figurer.filter(p).map(pid => figur(p(pid).fig)).join('<i></i>')}</div><h2>${t}</h2>${u ? `<p>${u}</p>` : ''}${liste}</div>`; rot.replaceChildren(d); document.body.classList.add('triksnaa'); return d;
  }
  const bytt = (d, t, u, slag) => { d.querySelector('h2').innerHTML = t; const q = d.querySelector('p'); if (q && u !== undefined) q.innerHTML = u; if (slag) d.classList.add(slag); d.querySelector('.triksbaand').classList.remove('smell'); void d.offsetWidth; d.querySelector('.triksbaand').classList.add('smell'); };
  function spill(e) {
    const f = TREFF[e.k] * Math.min(1, e.ms / 2600), A = hele(e.av), B = hele(e.paa), n = tall(e.n || 0), kort = e.k in KORT ? kortHtml(e.k, 'snudd') : ''; let d; verden()?.triks?.(e, f / 1000, e.ms / 1000); if (kort) lyd.sus2?.();
    if (e.bitt) d = vis({ k: kort, slag: 'vern', figurer: [e.av, e.paa], ...{ tyv: { t: `${A} lister seg inn hos ${B} …`, u: '&nbsp;' }, snylter: { t: `${A} prøver å snylte på ${B} …`, u: '&nbsp;' }, storm: { t: `${A} sender en snøstorm mot ${B} …`, u: '&nbsp;' }, bytte: { t: `${A} vil bytte med ${B} …`, u: '&nbsp;' }, robin: { t: `Robin Nisse sikter på ${B} …`, u: '&nbsp;' } }[e.k] }, e.ms);
    else d = vis({ k: kort, figurer: [e.av, e.paa], ...({
      tyv: () => ({ slag: 'stjel', t: `${A} stjeler ${n} fra ${B}!` }),
      snylter: () => ({ slag: 'stjel', t: `${A} snylter på ${B}`, u: `Halvparten av det ${B} vinner i neste runde, går til ${A}.` }),
      dobbel: () => ({ slag: 'sats', t: `${A} tar en dobbel gløgg`, u: `Alt ${A} vinner i neste runde, teller dobbelt.` }),
      mynt: () => ({ slag: 'sats', k: myntHtml(e.vant), t: `${A} kaster Sjansemynten …`, u: `Kron: stor gevinst. Mynt: det koster.` }),
      storm: () => ({ slag: 'luring', t: `${A} sender en snøstorm mot ${B}`, u: 'Mobilen snør ned når neste runde starter.' }),
      bytte: () => ({ slag: 'luring', t: `Byttenissen! ${A} og ${B} bytter`, u: `${n} poeng skifter hender.` }),
      robin: () => ({ slag: 'stjel', t: `Robin Nisse tar ${n} fra ${B}`, u: `Alt går til ${navner(e.til || [])}.`, figurer: [e.paa, ...(e.til || [])] }),
      skatt: () => ({ slag: 'stjel', t: `Skattefuten! ${A} krever inn ${n}`, u: `${navner(e.fra || [])} må betale.`, figurer: [e.av] }),
      lodd: () => e.pott ? { slag: 'jackpot', t: `${A} skrapte fram JULEPOTTEN!`, u: `${n} poeng rett i lomma!` } : e.n ? { slag: 'sats', t: `${A} skrapte fram ${n}!` } : { slag: 'kull', t: `${A} skrapte fram kull`, u: 'Nissen beklager. Eller, ikke egentlig.' },
      kvitt: () => ({ slag: 'sats', k: myntHtml(e.vant), t: `${A}: dobbelt eller kvitt?`, u: `${n} poeng står på spill.` }),
      pott: () => ({ slag: 'jackpot', k: '<img class="stripott" src="/kort-pott.webp" alt="">', t: 'JULEPOTTEN!', u: `${navner(e.til)} tar ${tall(e.n)}${e.til.length > 1 ? ' hver' : ''}!`, figurer: e.til.slice(0, 4) }),
      vedd: () => veddet(e),
      kastet: () => ({ slag: 'luring', k: `<div class="lagkort" style="--lag:${lag(e.fra).farge}">${lag(e.fra).navn}</div>`, t: `${lag(e.fra).navn} har stemt …`, u: 'Flertallet er enige. En av dem må ut.', figurer: [] }),
    }[e.k] || (() => ({ t: '' })))() }, e.ms);
    if (e.k === 'kastet') lyd.virvel?.(f / 1000); if (e.k === 'mynt' || e.k === 'kvitt') { lyd.sus?.(); om(f * .35, () => lyd.hjul?.()); om(f * .7, () => lyd.hjul?.()); }
    om(f, () => {
      const i = venter.indexOf(e); if (i >= 0) venter.splice(i, 1); poeng();
      if (e.bitt) { lyd.hund?.(); lyd.feil?.(); bytt(d, 'Vakthunden beit!', { tyv: `${A} må betale ${B} ${n}.`, snylter: `Nå er det ${B} som snylter på ${A}.`, storm: `Nå er det ${A} som snør ned.`, bytte: `${A} må betale ${B} ${n}.`, robin: `${A} må betale ${B} ${n}.` }[e.k], 'bitt'); d.querySelector('.kort')?.insertAdjacentHTML('afterend', kortHtml('vakt', 'smekk')); return; }
      if (e.k === 'mynt') { bytt(d, e.vant ? `Kron! +${n} til ${A}` : `Mynt! ${A} taper ${n}`, e.vant ? 'Nissen smiler.' : 'Halvparten går i Julepotten.', e.vant ? 'jackpot' : 'kull'); return utfall(e.vant); }
      if (e.k === 'kvitt') { bytt(d, e.vant ? `DOBBELT! +${n} til ${A}` : `KVITT! ${A} taper ${n}`, e.vant ? 'Den satt!' : 'Alt fra runden er borte.', e.vant ? 'jackpot' : 'kull'); regi.si(e.vant ? 'doblet' : 'tapte', { etter: .8, hvil: 14 }); return utfall(e.vant); }
      if (e.k === 'kastet') { bytt(d, `${B} er stemt ut!`, `${e.n ? `Får ${n} i sluttpakke, og` : ''} ${e.n ? 'spiller' : 'Spiller'} nå for ${lag(e.til).navn}.`, 'bitt'); const kort = d.querySelector('.lagkort'); if (kort && p(e.paa)) { kort.classList.add('apnet'); kort.style.setProperty('--lag', lag(e.til).farge); kort.innerHTML = `${figur(p(e.paa).fig)}${lag(e.til).navn}`; } lyd.buu?.(); stikk('tyveri'); return regi.si('kastet', { etter: .5, viktig: true }); }
      if (e.k === 'pott' || e.pott) { stikk('jackpot'); lyd.jubel?.(); return regi.si('jackpot', { etter: 1.2, viktig: true }); }
      if (e.k === 'storm') return lyd.vind?.(); if (e.k === 'dobbel') return lyd.pling?.(); if (e.k === 'lodd') return e.n ? lyd.kasse?.() : lyd.kull(); if (e.k === 'vedd') return utfall(e.rett.length);
      stikk('tyveri'); lyd.mynter?.(); if (e.k !== 'snylter') regi.si('stjalet', { etter: .9, hvil: 12 });
    });
    om(e.ms - 260, () => { d.classList.add('ut'); }); om(e.ms, () => { d.remove(); if (!rot.firstChild) document.body.classList.remove('triksnaa'); });
  }
  const utfall = bra => { stikk(bra ? 'gevinst' : 'tap'); (bra ? lyd.kasse : lyd.kull)?.(); };
  function veddet(e) {
    const rad = ([pid, n]) => `<span class="${n > 0 ? 'inn' : 'ut_'}">${p(pid) ? figur(p(pid).fig) : ''}<b>${navn(pid)}</b><i>${n > 0 ? '+' : '−'}${tall(Math.abs(n))}</i></span>`, alle = [...e.rett.sort((a, b) => b[1] - a[1]), ...e.feil];
    return { slag: e.rett.length ? 'jackpot' : 'kull', k: '', t: e.vinnere.length ? `${navner(e.vinnere.slice(0, 3))} vant runden` : 'Ingen vant runden', u: e.rett.length ? `${navner(e.rett.map(x => x[0]))} trodde på det!` : e.vinnere.length ? 'Og ingen hadde trodd det. Halve innsatsen går i Julepotten.' : 'Alle får innsatsen tilbake.', figurer: e.vinnere.slice(0, 3), liste: alle.length ? `<div class="veddrad">${alle.slice(0, 10).map(rad).join('')}</div>` : '' };
  }
  // Julepotten som ryker på et gullspørsmål eller i finalen. Poengene er allerede delt ut av serveren.
  function pott(til, n) { spill({ k: 'pott', til, n, ms: 3800, d: null }); }
  const strek = s => `<span class="pottstrek ${pottVist !== null && s.pott > pottVist ? 'opp' : ''}" title="Julepotten">${(pottVist = s.pott, '')}<img src="/kort-pott.webp" alt="" onerror="this.remove()">Julepotten <b>${tall(s.pott)}</b></span>`;

  // --- Tavla der folk vedder ---
  let forLagt = 0;
  function tavle(app, nytt) {
    const s = S(), v = s.vedd; if (!v) return; const L = [...s.spillere].sort((a, b) => b.poeng - a.poeng);
    if (nytt) { forLagt = 0; app.innerHTML = `<div class="sporsmal veddtavle"><div class="over"><h2>Hvem vinner «${esc(s.navn)}»?</h2><p class="fordi">Sats på mobilen. Jo lenger bak, jo høyere odds!</p></div><div class="ned"><div class="oddsrad ${L.length > 9 ? 'mange' : ''}" style="--n:${L.length}">${L.map(p => `<div class="odds" data-p="${p.pid}">${figur(p.fig)}<span class="${p.navn.length > 9 ? 'lang' : ''}">${medAdj(p)}</span><b>×${String(v.odds[p.pid] ?? 2).replace('.', ',')}</b><div class="hvem"></div></div>`).join('')}</div></div></div>`; }
    for (const el of app.querySelectorAll('.odds')) { const l = v.lagt.filter(x => x[1] === el.dataset.p), h = el.lastElementChild; if (h.children.length !== l.length) { h.innerHTML = l.map(([pid, , n]) => `<span>${figur(p(pid)?.fig ?? 0)}<i>${tall(n)}</i></span>`).join(''); el.classList.remove('hopp'); void el.offsetWidth; el.classList.add('hopp'); } }
    if (v.lagt.length > forLagt) { lyd.sjetong?.(); lyd.mynt?.(v.lagt.length); const [av, paa] = v.lagt.at(-1); verden()?.sjetonger?.(av, paa); } forLagt = v.lagt.length;
  }
  return { motta, uvist, lagNaa, strek, pott, tavle, get opptatt() { return venter.length > 0; } };
}
