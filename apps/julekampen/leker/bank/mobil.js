// Mobilen: en gave å riste på, elleve gaver å peke på, en telefon som ringer, to svære knapper, og en kopp kakao til dem som har tatt pengene.
import { VERDIER, T, ROP, TIPP, lav } from './tall.js';
import { liten, stor, bank, telefon, kopp, kull } from './tegninger.js';

const RISTET = ['Klonk!', 'Rasle, rasle.', 'Noe der inne sa hysj.', 'Den veier som en katt.', 'Var det et pling?', 'Nå rullet noe rundt.', 'Det lukter pepperkake.', 'Kanskje det er sokker?', 'Noe der inne nøs.', 'Dunk, dunk.', 'Den er litt lunken.', 'Stille som en mus.'];
const RIST = [[-7, 3], [6, -4], [-4, 5], [5, 2]];
const plate = (hj, v, k = '') => `<span class="bkp ${lav(v) ? 'rod' : 'gul'} ${k}">${v < 0 ? '−500' : hj.tall(v)}${v < 0 ? `<i>${kull()}</i>` : ''}</span>`;

export default {
  start(rot, S, hj) {
    const TOM = S.spor?.lek?.tom ?? 0, art = nr => { const p = nr - 1 < TOM ? nr - 1 : nr; return (p + (p > 5 ? 2 : 0)) % 4; };
    rot.innerHTML = `<p class="bkh" aria-live="polite"></p><div class="bkv" aria-label="Verdiene som er igjen">${VERDIER.map(v => `<i class="${lav(v) ? 'rod' : 'gul'}" data-v="${v}">${v < 0 ? '−500' : hj.tall(v)}</i>`).join('')}</div>
      <div class="bks vent"><button class="bkgave" aria-label="Rist på gaven">${stor()}</button><div class="bkut" aria-hidden="true"></div><p class="bko"></p></div>
      <div class="bks velg"><div class="bkt"><i></i></div><div class="bkrute">${Array.from({ length: 11 }, (_, i) => `<button data-n="${i + 1}" aria-label="Gave nummer ${i + 1}">${liten(art(i + 1), i + 1)}</button>`).join('')}</div></div>
      <div class="bks ring"><div class="bktlf">${telefon()}</div><p class="bko">Ta den! Eller vent, du sitter jo her.</p></div>
      <div class="bks tilbud"><div class="bkt"><i></i></div><div class="bkby"><span class="bkbank">${bank()}</span><small>Banken byr deg</small><b>0</b><em></em></div><button class="ta" data-s="ta"><b>Ta pengene</b><small></small></button><div class="bkto"><button class="bli" data-s="bli"><b></b><small></small></button><button class="bytt" data-s="bytt"><b>Bytt</b><small></small></button></div></div>
      <div class="bks ute"><div class="bkkopp">${kopp()}</div><p class="bktok"><b></b><span></span></p><p class="bko"></p><div class="bktipp">${VERDIER.map(v => `<button class="${lav(v) ? 'rod' : 'gul'}" data-t="${v}">${v < 0 ? 'Kull' : hj.tall(v)}</button>`).join('')}</div><div class="bkrop">${ROP.map((r, i) => `<button data-r="${i}">${r}</button>`).join('')}</div></div>
      <div class="bks slutt"><div class="bksg"></div><div class="bksv" aria-live="assertive"></div><p class="bko"></p></div>`;
    const q = s => rot.querySelector(s), qa = s => [...rot.querySelectorAll(s)], h = q('.bkh'), sett = (e, t) => { if (e && e.innerHTML !== t) e.innerHTML = t; }, om = (e, k) => { if (!e) return; e.classList.remove(k); void e.offsetWidth; e.classList.add(k); }, navn = p => hj.esc(hj.spiller(p)?.navn || 'Noen');
    let m = null, modus = '', valgt = null, valgtN = null, sist = '', sagt = -1, sendt = 0, teller = 0, tall = 0, vistU = '', byU = 0, rister = 0, tippet = null, rok = null; // rok er tippet som nettopp røk

    q('.bkgave').addEventListener('pointerdown', e => { e.preventDefault(); if (Date.now() - rister < 90) return; rister = Date.now(); const [a, b] = RIST[teller++ % 4], g = q('.bkgave svg'); g.animate?.([{ transform: 'none' }, { transform: `rotate(${a}deg) translate(${b * 2}px,-10px) scale(1.05)` }, { transform: `rotate(${-a * .8}deg) translate(${-b * 2}px,3px)` }, { transform: `rotate(${a * .4}deg)` }, { transform: 'none' }], { duration: 300, easing: 'ease-out' }); hj.vibrer([14, 30, 14]); if (Date.now() - sendt > 270) { sendt = Date.now(); hj.send({ rist: 1 }); } if (teller % 3 === 1) { let n; do n = Math.floor(Math.random() * RISTET.length); while (n === sagt); sagt = n; sett(q('.vent .bko'), RISTET[n]); om(q('.vent .bko'), 'pop'); } });
    qa('.bkrute button').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); if (valgtN || b.classList.contains('borte') || !m?.din) return; valgtN = +b.dataset.n; hj.send({ n: valgtN }); hj.vibrer([30, 40, 60]); q('.bkrute').classList.add('ferdig'); b.classList.add('valgt'); sett(h, `Nummer ${valgtN}! Se på TV-en`); }));
    qa('.tilbud button').forEach(b => b.addEventListener('click', () => { if (m?.f !== 'tilbud') return; valgt = b.dataset.s; sendt = Date.now(); hj.send({ s: valgt }); hj.vibrer(valgt === 'ta' ? [40, 30, 40, 30, 80] : 60); om(b, 'pop'); merk(); }));
    qa('.bkrop button').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); if (Date.now() - sendt < 900) return; sendt = Date.now(); hj.send({ rop: +b.dataset.r }); hj.vibrer(25); om(b, 'pop'); qa('.bkrop button').forEach(x => x.classList.add('vent1')); setTimeout(() => qa('.bkrop button').forEach(x => x.classList.remove('vent1')), 900); }));

    // Fra benken kan man tippe hva som ligger i den store
    qa('.bktipp button').forEach(b => b.addEventListener('click', () => { const v = +b.dataset.t; if (tippet !== null || !m?.r.includes(v) || !kanTippe()) return; tippet = v; sendt = Date.now(); hj.send({ tipp: v }); hj.vibrer([30, 40, 80]); benken(); om(b, 'pop'); }));
    const kanTippe = () => !['rest', 'sluttrull', 'slutt'].includes(m.f);

    const merk = () => { qa('.tilbud button').forEach(b => { const p = b.dataset.s === valgt; b.classList.toggle('valgt', p); b.classList.toggle('ikke', !!valgt && !p); b.setAttribute('aria-pressed', p); }); if (m?.f === 'tilbud' && m.tok == null) sett(h, !valgt ? (m.b === 3 ? 'Siste sjanse. Hva gjør du?' : 'Hva gjør du?') : valgt === 'ta' ? 'Du tar pengene!' : valgt === 'bytt' ? 'Du bytter!' : m.b === 3 ? 'Du beholder den store!' : 'Du blir med videre!'); };
    // Beløpet teller opp eller ned til det nye tilbudet
    function tell(til) { const fra = tall, t0 = performance.now(), b = q('.bkby b'); tall = til; if (fra === til) { b.textContent = hj.tall(til); return; } const gå = n => { const e = Math.min(1, (n - t0) / 700), v = e >= 1 ? til : Math.round((fra + (til - fra) * (1 - (1 - e) ** 3)) / 10) * 10; if (tall !== til) return; b.textContent = hj.tall(v); e < 1 ? requestAnimationFrame(gå) : om(b, 'pop'); }; requestAnimationFrame(gå); }
    const bar = s => { const i = q(`.${s} .bkt i`), igjen = Math.max(0, m.din && s === 'velg' ? m.pig / T.velg : m.ig / m.D); i.style.transform = `scaleX(${Math.min(1, igjen)})`; i.parentElement.classList.toggle('hast', (s === 'velg' ? m.pig : m.ig) < 2600); };

    return { ramme(ny) {
      m = ny; const inne = m.tok == null && m.med, u = m.u;
      const din = m.din && m.valgt == null && !valgtN && (m.f === 'velg' || ((m.f === 'apnet' || m.f === 'svar') && u > 900)); if (!m.din) valgtN = null; if (m.f !== 'tilbud' && m.f !== 'svar') valgt = null; else if (m.sv && Date.now() - sendt > 900) valgt = m.sv;
      const M = m.f === 'slutt' || m.f === 'sluttrull' ? 'slutt' : !inne ? 'ute' : din || (valgtN && ['velg', 'apnet', 'svar'].includes(m.f)) ? 'velg' : m.f === 'ring' ? 'ring' : m.f === 'tilbud' ? 'tilbud' : 'vent';
      if (M !== modus) { modus = M; rot.dataset.m = M; qa('.bks').forEach(s => { s.hidden = !s.classList.contains(M); }); if (M === 'velg') hj.vibrer([90, 60, 90, 60, 160]); if (M === 'ring') hj.vibrer([300, 180, 300]); if (M === 'ute') hj.vibrer([40, 40, 40, 40, 120]); }
      rot.dataset.f = m.f; const ny2 = [m.f, m.b, m.a.length, M, m.p, m.valgt, inne].join(); const skifte = sist !== ny2; sist = ny2;
      const rest = new Set(m.r); qa('.bkv i').forEach(e => { e.classList.toggle('ut', !rest.has(+e.dataset.v)); });

      if (M === 'velg') { bar('velg'); if (skifte) { qa('.bkrute button').forEach(b => { const n = +b.dataset.n, ute = m.a.includes(n); b.classList.toggle('borte', ute); b.classList.toggle('valgt', n === (m.valgt || valgtN)); b.tabIndex = ute ? -1 : 0; }); q('.bkrute').classList.toggle('ferdig', !!(m.valgt || valgtN)); if (!valgtN) sett(h, m.valgt ? `Nissen valgte nummer ${m.valgt}` : 'Din tur! Hvilken skal åpnes?'); } }
      if (M === 'vent') {
        const x = m.f === 'apnet' && m.x, ut = q('.bkut'); if (skifte) {
          sett(h, m.f === 'velg' ? (m.din ? `Du valgte nummer ${m.valgt}!` : m.p ? `${navn(m.p)} velger en gave` : 'Nissen velger en gave') : m.f === 'rull' ? 'Nå åpnes den …' : x ? (x[1] < 0 ? 'Kullet er ute. Hurra!' : lav(x[1]) ? 'Så bra!' : x[1] === 3000 ? 'Å nei!' : 'Au!') : m.f === 'svar' ? 'Du er med videre!' : 'Hva ligger i den store?');
          if (x) { ut.innerHTML = plate(hj, x[1]) + '<small>er borte</small>'; ut.className = 'bkut paa ' + (lav(x[1]) ? 'bra' : 'au'); if (u < 900) hj.vibrer(lav(x[1]) ? [25, 40, 25, 40, 50] : x[1] === 3000 ? [400] : [180]); } else ut.className = 'bkut'; if (teller === 0) sett(q('.vent .bko'), 'Rist på den. Hører du noe?'); }
      }
      if (M === 'ring') sett(h, 'Banken ringer!');
      if (M === 'tilbud') {
        bar('tilbud'); if (skifte) { tell(m.tb); const d = m.tb - m.fb, e = q('.bkby em'); e.className = !m.fb ? '' : d > 0 ? 'opp' : d < 0 ? 'ned' : ''; e.textContent = !m.fb ? 'Første tilbud' : d > 0 ? `${hj.tall(d)} mer enn sist` : d < 0 ? `${hj.tall(-d)} mindre enn sist` : 'Like mye som sist'; sett(q('.ta small'), `${hj.tall(m.tb)} poeng er ditt`); const siste = m.b === 3; sett(q('.bli b'), siste ? 'Behold den store' : 'Bli med videre'); sett(q('.bli small'), siste ? 'Nå åpnes den!' : `${[3, 3, 2, 2][m.b + 1]} gaver til åpnes`); q('.bytt').hidden = !siste; sett(q('.bytt small'), `Ta nummer ${m.sm}`); q('.bkto').classList.toggle('to', siste); hj.vibrer(70); } merk(); if (!valgt && m.ig < 2600) { const s = Math.ceil(m.ig / 650); if (s !== byU) { byU = s; hj.vibrer(30); } }
      }
      if (M === 'ute') {
        const ti = m.ti?.[0] ?? null, lever = ti !== null && m.r.includes(ti); if (tippet !== null && !m.r.includes(tippet)) { rok = tippet; tippet = null; hj.vibrer([120, 60, 120]); }
        if (tippet === null && lever) tippet = ti; else if (tippet === null && ti !== null) rok = ti; benken();
      }
      if (M === 'slutt') slutten(skifte);
    }, slutt() {} };

    function benken() {
      const n = [m.f, m.b, m.a.length, m.tb, m.ant, tippet, m.ti?.[1]].join(); if (vistU === n) return; vistU = n; const t = m.tok, kan = kanTippe() && tippet === null, x = m.x?.[1], sum = m.r.length * TIPP; if (tippet !== null) rok = null;
      sett(h, m.ant ? `${m.ant === 1 ? 'Én er' : `${m.ant} er`} fortsatt med` : 'Alle er trygge'); sett(q('.bktok b'), hj.tall(t)); sett(q('.bktok span'), 'er ditt. Skål!');
      sett(q('.ute .bko'), tippet !== null ? `Du tipper ${tippet < 0 ? 'kull' : hj.tall(tippet)}. Stemmer det, får du <b>${hj.tall(m.ti?.[1] ?? sum)}</b> ekstra!` : !kanTippe() ? (x != null ? `${x < 0 ? 'Kullet' : hj.tall(x)} er borte.` : 'Snart åpnes den store!') : rok !== null ? `${rok < 0 ? 'Kullet' : hj.tall(rok)} røk! Tipp på nytt, riktig gir <b>${hj.tall(sum)}</b>.` : `Hva ligger i den store?<br>Riktig tipp gir <b>${hj.tall(sum)}</b> ekstra!`);
      const igjen = m.r.length, R = q('.bktipp'); R.style.setProperty('--k', igjen > 6 ? 5 : igjen > 4 ? 3 : igjen > 2 ? 4 : 2); R.classList.toggle('laast', !kan);
      qa('.bktipp button').forEach(b => { const v = +b.dataset.t; b.hidden = !m.r.includes(v); b.classList.toggle('valgt', v === tippet); b.disabled = !kan; b.setAttribute('aria-pressed', v === tippet); });
    }
    function slutten(skifte) {
      const ute = m.tok != null, g = q('.bksg'), v = q('.bksv'), t = q('.slutt .bko');
      if (m.f === 'sluttrull') { if (skifte) { sett(h, ute ? 'Hva lå i den store?' : m.by ? `Du har nummer ${m.sm}` : 'Den store er din!'); g.innerHTML = m.by ? liten(art(m.sm), m.sm) : stor(); g.className = 'bksg skjelver'; v.innerHTML = ''; sett(t, ute ? `Du tok ${hj.tall(m.tok)}.` : 'Nå åpnes den!'); hj.vibrer([60, 340, 60, 300, 70, 260, 70, 220, 80, 180, 80, 140, 90, 100, 90, 80, 90]); } return; }
      if (!m.s) return; const avs = rot.dataset.avs || '', klar = !m.by || m.u > 1600; if (!klar) { if (avs !== 'v') { rot.dataset.avs = 'v'; sett(h, `Det lå ${m.s[0] < 0 ? 'kull' : hj.tall(m.s[0])} i den store`); sett(t, 'Og i den lille …'); if (!g.innerHTML) g.innerHTML = liten(art(m.sm), m.sm); g.className = 'bksg skjelver'; } return; }
      if (avs === 'f') return; rot.dataset.avs = 'f'; const n = m.by ? m.s[1] : m.s[0], bra = ute ? m.tok >= n : n >= 500; g.innerHTML = m.by ? liten(art(m.sm), m.sm) : stor(false); g.className = 'bksg apen'; v.innerHTML = plate(hj, n, 'svaer'); om(v, 'pop');
      if (ute && m.ti?.[0] === n) { sett(h, 'Du tippet riktig!'); sett(t, `${hj.tall(m.tok)} fra banken, og ${hj.tall(m.ti[1])} for tippet!`); hj.vibrer([40, 40, 40, 40, 40, 40, 300]); hj.regn(40); return; }
      sett(h, ute ? (m.tok >= n ? 'Godt gjort!' : 'Au!') : n < 0 ? 'Kull!' : n >= 1800 ? 'JACKPOT!' : n >= 500 ? 'Det lønte seg!' : 'Tomt for flaks'); sett(t, ute ? `Du tok ${hj.tall(m.tok)}. I gaven lå det ${n < 0 ? 'kull' : hj.tall(n)}.` : n < 0 ? 'Banken ler så hatten hopper.' : n >= 500 ? `${hj.tall(n)} poeng til deg!` : 'Banken gnir seg i hendene.');
      hj.vibrer(bra ? [40, 40, 40, 40, 40, 40, 200] : [350]); if (bra) hj.regn(ute ? 14 : 30);
    }
  },
  resultat(S, hj) {
    const F = S.fasit, p = hj.meg, t = hj.tall, ute = F.ute[p], tipp = F.tipp?.[p], hva = F.stor < 0 ? 'kull' : t(F.stor), siste = F.bud?.at(-1);
    if (ute && tipp?.[0] === F.stor) return { tittel: 'Du tippet riktig!', under: `${t(ute[0])} fra banken, og ${t(tipp[1])} for tippet.` };
    if (ute) return ute[0] >= F.stor ? { tittel: `Du tok ${t(ute[0])}`, under: `Gaven hadde ${hva}. Godt gjort!` } : { tittel: `Du tok ${t(ute[0])}`, under: `Au. Det lå ${hva} i den.` };
    if (F.bytt.includes(p)) return F.liten > F.stor ? { tittel: 'Lurt bytte!', under: `Det lå ${t(F.liten)} i den lille og ${hva} i den store.` } : { tittel: F.liten < 0 ? 'Du byttet til deg kull!' : `Du fikk ${t(F.liten)}`, under: `Det lå ${hva} i den store. Au!` };
    return F.stor < 0 ? { tittel: 'Kull!', under: siste ? `Banken bød ${t(siste)}. Den ler ennå.` : 'Banken ler ennå.' } : F.stor >= 500 ? { tittel: `Du fikk ${t(F.stor)}!`, under: siste && F.stor > siste ? `Banken bød ${t(siste)}. Du var modigere!` : 'Det lønte seg å bli.' } : { tittel: `Bare ${t(F.stor)}`, under: siste ? `Banken bød ${t(siste)}. Neste gang!` : 'Neste gang!' };
  },
};
