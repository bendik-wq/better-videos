// Julemarsvinet: kommer uventet inn mellom to leker og putter én spiller i sekken. Den som blir tatt, må rømme i et lite spill på mobilen (public/romning.js).
// Ren logikk på S. Klokka og terningen sendes inn, så reglene kan prøves i test/marsvin.mjs.
import { tell } from './tilnavn.js';
export const LENGER = 4500; // så mye lenger introen varer når noen blir tatt, så alle rekker å se det og lese reglene etterpå
export const FRIST = 38000, MINST = 9000; // tida man har på å rømme, og det korteste et ærlig løp kan vare
const BONUS = 150, GULROT = 20, FLEST = 5, TAP = 100, UTEN = ['kupp', 'premier', 'finale'];

// Kalles når en ny intro starter. Aldri i første runde, rett før slutten, der det skal veddes, eller med samme spiller to ganger på rad.
export function taNoen(S, paa, tilfeldig, naa) {
  S.marsvin = null; const post = S.plan[S.r], her = [...paa].filter(p => S.spillere[p]);
  if (S.r < 1 || UTEN.includes(post.type) || post.vedd || her.length < 2) return null;
  const siden = S.sidenMarsvin = (S.sidenMarsvin ?? 0) + 1; if (tilfeldig(4) >= siden) return null; // sjansen øker til det skjer: omtrent hver tredje lek
  const kan = her.filter(p => p !== S.marsvinSist), lodd = kan.flatMap(p => String(S.spillere[p].hem).startsWith('robot') ? [p] : [p, p, p, p]); // helst et menneske
  const pid = lodd[tilfeldig(lodd.length)]; S.sidenMarsvin = -1; S.marsvinSist = pid;
  return S.marsvin = { id: S.marsvinNr = (S.marsvinNr || 0) + 1, pid, start: naa, til: naa + FRIST };
}
// Mobilen melder hvordan det gikk. Den kan ikke være raskere enn løpet er langt, og gulrøttene har et tak.
export function rom(S, pid, m, naa) {
  const v = S.marsvin; if (!v || v.slutt || v.pid !== pid || !m) return false;
  const klar = m.klar === true && naa - v.start >= MINST; return avgjor(S, klar, klar && Number.isInteger(m.gull) ? Math.max(0, Math.min(FLEST, m.gull)) : 0);
}
export const forSent = S => S.marsvin && !S.marsvin.slutt ? avgjor(S, false, 0) : false; // tida eller runden er ute
function avgjor(S, klar, gull) {
  const v = S.marsvin, p = S.spillere[v.pid]; if (!p) { S.marsvin = null; return true; }
  v.slutt = klar ? 'fri' : 'tapt'; v.n = klar ? BONUS + GULROT * gull : -Math.min(TAP, p.poeng); p.poeng = Math.max(0, p.poeng + v.n); tell(S, v.pid, klar ? 'romt' : 'sekk'); return true;
}
// Det alle får se, og det bare den som er tatt får vite.
export const synlig = (S, naa) => { const v = S.marsvin; return v ? { id: v.id, pid: v.pid, gikk: naa - v.start, ...(v.slutt && { slutt: v.slutt, n: v.n }) } : undefined; };
