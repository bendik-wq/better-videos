// Fjorden. Likt på serveren, TV-en og mobilen, ellers seiler de tre ulike turer. Bølgene vokser jo lenger ut man kommer.
import { sin } from '../felles/skrot/fysikk.js';
export const METER = 2, VIND = 5, TID = 20;
export const vann = (x, t) => { const a = .1 + (x < 0 ? 0 : x > 110 ? 1.15 : x * .0105); return a * (.62 * sin(x * .42 - t * 1.7) + .38 * sin(x * .93 - t * 2.6 + 1.3)); };
export const BANE = { x: 0, y: .75, rot: 0, fart: 2.5, skinne: 0, vann, vind: VIND, maks: TID, lim: .85 };
export const meter = b => Math.max(0, Math.round(b.slutt * METER));
export const sank = b => b.hend.some(h => h[1] === 'synk');
