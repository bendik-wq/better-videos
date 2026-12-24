// Teksten, lydene og 2D-utgaven av skrotraketten. Det meste er felles for byggelekene og ligger i felles/skrot/tvfelles.js.
import { lagTv } from '../felles/skrot/tvfelles.js';
import { HOYDE, VINKEL } from './bane.js';
import { R, kommet, regnTurer } from './regi.js';
const V = VINKEL * Math.PI / 180;
export default lagTv({
  R, bygg: ['Bygg en rakett av skrot!', 'Stjel én del og skru videre!'], klar: 'Raketten som kommer lengst, vinner!', avgang: 'Fyr!', min: 300, meterPer: 2, rekord: 500,
  regn: regnTurer, kommet, vant: (n, m) => m > 0 ? `${n} fløy lengst: ${m} meter!` : `${n} vant med ${m} meter. Resten fløy enda dårligere!`,
  fly(m, u, l, si, S, hj) {
    const navn = p => hj.spiller(p)?.navn || ''; for (const [p, v, nede, h, b] of l) {
      if (!nede && v < -16 && u > 1.2) si.en('feil' + p + m.r, `${navn(p)} flyr feil vei!`, null, null, p, 2);
      if (!nede && h > 150) si.en('hoyt' + m.r, `${navn(p)} er ${Math.round(h / 10) * 10} meter til værs!`, 'skrot-hvin', null, p, 1.2);
      if (nede && b && b.Y[b.n - 1] > 12) si.en('borte' + p + m.r, `${navn(p)} svever fortsatt. Vi stopper målingen her!`, null, null, p, 2);
      if (nede && v < 6 && v > -16) si.en('null' + p + m.r, `${navn(p)} kom ${v < 1 ? 'ingen vei' : `${Math.round(v)} meter`}!`, null, null, p, 1.6);
    }
    const [p, v] = l[0]; for (const [g, t] of [[418, `${navn(p)} har passert grensa. Hei, Sverige!`], [620, `${navn(p)} er på Nordpolen!`], [830, `${navn(p)} har fløyet ut av kartet!`]]) if (v > g) si.en('g' + g + m.r, t, 'glitter', null, p, 3);
  },
  rampe2d(c, X, Y, s) { c.save(); c.translate(X(0), Y(HOYDE)); c.rotate(-V); c.fillStyle = '#a3342c'; c.fillRect(-4 * s, 1.6 * s, 15 * s, .5 * s); c.fillStyle = '#fff3da'; for (let i = 0; i < 8; i++) c.fillRect((-4 + i * 2) * s, 1.6 * s, s, .5 * s); c.restore(); c.strokeStyle = '#7b4b2a'; c.lineWidth = .4 * s; c.beginPath(); for (const x of [2, 5, 8]) { c.moveTo(X(x), Y(HOYDE + (x - 1.6) * Math.tan(V) - 3)); c.lineTo(X(x), Y(-.6)); } c.stroke(); },
});
