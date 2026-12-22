// Ingenting å velge her: klapp så figuren din hopper, og se om nissen har noe til deg.
import { KAT } from './kat.js';
import { TING } from './ting.js';
export default {
  start(rot, S, hj) {
    rot.innerHTML = `<div class="pr"><div class="pbilde">${TING.gave}</div><h2>Nissen har tre premier!</h2><p aria-live="polite">Følg med på TV-en.</p></div><button class="klapp">Klapp!<small>Figuren din hopper på TV-en</small></button>`;
    const q = s => rot.querySelector(s), navn = p => hj.esc(hj.spiller(p)?.navn || 'noen'); let sist = '', vant = false, kn = q('.klapp'), av = 0;
    kn.onclick = () => { hj.send({ klapp: 1 }); hj.vibrer(25); kn.classList.remove('dunk'); void kn.offsetWidth; kn.classList.add('dunk'); };
    const sett = (n, bilde, t, u, gull) => { if (sist === n) return false; sist = n; q('.pbilde').innerHTML = bilde; q('h2').innerHTML = t; q('.pr p').innerHTML = u; q('.pr').className = 'pr nytt' + (gull ? ' gull' : ''); void av; return true; };
    return { ramme(m) {
      if (!m) return; const mi = m.mi; if (mi && (m.f !== 'virvel' || vant)) { if (sett('min', TING[mi.k], `+${hj.tall(mi.s)} til deg!`, `<b>${KAT[mi.k].navn}</b><br>${KAT[mi.k].hvorfor(mi.v)}`, true) && !vant) { vant = true; hj.vibrer([80, 60, 80, 60, 220]); hj.regn(70); } return; }
      if (m.f === 'virvel') { if (sett('v' + m.i, TING.gave, `${KAT[m.k].navn} går til …`, `Premie ${m.i + 1} av 3`)) hj.vibrer(30); } else if (m.f === 'vis' && m.k) sett('a' + m.i, TING[m.k], m.p ? `${navn(m.p)} vant!` : 'Ingen vant!', KAT[m.k].navn); else if (m.f === 'slutt') sett('s', TING.gave, 'Det var alle tre!', 'Snart er det siste sjanse.');
    } };
  },
  resultat(S, hj) { const x = S.fasit.premier.find(p => p.p === hj.meg); return x ? { tittel: KAT[x.k].navn + '!', under: KAT[x.k].hvorfor(x.v) + '.' } : { tittel: 'Ingen premie', under: 'Nissen husker deg nok neste gang.' }; },
};
