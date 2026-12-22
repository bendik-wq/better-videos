// Alt innhold i showet. I QUIZ og FINALE står riktig svar først; serveren stokker.

export const QUIZ = [
  ['Hvilken by får hvert år et stort juletre i gave fra Oslo?', 'London', 'Paris', 'København', 'Berlin'],
  ['Hva heter jenta som leter etter stjernen i «Reisen til julestjernen»?', 'Sonja', 'Solveig', 'Marianne', 'Stine'],
  ['Hva heter hovmesteren i «Grevinnen og hovmesteren»?', 'James', 'Charles', 'Edward', 'Alfred'],
  ['Hvem er IKKE en av gjestene i «Grevinnen og hovmesteren»?', 'Lord Pemberton', 'Sir Toby', 'Admiral von Schneider', 'Mr. Winterbottom'],
  ['Hvem leser alle rollene på norsk i «Tre nøtter til Askepott»?', 'Knut Risan', 'Rolv Wesenlund', 'Erik Bye', 'Henki Kolstad'],
  ['Hvem skrev historien om gjerrigknarken Scrooge?', 'Charles Dickens', 'Mark Twain', 'H.C. Andersen', 'Oscar Wilde'],
  ['Hva betyr ordet «advent»?', 'Ankomst', 'Ventetid', 'Lys', 'Fred'],
  ['Hvilket treslag er tradisjonelt under pinnekjøttet i gryta?', 'Bjørk', 'Gran', 'Eik', 'Furu'],
  ['Hva er lutefisk vanligvis laget av?', 'Tørrfisk', 'Røkt laks', 'Saltsild', 'Rakfisk'],
  ['Hvem er IKKE et av julenissens reinsdyr?', 'Buster', 'Dasher', 'Vixen', 'Comet'],
  ['I hvilket land er KFC blitt en populær julemiddag?', 'Japan', 'Brasil', 'Canada', 'Italia'],
  ['Hvor er familien på vei når Kevin blir glemt i den første «Hjemme alene»?', 'Paris', 'London', 'Florida', 'Roma'],
  ['Hva heter de to innbruddstyvene i «Hjemme alene»?', 'Harry og Marv', 'Larry og Carl', 'Barry og Stan', 'Joe og Frank'],
  ['Hva er den berømte julebukken i Gävle laget av?', 'Halm', 'Is', 'Gran', 'Marsipan'],
  ['Hvem skrev «På låven sitter nissen»?', 'Margrethe Munthe', 'Alf Prøysen', 'Thorbjørn Egner', 'Inger Hagerup'],
  ['Hvem skrev «Musevisa»?', 'Alf Prøysen', 'Thorbjørn Egner', 'Margrethe Munthe', 'André Bjerke'],
  ['Hva får du tradisjonelt hvis du finner mandelen i grøten?', 'Marsipangris', 'Sjokoladenisse', 'En appelsin', 'Oppvasken'],
  ['Hvilken dato er Luciadagen?', '13. desember', '6. desember', '10. desember', '21. desember'],
  ['I hvilket land ligger byen der den ekte St. Nikolas var biskop?', 'Tyrkia', 'Finland', 'Russland', 'Hellas'],
  ['Hva heter hunden til Grinchen?', 'Max', 'Rex', 'Buddy', 'Snoopy'],
  ['Hvilken sang regnes som verdens mest solgte fysiske singel?', '«White Christmas»', '«Last Christmas»', '«Jingle Bells»', '«Feliz Navidad»'],
  ['Hvilket krydder gjør lussekattene gule?', 'Safran', 'Karri', 'Kardemomme', 'Ingefær'],
  ['Hva var IKKE en av de tre vise menns gaver?', 'Sølv', 'Gull', 'Røkelse', 'Myrra'],
  ['Hvem ser svenskene på TV klokka tre på julaften?', 'Kalle Anka', 'Pippi', 'Emil', 'Mummitrollet'],
  ['Hvilket språk er «Buorit juovllat»?', 'Nordsamisk', 'Finsk', 'Islandsk', 'Estisk'],
  ['Når er trettendedag jul?', '6. januar', '13. desember', '13. januar', '1. januar'],
  ['Hva heter det når utkledde barn går fra dør til dør i romjula?', 'Å gå julebukk', 'Å gå kakemarsj', 'Å gå på nissejakt', 'Å gå rundt grøten'],
  ['Hvilken av disse kakene kokes i smult?', 'Fattigmann', 'Krumkake', 'Sandkake', 'Pepperkake'],
  ['Hvor mange slag kaker skal det tradisjonelt være til jul?', 'Sju', 'Fem', 'Ni', 'Tolv'],
  ['Hva heter jenta i NRKs julekalender «Snøfall»?', 'Selma', 'Sonja', 'Ella', 'Turte'],
  ['Hvilket språk blander nissene med norsk i «The Julekalender»?', 'Engelsk', 'Tysk', 'Svensk', 'Fransk'],
  ['Hvem skrev musikken til «Nøtteknekkeren»?', 'Tsjajkovskij', 'Mozart', 'Grieg', 'Beethoven'],
  ['Hva heter skyskraperen i «Die Hard»?', 'Nakatomi Plaza', 'Wayne Tower', 'Trump Tower', 'Stark Tower'],
  ['Hvilket land kommer «Stille natt» fra?', 'Østerrike', 'Sveits', 'Danmark', 'Nederland'],
  ['Hva betyr «Buon Natale»?', 'God jul på italiensk', 'God jul på spansk', 'Godt nyttår på portugisisk', 'Vel bekomme på latin'],
  ['Hvilken ingrediens er marsipan laget av, sammen med sukker?', 'Mandler', 'Hasselnøtter', 'Kokos', 'Hvetemel'],
  ['Hvor vokste Buddy opp i filmen «Elf»?', 'På Nordpolen', 'I New York', 'På Island', 'I en lekebutikk'],
  ['Hvem er hovedpersonen i «The Nightmare Before Christmas»?', 'Jack Skellington', 'Edward Saksehånd', 'Beetlejuice', 'Victor Frankenstein'],
];

