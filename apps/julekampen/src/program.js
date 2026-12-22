// Setter sammen programmet for kvelden. Faste poster (quiz, finale) holdes sammen av leker som trekkes tilfeldig, så ingen to show er like.
const FART = ['isflak', 'hinder', 'regn', 'tikk', 'lys', 'slede'], TREFF = ['taarn', 'kanon', 'bjeller', 'tau'], HODE = ['husk', 'finn', 'tegn', 'bloff', 'emoji', 'naermest'], SOSIAL = ['rampe', 'auksjon', 'snoball', 'lykke'];
export const PROGRAM = {
  kort: [['quiz', 3], FART, ['flertall', 2], TREFF, ['sant', 3], SOSIAL, ['finale', 1]],
  full: [['quiz', 4], FART, ['flertall', 2], TREFF, HODE, ['sant', 4], SOSIAL, FART, HODE, TREFF, SOSIAL, ['quiz', 4], ['finale', 1]],
  maraton: [['quiz', 4], FART, HODE, SOSIAL, TREFF, ['flertall', 2], FART, HODE, TREFF, SOSIAL, ['sant', 4], FART, HODE, TREFF, FART, HODE, SOSIAL, ['quiz', 4], FART, TREFF, HODE, SOSIAL, FART, HODE, ['finale', 1]],
};
const ANTALL = { quiz: 4, sant: 4, flertall: 2, finale: 1, lys: 1, slede: 1, husk: 3, snoball: 3, emoji: 3, bloff: 2, naermest: 2, lykke: 5 };

// valg: 'kort', 'full', 'maraton' eller en liste med id-er. finnes: { id: { antall?, minSpillere? } }. brukt: leker fra tidligere show i samme rom.
export function lagProgram(valg, finnes, spillere, brukt, stokk) {
  const kan = id => Object.hasOwn(finnes, id) && (finnes[id].minSpillere || 1) <= spillere, post = id => [id, finnes[id].antall || ANTALL[id] || 1];
  if (Array.isArray(valg)) { const l = [...new Set(valg)].filter(kan).map(post); if (l.length) return l; valg = 'full'; }
  const ut = [], naa = new Set();
  for (const p of PROGRAM[valg] || PROGRAM.full) {
    if (typeof p[1] === 'number') { ut.push(p); continue; }
    const mulige = stokk(p.filter(id => kan(id) && !naa.has(id))), id = mulige.find(id => !brukt.includes(id)) || mulige[0]; if (!id) continue;
    naa.add(id); ut.push(post(id));
  }
  const trukket = [...naa]; for (const id of trukket) { const i = brukt.indexOf(id); if (i >= 0) brukt.splice(i, 1); brukt.push(id); }
  while (brukt.length > 14) brukt.shift();
  return ut;
}
