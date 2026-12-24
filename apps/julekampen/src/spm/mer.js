// Påfyll til bankene i innhold.js. Ett spørsmål per linje, feltene skilt med |. Alt er faktasjekket før det kom inn her.
const les = t => t.trim().split('\n').filter(Boolean).map(l => l.split('|'));

// påstand | s (sant) eller t (tull) | forklaring
export const SANT = les(``).map(([p, s, f]) => [p, s === 's', f]);

// spørsmål | svar | enhet (tom for årstall)
export const NAERMEST = les(``).map(([q, n, e]) => [q, +n, e]);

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
`);

// setning med ____ | sannheten | svar som er for nær ; | husets bløffer ;
export const BLOFF = les(``).map(([t, s, n, h]) => [t, s, n.split(';').filter(Boolean), h.split(';').filter(Boolean)]);

// spørsmål | riktig | feil | feil | feil | forklaring
export const FINALE = les(``);
