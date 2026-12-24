// Mobilen: pek på noen, sats på at du har rett, tell pekerne som kommer mot deg, og ta igjen eller klem hvis du får krona.
import { IKON, ROSE } from './ikoner.js';
const og = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' og ' + l.at(-1);
const REAK = [['ler', 'Ha ha!', '#e0701a'], ['nei', 'Ikke jeg!', '#c4142f'], ['hurra', 'Hurra!', '#1d8a5b']];

export default {
  start(rot, S, hj) {
    document.querySelector('#tid')?.remove(); // vi viser vår egen tid, for linja i toppen teller med avsløringen
    const q = s => rot.querySelector(s), esc = hj.esc, navn = p => esc(hj.spiller(p)?.navn || 'Noen'), sek = m => Math.max(0, m.ig / m.tot), spm = `<h2 class="hspm"><i>Hvem av oss</i>${esc(hj.S.spor.lek.s)}</h2>`;
    let del = '', mine = null, sikker = 0, sist = -1, forrige = '', bedt = 0, sendt = 0;
    const andre = () => hj.S.spillere.filter(p => p.pid !== hj.meg && hj.S.spor.med.includes(p.pid));
    // --- Pek ---
    function pek() {
      const l = andre(), n = l.length, k = n <= 4 ? 2 : n <= 9 ? 3 : n <= 16 ? 4 : 5, jeg = hj.jeg || hj.spiller(hj.meg); if (n > 12) l.sort((a, b) => a.navn.localeCompare(b.navn, 'nb')); // lettere å finne fram når vi er mange
      rot.innerHTML = `${spm}<i class="htid"><b></b></i><div class="hnett k${k} ${n > 12 ? 'mange' : ''}">${l.map(p => `<button data-p="${esc(p.pid)}"><i class="peker">${IKON.vott}</i>${hj.figur(p.fig)}<b>${esc(p.navn)}</b></button>`).join('')}</div>
        <div class="hsats"><button class="meg" data-p="${esc(hj.meg)}"><i class="peker">${IKON.vott}</i>${hj.figur(jeg?.fig ?? 0)}<span><b>Meg selv</b><small>+1000 / −200</small></span></button><button class="sik" disabled><i class="sj">${IKON.mynt}</i><span><b>Skråsikker</b><small>+1000 / −300</small></span></button></div>`;
      rot.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { if (mine === b.dataset.p) return; mine = b.dataset.p; if (mine === hj.meg) sikker = 0; hj.vibrer([25, 30, 45]); hj.send({ pek: mine }); sendt = Date.now(); merk(); b.classList.remove('dytt'); void b.offsetWidth; b.classList.add('dytt'); });
      q('.sik').onclick = () => { sikker = sikker ? 0 : 1; hj.vibrer(sikker ? [40, 40, 90] : 20); hj.send({ sikker }); sendt = Date.now(); merk(); };
      merk();
    }
    function merk() { rot.querySelectorAll('[data-p]').forEach(b => { const v = b.dataset.p === mine; b.classList.toggle('valgt', v); b.setAttribute('aria-pressed', v); }); q('.hnett')?.classList.toggle('har', !!mine && mine !== hj.meg); const s = q('.sik'); if (s) { s.disabled = !mine || mine === hj.meg; s.classList.toggle('paa', !!sikker); s.setAttribute('aria-pressed', !!sikker); q('.sik b').textContent = sikker ? 'Skråsikker!' : 'Skråsikker'; } }
    // --- Avsløringen: så mange peker på deg ---
    function avsl() {
      rot.innerHTML = `${spm}<div class="hmeg"><i class="rose">${ROSE}</i><div class="votter"></div><b class="tall">0</b><span class="ord">peker på deg</span></div><p class="hdu"></p><div class="hreak">${REAK.map(([v, t, f]) => `<button data-v="${v}" style="--f:${f}">${t}</button>`).join('')}</div>`;
      rot.querySelectorAll('.hreak button').forEach(b => b.onpointerdown = e => { e.preventDefault(); hj.vibrer(30); hj.jevnt({ reak: b.dataset.v }); b.classList.remove('dytt'); void b.offsetWidth; b.classList.add('dytt'); });
    }
    function tell(m) {
      const n = m.meg; if (n === sist) return; const ny = n > sist && sist >= 0; sist = n; q('.tall').textContent = n; q('.ord').textContent = n === 1 ? 'peker på deg' : n ? 'peker på deg!' : 'peker på deg så langt'; const v = q('.votter'); v.innerHTML = Array.from({ length: Math.min(n, 12) }, (_, i) => `<i style="--a:${-90 + (i - (Math.min(n, 12) - 1) / 2) * (n > 8 ? 26 : 34)}deg"${i === n - 1 && ny ? ' class="ny"' : ''}>${IKON.vott}</i>`).join('');
      if (ny) { hj.vibrer(Array.from({ length: Math.min(4, n) * 2 - 1 }, (_, i) => i % 2 ? 40 : 60)); const h = q('.hmeg'); h.classList.remove('dytt'); void h.offsetWidth; h.classList.add('dytt'); }
    }
    // --- Krona og siste ord ---
    function krona(m) {
      const jeg = m.topp.includes(hj.meg), n = og(m.topp.map(navn)); hj.vibrer(jeg ? [90, 50, 90, 50, 320] : m.rett === 1 ? [60, 40, 120] : 50);
      rot.innerHTML = jeg ? `<div class="hkrone jeg"><i class="straler"></i><i class="kr">${IKON.krone}</i>${hj.figur((hj.jeg || hj.spiller(hj.meg)).fig)}</div><h2 class="hstor">Krona er din!</h2><p class="hdu">${esc(m.pris || '')}</p>` : `<div class="hkrone"><i class="kr">${IKON.krone}</i>${hj.figur(hj.spiller(m.topp[0])?.fig ?? 0)}</div><h2 class="hstor">${n}</h2><p class="hdu">${esc(m.pris || '')}</p><div class="hsvar ${m.rett === 1 ? 'ja' : m.p ? 'nei' : ''}">${!m.p ? 'Du rakk ikke å peke' : m.rett === 1 ? m.s ? 'Skråsikker, og helt rett!' : 'Du pekte rett!' : m.p === hj.meg ? 'Det var visst ikke deg' : m.rett === 2 ? 'Nesten! Nest flest pekere' : m.s ? 'Skråsikker, og helt feil!' : `Du pekte på ${navn(m.p)}`}</div>`;
    }
    function hevn(m) {
      hj.vibrer([60, 60, 60, 60, 160]); const l = m.hos.map(p => hj.spiller(p)).filter(Boolean), k = l.length <= 4 ? 2 : l.length <= 9 ? 3 : 4;
      rot.innerHTML = `<h2 class="hspm"><i>Du får siste ord</i>${l.length === 1 ? 'Denne pekte på deg' : `Disse ${l.length} pekte på deg`}</h2><i class="htid"><b></b></i><div class="hnett ran k${k} ${l.length > 9 ? 'mange' : ''}">${l.map(p => `<button data-h="${esc(p.pid)}">${hj.figur(p.fig)}<b>${esc(p.navn)}</b><small>Ta 200</small></button>`).join('')}</div><button class="hklem" data-h="klem">${IKON.hjerte}<span><b>${l.length === 1 ? 'Gi en klem' : 'Klem alle'}</b><small>+100 til deg, +50 til ${l.length === 1 ? navn(l[0].pid) : 'hver av dem'}</small></span></button>`;
      rot.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { if (sendt === 'hevn') return; sendt = 'hevn'; const v = b.dataset.h; hj.vibrer(v === 'klem' ? [40, 60, 40, 60, 40] : [30, 30, 200]); hj.send({ hevn: v }); rot.querySelectorAll('[data-h]').forEach(x => x.classList.toggle('valgt', x === b)); rot.classList.add('laast'); });
    }
    function naade(m) {
      const p = m.topp.includes(m.p) && m.p !== hj.meg ? m.p : null, t = p || m.topp[0]; hj.vibrer(p ? [40, 60, 40] : 30);
      rot.innerHTML = `<div class="hkrone"><i class="kr">${IKON.krone}</i>${hj.figur(hj.spiller(t)?.fig ?? 0)}</div><h2 class="hstor liten">${p ? `Du pekte på ${navn(t)} …` : `${og(m.topp.map(navn))} får siste ord`}</h2><i class="htid"><b></b></i>${p ? `<p class="hdu">Mister du 200 poeng, eller får du en klem?</p><button class="hbe"><b>Be om nåde!</b><small>Trykk så mye du orker</small></button>` : `<p class="hdu">Blir det ran eller klem?</p><div class="hreak">${REAK.map(([v, x, f]) => `<button data-v="${v}" style="--f:${f}">${x}</button>`).join('')}</div>`}`;
      const b = q('.hbe'); if (b) b.onpointerdown = e => { e.preventDefault(); bedt++; hj.vibrer(25); hj.jevnt({ be: 1 }); b.style.setProperty('--r', `${(bedt % 2 ? 1 : -1) * (2 + Math.random() * 3)}deg`); b.classList.remove('dytt'); void b.offsetWidth; b.classList.add('dytt'); q('.hbe b').textContent = ['Be om nåde!', 'Vær så snill!', 'Vær så SNILL!', 'Jeg er så lei meg!', 'Tenk på jula!'][Math.min(4, Math.floor(bedt / 4))]; };
      rot.querySelectorAll('.hreak button').forEach(b => b.onpointerdown = e => { e.preventDefault(); hj.vibrer(30); hj.jevnt({ reak: b.dataset.v }); });
    }
    function dom(m) { // hva den med krona bestemte seg for
      const e = Object.entries(m.valg), jeg = m.valg[hj.meg], mot = e.find(([, v]) => v === hj.meg), klem = e.find(([p, v]) => v === 'klem' && p === m.p && p !== hj.meg), [p, v] = e.at(-1); let ikon = v === 'klem' ? 'hjerte' : 'mynt', tittel, under, k = '';
      if (mot) { tittel = 'Au!'; under = `${navn(mot[0])} tok 200 poeng fra deg`; ikon = 'mynt'; k = 'au'; hj.vibrer([200, 60, 300]); } else if (jeg) { tittel = jeg === 'klem' ? 'Så snilt!' : 'Hevnen er søt!'; under = jeg === 'klem' ? 'Alle som pekte på deg, fikk en klem' : `Du tok 200 poeng fra ${navn(jeg)}`; ikon = jeg === 'klem' ? 'hjerte' : 'mynt'; k = 'bra'; hj.vibrer([60, 40, 60, 40, 160]); }
      else if (klem) { tittel = 'Du fikk en klem!'; under = `50 poeng fra ${navn(klem[0])}`; ikon = 'hjerte'; k = 'bra'; hj.vibrer([40, 60, 40, 60, 40]); } else { tittel = v === 'klem' ? 'Klem til alle!' : 'Puh!'; under = v === 'klem' ? `${navn(p)} er i godt humør` : `${navn(p)} tok 200 fra ${navn(v)}`; hj.vibrer(40); }
      rot.innerHTML = `<div class="hdom ${k}"><i>${IKON[ikon]}</i><h2 class="hstor">${tittel}</h2><p class="hdu">${under}</p></div>`;
    }
    return { ramme(m) {
      if (del === '' && m.p !== undefined) { mine = m.p; sikker = m.s; }
      const ny = m.f === 'pek' ? 'pek' : m.f === 'avsl' ? (m.topp?.length ? 'krone' : 'avsl') : Object.keys(m.valg).length && (m.valg[hj.meg] || !m.topp.includes(hj.meg)) ? 'dom' + (m.topp.every(p => m.valg[p]) ? '' : Object.keys(m.valg).length) : m.hos?.length ? 'hevn' : 'naade';
      if (ny !== del) { const f = del; del = ny; sist = f ? 0 : -1; rot.classList.remove('laast'); sendt = 0; if (ny === 'pek') pek(); else if (ny === 'avsl') { avsl(); hj.vibrer(80); sist = f ? -1 : -1; } else if (ny === 'krone') krona(m); else if (ny === 'hevn') hevn(m); else if (ny === 'naade') naade(m); else dom(m); }
      if (ny === 'pek' && Date.now() - sendt > 1500 && (mine !== m.p || sikker !== m.s) && m.p) { mine = m.p; sikker = m.s; merk(); } // serveren har fasiten
      if (ny === 'avsl') { tell(m); const d = m.p === null ? 'Du rakk ikke å peke denne gangen' : m.p === hj.meg ? 'Du peker på deg selv' : `Du peker på ${navn(m.p)}${m.s ? ', og er skråsikker!' : ''}`; if (d !== forrige) { forrige = d; q('.hdu').innerHTML = d; } }
      const b = q('.htid b'); if (b) { b.style.transform = `scaleX(${sek(m)})`; b.parentElement.classList.toggle('snart', m.ig < 5000); }
    } };
  },
  resultat(S, hj) {
    const F = S.fasit, p = hj.meg, til = F.pek[p], rett = F.topp.includes(til), sikker = F.sikre.includes(p), krone = F.topp.includes(p), n = og(F.topp.map(x => hj.spiller(x)?.navn || 'noen')), ran = Object.entries(F.hevn).find(([, v]) => v === p), klem = til && til !== p && F.hevn[til] === 'klem', e = ran ? ` ${hj.spiller(ran[0])?.navn || 'Den med krona'} tok 200 fra deg.` : klem ? ' Og så fikk du en klem.' : '';
    if (!F.topp.length) return { tittel: 'Ingen pekte!', under: 'Nissen beholder krona.' };
    if (krone && til === p) return { tittel: 'Du kjenner deg selv!', under: `${F.pris}. Og det visste du.` };
    if (krone) return { tittel: 'Du fikk krona!', under: `${F.pris}. ${F.tell[p]} pekte på deg.` };
    if (!til) return { tittel: 'Du glemte å peke!', under: `Krona gikk til ${n}.` };
    if (til === p) return { tittel: 'Det var ikke deg!', under: `Krona gikk til ${n}.` };
    if (rett) return { tittel: sikker ? 'Skråsikker og rett!' : 'Midt i blinken!', under: `Krona gikk til ${n}.${e}` };
    if (sikker) return { tittel: 'Skråsikker, og helt feil', under: `Krona gikk til ${n}.` };
    return { tittel: F.nest.includes(til) ? 'Nesten!' : 'Du går din egen vei', under: `Krona gikk til ${n}.` };
  },
};
