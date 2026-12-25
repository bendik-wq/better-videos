// Alle spørsmålene til Kortveggen, emne for emne. Kildene står i kilder.md.
// Én linje per spørsmål: nivå|spørsmål|riktig|feil|feil|feil|forklaring. Nivå 1 (100 poeng) kan en sjuåring, nivå 5 (1000 poeng) er for den spesielt interesserte.
import { KAT } from './emner.js';
const B = {
  dyr: `
1|Hvor bærer kenguruen ungen sin?|I en pung på magen|På ryggen|I munnen|Under armen|En nyfødt kenguru er ikke større enn en bønne.
1|Hvilket dyr har snabel?|Elefanten|Neshornet|Flodhesten|Kamelen|Den bruker snabelen til å dusje, snorkle og klappe vennene sine.
1|Hvilket dyr ruller seg sammen til en ball full av pigger?|Pinnsvinet|Ekornet|Haren|Grevlingen|Et voksent pinnsvin har flere tusen pigger.
1|Hvilket dyr har svarte og hvite striper?|Sebraen|Sjiraffen|Geparden|Flodhesten|Ingen sebraer har helt likt mønster.
2|Hva kan kameleonen gjøre med øynene sine?|Se to veier på en gang|Lyse i mørket|Se gjennom blader|Skremme vekk løver|Hvert øye beveger seg for seg selv. Og tunga er lengre enn kroppen.
2|Hvilket dyr stammer hunden fra?|Ulven|Reven|Bjørnen|Hyenen|Det gjelder mopsen også.
2|Hva gjør påfuglhannen for å få seg kjæreste?|Viser fram halefjærene|Bygger det største reiret|Kommer med mat|Synger hele natta|Fjærprakten kan være halvannen meter lang.
2|Hva heter hannen hos sauen?|Væren|Råna|Hingsten|Oksen|Råna er pappaen til grisungene.
3|Hvilken fisk er den største i verden?|Hvalhaien|Hvithaien|Kveita|Tunfisken|Den blir lang som en buss, men spiser bare plankton og småfisk.
3|Hvor mange øyne har de fleste edderkopper?|8|2|6|12|Likevel ser mange av dem ganske dårlig.
3|Hvilket pattedyr legger egg?|Nebbdyret|Beltedyret|Dovendyret|Flaggermusen|Hannen har giftige sporer på bakbeina også.
3|Hva spiser blåhvalen nesten bare?|Krill|Blekksprut|Sel|Tang|Den kan få i seg flere tonn bittesmå krepsdyr om dagen.
4|Hva gjør den amerikanske skogfrosken om vinteren?|Fryser til is og tiner igjen|Graver seg dypt under telen|Flytter inn hos beveren|Svømmer under isen|Hjertet stanser helt. Om våren tiner den og hopper videre.
4|Hvordan spiser den vanlige sjøstjerna et blåskjell?|Den vrenger magen inn i skjellet|Den knuser skallet|Den borer hull i skallet|Den venter til skjellet dør|Først drar den skallet litt på gløtt med armene.
4|Hva gjør den «udødelige» maneten når den blir gammel eller skadet?|Blir ung igjen|Går i dvale|Skifter hud|Graver seg ned|Den går tilbake til barndommen og begynner livet på nytt.
4|Hva kan ikke en voksen døgnflue gjøre?|Spise|Fly|Se|Legge egg|Munnen virker ikke. Den har bare tid til å finne en kjæreste.
5|Hvilket av disse dyrene er nærmest i slekt med elefanten?|Klippegrevling|Neshorn|Flodhest|Tapir|Den ser ut som et marsvin og veier rundt fire kilo.
5|Hvem av disse har flest tenner på en gang?|Sneglen|Haien|Krokodillen|Delfinen|En hagesnegl kan ha over ti tusen bitte små. De sitter på tunga.
5|Hvilket organ mangler nebbdyret?|Magesekken|Leveren|Nyrene|Milten|Maten går rett fra spiserøret til tarmen.
5|Hvilken fugl reiser lengst i året?|Rødnebbterna|Svalen|Storken|Kongeørna|Den flyr fra Arktis til Antarktis og hjem igjen.`,
  mat: `
1|Hva lages pommes frites av?|Poteter|Gulrøtter|Mais|Brød|I England heter de «chips». Det vi kaller chips, heter «crisps» der.
1|Hva lager biene som vi har på brødskiva?|Honning|Syltetøy|Smør|Leverpostei|Én bie lager bare en liten klatt på teskjeen i hele sitt liv.
1|Hvilken farge har en moden banan?|Gul|Blå|Lilla|Rosa|I kjøleskapet blir skallet fort brunt, men bananen er like god.
1|Hva lages ost av?|Melk|Mel|Egg|Poteter|Det går med omtrent ti liter melk til én kilo gulost.
2|Hva smelter du i panna for å lage karamell?|Sukker|Mel|Gelatin|Potetmos|Ved rundt 170 grader blir det brunt og lukter himmelsk.
2|Hvilken by er pizzaens hjemby?|Napoli|Paris|Aten|New York|Pizza margherita har de samme fargene som flagget til Italia.
2|Hvilken ost ligger det oftest på pizza?|Mozzarella|Brunost|Fetaost|Gamalost|Den aller fineste mozzarellaen er laget av melk fra bøfler.
2|Hvilket land kommer tacoen fra?|Mexico|Spania|Brasil|Norge|Der er det ikke fredag en gang.
3|Hva er ekte lakris laget av?|Roten av en plante|Barken på et tre|Svarte bønner|Brent sukker|Det søte stoffet i roten er mange ganger søtere enn sukker.
3|Hva kalles den femte smaken, etter søtt, surt, salt og bittert?|Umami|Teriyaki|Sashimi|Origami|Du kjenner den i kjøttkraft, parmesan og soyasaus.
3|Hva er gelatinen i mye gelégodteri laget av?|Hud og bein fra dyr|Tang og tare|Potetmel|Eggehviter|Derfor leser vegetarianere på posen først.
3|Hva er det som gjør karri gul?|Gurkemeie|Safran|Sennep|Mais|Gurkemeie farger av på alt. Pass på skjorta.
4|Croissanten stammer fra et horn som het kipferl. Hvor kom det fra?|Østerrike|Frankrike|Belgia|Sveits|En østerriker åpnet bakeri i Paris rundt 1838, og byen ble forelsket.
4|Hva brukte aztekerne kakaobønner til, ved siden av å drikke dem?|Penger|Terninger|Såpe|Knapper|For hundre bønner kunne du få ei kalkunhøne.
4|Omtrent hvor lang tid bruker en ananasplante på å lage én ananas?|To år|To måneder|To uker|Ti år|Og den lager bare én om gangen.
4|Hva lages perlene i bobleteen av?|Tapioka|Gelatin|Rismel|Tang|Tapioka er stivelse fra rota av planten kassava.
5|Forskere fant en 5700 år gammel «tyggis» i Danmark. Hva var den laget av?|Bek fra bjørk|Voks fra bier|Kvae fra gran|Tørket tang|Arvestoffet til jenta som tygget, lå fortsatt i den.
5|Hvorfor får du nesten aldri kjøpt cashewnøtter med skall?|Skallet etser huden|Skallet er for hardt|De vokser uten skall|Skallet lukter vondt|Oljen i skallet gir blemmer, omtrent som giftig eføy.
5|Hva heter bananen som nesten alle butikker selger?|Cavendish|Gros Michel|Manzano|Plantain|Den overtok på 1950-tallet, da en sopp tok knekken på storselgeren.
5|Hva er den japanske pastaen miso laget av?|Gjærede soyabønner|Moste reker|Røstet sesam|Syltet kål|Den kan stå og modne i flere år.`,
  norge: `
1|Hvilke farger har det norske flagget?|Rødt, hvitt og blått|Rødt og hvitt|Blått og gult|Blått og hvitt|De tre andre er flaggene til Danmark, Sverige og Finland.
1|Hva heter hovedstaden i Norge?|Oslo|Bergen|Trondheim|Tromsø|Byen het Kristiania helt til 1925.
1|Hvilken dato går vi i tog med flagg og spiser is?|17. mai|1. april|24. desember|31. oktober|På 1820-tallet prøvde kongen å stoppe hele feiringen.
1|Hva heter kongen i Norge?|Haakon|Harald|Olav|Sverre|Haakon 8. ble konge i august 2026.
2|I hvilken by ligger Bryggen og Fløibanen?|Bergen|Trondheim|Ålesund|Stavanger|Der er det nedbør mer enn 200 dager i året.
2|Hvilken landsdel hører Lofoten til?|Nord-Norge|Vestlandet|Trøndelag|Sørlandet|Tørrfisk derfra er solgt til utlandet i rundt tusen år.
2|Hva gjorde Norge rikt fra 1970-tallet og utover?|Olje og gass|Gull og sølv|Ull og smør|Tømmer og tjære|Letingen var nesten gitt opp da de endelig fant Ekofisk.
2|I hvilken by bor siddisene?|Stavanger|Bergen|Trondheim|Drammen|Byen er også kjent for hermetikk, olje og Domkirken.
3|Hvilket land har Norge den korteste grensa mot?|Russland|Finland|Sverige|Danmark|Den er 198 kilometer. Grensa mot Sverige er åtte ganger så lang.
3|Hvilket land var Norge i union med i over 400 år?|Danmark|Sverige|England|Tyskland|Det tok slutt i 1814. Unionen med Sverige varte bare i 91 år.
3|Hvilken by har kallenavnet «Nordens Paris»?|Tromsø|Bergen|Ålesund|Trondheim|Tilreisende på 1800-tallet ble overrasket over hvor fine folk var i tøyet.
3|Hva heter den største isbreen på fastlandet i Norge?|Jostedalsbreen|Folgefonna|Svartisen|Hardangerjøkulen|Den ligger som et lokk mellom Sognefjorden og Nordfjord.
4|Hvor ligger Bouvetøya, som Norge eier?|Langt sør i Atlanterhavet|Nord for Svalbard|Vest for Lofoten|Ved Grønland|Det er øya i verden som ligger lengst unna alt annet land.
4|Hva var forbudt i Norge fra 1978 til 1989?|Rullebrett|Videospillere|Walkie-talkier|Fargefjernsyn|Folk smuglet brettene inn og kjørte når ingen så dem.
4|Hva festet nordmenn på jakka under krigen for å vise samhold?|En binders|En sikkerhetsnål|En nøkkel|En fjær|Den holder ting sammen. Tyskerne skjønte det til slutt og forbød den.
4|Hvilket firma tegnet Operaen i Oslo?|Snøhetta|Statsbygg|Equinor|Porsgrund|De tegnet også det nye biblioteket i Alexandria i Egypt.
5|Hvilken norsk by fikk elektrisk gatelys først?|Hammerfest|Oslo|Bergen|Trondheim|Det var i 1891. Der er sola borte i to måneder om vinteren.
5|Hva jobbet mannen som fant opp ostehøvelen som?|Snekker|Ystemester|Kokk|Smed|Thor Bjørklund fikk patent på den i 1925. Høvler kunne han jo fra før.
5|Hva het kong Olav før han kom til Norge som toåring?|Alexander|George|Wilhelm|Nikolai|Han ble født i England, som dansk prins.
5|Hva måtte Trondheim hete i 1930, til stor forargelse?|Nidaros|Trondhjem|Strinda|Lade|Folk protesterte, og i 1931 fikk de Trondheim tilbake.`,
  kropp: `
1|Hvor mange fingre har du på begge hendene til sammen?|10|8|12|5|Neglene på dem vokser omtrent tre millimeter i måneden.
1|Hva bruker du når du lukter på noe?|Nesa|Ørene|Albuen|Øynene|Når nesa er tett, smaker maten nesten ingenting.
1|Hva er det som banker inni brystet ditt?|Hjertet|Hjernen|Magen|Lungene|Det slår omtrent hundre tusen ganger i døgnet.
1|Hva tygger du maten med?|Tennene|Tunga|Leppene|Øynene|Det hardeste stoffet i hele kroppen sitter utenpå dem.
2|Hva skjer med pupillene når det blir mørkt?|De blir større|De blir mindre|De blir firkantede|Ingenting|De vokser også når du ser på noen du liker.
2|Hva heter røret som maten går gjennom på vei ned til magen?|Spiserøret|Luftrøret|Tynntarmen|Øregangen|Muskler dytter maten nedover, så du kan svelge opp ned også.
2|Hvilken gass puster du ut mer av enn du puster inn?|Karbondioksid|Oksygen|Nitrogen|Helium|Plantene tar den opp og gir deg oksygen tilbake.
2|Hvor sitter biceps?|På overarmen|I leggen|På magen|I nakken|Det er den du spenner når du skal vise muskler.
3|Hva heter den lille tappen som henger bakerst i ganen?|Drøvelen|Strupelokket|Mandelen|Gommen|Når noen snorker, er det gjerne den som står og vibrerer.
3|Hva heter den tjukke senen bak på hælen?|Akillessenen|Herkulessenen|Odinssenen|Samsonsenen|Helten Akilles tålte alt, bortsett fra å bli truffet i hælen.
3|Hva skjer i huden når du får gåsehud?|Små muskler reiser hårene|Huden krymper|Blodet skifter retning|Svetten fryser|Da forfedrene våre hadde pels, holdt den dem varme.
3|Hva er det som gir huden farge?|Melanin|Keratin|Kollagen|Insulin|Sola får kroppen til å lage mer av det.
4|Hvor mye av energien går til hjernen når du slapper av?|Rundt en femdel|Rundt en hundredel|Rundt halvparten|Nesten alt|Likevel veier den bare rundt 1,4 kilo.
4|Hva er det som blir for kaldt når du får «hjernefrys» av is?|Ganen|Tennene|Panna|Ørene|Press tunga opp i ganen, så går det fortere over.
4|Hvor mye luft er igjen i lungene når du har pustet ut alt du klarer?|Rundt en liter|Ingenting|En halv desiliter|Fem liter|Uten den lufta ville lungene klappet sammen.
4|Hva kalles det når noen ser farger når de hører musikk?|Synestesi|Amnesi|Insomni|Afasi|Sansene er koblet sammen på en uvanlig måte.
5|Hvor på kroppen sitter svettekjertlene tettest?|Under føttene|Under armene|I panna|På ryggen|Flere hundre på hver kvadratcentimeter. Derav tåfisen.
5|Hvilket bein er det eneste som ikke sitter sammen med et annet bein?|Tungebeinet|Kneskåla|Halebeinet|Skulderbladet|Det henger i muskler i halsen og hjelper deg å snakke og svelge.
5|Hvilken del av øyet får oksygen rett fra lufta?|Hornhinna|Netthinna|Linsa|Regnbuehinna|Den har ingen blodårer. De ville stått i veien for det du ser.
5|Hvor mange virvler er det i nakken din?|7|12|5|24|Det er like mange som i halsen til sjiraffen.`,
  jul: `
1|Hva setter mange ut til fjøsnissen på julaften?|Grøt|Pizza|Is|Fiskeboller|Glemmer du smørøyet, kan han finne på skøyerstreker.
1|Hva setter vi helt øverst på juletreet?|En stjerne|En gulrot|En sokk|Et brød|Den skal minne om stjerna over Betlehem.
1|Hvor mange adventslys brenner fjerde søndag i advent?|4|3|10|24|Fjerde søndag i advent kan være selve julaften.
1|Hva har Nissen på ryggen når han kommer?|En sekk|Et skilpaddeskall|En sykkel|En gitar|Der ligger det pakker. Kanskje.
2|Under hvilken plante skal man kysse i jula?|Misteltein|Kristtorn|Julestjerne|Granbar|Den vokser vilt i Norge også, i trærne ved Oslofjorden.
2|Hvilken dato er lillejulaften?|23. desember|22. desember|24. desember|13. desember|Dagen før julaften. Da pynter mange treet og gjør i stand huset.
2|Hva heter julematen med sprø svor?|Ribbe|Pinnekjøtt|Lutefisk|Kalkun|Svoren popper når vannet i den blir til damp.
2|Hvilken farge har bærene på kristtornen?|Røde|Hvite|Blå|Gule|De er giftige for oss, men fugler liker dem godt.
3|Hvilken lysfest feirer jøder omtrent på samme tid som jul?|Hanukka|Ramadan|Diwali|Purim|De tenner ett lys til hver kveld i åtte kvelder.
3|Omtrent hvor gammelt er et vanlig juletre når det hogges?|Ti år|To år|Tretti år|Femti år|Ti år på jordet, og så to uker i stua.
3|Hva har skjedd med den digre halmbukken i Gävle mange ganger?|Noen tente på den|Den ble spist av rein|Den blåste på sjøen|Den ble solgt|Den første brant i 1966. Nå passes den på døgnet rundt.
3|Hva heter den mørke brusen svenskene drikker til jul?|Julmust|Julvatten|Tomtebrus|Glöggcola|I jula selger den mer enn Coca-Cola i Sverige.
4|Hva er ordet «gløgg» kort for?|Glødet vin|Glad jul|Glovarm grøt|Glansbilde|Ordet er svensk, og «glødet» betydde at vinen var varmet opp.
4|Hvem måtte folk passe seg for natt til 13. desember i gamle dager?|Lussi|Huldra|Nøkken|Draugen|Var ikke julearbeidet ferdig, kunne hun komme ned gjennom pipa.
4|Hva er det tradisjon for å gi hverandre på julaften på Island?|Bøker|Tørrfisk|Smykker|Planter|De kaller det «julebokflommen», og mange leser hele kvelden.
4|Hva gjorde mange soldater på vestfronten jula 1914?|Sluttet å skyte og sang sammen|Byttet uniformer|Rømte hjem|Bygde en kirke|Noen steder byttet fiendene gaver og sparket ball.
5|Hvorfor sov hele gården i halm på gulvet julenatta i gamle dager?|De døde skulle få sengene|Gjestene skulle få sengene|De var redde for brann|Dyrene fikk ligge i sengene|Folk trodde at de som hadde bodd der før, kom hjem på besøk.
5|Hvilket instrument ble brukt da «Stille natt» ble sunget første gang?|Gitar|Orgel|Harpe|Fiolin|Presten spilte og sang, og organisten sang andrestemmen.
5|Hva skulle de første julekulene av glass ligne på?|Frukt og nøtter|Snøballer|Engler|Planeter|En tysk glassblåser begynte med dem i 1847.
5|Hvem ble kronet til keiser første juledag år 800?|Karl den store|Julius Cæsar|Olav Tryggvason|Napoleon|Det skjedde i Peterskirken i Roma.`,
  verden: `
1|I hvilket land står Eiffeltårnet?|Frankrike|Italia|England|USA|På varme sommerdager blir det opptil 15 centimeter høyere.
1|Hvilket dyr kan du møte på isen i Antarktis?|Pingvinen|Isbjørnen|Kamelen|Elgen|Isbjørnen bor helt i nord. De to møtes altså aldri.
1|I hvilket land står de store pyramidene og sfinksen?|Egypt|Norge|Kina|Australia|Sfinksen mangler nesa. Ingen vet sikkert hvem som tok den.
1|I hvilket land lever ville pandaer?|Kina|Brasil|Sverige|Egypt|De spiser bambus i mange timer hver dag.
2|Hva heter elva som renner gjennom London?|Themsen|Seinen|Donau|Rhinen|På 1950-tallet ble den erklært død. Nå bader det sel i den.
2|Hva heter hovedstaden i Spania?|Madrid|Barcelona|Lisboa|Sevilla|Den ligger nesten midt i landet.
2|I hvilken by står Colosseum?|Roma|Aten|Paris|Istanbul|Der så rundt 50 000 mennesker på gladiatorer, helt gratis.
2|Hva heter hovedstaden i Hellas?|Athen|Roma|Sofia|Kairo|Byen har navn etter gudinnen Athene.
3|Hva heter hovedstaden i Tyrkia?|Ankara|Istanbul|Izmir|Antalya|Istanbul er mye større, men ble vraket som hovedstad i 1923.
3|I hvilket land ligger Transilvania, der grev Dracula bor i boka?|Romania|Ungarn|Bulgaria|Østerrike|Navnet betyr «landet på den andre siden av skogen».
3|Hva heter fjellkjeden der Mount Everest ligger?|Himalaya|Andesfjellene|Alpene|Kaukasus|Navnet betyr «snøens hjem».
3|Hva heter hovedstaden i New Zealand?|Wellington|Auckland|Sydney|Canberra|Auckland er størst, men det er Wellington som bestemmer.
4|Hvilket land har et flagg som ikke er firkantet?|Nepal|Bhutan|Sri Lanka|Mongolia|Det ser ut som to vimpler oppå hverandre.
4|Hvilket fjell er høyest, målt fra foten til toppen?|Mauna Kea på Hawaii|Mount Everest|K2|Kilimanjaro|Over ti kilometer, men mer enn halvparten står under vann.
4|I hvilket land ligger byen Timbuktu?|Mali|India|Kongo|Peru|I middelalderen var den full av studenter og håndskrevne bøker.
4|Hvilket land hører øya Zanzibar til?|Tanzania|Kenya|Madagaskar|Mosambik|Tanganyika og Zanzibar slo seg sammen i 1964 og ble Tanzania.
5|Hvor ligger den største pyramiden i verden, målt i volum?|I Mexico|I Egypt|I Sudan|I Peru|Den i Cholula er så overgrodd at det står en kirke på toppen.
5|Hvilket av disse landene har ikke én eneste fast elv?|Saudi-Arabia|Iran|Egypt|Marokko|Det er det største landet i verden uten elver som renner hele året.
5|Hvilket land ligger helt inni Sør-Afrika?|Lesotho|Eswatini|Botswana|Namibia|Hele landet ligger over 1000 meter over havet. Der kan du stå på ski.
5|Hvilket land har flest øyer?|Sverige|Norge|Indonesia|Hellas|Over 220 000, og nesten ingen av dem er bebodd.`,
  rart: `
1|Hvor på kroppen klarer nesten ingen å slikke seg selv?|På albuen|På leppa|På tommelen|På hånda|Nå satt det garantert noen her og prøvde.
1|Hva blir snø til når den smelter?|Vann|Sand|Melk|Stein|Ti centimeter nysnø blir til omtrent én centimeter vann.
1|Hva kommer først når lynet slår ned langt unna?|Blinket|Braket|Regnbuen|Ekkoet|Lyset er nesten en million ganger raskere enn lyden.
1|Hva blir borte når du tenner lyset?|Mørket|Støvet|Lyden|Døra|Det kommer tilbake når du skrur av.
2|Hvilket dyr dreper flest mennesker i året?|Myggen|Haien|Slangen|Løven|Den sprer malaria og andre sykdommer. Haien tar bare noen få.
2|Hvor mange armer har et vanlig snøkrystall?|6|4|5|8|Vannet fryser i sekskanter.
2|Hva skjer med en såpeboble i 25 kuldegrader?|Den fryser til is|Den blir svart|Den blir dobbelt så stor|Den begynner å synge|Da knuser den som tynt glass.
2|Hvorfor kan du se pusten din når det er kaldt?|Dampen blir til små dråper|Lufta fryser til snø|Pusten er egentlig hvit|Lungene ryker|Akkurat slik blir skyene til også.
3|En appelsin flyter. Hva skjer når du skreller den?|Den synker|Den flyter bedre|Den går i oppløsning|Den snurrer rundt|Skallet er fullt av luft, som ei redningsvest.
3|Hva gjør ei rosin i et glass med brus?|Danser opp og ned|Løser seg opp|Blir til en drue igjen|Farger brusen blå|Boblene løfter den. På toppen sprekker de, og så synker den igjen.
3|Hvilken mat er funnet i egyptiske graver og kan fortsatt spises?|Honning|Ost|Brød|Dadler|Det er så lite vann i honning at bakteriene gir opp.
3|Hva er smellet når noen svinger en pisk?|Tuppen går fortere enn lyden|To deler slår sammen|Gnister av lær|Lufta tar fyr|Pisken var trolig det første vi lagde som brøt lydmuren.
4|Hvor mange må dere være før det er mest sannsynlig at to har samme bursdag?|23|60|183|366|Med 23 i rommet er sjansen litt over halvparten.
4|Hvor varmt er et lyn, sammenlignet med overflata på sola?|Fem ganger så varmt|Like varmt|Halvparten så varmt|En tidel så varmt|Lufta rundt lynet blir nesten 30 000 grader.
4|Hvor mange ganger må du brette et papir for at det skal nå til månen?|42|420|4200|42 millioner|Det blir dobbelt så tykt hver gang. Men du klarer bare rundt sju.
4|Hvordan går en klokke på toppen av et høyt fjell?|Bitte litt fortere enn her nede|Bitte litt saktere enn her nede|Baklengs om natta|Helt likt|Einstein skjønte det: Tida går saktere nær noe tungt.
5|Hva finnes det flest av?|Måter å stokke kort på|Atomer i jordkloden|Stjerner i universet|Sandkorn på jorda|Stokker du godt, har kortene trolig aldri ligget sånn før.
5|Hvilken farge får du langt der inne når to speil står mot hverandre?|Grønt|Blått|Gult|Rosa|Vanlige speil kaster tilbake bitte litt mer av det grønne lyset.
5|Hva kan folk flest høre på lyden når noen heller vann i en kopp?|Om det er varmt eller kaldt|Om det er salt eller ferskt|Om koppen er ren|Om vannet har stått lenge|I et forsøk svarte rundt åtte av ti riktig. Prøv selv!
5|Hvilket dyr overlevde ti dager ute i verdensrommet i 2007?|Vannbjørnen|Kakerlakken|Skorpionen|Meitemarken|Den er så liten at den nesten ikke synes.`,
  hus: `
1|Hva er klokka når begge viserne peker rett opp?|Tolv|Seks|Tre|Ni|Viserne møtes 22 ganger i døgnet, ikke 24.
1|Hvilken farge er det på krana for varmt vann?|Rød|Blå|Grønn|Gul|I en flamme er det omvendt. Der er den blå varmest.
1|Hva ser du på for å vite hvor varmt det er ute?|Termometeret|Klokka|Vekta|Kalenderen|Sirisser virker også. De gnisser fortere jo varmere det blir.
1|Hva feier du gulvet med?|En kost|En gaffel|En pute|En vannkanne|I eventyrene kan du fly på den også.
2|Hva er glass laget av?|Sand|Is|Plast|Porselen|Sand, soda og kalk smeltes ved rundt 1500 grader.
2|Hvor i huset finner du en vannlås?|Under vasken|På taket|I ytterdøra|I sikringsskapet|Vannet i bøyen stopper lukta fra kloakken.
2|Hva gjør du med en visp?|Pisker krem|Skreller poteter|Åpner bokser|Sliper kniver|Pisker du for lenge, har du plutselig laget smør.
2|Hvilket rom har sluk i gulvet?|Badet|Stua|Soverommet|Gangen|Der skal vannet renne, også når noen glemmer krana.
3|Hva er det egentlig inni en blyant?|Grafitt|Bly|Kull|Jern|Det har aldri vært bly i dem. Folk trodde bare at grafitt var bly.
3|Hvor er det som regel flest bakterier?|I oppvasksvampen|På dosetet|På dørhåndtaket|På fjernkontrollen|Dosetet er ofte mye renere.
3|Hvor i kjøleskapet er det vanligvis varmest?|I døra|Nederst|Midt i|Innerst|Melka holder seg lenger hvis den står inne på hylla.
3|Hvor kaldt er det i en vanlig fryser?|Minus 18 grader|0 grader|Minus 5 grader|Minus 40 grader|Da holder maten seg i flere måneder.
4|Hva jobbet mannen med da han fant opp mikrobølgeovnen?|Radar|Romraketter|Brødbaking|Fjernsyn|Sjokoladen i lomma hans smeltet da han sto ved apparatet.
4|Hvorfor er det ofte et hull i toppen av hetta på en kulepenn?|Så du får luft hvis du svelger den|Så blekket ikke klumper seg|Så den flyter i vann|Så den kan henge på en krok|Hetter er lette å få i halsen, særlig for barn.
4|Hva var busten på gamle tannbørster laget av?|Grisehår|Kokosfiber|Fuglefjær|Tørket gress|Nylonbusten kom først i 1938.
4|Hva prøvde de å lage da de fant opp teflon?|Gass til kjøleskap|Maling til skip|Lim til sko|Tannkrem|Gassen var blitt til et glatt, hvitt pulver inni flaska.
5|Hva brukte folk til å viske ut blyant før viskelæret kom?|Brød|Ull|Kork|Skinn|Så grep en engelskmann en bit gummi ved et uhell, i 1770.
5|Hva lovte en dopapirreklame i 1935 at papiret ikke hadde?|Fliser|Blekk|Lus|Lukt|Papir lages av tre, og det kunne kjennes.
5|Hva måtte til for å flytte en av de første støvsugerne?|En hest|En heis|Et tog|To tjenere|Den sto ute på gata i London, med slanger inn gjennom vinduene.
5|Hvem fikk et av de første vannklosettene, rundt 1596?|Dronning Elizabeth 1.|Christian 4.|Ludvig 14.|Galileo Galilei|Gudsønnen hennes, John Harington, fant det opp.`,
  rom: `
1|Hvilken planet bor vi på?|Jorda|Mars|Jupiter|Saturn|Den suser rundt sola i over 100 000 kilometer i timen.
1|Hva er sola?|En stjerne|En måne|En ballong|En lampe|Det er plass til over en million jordkloder inni den.
1|Hva har astronauten på seg ute i verdensrommet?|Romdrakt|Badebukse|Regntøy|Pysjamas|Og bleie under, for jobben kan vare i åtte timer.
1|Hva er rundt og lyser på himmelen om natta?|Månen|En sky|Et fly|En fugl|Egentlig er det sollys som treffer den.
2|Hva heter galaksen vi bor i?|Melkeveien|Karlsvogna|Andromeda|Orion|Grekerne syntes den lignet på sølt melk.
2|Hvor lang tid bruker jorda på en runde rundt sola?|Et år|Et døgn|En måned|Ti år|Hver gang du har bursdag, har du tatt en runde til.
2|Hvorfor er fotsporene på månen der ennå?|Det blåser ikke der|De er støpt i sement|Det er alltid natt der|De er frosset fast|De kan bli liggende i millioner av år.
2|Hvor mange mennesker har gått på månen?|12|1|3|50|Alle var der mellom 1969 og 1972.
3|En astronaut slapp en hammer og en fjær på månen. Hva skjedde?|De landet samtidig|Hammeren landet først|Fjæra landet først|Begge fløy vekk|Det er ingen luft der som kan bremse fjæra.
3|Hvilken planet har en storm som er større enn hele jorda?|Jupiter|Mars|Venus|Merkur|Den røde flekken har blåst i minst 150 år.
3|Hva er det i midten av galaksen vår?|Et svart hull|Sola|En kjempeplanet|Ingenting|Det veier like mye som fire millioner soler.
3|Hva er en komet laget av?|Is og støv|Ild og røyk|Gull og jern|Glødende lava|Forskere kaller den gjerne en skitten snøball.
4|Hvilken planet ligger på siden og ruller rundt sola?|Uranus|Saturn|Neptun|Merkur|Trolig ble den veltet av et kjempekrasj for lenge siden.
4|Hva tror forskere at det regner dypt inne i Neptun?|Diamanter|Gull|Olje|Sand|Trykket er så høyt at karbon blir til edelsteiner.
4|Hvor lenge er lyset på vei hit fra den nærmeste stjerna etter sola?|Drøyt fire år|Fire timer|Fire uker|Fire hundre år|Et rutefly ville brukt rundt fem millioner år.
4|Hva heter den høyeste vulkanen i solsystemet?|Olympus Mons|Mauna Loa|Vesuv|Tharsis|Den ligger på Mars og er over dobbelt så høy som Mount Everest.
5|Hvilken farge har solnedgangen på Mars?|Blå|Grønn|Dyprød|Rosa|På jorda er det omvendt: blå himmel og rød solnedgang.
5|Hva syntes astronautene at månestøvet luktet av?|Brent krutt|Våt hund|Råtne egg|Svidd plast|De kjente det da de tok av seg hjelmen inne i månelanderen.
5|Hvilken farge får du hvis du blander lyset fra alle stjernene?|Beige|Lyseblått|Gull|Lilla|Forskerne kalte fargen «kosmisk kaffe latte».
5|Hva heter den største månen til Pluto?|Karon|Triton|Europa|Titania|Den er halvparten så bred som Pluto selv.`,
  hist: `
1|Hva bodde konger og riddere i for lenge siden?|Borger|Blokker|Igloer|Campingvogner|Doen var ofte bare et hull i veggen, rett ut i vollgraven.
1|Hva reiste vikingene med over havet?|Skip|Tog|Sykkel|Ballong|De kom til Amerika nesten 500 år før Columbus.
1|Hvilke kjempedyr døde ut lenge før det fantes mennesker?|Dinosaurene|Elefantene|Isbjørnene|Hvalene|Fuglene stammer fra dem. Høna er en slags dinosaur.
1|Hva fikk vikingskipene fram når det blåste?|Seil|Motor|Hester|Propell|Når vinden ga seg, måtte alle ro.
2|Hva var pyramidene i Egypt bygd som?|Graver for kongene|Kornlagre|Fengsler|Utkikkstårn|Den største var verdens høyeste byggverk i over 3800 år.
2|Hvilket skip sank etter å ha truffet et isfjell i 1912?|Titanic|Lusitania|Fram|Bismarck|Orkesteret spilte mens skipet gikk ned.
2|Hva skrev folk med før de fikk kulepenner?|Fjær|Negler|Tannpirkere|Piperensere|De beste kom fra venstre vinge på gåsa. De passet i høyre hånd.
2|Hva tegnet folk oftest på veggene i hulene i steinalderen?|Dyr|Hus|Båter|Kart|I Lascaux i Frankrike er det malt hundrevis av dyr.
3|Hvilken by ble begravd i aske da vulkanen Vesuv fikk utbrudd?|Pompeii|Roma|Troja|Kartago|Arkeologene fant 81 brød som fortsatt sto i ovnen.
3|Hvem tapte slaget ved Waterloo i 1815?|Napoleon|Julius Cæsar|Karl 12.|Admiral Nelson|Etterpå ble han sendt til ei bitte lita øy langt ute i Atlanterhavet.
3|Hvilket land solgte Alaska til USA i 1867?|Russland|Canada|Storbritannia|Danmark|Prisen var 7,2 millioner dollar. Så fant de gull der.
3|Hvilket land hadde samuraier?|Japan|Kina|Korea|Mongolia|De mistet retten til å bære sverd i 1876.
4|Hvor lenge varte hundreårskrigen?|116 år|100 år|99 år|66 år|Fra 1337 til 1453, med noen lange pauser.
4|Hvor lenge varte den korteste krigen i historien?|Under en time|En dag|En uke|En måned|Storbritannia mot Zanzibar i 1896. Den var over før lunsj.
4|Hva måtte russiske menn betale skatt for å beholde rundt år 1700?|Skjegget|Hatten|Hesten|Sverdet|De som betalte, fikk en mynt som bevis.
4|Hvem fant graven til farao Tutankhamon i 1922?|Howard Carter|Indiana Jones|Thor Heyerdahl|James Cook|«Kan du se noe?» «Ja, fantastiske ting», skal han ha svart.
5|Hva er eldst?|Universitetet i Oxford|Aztekerriket|Inkariket|Det skjeve tårnet i Pisa|I Oxford ble det undervist allerede i 1096.
5|Hva solgte svindleren Victor Lustig til en skraphandler i 1925?|Eiffeltårnet|Big Ben|Colosseum|Tower Bridge|Han prøvde en gang til. Da ble det bråk, og han stakk.
5|Hva gjorde Julius Cæsar da pirater tok ham til fange?|Ba dem kreve mer penger for ham|Rømte utkledd som kvinne|Ble piratkaptein|Svømte i land om natta|Etterpå kom han tilbake med skip og tok dem alle sammen.
5|Hva kunne koste like mye som et hus i Nederland i 1637?|En tulipanløk|En ost|Et par tresko|En papegøye|Så falt prisen på et øyeblikk, og mange satt igjen med en løk.`,
};
export const BANK = KAT.flatMap(({ id }) => B[id].trim().split('\n').map(l => { const [niva, tekst, r, a, b, c, fordi] = l.split('|'); return { kat: id, niva: +niva, tekst, valg: [r, a, b, c], fordi }; }));
