// Skrotraketten: bygg en rakett av det du finner i søpla. To turer, og mellom dem får alle stjele én del. Den lengste turen teller.
import { RUTER } from '../felles/skrot/deler.js';
import { kjor } from '../felles/skrot/fysikk.js';
import { lagLek } from '../felles/skrot/lek.js';
import { BANE, meter } from './bane.js';

export default lagLek({
  id: 'skrot', navn: 'Skrotraketten', regel: 'Bygg en rakett av skrot på mobilen. Den som flyr lengst, vinner! Etter første tur får du stjele én del.',
  R: RUTER.rakett, meter, sort: { ekstra: { laken: .4, madrass: .7, hjul: .6, tonne: .7, sekk: 1.6, ballong: 1.3 } },
  prov: (f, fro, tu) => kjor(RUTER.rakett, f, { ...BANE, fro, turbo: tu === null ? [] : [tu] }),
  trykk: (v, u, b) => v.n === 1 && u > .15 && u < b.tid - .4 ? u : null, // turbo: én gang per tur
});
