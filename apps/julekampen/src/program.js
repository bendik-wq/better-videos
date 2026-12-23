// Setter sammen programmet for kvelden. Faste poster (quiz, finale) holdes sammen av leker som trekkes tilfeldig, så ingen to show er like.
// Julekuppet (stjeling) kommer jevnlig og alltid rett før slutten, så ledelsen aldri er trygg. Premiene deles ut før siste spørsmål.
const FART = ['isflak', 'hinder', 'regn', 'tikk', 'lys', 'slede'], TREFF = ['taarn', 'kanon', 'bjeller', 'tau'], HODE = ['husk', 'finn', 'tegn', 'bloff', 'naermest'], SOSIAL = ['rampe', 'auksjon', 'snoball', 'lykke'];
const VET = ['kart', 'delen', 'bilde', 'tema', 'laat'], KUPP = ['kupp', 1], SLUTT = [KUPP, ['premier', 1], ['finale', 1]];
export const PROGRAM = {
  kort: [VET, FART, KUPP, ['flertall', 2], TREFF, VET, ...SLUTT],
  full: [['quiz', 3], VET, FART, KUPP, VET, TREFF, HODE, KUPP, ['flertall', 2], VET, SOSIAL, KUPP, FART, ['sant', 3], VET, TREFF, ...SLUTT],
  maraton: [['quiz', 3], VET, FART, KUPP, HODE, SOSIAL, VET, TREFF, ['flertall', 2], FART, KUPP, VET, HODE, TREFF, SOSIAL, ['sant', 4], FART, KUPP, VET, HODE, TREFF, FART, VET, SOSIAL, KUPP, HODE, ['quiz', 3], TREFF, FART, ...SLUTT],
};
// Slik er lekene sortert i menyen på TV-en.
export const GRUPPER = [['Kunnskap', ['quiz', 'sant', 'naermest', 'egne', ...VET]], ['Fart og treff', [...FART, ...TREFF]], ['Hode og luring', ['husk', 'finn', 'tegn', 'bloff', 'rampe', 'flertall', 'hvem', 'snoball']], ['Stjel', ['kupp', 'tyver', 'pakke', 'delstjel', 'duell', 'premier']], ['Sats', ['rakett', 'hjul', 'bank', 'rein', 'auksjon', 'lykke', 'finale']]];
const ANTALL = { quiz: 4, sant: 4, flertall: 2, finale: 1, lys: 1, slede: 1, husk: 3, snoball: 3, bloff: 2, naermest: 2, lykke: 5 };

// valg: 'kort', 'full', 'maraton' eller en liste med id-er. finnes: { id: { antall?, minSpillere? } }. brukt: leker fra tidligere show i samme rom.
export function lagProgram(valg, finnes, spillere, brukt, stokk) {
  const kan = id => Object.hasOwn(finnes, id) && (finnes[id].minSpillere || 1) <= spillere, post = id => [id, finnes[id].antall || ANTALL[id] || 1];
  if (Array.isArray(valg)) { const l = [...new Set(valg)].filter(kan).map(post); if (l.length) return kan('kupp') && l.length > 1 ? l.flatMap((x, i) => i % 3 === 2 || i === l.length - 1 - (l.at(-1)[0] === 'finale') ? [x, KUPP] : [x]) : l; valg = 'full'; }
  const ut = [], naa = new Set(); let egne = kan('egne'); // har verten lagt inn egne låter, tar de alltid den første kunnskapsplassen
  for (const p of PROGRAM[valg] || PROGRAM.full) {
    if (typeof p[1] === 'number') { if (kan(p[0])) ut.push(p); continue; }
    if (egne && p === VET) { egne = false; ut.push(post('egne')); continue; }
    const mulige = stokk(p.filter(id => kan(id) && !naa.has(id))), id = mulige.find(id => !brukt.includes(id)) || mulige[0]; if (!id) continue;
    naa.add(id); ut.push(post(id));
  }
  const trukket = [...naa]; for (const id of trukket) { const i = brukt.indexOf(id); if (i >= 0) brukt.splice(i, 1); brukt.push(id); }
  while (brukt.length > 14) brukt.shift();
  return ut;
}
