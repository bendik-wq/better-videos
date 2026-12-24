// Bøyer adjektiver på bokmål: boy('gammel', 'p') gir «gamle», og grunnform('gamle') gir «gammel».
// Formene: m (en ___ mann), f (ei ___ kake), n (et ___ hus), b (den/det/min ___ …) og p (mange ___ …).
// Reglene er prøvd mot alle adjektivene i Norsk ordbank (Språkrådet og UiB).
import { KJENTE, NOMEN, STYGT } from './ord.js';

const stav = o => (o.match(/[aeiouyæøåé]+/g) || []).length, R = l => new RegExp(`(?:${l})$`);
const EGNE = { liten: ['lita', 'lite', 'lille', 'små'], annen: ['anna', 'annet', 'andre', 'andre'], egen: ['egen', 'eget', 'egne', 'egne'], feil: ['feil', 'feil', 'feil', 'feil'], digg: ['digg', 'digg', 'digge', 'digge'], feik: ['feik', 'feik', 'feike', 'feike'], gammal: ['gammal', 'gammalt', 'gamle', 'gamle'] }; // f, n, b, p
// Får aldri noen ending: rosa, stille, gratis, sexy, macho og ord som gammeldags og toetasjes.
const FAST = R('[eaoéwc]|[^a]u|[^re]i|(?:^|[^f])ri|[^aeiouyæøåsk]s|[a-zæøå]{3}es|gratis|remis|kaputt|kanon|^pjusk|cool|^slutt|^kvitt|^ok|^tiptopp|splendid|allround|^punk|chill|nice|^hot|^fake|^vegan');
const FAST_Y = o => /[^ø]y$/.test(o) && stav(o) > 1 && !/(?:splitter|hel|fonkel|nesten|spiker|så|halv)ny$/.test(o), BOY_S = /(?:tilfreds|intens|nifs|suspens)$/;
const D_MED_T = R('rød|raud|(?:^|[^o])blid|blind|blond|bred|god|død|daud|hard|kald|gild|mild|^vid|[^a-z]vid|[^r]svid|vond|^ond|rund|strid|bold|vred|^led|kjed|vand|prud|gold'); // rødt og godt, men solid, glad, fremmed og fornøyd
const T_DOBBEL = R('hvit|kvit|våt|bløt|blaut|søt|(?:^|kjempe|mid[dt]els|halv|super|smell|blek|lys)fe[i]?t|het|heit|flat|møt'); // hvitt, vått, søtt, fett, flatt
const SK_MED_T = R('fersk|frisk|rask|barsk|morsk|falsk|besk|harsk|trosk|beisk|karsk|dorsk|lumsk|brysk|kysk|grisk|^bisk|slesk'); // ferskt og friskt, men norsk, fantastisk og glupsk
const TOR_E = R('kret|obsolet|asket|plet|propret|^fet|feit|[^aeiouyæøå]het|heit|sublet|^let|adret'); // trykk på siste: diskrete og komplette
const MM = R('som|dum|^tom|[^a]tom|slem|stram|grim|grom|vem|lam|klam|[^g]ram|øm|from|krum|stum|skum|trim|nem|svim|gram|skam|^tam|[^s]tam|vom|^lum|^rom');
const EDE = R('elsk|fortryll|forheks|ugl|sjarmer|elsk|sminkt?|avled|ønsk|vask|lag|farg|form|strikk|barber|pakk|krydr|forvirr|parfymer|vaksiner|punkter|belag|temm|kok|øv|skap|trent');
const STERK = 'bund|drev|fross|skår|strøk|trukk|komm|brukk|knep|spunn|stukk|truff|bår|krøp|rev|skrev|stjål|drukk|sunk|sprukk|sprung|tvung|slupp|grep|vunn|kår|hold|spre|løp|svik|gitt|bedr', STERK_ET = R(`(?:${STERK})et`), STERK_EN = R('(?:bund|skår|strøk|skrev|sprung|stjål|spunn|svunn|vunn|tvunn|brukk|slupp|knep|grep|trukk|drev)en');
const HEL_EN = R('[aeiouyæøå]en|(?:^|[^aeiouyæøå]|e)ren|^uren|(?:^|kjempe|super|drit|u|kjekk)pen|^sen|[^aeiouyæøå]klen|^klen|gemen|(?:homo|foto|endo|exo|ekso|pato|psyko|cancero|ero|auto|andro|muta|anti|hydro|halo)gen|monden|^ben|snorben|konven');

