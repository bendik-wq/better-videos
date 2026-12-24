import { lagene, tone } from './lag.js';
const NEI = ['Null nisser!', 'Ikke én nisse!', 'Nissene rister på hodet', 'Null, niks, nada!'];
export default {
  start(rot, S, hj) {
    const lag = lagene(S), e = hj.esc; let meg = -1, fo = [], pa = 0, paT = 0, noe = '', bom = 0, forrige = {}, blits;
    rot.innerHTML = `<div class="hlag"><b class="hnavn"></b><span class="hpot"></span></div><div class="htid"><i></i></div><p class="hrop" hidden></p><h2 class="hsp"></h2>
      <form autocomplete="off"><input type="text" name="svar" maxlength="40" placeholder="Skriv et svar" aria-label="Skriv et svar" enterkeyhint="send" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false"><button>Send</button></form>
      <div class="hsvar" aria-live="polite"></div><p class="hhj"></p><div class="hfo">${'<button type="button"><span></span></button>'.repeat(4)}</div><button type="button" class="hhei">Hei på laget!</button><div class="hbrett">${'<i></i>'.repeat(6)}</div><div class="hteppe"></div>`;
    const q = s => rot.querySelector(s), inn = q('input'), kn = [...rot.querySelectorAll('.hfo button')], ut = q('.hsvar'), teppe = q('.hteppe'), navn = p => e(hj.spiller(p)?.navn || ''), L = i => lag[i] || lag[0];
    const pop = (el, k) => { el.classList.remove(k); void el.offsetWidth; el.classList.add(k); }, si = (t, k) => { ut.textContent = t; ut.className = 'hsvar ' + k; pop(ut, 'na'); };
    const glimt = (stor, liten, farge) => { blits?.remove(); blits = document.createElement('div'); blits.className = 'hblits'; blits.style.background = farge; blits.innerHTML = `<b>${e(stor)}</b><span>${e(liten)}</span>`; rot.append(blits); const b = blits; setTimeout(() => b.remove(), 1000); };
    q('form').onsubmit = ev => { ev.preventDefault(); const x = inn.value.trim(); inn.value = ''; if (x) { hj.send({ g: x }); hj.vibrer(15); si(x + ' …', 'venter'); } inn.focus({ preventScroll: true }); };
    q('form button').onpointerdown = ev => ev.preventDefault(); // tastaturet blir stående
    kn.forEach((b, i) => { b.onpointerdown = ev => { ev.preventDefault(); if (!fo[i] || pa || Date.now() < (b.ny || 0)) return; hj.send({ f: fo[i][0] }); hj.vibrer(25); pa = -2; paT = Date.now(); b.classList.add('trykt'); laas(); }; });
    const hei = ev => { ev.preventDefault(); hj.send({ hei: 1 }); hj.vibrer(30); pop(ev.currentTarget, 'hopp'); }; q('.hhei').onpointerdown = hei;
    const laas = () => q('.hfo').classList.toggle('laast', pa !== 0);
    // Alt som ikke er skriving ligger som et teppe over feltet, så tastaturet ikke lukker seg mellom spørsmålene
    const dekk = (nokkel, html) => { if (noe === nokkel) return; noe = nokkel; teppe.hidden = !html; rot.classList.toggle('dekket', !!html); teppe.innerHTML = html || ''; const b = teppe.querySelector('button'); if (b) b.onpointerdown = hei; };
    const folk = (l, maks = 8) => `<div class="hfolk">${l.p.map(p => hj.spiller(p)).filter(Boolean).slice(0, maks).map(p => `<span>${hj.figur(p.fig)}<small>${e(p.navn)}</small></span>`).join('')}${l.p.length > maks ? `<span><b>+${l.p.length - maks}</b></span>` : ''}</div>`;
    return {
      ramme(m) {
        rot.classList.toggle('tast', !!window.visualViewport && visualViewport.height < innerHeight - 120); // tastaturet er oppe
        const x = m.h; if (x) {
          if (x.g === 'rett') { hj.vibrer([60, 40, 60, 40, 220]); hj.regn(x.n > 20 ? 50 : 30); glimt(`${x.n} nisser!`, x.x, L(meg).farge); si(`${x.x}: ${x.v} poeng til laget`, 'rett'); }
          else if (x.g === 'tatt') { hj.vibrer(40); si('Den er alt funnet: ' + x.x, 'tatt'); } else if (x.g === 'feil') { hj.vibrer([25, 30, 60]); si(`${x.x}: ${NEI[bom++ % 4]}`, 'feil'); pop(rot.querySelector('form'), 'rist'); } return;
        }
        if (meg !== m.j) { meg = m.j; rot.style.setProperty('--lag', L(meg).farge); rot.style.setProperty('--lagm', tone(L(meg).farge, -.45)); const n = q('.hnavn'); n.textContent = L(meg).navn; n.style.fontSize = Math.max(14, Math.min(25, (lag.length > 2 ? 215 : 330) / n.textContent.length * innerWidth / 390)) + 'px'; rot.classList.toggle('mange', lag.length > 2); }
        const pot = lag.map(l => `<i style="--f:${l.farge}">${hj.tall(m.tot[l.i])}</i>`).join(''); if (forrige.pot !== pot) { forrige.pot = pot; q('.hpot').innerHTML = pot; }
        q('.htid i').style.width = Math.max(0, Math.min(100, m.u / Math.max(1, m.v) * 100)) + '%'; const tyv = m.f === 'tyv' && m.tyv === m.j, aktiv = m.f === 'svar' || tyv, mot = i => e(L(i).navn);
        if (forrige.s !== m.s) { forrige.s = m.s; q('.hsp').textContent = m.s; ut.textContent = ''; ut.className = 'hsvar'; inn.value = ''; if (m.s) hj.vibrer(50); }
        const rop = tyv ? `Stjel potten på ${hj.tall(m.pot[m.off])}! Hva mangler?` : ''; if (forrige.rop !== rop) { forrige.rop = rop; const r = q('.hrop'); r.hidden = !rop; r.textContent = rop; rot.classList.toggle('stjel', !!rop); if (rop) { hj.vibrer([200, 80, 200]); ut.textContent = ''; ut.className = 'hsvar'; } }
        m.pl.forEach((p, i) => { const b = q('.hbrett').children[i], h = p ? String(p[1]) : '?', f = p ? p[2] >= 0 ? L(p[2]).farge : '#77809f' : ''; if (b.dataset.h !== h + f) { b.dataset.h = h + f; b.textContent = h; b.style.setProperty('--f', f || '#0005'); b.classList.toggle('apen', !!p); if (p) pop(b, 'hopp'); } });
        // Forslagsknappene. En ny tekst er sperret et øyeblikk, så ingen trykker på noe de ikke har lest
        if (aktiv) {
          const nye = m.fo || []; if (pa !== -2 || Date.now() - paT > 350) { pa = m.pa; laas(); }
          kn.forEach((b, i) => { const f = nye[i]; if (f?.[0] === fo[i]?.[0]) return; if (pa !== -2) b.classList.remove('trykt'); if (f) { b.firstChild.textContent = f[1]; b.ny = Date.now() + 350; b.classList.remove('trykt'); pop(b, 'ny'); } }); fo = nye; const tom = !fo.length;
          rot.classList.toggle('tomt', tom); q('.hhj').textContent = tom ? 'De siste må dere skrive selv!' : m.pa < 0 ? 'Du har brukt sjansen, men kan fortsatt skrive' : m.pa > 0 ? `Nissehjelp om ${Math.ceil(m.pa / 1000)}` : tyv ? 'Nissehjelp: velg med omhu, du får ett trykk' : 'Nissehjelp: gir halv verdi'; if (m.pa < 0) q('.hfo').classList.add('laast');
        }
        if (m.f === 'lag') dekk('lag', `<h2>Du er på<b>${mot(m.j)}</b></h2>${folk(L(m.j))}<p>Mot ${lag.filter(l => l.i !== m.j).map(l => e(l.navn)).join(' og ')}. Finn svarene de fleste nissene ga!</p>`);
        else if (aktiv) dekk('');
        else if (m.f === 'tyv') dekk('hold' + m.q, m.off === m.j ? `<h2>Å nei!<b>${mot(m.tyv)}</b></h2><p>prøver å stjele potten deres på ${hj.tall(m.pot[m.off])}. Forstyrr dem!</p><button type="button" class="hbu">Bråk!</button>` : `<h2>Følg med!<b>${mot(m.tyv)}</b></h2><p>prøver å stjele fra ${mot(m.off)}.</p><button type="button" class="hbu">Bråk!</button>`);
        else if (m.f === 'ran') { if (noe !== 'ran' + m.q) hj.vibrer(m.tyv === m.j ? [60, 40, 60, 40, 300] : 400); dekk('ran' + m.q, m.tyv === m.j ? `<h2>Dere stjal<b>${hj.tall(m.stjal)} poeng!</b></h2><p>Hele potten er deres.</p>` : m.off === m.j ? `<h2>Au! Der røk<b>${hj.tall(m.stjal)} poeng</b></h2><p>${mot(m.tyv)} fant det siste svaret.</p>` : `<h2>${mot(m.tyv)} stjal<b>${hj.tall(m.stjal)} poeng!</b></h2>`); }
        else dekk(m.f + m.q, `<h2>Se på TV-en!</h2><div class="hstill">${lag.map(l => `<span style="--f:${l.farge}">${e(l.navn)}<b>${hj.tall(m.tot[l.i])}</b></span>`).join('')}</div><p>${m.mine[0] ? `Du har funnet ${m.mine[0]} svar så langt.` : 'Snart kommer et nytt spørsmål.'}</p>`);
      },
      slutt() { blits?.remove(); },
    };
  },
  resultat(S, hj) {
    const F = S.fasit, l = lagene(S), j = l.findIndex(x => x.p.includes(hj.meg)), n = F.funn[hj.meg] || 0, k = F.kupp.filter(x => x[0] === hj.meg).reduce((a, x) => a + x[1], 0), under = k ? `Du stjal ${hj.tall(k)} poeng til laget!` : n ? `Du fant ${n} svar selv.` : 'Neste gang finner du et svar selv!';
    return F.v < 0 ? { tittel: 'Uavgjort!', under } : F.v === j ? { tittel: 'Laget ditt vant!', under } : { tittel: `${hj.esc(l[F.v].navn)} vant`, under };
  },
};
