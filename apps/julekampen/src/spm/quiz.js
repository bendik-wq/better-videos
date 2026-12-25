// Spørsmålene til Julequizen, sortert etter emne: «spørsmål|riktig|feil|feil|feil|fordi», ett på hver linje.
// Annethvert spørsmål i en omgang er av et eget slag (VRI nederst): gåte, rebus, ord, hva kom først, hvem er jeg eller hvem hører ikke hjemme. Resten kommer fra jul, barn og rart (morsomt og lett å gjette på) og så fra de andre emnene, så alle i rommet får noe de kan. Nye spørsmål kan legges hvor som helst.
// En rebus slutter med tegnene: «Hvilken film er dette? 🚢🧊💔». De vises store på sin egen linje.
const B = {
  jul: `
Hvilken by får hvert år et stort juletre i gave fra Oslo?|London|Paris|København|Berlin|Det er takk for hjelpen under andre verdenskrig.
Hva heter jenta som leter etter stjernen i «Reisen til julestjernen»?|Sonja|Solveig|Marianne|Stine|Den første filmen kom i 1976.
Hva heter hovmesteren i «Grevinnen og hovmesteren»?|James|Charles|Edward|Alfred|Han ble spilt av Freddie Frinton.
Hvem er IKKE en av gjestene i «Grevinnen og hovmesteren»?|Lord Pemberton|Sir Toby|Admiral von Schneider|Mr. Winterbottom|Den fjerde gjesten heter Mr. Pommeroy.
Hvem leser alle rollene på norsk i «Tre nøtter til Askepott»?|Knut Risan|Rolv Wesenlund|Erik Bye|Henki Kolstad|Én mann er prinsen, stemora og Askepott på en gang.
Hvem skrev historien om gjerrigknarken Scrooge?|Charles Dickens|Mark Twain|H.C. Andersen|Oscar Wilde|Boka heter «En julefortelling» på norsk.
Hva betyr ordet «advent»?|Ankomst|Ventetid|Lys|Fred|Det kommer fra latin.
Hvilket treslag er tradisjonelt under pinnekjøttet i gryta?|Bjørk|Gran|Eik|Furu|Pinnene holder kjøttet over vannet, så det dampes.
Hva er lutefisk vanligvis laget av?|Tørrfisk|Røkt laks|Saltsild|Rakfisk|Fisken legges i lut til den svulmer opp.
Hvem er IKKE et av julenissens reinsdyr?|Buster|Dasher|Vixen|Comet|Navnene kommer fra et amerikansk dikt.
I hvilket land er KFC blitt en populær julemiddag?|Japan|Brasil|Canada|Italia|Mange bestiller julebøtta flere uker i forveien.
Hvor er familien på vei når Kevin blir glemt i den første «Hjemme alene»?|Paris|London|Florida|Roma|Moren oppdager det først når flyet er i lufta.
Hva heter de to innbruddstyvene i «Hjemme alene»?|Harry og Marv|Larry og Carl|Barry og Stan|Joe og Frank|De kaller seg «The Wet Bandits».
Hva er den berømte julebukken i Gävle laget av?|Halm|Is|Gran|Marsipan|Den er blitt tent på svært mange ganger.
Hvem skrev «På låven sitter nissen»?|Margrethe Munthe|Alf Prøysen|Thorbjørn Egner|Inger Hagerup|Hun skrev også «Å, jeg vet en seter».
Hvem skrev «Musevisa»?|Alf Prøysen|Thorbjørn Egner|Margrethe Munthe|André Bjerke|Musemor ber alle ungene passe seg for fella.
Hva får du tradisjonelt hvis du finner mandelen i grøten?|Marsipangris|Sjokoladenisse|En appelsin|Oppvasken|Det gjelder å gjemme mandelen i kinnet lengst mulig.
Hvilken dato er Luciadagen?|13. desember|6. desember|10. desember|21. desember|Lucia kommer med lys når det er på det mørkeste.
I hvilket land ligger byen der den ekte St. Nikolas var biskop?|Tyrkia|Finland|Russland|Hellas|Byen het Myra og ligger sør i landet.
Hva heter hunden til Grinchen?|Max|Rex|Buddy|Snoopy|Han må late som han er reinsdyr.
Hvilken sang regnes som verdens mest solgte fysiske singel?|«White Christmas»|«Last Christmas»|«Jingle Bells»|«Feliz Navidad»|Bing Crosby sang den inn i 1942.
Hvilket krydder gjør lussekattene gule?|Safran|Karri|Kardemomme|Ingefær|Det kommer fra en krokus og er svært dyrt.
Hva var IKKE en av de tre vise menns gaver?|Sølv|Gull|Røkelse|Myrra|Bibelen sier ikke at de var tre, bare at det var tre gaver.
Hvem ser svenskene på TV klokka tre på julaften?|Kalle Anka|Pippi|Emil|Mummitrollet|Programmet har gått hver jul i over 60 år.
Hvilket språk er «Buorit juovllat»?|Nordsamisk|Finsk|Islandsk|Estisk|Det betyr god jul.
Når er trettendedag jul?|6. januar|13. desember|13. januar|1. januar|Da skal de vise mennene ha kommet fram til Jesusbarnet.
Hva heter det når utkledde barn går fra dør til dør i romjula?|Å gå julebukk|Å gå kakemarsj|Å gå på nissejakt|Å gå rundt grøten|De synger og får godteri.
Hvilken av disse kakene kokes i smult?|Fattigmann|Krumkake|Sandkake|Pepperkake|Navnet passer dårlig, for deigen har både egg og fløte.
Hvor mange slag kaker skal det tradisjonelt være til jul?|Sju|Fem|Ni|Tolv|Ingen er helt enige om hvilke sju.
Hva heter jenta i NRKs julekalender «Snøfall»?|Selma|Sonja|Ella|Turte|Hun skriver brev til julenissen og ønsker seg en familie.
Hvilket språk blander nissene med norsk i «The Julekalender»?|Engelsk|Tysk|Svensk|Fransk|It's hard to be a nissemann.
Hvem skrev musikken til «Nøtteknekkeren»?|Tsjajkovskij|Mozart|Grieg|Beethoven|Balletten hadde premiere i 1892.
Hva heter skyskraperen i «Die Hard»?|Nakatomi Plaza|Wayne Tower|Oscorp Tower|Stark Tower|John McClane er på julebord der. Uten sko.
Hvilket land kommer «Stille natt» fra?|Østerrike|Sveits|Danmark|Nederland|Den ble sunget første gang i landsbyen Oberndorf.
Hva betyr «Buon Natale»?|God jul på italiensk|God jul på spansk|Godt nyttår på portugisisk|Vel bekomme på latin|Julenissen heter «Babbo Natale» i Italia.
Hvilken ingrediens er marsipan laget av, sammen med sukker?|Mandler|Hasselnøtter|Kokos|Hvetemel|Jo mer mandel, desto finere marsipan.
Hvor vokste Buddy opp i filmen «Elf»?|På Nordpolen|I New York|På Island|I en lekebutikk|Han var ganske mye høyere enn de andre alvene.
Hvem er hovedpersonen i «The Nightmare Before Christmas»?|Jack Skellington|Edward Saksehånd|Beetlejuice|Victor Frankenstein|Han er gresskarkongen i Halloween-byen.
Hvilken farge har adventslysene tradisjonelt i norske kirker?|Lilla|Rød|Gul|Grønn|Lilla er kirkens farge i adventstida.
Hvilket land kommer den elektriske adventsstaken fra?|Sverige|Tyskland|Danmark|Finland|Den ble laget på 1930-tallet.
Hva slags kjøtt er pinnekjøtt?|Lam eller sau|Svin|Okse|Elg|Kjøttet saltes og tørkes, og noen røyker det også.
Hvilken dessert lages av kald risgrøt og pisket krem?|Riskrem|Pannacotta|Fløyelsgrøt|Karamellpudding|Rød saus hører med.
I hvilket land spiser mange tolv druer ved midnatt på nyttårsaften?|Spania|Tyskland|Frankrike|Hellas|Én drue for hvert klokkeslag.
Hva heter den høye italienske julekaka med rosiner i?|Panettone|Tiramisu|Cannoli|Focaccia|Den kommer fra Milano.
Hva heter den tyske julekaka som er dekket av melis?|Stollen|Strudel|Sachertorte|Berliner|Den mest kjente kommer fra Dresden.
Hva er det inni en engelsk «Christmas cracker»?|Papirkrone og vits|Kjeks og ost|Nøtter og rosiner|Sjokolade og penger|To stykker drar i hver sin ende til det smeller.
Hva heter den russiske julenissen på norsk?|Fader Frost|Onkel Snø|Keiser Vinter|Isbjørn-Ivan|Han har med seg barnebarnet sitt, Snøpiken.
Hva heter onkel Skrue på engelsk?|Scrooge McDuck|Richie Duckson|Uncle Penny|Goldie Duck|Han er oppkalt etter gjerrigknarken til Dickens.
Hvor mange reinsdyr har nissen i det gamle diktet, før Rudolf kom?|8|6|7|12|Diktet kom på trykk i 1823.
Hva tennes det tusen av i julesangen?|Julelys|Stjerner|Fakler|Bål|Svenske Emmy Köhler skrev den i 1898.
Hvilken farge hadde klærne til fjøsnissen i gamle dager?|Grå|Grønn|Hvit|Gul|Bare lua var rød.
I hvilken by står juletreet ved Rockefeller Center?|New York|Chicago|Boston|Los Angeles|Arbeiderne på byggeplassen satte opp det første i 1931.
I hvilket land ligger Rovaniemi, der nissen har kontor på Polarsirkelen?|Finland|Sverige|Island|Estland|Der kan du hilse på nissen hele året.
I hvilken norsk by ligger Julehuset, der nissen har sitt eget postkontor?|Drøbak|Røros|Kongsberg|Risør|Det kommer brev dit fra hele verden.
Hva heter skomakeren i «Jul i Skomakergata»?|Andersen|Hansen|Olsen|Pettersen|Han ble spilt av Henki Kolstad.
Hva heter den modige nissejenta i «Jul i Blåfjell»?|Turte|Selma|Ronja|Lussi|Hun er blånisse.
Hva heter gutten med krykke i Dickens' julefortelling?|Lille Tim|Oliver|Pip|David|Faren hans jobber for Scrooge.
Hvor mange spøkelser besøker Scrooge, når vi teller med Marley?|4|3|2|7|Marley kommer først. Så kommer de tre juleåndene.
Hva betyr «Feliz Navidad»?|God jul|Godt nyttår|Hjertelig hilsen|Takk for maten|José Feliciano ga ut sangen i 1970.
Hvilken dag tenner vi det første lyset i adventskransen?|Første søndag i advent|1. desember|Luciadagen|Siste dag i november|Det er fjerde søndag før juledag.
Hva er danskenes brunede poteter stekt i?|Sukker og smør|Brun saus|Øl|Sirup og sennep|De hører til anda og svinesteken på julaften.
Hvilket dyr rir Maria på i julespillene, selv om det ikke står i Bibelen?|Et esel|En kamel|En hest|En okse|Stallen er heller ikke nevnt, bare krybben.
Hva betyr navnet Betlehem?|Brødhuset|Stjernebyen|Fredens by|Kongens stad|Det kommer fra hebraisk.
Hva heter engelen som kom til Maria?|Gabriel|Mikael|Rafael|Uriel|Han er også med i islam, der han heter Jibril.
Hvilken julekake stekes i jern og rulles til et kremmerhus?|Krumkake|Goro|Sandkake|Serinakake|Goro stekes også i jern, men er flat.
Hva er det i den første nøtta i «Tre nøtter til Askepott»?|Jaktklær|Ballkjole|Brudekjole|Glassko|Så kommer ballkjolen, og til slutt brudekjolen.
Hva snubler hovmesteren i gang på gang i «Grevinnen og hovmesteren»?|Et tigerskinn|En teppekant|En stol|En katt|Én gang går han faktisk utenom.
Hvor mange år fyller grevinnen i «Grevinnen og hovmesteren»?|90|80|85|100|Alle gjestene hennes er døde for lenge siden.
Hva heter jenta som får en nøtteknekker til jul i balletten?|Clara|Odette|Giselle|Aurora|De tre andre er med i andre berømte balletter.
Hvem synger «All I Want for Christmas Is You»?|Mariah Carey|Whitney Houston|Céline Dion|Kylie Minogue|Den kom i 1994 og er tilbake på listene hver jul.
Hvem sang «Last Christmas»?|Wham!|a-ha|Queen|Duran Duran|George Michael skrev den på gutterommet sitt.
Hvem sang «Driving Home for Christmas»?|Chris Rea|Elton John|Rod Stewart|Phil Collins|Han skrev den mens han satt fast i trafikken.
Hva heter snømannen som blir levende av en hatt, i den amerikanske julesangen?|Frosty|Olaf|Jack|Snowy|Sangen kom i 1950.
Hvem legger godteri i skoene til tyske barn natt til 6. desember?|Sankt Nikolaus|Påskeharen|Tannfeen|Fjøsnissen|Skoene bør være nypusset.
Hvem kommer med gaver til italienske barn natt til 6. januar?|Heksa Befana|Fjøsnissen|Sankt Nikolaus|Julebukken|Hun flyr på sopelime.
Hvor kommer kalkunen opprinnelig fra?|Amerika|Tyrkia|India|Frankrike|Det engelske navnet «turkey» er en misforståelse.
Hvilken farge har bærene på mistelteinen?|Hvite|Røde|Svarte|Blå|Det er kristtornen som har røde bær.
Hva betyr navnene til reinsdyrene Donner og Blitzen?|Torden og lyn|Is og snø|Natt og dag|Gull og sølv|Det er nesten som på tysk.
Hvilken dag skulle jula jages ut med sopelime i gamle dager?|Tjuendedag jul|Første nyttårsdag|Fjerde juledag|Skjærtorsdag|Det er 13. januar. «Tjuendedags-Knut jager jula ut», sa folk.
Hva slags juletre drysser minst nåler?|Edelgran|Vanlig gran|Lerk|Sitkagran|Nålene er myke og blir sittende lenge.
Hvem skrev «O jul med din glede»?|Gustava Kielland|Margrethe Munthe|Elias Blix|Henrik Wergeland|Vi klapper, neier og svinger oss i ringen.
`,
  barn: `
Hva heter reinsdyret med den røde nesa?|Rudolf|Ronny|Sven|Dasher|Nesa lyser vei for sleden.
Hva heter snømannen i «Frost»?|Olaf|Sven|Hans|Kristoffer|Han elsker varme klemmer.
Hva heter søsteren til Elsa i «Frost»?|Anna|Ariel|Rapunsel|Belle|De vokste opp på slottet i Arendelle.
Hvor mange bein har en maur?|6|8|4|10|Alle insekter har seks bein.
Hvor mange måneder har 31 dager?|7|6|5|8|Tell på knokene, så husker du hvilke det er.
Hva heter ungen til hesten?|Føll|Kalv|Kje|Valp|Den kan stå på egne bein etter en time eller to.
Hvilket dyr bygger demninger i elva?|Beveren|Oteren|Grevlingen|Reven|Den feller trær med tennene.
Hvilket dyr har lengst hals?|Sjiraffen|Kamelen|Strutsen|Elgen|Den har sju nakkevirvler, akkurat som deg.
Hva heter hunden til Tintin?|Terry|Idefix|Pluto|Bamse|På fransk heter den Milou.
Hvem falt oppi gryta med trylledrikk da han var liten?|Obelix|Asterix|Trubadurix|Majestix|Derfor får han nesten aldri mer, uansett hvor mye han maser.
Hva slags dyr er Herr Nilsson, vennen til Pippi?|En ape|En hest|En papegøye|En katt|Hesten bor på verandaen.
Hva heter gården der Emil bor?|Kattholt|Saltkråkan|Bakkebygrenda|Villa Villekulla|Den ligger i Lønneberget i Småland.
Hva lager Emil når han sitter i snekkerbua?|Trefigurer|Fuglekasser|Båter|Skjeer|Til slutt hadde han flere hundre på hylla.
Hvem spiller munnspill og liker å vandre alene i Mummidalen?|Snusmumrikken|Sniff|Hemulen|Mummipappa|Han kommer alltid tilbake om våren.
Hva heter røverdatteren til Astrid Lindgren?|Ronja|Lotta|Madicken|Annika|Bestevennen hennes heter Birk.
Hva heter røverne i Kardemomme by?|Kasper, Jesper og Jonatan|Ole, Dole og Doffen|Per, Pål og Espen|Karius, Baktus og Jens|De bor sammen med en løve.
Hvem hakker i tennene til Jens?|Karius og Baktus|Knoll og Tott|Tom og Jerry|Pompel og Pilt|Til slutt havner de på en flåte langt ute på havet.
Hva heter reven i Hakkebakkeskogen?|Mikkel|Morten|Klatremus|Bamsefar|Han vil helst spise de andre, men får ikke lov.
Ved hvor mange grader fryser vann til is?|0|10|100|4|Det koker ved 100.
Hvilke to farger blander du for å få lilla?|Rød og blå|Gul og blå|Rød og gul|Grønn og rød|Mye rødt gir varm lilla, og mye blått gir fiolett.
Hva heter den gule pokémonen som lager strøm?|Pikachu|Bulbasaur|Squirtle|Jigglypuff|Den har røde kinn og en hale som et lyn.
Hva heter broren til Super Mario?|Luigi|Wario|Toad|Yoshi|Luigi har grønn lue. Mario har rød.
Hva bygger du med i Minecraft?|Blokker|Kort|Kuler|Tau|Du bør ha et hus klart før natta kommer.
Hva heter det triste eselet i bøkene om Ole Brumm?|Tussi|Nasse Nøff|Sprett|Ugla|Halen er festet med en spiker.
Hva svarte Ole Brumm da han kunne få honning eller melk på brødet?|Ja takk, begge deler|Nei takk, jeg er mett|Spør Nasse Nøff|Bare honning|Og så sa han at brødet kunne være det samme.
Hvor mange tommelfingre har fire mennesker til sammen?|8|4|10|16|To hver, ganger fire.
Hva slags dyr er en hingst?|En hest|En gris|En sau|En hund|Hunnen heter hoppe.
Hvordan sover en flaggermus?|Hengende opp ned|På ryggen|Stående på ett bein|I et reir|Da er det bare å slippe taket når den vil fly.
Hvilken årstid er det i Australia når vi har jul?|Sommer|Vinter|Høst|Vår|Der kan julaften feires på stranda.
Hva heter pappaen til Simba i «Løvenes konge»?|Mufasa|Scar|Timon|Pumbaa|Scar er onkelen.
Hva heter cowboyen i «Toy Story»?|Woody|Buzz|Rex|Andy|Han har en slange i støvelen.
Hva slags fisk er Nemo?|En klovnefisk|En gullfisk|En hai|En laks|De bor blant giftige sjøanemoner uten å bli skadet.
Hva slags hus bor Svampebob i?|En ananas|En kokosnøtt|Et skjell|En støvel|Kjæledyret hans er en snegl som sier mjau.
Hva heter skolen til Harry Potter?|Galtvort|Hakkebakken|Kardemomme|Narnia|Toget dit går fra perrong ni og trekvart.
Hvor mange bein har to katter og en høne til sammen?|10|8|12|6|To katter har åtte, og høna har to.
Hvilken finger er «gullebrand»?|Ringfingeren|Pekefingeren|Tommelen|Lillefingeren|Tommeltott, slikkepott, langemann, gullebrand …
Hvor mange melketenner har et barn når alle har kommet?|20|16|28|32|De første faller som regel ut i seksårsalderen.
Hva slags dyr er en pingvin?|En fugl|En fisk|Et pattedyr|Et krypdyr|Den kan ikke fly, men svømmer som en torpedo.
Hvilket land kommer LEGO fra?|Danmark|Sverige|Tyskland|USA|Navnet kommer av «leg godt», altså lek godt.
Hvem får to par strømper i «Bæ, bæ, lille lam»?|Bitte lille bror|Far|Mor|Lammet|Far og mor får søndagsklær.
Hva spiste opp hånda til Kaptein Krok?|En krokodille|En hai|En løve|En blekksprut|Den har slukt en klokke også, så den tikker.
Hva skjer med Pinocchio når han lyver?|Nesa vokser|Han blir rød|Ørene faller av|Han blir usynlig|Han er skåret ut av et trestykke.
Hvilket grisehus klarte ikke ulven å blåse ned?|Det av murstein|Det av halm|Det av kvister|Det av papp|Så prøvde han pipa, og det gikk ikke bra.
Hva kjente prinsessen gjennom alle madrassene?|En ert|En stein|En mynt|En nøtt|Hun lå på tjue madrasser og tjue dyner.
Hva blir løvetannen til når den er ferdig med å blomstre?|En hvit fnokkball|Et rødt bær|En kongle|En nøtt|Hvert frø har sin egen lille fallskjerm.
Hvordan kan du se hvor gammelt et felt tre er?|Telle årringene|Telle greinene|Måle høyden|Lukte på barken|Treet lager én ring for hvert år.
Hvilken planet kalles den røde planeten?|Mars|Venus|Jupiter|Merkur|Den er full av rust.
Hvilken gass er det i ballonger som flyr til værs?|Helium|Oksygen|Nitrogen|Karbondioksid|Den er mye lettere enn luft.
Hvilket land er formet som en støvel?|Italia|Spania|Hellas|Portugal|Støvelen ser ut til å sparke til Sicilia.
Hva er det på flagget til Canada?|Et lønneblad|En bjørn|En elg|En bever|Beveren er landets nasjonaldyr.
Hvilket instrument drar du ut og trykker sammen?|Trekkspill|Blokkfløyte|Harpe|Trommer|Lufta får små metalltunger til å synge.
Hva heter gutten som vokste opp hos ulvene i «Jungelboken»?|Mowgli|Tarzan|Simba|Baloo|Baloo er bjørnen.
Hva glemmer Dory i «Oppdrag Nemo»?|Nesten alt|Å spise|Å svømme|Nøklene sine|Hun husker bare noen sekunder om gangen.
Hvor mange liv har katten, sier vi i Norge?|9|7|3|100|I Spania sier de sju.
`,
  norge: `
Hva heter det høyeste fjellet i Norge?|Galdhøpiggen|Glittertind|Gaustatoppen|Snøhetta|2469 meter over havet.
Hva heter den største innsjøen i Norge?|Mjøsa|Femunden|Randsfjorden|Tyrifjorden|Hjuldamperen Skibladner har gått der siden 1856.
Hvilken elv er Norges lengste?|Glomma|Tana|Lågen|Otra|Den er over 600 kilometer lang.
Hva heter Norges lengste fjord?|Sognefjorden|Hardangerfjorden|Trondheimsfjorden|Oslofjorden|Den går over 200 kilometer innover i landet.
Hvilken by hadde vinter-OL i 1994?|Lillehammer|Oslo|Trondheim|Tromsø|Skøyteløpene gikk i Vikingskipet på Hamar.
Hvilket dyr er det på riksvåpenet til Norge?|En løve|En bjørn|En ørn|En elg|Den har krone på hodet og holder ei øks.
Hva er det vi feirer 17. mai?|Grunnloven|Kongens bursdag|At krigen tok slutt|At vi gikk ut av unionen|Den ble skrevet på Eidsvoll i 1814.
Hvilken by brant i 1904 og ble bygd opp i jugendstil?|Ålesund|Molde|Kristiansund|Florø|Rundt 10 000 mennesker mistet hjemmet på under et døgn.
Hvilket land har Norge lengst grense mot?|Sverige|Finland|Russland|Danmark|Den er over 1600 kilometer.
Hvilken fjord ser du ned på fra Preikestolen?|Lysefjorden|Geirangerfjorden|Hardangerfjorden|Nærøyfjorden|Det er 604 meter rett ned.
Hva heter Norges største øy, når vi ikke teller Svalbard?|Hinnøya|Senja|Langøya|Karmøya|Harstad ligger på den.
Hva er det bilde av på den norske hundrelappen?|Gokstadskipet|En torsk|Et fyr|En bølge|Torsken er på tohundrelappen.
Hvor mange sitter på Stortinget?|169|150|185|200|De kommer fra 19 valgdistrikter.
Hvilken gate går fra Oslo S opp til Slottet?|Karl Johans gate|Bogstadveien|Drammensveien|Storgata|Den er oppkalt etter kongen som bygde Slottet.
Hvilken farge er det IKKE i det samiske flagget?|Svart|Rød|Blå|Grønn|Flagget har rødt, blått, grønt og gult.
Hva har folket kåret til Norges nasjonalrett?|Fårikål|Kjøttkaker|Pinnekjøtt|Lutefisk|Den vant både i 1972 og i 2014.
Hva slags fisk er skrei?|Torsk|Sei|Laks|Kveite|Den svømmer fra Barentshavet til Lofoten for å gyte.
Hvilken togbane går bratt ned fra Myrdal til fjorden?|Flåmsbana|Raumabanen|Bergensbanen|Dovrebanen|Den faller over 860 meter på 20 kilometer.
Hvilken fjellvei ved Åndalsnes har elleve hårnålssvinger?|Trollstigen|Atlanterhavsveien|Lysevegen|Sognefjellsvegen|Den åpnet i 1936.
Hva heter Norges nasjonalfugl?|Fossekallen|Lunden|Spurven|Havørna|Den dykker i iskalde elver midt på vinteren.
Hva betyr «Norge» opprinnelig?|Veien mot nord|Fjellenes land|Isens rike|Nordmennenes øy|Det kommer trolig av ordet «Nordvegen».
Når startet Hurtigruten?|1893|1850|1920|1945|Den første båten het «Vesteraalen».
Hvilken by kalles Norges oljehovedstad?|Stavanger|Bergen|Kristiansund|Hammerfest|Før oljen levde byen av hermetiske sardiner.
Hva kalles det når sola ikke går ned hele døgnet?|Midnattssol|Mørketid|Nordlys|Solverv|På Nordkapp varer den i over to måneder.
Hvor i Norge er det forbudt å ha katt?|Longyearbyen|Lofoten|Røros|Nordkapp|Det er for å verne fuglene på Svalbard.
Hva brukte Rjukan for å få vintersol ned på torget?|Store speil|En heis|Lyskastere|Hvite hustak|De sto ferdig i 2013, hundre år etter ideen.
Hvilken norsk oppfinnelse skjærer osten i tynne skiver?|Ostehøvelen|Ostekniven|Raspen|Kjevlen|Thor Bjørklund på Lillehammer søkte patent i 1925.
Hvilken vei er lengst i Norge?|E6|E18|E39|E8|Den går helt opp til Kirkenes.
Hva heter Norges østligste by?|Vardø|Kirkenes|Halden|Kongsvinger|Den ligger lenger øst enn Istanbul.
Hvilken norsk hund ble brukt til å hente fugl i trange ganger på Værøy?|Lundehund|Buhund|Elghund|Dunker|Den har minst seks tær på hver fot.
Hva heter den store katedralen i Trondheim?|Nidarosdomen|Ishavskatedralen|Mariakirken|Heddal stavkirke|Den er bygd over graven til Olav den hellige.
`,
  natur: `
Hvilket dyr er det største som har levd, så vidt vi vet?|Blåhvalen|Mammuten|Elefanten|Tyrannosaurus rex|Den kan bli rundt 30 meter lang.
Hvilket dyr løper raskest på land?|Geparden|Løven|Hesten|Mynden|Den kan komme opp i rundt 100 kilometer i timen.
Hvilken fugl er raskest når den stuper?|Vandrefalken|Kongeørna|Svalen|Måken|Den er målt til over 300 kilometer i timen.
Hvor mange rom er det i magen til ei ku?|4|2|3|7|Maten tygges to ganger, og det kalles å tygge drøv.
Hvilket dyr har fingeravtrykk som ligner veldig på våre?|Koalaen|Katten|Pandaen|Pingvinen|Trolig gir de koalaen godt grep når den klatrer.
Hvilket av disse dyrene sover hele vinteren?|Pinnsvinet|Reven|Elgen|Haren|Hjertet går fra rundt 200 slag i minuttet til bare 20–25.
Hvilken farge har røyskatten om vinteren?|Hvit|Brun|Grå|Svart|Bare halespissen er svart hele året.
Hvilket bartre mister alle nålene om høsten?|Lerken|Grana|Furua|Eineren|Først blir den helt gul.
Hvilket bær kalles viddas gull?|Multer|Tyttebær|Blåbær|Krekling|I nord kan det være ulovlig å plukke på annen manns grunn.
Hvor gammel kan haien håkjerring bli?|Over 250 år|Rundt 30 år|Rundt 70 år|Rundt 100 år|Den vokser bare omtrent én centimeter i året.
Hva heter den eneste giftige slangen i Norge?|Hoggorm|Buorm|Slettsnok|Stålorm|Stålormen er egentlig en øgle uten bein.
Hvilken fisk svømmer tilbake til elva der den ble født?|Laksen|Torsken|Makrellen|Hysa|Den finner fram ved hjelp av luktesansen.
Hvor mange pingviner lever på Nordpolen?|Ingen|Rundt hundre|Rundt tusen|Over en million|Nesten alle pingviner holder til på den sørlige halvkula.
Hva spiser koalaen nesten bare?|Eukalyptus|Bambus|Frukt|Maur|Bladene gir lite energi, så den sover det meste av døgnet.
Hvilken farge har huden til isbjørnen under pelsen?|Svart|Hvit|Rosa|Grå|Og hårene er egentlig gjennomsiktige.
Hva bruker katten værhårene til?|Å føle seg fram|Å lukte|Å høre bedre|Å holde varmen|De forteller om hodet får plass i hullet.
Hva kalles en flokk med bier på flyttefot?|En sverm|En stim|Et kobbel|Et kull|Den gamle dronninga tar med seg halve kuben.
Hvilken fugl kalles også sjøpapegøye?|Lunden|Skarven|Ternen|Ærfuglen|Nebbet er bare fargerikt om sommeren.
Hvilken del av rabarbraen bør du ikke spise?|Bladene|Stilken|Skallet på stilken|Ingen, alt er trygt|Bladene er fulle av oksalsyre.
Hvilken fugl er størst i verden?|Strutsen|Emuen|Kondoren|Albatrossen|Den kan ikke fly, men løper i rundt 70 kilometer i timen.
Hvilket dyr har blått blod?|Blekkspruten|Frosken|Krokodillen|Slangen|Blodet har kobber der vårt har jern.
Hva slags dyr kan lage perler?|Østers|Reker|Krabber|Sjøstjerner|Det starter med noe som gnager inni skallet.
Hvorfor klikker det når reinsdyr går?|En sene smekker i foten|Klovene er løse|De tygger|De har stein i klovene|Lyden hjelper flokken å holde sammen i snøføyka.
Hvilket dyr har bæsj som er formet som terninger?|Vombaten|Kenguruen|Dovendyret|Eselet|Da triller den ikke vekk fra steinen.
Hva gjør havotere noen ganger når de sover i vannet?|Holder hverandre i labben|Synger|Svømmer i ring på ryggen|Blåser bobler med nesa|Da driver de ikke fra hverandre.
Hvor sitter ørene til sirissen?|På forbeina|På hodet|På magen|På ryggen|Markgresshoppa har dem på bakkroppen, gjemt under vingene.
Hvorfor trommer hakkespetten på trærne om våren?|For å få seg make|For å holde varmen|For å skremme reven|For å få ut vann|Trommingen er sangen dens.
Hva skjer når en blekksprut mister en arm?|Det vokser ut en ny|Den må svømme i ring|Den dør|Den går i dvale|Den nye blir like god som den gamle.
Hva er støvet du får på fingrene av en sommerfugl?|Skjell fra vingene|Pollen|Egg|Støv fra kokongen|Skjellene gir vingene fargene sine.
Hvilket dyr sover med bare halve hjernen om gangen?|Delfinen|Bjørnen|Flaggermusen|Ekornet|Den andre halvdelen passer på at den puster.
`,
  verden: `
Hva er hovedstaden i Australia?|Canberra|Sydney|Melbourne|Perth|Sydney og Melbourne ble ikke enige, så de bygde en ny by.
Hva er hovedstaden i Canada?|Ottawa|Toronto|Montréal|Vancouver|Der har de en av verdens lengste skøytebaner, på en kanal.
Hvilket land har flest innbyggere?|India|Kina|USA|Indonesia|India gikk forbi Kina i 2023.
Hvilket land er størst på kartet?|Russland|Canada|Kina|USA|Det strekker seg over elleve tidssoner.
Hva heter verdens minste land?|Vatikanstaten|Monaco|San Marino|Liechtenstein|Det ligger midt inne i Roma.
Hvilken elv renner gjennom Wien, Budapest og Beograd?|Donau|Rhinen|Elben|Volga|Den er innom ti land på veien til Svartehavet.
Hva heter verdens største varme ørken?|Sahara|Gobi|Kalahari|Atacama|Den er omtrent like stor som USA.
Hvilket hav er størst?|Stillehavet|Atlanterhavet|Indiahavet|Nordishavet|Det dekker rundt en tredel av jorda.
I hvilket land ligger inkabyen Machu Picchu?|Peru|Mexico|Chile|Bolivia|Den ligger på en fjellrygg over 2400 meter over havet.
Hvilket land ga Frihetsgudinnen til USA?|Frankrike|England|Italia|Spania|Hun kom med båt i 350 deler.
Hvilket land har verdens eldste flagg som fortsatt er i bruk?|Danmark|Japan|Hellas|Sveits|Ifølge sagnet falt det ned fra himmelen i 1219.
Hva heter pengene i Japan?|Yen|Yuan|Won|Dong|Ordet betyr «rund».
Hvilket språk snakker de i Brasil?|Portugisisk|Spansk|Brasiliansk|Italiensk|Portugal styrte landet i over 300 år.
Hvor mange stjerner er det i flagget til USA?|50|48|52|13|Én for hver delstat. De 13 stripene er de første koloniene.
I hvilken by står den 828 meter høye skyskraperen Burj Khalifa?|Dubai|New York|Shanghai|Kuala Lumpur|Da den åpnet i 2010, ble den verdens høyeste bygning.
Hvilken by ligger både i Europa og Asia?|Istanbul|Athen|Kairo|Moskva|Bosporosstredet deler byen i to.
Hva står I og K for i IKEA?|Ingvar Kamprad|Inredning och kök|Ikon och kvalitet|Industri och kompani|E og A er gården Elmtaryd og bygda Agunnaryd.
Hvilken øygruppe ligger mellom Island og Skottland og hører til Danmark?|Færøyene|Shetland|Orknøyene|Hebridene|Der bor det flere sauer enn folk.
Hva heter verdens største øy?|Grønland|Madagaskar|Borneo|Ny-Guinea|Australia regnes som et eget kontinent.
Hva heter verdens dypeste innsjø?|Bajkalsjøen|Mjøsa|Loch Ness|Victoriasjøen|Den ligger i Sibir og er over 1600 meter dyp.
I hvilket land ligger Taj Mahal?|India|Iran|Pakistan|Tyrkia|Keiseren bygde det til minne om kona si.
Hvilken kanal går fra Middelhavet til Rødehavet?|Suezkanalen|Panamakanalen|Kielkanalen|Korintkanalen|I 2021 sperret ett skip hele kanalen i seks dager.
Hvilket land er kengurua fra?|Australia|Sør-Afrika|Brasil|New Zealand|Den kan ikke hoppe baklengs.
Hvilken by er kjent for gondoler og har kanaler i stedet for gater?|Venezia|Roma|Napoli|Firenze|Den er bygd på over hundre små øyer.
Hvor mange land har Danmark grense til på fastlandet?|1|2|3|0|Bare Tyskland. Til Sverige må du ta brua eller ferja.
Hvilket land er kjent for tulipaner, tresko og vindmøller?|Nederland|Belgia|Danmark|Luxembourg|En stor del av landet ligger lavere enn havet.
Hvilket fjell er høyest i Afrika?|Kilimanjaro|Mount Kenya|Atlas|Taffelfjellet|Det er en sovende vulkan nær ekvator, med is på toppen.
Hvor finner du de store steinhodene som heter moai?|Påskeøya|Hawaii|Kreta|Sri Lanka|Det er rundt 1000 av dem, og mange har kroppen gjemt under jorda.
Hva heter hovedstaden på Island?|Reykjavík|Akureyri|Nuuk|Tórshavn|Navnet betyr «røykbukta», etter dampen fra varme kilder.
Hvilket land har form som et langt, tynt bånd langs vestkysten av Sør-Amerika?|Chile|Peru|Argentina|Ecuador|Det er over 4000 kilometer langt.
`,
  skjerm: `
Hvem spilte Jack i «Titanic»?|Leonardo DiCaprio|Brad Pitt|Tom Cruise|Johnny Depp|Rose ble spilt av Kate Winslet.
Hva slags dyr er den pratsomme vennen til Shrek?|Et esel|En katt|En geit|En ugle|Han blir gift med en drage.
Hvem er faren til Luke Skywalker?|Darth Vader|Obi-Wan Kenobi|Han Solo|Yoda|Avsløringen kommer i filmen fra 1980.
Hva er det Supermann ikke tåler?|Kryptonitt|Ild|Sølv|Hvitløk|Det er biter av planeten han kom fra.
Hvem bor i Baker Street 221B?|Sherlock Holmes|James Bond|Hercule Poirot|Mary Poppins|I dag er det museum der.
Hvilken bil er James Bond mest kjent for å kjøre?|Aston Martin|Ferrari|Porsche|Volvo|I «Goldfinger» kunne passasjersetet skytes ut gjennom taket.
Hva sier Egon Olsen når han kommer ut av fengselet?|Jeg har en plan|Hvor er pengene?|Aldri mer|Nå skal vi hjem|Og så ender det med at han må inn igjen.
Hva slags dyr er Ludvig i «Flåklypa»?|Et pinnsvin|En skjære|En grevling|En mus|Solan Gundersen er skjæra.
Hvem får jobben med å ødelegge ringen i «Ringenes herre»?|Frodo|Gandalf|Aragorn|Legolas|Han har med seg Sam, som bærer kjelene.
Hva heter landet bak klesskapet?|Narnia|Atlantis|Oz|Aldriland|Løven Aslan er den egentlige kongen der.
Hva heter jenta som faller ned i kaninhullet?|Alice|Dorothy|Wendy|Heidi|Hun følger etter en hvit kanin med lommeur.
I hvilken TV-serie kan bilen KITT snakke?|«Knight Rider»|«Baywatch»|«MacGyver»|«Miami Vice»|Den ble kjørt av Michael Knight.
Hvilken tegnefilmfamilie er gul og bor i Springfield?|Simpson|Flintstone|Jetson|Addams|De har hatt sin egen TV-serie siden 1989.
Hvem malte «Skrik»?|Edvard Munch|Christian Krohg|Harald Sohlberg|Odd Nerdrum|Han laget det i flere utgaver.
Hvem malte «Mona Lisa»?|Leonardo da Vinci|Michelangelo|Rafael|Rembrandt|Bildet er mindre enn folk tror, under 80 centimeter høyt.
Hvem malte «Solsikker» og «Stjernenatt»?|Vincent van Gogh|Pablo Picasso|Claude Monet|Salvador Dalí|Han laget rundt 860 malerier på litt over ti år.
Hva het Helan og Halvan egentlig?|Laurel og Hardy|Abbott og Costello|Key og Peele|Martin og Lewis|Stan Laurel var fra England, og Oliver Hardy var fra USA.
Hvilken nordmann fikk Nobelprisen i litteratur i 2023?|Jon Fosse|Karl Ove Knausgård|Dag Solstad|Per Petterson|Den forrige norske vinneren var Sigrid Undset i 1928.
Hvem skrev «Sofies verden»?|Jostein Gaarder|Erlend Loe|Jo Nesbø|Lars Saabye Christensen|Boka er oversatt til rundt 60 språk.
Hvem skriver bøkene om politimannen Harry Hole?|Jo Nesbø|Jørn Lier Horst|Anne Holt|Gunnar Staalesen|Han har også skrevet om Doktor Proktors prompepulver.
Hvem skrev bøkene om Harry Potter?|J.K. Rowling|J.R.R. Tolkien|C.S. Lewis|Philip Pullman|Flere forlag sa nei før noen sa ja.
Hvem skrev «Charlie og sjokoladefabrikken»?|Roald Dahl|Astrid Lindgren|Lewis Carroll|C.S. Lewis|Foreldrene hans var norske.
Hva heter den norske filmen der et fjell raser ut ved Geiranger?|«Bølgen»|«Skjelvet»|«Tunnelen»|«Nordsjøen»|Fjellet heter Åkerneset og finnes på ordentlig.
Hvilken TV-serie handler om Ross, Rachel, Monica, Chandler, Joey og Phoebe?|«Friends»|«Seinfeld»|«Cheers»|«Frasier»|Kafeen de sitter på, heter Central Perk.
Hvilken farge har pillen Neo velger i «The Matrix»?|Rød|Blå|Grønn|Hvit|Med den blå kunne han ha sovet videre.
Hva er Indiana Jones livredd for?|Slanger|Edderkopper|Høyder|Rotter|Selvfølgelig er det slanger overalt.
Hva er livet, ifølge mammaen til Forrest Gump?|En eske konfekt|En lang løpetur|En fjær i vinden|En reise med buss|Du vet aldri hva du får.
Hva spør dronninga speilet om i «Snøhvit»?|Hvem som er vakrest|Hvem som er rikest|Hvor Snøhvit er|Hva klokka er|Disney-filmen kom i 1937.
Hva burde vært større, ifølge politisjefen i «Haisommer»?|Båten|Kroken|Stranda|Kikkerten|Han har nettopp sett hvor svær haien er.
I hvilken film reiser en bil i tid når den kjører 88 miles i timen?|«Tilbake til fremtiden»|«Ghostbusters»|«E.T.»|«Top Gun»|Bilen er en DeLorean.
Hva vil E.T. gjøre?|Ringe hjem|Lære å svømme|Gå på skolen|Bli konge|Elliott sykler over himmelen med ham i kurven.
Hva heter makkeren til Pompel?|Pilt|Titten|Flode|Knoll|Mange barn var litt redde for det programmet.
`,
  mat: `
Hva er det mest av i guacamole?|Avokado|Agurk|Erter|Grønn paprika|Avokadoen er egentlig et bær.
Hva er en peanøtt egentlig?|En belgfrukt|En nøtt|En rot|Et korn|Den er i slekt med erter og bønner.
Hvilken norsk ost er kjent for store hull?|Jarlsberg|Norvegia|Gamalost|Ridder|Hullene er gassbobler fra bakterier.
Hva kaller engelskmenn wienerbrødet?|Danish|Swedish|Viennese|Norwegian|I Danmark heter det wienerbrød, som hos oss.
Hvilken urt er det mest av i grønn pesto?|Basilikum|Persille|Mynte|Dill|Pestoen kommer fra Genova i Italia.
Hva poppes til popkorn?|Mais|Ris|Hvete|Havre|Vannet inni koker, og så sprenges skallet.
Hva heter den franske retten med hane i rødvin?|Coq au vin|Ratatouille|Bouillabaisse|Quiche|I dag bruker de fleste vanlig kylling i stedet for hane.
Hva er det i lomper, i tillegg til mel?|Poteter|Gulrøtter|Ris|Erter|Pølse i lompe er noe turister må lære seg.
Hva lages rakfisk av?|Ørret eller røye|Torsk|Sild|Laks og makrell|Fisken ligger i saltlake i flere måneder.
Hva er verdens dyreste krydder?|Safran|Vanilje|Kardemomme|Kanel|Det må plukkes for hånd, tre arr fra hver blomst.
Hva er den grønne wasabien på restaurant som regel laget av?|Pepperrot|Chili|Avokado|Erter|Ekte wasabi er dyrt og vanskelig å dyrke.
Hva heter nuddelsuppa fra Vietnam?|Pho|Ramen|Pad thai|Tom yum|Den spises gjerne til frokost.
Hva er kaviar?|Fiskeegg|Knuste reker|Tang|Skjell|Den dyreste kommer fra stør.
Hvilken farge hadde mange av de første gulrøttene?|Lilla|Rosa|Blå|Grønn|De oransje slo igjennom i Nederland på 1600-tallet.
Hvilke regler har Freia trykket på papiret til Kvikk Lunsj?|Fjellvettreglene|Sjøvettreglene|Trafikkreglene|Speiderloven|Det begynte i 1967. Senere har det også vært turtips der.
Fra hvilket land har hamburgeren fått navnet sitt?|Tyskland|USA|Østerrike|Nederland|Navnet kommer av byen Hamburg.
Hva slags kjøtt er det i ekte wienerschnitzel?|Kalv|Svin|Kylling|Lam|I Østerrike er det bestemt i loven.
Hva gjør at sterk chili brenner i munnen?|Kapsaicin|Syre|Salt|Koffein|Melk hjelper bedre enn vann.
Hva er det i vaniljekrem som gir små, svarte prikker?|Vaniljefrø|Pepper|Sjokolade|Valmuefrø|Én vaniljestang har tusenvis av dem.
Hvilken liten, rund kål er vanlig til julemiddagen?|Rosenkål|Grønnkål|Brokkoli|Savoykål|Den smaker mildere når den har fått frost.
`,
  sport: `
Hvor mange ringer er det i OL-flagget?|5|4|6|7|Én for hver verdensdel som var med.
Hvor mange spillere har et håndballag på banen?|7|6|11|5|Seks utespillere og en keeper.
Hvem har tatt flest OL-gull i vinter-OL?|Johannes Høsflot Klæbo|Marit Bjørgen|Ole Einar Bjørndalen|Bjørn Dæhlie|Han tok seks gull bare i 2026.
Hvilken farge har ledertrøya i Tour de France?|Gul|Grønn|Rosa|Rutete|Avisa som startet rittet, ble trykt på gult papir.
Hva er den høyeste poengsummen du kan få med tre piler i dart?|180|150|200|300|Tre ganger trippel tjue.
Hvilke to idretter er det i kombinert?|Hopp og langrenn|Langrenn og skyting|Slalåm og utfor|Hopp og skøyter|Den som ligger først etter hoppet, starter først i løypa.
Hvem satte inn straffen da Norge slo Brasil i VM i 1998?|Kjetil Rekdal|Tore André Flo|Ole Gunnar Solskjær|Erik Mykland|Norge vant 2–1, akkurat som i VM i 2026.
Hvem scoret begge målene da Norge slo Brasil i VM i 2026?|Erling Braut Haaland|Martin Ødegaard|Alexander Sørloth|Antonio Nusa|Det ga Norge den første VM-kvartfinalen noen gang.
Hvilken by kommer Rosenborg fra?|Trondheim|Oslo|Bergen|Tromsø|Hjemmebanen heter Lerkendal.
Hvor gammel var Magnus Carlsen da han ble stormester?|13|10|16|18|Bare én i historien hadde vært yngre.
Hvilken idrett driver Casper Ruud med?|Tennis|Golf|Fotball|Sykling|Faren hans var også proff.
Hvilken øvelse er Karsten Warholm kjent for?|400 meter hekk|100 meter|Spydkast|Maraton|I 2021 løp han på 45,94. Den verdensrekorden sto i fem år.
Hvor lenge varer en periode i ishockey?|20 minutter|15 minutter|30 minutter|45 minutter|En kamp har tre av dem.
Hvor langt er det fra straffemerket til målet i fotball?|11 meter|9 meter|13 meter|16 meter|Sekstenmeteren er noe helt annet.
Når bruker du klister under skiene?|Når snøen er våt eller isete|I kald nysnø|Bare i nedoverbakke|Når det er minus tjue|Og så sitter det på vottene resten av påska.
Hvilken by hadde sommer-OL i 2024?|Paris|London|Tokyo|Los Angeles|Åpningen gikk med båter på Seinen.
Hva heter den kjente hoppbakken i Oslo?|Holmenkollen|Vikersund|Granåsen|Lysgårdsbakken|Det første rennet der var i 1892.
Hva heter det når en tennisspiller server så ingen når ballen?|Ess|Smash|Lobb|Nettball|Da er poenget over på ett slag.
Hvilken idrett bruker ordene «ippon» og «tatami»?|Judo|Tennis|Seiling|Roing|Tatami er matta de står på.
Hvor mange kjegler er det i vanlig bowling?|10|9|12|7|I gamle dager var det ni.
Hvor mange minutter er en fotballkamp, uten tilleggstid?|90|60|80|100|To omganger på 45 minutter.
`,
  musikk: `
Hvilket band laget «Take On Me»?|a-ha|Europe|Roxette|Alphaville|Videoen med blyanttegningene er blitt en klassiker.
Hvilket land kommer ABBA fra?|Sverige|Danmark|Norge|Finland|Anni-Frid, som er en av A-ene, ble født i Norge.
Hvem vant Eurovision med «Fairytale»?|Alexander Rybak|Secret Garden|Bobbysocks|Wig Wam|Det var i Moskva i 2009.
Hvilken sang vant Bobbysocks Eurovision med?|«La det swinge»|«Nocturne»|«Romeo»|«Mil etter mil»|Det var Norges første seier, i 1985.
Hvem kalles popens konge?|Michael Jackson|Elvis Presley|Prince|David Bowie|Elvis er kongen av rock.
Hvem var vokalist i Queen?|Freddie Mercury|Mick Jagger|David Bowie|Elton John|Han het egentlig Farrokh Bulsara.
Hvilken by kommer The Beatles fra?|Liverpool|London|Manchester|Dublin|De spilte nesten 300 ganger på klubben The Cavern.
Hvilket land kommer Lene, vokalisten i Aqua, fra?|Norge|Danmark|Sverige|Island|Lene Nystrøm er fra Tønsberg. Resten er dansker.
Hvem skrev den norske teksten «Barn av regnbuen»?|Lillebjørn Nilsen|Finn Kalvik|Halvdan Sivertsen|Jan Eggum|Melodien er av amerikaneren Pete Seeger.
Hva heter pinnen dirigenten vifter med?|Taktstokk|Trommestikke|Notepinne|Stemmegaffel|Noen dirigerer bare med hendene.
Hvor mange strenger har en fiolin?|4|5|6|3|Buen har hår fra hestehaler.
Hvilket instrument spiller du på med både hender og føtter?|Kirkeorgel|Trekkspill|Cembalo|Xylofon|De dypeste tonene ligger i pedalene.
Hvilken norsk artist laget «Firestone»?|Kygo|Alan Walker|Matoma|Röyksopp|Han er fra Bergen og heter Kyrre.
Hvem synger «Runaway» fra 2015?|Aurora|Sigrid|Susanne Sundfør|Astrid S|Billie Eilish har sagt at sangen inspirerte henne.
Hvem lurte på hva reven sier?|Ylvis|Madcon|Nico & Vinz|Karpe|Videoen fra 2013 er sett over en milliard ganger.
Hva betyr «a cappella»?|Sang uten instrumenter|Sang på latin|Veldig raskt|Bare trommer|Uttrykket betyr «som i kapellet».
Hva betyr «piano» når det står på notearket?|Spill svakt|Spill sterkt|Spill fort|Ta pause|Instrumentet het først pianoforte: svakt og sterkt.
Hvor mange får stå på scenen samtidig i Eurovision?|6|3|10|20|Levende dyr er heller ikke lov.
`,
  viten: `
Hvor mange planeter er det i solsystemet?|8|9|7|10|Pluto ble gjort om til dvergplanet i 2006.
Hva er det kjemiske tegnet for jern?|Fe|Je|Ir|J|Det kommer av det latinske ordet ferrum.
Hva måler du med et barometer?|Lufttrykk|Temperatur|Vind|Regn|Når trykket faller, er det ofte uvær på vei.
Hva er det hardeste stoffet i naturen?|Diamant|Stål|Granitt|Kvarts|Den er laget av karbon, akkurat som kull.
Hvem fikk patent på telefonen i 1876?|Alexander Graham Bell|Thomas Edison|Nikola Tesla|Samuel Morse|Han ville at folk skulle svare «ahoy».
Omtrent hvor fort går lyset?|300 000 km i sekundet|300 km i sekundet|3000 km i timen|30 000 km i timen|Det rekker sju ganger rundt jorda på ett sekund.
Hvem oppdaget penicillinet?|Alexander Fleming|Louis Pasteur|Marie Curie|Isaac Newton|Han hadde glemt en skål på benken, og den mugnet.
Hvilken blodtype kan gis til nesten alle?|0 negativ|AB positiv|A positiv|B negativ|Derfor er den gull verdt i en ambulanse.
Hva er det som rykker når du hikker?|Mellomgulvet|Magesekken|Hjertet|Tunga|Det sitter rett under lungene.
Hvor mange meter er en nautisk mil?|1852|1609|1000|2500|En engelsk mil er 1609 meter.
Hva er kvadratroten av 144?|12|14|11|16|144 er tolv dusin, og det kalles et gross.
Hvor mange grader er en rett vinkel?|90|45|180|100|Fire av dem blir en hel runde.
Hva kalles tallet 3,14?|Pi|Fi|Alfa|Omega|Det har uendelig mange desimaler.
Hva kalles vitenskapen om stjernene?|Astronomi|Astrologi|Geologi|Meteorologi|Astrologi er horoskoper.
Hva lager smellet når det tordner?|Luft som blir glovarm|Skyer som krasjer|Hagl som treffer hverandre|Vind mot fjellet|Lynet er varmere enn overflaten på sola.
Det går tre sekunder fra lynet til smellet. Hvor langt unna er det?|Rundt én kilometer|Rundt 100 meter|Rundt ti kilometer|Rundt tre kilometer|Lyden bruker omtrent tre sekunder på en kilometer.
Hvilken stjerne er nærmest jorda?|Sola|Nordstjernen|Sirius|Karlsvogna|Ja, sola er en stjerne.
Omtrent hvor lang tid bruker månen rundt jorda?|En måned|Et døgn|En uke|Et år|Ordene måne og måned er i slekt.
Hvilket organ renser blodet og lager tiss?|Nyrene|Leveren|Lungene|Milten|Du har to, men klarer deg med én.
Hva veier mest?|De veier like mye|Et kilo bly|Et kilo fjær|Et kilo snø|Et kilo er et kilo.
Hva het hunden som var først i bane rundt jorda?|Laika|Lassie|Snoopy|Belka|Hun ble skutt opp fra Sovjetunionen i 1957.
Hva måler en seismograf?|Jordskjelv|Høyde|Puls|Lydstyrke|Norge har også små skjelv, flere hver uke.
Hva står KI for?|Kunstig intelligens|Kjapp informasjon|Kablet internett|Kontrollert innhold|På engelsk heter det AI.
Hvorfor er himmelen blå?|Blått lys spres mest|Havet speiler seg|Ozon er blått|Verdensrommet er blått|Ved solnedgang er det det røde som slipper igjennom.
Hvilket indre organ er størst?|Leveren|Hjertet|Magesekken|Hjernen|Den veier rundt halvannet kilo.
Hvem laget den berømte formelen E = mc²?|Albert Einstein|Isaac Newton|Niels Bohr|Stephen Hawking|Den sier at masse og energi er to sider av samme sak.
Hvilket metall trekker en vanlig magnet til seg?|Jern|Gull|Kobber|Aluminium|Prøv på en brusboks. Den er av aluminium.
Hva er det motsatte av å smelte?|Å størkne|Å fordampe|Å koke|Å løse seg opp|For vann sier vi at det fryser.
`,
  ord: `
Fullfør ordtaket: Den som ler sist, …|ler best|ler høyest|ler alene|skjønte ikke vitsen|Ordtaket finnes på mange språk.
Fullfør ordtaket: Ikke selg skinnet før …|bjørnen er skutt|prisen er god|vinteren er over|bamsen har sovet|Altså: ikke ta seieren på forskudd.
Fullfør ordtaket: Når katten er borte, …|danser musene på bordet|sover hunden godt|spiser musa osten|er fisken trygg|Det gjelder også når læreren går ut.
Fullfør ordtaket: Det finnes ikke dårlig vær, bare …|dårlige klær|dårlige unnskyldninger|dårlig humør|dårlige sko|Sagt til norske barn i alle år.
Fullfør ordtaket: Morgenstund har …|gull i munn|sand i øyet|kaffe i kopp|søvn i sinn|Ikke alle tenåringer er enige.
Fullfør ordtaket: Jo flere kokker, …|desto mer søl|desto bedre mat|desto mer oppvask|desto flere gjester|Det passer godt på julaften.
Fullfør ordtaket: Man må smi mens …|jernet er varmt|smeden er våken|ilden brenner|hammeren er ny|Altså: grip sjansen når den er der.
Fullfør ordtaket: Ingen røyk uten …|ild|pipe|ved|pølser|Med røykmaskin går det fint.
Hva betyr det å «ha bein i nesa»?|Å være bestemt|Å være forkjølet|Å være stor i kjeften|Å være nysgjerrig|Den som har det, lar seg ikke herse med.
Hva betyr det å «få kalde føtter»?|Å miste motet|Å fryse|Å bli syk|Å bli lei seg|Det skjer gjerne like før bryllupet.
Hva betyr det å «snakke rett fra levra»?|Å si det som det er|Å rape|Å snakke fort|Å lyve godt|Før trodde folk at følelsene satt i levra.
Hva betyr det å «være på bærtur»?|Å ta helt feil|Å ha fri|Å være heldig|Å være sulten|Man kan være på bærtur midt på vinteren.
Hva betyr det å «gå agurk»?|Å bli helt vill|Å bli grønn av misunnelse|Å spise sunt|Å gå rett fram|Ingen vet helt hvorfor det er agurk.
Hva mener nordmenn når de sier at noe er «helt texas»?|Vilt og kaotisk|Veldig varmt|Kjempestort|Langt unna|I 2015 ble uttrykket en nyhet i selveste Texas.
Hva betyr det svenske ordet «rolig»?|Morsom|Stille|Trygg|Kjedelig|«Lugn» er svensk for rolig.
Hvilket måltid er «frokost» i Danmark?|Lunsj|Frokost|Middag|Kveldsmat|Dagens første måltid heter «morgenmad».
Hvor mye er «halvfjerds» på dansk?|70|50|90|45|Det betyr halvfjerde ganger tjue.
Hva betyr det nynorske ordet «framifrå»?|Utmerket|Forfra|Langt unna|Først i køen|En framifrå idé er en kjempegod idé.
Hva kalles et ord som er likt begge veier, som «Otto»?|Palindrom|Synonym|Akronym|Dialekt|Anna, Hannah og radar er det også.
Hva betyr det japanske ordet «karaoke»?|Tomt orkester|Glad sang|Rød mikrofon|Sen kveld|Sangeren må fylle tomrommet selv.
Hvilken bokstav bruker vi mest på norsk?|E|A|N|S|Q, W, X og Z brukes nesten aldri.
Hvilket ord har engelsk lånt fra norsk?|Fjord|Sauna|Pizza|Robot|Sauna er finsk, og robot er tsjekkisk.
Hva er «bl.a.» en forkortelse for?|Blant annet|Blant alle|Blir avtalt|Blad A|Det skal være punktum begge steder.
Hva mener en trønder med «æ»?|Jeg|Du|Hva?|Nei|«Æ e trønder æ» betyr «jeg er trønder, jeg».
Hvor mange vokaler er det i det norske alfabetet?|9|6|8|10|A, e, i, o, u, y, æ, ø og å.
Hva får du når du får kaffe med «noe attåt»?|Noe godt å spise til|Mer kaffe|Melk og sukker|En stol|Attåt betyr ved siden av.
Hva mener en nordlending som sier at du er «artig»?|Du er morsom|Du er snill|Du er sta|Du er kunstnerisk|Er det skikkelig gøy, er det «kjempeartig».
Hva får du hvis du får en «kilevink»?|En ørefik|Et frekt blunk|En forsiktig kiling|Et klapp på skuldra|Ordet kommer trolig av «kinnlem», altså et slag på kinnet.
Hvordan går du når du går «kippskodd»?|I sko uten sokker|Med bare én sko|Med skoene på feil fot|Med to ulike sko|«Barbeint i skoene», står det i ordboka. Ikke prøv det i januar.
Hva har billen «tordivel» fått navnet sitt etter?|Møkk|Guden Tor|Tordenvær|Djevelen|På norrønt var «tord» møkk, og det er der billen graver seg ned.
Hva gjør du når du «mauler» pålegget?|Spiser det uten brød|Smører det ekstra tykt på|Moser det med en gaffel|Sparer det til slutt|Å maule er å spise noe helt uten det som hører til.
Hva er «kakelinna»?|Mildvær før jul|Et forkle til julebaksten|Duken under kakefatet|Den siste kaka i boksen|Det blir gjerne mildt i desember, midt under julebaksten.
Hvem er «tremenningen» din?|Ungen til pappas søskenbarn|Ungen til søskenbarnet ditt|Pappas søskenbarn|Barnebarnet til broren din|Dere har felles oldeforeldre. Søskenbarn har felles besteforeldre.
Hvilket sted gjemmer seg i uttrykket «langt uti hutaheiti»?|Tahiti|Haiti|Hawaii|Himalaya|Øya ligger midt i Stillehavet. Det er langt nok for de fleste.
Hvilket dyr gjemmer seg i ordet «skrubbsulten»?|Ulven|Grisen|Bjørnen|Haien|«Skrubb» er et dekknavn på ulven, så du er sulten som en ulv.
Hva har «mar» i «marsvin» med å gjøre?|Havet|Måneden mars|Planeten Mars|Marsipan|Ordet betyr egentlig et lite svin fra den andre siden av havet.
Hvilken drikk gjemmer seg i ordet «barsel»?|Øl|Melk|Saft|Kaffe|«Barnsøl» var ølfesten folk holdt når et barn ble født.
Hva er en «døgenikt»?|En lat og udugelig person|En som er våken hele døgnet|En nattevakt|En som glemmer dagen|Det kommer av gammelt tysk: «duger til ingenting». Ikke av døgn!
Hvem går med «dombjeller»?|Hesten|Biskopen|Dommeren|Bruden|«Dom» betyr dempet her. Det har ingenting med domkirka å gjøre.
Hva er en «kjøkkenskriver»?|En som maser på kokken|En som skriver kokebøker|En lapp på kjøleskapet|Den som dekker bordet|Først var det den som førte regnskap for husholdningen.
Hva blir det når det blir «huskestue»?|Bråk og oppstyr|Kaffe og kaker|Barnebursdag|Generalprøve|«Får far greie på dette, blir det huskestue!» står det i ordboka.
«Alle monner drar», sa musa. Hva gjorde hun?|Tisset i havet|Dro i tauet|Blåste i seilet|La en smule i gryta|Alt hjelper, uansett hvor lite det er. Havet merket nok ingenting.
«Det er mye vondt her i verden», sa gutten. Hva skulle han?|Lære å lese|Til tannlegen|Spise opp grøten|Klippe seg|Det er et gammelt ordtak. Å grue seg til skolen er altså ikke nytt.
Hvilket dyr heter «fettgås» på islandsk?|Pingvinen|Hvalrossen|Kalkunen|Svanen|Ordet er «mörgæs». «Mör» er fettet rundt innvollene, «gæs» er gås.
Hva er en «kjol» på svensk?|Et skjørt|En kjole|En kåpe|En nattkjole|En kjole heter «klänning» i Sverige. Lykke til på romjulssalget.
Hvem fikk folk til å si «bil» i stedet for «automobil»?|Ei dansk avis|En svensk ingeniør|Henry Ford|Et tysk bilmerke|Politiken holdt en konkurranse i 1902. Forslaget «tøf» tapte.
Hva måtte de aller første russene kvitte seg med?|Horna|Buksa|Skjegget|Skoene|«Russ» er latin. Nye studenter fikk horn på, og så ble de dratt av.
`,
  gammelt: `
Når tok andre verdenskrig slutt i Norge?|8. mai 1945|17. mai 1945|9. april 1940|7. juni 1945|Det var tyskerne som ga opp, etter fem år.
Når åpnet kong Olav fjernsynet i Norge?|1960|1950|1970|1975|Da var det én kanal, og den var svart-hvit.
Hva het Oslo før 1925?|Kristiania|Nidaros|Bjørgvin|Akershus|Byen var oppkalt etter kong Christian 4.
Hvem kom først til Sørpolen?|Roald Amundsen|Robert Scott|Fridtjof Nansen|Ernest Shackleton|Det var 14. desember 1911.
Hva het skipet Nansen lot fryse fast i isen?|Fram|Gjøa|Maud|Norge|Du kan gå om bord på Bygdøy i Oslo.
Hvem var Norges første kvinnelige statsminister?|Gro Harlem Brundtland|Erna Solberg|Anne Enger|Eva Kolstad|Hun ble det første gang i 1981.
Hva måtte du ha med deg til den røde telefonkiosken?|Mynter|Frimerker|Nøkkel|Ladekabel|Noen av kioskene er små bokskap i dag.
Hva gjorde du når båndet hang ut av kassetten?|Snurret det inn med blyant|Klippet det av|La den i fryseren|Vasket den|En sekskantet blyant passet perfekt.
Hvor mange ganger går en LP-plate rundt i minuttet?|33|45|78|60|33 og en tredel, for å være nøyaktig.
Hvilken vare trengte du tillatelse for å kjøpe helt til 1960?|Bil|Sykkel|Kaffe|Radio|Titusener sto i kø, men bare en brøkdel fikk ja.
Hvilken konge sa nei til tyskerne i 1940?|Haakon 7.|Olav 5.|Oscar 2.|Harald 5.|Det er laget film om det: «Kongens nei».
Når ble det store oljefeltet Ekofisk funnet?|1969|1949|1979|1989|Beskjeden kom like før jul.
Hva gjorde barna med et tønnebånd i gamle dager?|Trillet det med en pinne|Hoppet tau med det|Brukte det som drage|Spilte på det|Det gjaldt å holde det i gang så lenge som mulig.
Hva er en sparkstøtting?|En spark|En krykke|En krakk|En ski|Den passer til både melkespann og bestemødre.
Hvilken gud har hammeren Mjølner?|Tor|Odin|Loke|Balder|Når han slår, tordner det.
Hva het hesten til Odin, den med åtte bein?|Sleipner|Grane|Fenris|Munin|Munin er en av ravnene hans.
Hvilken ukedag er oppkalt etter Odin?|Onsdag|Torsdag|Fredag|Tirsdag|Torsdag er Tors dag.
Hva betydde «lørdag» for vikingene?|Vaskedag|Hviledag|Markedsdag|Festdag|På norrønt het dagen «laugardagr», og «laug» betyr bad.
Hvem seilte til Amerika rundt år 1000?|Leiv Eiriksson|Eirik Raude|Harald Hardråde|Olav Tryggvason|Han kalte landet Vinland.
Når falt Berlinmuren?|1989|1979|1985|1995|Den hadde stått siden 1961.
Hvem ledet «Kvitt eller dobbelt» på NRK på 1980-tallet?|Knut Bjørnsen|Rolf Kirkvaag|Erik Bye|Dan Børge Akerø|Mange husker ham best som skøytekommentator.
Hva het Rolv Wesenlunds figur i «Fleksnes Fataliteter»?|Marve|Harald|Egon|Arve|Mora hans ble spilt av Aud Schønemann.
Hva var en Tempo Corvette?|En moped|En båt|En radio|En sportsbil|Den ble laget i Sandnes, der DBS-syklene kom fra.
Hva sto i den tykke katalogen fra Televerket?|Navn og telefonnummer|Klær og sko|Togtider|Oppskrifter|Den lå gjerne ved siden av telefonen i gangen.
Hva brukte de en bakstehelle til?|Lefser og flatbrød|Kaffe|Å tørke klær|Pannekaker til hesten|Mange bygder har egne lefser til jul.
Hvem trykte bøker med løse bokstaver i Europa på 1400-tallet?|Johannes Gutenberg|Martin Luther|Leonardo da Vinci|Galileo Galilei|Den første store boka var Bibelen.
Hvem var konge i Norge fra 1957 til 1991?|Olav 5.|Haakon 7.|Harald 5.|Oscar 2.|Under oljekrisa i 1973 tok han trikken på skitur.
Hva er en «krambu»?|En gammeldags butikk|En fjøsgang|En hengekøye|En finstue|Der kunne du få kjøpt alt fra sirup til spiker.
`,
  rart: `
Hvor mange hjerter har en åttearmet blekksprut?|3|1|2|8|To til gjellene og ett til resten av kroppen.
Hva gjør dovendyret omtrent én gang i uka?|Går ned fra treet og bæsjer|Bytter tre|Våkner|Spiser middag|Da kan det bli en tredel lettere.
Hva heter frykten for å være uten mobilen?|Nomofobi|Klaustrofobi|Appofobi|Batterifobi|Det kommer av «no mobile phone».
Hvor har sommerfuglen smakssansen sin?|På føttene|På vingene|På ryggen|I øynene|Den smaker på blomsten når den lander.
Hvor mye av en agurk er vann?|Rundt 95 prosent|Rundt 10 prosent|Rundt 30 prosent|Rundt 50 prosent|Resten er stort sett skall, frø og litt sukker.
Hva lukter romdrakta etter en romvandring, ifølge astronauter?|Svidd biff og metall|Roser|Såpe|Gamle sokker|Flere astronauter har fortalt det samme.
Hva skjer med Eiffeltårnet når det er skikkelig varmt?|Det blir litt høyere|Det skifter farge|Det synker|Det begynner å pipe|Jernet utvider seg noen centimeter.
Hvorfor flyter epler i vann?|En firedel av eplet er luft|De er hule|Skallet er av voks|Kjernene er av kork|Derfor går det an å fiske epler med munnen.
Hvor lenge varer den korteste flyruta i verden?|Rundt to minutter|Rundt ti minutter|Rundt en halvtime|Rundt en time|Den går mellom to små øyer på Orknøyene.
Hva var katten Stubbs i 20 år i en bygd i Alaska?|Borgermester|Politimann|Postbud|Rektor|Han drakk vann med kattemynte av vinglass.
Hvilken farge har tunga til en sjiraff?|Mørk blålilla|Knallrosa|Grønn|Hvit|Den er rundt en halv meter lang.
Omtrent hvor mye veier tunga til en blåhval?|Like mye som en elefant|Like mye som en katt|Like mye som en sykkel|Like mye som en kylling|Hele hvalen kan veie over hundre tonn.
Hva gir noen pingviner til den de er forelsket i?|En fin stein|En snøball|En fjær|En tang|Steinen brukes til å bygge reir.
Hvorfor har golfballer små groper?|Så de flyr lenger|Så de blir finere|Så de flyter|Så de lager mindre lyd|En helt glatt ball ville bare kommet halvveis.
Hva var den første varen som ble skannet med strekkode i butikk?|Tyggegummi|Bananer|Melk|Dopapir|Det skjedde i Ohio i 1974.
Hva sto det i verdens første tekstmelding, i 1992?|Merry Christmas|Hello world|Where are you?|Call me|Den ble sendt fra en datamaskin 3. desember.
Hva kan kolibrien som andre fugler ikke får til?|Fly baklengs|Synge|Svømme|Sove|Vingene kan slå over 50 ganger i sekundet.
Hvor vokser peanøtter?|Under jorda|Høyt oppe i trær|På en busk|Inni kokosnøtter|Blomsten bøyer seg ned og graver seg i jorda.
Hva vasket de gamle romerne tøyet med?|Tiss|Olivenolje|Vin|Honning|Tisset ble samlet inn i krukker på gata.
Hvor mange nakkevirvler har en sjiraff?|7, akkurat som deg|70|24|1 veldig lang|Hver av dem kan være 25 centimeter lang.
Hvilken mat blir stjålet mest i butikker, ifølge en undersøkelse?|Ost|Brød|Agurk|Havregryn|Rundt fire prosent av all osten forsvant.
Omtrent hvor mye spytt lager du i løpet av et døgn?|En liter|En teskje|Ti liter|En badebalje|Uten spytt ville ingenting smakt noe.
Hvilken fingernegl vokser raskest?|Den på langfingeren|Den på tommelen|Den på lillefingeren|Alle vokser like fort|Tommelen er tregest.
Hvilket dyr er sterkest i forhold til vekta si?|Gjødselbillen|Elefanten|Gorillaen|Løven|Én art kan dra over tusen ganger sin egen vekt.
Hvorfor blunker aldri gullfisken?|Den har ikke øyelokk|Den er redd for katten|Den er nysgjerrig|Den ser ingenting|Derfor sover den med åpne øyne også.
Hvilket dyr har overlevd en tur utenpå et romskip?|Bjørnedyret|Kakerlakken|Rotta|Hønsa|Det er under to millimeter langt.
Hvilket land har flest øyer i verden?|Sverige|Hellas|Filippinene|Danmark|Det er over 260 000 av dem.
Hvilket sted i Trøndelag vil turister helst ta bilde av skiltet til?|Hell|Å|Røros|Steinkjer|Og ja, det fryser til der hver vinter.
Hva kaster folk på hverandre i byen Buñol i Spania hvert år?|Tomater|Egg|Bløtkaker|Meloner|Over hundre tonn moste tomater flyter i gatene.
Hva løper folk etter ned en bratt bakke i England hvert år?|En rund ost|En sau|En tønne|En ball|Den som kommer først ned, vinner osten.
Hva bærer deltakerne i det rareste løpet i Finland?|Kona si|En badstuovn|En elg|En isbit|Premien er like mye øl som kona veier.
Hva ble Play-Doh brukt til før det ble leke?|Å vaske tapet|Å tette båter|Å bake brød|Å pusse sko|Det tok sot av veggene.
Hva laget Nintendo lenge før de laget TV-spill?|Spillkort|Sykler|Paraplyer|Klokker|Firmaet ble startet i 1889.
Hva lages ekte vanilje av?|En orkidé|En nøtt|Barken på et tre|En sopp|Frukten kalles vaniljestang.
Hva avgjør om en havskilpadde blir jente eller gutt?|Hvor varm sanden er|Månen|Hvor stort egget er|Hva moren spiser|Varm sand gir flest jenter.
Hvem føder ungene hos sjøhestene?|Faren|Moren|Bestemoren|Tanta|Han har en egen pose på magen.
Hva er blåsehullet til en hval egentlig?|Nesa|Øret|Munnen|Navlen|Den sitter på toppen av hodet.
Hvor mange øyne har en bie?|5|2|8|100|To store på siden og tre små oppå hodet.
Hvordan forteller en bie de andre hvor det er mat?|Den danser|Den synger|Den tegner|Den banker på veggen|Dansen viser både retning og avstand.
Hva får deg til å gråte når du kutter løk?|En gass fra løken|Lyden|Fargen|Små torner|Det hjelper å legge løken kaldt først.
Hvor mange tenner kan en snegl ha?|Flere tusen|Ingen|To|32|De sitter på tunga, som et rivjern.
Hvem har flest knokler i kroppen?|En baby|En voksen mann|En bestemor|Alle har like mange|Noen av dem vokser sammen etter hvert.
Hvor sitter over halvparten av alle knoklene dine?|I hendene og føttene|I ryggen|I hodet|I brystkassa|106 av 206, for å være nøyaktig.
Hva er edderkopptråd sterkere enn, hvis de veier like mye?|Stål|Bare hår|Bare papir|Bare spagetti|Tråden er i tillegg veldig tøyelig.
Hvilken farge har egget til en emu?|Mørkegrønt|Hvitt|Rosa|Gult|Det er faren som ruger på dem.
Hva gjør kua mens den ligger og tygger?|Spiser maten en gang til|Pusser tennene|Drømmer|Teller sauer|Det kalles å tygge drøv.
Hvor lang tid bruker lyset fra sola på å nå oss?|Rundt åtte minutter|Under ett sekund|Rundt et døgn|Rundt et år|Du ser altså sola slik den var før du satte på kaffen.
`,
  gaate: `
Hva blir våtere jo mer det tørker?|Et håndkle|En hårføner|En vedovn|Sola|Det tørker alle andre og blir selv vått.
Hva har hals, men ikke noe hode?|Ei flaske|En sjiraff|En snømann|En svane|Hodet må du bruke selv.
Hva går opp og ned uten å flytte seg?|En trapp|En heis|En jojo|En ballong|Trappa ligger helt stille. Det er du som går.
Hva blir større jo mer du tar bort?|Et hull|En snømann|En kake|En gavehaug|Hullet vokser for hver spade.
Hva kan du holde uten å ta på det?|Et løfte|En kattunge|En snøball|En paraply|Og det kan være tyngre å holde enn en kattunge.
Hva er ditt, men brukes mest av alle andre?|Navnet ditt|Tannbørsten din|Dagboka di|Senga di|Selv bruker du det mest når du hilser på noen.
Hva reiser jorda rundt og blir likevel sittende i hjørnet sitt?|Et frimerke|En trekkfugl|En pilot|En koffert|Hjørnet er på konvolutten.
Hvilken nøkkel kan ikke låse opp noe som helst?|G-nøkkelen|Husnøkkelen|Bilnøkkelen|Skapnøkkelen|Den står først på notelinjene.
Hva går døgnet rundt, men kommer aldri ut av huset?|Klokka på veggen|Katten|Postbudet|Månen|Og går den ikke, trenger den et nytt batteri.
Jo mer du har av det, jo mindre ser du. Hva er det?|Mørke|Penger|Briller|Vinduer|Tenn lyset, så er det borte.
Hva kan fylle hele stua uten å ta noen plass?|Lys|Luft|Vann|Julegaver|Derfor er det alltid plass til ett stearinlys til.
Hva kommer alltid, men er aldri her?|I morgen|I går|Bussen|Julenissen|Når den endelig kommer, heter den i dag.
Hva har ett øye, men kan ikke se?|Ei synål|En sjørøver|En kyklop|En isbjørn|Øyet er hullet du trer tråden gjennom.
Hva har fire bein om morgenen, to midt på dagen og tre om kvelden?|Et menneske|En hund|En stol|En krabbe|Babyen krabber, og oldefar går med stokk.
Hva ødelegger du bare ved å si navnet på det?|Stillheten|Et glass|Et korthus|En snømann|Prøv å si det uten å lage lyd.
Hvor mange av månedene har 28 dager?|Alle sammen|Bare én|Ingen|Fire|Alle har minst 28. De fleste har noen til.
En bonde har 17 sauer. Alle unntatt 9 rømmer. Hvor mange har han igjen?|9|8|17|26|Alle unntatt 9 rømte, altså ble det 9 igjen.
Du løper forbi nummer to i et løp. Hvilken plass har du nå?|Andreplass|Førsteplass|Tredjeplass|Sisteplass|Du tok plassen til den du løp forbi.
Faren til Mari har tre barn: Ole, Dole og …|Mari|Doff|Dolly|Per|Det står jo hvem han er faren til!
Hvor mange dyr av hvert slag tok Moses med seg i arken?|Ingen|To|Ett|Sju|Det var Noah som hadde arken.
Du skal ta tre piller, én hver halvtime. Når har du tatt alle?|Etter én time|Etter halvannen time|Etter tre timer|Etter en halvtime|Den første tar du med en gang.
Hvor mange ganger kan du trekke 5 fra 25?|Én gang|Fem ganger|Fire ganger|Seks ganger|Neste gang trekker du fra 20.
Du har én fyrstikk. Hva tenner du først: lampa, ovnen eller lyset?|Fyrstikken|Lampa|Ovnen|Lyset|Uten den får du ikke fyr på noe av det andre.
Hva går gjennom vannet uten å bli vått?|Skyggen din|En båt|En andunge|En ubåt|Den trenger verken støvler eller regntøy.
Hva har byer uten hus, elver uten vann og skog uten trær?|Et kart|En drøm|En ørken|Månen|Og hele verden får plass i lomma.
Hva kan svare på alle språk uten å ha lært noen av dem?|Ekkoet|En papegøye|Ei ordbok|En språklærer|Og det får alltid siste ordet.
Hvilken bue er det ingen som kan skyte med?|Regnbuen|Langbuen|Flitsbuen|Lekebuen|Men det skal ligge en skatt ved enden av den.
Hvilket hus følger alltid med når du kjøper et eple?|Kjernehuset|Drivhuset|Varehuset|Dukkehuset|Det sitter midt inni og er fullt av frø.
Hvilken høne har seks bein og prikker på ryggen?|Marihøna|Perlehøna|Verpehøna|Kyllingmora|Den legger aldri egg til frokosten.
Hvilken løve kan du plukke og ha i en vase?|Løvetanna|Sjøløven|Fjelløven|Hannløven|Den er gul og brøler ikke.
Hva har tenner, men kan ikke bite?|En kam|En hai|En baby|En krokodille|Men den kan lugge ganske hardt.
Hva har fire bein, men kan ikke gå?|Et bord|En hest|En krabbe|En maur|Men det kan både dekkes og ryddes.
Hva er lett som ei fjær, men umulig å holde i en time?|Pusten|En ballong|Et brev|Et kaffefilter|Selv verdensrekorden er på under en halvtime.
Hva er høyt når det er nytt, og lavt når det er gammelt?|Et stearinlys|Et hus|En sjiraff|En stige|Det krymper hver gang dere koser dere.
Hva har både rygg og blader, men er verken dyr eller plante?|Ei bok|Et bjørketre|En sommerfugl|En sofa|Og noen av dem er vanskelige å legge fra seg.
Hva spiser vi både før det er født og etter at det er dødt?|Høna|Kua|Grisen|Elgen|Først som egg og så som middag.
Hvilket ord blir kortere når du legger til tre bokstaver?|Kort|Lang|Liten|Smal|Kort pluss «ere» blir «kortere».
Hvilket ord uttaler absolutt alle feil?|Feil|Kylling|Sjokolade|Sjiraff|Det uttales jo «feil»!
Tre katter tar tre mus på tre minutter. Hvor fort tar 100 katter 100 mus?|3 minutter|100 minutter|33 minutter|1 minutt|Én katt bruker tre minutter på én mus.
Racket og ball koster 110 kroner. Racketen koster 100 mer. Hva koster ballen?|5 kroner|10 kroner|1 krone|15 kroner|Da koster racketen 105, og 105 pluss 5 er 110.
Vannliljene dobler seg hver dag. Dag 48 er dammen full. Når er den halvfull?|Dag 47|Dag 24|Dag 12|Dag 36|Dagen etter er de dobbelt så mange.
Hvor mye jord er det i et hull som er to meter dypt?|Ingenting|To meter|Ei full trillebår|Kommer an på bredden|Da hadde det jo ikke vært et hull.
Hva veier mest: ett kilo bly eller ett kilo dun?|De veier like mye|Blyet|Dunene|Kommer an på været|Men dunene trenger en større sekk.
Hvilken side av kaffekoppen sitter hanken på?|Utsiden|Høyre side|Venstre side|Baksiden|Inni hadde den blitt varm å holde i.
Hvor langt kan en bjørn gå inn i skogen?|Til midten|Til hiet|Til den blir sulten|Helt til enden|Etter midten er den på vei ut igjen.
`,
  rebus: `
Hvilken film er dette? 🚢🧊💔|Titanic|Frost|Istid|Kon-Tiki|Skipet, isfjellet og den store kjærligheten.
Hvilken film er dette? 🦈☀️|Haisommer|Kon-Tiki|Den lille havfruen|Istid|Hai pluss sommer. På engelsk heter den «Jaws».
Hvilken film er dette? 🥜🥜🥜👸|Tre nøtter til Askepott|Prinsessen på erten|Snøhvit|Løvenes konge|I nøttene lå jaktdrakt, ballkjole og brudekjole.
Hvilken film er dette? 🧳🎄⭐|Reisen til julestjernen|Hjemme alene|Snekker Andersen|Polarekspressen|Reise, jul og stjerne.
Hvilken film er dette? 🏠👦🎄|Hjemme alene|Reisen til julestjernen|Frost|Polarekspressen|Familien reiste til Paris uten Kevin.
Hvilken film er dette? 🐀👨‍🍳|Ratatouille|Madagaskar|Istid|Jungelboka|Rotta Remy er kokk i Paris.
Hvilken film er dette? 🐉🏋️|Dragetreneren|Hobbiten|Jurassic Park|Shrek|Drage pluss trener.
Hvilken film er dette? 💍🌋|Ringenes herre|Titanic|Harry Potter|Frost|Ringen må kastes i vulkanen.
Hvilken film er dette? 🏔️🏎️🏁|Flåklypa Grand Prix|Børning|Biler|Hjemme alene|Il Tempo Gigante kom først i mål.
Hvilken film er dette? 🧊🕰️|Istid|Frost|Titanic|Tilbake til framtiden|Is pluss tid.
Hvilken film er dette? 🚗⚡⏪|Tilbake til framtiden|Børning|Biler|Istid|Bilen er en tidsmaskin, og den må treffes av lynet.
Hvilken by er dette? 🤏🔨|Lillehammer|Hammerfest|Hamar|Sarpsborg|Lille pluss hammer.
Hvilken by er dette? 🔨🎉|Hammerfest|Lillehammer|Hamar|Harstad|Hammer pluss fest.
Hvilken by er dette? 🕊️💰🏙️|Fredrikstad|Kristiansand|Halden|Harstad|Fred, rik og stad.
Hvilken by er dette? 👑⛰️|Kongsberg|Tønsberg|Kongsvinger|Trondheim|Konge pluss berg.
Hvilken by er dette? 🛢️⛰️|Tønsberg|Kongsberg|Bergen|Sandefjord|Tønne pluss berg.
Hvilken by er dette? 🏠💀|Bodø|Tromsø|Vardø|Florø|Bo pluss dø. Byen lever heldigvis i beste velgående.
Hvilket dyr er dette? 🔴🪐🍷|Marsvin|Månefisk|Rødrev|Solbjørn|Den røde planeten heter Mars. Mars pluss vin.
Hvilket dyr er dette? ☀️🐦|Sommerfugl|Kanarifugl|Svale|Papegøye|Sommer pluss fugl.
Hvilket dyr er dette? 🚩🐭|Flaggermus|Spissmus|Markmus|Flygeekorn|Flagg pluss mus, med et lite «er» imellom.
Hvilket dyr er dette? 👃📯|Neshorn|Hornugle|Elefant|Hjort|Nese pluss horn.
Hvilken blomst er dette? 🦊🔔|Revebjelle|Blåklokke|Løvetann|Snøklokke|Rev pluss bjelle. Hele planten er giftig.
Hvilken plante er dette? 🦁🦷|Løvetann|Kattefot|Geitrams|Tiriltunge|Løve pluss tann.
Hvilken plante er dette? 🐶🍪|Hundekjeks|Kattefot|Bjørnemose|Geitrams|Hund pluss kjeks. Den vokser i veikanten.
Hvilken blomst er dette? 🧈🌼|Smørblomst|Løvetann|Prestekrage|Solsikke|Smør pluss blomst.
Hvilken grønnsak er dette? 🌹🥬|Rosenkål|Brokkoli|Rødkål|Kålrot|Rose pluss kål.
Hvilken rett er dette? 🐑🥬|Fårikål|Pinnekjøtt|Lapskaus|Kålruletter|Får i kål. Enklere blir det ikke.
Hvilken rett er dette? 🥢🍖|Pinnekjøtt|Fårikål|Lapskaus|Raspeballer|Pinne pluss kjøtt.
Hvilken dessert er dette? 👰👩‍🌾|Tilslørte bondepiker|Riskrem|Karamellpudding|Multekrem|Brudeslør pluss bondejente.
Hvilken kake er dette? 🌍🏆|Verdens beste|Suksessterte|Bløtkake|Fyrstekake|Den kalles også kvæfjordkake.
Hvilket uttrykk er dette? 👞🥗|Tråkke i salaten|Bite i gresset|Gå på bærtur|Gå agurk|Det betyr å dumme seg skikkelig ut.
Hvilket uttrykk er dette? 💰🐈🎒|Kjøpe katta i sekken|Ha penger som gress|Leve som hund og katt|Bære hele sekken|Det betyr å kjøpe noe uten å se på det først.
Hvilket uttrykk er dette? 👋🪰🪰|Slå to fluer i én smekk|Ha fluer i hodet|Vinke farvel|Ha mange jern i ilden|Det betyr å få gjort to ting på én gang.
Hvilket uttrykk er dette? 🦉🦉🌿|Ugler i mosen|Høre gresset gro|Klok som ei ugle|Bak mål|Da er det noe som ikke stemmer.
Hvilket uttrykk er dette? 🎯🧈👁️|Midt i smørøyet|Smøre på flesk|Et øye på hver finger|Alt i skjønneste orden|Det beste stedet å være, særlig i grøten.
Hvilket uttrykk er dette? 🍇🌭|Rosinen i pølsa|Prikken over i-en|Kaste perler for svin|Få blod på tann|Den lille ekstra godbiten.
Hvilket ord er dette? 🐻🛎️|Bjørnetjeneste|Vekkerklokke|Bamseklem|Hotellgjest|Hjelp som gjør mer skade enn nytte.
Hvilket ord er dette? 🐊😭|Krokodilletårer|Øgleslim|Dragehode|Vannskrekk|Gråt som bare er på liksom.
Hvilket ord er dette? 🌧️🏹|Regnbue|Regnskog|Tordenskrall|Vannpistol|Regn pluss bue.
Hvilket ordtak er dette? 🔥👶😱🔥|Brent barn skyr ilden|Ingen røyk uten ild|Små gryter har også ører|Barn og fulle folk …|Har du brent deg én gang, passer du deg.
Hvilket ordtak er dette? 👁️👁️🦷🦷|Øye for øye, tann for tann|Ute av øye, ute av sinn|Fire øyne ser mer enn to|Alle gode ting er tre|Øye, øye, tann, tann.
Hvilket ordtak er dette? 🌅🥇👄|Morgenstund har gull i munn|Tale er sølv, taus er gull|Først til mølla|Tomme tønner ramler mest|Det sier mest de som står opp tidlig.
Hvilket ordtak er dette? 🐈❌🐭💃|Når katten er borte …|Som hund og katt|I mørket er alle katter grå|Liten tue …|… danser musene på bordet.
Hvilket ordtak er dette? 👩‍🍳👨‍🍳💦|Jo flere kokker, jo mer søl|Sult er den beste kokk|Mange bekker små …|Smaken er som baken|Regn med litt søl på julaften.
Hvilket ordtak er dette? ✈️👍🏠🏆|Borte bra, men hjemme best|Mitt hjem er min borg|Alle veier fører til Rom|Høyt henger de|Det sier alle når de har pakket ut kofferten.
Hvilken julesang er dette? 😋🌍|Deilig er jorden|Glade jul|Bjelleklang|Musevisa|Deilig pluss jorden.
Hvilken julesang er dette? 🏚️🎅🥣|På låven sitter nissen|Musevisa|Glade jul|Rudolf er rød på nesen|Han har grøt, og rottene vil smake.
Hvilken julesang er dette? 🐭🎄🎶|Musevisa|Bjelleklang|Alle fugler|Deilig er jorden|Alf Prøysen skrev den.
Hvilken barnesang er dette? 🤏👦🕷️🌧️|Lille Petter Edderkopp|Bæ, bæ, lille lam|Fader Jakob|Lisa gikk til skolen|Så begynte det å regne, og Petter datt ned.
Hvilken eventyrfigur er dette? 🧈🐐|Smørbukk|Askeladden|Veslefrikk|Reveenka|Smør pluss bukk.
Hvilket eventyr er dette? 🐐🐐🐐🌉👹|Bukkene Bruse|Smørbukk|Pannekaka|Hans og Grete|Tre bukker, ei bru og et sultent troll.
Hvilket eventyr er dette? 🥞🏃|Pannekaka|Bukkene Bruse|Rødhette|Askepott|Den triller fra alle som vil spise den.
Hvilken sjøhelt er dette? ⛈️🛡️|Tordenskiold|Leiv Eiriksson|Roald Amundsen|Kaptein Sabeltann|Torden pluss skjold.
Hvem er dette? 👿👿🦷🔨|Karius og Baktus|Knoll og Tott|Skipper'n og Brutus|Tom og Jerry|De hakker hull og elsker loff med sirup.
`,
  forst: `
Hvilket av disse framkomstmidlene kom først?|Ubåten|Dampskipet|Damplokomotivet|Luftballong med folk i|På 1620-tallet ble den rodd under Themsen med folk ved årene.
Hva ble funnet opp først?|Faksen|Telefonen|Radioen|Fjernsynet|En skotte tok patent på den i 1843, over 30 år før telefonen.
Hva kom først til Norge?|IKEA|Peppes Pizza|Fargefjernsynet|McDonald's|Butikken på Nesbru i 1963 var den første utenfor Sverige.
Hvilken julesang er eldst?|«Jingle Bells»|«Musevisa»|«På låven sitter nissen»|«Nå tennes tusen julelys»|Den kom ut i 1857, over 40 år før «Nå tennes tusen julelys».
Hvem levde nærmest T. rex i tid?|Vi mennesker|Stegosaurus|Diplodocus|Brachiosaurus|Til oss er det 66 millioner år. Til stegosaurus er det 75.
Hva oppdaget vi først?|Planeten Uranus|Antarktis|Planeten Neptun|Røntgenstrålene|Uranus ble funnet i 1781, nesten 40 år før noen så Antarktis.
Hvilken fotballklubb er eldst?|Odd fra Skien|FC Barcelona|Real Madrid|Bayern München|Odd ble stiftet i 1894, fem år før Barcelona.
Hva ligger nærmest Oslo i luftlinje?|Verdensrommet|Lillehammer|Kristiansand|Göteborg|Rett opp er det bare 100 kilometer. Til Lillehammer er det 134.
Hvilken by ligger lengst fra Oslo i luftlinje?|Vardø|Paris|London|Praha|Det er rundt 1490 kilometer til Vardø og 1340 til Paris.
Hvilken av disse byene ligger lengst nord?|Venezia|Vladivostok|Toronto|New York|Venezia ligger nesten 200 kilometer lenger nord enn Toronto.
Hvilken av disse norske byene ligger lengst vest?|Trondheim|Oslo|Hamar|Fredrikstad|Østlandet ligger lenger øst enn folk tror. Det gjelder også Oslo.
Hvilken delstat i USA ligger nærmest Afrika?|Maine|Florida|New York|Nord-Carolina|Maine stikker lengst øst. Det er rundt 5000 kilometer til Marokko.
Hva er lengst av disse?|Lærdalstunnelen|Øya Manhattan|Flåmsbana|Et halvmaraton|Tunnelen er 24,5 kilometer. Manhattan er nesten tre kortere.
Hvilket sted ligger høyest over havet?|Røros|Innsbruck|München|Zürich|Røros ligger på 628 meter. Innsbruck midt i Alpene er lavere.
Hva veier mest av disse?|En hvit sommersky|En blåhval|Frihetsgudinnen|Ti elefanter|En sky på én kilometer har rundt 500 tonn vann i bittesmå dråper.
`,
  hvemer: `
Der jeg står, fryser bakken til is. Hvem er jeg?|Hufsa|Hemulen|Filifjonka|Snorken|Hufsa i Mummidalen er ikke slem. Hun leter bare etter varme.
Halen min faller av hvis jeg gifter meg i kirka. Hvem er jeg?|Huldra|Havfrua|Nøkken|Trollkjerringa|Huldra har kuhale. Etter bryllupet blir hun et vanlig menneske.
I det norske eventyret frøs halen min fast i isen. Hvem er jeg?|Bjørnen|Reven|Haren|Gaupa|Reven lurte bjørnen til å fiske med halen. Så røk den tvert av.
Ungene mine blir født med pels og åpne øyne. Hva er jeg?|Haren|Kaninen|Reven|Ekornet|Kaninunger er nakne og blinde. Hareunger må greie seg fra dag én.
Jeg er et dyr uten hjerne, hjerte og mage. Hva er jeg?|Svampen|Maneten|Sjøstjerna|Meitemarken|Maneten har i det minste mage. Meitemarken har fem små hjerter!
Jeg vokser på utsiden av et slags eple. Hva er jeg?|Cashewnøtta|Mandelen|Hasselnøtta|Valnøtta|Hvert cashew-eple har bare én nøtt, og den henger nederst.
Jeg er oppkalt etter datteren til en russisk tsar. Hva er jeg?|Mariekjeksen|Pavlovaen|Prinsessekaka|Napoleonskaka|Den ble bakt til bryllupet hennes i 1874. Pavlova var danser.
Jeg ble funnet opp for å betale en gjeld på 15 dollar. Hva er jeg?|Sikkerhetsnåla|Bindersen|Glidelåsen|Tannbørsten|Walter Hunt solgte ideen i 1849 for 400 dollar og var fornøyd.
Navnet mitt er latin for «jeg ruller». Hva er jeg?|Volvo|Audi|Fiat|Lego|Audi er latin for «hør». Lego kommer av «leg godt» på dansk.
Et varehus fant på meg til jul i 1939. Hvem er jeg?|Rudolf|Grinchen|Snømannen Frosty|Nøtteknekkeren|Varehuset delte ut 2,4 millioner bøker om ham den første jula.
Jeg er svær og sulten og lusker rundt på Island i jula. Hvem er jeg?|Julekatten|Julebukken|Krampus|Lussi|Den skal være kjæledyret til trollkjerringa Grýla.
Jeg ble født i England og het egentlig Alexander. Hvem er jeg?|Kong Olav 5.|Kong Haakon 7.|Kong Oscar 2.|Kong Karl Johan|Han fikk nytt navn som toåring, da faren ble konge i Norge i 1905.
Jeg formet medaljen til Nobels fredspris. Hvem er jeg?|Gustav Vigeland|Edvard Munch|Alfred Nobel|Theodor Kittelsen|Billedhuggeren laget den i 1901, lenge før parken med Sinnataggen.
I 2002 ble jeg kåret til Norges nasjonalfjell. Hva heter jeg?|Stetind|Galdhøpiggen|Gaustatoppen|Trollveggen|Fjellet står i Nordland. Navnet kommer av «ste», som betyr ambolt.
Jeg ble bygd i Valdres, men står i Polen. Hva er jeg?|En stavkirke|Et stabbur|Et vikingskip|En hoppbakke|Kongen av Preussen kjøpte kirken i Vang og fikk den flyttet i 1841.
`,
  ut: `
Hvilken av disse er IKKE en fisk?|Havhest|Sjøhest|Havmus|Sypike|Havhesten er en sjøfugl. Den spytter stinkende olje på fiender.
Hva er IKKE navnet på pengene i et land?|Sambal|Balboa|Kina|Lek|Sambal er sterk chilisaus. Kina er pengene i Papua Ny-Guinea.
Hvilken av disse er IKKE en dinosaur?|Flygeøgla|Høna|Triceratops|Velociraptor|Fugler er faktisk dinosaurer. Flygeøglene var bare i slekt med dem.
Hva er IKKE et av de 88 offisielle stjernebildene?|Karlsvogna|Luftpumpen|Sjiraffen|Enhjørningen|Karlsvogna er bare en bit av stjernebildet Store bjørn.
Hvilken bokstav er IKKE med i noe månedsnavn?|H|K|G|V|K er i oktober, G i august og V i november. H er ikke med noe sted.
Hvilket språk er IKKE i samme språkfamilie som norsk?|Finsk|Hindi|Persisk|Russisk|Norsk og hindi er i slekt. Finsk er i slekt med estisk og kvensk.
Hva er IKKE navnet på en potet?|Ingrid Marie|Laila|Asterix|Troll|Ingrid Marie er et eple. Det dukket opp ved en skole i Danmark.
Hva har IKKE vært en gren i OL?|Dart|Tautrekking|Krokket|Tauklatring|Krokket var med i 1900. Det kom bare én betalende tilskuer.
Hva er IKKE navnet på en norsk kommune?|Elv|Fjord|Loppa|Time|Fjord ligger på Sunnmøre, Loppa i Finnmark og Time på Jæren.
Hvilken av disse er IKKE en måne rundt Uranus?|Romeo|Juliet|Ophelia|Puck|Mange måner der har navn fra Shakespeare, men Juliet er uten Romeo.
Hvem av disse har IKKE levd på ordentlig?|Robinson Crusoe|Nicolas Flamel|Baron von Münchhausen|Kaptein Morgan|Nicolas Flamel fra «Harry Potter» var en ekte skriver i Paris.
Hvilken film foregår IKKE i jula?|«E.T.»|«Gremlins»|«Die Hard»|«Batman vender tilbake»|I «E.T.» er det halloween. Batman-filmen er fra jula i Gotham City.
Hvilket land grenser IKKE til Frankrike?|Portugal|Brasil|Surinam|Luxembourg|Frankrikes lengste landegrense går mot Brasil, ved Fransk Guyana.
Hvilket dyr legger IKKE egg?|Hoggormen|Buormen|Nebbdyret|Krokodillen|Hoggormen føder levende unger. Nebbdyret er pattedyr, men legger egg.
Hvem har IKKE fått Nobelprisen i litteratur?|Astrid Lindgren|Winston Churchill|Bob Dylan|Rudyard Kipling|Churchill fikk den i 1953, Bob Dylan i 2016. Lindgren ble foreslått.
Hvilket bynavn er IKKE et stedsnavn i Norge, ifølge Kartverket?|Madrid|London|New York|Jerusalem|London ligger i Modum, New York i Grong og Jerusalem i Marker.
`,
};
export const EMNER = Object.keys(B);
// De egne slagene. Annethvert spørsmål i en omgang er et av disse
export const VRI = ['gaate', 'rebus', 'ord', 'forst', 'hvemer', 'ut'];
// [spørsmål, riktig, feil, feil, feil, fordi, emne]
export const QUIZ = EMNER.flatMap(e => B[e].trim().split('\n').map(l => [...l.split('|'), e]));
