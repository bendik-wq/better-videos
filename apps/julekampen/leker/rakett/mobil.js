// Mobilen: først sjetongene, så én enorm HOPP AV-knapp som vokser og skifter farge, og til slutt snøballer å kaste på motoren.
import { innsatsvelger } from '../felles/innsats.js';
import { LAAST, STJERNE, ganger, skriv } from './fart.js';
const BANE = [[34, 164, 87], [214, 140, 8], [240, 92, 16], [212, 20, 44]], farge = v => { const x = Math.min(2.999, Math.max(0, v) * 3), i = Math.floor(x); return `rgb(${BANE[i].map((q, j) => Math.round(q + (BANE[i + 1][j] - q) * (x - i))).join(' ')})`; }; // grønn → gul → oransje → rød
const RAKETT = `<svg viewBox="0 0 200 300" aria-hidden="true"><defs><linearGradient id="ra1"><stop offset="0" stop-color="#8d1020"/><stop offset=".32" stop-color="#e8404c"/><stop offset=".5" stop-color="#f4646a"/><stop offset="1" stop-color="#8a0f1e"/></linearGradient><linearGradient id="ra2"><stop offset="0" stop-color="#b99a6a"/><stop offset=".38" stop-color="#fffaf0"/><stop offset="1" stop-color="#b89a70"/></linearGradient><linearGradient id="ra3"><stop offset="0" stop-color="#8f5f14"/><stop offset=".38" stop-color="#fff0bd"/><stop offset=".6" stop-color="#e6b03a"/><stop offset="1" stop-color="#7a4c0c"/></linearGradient><clipPath id="ra4"><path d="M100 6c40 34 58 82 56 138l-14 96H58l-14-96C42 88 60 40 100 6z"/></clipPath></defs>
<g class="ild"><path d="M66 246q-14 34 34 54 48-20 34-54z" fill="#ff7a1e"/><path d="M78 246q-8 24 22 40 30-16 22-40z" fill="#ffd45a"/></g>
<path d="M50 150Q8 190 6 262l48-24zM150 150q42 40 44 112l-48-24z" fill="url(#ra3)" stroke="#6d450c" stroke-width="3" stroke-linejoin="round"/>
<g clip-path="url(#ra4)"><path d="M30 0h140v260H30z" fill="url(#ra1)"/><path d="M30 166h140v32H30z" fill="url(#ra2)"/><path d="M30 58h140V0H30z" fill="url(#ra2)"/></g>
<g fill="url(#ra3)"><path d="M62 55q38 9 76 0l3 9q-41 10-82 0zM45 160q55 12 110 0v9q-55 12-110 0zM48 195q52 12 104 0l-1 9q-51 12-102 0zM56 236h88l-5 12H61z"/><circle cx="100" cy="9" r="9"/><circle cx="100" cy="112" r="43"/></g><circle cx="100" cy="112" r="35" fill="#2a3a86"/>
<g fill="#1d8a5b"><path d="M52 160q12-13 24-2-12 11-24 2zM76 163q12-13 24-2-12 11-24 2zM100 163q12-11 24 2-12 9-24-2zM124 160q12-11 24 0-12 11-24 0z"/></g><g fill="#ffc928"><circle cx="64" cy="166" r="4"/><circle cx="88" cy="169" r="4"/><circle cx="112" cy="169" r="4"/><circle cx="136" cy="166" r="4"/></g></svg>`;
const SKJERM = f => `<svg class="skjerm" viewBox="0 0 200 118" aria-hidden="true"><path d="M8 82C8 34 48 4 100 4s92 30 92 78q-16-14-31 0-15-14-30 0-16-14-31 0-15-14-31 0-15-14-30 0-15-14-31 0z" fill="${f}" stroke="#ffffffaa" stroke-width="4" stroke-linejoin="round"/><path d="M69 82Q70 30 100 4q30 26 31 78-16-14-31 0-15-14-31 0z" fill="#fff6e4"/><path d="M10 84l76 32M69 84l24 32M131 84l-24 32M190 84l-76 32" stroke="#ffffffb0" stroke-width="2.500"/></svg>`;

