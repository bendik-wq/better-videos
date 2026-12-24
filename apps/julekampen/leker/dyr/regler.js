// Oppgjøret i «Adopter et dyr». Rene funksjoner, så prøvene kan regne på dem. Alle poeng ligger i matskålene.
// Trekantet er: angrep slår tiss (dyret står på tre bein), tiss slår vakt (den sitter stille og blir våt), vakt slår angrep (den biter tilbake).
import { DYR, HUND, KATT, REV, PINNSVIN, SKUNK, ELG, GRIS, KANIN } from '../felles/dyr/dyr.js';
export const ANGRIP = 'a', TISS = 't', VAKT = 'v', RUNDER = 3;
export const PST = { angrep: .28, hund: .47, midt: 1.55, tiss: .19, skunk: 1.9, vaat: 1.9, bot: .24, gris: .15, innsjo: 1.6, unge: 75, tak: .72, siste: 1.5 };
const ti = n => Math.round(n / 10) * 10, sum = l => l.reduce((a, b) => a + b, 0);
// Hva skåla inneholder når leken starter: 500 fra kjøkkenet, og litt av det man allerede har, så lederen har mest å miste
export const skaal = poeng => { const inn = ti(Math.min(1500, Math.max(0, poeng) * .15)); return { inn, b: 500 + inn }; };

// b: { pid: poeng i skåla }, valg: { pid: { t, o } } (den som mangler, sover), dyr: { pid: d }, liv: { pid: 1 } (katter som har livet igjen), r: runde 0-2, orden: pid-ene i tilfeldig rekkefølge
// → { akter: [{ t, p, o, n, k, l? }], b, liv, flytt: [[fra, til, sum]], unger: [pid] }. n er det p får av o (negativt når p må betale).
export function oppgjor(b, valg, dyr, liv, r, orden) {
  const n = orden.length, G = r === RUNDER - 1 ? PST.siste : 1, S = { ...b }, L = { ...liv }, F = [], angrepet = new Set(), handler = p => valg[p]?.t || 's';
  const maalet = p => { const o = valg[p].o; return o !== p && orden.includes(o) ? o : orden.find(q => q !== p); }, del = (p, pst) => ti(Math.min(S[p], Math.max(60, S[p] * Math.min(.95, pst * G))));
  for (const p of orden) { // alt regnes av det som sto i skåla før runden
    const t = handler(p); if (t !== ANGRIP && t !== TISS) continue;
    if (t === TISS && dyr[p] === ELG && n > 2) { F.push({ t, p, o: null, k: 'innsjo', l: orden.filter(o => o !== p).map(o => dyr[o] === GRIS ? [o, -del(p, PST.gris * PST.innsjo / (n - 1))] : [o, del(o, PST.tiss * PST.innsjo * (handler(o) === VAKT || handler(o) === 's' ? 1.5 : 1) / Math.min(6, n - 1))]) }); continue; }
    const o = maalet(p); if (!o) continue; const h = handler(o); if (t === ANGRIP) angrepet.add(o);
    if (dyr[o] === KATT && L[o]) { delete L[o]; F.push({ t, p, o, n: 0, k: 'bom' }); continue; }
    if (t === ANGRIP) {
      if (h === VAKT && dyr[p] !== REV) { F.push({ t, p, o, n: -del(p, PST.bot), k: 'bitt' }); continue; }
      const midt = h === TISS || h === 's', x = (dyr[p] === HUND ? PST.hund : PST.angrep) * (midt ? PST.midt : 1) * (dyr[o] === PINNSVIN ? .5 : 1);
      F.push({ t, p, o, n: del(o, x), k: dyr[o] === PINNSVIN ? 'pigg' : h === VAKT ? 'snek' : h === 's' ? 'sover' : midt ? 'midt' : 'tok' });
    } else if (dyr[o] === GRIS) F.push({ t, p, o, n: -del(p, PST.gris), k: 'gris' });
    else F.push({ t, p, o, n: del(o, PST.tiss * (dyr[p] === SKUNK ? PST.skunk : 1) * (h === VAKT || h === 's' ? PST.vaat : 1)), k: h === VAKT ? 'blaut' : dyr[p] === SKUNK ? 'stank' : 'tiss' });
  }
  // Ingen kan miste mer enn taket i én runde: er det mange om skåla, deler de
  const tap = {}; for (const f of F) for (const [fra, s] of f.l ? f.l.map(([o, s]) => s < 0 ? [f.p, -s] : [o, s]) : [f.n < 0 ? [f.p, -f.n] : [f.o, f.n]]) tap[fra] = (tap[fra] || 0) + s;
  const krymp = (fra, s) => { const tak = ti(S[fra] * Math.min(.9, PST.tak * (G > 1 ? 1.15 : 1))); return tap[fra] > tak ? Math.floor(s * tak / tap[fra] / 10) * 10 : s; };
  const flytt = []; for (const f of F) { if (f.l) { f.l = f.l.map(([o, s]) => [o, s < 0 ? -krymp(f.p, -s) : krymp(o, s)]); f.n = sum(f.l.map(x => x[1])); for (const [o, s] of f.l) s && flytt.push(s < 0 ? [f.p, o, -s] : [o, f.p, s]); } else { f.n = f.n < 0 ? -krymp(f.p, -f.n) : krymp(f.o, f.n); if (f.n) flytt.push(f.n < 0 ? [f.p, f.o, -f.n] : [f.o, f.p, f.n]); } }
  // To som angriper hverandre, blir én slåsskamp: bare forskjellen flyttes
  const akter = []; for (const f of F) { if (f.brukt) continue; const m = f.t === ANGRIP && f.n > 0 && F.find(g => g !== f && !g.brukt && g.t === ANGRIP && g.n > 0 && g.p === f.o && g.o === f.p); if (m) { m.brukt = f.brukt = true; const a = f.n >= m.n ? f : m; akter.push({ t: 's', p: a.p, o: a.o, n: Math.abs(f.n - m.n), k: 'slaas' }); } else akter.push(f); }
  for (const [fra, til, s] of flytt) { S[fra] -= s; S[til] += s; }
  const unger = orden.filter(p => dyr[p] === KANIN && !angrepet.has(p)); for (const p of unger) S[p] += ti(PST.unge * (r + 2) / 2);
  if (unger.length) akter.push({ t: 'k', p: unger[0], o: null, k: 'unge', l: unger.map(p => [p, ti(PST.unge * (r + 2) / 2)]), n: 0 });
  return { akter, b: S, liv: L, flytt, unger };
}

