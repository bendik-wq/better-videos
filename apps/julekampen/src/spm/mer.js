// Påfyll til bankene i innhold.js. Ett spørsmål per linje, feltene skilt med |. Alt er faktasjekket før det kom inn her.
const les = t => t.trim().split('\n').filter(Boolean).map(l => l.split('|'));

// påstand | s (sant) eller t (tull) | forklaring
export const SANT = les(`
Det har snødd i Sahara flere ganger.|s|I januar 2018 lå det snø på sanddynene i Algerie.
Du sklir mindre på isen med sokker utenpå skoene.|s|Forskere på New Zealand testet det i en bratt og glatt bakke.
De første skøytene var laget av bein fra dyr.|s|Folk skjøv seg fram med en stav mellom beina.
«Let It Snow!» ble skrevet under en hetebølge.|s|Det var i California i juli 1945.
Brenda Lee var 13 år da hun sang «Rockin' Around the Christmas Tree».|s|Den toppet lista i USA først 65 år senere, i 2023.
Indiana Jones er oppkalt etter en hund.|s|Den tilhørte George Lucas, som fant på filmfiguren.
Militæret i USA og Canada følger nissen på radar hver julaften.|s|Det begynte med en telefon til feil nummer i 1955.
På Filippinene starter julesangene i september.|s|Jula varer gjennom alle månedene som slutter på «ber».
Nellikspikeren i juleappelsinen er en tørket blomsterknopp.|s|Den plukkes like før den skulle ha sprunget ut.
Jorda er nærmest sola i januar.|s|Midt på sommeren er vi fem millioner kilometer lenger unna.
Isfjell er laget av frosset havvann.|t|De er ferskvann. De har brukket av fra isbreer på land.
Du mister mesteparten av kroppsvarmen gjennom hodet.|t|Bare rundt en tidel går ut der. Men lue er lurt likevel.
Gangsterfilmen Kevin ser på i «Hjemme alene», er en ekte gammel film.|t|Den ble laget bare for å være med i «Hjemme alene».
«White Christmas» ble skrevet til filmen «White Christmas».|t|Den var med i filmen «Holiday Inn» tolv år før.
Curling ble funnet opp i Canada.|t|Skottene spilte på frosne dammer allerede på 1500-tallet.
Nordpolen er kaldere enn Sydpolen.|t|Sydpolen er mye kaldere. Den ligger nesten 3000 meter høyt.
Flåtten er et insekt.|t|Den har åtte bein og er i slekt med edderkoppene.
Julekaktusen kommer fra ørkenen.|t|Den vokser på trær i fuktige fjellskoger i Brasil.
Rotter ler når du kiler dem.|s|Latteren er så lys at vi ikke kan høre den uten utstyr.
Katter kan ikke kjenne at noe smaker søtt.|s|De mangler smakssansen for sukker.
Geiter har firkantede pupiller.|s|Da ser de nesten hele veien rundt seg mens de spiser.
Gullfisken glemmer alt etter tre sekunder.|t|Den kan huske ting i flere måneder.
Okser blir sinte av fargen rød.|t|De ser ikke rødt slik vi gjør. Det er viftingen som irriterer dem.
Ugla kan snu hodet helt rundt.|t|Den klarer tre kvart runde. Det er imponerende nok.
Flaggermus er blinde.|t|Alle flaggermus kan se, og noen ser svært godt i mørket.
Deler du en meitemark i to, får du to meitemarker.|t|I beste fall overlever den biten som har hodet.
Hunder ser bare i svart-hvitt.|t|De ser blått og gult, men blander rødt og grønt.
Strutsen stikker hodet i sanden når den er redd.|t|Den legger seg flatt på bakken eller løper sin vei.
Astronauter har laget juletre av hermetikkbokser i verdensrommet.|s|Det var i 1973. På toppen satt det en komet i stedet for en stjerne.
Noe av snøen i «Tre nøtter til Askepott» var laget av fiskemel.|s|Han som spilte prinsen, har fortalt at det stinket forferdelig.
Edderkoppen på ansiktet til tyven i «Hjemme alene» var levende.|s|Skuespilleren gikk med på ett eneste opptak.
Julenissen har fått flysertifikat av myndighetene i USA.|s|Det var i 1927. Han fikk med seg flykart også.
Klementinen er oppkalt etter en fransk misjonær.|s|Bror Clément passet hagen på et barnehjem i Algerie.
Det snør på planeten Mars.|s|Noe av snøen er tørris, og fnuggene er trolig små terninger.
I Polen hengte de før i tida grantoppen opp ned i taket til jul.|s|Den ble pyntet med epler, nøtter og halm.
Det kan bli for kaldt til at det snør.|t|Det snør i førti minus også, men lufta er så tørr at det blir lite.
Den første trykte julekalenderen hadde sjokolade bak lukene.|t|Den hadde ikke luker engang. Barna klipte ut og limte på bilder.
I England er «Grevinnen og hovmesteren» en kjær TV-tradisjon.|t|Der er den nesten ukjent. Den kom på riksdekkende TV først i 2018.
Verdens eldste ski er funnet i Telemark.|t|De er funnet i Russland og er rundt 8000 år gamle.
Planten julestjerne er svært giftig.|t|Den er lite giftig og har fått et ufortjent dårlig rykte.
Et høyt rop kan utløse et snøskred.|t|Lyden er minst hundre ganger for svak til det.
Kulderekorden i Norge er fra Svalbard.|t|Den er fra Karasjok 1. januar 1886: 51,4 minusgrader.
Danskenes «risalamande» kommer fra Frankrike.|t|Navnet høres fransk ut, men den ble funnet opp i Danmark.
Hyasinten kommer opprinnelig fra Nederland.|t|Den vokser vilt i Tyrkia, Syria og Libanon.
Har du frost på kinnet, bør du gni det med snø.|t|Det gjør vondt verre. Varm det forsiktig med hånda.
Isbjørner er keivhendte.|t|De bruker begge labbene. Det er en seiglivet myte.
Haier har eksistert lenger enn trær.|s|Haiene er over 400 millioner år gamle. Trærne kom etterpå.
En snegl som sto utstilt på museum i fire år, viste seg å være levende.|s|Den satt limt fast på British Museum i London fram til 1850.
Hummeren tisser fra hodet.|s|Åpningene sitter like ved øynene.
Krokodiller kan ikke rekke tunge.|s|Tunga er festet til bunnen av munnen med en hinne.
Bjørnen tisser ikke mens den ligger i hi.|s|Kroppen gjør avfallet om til protein i stedet.
En last med brunost brant i flere dager i en norsk tunnel.|s|Det skjedde i Brattlitunnelen i Tysfjord i 2013.
Pizza Hawaii ble funnet opp i Canada.|s|En restauranteier i Ontario prøvde det i 1962.
Ketchup var først en fiskesaus uten tomat.|s|Ordet kommer fra Kina. Tomatene ble med først på 1800-tallet.
Sukker gjør barn ville og hyperaktive.|t|Forskere har testet det mange ganger uten å finne noen virkning.
Ananas vokser på trær.|t|Den vokser på en lav plante nede ved bakken.
Kiwifrukten kommer opprinnelig fra New Zealand.|t|Den kommer fra Kina og het lenge kinesisk stikkelsbær.
Cæsarsalaten er oppkalt etter Julius Cæsar.|t|Den er oppkalt etter kokken Caesar Cardini i Mexico.
Lykkekaken kommer fra Kina.|t|Den stammer trolig fra Japan og ble kjent i California.
Den største muskelen i kroppen sitter i rumpa.|s|Den hjelper deg med å reise deg fra sofaen.
Vi bruker bare ti prosent av hjernen.|t|Vi bruker hele, også når vi sover.
Blodet inni kroppen er blått.|t|Det er rødt hele tida. Årene bare ser blå ut gjennom huden.
Tunga har egne soner for søtt, salt og surt.|t|Du kan kjenne alle smakene over hele tunga.
Håret vokser ut tykkere når du barberer det.|t|Stubbene er bare butte i enden, så de føles stivere.
Svelger du en tyggegummi, blir den liggende i magen i flere år.|t|Magen får ikke brutt den ned, men den er ute igjen på noen dager.
Det er levert pizza til den internasjonale romstasjonen.|s|Pizza Hut sendte den opp med en russisk rakett i 2001.
Månen kommer litt lenger unna oss for hvert år.|s|Nesten fire centimeter, omtrent like fort som neglene dine vokser.
Mora til månefareren Buzz Aldrin het Moon før hun giftet seg.|s|«Moon» betyr måne på engelsk. Sønnen tok visst hintet.
Merkur er den varmeste planeten i solsystemet.|t|Venus er varmest. Den tykke lufta der holder på varmen.
Du kan se den kinesiske mur fra månen.|t|Den er altfor smal. Den er vanskelig å se fra romstasjonen også.
Et stjerneskudd er en stjerne som faller.|t|Det er et lite korn av stein eller støv som brenner opp i lufta.
En pingvin i Skottland er blitt generalmajor i Kongens Garde.|s|Nils Olav i dyrehagen i Edinburgh ble forfremmet i 2023.
«Skrik» ble stjålet samme dag som OL på Lillehammer åpnet.|s|Tyvene la igjen et kort: «Takk for dårlig sikring.»
Stortinget har bestemt at det heter «tjuefem» og ikke «femogtyve».|s|Vedtaket er fra 1950. Mange sier fortsatt femogtyve likevel.
«Ja, vi elsker» ble offisiell nasjonalsang først i 2019.|s|Før det hadde ingen vedtatt det. Vi bare sang den.
Trondheim åpnet en egen heis for syklister i 1993.|s|Den heter Trampe og dytter deg opp den bratte Brubakken.
Kongen eier Slottet i Oslo.|t|Det er staten som eier det. Kongen får bruke det.
Bindersen vi bruker i dag, ble funnet opp av en nordmann.|t|Johan Vaaler tok patent, men på en annen og dårligere type.
Folk i USA har sendt babyer i posten.|s|I 1913 kostet det 15 cent å sende en gutt hjem til bestemor.
De siste mammutene levde fortsatt da pyramidene ble bygd.|s|De holdt til på en øy nord for Sibir.
Napoleon var uvanlig kort.|t|Han var rundt 168 centimeter, helt vanlig for den tida.
Keiser Nero spilte fiolin mens Roma brant.|t|Fiolinen ble funnet opp over tusen år senere.
En niåring fikk en by i USA til å tillate snøballkrig.|s|Det hadde vært forbudt der i nesten hundre år.
Snøen kan bli rosa helt av seg selv.|s|Små alger farger den. På engelsk heter det vannmelonsnø.
Isplaneten i «Star Wars» ble filmet på Finse.|s|Hardangerjøkulen ble til planeten Hoth i 1979.
Nordlyset finnes bare om vinteren.|t|Det er der hele året, men sommernettene er for lyse til å se det.
Lemen stuper utfor klipper med vilje når det blir for mange av dem.|t|De gjør ikke det. En Disney-film fra 1958 jukset det til.
Frihetsgudinnen var brun da hun var ny.|s|Hun er kledd i kobber, og vær og vind gjorde henne grønn.
Det var nordmenn som lærte japanerne å spise sushi med laks.|s|På 1980-tallet syntes japanerne at rå laks var en rar idé.
Kvikk Lunsj kom før KitKat.|t|KitKat kom i 1935 under et annet navn. Kvikk Lunsj kom i 1937.
Sonja Henie var elleve år da hun var med i OL for første gang.|s|Hun kom sist i 1924. Fire år senere tok hun gull.
Australia er bredere enn månen.|s|Månen er rundt 3500 kilometer tvers over. Australia er nesten 4000.
Det er flere trær på jorda enn stjerner i Melkeveien.|s|Rundt 3000 milliarder trær mot noen hundre milliarder stjerner.
Det er ingen tyngdekraft på romstasjonen.|t|Den er nesten like sterk som her. Astronautene faller hele tida.
Lynet slår ikke ned to ganger på samme sted.|t|Empire State Building blir truffet rundt 20 ganger i året.
Det er bare ett land mellom Norge og Nord-Korea.|s|Russland grenser til begge to.
Thor Heyerdahl hadde vannskrekk som ung.|s|Likevel ble han verdensberømt for en tur på en hjemmelaget flåte.
Det ble foreslått å gi Finland en norsk fjelltopp i bursdagsgave.|s|Statsministeren sa nei i 2016, blant annet på grunn av Grunnloven.
Sprayboksen er en norsk oppfinnelse.|s|Erik Rotheim søkte om patent på den i 1926.
Henrik Ibsen fikk Nobelprisen i litteratur.|t|Det var Bjørnstjerne Bjørnson som fikk den, i 1903.
Sinnataggen i Vigelandsparken er hogd i stein.|t|Han er av bronse. Hånda er blank fordi så mange holder i den.
Mjøsa er den dypeste innsjøen i Norge.|t|Hornindalsvatnet er dypest, over 500 meter.
Kleopatra levde nærmere månelandingen enn byggingen av Kheopspyramiden.|s|Pyramiden var rundt 2500 år gammel da hun var dronning.
I 1932 rykket soldater i Australia ut mot emuer, og emuene vant.|s|Fuglene var for raske og delte seg i små grupper.
På Columbus' tid trodde de lærde at jorda var flat.|t|De hadde visst at den var rund i nesten 2000 år.
Bobleplast ble egentlig laget for å være tapet.|s|Det var i 1957. Folk ville heller ha det rundt pakkene.
Hermetikkboksen ble funnet opp lenge før boksåpneren.|s|I nesten femti år måtte folk bruke hammer og meisel.
Verdens første webkamera filmet en kaffekanne.|s|Forskere i Cambridge ville slippe å gå forgjeves etter kaffe.
Borrelåsen ble funnet opp av NASA.|t|En sveitser fikk ideen da hunden kom hjem full av borrer.
Henry Ford fant opp bilen.|t|Tyskeren Karl Benz fikk patent på sin i 1886, lenge før Ford.
Den stjålne VM-pokalen i fotball ble funnet av en hund.|s|Hunden Pickles fant den i London i 1966, pakket inn i avispapir.
Det er delt ut OL-medaljer i maleri og musikk.|s|Kunst var med i lekene fra 1912 til 1948.
Gult og rødt kort i fotball er inspirert av trafikklys.|s|En engelsk dommer fikk ideen mens han kjørte bil i London.
Det aller første vinter-OL ble holdt i Norge.|t|Det var i Frankrike i 1924. Men Norge tok flest medaljer.
Bordtennis ble funnet opp i Kina.|t|Det begynte som selskapslek i England på 1800-tallet.
De første som spilte volleyball, gjorde det på en strand i California.|t|Det var i en gymsal i Massachusetts i 1895.
Hvis en svenske sier at du er «rar», er det et kompliment.|s|På svensk betyr «rar» snill og søt.
Engelskmennene har lånt ordet «husband» fra vikingene.|s|«Húsbóndi» var han som styrte huset og gården.
Ordet «muskel» betyr egentlig «liten mus».|s|Romerne syntes en spent muskel så ut som en mus under huden.
SOS er en forkortelse for «Save Our Souls».|t|Bokstavene ble valgt fordi de er så enkle å sende i morse.
Kanariøyene er oppkalt etter kanarifuglen.|t|Navnet kommer av det latinske ordet for hund. Fuglen kom etterpå.
Engelsk er morsmålet til flest mennesker i verden.|t|Kinesisk er størst, og spansk er nummer to.
«Toy Story 2» ble nesten slettet ved et uhell.|s|En ansatt hadde heldigvis en kopi på datamaskinen hjemme.
Donald Duck har vært forbudt i Finland fordi han går uten bukse.|t|Det er en skrøne. Donald er kjempepopulær i Finland.
Den aller første Olsenbanden-filmen er norsk.|t|Den er dansk, fra 1968. Den norske kom året etter.
ABBA måtte spørre en sildefabrikk om lov til å bruke navnet.|s|De fikk ja, så lenge fabrikken ikke trengte å skamme seg.
Céline Dion har vunnet Eurovision for Sveits.|s|Hun er fra Canada, men sang på fransk for Sveits i 1988.
«Morgenstemning» av Grieg handler om en morgen i norske fjell.|t|Den er skrevet til en scene i ørkenen i Marokko.
Elvis Presley var på turné i Europa flere ganger.|t|Han var soldat i Tyskland, men holdt bare konserter i USA og Canada.
«You'll Never Walk Alone» ble skrevet for fotballklubben Liverpool.|t|Den kommer fra musikalen «Carousel» fra 1945.
Bananer er bitte litt radioaktive.|s|De inneholder kalium. Du kan trygt spise så mange du vil.
Det finnes en innsjø i Australia som er rosa.|s|Lake Hillier får fargen av små alger og bakterier.
På Venus står sola opp i vest.|s|Venus snurrer motsatt vei av jorda.
Canada har et eget kriselager med lønnesirup.|s|Tyver stjal rundt 3000 tonn av det i 2011 og 2012.
Ordet «robot» kommer fra et teaterstykke.|s|Karel Čapek skrev stykket på tsjekkisk i 1920.
Spillet Tetris ble laget i Sovjetunionen.|s|Aleksej Pazjitnov laget det på jobben på 1980-tallet.
Nintendo begynte med å lage spillkort.|s|Firmaet ble startet i Kyoto i 1889.
Navnet LEGO er laget av de danske ordene for «lek godt».|s|«Leg godt» ble til LEGO i 1934.
Flagget til Hawaii har det britiske flagget i hjørnet.|s|Det er den eneste delstaten i USA med et annet lands flagg i sitt.
Det finnes en by i Tyrkia som heter Batman.|s|Den ligger ved ei elv som også heter Batman.
Barbie har et etternavn.|s|Hele navnet er Barbara Millicent Roberts.
Saksofonen er oppkalt etter mannen som fant den opp.|s|Adolphe Sax var belgier og tok patent i 1846.
På New Zealand er det flere sauer enn mennesker.|s|Det er omtrent fire til fem sauer per innbygger.
Honningbia har fem øyne.|s|To store på sidene og tre små oppå hodet.
Kua mangler fortenner i overkjeven.|s|Der har den bare en hard pute av hud.
Kolibrien kan fly baklengs.|s|Den kan også stå helt stille i lufta.
De første kamelene levde i Nord-Amerika.|s|De kom over til Asia for flere millioner år siden.
Krokodillen er nærmere i slekt med høna enn med firfisla.|s|Fugler og krokodiller hører til den samme gruppa.
Antarktis er en ørken.|s|Der faller det nesten ikke nedbør.
Los Angeles ligger lenger øst enn Reno, som ligger inne i Nevada.|s|Kysten av California bøyer seg mer enn du tror.
Rio de Janeiro har vært hovedstaden til Portugal.|s|Hoffet flyktet dit fra Napoleon i 1807 og 1808.
Bokstaven å kom inn i norsk først i 1917.|s|Før det skrev folk aa.
Du kan ta toget til Hell i Norge.|s|Hell stasjon ligger i Stjørdal, like ved Værnes.
Det bor flere i London enn i hele Norge.|s|Rundt ni millioner mot drøyt fem og en halv.
Folket fikk stemme over om Norge skulle ha konge.|s|I 1905 sa nesten fire av fem ja til Haakon 7.
Sjokolade er giftig for hunder.|s|Stoffet teobromin i kakaoen er farlig for dem.
Saturn ville flytt i vann hvis badekaret var stort nok.|s|Planeten er lettere enn like mye vann.
Diamanter kan brenne opp.|s|De er rent karbon, nesten som grillkull.
Gull er godkjent som mat.|s|Bladgull på kaka går rett gjennom kroppen.
Kinderegg med leke inni er forbudt i USA.|s|En lov fra 1938 forbyr leker inni godteri.
Fanta ble funnet opp i Tyskland under krigen.|s|Fabrikken fikk ikke tak i det som trengs for å lage Coca-Cola.
Brusen 7 Up hadde en gang medisin i seg.|s|Den inneholdt litium helt fram til 1948.
Grønn te og svart te kommer fra samme plante.|s|Forskjellen er hva de gjør med bladene etterpå.
Øynene til strutsen er større enn hjernen dens.|s|Hvert øye er omtrent fem centimeter tvers over.
Du får mye bedre syn i mørket av å spise ekstra gulrøtter.|t|Britene spredte ryktet for å skjule radaren sin under krigen.
Du får leddgikt av å knekke fingrene.|t|En lege knakk den ene hånda i over 60 år. Den ble like fin.
Eneggede tvillinger har helt like fingeravtrykk.|t|Mønsteret formes av små ting som skjer i magen til mor.
Kameleonen skifter farge for å bli lik det den sitter på.|t|Den gjør det mest for å vise humør og for å holde varmen.
Einstein strøk i matte på skolen.|t|Han kunne vanskelig matte lenge før han fylte femten.
Marie Antoinette sa: «La dem spise kake.»|t|Setningen sto i en bok fra da hun var barn.
Walt Disney ligger frosset ned i en fryser.|t|Han ble kremert i 1966.
Sherlock Holmes sier «elementært, min kjære Watson» i bøkene.|t|Setningen er ikke med i noen av historiene til Conan Doyle.
Darth Vader sier: «Luke, jeg er din far.»|t|Han sier: «Nei, jeg er din far.» Luke-delen har folk lagt til selv.
Monsteret i boka «Frankenstein» heter Frankenstein.|t|Det er han som lagde det, som heter Frankenstein.
Mount Everest er stedet på jorda som er lengst fra midten av kloden.|t|Det er Chimborazo i Ecuador. Jorda er tjukkest rundt ekvator.
Panamahatten kommer fra Panama.|t|Den kommer fra Ecuador, men ble solgt i Panama.
Grønland er større enn Australia.|t|Australia er over tre ganger så stort. Kartet lurer deg.
Katter maler bare når de er glade.|t|De kan også male når de er syke eller redde.
Det er de voksne møllene som spiser hull i ullgenseren.|t|Det er larvene. De voksne spiser ingenting.
Vannet i vasken snurrer motsatt vei sør for ekvator.|t|Vasken er altfor liten til at jordrotasjonen merkes.
Glass er egentlig en væske som renner veldig sakte.|t|Gamle ruter er ujevne fordi de ble laget sånn.
Det er kakaopulver i hvit sjokolade.|t|Den har bare fettet fra kakaobønna, kakaosmør.
Den røde saften i en biff er blod.|t|Det er vann og myoglobin, et stoff som farger muskler røde.
Isaac Newton fikk et eple rett i hodet.|t|Han fortalte bare at han så et eple falle.
`).map(([p, s, f]) => [p, s === 's', f]);

