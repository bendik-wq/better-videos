// Stedene og spørsmålene. Bare serveren (og lagdata.mjs) leser denne fila, for her står fasiten. Kilder: kilder.md.
const STEDER = `Tromsø 69.649 18.955;Bergen 60.392 5.33;Trondheim 63.43 10.395;Stavanger 58.974 5.704;Kristiansand 58.147 7.996;Bodø 67.283 14.43;Ålesund 62.472 6.155;Hammerfest 70.663 23.682;Kirkenes 69.727 30.046;Lillehammer 61.115 10.466;Røros 62.575 11.384;Oslo 59.913 10.746;Fredrikstad 59.218 10.93;Arendal 58.461 8.772;Haugesund 59.414 5.268;Molde 62.738 7.159;Kristiansund 63.11 7.728;Narvik 68.421 17.415;Alta 69.969 23.272;Mo i Rana 66.313 14.143;Florø 61.6 5.033;Hamar 60.795 11.068;Kongsberg 59.669 9.65;Namsos 64.473 11.496;Harstad 68.785 16.527;Vardø 70.37 31.11;Svolvær 68.234 14.568;Honningsvåg 70.982 25.97;Skien 59.21 9.609;Halden 59.125 11.388;Drammen 59.744 10.204;Larvik 59.053 10.035
;Paris 48.853 2.349;London 51.508 -.126;Roma 41.892 12.511;Madrid 40.417 -3.703;Lisboa 38.725 -9.15;Berlin 52.524 13.411;København 55.676 12.566;Stockholm 59.329 18.069;Helsinki 60.17 24.935;Reykjavík 64.135 -21.895;Akureyri 65.684 -18.1;Dublin 53.333 -6.249;Edinburgh 55.952 -3.196;Amsterdam 52.374 4.89;Brussel 50.85 4.349;Wien 48.208 16.372;Praha 50.088 14.421;Budapest 47.498 19.04;Warszawa 52.23 21.012;Kraków 50.061 19.937;Athen 37.984 23.728;Istanbul 41.014 28.95;Barcelona 41.389 2.159;Milano 45.464 9.19;Venezia 45.437 12.333;Napoli 40.852 14.268;München 48.137 11.575;Hamburg 53.551 9.993;Sevilla 37.383 -5.973;Porto 41.149 -8.611;Zürich 47.367 8.55;Riga 56.946 24.106;Tallinn 59.437 24.754;Vilnius 54.689 25.28;Beograd 44.804 20.465;Sofia 42.698 23.324;București 44.432 26.106;Zagreb 45.814 15.978;Dubrovnik 42.65 18.112;Marseille 43.297 5.381;Göteborg 57.707 11.967;Valletta 35.898 14.514;Tórshavn 62.01 -6.772;Lyon 45.749 4.848;Bordeaux 44.841 -.58;Manchester 53.481 -2.237;Cardiff 51.48 -3.18;Firenze 43.779 11.246;Valencia 39.474 -.38;Vigo 42.233 -8.723;Malmö 55.606 13.001;Åbo 60.451 22.269;Belfast 54.597 -5.925;Cork 51.898 -8.471;Newcastle 54.973 -1.614;Luxembourg 49.61 6.133;Bratislava 48.148 17.107;Thessaloníki 40.641 22.935;Ankara 39.92 32.854;Palermo 38.117 13.364;Bari 41.121 16.87;Frankfurt 50.116 8.684;St. Petersburg 59.939 30.314;Split 43.514 16.442;Tirana 41.327 19.819;Nikosia 35.173 33.354;Aberdeen 57.144 -2.098;Umeå 63.828 20.26
;Tokyo 35.69 139.692;Osaka 34.694 135.501;Sapporo 43.067 141.35;Seoul 37.566 126.978;Beijing 39.908 116.397;Shanghai 31.222 121.458;Hongkong 22.568 114.216;Sydney -33.868 151.207;Melbourne -37.814 144.963;Brisbane -27.468 153.028;Auckland -36.828 174.717;New York 40.714 -74.006;Boston 42.358 -71.06;Washington 38.895 -77.036;Chicago 41.85 -87.65;Los Angeles 34.052 -118.244;San Francisco 37.775 -122.419;Las Vegas 36.175 -115.137;Seattle 47.606 -122.332;Miami 25.774 -80.194;Mexico by 19.428 -99.128;Guadalajara 20.677 -103.347;Guatemala by 14.641 -90.513;Havanna 23.133 -82.383;Kingston 17.997 -76.794;Rio de Janeiro -22.906 -43.182;São Paulo -23.548 -46.636;Salvador -12.976 -38.491;Buenos Aires -34.613 -58.377;Santiago -33.457 -70.648;Asunción -25.286 -57.647;Kairo 30.063 31.25;Khartoum 15.552 32.532;Tripoli 32.887 13.187;Bagdad 33.341 44.401;Cape Town -33.926 18.423;Johannesburg -26.202 28.044;Durban -29.839 31.007;Windhoek -22.559 17.083;Nairobi -1.283 36.817;Addis Abeba 9.025 38.747;Kampala .316 32.582;Dar es Salaam -6.823 39.27;Dubai 25.077 55.309;Doha 25.285 51.531;Muskat 23.584 58.408;Riyadh 24.688 46.722;Mumbai 19.073 72.883;Delhi 28.652 77.231;Chennai 13.088 80.278;Kolkata 22.563 88.363;Bangkok 13.754 100.501;Hanoi 21.025 105.841;Phnom Penh 11.562 104.916;Singapore 1.29 103.85;Kuala Lumpur 3.141 101.687;Jakarta -6.215 106.845
;Italia 42.8 12.8;Hellas 39.6 22;Spania 40.2 -3.6;Portugal 39.6 -8.1;Madagaskar -19.4 46.7;Sri Lanka 7.6 80.7;New Zealand -43.6 171.2;Japan 36.2 138.3;Sør-Korea 36.4 127.9;Filippinene 16.6 121.2;Indonesia -.6 113.5;Chile -30.5 -70.6;Argentina -34.5 -65;Peru -9.6 -75.3;Bolivia -16.7 -64.6;Colombia 3.9 -73.1;Egypt 26.6 29.8;Libya 27 17.6;Sudan 15.5 29.8;Saudi-Arabia 23.8 44.6;India 22.6 78.9;Pakistan 29.6 68.9;Kina 35.2 102.8;Iran 32.4 54.2;Australia -25.3 134.4;Papua Ny-Guinea -6.4 144;Canada 58 -105;USA 39.5 -98.5;Russland 62 96;Grønland 73 -41;Mongolia 46.8 103.1;Kasakhstan 48.2 67.2;Usbekistan 41.6 63.9;Nepal 28.3 83.9;Bhutan 27.4 90.4;Bangladesh 24 90.2;Thailand 15.6 101.1;Vietnam 13.8 108.3;Malaysia 4.2 102.2;Myanmar 21.2 96.4;Sør-Afrika -29.4 24.7;Namibia -22 17.2;Angola -12.3 17.6;Botswana -22.2 23.8;Etiopia 8.6 39.6;Kenya .5 37.8;Somalia 4.6 45.6;Marokko 31.9 -6.3;Algerie 28.2 2.6;Tunisia 34.1 9.6;Brasil -10.8 -53.1
;Mount Everest 27.988 86.925;K2 35.881 76.513;Kilimanjaro -3.076 37.353;Mount Kenya -.151 37.307;Elbrus 43.35 42.443;Mont Blanc 45.833 6.865;Zugspitze 47.421 10.986;Etna 37.751 14.994;Fuji 35.361 138.727;Denali 63.069 -151.006
;Nilen 20.6 30.35;Kongo -1.2 18.6;Niger 14.5 -4.2;Zambezi -16 32;Amazonas -3.3 -58.8;Orinoco 7.9 -64.5;Paraná -31.7 -60.6;São Francisco -10.5 -42.8;Mississippi 35.1 -90.1;Colorado 36.2 -112.5;Rio Grande 27.5 -99.5;Yukon 65 -155;Donau 44.7 22.4;Rhinen 50.36 7.6;Volga 53.2 49.5;Dnepr 49 33;Elben 52.1 11.6;Seinen 49.1 1.4;Ganges 25.6 85.1;Indus 27.7 68.8;Mekong 15.8 105.5;Brahmaputra 26.2 91.7
;Kreta 35.22 24.9;Kypros 35 33.2;Sicilia 37.55 14.2;Sardinia 40.1 9;Korsika 42.15 9.1;Mallorca 39.61 2.95;Tasmania -42 146.6;Borneo .9 114.3;Java -7.3 110;Påskeøya -27.115 -109.36;Galápagos -.6 -91.05;Hawaii 19.6 -155.5;Tahiti -17.65 -149.45;Kanariøyene 28.3 -16.55;Gran Canaria 27.96 -15.6;Madeira 32.75 -16.98;Svalbard 78.6 16.3;Island 64.9 -18.6;Novaja Zemlja 74.3 56.5;Azorene 37.78 -25.45;Zanzibar -6.13 39.36;Færøyene 62.15 -7
;Norge 61.2 9.2;Frankrike 46.6 2.4;Tyskland 51 10.2;Polen 52.1 19.3;Østerrike 47.4 14.4;Tsjekkia 49.8 15.4;Tyrkia 39 34.8;Bulgaria 42.7 25.2;Storbritannia 52.8 -1.5;Irland 53.2 -7.9;Romania 45.8 24.9;Ukraina 49.2 31.4;Hviterussland 53.6 28;Finland 63 26.3;Sverige 62 15.2;Estland 58.7 25.6;Mexico 23.9 -102.4;Guatemala 15.6 -90.3;Venezuela 7.2 -66.2;Cuba 22.3 -79.8;Haiti 19 -72.6;Jamaica 18.15 -77.3;Laos 19.2 102.4;Jemen 15.8 47.6;Oman 20.8 56.4;Uganda 1.3 32.4;Tanzania -6.4 34.8;Lima -12.043 -77.028;Quito -.23 -78.525;Bogotá 4.61 -74.082;Casablanca 33.588 -7.611;Tunis 36.819 10.166;Alger 36.732 3.087;Toronto 43.7 -79.416;Ottawa 45.4 -75.72;Vancouver 49.25 -123.12`;
export const STED = Object.fromEntries(STEDER.replace(/\n/g, '').split(';').map(s => { const m = s.match(/^(.+) (\S+) (\S+)$/); return [m[1], [+m[2], +m[3]]]; }));

