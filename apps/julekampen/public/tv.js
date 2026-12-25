import { esc, rebus, tall, fullt, medAdj, figur, form, formSvg, strikk, kobleTil, spenn, kastTid, apningTid } from '/delt.js';
import * as LYD from '/lyd.js';
import { lagTriks } from '/tvtriks.js';
import { lagMarsvin } from '/tvmarsvin.js';
import { lagTvHage } from '/tvhage.js';
import { lagTilbake } from '/tilbake.js';
import { lagRegi } from '/tvlyd.js';
import { lagGraf } from '/graf.js';
import LEK from '/leker-tv.js';
import { hent, titler, apne } from '/egne.js';
import { lagSending, lagHoyttaler, erSendt, lyttSomTv } from '/send.js';
const { lyd, sang, vekk, bryter } = LYD, regi = lagRegi(LEK, () => S?.pause ? 1 : Math.max(0, Math.min(1, (slutt - Date.now()) / (S?.varighet || 1))));
const $ = s => document.querySelector(s), app = $('#app'), topp = $('#topp'), fot = $('#fot');
$('#kant').style.background = strikk('#141b45', '#ffffff', '#ffc928');
let S = null, nett, nokkel = '', slutt = 0, sisteTikk = 0, lengde = 'full', antallFor = 0, svartFor = 0, tapp = {};
const minne = { les: () => { try { return JSON.parse(sessionStorage.getItem('jk-tv')); } catch { return null; } }, sett: v => { try { v ? sessionStorage.setItem('jk-tv', JSON.stringify(v)) : sessionStorage.removeItem('jk-tv'); } catch {} } };

// 3D er med når nettleseren klarer det. Ellers, eller hvis TV-en er for svak, brukes 2D-versjonen.
let verden = null;
const valg3d = new URLSearchParams(location.search), husk3d = v => { try { if (v !== undefined) localStorage.setItem('jk-3d-av', v ? '1' : ''); return localStorage.getItem('jk-3d-av') === '1'; } catch { return false; } };
function treAv() { verden = null; document.body.classList.remove('tre'); $('#bTre').textContent = '3D av'; if (S) { nokkel = ''; tegn(); } }
async function trePaa() {
  $('#laster').hidden = false;
  try {
    const { lagScene, forbered } = await import('/scene.js');
    await forbered(firek() || (innerHeight * devicePixelRatio > 1500 && !(+sessionStorage.getItem('jk-3d') || +sessionStorage.getItem('jk-opp') > 1)));
    await Promise.race([Promise.all([document.fonts.load("400 60px 'Titan One'"), document.fonts.load('800 48px Figtree')]), new Promise(r => setTimeout(r, 2500))]).catch(() => {});
    verden = lagScene($('#tre'), { former: [0, 1, 2, 3].map(formSvg), fjern: pid => nett.send({ t: 'fjern', pid }), giOpp: treAv, kvalitet: valg3d.has('kvalitet') ? +valg3d.get('kvalitet') : undefined, firek: firek() });
    document.body.classList.add('tre'); $('#bTre').textContent = '3D på'; window.verden = verden;
    if (S) { verden.vis(S); nokkel = ''; tegn(); }
    if (!valg3d.has('frys')) verden.start();
  } catch (e) { console.warn('3D er ikke tilgjengelig:', e); $('#tre').replaceChildren(); treAv(); }
  $('#laster').hidden = true;
}
// 4K låst på: alt tegnes i 3840×2160 uansett skjerm, og oppløsningen skrus aldri ned. Uten lås følger den skjermen og hvor fort maskinen er.
const firek = v => { if (v === undefined && valg3d.get('4k') === '1') return true; try { if (v !== undefined) localStorage.setItem('jk-4k', v ? '1' : ''); return localStorage.getItem('jk-4k') === '1'; } catch { return false; } };
const bryt4k = () => { firek(!firek()); try { sessionStorage.removeItem('jk-3d'); sessionStorage.removeItem('jk-opp'); } catch {} $('#b4k').textContent = firek() ? '4K låst' : '4K auto'; if (verden) { verden.stopp(); verden = null; document.body.classList.remove('tre'); } husk3d(false); trePaa(); };
$('#b4k').textContent = firek() ? '4K låst' : '4K auto';
const bryt3d = () => { if (verden) { husk3d(true); verden.stopp(); treAv(); } else { husk3d(false); try { sessionStorage.removeItem('jk-3d'); } catch {} trePaa(); } };

const sendLaater = () => !sending.sendt && nett?.send({ t: 'laater', l: titler() }); // vises showet på en annen skjerm, er det den som har låtene
let rom = null;
const brukt = o => { try { if (o) localStorage.setItem('jk-brukt', JSON.stringify(o)); return localStorage.getItem('jk-brukt') || ''; } catch { return ''; } }; // spørsmålene dere har fått, så ingen kommer igjen neste kveld
async function start() {
  const h = new URLSearchParams(location.hash.slice(1)); // siden er sendt hit fra en annen skjerm og skal vise samme rom
  rom = h.get('rom') && h.get('nokkel') ? { kode: h.get('rom'), nokkel: h.get('nokkel') } : minne.les(); if (erSendt()) { document.body.classList.add('mottatt'); vekk(); lyttSomTv().catch(() => {}); }
  if (!rom) {
    try {
      const r = await fetch('/api/rom', { method: 'POST', body: brukt() }); rom = await r.json();
      if (!rom.kode) throw 0;
    } catch { app.innerHTML = '<div class="intro"><h2>Fikk ikke laget et rom</h2><button class="knapp" onclick="location.reload()">Prøv igjen</button></div>'; return; }
    minne.sett(rom);
  }
  nett = kobleTil(`/api/rom/${rom.kode}/ws?rolle=tv&nokkel=${rom.nokkel}`, {
    nett: ok => $('#nett').hidden = ok,
    slutt: () => { minne.sett(null); history.replaceState(null, '', location.pathname + location.search); location.reload(); },
    melding: m => { if (!S) sendLaater(); if (m.lys) { if (robotTraad) robot({ lys: m.lys.s }); verden?.lys(m.lys); return lysTv(m.lys); } if (m.lek) { if (robotTraad) robot({ lek: m.lek }); lekSist = m.lek; lekMott = performance.now(); verden?.lek(m.lek); return lekRamme(m.lek); } if (m.tapp) { tapp = m.tapp; verden?.tapp(tapp); return kjor(); } S = m; slutt = Date.now() + m.igjen; if (m.brukt) brukt(m.brukt); if (roboter.length) robot(m.monster ? { monster: m.monster } : {}); for (const p of S.spillere) p.rent = p.poeng; triks.motta(); marsvin.motta(); poengNaa(); const f = S.fase + S.runde, ny = f !== faseSist && faseSist; faseSist = f; if (ny && VIPES.includes(S.fase) && !stilleVipe) vipe(tegn); else if (!vipeTimer) tegn(); },
  });
}
// Sceneteppet: sukkerstenger og en stjerne feier over skjermen, og alt byttes ut mens de dekker den.
let faseSist = '', vipeTimer = 0; const VIPES = ['lobby', 'apning', 'intro', 'stilling', 'slutt'], stilleVipe = matchMedia('(prefers-reduced-motion:reduce)').matches || valg3d.has('frys');
function vipe(f) { const v = $('#vipe'); clearTimeout(vipeTimer); v.classList.remove('paa'); void v.offsetWidth; v.classList.add('paa'); lyd.sus?.(); vipeTimer = setTimeout(() => { vipeTimer = 0; f(); }, 430); setTimeout(() => vipeTimer || v.classList.remove('paa'), 1150); }
const fs = pids => pids.map(p => S.spillere.find(x => x.pid === p)).filter(Boolean);
const figs = pids => fs(pids).map(p => figur(p.fig)).join('');