// [påstand, sant?, forklaring]
export const SANT = [
  ['Jul var forbudt i England på 1600-tallet.', true, 'Puritanene i parlamentet avskaffet feiringen i 1647.'],
  ['På 1600-tallet kunne du få bot for å feire jul i Boston.', true, 'Boten var på fem shilling.'],
  ['Bare hannreinen har gevir.', false, 'Hos rein har begge kjønn gevir.'],
  ['Voksne hannrein feller som regel geviret før jul.', true, 'Så nissens rein er trolig damer.'],
  ['Coca-Cola fant opp nissens røde drakt.', false, 'Nissen gikk i rødt lenge før reklamene på 1930-tallet.'],
  ['Originalteksten til «Jingle Bells» nevner ikke jul med ett ord.', true, 'Den handler om å kjøre slede.'],
  ['Christmasøya hører til Australia.', true, 'Den ligger i Det indiske hav.'],
  ['Island har tretten julenisser.', true, 'De kommer én og én de siste nettene før jul.'],
  ['Rudolf ble skapt som reklame for et varehus.', true, 'Kjeden Montgomery Ward ga ut historien i 1939.'],
  ['Misteltein er en snylteplante.', true, 'Den henter vann og næring fra treet den vokser på.'],
  ['Mozart skrev «Stille natt».', false, 'Melodien er av Franz Xaver Gruber.'],
  ['Ordet «jul» er eldre enn kristendommen i Norge.', true, 'Det kommer fra det norrøne «jól».'],
  ['Planten julestjerne kommer opprinnelig fra Mexico.', true, 'Der vokser den som en stor busk.'],
  ['Vikingene hadde pyntet juletre i stua.', false, 'Skikken kom fra Tyskland på 1800-tallet.'],
  ['På Sydpolen er det mørkt hele døgnet på julaften.', false, 'Der er det midnattssol.'],
  ['Bergen bygger en hel by av pepperkaker hver jul.', true, 'Pepperkakebyen har vært en tradisjon siden 1991.'],
  ['«Hjemme alene» er spilt inn i Norge.', false, 'Det er Chicago-området du ser.'],
  ['Romjula er dagene mellom jul og nyttår.', true, 'Ordet har ingenting med drikken å gjøre.'],
  ['Kanel er bark fra et tre.', true, 'Innerbarken tørkes og ruller seg sammen.'],
  ['Pepperkakemannen er en av de tretten islandske nissene.', false, 'Den kommer fra et amerikansk eventyr fra 1875.'],
];

