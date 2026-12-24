// Skrothoppet på mobilen: spådommen fra proffen, og SATS-knappen med nåla som skal være midt i det grønne på hoppkanten.
import { RUTER } from '../felles/skrot/deler.js';
import { kjor } from '../felles/skrot/fysikk.js';
import { skrotmobil } from '../felles/skrot/spillmobil.js';
import { BANE, TILLOP, bakke, ferdig, meter, skinneVinkel, staar } from './bane.js';
const R = RUTER.hopp, sporet = []; { let x = BANE.x, y = BANE.y - 2.2; for (let i = 0; i <= 68; i++) { sporet.push([x, y]); const v = skinneVinkel(i * TILLOP / 68); x += Math.cos(v) * TILLOP / 68; y += Math.sin(v) * TILLOP / 68; } }
const dom = (f, b) => { if (!f.length) return 'Trykk på skrotet i haugen'; const m = meter(b); return b.land < 0 ? 'Den blir hengende i lufta!' : staar(b) ? m > 230 ? 'Langt OG stående!' : 'Lander på rett kjøl' : m < 90 ? 'Dette blir et mageplask' : m < 170 ? 'Lander på hodet' : 'Langt, men hvem tar landingen?'; };
export default skrotmobil({
  R, meter, dom, bakke, ferdig, r: 22, minst: 0, send: 1, fikk: 'Du hoppet', venter: 'Sitt godt …', knapp: 'SATS!', forbi: 'Hold deg fast!', over: ['Trykk på skrot for å skru det på. Stående landing gir 15 % ekstra.', 'Skru på noe bedre. Det lengste hoppet teller!'],
  prov: (f, fro, tu) => kjor(R, f, { ...BANE, fro, sats: tu ?? null }), spaa: f => { const h = kjor(R, f, { ...BANE, trygg: true, maks: 4 }).hopp; return kjor(R, f, { ...BANE, trygg: true, sats: h > 0 ? h : 3.4 }); },
  maal: (b, x, u) => u > ferdig(b) - .05 || (b.land > 0 && u > b.land) ? meter(b) : Math.max(0, x) * 1.25, aktiv: (u, b) => u > b.hopp - 1.5 && u < b.hopp + .45, naal: (u, b) => u > b.hopp - 1.5 && u < b.hopp + .5 ? .5 + (u - b.hopp) : null,
  svar: (u, b) => { const a = u - b.hopp; return Math.abs(a) < .09 ? 'PERFEKT!' : Math.abs(a) < .25 ? 'Bra sats!' : a < 0 ? 'Litt tidlig' : 'Litt sent'; }, skog: x => x > 4,
  pynt(c, X, Y, r, W, H) { c.fillStyle = '#eef4ff'; c.strokeStyle = '#7a4a2a'; c.lineWidth = r * .5; c.beginPath(); sporet.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](X(x), Y(y) + r * .3)); c.stroke(); c.lineWidth = r * .2; for (let i = 0; i <= 68; i += 9) { c.beginPath(); c.moveTo(X(sporet[i][0]), Y(sporet[i][1])); c.lineTo(X(sporet[i][0]), Y(-6)); c.stroke(); } c.strokeStyle = '#fff'; c.lineWidth = r * .22; c.beginPath(); sporet.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](X(x), Y(y))); c.stroke(); },
});
