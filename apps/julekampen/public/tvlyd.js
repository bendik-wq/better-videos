// Lydregissøren på TV-en: hvilken musikk, hvilke fanfarer og hvilke replikker som hører til hvert øyeblikk i showet.
import { lyd, sang, tenk, musikk, stikk, stemme } from '/lyd.js';
// Musikken til leker som ikke sier det selv i tv.js. 'tenk' strammes til mot slutten av tida.
const MUSIKK = { quiz: 'tenk', sant: 'tenk', flertall: 'tenk', naermest: 'tenk', bloff: 'tenk', snoball: 'tenk', lykke: 'kasino', finale: 'finale', lys: 'fort', slede: 'fort', husk: false };

export function lagRegi(LEK, rest) {
  let talerTil = 0, sist = {}, nr = 0; const naa = () => performance.now() / 1000, sjanse = p => Math.random() < p;
  // En replikk kutter aldri en annen, med mindre den er viktig. Den samme typen sies ikke to ganger på rad i utide.
  const si = (id, { etter = 0, viktig = false, hvil = 0 } = {}) => { const t = naa(), n = id.replace(/-\d$/, ''); if (!viktig && t + etter < talerTil) return 0; if (hvil && t - (sist[n] ?? -1e9) < hvil) return 0; const s = stemme(id, { etter }); if (s) { talerTil = t + s; sist[n] = t; } return s; };
  function spill(navn) {
    if (navn !== 'tenk') tenk(false); if (navn !== 'fort' && navn !== 'lobby') sang(false);
    if (navn === 'tenk') tenk(rest); else if (navn === 'fort' || navn === 'lobby') sang(navn === 'fort' ? 'fort' : true); else musikk(navn || false, navn ? {} : { fade: .5 });
  }
  function fase(S, drama = '') {
    const { type } = S; nr++;
    switch (S.fase) {
      case 'lobby': return spill('lobby');
      case 'apning': spill(false); stikk('apning'); return si('velkommen-' + (1 + Math.floor(Math.random() * 3)), { etter: 5.2, viktig: true });
      case 'intro': { spill(false); stikk('runde'); const denne = nr, om = S.marsvin && !S.marsvin.slutt && S.marsvin.gikk < 2500 ? 5400 : 0; return om ? void setTimeout(() => denne === nr && si('lek-' + type, { viktig: true }), om) : si('lek-' + type, { etter: 1, viktig: true }); } // blir noen kidnappet, venter reglene til marsvinet er ute av bildet
      case 'vedd': spill('vedde'); return si('vedde', { etter: .7, viktig: true });
      case 'innsats': spill('vedde'); return si('finale-innsats', { etter: .5, viktig: true });
      case 'stem': return spill('tenk');
      case 'spor': spill(LEK[type] ? LEK[type].musikk ?? 'fort' : MUSIKK[type] ?? 'tenk'); if (S.gull) { stikk('gull'); si('gull', { etter: .5, viktig: true }); } else if (S.ran) { stikk('ran'); si('ran', { etter: .6, viktig: true }); } return;
      case 'stilling': spill('stilling'); if (drama === 'nyleder') { stikk('nyleder'); return si('nyleder', { etter: 1.1, viktig: true }); } if (S.runde === S.runder - 1) return si('siste', { etter: 1.2 }); if (drama === 'tett') return si('tett', { etter: 1.2, hvil: 90 }); return sjanse(.3) ? si('bakerst', { etter: 1.2, hvil: 200 }) : sjanse(.75) && si(['stilling', 'stilling-2', 'stilling-3'][nr % 3], { etter: .9, hvil: 60 });
      case 'slutt': spill('seier'); stikk('jackpot'); lyd.jubel?.(); si(sjanse(.5) ? 'vinner' : 'vinner-2', { etter: 2.4, viktig: true }); { const denne = nr; setTimeout(() => denne === nr && si('takk'), 14000); setTimeout(() => denne === nr && si('igjen'), 26000); } return;
      default: return spill(false);
    }
  }
  // Rett svar vises. Hvor mange som hadde rett, avgjør om salen jubler eller buer.
  function fasit(S) {
    if (S.gull) stikk('gull'); else { const rett = S.spillere.filter(p => p.pluss > 0).length, n = S.spillere.length; stikk(rett ? 'rett' : 'feil'); if (['quiz', 'sant', 'finale'].includes(S.type) || LEK[S.type]?.kunnskap) { if (!rett && n > 1) { lyd.oi?.(); si('ingen-rett', { etter: 1.3, hvil: 60 }); } else if (rett === n && n > 2) { lyd.applaus?.(2.5); si('alle-rett', { etter: 1.4, hvil: 90 }); } } }
  }
  // 'ti-sekunder' sies bare når det er lang tid på oppgaven, og ikke hver gang.
  const sekund = (s, S) => { if (s === 10 && S.fase === 'spor' && S.varighet >= 28000 && sjanse(.4)) si('ti-sekunder', { hvil: 80 }); };
  return { fase, fasit, sekund, si, spill };
}