// [spørsmål, svar, enhet]
export const NAERMEST = [
  ['Hvilket år hadde «Hjemme alene» premiere i USA?', 1990, ''],
  ['Hvilket år fikk London sitt første juletre fra Oslo?', 1947, ''],
  ['Hvor mange gaver blir det til sammen i «The Twelve Days of Christmas»?', 364, 'gaver'],
  ['Omtrent hvor mange kilometer er det i luftlinje fra Oslo til Nordpolen?', 3350, 'km'],
  ['Hvilket år ga Wham! ut «Last Christmas»?', 1984, ''],
  ['Hvilket år ga Mariah Carey ut «All I Want for Christmas Is You»?', 1994, ''],
  ['Hvilket år ble «Stille natt» sunget for første gang?', 1818, ''],
  ['Hvilket år hadde filmen «Tre nøtter til Askepott» premiere?', 1973, ''],
  ['Hvilket år sendte NRK «Jul i Skomakergata» for første gang?', 1979, ''],
  ['Hvor mange timer er det fra julaften klokka 17 til midnatt nyttårsaften?', 175, 'timer'],
  ['Hvilket år ble Gävle-bukken satt opp for første gang?', 1966, ''],
  ['Hvilket år kom boka om Scrooge ut?', 1843, ''],
  ['Hvor mange sekunder varer julaften, fra midnatt til midnatt?', 86400, 'sekunder'],
];

// [emojier, kategori, svar som vises, andre svar som godtas]
export const EMOJI = [
  ['🏠👦🪤😱', 'Film', 'Hjemme alene', ['home alone']],
  ['🔴👃🦌', 'Sang', 'Rudolf er rød på nesen', ['rudolf', 'rudolf med rød nese', 'rudolph', 'rudolf er rød på nesa']],
  ['🌰🌰🌰👸👠', 'Film', 'Tre nøtter til Askepott', ['askepott']],
  ['👧🚶➡️🌟', 'Film', 'Reisen til julestjernen', ['julestjernen']],
  ['👵🍽️🤵🍷🐯', 'TV', 'Grevinnen og hovmesteren', ['90-årsdagen', 'dinner for one']],
  ['🤫🌃', 'Sang', 'Stille natt', ['glade jul', 'silent night']],
  ['🔔🔔🛷', 'Sang', 'Jingle Bells', ['bjelleklang']],
  ['👞🔨🏘️', 'TV', 'Jul i Skomakergata', ['skomakergata']],
  ['🐭🐭🎶🪤', 'Sang', 'Musevisa', ['musevise', 'når nettene blir lange']],
  ['🛖🎅🥣🐀', 'Sang', 'På låven sitter nissen', ['på låven']],
  ['👭👑❄️⛄', 'Film', 'Frost', ['frozen']],
  ['⬅️🎄💔', 'Sang', 'Last Christmas', []],
  ['🟢😠🎁🐕', 'Film', 'Grinchen', ['grinch', 'the grinch']],
  ['🏢💥👮🎄', 'Film', 'Die Hard', []],
  ['🚂❄️🎩☕', 'Film', 'Polarekspressen', ['polar express', 'the polar express']],
  ['💙⛰️🎅', 'TV', 'Jul i Blåfjell', ['blåfjell']],
  ['⚪🎄🎤', 'Sang', 'White Christmas', []],
  ['🌰💂🩰', 'Ballett', 'Nøtteknekkeren', ['the nutcracker', 'nutcracker']],
  ['👴💰👻👻👻', 'Bok og film', 'Et juleeventyr', ['a christmas carol', 'christmas carol', 'scrooge', 'en julefortelling']],
  ['🚶🔄🌳👕🧼', 'Sang', 'Så går vi rundt om en enebærbusk', ['enebærbusk', 'så går vi rundt']],
];

