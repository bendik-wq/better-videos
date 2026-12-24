// Skrotflåten på mobilen: spådommen fra proffen, og padleknappen. Resten er felles for byggelekene.
import { RUTER } from '../felles/skrot/deler.js';
import { kjor } from '../felles/skrot/fysikk.js';
import { skrotmobil } from '../felles/skrot/spillmobil.js';
import { BANE, METER, meter, sank, vann } from './bane.js';
const R = RUTER.flaate;
const dom = (f, b) => { if (!f.length) return 'Trykk på skrotet i haugen'; const m = meter(b), s = sank(b); return s && b.tid < 2.6 ? 'Rett til bunns' : s && m < 90 ? 'Synker fort' : s ? 'God fart, men den synker' : m < 70 ? 'Flyter, men mangler fart' : m < 200 ? 'Flyter fint!' : 'For en skute!'; };
export default skrotmobil({
  R, meter, dom, r: 24, minst: 0, vannlek: true, fikk: 'Du seilte', venter: 'Gjør deg klar …', knapp: 'PADLE!', over: ['Trykk på skrot for å skru det på. Under setet må du ha noe som flyter!', 'Skru på noe bedre. Den lengste turen teller!'],
  prov: (f, fro, tu) => kjor(R, f, { ...BANE, fro, turbo: tu == null ? [] : [tu] }), spaa: f => kjor(R, f, { ...BANE, trygg: true }), maal: (b, x) => x * METER, aktiv: (u, b) => u > .2 && u < b.tid - .4, bakke: vann, landet: b => sank(b) ? 'Blubb …' : 'I mål!',
});
