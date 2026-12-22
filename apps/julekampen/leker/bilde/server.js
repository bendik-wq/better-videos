import { kviss, stokkValg } from '../felles/kviss.js';
import { BANK, FOTO, TING, FLAGG, TEGN } from './bank.js';
import { VENT, TID, verdi } from './poeng.js';
// Hver omgang har sitt eget felt og sin egen avsløring: først et foto som zoomes ut, så et flagg som rulles ut, så en ting i 3D, og til slutt fliser eller frost.
const forst = slag => BANK.findIndex(r => r.slag === slag), trekk = (k, slag, antall, navn = slag, fra = 0) => forst(slag) + fra + k.trekk(antall, navn), SKYGGER = TING.filter(r => r.skygge).length;
const foto = k => trekk(k, 'foto', FOTO.length), tegn = k => trekk(k, 'tegn', TEGN.length);
const OMGANG = [
  k => ({ form: 'zoom', i: foto(k) }), k => ({ form: 'flagg', i: trekk(k, 'flagg', FLAGG.length) }),
  k => k.trekk(2, 'lys') ? { form: 'is', i: trekk(k, 'ting', TING.length - SKYGGER, 'is', SKYGGER) } : { form: 'skygge', i: trekk(k, 'ting', SKYGGER, 'skygge') },
  k => [{ form: 'fliser', i: tegn }, { form: 'frost', i: foto }, { form: 'fliser', i: foto }, { form: 'frost', i: tegn }].map(o => () => ({ form: o.form, i: o.i(k) }))[k.trekk(4, 'siste')](),
];
const basis = kviss({
  id: 'bilde', navn: 'Hva er det?', regel: 'Noe dukker sakte opp på TV-en. Jo før du tør å svare, jo mer er det verdt.', bank: BANK, tid: TID, vent: VENT,
  spor: (r, L) => ({ tekst: r.tekst, slag: r.slag, n: L.i - forst(r.slag), form: L.form, ...(r.slag === 'foto' ? { a: r.a, z: r.z } : {}), ...(r.slag === 'ting' ? { v: r.v } : {}) }), // n er bare et nummer, så svaret ligger ikke i det som sendes
});
export default {
  ...basis,
  start(k) { const L = { ...OMGANG[k.q % 4](k), svar: {} }; stokkValg(k, L, BANK[L.i].valg); return L; },
  fasit(k, L) { const f = basis.fasit(k, L); for (const p of k.pids) { const s = L.svar[p]; f.gi[p] = s && s[0] === L.rett ? verdi(s[1]) : 0; } return f; },
};
