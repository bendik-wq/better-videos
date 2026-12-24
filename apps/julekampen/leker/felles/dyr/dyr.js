// Dyrene man kan adoptere. Deles av «Adopter et dyr» (leker/dyr) og «Dyretoget» (leker/tog), så dyret følger spilleren gjennom hele kvelden.
// Nummeret i lista er dyrets d. Id-en er også navnet på delene i modellen: dyr_<id>_kropp, _hode, _kjeve, _hale, _fram, _bak og _lokk.
// kraft: navnet på superkraften. om: hva den gjør når dyrene slåss. tog: hva den gjør på toget.
export const DYR = [
  { id: 'hund', navn: 'Hund', den: 'hunden', farge: '#c98a4b', lys: '#f0bd7e', mork: '#6b4220', kraft: 'Kraftbitt', om: 'Stjeler mye mer når den angriper', tog: 'Tar poeng fra hvert tog den møter på brua', navnene: ['Vaffel', 'Pølse', 'Kaptein Voff', 'Frøken Snute', 'Kladdekake'] },
  { id: 'katt', navn: 'Katt', den: 'katten', farge: '#8b93b8', lys: '#c4cbe6', mork: '#454b6b', kraft: 'Ni liv', om: 'Den første som prøver seg på den, bommer', tog: 'Ramler brua, lander den på beina første gang', navnene: ['Fiskekake', 'Sir Mjau', 'Sukkerlabb', 'Dronning Dott', 'Makrell'] },
  { id: 'rev', navn: 'Rev', den: 'reven', farge: '#ee7420', lys: '#ffb06a', mork: '#8a3a08', kraft: 'Listig', om: 'Sniker seg forbi vaktdyr', tog: 'Ser hvor mange som er på vei til hver bru', navnene: ['Lurifaks', 'Rødtopp', 'Smygfinn', 'Tyvtitt', 'Fru Flamme'] },
  { id: 'pinnsvin', navn: 'Pinnsvin', den: 'pinnsvinet', farge: '#a2785a', lys: '#dcb997', mork: '#4c3423', kraft: 'Pigger', om: 'Den som angriper, får bare halvparten', tog: 'Henger fast i brua og får halvparten selv om den ramler', navnene: ['Nåla', 'Stikkelsbær', 'Piggfrid', 'Kaktus', 'Tannpirker'] },
  { id: 'skunk', navn: 'Skunk', den: 'skunken', farge: '#5b5470', lys: '#b9b2d2', mork: '#1f1a2e', kraft: 'Verdens verste tiss', om: 'Tisset tar dobbelt så mye', tog: 'Stinker så ett tog snur når brua er full', navnene: ['Parfyme', 'Rosenduft', 'Fru Eim', 'Tåfis', 'Luftveksling'] },
  { id: 'elg', navn: 'Elg', den: 'elgen', farge: '#7a4f2c', lys: '#b98a5c', mork: '#3d2412', kraft: 'Innsjøen', om: 'Når den tisser, blir alle våte', tog: 'Teller som to tog, men får dobbelt', navnene: ['Brakar', 'Skogens Knut', 'Store-Berit', 'Bulldoser', 'Ekspedisjonssjefen'] },
  { id: 'gris', navn: 'Gris', den: 'grisen', farge: '#f08a9b', lys: '#ffc3cc', mork: '#a84457', kraft: 'Elsker gjørme', om: 'Blir den tisset på, tjener den på det', tog: 'Ramler den i elva, får den poeng for badet', navnene: ['Ribbe', 'Sylte', 'Trynebolla', 'Prinsesse Nøff', 'Svor'] },
  { id: 'kanin', navn: 'Kanin', den: 'kaninen', farge: '#e8dccb', lys: '#fff8ee', mork: '#9a8a74', kraft: 'Blir flere', om: 'Får en unge og poeng hver gang ingen angriper den', tog: 'Er så lett at den ikke teller med på brua', navnene: ['Hoppsan', 'Gulrota', 'Dunball', 'Øyvind Øre', 'Sprettert'] },
];
export const [HUND, KATT, REV, PINNSVIN, SKUNK, ELG, GRIS, KANIN] = [0, 1, 2, 3, 4, 5, 6, 7];
// Portrettene ligger i ett bilde, /dyr.webp: fire i bredden, to i høyden, i samme rekkefølge som lista. Stilen .dyrhode ligger i felles/dyr/*.css.
export const hode = (d, klasse = '') => `<i class="dyrhode ${klasse}" style="background-position:${d % 4 * 33.3333}% ${d > 3 ? 100 : 0}%"></i>`;