function neuter(o) {
  if (/ig$/.test(o)) return /eig$/.test(o) ? o + 't' : o; // farlig, men feigt og seigt
  if (/sk$/.test(o)) return SK_MED_T.test(o) ? o + 't' : o; // komisk, men ferskt
  if (/t$/.test(o)) return T_DOBBEL.test(o) ? o + 't' : o;
  if (/d$/.test(o)) return !/dd$/.test(o) && D_MED_T.test(o) ? o + 't' : o;
  if (/(?:ei|au|øy|ai|oi)$/.test(o)) return o + 't';
  if (/[iyæøå]$/.test(o)) return /^(?:kry|sky)$|[^a-z]sky$/.test(o) ? o : o + 'tt'; // nytt, blått, sprøtt, fritt
  if (STERK_EN.test(o)) return o.slice(0, -1) + 't'; // skrevet, frosset
  if (/(?:hv|kv|kr|st)ass$/.test(o)) return o.slice(0, -1) + 't';
  if (/(?:full|ss)$/.test(o)) return o + 't'; // fullt og spisst, men snilt, grønt og tørt
  return (/([^aeiouyæøå])\1$/.test(o) ? o.slice(0, -1) : o) + 't';
}
function flertall(o) {
  if (/[åø]$/.test(o)) return o; // blå, grå, rå, sprø
  if (/et$/.test(o) && stav(o) > 1 && !TOR_E.test(o)) { const s = o.slice(0, -2); return STERK_ET.test(o) ? s.replace(/(ss|kk|ff|pp|mm)$/, x => x[0]) + (/nn$/.test(s) ? 'e' : 'ne') : s + (EDE.test(s) ? 'ede' : 'ete'); }
  const m = /^(.*[aeiouyæøå])([^aeiouyæøå]+)e([lnr])$/.exec(o);
  if (m && !HEL_EN.test(o)) { const s = m[2].replace(/([^aeiouyæøå])\1$/, '$1'); return m[1] + (m[3] === 'n' && /nn$/.test(m[2]) ? 'n' : s) + m[3] + 'e'; } // gamle, sultne, vakre
  if (/m$/.test(o) && MM.test(o)) return o + 'me';
  return o + 'e';
}
export function bareEtt(o, form) { // bøyer ett ord som står i grunnform
  if (form === 'm') return o;
  for (const e in EGNE) if (o === e || e === 'liten' && /^(?!.*(?:slit|spliten)).+liten$/.test(o)) return o.slice(0, -e.length) + EGNE[e]['fnbp'.indexOf(form)];
  if (form === 'f' || FAST.test(o) && !BOY_S.test(o) && !(form !== 'n' && /dags$/.test(o)) || FAST_Y(o)) return o;
  return form === 'n' ? neuter(o) : flertall(o);
}
// «full av ost» bøyes i det første ordet, «litt for varm» i det siste.
const deler = o => { const w = o.split(' '), i = w.findIndex((x, i) => i && /^(?:av|i|på|med|som|til|uten|etter|under|over|mot|fra|og|eller)$/.test(x)); return [w, i > 0 ? i - 1 : w.length - 1]; };
export function boy(ord, form) { const [w, i] = deler(String(ord)); if (form === 'm') return w.join(' '); const og = w.indexOf('og'); w[i] = bareEtt(w[i], form); if (og > 0 && og === i + 1 && w[og + 1]) w[og + 1] = bareEtt(w[og + 1], form); return w.join(' '); }

// Baklengs: «stort», «store» og «stor» er samme ord.
const BAK = new Map(); for (const o of KJENTE) BAK.set(o, o); for (const f of 'nbpf') for (const o of KJENTE) { const x = bareEtt(o, f); if (!BAK.has(x)) BAK.set(x, o); }
for (const [x, o] of Object.entries({ vesle: 'liten', gærne: 'gæren', godt: 'god', mye: 'mye', beste: 'best', største: 'størst' })) BAK.set(x, o);
const HALE = [[/(..)(?:ige|igt)$/, '$1ig'], [/(..)(?:iske|iskt)$/, '$1isk'], [/(..)løs[te]$/, '$1løs'], [/(..)full[te]$/, '$1full'], [/(..)som(?:t|me)$/, '$1som'], [/(...)bar[te]$/, '$1bar'], [/(..)ell?[te]$/, '$1ell'], [/(..)øs[te]$/, '$1øs'], [/(..)iv[te]$/, '$1iv'], [/(..)(an|en)te$/, '$1$2t'], [/(..)ær[te]$/, '$1ær'], [/(..)erte$/, '$1ert'], [/(..)ede$/, '$1et'], [/(..)al[te]$/, '$1al']];
function ettGrunn(o) {
  if (BAK.has(o)) return BAK.get(o);
  for (let i = 2; i < o.length - 3; i++) { const s = o.slice(i); if (BAK.has(s) && !(s.length < 4 && s === BAK.get(s))) return o.slice(0, i) + BAK.get(s); } // kjempestore → kjempestor
  if (/(?:ete|ende|a)$/.test(o)) return o;
  for (const [r, til] of HALE) if (r.test(o)) return o.replace(r, til);
  return o;
}
export function grunnform(ord) { if (NOMEN[ord]) return NOMEN[ord]; const [w, i] = deler(ord); w[i] = ettGrunn(w[i]); return w.join(' '); }

// Det som kommer fra mobilen: bare bokstaver, mellomrom og bindestrek, små bokstaver og høyst 22 tegn.
export function rens(v) { return typeof v !== 'string' ? '' : v.normalize('NFC').toLowerCase().replace(/[^a-zæøåéèêóòôüäöáàíúñ -]/g, ' ').replace(/ä/g, 'æ').replace(/ö/g, 'ø').replace(/-{2,}/g, '-').replace(/\s+/g, ' ').replace(/^(?:en|ei|et|den|det|de|veldig) (?=\S)/, '').replace(/^[ -]+|[ -]+$/g, '').slice(0, 22).trim(); }
export const stygt = o => STYGT.test(o.replace(/[ -]/g, ''));
