// Mobilen: vent på karusellen, velg tema hvis du ligger sist, og svar på spørsmålet.
import { kvissResultat } from '../felles/mobil.js';
import { NAVN, IKON } from './navn.js';
import { tegn } from './tegninger.js';
export default {
  start(rot, S, hj) {
    let vist = '', valgt = null, bar;
    const ikon = (el, t) => { el.width = 360; el.height = 240; tegn(el.getContext('2d'), 360, 240, IKON[t]); }, navn = p => hj.esc(hj.spiller(p)?.navn || 'Noen'), si = (o, u, figur = '') => { rot.innerHTML = `<div class="melding">${figur}<b>${o}</b><p>${u}</p></div>`; };
    function vis(m) {
      const L = hj.S.spor.lek, meg = m.v === hj.meg;
      if (m.f === 'hjul') si('Karusellen snurrer!', meg ? 'Gjør deg klar. Du ligger sist, så du får velge tema.' : 'Den som ligger sist, får velge tema.', meg ? hj.figur(hj.jeg.fig) : '');
      if (m.f === 'velg' && meg) { hj.vibrer([60, 50, 60, 50, 140]); valgt = null; rot.innerHTML = `<div class="velger"><h2>Du bestemmer!</h2><p>Svarer du riktig, stjeler du poeng fra lederen.</p><div class="bar"><i></i></div>${L.tema.map((t, i) => `<button data-v="${i}"><canvas></canvas><span>${NAVN[t]}</span></button>`).join('')}</div>`; bar = rot.querySelector('.bar i'); rot.querySelectorAll('[data-v]').forEach((b, i) => { ikon(b.querySelector('canvas'), L.tema[i]); b.onclick = () => { if (valgt !== null) return; valgt = i; b.classList.add('valgt'); hj.vibrer(40); hj.send({ v: i }); }; }); }
      else if (m.f === 'velg') si(`${navn(m.v)} bestemmer`, 'Tre temaer å velge mellom. Heie på ditt?', hj.spiller(m.v) ? hj.figur(hj.spiller(m.v).fig) : '');
      if (m.f === 'vis') { const t = L.tema[m.ti ?? L.valgt]; si(NAVN[t] || 'Klar?', meg ? 'Nå gjelder det! Riktig svar stjeler fra lederen.' : 'Spørsmålet kommer nå.', '<canvas class="stor"></canvas>'); if (t) ikon(rot.querySelector('canvas'), t); }
      if (m.f === 'spor') {
        valgt = null; rot.innerHTML = `<div class="kv">${meg ? '<p class="sjanse">Riktig svar stjeler fra lederen!</p>' : ''}<p class="sporsmal">${hj.esc(L.tekst)}</p><div class="svar">${L.valg.map((v, i) => `<button data-s="${i}" style="--f:var(--v${i})">${hj.form(i)}<span>${hj.esc(v)}</span></button>`).join('')}</div><p class="kvord" aria-live="polite"></p></div>`;
        rot.querySelectorAll('[data-s]').forEach((b, i) => { b.onclick = () => { if (valgt !== null) return; laas(i); hj.vibrer(35); hj.send({ s: i }); }; });
      }
    }
    function laas(i) { valgt = i; rot.querySelectorAll('[data-s]').forEach((x, j) => { x.disabled = j !== i; x.classList.toggle('valgt', j === i); }); rot.querySelector('.kvord').textContent = 'Låst inn! Se på TV-en.'; }
    vis({ f: S.spor.lek.f === 'spor' && !S.spor.lek.valg ? 'hjul' : S.spor.lek.f, v: S.spor.lek.velger, ti: S.spor.lek.valgt }); vist = S.spor.lek.f + S.spor.lek.velger;
    return { ramme(m) {
      const L = hj.S.spor.lek, n = m.f + m.v; if (n !== vist && (m.f !== 'spor' || L.valg) && (m.f !== 'vis' || L.valgt !== null)) { vist = n; vis(m); }
      if (m.f === 'velg' && bar) bar.style.transform = `scaleX(${m.ig / 7000})`; if (m.f === 'spor' && vist === n && Number.isInteger(m.s) && valgt !== m.s) laas(m.s);
    } };
  },
  resultat(S, hj) {
    const F = S.fasit, r = F.flytt[0]; if (F.rett < 0 || !S.spor.lek.valg) return { under: 'Det ble ikke noe spørsmål.' }; const n = p => hj.spiller(p)?.navn || 'noen';
    if (r && r[1] === hj.meg) return { tittel: 'Kupp fra sisteplass!', under: `Du stjal ${hj.tall(r[2])} fra ${hj.esc(n(r[0]))}.` };
    if (r && r[0] === hj.meg) return { tittel: 'Du ble robbet!', under: `${hj.esc(n(r[1]))} stjal ${hj.tall(r[2])} poeng fra deg.${F.stemmer[F.rett].includes(hj.meg) ? ' Men du svarte riktig!' : ` Riktig svar: ${hj.esc(S.spor.lek.valg[F.rett])}`}` };
    return kvissResultat(S, hj);
  },
};