export default {
  start(rot, S, hj) {
    const { tall, vibrer } = hj, fig = hj.figur(hj.jeg.fig), tidlinje = document.getElementById('tid'); if (tidlinje) tidlinje.style.display = 'none'; // tidslinja teller til en frist som ikke gjelder turen
    rot.innerHTML = `<div class="ra"><i class="stj"></i>
      <section class="p sats"><div class="rak">${RAKETT}<span class="vindu">${fig}</span></div><div class="velg"></div><p class="info"></p></section>
      <section class="p ned"><b class="tell3"></b><p>Hold deg fast!</p></section>
      <section class="p fly"><b class="x">×1,00</b><div class="plass"><button class="hopp"><span>HOPP AV!</span><small>og få</small><b></b></button></div><p class="info"></p></section>
      <section class="p av"><div class="svev">${SKJERM('#e8364c')}<span>${fig}</span></div><b class="fikk"></b><p class="info"></p><button class="kast"><span class="baller"><i></i><i></i><i></i></span><em>Kast snøball i motoren!</em></button></section>
      <section class="p slutt"><div class="hvem">${fig}</div><h2></h2><b class="fikk"></b><p class="info"></p></section></div>`;
    const q = s => rot.querySelector(s), ra = q('.ra'), hopp = q('.hopp'), kast = q('.kast'), x = q('.x'), sett = (el, t) => { if (el.innerHTML !== t) el.innerHTML = t; }; let m = null, f = '', t0 = Infinity, velger = null, valgt = null, hoppet = 0, kastet = 0, forSist = 0, sek = -1, sistRumle = 0, bilde = 0, ferdig = false;
    const vis = n => { if (f === n) return false; f = n; ra.dataset.f = n; return true; };
    const hopper = e => { e.preventDefault(); if (f !== 'fly' || hoppet || ms() < LAAST) return; hoppet = performance.now(); hopp.classList.add('trykt'); vibrer([70]); hj.send({ hopp: 1 }); }, kaster = e => { e.preventDefault(); const n = performance.now(); if (f !== 'av' || !m?.b || m.f !== 'fly' || n - kastet < 460) return; kastet = n; hj.send({ kast: 1 }); vibrer([20, 30, 45]); const b = document.createElement('i'); b.className = 'flyr'; b.style.setProperty('--r', (Math.random() - .5) * 90 + 'px'); kast.append(b); setTimeout(() => b.remove(), 700); };
    hopp.addEventListener('pointerdown', hopper); kast.addEventListener('pointerdown', kaster); hopp.addEventListener('click', e => e.detail === 0 && hopper(e)); kast.addEventListener('click', e => e.detail === 0 && kaster(e)); // mellomrom og Enter virker også
    const ms = () => m ? Math.max(0, Math.min(performance.now() - t0, m.u + 900)) : 0; // faller nettet ut, stopper tallet snart i stedet for å love for mye
    // Tallene regnes ut her, så de løper jevnt. Serveren bestemmer fortsatt hva hoppet ga.
    function tegn() {
      if (ferdig) return; bilde = requestAnimationFrame(tegn); if (f !== 'fly' || !m) return; const u = ms(), mg = ganger(u), v = (mg - 1) / (STJERNE - 1), n = performance.now(), ut = Math.round(m.s * Math.floor(mg * 100) / 1000) * 10;
      x.textContent = '×' + skriv(mg); q('.hopp b').textContent = tall(ut); const pl = hopp.parentNode, d = (Math.min(pl.clientWidth, pl.clientHeight) - 34) * (.76 + .24 * Math.min(1, v * 1.25)), r = hj.rolig ? 0 : .4 + v * 7;
      ra.style.setProperty('--v', v.toFixed(3)); ra.style.setProperty('--fa', farge(v * 1.15)); hopp.style.setProperty('--d', d.toFixed(0) + 'px'); hopp.style.transform = `translate(${(Math.sin(n * .071) * r).toFixed(1)}px,${(Math.sin(n * .093) * r).toFixed(1)}px)`; hopp.classList.toggle('laast', u < LAAST);
      if (!hoppet && n - sistRumle > 330) { sistRumle = n; const a = Math.round(8 + 38 * v), b = Math.round(100 - 66 * v); vibrer(Array.from({ length: 7 }, (_, i) => i % 2 ? b : a)); } // telefonen brummer som en motor
    }
    bilde = requestAnimationFrame(tegn);
    function slutt() { // etter smellet, ved stjernen, eller når alle har hoppet av
      const alene = m.f === 'tom', ventet = alene && m.u < 1750, smalt = m.f === 'smell' || (alene && m.til < STJERNE), ombord = m.s && (!m.m || (m.f === 'mal' && m.m >= STJERNE)), gevinst = m.ut - m.s, fikkPott = m.f === 'smell' && m.sist && m.pott > 0, vistPott = fikkPott && m.u > 2000; const ny = vis('slutt');
      ra.dataset.s = !m.s ? 'ute' : ombord ? m.f === 'smell' ? 'sot' : 'gull' : 'trygg';
      sett(q('.slutt h2'), !m.s ? 'Raketten gikk uten deg' : ombord ? m.f === 'smell' ? 'PANG!' : 'Julestjernen!' : ventet ? 'Alle er av!' : smalt ? 'PANG!' : 'Den kom helt fram!');
      sett(q('.slutt .fikk'), !m.s ? '' : ombord && m.f === 'smell' ? '−' + tall(m.s) : '+' + tall(gevinst + (vistPott ? m.pott : 0)));
      sett(q('.slutt .info'), !m.s ? 'Du er med på neste tur.' : ombord ? m.f === 'smell' ? `Det smalt på ×${skriv(m.til)}. Innsatsen røk!` : `${tall(m.s)} ble til ${tall(m.ut)}!` : vistPott ? `Du var sistemann og fikk ${tall(m.pott)} av dem som ble med ned!` : ventet ? 'Hvor langt kommer den?' : smalt ? `Det smalt på ×${skriv(m.til)}. Du kom deg av i tide!` : `Du hoppet av på ×${skriv(m.m)}.`);
      if (ny) { if (ombord && m.f === 'smell') vibrer([500, 80, 300, 80, 160]); else if (ombord) { vibrer([60, 40, 60, 40, 240]); hj.regn(40); } else vibrer(m.f === 'smell' ? [220] : [40]); }
      if (vistPott && !slutt.pott) { slutt.pott = 1; vibrer([40, 40, 40, 40, 160]); hj.regn(30); } if (alene && !ventet && !slutt.alene) { slutt.alene = 1; vibrer([200]); }
    }
    // Engangsmeldinga om at hoppet gikk bra, kommer for seg selv og før neste vanlige melding
    function ramme(ny) {
      if (ny.h) { if (ny.h.av && m && !m.m) { hj.regn(22); ramme({ ...m, m: ny.h.av, ut: ny.h.ut, b: 3, sist: 1, pott: 0, med: Math.max(1, m.med - 1) }); } return; } m = ny;
      if (m.f === 'sats') {
        vis('sats'); if (!velger) { velger = innsatsvelger(q('.velg'), m.v, hj, i => { hj.send({ sats: i }); valgt = i; ra.classList.add('klar'); }, { ord: 'Hvor mye tør du å sette på spill?' }); }
        if (m.i >= 0 && valgt === null) { valgt = m.i; velger.vis(valgt); ra.classList.add('klar'); } const s = Math.ceil(m.om / 1000), v = m.v[valgt ?? 0]; sett(q('.sats .info'), (valgt === null ? `Avgang om <b>${s}</b>. Velg en sjetong!` : `Du satser <b>${tall(v)}</b>. Avgang om <b>${s}</b>`) + (hj.jeg.poeng < v ? '<small>Går det galt, dekker Nissen det du mangler.</small>' : '')); if (s !== sek && s <= 3) vibrer(30); sek = s; return;
      }
      velger?.laas(); if (m.f === 'ned') { if (!m.s) return vis('slutt'), slutt(); vis('ned'); const s = 3 - Math.min(2, Math.floor(m.u / 1000)), el = q('.tell3'); if (el.textContent !== String(s)) { el.textContent = s; el.classList.remove('slag'); void el.offsetWidth; el.classList.add('slag'); vibrer([90 + (3 - s) * 60]); } return; }
      if (m.f !== 'fly') return slutt(); if (!m.s) return slutt();
      t0 = Math.min(t0, performance.now() - m.u); if (!m.m) { vis('fly'); if (hoppet && performance.now() - hoppet > 1500) { hoppet = 0; hopp.classList.remove('trykt'); } sett(q('.fly .info'), `Du satset <b>${tall(m.s)}</b>. ${m.med > 1 ? `${m.med} er fortsatt med` : 'Bare du er igjen!'}`); return; }
      if (vis('av')) { sett(q('.av .fikk'), '+' + tall(m.ut - m.s)); vibrer([30, 50, 30, 50, 140]); }
      sett(q('.av .info'), m.sist ? m.pott ? `<strong>Du er sistemann!</strong> Smeller det nå, får du <b>${tall(m.pott)}</b> ekstra.` : '<strong>Du er sistemann!</strong> Hold på plassen.' : `Du hoppet av på ×${skriv(m.m)}. ${m.med > 1 ? `${m.med} sitter` : 'Én sitter'} fortsatt på.`); q('.av .info').classList.toggle('gull', !!m.sist); if (forSist && !m.sist) vibrer([20, 40, 20]); forSist = m.sist;
      kast.querySelectorAll('.baller i').forEach((e, i) => e.classList.toggle('brukt', i >= m.b)); kast.disabled = !m.b; sett(q('.kast em'), m.b ? 'Kast snøball i motoren!' : 'Tomt for snøballer');
    }
    return {
      ramme,
      slutt() { ferdig = true; cancelAnimationFrame(bilde); if (tidlinje) tidlinje.style.display = ''; vibrer(0); },
    };
  },
  resultat(S, hj) {
    const f = S.fasit, [s, m, ut] = f.r?.[hj.meg] || [0, 0, 0], T = hj.tall; if (!s) return { tittel: 'Raketten gikk uten deg', under: 'Velg en sjetong neste gang, så blir du med.' };
    if (f.ned.includes(hj.meg)) return { tittel: ['PANG! Der røk den', 'Litt for modig!', 'Svidd nissebart'][S.q % 3], under: `Det smalt på ×${skriv(f.m)}.${f.sist ? ` ${hj.esc(hj.spiller(f.sist)?.navn || 'Sistemann')} fikk litt av innsatsen din.` : ''}` };
    const pott = f.sist === hj.meg && f.pott ? ` Du var sistemann og fikk ${T(f.pott)} ekstra!` : ''; return { tittel: m >= STJERNE ? 'Helt til Julestjernen!' : pott ? 'Sistemann tar potten!' : f.utfall === 'smell' && f.m - m < .4 ? 'På håret!' : 'Trygt ned!', under: `${T(s)} ble til ${T(ut)}.${pott || (m < STJERNE ? f.utfall === 'mal' ? ' Raketten nådde Julestjernen.' : ` Det smalt på ×${skriv(f.m)}.` : '')}` };
  },
};
