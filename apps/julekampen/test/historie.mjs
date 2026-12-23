// Kveldens historie: ledelsen som skifter, vinneren som kom bakfra, og prisene. node test/historie.mjs
import assert from 'node:assert/strict';
import { loggfor, historie } from '../src/historie.js';
const lag = (rader, stat = {}) => { const S = { logg: [], spillere: {} }; for (const rad of rader) { for (const [p, v] of Object.entries(rad)) (S.spillere[p] ||= { stat: { stj: 0, tapt: 0, rett: 0, rask: 0, ...stat[p] } }).poeng = v; loggfor(S); } return S; };
{ const h = historie(lag([{ a: 10, b: 5 }, { a: 20, b: 25 }, { a: 40, b: 30 }])); assert.deepEqual(h.logg, [[0, 0], [10, 5], [20, 25], [40, 30]]); assert.deepEqual(h.skift, [[2, 'a', 'b'], [3, 'b', 'a']]); }
{ const h = historie(lag([{ a: 10, b: 10 }, { a: 20, b: 20 }, { a: 25, b: 30 }])); assert.deepEqual(h.skift, [[3, 'a', 'b']], 'likt i toppen er ikke et lederskifte'); }
{ const h = historie(lag([{ a: 0, b: 0 }, { a: 0, b: 0 }])); assert.deepEqual([h.skift, h.bakfra, h.priser], [[], null, []], 'ingen poeng'); }
{ const h = historie(lag([{ a: 9, b: 8, c: 7, d: 6 }, { a: 19, b: 18, c: 17, d: 6 }, { a: 29, b: 28, c: 27, d: 12 }, { a: 30, b: 31, c: 32, d: 90 }])); assert.deepEqual(h.bakfra, { p: 'd', plass: 4, post: 3, sist: true }); }
{ const S = lag([{ a: 10, b: 5 }]); S.spillere.c = { poeng: 7, stat: undefined }; loggfor(S); const h = historie(S); assert.deepEqual(h.logg.at(-2), [10, 5, 0], 'den som kom sent, står på null før'); }
{ const h = historie(lag([{ a: 10, b: 20, c: 30 }], { a: { stj: 500, tapt: 90 }, b: { tapt: 90, rett: 3 }, c: { rett: 3, rask: 1 } })); assert.deepEqual(h.priser, [{ k: 'tyv', p: 'a', v: 500 }, { k: 'uflaks', p: 'b', v: 90 }, { k: 'bok', p: 'c', v: 3 }], 'én pris til hver, og den med færrest poeng går foran'); }
console.log('HISTORIE OK');