// Riktig svar | tre feil | en morsom, sann setning
const les = (t, mer) => t.trim().split('\n').map(l => { const [r, a, b, c, fordi, ...x] = l.split('|'), e = {}; for (const q of x) { const [n, v] = q.split('='); e[n] = isNaN(v) ? v : +v; } return { valg: [r, a, b, c], fordi, ...mer, ...e }; });
const NORGE = les(`
Tromsø|Bodø|Alta|Kirkenes|Sola er borte fra slutten av november til midten av januar, så her er det lov å sove lenge.
Bergen|Stavanger|Florø|Ålesund|Byen mellom de sju fjell. Paraplyen er nesten et familiemedlem.
Trondheim|Kristiansund|Namsos|Røros|Nidarosdomen er bygget over graven til Olav den hellige.
Stavanger|Kristiansand|Bergen|Haugesund|Sardiner på boks gjorde byen rik, lenge før oljen kom.
Kristiansand|Arendal|Stavanger|Larvik|Kong Christian 4. grunnla byen i 1641 og oppkalte den beskjedent nok etter seg selv.
Bodø|Narvik|Tromsø|Mo i Rana|Like utenfor ligger Saltstraumen, en av verdens sterkeste tidevannsstrømmer.
Ålesund|Florø|Kristiansund|Bergen|Etter storbrannen i 1904 ble sentrum bygget opp igjen i jugendstil, med tårn og spir.
Hammerfest|Alta|Kirkenes|Tromsø|Byen fikk elektriske gatelys allerede i 1891. Det trengs når vinternatta varer i nesten to måneder.
Kirkenes|Hammerfest|Alta|Honningsvåg|Gateskiltene er på både norsk og russisk, for grensa er rett borti her.
Lillehammer|Røros|Kongsberg|Elverum?|Byvåpenet er en birkebeiner på ski, så OL i 1994 passet jo fint.
Røros|Hamar|Lillehammer|Trondheim|Kobberverket holdt det gående i 333 år, fra 1644 til 1977.
Oslo|Fredrikstad|Hamar|Skien|Byen het Christiania og Kristiania i 300 år. Skrivemåten ble de aldri helt enige om.
Fredrikstad|Oslo|Skien|Arendal|Gamlebyen er en av Nord-Europas best bevarte festningsbyer.
Arendal|Kristiansand|Larvik|Stavanger|Byen hadde så mange kanaler at den ble kalt Nordens Venezia.
Haugesund|Bergen|Stavanger|Florø|Silda bygde byen. Sånt kan man lukte seg fram til.
Molde|Florø|Trondheim|Namsos|Fra byen kan du telle 222 fjelltopper, hvis været og tålmodigheten holder.
Kristiansund|Ålesund|Namsos|Florø|Byen er bygget på øyer og klippfisk.
Narvik|Bodø|Alta|Mo i Rana|Toget herfra går til Sverige, men ikke til resten av Norge.
Alta|Tromsø|Kirkenes|Narvik|Helleristningene her er opptil 7000 år gamle. Elg og båt var populære motiver også da.
Mo i Rana|Bodø|Namsos|Narvik|Nasjonalbiblioteket gjemmer bøkene sine inne i fjellet her.
Florø|Ålesund|Bergen|Molde|Norges vestligste by feirer silda med et kjempelangt sildebord hver sommer.
Hamar|Kongsberg|Røros|Fredrikstad|OL-hallen Vikingskipet ser ut som en båt som har veltet.
Kongsberg|Hamar|Arendal|Lillehammer|Sølvet ble funnet i 1623. Sagnet gir en okse med gode horn mye av æren.
Namsos|Trondheim|Mo i Rana|Kristiansund|Åge Aleksandersen kommer herfra, og trønderrocken fulgte med på lasset.
Harstad|Bodø|Tromsø|Alta|Trondenes kirke er verdens nordligste steinkirke fra middelalderen.
Vardø|Hammerfest|Tromsø|Alta|Norges østligste by ligger lenger øst enn Istanbul.
Svolvær|Bodø|Tromsø|Mo i Rana|Fjellet Svolværgeita har to horn, og klatrere hopper fra det ene til det andre.
Honningsvåg|Alta|Kirkenes|Tromsø|Dette er byen turistene kjører gjennom på vei til Nordkapp.
Skien|Arendal|Fredrikstad|Hamar|Henrik Ibsen ble født her i 1828. Vildanden kom litt senere.
Halden|Arendal|Hamar|Skien|Svenskekongen Karl 12. ble skutt ved festningen her i 1718.
Drammen|Hamar|Skien|Lillehammer|Veien Spiralen går seks runder rundt seg selv inne i fjellet.
`.replace('Elverum?', 'Fredrikstad'), { q: 'Hvilken norsk by peker nåla på?', v: 7.4 });
const EUROPA = les(`
Paris|Brussel|Lyon|Bordeaux|Eiffeltårnet skulle egentlig rives etter 20 år.
London|Manchester|Dublin|Cardiff|Big Ben er egentlig navnet på klokka, ikke på tårnet.
Roma|Napoli|Milano|Firenze|Midt i byen ligger et helt land: Vatikanstaten.
Madrid|Barcelona|Sevilla|Valencia|Byvåpenet er en bjørn som forsyner seg av et jordbærtre.
Lisboa|Porto|Sevilla|Madrid|Vasco da Gama seilte herfra i 1497 for å finne sjøveien til India.
Berlin|Hamburg|München|Warszawa|En mur delte byen i to fra 1961 til 1989.
København|Stockholm|Hamburg|Göteborg|Den lille havfrue er bare 1,25 meter høy, så navnet stemmer.
Stockholm|Göteborg|Helsinki|Malmö|Byen er bygget på 14 øyer.
Helsinki|Åbo|Stockholm|St. Petersburg|En av kirkene er sprengt rett inn i fjellet.
Reykjavík|Akureyri|Tórshavn|Dublin|Navnet betyr røykbukta, men røyken var damp fra varme kilder.
Dublin|Belfast|Cork|Edinburgh|Det er mer enn 1000 år siden vikingene slo seg ned her og ble værende.
Edinburgh|Aberdeen|Manchester|Belfast|Skottlands nasjonaldyr er enhjørningen. Den er vanskelig å finne på kartet.
Amsterdam|Brussel|Hamburg|London|Slottet midt i byen står på 13 659 trepeler.
Brussel|Amsterdam|Paris|Luxembourg|Den tissende gutten Manneken Pis har over tusen kostymer.
Wien|Praha|Budapest|Zagreb|Dyrehagen her åpnet i 1752 og er verdens eldste som fortsatt er i drift.
Praha|Wien|Berlin|Kraków|Den astronomiske klokka på rådhuset er fra 1410.
Budapest|Wien|Beograd|Bratislava|Byene Buda, Óbuda og Pest slo seg sammen i 1873.
Warszawa|Kraków|Berlin|Vilnius|Gamlebyen ble bygget opp igjen etter krigen med hjelp fra gamle malerier.
Kraków|Warszawa|Praha|Budapest|Hver time spiller en trompeter fra kirketårnet og stopper midt i melodien.
Athen|Thessaloníki|Istanbul|Sofia|De første moderne olympiske leker ble holdt her i 1896.
Istanbul|Athen|Ankara|Sofia|Her kan du ta ferja fra Europa til Asia og være hjemme til middag.
Barcelona|Madrid|Valencia|Marseille|De begynte å bygge kirken Sagrada Família i 1882.
Milano|Roma|Venezia|Zürich|Domkirken har over 3000 statuer.
Venezia|Milano|Roma|Firenze|Over 400 broer, og ingen av dem er til biler inne i gamlebyen.
Napoli|Roma|Palermo|Bari|Rett ved ligger Vesuv, vulkanen som begravde Pompeii i år 79.
München|Zürich|Wien|Frankfurt|Oktoberfest begynner i september. Man kan jo ikke vente hele året.
Hamburg|Berlin|København|Amsterdam|Her spilte Beatles på klubb før resten av verden hadde hørt om dem.
Sevilla|Madrid|Lisboa|Valencia|Gatene er fulle av appelsintrær, men frukten er så sur at den blir marmelade.
Porto|Lisboa|Madrid|Sevilla|Byen har gitt navn til portvinen.
Zürich|München|Milano|Lyon|Hver vår brenner de en snømann på bål. Smeller hodet fort, blir det fin sommer.
Riga|Tallinn|Vilnius|Warszawa|Byen er berømt for hus i jugendstil. Mange av dem har ansikter på veggen som glor ned på deg.
Tallinn|Riga|Vilnius|St. Petersburg|Apoteket på rådhusplassen har solgt medisin siden 1400-tallet.
Vilnius|Riga|Warszawa|Tallinn|Bydelen Užupis erklærte seg som egen republikk på selveste 1. april.
Beograd|Sofia|Budapest|Zagreb|Navnet betyr den hvite byen.
Sofia|Beograd|București|Athen|Byen har fått navn etter en kirke, ikke etter ei jente i klassen.
București|Sofia|Beograd|Istanbul|Parlamentspalasset her er blant de tyngste bygningene i verden.
Zagreb|Beograd|Wien|Venezia|Her finnes et eget museum for kjærlighet som tok slutt.
Dubrovnik|Split|Tirana|Bari|Bymuren er nesten to kilometer lang, og du kan gå hele runden oppå den.
Marseille|Barcelona|Bordeaux|Milano|Frankrikes nasjonalsang heter Marseillaisen fordi soldater herfra sang den.
Göteborg|Stockholm|København|Oslo|Hollandske byggmestere var med og planla byen, derfor har den kanaler.
Valletta|Palermo|Nikosia|Athen|En av verdens minste hovedsteder, på under én kvadratkilometer.
Tórshavn|Reykjavík|Bergen|Aberdeen|Byen er oppkalt etter tordenguden Tor.
`, { v: 17 });
for (const r of EUROPA) { const hoved = !['Edinburgh', 'Kraków', 'Istanbul', 'Barcelona', 'Milano', 'Venezia', 'Napoli', 'München', 'Hamburg', 'Sevilla', 'Porto', 'Zürich', 'Dubrovnik', 'Marseille', 'Göteborg', 'Tórshavn'].includes(r.valg[0]); r.q = hoved ? 'Hvilken hovedstad i Europa er dette?' : 'Hvilken by i Europa peker nåla på?'; r.hoved = hoved; }
const VERDEN = [
  ...les(`
Tokyo|Osaka|Seoul|Sapporo|Byen het Edo fram til 1868.
Beijing|Shanghai|Seoul|Hongkong|Den forbudte by sto stengt for vanlige folk i nesten 500 år.
Sydney|Melbourne|Brisbane|Auckland|Operahuset med seilene er tegnet av dansken Jørn Utzon.
New York|Boston|Washington|Chicago|Frihetsgudinnen var en gave fra Frankrike.
Los Angeles|San Francisco|Las Vegas|Seattle|Navnet betyr englene.
San Francisco|Los Angeles|Seattle|Las Vegas|Broa Golden Gate er slett ikke gyllen, den er oransje.
Rio de Janeiro|São Paulo|Buenos Aires|Salvador|Navnet betyr januarelva. Det finnes ingen elv der, bare en bukt.
Buenos Aires|Santiago|São Paulo|Asunción|Tangoen ble til i havnestrøkene her.
Kairo|Khartoum|Tripoli|Bagdad|Pyramidene i Giza ligger så nær at du kan ta drosje.
Cape Town|Johannesburg|Durban|Windhoek|Taffelfjellet er flatt på toppen, og på strendene i nærheten bor det pingviner.
Nairobi|Addis Abeba|Kampala|Dar es Salaam|Byen har en nasjonalpark med løver rett utenfor sentrum.
Dubai|Doha|Muskat|Riyadh|Midt i ørkenen kan du gå på ski innendørs.
Mumbai|Delhi|Chennai|Kolkata|Byen het Bombay fram til 1995.
Bangkok|Hanoi|Phnom Penh|Singapore|Byens fulle navn på thai har 168 bokstaver. Heldigvis finnes det en kortversjon.
Singapore|Kuala Lumpur|Jakarta|Bangkok|Navnet betyr løvebyen, men det har neppe bodd løver der.
Havanna|Miami|Kingston|Mexico by|Gatene er kjent for gamle amerikanske biler fra 1950-årene.
Mexico by|Guadalajara|Havanna|Guatemala by|Byen er bygget på en gammel innsjø og synker litt hvert år.
Chicago|Boston|Toronto|Washington|I 1900 snudde byen elva si, så den renner motsatt vei.
Seoul|Beijing|Tokyo|Osaka|Bare fem mil unna ligger grensa til Nord-Korea.
Shanghai|Hongkong|Beijing|Seoul|Et svevetog tar deg de tre milene fra flyplassen på rundt åtte minutter.
Lima|Quito|Bogotá|Santiago|Byen ligger ved havet i en ørken, og det regner nesten aldri.
Casablanca|Alger|Tunis|Kairo|Navnet betyr det hvite huset, men landet har en annen hovedstad.
Toronto|Ottawa|Chicago|Vancouver|CN Tower var verdens høyeste tårn i over 30 år.
Hanoi|Bangkok|Phnom Penh|Hongkong|Navnet betyr omtrent innenfor elva.
Miami|Havanna|New York|Las Vegas|Like utenfor byen kan du møte både alligatorer og krokodiller.
`, { q: 'Hvilken by i verden peker nåla på?', v: 34 }),
  ...les(`
Italia|Hellas|Spania|Portugal|Støvelen som sparker til Sicilia.|iso=ITA|v=20
Madagaskar|Sri Lanka|Filippinene|New Zealand|Lemurene lever vilt bare her og på noen småøyer like ved.|iso=MDG|v=30
Japan|Sør-Korea|Filippinene|Indonesia|Om vinteren koser snøapene seg i varme kilder.|iso=JPN|v=34
Chile|Argentina|Peru|Bolivia|Over 4000 kilometer langt, men i snitt under 200 kilometer bredt.|iso=CHL|v=62
Egypt|Libya|Sudan|Saudi-Arabia|Kattene ble tilbedt her i oldtiden, og det har de aldri glemt.|iso=EGY|v=30
India|Pakistan|Kina|Iran|Sjakken kommer trolig herfra.|iso=IND|v=46
Australia|New Zealand|Indonesia|Papua Ny-Guinea|Her bor vombaten, som bæsjer i terninger.|iso=AUS|v=58
Canada|USA|Russland|Grønland|Hovedstaden er verken Toronto eller Montréal, men Ottawa.|iso=CAN|v=66
Mongolia|Kasakhstan|Kina|Nepal|Mange bor fortsatt i runde telt som kan pakkes sammen og flyttes.|iso=MNG|v=38
Thailand|Vietnam|Malaysia|Myanmar|Naboene ble europeiske kolonier, men det ble aldri dette landet.|iso=THA|v=30
Sør-Afrika|Namibia|Angola|Botswana|Landet har tre hovedsteder. Den ene var visst ikke nok.|iso=ZAF|v=34
Etiopia|Kenya|Sudan|Somalia|Kalenderen her har 13 måneder.|iso=ETH|v=32
Peru|Bolivia|Colombia|Chile|Her finnes det tusenvis av slags poteter.|iso=PER|v=38
Kasakhstan|Mongolia|Usbekistan|Iran|Eplet stammer fra fjellene her.|iso=KAZ|v=44
Nepal|Bhutan|Bangladesh|Pakistan|Verdens eneste nasjonalflagg som ikke er firkantet.|iso=NPL|v=20
Marokko|Algerie|Tunisia|Egypt|Bare 14 kilometer sjø skiller landet fra Spania.|iso=MAR|v=28
Brasil|Argentina|Colombia|Peru|Her snakker de portugisisk, mens de fleste naboene snakker spansk.|iso=BRA|v=60
Tyskland|Polen|Frankrike|Tsjekkia|Landet har hele ni naboland.|iso=DEU|v=20
Spania|Frankrike|Italia|Marokko|Nasjonalsangen har ingen tekst, så alle nynner.|iso=ESP|v=20
Polen|Tyskland|Ukraina|Tsjekkia|Nasjonalsangen begynner med at landet ennå ikke er gått tapt.|iso=POL|v=18
Hellas|Tyrkia|Bulgaria|Italia|Flere tusen øyer hører til landet, men folk bor bare på litt over 200 av dem.|iso=GRC|v=18
Tyrkia|Hellas|Iran|Bulgaria|Her ligger ruinene av Troja, byen med trehesten.|iso=TUR|v=26
Storbritannia|Irland|Frankrike|Island|Bare dette landet slipper å skrive navnet sitt på frimerkene.|iso=GBR|v=20
Irland|Storbritannia|Island|Portugal|Halloween stammer trolig fra en gammel keltisk fest her.|iso=IRL|v=16
Ukraina|Polen|Romania|Hviterussland|Det største av landene som ligger helt og holdent i Europa.|iso=UKR|v=24
Finland|Sverige|Estland|Norge|Her finnes det rundt 188 000 innsjøer.|iso=FIN|v=22
Argentina|Chile|Brasil|Bolivia|Navnet kommer av det latinske ordet for sølv.|iso=ARG|v=60
Mexico|Guatemala|Colombia|Spania|Ordet avokado kommer fra aztekernes språk.|iso=MEX|v=40
Cuba|Jamaica|Haiti|Madagaskar|Øya ligner på en krokodille, sier de som bor der.|iso=CUB|v=22
Indonesia|Filippinene|Malaysia|Papua Ny-Guinea|Her bor komodovaranen, verdens største øgle.|iso=IDN|v=54
Saudi-Arabia|Iran|Egypt|Oman|Landet har navn etter kongefamilien.|iso=SAU|v=36
Kenya|Uganda|Tanzania|Somalia|Navnet kommer fra et fjell med is på toppen.|iso=KEN|v=26
Vietnam|Thailand|Laos|Filippinene|Landet er langt og smalt og formet som en S.|iso=VNM|v=30
`, { q: 'Hvilket land lyser på kartet?' }),
  ...les(`
Mount Everest|K2|Kilimanjaro|Elbrus|Toppen ligger 8849 meter over havet. Vaffelkiosk er det ikke.|v=30
Kilimanjaro|Mount Everest|Mount Kenya|Elbrus|Her er det isbre på toppen, enda ekvator er like ved.|v=30
Mont Blanc|Zugspitze|Etna|Elbrus|Navnet betyr rett og slett det hvite fjellet.|v=15
Fuji|K2|Denali|Mount Everest|Fjellet er en vulkan som sist hadde utbrudd i 1707.|v=24
`, { q: 'Hvilket fjell står nåla på?' }),
  ...les(`
Nilen|Kongo|Niger|Zambezi|Elva renner nordover, så på kartet ser det ut som den går oppover.|elv=nilen|v=44
Amazonas|Orinoco|Paraná|São Francisco|Rosa delfiner svømmer i elva.|elv=amazonas|v=46
Mississippi|Colorado|Rio Grande|Yukon|Tom Sawyer og Huckleberry Finn lekte ved denne elva.|elv=mississippi|v=34
Donau|Rhinen|Volga|Dnepr|Elva renner gjennom fire hovedsteder: Wien, Bratislava, Budapest og Beograd.|elv=donau|v=20
Rhinen|Donau|Elben|Seinen|Sagnet sier at Lorelei lokket skippere på grunn her med vakker sang.|elv=rhinen|v=13
Ganges|Indus|Mekong|Brahmaputra|Elva er hellig for hinduer, og i den lever det delfiner som nesten ikke ser.|elv=ganges|v=28
`, { q: 'Hvilken elv lyser på kartet?' }),
  ...les(`
Kreta|Kypros|Sicilia|Sardinia|Etter sagnet bodde uhyret Minotauros i en labyrint her.|v=17
Sicilia|Sardinia|Korsika|Kreta|Etna er Europas mest aktive vulkan, og den brummer støtt.|v=17
Mallorca|Korsika|Sardinia|Kreta|Her finnes dragehuler med en stor innsjø under jorda.|v=15
Sri Lanka|Madagaskar|Borneo|Taiwan?|Øya het Ceylon før, og det navnet står fortsatt på mange tepakker.|v=28
Tasmania|Java|Borneo|Madagaskar|Den tasmanske djevelen finnes på ordentlig. Den er på størrelse med en liten hund.|v=30
Påskeøya|Hawaii|Galápagos|Tahiti|Her finnes mer enn 900 steinfigurer, og ikke én av dem smiler.|v=44
Galápagos|Påskeøya|Hawaii|Azorene|Kjempeskilpaddene her kan bli over hundre år gamle.|v=26
Gran Canaria|Madeira|Azorene|Mallorca|Kanariøyene er trolig oppkalt etter hunder. Fuglen fikk navnet etterpå.|v=17
Svalbard|Island|Novaja Zemlja|Grønland|Hit er det forbudt å ta med katt. Isbjørnene har ikke klaget.|v=20
Madeira|Azorene|Mallorca|Kypros|Cristiano Ronaldo kommer herfra, og flyplassen er oppkalt etter ham.|v=17
Hawaii|Tahiti|Galápagos|Påskeøya|Alfabetet på det lokale språket har bare 13 bokstaver.|v=30
`.replace('Taiwan?', 'Java'), { q: 'Hvilken øy eller øygruppe peker nåla på?' }),
];
export const BANK = [...NORGE, ...EUROPA, ...VERDEN], DEL = [[0, NORGE.length], [NORGE.length, EUROPA.length], [NORGE.length + EUROPA.length, VERDEN.length]];

