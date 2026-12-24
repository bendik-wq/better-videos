// Skrothoppet: bygg et hoppdoning av skrot, suse ned tilløpet og sats på kanten. Stående landing gir 15 prosent ekstra.
import { RUTER } from '../felles/skrot/deler.js';
import { kjor } from '../felles/skrot/fysikk.js';
import { lagLek } from '../felles/skrot/lek.js';
import { BANE, ferdig, meter } from './bane.js';

export default lagLek({
  id: 'skihopp', navn: 'Skrothoppet', regel: 'Bygg noe av skrot som kan hoppe på ski. Trykk SATS på hoppkanten! Lander du på rett kjøl, får du ekstra meter.',
  R: RUTER.hopp, meter, ferdig, etter: 1300, sort: { ekstra: { rakett: .6, tonne: .7, sekk: 1.6, ballong: .7 } },
  prov: (f, fro, tu) => kjor(RUTER.hopp, f, { ...BANE, fro, sats: tu }),
  trykk: (v, u, b) => { const s = Math.max(u - .6, Math.min(u + .1, v.n)); return b.hopp > 0 && s > b.hopp - 1.6 && s < b.hopp + .5 ? Math.max(0, s) : null; }, // v.n er sekundet på mobilen, så treg nettlinje ikke ødelegger satsen
});