// --- Kjæledyrene på serveren, like i alle dyrelekene ---
// De ligger i k.show.dyr = { pid: { d, n, fin } } og lever så lenge rommet lever. d: hvilket dyr, n: nummeret i navnene, fin: -100 (vanstelt) til 100 (supersexy).
export const kjeledyr = (k, pid) => (k.show.dyr ||= {})[pid] || null;
export const kjeledyrnavn = v => DYR[v?.[0]]?.navnene[v[1]] || ''; // v er [d, n, fin] fra dyrene()
// Et dyr som ble middag i Dyreutstillingen, har sp: 1 og går igjen resten av showet. Da er det et ettall til slutt: [d, n, fin, 1].
// Det TV-en og mobilene får: { pid: [d, n, fin] }. Legg det i L og send det i apent(L), og kall k.apentEndret() når noen adopterer.
export const dyrene = k => Object.fromEntries(k.pids.filter(p => kjeledyr(k, p)).map(p => { const v = kjeledyr(k, p); return [p, [v.d, v.n, v.fin, ...(v.sp ? [1] : [])]]; }));
export function adopter(k, pid, d) {
  if (!Number.isInteger(d) || !DYR[d]) return null; const alle = k.show.dyr ||= {}; if (alle[pid]?.d === d) return alle[pid];
  const tatt = Object.entries(alle).filter(([p, v]) => p !== pid && v.d === d).map(([, v]) => v.n), ledig = DYR[d].navnene.map((_, i) => i).filter(i => !tatt.includes(i)), l = ledig.length ? ledig : DYR[d].navnene.map((_, i) => i);
  return alle[pid] = { d, n: l[k.tilfeldig(l.length)], fin: 0 };
}
// Hvordan dyret blir behandlet, vises på det resten av kvelden: tisset på og ramlet i elva trekker ned, vask og børsting trekker opp.
export function stell(k, pid, endring) { const v = kjeledyr(k, pid); if (v) v.fin = Math.max(-100, Math.min(100, Math.round(v.fin + endring))); }
// De som ikke rakk å velge, får et dyr av den sorten færrest har.
export function delUtResten(k) { for (const p of k.pids) if (!kjeledyr(k, p)) { const a = DYR.map((_, d) => k.pids.filter(q => kjeledyr(k, q)?.d === d).length), min = Math.min(...a); adopter(k, p, k.stokk(a.map((x, d) => (x === min ? d : -1)).filter(d => d >= 0))[0]); } }
// Adopsjonsfasen. ad = nyAdopsjon(ms) i start. Mobilen sender { dyr: nummer }. Ferdig når tida er ute, eller litt etter at alle som er tilkoblet har et dyr.
export const nyAdopsjon = (ms = 20000, minst = 5000) => ({ til: ms, minst, sist: 0 });
export function adopsjonInn(k, ad, pid, v, t) { if (!v || typeof v !== 'object' || !Number.isInteger(v.dyr) || kjeledyr(k, pid)?.d === v.dyr || !adopter(k, pid, v.dyr)) return false; ad.sist = Math.round(t); return true; }
export function adopsjonFerdig(k, ad, t) { const her = k.pids.filter(k.paa); if (t < ad.til && !(t > ad.minst && t > ad.sist + 2500 && her.length && her.every(p => kjeledyr(k, p)))) return false; delUtResten(k); return true; }
