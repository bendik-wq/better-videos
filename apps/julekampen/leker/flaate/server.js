// Skrotflåten: bygg en båt av skrot, og se hvor langt ut i fjorden den kommer før den synker. Ett padletak per tur.
import { RUTER } from '../felles/skrot/deler.js';
import { kjor } from '../felles/skrot/fysikk.js';
import { lagLek } from '../felles/skrot/lek.js';
import { BANE, meter } from './bane.js';

export default lagLek({
  id: 'flaate', navn: 'Skrotflåten', regel: 'Bygg en båt av skrot på mobilen. Den som kommer lengst før båten synker, vinner!',
  R: RUTER.flaate, meter, tid: 134, etter: 1300, sort: { ekstra: { tonne: 1.7, badekar: 1.5, isopor: 1.6, akebrett: 1.4, laken: 1.6, madrass: 1.3, hjul: .4, trampoline: .5 } },
  prov: (f, fro, tu) => kjor(RUTER.flaate, f, { ...BANE, fro, turbo: tu === null ? [] : [tu] }),
  trykk: (v, u, b) => v.n === 1 && u > .15 && u < b.tid - .3 ? u : null,
});
