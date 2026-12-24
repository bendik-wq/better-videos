// Hoppbakken. Hoppkanten ligger i x = 0. Likt på serveren, TV-en og mobilen, ellers hopper de tre ulike hopp.
import { sin, cos } from '../felles/skrot/fysikk.js';
export const TILLOP = 34, KURVE = 11, NED = -.62, OPP = .13, KANT = 6; // lengden på tilløpet, der det retter seg ut, vinklene (radianer), og høyden på hoppkanten over kulen
export const METER = 1.25; // meter på skiltene per enhet i scenen
// Overgangen har samme form som i fysikken. Den regnes ut her, så toppen av tilløpet havner på riktig sted.
export const skinneVinkel = g => { const q = Math.min(1, Math.max(0, (g - TILLOP + KURVE) / KURVE)); return NED + (OPP - NED) * q * q * (3 - 2 * q); };
let dx = 0, dy = 0; for (let i = 0; i < 680; i++) { const v = skinneVinkel((i + .5) * TILLOP / 680); dx += cos(v) * TILLOP / 680; dy += sin(v) * TILLOP / 680; }
export const TOPP = [-dx, -dy];
// Unnarennet: kul, bratt bakke, og så flater det ut
const KUL = 12, FLAT = 112, SLUTT = 176, FALL = .62;
export function bakke(x) {
  if (x < 0) return -KANT; const a = x < KUL ? x : KUL, b = x < KUL ? 0 : (x < FLAT ? x : FLAT) - KUL, c = x < FLAT ? 0 : (x < SLUTT ? x : SLUTT) - FLAT;
  return -KANT - FALL * a * a / (2 * KUL) - FALL * b - FALL * (c - c * c / (2 * (SLUTT - FLAT)));
}
export const BANE = { x: TOPP[0], y: TOPP[1] + 2.2, rot: NED, fart: 3, skinne: TILLOP, kurve: [OPP, KURVE], bakke, maks: 15, sats: 'auto' };
const ved = (b, i) => b.land < 0 ? b.n - 1 : Math.min(b.n - 1, Math.round(b.land * 60) + i);
// Lengden måles langs bakken der den først tar nedi. Står den på riktig kjøl, er det et stående hopp.
export const lengde = b => { const x = Math.max(0, b.X[ved(b, 0)]), n = 40; let l = 0; for (let i = 0; i < n; i++) { const a = x * i / n, c = x * (i + 1) / n, h = bakke(c) - bakke(a); l += Math.sqrt((c - a) * (c - a) + h * h); } return l * METER; };
export const staar = b => { if (b.land < 0) return false; const i = ved(b, 0), x = b.X[i], helning = Math.atan((bakke(x + .5) - bakke(x - .5))), a = b.R[i] - helning, v = Math.abs(a - Math.round(a / (2 * Math.PI)) * 2 * Math.PI); return v < .55; };
export const meter = b => Math.round(lengde(b) * (staar(b) ? 1.15 : 1));
export const ferdig = b => Math.min(b.tid, b.land < 0 ? 15 : b.land + 3.2); // de får lov til å skli og rulle litt etterpå
