// Historiene. Alt i hakeparentes er en luke for et adjektiv: [foran|form|bak], der formen er m, f, n, b eller p (se boy.js).
// Et tall til slutt, som i [den|b|elgen|3], henter fram igjen ordet fra luke nummer 3. {A}, {B} og {C} er spillere.
// Ingen navn får han eller hun, og ingen får genitivs-s, for navnet kan ende på s.
// ~…~ er replikker fra en spiller som snøvler. De bølger på skjermen, og leseren skal snøvle dem.
// Bak teksten står det figurene gjør på siden, og så det rare som reiser seg i midten hvis det er noe annet enn ting. sett er kulissene rundt.
export const HISTORIER = [
  { navn: 'Julemiddagen', sett: 'stue', ting: 'ribbe', s: [
    ['Det var [en|m|julaften] hos {A}. Hele huset luktet av [|m|ribbe], og alle hadde pyntet seg.', 'A:vink'],
    ['{B} kom i [|p|ullsokker] og hadde med [en|m|gave] som tikket.', 'A:klapp B:baer'],
    ['Midt i maten slapp {C} ut [en|m|lyd]. Lysene på treet sluknet.', 'A:skrem B:skrem C:dukk'],
    ['~«De’ var huuunden!»~ snøvlet {C} og pekte på [den|b|skapningen] under bordet.', 'C:snovle A:tenk'],
    ['~«Shå raaart»~, snøvlet {A} med [|m|stemme]. ~«Vi har jo … hikk! … ikke hund.»~', 'A:snovle B:skrem C:skrem'],
    ['Under bordet satt Nissen med [|m|saus] i skjegget. «Ha [en|m|jul]», hvisket han. «Og åpne et vindu.»', 'A:ler B:ler C:ler'],
  ] },
  { navn: 'Hytteturen', sett: 'hytte', ting: 'elg', s: [
    ['{A} hadde leid hytte på fjellet. [«|m|og sjarmerende»], sto det i annonsen.', 'A:vink', ''],
    ['Det fantes verken strøm eller vann, bare [en|m|utedo] og [en|m|elg] som så ut til å bo der.', 'A:tenk B:skrem', ''],
    ['Midt på natta måtte {B} ut. Det var mørkt, det var kaldt, og [magen var|m|].', 'B:sniker', ''],
    ['«Opptatt!» ropte [en|m|stemme] inne fra doen. [Det luktet|n|].', 'B:skrem', ''],
    ['{B} løp inn i [|p|tøfler] og vekket {C}. ~«Fem minutter tiiil»~, snøvlet {C}, men kom med [ei|f|lommelykt] og ei steikepanne.', 'B:peker C:snovle', ''],
    ['De rev opp døra. Der satt [den|b|elgen|3] med avisa. [«Folk har blitt så|p|»], sukket den og bladde om.', 'A:skrem B:skrem C:skrem'],
  ] },
  { navn: 'Stevnemøtet', sett: 'stue', ting: 'snomann', s: [
    ['{A} skulle på stevnemøte og hadde tatt på [sine mest|p|underbukser]. Det var {B} som hadde ordnet alt.', 'A:dans B:klapp', ''],
    ['På kafeen ventet [en|m|snømann] med flosshatt, gulrotnese og [et|n|smil].', 'A:vink'],
    ['«Du har [|p|øyne]», hvisket snømannen. «De minner meg om [en|m|torsk].»', 'A:jubel'],
    ['[{A} ble så|m|] at hele rommet ble varmt. Snømannen begynte å dryppe på [den|b|bløtkaka].', 'A:dans B:skrem'],
    ['~«Shkal jeg åpne et … hikk! … vindu?»~ snøvlet kelneren {C} med [|m|stemme]. Men da var det for sent.', 'C:snovle A:skrem'],
    ['Igjen på stolen lå en flosshatt og en gulrot. [«De|p|shmelter alltid førsht»], snøvlet {A} og spiste gulrota.', 'A:snovle B:trist C:trist', 'dam'],
  ] },
  { navn: 'Bryllupet', sett: 'kirke', ting: 'ribbe', s: [
    ['{A} elsket julemat så høyt at det bare var én ting å gjøre: å gifte seg med [ei|f|ribbe].', 'A:dans'],
    ['Kirka var pyntet med [|p|blomster], og bruden lå på [et|n|fat] med persille i håret.', 'A:jubel'],
    ['Presten {B} hadde på seg [en|m|kjole] og spurte med [|m|røst] om noen hadde noe imot dette.', 'B:prat A:ro'],
    ['På første benk satt {C} med kniv, gaffel og [et|n|blikk]. ~«Neida»~, snøvlet {C}. ~«Men er det meeer shennep?»~', 'C:snovle B:tenk'],
    ['Da {A} skulle kysse bruden, var det bare [et|n|bein] igjen. Fra første benk hørtes [en|m|rap].', 'A:skrem B:skrem C:dukk'],
    ['Nå er {A} forlovet med [en|m|gulrot]. {C} er ikke invitert.', 'A:jubel B:klapp C:trist', 'gulrot'],
  ] },
  { navn: 'Streiken på nisseverkstedet', sett: 'stue', ting: 'gaver', s: [
    ['To dager før jul gikk nissene ut i streik. De var lei av [|m|grøt], [|p|luer] og [en|m|sjef] som aldri lo.', 'A:tenk'],
    ['Nissen ringte {A}. ~«Jeg kommer på shekundet»~, snøvlet {A} og kom med [en|m|verktøykasse] og absolutt ingen peiling.', 'A:snovle'],
    ['{B} fikk ansvar for dukkene og skrudde hodene på feil vei. [Dukkene ble så|p|] at katten flyttet ut.', 'B:skrem A:skrem'],
    ['{C} pakket alt i [|n|papir] og skrev [«Til den|b|tanta»] på hver eneste lapp.', 'C:baer A:klapp'],
    ['På julaften fikk [ei|f|tante|7] i Bodø sju millioner pakker og [en|m|postmann] med vond rygg.', 'A:dukk B:dukk C:dukk'],
    ['«Endelig», sa tanta. [«Jeg har vært så|m|i år.»]', 'A:jubel B:jubel C:jubel'],
  ] },
  { navn: 'Julespillet', sett: 'scene', ting: 'sau', s: [
    ['Det var julespill på skolen, og {A} skulle spille [en|m|sau]. [Kostymet var|n|].', 'A:trist'],
    ['{B} var vismann og kom fra Østen med gull, [|m|røkelse] og [en|m|brunost].', 'B:baer'],
    ['{C} var stjernen over stallen og hang fra taket i [et|n|par bukseseler].', 'C:vink A:peker'],
    ['Så røk bukseselene. {C} landet i krybba med [et|n|brak], og [den|b|rektoren] begynte å gråte.', 'C:dukk A:skrem B:skrem'],
    ['Det ble helt stille. Da reiste sauen seg på to bein og snøvlet med [|m|stemme]: ~«Bæææ … hikk!»~', 'A:snovle'],
    ['Folk klappet i en time. Avisa kalte det [årets mest|b|forestilling], og sauen har fått egen sjåfør.', 'A:jubel B:klapp C:klapp'],
  ] },
  { navn: 'Handleturen til Sverige', sett: 'vei', ting: 'bil', s: [
    ['{A} skulle bare en rask tur til Sverige etter [|n|bacon] og fylte bilen med [|p|slektninger].', 'A:vink'],
    ['{B} satt klemt i baksetet med [et|n|hjørneskap] på fanget og hadde spist [fire|p|egg].', 'B:trist A:ro'],
    ['Ved grensa sto [en|m|toller] med [|p|hansker] og ba dem åpne bagasjerommet.', 'A:skrem B:skrem'],
    ['Der lå {C} under [et|n|teppe] med tretti kilo smågodt. ~«Jeg kan forklaaare»~, snøvlet {C}.', 'C:snovle A:tenk'],
    ['Akkurat da begynte eggene å virke. Det kom [en|m|fis] fra baksetet, og [tolleren ble helt|m|] i ansiktet.', 'B:dukk A:skrem C:skrem'],
    ['«Kjør!» gispet tolleren. «Bare kjør!» I dag har familien sin egen fil ved grensa.', 'A:jubel B:jubel C:jubel'],
  ] },
  { navn: 'Badekøen', sett: 'stue', ting: 'badekar', s: [
    ['Julemorgen sto alle i kø utenfor badet. Først sto {A} i [en|m|morgenkåpe] og med [et|n|håndkle] på hodet.', 'A:ro B:ro C:ro', 'dor'],
    ['Døra hadde vært låst i to timer. Innenfra hørtes [|m|sang] og [en|m|plaskelyd].', 'A:tenk B:tenk', 'dor'],
    ['~«Jeg måååå!»~ snøvlet {B} og hoppet på ett bein. [«Det begynner å bli|n|!»]', 'B:snovle C:skrem', 'dor'],
    ['{C} foreslo å bruke [den|b|blomstervasen] til bestemor, men [den var allerede|m|].', 'C:peker B:dans', 'dor'],
    ['Til slutt sparket {A} inn døra. I badekaret lå Nissen med [|p|tær] og [en|m|badeand].', 'A:sint B:skrem C:skrem'],
    ['[«Kom uti,|p|venner!»] ropte Nissen. «Det er plass til alle, og boblene lager jeg selv.»', 'A:jubel B:jubel C:jubel'],
  ] },
  { navn: 'Talentkonkurransen', sett: 'scene', ting: 'fisk', s: [
    ['Det var finale i talentkonkurransen, og dommeren {A} satt klar med [en|m|penn] og [|m|mine].', 'A:tenk'],
    ['Først kom {B}, som hadde lært [en|m|gullfisk] å spille trekkspill. [Det låt|n|].', 'B:vink A:skrem'],
    ['~«Neshte!»~ snøvlet {A}. Så kom {C} i [en|m|trikot] og skulle sage [en|m|onkel] i to.', 'A:snovle C:jubel'],
    ['Midt i onkelen satte saga seg fast. [«Dette er helt|n|!»] ropte han fra begge ender.', 'C:skrem A:skrem'],
    ['Folk kastet [|p|tomater]. Gullfisken la fra seg trekkspillet og limte onkelen sammen med [|n|lim].', 'B:jubel C:dukk'],
    ['Gullfisken vant en tur til Syden. På postkortet sto det: «Hilsen [den|b|vinneren]. Dere var også med.»', 'A:klapp B:trist C:trist'],
  ] },
  { navn: 'Månelandingen', sett: 'rom', ting: 'rakett', s: [
    ['{A} ble første nordmann på månen. [Romdrakta var|m|], og i matpakka lå det [|m|brunost].', 'A:vink', ''],
    ['Nede på jorda satt {B} i [et|n|kontrollrom] og trykket på [den|b|knappen] ingen skulle røre.', 'B:peker A:ro', ''],
    ['Dermed landet raketten midt i blomsterbedet til [et|n|romvesen] med [|p|følehorn].', 'A:skrem', 'romvesen'],
    ['«Unnskyld», sa romvesenet, [«men du står på min|b|bestemor.»]', 'A:dukk B:skrem', 'romvesen'],
    ['[{A} beklaget|n|]. ~«Unnshkyld, frue»~, snøvlet {A} og ga bestemora kaffe, plaster og [en|m|klem].', 'A:snovle', 'romvesen'],
    ['{C} skulle hente {A} hjem, men fant ikke nøklene. Så nå er det jul på månen, på fanget til [den|b|bestemora|7].', 'C:tenk A:sitt B:vink', 'romvesen'],
  ] },
  { navn: 'Jobbintervjuet hos Nissen', sett: 'stue', ting: 'pipe', s: [
    ['{A} hadde søkt jobb som nisse og møtte opp i [en|m|dress] og med [et|n|slips] av marsipan.', 'A:vink', ''],
    ['«Hva er din beste side?» spurte Nissen. ~«Bakshiden»~, snøvlet {A}. [«Den er|m|.»]', 'A:snovle', ''],
    ['{B} var med som referanse og snøvlet: ~«{A} har~ [|p|fingre] ~og shover neshten aldri på jobb.»~', 'B:snovle A:jubel', ''],
    ['Så kom prøven: ned gjennom [ei|f|pipe] uten en lyd. {A} ble sittende fast i [en|m|stilling].', 'A:skrem B:peker'],
    ['Da fyrte {C} opp i peisen, og {A} fór til værs som [en|m|rakett] med [en|m|hale] av røyk.', 'C:dukk A:jubel B:skrem'],
    ['«Du er ansatt», sa Nissen. «Ikke som nisse. Som [|n|fyrverkeri].»', 'A:jubel B:klapp C:klapp'],
  ] },
  { navn: 'Det nye kjæledyret', sett: 'stue', ting: 'blekksprut', s: [
    ['{A} ønsket seg hund til jul. I esken lå [en|m|blekksprut] med [|p|øyne] og rød sløyfe.', 'A:skrem'],
    ['[«Den er|m|, men den er shnill»], snøvlet {B}, som hadde kjøpt den av [en|m|mann] på ferga.', 'B:snovle A:tenk'],
    ['Første kvelden forsvant [den|b|genseren] til bestemor, tre puter og [en|m|lampe].', 'A:skrem B:dukk'],
    ['{C} prøvde å lære den å gi labb. Den ga alle åtte, og {C} ble til [en|m|knute].', 'C:skrem A:ler'],
    ['Så, en mørk natt, kom det en tyv inn vinduet med [en|m|sekk] og [|p|hensikter].', 'A:sover B:sover C:sover'],
    ['Om morgenen lå tyven ferdig innpakket under treet. Siden har ingen i familien ønsket seg hund.', 'A:jubel B:jubel C:klapp'],
  ] },
  { navn: 'Korøvelsen', sett: 'kirke', ting: 'note', s: [
    ['Koret øvde til julekonserten. Dirigenten {A} løftet [en|m|pinne] og ba om [|m|stillhet].', 'A:peker'],
    ['[Sopranene var|p|], [bassene var|p|], og {B} hadde spist en hel pose svisker.', 'B:sitt A:tenk'],
    ['Midt i det aller stilleste partiet begynte sviskene å virke. Det kom [en|m|tone], [lang og|m|].', 'B:dukk A:skrem C:skrem'],
    ['{A} snudde seg med [|p|øyne]. ~«Hvem tok den tooonen?»~ snøvlet {A}. [Alle så|n|i gulvet], men {C} pekte på {B}.', 'A:snovle C:peker B:dukk'],
    ['[«Den var|m|»], hvisket {A}. ~«Kan du gjøre det en gang til på shøndag?»~', 'A:snovle B:jubel'],
    ['På søndag var kirka full, og hele salen gråt. De bakerste gråt av glede. De forreste hadde [andre, mer|p|grunner].', 'B:jubel A:jubel C:dukk'],
  ] },
  { navn: 'Polferden til fryseren', sett: 'hytte', ting: 'fryser', s: [
    ['Det var tomt for is. {A} tok på seg [|p|votter], snøvlet ~«farvel, kjæære familie»~ og la ut på ferden ned i kjelleren.', 'A:snovle B:trist C:trist', ''],
    ['{B} bar niste for tre uker, mest [|m|leverpostei]. {C} bar [en|m|hamster] som skulle varsle om skred.', 'B:baer C:baer', ''],
    ['Nederst i trappa sto fryseren. [Den var|m|], og ingen hadde åpnet den siden 1987.', 'A:skrem B:peker C:skrem'],
    ['De gravde seg forbi [|p|fiskepinner], en halv elg og [ei|f|bursdagskake] til oldemor.', 'A:dra B:dra C:dra'],
    ['Helt på bunnen fant de [en|m|mann] med ski på beina. «Hei», sa han. «Jeg skulle bare ned og hente is.»', 'A:skrem B:skrem C:skrem', 'skimann'],
    ['Det var [den|b|onkelen] alle trodde bodde i Spania. [Isen smakte forresten|n|].', 'A:klapp B:klapp C:jubel', 'skimann'],
  ] },
  { navn: 'Dugnaden', sett: 'vei', ting: 'troll', s: [
    ['Det var dugnad i borettslaget, og styreleder {A} hadde lovet [|p|vafler] til alle som møtte opp.', 'A:prat', ''],
    ['{B} fikk [en|m|rive] og ansvaret for [den|b|busken] bak garasjen.', 'B:baer A:peker', 'busk'],
    ['Da knurret busken. [Den var|m|], og den hadde tenner.', 'B:skrem A:skrem', 'busk'],
    ['~«Dette shtår ikke i ved… vedtektene»~, snøvlet {C} med [|m|stemme] og gjemte seg i [en|m|søppeldunk].', 'C:snovle B:skrem', 'busk'],
    ['Ut av busken krøp [et|n|troll] med [|p|knær]. «Er det her det er vafler?» spurte det.', 'A:skrem B:dukk C:dukk'],
    ['Trollet spiste nitti vafler og ble valgt til [ny,|m|styreleder]. Siden har ingen parkert feil.', 'A:klapp B:klapp C:klapp'],
  ] },
  { navn: 'Den tette doen på Nordpolen', sett: 'hytte', ting: 'do', s: [
    ['På Nordpolen finnes det bare én do, og på julaften gikk den tett. [Det var|n|], og det steg.', 'A:tenk'],
    ['Nissen ringte rørlegger {A}, som kom i [en|m|kjeledress] og med [en|m|sugekopp].', 'A:vink'],
    ['~«Her har noen … hikk! … vært»~, snøvlet {A} og dro opp [ei|f|nisselue], to trompeter og [et|n|gebiss].', 'A:snovle B:skrem'],
    ['{B} holdt lykta. {C} holdt seg for nesa med [en|m|klesklype] og [|p|fingre].', 'B:baer C:trist'],
    ['Så sa det gulp. [Et|n|gulp]. Hele Nordpolen ristet, og doen skjøt til værs med Nissen på.', 'A:skrem B:dukk C:skrem'],
    ['Slik rakk Nissen alle husene på elleve minutter. Gavene kom fram i tide. [De luktet bare litt|n|].', 'A:jubel B:jubel C:jubel'],
  ] },
  { navn: 'Skirennet', sett: 'hytte', ting: 'spark', s: [
    ['{A}, {B} og {C} stilte til start i [verdens mest|b|skirenn].', 'A:vink B:vink C:vink', ''],
    ['{A} hadde smurt skiene med [|m|leverpostei], for det gjorde bestefar alltid. [Bestefar var|m|].', 'A:jubel', ''],
    ['Etter ni meter ble de tatt igjen av [ei|f|dame] på spark. Hun hadde [|p|knær] og ingen nåde.', 'A:skrem B:skrem C:skrem'],
    ['{B} tok en snarvei gjennom [en|m|skog] og kom ut på den andre siden med [et|n|reinsdyr] på ryggen.', 'B:baer A:peker'],
    ['{C} sto allerede i mål med [en|m|kanelbolle]. ~«Jeg tok busshen»~, snøvlet {C}.', 'C:snovle A:sint B:sint'],
    ['Alle tre ble disket, og dama vant [et|n|kjøleskap]. Hun sparket det hele veien hjem.', 'A:trist B:trist C:trist'],
  ] },
  { navn: 'Pepperkakehuset', sett: 'stue', ting: 'pepperkake', s: [
    ['{A} skulle bare bake [et|n|pepperkakehus]. Etter tre uker hadde det fire etasjer og [en|m|heis].', 'A:jubel'],
    ['{B} hadde laget limet selv, av melis og [|n|spytt].', 'B:klapp A:skrem'],
    ['En morgen satt [en|m|pepperkakemann] i vinduet og ba om å få litt [|n|privatliv].', 'A:skrem B:skrem'],
    ['~«Hushleia er åtte kroner»~, snøvlet {C}. [Pepperkakemannen ble|m|] og låste døra.', 'C:snovle A:tenk'],
    ['{A} banket på med [ei|f|kjevle]. {C} spiste opp [den|b|veggen] mot sør.', 'A:sint C:ler B:dukk'],
    ['Nå bor pepperkakemannen i brødboksen og har skaffet seg [en|m|advokat].', 'A:trist B:trist C:sint'],
  ] },
  { navn: 'Den magiske gløggen', sett: 'stue', ting: 'gryte', s: [
    ['{A} hadde kokt [en|m|gløgg] etter oppskriften til [ei|f|tante] ingen har sett siden 1994.', 'A:vink'],
    ['Etter én slurk ville {B} si «god jul». Ut kom det: ~«Goshjuuul!»~ [Det låt|n|].', 'B:snovle A:tenk'],
    ['~«Jeg shnøvler da ikke!»~ snøvlet {C} med [|m|tunge] og gikk rett i [en|m|dørkarm].', 'C:snovle B:ler'],
    ['{A} måtte smake selv. [«Den er|m|»], snøvlet {A} til [ei|f|stålampe]. ~«Og helt uf… hikk! … ufarlig.»~', 'A:snovle C:snovle'],
    ['Da banket [en|m|politimann] på døra. Alle tre sto rett og sa i kor med [|p|øyne]: ~«God kveld, herr konshtabel!»~', 'A:snovle B:snovle C:snovle'],
    ['Han tok en kopp, bare for å sjekke. Siden har ingen på [den|b|politistasjonen] klart å si «politistasjonen».', 'A:jubel B:jubel C:jubel'],
  ] },
  { navn: 'Tunga på flaggstanga', sett: 'hytte', ting: 'stang', s: [
    ['Det var tjue kuldegrader, og {B} sa med [|m|stemme] at {A} aldri turte å slikke på [den|b|flaggstanga].', 'B:peker A:tenk'],
    ['{A} turte. [Det smakte|n|]. Så gikk {A} inn igjen, men tunga ble igjen ute.', 'A:skrem B:ler'],
    ['~«Jeg shitter fasht!»~ snøvlet {A} med [|p|øyne]. ~«Hent varmt vann!»~ [«Eller noe|n|!»]', 'A:snovle B:skrem'],
    ['{B} ville varme stanga med [en|m|pust] og kom litt for nær. ~«Nå shitter jeg også»~, snøvlet {B}.', 'B:snovle A:trist'],
    ['{C} kom løpende med [en|m|hårføner], men tok først [et|n|bilde] til julekortet.', 'C:ler A:snovle B:snovle'],
    ['Klokka tolv ble flagget heist, med {A} og {B} på. ~«Fin utshikt»~, snøvlet {A} til [ei|f|måke].', 'A:snovle B:skrem C:vink'],
  ] },
  { navn: 'Rett fra tannlegen', sett: 'scene', ting: 'tann', s: [
    ['{A} skulle holde julens viktigste tale, men kom rett fra tannlegen med [ei|f|leppe] og [et|n|kinn] uten følelse.', 'A:trist'],
    ['~«Kjære shlekt og shvigermor»~, snøvlet {A} med [|m|røst]. [Salen ble|m|].', 'A:snovle B:tenk'],
    ['{B} meldte seg som tolk. «Det betyr: kjære sprekk i [et|n|gulvbord]», sa {B} med [|m|mine].', 'B:prat A:snovle'],
    ['~«Shå la osh shynge!»~ snøvlet {A}. «Nå skal vi bytte bukser», oversatte {B}. [Det ble|n|].', 'A:snovle B:prat C:skrem'],
    ['Midt i buksebyttet kom {C} inn med [en|m|kransekake] og [|p|ører] og begynte å snøvle helt av seg selv.', 'C:snovle A:ler B:dukk'],
    ['~«Tushen takk, og god juuul!»~ snøvlet {A}. «Tusen takk, og god stol», sa {B}. Alle satte seg på [|p|stoler].', 'A:snovle B:sitt C:sitt'],
  ] },
];