// «Sett nåla!»: navn | bredde | lengde | område (N, E eller V) | hint halvveis | setning i fasiten
export const NAAL = `
Nordkapp|71.149|25.784|N|Så langt nord at du nesten faller av kartet|Nabotangen Knivskjellodden stikker faktisk litt lenger nord.
Lindesnes|58.005|7.043|N|Så langt sør du kommer på fastlandet i Norge|Her ble Norges første fyr tent i 1656.
Galdhøpiggen|61.6365|8.3125|N|Midt i Jotunheimen|Norges høyeste fjell er 2469 meter. Vaffelen på toppen smaker deretter.
Trolltunga|60.124|6.74|N|Innerst i Hardanger, ved Odda|Fjelltunga henger 700 meter over vannet.
Preikestolen|58.98|6.194|N|Ved Lysefjorden i Rogaland|Det er 604 meter rett ned til fjorden, så se på utsikten, ikke på skoa.
Geiranger|62.101|7.206|N|Fjorden ligger på Sunnmøre|Fossen De syv søstre faller ned i fjorden her, rett overfor Friaren.
Røros|62.575|11.384|N|En gammel gruveby nær svenskegrensa|Kobberverket holdt det gående i 333 år.
Voss|60.629|6.415|N|Mellom Bergen og Hardangervidda|Her er smalahove festmat. Det er et sauehode, og det ser på deg.
Rjukan|59.879|8.594|N|I en trang dal i Telemark|Store speil på fjellet kaster vintersola ned på torget.
Kautokeino|69.012|23.041|N|Inne på Finnmarksvidda|Reinen er i flertall her, og påska er årets store fest.
Finse|60.602|7.504|N|På Bergensbanen, høyt til fjells|Norges høyeste togstasjon ligger 1222 meter over havet.
Saltstraumen|67.22|14.645|N|Like ved Bodø|Strømmen snur omtrent hver sjette time og lager store virvler i vannet.
Reine i Lofoten|67.947|13.093|N|Langt ute i Lofoten|De røde rorbuene ble bygget for tilreisende fiskere.
Drøbak|59.662|10.63|N|Ved Oslofjorden|Her har julenissen eget hus og eget poststempel.
Eidsvoll|60.3|11.17|N|Rett sør for Mjøsa|Grunnloven ble skrevet her i 1814. Så ble det fest.
Stiklestad|63.796|11.56|N|I Trøndelag, innerst i fjorden|Olav den hellige falt i slaget her i 1030.
Kragerø|58.875|9.383|N|På kysten av Telemark|Edvard Munch kalte byen perlen blant kystbyene.
Rovaniemi i Finland|66.499|25.689|E|Ved polarsirkelen|Finnene sier at julenissen bor her. I Drøbak er de uenige.
Det skjeve tårnet i Pisa|43.723|10.3966|E|I Toscana i Italia|Tårnet begynte å helle før de var ferdige med å bygge det.
Eiffeltårnet|48.8584|2.2945|E|Hovedstaden i Frankrike|Tårnet ble bygget til verdensutstillingen i 1889, og mange kunstnere syntes det var stygt.
Colosseum|41.8902|12.4922|E|Hovedstaden i Italia|Her var det plass til over 50 000 tilskuere for nesten 2000 år siden.
Akropolis|37.9715|23.7267|E|Hovedstaden i Hellas|Tempelet Parthenon er nesten 2500 år gammelt.
Loch Ness|57.3|-4.45|E|Nord i Skottland|Mange har lett. Ingen har funnet noe uhyre.
Gibraltar|36.14|-5.353|E|Helt sør i Spania, men ikke spansk|Dette er det eneste stedet i Europa med ville aper.
Stonehenge|51.1789|-1.8262|E|Sør i England|Noen av steinene ble fraktet hit fra Wales for over 4000 år siden.
Geysir|64.3104|-20.3024|E|Sørvest på Island|Alle verdens geysirer er oppkalt etter denne ene.
Brandenburger Tor|52.5163|13.3777|E|Hovedstaden i Tyskland|I nesten 30 år sto porten innestengt ved Berlinmuren.
Den lille havfrue|55.688|12.606|E|Hovedstaden i Danmark|Hun har mistet hodet to ganger. Heldigvis ble det ordnet.
Vesuv|40.821|14.426|E|Rett ved Napoli|Utbruddet i år 79 begravde byen Pompeii i aske.
Betlehem|31.705|35.204|V|Øst for Middelhavet|I juleevangeliet var det fullt på herberget her.
Pyramidene i Giza|29.979|31.134|V|Ved hovedstaden i Egypt|Keopspyramiden var verdens høyeste byggverk i mer enn 3700 år.
Frihetsgudinnen|40.703|-74.055|V|Ved havna i New York|Hun er av kobber, og var brun før hun ble grønn.
Operahuset i Sydney|-33.8568|151.2153|V|Sørøst i Australia|Det tok 14 år å bygge, ti år mer enn planlagt.
Machu Picchu|-13.163|-72.545|V|I Andesfjellene i Peru|Inkaene bygde byen uten hjul og uten jernverktøy.
Taj Mahal|27.1751|78.0421|V|Nord i India|Sjah Jahan bygde det som gravsted for kona si.
Kapp det gode håp|-34.34|18.473|V|Nesten nederst i Afrika|Det er faktisk ikke Afrikas sørligste punkt. Det ligger lenger øst.
Grand Canyon|36.1|-112.1|V|I delstaten Arizona i USA|Kløfta er opptil 1,8 kilometer dyp.
Victoriafallene|-17.9243|25.8572|V|På grensa mellom Zambia og Zimbabwe|Det lokale navnet betyr røyken som tordner.
Kristusstatuen i Rio|-22.9519|-43.2105|V|I Brasil, ved havet|Statuen er 30 meter høy og har armspenn på 28 meter.
Uluru|-25.3444|131.0369|V|Midt i Australia|Den røde steinen er 348 meter høy, og mesteparten er under bakken.
Niagarafallene|43.0799|-79.0747|V|På grensa mellom USA og Canada|En vinter i 1848 stoppet vannet helt, fordi is sperret elva.
`.trim().split('\n').map(l => { const [navn, b, l_, o, hint, fordi] = l.split('|'); return { navn, sted: [+b, +l_], o, hint, fordi }; });
// Steder der kartet må tegnes ekstra nøye, så nåla treffer land (brukes av lagdata.mjs)
export const FINE = [...NORGE.map(r => STED[r.valg[0]]), ...VERDEN.flatMap(r => r.iso || r.elv ? [] : [STED[r.valg[0]]]), ...EUROPA.map(r => STED[r.valg[0]]), ...NAAL.map(n => n.sted), ...['Hawaii', 'Tahiti', 'Azorene', 'Zanzibar', 'Færøyene', 'Kypros', 'Korsika'].map(n => STED[n])];
// Fotografiene i bilder/. Minus foran nummeret: bildet gjør spørsmålet for lett, så det vises bare i fasiten. Uten minus kommer det også som hint halvveis.
export const FOTO = {
  Bergen: -5, Trondheim: 6, Tromsø: -7, Ålesund: 8, Svolvær: 9, Athen: -10, Budapest: 12, Roma: -13, Dubrovnik: 14, Edinburgh: 15, Istanbul: 16, London: -18, Paris: -19, Praha: 20, Venezia: -22,
  Påskeøya: -23, 'Mount Everest': 27, Fuji: 28, Kilimanjaro: 29, 'New York': -30, 'San Francisco': 32, 'Cape Town': 34,
  Trolltunga: 1, Preikestolen: 2, Geiranger: 3, 'Reine i Lofoten': 4, Akropolis: 11, Colosseum: 13, 'Det skjeve tårnet i Pisa': 17, Eiffeltårnet: 19, Stonehenge: 21, 'Pyramidene i Giza': 24, 'Machu Picchu': 26, 'Taj Mahal': 33, 'Grand Canyon': 25, Victoriafallene: 35, Niagarafallene: 31,
};