// Regien: tissingen først, så angrepene med det største til slutt, og ungene helt sist. Blir det mange, går de minste samtidig.
export function regi(akter, maks = 7) {
  const vekt = a => Math.abs(a.n) + (a.k === 'innsjo' ? 400 : 0) + (a.k === 'bom' ? 60 : 0), tiss = akter.filter(a => a.t === TISS).sort((a, b) => vekt(a) - vekt(b)), slag = akter.filter(a => a.t === ANGRIP || a.t === 's').sort((a, b) => vekt(a) - vekt(b)), unger = akter.filter(a => a.t === 'k');
  let alle = [...tiss, ...slag]; const plan = [];
  if (alle.length > maks) { const store = new Set([...alle].sort((a, b) => vekt(b) - vekt(a)).slice(0, maks - 1)); plan.push({ t: 'x', k: 'kaos', p: null, o: null, n: 0, l: alle.filter(a => !store.has(a)), D: 3000 }); alle = alle.filter(a => store.has(a)); }
  const D = alle.length <= 3 ? 2900 : alle.length <= 5 ? 2600 : 2300; for (const a of alle) plan.push({ ...a, D: a.k === 'innsjo' ? 3300 : a.t === 's' ? D + 200 : D }); for (const a of unger) plan.push({ ...a, D: 1900 });
  if (!plan.length) plan.push({ t: 'z', k: 'stille', p: null, o: null, n: 0, D: 2200 }); let t = 0; for (const a of plan) { a.t0 = t; t += a.D; } return plan;
}
// Hva én akt gjør med skålene: [[pid, endring], …]
export const endringer = a => a.t === 'x' ? a.l.flatMap(endringer) : a.t === 'k' ? a.l : a.l ? a.l.flatMap(([o, s]) => [[o, -s], [a.p, s]]) : a.n ? [[a.p, a.n], [a.o, -a.n]] : [];
