// Lag: hele kvelden kan spilles på to til fire lag. Poengene hører fortsatt til spillerne. Laget får snittet av sine egne, så lagene kan være ulikt store.
// Mellom to leker kan et lag stemme ut en av sine egne. Den som ryker, får sluttpakke og blir med det minste av de andre lagene.
import { hendelse } from './triks.js';
import { tell } from './tilnavn.js';
export const LAG = [{ navn: 'Ribbelaget', farge: '#ff4d5e' }, { navn: 'Pinnekjøttlaget', farge: '#ffc23a' }, { navn: 'Lutefisklaget', farge: '#4db1ff' }, { navn: 'Kalkunlaget', farge: '#3ddc84' }];
export const paaLag = (S, l) => Object.keys(S.spillere).filter(p => S.spillere[p].lag === l);
export const lagpoeng = (S, l) => { const m = paaLag(S, l); return m.length ? Math.round(m.reduce((s, p) => s + S.spillere[p].poeng, 0) / m.length / 10) * 10 : 0; };
const numre = S => Array.from({ length: S.lagN || 0 }, (_, i) => i);
const minste = (S, uten = -1) => numre(S).filter(l => l !== uten).sort((a, b) => paaLag(S, a).length - paaLag(S, b).length || lagpoeng(S, a) - lagpoeng(S, b))[0];

// n: 0 er hver for seg, ellers 2, 3 eller 4 lag. Alle fordeles jevnt på nytt.
export function settAntall(S, n) {
  if (![0, 2, 3, 4].includes(n)) return false; S.lagN = n; const alle = Object.values(S.spillere); alle.forEach((p, i) => { if (n) p.lag = i % n; else delete p.lag; }); return true;
}
export function nyttMedlem(S, pid) { if (S.lagN) S.spillere[pid].lag = minste(S); }
export function velgLag(S, pid, l) { const p = S.spillere[pid]; if (!p || !S.lagN || !Number.isInteger(l) || l < 0 || l >= S.lagN || p.lag === l) return false; p.lag = l; return true; }
// Før start: ingen lag er tomme. Er det færre spillere enn lag, blir det færre lag.
export function klargjor(S) {
  if (!S.lagN) return; const alle = Object.keys(S.spillere); if (alle.length < 2) return void settAntall(S, 0); if (alle.length < S.lagN) S.lagN = Math.max(2, alle.length);
  for (const p of alle) if (!(S.spillere[p].lag < S.lagN)) S.spillere[p].lag = minste(S);
  for (const l of numre(S)) if (!paaLag(S, l).length) { const storst = numre(S).sort((a, b) => paaLag(S, b).length - paaLag(S, a).length)[0]; S.spillere[paaLag(S, storst).at(-1)].lag = l; }
}

// --- Stemme ut en av sine egne ---
export const nyPause = S => { S.utstem = {}; S.utkast = []; };
export const trengs = (S, l) => Math.floor((paaLag(S, l).length - 1) / 2) + 1; // flertallet av de andre på laget
export const kanStemme = (S, pid) => { const l = S.spillere[pid]?.lag; return !!S.lagN && ['stilling', 'intro'].includes(S.fase) && S.r + (S.fase === 'stilling') > 0 && l >= 0 && paaLag(S, l).length > 1 && !(S.utkast || []).includes(l); };
const stemmer = (S, paa) => Object.entries(S.utstem || {}).filter(([av, p]) => p === paa && S.spillere[av]?.lag === S.spillere[paa]?.lag).length;
export function stem(S, pid, paa) {
  if (!kanStemme(S, pid)) return null; if (paa === null) { if (!S.utstem?.[pid]) return null; delete S.utstem[pid]; return { endret: true }; }
  const v = S.spillere[paa]; if (!v || paa === pid || v.lag !== S.spillere[pid].lag || S.utstem?.[pid] === paa) return null; (S.utstem ||= {})[pid] = paa;
  const l = v.lag; if (stemmer(S, paa) < trengs(S, l)) return { endret: true };
  const d = {}, til = minste(S, l); for (const p of paaLag(S, l)) if (p !== paa) { const n = Math.min(200, Math.floor(S.spillere[p].poeng / 200) * 10); if (n) d[p] = -n; } // de som blir igjen, spleiser på sluttpakken
  const n = Object.values(d).reduce((a, b) => a - b, 0); if (n) d[paa] = n; v.lag = til; (S.utkast ||= []).push(l); for (const [a, p] of Object.entries(S.utstem)) if (p === paa || a === paa) delete S.utstem[a]; tell(S, paa, 'kastet');
  return hendelse(S, { k: 'kastet', paa, fra: l, til, n, d });
}
export const synlig = S => S.lagN ? LAG.slice(0, S.lagN).map((l, i) => ({ ...l, poeng: lagpoeng(S, i), n: paaLag(S, i).length })) : undefined;
export const meg = (S, pid) => kanStemme(S, pid) ? { stemt: S.utstem?.[pid] || null, trengs: trengs(S, S.spillere[pid].lag), mot: stemmer(S, pid), har: Object.fromEntries(paaLag(S, S.spillere[pid].lag).filter(p => p !== pid).map(p => [p, stemmer(S, p)])) } : undefined;
