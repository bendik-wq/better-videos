import { esc, tall, figur, FIGURER, form, strikk, kobleTil } from '/delt.js';
const $ = s => document.querySelector(s), app = $('#app'), fot = $('#fot');
$('#kant').style.background = strikk('#141b45', '#ffffff', '#ffc928');
const lager = { les: k => { try { return localStorage.getItem(k); } catch { return null; } }, sett: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
let hem = lager.les('jk-hem');
if (!hem) { hem = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join(''); lager.sett('jk-hem', hem); }
let fig = +(lager.les('jk-fig') ?? Math.floor(Math.random() * 12)), nett = null, nokkel = '', S = null, slutt = 0, onske = null;

function forside(feil = '') {
  nett?.stopp(); nett = null; S = null; nokkel = ''; onske = null; fot.hidden = true;
  const kode = (new URLSearchParams(location.search).get('k') || '').toUpperCase().slice(0, 4);
  app.innerHTML = `<h1>Jule&shy;kampen</h1><p>TV-en er scenen. Mobilen er kontrollen.</p>
  <form id="bli"><label for="kode">Romkode fra TV-en<input id="kode" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD" value="${esc(kode)}" required></label>
  <label for="navn">Navnet ditt<input id="navn" maxlength="14" autocomplete="off" value="${esc(lager.les('jk-navn') || '')}" required></label>
  <div><b>Velg figur</b><div class="valgfig">${FIGURER.map((f, i) => `<button type="button" data-f="${i}" aria-label="${f[0]}" aria-pressed="${i === fig}">${figur(i)}</button>`).join('')}</div></div>
  <p class="feil" role="alert">${esc(feil)}</p><button class="knapp">Bli med</button></form>
  <div class="vert"><h3>Skal du være vert?</h3><p>Åpne showet på TV-en eller en PC som alle ser.</p><a class="knapp stille" href="/tv">Start showet på storskjerm</a></div>`;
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
function tegn() { const f = nokkel; tegnSkjerm(); if (S && nokkel !== f && app.querySelector('.stor')) { const jeg = S.spillere.find(p => p.pid === S.meg.pid), topp = Math.max(...S.spillere.map(p => p.poeng)); figur3d(jeg.fig, S.fase === 'lobby' ? 'dans' : S.fase === 'fasit' ? (jeg.pluss > 0 ? 'jubel' : 'trist') : S.fase === 'slutt' || S.fase === 'stilling' ? (jeg.poeng === topp ? 'jubel' : 'dans') : 'svart'); } }
function tegnSkjerm() {
  const { meg, spor, fase, type } = S, jeg = S.spillere.find(p => p.pid === meg.pid);
  if (!jeg) return;
  fot.hidden = false;
  fot.innerHTML = `${figur(jeg.fig)}<span>${esc(jeg.navn)}</span><b>${tall(jeg.poeng)}</b>`;
  const svart = meg.svar !== null, ny = [fase, S.runde, S.q, type === 'slede' ? '' : svart, fase === 'innsats' ? meg.svar : '', S.pause].join('|');
  if (ny === nokkel) return;
  nokkel = ny; window.scrollTo(0, 0);
  if (S.pause) return app.innerHTML = midt('<h2>Pause</h2><p>Hent mer pepperkaker. Verten starter igjen fra TV-en.</p>');
  const venter = t => app.innerHTML = tid + midt(`<div class="stor">${figur(jeg.fig)}</div><h2>${t}</h2><p>Venter på de andre …</p>`);
  if (fase === 'lobby') app.innerHTML = midt(`<div class="stor">${figur(jeg.fig)}</div><h2>Du er med, ${esc(jeg.navn)}!</h2><p>Se på TV-en. Showet starter når alle er klare.</p>`);
  else if (fase === 'intro') app.innerHTML = midt(`<h3>Runde ${S.runde} av ${S.runder}</h3><h2 style="color:var(--gul)">${S.navn}</h2><p>${S.regel}</p>`);
  else if (fase === 'innsats') {
    if (svart) return venter(`Du satser ${tall(meg.summer[meg.svar])}`);
    app.innerHTML = tid + '<h2>Hvor mye tør du?</h2><p>Riktig svar gir deg innsatsen. Feil svar tar den.</p>' + knapper(['Ingenting', 'Litt', 'Halvparten', 'Alt på nissen!'].map((t, i) => `${t} (${tall(meg.summer[i])})`));
    svarknapper();
  } else if (fase === 'spor' && type === 'slede') slede();
  else if (fase === 'spor') {
    if (svart) return venter(type === 'emoji' ? 'Riktig!' : 'Svaret er sendt');
    if (spor.valg) { app.innerHTML = tid + `<p class="sporsmal">${esc(spor.tekst)}</p>` + knapper(spor.valg); return svarknapper(); }
    if (type === 'emoji') app.innerHTML = tid + `<div class="emo">${spor.tekst}</div><p class="maske">${esc(spor.maske)}</p>` + skriv(esc(spor.kategori));
    else if (type === 'naermest') app.innerHTML = tid + `<p class="sporsmal">${esc(spor.tekst)}</p>` + skriv('Ditt tall' + (spor.enhet ? ` (${spor.enhet})` : ''), true);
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
    const p = jeg.pluss, tittel = p > 0 ? ['Der satt den!', 'Så flink du er!', 'Nissen nikker!'][S.q % 3] : p < 0 ? 'Au, den sved!' : ['Kull i strømpa!', 'Bedre lykke neste gang', 'Nissen rister på hodet'][S.q % 3];
    app.innerHTML = midt(`<div class="stor">${figur(jeg.fig)}</div><h2>${tittel}</h2><div class="poeng">${p > 0 ? '+' : ''}${tall(p)}</div>${type === 'slede' ? `<p>Du dro ${meg.svar || 0} ganger.</p>` : ''}`);
    navigator.vibrate?.(p > 0 ? [40, 40, 40] : 120);
  } else {
    const plass = 1 + S.spillere.filter(p => p.poeng > jeg.poeng).length;
    app.innerHTML = midt(`<div class="stor">${figur(jeg.fig)}</div><h2>${fase === 'slutt' ? (plass === 1 ? 'Du vant Julekampen!' : `Du endte på ${plass}. plass`) : `Du ligger på ${plass}. plass`}</h2><div class="poeng">${tall(jeg.poeng)}</div>${fase === 'slutt' ? '<p>God jul! Verten kan starte en ny runde.</p>' : ''}`);
  }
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
if (/^[A-Z]{4}$/.test(start) && lager.les('jk-rom') === start) koble(start);
addEventListener('pagehide', () => { if (S) lager.sett('jk-rom', S.kode); });
