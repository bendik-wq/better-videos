// Skrotraketten på mobilen: spådommen fra proffen og turboknappen. Resten er felles for byggelekene.
import { RUTER } from '../felles/skrot/deler.js';
import { kjor } from '../felles/skrot/fysikk.js';
import { skrotmobil } from '../felles/skrot/spillmobil.js';
import { BANE, METER, meter } from './bane.js';
const R = RUTER.rakett;
const dom = (f, b) => { if (!f.length) return 'Trykk på skrotet i haugen'; let a = 9, z = -9; const l = b.land < 0 ? b.n : Math.min(b.n, Math.floor(b.land * 60)); for (let i = 0; i < l; i++) { a = Math.min(a, b.R[i]); z = Math.max(z, b.R[i]); } const m = meter(b); return b.land < 0 ? 'Den kommer aldri ned igjen!' : m < 5 ? 'Feil vei, sjef!' : z - a > 6.3 ? 'Den kommer til å snurre' : m < 90 ? 'Mangler litt trøkk' : m < 200 ? 'Den flyr, i hvert fall' : m < 340 ? 'Dette kan bli bra!' : 'Dette kan bli STORT!'; };
export default skrotmobil({
  R, meter, dom, fikk: 'Du fløy', venter: 'Gjør deg klar …', knapp: 'TURBO', over: ['Trykk på skrot for å skru det på. Trykk igjen for å ta det av.', 'Skru på noe bedre. Den lengste turen teller!'],
  prov: (f, fro, tu) => kjor(R, f, { ...BANE, fro, turbo: tu == null ? [] : [tu] }), spaa: f => kjor(R, f, { ...BANE, trygg: true }), maal: (b, x) => x * METER, aktiv: (u, b) => u > .2 && u < b.tid - .5,
});
