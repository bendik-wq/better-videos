import { bot } from '../felles/kviss.js'; import { BANK, DYR, SLAG, dyret, merke, tall, vis, topp } from './bank.js'; import { ARK, kjaeledyr } from './dyrene.js'; import { TROST, PLAN, LISTE } from './server.js'; import { storrelser } from './tid.js';
// Dyr som spiser bæsj, i hvert fall av og til. De kan aldri være feilsvar i spørsmålene om nettopp det
const SPISERE = ['hest', 'gris', 'hone', 'kanin', 'elefant', 'panda', 'flodhest', 'mus', 'vombat', 'hund', 'elg', 'dovendyr', 'neshorn', 'gaas', 'rev', 'papegoyefisk', 'sau'];
const FORMER = ['ruke', 'kuler', 'perler', 'terninger', 'klatt', 'polse', 'sprut', 'krill', 'sand'];
// SLAG=svar:3 Q=2 gir spørsmål nummer 3 av det slaget, når planen har slaget på plass Q. Alt annet er «brukt»
const [slag, nr0] = (process.env.SLAG || '').split(':'), uten = (l, n) => [...l.keys()].filter(i => i !== n), rom = slag ? { brukt: { 'baesj:plan': uten(PLAN, PLAN.findIndex(p => p[+(process.env.Q || 0)] === slag)), ['baesj:' + slag]: uten(LISTE[slag], +nr0 || 0) } } : undefined;
export default { bot, rom, stunder: [700, 2600, 7000, 12500], sjekk({ rom, S, gi, n, nr, ok }) {
  const { type, valg, dyr, den, maal, tekst } = rom.melding('fasit').spor.lek, f = S.fasit, apent = JSON.stringify(rom.melding('spor').spor), rad = BANK[rom.S.lek.i];
  ok(valg.length === 4 && new Set(valg).size === 4 && den.every(Boolean) && dyr.every(d => DYR[d]) && tekst, 'fire forskjellige svar med dyr'); ok(!/"(rett|rekke|kg|vis|haug|skilt|fordi|spis|topp|nei|glad)"/.test(apent), 'svaret ligger i det som sendes før fasiten');
  ok(f.rekke.length === 4 && new Set(f.rekke).size === 4 && f.rekke[0] === f.rett && f.topp && !/undefined|null|NaN/.test(JSON.stringify(f)), 'rekkefølgen i fasiten'); if (maal) ok(f.rekke.every((p, i) => !i || f.haug[f.rekke[i - 1]][2] > f.haug[p][2]) && f.vis.every(Boolean), 'rekkefølgen følger ikke tallene'); else ok(f.vis[f.rett] && f.nei, 'skiltene mangler tekst');
  ok((f.spis || 0) === (rad.spis || 0), 'spis i fasiten'); for (const p of f.stemmer[f.rett]) if (nr < 2) ok(gi[p] >= 500 && gi[p] <= 1000, 'poeng for riktig svar'); if (nr < 2) for (const p of f.stemmer[f.rekke[1]]) ok(gi[p] === (maal ? TROST : 0), 'trøstepoeng');
  if (n !== 2 || nr) return; const sett = new Set(), teller = {};
  for (const [id, d] of Object.entries(DYR)) { ok(ARK.includes(id) || kjaeledyr(id) >= 0 || id === 'nisse', `ukjent dyr: ${id}`); ok(d.navn?.length < 16 && d.den && FORMER.includes(d.form) && /^#[0-9a-f]{6}$/i.test(d.farge || '#000000'), `feil i ${id}`); }
  for (const p of PLAN) ok(p.length === 4 && new Set(p.map(s => s === 'spis' ? 'hvem' : s)).size === 4 && p.every(s => LISTE[s]?.length), `planen ${p}`);
  for (const r of BANK) {
    const s = r.type + (r.spm || '') + (r.type === 'lyver' || !r.spm ? [...r.valg].sort().join() : ''), navn = `${r.type}: ${r.spm || r.valg}`, merker = r.valg.map(v => merke(r, v)); ok(!sett.has(s), 'dobbelt spørsmål: ' + navn); sett.add(s); teller[r.type] = (teller[r.type] || 0) + 1;
    ok(SLAG[r.type] && r.valg.length === 4 && new Set(merker).size === 4 && r.valg.every(v => DYR[dyret(r, v)]), `feil svar: ${navn}`); ok(r.fordi && r.fordi.length >= 30 && r.fordi.length < 115, `forklaringen er ${r.fordi?.length} tegn: ${navn}`); ok((r.spm || SLAG[r.type].spm).length <= 72, `spørsmålet er for langt: ${navn}`); ok(topp(r).length <= 60, `overskriften er for lang: ${topp(r)}`);
    if (SLAG[r.type].maal) { const x = r.valg.map(v => tall(r, v)); ok(x.every((q, i) => q > 0 && (!i || x[i - 1] > q)) && x[0] >= x[1] * 1.6 && x[1] >= x[2] * 1.25 && x[2] >= x[3] * 1.25, `for jevnt eller feil rekkefølge: ${navn} ${x}`); const h = storrelser(x, 3.5); ok(h.every((q, i) => q > .4 && (!i || h[i - 1] > q)), `haugene: ${navn} ${h}`); ok(r.valg.every(v => vis(r, v).length < 17), `skiltet er for langt: ${navn}`); }
    else ok((r.type === 'lyver' || (r.spm?.endsWith('?') && r.skilt)) && (r.skilt || '').length < 18 && merker.every(m => m.length <= (r.type === 'lyver' ? 34 : 26)), `teksten er for lang: ${navn}`);
    if (r.type === 'lyver') ok(new Set(r.valg.map(v => dyret(r, v))).size === 4, `samme dyr to ganger: ${navn}`); if (r.spis) ok(!r.valg.slice(1).some(id => SPISERE.includes(id)), `feilsvar som også spiser bæsj: ${navn}`);
  }
  console.log(Object.entries(teller).map(([s, a]) => `${s} ${a}`).join(' · '), '· i alt', BANK.length); ok(Object.values(teller).every(a => a >= 8) && BANK.length >= 120, 'for få spørsmål');
} };
