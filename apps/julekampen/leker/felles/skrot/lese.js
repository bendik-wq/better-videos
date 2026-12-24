// Leser det korte formatet fra serveren: haugen «12a 13b» og farkosten «12,a,2,0,0 …» blir [[nr, id]] og [[nr, id, x, y, teip]].
import { ID } from './deler.js';
export const lesBygg = m => ({ h: (m.hg || '').split(' ').filter(Boolean).map(q => [parseInt(q, 10), ID[q.replace(/^\d+/, '')]]), c: (m.c || '').split(' ').filter(Boolean).map(q => { const [nr, k, x, y, t] = q.split(','); return [+nr, ID[k], +x, +y, +t]; }) });
