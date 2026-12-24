// Teksten, lydene og 2D-utgaven av Skrothoppet. Det meste er felles for byggelekene og ligger i felles/skrot/tvfelles.js.
import { RUTER } from '../felles/skrot/deler.js';
import { kjor } from '../felles/skrot/fysikk.js';
import { regnTurer } from '../felles/skrot/regi.js';
import { lagTv } from '../felles/skrot/tvfelles.js';
import { BANE, METER, TILLOP, bakke, ferdig, meter, skinneVinkel, staar } from './bane.js';
const R = RUTER.hopp, spor = []; { let x = BANE.x, y = BANE.y - 2.2; for (let i = 0; i <= 68; i++) { spor.push([x, y]); const v = skinneVinkel(i * TILLOP / 68); x += Math.cos(v) * TILLOP / 68; y += Math.sin(v) * TILLOP / 68; } }
const langs = x => { let l = 0; for (let i = 0, n = 30; i < n; i++) { const a = x * i / n, b = x * (i + 1) / n, h = bakke(b) - bakke(a); l += Math.sqrt((b - a) * (b - a) + h * h); } return l * METER; };
const T = lagTv({
  R, bygg: ['Bygg noe som kan hoppe på ski!', 'Stjel én del og skru videre!'], klar: 'Lengst hopp vinner. Hold deg fast!', avgang: 'Sus!', min: 260, meterPer: 1.42, rekord: 330, tenning: 'skrot-skrens',
  regn: (d, m) => regnTurer(d, m, (f, fro) => kjor(R, f, { ...BANE, fro }), meter),
  // Lengden teller fram til det første nedslaget. Etterpå står tallet stille mens farkosten ruller videre.
  kommet: (d, m, u) => Object.keys(m.c).map(p => { const t = d.turer[p], b = t?.b; if (!b || t.r !== m.r) return [p, 0, false, 0, null]; const nede = b.land > 0 && u >= b.land || u >= ferdig(b), i = Math.max(0, Math.min(b.n - 1, Math.floor(u * 60))), x = b.X[i]; return [p, nede ? b.meter : x > 0 ? langs(x) : 0, nede, Math.max(0, (b.Y[i] - bakke(x)) * METER), b]; }),
  vant: (n, m) => `${n} hoppet lengst: ${m} meter!`,
  hendelse(h, p, navn, del, si) {
    const [, type, i, x] = h; if (type === 'hopp') si('', 'sus', null, p); if (type === 'hopp' || type === 'tenn' || type === 'sats') return true;
    if (type === 'bakke' && i > 8 && x > 0) { si('', 'skrot-krasj'); return i < 17; }
  },
  fly(m, u, l, si, S, hj) {
    const M = hj.minne, navn = p => hj.spiller(p)?.navn || ''; for (const [p, v, nede, h, b] of l) {
      if (!nede && h > 62) si.en('hoyt' + m.r, `${navn(p)} er ${Math.round(h / 5) * 5} meter over bakken!`, 'skrot-hvin', null, p, 1.2);
      if (!nede || !b || b.land < 0) continue; if (v < 25) si.en('kort' + p + m.r, `${navn(p)} hoppet ${v} meter. Noen måtte teste kulen.`, null, null, p, 2);
      else if (staar(b)) si.en('staar' + p + m.r, `${navn(p)} står på ${v} meter!`, 'applaus', null, p, 2.2); else if (u - b.land < .4) si.en('fall' + p + m.r, `${navn(p)} ${['tok landingen med ansiktet', 'landet på alt unntatt skiene', 'fikk snø på steder det ikke skal være snø'][(M.fall = (M.fall || 0) + 1) % 3]}!`, null, null, p, .8);
    }
    const [p, v] = l[0]; if (v > 240) si.en('k' + m.r, `${navn(p)} er forbi den røde streken!`, 'jubel', null, p, 2); if (v > 340) si.en('ute' + m.r, `${navn(p)} hopper snart ut av bakken!`, 'glitter', null, p, 3);
  },
  bakke2d: bakke,
  rampe2d(c, X, Y, s) { c.strokeStyle = '#7b4b2a'; c.lineWidth = .4 * s; c.beginPath(); for (let i = 2; i <= 66; i += 8) { c.moveTo(X(spor[i][0]), Y(spor[i][1])); c.lineTo(X(spor[i][0]), Y(-7)); } c.stroke(); for (const [f, b, o] of [['#a3342c', 1, .7], ['#eef4ff', .5, .2]]) { c.strokeStyle = f; c.lineWidth = b * s; c.beginPath(); spor.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](X(x), Y(y - o))); c.stroke(); } },
});
export default T;