// spørsmål | svar | enhet (tom for årstall)
export const NAERMEST = les(`
Hvor mange bein har 24 nisser og 9 reinsdyr til sammen?|84|bein
Hva blir alle tallene i en adventskalender til sammen, fra 1 til 24?|300|til sammen
Åtte reinsdyr har tre bjeller på hvert bein. Hvor mange bjeller ringer?|96|bjeller
Hvor mange kuler trenger du til 17 snømenn med tre kuler hver?|51|kuler
Bestemor baker sju slag, 36 kaker av hvert. Hvor mange kaker blir det?|252|kaker
Åtte i familien gir én gave til hver av de andre. Hvor mange gaver blir det?|56|gaver
Ti gjester gir hverandre en god jul-klem, alle med alle. Hvor mange klemmer?|45|klemmer
Du klipper et gavebånd i tolv biter, én bit om gangen. Hvor mange klipp?|11|klipp
Du får 1 krone 1. desember, så det dobbelte hver dag. Hvor mye får du den 24.?|8388608|kroner
Hvor mange dager er det fra 17. mai til julaften?|221|dager
Hvor mange dager kan advent vare på det lengste, til og med julaften?|28|dager
Hvor gammel er Kevin i den første «Hjemme alene»?|8|år
Hvilket år kom «Love Actually» på kino?|2003|
Hvilket år sendte NRK «Snøfall» for første gang?|2016|
Hvilket år gikk «The Julekalender» på norsk TV for første gang?|1994|
Hvilket år viste NRK «Jul i Blåfjell» for første gang?|1999|
Verdens første SMS sa «Merry Christmas». Hvilket år ble den sendt?|1992|
Hvilket år feiret tre astronauter julaften i bane rundt månen?|1968|
Hvilket år lyste det første juletreet med elektriske lys, i New York?|1882|
Hvilket år ble «Reisen til julestjernen» spilt på teater for første gang?|1924|
Omtrent hvor mange kilometer er det i luftlinje fra Oslo til Betlehem?|3600|km
Omtrent hvor mange km er det i luftlinje fra Oslo til nissen i Rovaniemi?|1050|km
Hvilket år ble «Grevinnen og hovmesteren» spilt inn for TV?|1963|
Hvilket år kom verdens første julemerke, i Danmark?|1904|
Hvilket år åpnet Operaen i Oslo?|2008|
Hvilket år åpnet Dyreparken i Kristiansand?|1966|
Hvilket år åpnet TusenFryd?|1988|
Hvilket år kom den første Pizza Grandiosa i butikken?|1980|
Hvilket år åpnet den første McDonald's i Norge?|1983|
Hvilket år kom det første norske Donald-bladet?|1948|
Hvilket år kunne vi begynne å vippse penger til hverandre?|2015|
Hvilket år fikk Norge postvesen?|1647|
Hvilket år vedtok Stortinget det norske flagget vi bruker i dag?|1821|
Hvilket år åpnet Norges første jernbane, fra Oslo til Eidsvoll?|1854|
Hvilket år var det vinter-OL i Oslo?|1952|
Hvilket år fikk Jahn Teigen null poeng med «Mil etter mil»?|1978|
Hvilket år ble Norge verdensmester i fotball for kvinner?|1995|
Hvilket år ble Norway Cup arrangert for første gang?|1972|
Hvilket år kom den første iPhonen?|2007|
Hvilket år kom Barbie-dukka?|1959|
Hvilket år fant Ernő Rubik opp kuben sin?|1974|
Hvilket år fløy brødrene Wright for første gang med motor?|1903|
Hvilket år sto Hillary og Tenzing på toppen av Mount Everest?|1953|
Hvor mange trefigurer hadde Emil i Lønneberget på hylla til slutt?|369|figurer
Hvor mange trinn er det i trappa på Flørli i Lysefjorden?|4444|trinn
Hvor mange meter over havet ligger Finse stasjon?|1222|meter
Hvor mange ribbein har et menneske til vanlig?|24|ribbein
Hvor mange år ble Creme Puff, den eldste katten vi vet om?|38|år
Hvor mange år ble Jeanne Calment, det eldste mennesket vi vet om?|122|år
Hvor mange dager brukte Kon-Tiki over Stillehavet?|101|dager
Hvor mange hele timer varte NRKs «Hurtigruten minutt for minutt»?|134|timer
Hvor mange ganger vant Grete Waitz New York Marathon?|9|ganger
Hvor gammel var Martin Ødegaard da han debuterte på landslaget?|15|år
Hvor gammel var Mozart da han skrev sin første symfoni?|8|år
Hvor mange figurer er hogd ut i Monolitten i Oslo?|121|figurer
Hvor gammel er Pippi Langstrømpe i den første boka?|9|år
Hvor mange år sover Tornerose?|100|år
Hvor mange øyne har ei honningbie?|5|øyne
Hvor mange tenner har en voksen hund til vanlig?|42|tenner
Hvor mange ulike pokémon var det i de første spillene?|151|pokémon
Hvor mange mennesker gikk på månen i Apollo-programmet?|12|mennesker
Omtrent hvor mange kilometer er det til månen?|384400|km
Omtrent hvor mange kilometer er det rundt jorda ved ekvator?|40075|km
Omtrent hvor mange prosent av jordoverflaten er dekket av vann?|71|prosent
Omtrent hvor mange prosent av et isfjell ligger under vann?|90|prosent
Omtrent hvor mange grader er det på overflaten av sola?|5500|grader
Ei klokke slår 1 til 12 slag hver hele time. Hvor mange slag på et døgn?|156|slag
Hvor mange hjul har tre biler, to sykler og én trehjulssykkel til sammen?|19|hjul
Hvor mange bokstaver er det i verdens lengste stedsnavn, på New Zealand?|85|bokstaver
Hvor mange knokler er det i én menneskefot?|26|knokler
Hvor mange episoder ble det av «Friends»?|236|episoder
Hvor mange centimeter høy var Robert Wadlow, verdens høyeste mann?|272|cm
Hvor mange kilometer lang er Den kinesiske mur, med alle delene?|21196|km
Hvor mange meter faller Vettisfossen rett ned?|273|meter
Hvor mange meter over fjorden ligger Preikestolen?|604|meter
Hvor mange sekunder varte den første flyturen til brødrene Wright?|12|sekunder
Hvor mange dager var Valerij Poljakov i verdensrommet i ett strekk?|437|dager
Hvor mange ganger suser romstasjonen rundt jorda på ett døgn?|16|ganger
Hvor mange dager bruker Mars på én runde rundt sola?|687|dager
Hvor mange år gammel ble muslingen Ming, et av verdens eldste dyr?|507|år
Hvor mange bein har tusenbeinet med flest bein som vi vet om?|1306|bein
Hvor mange stavkirker står igjen i Norge?|28|stavkirker
Hvor mange poeng fikk Alexander Rybak da han vant Eurovision?|387|poeng
Hvor mange land er med i FN?|193|land
Hvor mange minusgrader er kulderekorden på jorda, målt i Antarktis i 1983?|89|minusgrader
Hvor mange brikker hadde puslespillet som satte verdensrekord i 2011?|551232|brikker
Omtrent hvor mange kilo veier hjertet til en stor blåhval?|180|kilo
Hvor mange tidssoner har Frankrike, med alle øyene rundt i verden?|12|tidssoner
Hvor mange meter dypt er Hornindalsvatnet, den dypeste innsjøen i Europa?|514|meter
Hvor mange meter lang er Lærdalstunnelen?|24509|meter
Omtrent hvor mange kilometer i timen snurrer jorda ved ekvator?|1670|km/t
Hvor mange centimeter hoppet Javier Sotomayor da han satte rekord i høyde i 1993?|245|cm
Hvor mange centimeter hoppet Mike Powell da han satte rekord i lengde i 1991?|895|cm
Hvor mange medaljer har Marit Bjørgen fra OL?|15|medaljer
Hvor mange meter høy var snødama Olympia, bygd i USA i 2008?|37|meter
Hvor mange havner stopper Hurtigruten i på vei nordover fra Bergen til Kirkenes?|34|havner
Hvor mange rom er det i Buckingham Palace?|775|rom
Hvor mange centimeter høy var Zeus, verdens høyeste hund, målt til skulderen?|112|cm
Omtrent hvor mange øyer har Norge, når vi teller med de små?|239057|øyer
Omtrent hvor mange kilometer lang er kysten av Norge, med alle øyer og fjorder?|102936|km
Hvor mange kommuner fikk Norge i 2024?|357|kommuner
Hvor mange prikker er det til sammen på en terning?|21|prikker
Hvor mange kvadrater er det på et sjakkbrett, når du teller alle størrelser?|204|kvadrater
Hvor mange prikker er det til sammen på alle brikkene i et vanlig dominospill?|168|prikker
Hvor mange ganger møtes den lange og den korte klokkeviseren på ett døgn?|22|ganger
Du skriver alle tallene fra 1 til 100. Hvor mange ganger skriver du sifferet 9?|20|ganger
Hvor mange minutter er det i ei uke?|10080|minutter
Snilen kryper 3 meter opp hver dag og sklir 2 ned hver natt. Hvor mange dager på 10 meter?|8|dager
Hvor mange koder finnes på en kodelås med tre tall fra 0 til 9?|1000|koder
Snøballpyramiden har fem lag: 25, 16, 9, 4 og 1. Hvor mange snøballer er det?|55|snøballer
Femten pepperkakemenn. Tre av dem har mistet ett bein. Hvor mange bein er igjen?|27|bein
Åtte lyslenker har 35 pærer hver, og 12 pærer er gått. Hvor mange lyser?|268|pærer
Hvor mange timer er det i hele desember?|744|timer
`).map(([q, n, e]) => [q, +n, e]);

