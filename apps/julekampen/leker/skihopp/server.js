// Skrothoppet: bygg et hoppdoning av skrot, suse ned tilløpet og se hvor langt den hopper. Stående landing gir 15 prosent ekstra.
import { RUTER } from '../felles/skrot/deler.js';
import { kjor } from '../felles/skrot/fysikk.js';
import { lagLek } from '../felles/skrot/lek.js';
import { BANE, ferdig, meter } from './bane.js';

export default lagLek({
  id: 'skihopp', navn: 'Skrothoppet', regel: 'Bygg noe av skrot som kan hoppe på ski. Hoppet går av seg selv, så alt handler om byggingen. Lander du på rett kjøl, får du ekstra meter.',
  R: RUTER.hopp, meter, ferdig, etter: 1300, sort: { ekstra: { rakett: .6, tonne: .7, sekk: 1.6, ballong: .7 } },
  prov: (f, fro) => kjor(RUTER.hopp, f, { ...BANE, fro }),
});