export const FLERTALL = [
  ['Hva hører hjemme på julaften?', 'Ribbe', 'Pinnekjøtt', 'Torsk eller lutefisk', 'Noe helt annet'],
  ['Når er det lov å pynte til jul?', 'I november', '1. desember', 'Midt i desember', 'Lillejulaften'],
  ['Hva er den verste julegaven?', 'Badevekt', 'Sokker', 'Gavekort på en butikk som er konkurs', 'Et kjæledyr'],
  ['Hvilken småkake er best?', 'Pepperkake', 'Krumkake', 'Sandkake', 'Serinakake'],
  ['Hva er verst i romjula?', 'Tomt for sjokolade', 'Tørr ribbe til frokost', 'Slekta som ikke drar', 'Å måtte ut på tur'],
  ['Hvem i rommet er mest sannsynlig til å sovne først på julaften?', 'Den eldste', 'Den yngste', 'Den som lagde maten', 'Den som spiste mest'],
  ['Hva slags juletre er riktig?', 'Vanlig gran', 'Edelgran', 'Furu', 'Plast'],
  ['Når skal gavene åpnes?', 'Rett etter maten', 'Etter gangen rundt treet', 'Juledagsmorgen', 'Så fort ingen ser det'],
  ['Hva gjør nissen i januar?', 'Sover', 'Drar til Syden', 'Går på NAV', 'Leser klagebrev'],
  ['Hva er den beste julefilmen?', '«Hjemme alene»', '«Tre nøtter til Askepott»', '«Love Actually»', '«Die Hard»'],
  ['Hva slags julebrus?', 'Rød', 'Brun', 'Sukkerfri', 'Jeg tar en øl'],
  ['Hva gjør du med en gave du ikke liker?', 'Bytter den', 'Smiler og lider', 'Gir den videre', 'Sier det rett ut'],
  ['Hva er jobben ingen vil ha på julaften?', 'Oppvasken', 'Å være nisse', 'Å skru sammen leker', 'Å holde tale'],
  ['Hvor mange biter konfekt er for mange på én kveld?', 'Fem', 'Ti', 'Tjue', 'Tallet finnes ikke'],
];

// [setning med ____, sannheten, andre svar som er for nær, husets bløffer]
export const BLOFF = [
  ['I Caracas i Venezuela er det tradisjon å dra til julemesse på ____.', 'rulleskøyter', ['skøyter', 'rollerblades', 'inlines'], ['esel', 'stylter', 'sparkesykkel', 'taket av bussen']],
  ['Ifølge et ukrainsk sagn bringer det lykke å ha ____ på juletreet.', 'edderkoppnett', ['spindelvev', 'edderkopper', 'edderkopp'], ['hvitløk', 'gamle skjeer', 'tørket fisk', 'bestefars sokker']],
  ['Den islandske julekatten spiser folk som ikke har fått ____ til jul.', 'nye klær', ['klær', 'nytt tøy', 'nye sokker'], ['nok mat', 'en klem', 'lammekjøtt', 'besøk']],
  ['23. desember lages det skulpturer av ____ på en festival i Oaxaca i Mexico.', 'reddiker', ['reddik'], ['smør', 'gamle bildekk', 'tortillaer', 'såpe']],
  ['I Catalonia gjemmer det seg tradisjonelt en figur i julekrybba som ____.', 'bæsjer', ['driter', 'sitter på do', 'gjør på seg', 'har bæsjet'], ['sover', 'stjeler sauer', 'spiller trekkspill', 'ligner på kongen']],
  ['Den islandske julenissen Hurðaskellir er kjent for å ____.', 'smelle med dører', ['smelle med dørene', 'slamre med dører', 'smelle igjen dører'], ['slikke skjeer', 'fise i senger', 'gjemme støvler', 'klippe sauer om natta']],
  ['Den grønlandske delikatessen kiviak lages ved å gjære små sjøfugler inni en ____.', 'sel', ['selskinn', 'død sel', 'selunge'], ['hval', 'gummistøvel', 'iskiste', 'reinsdyrmage']],
  ['Det fortelles at nordmenn i gamle dager gjemte ____ på julaften, så heksene ikke tok dem.', 'kostene', ['koster', 'kost', 'sopelimer', 'feiekoster'], ['skjeene', 'kattene', 'ostene', 'de ugifte sønnene']],
  ['I Wales går folk syngende fra dør til dør med ____ på en stang.', 'en hestehodeskalle', ['hestehode', 'hesteskalle', 'hodeskalle', 'et hestehode'], ['en stekt gås', 'en levende hane', 'en brennende hatt', 'en diger purre']],
  ['Etter gammel tsjekkisk skikk kastet ugifte kvinner en ____ over skulderen for å se om de ble gift.', 'sko', ['støvel', 'tøffel'], ['karpe', 'potet', 'kjevle', 'eks']],
  ['Julenissens postnummer i Canada er ____.', 'H0H 0H0', ['hoh oho', 'ho ho ho', 'hohoho'], ['X0M 4S5', 'N0P 0L3', 'S4N 7A1', '24 12 00']],
  ['I Polen legger mange ____ under duken på julaften.', 'høy', ['halm', 'strå', 'gress'], ['penger', 'et bilde av svigermor', 'en sild', 'regninger']],
  ['I 2010 hengte militæret i Colombia julelys på trær i jungelen for å få ____ til å gi seg.', 'geriljasoldater', ['geriljaen', 'gerilja', 'farc', 'opprørere', 'opprørerne'], ['apene', 'tømmerhoggere', 'regnet', 'naboene i Brasil']],
];