const stjerner = Array.from({ length: 60 }, (_, i) => `<circle cx="${(i * 397) % 1600}" cy="${(i * 211) % 420}" r="${1 + i % 3}" fill="#fff" opacity="${.35 + (i % 4) * .18}"/>`).join('');
const gran = (x, y, s, a, b) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0-150l34 52H20l32 48H34l40 56H-74l40-56h-18l32-48h-14z" fill="${a}"/><path d="M0-150l34 52H20l32 48H34l40 56H0z" fill="${b}"/><path d="M0-150l34 52q-18-10-34 0-16-10-34 0zM-52-50q26-14 52 0 26-14 52 0l-18-26h-68z" fill="#fff"/></g>`;
const hytte = `<g transform="translate(905 655)"><path d="M0 0h210v110H0z" fill="#7c1c2c"/><path d="M120 0h90v110h-90z" fill="#5c1220"/><path d="M-26 10L60-84h104l72 94z" fill="#fff"/><path d="M164-84l72 94H120z" fill="#c9d6f5"/><path d="M150-122h26v50h-26z" fill="#4a2230"/><path d="M146-128h34v12h-34z" fill="#fff"/><g fill="#ffd45a"><path d="M22 34h50v42H22zM142 34h46v42h-46z"/></g><path d="M47 34v42M22 55h50M165 34v42M142 55h46" stroke="#7c1c2c" stroke-width="5"/><path d="M90 40h34v70H90z" fill="#2b1420"/><circle cx="107" cy="58" r="10" fill="none" stroke="#2e9e74" stroke-width="7"/></g>`;
const scene = `<svg id="scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e1438"/><stop offset="1" stop-color="#3a3f94"/></linearGradient><linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2fd6a0" stop-opacity="0"/><stop offset="1" stop-color="#2fd6a0" stop-opacity=".5"/></linearGradient></defs><path fill="url(#h)" d="M0 0h1600v900H0z"/>${stjerner}<path d="M0 60q300 130 640 40t960 60v190q-420-150-880-60T0 300z" fill="url(#n)"/>
<path d="M0 640l190-190 120 110 210-250 230 260 150-130 200 190 190-240 310 270v240H0z" fill="#4a52a8"/><path d="M520 310l230 260-90 0-60-90-50 40zM1290 390l310 270v0l-170-60-60-90-50 30z" fill="#363d8a"/><path d="M520 310l66 75-36 22-30-20-40 30-34-18zM1290 390l70 61-40 16-30-18-34 22-20-14z" fill="#fff"/>
<path d="M0 700q300-90 640-10t960-30v240H0z" fill="#c3d2f7"/>${gran(790, 740, .8, '#1f6e5a', '#175546')}${gran(1190, 755, 1, '#1f6e5a', '#175546')}${hytte}<path d="M0 790q420-70 860-20t740-30v160H0z" fill="#fff"/>${gran(700, 850, 1.35, '#23875a', '#186845')}<path d="M0 850q500-50 1600 10v40H0z" fill="#dbe5fb"/></svg>`;

