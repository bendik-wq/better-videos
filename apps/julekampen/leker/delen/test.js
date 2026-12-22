import { bot } from '../felles/kviss.js'; import { BANK } from './bank.js';
export default { bot, stunder: [500, 1300, 2600, 6000], sjekk({ S, n, nr, ok }) {
  if (n !== 2 || nr) return; const sett = new Set();
  for (const r of BANK) { ok(r.valg.length === 4 && new Set(r.valg).size === 4, `like svar: ${r.ting} ${r.del}`); ok(r.fordi.length < 95, `for lang forklaring: ${r.fordi}`); ok(r.valg.every(v => v.length < 18), `for langt svar: ${r.valg}`); ok(!sett.has(r.ting + r.del), 'dobbelt spørsmål'); sett.add(r.ting + r.del); }
  ok(BANK.length >= 50, 'for få spørsmål'); ok(!JSON.stringify(S.spor || {}).includes('fordi'), 'svaret lekker');
} };