const LUKE = /\[([^\]|]*)\|([mfnbp])\|([^\]|]*)(?:\|(\d+))?\]/g;
export const SETT = ['stue', 'hytte', 'scene', 'vei', 'rom', 'kirke'];
// Alle lukene i en historie, i rekkefølge: { side, foran, form, bak }.
export const lukene = h => { const ut = []; h.s.forEach(([tekst], side) => { for (const m of tekst.matchAll(LUKE)) if (!m[4]) ut.push({ side, foran: m[1], form: m[2], bak: m[3] }); }); return ut; };
const stor = o => o.charAt(0).toUpperCase() + o.slice(1), sett = (t, navn) => t.replace(/\{([ABC])\}/g, (_, x) => navn[x]);
// En side som biter: vanlig tekst er strenger, og et adjektiv er [ord, luke]. ord(luke, form) gir det bøyde ordet.
export function side(h, nr, navn, ord) {
  const biter = [], rein = t => t.replaceAll('~', ''), til = t => { if (!t) return; if (typeof biter.at(-1) === 'string') biter[biter.length - 1] += t; else biter.push(t); }, tekst = h.s[nr][0]; let sist = 0, luke = 0;
  for (let i = 0; i < nr; i++) for (const m of h.s[i][0].matchAll(LUKE)) if (!m[4]) luke++;
  for (const m of tekst.matchAll(LUKE)) {
    const nummer = m[4] ? m[4] - 1 : luke++, foran = sett(m[1], navn); til(sett(tekst.slice(sist, m.index), navn)); til(foran + (foran && !foran.endsWith('«') ? ' ' : ''));
    const for_ = typeof biter.at(-1) === 'string' ? rein(biter.at(-1)) : '', o = ord(nummer, m[2]);
    biter.push([/^«?$|[.!?]»? «?$/.test(for_) ? stor(o) : o, nummer]); til((m[3] && !/^[».,!?]/.test(m[3]) ? ' ' : '') + sett(m[3], navn)); sist = m.index + m[0].length;
  }
  til(sett(tekst.slice(sist), navn)); return biter;
}
// Ordet med det nærmeste rundt seg: «en klissete julaften». Til stemmekortene og resultatet.
export function frase(l, navn, ord) { const f = sett(l.foran, navn).replace(/^«/, ''), b = sett(l.bak, navn).replace(/[».!]+$/, ''); return [f && f + ' ', ord, (b && !/^[,.]/.test(b) ? ' ' : '') + b]; }
