// Ordene, sortert fra lett til vanskelig: 'ordet|godkjent|godkjent'. Det første er det som vises. Alle er kontrollert for skrivemåte.
const ORD = `juletre|julegran|grantre|gran
stjerne|julestjerne
snømann|snemann|snøkall
julenisse|nisse
hus
måne|halvmåne
sol
fisk
hjerte|julehjerte
ski|langrennsski
nisselue|lue|topplue|julelue
vott|votte|hanske|lovott
gave|julegave|presang|pakke|julepakke
stearinlys|lys|kubbelys|talglys
eple
bil
båt
snøball
reinsdyr|rein
katt|pus|pusekatt|julekatt
hund
gris|julegris
kopp|krus
bjelle|klokke|julebjelle|dombjelle
pepperkakemann|pepperkake|kakemann
fugl
hest
sau
flagg|norsk flagg
kjelke|slede|akebrett|akeslede
snøfnugg|snøkrystall|iskrystall|snøflak
seng
nøkkel
bok
engel|juleengel
bål|leirbål|ild|flammer
saks
støvel|støvler
julestrømpe|strømpe|sokk|julesokk
isbjørn|bjørn
pingvin
gulrot
kakao|varm sjokolade|sjokolade
troll
hytte|fjellhytte|koie|skihytte
fjell|fjelltopp
julekule|kule|glasskule
skøyter|skøyte
grankongle|kongle
krans|julekrans|dørkrans
sukkerstang|polkagris|peppermyntestang
julekurv|kurv|hjertekurv|flettet kurv
snøskuffe|spade|snøspade|snømåker|spa
brøytebil|snøplog|plog|brøyteplog
hoppbakke|skihopp|skihopping|skihopper
rev|julerev
elg
ugle
skjerf
julekalender|adventskalender|kalender
adventsstake|lysestake|adventslys
istapp
peis|ildsted|peisbål
pipe|skorstein
skistav|stav|staver
nordlys
iglo|igloo|snøhule|snøhus
nøtteknekker
valnøtt|nøtt|hasselnøtt
klementin|mandarin|appelsin
vinterdekk|dekk|hjul|bildekk
isfiske|pilking|isfisking
kirke|julekirke
låve|fjøs|stall
kamel|dromedar
krybbe|julekrybbe
kake|bløtkake|julekake
vaffel|vaffelhjerte
ekorn
hare|kanin
mus|julemus
gavesekk|sekk|nissesekk|julesekk
julekort|kort|brev|postkort
ønskeliste|liste|ønskeseddel
lyslenke|lysslynge|julelys|lenke
lavvo|telt|sametelt
termos|termosflaske|termokanne
skibriller|briller|slalåmbriller
slalåm|alpint|slalåmbakke|utfor
snøbrett|snowboard
ishockey|hockey|hockeykølle
fakkel
lykt|lanterne
julegenser|genser|strikkegenser|ullgenser
strikketøy|strikking|garn|garnnøste|strikkepinner
kjevle|bakerulle
bestemor|mormor|farmor
fyrverkeri|rakett|nyttårsrakett
snøscooter|snøskuter|scooter|skuter
ulv
hvalross
sel|kobbe
krone|kongekrone|gullkrone
sløyfe|gavebånd|bånd
fuglebrett|fuglekasse|fuglemater
skiheis|stolheis|skitrekk|gondol
risengrynsgrøt|grøt|risgrøt|julegrøt|rømmegrøt
langrenn|skitur|skiløper|gå på ski
adventskrans
nordpolen|nordpol
termometer|gradestokk|kuldegrader
snøstorm|snøvær|uvær|storm
snøballkrig|snøballkasting
kanefart|hest og slede|sledetur|slede
snøbrøyting|snømåking|snørydding|måke snø
skiskyting|skiskytter
badstue|sauna|badstu
isbading|isbad
snølykt|snølykter
fotspor|fotspor i snøen|spor|snøspor
juletrefot
juletregang|gå rundt juletreet|ringdans|julegang
tre vise menn|vismenn|de tre vise menn|hellige tre konger
stjernegutt
luciatog|lucia|santa lucia|luciafeiring
lussekatt|lussekatter
julebukk|geitebukk|bukk|geit
julebord|middagsbord|julemiddag
fjøsnisse|låvenisse
julebrus|brus|brusflaske
juleribbe|ribbe|svineribbe
pinnekjøtt
lutefisk
lefse|lefser
krumkake|krumkaker
multekrem|multer|multe
marsipangris|marsipan
mandelgave|mandel|mandel i grøten
forkjølelse|forkjølet|snue|snørr
julekor|kor|korsang|julesang
musetrapp|musetrapper
julenek|nek|kornnek|kornband
dompap
misteltein|mistelten
kristtorn
gavepapir|innpakningspapir|julepapir|papir
refleks|refleksbrikke|refleksvest
julevask|vask|rengjøring|vasking`.split('\n').map(l => l.split('|'));
export default ORD;

