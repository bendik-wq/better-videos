// Hvor bildet av hvert dyr ligger. /baesjdyr.webp har seks i bredden og tre i høyden, kjæledyrene ligger i /dyr.webp, og mennesket er Nissen.
import { DYR as KJAE } from '../felles/dyr/dyr.js';
export const ARK = ['elefant', 'blaahval', 'flodhest', 'neshorn', 'panda', 'ku', 'hest', 'sau', 'gaas', 'hone', 'pingvin', 'vombat', 'dovendyr', 'mus', 'bjorn', 'sjiraff', 'papegoyefisk'];
export const kjaeledyr = id => KJAE.findIndex(d => d.id === id);
// { fil, kol, rad, k, r }: ruta dyret ligger i
export function rute(id) { const i = ARK.indexOf(id), j = kjaeledyr(id); return i >= 0 ? { fil: '/baesjdyr.webp', kol: 6, rad: 3, k: i % 6, r: i / 6 | 0 } : j >= 0 ? { fil: '/dyr.webp', kol: 4, rad: 2, k: j % 4, r: j / 4 | 0 } : { fil: `/portrett-${+id.slice(5) || 0}.webp`, kol: 1, rad: 1, k: 0, r: 0 }; } // nisse5 er figur nummer 5
export const portrett = id => { const q = rute(id); return `<i class="baesjdyr" style="background-image:url(${q.fil});background-size:${q.kol * 100}% ${q.rad * 100}%;background-position:${q.kol > 1 ? q.k / (q.kol - 1) * 100 : 50}% ${q.rad > 1 ? q.r / (q.rad - 1) * 100 : 50}%"></i>`; };
// Omtrent hvor høye dyrene er, som karikaturer: rekkefølgen stemmer, men musa er stor nok til å synes
export const HOY = { elefant: 2.9, blaahval: 1.7, flodhest: 2.1, neshorn: 2.2, panda: 1.9, ku: 2.1, hest: 2.4, sau: 1.6, gaas: 1.5, hone: 1.25, pingvin: 1.45, vombat: 1.25, dovendyr: 1.5, mus: .9, bjorn: 2.3, sjiraff: 3.4, papegoyefisk: 1.2, hund: 1.6, katt: 1.5, elg: 1.9, gris: 1.5, kanin: 1.4, rev: 1.5, nisse: 1.9 };
// Fire ulike figurer foran doene når alle svarene hører til det samme mennesket
export const FIRE = [0, 5, 2, 9];
