// Setter sammen programmet for kvelden. Faste poster (quiz, finale) holdes sammen av leker som trekkes tilfeldig, så ingen to show er like.
// Tyveri og sats kommer jevnlig, og Julekuppet alltid rett før slutten, så ledelsen aldri er trygg. Premiene deles ut før siste spørsmål.
const FART = ['isflak', 'regn', 'tikk', 'lys', 'slede', 'kanon', 'skroll'], HODE = ['husk', 'finn', 'tegn', 'bloff', 'naermest', 'krig'], SOSIAL = ['rampe', 'snoball', 'hvem', 'flertall'];
const STJEL = ['tyver', 'pakke', 'delstjel', 'duell'], SATS = ['rakett', 'hjul', 'bank', 'rein', 'auksjon', 'lykke']; // poengene skifter eier
const BYGG = ['skrot', 'skihopp', 'flaate', 'borg', 'lava']; // bygg noe, og se hvor langt det kommer eller hvor mye det tåler
const DYR = ['dyr', 'tog', 'utstilling', 'baesj', 'promp'], FEST = ['drink', 'adjektiv', 'hundre', 'kunst', 'oppuss']; // kjæledyrene følger spillerne hele kvelden, så «dyr» kommer helst først
// Ferske leker: har rommet ikke spilt dem før, tar de plassene merket ny(…) først, de aller nyeste før de andre. Etterpå går plassen tilbake til den vanlige gruppa.
const NYEST = ['promp', 'borg', 'tavla', 'hundre', 'lava', 'kunst', 'oppuss', 'skroll', 'krig'], NYE = [...DYR, ...FEST], ny = l => Object.assign([...l], { ny: true });
const VET = ['kart', 'delen', 'bilde', 'tema', 'laat', 'tavla'], KUPP = ['kupp', 1], SLUTT = [KUPP, ['premier', 1], ['finale', 1]];
export const PROGRAM = {
  kort: [VET, DYR, ny(BYGG), STJEL, ny(FEST), ny(SATS), ...SLUTT],
  full: [['quiz', 3], DYR, STJEL, ny(BYGG), VET, SATS, ny(FEST), KUPP, ny(HODE), DYR, STJEL, ny(SOSIAL), SATS, ny(FART), VET, ...SLUTT],
  maraton: [['quiz', 3], DYR, STJEL, ny(BYGG), VET, SATS, ny(FEST), KUPP, VET, DYR, ny(SOSIAL), ny(BYGG), STJEL, ['sant', 3], SATS, ny(FART), VET, DYR, KUPP, ny(HODE), STJEL, ny(FEST), VET, SATS, DYR, ny(FART), ['quiz', 3], ny(SOSIAL), BYGG, SATS, ...SLUTT],
};
// Slik er lekene sortert i menyen på TV-en.
export const GRUPPER = [['Kunnskap', ['quiz', 'sant', 'naermest', 'egne', ...VET]], ['Kjæledyr', DYR], ['Fest', FEST], ['Bygg og knus', BYGG], ['Fart og treff', FART], ['Hode og luring', ['krig', 'husk', 'finn', 'tegn', 'bloff', 'rampe', 'flertall', 'hvem', 'snoball']], ['Stjel', ['kupp', 'tyver', 'pakke', 'delstjel', 'duell', 'premier']], ['Sats', ['rakett', 'hjul', 'bank', 'rein', 'auksjon', 'lykke', 'finale']]];
const ANTALL = { quiz: 4, sant: 4, flertall: 2, finale: 1, lys: 1, slede: 1, husk: 3, snoball: 3, bloff: 2, naermest: 2, lykke: 5 };

// valg: 'kort', 'full', 'maraton' eller en liste med id-er. finnes: { id: { antall?, minSpillere? } }. brukt: leker fra tidligere show i samme rom.
export function lagProgram(valg, finnes, spillere, brukt, stokk) {
  const kan = id => Object.hasOwn(finnes, id) && (finnes[id].minSpillere || 1) <= spillere, post = id => [id, finnes[id].antall || ANTALL[id] || 1];
  if (Array.isArray(valg)) { const l = [...new Set(valg)].filter(kan).map(post); if (l.length) return kan('kupp') && l.length > 1 ? l.flatMap((x, i) => i % 3 === 2 || i === l.length - 1 - (l.at(-1)[0] === 'finale') ? [x, KUPP] : [x]) : l; valg = 'full'; }
  const ut = [], naa = new Set(); let egne = kan('egne'); // har verten lagt inn egne låter, tar de alltid den første kunnskapsplassen
  for (const p of PROGRAM[valg] || PROGRAM.full) {
    if (typeof p[1] === 'number') { if (kan(p[0])) ut.push(p); continue; }
    if (egne && p === VET) { egne = false; ut.push(post('egne')); continue; }
    const nytt = l => l.filter(id => kan(id) && !naa.has(id) && !brukt.includes(id)), nyest = p.ny ? nytt(NYEST) : [], fersk = nyest.length ? nyest : p.ny && naa.has('dyr') ? nytt(NYE) : [], mulige = stokk((fersk.length ? fersk : p).filter(id => kan(id) && !naa.has(id))), id = p === DYR && mulige.includes('dyr') && !brukt.includes('dyr') ? 'dyr' : mulige.find(id => !brukt.includes(id)) || mulige[0]; if (!id) continue;
    naa.add(id); ut.push(post(id));
  }
  const trukket = [...naa]; for (const id of trukket) { const i = brukt.indexOf(id); if (i >= 0) brukt.splice(i, 1); brukt.push(id); }
  while (brukt.length > 24) brukt.shift();
  return ut;
}