// Alt gjøres likt på fasit og gjett: små bokstaver, ingen tegn eller mellomrom, og æ, ø og å kan skrives på alle måter.
export const flat = t => String(t).toLowerCase().normalize('NFC').replace(/ä|ae/g, 'æ').replace(/ö|oe/g, 'ø').replace(/aa/g, 'å').replace(/æ|å/g, 'a').replace(/ø/g, 'o').normalize('NFD').replace(/[^a-z]/g, '');
const FYLL = new Set(['er', 'det', 'en', 'ei', 'et', 'ett', 'kanskje', 'jeg', 'tror', 'den', 'de', 'noen', 'to', 'masse', 'mange', 'liten', 'stor']), ENDE = ['en', 'n', 'a', 'et', 't', 'er', 'r', 'ene', 'ne', 'e', 'ar'];
// Avstand mellom to ord: antall bokstaver som er feil, mangler, er for mye eller har byttet plass med naboen.
export function avstand(a, b) {
  if (Math.abs(a.length - b.length) > 3) return 9; const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); }
  return d[a.length][b.length];
}
const forfelles = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i; };
const KJENT = new Set([...ORD.flat().map(flat), 'snofall', 'snoskred', 'hatt', 'natt', 'rotte', 'skoyte', 'julekake', 'kjole']);
// 'rett', 'nesten', 'skjult' (gjettet inneholder svaret, men er ikke riktig nok) eller 'feil'.
export function sjekk(nr, tekst) {
  const biter = String(tekst).trim().split(/[\s,.!?]+/).filter(Boolean); while (biter.length > 1 && FYLL.has(biter[0].toLowerCase())) biter.shift();
  const g = flat(biter.join('')), hele = flat(tekst), svar = (ORD[nr] || []).map(flat); if (!g) return 'feil';
  if (svar.some(s => g === s || hele === s)) return 'rett';
  if (KJENT.has(g)) return svar.some(s => s.length > 3 && g.includes(s)) ? 'skjult' : svar.some(s => g.length > 3 && s.includes(g) && g.length * 2 >= s.length) ? 'nesten' : 'feil'; // et annet ekte ord er aldri en skrivefeil
  if (svar.some(s => ENDE.some(e => g === s + e) || (s.length >= 5 && avstand(g, s) <= 1))) return 'rett';
  const naer = x => svar.some(s => (s.length >= 7 && avstand(x, s) <= 2) || (s.length === 4 && x.length > 2 && avstand(x, s) <= 1) || (x.length > 3 && s.includes(x) && x.length * 2 >= s.length));
  if (naer(g) || svar.some(s => s.length > 5 && forfelles(g, s) >= Math.max(5, s.length * .6))) return 'nesten';
  return svar.some(s => (s.length > 2 && hele.includes(s))) || biter.some(b => naer(flat(b)) || svar.some(s => s.length > 4 && avstand(flat(b), s) <= 1)) ? 'skjult' : 'feil';
}
