import { bot } from '../felles/kviss.js'; import { BANK, DYR } from './bank.js'; import { ARK, kjaeledyr } from './dyrene.js'; import { TROST } from './server.js'; import { storrelser } from './tid.js';
const FORMER = ['ruke', 'kuler', 'perler', 'terninger', 'klatt', 'polse', 'sprut', 'krill', 'sand'];
export default { bot, stunder: [700, 2600, 7000, 12500], sjekk({ rom, S, gi, n, nr, ok }) {
  const { type, valg, dyr, den } = rom.melding('fasit').spor.lek, f = S.fasit, apent = JSON.stringify(rom.melding('spor').spor);
  ok(valg.length === 4 && new Set(valg).size === 4 && den.every(Boolean), 'fire forskjellige dyr med navn'); ok(!/"(rett|rekke|kg|vis|haug|skilt|fordi)"/.test(apent), 'svaret ligger i det som sendes før fasiten');
  ok(f.rekke.length === 4 && new Set(f.rekke).size === 4 && f.rekke[0] === f.rett, 'rekkefølgen i fasiten'); if (type === 'mest') ok(f.rekke.every((p, i) => !i || DYR[dyr[f.rekke[i - 1]]].kg > DYR[dyr[p]].kg) && f.vis.every(Boolean), 'rekkefølgen følger ikke tallene');
  for (const p of f.stemmer[f.rett]) if (nr < 2) ok(gi[p] >= 500 && gi[p] <= 1000, 'poeng for riktig svar'); if (nr < 2) for (const p of f.stemmer[f.rekke[1]]) ok(gi[p] === (type === 'mest' ? TROST : 0), 'trøstepoeng');
  if (n !== 2 || nr) return; const sett = new Set();
  for (const [id, d] of Object.entries(DYR)) { ok(ARK.includes(id) || kjaeledyr(id) >= 0 || id === 'nisse', `ukjent dyr: ${id}`); ok(d.navn?.length < 16 && d.den && FORMER.includes(d.form) && /^#[0-9a-f]{6}$/i.test(d.farge || '#000000'), `feil i ${id}`); }
  for (const r of BANK) { const s = r.type + (r.spm || '') + [...r.valg].sort().join(); ok(!sett.has(s), 'dobbelt spørsmål: ' + s); sett.add(s); ok(r.valg.length === 4 && new Set(r.valg).size === 4 && r.valg.every(id => DYR[id]), `feil dyr: ${r.valg}`); ok(r.fordi && r.fordi.length < 115, `forklaringen er for lang: ${r.fordi}`);
    if (r.type === 'mest') { const kg = r.valg.map(id => DYR[id].kg); ok(kg.every((x, i) => x > 0 && (!i || kg[i - 1] > x)) && kg[0] >= kg[1] * 1.6, `for jevnt eller feil rekkefølge: ${r.valg}`); const h = storrelser(kg, 3.5); ok(h.every((x, i) => x > .4 && (!i || h[i - 1] > x)), `haugene: ${h}`); } else ok(r.spm && r.spm.length < 70 && r.skilt && r.skilt.length < 18, `spørsmålet: ${r.spm}`); }
  ok(BANK.filter(r => r.type === 'mest').length >= 20 && BANK.filter(r => r.type === 'hvem').length >= 6, 'for få spørsmål');
} };