export const FINALE = [
  ['Hvem skrev den danske originalteksten til «Deilig er jorden»?', 'B.S. Ingemann', 'N.F.S. Grundtvig', 'H.C. Andersen', 'H.A. Brorson'],
  ['Hvilken konge flyttet ifølge Snorre jula til samme tid som de kristne feiret?', 'Håkon den gode', 'Harald Hårfagre', 'Olav den hellige', 'Magnus Lagabøte'],
  ['Hva heter moren til de islandske julenissene?', 'Grýla', 'Hekla', 'Freyja', 'Katla'],
  ['Hva er egentlig myrra?', 'Harpiks fra et tre', 'En sjelden stein', 'En blomst', 'En krydderrot'],
  ['Hvilket stoff gir kanel smaken sin?', 'Kanelaldehyd', 'Vanillin', 'Eugenol', 'Mentol'],
  ['Hvem fikk laget det første kommersielle julekortet, i 1843?', 'Henry Cole', 'Charles Dickens', 'Prins Albert', 'Rowland Hill'],
];

export const RUNDER = {
  quiz: { navn: 'Julequizen', regel: 'Fire svar, ett er riktig. Jo raskere du svarer, jo flere poeng.', tid: 20 },
  sant: { navn: 'Sant eller tull', regel: 'Stemmer det, eller er det rent nissepreik?', tid: 13 },
  naermest: { navn: 'Nærmest vinner', regel: 'Gjett tallet. Treffer du blink, får du 500 ekstra.', tid: 30 },
  emoji: { navn: 'Emojinøtta', regel: 'Hvilken film, sang eller TV-serie er dette? Gjett så mange ganger du vil.', tid: 45 },
  flertall: { navn: 'Flertallet', regel: 'Ikke svar det du mener. Svar det du tror de fleste svarer.', tid: 18 },
  slede: { navn: 'Dra sleden', regel: 'Trykk venstre, høyre, venstre, høyre. Så fort du klarer!', tid: 15 },
  bloff: { navn: 'Julebløffen', regel: 'Finn på et falskt svar som lurer de andre. Finn så det ekte.', tid: 70 },
  lys: { navn: 'Nissen snur seg', regel: 'Hold inne for å snike deg fram. Slipp FØR nissen snur seg!', tid: 32 },
  husk: { navn: 'Husk gavene', regel: 'Se rekkefølgen på TV-en, og trykk den samme på mobilen.', tid: 20 },
  snoball: { navn: 'Snøballkrig', regel: 'Kast på noen, eller dukk. Treff stjeler poeng, men den som dukker unna, tjener på det.', tid: 16 },
  lykke: { navn: 'Press lykken', regel: 'Potten vokser for hver gave. Stikk av i tide, før Kullnissen tar alt!', tid: 11 },
  finale: { navn: 'Alt på nissen', regel: 'Sats poengene dine før du ser det siste spørsmålet.', tid: 30 },
};

export const PLANER = {
  kort: [['quiz', 3], ['lys', 1], ['flertall', 2], ['snoball', 2], ['sant', 3], ['lykke', 5], ['finale', 1]],
  full: [['quiz', 4], ['lys', 1], ['flertall', 2], ['husk', 3], ['sant', 4], ['snoball', 3], ['emoji', 3], ['slede', 1], ['bloff', 2], ['naermest', 2], ['lykke', 5], ['quiz', 4], ['finale', 1]],
};
export const BANK = { quiz: QUIZ, sant: SANT, naermest: NAERMEST, emoji: EMOJI, flertall: FLERTALL, bloff: BLOFF, finale: FINALE, slede: [['']], lys: [['']], snoball: Array(6).fill(['Hvem får en snøball i trynet?']), husk: [4, 5, 6, 7].map(n => ['Husk rekkefølgen!', n]), lykke: Array(5).fill(['Tør du ta en gave til?']) };
export const POTT = [100, 200, 300, 450, 700]; // det hver gave legger i potten
export const FARE = [0, .18, .3, .42, .5]; // sjansen for at Kullnissen dukker opp
