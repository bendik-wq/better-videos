// Mobilen i Snøballduellen: tre svære knapper, snøballene dine og motstanderens, og et råd som passer akkurat nå.
// Blikket er på TV-en, så alt som skjer, kjennes også i hånda: treff, bom, krasj og snø midt i ansiktet.
import { VALG, KULL, tegning, tidel } from './regi.js';
import { LAD, KAST, DUKK, MAKS, KNAER, BYTTER, STORM } from './regler.js';
const STJ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.800l3.050 6.500 7.050.900-5.200 4.850 1.350 7L12 17.600l-6.250 3.450 1.350-7L1.900 9.200l7.050-.900z"/></svg>';
const KLATT = Array.from({ length: 11 }, (_, i) => { const a = i * 2.4, r = i ? 16 + i % 4 * 9 : 0; return [50 + Math.cos(a) * r * .8, 44 + Math.sin(a) * r, i ? 7 + i * 5 % 9 : 27]; }); // snøen som smeller mot skjermen
const SNO = `<svg class="snoklatt" viewBox="0 0 100 100" aria-hidden="true"><g fill="#c3d3f5">${KLATT.map(([x, y, r]) => `<circle cx="${x.toFixed(1)}" cy="${(y + 1.5).toFixed(1)}" r="${r}"/>`).join('')}</g><g fill="#f4f8ff">${KLATT.map(([x, y, r]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * .94).toFixed(1)}"/>`).join('')}</g></svg>`;

const PAUSE = {
  1: '<svg viewBox="0 0 200 200" aria-hidden="true"><g class="straler" fill="#ffd257" opacity=".45">' + Array.from({ length: 12 }, (_, i) => `<path d="M100 100L${(100 + Math.cos(i * .5236) * 100).toFixed(1)} ${(100 + Math.sin(i * .5236) * 100).toFixed(1)}L${(100 + Math.cos(i * .5236 + .2) * 100).toFixed(1)} ${(100 + Math.sin(i * .5236 + .2) * 100).toFixed(1)}z"/>`).join('') + '</g><circle cx="100" cy="102" r="62" fill="#b97800"/><circle cx="100" cy="98" r="60" fill="#ffc928"/><path d="M48 92a54 54 0 0 1 60-46c-28 2-46 18-52 46-1 6-8 6-8 0z" fill="#fff2c0"/><path d="M100 62l11 23.500 25.500 3.300-18.800 17.600 4.900 25.300L100 119.500l-22.600 12.200 4.900-25.300-18.800-17.600 25.500-3.300z" fill="#fff6dc" stroke="#d98c06" stroke-width="4" stroke-linejoin="round"/></svg>',
  2: '<svg viewBox="0 0 200 200" aria-hidden="true"><g stroke="#6b3d1f" stroke-width="7" stroke-linecap="round"><path d="M58 118L20 92M30 99l-4-16M142 118l38-26M170 99l4-16"/></g><circle cx="100" cy="142" r="52" fill="#b4c7f0"/><circle cx="98" cy="138" r="49" fill="#f4f8ff"/><circle cx="100" cy="74" r="35" fill="#b4c7f0"/><circle cx="98" cy="72" r="33" fill="#f4f8ff"/><path d="M69 47l64-7-8-36-46 5z" fill="#d3213a"/><path d="M63 45l72-8 1.500 10-72 8z" fill="#ffc93c"/><g fill="#171226"><circle cx="86" cy="68" r="5"/><circle cx="112" cy="66" r="5"/><circle cx="98" cy="122" r="5"/><circle cx="98" cy="142" r="5"/><circle cx="98" cy="162" r="5"/></g><path d="M98 74l34 10-33 5z" fill="#f07a1c"/><path d="M84 96q14-9 28-2" fill="none" stroke="#171226" stroke-width="4" stroke-linecap="round"/></svg>',
  3: '<svg viewBox="0 0 200 200" aria-hidden="true"><g stroke="#fff" stroke-width="8" stroke-linecap="round"><path d="M100 30v22M100 148v22M58 48l12 18M142 48l-12 18M58 152l12-18M142 152l-12-18"/></g><circle cx="58" cy="102" r="36" fill="#b4c7f0"/><circle cx="56" cy="99" r="34" fill="#f4f8ff"/><circle cx="142" cy="102" r="36" fill="#b4c7f0"/><circle cx="140" cy="99" r="34" fill="#f4f8ff"/></svg>' };

export default {
  start(rot, S, hj) {
    const side = k => `<div class="ds ${k}"><span class="fg"></span><b class="nv"></b><span class="st">${STJ}${STJ}</span><span class="ba"><i></i><i></i><i></i></span></div>`;
    rot.innerHTML = `<div class="dt">${side('meg')}<div class="ring"><b></b><small></small></div>${side('andre')}</div><p class="raad" aria-live="polite"></p>
