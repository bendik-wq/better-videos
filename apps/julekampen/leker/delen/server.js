// Hva heter delen? Fire omganger, fire forskjellige ting fra vidt forskjellige felt.
import { kviss } from '../felles/kviss.js';
import { BANK, NAVN } from './bank.js';
// Først en ting ingen har sett i kveld, så en av delene på den
const velg = k => { const t = NAVN[k.trekk(NAVN.length, 'ting')], her = BANK.flatMap((r, i) => r.ting === t ? [i] : []); return her[k.trekk(her.length, t)]; };
export default kviss({ id: 'delen', navn: 'Hva heter delen?', regel: 'En del av tingen lyser gult på TV-en. Vet du hva den heter? Jo raskere svar, jo flere poeng.', bank: BANK, antall: 4, tid: 18, vent: 2500, velg,
  // Bare nummeret på spørsmålet sendes: delnavnet ville røpet svaret
  spor: (r, L) => ({ tekst: `Hva heter ${r.flere ? 'disse delene' : 'denne delen'} av ${r.av}?`, nr: L.i }) });
