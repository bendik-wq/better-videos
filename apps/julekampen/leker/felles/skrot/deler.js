// Skrotet man bygger av. Felles for alle byggelekene (raketten, hoppet og flåten), så en del man kjenner fra én lek, oppfører seg likt i den neste.
// b×h: ruter i byggetegningen når framover er opp. o: delen står alltid rett opp. Ellers snus den med fartsretningen.
// m: masse. F og T: skyv og brennetid. fare: sjansen for at den går i lufta. cf og cs: luftmotstand forfra og fra siden (stor cs styrer og bærer).
// nese: hvor spiss den er (lavt er bra). loft: løft fra helium. flyt: oppdrift i vann. e: sprett. mu: friksjon mot snø (lavt er glatt). feste: hvor godt den sitter.
const d = (n, b, h, m, slag, x) => ({ n, b, h, m, slag, cf: b, cs: .55 * h, nese: 1, e: .22, mu: .42, feste: 1, flyt: .5, ...x });
export const DELER = {
  brus: d('Ristet brusflaske', 1, 1, 3, 'motor', { F: 235, T: 1.1, skum: 1, si: 'Kort og hissig' }),
  fyrverkeri: d('Nyttårsraketter', 1, 2, 5, 'motor', { F: 500, T: 1.45, fare: .24, feste: .9, si: 'Sterkest av alle. Kan smelle!' }),
  stovsuger: d('Støvsuger', 1, 1, 8, 'motor', { F: 132, T: 5, si: 'Svak, men holder ut' }),
  foner: d('Hårføner', 1, 1, 1.5, 'motor', { F: 30, T: 5, cf: .7, si: 'Bittelitt vind, nesten vektløs' }),
  lovblaser: d('Løvblåser', 1, 2, 7, 'motor', { F: 230, T: 2.8, si: 'Jevn og god' }),
  slukker: d('Brannslukker', 1, 2, 12, 'motor', { F: 520, T: 1.9, feste: 1.3, skum: 1, si: 'Tung, men råsterk' }),
  grot: d('Grøtkjele', 1, 1, 9, 'motor', { F: 440, T: 2.3, puls: 1, skum: 1, si: 'Hoster og spruter' }),
  vifte: d('Bordvifte', 1, 1, 3, 'motor', { F: 46, T: 7, cf: 1.2, si: 'Svak, men gir seg ikke' }),
  do: d('Do med trykk', 1, 1, 15, 'motor', { F: 760, T: .6, o: 1, feste: 1.3, flyt: .3, skum: 1, si: 'Ett skikkelig drag i snora' }),
  kjegle: d('Trafikkjegle', 1, 1, 2.5, 'nese', { nese: .22, cs: .4, si: 'Spiss og fin foran' }),
  lue: d('Nisselue', 1, 1, .8, 'nese', { nese: .4, cs: .3, feste: .8, si: 'Lett, og ganske spiss' }),
  stjerne: d('Toppstjerne', 1, 1, 1.6, 'nese', { nese: .45, cs: .35, si: 'Pynter på en katastrofe' }),
  gulrot: d('Kjempegulrot', 1, 2, 5, 'nese', { nese: .14, cs: .7, flyt: 1, si: 'Spissest av alle' }),
  spade: d('Stekespader', 1, 1, 1.5, 'finne', { cf: .14, cs: 1.25, si: 'Holder kursen' }),
  ski: d('Ski', 1, 3, 4, 'finne', { cf: .12, cs: 2, mu: .03, feste: 1.2, flyt: 1.5, si: 'Styrer, og glir på snøen' }),
  strykebrett: d('Strykebrett', 1, 3, 8, 'finne', { cf: .2, cs: 3.6, mu: .2, si: 'En ordentlig vinge' }),
  pizza: d('Pizzaeske', 1, 1, .8, 'finne', { cf: .12, cs: 1.7, feste: .55, flyt: .8, si: 'Stor vinge, dårlig lim' }),
  juletre: d('Juletre', 1, 2, 6, 'finne', { o: 1, cf: .7, cs: 1.9, nese: .6, flyt: 1.2, si: 'Styrer som halen på ei skjære' }),
  ballong: d('Heliumballonger', 1, 2, .4, 'topp', { o: 1, cf: .9, cs: 1.1, nese: .8, loft: 62, feste: .7, e: .6, flyt: 2, si: 'Løfter litt hele veien' }),
  madrass: d('Luftmadrass', 1, 3, 1.6, 'finne', { cf: .3, cs: 2.7, e: .55, feste: .6, flyt: 6, mu: .25, si: 'Svever, flyter og spretter' }),
  isopor: d('Isoporboks', 1, 1, .6, 'kropp', { o: 1, feste: .6, flyt: 4, si: 'Lett som ingenting' }),
  badeand: d('Badeand', 1, 1, 1.5, 'bunn', { o: 1, e: .82, feste: 1.6, flyt: 3, nese: .7, si: 'Spretter når den lander' }),
  tonne: d('Blåtønne', 1, 1, 4, 'kropp', { o: 1, feste: 1.4, e: .4, flyt: 5, si: 'Solid, og flyter godt' }),
  trampoline: d('Trampoline', 2, 1, 9, 'bunn', { o: 1, e: 1.02, feste: 2.4, flyt: .6, si: 'Lander du på den, flyr du igjen' }),
  fjaer: d('Madrassfjær', 1, 1, 2.2, 'bunn', { o: 1, e: .9, feste: 1.8, flyt: .1, si: 'Boing!' }),
  hjul: d('Barnevognhjul', 1, 1, 2.6, 'bunn', { o: 1, mu: .05, e: .45, feste: 1.3, flyt: .4, si: 'Triller videre etter landing' }),
  akebrett: d('Akebrett', 2, 1, 1.6, 'bunn', { o: 1, mu: .04, cs: 1.3, cf: 1.1, feste: 1.2, flyt: 2, si: 'Glir langt når du lander' }),
  badekar: d('Badekar', 2, 1, 22, 'bunn', { o: 1, mu: .1, feste: 2.2, flyt: 11, cf: 1.9, si: 'Fryktelig tungt. Men staselig' }),
  sofa: d('Sofa', 2, 1, 18, 'kropp', { o: 1, e: .5, feste: 1.6, flyt: 3, cf: 2.1, si: 'Behagelig vei til bunnen' }),
  tv: d('Gammel TV', 1, 1, 13, 'topp', { o: 1, feste: 1.2, flyt: .4, si: 'Tung. Bra ballast foran' }),
  sekk: d('Kullnissens sekk', 1, 1, 3, 'joker', { o: 1, feste: 1.3, flyt: 1, si: 'Hva som helst kan være oppi' }),
  laken: d('Laken på kosteskaft', 1, 2, 1.6, 'topp', { o: 1, cf: .9, cs: 2.4, seil: 4, feste: .6, flyt: .5, si: 'Seil. Fanger all vind' }),
};
export const IDER = Object.keys(DELER), KODE = Object.fromEntries(IDER.map((id, i) => [id, String.fromCharCode(i < 26 ? 97 + i : 39 + i)])), ID = Object.fromEntries(Object.entries(KODE).map(([id, k]) => [k, id])); // én bokstav per del, så en hel farkost blir en kort tekst
// Byggetegningene. kjerne er setet, og figuren stikker opp i ruta over. fram: hvilken vei motorene skyver.
export const RUTER = { rakett: { B: 5, H: 7, kj: [2, 2], fram: 'opp' }, hopp: { B: 7, H: 5, kj: [3, 1], fram: 'hoyre' }, flaate: { B: 7, H: 5, kj: [3, 1], fram: 'hoyre' } };
export const MAKS = 10; // deler på én farkost
export const maal = (id, fram) => { const q = DELER[id]; return fram === 'hoyre' && !q.o ? [q.h, q.b] : [q.b, q.h]; }; // ruter i bredden og høyden slik delen står i tegningen

