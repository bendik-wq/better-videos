// Det Kullnissen sier om hvert bilde. Grunnen kommer fra dommer.js, så dommen passer til det man ser.
// {B} hesten med stor bokstav, {b} hesten, {u} en hest, {o} hest, {k}/{K} den, {farge} fargen det er for mye av. * er bare for dyr, # bare for ting.
import { MOTIV, stor } from './motiver.js';
const FARGE = ['svart', 'rødt', 'gult', 'grønt', 'blått', 'brunt'];
export const R = {
  tomt: ['Et blankt ark er ikke stygt. Det er latskap.', 'Her er det ingenting. Ikke engang noe stygt.', 'Tomt ark. Kunstneren var visst ute og spiste.'],
  pent: ['Altfor pent! Jeg kjente et snev av glede.', '{B} er jo helt fin. Hva slags museum tror du dette er?', 'Så nydelig at jeg ble uvel. Fy!', 'Dette kunne ha hengt hos tannlegen.', 'Rene streker og riktig fasong. Jeg er dypt skuffet.', 'Så pent at jeg må ha en kald klut på panna.', 'Noen har øvd. Det er juks.', 'Bestemor ville hengt den på kjøleskapet. Det er ikke skryt.', 'Jeg fant ingen feil. Det er den største feilen.', 'Du har talent. Jeg beklager.', 'Alt sitter der det skal. Uff, uff, uff.', 'Vakker som en julesang. Vekk med den!', 'Dette er kunst. Vi ville ha det motsatte.', 'Nydelig. Æsj.'],
  middels: ['Litt stygt. Som en sokk med hull i.', 'Halvstygt er også halvpent. Skjerpings!', 'Jeg så straks at det var {u}. Det var dumt.', 'Stygt til hverdags, men ikke til jul.', 'Nesten stygt nok til å henge på do.', 'Her har noen tegnet pent og stygt på samme tid.', 'Jeg har sett verre. Jeg har jo et speil.'],
  stygt: ['Herlig stygt! Tapetet har begynt å flasse.', 'Dette bildet bør henge med ryggen fram.', 'Jeg har sett penere ting i avløpet.', 'Så fælt at rammen ber om å få gå hjem.', 'Alt er på feil plass. Jeg elsker det.', '{B} ser ut som et uhell i kjelleren.', '*Er det hodet eller rumpa? Nei, ikke svar.', '*Dyrlegen har sett bildet. Dyrlegen har sluttet.', '*{B} ber pent om å få slippe.', '#Satt sammen uten bruksanvisning, ser jeg.', '#Her mangler det bare et varselskilt.'],
  grusomt: ['Et mesterverk av elendighet! Jeg gråter.', 'Grusomt! Det skal henge over sofaen min.', 'Så stygt at klokka på veggen stoppet.', 'I hundre år har jeg ventet på noe så fælt.', 'Ikke rør det! Det er perfekt forferdelig.', 'Vaktene har bedt om fri resten av uka.', 'Så ille at museet må stenge på fredag.'],
  skjelv: ['Er dette tegnet oppå en vaskemaskin?', '{B} har visst stått ute i tjue minus.', 'Tegnet med venstre fot i et jordskjelv. Herlig!', 'Strekene skjelver. Nå gjør jeg det også.', 'Så skjelven strek har jeg ikke sett siden geleen i fjor.'],
  farge: ['Så mye {farge} har ingen {o} fortjent.', 'Fargene krangler, og alle taper.', '{B} har visst falt i et malingsspann.', 'Fargevalget ga meg vondt i tennene.', 'Hvem fant på så mye {farge}? Jeg vil bare snakke.'],
  bred: ['{B} er visst kjørt over av brøytebilen.', 'Så bred! {K} må gå sidelengs gjennom døra.', 'Flat og fæl, som en pannekake med ansikt.'],
  hoy: ['{B} er strukket i begge ender.', 'Lang og tynn, som spagetti med problemer.', 'Noen har dratt {b} gjennom et nøkkelhull.'],
  mangler: ['Halve {b} mangler. Resten burde også ha manglet.', 'Resten av {b} kommer visst i posten.', 'Uferdig, skjevt og trist. Bravo!', 'Her mangler det noe. Omtrent alt.'],
  ekstra: ['Hva er alt det rare rundt? Smitter det?', '{B} har fått ting som ingen {o} skal ha.', 'Her er det streker som burde sittet i fengsel.', 'Mye rart på ett ark. Nesten for mye. Nesten.'],
  liten: ['Så liten! Er {b} redd for publikum?', 'Jeg måtte ha lupe. Det angrer jeg på.', 'Bitteliten, og likevel for stor.'],
  rabbel: ['Er det et garnnøste? En storm? Er det {u}? Nei.', 'Stygt, ja. Men hvor ble det av {b}?', 'Ren krusedull. Litt må det da ligne!', 'Pennen har visst hatt et raserianfall.'],
  lite: ['Én strek til, og vi hadde hatt to.', 'Veldig moderne. Veldig lite.', 'Var det tomt for maling, eller tomt for tanker?', 'Er det ferdig? Var det i det hele tatt begynt?'],
};
export const fyll = (t, i, farge = 0) => { const m = MOTIV[i]; return t.replace(/^[*#]/, '').replace(/\{(\w+)\}/g, (_, n) => ({ B: stor(m.b), b: m.b, u: m.u, o: m.o, k: m.k, K: stor(m.k), farge: FARGE[farge] })[n]); };
// d er dommen, brukt er replikkene som alt er sagt (listen vokser), rnd gir 0 til 1
export function replikk(i, d, brukt, rnd) {
  const m = MOTIV[i], pass = l => l.filter(t => t[0] === '*' ? m.d : t[0] === '#' ? !m.d : true), grunn = ['tomt', 'pent', 'rabbel', 'lite'].includes(d.g) ? d.g : d.g === 'fasong' ? (d.bred ? 'bred' : 'hoy') : d.g === 'form' ? (d.s < 50 ? 'middels' : 'stygt') : d.g;
  const u = rnd(), puljer = ['tomt', 'pent', 'rabbel', 'lite'].includes(d.g) ? [R[grunn]] : d.s >= 85 ? (u < .42 ? [R.grusomt, [m.x], R[grunn]] : u < .72 ? [[m.x], R.grusomt, R[grunn]] : [R[grunn], R.grusomt]) : d.s >= 50 ? (u < .22 ? [[m.x], R[grunn], R.stygt] : u < .8 ? [R[grunn], R.stygt] : [R.stygt, R[grunn]]) : u < .65 ? [R[grunn], R.middels] : [R.middels, R[grunn]];
  for (const p of puljer) { const l = pass(p).filter(t => !brukt.includes(t)); if (l.length) { const t = l[Math.floor(rnd() * l.length) % l.length]; brukt.push(t); return fyll(t, i, d.farge); } }
  const l = pass(puljer[0]); return fyll(l[Math.floor(rnd() * l.length) % l.length], i, d.farge);
}