// spørsmål | fire svar. Ingen er riktige
export const FLERTALL = les(`
Hva er det beste pålegget på brødskiva?|Brunost|Leverpostei|Kaviar|Nugatti
Hva er det verste pålegget?|Prim|Kaviar|Leverpostei|Makrell i tomat
Hva skal på vaffelen?|Syltetøy og rømme|Brunost|Smør og sukker|Nugatti
Hva er det beste tilbehøret til ribba?|Surkål|Rødkål|Tyttebær|Medisterkaker
Hører ananas hjemme på pizza?|Ja, selvfølgelig|Nei, aldri|Bare sammen med skinke|Bare når ingen ser det
Hva hører IKKE hjemme på tacoen?|Agurk|Mais|Rå løk|Jalapeños
Hva er verst å finne i matpakka?|En klissete banan|Svett gulost|Tørre brødskiver|Noen andres matpakke
Hva er best på bålet?|Pølser|Marshmallows|Pinnebrød|Poteter i folie
Hva er den beste sommermaten?|Grillpølser|Reker på brygga|Jordbær med fløte|Is, bare is
Hva er den beste dagen i jula?|Lillejulaften|Julaften|Første juledag|Andre juledag
Hva lukter mest jul?|Grantreet|Ribba|Mandariner|Pepperkaker
Når skal juletreet ut?|Trettendedag jul|Tjuendedag jul|Når nålene er borte|Første nyttårsdag
Hva gjør du når du finner mandelen i grøten?|Roper høyt|Gjemmer den i kinnet|Later som ingenting|Deler marsipangrisen
Hvem får marsipangrisen hvis ingen finner mandelen?|Den yngste|Kokken|Alle deler den|Den som gjemte mandelen
Hvilken julesang blir mest spilt i hjel?|«Last Christmas»|«All I Want for Christmas»|«Driving Home for Christmas»|«Feliz Navidad»
Hva er den beste filmen å sovne til i romjula?|«Reisen til julestjernen»|«Ringenes herre»|«Love Actually»|En naturfilm om fugler
Hvor mange ganger tåler du «Hjemme alene» hver jul?|Én gang|To ganger|Så ofte den vises|Null, jeg kan den utenat
Hva er verst å få i julestrømpa?|En appelsin|En tannbørste|Et par sokker|En kålrot
Hva er den mest irriterende gaven å få?|Noe du må skru sammen|Noe du har fra før|Et gavekort som går ut|Et spill med mange regler
Hva er verst når du pakker inn gaver?|Å finne enden på teipen|Runde gaver|For lite papir|Katten som vil hjelpe
Hva svarer du når noen spør hva du ønsker deg?|«Ingenting»|En lang liste|«Overrask meg»|«Penger er greit»
Hvor er den beste plassen ved julebordet?|Nærmest maten|Nærmest døra|Ved siden av bestemor|Ved barnebordet
Hvor lenge er det lov å sove i romjula?|Til ti|Til tolv|Til middag|Til noen roper
Hvem bestemmer hva vi ser på TV i romjula?|Den med fjernkontrollen|Den yngste|Den eldste|Den som roper høyest
Hvilken vei skal dorullen henge?|Papiret utover|Papiret innover|Den står på gulvet|Den er alltid tom
Hva gjør du når du har glemt navnet på noen?|Spør rett ut|Sier «hei, du!»|Kaller alle «vennen»|Venter til noen sier det
Hva sier du når du ikke hørte hva noen sa?|«Hva sa du?»|«Ja ja, akkurat»|«Hæ?»|Nikker og smiler
Hva finner du oftest i en gammel jakkelomme?|En kvittering|Klissete drops|Den andre votten|Penger du hadde glemt
Hva er den beste lyden i verden?|Regn på teltduken|Skoleklokka på fredag|Svor som knaser|Noen som ler høyt
Hva er den verste lyden i verden?|Vekkerklokka|Mygg i mørket|Gaffel mot tallerken|Smatting
Hva er det mest norske som finnes?|Brunost|Matpakka|Å gå på ski|«Ut på tur, aldri sur»
Hva er det beste med snøen?|Å gå på ski|Å ake|Å kaste snøball|Å se på den fra sofaen
Hva er det verste med snøen?|Å måke|Slapset|Å finne bilen|At den smelter
Når er det for tidlig å ringe noen?|Før klokka åtte|Før klokka ti|Før klokka tolv|Aldri ring, send melding
Hva gjør du når et ukjent nummer ringer?|Tar den med en gang|Lar den ringe|Googler nummeret|Svarer med rar stemme
Hvordan avslutter du en telefonsamtale?|«Ha det bra»|«Vi snakkes»|«Hei hei»|Legger bare på
Hva er verst med å være yngst?|Å arve klær|Å sitte i midten bak|Å legge seg først|Å få skylda
Hva er verst med å være eldst?|Å passe de andre|Å være forbilde|Å få skylda|Å alltid måtte gi seg
Hva er det beste med besteforeldre?|Kakene|Historiene|At de sier ja|Klemmene
Hva er mest typisk for en bestemor?|«Har du spist nok?»|Strikker noe|Kaker på boks|Snakker på høyttaler
Hva er mest typisk for en onkel?|Pappavitser|Samme historie hvert år|Sovner etter maten|Vil grille i snøen
Hvem bestemmer egentlig hjemme?|De voksne|Barna|Hunden eller katten|Den som lager maten
Hvor skal hunden sove?|I kurven sin|I sofaen|I senga|Akkurat der den vil
Hva var den beste leken i friminuttet?|Boksen går|Gjemsel|Fotball|Stikkball
Hva er mest irriterende når vi spiller brettspill?|Den som jukser|Den som ikke kan reglene|Den som hater å tape|Den som må på do
Hvilket spill skaper mest bråk?|Monopol|Ludo|Yatzy|Alfapet
Hva er verst å høre fra baksetet?|«Er vi framme snart?»|«Han ser på meg!»|«Jeg må på do»|«Jeg er kvalm»
Hvem er mest irriterende på ferie?|Den som planlegger alt|Den som aldri bestemmer seg|Den som snorker|Den som tar bilde av alt
Hva er den beste unnskyldningen for å gå hjem tidlig?|«Barna er trøtte»|«Jeg må tidlig opp»|«Hunden er alene»|«Jeg har litt vondt i hodet»
Hva er verst å glemme når du skal på hytta?|Dopapiret|Laderen|Fyrstikkene|Kaffen
Hvilken superkraft ville du valgt?|Å fly|Å bli usynlig|Å stoppe tida|Å snakke med dyr
Hvor ville du helst våknet i morgen?|På en strand|På ei snødekt hytte|På et slott|I min egen seng
Hvilket dyr ville du helst vært for en dag?|Ørn|Delfin|Katt|Dovendyr
Hva ville du tatt med til en øde øy?|En kniv|En god venn|En sovepose|Uendelig med sjokolade
Hvem ville du helst byttet plass med i én dag?|Kongen|En astronaut|En fotballstjerne|Hunden
Hva ville du gjort først hvis du ble usynlig?|Skremt noen|Tatt all kaka|Hørt hva de sier om meg|Sneket meg inn på kino
Hvilken tid ville du reist til?|Vikingtida|Steinalderen|Dinosaurenes tid|Hundre år fram
Hva ville vært verst å klare seg uten i en uke?|Mobilen|Dusjen|Senga|Kjøleskapet
Hvilken jobb ville du hatt på nisseverkstedet?|Leketester|Reinsdyrpasser|Pepperkakebaker|Sjefen over lista
Hva ville du gjort hvis du møtte et troll?|Løpt|Tatt bilde|Tilbudt det grøt|Spilt død
Hvilken is er best?|Softis|Kuleis|Pinneis|Rett fra boksen
Hva skal på pølsa?|Bare ketsjup|Bare sennep|Begge deler|Alt de har
Hva skal det være rundt pølsa?|Brød|Lompe|Vaffel|Bare fingrene
Hva er den beste frokosten?|Brødskiver|Havregrøt|Egg og bacon|Restene fra i går
Hva er den beste nattmaten?|Frossenpizza|Frokostblanding|Knekkebrød|Kalde rester
Hva er verst å finne i suppa?|Et hårstrå|Ei flue|En knapp|Et plaster
Hva er det mest overvurderte på julebordet?|Rosenkål|Lutefisk|Sylte|Riskrem
Hvordan skal poteten være?|Kokt|Mos|Ovnsbakt|Pommes frites
Hvordan skal egget være?|Bløtkokt|Hardkokt|Speilegg|Eggerøre
Hvilket potetgull er best?|Salt|Paprika|Rømme og løk|Salt og eddik
Hva tar du mest av i smågodthylla?|Surt|Sjokolade|Lakris|Skumgodt
Hva gjør du med skorpa på pizzaen?|Spiser den|Lar den ligge|Dypper den i dressing|Gir den til noen andre
Hvor er mobilen din om natta?|På nattbordet|Under puta|I et annet rom|I hånda mi
Hvor ofte bør man skifte på senga?|Hver uke|Hver andre uke|Når noen sier fra|Til jul
Hva er den kjedeligste husjobben?|Å støvsuge|Å brette klær|Å ta oppvasken|Å vaske badet
Hvor havner klær som er litt brukt?|I skittentøyet|På stolen|På gulvet|Tilbake i skapet
Hva er verst å tråkke på i mørket?|En byggekloss|Noe vått|Katten|Et støpsel
Hvordan vet du om restene i kjøleskapet er gode?|Jeg lukter|Jeg smaker|Jeg leser datoen|Jeg lar andre prøve
Hva gjør du når vekkerklokka ringer?|Står opp|Slumrer én gang|Slumrer fem ganger|Hvilken klokke?
Hvor lang er en god dusj?|To minutter|Fem minutter|Et kvarter|Til varmtvannet er tomt
Hva er verst når du skal på fest?|Å komme først|Å komme sist|Ikke å kjenne noen|Å ha lik genser som onkel
Hva gjør du når du ser naboen i butikken?|Slår av en prat|Nikker|Leser lenge på melka|Snur og går
Hva er den vanligste løgna?|«Jeg er på vei»|«Jeg så ikke meldinga»|«Det gjør ingenting»|«Jeg har lest vilkårene»
Hva sier du når maten ikke er god?|«Spennende!»|«Jeg er så mett»|Sannheten|Ingenting, jeg spiser alt
Hva gjør du når alle synger bursdagssang for deg?|Synger med|Ser i gulvet|Dirigerer|Vil synke i jorda
Hva er mest pinlig?|Å vinke til feil person|Å kalle læreren «mamma»|Å prompe i en stille heis|Å snuble på flat mark
Hvem gir de beste klemmene?|Bestemor|Mamma eller pappa|Barna|Hunden
Hvem har alltid rett?|Mamma|Bestefar|Den yngste|Jeg
Hva er verst når du går på ski?|Bakglatte ski|Motbakkene|Kalde fingre|Alle som går forbi
Hva er viktigst å ha i tursekken?|Sjokolade|Pølser|Kakao|Tørre sokker
Hva sier du når du møter noen på fjelltur?|«Hei hei!»|«Nydelig vær!»|«Er det langt igjen?»|Ingenting, jeg puster
Hvilken årstid er best?|Vinteren|Våren|Sommeren|Høsten
Hva er det verste småkrypet?|Mygg|Flått|Veps|Klegg
Hvilket vær er best?|Sol og varmt|Kaldt og klart|Regn mot vinduet|Skikkelig storm
Hva er det beste med juleferien?|Maten|Gavene|Å sove lenge|At alle er samlet
Når er det greit å skru på julemusikk?|I november|1. desember|Når vi baker|Aldri
Hva skal stå på toppen av treet?|En stjerne|Et spir|En engel|En nisse
Hvem bør være nisse på julaften?|En onkel|En nabo|Den nærmest døra|Den ekte, selvfølgelig
Hva gir du til noen som har alt?|Sjokolade|Noe hjemmelaget|Et gavekort|Ingenting, de har jo alt
Hvor mange pakker bør hver person få?|Én|Tre|Så mange som får plass|Flere enn i fjor
Hva gjør du med brukt gavepapir?|Bretter det pent|Krøller det sammen|Kaster det på noen|Sjekker om det er penger i
Hva er det beste med nyttårsaften?|Rakettene|Maten|Nedtellingen|Å legge seg tidlig
Hvilket nyttårsforsett ryker først?|Trene mer|Spise mindre godteri|Bruke mobilen mindre|Stå opp tidlig
Hva er verst med å kjøre bil i jula?|Køen|Den som må tisse|Julemusikken|Alle pakkene i fanget
Hva svarer du når noe er litt morsomt i chatten?|«Haha»|«HAHAHA»|En smiley|Ingenting, men jeg smiler
Hvor lite strøm er for lite på mobilen?|Under 50 prosent|Under 20 prosent|Under 5 prosent|Når den slår seg av
Hva mister du oftest?|Mobilen|Nøklene|Den ene sokken|Tråden
Hvor sitter du helst på kino?|Helt foran|Midt i salen|Helt bak|Nærmest utgangen
Hva gjør du i heisen med fremmede?|Ser på tallene|Ser på mobilen|Sier hei|Tar trappa neste gang
Hva er det beste med å bli voksen?|Å bestemme selv|Is til middag|Å være oppe lenge|Det er ikke noe bra
`);

