// Spørsmålene. Første linje er spørsmålet, så seks svar («antall nisser» og svaret, med godkjente skrivemåter etter |), og til slutt feilsvarene til forslagsknappene.
// Undersøkelsen er en spøk: tallene er funnet på av nissene selv. Bøyninger og skrivefeil tar treff.js seg av, så her står bare ekte varianter.
const TEKST = `
#Nevn noe folk krangler om på julaften
29 Gavene|gaver|julegaver|presanger|pakkene|hvem som får mest|gaveåpning|rettferdig fordeling
22 Maten|mat|julemat|ribbe eller pinnekjøtt|ribba|pinnekjøtt|middagen|hva vi skal spise
17 Juletreet|juletre|pynten|pynting|julepynt|skjevt tre|hvordan treet skal pyntes|stjerna i toppen
13 Hva vi skal se på TV|tv|fjernkontrollen|film|julefilm|fjernsyn|filmvalg|kanal
10 Oppvasken|oppvask|hvem som tar oppvasken|rydding|oppvaskmaskinen|vaske opp|husarbeid
5 Juks i spill|juks|brettspill|spill|spillregler|kortspill|regler|hvem som jukset
-Været|Hvem som sitter ved vinduet|Julebrusen|Musikken|Elgens etternavn|Hvor Danmark ligger|Klokka|Hvem som er høyest
#Nevn noe mormor alltid sier
31 «Spis litt mer!»|spis mer|spis|ta litt til|ta mer mat|forsyn deg|vil du ha mer|er du mett|du må spise
24 «Så stor du er blitt!»|så stor du har blitt|du har vokst|vokst|så høy du er|så lang du er blitt|stor
17 «Kle godt på deg!»|kle på deg|ta på lue|husk lue|ta på genser|ullundertøy|det er kaldt ute|ull
12 «I gamle dager …»|gamle dager|før i tiden|da jeg var ung|da jeg var liten|på min tid|alt var bedre før
9 «Har du fått kjæreste?»|kjæreste|når skal du gifte deg|gifte|type|bryllup|har du dame
4 «Kjør forsiktig!»|kjør pent|forsiktig|kom trygt hjem|ring når du er framme|ring når dere er hjemme|pass på deg
-«Skru opp musikken!»|«Ingen dessert i dag»|«Nå blir det armhevinger»|«Kan jeg låne rullebrettet?»|«Du er for tynt kledd til å danse»|«Hvor er nettbrettet mitt?»|«Hvem vil være med på skatepark?»|«Gå og bad i snøen!»
#Nevn noe du finner under sofaen
28 Støv|hybelkaniner|hybelkanin|lo|skitt|støvdotter|møkk
22 Smuler|popkorn|chips|potetgull|matrester|kjeks|brødsmuler|snacks
17 Fjernkontrollen|fjernkontroll|kontrollen|tv kontrollen|kontroll|fjernkontrollen til tv|spillkontroll
14 Penger|mynter|kronestykker|småpenger|en tier|kroner|femkrone|mynt
11 Leker|byggeklosser|klosser|dukke|lekebil|bamse|små leker|leke
6 En enslig sokk|sokk|sokker|skitten sokk|strømpe|strømper|den andre sokken
-En kattunge|Et julekort|Mobilladeren|Et badekar|Bestefar|En trapp til kjelleren|Leksene|Brillene
#Nevn noe man gjør når nettet er borte
28 Skrur av og på ruteren|skru av og på|ruter|ruteren|starte på nytt|slå av og på|trekke ut støpselet|modem|restarte
22 Klager|klage|kjefte|rope|sutre|bli sur|banne|skrike
17 Leser en bok|lese|bok|lese avis|lese blad|tegneserie|bøker
14 Spiller brettspill|brettspill|kortspill|spille kort|ludo|sjakk|terningspill|spill
10 Går ut|gå ut|gå tur|går på tur|leke ute|frisk luft|være ute|tur
5 Snakker sammen|snakke|prate|snakke med familien|prate sammen|samtale|prate med hverandre
-Ser ut av vinduet|Rydder rommet|Ringer Kongen|Strikker et nytt nett|Baker boller|Vasker bilen|Adopterer en brevdue|Skriver dikt
#Nevn noe man glemmer når man skal på ferie
28 Tannbørsten|tannbørste|tannkrem|tannpasta|tannbørsta|tannpuss|elektrisk tannbørste|toalettmappe
23 Laderen|lader|mobillader|ladekabel|telefonlader|kabel|ledning|ladeledning
18 Passet|pass|reisepass|passene|pass til ungene|legitimasjon|utgått pass
13 Undertøy|truse|truser|underbukse|boksershorts|rene truser|sokker|bh
10 Badetøy|badebukse|badedrakt|bikini|badeshorts|badehåndkle|badetøyet
5 Å låse døra|låse|låse huset|dørlås|låst dør|låse ytterdøra|nøkkel|husnøkkelen
-Kameraet|Kjøleskapet|Boka|En paraply|Juletreet|Solbrillene|Bestemor|Taket på huset
#Nevn noe som ligger i bestemors veske
27 Drops|kamferdrops|pastiller|sukkertøy|godteri|halspastiller|peppermynte|sjokolade
23 Lommebok|penger|pung|lommeboka|mynter|kontanter|bankkort|portemone
18 Lommetørkle|papirlommetørkle|servietter|serviett|papir|snytepapir|lommetørklær
14 Briller|lesebriller|brille|brilleetui|etui|ekstra briller|solbriller
10 Nøkler|nøkkel|nøkkelknippe|husnøkler|bilnøkkel|nøklene|husnøkkel
6 Leppestift|sminke|leppepomade|pudder|speil|lommespeil|parfyme|neglefil
-Strikketøy|Et kart|En skrutrekker|En snøball|Mobiltelefon|Tre kilo poteter|Et frimerke|En liten elefant
#Nevn noe som er iskaldt
30 Snø|snøen|snøball|snømann|kram snø|nysnø|snøfnugg|snøfonn
25 Is|isbit|isbiter|iskrem|pinneis|istapp|isterninger
17 Fryseren|fryser|fryseboks|kjøleskap|kjøleskapet|frysedisk|fryseskap
13 Nordpolen|sydpolen|polene|arktis|antarktis|svalbard|grønland|finnmark
9 Badevannet|sjøen|havet|vann|kaldt vann|isbading|bade|kald dusj
4 Tærne mine|tær|føtter|føttene|kalde føtter|fingre|hendene|nesa
-Dørhåndtaket|Vinden|Metallbenken på skolen|Badegulvet|Varm kakao|Peisen|Bilsetet|Bestefars vitser
#Nevn noe som sitter fast i skjegget til Nissen
29 Grøt|risgrøt|risengrynsgrøt|julegrøt|nissegrøt|grøten|riskrem
24 Snø|snøfnugg|snøen|snøball|nysnø|snøkrystaller|masse snø
18 Kakesmuler|smuler|pepperkaker|pepperkakesmuler|kaker|kjeks|kake
13 Istapper|is|istapp|rim|frost|isklumper|frossen snørr
9 Julepynt|glitter|julekuler|bjeller|kuler|pynt|gavebånd|sløyfe
5 En liten mus|mus|musa|dyr|fugl|ekorn|fugleunge|insekt
-Kakao|Tyggegummi|En kam|Et ønskebrev|Tannkrem|En sokk|Bilnøklene|Et trekkspill
#Nevn en unnskyldning for å komme for sent
27 «Bussen var forsinket»|bussen|bussen kom ikke|toget|trikken|mistet bussen|forsinket tog|buss
24 «Jeg forsov meg»|forsov|sov for lenge|vekkerklokka ringte ikke|alarmen gikk ikke|våknet for sent|sovnet
18 «Det var så mye kø»|kø|trafikk|bilkø|mye trafikk|veiarbeid|trafikkork
14 «Bilen ville ikke starte»|bilen startet ikke|bilen|tom for bensin|punktering|motorstopp|flatt batteri|bilen er ødelagt
10 «Jeg fant ikke nøklene»|nøkler|nøklene|mistet nøklene|lette etter nøkler|nøkkel|fant ikke skoene|fant ikke
5 «Jeg måtte på do»|do|dass|toalettet|måtte tisse|vondt i magen|bæsje|mageknip
-«Det var så glatt»|«Klokka mi går feil»|«Jeg glemte det»|«Hunden rømte»|«En elg lånte sykkelen»|«Jeg gikk meg vill»|«Jeg ble tatt av en ørn»|«Sofaen holdt meg fast»
#Nevn noe barn roper fra baksetet
34 «Er vi framme snart?»|er vi framme|er vi der|er vi der snart|når er vi framme|hvor langt er det igjen|hvor lenge er det igjen|framme snart
24 «Jeg må tisse!»|tisse|må på do|do|tissetrengt|jeg må bæsje|bæsje|tissepause
15 «Jeg er sulten!»|sulten|vil ha mat|vil ha is|tørst|mat|sult|vil ha godteri
12 «Hun dyttet meg!»|han dyttet meg|dytte|han slår|hun slår|flytt deg|han tok på meg|han erter meg|krangel
8 «Jeg er kvalm!»|kvalm|bilsyk|bilsjuk|må spy|spy|må kaste opp|vondt i magen
5 «Jeg kjeder meg!»|kjeder meg|kjedelig|dette er kjedelig|kjede seg|det er så kjedelig|ikke noe å gjøre
-«Jeg er trøtt»|«Se, en ku!»|«Det er for varmt»|«Kjør litt saktere»|«For en fin rundkjøring!»|«Kan vi høre på nyhetene?»|«Jeg mistet bamsen»|«Hvem fiste?»
#Nevn noe man gjør rett før gjestene kommer
31 Rydder|rydde|rydde huset|gjemme rot|slenge alt i skapet|rydding|rydde stua|gjemme ting
23 Støvsuger|støvsuge|vaske|vaske gulvet|vaske badet|tørke støv|vaske do
17 Skifter klær|kle på seg|kle seg|pynte seg|skifte|ta på fine klær|gre håret|klær
14 Lager mat|lage mat|mat|koke|steke|dekke bordet|sette maten i ovnen
9 Tenner lys|lys|stearinlys|levende lys|tenne i peisen|fyre i peisen|telys
4 Kjefter på familien|kjefte|krangle|rope på ungene|stresse|mase|få panikk
-Sover litt|Setter på musikk|Ser på klokka|Maler huset|Lufter|Reiser til Sydpolen|Gjemmer seg i kjelleren|Går en tur
#Nevn noe man legger på pizza
29 Ost|revet ost|mozzarella|gulost|parmesan|ekstra ost|masse ost|osten
22 Skinke|kokt skinke|spekeskinke|skinkebiter|bacon|skinka|strimlet skinke
17 Pepperoni|pølse|salami|spekepølse|pepperonipølse|peperoni|chorizo
13 Ananas|ananasbiter|ananasringer|hermetisk ananas|frukt|ananasen|anans
10 Sopp|sjampinjong|champignon|soppen|stekt sopp|kantareller|sjampinjonger
6 Kjøttdeig|kjøtt|biff|karbonadedeig|kylling|hakket kjøtt|kjøttboller
-Mais|Løk|Oliven|Syltetøy|Fiskeboller|Paprika|Vaffelrøre|Rømme
#Nevn noe som lukter jul
27 Pepperkaker|pepperkake|julekaker|kakebaking|bakst|småkaker|kaker
23 Granbar|gran|juletre|juletreet|grantre|bar|skog|treet
19 Ribbe|ribba|svor|juleribbe|svinestek|julemat|pinnekjøtt|middag
13 Klementiner|appelsin|klementin|mandarin|appelsiner|appelsin med nellik|sitrus
10 Stearinlys|lys|levende lys|duftlys|kubbelys|parafin|røyk fra lys
6 Gløgg|kanel|nellik|krydder|varm gløgg|kardemomme|julekrydder
-Kakao|Snø|Nyvasket gulv|Surkål|Solkrem|Hyasinter|Svømmehallen|Våt hund
#Nevn noe folk gjemmer for resten av familien
35 Sjokolade|godteri|snop|søtsaker|smågodt|slikk|kaker|chips
22 Gaver|julegaver|presanger|gavene|overraskelser|hemmelige gaver|pakker
15 Penger|sparepenger|kontanter|lommebok|sparegris|lommepenger|sedler
12 Dagboka|dagbok|hemmeligheter|hemmelighet|kjærlighetsbrev|brev|dikt
9 Mobilen|mobil|telefon|meldinger|koden|passord|mobiltelefon
5 En promp|promp|fis|fjert|prompelukt|promping|en fis
-Skitne klær|Fjernkontrollen|En kattunge|Kjøleskapet|Dårlige karakterer|Saksa|Bestemor|En brannbil
#Nevn et dyr du ikke vil finne i senga
28 Edderkopp|edderkopper|tarantell|kryp|insekter|kakerlakk|spindel|insekt
23 Slange|slanger|hoggorm|kobra|pytonslange|anakonda|orm
17 Krokodille|alligator|krokodiller|kaiman|hai|flodhest|haifisk
13 Rotte|mus|rotter|museunge|gnager|musa|kloakkrotte
10 Pinnsvin|piggsvin|pinnsvinunge|bustyvel|piggdyr|hulepinnsvin|pinnsvinet
5 Elg|elgen|elgokse|hest|ku|okse|ei ku
-Maur|Froskeunge|Bjørn|En sint gås|Kaninunge|Løve|Skunk|Flått
#Nevn noe folk gjør når ingen ser dem
33 Piller seg i nesa|pille nese|nesepilling|buse|peller nese|pille seg i nesen|spise buser|nesa
24 Promper|prompe|fise|fjerte|slippe en fis|promp|slippe en promp
16 Danser|danse|danser i stua|dansing|dans|danser rart|vrikke på rumpa
12 Synger høyt|synge|synger|sang|synge i dusjen|karaoke|syng
10 Spiser godteri|spise|snike godteri|spise sjokolade|snop|snacks|spise kake|spise i smug
5 Snakker med seg selv|snakke|prate med seg selv|snakker høyt|prater|snakke til speilet|prate
-Lager grimaser i speilet|Klør seg i rumpa|Leser andres post|Sover|Støvsuger taket|Gråter til film|Bøyer bananer|Rydder
#Nevn noe man har i lomma
30 Mobilen|mobil|telefon|mobiltelefon|telefonen|smarttelefon|mobil og lader
23 Nøkler|nøkkel|nøklene|husnøkkel|bilnøkkel|nøkkelknippe|husnøkler
16 Penger|mynter|lommebok|kort|bankkort|småpenger|kronestykke|lommeboka
13 Brukt lommetørkle|lommetørkle|papir|serviett|snørrpapir|snytepapir|lommetørklær
11 Lo og smuler|lo|rusk|smuler|støv|sand|grus|skitt
5 Tyggegummi|tyggis|pastiller|drops|godteri|snop|tyggegummipapir
-En stein|Et badekar|Handlelista|Hendene|En binders|En kongle|Leppepomade|Et piano
#Nevn noe man finner på skolen
28 Lærere|lærer|læreren|frøken|rektor|vikar|kontaktlærer|lærarar
22 Elever|barn|unger|elev|venner|klassekamerater|medelever
18 Bøker|bok|skolebøker|lærebøker|lærebok|bibliotek|mattebok
14 Tavle|tavla|kritt|smarttavle|svamp|tusjtavle|krittavle
11 Pulter|pult|stoler|stol|bord|skolepult|pult og stol
6 Lekser|lekse|matte|prøver|hjemmelekser|matteprøve|prøve
-Blyanter|Gymsalen|Gjenglemte votter|En vulkan|Skoleklokka|Solsenger|Sekker|Et sjørøverskip
#Nevn noe pappa alltid sier
27 «Spør mamma!»|spør mamma|spør mor|snakk med mamma|hør med mamma|gå til mamma|mamma
23 «Skru av lyset!»|slå av lyset|skru av lysene|strøm|strømmen er dyr|lys|lyset
18 «Bare fem minutter til»|fem minutter|fem minutter til|straks|kommer snart|om litt|snart
14 «Jeg sov ikke!»|jeg sover ikke|hviler øynene|hviler bare øynene|jeg hviler|var våken|sov ikke
11 En dårlig vits|vits|vitser|pappavits|pappavitser|dårlige vitser|spøk|hei sulten
5 «Det ordner seg»|ordner seg|det går bra|det går fint|slapp av|ta det med ro|det fikser vi
-«Hvem har tatt saksa?»|«Lukk døra!»|«Mer glitter!»|«Jeg leste bruksanvisningen»|«Skru opp varmen»|«Vi tar taxi, jeg betaler»|«Kom og se på denne steinen»|«Grillen er skummel»
#Nevn noe som alltid blir borte
26 Sokker|sokk|den ene sokken|sokken|sokker i vasken|strømper|den andre sokken
23 Nøkler|nøkkel|nøklene|bilnøkler|husnøkler|bilnøkkelen|husnøkkel
18 Mobilen|mobil|telefon|telefonen|mobiltelefon|lader|mobillader
14 Fjernkontrollen|fjernkontroll|kontrollen|tv kontrollen|kontroll|spillkontroll|fjernkontrollen til tv
11 Votter|vott|hansker|vanter|lue|hanske|votten
6 Tålmodigheten|tålmodighet|besinnelsen|humøret|vettet|nervene|hukommelsen
-Paraplyen|Saksa|Viskelæret|Brillene|Garasjen|Kjøkkenet|Hårstrikker|Nesa
#Nevn noe man tar med på hyttetur
25 Varme klær|klær|ullundertøy|genser|ullgenser|ull|lue og votter|ullsokker
22 Sjokolade|godteri|snacks|snop|kakao|potetgull|smågodt
19 Ski|langrennsski|skistaver|staver|skisko|skiutstyr|slalåmski|skiene
15 Mat|pølser|niste|brød|middag|pålegg|kjølebag|egg og bacon
12 Kortstokk|kort|brettspill|spill|kortspill|terninger|ludo
6 Dopapir|toalettpapir|dorull|doruller|papir|tørkepapir|dopapiret
-Sovepose|Lommelykt|En god bok|Slips|En gullfisk|Akebrett|Solkrem|Kontorstol
#Nevn noe som vekker deg om morgenen
31 Vekkerklokka|vekkerklokke|alarm|alarmen|klokka|mobilalarm|ringeklokke|vekking
23 Barn som roper|barn|unger|ungene|babyen|baby|småsøsken|barnegråt
17 Hunden|hund|katten|katt|hund som bjeffer|bjeffing|hundeslikk
13 Kaffelukt|kaffe|kaffen|lukten av kaffe|frokost|lukt av bacon|nytraktet kaffe
10 Sola|sollys|lyset|lys|soloppgang|morgensol|dagslys
5 Blæra|tisse|må tisse|do|må på do|tissetrengt|full blære
-En drøm|Brøytebilen|Naboen|Fuglene|Mamma|Et korps|Søppelbilen|Sulten
#Nevn noe ingen vil ha i julegave
28 Sokker|sokk|strømper|tennissokker|ullsokker|grå sokker|kjedelige sokker
21 En støvsuger|støvsuger|strykejern|mopp|vaskebøtte|vaskemaskin|kjøkkenklut
18 Kull|kullbit|en bit kull|svart kull|stein|kullklump|kullbiter
14 En tom eske|ingenting|tom eske|ingen gave|ikke noe|luft|tom pakke|eske
11 Matteboka|matte|lekser|skolebøker|mattebok|skolebok|leksebok
5 Badevekt|vekt|badevekta|slankebok|treningskort|treningsutstyr|slanking
-En stygg genser|Brukt tyggegummi|Deodorant|En hundevalp|Regninger|Ei seng|En trompet|Juletallerken
#Nevn noe folk gjør på do
29 Bæsjer|bæsje|bæsj|drite|nummer to|bajse|driter|gjøre nummer to
25 Tisser|tisse|tiss|pisse|nummer en|late vannet|tissing
21 Ser på mobilen|mobil|mobilen|telefon|scrolle|spille på mobilen|spiller spill
12 Leser|lese|lese blad|tegneserie|bok|avis|lese avisa
8 Vasker hendene|vaske hender|vaske seg|håndvask|såpe|hendene|vasker seg
5 Gjemmer seg|gjemme seg|slappe av|få fred|pause|hvile|sitte i fred
-Synger|Teller fliser|Tenker|Griller pølser|Leter etter dopapir|Spiller trompet|Ringer mamma|Sovner
#Nevn noe man gjør med en snøball
36 Kaster den|kaste|kaste på noen|snøballkrig|kast|hive|kaster på folk|treffe noen
22 Lager snømann|snømann|bygge snømann|rulle|ruller den stor|lage snøfigur|snømenn
15 Spiser den|spise|smake|slikke på den|smaker på den|spise snø|slikke
12 Putter den i nakken på noen|nakken|i nakken|ned i genseren|under jakka|ned på ryggen|putte
8 Legger den i fryseren|fryseren|fryser|spare|spare til sommeren|gjemme|gjemme den
4 Lager snølykt|snølykt|lykt|snøborg|bygge borg|snølykter|festning
-Sparker den|Sjonglerer|Sender den i posten|Gir den til mamma|Steker den|Selger den|Strikker lue til den|Mister den
#Nevn en grunn til at noen roper hjemme
30 Middagen er klar|middag|mat|maten er ferdig|det er mat|ferdig mat|spise
22 Søsken krangler|krangel|søsken|bråk|slåss|sint|krangling|uenighet
17 Tomt for dopapir|dopapir|do|toalettpapir|ferdig på do|noen er på do|mangler papir
14 Noen må stå opp|stå opp|vekke noen|vekking|kom dere opp|forsover seg|vekke
11 Edderkopp på badet|edderkopp|edderkopper|kryp|insekt|mus|veps
5 Fotball på TV|fotball|mål|landskamp|tv|sport|skirenn|kamp
-Melka er sur|Musikken er for høy|Nettet er borte|Noen har vunnet|Kaffen er kald|Elgen er i hagen|Det regner|Bilnøklene er borte
#Nevn noe det er vanskelig å pakke inn
26 En ball|ball|fotball|badeball|baller|basketball|rund ting
23 En sykkel|sykkel|sparkesykkel|trehjulssykkel|tohjulssykkel|sykler|elsykkel
18 Et levende dyr|dyr|katt|hund|kattunge|hundevalp|kanin
14 Ski|skistaver|staver|hockeykølle|ski og staver|slalåmski|langrennsski
11 En gitar|gitar|tromme|trommer|trommesett|musikkinstrument|instrument
5 En potteplante|plante|blomst|blomster|kaktus|juletre|blomsterpotte
-En bamse|En vase|En paraply|Ei bok|Et hus|En sofa|En frossen kalkun|Et frimerke
#Nevn noe folk gjør på nyttårsaften
33 Skyter opp raketter|raketter|rakett|fyrverkeri|nyttårsrakett|skyte raketter|ser på raketter
20 Spiser god mat|spise|kalkun|mat|middag|festmat|kalkunmiddag
17 Skåler|skål|skåle|bobler|musserende|drikke|drikke brus
13 Kysser noen|kysse|kyss|klemme|klem|nyttårskyss|kline
10 Lover å trene mer|nyttårsforsett|forsett|trene|love ting|slanke seg|begynne å trene
5 Sovner før tolv|sovne|sove|legge seg|legger seg tidlig|sover|sovner
-Danser|Tenner stjerneskudd|Ringer mormor|Teller ned|Spiller spill|Går på ski|Klipper plenen|Passer hunden
#Nevn noe man finner i kjøleskapet
28 Melk|melkekartong|lettmelk|helmelk|skummet melk|kakaomelk|melka
22 Ost|brunost|gulost|hvitost|smøreost|geitost|osten
17 Smør|margarin|smøret|meierismør|smørpakke|smør og margarin|matfett
14 Egg|eggene|eggekartong|høneegg|kokte egg|egget|frokostegg
12 Syltetøy|jordbærsyltetøy|bringebærsyltetøy|marmelade|syltetøyet|blåbærsyltetøy|syltetøyglass
5 Noe som har mugnet|mugg|gammel mat|rester|muggen ost|gamle rester|middagsrester
-Leverpostei|Juice|Ketsjup|Lyset|Agurk|En vott|Avisa|Strykejernet
#Nevn noe en ordentlig snømann trenger
31 Gulrotnese|gulrot|nese|gulrøtter|gulrota|nesa|gulrot til nese
22 Hatt|flosshatt|lue|hatten|hodeplagg|bøtte på hodet|bøtte
17 Skjerf|skjerfet|rødt skjerf|halstørkle|gammelt skjerf|skjerf rundt halsen|bestefars skjerf
14 Knapper|knapp|steiner|stein|kull|kullbiter|småstein|øyne av kull
10 Armer av kvist|armer|kvister|kvist|pinner|greiner|pinne|grein
5 Mye snø|snø|kram snø|snøballer|store snøballer|tre snøballer|våt snø
-En kost|Støvler|Solbriller|En kjæreste|Badering|Et navn|Kuldegrader|Varmeovn
#Nevn en lyd fra bondegården
29 «Mø!»|mø|ku|kyr|kua|rauting|kuer|ku som rauter
21 «Kykeliky!»|kykeliky|hane|høne|høner|hanen|kakling|gokk
18 «Bæ!»|bæ|sau|sauer|lam|geit|breking|mæ
15 «Nøff!»|nøff|gris|griser|grynt|grynting|grisen|nøff nøff
11 Traktoren|traktor|motor|skurtresker|traktorlyd|maskiner|tut fra traktor
5 Bonden som synger|bonden|bonde|synging|bonden som roper|plystring|sang
-En katt som mjauer|Vinden i låven|Et knirkende gjerde|«Vrinsk!»|Trikken|Fluer|En vannpumpe|Heismusikk
#Nevn noe man gjør når man ikke får sove
28 Teller sauer|telle|telle sauer|sauer|sau|telle til hundre|teller
25 Ser på mobilen|mobil|mobilen|telefon|se på tv|film|scrolle|se på film
17 Leser|lese|bok|lese bok|lydbok|tegneserie|lese blad
13 Spiser|spise|nattmat|går til kjøleskapet|mat|brødskive|snacks|kjøleskapet
11 Snur på puta|snu seg|snu puta|vri seg|snur seg rundt|puta|ligger og vrir seg
5 Vekker noen andre|vekke noen|vekke mamma|vekke|vekker mamma og pappa|gå til mamma|vekke pappa
-Drikker varm melk|Går på do|Lytter til regnet|Tenker på jobb|Løper maraton|Står opp|Klipper gresset|Ringer en venn
#Nevn noe barn ikke vil ha på tallerkenen
26 Brokkoli|grønnsaker|blomkål|brokoli|rosenkål|kål|grønnsak|spinat
22 Fisk|torsk|laks|fiskekaker|fiskeboller|fiskepudding|sild
18 Løk|rå løk|hvitløk|stekt løk|rødløk|løkbiter|løkringer
15 Sopp|sjampinjong|champignon|stekt sopp|soppen|soppstuing|sjampinjonger
12 Lever|levermat|innmat|lungemos|stekt lever|lutefisk|blodpudding
5 Tomat|tomater|tomaten|tomatskiver|cherrytomat|rå tomat|tomatbiter
-Poteter|Oliven|Erter|Brun saus|Pannekaker|Kjøttkaker|Tyttebær|Søskenets mat
#Nevn noe man gjør i en bursdag
30 Spiser kake|kake|bløtkake|bursdagskake|sjokoladekake|spise|marsipankake
24 Åpner gaver|gaver|presanger|pakker|få gaver|gave|åpne pakker
18 Synger|synge|sang|bursdagssang|hurra|hurra for deg|synger bursdagssangen
14 Blåser ut lysene|blåse ut lys|lys|kakelys|blåse|blåser|ønske seg noe
9 Leker|leke|stoldans|gjemsel|fiskedam|danse|leker lek
5 Klager over alderen|bli eldre|gammel|alder|føler seg gammel|rynker|bli gammel
-Holder tale|Tar bilder|Vasker opp|Drikker brus|Betaler regninger|Pynter med ballonger|Måker snø|Grøsser av onkels vitser
#Nevn noe som henger på juletreet
29 Julekuler|kuler|julekule|kule|glasskuler|røde kuler|gullkuler
23 Lys|juletrelys|lyslenke|lysene|elektriske lys|lenke med lys|levende lys
18 Stjerna|stjerne|toppstjerne|julestjerne|stjerna i toppen|toppen|spir
13 Kurver|julekurver|julekurv|flettede kurver|kurv|hjerter|papirkurver
11 Norske flagg|flagg|flagglenke|girlander|lenker|glitter|flaggene
5 Pepperkaker|pepperkake|godteri|sjokolade|sukkerstang|kaker|pepperkakehjerte
-Engler|Bjeller|Nisser|Barnas tegninger|Kongler|Bilnøklene|Katten|Klesvasken
#Nevn noe katten gjør for å erte deg
28 Dytter ned ting|dytte|velter ting|velte glass|knuser ting|velte|dytter ting ned fra bordet|dytte glass
23 Klorer på sofaen|klore|klorer|sofaen|ødelegger sofaen|kloring|klor
18 Vekker deg om natta|vekke|mjauer|mjau|bråker om natta|vekker deg|mjauer om natta
14 Ligger på tastaturet|tastatur|ligger på pc en|pc|datamaskin|sitter på pc en|ligger i veien
11 Vil ut og inn hele tiden|vil ut|ut og inn|ut og inn av døra|vil inn|døra|dør
5 Stjeler maten din|stjele mat|spise maten din|stjele|mat|spiser maten|tar maten
-Later som ingenting|Sover på puta di|Kommer med en mus|Stirrer på deg|Biter i tærne|Låner bilen|Tar plassen din|Spiller trekkspill
#Nevn noe som er rødt
27 Nisselua|nissen|nisselue|julenissen|lue|nissedrakt|nisse|nissedress
21 Jordbær|bær|bringebær|tyttebær|rips|kirsebær|jordbærene
17 Blod|sår|neseblod|skrubbsår|blodet|blodig|blodpropp
14 Brannbilen|brannbil|brannvesenet|brannmann|brannbiler|brannstasjon|brannslange
12 Tomat|tomater|ketsjup|ketchup|paprika|tomatsaus|tomatsuppe
5 Flagget|norsk flagg|flagg|det norske flagget|norges flagg|flagget vårt|flagg på flaggstang
-Roser|Et stoppskilt|Epler|Leppestift|En rødspette|Havet|En agurk|Pappas ansikt
#Nevn noe folk tar bilde av på ferie
27 Solnedgangen|solnedgang|sola|soloppgang|sol|solnedgang over havet|himmelen
23 Maten|mat|middagen|is|restaurantmat|tallerkenen|frokosten
19 Stranda|strand|havet|sjøen|bølger|palmer|palme|sand
15 Seg selv|selfie|meg selv|selfier|ansiktet|familien|familiebilde
11 Fjell|fjelltopp|utsikten|utsikt|foss|fossefall|natur
5 Føttene sine|føtter|føttene|beina|tær|tærne|bein i sanda
-Hotellrommet|Gamle hus|Kirker|Katter|Parkeringshuset|Regningen|Koffertene|Et veiskilt
#Nevn noe man gjør når man vinner i spill
29 Skryter|skryte|erte de andre|gnir det inn|erter|skryt|si jeg er best
24 Danser seiersdans|danse|seiersdans|dans|danser|vinnerdans|hopper rundt
21 Jubler|juble|roper|hurra|jubel|rope hurra|hyle
13 Vil spille en gang til|spille igjen|omkamp|igjen|en gang til|spille mer|ny runde
9 Ler|le|ler høyt|smiler|smile|flirer|glis
4 Trøster taperen|trøste|være beskjeden|flaks|si det var flaks|beskjeden|takke for kampen
-Rydder bort brettet|Ringer bestemor|Tar bilde av poengene|Klapper|Gråter|Spiser premien|Løper en æresrunde|Later som ingenting
#Nevn noe folk gjør når de taper i spill
30 Blir sure|sur|sint|furte|bli sint|surmule|sinna
22 Sier at andre jukset|juks|skylde på andre|dere jukser|skylder på noen|beskylde|anklage
17 Velter brettet|velte brettet|kaste brettet|kaste brikkene|velte|kaster terningen|ødelegge spillet
14 Krever omkamp|omkamp|en gang til|spille på nytt|revansj|igjen|ny runde
11 Gråter|gråte|grine|griner|tårer|hulke|sippe
5 Går på rommet sitt|rommet|går sin vei|gå på rommet|smeller med døra|går og legger seg|gå vekk
-Later som ingenting|Gratulerer vinneren|Sier at det var et barnespill|Klager på terningen|Skifter tema|Baker kake til vinneren|Leser reglene på nytt|Ler høyt
#Nevn noe som blir borte på kjøkkenet
28 Teskjeer|teskje|skjeer|skje|småskjeer|teskjeene|bestikk
23 Saksa|saks|papirsaksa|kjøkkensaksa|kjøkkensaks|sakser|den gode saksa
19 Lokk til matboksen|lokk|matboks|lokket|lokk til bokser|plastbokser|bokser
14 Ostehøvelen|ostehøvel|høvel|ostekniv|osteskjærer|høvelen|brødkniv
11 Den siste sjokoladen|sjokolade|godteri|kaker|kjeks|sjokoladen|snop
5 Kluten|klut|oppvaskkost|oppvaskklut|kjøkkenhåndkle|håndkle|svamp
-Fyrstikkene|Oppskrifta|Korketrekkeren|Kaffen|Grytekluten|Komfyren|Strikken til brødposen|Boksåpneren
#Nevn noe folk sier til hunden sin
31 «Sitt!»|sitt|sitt ned|sett deg|sitte|sitt fint|sitt da
23 «Flink bisk!»|flink|flink bisk|flink gutt|snill|snill bisk|dyktig|god hund
18 «Kom!»|kom|kom hit|kom her|kom da|kom så|hit
14 «Gi labb!»|gi labb|labb|labben|gi pote|pote|gi meg labben
10 «Nei!»|nei|fy|slutt|stopp|fy skam deg|ikke gjør det|uff
4 «Så søt du er!»|søt|søte deg|nusselig|så søt|så fin du er|hvem er søt
-«Skal vi gå tur?»|«Ligg!»|«Hent pinnen!»|«Hvor er ballen?»|«Rydd rommet ditt!»|«Har du lest avisa?»|«Ikke spis det!»|«God natt»
#Nevn noe man har på brødskiva
28 Brunost|geitost|gudbrandsdalsost|brun ost|brunosten|prim|brunost og syltetøy
22 Leverpostei|postei|stekt leverpostei|leverpostei med agurk|leverpostei og rødbeter|leverposteien|baconpostei
18 Gulost|ost|hvitost|smøreost|gul ost|gulosten|kremost
14 Syltetøy|jordbærsyltetøy|bringebærsyltetøy|marmelade|sylte|blåbærsyltetøy|tyttebærsyltetøy
12 Skinke|kokt skinke|spekeskinke|salami|servelat|kjøttpålegg|spekemat
5 Makrell i tomat|makrell|fisk|tomatmakrell|laks|røkelaks|sild
-Egg|Bare smør|Kaviar|Peanøttsmør|Agurk|Sjokoladepålegg|Potetgull|Honning
#Nevn noe folk gjør i dusjen
33 Synger|synge|synger høyt|sang|syng|karaoke|nynne
24 Vasker håret|vaske håret|sjampo|vaske seg|såpe|såper seg inn|vasker seg
18 Tisser|tisse|tiss|pisse|tisser i sluket|tissing|late vannet
13 Tenker på livet|tenke|tenker|grubler|drømmer|dagdrømme|filosofere
8 Barberer seg|barbere|barbere beina|skjegg|barbering|barbere seg|høvle skjegget
4 Bruker opp varmtvannet|varmtvann|står altfor lenge|varmt vann|sløse vann|nyte varmen|slappe av
-Pusser tennene|Danser|Leser avisa|Teller fliser|Hopper i vannpytten|Griller|Gråter litt|Øver på en tale
#Nevn noe som er gøy å gjøre i snøen
29 Ake|akebrett|aking|kjelke|rattkjelke|ake på rumpa|akebakke
23 Gå på ski|ski|skitur|slalåm|stå på ski|langrenn|hoppe på ski
18 Snøballkrig|snøball|kaste snøball|snøballer|snøballkamp|kaste snøballer|krig med snø
15 Lage snømann|snømann|bygge snømann|snømenn|snøfigur|lage snømenn|snødame
9 Lage snøengler|snøengel|engel|engler|snøengler|ligge i snøen|lage engel
5 Grave snøhule|snøhule|hule|iglo|tunnel|snøborg|grave|bygge borg
-Måke innkjørselen|Rulle seg|Smake på snøen|Gå på skøyter|Lage spor|Plukke blomster|Sole seg|Skrive navnet sitt
#Nevn noe Nissen gjør resten av året
27 Sover|sove|hvile|hviler|sove lenge|går i hi|slappe av
24 Lager gaver|lage gaver|bygge leker|lage leker|snekre|verksted|jobber på verkstedet
19 Drar til Syden|syden|ferie|sommerferie|stranda|sole seg|bade|reiser
14 Steller reinsdyrene|reinsdyr|rein|mate reinsdyr|reinsdyra|passe på reinsdyr|mate dyra
11 Spiser grøt|grøt|spise|spiser|spise kaker|mat|kaker
4 Klipper skjegget|skjegg|barbere seg|frisør|skjegget|klippe seg|steller skjegget
-Leser ønskelister|Spionerer på barna|Trener|Vasker sleden|Jobber i bank|Går på ski|Lærer matte|Strikker
#Nevn noe man trenger når strømmen går
31 Stearinlys|lys|levende lys|kubbelys|telys|talglys|fyrstikker
25 Lommelykt|hodelykt|lykt|lommelykta|hodelampe|lampe|lys på mobilen
17 Ved til ovnen|ved|peis|vedovn|fyre i peisen|ovn|peisen
13 Ullpledd|pledd|ullteppe|teppe|dyne|varme klær|ullgenser
10 Batterier|batteri|nødlader|strømbank|batteriradio|radio|batteribank
4 Noen å holde i hånda|mamma|klem|hånd|en klem|kos|holde i hånda
-Primus|Et brettspill|Tålmodighet|En elektriker|Vaffeljern|Kaldt pålegg|Naboen|Brødrister
#Nevn noe folk gjør i en heis
25 Ser i gulvet|gulvet|se ned|ser ned|stirrer på skoene|se på skoene|titte ned
23 Ser på mobilen|mobil|mobilen|telefon|scrolle|sjekker mobilen|later som de får en melding
19 Trykker på knappene|knapper|trykke|knapp|trykke på alle knappene|velge etasje|trykker
16 Er helt stille|stille|tie stille|være stille|sier ingenting|stillhet|holder pusten
11 Ser seg i speilet|speil|speilet|speile seg|fikser håret|ordner håret|sjekker håret
5 Promper|prompe|promp|fis|fise|slippe en fis|fjerte
-Prater om været|Hopper|Nynner|Teller etasjer|Hilser|Setter seg ned|Holder døra|Danser folkedans
#Nevn noe barn er redde for
30 Mørket|mørke|når det er mørkt|natta|skygger|lyset av|mørkt
24 Monsteret under senga|monster|monstre|under senga|troll|spøkelser|spøkelse
18 Edderkopper|edderkopp|insekter|kryp|slanger|veps|slange
13 Torden|lyn|tordenvær|lyn og torden|smell|uvær|høye lyder
10 Tannlegen|tannlege|sprøyter|sprøyte|lege|doktoren|boret
5 Brokkoli|grønnsaker|grønnsak|sunn mat|blomkål|rosenkål|spinat
-Store hunder|Støvsugeren|Klovner|Høyder|Å være alene|Kjelleren|Leggetid|Regnbuer
#Nevn noe man gjør for å være snill
27 Hjelper til hjemme|hjelpe|hjelpe til|rydde|ta oppvasken|husarbeid|hjelper noen
24 Gir en klem|klem|klemme|kose|kos|gi klem|klemmer
19 Deler godteriet|dele|deler|dele snop|dele med andre|dele sjokolade|deling
14 Sier noe fint|kompliment|si noe hyggelig|gi ros|ros|si noe pent|smile
11 Gir en gave|gave|gaver|presang|blomster|gi bort noe|kjøpe gave
5 Lager frokost på senga|frokost|lage frokost|lage mat|frokost på sengen|baker|lage middag
-Holder døra åpen|Lar noen vinne|Ringer mormor|Lytter|Låner bort noe|Måker for naboen|Gjemmer fjernkontrollen|Venter på tur
#Nevn noe folk har altfor mange av
26 Sko|par sko|joggesko|støvler|sandaler|skoene|høye hæler
22 Klær|gensere|bukser|t skjorter|kjoler|jakker|ullgensere
18 Kaffekopper|kopper|krus|kopp|kaffekrus|tekopper|glass
14 Ladere og ledninger|ledninger|ladere|kabler|ledning|lader|kabel|gamle ladere
12 Handleposer|poser|plastposer|bæreposer|handlenett|pose|bærenett
5 Passord|passordene|koder|kode|brukernavn|pinkoder|glemte passord
-Bøker|Håndkleduker|Penger|Bilder på mobilen|Puter|Kjøleskap|Julepynt|Krydder
#Nevn noe man finner på stranda
27 Sand|sandkorn|sandslott|masse sand|sandkasse|sanda|sand i buksa
23 Skjell|blåskjell|skjellene|kuskjell|østers|muslinger|sneglehus
18 Krabber|krabbe|strandkrabbe|krabba|småkrabber|krabbeklo|reker
14 Badegjester|folk|mennesker|folk som bader|solere|turister|håndkle
12 Maneter|manet|brennmanet|brennmaneter|glassmanet|tang|sjøgress
5 Flaskepost|flaske|brev|flaske med brev|søppel|skatt|tomflaske
-Steiner|Måker|En glemt sandal|Is|Skispor|Et postkontor|Drivved|En badevakt
#Nevn noe en elg tenker på
28 Mat|gress|blader|spise|kvister|bark|bjørkeblader|eplene i hagen
23 Jegere|jeger|elgjakt|jakt|gjemme seg|jegeren|jakta
18 Biler|bil|vei|krysse veien|trafikk|elgskilt|bilvei|veien
14 Andre elger|elg|elgku|kjæreste|kjærlighet|elgokse|søte elger
12 Skogen|skog|myr|trær|fred og ro|myra|natur
5 Geviret sitt|gevir|horn|hornene|stort gevir|geviret|klø på hornet
-Vinteren|Ulver|Mygg|Å være høy|Bading|Barna sine|Boliglån|Slips
#Nevn noe som er vanskelig å spise pent
28 Spagetti|spagett|pasta|nudler|pasta med saus|spagetti og kjøttsaus|makaroni
24 Taco|tacolefse|tacoskjell|tortilla|burrito|tacoen|hard taco
18 Hamburger|burger|hamburgere|dobbel burger|stor hamburger|cheeseburger|ostburger
14 Is|kuleis|softis|iskrem|is som smelter|isen|kroneis
11 Kyllingvinger|kylling|grillben|spareribs|kyllinglår|ribbein|grillribbe
5 Kremboller|kremboller med kokos|bolle med krem|bløtkake|vannbakkels|fløteboller|krembolle
-Reker|Suppe|Krabbe|Appelsin|Knekkebrød|Maiskolbe|Popkorn|En potet
#Nevn noe man sier når gaven er helt feil
28 «Så fin!»|så fin|så fint|nydelig|fin|den var fin|så flott
24 «Tusen takk!»|takk|tusen takk|mange takk|takk skal du ha|hjertelig takk|takker
18 «Akkurat det jeg ønsket meg!»|det jeg ønsket meg|akkurat det jeg ville ha|ønsket meg|akkurat det jeg trengte|alltid ønsket meg|det har jeg ønsket meg
14 «Har du byttelapp?»|byttelapp|bytte|kan den byttes|kvittering|gavekvittering|bytte den
11 «Den var … spesiell»|spesiell|interessant|annerledes|den var spesiell|uvanlig|artig|morsom
4 «Det skulle du ikke ha gjort»|skulle ikke|det var ikke nødvendig|du skulle ikke gjort det|ikke nødvendig|unødvendig|du skulle ikke ha gjort det
-«Hva er dette?»|«Den har jeg fra før»|«Oi!»|«Hvem er den fra?»|«Så praktisk!»|«Elgen kan få den»|«Hvor har du kjøpt den?»|«Den passer sikkert»
#Nevn noe man gjør på en lang flytur
28 Sover|sove|prøve å sove|ta en blund|dorme|duppe av|sovner
24 Ser film|film|se på film|serie|tv|skjerm|se serier
18 Spiser flymat|spise|mat|flymat|snacks|drikke kaffe|peanøtter
14 Ser ut av vinduet|vindu|vinduet|se på skyene|utsikt|skyer|se ut
11 Går på do|do|gå på do|stå i dokø|tisse|toalettet|dokø
5 Er livredd|flyskrekk|redd|nervøs|holder seg fast|være redd|klamrer seg fast
-Leser|Løser kryssord|Prater med sidemannen|Hører på musikk|Strekker på beina|Bytter bleie|Ringer piloten|Teller måker
#Nevn noe man gjør på en regnværsdag
27 Ser film|film|se på tv|tv|serie|filmkveld|se serier
23 Hopper i vannpytter|vannpytt|dammer|hoppe i dammer|sølepytt|vanndam|hoppe i søla
18 Spiller spill|brettspill|spille|kortspill|dataspill|spill|puslespill
15 Baker|bake|bake boller|vafler|kake|lage vafler|boller
12 Klager på været|klage|sutre|være sur|klager|klage på regnet|furte
4 Leter etter paraplyen|paraply|paraplyen|regntøy|støvler|finne paraply|regnjakke
-Sover|Leser|Rydder i skapet|Tenner i peisen|Steller i hagen|Griller|Vasker klær|Ser ut av vinduet
#Nevn noe man gjør når man kjeder seg
30 Ser på mobilen|mobil|mobilen|telefonen|scroller|skroller|ser på skjerm|spiller på mobilen
22 Spiser|spise|snacks|godteri|leter i kjøleskapet|småspiser|kjøleskapet
18 Ser på TV|tv|film|serie|fjernsyn|se film
13 Sover|sove|legger seg|tar en lur|dupper|ligger på sofaen
10 Klager|klage|maser|sier at det er kjedelig|sutrer|sukker
5 Erter noen|erte|erter søsken|plager broren|plager søsteren|irriterer noen
-Løper maraton|Vasker bilen|Teller frimerker|Strikker telt|Lærer kinesisk|Snakker med planter|Går baklengs|Skriver testamente
#Nevn noe som er klissete
29 Lim|superlim|limstift|limet
22 Honning|honningen|sirup
18 Tyggegummi|tyggis|brukt tyggis
14 Godteri|karamell|slikkepinne|sukkerspinn|kjærlighet på pinne|seigmenn
10 Fingrene til små barn|barnehender|fingre|barnefingre|hender|barn
5 Dørhåndtaket|dørhåndtak|håndtak|fjernkontrollen|bordet|gulvet på kino
-En stein|Sand|En badeball|Papir|En nål|Snø|En ugle|Et vindu
#Nevn noe som er altfor dyrt
28 Strøm|strømregningen|strømmen
22 Bensin|bil|drivstoff|diesel|bilen|lading
19 Mat|maten|matvarer|dagligvarer|kjøtt|julemat
14 Hus|bolig|leilighet|hytte|husleie
10 Klær|merkeklær|sko|joggesko|merkesko
5 Is på stranda|is|softis|iskrem|brus på flyplassen|vann på flyplassen|kioskmat
-Luft|Regnvann|Kongler|Snø|Binders|Stein|Råd fra naboen|Skygge
#Nevn noe Nissen har i sekken
31 Gaver|pakker|gave|julegaver|leker|presanger
21 Appelsiner|klementiner|mandariner|frukt|nøtter|epler
18 Godteri|sjokolade|sukkerstenger|marsipan|pepperkaker|kaker
13 Lista over snille barn|liste|lista|navneliste|ønskelister|snill og slem lista
10 En ekstra lue|lue|votter|klær|sokker|skjegg|reserveskjegg
5 Kull til de slemme|kull|kullbiter|en potet|ris|stein
-En støvsuger|Regninger|Badehåndkle|Solkrem|En liten elefant|Skattekort|Tennisracket|En gressklipper
#Nevn noe folk gjør når de er forelsket
28 Rødmer|rødme|blir rød|blir røde|blir varm
23 Sender meldinger|melding|meldinger|tekster|skriver melding|snapper|ringer
18 Smiler hele tida|smiler|smile|fniser|gliser|ler
14 Kysser|kysse|klemmer|kyss|kosing|holder hender
10 Dagdrømmer|drømmer|tenker på noen|stirrer ut i lufta|glemmer alt
5 Dusjer oftere|dusjer|pynter seg|parfyme|gredde håret|fikser håret|vasker seg
-Vasker garasjen|Kjøper gressklipper|Spiser løk|Teller mynter|Går i hi|Graver en grøft|Bytter dekk|Leser telefonkatalogen
#Nevn et sted du absolutt ikke må fise
30 Heisen|heis|i heisen
22 Kirka|kirke|i kirken|begravelse|bryllup|gudstjeneste
18 Bilen|bil|i bilen|bussen|drosje|taxi|fly
14 Klasserommet|skolen|skole|timen|på jobb|møte
10 Første date|date|stevnemøte|på restaurant|middag med svigerfamilien
6 Under dyna med noen|senga|dyna|sengen|teltet|telt|sovepose
-På fjellet|I storm|På fotballkamp|Alene i skogen|Bak låven|I havet|Ved fossen|På månen
#Nevn noe som får hunden til å bli gal av glede
29 Å gå tur|tur|gå tur|bånd|båndet|luftetur
23 Mat|godbit|godbiter|matskåla|pølse|kjøttbein
18 At du kommer hjem|du kommer hjem|noen kommer hjem|eieren|hjemkomst
14 En ball|ball|pinne|kaste ball|kaste pinne|leke
10 En annen hund|hund|andre hunder|hundevenn|tispe
6 Postmannen|postbud|besøk|gjester|dørklokka|ringeklokka
-Støvsugeren|Et bad|Dyrlegen|Fyrverkeri|En sitron|Kryssord|Paraplyen|Katten på bordet
#Nevn noe som er vanskelig å si nei til
30 Sjokolade|godteri|snop|julegodt
22 Is|iskrem|kake|dessert|softis
17 Å sove litt til|sove|sove lenger|ligge lenger|fem minutter til|snooze
13 Mormor|bestemor|mamma|barnebarn|barn|sjefen
11 Hundens øyne|hund|valp|valpeøyne|hunden|kattunge|katten
5 Gratis ting|gratis|tilbud|salg|gratis mat|gratis prøver
-Lekser|Oppvask|Tannlegen|Tran|Snømåking|Regninger|Kald dusj|Brennesle
#Nevn noe du gjør når du møter en bjørn
30 Løper|løpe|løper vekk|rømmer|stikker av|springer
22 Skriker|skrike|roper|hyler|roper på hjelp|lager lyd
18 Spiller død|spille død|legger meg ned|ligger stille|ligge stille
14 Rygger rolig|rygger|går sakte bakover|gå rolig|rolig|holder meg rolig
10 Klatrer opp i et tre|tre|klatrer|klatre|klatrer i tre
5 Tar bilde|bilde|selfie|film|mobilen|tar en selfie
-Inviterer på kaffe|Klapper den|Ber om autograf|Synger bursdagssang|Kler av meg|Selger lodd|Spør om veien|Danser vals
#Nevn noe man finner i en gammel jakke
29 Penger|mynter|en hundrelapp|småpenger|kronestykker|femtilapp
22 Kvittering|kvitteringer|gammel kvittering|papir|lapp|handleliste
18 Tyggis|tyggegummi|gammel tyggis|papir fra tyggis|pastiller|halspastill
14 Et brukt lommetørkle|lommetørkle|papirlommetørkle|snørrpapir|serviett
11 En vott|vott|votter|hansker|hanske|lue
5 Nøkler|nøkkel|nøkkelen|husnøkkel|sykkelnøkkel
-En banan fra 1994|En levende krabbe|Lyspære|En hel laks|Gressklipper|Frokosten|En hammer|Tapet
#Nevn noe som kan ødelegge julaften
27 Brent mat|maten blir svidd|brent ribbe|ribba|svidd|maten
22 Krangling|krangel|krangle|sure folk|dårlig stemning|uvenner
19 Sykdom|syk|omgangssyke|forkjølelse|influensa|spysyke|feber
15 Strømbrudd|strømmen går|ikke strøm|mørkt|strøm
11 At treet velter|juletreet velter|treet faller|treet|katten i treet|juletreet
4 Glemte gaver|ingen gaver|glemt gave|feil gave|gavene|nissen kommer ikke
-For mye snø|Sang|Pepperkaker|En ny genser|For mange klemmer|Stjerneklar himmel|Nisselue|Marsipan
#Nevn noe man gjør foran speilet
30 Fikser håret|håret|gre håret|grer håret|kjemmer håret|frisyre|hår
22 Pusser tennene|tannpuss|pusse tenner|tenner|tannbørste
17 Sminker seg|sminke|sminker|leppestift|barberer seg|barbering
14 Klemmer kviser|kvise|kviser|klemme kvise|sjekker kviser|pirker i ansiktet
11 Lager grimaser|grimaser|grimase|geiper|rekker tunge|teit fjes
5 Spenner musklene|muskler|spenner muskler|viser muskler|flekser|biceps
-Vasker bilen|Sover|Spiser suppe|Går på ski|Skreller poteter|Planter tulipaner|Leser kart|Strikker
#Nevn noe som går i stykker når du trenger det
28 Bilen|bil|bilen starter ikke|bilbatteri|batteriet
23 Printeren|printer|skriveren|skriver|kopimaskin
18 Mobilen|mobil|telefonen|mobilen går tom|lader|laderen
14 Internett|nettet|wifi|ruteren|nett|trådløst nett
12 Vaskemaskinen|vaskemaskin|oppvaskmaskin|oppvaskmaskinen|komfyren|ovnen
5 Glidelåsen|glidelås|buksa|buksen|skolisser|strikken|knappen
-En stein|Havet|Månen|En skje|Fjellet|En murstein|Regnet|En pute
#Nevn noe som er ekkelt å tråkke på
30 En byggekloss|lego|byggekloss|klosser|legoklosser|leker
24 Hundebæsj|bæsj|hundedritt|dritt|kattebæsj
17 En brunsnegle|snegle|snegler|brunsnegl|snile|sniler
13 Noe vått med sokker på|våt flekk|vann|vått gulv|vann i sokker|søl|snø med sokker
10 Tyggis|tyggegummi|gammel tyggis
6 Glasskår|glass|en tegnestift|tegnestift|spiker|kongle|juletrenåler
-Et teppe|Mose|Sand|Ei pute|En badematte|Parkett|Plenen|Varm asfalt
#Nevn noe man alltid har i bilen
27 Isskrape|isskrapa|iskrape|skrape|snøkost
22 Kvitteringer|søppel|rot|papir|gamle kopper|boss
18 Solbriller|briller|solbrille
14 Tyggis|tyggegummi|godteri|pastiller|snacks|drops
13 Refleksvest|vest|gul vest|varseltrekant|førstehjelp|førstehjelpsskrin|reservehjul
4 En enslig vott|vott|votter|hansker|hanske|en sko|paraply
-En sofa|Akvarium|Trekkspill|Juletre|En komfyr|Tre bestemødre|Vaskemaskin|En robåt
#Nevn noe folk skryter av
29 Barna sine|barn|barna|ungene|barnebarn|barnebarna
22 Bilen|bil|ny bil|båten|båt|elbil
18 Hytta|hytte|hytta si|huset|hus
14 Hvor mye de trener|trening|løping|maraton|birken|muskler|skitur
12 Ferien|ferie|sydentur|reiser|reise|utenlandstur
4 Den flotte vedstabelen|ved|vedstabel|vedstabling|hagen|plenen
-Fotsoppen|Parkeringsboten|Hybelkaninene|Skattesmellen|Tapte votter|Forkjølelsen|Den tomme tanken|Oppvasken
#Nevn noe man gjør i en telttur om natta
29 Fryser|fryse|er kald|kald|skjelver
23 Må tisse|tisse|går på do|tisser|do
18 Hører rare lyder|lyder|hører lyder|er redd|tror det er en bjørn|bjørn
14 Klør på myggstikk|mygg|jakter på mygg|klør|myggstikk|slår mygg
11 Leter etter lommelykta|lommelykt|hodelykt|lykt|leter etter lykta
5 Ligger på en rot|rot|stein|ligger på en stein|vondt i ryggen|ligger vondt
-Tar oppvasken|Ser på TV|Støvsuger|Bader i boblebad|Baker brød|Klipper plenen|Ringer rørlegger|Dekker bord
#Nevn noe som er morsommere enn lekser
29 Å spille dataspill|dataspill|spille|gaming|spill|playstation|roblox|minecraft
23 Leke ute|ute|være ute|leke|leke med venner|venner
18 Fotball|sport|ski|sykle|trampoline|hoppe på trampoline
14 Se film|film|tv|se på tv|serie|youtube
12 Å sove|sove|ferie|ha fri|ligge på sofaen
4 Absolutt alt|alt|alt mulig|hva som helst|alt annet|å se maling tørke
-Flere lekser|Prøver|Å spise såpe|Bankbesøk|Å stå i kø|Tannboring|Ta blodprøve|Å brette laken
#Nevn noe som sier «pip»
28 En mus|mus|musa|musen|rotte
23 Fugler|fugl|fugleunge|kylling|kyllinger|spurv
20 Røykvarsleren|røykvarsler|brannvarsler|brannalarmen|batteriet i røykvarsleren
14 Mikrobølgeovnen|mikro|mikroen|mikrobølgeovn|oppvaskmaskinen|vaskemaskinen|komfyren
11 Mobilen|mobil|telefon|telefonen|vekkerklokka|vekkerklokke
3 Senga når du snur deg|senga|dør|en dør|gulvet|sko|trappa|nye sko
-En ku|En stein|Et tog|Tordenværet|En traktor|En hval|Kirkeklokka|En løve
#Nevn noe du ville tatt med til en øde øy
28 Kniv|en kniv|tollekniv|øks|lommekniv
22 Mat|niste|vann|drikke|sjokolade|matpakke
18 Fyrstikker|lighter|fyr|tennstål|bål
15 En venn|venn|familien|mamma|kjæresten|hunden|hund
12 Mobilen|mobil|telefon|solcellelader|radio
4 En båt|båt|kajakk|flåte|robåt|redningsvest
-Støvsuger|Slips|Juletrefot|Strykejern|Parkeringsskive|Ski|En dørmatte|Vannkoker
#Nevn noe som smaker best ute
28 Pølser|grillpølse|pølse|grillmat|pølse på bål|grilling
22 Kakao|varm sjokolade|sjokolade|kakao på termos
19 Appelsin|appelsiner|påskeappelsin|påskeappelsiner|frukt
14 Is|softis|iskrem|saftis
12 Matpakka|matpakke|brødskive|niste|brødskiver
5 Snø|istapp|istapper|hvit snø|bær rett fra busken|blåbær|bær
-Suppe med gaffel|Lutefisk|Bløtkake i storm|Tannkrem|Mel|Rå løk|Kald kaffe|Buljongterning
#Nevn noe som er flaut
28 Å fise høyt|fise|fis|promp|prompe|slippe en fis
22 Å gå med åpen smekk|åpen smekk|smekken|buksesmekken åpen|glidelås
18 Å falle foran alle|falle|snuble|ramle|gå på trynet|skli
14 Å si feil navn|feil navn|glemme navn|glemme navnet|kalle læreren mamma
13 Foreldre som danser|foreldre|pappa|pappa som danser|mamma|foreldrene mine
4 Å vinke til feil person|vinke til fremmede|vinke|hilse på feil person|vinke til noen du ikke kjenner
-Å drikke vann|Å knyte sko|Å telle til ti|Å eie en kopp|Å ha rett|Å like jul|Å være på tur|Å sove godt
#Nevn noe som er bløtt
27 Pute|en pute|puter|dyne|dyna|seng
23 En bamse|bamse|kosedyr|teddybjørn|bamser
18 En katt|katt|katten|kattunge|pels|hund|kanin
14 Nysnø|snø|puddersnø|snøen
13 Loff|brød|boller|bolle|kake|bløtkake
5 Magen til bestefar|mage|magen|rumpa|bestefar|bestemor|bestemors fang
-Asfalt|En hammer|Knekkebrød|Is på vannet|En kaktus|Tennene|En murvegg|Sagblad
#Nevn en ting du aldri låner bort
31 Tannbørsten|tannbørste|tannbørsta
23 Mobilen|mobil|telefon|telefonen
17 Undertøyet|truse|undertøy|boxer|underbukse|trusa
14 Bankkortet|bankkort|penger|kortet|koden|visakort
11 Bilen|bil|sykkelen|sykkel|elbilen
4 Puta mi|pute|puta|dyna|dyne|kosebamsen|bamse
-Et råd|En kulepenn|Et smil|Klokka på veggen|Været|En binders|Saltet|En snøball
#Nevn noe du hører gjennom veggen hos naboen
28 Musikk|høy musikk|bass|fest|musikken
22 Krangling|krangel|roping|skriking|kjefting
18 Boring|drill|borer|hamring|oppussing|snekring|hammer
14 TV-en|tv|fjernsyn|fotballkamp|film
13 Babyen|baby|babygråt|barnegråt|barn|gråt
5 Snorking|snorker|snork|noen som snorker
-Snøen som faller|Stillhet|En sommerfugl|Månen|Edderkoppen|Tanker|En fisk|Rim på ruta
`;
export const SPM = TEKST.trim().split(/^#/m).filter(Boolean).map(b => {
  const l = b.trim().split('\n'), feil = l.pop().slice(1).split('|');
  return { s: l[0].trim(), feil, svar: l.slice(1).map(r => { const i = r.indexOf(' '), f = r.slice(i + 1).split('|'); return { n: +r.slice(0, i), x: f[0], ord: f }; }) };
});
