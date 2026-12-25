// Hvem har størst bæsj? Fire doer smeller i lufta, og mobilene tipper. Spørsmålene kommer i seks slag, og magefølelsen tar som regel feil. Alt er sant og står i kilder.md.
import { kviss } from '../felles/kviss.js';
import { BANK, DYR, SLAG, dyret, merke, den, tall, vis, topp } from './bank.js';
import { SPENN } from './tid.js';
const rader = f => BANK.flatMap((r, i) => f(r) ? [i] : []);
export const LISTE = { ...Object.fromEntries(Object.keys(SLAG).map(s => [s, rader(r => r.type === s && !r.spis)])), spis: rader(r => r.spis) };
// Ett spill er fire spørsmål av fire forskjellige slag. Rommet husker hvilke rader det har hatt, så to spill på rad ligner aldri på hverandre
export const PLAN = [['flokk', 'hvem', 'svar', 'lyver'], ['lyver', 'spis', 'svar', 'kropp'], ['kropp', 'svar', 'hvem', 'flokk'], ['svar', 'lyver', 'spis', 'ofte'], ['flokk', 'svar', 'lyver', 'hvem'], ['ofte', 'hvem', 'svar', 'flokk'], ['svar', 'flokk', 'lyver', 'kropp']];
function velg(k) {
  const s = k.show, n = k.q % 4; if (!n || !(s.baesjplan >= 0)) s.baesjplan = k.trekk(PLAN.length, 'plan');
  const navn = PLAN[s.baesjplan % PLAN.length][n], l = LISTE[navn], husk = s.baesj ||= [], trekk = () => l[k.trekk(l.length, navn, i => (BANK[l[i]].spm || '') + BANK[l[i]].valg)], vinner = i => dyret(BANK[i], BANK[i].valg[0]);
  let i = trekk(); for (let j = 0; j < 3 && husk.slice(-3).includes(vinner(i)); j++) i = trekk(); // ikke samme vinner to ganger på rad
  husk.push(vinner(i)); if (husk.length > 8) husk.shift(); return i;
}
const Q = kviss({
  id: 'baesj', navn: 'Hvem har størst bæsj?', regel: 'Hvem bæsjer mest, hvem lyver, og hvor mye? Magefølelsen tar ofte feil. Raske svar gir flest poeng.',
  bank: BANK, tid: 22, vent: 1800, antall: 4, spenn: SPENN, fasitTid: 16, musikk: 'rolig', velg,
  // Bare dyrene og svarene går ut. Tallene, rekkefølgen og forklaringen kommer i fasiten. maal: 1 når alle fire får et tall på skiltet
  spor: (r, L) => ({ tekst: r.spm || SLAG[r.type].spm, type: r.type, maal: SLAG[r.type].maal || 0, valg: L.valg.map(v => merke(r, v)), den: L.valg.map(v => den(r, v)), dyr: L.valg.map(v => dyret(r, v)) }),
  // rekke: plassene fra størst til minst. vis: det som står på skiltene, og nei det som står på de gale. haug: [form, farge, størrelse], som TV-en tegner haugene etter
  fasitEkstra: (r, L) => { const maal = SLAG[r.type].maal; return { rekke: maal ? r.valg.map(v => L.valg.indexOf(v)) : [L.rett, ...L.valg.map((_, i) => i).filter(i => i !== L.rett)], vis: L.valg.map((v, i) => maal ? vis(r, v) : i === L.rett ? r.skilt || vis(r, v) : ''), nei: SLAG[r.type].nei || '', topp: topp(r), haug: L.valg.map(v => [DYR[dyret(r, v)].form, DYR[dyret(r, v)].farge, maal ? tall(r, v) : 1]), ...(r.type === 'lyver' && { glad: 1 }), ...(r.spis && { spis: r.spis }) }; },
});
export const TROST = 150;
// Rommet leser fasitTid rett etter fasit(), i samme åndedrag. Når noen spiser opp haugen, står svaret litt lenger
let lang = false;
export default { ...Q, get fasitTid() { return lang ? 21.5 : 16; }, fasit(k, L) {
  const f = Q.fasit(k, L), r = BANK[L.i]; lang = !!r.spis; if (SLAG[r.type].maal) { const nest = L.valg.indexOf(r.valg[1]); for (const p of k.pids) if (L.svar[p]?.[0] === nest) f.gi[p] = TROST; } return f;
} };
