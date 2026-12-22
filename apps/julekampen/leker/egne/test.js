import { bot } from '../felles/kviss.js';
export default { bot, stunder: [900, 6000], rom: { laater: ['Sang en', 'Sang to med et ganske langt navn', 'Tre', 'Fire', 'Fem', 'Seks'].map((t, i) => ['l' + i, t]) }, sjekk: ({ S, ok }) => { ok(new Set(S.lek.valg).size === 4, 'fire ulike svar'); ok(!JSON.stringify(S.lek.valg.length ? {} : S.lek).includes(S.lek.tittel), 'tittelen lekker'); } };
