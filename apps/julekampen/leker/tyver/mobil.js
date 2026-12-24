import { FARGER, FARGENAVN, TID, START, SLAG, PAUSE, BAER, fra, erGull } from './server.js';
const PAKKE = '<svg viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="16" width="30" height="21" rx="3.500" fill="var(--p)"/><rect x="3" y="11" width="34" height="8" rx="2.500" fill="var(--p)"/><path d="M17 11h6v26h-6zM20 11C14 11 9 8 11 4.500S19 5 20 11C21 5 27 1 29 4.500S26 11 20 11z" fill="var(--b)" stroke="#1c143055" stroke-width="1"/></svg>';
const SLEDE = '<svg viewBox="0 0 44 40" aria-hidden="true"><path d="M5 9c1 9 4 14 11 14h13c5 0 7-3 8-9l3-1c0 11-4 17-11 17H15C7 30 3 21 2 10z" fill="currentColor"/><path d="M4 36h31c5 0 7-3 6-7M13 30v6M29 30v6" fill="none" stroke="#ffc928" stroke-width="3" stroke-linecap="round"/></svg>';
const NEVE = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M13 33c0-5 4-7 8-6V17c0-6 8-6 9-1 1-5 9-4 9 1 2-4 9-3 9 2v2c4-2 8 0 8 5v12c0 10-7 18-18 18S13 48 13 38z" fill="#fff"/><path d="M30 17v10M39 18v10M48 21v8M21 27v8" stroke="#1c143044" stroke-width="2.500" stroke-linecap="round"/><path d="M3 14l8 5M2 27h8M8 3l7 9" stroke="#ffd24a" stroke-width="4" stroke-linecap="round"/></svg>';
const SNO = '<svg viewBox="0 0 80 96" aria-hidden="true"><circle cx="40" cy="70" r="24" fill="#fff"/><circle cx="40" cy="36" r="17" fill="#fff"/><path d="M24 20h32v4H24zM29 5h22v16H29z" fill="#2b2745"/><path d="M29 15h22v5H29z" fill="#e3203a"/><circle cx="34" cy="33" r="2.600" fill="#1c1430"/><circle cx="46" cy="33" r="2.600" fill="#1c1430"/><path d="M40 37l16 4-16 3z" fill="#ff7f1f"/><path d="M25 50c9 5 21 5 30 0l1 6c-10 5-22 5-32 0z" fill="#e3203a"/></svg>';
const KRONE = '<svg viewBox="0 0 44 34" aria-hidden="true"><path d="M4 30 1 8l11 8L22 2l10 14 11-8-3 22z" fill="#ffc928" stroke="#7a4a00" stroke-width="2" stroke-linejoin="round"/><circle cx="22" cy="22" r="3.500" fill="#e3203a"/></svg>';
const STJERNE = '<path d="M0-15 4.400-5 15-4 7 3.500 9.300 14 0 8.500-9.300 14-7 3.500-15-4-4.400-5z" fill="#ffd24a" stroke="#7a4a00" stroke-width="2" stroke-linejoin="round"/>';
const gavefarge = g => erGull(g) ? ['#ffc928', '#d8203a'] : fra(g) < 0 ? ['#dcae78', '#cf1f38'] : [FARGER[fra(g)], '#fff3dc'];
export default {
  start(rot, S, hj) {
    const h = S.spor.lek.hjem[hj.meg] ?? 0; rot.style.setProperty('--f', FARGER[h]); rot.classList.toggle('lys', [3, 6, 7, 8, 9].includes(h));
    rot.innerHTML = `<h2></h2><div class="flate"></div><div class="rad"><div class="hode"><span class="hylle">${'<i></i>'.repeat(BAER)}</span><small>på hodet</small></div><div class="heim">${SLEDE}<b>2</b><small>i sleden</small><i class="krone">${KRONE}</i></div><button class="takl" type="button" aria-label="Takle">${NEVE}<b>TAKLE</b><i class="lader"></i></button></div><div class="snovakt" hidden>${SNO}<b>STÅ STILLE!</b><small>Vakta lyser på deg. Lat som du er en snømann!</small></div>`;
    const q = x => rot.querySelector(x), t = q('h2'), flate = q('.flate'), knapp = q('.takl'), lader = q('.lader'), heimBoks = q('.heim'), heim = q('.heim b'), hylle = [...rot.querySelectorAll('.hylle i')], vakt = q('.snovakt'), vtekst = q('.snovakt b'); let til = 0, sett = '', kl = 0, sist = performance.now(), b = null, lys = 0, x = 0, y = 0, takt = 0, slag = 0, ro = 0, leder = false;
    hj.spak(flate, (a, c) => { x = a; y = c; hj.jevnt({ x, y }); });
    flate.insertAdjacentHTML('beforeend', `<div class="pil"><i>${SLEDE}</i><svg viewBox="0 0 60 44" aria-hidden="true"><path d="M30 2 57 41 30 32 3 41z" fill="var(--f)" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg></div><svg class="stjerner" viewBox="-90 -90 180 180" aria-hidden="true">${[0, 120, 240].map(a => `<g transform="rotate(${a}) translate(0 -66)">${STJERNE}</g>`).join('')}</svg>`); const pil = q('.pil'), ikon = pil.firstElementChild;
    const blink = (el, k) => { el.classList.remove(k); void el.offsetWidth; el.classList.add(k); }, si = (tekst, ms = 1200, kl_ = '') => { sett = tekst; til = performance.now() + ms; t.textContent = tekst; t.className = kl_; if (kl_) blink(t, kl_); };
    // Knappen svarer med en gang, serveren bestemmer om det ble treff
    knapp.onpointerdown = e => { e.preventDefault(); if (kl > performance.now() || ro) { hj.vibrer(15); return; } kl = performance.now() + PAUSE; hj.send({ takl: 1, x, y }); hj.vibrer(55); blink(knapp, 'slo'); };
    const tegn = () => { if (!rot.isConnected) return; takt = requestAnimationFrame(tegn); const u = Math.max(0, kl - performance.now()) / PAUSE; if (u !== slag) { slag = u; lader.style.transform = `scaleY(${u})`; knapp.classList.toggle('klar', !u); } }; takt = requestAnimationFrame(tegn);
    si(`Sleden din er ${FARGENAVN[h]}`, 2600);
    return { ramme(m) {
      if (m.h) { const e = m.h;
        if (e.t === 'tok') { const g = erGull(e.g); hj.vibrer(g ? [40, 30, 120] : fra(e.g) >= 0 ? [18, 24, 18] : 24); if (g) si('Du har gullgaven! Løp!', 2200, 'gull'); }
        if (e.t === 'la') { hj.vibrer(erGull(e.g) ? [60, 40, 60, 40, 200] : [30, 30, 50]); blink(heimBoks, 'hopp'); if (erGull(e.g)) { si('Gullgaven er din! +5', 2400, 'gull'); hj.regn(60); } else if (e.stj) si('Den er din nå!', 900); }
        if (e.t === 'stjeler') { hj.vibrer([120, 60, 120]); si(e.gull ? `${e.av} tar gullgaven din!` : `${e.av} stjeler fra deg!`, 1700, 'fare'); }
        if (e.t === 'taklet') { hj.vibrer([200, 60, 90]); blink(flate, 'sot'); si(e.n ? `${e.av} taklet deg!` : `${e.av} dyttet deg!`, 1500, 'fare'); }
        if (e.t === 'traff') { hj.vibrer(e.n ? [40, 30, 90] : 40); si(e.n ? 'Midt i blinken! Ta gavene!' : `Du dyttet ${e.hvem}`, 1300, e.n ? 'gull' : ''); }
        if (e.t === 'tatt') { hj.vibrer([300, 80, 300]); si('Tatt på fersken!', 2000, 'fare'); }
        if (e.t === 'reddet') si(`Vakta tok ${e.hvem}! Gavene er tilbake`, 2200);
        if (e.t === 'gull') { hj.vibrer([50, 40, 50, 40, 160]); si('Gullgaven teller som fem!', 2400, 'gull'); }
        if (e.t === 'tomt') { hj.vibrer([80, 40, 80]); si('Sekken er tom! Stjel!', 2200, 'fare'); }
        if (e.t === 'lys') hj.vibrer([90, 40, 90, 40, 90]);
        return;
      }
      if (m.b !== b) { b = m.b; hylle.forEach((el, i) => { const g = b[i] === undefined ? null : parseInt(b[i], 36), ny = g === null ? '' : b[i]; if (el.dataset.g === ny) return; el.dataset.g = ny; el.innerHTML = g === null ? '' : PAKKE; if (g !== null) { const [p, s] = gavefarge(g); el.style.setProperty('--p', p); el.style.setProperty('--b', s); blink(el, 'hopp'); } }); }
      const foerst = m.pl === 1 && m.v >= 4 && m.t > 7000 && m.t < SLAG; if (foerst !== leder) { leder = foerst; heimBoks.classList.toggle('leder', foerst); if (foerst) { hj.vibrer([25, 30, 25, 30, 70]); if (performance.now() > til || !t.className) si('Du har krona! Pass på!', 1700, 'gull'); } }
      heim.textContent = m.v; ro = m.f & 3; if (Math.abs(kl - performance.now() - m.kl) > 350) kl = performance.now() + m.kl; rot.classList.toggle('svimmel', !!ro); rot.classList.toggle('full', b.length === BAER); rot.classList.toggle('barer', !!b);
      pil.style.transform = `rotate(${m.r}deg)`; ikon.style.transform = `translateX(-50%) rotate(${-m.r}deg)`; pil.style.opacity = m.d < 2.4 ? 0 : b ? 1 : .4;
      const l = m.f & 24; if (l !== lys) { lys = l; vakt.hidden = !l; rot.classList.toggle('stille', !!(l & 16)); if (l) vtekst.textContent = l & 16 ? 'Bra! Helt stille …' : 'STÅ STILLE!'; }
      const igjen = Math.ceil((TID * 1000 - m.t) / 1000); rot.classList.toggle('slutt', m.t > SLAG); if (m.t > SLAG && igjen !== sist) { sist = igjen; hj.vibrer(20); }
      if (performance.now() > til) { const ny = m.t < START ? 'Gjør deg klar …' : m.f & 2 ? 'Du sitter fast i snøfonna!' : igjen <= 10 ? (b ? `Løp hjem! ${igjen}` : `${igjen} sekunder igjen!`) : b.length === BAER ? 'Fullt! Løp hjem!' : b ? 'Følg pila hjem, eller ta mer' : m.hg ? 'Løp til sekken og hent gaver!' : m.pl === 1 ? 'Du leder! Pass på sleden!' : 'Stjel fra en annen slede!'; if (ny !== sett || t.className) { t.textContent = sett = ny; t.className = igjen <= 10 && b ? 'fare' : ''; } }
    }, slutt() { cancelAnimationFrame(takt); } };
  },
  resultat(S, hj) { const f = S.fasit, i = f.eiere.findIndex(l => l.includes(hj.meg)), v = f.v[i] ?? 0, n = 1 + f.v.filter(x => x > v).length, s = f.stj[hj.meg] || 0, tyveri = s ? ` Du stjal ${s === 1 ? 'én gave' : s + ' gaver'} selv.` : ''; return n === 1 && v ? { tittel: 'Mestertyv!', under: `${v} i sleden da klokka slo tolv.${tyveri}` } : { under: `${v} i sleden, nummer ${n} av ${f.rekke.length}.${tyveri}` }; },
};