function lobby() {
  const adr = `${location.origin}/?k=${S.kode}`;
  const qr = qrcode(0, 'M'); qr.addData(adr); qr.make();
  app.innerHTML = `${scene}<div class="lob"><div class="v"><h1>Julekampen</h1><p>Quiz, kupp, lykkehjul, rakett og over førti andre leker. Ta opp mobilen og bli med!</p>
  <div class="start"><div class="bryter" role="group" aria-label="Lengde"><button data-l="kort">Kort<small>12 min</small></button><button data-l="full">Hele showet<small>25 min</small></button><button data-l="maraton">Maraton<small>45 min</small></button><button data-l="egen">Velg selv<small>egen miks</small></button></div><button class="knapp" id="go">Start showet</button><span id="hint"></span></div><div id="egen" hidden></div><div id="lagene"></div><div id="gjeng"></div></div>
  <aside>${qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}<span>Skann koden, eller gå til <b>${esc(location.host)}</b> og skriv</span><span class="rk">${S.kode}</span><button id="robot" type="button">+ Robot<small>når dere er for få</small></button><div class="lagbryter" role="group" aria-label="Spill på lag"><span>Lag</span>${[0, 2, 3, 4].map(n => `<button type="button" data-lag="${n}">${n || 'Av'}</button>`).join('')}</div></aside></div>`;
  const vis = () => app.querySelectorAll('[data-l]').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === lengde)); egne = () => { $('#egen').hidden = lengde !== 'egen'; app.classList.toggle('egen', lengde === 'egen'); const gr = (S.grupper || ['Leker']).map((g, i) => { const l = (S.leker || []).filter(l => (l.g || 0) === i); return l.length && { i, n: l.length + 1, h: `<div class="gruppe g${i}"><button data-g="${i}">${g}</button>${l.map(l => `<button data-e="${l.id}" title="${esc(l.regel)}" aria-pressed="${egneLeker.includes(l.id)}" ${l.navn.length > 15 ? 'class="lang"' : ''}>${esc(l.navn)}${l.min > Math.max(1, S.spillere.length) ? `<i>${l.min}+</i>` : ''}</button>`).join('')}</div>` }; }).filter(Boolean), kol = [];
    [...gr].sort((a, b) => b.n - a.n || a.i - b.i).forEach(g => { const h = k => k.reduce((s, g) => s + g.n, 0); kol.length < 6 ? kol.push([g]) : kol.reduce((a, b) => h(b) < h(a) ? b : a).push(g); }); // de største gruppene først, så de små der det er mest plass: da får alt plass uten å rulle
    $('#egen').innerHTML = kol.map(k => k.sort((a, b) => a.i - b.i)).sort((a, b) => a[0].i - b[0].i).map(k => `<div class="kol">${k.map(g => g.h).join('')}</div>`).join('');
    passVelger();
    $('#egen').querySelectorAll('[data-e]').forEach(b => b.onclick = () => { const i = egneLeker.indexOf(b.dataset.e); if (byttUt && i < 0) egneLeker = [b.dataset.e]; else i < 0 ? egneLeker.push(b.dataset.e) : egneLeker.splice(i, 1); byttUt = false; egne(); gjeng(); });
    $('#egen').querySelectorAll('[data-g]').forEach(b => b.onclick = () => { const l = S.leker.filter(l => (l.g || 0) === +b.dataset.g).map(l => l.id), alle = l.every(x => egneLeker.includes(x)); egneLeker = alle ? egneLeker.filter(x => !l.includes(x)) : [...new Set([...egneLeker, ...l])]; egne(); gjeng(); }); };
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { lengde = b.dataset.l; vis(); egne(); gjeng(); }); vis(); egne();
  $('#robot').onclick = nyRobot; app.querySelectorAll('[data-lag]').forEach(b => b.onclick = () => nett.send({ t: 'lag', n: +b.dataset.lag })); lagS = '';
  $('#go').onclick = () => { if (!mennesker().length) { husValg(); location.href = '/her' + location.search; return; } vekk(); startShow(); };
}
// Robotvenner spiller mot den som er alene. De huskes så lenge fanen er åpen, og fjernes som andre spillere: trykk på figuren.
const BOTNAVN = ['Bot-Hild', 'Bot-Olf', 'Ro-Berta', 'Roar-Bot', 'Ro-Bert']; let roboter = [], robotTraad = null; try { roboter = JSON.parse(sessionStorage.getItem('jk-roboter')) || []; } catch {}
const husRobot = () => { try { sessionStorage.setItem('jk-roboter', JSON.stringify(roboter)); } catch {} }, mennesker = () => S.spillere.filter(p => !roboter.some(r => r.navn === p.navn));
function robot(o) {
  if (!robotTraad) { if (!roboter.length) return; robotTraad = new Worker('/robot.js'); robotTraad.onmessage = ({ data }) => { roboter = roboter.filter(r => r.hem !== data.borte); husRobot(); }; robotTraad.postMessage({ adr: `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/rom/${rom.kode}/ws` }); for (const r of roboter) robotTraad.postMessage({ legg: r }); }
  robotTraad.postMessage(o);
}
function nyRobot() {
  const i = [0, 1, 2, 3, 4].find(i => !roboter.some(r => r.i === i) && !S.spillere.some(p => p.navn === BOTNAVN[i])); if (i === undefined) return;
  const r = { hem: 'robot' + crypto.randomUUID().replace(/-/g, ''), navn: BOTNAVN[i], fig: [3, 8, 5, 10, 1][i], i }; roboter.push(r); husRobot(); robot({ legg: r }); vekk();
}
let egneLeker = [], egne = () => {}, varMed = 0; const alene = window.parent === window;
const husValg = () => { try { sessionStorage.setItem('jk-valg', JSON.stringify([lengde, egneLeker])); } catch {} }; // valgene følger med til /her
try { const v = JSON.parse(sessionStorage.getItem('jk-valg')); if (v) { [lengde, egneLeker] = v; sessionStorage.removeItem('jk-valg'); } } catch {}
const startShow = () => nett.send(lengde === 'egen' ? { t: 'start', leker: egneLeker } : { t: 'start', lengde });
// Lagene i lobbyen: én boks per lag, med alle som er med. Trykk på en figur for å fjerne spilleren, som ellers.
let lagS = '';
function lagene() {
  const n = S.lag?.length || 0, s = JSON.stringify([n, S.spillere.map(p => [p.pid, p.navn, p.lag, p.på])]); app.classList.toggle('paalag', n > 0); if (s === lagS) return; lagS = s;
  app.querySelectorAll('[data-lag]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.lag === n)); const el = $('#lagene'); el.style.setProperty('--n', n || 1);
  el.innerHTML = (S.lag || []).map((l, i) => { const m = S.spillere.filter(p => p.lag === i), rader = Math.ceil(m.length / [6, 4, 3][n - 2]) || 1; return `<div class="lagboks ${rader > 2 ? 'mange' : ''}" style="--lag:${l.farge};--rader:${rader};--per:${Math.ceil(m.length / rader) || 1}"><h3>${l.navn}</h3><div>${m.map(p => `<button data-p="${p.pid}" title="Trykk for å fjerne" style="opacity:${p.på ? 1 : .4}">${figur(p.fig)}${esc(p.navn)}</button>`).join('') || '<p>Bytt lag på mobilen</p>'}</div></div>`; }).join('');
  el.querySelectorAll('[data-p]').forEach(b => b.onclick = () => nett.send({ t: 'fjern', pid: b.dataset.p }));
}
// Lagplatene over stillingen: det beste laget først, med snittet til dem som er med.
const lagFarge = p => S.lag?.[triks.lagNaa(p)] ? `--lag:${S.lag[triks.lagNaa(p)].farge}` : '';
function lagRekke() { return (S.lag || []).map((l, i) => { const m = S.spillere.filter(p => triks.lagNaa(p) === i); return { ...l, i, m, poeng: m.length ? Math.round(m.reduce((s, p) => s + p.poeng, 0) / m.length / 10) * 10 : 0 }; }).sort((a, b) => b.poeng - a.poeng); }
const lagTavle = () => S.lag ? `<div class="lagtavle">${lagRekke().map((l, i, a) => `<div class="lagplate ${!i && l.poeng > a[1]?.poeng ? 'leder' : ''}" style="--lag:${l.farge};animation-delay:${i * .12}s"><b>${l.navn}</b><i>${tall(l.poeng)}</i><span>${l.m.slice(0, 8).map(p => figur(p.fig)).join('')}</span></div>`).join('')}</div>` : '';
function gjeng() {
  lagene(); const g = $('#gjeng'), sp = S.spillere;
  g.className = sp.length > 14 ? 'mange' : '';
  const ids = new Set(sp.map(p => p.pid));
  [...g.children].forEach(b => ids.has(b.dataset.p) || b.remove());
  for (const p of sp) {
    let b = g.querySelector(`[data-p="${p.pid}"]`);
    if (!b) { b = document.createElement('button'); b.dataset.p = p.pid; b.title = 'Trykk for å fjerne'; b.innerHTML = figur(p.fig) + esc(p.navn); b.onclick = () => nett.send({ t: 'fjern', pid: p.pid }); g.append(b); }
    b.style.opacity = p.på ? 1 : .4;
  }
  if (sp.length !== varMed) { varMed = sp.length; egne(); }
  const mine = lengde === 'egen' ? (S.leker || []).filter(l => egneLeker.includes(l.id)).map(l => l.min || 1) : [1], tomt = !mine.length, trenger = Math.min(...mine), go = $('#go'), ingen = !mennesker().length;
  go.disabled = tomt || (ingen ? !alene : trenger > sp.length); go.textContent = tomt ? 'Velg minst én lek' : ingen ? (alene ? 'Spill på denne skjermen' : 'Venter på spillere') : trenger > sp.length ? `Trenger ${trenger} spillere` : 'Start showet';
  $('#hint').textContent = ingen ? `${alene ? 'eller skann' : 'Skann'} koden med mobilen for å bli med` : trenger > sp.length && !tomt ? 'Skann koden, eller legg til en robot' : lengde === 'egen' ? 'Med: ' + sp.map(p => p.navn).join(', ') : ''; $('#robot').disabled = roboter.length >= 5; app.classList.toggle('mangler', ingen || !tomt && trenger > sp.length);
}
function boks(tekst, i, { klasse = '', hvem = [], under = '' } = {}) {
  return `<div class="boks ${klasse}" style="--f:var(--v${i % 4})">${form(i)}<span>${esc(tekst)}${under ? `<small>${under}</small>` : ''}</span><div class="hvem">${figs(hvem)}</div></div>`;
}
// --- Stas: små premier som spretter fram én og én, med stadig lysere klang ---
let venter = [], stasNr = 0, forRang = null, rekker = {};
const om = (s, f) => { const id = setTimeout(f, s * 1000); venter.push(id); return id; }, ryddVent = () => { venter.forEach(clearTimeout); venter = []; };
function stas(html, klasse = '', ms = 2600) { const d = document.createElement('div'); d.className = 'stas ' + klasse; d.innerHTML = html; const s = $('#stas'); s.append(d); if (ms !== 2600) d.style.animationDuration = ms + 'ms'; while (s.children.length > 4) s.firstChild.remove(); setTimeout(() => d.remove(), ms); }
const STAS = { snylt: e => `Snyltet på ${esc(fs([e.n])[0]?.navn)}`, dobbel: () => 'Dobbel gløgg!', rekke: e => `${e.n} på rad!`, raskest: () => 'Raskest!', medvind: () => 'Medvind bakfra', ran: () => 'Ransutbytte', gave: () => 'Overraskelsesgave!' };
function delUtStas() {
  const alle = Object.entries(S.ekstra || {}).flatMap(([pid, l]) => l.filter(e => STAS[e.t] && e.v > 0 && !(e.t === 'rekke' && e.n < 3)).map(e => ({ ...e, p: fs([pid])[0] }))).filter(e => e.p);
  const pott = Object.entries(S.ekstra || {}).filter(([, l]) => l.some(e => e.t === 'pott')); if (pott.length) om(1.1, () => triks.pott(pott.map(x => x[0]), pott[0][1].find(e => e.t === 'pott').v));
  const vekt = { snylt: 6, dobbel: 5, rekke: 2, raskest: 1, medvind: 3, gave: 4, ran: 5 }; alle.sort((a, b) => vekt[a.t] - vekt[b.t] || a.v - b.v);
  alle.slice(-6).forEach((e, i) => om(.45 + i * .42, () => { stas(`${figur(e.p.fig)}<span>${esc(e.p.navn)}<b>${STAS[e.t](e)}</b></span><i>+${tall(e.v)}</i>`, e.t); lyd.stas(i + (e.t === 'rekke' ? e.n - 2 : 0)); }));
  const brutt = S.spillere.filter(p => !p.rekke && rekker[p.pid] >= 4)[0]; if (brutt) { const n = rekker[brutt.pid]; om(.6, () => stas(`${figur(brutt.fig)}<span>${esc(brutt.navn)}<b>Rekka på ${n} røk!</b></span>`, 'brutt')); }
  for (const p of S.spillere) rekker[p.pid] = p.rekke;
}
// Avsløringen: trommevirvel, pustepause, smell. Samme klokke som 3D-scenen og mobilene.
function avslor() {
  const s = spenn(S), { type } = S;
  if (type === 'snoball') S.fasit.kast.forEach(([f, t, traff], i) => { const t0 = kastTid(i, S.fasit.kast.length), [a, b] = [fs([f])[0], fs([t])[0]]; if (!a || !b) return; om(t0, lyd.kast); om(t0 + .5, () => { if (traff) lyd.splatt(); stas(`${figur(a.fig)}<span>${esc(a.navn)}<b>${traff ? 'traff' : 'bommet på'} ${esc(b.navn)}</b></span>`, traff ? 'treff' : 'brutt'); }); });
  else if (s) lyd.virvel(s);
  if (type === 'husk') S.fasit.monster.forEach((n, i) => om(.15 + i * .85 / S.fasit.monster.length, () => { lyd.tone(n); lysOpp(n); }));
  const ferdig = () => { if (S.fase !== 'fasit') return; app.innerHTML = fasitHtml(); passInn(); if (type === 'lykke' && S.fasit.kull) lyd.kull(); else { if (s > 1) lyd.smell(); type === 'lykke' ? lyd.gull() : regi.fasit(S); } delUtStas(); };
  if (!s) return ferdig();
  app.innerHTML = forhand(); app.firstElementChild?.classList.add('spent'); om(s, ferdig);
}
const lysOpp = n => { const b = app.querySelectorAll('.valg .boks')[n]; if (b) { b.classList.remove('blink'); void b.offsetWidth; b.classList.add('blink'); } };
const formrad = () => `<div class="valg formrad" style="--n:4">${[0, 1, 2, 3].map(i => boks('', i)).join('')}</div>`;
function forhand() {
  const { type, spor } = S;
  if (LEK[type]) return lekHtml((LEK[type].forhand || LEK[type].spor)(S, hj));
  if (type === 'lykke') return `<div class="sporsmal"><h2>${S.fasit.igjen.length ? 'Er det gave eller Kullnissen …?' : 'Alle stakk av!'}</h2><p class="fordi">${S.fasit.igjen.length ? `${S.fasit.igjen.length} tok sjansen` : 'Feigt, men lurt.'}</p></div>`;
  if (type === 'husk') return `<div class="sporsmal"><h2>Slik var det:</h2>${formrad()}</div>`;
  if (type === 'snoball') return '<div class="sporsmal"><h2>Fyr løs!</h2><p></p></div>';
  if (type === 'bloff') return `<div class="sporsmal"><h2>${setning(spor.tekst)}</h2><div class="valg mye ${S.fasit.bloffer.length < 7 ? 'en' : ''}">${S.fasit.bloffer.map((b, i) => boks(b.tekst, i, { hvem: S.fasit.stemmer[i] })).join('')}</div></div>`;
  return `<div class="sporsmal"><h2>${setning(spor.tekst)}</h2>${spor.valg ? `<div class="valg ${spor.valg.length === 2 ? 'to' : ''}" style="--n:${spor.valg.length}">${spor.valg.map((v, i) => boks(v, i, { hvem: S.fasit.stemmer[i] })).join('')}</div>` : '<p></p>'}</div>`;
}
let lysS = '';
function lysTv(m) {
  if (S?.type !== 'lys' || S.fase !== 'spor') return;
  for (const l of document.querySelectorAll('.spor1')) l.firstElementChild.style.transform = `translateX(${(m.x[l.dataset.p] || 0) * 80}%)`;
  if (m.s !== lysS) { const for_ = lysS; lysS = m.s; const h = $('#lysord'), rod = m.s === 'snudd'; document.body.classList.toggle('stopp', rod); if (h) h.textContent = rod ? 'STOPP!' : 'Snik dere fram …'; if (rod) { sang(false); lyd.stopp(); } else if (m.s === 'lur') lyd.lur(); else if (for_ !== 'lur' || m.s === 'fri') sang('fort'); }
  for (const p of fs(m.tatt)) { lyd.tatt(); stas(`${figur(p.fig)}<span>${esc(p.navn)}<b>Nissen så deg!</b></span>`, 'brutt'); }
  for (const p of fs(m.mal)) { lyd.mal(); stas(`${figur(p.fig)}<span>${esc(p.navn)}<b>er i mål!</b></span>`, 'gave'); }
}
// --- Lekene i leker/<id>/: teksten ligger her, og selve bildet tegnes i 3D eller på 2D-flaten ---
let lekSist = null, lekMott = 0, lekMinne = {}, lekBilde = 0;
const hj = { esc, tall, figur, form, lyd, sang, stas, fs: p => fs(p), spiller: p => fs([p])[0], om: (s, f) => om(s, f), q: s => app.querySelector(s), get tre() { return !!verden; }, get S() { return S; }, get minne() { return lekMinne; }, rolig: matchMedia('(prefers-reduced-motion:reduce)').matches, ikon: fig => figurBilde(fig),
  lapper: (l, tekst = p => (p.pluss > 0 ? '+' : '') + tall(p.pluss)) => `<div class="lapper">${l.slice(0, 8).map(p => `<div class="lapp">${figur(p.fig)}<span>${esc(p.navn)} <i>${tekst(p)}</i></span></div>`).join("")}</div>`, beste: () => [...S.spillere].filter(p => p.pluss).sort((a, b) => b.pluss - a.pluss) };
const ikoner = {}; // figurene som bilder til 2D-flaten
function figurBilde(i) { if (!ikoner[i]) { const im = ikoner[i] = new Image(); im.src = `/portrett-${i}.webp`; } return ikoner[i]; }
// Teksten i svarboksene krymper til det lengste ordet får plass på én linje, så ingen ord blir delt.
function tilpass() { for (const e of app.querySelectorAll('.boks span:not([data-p])')) { e.dataset.p = 1; let f = 1; const trangt = () => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.parentNode.clientHeight * 1.02; if (trangt()) e.parentNode.classList.add('trang'); while (f > .55 && trangt()) e.style.fontSize = (f -= .05).toFixed(2) + 'em'; } }
new MutationObserver(tilpass).observe(app, { childList: true, subtree: true });
const lekHtml = d => { const { topp: t = '', ned = '' } = typeof d === 'string' ? { topp: d } : d || {}; return `<div class="sporsmal lek lek-${S.type}"><div class="lektopp">${t}</div><canvas class="lek2d"></canvas><div class="lekned">${ned}</div></div>`; };
function lekRamme(m) { if (LEK[S?.type] && S.fase === 'spor') LEK[S.type].ramme?.(m, S, hj); }
function lekTegn2d(n) {
  lekBilde = requestAnimationFrame(lekTegn2d); const c = app.querySelector('.lek2d'), d = LEK[S?.type]; if (!c || verden || !d?.tegn2d || !['spor', 'fasit'].includes(S.fase)) return;
  const pr = Math.min(2, devicePixelRatio), W = c.clientWidth, H = c.clientHeight; if (!W || !H) return; if (c.width !== Math.round(W * pr) || c.height !== Math.round(H * pr)) { c.width = Math.round(W * pr); c.height = Math.round(H * pr); }
  const x = c.getContext('2d'), dt = Math.min(.1, (n - (c.sist || n)) / 1000); c.sist = n; x.setTransform(pr, 0, 0, pr, 0, 0); x.clearRect(0, 0, W, H); if (lekSist || S.fase === 'fasit') d.tegn2d(x, W, H, lekSist, S, hj, dt, (n - lekMott) / 1000);
}
lekBilde = requestAnimationFrame(lekTegn2d);
const setning = t => rebus(esc(t)).replace('____', '<u>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</u>');
function kjor() {
  const p = 1 - Math.max(0, slutt - Date.now()) / (S?.varighet || 1), maks = Math.max(1, ...Object.values(tapp));
  document.querySelectorAll('.spor1').forEach(l => { const n = tapp[l.dataset.p] || 0; l.firstElementChild.style.transform = `translateX(${n / maks * Math.min(1, p) * 80}%)`; });
}
function bane(sp, ferdig) {
  const vis = sp.slice(0, 20);
  return `<div class="bane" style="--h:${Math.min(4.6, 25 / vis.length)}rem">${vis.map(p => `<div class="spor1" data-p="${p.pid}"><div ${ferdig ? `style="transform:translateX(${p.andel * 80}%)"` : ''}><div class="sl"><svg class="kj" viewBox="0 0 90 60"><path d="M4 6q0 34 20 34h46q14 0 14-22" fill="none" stroke="#a5122a" stroke-width="9" stroke-linecap="round"/><path d="M14 56h60q12 0 12-12M30 40v16M62 40v16" fill="none" stroke="#1c1430" stroke-width="5" stroke-linecap="round"/><path d="M26 10h30v28H26z" fill="#1d8a5b"/><path d="M38 10h6v28h-6z" fill="#ffc928"/></svg>${figur(p.fig)}<span>${esc(p.navn)}${ferdig ? ` ${p.n}` : ''}</span></div></div></div>`).join('')}</div>`;
}
// Krymper innholdet til det får plass, så lange spørsmål og mange spillere aldri kuttes.
function passInn() {
  const el = app.firstElementChild; if (!el || S?.fase === 'lobby' || el.classList.contains('lek')) return;
  el.style.zoom = 1;
  const cs = getComputedStyle(app), plass = app.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  const hoyde = () => app.scrollHeight - app.clientHeight; // måles på forelderen, likt i alle nettlesere
  app.style.alignContent = 'start';
  let z = 1;
  for (let i = 0; i < 6 && hoyde() > 1; i++) { z *= Math.max(.6, plass / (plass + hoyde()) * .99); el.style.zoom = z; }
  app.style.alignContent = '';
}
// Spillvelgeren krymper knappene akkurat så mye at alle lekene får plass uten å rulle
function passVelger() { const e = $('#egen'); if (!e || e.hidden) return; for (let k = 1; k > .6; k -= .03) { e.style.setProperty('--k', k); if (e.scrollHeight <= e.clientHeight + 1) break; } }
addEventListener('resize', () => { passInn(); passVelger(); }); document.fonts?.ready.then(passInn);
function tegn() { verden?.vis(S); oppdater(); hage.vis(S); passInn(); }
// Tavla viser poengene slik de var før de triksene som ennå ikke er vist.
const triks = lagTriks({ S: () => S, lyd, regi, verden: () => verden, poeng: () => { poengNaa(); if (vipeTimer) return; verden?.vis(S); radPoeng(); } });
const marsvin = lagMarsvin({ S: () => S, lyd, regi });
const hage = lagTvHage({ lyd });
// Den som prøver ett og ett spill, slipper å velge bort det forrige: det første nye valget tar over plassen.
let byttUt = false; const tilbake = lagTilbake({ S: () => S, ut: til => { if (til === 'meny') byttUt = lengde === 'egen' && egneLeker.length === 1; nett.send({ t: 'ut', til }); } });
const poengNaa = () => { for (const p of S.spillere) p.poeng = Math.max(0, p.rent - triks.uvist(p.pid)); };
function radPoeng() { const lt = app.querySelector('.lagtavle'); if (lt) lt.outerHTML = lagTavle(); for (const p of S.spillere) { const b = app.querySelector(`.rad[data-p="${p.pid}"] b`); if (b) b.textContent = tall(p.poeng); } }
function oppdater() {
  const { fase, type, spor, fasit } = S;
  document.body.classList.toggle('lobby', fase === 'lobby'); document.body.classList.toggle('pause', S.pause); document.body.classList.toggle('apner', fase === 'apning');
  $('#bPause').textContent = S.pause ? 'Fortsett' : 'Pause';
  $('#bNeste').hidden = $('#bPause').hidden = fase === 'slutt';
  const ny = [fase, S.runde, S.q].join('|'), skifte = ny !== nokkel; nokkel = ny;
  if (S.spillere.length > antallFor && fase === 'lobby') lyd.inn();
  antallFor = S.spillere.length;
  const svart = S.spillere.filter(p => p.svart).length;
  if (!skifte && svart > svartFor) lyd.svar();
  svartFor = svart;
  const ber = ['spor', 'stem', 'innsats', 'vedd'].includes(fase);
  fot.className = S.spillere.length > 9 ? 'mange' : '';
  fot.innerHTML = S.spillere.map(p => `<div class="sp ${ber && p.svart ? 'svart' : ''} ${p.på ? '' : 'av'}" style="${lagFarge(p)}${ber ? '' : ';opacity:1'}">${figur(p.fig)}<span>${esc(p.navn)}</span></div>`).join('');
  if (skifte) { graf?.stopp(); graf = null; ryddVent(); $('#stas').replaceChildren(); lysS = ''; document.body.classList.remove('stopp'); tilbake.vis(); }
  if (fase === 'lobby') { if (skifte) { document.body.classList.remove('gull', 'ran'); lobby(); regi.fase(S); } return gjeng(); }
  if (fase === 'vedd') { triks.tavle(app, skifte); }
  if (!skifte) return;
  for (const n of ['gull', 'ran']) document.body.classList.toggle(n, !!S[n] && ['spor', 'fasit'].includes(fase));
  if (S.runde === 1 && fase === 'intro') { forRang = lagForst = null; rekker = {}; }
  if (skifte && fase === 'spor') { lekSist = null; lekMinne = {}; }
  sisteTikk = 0; const stilt = fase === 'stilling' ? lagDrama() || drama([...S.spillere].sort((a, b) => b.poeng - a.poeng)) : null; regi.fase(S, stilt?.slag);
  topp.innerHTML = `<span class="rundenavn">${fase === 'slutt' ? '<i>★</i>Julekampen' : `<i>${S.runde}/${S.runder}</i>${S.navn}${S.antall > 1 && spor ? `, ${S.q} av ${S.antall}` : ''}`}</span><span class="fyll"></span>${S.pott && fase !== 'slutt' ? triks.strek(S) : ''}<span class="kode">${esc(location.host)} <b>${S.kode}</b></span>${ber ? '<span id="klokke"></span>' : ''}`; marsvin.plasser();
  if (fase === 'apning') apning();
  else if (fase === 'intro') {
    app.innerHTML = `<div class="intro"><div class="vertnisse">${figur(0)}</div><h2>Runde ${S.runde} av ${S.runder}</h2><h1>${S.navn}</h1><p>${S.regel}</p></div>`;
  } else if (fase === 'innsats') app.innerHTML = '<div class="intro"><h2>Siste spørsmål</h2><h1>Hvor mye tør du?</h1><p>Velg innsats på mobilen. Riktig svar gir deg den. Feil svar tar den.</p></div>';
  if (fase === 'spor' && S.gull) { stas('<span>Gullspørsmål!<b>Alt er verdt dobbelt</b></span><i>×2</i>', 'gave'); }
  if (fase === 'spor' && S.storm?.length) om(.5, () => fs(S.storm).slice(0, 3).forEach(p => stas(`${figur(p.fig)}<span>${esc(p.navn)}<b>er snødd ned!</b></span>`, 'treff')));
  if (fase === 'stilling' && S.runde === 1) om(4.2, () => { stas('<span>Nye trikskort!<b>Spill dem fra mobilen</b></span>', 'gave trikskort'); lyd.kort?.(); regi.si('triks'); });
  if (fase === 'spor' && S.ran) { stas('<span>Ran!<b>Feil svar betaler riktig svar</b></span>', 'ran'); }
  if (['apning', 'intro', 'innsats', 'vedd'].includes(fase)) {}
  else if (fase === 'spor' && LEK[type]) { app.innerHTML = lekHtml(LEK[type].spor(S, hj)); LEK[type].klar?.(app.firstElementChild, S, hj); }
  else if (fase === 'spor' && type === 'slede') { tapp = {}; app.innerHTML = `<div class="sporsmal"><h2>Dra sleden! Venstre, høyre, venstre, høyre!</h2>${bane(S.spillere)}</div>`; }
  else if (fase === 'spor' && type === 'lys') app.innerHTML = `<div class="sporsmal"><h2 id="lysord">Klare …</h2>${bane(S.spillere)}<p class="fordi">Hold inne på mobilen for å snike. Slipp før nissen snur seg!</p></div>`;
  else if (fase === 'spor' && type === 'snoball') app.innerHTML = `<div class="sporsmal"><h2>${esc(spor.tekst)}</h2><p class="fordi">Treff: +300. Dukk når noen sikter på deg: +250. Stå og bli truffet: −150.</p></div>`;
  else if (fase === 'spor' && type === 'husk') {
    app.innerHTML = `<div class="sporsmal"><h2 id="huskord">Følg nøye med …</h2>${formrad()}</div>`;
    const gatt = (S.varighet - S.igjen) / 1000; (S.monster || []).forEach((n, i) => { const t = .9 + i * .65 - gatt; if (t > -.1) om(Math.max(0, t), () => { lyd.tone(n); lysOpp(n); }); });
    om(Math.max(0, spor.visTid / 1000 - gatt), () => { const h = $('#huskord'); if (h) h.textContent = 'Nå er det din tur! Trykk det samme på mobilen.'; });
  } else if (fase === 'spor' && type === 'lykke') app.innerHTML = `<div class="sporsmal"><div class="over"><h2>${esc(spor.tekst)}</h2><div class="svaret">Potten: ${tall(spor.pott)}</div></div><div class="ned"><p class="fordi">${spor.pott ? `Stikk av med ${tall(spor.pott)}, eller ta en gave til og få ${tall(spor.pott + spor.neste)}.` : `Den første gaven er trygg og verdt ${tall(spor.neste)}.`} ${spor.inne.length} er fortsatt med.</p></div></div>`;
  else if (fase === 'spor') {
    app.innerHTML = `<div class="sporsmal"><h2>${setning(spor.tekst)}</h2>${spor.valg ? `<div class="valg ${spor.valg.length === 2 ? 'to' : ''}" style="--n:${spor.valg.length}">${spor.valg.map((v, i) => boks(v, i)).join('')}</div>` : `<p class="fordi">${type === 'bloff' ? 'Skriv en bløff på mobilen som de andre kan tro på.' : 'Skriv tallet ditt på mobilen.'}</p>`}</div>`;
  } else if (fase === 'stem') app.innerHTML = `<div class="sporsmal"><h2>${setning(spor.tekst)}</h2><div class="valg mye ${spor.valg.length < 7 ? 'en' : ''}">${spor.valg.map((v, i) => boks(v, i)).join('')}</div></div>`;
  else if (fase === 'fasit') avslor();
  else if (fase === 'stilling') {
    const alle = [...S.spillere].sort((a, b) => b.poeng - a.poeng), s = alle.slice(0, 14), to = s.length > 7, { linje } = stilt; if (linje) om(1.5, () => lyd.stas(3));
    const naar = S.runde === 1 ? [1.6, 7, 9.4] : [1.9, 4.3, 6.7, 9.1]; // etter første runde må «Nye trikskort!» få stå i fred fra 4,2 til 6,8
    (S.tilnavn || []).slice(0, naar.length).forEach(([pid, fordi], i) => om(naar[i], () => { const p = fs([pid])[0]; if (!p) return; $('#stas').replaceChildren(); stas(`${figur(p.fig)}<span>${esc(p.navn)} ${esc(fordi)}<b>${esc(p.adj)} ${esc(p.navn)}!</b></span>`, 'nyttnavn', 2350); lyd.stas(i + 1); })); // nye adjektiver ropes opp ett og ett: først grunnen, så ordet
    app.innerHTML = `<div class="sporsmal" style="gap:1.2rem"><h2>Slik står det</h2>${lagTavle()}<div class="tavle ${to ? 'to' : ''}" style="--rader:${Math.ceil(s.length / 2)}">${s.map((p, i) => `<div class="rad" data-p="${p.pid}" style="${lagFarge(p)};animation-delay:${(s.length - i) * .08}s"><span class="n">${1 + s.findIndex(x => x.poeng === p.poeng)}</span>${figur(p.fig)}<span>${p.adj ? `<em>${esc(p.adj)}</em> ` : ''}${esc(p.navn)}</span><b>${tall(p.poeng)}</b></div>`).join('')}</div>${linje ? `<p class="fordi drama">${linje}</p>` : '<p></p>'}</div>`;
  } else if (fase === 'slutt') {
    const s = [...S.spillere].sort((a, b) => b.poeng - a.poeng), plass = p => 1 + s.findIndex(x => x.poeng === p.poeng);
    const t = (i, b, h) => s[i] ? `<div style="--b:${b}rem;--h:${h}rem">${figur(s[i].fig)}${medAdj(s[i])}<div class="trinn">${plass(s[i])}<small>${tall(s[i].poeng)}</small></div></div>` : '';
    app.innerHTML = `<div class="sporsmal" style="gap:1.2rem"><h2>${S.lag ? (l => `${l.filter(x => x.poeng === l[0].poeng).map(x => x.navn).join(' og ')} vinner Julekampen!`)(lagRekke()) : s[0] ? `${esc(s.filter(p => p.poeng === s[0].poeng).map((p, i, l) => fullt(p, l.length > 1 ? 16 : 26)).join(' og '))} vinner Julekampen!` : 'God jul!'}</h2>${lagTavle()}<div class="pall">${t(1, 7, 8)}${t(0, 9.5, 11)}${t(2, 6, 6)}</div><p class="resten">${s.slice(3, 12).map(p => `${plass(p)}. ${esc(p.navn)} (${tall(p.poeng)})`).join(' &nbsp; ')}</p><div class="start" style="justify-content:center"><button class="knapp" id="igjen">Spill igjen med nye spørsmål</button></div></div>${matchMedia('(prefers-reduced-motion:reduce)').matches ? '' : Array.from({ length: 40 }, (_, i) => `<i class="sno" style="left:${i * 2.5}vw;animation-duration:${4 + i * 7 % 5}s;animation-delay:-${i * 13 % 9}s"></i>`).join('')}`;
    $('#igjen').onclick = startShow; if (S.historie?.logg.length > 3 && S.spillere.length > 1) om(valg3d.has('frys') ? 0 : 9.5, visHistorie);
  }
}
// Etter seierspallen: hele kvelden som et linjekappløp ved siden av pallen.
let graf = null;
function visHistorie() {
  const e = document.createElement('section'); e.id = 'historie'; app.append(e); app.firstElementChild.classList.add('medgraf'); verden?.skyv(6.1); lyd.svisj?.();
  graf = lagGraf(e, S, { rolig: stilleVipe, vedSkifte: i => lyd.stas(i % 8) });
}
// Åpningen: logoen smeller inn, og alle som er med, presenteres én etter én.
function apning() {
  const n = S.spillere.length, gatt = (S.varighet - S.igjen) / 1000; app.innerHTML = '<div class="intro apning"><h1>Julekampen</h1><div class="pres"></div></div>';
  S.spillere.forEach((p, i) => { const t = apningTid(i, n) - gatt; if (t > 0) om(t, () => { const e = app.querySelector('.pres'); if (e) e.innerHTML = `<div class="kronet">${figur(p.fig)}<span>${esc(p.navn)}</span></div>`; lyd.dunk?.(); lyd.stas(Math.round(i / Math.max(1, n - 1) * 7)); }); });
  const s = apningTid(n - 1, n) + .95 - gatt; if (s > 0) om(s, () => { const e = app.querySelector('.pres'); if (e) e.innerHTML = '<div class="kronet alle"><span>Da er vi i gang!</span></div>'; lyd.tada?.(); lyd.applaus?.(3); });
}
// Det samme for lagene, når dere spiller på lag.
let lagForst = null;
function lagDrama() {
  const r = lagRekke().filter(l => l.m.length); if (r.length < 2) return null; const [a, b] = r, d = a.poeng - b.poeng, ny = lagForst !== null && lagForst !== a.i && d > 0; if (d > 0) lagForst = a.i;
  if (ny) return { slag: 'nyleder', linje: `Nytt lag på topp! ${a.navn} tar ledelsen.` };
  if (d < 150) return { slag: 'tett', linje: d ? `Bare ${tall(d)} poeng skiller ${a.navn} og ${b.navn}!` : `${a.navn} og ${b.navn} deler ledelsen!` };
  return { linje: `${a.navn} leder med ${tall(d)} poeng. Hvem tar igjen?` };
}
// Én setning som gjør stillingen spennende: et byks, en ny leder eller en hårfin avstand.
function drama(s) {
  const for_ = forRang; forRang = Object.fromEntries(s.map((p, i) => [p.pid, i])); if (s.length < 2) return { linje: '' };
  const byks = for_ && s.map((p, i) => [p, (for_[p.pid] ?? i) - i]).sort((a, b) => b[1] - a[1])[0], d = s[0].poeng - s[1].poeng;
  if (for_ && for_[s[0].pid] > 0) return { slag: 'nyleder', linje: `Ny leder! ${esc(fullt(s[0]))} tar over toppen.` };
  if (d < 250) return { slag: 'tett', linje: d ? `Bare ${tall(d)} poeng skiller ${esc(fullt(s[0], 18))} og ${esc(fullt(s[1], 18))} på toppen!` : `${esc(fullt(s[0], 20))} og ${esc(fullt(s[1], 20))} deler ledelsen!` };
  if (byks?.[1] > 1) return { slag: 'byks', linje: `${esc(fullt(byks[0]))} raser opp ${byks[1]} plasser!` };
  const tett = s.slice(1).map((p, i) => [s[i], p, s[i].poeng - p.poeng]).filter(x => x[2] > 0).sort((a, b) => a[2] - b[2])[0];
  return { linje: tett && tett[2] < 300 ? `${esc(fullt(tett[1], 18))} puster ${esc(fullt(tett[0], 18))} i nakken: bare ${tall(tett[2])} poeng!` : `${esc(fullt(s[0]))} leder med ${tall(d)} poeng. Hvem tar igjen?` };
}
function fasitHtml() {
  const { type, spor, fasit } = S;
  const lapper = (l, tekst) => `<div class="lapper">${l.slice(0, 12).map(p => `<div class="lapp">${figur(p.fig)}<span>${esc(p.navn)} <i>${tekst(p)}</i></span></div>`).join('')}</div>`, fort = p => (p.pluss > 0 ? '+' : '') + tall(p.pluss), best = () => [...S.spillere].filter(p => p.pluss).sort((a, b) => b.pluss - a.pluss);
  if (type === 'lys') return `<div class="sporsmal"><h2>${fasit.rekke.length ? `${esc(fs(fasit.rekke)[0]?.navn)} lurte nissen først!` : 'Nissen tok dere alle sammen!'}</h2>${bane(S.spillere.map(p => ({ ...p, n: '', andel: fasit.x[p.pid] || 0 })), true)}${lapper(best(), fort)}<p></p></div>`;
  if (type === 'snoball') { const n = {}; fasit.kast.forEach(k => k[2] && (n[k[1]] = (n[k[1]] || 0) + 1)); const [v, a] = Object.entries(n).sort((x, y) => y[1] - x[1])[0] || [], p = v && fs([v])[0]; return `<div class="sporsmal"><h2>${p ? (a > 1 ? `${esc(p.navn)} fikk ${a} snøballer i trynet!` : 'Snøen fyker!') : fasit.kast.length ? 'Bom, bom og bom!' : 'Fred på jord. Ingen kastet!'}</h2><div class="ned">${lapper(best(), fort)}</div></div>`; }
  if (type === 'husk') return `<div class="sporsmal"><div class="over"><h2>${best().filter(p => p.pluss >= 500).length ? 'For en hukommelse!' : 'Den var for vrien!'}</h2><div class="valg formrad monster" style="--n:${fasit.monster.length}">${fasit.monster.map(i => boks('', i)).join('')}</div>${lapper(best(), fort)}</div></div>`;
  if (type === 'lykke') return `<div class="sporsmal"><div class="over"><h2>${fasit.kull ? 'KULLNISSEN!' : fasit.igjen.length ? 'Gave!' : 'Alle slapp unna'}</h2><div class="svaret">${fasit.kull ? (fasit.tapt ? `−${tall(fasit.tapt)}` : 'Tomhendt!') : fasit.igjen.length ? `Potten er ${tall(fasit.pott)}` : ''}</div></div><div class="ned"><p class="fordi">${fasit.kull ? `${esc(fs(fasit.igjen).map(p => p.navn).join(', '))} mistet hele potten.` : best().length ? `${esc(best().map(p => p.navn).join(', '))} tok med seg ${fort(best()[0])}.` : 'Ingen stakk av. Modig!'}</p></div></div>`;
  if (LEK[type]) return lekHtml(LEK[type].fasit(S, hj));
  let inni = '';
  if (type === 'slede') {
    const maks = Math.max(1, fasit.rekke[0]?.[1] || 1), n = Object.fromEntries(fasit.rekke);
    const sp = S.spillere.map(p => ({ ...p, n: n[p.pid] || 0, andel: (n[p.pid] || 0) / maks })).sort((a, b) => b.n - a.n);
    return `<div class="sporsmal"><h2>${sp[0]?.n ? (sp[1]?.n === sp[0].n ? `Dødt løp! ${sp.filter(p => p.n === sp[0].n).length} kom først fram.` : `${esc(sp[0].navn)} kom først fram!`) : 'Sledene står fortsatt stille …'}</h2>${bane(sp, true)}</div>`;
  }
  if (type === 'naermest') return `<div class="sporsmal"><h2>${esc(spor.tekst)}</h2><div class="svaret tall3d">${spor.enhet ? tall(fasit.tall) + ' ' + esc(fasit.enhet) : fasit.tall}</div><div class="lapper">${fasit.rekke.slice(0, 10).map(([pid, v]) => { const p = fs([pid])[0]; return p ? `<div class="lapp">${figur(p.fig)}<span>${esc(p.navn)} <i>${spor.enhet ? tall(v) : v}</i></span></div>` : ''; }).join('')}</div></div>`;
  if (type === 'bloff') inni = `<div class="valg mye ${fasit.bloffer.length < 7 ? 'en' : ''}">${fasit.bloffer.map((b, i) => boks(b.tekst, i, { klasse: b.sann ? 'rett' : 'feil', hvem: fasit.stemmer[i], under: b.sann ? 'Dette er sant!' : b.av.length ? 'Bløff fra ' + esc(fs(b.av).map(p => p.navn).join(' og ')) : 'Husets bløff' })).join('')}</div>`;
  else inni = `<div class="valg ${spor.valg.length === 2 ? 'to' : ''}" style="--n:${spor.valg.length}">${spor.valg.map((v, i) => { const rett = type === 'flertall' ? fasit.topp.includes(i) : i === fasit.riktig; return boks(v, i, { klasse: rett ? 'rett' : 'feil', hvem: fasit.stemmer[i] }); }).join('')}</div>${fasit.fordi ? `<p class="fordi">${esc(fasit.fordi)}</p>` : ''}`;
  return `<div class="sporsmal"><h2>${setning(spor.tekst)}</h2><div class="ned">${inni}</div></div>`;
}
// Merkene øverst viker når en bred overskrift trenger plassen.
setInterval(() => { const hoder = [...app.querySelectorAll('.lektopp > *, .over, .sporsmal > h2')].map(e => e.getBoundingClientRect()).filter(b => b.width && b.height); for (const m of topp.querySelectorAll('.pottstrek, .rundenavn, .sekk, .kode')) { const a = m.getBoundingClientRect(); m.classList.toggle('vekk', hoder.some(b => b.top < a.bottom - 3 && b.bottom > a.top && b.left < a.right + 4 && b.right > a.left - 4)); } }, 400);
setInterval(() => {
  if (!S || S.pause) return;
  const k = $('#klokke'); if (!k) return;
  const s = Math.max(0, Math.ceil((slutt - Date.now()) / 1000)); k.style.setProperty('--p', Math.max(0, Math.min(1, (slutt - Date.now()) / (S.varighet || 1))).toFixed(3));
  if (k.textContent !== String(s)) { k.textContent = s; regi.sekund(s, S); }
  if (s <= 5 && s && s !== sisteTikk) { sisteTikk = s; k.classList.remove('hast'); void k.offsetWidth; k.classList.add('hast'); lyd.tikk(); }
}, 100);

let sisteNeste = 0;
const neste = () => { if (Date.now() - sisteNeste < 700 || !S) return; sisteNeste = Date.now(); if (S.fase !== 'lobby' && S.fase !== 'slutt') nett.send({ t: 'neste' }); };
const pause = () => nett.send({ t: 'pause' }), full = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => {});
const stum = () => $('#bLyd').textContent = bryter() ? 'Lyd på' : 'Lyd av';
// Når TV-en har tatt over, blir denne skjermen en stille fjernkontroll i 2D.
let lydFor = true, treFor = false;
const sending = lagSending({ rom: () => rom, sendt: () => { treFor = !!verden; if (verden) { verden.stopp(); treAv(); } lydFor = $('#bLyd').textContent === 'Lyd på'; if (lydFor) stum(); }, tilbake: () => { if (lydFor && $('#bLyd').textContent !== 'Lyd på') stum(); if (treFor) trePaa(); sendLaater(); } }), hoyttaler = lagHoyttaler();
$('#bSend').onclick = sending.apne; $('#bHoyt').onclick = hoyttaler.apne;
const nisse = () => { $('#bStemme').textContent = LYD.stemmeAv() ? 'Nissen er stille' : 'Nissen snakker'; }; nisse(); $('#bStemme').onclick = () => { LYD.stemmeAv(!LYD.stemmeAv()); nisse(); };
$('#bEgne').onclick = apne; $('#bNeste').onclick = neste; $('#bPause').onclick = pause; $('#bLyd').onclick = stum; $('#bFull').onclick = full; $('#bTre').onclick = bryt3d; $('#b4k').onclick = bryt4k;
addEventListener('keydown', e => {
  vekk(); if (document.querySelector('dialog[open]')) return; if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === ' ' && S?.fase !== 'lobby' && S?.fase !== 'slutt') { e.preventDefault(); neste(); }
  if (['Escape', 'Backspace', 'BrowserBack', 'GoBack'].includes(e.key) && S && S.fase !== 'lobby') { e.preventDefault(); return tilbake.trykk(); }
  if (e.key === 'p') pause(); if (e.key === 'l') stum(); if (e.key === 'f') full(); if (e.key === '3') bryt3d(); if (e.key === '4') bryt4k();
});
addEventListener('pointerdown', vekk);
let ro; addEventListener('pointermove', () => { document.body.classList.add('ror'); clearTimeout(ro); ro = setTimeout(() => document.body.classList.remove('ror'), 2500); });
navigator.wakeLock?.request('screen').catch(() => {});
document.addEventListener('visibilitychange', () => document.hidden || navigator.wakeLock?.request('screen').catch(() => {}));
if (valg3d.get('3d') === '0' || husk3d()) $('#bTre').textContent = '3D av'; else trePaa();
hent(() => S && sendLaater());
start();