// setning med ____ | sannheten | svar som er for nær ; | husets bløffer ;
export const BLOFF = les(`
De første kunstige juletrærne kom fra Tyskland og var laget av ____.|gåsefjær|fjær;fjør;fjær fra gjess;grønne fjær;fuglefjær;farget gåsefjær;fjær og ståltråd;gåsedun;dun;hønsefjær;svanefjær;andefjær|halm;glass;papp;hestehår
Glitteret på juletreet ble opprinnelig laget av ____.|ekte sølv|sølv;sølvtråd;sølvtråder;tynt sølv;sølvfolie;sølvpapir;sølvstrimler;metall;tynt metall|fiskeskjell;knuste speil;perlemor;løkskall
I USA gjemmer mange en ____ av glass i juletreet. Den som finner den, får en ekstra gave.|agurk|en agurk;sylteagurk;en sylteagurk;syltet agurk;pickle;pickles;grønn agurk;agurk av glass;en agurk av glass;glassagurk;agurkpynt;grønnsak|nøkkel;mus;gulrot;teskje
Barn på Island som har vært slemme, får en ____ i skoen av julenissene.|potet|en potet;råtten potet;en råtten potet;gammel potet;rå potet;poteter;potetskall|kullbit;stein;fisk;regning
I Nederland kommer Sinterklaas hvert år med båt fra ____.|Spania|Madrid;Barcelona;Spain;Sør-Spania|Nordpolen;Norge;Grønland;England
På nyttårsaften i Italia bringer det lykke å ha på seg ____.|rødt undertøy|røde truser;rød truse;en rød truse;truse;rød underbukse;røde underbukser;rød boxer;rød bh;undertøy;nytt undertøy;rødt;noe rødt;røde klær;røde sokker|grønne sokker;to forskjellige sko;bestemors forkle;en papirhatt
På nyttårsaften i Colombia går mange en tur rundt kvartalet med ____.|en tom koffert|tom koffert;koffert;en koffert;kofferten;kofferter;trillekoffert;en trillekoffert;bagasje;tom bag;en tom bag;en reisebag|en levende høne;en paraply;en tent lykt;svigermor på ryggen
På nyttårsaften i Ecuador brenner folk ____ for å bli kvitt det gamle året.|dukker|dukke;en dukke;dukkene;store dukker;papirdukker;pappdukker;halmdukker;strådukker;filledukker;dukker av papp;dukker av papir;utstillingsdukker;figurer;pappfigurer;fugleskremsler;statuer;masker;klær;gamle klær|gamle kalendere;slitte sokker;regninger;juletreet
I Hellas pyntet mange tradisjonelt ____ til jul i stedet for et juletre.|en båt|båt;båten;båter;et skip;skip;en liten båt;en modellbåt;en seilbåt;seilbåt;en fiskebåt;fiskebåt|et fikentre;en geit;en søyle;en vindmølle
På nyttårsaften på Filippinene kler mange seg i ____ for å få lykke og penger.|prikker|prikkete klær;prikkete;prikkete kjole;prikkete skjorte;runde prikker;polkaprikker;polka dots;noe med prikker;sirkler|fiskegarn;striper;gamle sedler;regnfrakk
I Danmark er det gammel skikk å kaste ____ på døra til gode venner på nyttårsaften.|tallerkener|tallerken;gamle tallerkener;knuste tallerkener;asjetter;porselen;gammelt porselen;servise;gammelt servise;fat;kopper;kopper og kar;kopper og fat;krukker;potter;potteskår;skår;glass|rugbrød;sild;røde pølser;småkaker
På Christmasøya stenger de veiene når millioner av ____ vandrer mot havet.|krabber|røde krabber;krabbe;krabbene;kreps|skilpadder;frosker;sjøfugler;pingviner
I 1936 ble det satt ut ____ i Lofoten og Finnmark for å se om de ville trives.|pingviner|kongepingviner;pingvin;kongepingvin;pingvinpar|kenguruer;kameler;papegøyer;flamingoer
I februar 2013 sendte NRK en hel kveld og natt om ____.|ved|vedfyring;vedhogst;vedhogging;vedkløyving;vedstabling;vedkubber;fyring;bjørkeved;ved og fyring;peis;peisen;peiskos;peisbål;bål|frimerker;ostehøvler;postkasser;snøskuffer
I Danmark blir mange ugifte 25-åringer overøst med ____ på bursdagen.|kanel|kanelpulver;malt kanel;kanel og vann;kanel og sukker;kanelsukker;kanelstenger;krydder|remulade;lakrispulver;havregryn;melis
Hvert år holdes det VM i å ____ i den finske bygda Sonkajärvi.|bære kona|bære kone;bære koner;bære kjerringa;bære damer;bære kjæresten;bære kona på ryggen;løpe med kona;løpe med kona på ryggen;kjerringbæring;konebæring|danse tango på ski;kaste pannekaker;snakke med elger;kjøre spark baklengs
I Wales holdes det VM i å snorkle i ____.|en myr|myr;myra;ei myr;torvmyr;ei torvmyr;myrvann;et myrhull;gjørme;gjørmevann;et gjørmehull;søle;en grøft;ei grøft;sump;en sump|en brønn;ertesuppe;en slottsgrav;et akvarium
Ifølge arrangørene skal VM i luftgitar i Finland bidra til ____.|verdensfred|fred;fred i verden;fred på jorda;fred på jord;mer fred;mindre krig;slutt på krig;ingen krig|bedre musikksmak;mindre støy;varmere somre;lengre hår
Hvert år løper folk ned en bratt bakke i England etter ____.|en ost|ost;osten;en rund ost;en stor ost;en gulost;gulost;et ostehjul;ostehjul;en rullende ost;en diger ost|en sau;et rundt brød;et traktorhjul;en løpsk trillebår
Hvert år deler byen Ivrea i Italia seg i lag og kaster ____ på hverandre.|appelsiner|appelsin;appelsinene;modne appelsiner;blodappelsiner;frukt;sitrusfrukter;mandariner;klementiner|tomater;pizzadeig;snøballer;fersk pasta
Hver sommer ror kongehusets folk ut på Themsen for å telle ____.|svaner|svane;svanene;svaneunger;svaneungene;hvite svaner;knoppsvaner;fugler;fuglene|paraplyer;frosker;husbåter;laks
Sagnet sier at kongeriket faller hvis ____ forlater Tower of London.|ravnene|ravner;ravn;ravnen;svarte ravner;de svarte ravnene;seks ravner;kråkene;kråker;korpene;fuglene;fugler|kronjuvelene;katten;spøkelset;vaktene
Byen Christchurch på New Zealand hadde i over tjue år en ____ på lønningslista.|trollmann|en trollmann;trollmannen;trollkar;magiker;tryllekunstner;heksemester;mager|hoffnarr;hobbit;havfrue;dragevokter
I Talkeetna i Alaska var æresordføreren i tjue år en ____.|katt|en katt;katten;pus;kattepus;pusekatt;huskatt;katten Stubbs;gul katt;rød katt|elg;geit;papegøye;snømann
På et hotell i Nairobi stikker ____ hodet inn gjennom vinduet når gjestene spiser frokost.|sjiraffer|sjiraff;sjiraffene;sjiraffen;en sjiraff;ville sjiraffer;giraffer;giraff;giraffene;en giraff|elefanter;strutser;kameler;aper
I Nara i Japan har ____ lært seg å bukke for å få kjeks.|hjorter|hjort;hjortene;hjortedyr;ville hjorter;sikahjorter;sikahjort;dådyr;rådyr;bambi|katter;duer;vaskebjørner;aper
I Lopburi i Thailand er det tradisjon å dekke et stort festbord for ____.|aper|apene;ape;makaker;byens aper;ville aper;apekatter|elefanter;gatehunder;vannbøfler;spøkelser
I La Paz i Bolivia hjelper folk utkledd som ____ til med trafikken.|sebraer|sebra;zebraer;zebra;en sebra|lamaer;klovner;trafikklys;superhelter
Fra øya Molokai på Hawaii sender turister hilsener hjem skrevet rett på ____.|kokosnøtter|kokosnøtt;en kokosnøtt;kokosnøtten;kokos;nøtter|palmeblader;ananaser;surfebrett;skjell
I 2008 bygde en liten by i USA verdens høyeste snødame, med øyevipper av ____.|ski|skiene;gamle ski;skier;et par ski;slalåmski;alpinski;langrennsski;ski og staver|grankvister;kosteskaft;hockeykøller;fiskestenger
I Sveits er det forbudt å ha bare ett ____ hjemme.|marsvin|et marsvin;ett marsvin;marsvin alene;ensomt marsvin;enslig marsvin;marsvinet;dyr;kjæledyr;smådyr;gnager;gullfisk;undulat;papegøye;kanin|armbåndsur;kjøleskap;fonduesett;par ski
Før alle hadde vekkerklokke, vekket Mary Smith folk i London ved å skyte ____ på vinduet.|erter|ert;ertene;grønne erter;små erter;tørre erter;tørkede erter;harde erter|rosiner;snøballer;korker;sukkerbiter
Maskinen som lager sukkerspinn, ble funnet opp av en ____ og en godterimaker.|tannlege|en tannlege;tannlegen;tannlege i USA;dentist;oppfinner|klovn;frisør;sirkusdirektør;ingeniør
Leiren Play-Doh ble først solgt som et middel til å ____.|rense tapet|rense tapeter;rense tapetet;vaske tapet;vaske tapeter;rengjøre tapet;fjerne sot;fjerne sot fra tapet;fjerne flekker;fjerne skitt;fjerne støv;vaske vegger;rense vegger;rense;vaske;gjøre rent|tette vinduer;lokke mus i feller;ta avtrykk av tenner;fylle sprekker i båter
I 1974 ble dagens strekkode brukt i en butikk for første gang, på en pakke ____.|tyggegummi|tyggis;Juicy Fruit;tyggegummier;tyggegummi med frukt;godteri|kaffe;bleier;fyrstikker;havregryn
Før kosmonautene reiser ut i rommet fra Baikonur, tisser de tradisjonelt på ____.|et bussdekk|bussdekk;bussdekket;bussen;et dekk;dekket;dekket på bussen;et bildekk;et hjul;hjulet;et bakhjul;bakhjulet;et busshjul;busshjulet;bakhjulet på bussen;hjulet på bussen|raketten;et juletre;en palme;en statue av Gagarin
Forskere i Cambridge lærte sauer å kjenne igjen ____ på bilder.|kjendiser|kjente folk;kjente mennesker;kjendisansikter;kjente ansikter;ansikter;fjes;folk;mennesker;Obama;Barack Obama;Emma Watson;skuespillere;filmstjerner;bonden;gjeteren;eieren;andre sauer;sauer;sauefjes|trafikkskilt;flagg;ostesorter;skyer
I 2022 fortalte forskere at de hadde lært gullfisk å ____.|kjøre bil|kjøre;kjøre en bil;kjøre biler;kjøre et kjøretøy;styre en bil;styre et kjøretøy;kjøre på land;kjøre akvariet;styre akvariet;kjøre et akvarium;kjøre robot;kjøre robotbil|spille sjakk;male bilder;synge i kor;ta heisen
I 2018 skrev Sverige på Twitter at svenske kjøttboller egentlig kommer fra ____.|Tyrkia|Tyrkiet;Istanbul;Det osmanske riket;Osmanerriket;tyrkerne|Norge;Danmark;Finland;Italia
På Island var det i mange år ikke ____ på torsdager.|fjernsyn|TV;TV-sendinger;sendinger på TV;fjernsynssendinger;fjernsynssending;TV-program;TV-programmer;noe på TV;barne-TV;TV-nyheter;nyheter på TV|skole;varmt vann;fisk til middag;post
Rødfargen karmin, som finnes i noe godteri, lages av ____.|lus|skjoldlus;kochenillelus;kochenille;bladlus;døde lus;tørkede lus;knuste lus;insekter;små insekter;knuste insekter;insekt;biller;småkryp;kryp|rødbeter;rosenblader;hummerskall;chili
En britisk dyreorganisasjon ga i 2020 en gullmedalje for tapperhet til ____.|en rotte|rotte;rotta;rotter;en kjemperotte;kjemperotte;rotta Magawa;Magawa;en gnager;gnager|en brevdue;en kamel;en papegøye;en svane
I Chichibu i Japan finnes det et museum for ____ som ligner på ansikter.|steiner|stein;steinene;fjellsteiner;småstein;gråstein|poteter;skyer;brødskiver;stikkontakter
Hver august kaster folk ____ på hverandre i den spanske byen Buñol.|tomater|tomat;modne tomater;moste tomater;overmodne tomater|puter;paella;meloner;pannekaker
I 1919 ble en bydel i Boston truffet av en flodbølge av ____.|sirup|melasse;mørk sirup;sukker;sukkerlake|maling;ketchup;melk;tjære
Delstaten Maryland i USA har ____ som offisiell idrett.|ridderturnering|lansekamp;ridderkamp;ridderspill;riddere;dyst;turnering;dystløp;ridning med lanse|pølsespising;sekkeløp;fluefiske på hest;strikking
Det fortelles at Napoleon måtte flykte fra en flokk ____ på jakt i 1807.|kaniner|kanin;ville kaniner;harer;tamkaniner|gjess;villsvin;sinte bønder;veps
Den franske dikteren Gérard de Nerval skal ha gått tur med en ____ i bånd.|hummer|en hummer;levende hummer;kreps;krabbe|gås;skilpadde;hane;padde
Dikteren Lord Byron hadde ____ på studenthybelen, fordi hunder var forbudt.|en bjørn|bjørn;en tam bjørn;bjørnunge;en bjørnunge;tam bjørn;bamse|en ulv;tretten høner;et esel;en påfugl
President Calvin Coolidge hadde ____ som kjæledyr i Det hvite hus.|en vaskebjørn|vaskebjørn;vaskebjørnen;vaskebjørner;racoon;Rebecca|en skilpadde;en kenguru med dress;en grevling;et piggsvin
Kunstneren Salvador Dalí tegnet logoen til ____.|en kjærlighet på pinne|Chupa Chups;kjærlighet på pinne;kjærligheter;slikkepinne;slikkepinner;godteri;en slikkepinne|et flyselskap;en støvsuger;en tannkrem;et sirkus
Danmark og Canada kranglet lenge om en øy, og soldatene la igjen ____ til hverandre.|brennevin|sprit;alkohol;whisky;akevitt;snaps;flasker;flasker med brennevin;øl;vin;en flaske;flaskepost|stinkende ost;sinte brev;lego;hockeykøller
I Finland holder de VM i å kaste ____.|mobiltelefoner|mobil;mobiler;mobilen;telefon;telefoner;mobiltelefon;gamle mobiler;Nokia|saunabøtter;fiskeboller;skisko;brevvekter
I den spanske landsbyen Castrillo de Murcia hopper en mann kledd som djevel over ____.|babyer|en baby;baby;spedbarn;barn;nyfødte;nyfødte barn;små barn|brennende stoler;presten;okser;gravsteiner
I Selçuk i Tyrkia møtes folk hver vinter for å se ____ bryte mot hverandre.|kameler|kamel;to kameler;kamelbryting;dromedarer|bakere;bestefedre;geiter;politifolk
I 1954 forbød den franske vinbyen Châteauneuf-du-Pape ____ å lande der.|ufoer|ufo;flygende tallerkener;flyvende tallerkener;romskip;romvesener;romskip fra andre planeter;tallerkener|luftballonger;stærer;fallskjermhoppere;helikoptre fra Paris
Mannen som fant opp Pringles-røret, fikk noe av asken sin gravlagt i ____.|et Pringles-rør|Pringles;Pringles-boks;en Pringles-boks;Pringlesrør;Pringlesboks;chipsboks;en chipsboks;et chipsrør;chipsrør|en potetåker;en golfball;et fyrtårn;en saltbøsse
Leken Slinky, som går ned trapper, ble til da en ingeniør dultet borti ____.|en fjær|fjær;fjæra;stålfjær;en stålfjær;metallfjær;en spiral;spiral|en trompet;en lampeskjerm;et trekkspill;en vekkerklokke
Frisbeen har fått navnet sitt fra et firma som lagde ____.|paier|pai;paien;eplepai;paiformer;pie;kaker;bakverk|grammofonplater;hatter;tallerkener;trampoliner
Den første varen som ble solgt på nettstedet eBay, var en ødelagt ____.|laserpeker|laser;laserpenn;laserpekeren;lommelykt;peker|brødrister;gitar;stol;snøkule
Før Lamborghini lagde sportsbiler, lagde han ____.|traktorer|traktor;traktorene;landbruksmaskiner|symaskiner;espressomaskiner;trekkspill;barnevogner
Lenge før Nokia lagde mobiltelefoner, lagde de ____.|gummistøvler|støvler;gummi;papir;dopapir;kabler;sko;bildekk;dekk;papirmasse;støvel|saunaovner;akvarier;tyggegummi;pianoer
Samsung begynte i 1938 som en butikk som solgte blant annet ____.|tørket fisk|fisk;tørrfisk;nudler;mat;dagligvarer;grønnsaker;sjømat|vekkerklokker;paraplyer;frimerker;sykler
Bilnavnet Volvo er latin og betyr «____».|jeg ruller|ruller;å rulle;rulle;jeg triller;rull;triller;den ruller|jeg er trygg;frisk luft;fire hjul;stål fra nord
Kongeriket Bhutan måler landets brutto nasjonal____.|lykke|lykken;glede;lykkelighet;lykkefølelse|søvn;latter;duft;høyde
I deler av Canada er det vanlig å kjøpe melka i ____.|plastposer|pose;poser;plastpose;posen;en pose;en plastpose|sprayboks;kladder;trebøtter;halvfrosne terninger
Hver 2. februar spår ____ været i den lille byen Punxsutawney.|et murmeldyr|murmeldyr;murmeldyret;Phil;et skogmurmeldyr;skogmurmeldyr;en gnager|en prest med tresko;et ekorn;en kalkun;en blind okse
Under fotball-VM i 2010 tippet ____ riktig vinner i alle kampene til Tyskland.|en blekksprut|blekksprut;blekkspruten;Paul;blekkspruten Paul;akkar|en papegøye;en ku;en bussjåfør;en skilpadde
I 1783 fløy en sau, en hane og ____ med varmluftsballong i Frankrike.|en and|and;anda;ei and;en gås|en geit;en baron;en gris;en apekatt
`).map(([t, s, n, h]) => [t, s, n.split(';').filter(Boolean), h.split(';').filter(Boolean)]);

