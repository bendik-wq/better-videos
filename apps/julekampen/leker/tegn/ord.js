// Ordene, sortert fra lett til vanskelig: 'ordet|godkjent|godkjent'. Det første er det som vises. Alle er kontrollert for skrivemåte.
const ORD = `juletre|julegran|grantre|gran
stjerne|julestjerne
ispinne|is|iskrem|is på pinne
snømann|snemann|snøkall
julenisse|nisse
ballong|ballonger
hus
måne|halvmåne
bamse|teddybjørn|kosebamse|teddy
sol
sykkel|tohjulssykkel
fisk
hjerte|julehjerte
buss|bybuss|skolebuss
ski|langrennsski
nisselue|lue|topplue|julelue
fly|passasjerfly
vott|votte|hanske|lovott
tog|lokomotiv|damptog
gave|julegave|presang|pakke|julepakke
stearinlys|lys|kubbelys|talglys
paraply|regnparaply
eple
bil
lyspære|pære|lampe
båt
blomst|blomster|solsikke|rose|tulipan
snøball
reinsdyr|rein
sky|skyer|regnsky
katt|pus|pusekatt|julekatt
hund
regnbue
gris|julegris
lyn|lynnedslag|torden|tordenvær
kopp|krus
bjelle|klokke|julebjelle|dombjelle
ku|kyr|okse
pepperkakemann|pepperkake|kakemann
fugl
and|andunge|badeand
hest
sau
hval|blåhval|spekkhogger
flagg|norsk flagg
slange|hoggorm
kjelke|slede|akebrett|akeslede
snøfnugg|snøkrystall|iskrystall|snøflak
edderkopp|edderkoppnett
seng
nøkkel
sommerfugl
bok
banan
engel|juleengel
bål|leirbål|ild|flammer
egg|speilegg|stekt egg
saks
støvel|støvler
ost|osteskive|brunost|gulost
julestrømpe|strømpe|sokk|julesokk
pizza|pizzabit|pizzastykke
isbjørn|bjørn
pingvin
mobil|mobiltelefon|telefon|smarttelefon
gulrot
kakao|varm sjokolade|sjokolade
tannbørste|elektrisk tannbørste
troll
fotball|ball|fotballkamp|fotballmål
hytte|fjellhytte|koie|skihytte
fjell|fjelltopp
slott|borg|palass
julekule|kule|glasskule
skøyter|skøyte
drage|papirdrage|ildsprutende drage
grankongle|kongle
spøkelse|gjenferd
krans|julekrans|dørkrans
sukkerstang|polkagris|peppermyntestang
julekurv|kurv|hjertekurv|flettet kurv
skjegg|nisseskjegg
snøskuffe|spade|snøspade|snømåker|spa
brøytebil|snøplog|plog|brøyteplog
tøfler|tøffel|innesko
hoppbakke|skihopp|skihopping|skihopper
rev|julerev
øks|vedøks
elg
ugle
pepperkakehus|kakehus|pepperkakeslott
skjerf
julekalender|adventskalender|kalender
pyjamas|nattøy|julepyjamas
adventsstake|lysestake|adventslys
istapp
ryggsekk|skolesekk|tursekk
peis|ildsted|peisbål
pipe|skorstein
stjerneskudd|meteor|komet
skistav|stav|staver
nordlys
høne|kylling|hane
iglo|igloo|snøhule|snøhus
nøtteknekker
frosk|padde
valnøtt|nøtt|hasselnøtt
klementin|mandarin|appelsin
skilpadde
vinterdekk|dekk|hjul|bildekk
isfiske|pilking|isfisking
elefant
kirke|julekirke
låve|fjøs|stall
løve
kamel|dromedar
krybbe|julekrybbe
krokodille|alligator
kake|bløtkake|julekake
vaffel|vaffelhjerte
dinosaur|dino|tyrannosaurus
ekorn
hare|kanin
pølse i brød|pølse|hot dog|pølse med brød
mus|julemus
gavesekk|sekk|nissesekk|julesekk
hamburger|burger
julekort|kort|brev|postkort
ønskeliste|liste|ønskeseddel
pannekake|pannekaker|pannekakestabel
lyslenke|lysslynge|julelys|lenke
lavvo|telt|sametelt
datamaskin|pc|laptop|bærbar pc
termos|termosflaske|termokanne
skibriller|briller|slalåmbriller
postkasse|brevkasse
slalåm|alpint|slalåmbakke|utfor
snøbrett|snowboard
koffert|trillekoffert|reisekoffert
ishockey|hockey|hockeykølle
fakkel
skateboard|rullebrett
lykt|lanterne
julegenser|genser|strikkegenser|ullgenser
astronaut|romfarer|romdrakt
strikketøy|strikking|garn|garnnøste|strikkepinner
kjevle|bakerulle
prinsesse|dronning
bestemor|mormor|farmor
fyrverkeri|rakett|nyttårsrakett
sjørøver|pirat|sjørøverskip
snøscooter|snøskuter|scooter|skuter
ulv
spark|sparkstøtting
hvalross
sel|kobbe
karamell|drops|godteri|sukkertøy
krone|kongekrone|gullkrone
sløyfe|gavebånd|bånd
snøengel|engel i snøen
fuglebrett|fuglekasse|fuglemater
skiheis|stolheis|skitrekk|gondol
vedkubbe|ved|kubbe|vedskie
risengrynsgrøt|grøt|risgrøt|julegrøt|rømmegrøt
langrenn|skitur|skiløper|gå på ski
hodelykt|hodelampe
adventskrans
nordpolen|nordpol
kakeboks|blikkboks|boks
termometer|gradestokk|kuldegrader
kakeform|pepperkakeform|stikkform|utstikker
snøstorm|snøvær|uvær|storm
snøballkrig|snøballkasting
skøytebane|isbane|skøyteis
kanefart|hest og slede|sledetur|slede
snøbrøyting|snømåking|snørydding|måke snø
skispor|skiløype|løype
skiskyting|skiskytter
badstue|sauna|badstu
gevir|horn|reinsdyrgevir|elggevir
isbading|isbad
snølykt|snølykter
stillongs|ullundertøy|superundertøy|longs
fotspor|fotspor i snøen|spor|snøspor
juletrefot
curling|curlingstein
juletregang|gå rundt juletreet|ringdans|julegang
tre vise menn|vismenn|de tre vise menn|hellige tre konger
snøfreser|snøfres|fres
stjernegutt
bob|bobslede|bobsleigh
luciatog|lucia|santa lucia|luciafeiring
lussekatt|lussekatter
hundespann|hundeslede|hundekjøring|sledehunder
julebukk|geitebukk|bukk|geit
julebord|middagsbord|julemiddag
julemarked|marked|julebod
fjøsnisse|låvenisse
julebrus|brus|brusflaske
fjernkontroll|kontroll
juleribbe|ribbe|svineribbe
pinnekjøtt
støvsuger|støvsuging
lutefisk
lefse|lefser
fiskestang|fisking|fiske|fisketur
krumkake|krumkaker
multekrem|multer|multe
bowling|bowlingkule|bowlingkjegler|kjegler
marsipangris|marsipan
klovn|sirkusklovn
mandelgave|mandel|mandel i grøten
forkjølelse|forkjølet|snue|snørr
heks|heksehatt
julekor|kor|korsang|julesang
musetrapp|musetrapper
rødhette|rødhette og ulven
julenek|nek|kornnek|kornband
dompap
bukkene bruse|tre bukker|de tre bukkene bruse
misteltein|mistelten
kristtorn
kø|lang kø|folk i kø
gavepapir|innpakningspapir|julepapir|papir
refleks|refleksbrikke|refleksvest
hviske|hvisking|hemmelighet|hysj
julevask|vask|rengjøring|vasking
klem|klemme|klemming`.split('\n').map(l => l.split('|'));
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