// En farkost er en liste [[id, x, y, teip]], der x, y er ruta nederst til venstre. På ledningen er den en tekst med fire tegn per del.
export const pakk = f => f.map(([id, x, y, t]) => KODE[id] + x + y + (t ? 1 : 0)).join('');
export const pakkUt = s => (s.match(/.{4}/g) || []).map(q => [ID[q[0]], +q[1], +q[2], +q[3]]).filter(q => q[0]);
export const ruter = (id, x, y, fram) => { const [b, h] = maal(id, fram), l = []; for (let i = 0; i < b; i++) for (let j = 0; j < h; j++) l.push((x + i) * 10 + y + j); return l; };
const kjerneRuter = R => [R.kj[0] * 10 + R.kj[1], R.kj[0] * 10 + R.kj[1] + 1];
export const opptatt = (R, f) => new Set([...kjerneRuter(R), ...f.flatMap(q => ruter(q[0], q[1], q[2], R.fram))]);
const nabo = c => [c + 10, c - 10, c % 10 < 9 ? c + 1 : -1, c % 10 ? c - 1 : -1];
// Kan delen stå her? Innenfor tegningen, i ledige ruter og inntil noe som allerede sitter.
export function passer(R, f, id, x, y, opt = opptatt(R, f)) {
  if (!Number.isInteger(x) || !Number.isInteger(y)) return false; const [b, h] = maal(id, R.fram); if (x < 0 || y < 0 || x + b > R.B || y + h > R.H) return false;
  const l = ruter(id, x, y, R.fram); return !l.some(c => opt.has(c)) && l.some(c => nabo(c).some(n => opt.has(n)));
}
// Delene som henger sammen med setet, direkte eller gjennom andre. Resten er løse.
export function sitter(R, f) {
  const fast = new Set(kjerneRuter(R)), inne = new Set(); let ny = true;
  while (ny) { ny = false; f.forEach((q, i) => { if (inne.has(i)) return; const l = ruter(q[0], q[1], q[2], R.fram); if (l.some(c => nabo(c).some(n => fast.has(n)))) { inne.add(i); l.forEach(c => fast.add(c)); ny = true; } }); }
  return inne;
}
// Deler skrives [nr, id, x, y, teip] på tegnebrettet. fastAv: de som henger på setet. settPaa: farkosten etter at en del er satt på (null hvis den ikke får plass).
// Delen må stå inntil noe som sitter fast uten den, ellers faller begge. Løse deler som er i veien eller blir hengende i lufta, faller av.
const uten = c => c.map(q => q.slice(1));
export const fastAv = (R, c) => { const inne = sitter(R, uten(c)); return c.filter((_, i) => inne.has(i)); };
export function settPaa(R, c, ny) {
  const fast = fastAv(R, c); if (!passer(R, uten(fast), ny[1], ny[2], ny[3])) return null; const tatt = new Set(ruter(ny[1], ny[2], ny[3], R.fram));
  const etter = fastAv(R, [...c.filter(q => fast.includes(q) || !ruter(q[1], q[2], q[3], R.fram).some(r => tatt.has(r))), ny]); return { c: etter, falt: c.filter(q => !etter.includes(q)) };
}
// Hvor er det lurt å sette delen? Brukes når man bare trykker på den i haugen. Motorer bakerst, spisser foran, vinger på hver sin side.
export function lurPlass(R, f, id) {
  const opt = opptatt(R, f), [b, h] = maal(id, R.fram), opp = R.fram === 'opp', s = DELER[id].slag, kx = R.kj[0] + .5, ky = R.kj[1] + 1; let best = null, beste = -1e9;
  const side = f.reduce((a, q) => { const [w, hh] = maal(q[0], R.fram); return a + DELER[q[0]].m * (opp ? q[1] + w / 2 - kx : q[2] + hh / 2 - ky); }, 0); // tyngst på venstre (under) eller høyre (over) side?
  for (let x = 0; x <= R.B - b; x++) for (let y = 0; y <= R.H - h; y++) {
    if (!passer(R, f, id, x, y, opt)) continue; const cx = x + b / 2 - kx, cy = y + h / 2 - ky, fr = opp ? cy : cx, tv = opp ? cx : cy, skjev = Math.abs(side + DELER[id].m * tv) * .12, inntil = ruter(id, x, y, R.fram).reduce((a, c) => a + nabo(c).filter(n => opt.has(n)).length, 0) * .15;
    const p = s === 'motor' ? -fr * 1 - Math.abs(tv) * 1.1 - skjev : s === 'nese' ? fr * 1.3 - Math.abs(tv) * 2.5 : s === 'topp' ? (opp ? fr - Math.abs(tv) * 1.5 : cy * 2 - Math.abs(cx)) : s === 'finne' ? (opp ? Math.abs(tv) * .3 - fr * .8 - skjev : -Math.abs(cy + 1) - fr * .3) : s === 'bunn' ? (opp ? -fr * .8 - Math.abs(tv) : -cy * 2 - Math.abs(cx) * .4) : -Math.abs(fr) * .5 - Math.abs(tv) - skjev;
    if (p + inntil > beste + 1e-9) { beste = p + inntil; best = [x, y]; }
  }
  return best;
}
