// «Hagen» på mobilen: valget av kjæledyr og frø i lobbyen, og stripa «Hagen din» mellom rundene.
// Reglene ligger i src/hage.js. Her vises det S.meg.hage sier, og trykkene sendes som { t: 'hage', … }. Vanning og høsting vises med en gang, så hvert trykk føles.
import { esc, tall } from '/delt.js';
import { DYR, hode } from '/dyr.js';
import { FRO, EVNE, STEDER, plante, sted, draape } from '/hagetegn.js';
if (!document.querySelector('link[href="/hage.css"]')) document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="/hage.css">');
const $ = s => document.querySelector(s);
const portrett = g => `<img ${g.sp ? 'class="spok" ' : ''}src="/dyr-${DYR[g.d].id}-${g.fin < -35 ? 0 : 1}.webp" alt="" draggable="false">`, HVOR = { skog: 'i skogen', fjos: 'i fjøset', nabo: 'hos naboen' };
const RING = 2 * Math.PI * 27, BILDE = { spist: 'plante', nam: 'plante', bitt: 'au' };

export function lagHage({ send, regn }) {
  let g = null, rom = '', nr = '', sett = 0, ko = [], naa = null, tid = 0, apen = '', fest = null, tegnet = '', ringFra = 0, plask = false, laast = 0, ventP = 0, haap = null;
  const vibrer = m => navigator.vibrate?.(m), sendt = o => send({ t: 'hage', ...o }) !== false, spretter = el => { if (!el) return; el.classList.remove('hopp'); void el.offsetWidth; el.classList.add('hopp'); };
  // Det jeg nettopp trykket på, vises med en gang og får stå til serveren er enig. Ellers ville beskjedene fra de andre fått knappene til å blinke.
  const gjett = felt => { haap = { til: Date.now() + 1500, nr: g.nr, felt: { ...haap?.felt, ...felt } }; Object.assign(g, felt); };
  const flett = ny => { if (haap && (Date.now() > haap.til || haap.nr !== ny.nr || Object.entries(haap.felt).every(([k, v]) => ny[k] === v))) haap = null; return { ...ny, ...(haap && { ...('d' in haap.felt && haap.felt.d !== ny.d && { n: null }), ...haap.felt }) }; };
  const lobby = () => '<div id="hagelobby"></div>', html = () => '<div id="hage"></div>';

  // --- Lobbyen: to rader, ett trykk velger ---
  function visLobby(el, m) {
    const nytt = m.meg?.hage; if (!nytt) return; g = flett(nytt);
    if (!el.firstChild) {
      el.innerHTML = `<section><h3>Velg kjæledyr</h3><div class="hdyr">${DYR.map((d, i) => `<button type="button" data-d="${i}" aria-label="${d.navn}" style="--f:${d.farge};--m:${d.mork}">${hode(i)}</button>`).join('')}</div><p class="hkraft"></p></section>
      <section><h3>Velg en plante</h3><div class="hfro">${froknapper()}</div></section>`;
      const faner = [...el.querySelectorAll('h3')], apne = i => { el.dataset.fane = i; faner.forEach((f, j) => f.setAttribute('aria-selected', i === j)); }; faner.forEach((f, i) => f.onclick = () => apne(i)); apne(g.d != null && !g.fro ? 1 : 0);
      el.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const d = +b.dataset.d; if (!g.fro && el.classList.contains('trang')) setTimeout(() => apne(1), 1100); if (g.d === d || !sendt({ dyr: d })) return; if (g.d == null) regn(12); gjett({ d }); g.n = null; vibrer([20, 30, 40]); merk(el); spretter(b); });
      el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { if (g.fro === b.dataset.f || !sendt({ fro: b.dataset.f })) return; if (!g.fro) regn(12); gjett({ fro: b.dataset.f }); vibrer([20, 30, 40]); merk(el); spretter(b); });
    }
    el.classList.toggle('trang', !!m.lag && innerHeight < (m.lag.length > 2 ? 830 : 700)); merk(el);
  }
  function merk(el) {
    el.querySelectorAll('[data-d]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.d === g.d)); el.querySelectorAll('[data-f]').forEach(b => b.setAttribute('aria-pressed', b.dataset.f === g.fro));
    const p = el.querySelector('.hkraft'), t = g.d == null ? 'Det følger deg hele kvelden og finner poeng til deg.' : `<b>${g.n == null ? DYR[g.d].navn : esc(DYR[g.d].navnene[g.n])}: ${DYR[g.d].kraft}</b><br>${EVNE[g.d]}`; if (p.dataset.t !== t) p.innerHTML = p.dataset.t = t;
  }
  const froknapper = () => Object.entries(FRO).map(([f, d]) => `<button type="button" data-f="${f}" aria-label="${d.navn}: vannes ${d.vann} ganger, ${d.poeng ? `gir ${d.poeng} poeng` : 'biter de andre'}">${plante(f, d.vann)}<b>${d.kort}</b><i>${d.poeng ? '+' + d.poeng : 'Biter!'}</i><em>${d.vann}${draape}</em></button>`).join('');

  // --- Stripa mellom rundene ---
  function vis(m) {
    const lob = $('#hagelobby'); if (lob) return visLobby(lob, m); const el = $('#hage'), ny = m.meg?.hage; if (m.fase === 'slutt') return ny?.sum > 0 && !$('#hagesum') ? $('#app .midt .poeng')?.insertAdjacentHTML('afterend', `<p id="hagesum">Hagen ga deg ${tall(ny.sum)} av dem</p>`) : undefined; if (!el) { apen = ''; return; } if (!ny || ny.d == null) return;
    if (rom !== m.kode) { rom = m.kode; sett = 0; } const n = m.kode + ny.nr; if (n !== nr) { nr = n; apen = ''; ko = []; naa = null; fest = null; clearTimeout(tid); tid = 0; }
    g = flett(ny); const nye = (ny.nytt || []).filter(b => b[0] > sett); ko.push(...nye); sett = Math.max(sett, ...nye.map(b => b[0]));
    neste(); tegn(); if (m.fase === 'stilling') plassen(m);
  }
  // Poengene og plassen midt på skjermen følger med når man høster eller blir bitt.
  function plassen(m) {
    const jeg = m.spillere.find(p => p.pid === m.meg.pid), e = $('#app .midt .poeng'), t = tall(jeg.poeng); if (!e || e.textContent === t) return; e.textContent = t; e.classList.remove('hnyss'); void e.offsetWidth; e.classList.add('hnyss');
    const h = $('#app .midt h2'), p = [...$('#app .midt').children].find(x => x.tagName === 'P' && !x.className); h.textContent = `Du ligger på ${1 + m.spillere.filter(p => p.poeng > jeg.poeng).length}. plass`; if (p) p.textContent = m.meg.foran ? `${tall(m.meg.foran.diff)} poeng opp til ${m.meg.foran.navn}.` : 'Alle jakter på deg nå!';
  }
  // Beskjedene kommer én og én, store og tydelige. Et trykk hopper videre.
  function neste() { if (naa || fest || !ko.length) return; naa = ko.shift(); const [, , slag] = naa; vibrer(slag === 'gull' ? [40, 40, 40, 40, 40, 40, 260] : ['spist', 'bitt'].includes(slag) ? [160, 60, 160] : slag === 'tomt' ? 90 : [30, 40, 60]); if (slag === 'gull') regn(70); else if (slag === 'nam') regn(24); else if (slag === 'funn') regn(8); clearTimeout(tid); tid = setTimeout(videre, slag === 'gull' ? 4200 : 2500); }
  function videre() { clearTimeout(tid); tid = 0; naa = null; neste(); tegn(); }

  const knapp = (klasse, bilde, stor, liten, av) => `<button type="button" class="hk ${klasse}" ${av ? 'aria-disabled="true"' : ''}><span class="hbilde">${bilde}</span><span class="htekst"><b>${stor}</b><small>${liten}</small></span></button>`;
  const ring = (fra, til) => `<svg class="hring" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27"/><circle class="fyll" cx="32" cy="32" r="27" stroke-dasharray="${RING.toFixed(1)}" style="--fra:${(RING * (1 - fra)).toFixed(1)};--til:${(RING * (1 - til)).toFixed(1)}"/></svg>`;
  function tegn() {
    const el = $('#hage'); if (!el || !g) return; const f = FRO[g.fro], moden = f && g.s >= f.vann, mod = fest ? 'fest' : naa ? 'ord' : !f ? 'fro' : apen;
    const n = [mod, naa?.[0], fest?.n, g.nr, g.fro, g.s, g.v, g.ute, g.d, g.n, g.av, el.dataset.nr ||= Math.random()].join('|'); if (n === tegnet) return; tegnet = n; const slurp = plask; plask = false;
    el.className = mod; const tittel = t => `<h4>${t}</h4>`;
    if (mod === 'fest') { el.innerHTML = `<div class="hord gull"><span class="hbilde">${plante(fest.fro, FRO[fest.fro].vann)}</span><p>${FRO[fest.fro].navn} i hus!</p><strong>+${tall(fest.n)}</strong></div>`; return; }
    if (mod === 'ord') { const [, t, slag, p] = naa; el.innerHTML = `<div class="hord ${slag}"><span class="hbilde">${BILDE[slag] === 'plante' ? plante(g.fro, g.s, { bitt: slag === 'spist' }) : BILDE[slag] === 'au' ? plante('kjott', 3) : portrett(g)}</span><p>${esc(t)}</p>${p ? `<strong>${p > 0 ? '+' : '−'}${tall(Math.abs(p))}</strong>` : ''}</div>`; el.firstChild.onclick = videre; return; }
    if (mod === 'fro') { el.innerHTML = tittel('Velg nytt frø') + `<div class="hfro">${froknapper()}</div>`; el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { if (Date.now() < laast || !sendt({ fro: b.dataset.f })) return; vibrer([20, 40, 50]); gjett({ fro: b.dataset.f, s: 0 }); ringFra = 0; plask = true; tegn(); }); return; }
    if (mod === 'send') {
      el.innerHTML = tittel(`Hvor skal ${esc(DYR[g.d].navnene[g.n])}?`) + `<div class="hsteder"><button type="button" class="hhjem" data-s="hjem" aria-label="Bli hjemme og passe på planten">${hode(g.d)}<b>Bli hjemme</b></button>${Object.entries(STEDER).map(([k, [navn, om]]) => `<button type="button" data-s="${k}" aria-pressed="${g.ute === k}">${sted(k)}<b>${navn}</b><i>${om}</i></button>`).join('')}</div>`;
      el.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { const s = b.dataset.s; if (Date.now() < laast) return; apen = ''; if (s === 'hjem' ? g.ute && sendt({ send: 'hjem' }) : s !== g.ute && sendt({ send: s })) { vibrer(s === 'hjem' ? 25 : [20, 40, 20, 40, 20]); gjett({ ute: s === 'hjem' ? '' : s }); } else vibrer(12); tegn(); }); return;
    }
    const p = f ? g.s / f.vann : 0, kjott = f.biter && moden, navn = esc(DYR[g.d].navnene[g.n]);
    el.innerHTML = tittel('Hagen din') + knapp(`hvann ${moden && !kjott ? 'moden' : g.v ? 'brukt' : 'klar'} ${slurp ? 'plask' : ''}`, `${ring(ringFra, p)}${plante(g.fro, g.s, { bitt: !!g.av })}${slurp ? `<span class="hsprut">${'<i></i>'.repeat(9)}</span>` : ''}${!g.v && !(moden && !kjott) ? draape : ''}`,
      moden && !kjott ? 'Høst' : g.v ? (!g.s ? 'Sådd!' : slurp ? 'Slurp!' : 'Vannet') : 'Vann', moden && !kjott ? `<strong>+${tall(f.poeng)}</strong>` : kjott ? (g.v ? 'Mett for nå' : 'så biter den!') : `${g.s} av ${f.vann}`, g.v && !(moden && !kjott))
      + knapp(`hut ${g.ute ? 'ute' : 'klar'}`, g.ute ? `<span class="hspor"><i></i><i></i><i></i><i></i></span>${sted(g.ute)}` : portrett(g), g.ute ? 'På tur' : 'Send ut', g.ute ? HVOR[g.ute] : navn);
    ringFra = p; const [v, u] = el.querySelectorAll('.hk');
    v.onclick = () => {
      if (Date.now() < Math.max(laast, ventP)) return; if (moden && f.poeng) { if (!sendt({ host: 1 })) return; vibrer([30, 40, 60, 40, 160]); regn(40); fest = { fro: g.fro, n: f.poeng }; gjett({ fro: '', s: 0 }); ringFra = 0; laast = Date.now() + 500; setTimeout(() => { fest = null; laast = Date.now() + 250; neste(); tegn(); }, 1500); return tegn(); }
      if (g.v) { vibrer(12); return spretter(v); } if (!sendt({ vann: 1 })) return; vibrer([15, 30, 45]); gjett({ v: 1, s: moden ? g.s : g.s + 1 }); plask = true; ventP = Date.now() + 700; tegn(); // et dobbelttrykk skal ikke høste med en gang
    };
    u.onclick = () => { if (Date.now() < laast) return; vibrer(18); apen = 'send'; laast = Date.now() + 160; tegn(); };
  }
  return { lobby, html, vis };
}
