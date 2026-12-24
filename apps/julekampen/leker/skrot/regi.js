// Turene i skrotraketten, likt for teksten (tv.js) og bildet (scene.js).
import { RUTER } from '../felles/skrot/deler.js';
import { kjor } from '../felles/skrot/fysikk.js';
import { regnTurer as regn } from '../felles/skrot/regi.js';
import { BANE, METER, meter } from './bane.js';
export { FARGE, delt } from '../felles/skrot/regi.js';
export const R = RUTER.rakett, regnTurer = (d, m, ms) => regn(d, m, (f, fro, tu) => kjor(R, f, { ...BANE, fro, turbo: tu === null ? [] : [tu] }), meter, ms);
// Hvor langt alle har kommet u sekunder etter avgang: [pid, meter, nede, høyde i meter, turen]
export const kommet = (d, m, u) => Object.keys(m.c).map(p => { const t = d.turer[p], b = t?.b; if (!b || t.r !== m.r) return [p, 0, false, 0, null]; const i = Math.max(0, Math.min(b.n - 1, Math.floor(u * 60))); return [p, u >= b.tid ? b.meter : b.X[i] * METER, u >= b.tid, b.Y[i] * METER, b]; });
