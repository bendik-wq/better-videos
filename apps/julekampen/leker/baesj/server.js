// Hvem har størst bæsj? Fire dyr skal på do, og mobilene tipper. Tallene er ekte og står i kilder.md.
import { kviss } from '../felles/kviss.js';
import { BANK, DYR } from './bank.js';
import { SPENN } from './tid.js';
// Dyrene fra minst til størst i kroppen. Vinner det største, er spørsmålet lett. Vinner et lite dyr, er det en overraskelse.
const KROPP = ['mus', 'papegoyefisk', 'hone', 'kanin', 'katt', 'pingvin', 'gaas', 'dovendyr', 'rev', 'hund', 'vombat', 'nisse', 'sau', 'gris', 'panda', 'bjorn', 'elg', 'ku', 'hest', 'sjiraff', 'neshorn', 'flodhest', 'elefant', 'blaahval'];
const overraskelse = r => { const s = r.valg.map(id => KROPP.indexOf(id)); return s.filter(x => x > s[0]).length; };
const rader = type => BANK.flatMap((r, i) => r.type === type ? [i] : []), MEST = rader('mest').sort((a, b) => overraskelse(BANK[a]) - overraskelse(BANK[b]) || DYR[BANK[b].valg[0]].kg - DYR[BANK[a].valg[0]].kg), SPIS = rader('hvem').filter(i => BANK[i].spis), HVEM = rader('hvem').filter(i => !BANK[i].spis);
const LETT = MEST.slice(0, Math.ceil(MEST.length / 3)), RESTEN = MEST.slice(LETT.length);
// Det største dyret vinner nesten alltid når det gjelder mengde. Annethvert spørsmål er derfor noe rart som er sant, så ingen gjennomskuer spillet
const PLAN = [['lett', LETT], ['hvem', HVEM], ['mest', RESTEN], ['hvem', HVEM]];
function velg(k) {
  // Spørsmål nummer to handler om noen som spiser bæsj, helt til alle de spørsmålene er brukt opp i kveld
  const spist = k.show?.baesjspist || 0, spis = k.q === 1 && spist < SPIS.length; if (spis && k.show) k.show.baesjspist = spist + 1;
  const [navn, l] = spis ? ['spis', SPIS] : PLAN[k.q % 4], husk = k.show ? k.show.baesj ||= [] : [], trekk = () => l[k.trekk(l.length, navn)]; let i = trekk(); if (spis) { husk.push(BANK[i].valg[0]); if (husk.length > 8) husk.shift(); return i; }
  for (let n = 0; n < 3 && husk.slice(-3).includes(BANK[i].valg[0]); n++) i = trekk(); // ikke samme vinner to ganger på rad
  husk.push(BANK[i].valg[0]); if (husk.length > 8) husk.shift(); return i;
}
const Q = kviss({
  id: 'baesj', navn: 'Hvem har størst bæsj?', regel: 'Fire dyr må på do. Hvem lager mest på ett døgn? Raske svar gir flest poeng, og nest størst gir trøstepoeng.',
  bank: BANK, tid: 20, vent: 1800, antall: 4, spenn: SPENN, fasitTid: 16, musikk: 'rolig', velg,
  // Bare navnene går ut. Tallene og rekkefølgen kommer i fasiten
  spor: (r, L) => ({ tekst: r.spm || 'Hvem bæsjer mest på ett døgn?', type: r.type, valg: L.valg.map(id => DYR[id].navn), den: L.valg.map(id => DYR[id].den), dyr: L.valg }),
  // rekke: plassene fra størst til minst. vis: det som står på skiltene. haug: [form, farge, kilo], som TV-en tegner haugene etter
  fasitEkstra: (r, L) => ({ rekke: r.type === 'mest' ? r.valg.map(id => L.valg.indexOf(id)) : [L.rett, ...L.valg.map((_, i) => i).filter(i => i !== L.rett)], vis: L.valg.map((id, i) => r.type === 'mest' ? DYR[id].vis : i === L.rett ? r.skilt || '' : ''), haug: L.valg.map(id => [DYR[id].form, DYR[id].farge, r.type === 'mest' ? DYR[id].kg : 1]), ...(r.spis && { spis: r.spis }) }),
});
export const TROST = 150;
// Rommet leser fasitTid rett etter fasit(), i samme åndedrag. Når noen spiser opp haugen, står svaret litt lenger
let lang = false;
export default { ...Q, get fasitTid() { return lang ? 21.5 : 16; }, fasit(k, L) {
  const f = Q.fasit(k, L), r = BANK[L.i]; lang = !!r.spis; if (r.type === 'mest') { const nest = L.valg.indexOf(r.valg[1]); for (const p of k.pids) if (L.svar[p]?.[0] === nest) f.gi[p] = TROST; } return f;
} };