// spørsmål | riktig | feil | feil | feil | forklaring
export const FINALE = les(`
Hvem er nordmannsgrana oppkalt etter?|En finsk biolog|En norsk skogeier|En dansk gartner|En russisk general|Han het Alexander von Nordmann. Treet kommer fra Kaukasus.
Hva betyr «Joulupukki», det finske navnet på julenissen?|Julebukken|Julegubben|Juleonkelen|Gavemannen|Før gikk folk rundt på gårdene kledd ut som bukker.
Hva står X-en for i «Xmas»?|Kristus|Et kyss|Stjernen|Romertallet ti|På gresk begynner Kristus med en bokstav som ligner på X.
Hva er de røde «blomstene» på en julestjerne egentlig?|Blader|Frukter|Knopper|Frøkapsler|Blomstene er de små knottene i midten.
Hvilken sang var den første som ble spilt på instrumenter i rommet?|«Jingle Bells»|«Stille natt»|«Fly Me to the Moon»|«Yankee Doodle»|To astronauter hadde smuglet med munnspill og bjeller i 1965.
Hva kaller britene andre juledag?|Boxing Day|Pudding Day|Family Day|Second Day|Navnet kommer av gaveesker, ikke av boksing.
Hvorfor feirer mange i Serbia jul 7. januar?|Kirken har en eldre kalender|De venter på de vise mennene|Nyttår er viktigere enn jul|Jula er to uker lang der|Den gamle kalenderen ligger 13 dager etter vår.
Hva betyr egentlig ordet «appelsin»?|Eple fra Kina|Eple fra Spania|Soleple|Søtt eple|På nederlandsk heter den fortsatt «sinaasappel».
Hvem skrev teksten til «Jeg er så glad hver julekveld»?|Marie Wexelsen|Margrethe Munthe|Inger Hagerup|Gustava Kielland|Den sto først i «Ketil», en liten julebok for barn.
Hvilken norrøn gud ble felt av en kvist misteltein?|Balder|Tor|Frøy|Heimdall|Loke lurte den blinde broren hans til å skyte.
Hva ble malt hvitt og brukt som snø i gamle filmer?|Cornflakes|Makaroni|Høy|Rosenblader|Det knaste så høyt at replikkene måtte tas opp på nytt.
Hva er den franske julekaka «bûche de Noël» formet som?|En vedkubbe|En stjerne|En engel|En bjelle|Før var det skikk å brenne en diger julekubbe i peisen.
Hva er det inni de engelske julepaiene «mince pies» i dag?|Tørket frukt|Kjøttdeig|Leverpostei|Potetmos|Før i tida var det faktisk kjøtt i dem.
Hva betyr det tyske ordet for jul, «Weihnachten»?|De hellige nettene|De hvite nettene|De lange nettene|De milde nettene|Nacht er natt, og «weih» er et gammelt ord for hellig.
I hvilket land lar noen julekarpen svømme i badekaret?|Tsjekkia|Portugal|Irland|Island|Et skjell fra fisken i lommeboka skal gi penger hele året.
Hvilket land kommer adventskalenderen fra?|Tyskland|Sverige|England|USA|Moren til Gerhard Lang festet 24 godbiter på papp til ham.
Hva het unionen mellom Norge, Danmark og Sverige fra 1397?|Kalmarunionen|Roskildeunionen|Hansaforbundet|Nordisk råd|Dronning Margrete fikk den i stand. Den holdt til 1523.
Hvilken by var hovedstad i Vest-Tyskland?|Bonn|Frankfurt|München|Hamburg|Beethoven ble født der.
Hvem var den første kvinnen i verdensrommet?|Valentina Teresjkova|Sally Ride|Svetlana Savitskaja|Kathryn Sullivan|Hun fløy alene, 48 ganger rundt jorda, i 1963.
Hva het Haakon 7. før han ble konge av Norge?|Prins Carl|Prins Knud|Prins Erik|Prins Viggo|Sønnen het Alexander, men ble til Olav.
Hvilken mat kan vikingene umulig ha spist?|Poteter|Epler|Ost|Løk|Poteten kom ikke til Norge før på 1700-tallet.
Hvilken polarhelt fikk Nobels fredspris?|Fridtjof Nansen|Roald Amundsen|Otto Sverdrup|Hjalmar Johansen|Han fikk den i 1922 for alt han gjorde for flyktninger.
Hvilket land ga kvinner stemmerett først?|New Zealand|Danmark|Frankrike|Sveits|Det var i 1893. I Sveits måtte de vente til 1971.
Hvem er Bluetooth oppkalt etter?|En vikingkonge|En tannlege|En sjørøver|En hund|Harald Blåtann. Logoen er runene for H og B.
Hva var planen for Eiffeltårnet etter tjue år?|Det skulle rives|Det skulle males gult|Det skulle bli hotell|Det skulle flyttes|Det ble reddet fordi det passet så godt som radiomast.
Hvilken farge har den svarte boksen i et fly?|Oransje|Svart|Blå|Grønn|Den skal være lett å finne. Den heter egentlig ferdsskriver.
Hva heter det minste beinet i kroppen?|Stigbøylen|Hammeren|Ambolten|Halebeinet|Det sitter i øret og er mindre enn et riskorn.
Hva kalles lukta av regn på tørr jord?|Petrichor|Humus|Nimbus|Monsun|Ordet er laget av gresk: stein og gudenes blod.
Hvilken planet bruker lengre tid rundt seg selv enn rundt sola?|Venus|Merkur|Mars|Neptun|243 døgn rundt seg selv, men bare 225 rundt sola.
Hvilken farge har sola, sett fra verdensrommet?|Hvit|Gul|Oransje|Rød|Det er lufta rundt jorda som får den til å se gul ut.
Hva er en gullmedalje i OL laget mest av?|Sølv|Gull|Bronse|Kobber|Utenpå er det et tynt lag med minst seks gram gull.
Hva heter det når is blir til damp uten å smelte først?|Sublimasjon|Kondensasjon|Destillasjon|Krystallisasjon|Derfor kan klesvasken tørke ute selv om det er kuldegrader.
Hvilke dyr var de første i verdensrommet?|Bananfluer|Hunder|Aper|Mus|De ble skutt opp i 1947 og kom levende ned igjen.
Hva er egentlig «hornet» til narhvalen?|En tann|En finne|Et ribbein|En stiv tunge|I gamle dager ble det solgt som horn fra enhjørninger.
Hvilket landdyr er nærmest i slekt med hvalen?|Flodhesten|Elefanten|Isbjørnen|Hesten|Forfedrene til hvalen gikk på fire bein.
Hva har maneten IKKE?|Hjerne|Munn|Mage|Nerver|Den har klart seg uten i over 500 millioner år.
Hva av dette er et bær, ifølge botanikerne?|Banan|Jordbær|Bringebær|Bjørnebær|Det er tomat, agurk og appelsin også.
Hva er det i pukkelen på en kamel?|Fett|Vann|Muskler|Luft|Men en tørst kamel kan drikke 60 liter vann på noen minutter.
Hvilket dyr har de største øynene?|Blekkspruten|Blåhvalen|Strutsen|Elefanten|Hos de største artene er øyet større enn en fotball.
Hvilken av disse hovedstedene ligger lengst nord?|Helsinki|Oslo|Stockholm|Tallinn|Oslo taper med knappe tre mil.
Hvilket land har flest tidssoner?|Frankrike|Russland|USA|Kina|Frankrike har øyer over hele kloden. Kina har bare én sone.
Hva betyr «Sahara» på arabisk?|Ørken|Sand|Sol|Evighet|Så Sahara-ørkenen heter egentlig Ørken-ørkenen.
Hva er nasjonaldyret i Skottland?|Enhjørningen|Løven|Hjorten|Sauen|Den står på det britiske riksvåpenet sammen med Englands løve.
Hva betyr ordet «dinosaur»?|Skrekkøgle|Kjempeøgle|Tordenøgle|Urøgle|Det er brontosaurus som betyr tordenøgle.
Hva betyr «orangutang»?|Skogmenneske|Oransje ape|Trekonge|Lang arm|Ordet er malayisk og har ingenting med oransje å gjøre.
Hva betyr det japanske ordet «emoji»?|Bildetegn|Smilefjes|Følelse|Lite ansikt|At det ligner på «emotion», er helt tilfeldig.
Hva kommer ordet «vindu» av?|Vindøye|Vindhull|Vinddør|Vindskjerm|Engelskmennene lånte ordet og sier «window».
Hvilken gud er tirsdag oppkalt etter?|Ty|Tor|Frøy|Balder|Han mistet hånda i gapet på Fenrisulven.
Hvilken idrett drev en astronaut med på månen i 1971?|Golf|Tennis|Basketball|Skihopp|Alan Shepard hadde med seg køllehode og to baller.
Hva slags instrument er det eldste vi har funnet?|En fløyte|En tromme|En harpe|En lur|Den er av bein og rundt 40 000 år gammel.
Hva er det i den svenske juleretten Janssons fristelse?|Potet og ansjos|Reker og egg|Skinke og ost|Sild og rødbeter|Den svenske ansjosen er egentlig brisling.
Hvilket krydder er kardemomme i slekt med?|Ingefær|Kanel|Nellik|Vanilje|Begge hører til ingefærfamilien, sammen med gurkemeie.
Hvilket dyr har hunderasen dachs navnet sitt fra?|Grevlingen|Pinnsvinet|Villsvinet|Reven|«Dachs» er tysk for grevling. Før het rasen grevlinghund.
Hva heter Norges minste fugl?|Fuglekongen|Gjerdesmetten|Blåmeisen|Kjøttmeisen|Den veier ikke stort mer enn en enkrone.
Grisen Særimne ble spist i Valhall hver kveld. Hva skjedde neste dag?|Den var like hel igjen|Den ble til en ørn|Odin kjøpte en ny|Alle fikk vondt i magen|Slik står det i de norrøne sagnene om Odin og de falne krigerne.
Hvilken by var hovedstad i Japan i over tusen år?|Kyoto|Osaka|Nara|Hiroshima|Fra 794 til keiseren flyttet til Tokyo i 1869.
Hva heter hovedstaden i Mongolia?|Ulan Bator|Astana|Tasjkent|Bisjkek|Navnet betyr «rød helt».
Hvilket grunnstoff er det mest av i universet?|Hydrogen|Helium|Oksygen|Karbon|Tre firedeler av det vanlige stoffet i universet er hydrogen.
Hvilket grunnstoff har tegnet W?|Wolfram|Tinn|Sink|Vismut|Det smelter ikke før det er over 3400 grader.
Hvilket organ lager galle?|Leveren|Galleblæra|Milten|Magesekken|Galleblæra bare oppbevarer den.
Hvor mange par ribbein har de aller fleste?|12|10|14|16|Det er like mange hos kvinner og menn.
Hvilket vitamin manglet sjømennene som fikk skjørbuk?|C|A|D|K|Sitroner og surkål holdt dem friske.
Hvem skrev boka om Don Quijote?|Miguel de Cervantes|Lope de Vega|Dante|Pablo Neruda|Den kom i to deler, i 1605 og 1615.
Hvem malte taket i Det sixtinske kapell?|Michelangelo|Leonardo da Vinci|Rafael|Botticelli|Han sto og malte over hodet i fire år.
Hvem var den første kvinnen som fikk en nobelpris?|Marie Curie|Selma Lagerlöf|Bertha von Suttner|Sigrid Undset|Hun fikk en til i 1911. Da var det i kjemi.
Hva heter de to månene til Mars?|Fobos og Deimos|Io og Europa|Titan og Rhea|Castor og Pollux|Navnene betyr omtrent frykt og skrekk.
Hvilken planet hører den store månen Titan til?|Saturn|Jupiter|Uranus|Neptun|Den har tjukk luft og sjøer av flytende metan.
Hva heter det dypeste stedet i havet?|Marianegropa|Tongagropa|Sognefjorden|Bermudatriangelet|Hele Mount Everest ville forsvunnet nedi der.
Hvilket land er størst i Afrika?|Algerie|Sudan|DR Kongo|Egypt|Sudan var størst helt til landet ble delt i 2011.
Hvilket land i Sør-Amerika har engelsk som offisielt språk?|Guyana|Surinam|Uruguay|Paraguay|Det var britisk koloni fram til 1966.
Hvilket dyr har den tetteste pelsen?|Havoteren|Isbjørnen|Moskusen|Beveren|Opptil 150 000 hår på hver kvadratcentimeter.
Hvilken farge hadde verdens første frimerke?|Svart|Rødt|Blått|Grønt|Det het Penny Black og kom i 1840.
Når kom det første norske frimerket?|1855|1814|1884|1905|Det var blått og hadde riksløven på.
Hvem var statsminister da Norge gikk ut av unionen i 1905?|Christian Michelsen|Johan Sverdrup|Gunnar Knudsen|Johan Nygaardsvold|Han var skipsreder fra Bergen.
Når ble Norge med i NATO?|1949|1945|1955|1961|Norge var ett av tolv land som startet det.
Hvor bodde de norrøne gudene?|Åsgard|Midgard|Jotunheimen|Utgard|Menneskene bodde i Midgard, midt i verden.
Hva heter regnbuebroen til gudene i norrøn mytologi?|Bivrost|Gjallarbru|Valhall|Yggdrasil|Heimdall passer på den og blåser i lur når jotnene kommer.
Hvilken bok begynner med setningen «Kall meg Ismael»?|«Moby Dick»|«Robinson Crusoe»|«Skatten på Sjørøverøya»|«Den gamle mannen og havet»|Hvalen er hvit, og kapteinen er sint.
Hvor mange symfonier skrev Beethoven ferdig?|9|5|15|41|Den siste slutter med «Til glede».
Hvilket instrument gjorde Ole Bull verdensberømt?|Fiolin|Klaver|Cello|Fløyte|Han prøvde også å lage en norsk koloni i USA.
Hvem laget operaen «Tryllefløyten»?|Mozart|Verdi|Wagner|Rossini|Han døde bare noen uker etter premieren i 1791.
Hva er det eneste partallet som er et primtall?|2|4|0|6|Alle andre partall kan deles på to.
Hvilket tall er L i romertall?|50|100|500|5|C er hundre, og D er fem hundre.
I hvilket land ble papiret funnet opp?|Kina|Egypt|Hellas|India|Egypterne skrev på papyrus. Det er noe annet.
Hva kalles skrekken for edderkopper?|Araknofobi|Klaustrofobi|Entomofobi|Akrofobi|Klaustrofobi er skrekken for trange rom.
Hva er det høyeste du kan få med én pil i dart?|60|50|40|100|Trippel tjue er bedre enn midt i blinken, som gir 50.
Hva betyr «Rio Grande»?|Den store elva|Den grønne dalen|Den gamle veien|Den siste grensa|Elva går mellom Mexico og Texas.
Hvilket land var det første som brukte papirpenger?|Kina|Italia|Sverige|Persia|Sverige var først i Europa, i 1661.
Hva skjedde med «Mona Lisa» i 1911?|Bildet ble stjålet|Det ble malt over|Det falt i Seinen|Det ble solgt|Tyven gjemte det i over to år. Så fikk Louvre det igjen.
Hvilket land er minst på fastlandet i Afrika?|Gambia|Togo|Rwanda|Djibouti|Landet følger ei elv og er nesten helt omringet av Senegal.
`);
