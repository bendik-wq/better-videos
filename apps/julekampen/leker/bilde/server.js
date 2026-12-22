import { kviss } from '../felles/kviss.js';
const BANK = [{ nr: 0, valg: ['Skiftenøkkel', 'Rørtang', 'Umbrakonøkkel', 'Momentnøkkel'], fordi: 'Kjeften kan stilles, så den passer mange muttere.' }];
export default kviss({ id: 'bilde', navn: 'Hva er det?', regel: 'Noe dukker sakte opp på TV-en. Jo før du tør å svare, jo flere poeng.', bank: BANK, tid: 18, vent: 1500, spor: r => ({ tekst: 'Hva er dette?', nr: r.nr }) });