<div class="valg">${[LAD, KAST, DUKK].map(v => `<button data-v="${v}" class="v${v}"><span class="tg">${tegning(v)}</span><span class="tx"><b></b><small></small></span><em aria-hidden="true">✓</em></button>`).join('')}</div>
<div class="mote" hidden><div class="mk"></div><div class="mp"></div><div class="mr"></div><button class="dob" hidden></button></div>
<button class="skyt" hidden><b></b><small></small></button>
<div class="heie" hidden><div class="hr"></div><div class="hb"></div><p class="ht"></p><div class="hk"></div></div>
<div class="tv" hidden><b>Se på TV-en!</b><span class="tg"></span></div><div class="over" aria-hidden="true"></div>`;
    const q = s => rot.querySelector(s), esc = hj.esc, navn = p => p === 0 ? KULL.navn : hj.spiller(p)?.navn || 'motstanderen', fig = p => hj.figur(p === 0 ? KULL.fig : hj.spiller(p)?.fig || 0), sett = (e, h) => { if (e.dataset.h !== h) { e.dataset.h = h; e.innerHTML = h; } }, tekst = (e, t) => { if (e.textContent !== t) e.textContent = t; };
    const dt = q('.dt'), raad = q('.raad'), valg = q('.valg'), mote = q('.mote'), skyt = q('.skyt'), heie = q('.heie'), tv = q('.tv'), over = q('.over'), ring = q('.ring'), knapper = [...valg.children], deler = { valg, mote, skyt, heie, tv };
    let m = null, valgt = 0, sendt = 0, omgang = -1, siste = 0, slutt = 0, total = 1, si = null, siTil = 0, ferdigTil = 0, skutt = 0, ur1 = 0, dodt = false, tikk = 0, gront = false;
    const na = () => performance.now(), vis = navn => { for (const [n, e] of Object.entries(deler)) e.hidden = n !== navn; };
    const melding = (t, k = '', ms = 1200) => { si = [t, k]; siTil = na() + ms; raadet(); };
    const effekt = (k, html = '') => { over.className = 'over'; over.innerHTML = html; void over.offsetWidth; over.className = `over paa ${k}`; };

    // Et råd som passer akkurat nå, så også den som aldri har spilt før, vet hva som er lurt.
    function raadet() {
      if (!m) return; const o = navn(m.mot), [jeg, de] = m.b || [0, 0]; let t = '', k = '';
      if (si && na() < siTil) [t, k] = si; else if (m.f === 'v' && !m.fe) {
        si = null; if (m.na) t = 'Se på TV-en!'; else if (jeg >= MAKS) [t, k] = ['Kjempeball klar! Den treffer alltid.', 'gull']; else if (de >= MAKS) [t, k] = [`${o} har en kjempeball!`, 'fare']; else if (m.n >= STORM && m.n < BYTTER) [t, k] = [m.n === BYTTER - 1 ? 'Siste kast! Flest treff vinner.' : 'Snøstorm: å lade gir to baller!', 'storm']; else if (!de) [t, k] = [`${o} er tom. Trygt å lade!`, 'trygt']; else if (!jeg) t = `Du er tom. ${o} har ${de}.`; else t = `${o} kan kaste. Eller lade …`;
      }
      tekst(raad, t); const kl = `raad ${k}`; if (raad.className !== kl) raad.className = kl;
    }
    function toppen() {
      const [meg, andre] = dt.querySelectorAll('.ds'), o = m.mot; sett(meg.querySelector('.fg'), hj.figur(hj.jeg.fig)); sett(andre.querySelector('.fg'), fig(o)); tekst(meg.querySelector('.nv'), 'Deg'); tekst(andre.querySelector('.nv'), navn(o));
      [meg, andre].forEach((e, j) => { [...e.querySelectorAll('.st svg')].forEach((s, i) => s.classList.toggle('paa', i < m.tr[j])); [...e.querySelectorAll('.ba i')].forEach((s, i) => s.classList.toggle('paa', i < m.b[j])); e.classList.toggle('full', m.b[j] >= MAKS && !m.fe); });
    }
    function knappene() {
      const [b] = m.b, storm = m.n >= STORM, laast = !m.aa, vs = laast ? siste : valgt, kjempe = b >= MAKS;
      for (const e of knapper) {
        const v = +e.dataset.v, kan = v === LAD || (v === KAST ? b > 0 : m.d < KNAER); tekst(e.querySelector('b'), v === KAST && kjempe ? 'Kjempekast!' : v === DUKK && !kan ? 'Kalde knær!' : VALG[v].navn);
        tekst(e.querySelector('small'), v === LAD ? (b >= MAKS ? 'Du har nok baller' : storm ? 'Lag to snøballer' : 'Lag en snøball') : v === KAST ? (!kan ? 'Du må lade først' : kjempe ? 'Treffer uansett' : 'Treffer den som lader') : kan ? (m.d ? 'Bare én gang til!' : 'Gjem deg bak borgen') : 'Du må opp nå');
        e.classList.toggle('nei', !kan); e.classList.toggle('kjempe', v === KAST && kjempe); e.classList.toggle('valgt', v === vs && kan); e.classList.toggle('svak', !!vs && v !== vs); e.classList.toggle('laast', laast); e.setAttribute('aria-pressed', v === vs); e.disabled = !kan;
      }
    }
    knapper.forEach(e => { e.onpointerdown = ev => { ev.preventDefault(); const v = +e.dataset.v; if (!m?.aa || e.disabled || valgt === v) return; valgt = v; sendt = na(); hj.send({ v }); hj.vibrer(v === KAST ? [18, 24, 34] : 26); knappene(); }; });
    skyt.onpointerdown = ev => { ev.preventDefault(); if (!m || m.tk < 2 || skutt || m.fe) return; skutt = 1; hj.send({ k: 1 }); hj.vibrer(gront ? [30, 20, 70] : 200); skyt.classList.add('trykt'); };
    q('.dob').onpointerdown = ev => { ev.preventDefault(); if (!m?.dk || m.dob[0]) return; m.dob = [1, m.dob[1]]; hj.send({ dob: 1 }); hj.vibrer([40, 30, 80]); motet(); };

    // Før duellen: hvem du møter, og hva dere spiller om. I runde to kan begge velge å doble.
    function motet() {
      const o = m.mot, on = esc(navn(o)), kan = m.r && o !== 0, d = q('.dob'), regel = q('.mr'); sett(q('.mk'), `<div>${hj.figur(hj.jeg.fig)}<b>Deg</b></div><i>mot</i><div>${fig(o)}<b>${on}</b></div>`);
      sett(q('.mp'), `<div class="pl"><small>Vinner du</small><b>+${hj.tall(m.sum)}</b></div><div class="mi ${o ? '' : 'null'}"><small>Taper du</small><b>${o && m.tap ? '−' + hj.tall(m.tap) : 0}</b></div>`); q('.mp').classList.toggle('x2', !!m.x); d.hidden = !kan; regel.hidden = !!kan;
      if (kan) { const [jeg, de] = m.dob, k = m.x ? 'dob begge' : jeg ? 'dob venter' : de && m.dk ? 'dob lokk' : m.dk ? 'dob' : 'dob for'; if (d.className !== k) d.className = k; sett(d, m.x ? '<b>Dobbel duell!</b><small>Vinneren får dobbelt opp</small>' : !m.dk ? '<b>Ikke doblet</b><small>Vanlig duell</small>' : jeg ? `<b>Du tør!</b><small>Venter på ${on} …</small>` : de ? `<b>Jeg tør også!</b><small>${on} vil doble</small>` : '<b>Jeg tør å doble!</b><small>Gjelder hvis begge trykker</small>'); }
      else sett(regel, m.r ? `<div class="kull"><q>Hø, hø!<br>Tør du meg?</q><span>Vinner du, betaler banken.<br>Du kan ikke tape noe!</span></div>` : [[LAD, 'Lad', 'gir en snøball'], [KAST, 'Kast', 'treffer den som lader'], [DUKK, 'Dukk', 'stopper ballen']].map(([v, a, b]) => `<p style="--f:${VALG[v].farge}">${tegning(v)}<span><b>${a}</b> ${b}</span></p>`).join(''));
    }
    function trekket() { // trekkduellen: hele flaten er én knapp
      const k = m.tt[0] > 0 || m.fe ? 'ferdig' : m.tt[0] < 0 ? 'tyv' : gront || m.tk === 3 ? 'gront' : m.tk === 2 ? 'vent' : 'klar', kl = `skyt ${k}${skutt ? ' trykt' : ''}`; if (skyt.className !== kl) skyt.className = kl;
      const [a, b] = { klar: ['Likt!', 'Den raskeste vinner. Trykk når det blir grønt.'], vent: ['Vent …', 'Ikke trykk ennå!'], gront: ['Kast!', 'Trykk!'], tyv: ['Tyvstart!', 'Du trykket før det ble grønt.'], ferdig: m.tt[0] > 0 ? [tidel(m.tt[0]), 'sekunder'] : ['Ferdig', ''] }[k]; tekst(skyt.children[0], a); tekst(skyt.children[1], b);
    }
    function heiingen() { // ferdig, men ikke ute: hei på en av de to som fortsatt holder på
      const f = m.fe, h = m.hd; sett(q('.hr'), f === 1 ? `<div class="res vant"><b>Du vant!</b><span>+${hj.tall(m.fikk)}</span></div>` : f === 2 ? `<div class="res tapte"><b>Du ble snømann!</b><span>${m.fikk ? '−' + hj.tall(-m.fikk) : 0}</span></div>` : f === 3 ? '<div class="res"><b>Uavgjort</b><span>0</span></div>' : '');
      const aapen = h && h[3] && h[2] < 0, mitt = h ? h[2] : -1; tekst(q('.ht'), !h ? (m.f === 's' ? (m.r ? 'Hvem ble mester?' : 'Snart møter du en ny!') : 'Se på TV-en!') : mitt >= 0 ? 'Trykk for å heie!' : aapen ? 'Hvem vinner? Riktig gir 100' : 'Nå avgjøres det!'); q('.ht').classList.toggle('alene', !h); const hb = q('.hb'); hb.hidden = !!h || !PAUSE[f]; if (!hb.hidden) sett(hb, PAUSE[f]);
      const hk = q('.hk'); hk.hidden = !h; if (!h) return; const n = JSON.stringify([h[0], h[1]]);
      if (hk.dataset.n !== n) {
        hk.dataset.n = n; hk.innerHTML = [0, 1].map(j => `<button data-j="${j}" class="${j ? 'gr' : 'ro'} ${navn(h[j]).length > 9 ? 'lang' : ''}"><span class="fg">${fig(h[j])}</span><b>${esc(navn(h[j]))}</b><span class="st">${STJ}${STJ}</span></button>`).join('');
        [...hk.children].forEach((b, j) => { b.onpointerdown = ev => { ev.preventDefault(); if (!m.hd) return; if (m.hd[2] < 0) { if (!m.hd[3]) return; m.hd[2] = j; hj.send({ hei: j }); hj.vibrer([30, 30, 50]); heiingen(); } else if (m.hd[2] === j) { hj.send({ hopp: 1 }); hj.vibrer(20); b.classList.remove('hopp'); void b.offsetWidth; b.classList.add('hopp'); } }; });
      }
      [...hk.children].forEach((b, j) => { b.classList.toggle('valgt', mitt === j); b.classList.toggle('svak', mitt >= 0 ? mitt !== j : !aapen); [...b.querySelectorAll('.st svg')].forEach((s, i) => s.classList.toggle('paa', i < h[4 + j])); });
    }
    function skjermen() {
      if (!m) return; const duell = m.mot !== -1 && !m.fe, nettopp = m.fe && na() < ferdigTil; dt.hidden = !(duell || nettopp) || m.f === 'i'; raad.hidden = dt.hidden || m.f === 't'; if (m.mot !== -1 && m.b) toppen();
      if (duell && m.f === 'i') { vis('mote'); motet(); } else if (duell && m.f === 'v' && m.na === 2) { vis('tv'); sett(tv.querySelector('.tg'), siste ? tegning(siste) : ''); } else if (duell && m.f === 'v') { vis('valg'); knappene(); } else if ((duell || nettopp) && m.f === 't') { vis('skyt'); trekket(); } else if (nettopp) vis('tv'); else { vis('heie'); heiingen(); }
      raadet();
    }
    const RES = { // hva du gjorde og hva som skjedde, sett fra deg: [tekst, farge, effekt, vibrasjon]
      1: (o, e) => [e.k & 1 ? 'Kjempetreff!' : `Treff! ${o} ladet`, 'gull', 'treff', [40, 30, 40, 30, 130]], 2: (o, e) => [e.k & 2 ? 'Kjempeball i ansiktet!' : `Truffet av ${o}!`, 'fare', 'snoen', 380],
      3: () => ['Krasj i lufta!', '', 'krasj', [50, 40, 50]], 4: o => [`Bom! ${o} dukket`, '', '', 60], 5: () => ['Borgen reddet deg!', 'trygt', 'reddet', [30, 40, 30]], 0: (o, e) => [e.de === LAD ? `${o} ladet` : e.de === DUKK ? `${o} dukket` : '', '', '', 16],
    };
    function hendelse(e) {
      if (e.t === 'res') { const [t, k, ef, v] = RES[e.ut](navn(m?.mot ?? 0), e); if (t) melding(t, k, e.ut ? 1300 : 900); if (ef) effekt(ef, ef === 'snoen' ? SNO : ef === 'treff' ? STJ : ''); hj.vibrer(v); }
      else if (e.t === 'slutt') { ferdigTil = na() + 2100; hj.vibrer(e.v === 1 ? [60, 40, 60, 40, 60, 40, 200] : e.v ? 80 : 500); if (e.v === 1) hj.regn(26); effekt(`slutt ${e.v === 1 ? 'vant' : e.v ? 'likt' : 'tapte'}`, `${e.v === 0 ? SNO : ''}<div><b>${e.v === 1 ? 'Du vant!' : e.v ? 'Uavgjort' : 'Snømann!'}</b><span>${e.v === 1 ? '+' + hj.tall(e.sum) : e.v || !e.sum ? '' : '−' + hj.tall(e.sum)}</span></div>`); clearTimeout(ur1); ur1 = setTimeout(() => { if (!dodt) skjermen(); }, 2150); }
      else if (e.t === 'kast') { gront = true; hj.vibrer(90); if (m) { m.tk = 3; skjermen(); } }
      else if (e.t === 'tyv') { hj.vibrer(300); if (m) { m.tt = [-1, m.tt?.[1] || 0]; skjermen(); } }
      else if (e.t === 'tor') hj.vibrer([40, 60, 40, 60, 90]);
      else if (e.t === 'heiet') { if (e.ok) { hj.regn(14); hj.vibrer([40, 30, 90]); effekt('liten vant', `<div><b>Du heiet riktig!</b><span>+${e.sum}</span></div>`); } else effekt('liten likt', '<div><b>Feil denne gangen</b></div>'); }
    }
    let sek = -1; (function ur() { // ringen tømmes jevnt, og de to siste sekundene kjennes for den som ikke har valgt
      if (dodt) return; requestAnimationFrame(ur); if (!m || dt.hidden) return; const ig = Math.max(0, slutt - na()), p = m.aa ? Math.min(1, ig / total) : 0, s = m.aa ? Math.ceil(ig / 1000) : 0; ring.style.setProperty('--p', p.toFixed(3)); if (s !== sek) { sek = s; ring.firstChild.textContent = s || ''; ring.classList.toggle('hast', s === 1 && !!m.aa); }
      const nr = m.aa ? m.n * 10 + (ig < 1050 ? 2 : ig < 1900 ? 1 : 0) : 0; if (nr % 10 && nr !== tikk) { tikk = nr; if (!valgt) hj.vibrer(12); }
    })();

    return {
      ramme(n) {
        if (n.h) { hendelse(n.h); if (Object.keys(n).length < 4) return; } const f0 = m; m = n; const nr = m.r * 100 + m.n;
        if (nr !== omgang) { siste = valgt || (m.na ? LAD : 0); omgang = nr; valgt = 0; } if (m.aa) { if (m.v && !valgt) valgt = m.v; else if (valgt && m.v !== valgt && na() - sendt > 500) { sendt = na(); hj.send({ v: valgt }); } slutt = na() + m.om; if (!f0?.aa || f0.n !== m.n) total = Math.max(m.om, 1200); }
        if (m.f !== 't') { skutt = 0; gront = false; } if (!f0 || f0.r !== m.r) { ferdigTil = 0; over.className = 'over'; if (f0) hj.vibrer([50, 50, 50]); } if (m.x && f0 && !f0.x) { hj.vibrer([60, 40, 60, 40, 160]); hj.regn(16); }
        tekst(ring.lastChild, m.f === 'v' ? `${Math.min(BYTTER, m.n + 1)} av ${BYTTER}` : ''); rot.classList.toggle('storm', m.f === 'v' && m.n >= STORM); skjermen();
      },
      slutt() { dodt = true; clearTimeout(ur1); },
    };
  },
  resultat(S, hj) {
    const r = S.fasit.rekke?.find(q => q[0] === hj.meg); if (!r) return { tittel: 'Snøballduellen er over', under: '' }; const [, sum, seire, stjal, heiet] = r;
    if (S.fasit.rekke[0][0] === hj.meg && sum > 0) return { tittel: 'Kveldens snøballmester!', under: seire === 2 ? 'To dueller, to seiere.' : 'Ingen tjente mer enn deg.' }; if (seire === 2) return { tittel: 'To av to!', under: `Du stjal ${hj.tall(stjal)} poeng.` };
    if (seire) return { tittel: sum > 0 ? 'Godt kastet!' : 'Én seier, ett tap', under: stjal ? `Du stjal ${hj.tall(stjal)} poeng.` : 'Du slo Kullnissen.' }; return { tittel: 'Du ble snømann!', under: heiet ? 'Men du heiet på riktig figur.' : 'Neste gang er det din tur til å treffe.' };
  },
};
