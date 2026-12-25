import { esc, rebus, tall, medAdj, figur, FIGURER, form, strikk, kobleTil, spenn, apningTid } from '/delt.js';
import LEK from '/leker-mobil.js';
import { lagHaand } from '/haand.js';
import { romning, forhandslast } from '/romning.js';
import { lagLag } from '/lagmobil.js';
import { lagHage } from '/hage.js';
const $ = s => document.querySelector(s), app = $('#app'), fot = $('#fot');
$('#kant').style.background = strikk('#141b45', '#ffffff', '#ffc928');
const lager = { les: k => { try { return localStorage.getItem(k); } catch { return null; } }, sett: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
let hem = lager.les('jk-hem');
if (!hem) { hem = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''); lager.sett('jk-hem', hem); }
let fig = +(lager.les('jk-fig') ?? Math.floor(Math.random() * 12)), nett = null, nokkel = '', S = null, slutt = 0, onske = null, lysmeg = null, forRekke = 0;

const haand = lagHaand({ send: o => nett?.send(o), regn: n => regn(n) }), mittLag = lagLag({ send: o => nett?.send(o) }), hage = lagHage({ send: o => nett?.send(o), regn: n => regn(n) });
function forside(feil = '') {
  haand.nullstill(); mittLag.nullstill(); marsvinet(null); nett?.stopp(); nett = null; S = null; nokkel = ''; onske = null; fot.hidden = true;
  const kode = (new URLSearchParams(location.search).get('k') || '').toUpperCase().slice(0, 4);
  app.innerHTML = `<h1>Jule&shy;kampen</h1><p>TV-en er scenen. Mobilen er kontrollen.</p>
  <form id="bli"><label for="kode">Romkode fra TV-en<input id="kode" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD" value="${esc(kode)}" required></label>
  <label for="navn">Navnet ditt<input id="navn" maxlength="14" autocomplete="off" value="${esc(lager.les('jk-navn') || '')}" required></label>
  <div><b>Velg figur</b><div class="valgfig">${FIGURER.map((f, i) => `<button type="button" data-f="${i}" aria-label="${f[0]}" aria-pressed="${i === fig}">${figur(i)}</button>`).join('')}</div></div>
  <p class="feil" role="alert">${esc(feil)}</p><button class="knapp">Bli med</button></form>
  <div class="vert"><h3>Skal du være vert?</h3><p>Åpne showet på TV-en eller en PC som alle ser.</p><a class="knapp stille" href="/tv">Start showet på storskjerm</a><p><a href="/kreditering" style="color:inherit">Hvem har tatt bildene?</a></p></div>`;
  app.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { fig = +b.dataset.f; lager.sett('jk-fig', fig); app.querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#bli').onsubmit = e => {
    e.preventDefault();
    const k = $('#kode').value.trim().toUpperCase(), navn = $('#navn').value.trim();
    if (!/^[A-Z]{4}$/.test(k)) return app.querySelector('.feil').textContent = 'Romkoden er fire bokstaver.';
    lager.sett('jk-navn', navn); onske = navn; koble(k);
  };
}
function koble(kode) {
  history.replaceState(null, '', '?k=' + kode);
  nett?.stopp();
  nett = kobleTil(`/api/rom/${kode}/ws?hem=${hem}`, {
    nett: ok => $('#nett').hidden = ok,
    slutt: (_, grunn) => { $('#nett').hidden = true; forside(grunn); },
    melding: m => {
      if (m.feil) return feil(m.feil);
      if (m.kortfeil) return haand.feil(m.kortfeil);
      if (m.lekmeg) return void (lekNaa?.ramme ? lekNaa.ramme(m.lekmeg) : 0);
      if (m.lysmeg) return lysmeg?.(m.lysmeg);
      if (m.bom) return feil(`«${m.bom}» er ikke riktig. Prøv igjen!`);
      if (!m.meg) { if (onske) nett.send({ t: 'bli', navn: onske, fig }); else forside(); return; }
      S = m; slutt = Date.now() + m.igjen; tegn();
    },
  });
}
function feil(t) {
  const f = app.querySelector('.feil'); if (!f) return;
  f.textContent = t; f.classList.remove('rist'); void f.offsetWidth; f.classList.add('rist');
  const inp = app.querySelector('#skriv'); if (inp) { inp.disabled = false; inp.select(); }
  navigator.vibrate?.(80);
}
const midt = h => `<div class="midt">${h}</div>`;
const knapper = (valg, av = -1) => `<div class="svar">${valg.map((v, i) => `<button data-v="${i}" style="--f:var(--v${i % 4})" ${i === av ? 'disabled' : ''}>${form(i)}<span>${esc(v)}${i === av ? ' (din bløff)' : ''}</span></button>`).join('')}</div>`;
// Stripa over spørsmålet: gull, ran eller en rekke som står på spill.
const KUNN = t => ['quiz', 'sant'].includes(t) || !!LEK[t]?.kunnskap;
const ord = jeg => S.gull ? '<p class="gullord">Gullspørsmål: dobbelt opp!</p>' : S.ran ? '<p class="ranord">Ran! Svar feil, og du betaler dem som svarer riktig.</p>' : jeg.rekke >= 2 && KUNN(S.type) ? `<p class="rekkeord">${jeg.rekke} på rad. Hold den i gang!</p>` : '';
const tid = '<div id="tid"><i></i></div>';
function skriv(plass, tallfelt) {
  return `<form id="sf"><label for="skriv">${plass}<input id="skriv" ${tallfelt ? 'inputmode="numeric" pattern="[0-9 ]*"' : 'maxlength="60"'} autocomplete="off" required></label><p class="feil" role="alert"></p><button class="knapp">Send svar</button></form>`;
}
// Figuren i 3D. Går det ikke, står tegningen der fra før.
let mobil3d;
function figur3d(fig, modus) {
  mobil3d ||= import('/mobil3d.js').catch(() => null);
  mobil3d.then(m => { const el = app.querySelector('.stor'); try { if (m && el) m.vis(el, fig, modus); } catch { mobil3d = Promise.resolve(null); } });
}
// Julemarsvinet har tatt deg: et lite løp oppå alt annet, mens spillet går videre under.
let flukt = null;
function marsvinet(m) {
  const v = m?.marsvin?.pid === m?.meg?.pid ? m?.marsvin : null; if (m?.fase === 'intro') forhandslast();
  if (flukt && (!v || v.id !== flukt.id)) { flukt.spill.slutt(); flukt.el.remove(); flukt = null; }
  if (v && !v.slutt && !flukt) { const el = document.createElement('div'); el.id = 'romning'; el.setAttribute('role', 'dialog'); document.body.append(el); navigator.vibrate?.([200, 80, 200, 80, 300]); flukt = { id: v.id, el, spill: romning(el, { fig: m.spillere.find(p => p.pid === m.meg.pid).fig, rolig: matchMedia('(prefers-reduced-motion:reduce)').matches, ferdig: r => nett?.send({ t: 'marsvin', ...r }) }) }; }
  if (v?.slutt && flukt && !flukt.over) { const denne = flukt; denne.over = true; denne.spill.resultat(v); if (v.slutt === 'fri') regn(40); setTimeout(() => { denne.spill.slutt(); denne.el.remove(); if (flukt === denne) flukt = null; }, 1900); }
}
function tegn() { const f = nokkel; tegnSkjerm(); mittLag.vis(S); marsvinet(S); if (S.fase === 'lobby') haand.nullstill(); else haand.vis(S); hage.vis(S); if (S && nokkel !== f && app.querySelector('.stor')) { const jeg = S.spillere.find(p => p.pid === S.meg.pid), topp = Math.max(...S.spillere.map(p => p.poeng)); figur3d(jeg.fig, S.fase === 'lobby' ? 'dans' : S.fase === 'fasit' ? 'svart' : S.fase === 'slutt' || S.fase === 'stilling' ? (jeg.poeng === topp ? 'jubel' : 'dans') : 'svart'); } }
function tegnSkjerm() {
  const { meg, spor, fase, type } = S, jeg = S.spillere.find(p => p.pid === meg.pid);
  if (!jeg) return;
  fot.hidden = false;
  fot.innerHTML = `${figur(jeg.fig)}${['lobby', 'apning', 'intro'].includes(fase) && S.runde < 2 ? '' : `<em>${1 + S.spillere.filter(p => p.poeng > jeg.poeng).length}.</em>`}<span class="${jeg.navn.length > 9 ? 'lang' : ''}">${medAdj(jeg)}</span><b>${tall(jeg.poeng)}</b>`;
  const svart = meg.svar !== null, ny = [fase, S.runde, S.q, type === 'slede' || (LEK[type] && fase === 'spor') ? '' : svart, fase === 'innsats' ? meg.svar : '', S.pause, S.lag?.length].join('|');
  if (ny === nokkel) return;
  nokkel = ny; lysmeg = null; lekNaa?.slutt?.(); lekNaa = null; document.body.classList.remove('leker'); window.scrollTo(0, 0); document.body.classList.toggle('gull', !!S.gull && fase === 'spor');
  if (S.pause) return app.innerHTML = midt('<h2>Pause</h2><p>Hent mer pepperkaker. Verten starter igjen fra TV-en.</p>');
  const venter = t => app.innerHTML = tid + midt(`<div class="stor">${figur(jeg.fig)}</div><h2>${t}</h2><p>Venter på de andre …</p>`);
  if (fase === 'lobby') app.innerHTML = midt(`<div class="stor">${figur(jeg.fig)}</div><h2>Du er med, ${esc(jeg.navn)}!</h2><p>Se på TV-en. Showet starter når alle er klare.</p>${mittLag.html(S)}${hage.lobby()}`);
  else if (fase === 'apning') { // når TV-en roper opp navnet ditt, lyser mobilen opp og rister
    app.innerHTML = midt(`<div class="stor">${figur(jeg.fig)}</div><h2>Gjør deg klar!</h2><p>Se på TV-en. Snart ropes du opp.</p>`);
    const min = nokkel, i = S.spillere.indexOf(jeg), om = apningTid(i, S.spillere.length) * 1000 - (S.varighet - S.igjen); if (om > 0) setTimeout(() => { if (nokkel !== min) return; app.querySelector('h2').textContent = `${jeg.navn}!`; app.querySelector('p').textContent = 'Heia deg! La kampen begynne.'; app.querySelector('.stor').classList.add('roper'); regn(44); navigator.vibrate?.([60, 40, 60, 40, 180]); }, om);
  } else if (fase === 'intro') app.innerHTML = midt(`<div class="skiltet"><h3>Runde ${S.runde} av ${S.runder}</h3><h2>${S.navn}</h2><p>${S.regel}</p></div>`) + hage.html() + haand.html(S);
  else if (fase === 'vedd') { if (svart) return venter(haand.veddet()); haand.vis(S); haand.vedd(app, tid); }
  else if (fase === 'innsats') {
    if (svart) return venter(`Du satser ${tall(meg.summer[meg.svar])}`);
    app.innerHTML = tid + '<h2>Hvor mye tør du?</h2><p>Riktig svar gir deg innsatsen. Feil svar tar den.</p>' + knapper(['Ingenting', 'Litt', 'Halvparten', 'Alt på nissen!'].map((t, i) => `${t} (${tall(meg.summer[i])})`));
    svarknapper();
  } else if (fase === 'spor' && LEK[type]) lek(venter);
  else if (fase === 'spor' && type === 'slede') slede();
  else if (fase === 'spor' && type === 'lys') snik();
  else if (fase === 'spor' && type === 'lykke' && !spor.inne.includes(meg.pid)) app.innerHTML = tid + midt(`<div class="stor">${figur(jeg.fig)}</div><h2>Du er ute av leken</h2><p>Len deg tilbake og se hvem som tør.</p>`);
  else if (fase === 'spor') {
    if (svart) return venter(type === 'lykke' ? (meg.svar === 0 ? 'Du tar sjansen!' : 'Du stikker av!') : type === 'snoball' ? (meg.svar === 'dukk' ? 'Du dukker!' : 'Snøballen er klar!') : 'Svaret er sendt');
    if (type === 'husk') return husk();
    if (type === 'snoball') return snoball();
    if (spor.valg) { app.innerHTML = tid + ord(jeg) + (type === 'lykke' ? `<div class="poeng" style="text-align:center">${tall(spor.pott)}</div>` : '') + `<p class="sporsmal">${rebus(esc(spor.tekst))}</p>` + knapper(spor.valg); return svarknapper(); }
    if (type === 'naermest') app.innerHTML = tid + `<p class="sporsmal">${esc(spor.tekst)}</p>` + skriv('Ditt tall' + (spor.enhet ? ` (${spor.enhet})` : ''), true);
    else app.innerHTML = tid + `<p class="sporsmal">${esc(spor.tekst)}</p>` + skriv('Bløffen din skal passe i den tomme plassen');
    $('#sf').onsubmit = e => {
      e.preventDefault(); const i = $('#skriv'); let v = i.value.trim();
      if (type === 'naermest') { v = Number(v.replace(/\D/g, '') || NaN); if (!Number.isFinite(v)) return feil('Skriv et tall.'); }
      nett.send({ t: 'svar', v });
    };
  } else if (fase === 'stem') {
    if (svart) return venter('Stemmen er sendt');
    app.innerHTML = tid + `<p class="sporsmal">${esc(spor.tekst)}</p><p>Hva er sant?</p>` + knapper(spor.valg, meg.min); svarknapper();
  } else if (fase === 'fasit') {
    const min = nokkel, s = spenn(S), gatt = (S.varighet - S.igjen) / 1000;
    if (s - gatt > .15) { app.innerHTML = midt(`<div class="stor skjelv">${figur(jeg.fig)}</div><h2>${type === 'snoball' ? 'Snøen fyker …' : 'Trommevirvel …'}</h2>`); setTimeout(() => nokkel === min && resultat(), (s - gatt) * 1000); }
    else resultat();
  } else {
    const plass = 1 + S.spillere.filter(p => p.poeng > jeg.poeng).length;
    app.innerHTML = midt(`<div class="stor">${figur(jeg.fig)}</div><h2>${fase === 'slutt' ? (plass === 1 ? 'Du vant Julekampen!' : `Du endte på ${plass}. plass`) : `Du ligger på ${plass}. plass`}</h2><div class="poeng">${tall(jeg.poeng)}</div>${meg.adj ? `<p class="tilnavn ${meg.adj.ny ? 'ny' : ''}"><b style="--n:${meg.adj.ord.length + jeg.navn.length + 1}">${esc(meg.adj.ord)} ${esc(jeg.navn)}</b>Du ${esc(meg.adj.fordi)}</p>` : ''}${fase === 'slutt' ? kvelden(meg) + '<p>God jul! Verten kan starte en ny runde.</p>' : S.lag ? '' : meg.foran ? `<p>${tall(meg.foran.diff)} poeng opp til ${esc(meg.foran.navn)}.</p>` : '<p>Alle jakter på deg nå!</p>'}${mittLag.html(S)}`) + (fase === 'stilling' ? hage.html() + haand.html(S) : '');
  }
}
// Når showet er slutt: prisen du fikk, og kvelden din i fire tall.
const PRISER = { tyv: 'Du er kveldens tyv!', uflaks: 'Du hadde kveldens uflaks!', bok: 'Du er kveldens bokorm!', lyn: 'Du er kveldens lyn!' };
function kvelden({ stat, pris }) {
  if (!stat) return ''; const l = [['stjålet', stat.stj], ['mistet', stat.tapt], ['riktige svar', stat.rett], [stat.rask === 1 ? 'gang raskest' : 'ganger raskest', stat.rask]];
  return `${pris ? `<p class="prisen">${PRISER[pris.k]}</p>` : ''}<div class="kvelden">${l.map(([n, v]) => `<div><b>${tall(v || 0)}</b><span>${n}</span></div>`).join('')}</div>`;
}
// Resultatet på mobilen: poengene teller opp, bonusene spretter fram én og én, og mobilen rister i takt.
function resultat() {
  const { meg, type, fasit } = S, jeg = S.spillere.find(p => p.pid === meg.pid); if (!jeg) return;
  const p = jeg.pluss, ekstra = S.ekstra?.[meg.pid] || [], grunn = p - ekstra.reduce((a, e) => a + e.v, 0), velg = l => l[S.q % l.length];
  let tittel = p > 0 ? velg(['Der satt den!', 'Så flink du er!', 'Nissen nikker!']) : p < 0 ? 'Au, den sved!' : velg(['Kull i strømpa!', 'Bedre lykke neste gang', 'Nissen rister på hodet']), under = '';
  if (LEK[type]) { const r = LEK[type].resultat?.(S, lekHj(jeg)) || {}; const best = Math.max(...S.spillere.map(q => q.pluss)), foran = S.spillere.filter(q => q.pluss > p).length, siste = foran && !S.spillere.some(q => q.pluss < p); tittel = r.tittel || (p <= 0 ? tittel : p === best ? velg(['Der satt den!', 'Så flink du er!', 'Nissen nikker!']) : fasit?.stemmer?.[fasit.rett]?.includes?.(meg.pid) ? velg(['Riktig!', 'Helt riktig!', 'Den visste du!']) : siste ? velg(['Du var med!', 'Bedre lykke neste gang', 'Nissen heier på deg']) : foran < S.spillere.length / 2 ? velg(['Sterkt jobba!', 'Godt levert!', 'Nissen nikker!']) : velg(['Helt greit!', 'Nesten!', 'Litt til neste gang'])); under = r.under || ''; }
  if (type === 'slede') under = `Du dro ${meg.svar || 0} ganger.`;
  if (type === 'lykke') { const inne = fasit.igjen.includes(meg.pid), ute = fasit.ut.includes(meg.pid); tittel = inne ? (fasit.kull ? 'Kullnissen tok alt!' : fasit.over ? 'Hele potten er din!' : `Potten er ${tall(fasit.pott)}!`) : ute ? (p > 0 ? 'Du kom deg unna!' : 'Du gikk tomhendt') : 'Du satt trygt'; under = inne && !fasit.kull && !fasit.over ? 'Tør du en til?' : ute && fasit.kull ? 'Akkurat i tide!' : ute && fasit.igjen.length ? 'Men det kom en gave til …' : ''; }
  if (type === 'snoball') { const t = meg.truffet || []; if (t.length) under = `Truffet av ${t.map(esc).join(', ')}`; else if (meg.svar === 'dukk') { tittel = p > 0 ? 'For en refleks!' : 'Du dukket for ingenting'; } }
  if (type === 'husk') under = `Du husket ${fasit.sett[meg.pid] || 0} av ${fasit.monster.length}.`;
  if (type === 'lys' && fasit.rekke.includes(meg.pid)) tittel = `Nummer ${fasit.rekke.indexOf(meg.pid) + 1} i mål!`;
  const lose = -ekstra.filter(e => e.t === 'ran' && e.v < 0).reduce((a, e) => a + e.v, 0); if (lose) under = `${under ? under + '. ' : ''}Ranerne tok ${tall(lose)} av deg.`;
  if (!p && forRekke >= 3 && KUNN(type)) under = `Rekka på ${forRekke} røk. Start en ny!`;
  forRekke = jeg.rekke || 0;
  const opp = (meg.forPlass || meg.plass) - meg.plass, bak = meg.foran && meg.foran.diff <= 400 ? `Bare ${tall(meg.foran.diff + 10)} poeng til, så er du forbi ${esc(meg.foran.navn)}!` : '';
  const navn = { gull: 'Gull: dobbelt opp', rekke: null, raskest: 'Raskest!', medvind: 'Medvind bakfra', ran: 'Ransutbytte', gave: 'Overraskelsesgave!', pott: 'Julepotten!', dobbel: 'Dobbel gløgg' }, merke = e => e.t === 'snylt' ? (e.v > 0 ? `Snyltet på ${esc(S.spillere.find(q => q.pid === e.n)?.navn)}` : `${esc(S.spillere.find(q => q.pid === e.n)?.navn)} snyltet på deg`) : navn[e.t] ?? `${e.n} på rad`;
  app.innerHTML = midt(`<div class="stor">${figur(jeg.fig)}</div><h2>${tittel}</h2><div class="poeng" id="tell">${p < 0 ? tall(p) : '+0'}</div>${under ? `<p>${under}</p>` : ''}<div class="bonuser"></div><p class="plass">${opp > 0 ? `<b>Opp ${opp} ${opp > 1 ? 'plasser' : 'plass'}!</b> Du er nummer ${meg.plass}.` : jeg.poeng > 0 ? `Du er nummer ${meg.plass}.` : ''} ${bak}</p><div id="doble"></div>`);
  figur3d(jeg.fig, p > 0 || (type === 'lykke' && !fasit.kull) ? 'jubel' : p < 0 || type !== 'lykke' || fasit.igjen.includes(meg.pid) ? 'trist' : 'ro');
  const min = nokkel, el = $('#tell'), her = f => () => nokkel === min && f();
  if (p > 0) setTimeout(her(haand.klarForDobling), 1300 + ekstra.length * 520); // samlede poeng i runden kan dobles
  else setTimeout(her(haand.klarForDobling), 900);
  if (p <= 0) { el.hidden = !p; return navigator.vibrate?.(p < 0 || (type === 'lykke' && fasit.kull && fasit.igjen.includes(meg.pid)) ? [200, 60, 200] : 90); }
  regn(16); navigator.vibrate?.([30, 40, 60]);
  const tell = (fra, til, ms) => { const t0 = performance.now(), steg = () => { if (nokkel !== min) return; const u = Math.min(1, (performance.now() - t0) / ms); el.textContent = '+' + tall(Math.round((fra + (til - fra) * (1 - (1 - u) ** 3)) / 10) * 10); if (u < 1) requestAnimationFrame(steg); else { el.textContent = '+' + tall(til); el.classList.remove('hopp'); void el.offsetWidth; el.classList.add('hopp'); } }; steg(); };
  let sum = grunn; tell(0, grunn, 600);
  ekstra.forEach((e, i) => setTimeout(her(() => { const d = document.createElement('span'); d.className = 'bonus ' + e.t; d.innerHTML = `${merke(e)} ${e.v < 0 ? '−' : '+'}${tall(Math.abs(e.v))}`; app.querySelector('.bonuser').append(d); tell(sum, sum + e.v, 350); sum += e.v; regn(10 + i * 8); navigator.vibrate?.([20 + i * 20, 30, 40 + i * 25]); }), 850 + i * 520));
}
// Konfetti på mobilen, uten bibliotek.
function regn(n) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  for (let i = 0; i < n; i++) { const k = document.createElement('i'), a = Math.random() * 6.28, r = 90 + Math.random() * 190; k.className = 'konf'; k.style.cssText = `--x:${Math.cos(a) * r}px;--y:${Math.sin(a) * r - 90}px;--r:${Math.random() * 900}deg;background:${['#ffc928', '#fff', '#3fe08c', '#4aa3ff', '#ff7ad9'][i % 5]}`; document.body.append(k); setTimeout(() => k.remove(), 1300); }
}
// --- Lekene i leker/<id>/ ---
let lekNaa = null;
const lekHj = jeg => ({ esc, tall, figur, form, jeg, meg: S.meg.pid, get S() { return S; }, spiller: p => S.spillere.find(x => x.pid === p), tid: () => S.varighet - (slutt - Date.now()), regn, vibrer: m => navigator.vibrate?.(m), rolig: matchMedia('(prefers-reduced-motion:reduce)').matches, send: v => nett?.send({ t: 'lek', v }) });
function lek(venter) {
  const { type, spor, meg } = S, jeg = S.spillere.find(p => p.pid === meg.pid);
  if (!spor.med.includes(meg.pid)) return venter('Du er med fra neste runde');
  app.innerHTML = tid + ord(jeg) + `<div class="lek lek-${type}"></div>`; document.body.classList.add('leker');
  const rot = app.lastElementChild, min = nokkel, hj = lekHj(jeg); let neste, sist = 0, vent = 0;
  // Jevn strøm av bevegelser: bare den nyeste sendes, høyst 12 ganger i sekundet.
  hj.jevnt = v => { neste = v; if (vent) return; const send = () => { vent = 0; if (nokkel !== min) return; sist = Date.now(); nett?.send({ t: 'lek', v: neste }); }, om = 83 - (Date.now() - sist); om <= 0 ? send() : vent = setTimeout(send, om); };
  // Styrespak hvor som helst på flaten. paa(x, y) får -1 til 1, og (0, 0) når fingeren slippes.
  hj.spak = (el, paa) => {
    el.classList.add('spak'); el.innerHTML = '<i class="ring"><i class="knott"></i></i>'; const ring = el.firstChild, knott = ring.firstChild; let id = null, x0 = 0, y0 = 0; const R = 62;
    el.onpointerdown = e => { if (id !== null) return; e.preventDefault(); id = e.pointerId; try { el.setPointerCapture(id); } catch {} const b = el.getBoundingClientRect(); x0 = e.clientX; y0 = e.clientY; ring.style.left = x0 - b.left + 'px'; ring.style.top = y0 - b.top + 'px'; el.classList.add('na'); paa(0, 0); };
    el.onpointermove = e => { if (e.pointerId !== id) return; let x = (e.clientX - x0) / R, y = (e.clientY - y0) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } knott.style.transform = `translate(${x * R}px,${y * R}px)`; paa(Math.round(x * 100) / 100, Math.round(y * 100) / 100); };
    el.onpointerup = el.onpointercancel = el.onlostpointercapture = e => { if (e.pointerId !== id) return; id = null; el.classList.remove('na'); knott.style.transform = ''; ring.style.left = ring.style.top = ''; paa(0, 0); };
  };
  rot.oncontextmenu = e => e.preventDefault(); lekNaa = LEK[type].start(rot, S, hj) || {};
}
function snik() {
  app.innerHTML = tid + '<div class="snikbane"><i></i></div><h2 id="snikord" style="text-align:center">Se på nissen på TV-en!</h2><button class="snik">HOLD INNE<small>for å snike</small></button>';
  const b = app.querySelector('.snik'), ord = $('#snikord'); let nede = false, var_ = {};
  const sett = v => { if (v === nede) return; nede = v; b.classList.toggle('na', v); nett.send({ t: 'hold', v }); };
  b.onpointerdown = e => { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} sett(true); }; b.onpointerup = b.onpointercancel = b.onlostpointercapture = () => sett(false); b.oncontextmenu = e => e.preventDefault();
  lysmeg = m => {
    app.querySelector('.snikbane i').style.width = m.x * 100 + '%'; b.classList.toggle('tatt', m.tatt);
    if (m.tatt && !var_.tatt) { ord.textContent = 'Nissen så deg! Slipp!'; navigator.vibrate?.([250, 60, 250]); }
    else if (!m.tatt && var_.tatt) ord.textContent = 'Snik videre …';
    if (m.mal && !var_.mal) { ord.textContent = 'Du er i mål!'; b.hidden = true; regn(40); navigator.vibrate?.([40, 40, 40, 40, 120]); }
    var_ = m;
  };
}
function husk() {
  const { spor } = S, min = nokkel, igjen = spor.visTid - (S.varighet - (slutt - Date.now()));
  if (igjen > 0) { app.innerHTML = tid + midt('<h2>Se på TV-en!</h2><p>Husk rekkefølgen på gavene.</p>'); return void setTimeout(() => nokkel === min && husk(), igjen + 30); }
  const v = []; app.innerHTML = tid + `<h2 style="text-align:center">Din tur!</h2><div class="prikker">${'<i></i>'.repeat(spor.lengde)}</div><div class="huskrute">${[0, 1, 2, 3].map(i => `<button data-n="${i}" style="--f:var(--v${i})" aria-label="Gave ${i + 1}">${form(i)}</button>`).join('')}</div>`;
  app.querySelectorAll('[data-n]').forEach(b => b.onpointerdown = e => { e.preventDefault(); if (v.length >= spor.lengde) return; v.push(+b.dataset.n); const q = app.querySelectorAll('.prikker i')[v.length - 1]; q.style.background = `var(--v${b.dataset.n})`; q.className = 'pa'; navigator.vibrate?.(25); if (v.length === spor.lengde) nett.send({ t: 'svar', v }); });
}
function snoball() {
  const andre = S.spillere.filter(p => p.pid !== S.meg.pid);
  app.innerHTML = tid + `<h2>Kast eller dukk?</h2><button class="knapp" data-m="dukk">Dukk!</button><div class="mal">${andre.map(p => `<button data-m="${p.pid}">${figur(p.fig)}<span>${medAdj(p)}</span></button>`).join('')}</div>`;
  app.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { if (nett.send({ t: 'svar', v: b.dataset.m })) navigator.vibrate?.(40); });
}
function svarknapper() {
  app.querySelectorAll('[data-v]').forEach(b => b.onclick = () => {
    if (!nett.send({ t: 'svar', v: +b.dataset.v })) return;
    app.querySelectorAll('[data-v]').forEach(x => x.disabled = x !== b); navigator.vibrate?.(30);
  });
}
function slede() {
  let n = S.meg.svar || 0, side = 0, sendt = n;
  app.innerHTML = tid + '<h2 style="text-align:center">Dra! <span id="n"></span></h2><div class="slede"><button>Venstre</button><button>Høyre</button></div>';
  const b = [...app.querySelectorAll('.slede button')], vis = () => { $('#n').textContent = n; b.forEach((x, i) => x.classList.toggle('na', i === side)); };
  b.forEach((x, i) => x.onpointerdown = e => { e.preventDefault(); if (i !== side) return; n++; side = 1 - side; vis(); });
  vis();
  const min = nokkel, t = setInterval(() => { if (n !== sendt) { nett.send({ t: 'tapp', n }); sendt = n; } if (nokkel !== min) clearInterval(t); }, 150);
}
setInterval(() => { const i = app.querySelector('#tid i'); if (i && S?.varighet) i.style.transform = `scaleX(${Math.max(0, Math.min(1, (slutt - Date.now()) / S.varighet))})`; }, 100);

const start = (new URLSearchParams(location.search).get('k') || '').toUpperCase();
forside();
if (/^[A-Z]{4}$/.test(start)) { if (new URLSearchParams(location.search).has('her')) { onske = lager.les('jk-navn') || 'Testnissen'; koble(start); } else if (lager.les('jk-rom') === start) koble(start); } // «her»: mobilen som står ved siden av TV-bildet på /her, og blir med av seg selv
addEventListener('pagehide', () => { if (S) lager.sett('jk-rom', S.kode); });
