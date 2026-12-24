// Turene i skrotflåten, likt for teksten (tv.js) og bildet (scene.js).
import { DELER, RUTER } from '../felles/skrot/deler.js';
import { kjor } from '../felles/skrot/fysikk.js';
import { regnTurer as regn } from '../felles/skrot/regi.js';
import { BANE, METER, meter, sank } from './bane.js';
export { FARGE, delt } from '../felles/skrot/regi.js';
export const R = RUTER.flaate, regnTurer = (d, m, ms) => regn(d, m, (f, fro, tu) => { const b = kjor(R, f, { ...BANE, fro, turbo: tu === null ? [] : [tu] }); b.sank = sank(b); return b; }, meter, ms);
// Hvor langt alle har kommet u sekunder etter avgang: [pid, meter, ferdig, sank, turen]
export const kommet = (d, m, u) => Object.keys(m.c).map(p => { const t = d.turer[p], b = t?.b; if (!b || t.r !== m.r) return [p, 0, false, false, null]; const i = Math.max(0, Math.min(b.n - 1, Math.floor(u * 60))), f = u >= b.tid; return [p, f ? b.meter : Math.max(0, b.X[i] * METER), f, f && b.sank, b]; });
export const flyter = id => DELER[id].flyt * 6.5 > DELER[id].m;
