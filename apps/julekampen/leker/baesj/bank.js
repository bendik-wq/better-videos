// Bæsj på ett døgn, fersk vekt uten tiss. kg er et typisk tall fra kildene i kilder.md. andel: hvor mange prosent av sin egen vekt dyret bæsjer på ett døgn. ganger: turer på do i døgnet.
// kg: null betyr at vi ikke fant noe godt tall. Da er dyret bare med i de andre slagene, og haug er en fri størrelse til tegningen (ikke fakta).
// form: ruke, kuler, perler, terninger, klatt, polse, sprut, krill eller sand. kjeledyr: nummeret i felles/dyr/dyr.js når dyret hentes derfra.
export const DYR = {
  elefant: { navn: 'Elefant', fler: 'elefanter', den: 'elefanten', kg: 100, andel: 3, ganger: 15, form: 'kuler', farge: '#7a5a34' },
  ku: { navn: 'Ku', fler: 'kyr', den: 'kua', kg: 40, andel: 7, ganger: 12, form: 'klatt', farge: '#5f4a22' },
  neshorn: { navn: 'Neshorn', fler: 'neshorn', den: 'neshornet', kg: 20, andel: 1, form: 'kuler', farge: '#6a4c2a' },
  flodhest: { navn: 'Flodhest', fler: 'flodhester', den: 'flodhesten', kg: 17, form: 'klatt', farge: '#4f4a24' },
  hest: { navn: 'Hest', fler: 'hester', den: 'hesten', kg: 15, andel: 3, ganger: 9, form: 'kuler', farge: '#96703a' },
  panda: { navn: 'Panda', fler: 'pandaer', den: 'pandaen', kg: 10, andel: 10, ganger: 45, form: 'polse', farge: '#8c8a3a' },
  gris: { navn: 'Gris', fler: 'griser', den: 'grisen', kg: 3, ganger: 11, form: 'polse', farge: '#6b4326', kjeledyr: 6 },
  sau: { navn: 'Sau', fler: 'sauer', den: 'sauen', kg: 2, andel: 3, ganger: 16, form: 'perler', farge: '#4a3420' },
  gaas: { navn: 'Gås', fler: 'gjess', den: 'gåsa', kg: .7, andel: 16, ganger: 80, form: 'polse', farge: '#6f7a34' },
  hund: { navn: 'Hund', fler: 'hunder', den: 'hunden', kg: .35, andel: 1.3, ganger: 2, form: 'ruke', farge: '#7b4a22', kjeledyr: 0 },
  nisse: { navn: 'Menneske', fler: 'mennesker', den: 'et menneske', kg: .13, andel: 0.2, ganger: 1, form: 'ruke', farge: '#80502a' },
  hone: { navn: 'Høne', fler: 'høner', den: 'høna', kg: .12, andel: 6, ganger: 45, form: 'sprut', farge: '#8a7350' },
  kanin: { navn: 'Kanin', fler: 'kaniner', den: 'kaninen', kg: .09, form: 'perler', farge: '#8a6a3c', kjeledyr: 7 },
  katt: { navn: 'Katt', fler: 'katter', den: 'katten', kg: .04, andel: 0.9, ganger: 1, form: 'polse', farge: '#5d3d24', kjeledyr: 1 },
  mus: { navn: 'Mus', fler: 'mus', den: 'musa', kg: .001, form: 'perler', farge: '#3b2a1c' },
  // Uten et målt tall for mengden
  blaahval: { navn: 'Blåhval', den: 'blåhvalen', kg: null, haug: 200, form: 'krill', farge: '#e8693a' },
  papegoyefisk: { navn: 'Papegøyefisk', den: 'papegøyefisken', kg: null, haug: 1, form: 'sand', farge: '#f0dcae' },
  pingvin: { navn: 'Pingvin', den: 'pingvinen', kg: null, haug: .15, form: 'sprut', farge: '#f1e6e0' },
  vombat: { navn: 'Vombat', den: 'vombaten', kg: null, haug: 1, form: 'terninger', farge: '#5e4326' },
  dovendyr: { navn: 'Dovendyr', den: 'dovendyret', kg: null, ganger: .14, ofte: '1 gang i uka', haug: 1, form: 'perler', farge: '#5a4428' },
  bjorn: { navn: 'Bjørn', den: 'bjørnen', kg: null, haug: 3, form: 'ruke', farge: '#4c3222' },
  sjiraff: { navn: 'Sjiraff', den: 'sjiraffen', kg: null, haug: 8, form: 'perler', farge: '#5b4023' },
  elg: { navn: 'Elg', den: 'elgen', kg: null, haug: 5, form: 'perler', farge: '#6a4a28', kjeledyr: 5 },
  rev: { navn: 'Rev', den: 'reven', kg: null, haug: .1, form: 'polse', farge: '#5a3c26', kjeledyr: 2 },
};

// Seks slag spørsmål. maal: alle fire får et tall på skiltet, og nummer to gir trøstepoeng. nei: det som står på skiltet til de gale.
export const SLAG = {
  flokk: { spm: 'Hvem lager mest bæsj på ett døgn?', maal: 1 },
  kropp: { spm: 'Hvem bæsjer mest i forhold til sin egen vekt?', maal: 1 },
  ofte: { spm: 'Hvem må på do flest ganger i døgnet?', maal: 1 },
  hvem: { nei: 'Ikke meg!' },
  svar: { nei: 'Nei da!' },
  lyver: { spm: 'Tre snakker sant om bæsjen sin. Hvem lyver?', nei: 'Sant!' },
};
// Riktig svar står alltid først. I slagene med maal står resten i synkende rekkefølge.
const flokk = (l, fordi) => ({ type: 'flokk', valg: l.split(', '), fordi }), kropp = (valg, fordi) => ({ type: 'kropp', valg, fordi }), ofte = (valg, fordi) => ({ type: 'ofte', valg, fordi });
// skilt: en kort tekst som passer på gullskiltet når den riktige doen smeller
// spis: haugen blir spist opp i avsløringen. 1: dyret spiser den selv. 2: ungen spiser moras. Feilsvarene er dyr som helt sikkert ikke gjør det
const hvem = (spm, valg, skilt, fordi, spis = 0) => ({ type: 'hvem', spm, valg, skilt, fordi, ...(spis && { spis }) });
// dyr: hvem som står foran alle fire doene når svarene er tall eller tekst
const svar = (spm, dyr, valg, skilt, fordi) => ({ type: 'svar', spm, dyr, valg, skilt, fordi });
// Den første lyver, og de tre andre snakker sant: 'panda: Jeg bæsjer blått'
const lyver = (valg, fordi) => ({ type: 'lyver', valg, fordi });

// Alt TV-en, mobilen og robotene trenger å vite om et svar i en rad
const stor = s => s[0].toUpperCase() + s.slice(1), komma = x => String(x).replace('.', ','), antall = v => +v.split(' ')[0], id = v => v.split(' ').at(-1), tusen = n => String(n).replace(/\B(?=(\d{3})+$)/g, n >= 1e4 ? '\u00a0' : '');
export const dyret = (r, v) => ({ flokk: () => id(v), svar: () => r.dyr, lyver: () => v.split(':')[0] }[r.type] || (() => v))();
export const tall = (r, v) => ({ flokk: () => antall(v) * DYR[id(v)].kg, kropp: () => DYR[v].andel, ofte: () => DYR[v].ganger }[r.type] || (() => 1))();
export const merke = (r, v) => ({ flokk: () => `${tusen(antall(v))} ${antall(v) > 1 ? DYR[id(v)].fler : DYR[id(v)].navn.toLowerCase()}`, svar: () => v, lyver: () => v.split(': ')[1] }[r.type] || (() => DYR[v].navn))();
export const den = (r, v) => r.type === 'flokk' ? merke(r, v) : DYR[dyret(r, v)].den;
const vekt = kg => kg < 1 ? `${Math.round(kg * 1000)} gram` : `${komma(kg < 10 ? Math.round(kg * 10) / 10 : Math.round(kg))} kilo`;
export const vis = (r, v) => ({ flokk: () => vekt(tall(r, v)), kropp: () => `${komma(DYR[v].andel)} % av vekta`, ofte: () => DYR[v].ofte || (DYR[v].ganger === 1 ? '1 gang' : `${komma(DYR[v].ganger)} ganger`), svar: () => v, lyver: () => 'Løgn!' }[r.type] || (() => stor(DYR[v].den) + '!'))();
export const topp = r => { const v = r.valg[0], d = stor(den(r, v)); return { flokk: `${d}: ${vis(r, v)} på ett døgn!`, kropp: `${d} bæsjer ${komma(DYR[dyret(r, v)].andel)} % av vekta si hver dag!`, ofte: `${d}: ${vis(r, v)} i døgnet!`, hvem: `Det er ${den(r, v)}!`, svar: `${stor(v)}!`, lyver: `${d} løy!` }[r.type]; };

export const BANK = [
  // Flokkene: tallene er dyr ganger kilo, og vinneren vinner også når snittet er på sitt laveste og nummer to på sitt høyeste
  flokk('200 gaas, 3 hest, 10 sau, 20 nisse', 'En gås bæsjer hvert tjuende minutt. To hundre gjess lager like mye som ni hester.'),
  flokk('1 elefant, 10 gris, 100 kanin, 1000 mus', 'Tusen mus lager bare én kilo til sammen. Elefanten lager det på et kvarter.'),
  flokk('1000 nisse, 1 ku, 20 hund, 50 katt', 'Tusen mennesker lager 130 kilo i døgnet. Ei ku klarer 40 helt alene.'),
  flokk('1 ku, 100 hone, 10 hund, 1000 mus', 'Hundre høner lager 12 kilo i døgnet. Kua trenger bare fire kuruker for å slå dem.'),
  flokk('1000 hone, 1 ku, 5 sau, 10 hund', 'Tusen høner lager like mye som tre kyr. Ikke rart at bonden trenger traktor.'),
  flokk('2 elefant, 100 gaas, 1 flodhest, 10 nisse', 'Elefanten går på do 10 til 20 ganger i døgnet, og hver gang lander det flere kilo.'),
  flokk('10 ku, 1 elefant, 100 hund, 100 katt', 'Ti kyr lager 400 kilo i døgnet. Det er like mye som fire elefanter.'),
  flokk('1 panda, 10 hund, 10 nisse, 500 mus', 'Pandaen får bare nytte av 17 prosent av bambusen. Resten kommer ut som bæsj.'),
  flokk('1 hest, 20 hund, 10 nisse, 10 katt', 'En hest legger igjen rundt fem tonn hestepærer i året. Det klarer ikke tjue hunder.'),
  flokk('20 gaas, 2 sau, 10 hone, 10 katt', 'På Svalbard spiser reinsdyrene gåsebæsj, og de velger den gjerne framfor plantene.'),
  flokk('500 hone, 1 hest, 10 hund, 10 nisse', 'Ei lita høne lager nesten like mye bæsj i døgnet som et voksent menneske.'),
  flokk('100 gris, 1 elefant, 1 ku, 10 gaas', 'Hundre griser lager like mye som tre elefanter: 300 kilo hver eneste dag.'),
  flokk('1 neshorn, 10 gaas, 5 hund, 5 katt', 'Neshornet spiser over 50 kilo planter i døgnet, og over 20 kilo kommer ut igjen bak.'),
  flokk('100000 mus, 1 ku, 10 gaas, 10 nisse', 'Det trengs omtrent 100\u00a0000 mus for å lage like mye bæsj som én elefant.'),
  flokk('1 elefant, 10000 mus, 1 gris, 10 nisse', 'Ti tusen mus lager bare ti kilo i døgnet. Elefanten trenger et par turer på do.'),
  flokk('1000 katt, 1 panda, 10 hund, 10 nisse', 'En katt lager bare 40 gram i døgnet. Tusen katter lager like mye som ei ku.'),
  flokk('50 sau, 1 hest, 10 gaas, 10 nisse', 'En sau slipper rundt 1000 små perler i døgnet. Forskere i Skottland har faktisk talt dem.'),
  flokk('2 hest, 100 nisse, 10 gaas, 50 katt', 'Rundt år 1900 la hestene i New York igjen over 1000 tonn møkk hver eneste dag.'),
  flokk('1 flodhest, 10 hund, 1000 mus, 2 nisse', 'Flodhesten spiser opptil 40 kilo gress på én natt, og mye av det havner i elva.'),
  flokk('300 nisse, 1 panda, 1 gris, 10 hone', 'Tre hundre mennesker lager 39 kilo i døgnet. Det er omtrent som ei eneste ku.'),
  flokk('10 hest, 1 ku, 100 nisse, 1000 mus', 'Før bilene kom, fant gråspurvene i byen mye mat i hestepærene på gata.'),
  flokk('1000 kanin, 1 hest, 1 gris, 10 nisse', 'Én kanin lager bare 90 gram i døgnet. Tusen kaniner er på høyde med seks hester.'),
  flokk('3 ku, 100 hund, 100 nisse, 100 katt', 'Tre kyr slår hundre hunder, hundre mennesker og hundre katter til sammen.'),
  flokk('1 elefant, 100 hund, 100 nisse, 100 katt', 'Elefanten slår hundre hunder, hundre mennesker og hundre katter til sammen.'),
  flokk('1 ku, 100 nisse, 100 katt, 100 mus', 'Ei melkeku kan drikke over 100 liter vann i døgnet, så det er ikke rart at det plasker.'),
  flokk('20 sau, 100 hone, 10 hund, 20 katt', 'På Island blir julekjøttet gjerne røykt over tørket sauebæsj. God jul!'),
  flokk('1000 gaas, 2 elefant, 1 ku, 5 gris', 'Tusen gjess lager 700 kilo i døgnet. Det er like mye som sju elefanter.'),
  flokk('1 hest, 50 hone, 1 sau, 20 katt', 'Sjampinjong har lenge vært dyrket i en blanding av hestemøkk og halm. God appetitt!'),
  flokk('30 gaas, 1 gris, 5 hund, 10 kanin', 'Tretti gjess lager 21 kilo i døgnet. Derfor er de ikke populære på golfbanen.'),
  flokk('1 gaas, 2 nisse, 3 katt, 10 mus', 'Én gås slår to voksne mennesker. Den går på do hele dagen, mens den spiser.'),
  // I forhold til vekta: her vinner sjelden den største
  kropp(['gaas', 'ku', 'elefant', 'katt'], 'Skulle elefanten klart det samme som gåsa, måtte den ha laget over 500 kilo om dagen.'),
  kropp(['gaas', 'hest', 'hund', 'nisse'], 'Skulle du klart det samme som gåsa, måtte du ha laget over ti kilo hver eneste dag.'),
  kropp(['panda', 'hest', 'hund', 'nisse'], 'Bambusen går nesten rett gjennom pandaen, så den må spise og bæsje nesten hele dagen.'),
  kropp(['hone', 'hund', 'neshorn', 'nisse'], 'Neshornet lager 20 kilo i døgnet, men det er bare en hundredel av det neshornet veier.'),
  kropp(['ku', 'elefant', 'hund', 'nisse'], 'På ei uke bæsjer ei ku nesten halvparten av det den veier selv.'),
  kropp(['gaas', 'sau', 'neshorn', 'nisse'], 'Etter ei uke har gåsa bæsjet mer enn det den veier selv.'),
  kropp(['gaas', 'hone', 'hund', 'nisse'], 'Et menneske bruker over et år på å bæsje sin egen vekt. Gåsa klarer det på ei uke.'),
  kropp(['panda', 'elefant', 'neshorn', 'nisse'], 'Pandaen slår både elefanten og neshornet, og det bare med bambus i magen.'),
  kropp(['hest', 'hund', 'katt', 'nisse'], 'En hest på 450 kilo lager 14 kilo hestepærer i døgnet. Så mye veier en liten unge.'),
  kropp(['sau', 'hund', 'katt', 'nisse'], 'Mennesket kommer sist igjen! Tre firedeler av bæsjen vår er bare vann.'),
  // Hvor ofte
  ofte(['panda', 'sau', 'hest', 'katt'], 'Pandaen må på do nesten to ganger i timen, døgnet rundt.'),
  ofte(['gaas', 'elefant', 'hund', 'dovendyr'], 'Gåsa slipper en klatt omtrent hvert tjuende minutt, også mens den går og spiser.'),
  ofte(['hone', 'hund', 'nisse', 'dovendyr'], 'Høna slipper en klatt hvert tjuende til trettiende minutt. Hele dagen. Overalt.'),
  ofte(['sau', 'hest', 'hund', 'katt'], 'Sauen går 13 til 18 ganger i døgnet, og hver gang triller det ut rundt 75 små perler.'),
  ofte(['elefant', 'hund', 'katt', 'dovendyr'], 'Elefanten må på do 10 til 20 ganger i døgnet. Dovendyret klatrer ned én gang i uka.'),
  ofte(['panda', 'elefant', 'hund', 'nisse'], 'Pandaen spiser i 14 timer i døgnet. Da blir det ikke lange pausene mellom dobesøkene.'),
  ofte(['gaas', 'hest', 'nisse', 'dovendyr'], 'Dovendyret trenger halvannet år på like mange dobesøk som gåsa har på ett døgn.'),
  ofte(['gris', 'hund', 'nisse', 'dovendyr'], 'Grisen går rundt 11 ganger i døgnet, og den vil helst ha en egen krok til det.'),
  ofte(['ku', 'hund', 'katt', 'dovendyr'], 'Kua slipper en kuruke rundt 12 ganger i døgnet. Det er én annenhver time, natta med.'),
  ofte(['hest', 'hund', 'katt', 'dovendyr'], 'Hesten går 4 til 13 ganger i døgnet. Hunden må vente til noen finner båndet.'),
  ofte(['panda', 'ku', 'nisse', 'dovendyr'], 'Pandaen går oftere på do på ett døgn enn dovendyret gjør på et halvt år.'),
  ofte(['gaas', 'sau', 'katt', 'dovendyr'], 'Ei gås kan gå på do 80 ganger i døgnet. Derfor ser plenen ut som den gjør.'),
  // De som spiser bæsj
  hvem('Hvem spiser sin egen bæsj, og trenger det for å holde seg frisk?', ['kanin', 'katt', 'ku', 'sjiraff'], 'Mmm, frokost!', 'Kaninen spiser myke, vitaminrike klatter rett fra rumpa. Uten dem kan den bli syk.', 1),
  hvem('Hvem spiser gjerne bæsj, selv om matskåla er full?', ['hund', 'sjiraff', 'nisse', 'pingvin'], 'Nam, nam, nam!', 'Omtrent hver sjette hund er storspiser av bæsj, uansett hva den får i matskåla.', 1),
  hvem('Hvem spiser bæsj, men er kresen og vil ha den fersk?', ['hund', 'pingvin', 'blaahval', 'nisse'], 'Fersk er best!', 'Over 80 prosent av hundene som spiser bæsj, vil ha den fersk: høyst to dager gammel.', 1),
  hvem('Hvem spiser moras bæsj når den er liten?', ['elefant', 'pingvin', 'blaahval', 'nisse'], 'Takk, mamma!', 'I bæsjen til de voksne finner ungen bakteriene den trenger for å fordøye planter.', 2),
  hvem('Hvem smaker på moras bæsj allerede den første uka i livet?', ['hest', 'pingvin', 'blaahval', 'katt'], 'Varme pærer!', 'I en studie hadde alle føllene spist moras bæsj innen de var en uke gamle. Bra for magen!', 2),

  // Rart, men sant
  hvem('Hvem bæsjer terninger?', ['vombat', 'kanin', 'sjiraff', 'panda'], '100 terninger', 'Vombaten lager opptil 100 terninger i døgnet. Kantene blir formet inne i tarmen.'),
  hvem('Hvem bæsjer sand som blir til strender?', ['papegoyefisk', 'flodhest', 'pingvin', 'blaahval'], 'Strandsand', 'Papegøyefisken gnager på korallrev, og en stor en kan lage hundrevis av kilo sand i året.'),
  hvem('Hvem går på do bare omtrent én gang i uka?', ['dovendyr', 'panda', 'ku', 'gaas'], '1 gang i uka', 'Dovendyret klatrer helt ned på bakken for å bæsje, og så sakte opp igjen.'),
  hvem('Hvem skyter bæsjen ut som en kanon?', ['pingvin', 'elefant', 'sau', 'dovendyr'], 'Over 1 meter', 'Pingvinen bæsjer ut av reiret. Forskere har regnet ut at skuddet kan gå over en meter.'),
  hvem('Hvem kan slippe ut 200 liter bæsj på én gang?', ['blaahval', 'elefant', 'flodhest', 'neshorn'], '200 liter', 'Blåhvalen lever av krill, så bæsjen blir en rødoransje sky i havet.'),
  hvem('Hvem bruker halen som propell når den bæsjer?', ['flodhest', 'elefant', 'hest', 'gris'], 'Propell!', 'Flodhesten vifter så fort med halen at møkka spruter et par meter til alle kanter.'),
  hvem('Hvem bruker møkkhaugen som oppslagstavle?', ['neshorn', 'ku', 'sjiraff', 'gris'], 'Siste nytt', 'Neshorn lukter på hverandres bæsj og får vite alder, kjønn og hvem som er sjefen.'),
  hvem('Hvem kan la være å bæsje hele vinteren?', ['bjorn', 'elg', 'rev', 'sau'], 'Endelig vår!', 'Bjørnen i hi får en propp av gammel bæsj i tarmen. Den kommer først ut om våren.'),
  hvem('Hvem bæsjer 40 til 50 ganger i døgnet?', ['panda', 'ku', 'hund', 'nisse'], '50 ganger', 'Pandaen spiser nesten hele dagen, og det meste av bambusen går rett gjennom.'),
  hvem('Hvem bæsjer helst nord–sør, ifølge forskerne?', ['hund', 'katt', 'gris', 'hone'], 'Nord–sør', 'Forskere fulgte 70 hunder på nesten to tusen bæsjeturer og vant den morsomme Ig Nobel-prisen.'),
  hvem('Hvem tisser og bæsjer i én og samme klatt?', ['hone', 'katt', 'gris', 'sau'], 'To i én', 'Den hvite toppen på hønsebæsjen er tisset. Slik er det hos nesten alle fugler.'),
  hvem('Hvem sin bæsj falt fra et helikopter i Alaska?', ['elg', 'bjorn', 'ku', 'rev'], '2000 lodd', 'I et lotteri falt 2000 nummererte elgbæsjer mot en blink. Den nærmeste ga førstepremien.'),
  hvem('Hvem er kjempestor, men bæsjer bare små kuler?', ['sjiraff', 'elefant', 'neshorn', 'flodhest'], 'Klinkekuler', 'Sjiraffbæsj er på størrelse med klinkekuler, og den faller fra nesten to meters høyde.'),
  hvem('Hvem sin bæsj holder de VM i å kaste?', ['ku', 'elefant', 'gris', 'gaas'], '57 meter!', 'VM i kasting av tørre kuruker går i Oklahoma i USA. Rekorden der er over 57 meter.'),
  hvem('Hvem bæsjer helst på en høy og synlig plass?', ['rev', 'gris', 'elg', 'hone'], 'Her bor jeg!', 'Reven legger gjerne lorten på en tue eller en snøhaug, så alle skjønner hvem som bor der.'),

  // Tall, historie og rare fakta. Samme figur eller fire ulike figurer foran doene
  svar('Hvor lang tid bruker en elefant på selve bæsjingen?', 'elefant', ['Rundt 12 sekunder', 'Rundt 1 sekund', 'Rundt 2 minutter', 'Rundt 10 minutter'], '12 sekunder', 'Katten bruker like lang tid! Slimet i tarmen får bæsjen til å skli som en kjelke i akebakken.'),
  svar('Hvorfor var det ulovlig med lav dostang i middelalderens Sverige?', 'gris', ['Grisen kunne bite deg', 'Kongen var veldig høy', 'Barna kunne falle ned', 'Naboen kunne se deg'], 'Au!', 'Doen var bare en stang ut fra veggen. Bet grisen deg der nede, måtte bonden betale.'),
  svar('Hva trodde to forskere først at ekkoet av Big Bang var?', 'nisse', ['Duebæsj i antenna', 'En mikrobølgeovn', 'Musikk fra naboen', 'Hvaler som sang'], 'Duebæsj!', 'De skrubbet antenna, men suset ble der. Oppdagelsen ga dem Nobelprisen i 1978.'),
  svar('Hva måtte møkkbillene ha på seg da forskere testet om de så stjernene?', 'nisse', ['Små papphatter', 'Små solbriller', 'Små skjerf', 'Små ryggsekker'], 'Papphatt!', 'Med hatt rotet de seg bort. Uten hatt trillet de møkka rett fram etter Melkeveien.'),
  svar('Hvorfor spiser åtselgribben møkk?', 'nisse', ['For å bli gul i fjeset', 'For å få varme føtter', 'For å lukte farlig', 'For å sove bedre'], 'Sminke!', 'Fargestoffet i møkka gjør fjeset knallgult. Forskerne kaller det kosmetikk.'),
  svar('Hvordan hevnet Kjartan seg på naboene i den islandske Laksdøla saga?', 'nisse', ['Nektet dem å gå på do', 'Slapp løs alle grisene', 'Klippet alle sauene', 'Stjal alle skoene'], 'Do-nekt!', 'Doen lå ute, så han og 60 menn holdt dem inne i tre netter. Da måtte alt skje i stua.'),
  svar('Hvor lenge har en gabonhoggorm klart å la være å bæsje?', 'nisse', ['420 dager', '4 dager', '42 dager', '4200 dager'], '420 dager', 'Forskerne tror at all bæsjen er ballast. Den holder slangen stødig når den hugger.'),
  svar('Hva måtte Apollo-astronautene gjøre med den fulle bæsjeposen?', 'nisse', ['Kna den som en deig', 'Fryse den til is', 'Blåse den opp', 'Henge den til tørk'], 'Kna, kna, kna!', 'Posen var teipet fast til rumpa. Etterpå måtte de kna inn et middel mot bakterier.'),
  svar('Hva er rart med rumpehullet til en amerikansk lobemanet?', 'nisse', ['Det forsvinner etterpå', 'Det lyser i mørket', 'Det sitter på hodet', 'Det synger når det åpnes'], 'Borte vekk!', 'Rumpehullet dukker bare opp når maneten må på do. Den finnes også langs kysten i Norge.'),
  svar('Hva er det beste dopapiret, ifølge en fransk bok fra 1500-tallet?', 'gaas', ['Halsen på ei gås', 'En varm pannekake', 'En lodden hatt', 'Ei pute av silke'], 'Gåsehals!', 'Kjempen Gargantua prøvde også hatter, høner og en katt som klorte. Gåsa var mykest og varmest.'),
  svar('Hva er det som gjør bæsjen brun?', 'nisse', ['Rester av gammelt blod', 'Maten blandet sammen', 'Brunt brød og kaffe', 'Luft i tarmen'], 'Gammelt blod!', 'Leveren lager farge av gamle blodceller. Du bæsjer brunt om du så bare spiser risgrøt.'),
  svar('Skatol gir bæsj den vonde lukta. Hva brukes stoffet også i?', 'nisse', ['Parfyme og iskrem', 'Maling og lim', 'Bensin og diesel', 'Batterier og lamper'], 'Nam!', 'Bitte små mengder lukter søtt. Stoffet finnes til og med i blomsten jasmin.'),
  svar('Hvor kommer bæsjen ut på en brennmanet?', 'nisse', ['Gjennom munnen', 'Gjennom trådene', 'Gjennom huden', 'Øverst på hatten'], 'Æsj, munnen!', 'Brennmaneten har bare én åpning i hele kroppen. Mat inn og bæsj ut går samme vei.'),
  svar('Hvorfor bæsjer storken på sine egne bein?', 'nisse', ['For å kjøle seg ned', 'For å holde varmen', 'For å skremme mygg', 'For å merke reiret'], 'Deilig svalt!', 'Når det våte tørker, blir beina kaldere. Det virker akkurat som svette.'),
  svar('Hva sammenlignet en forsker den store vikingbæsjen fra York med?', 'nisse', ['Kronjuvelene', 'Mona Lisa', 'En gullbarre', 'Et påskeegg'], 'Kronjuvelene!', '«Like uerstattelig som kronjuvelene», sa han da den 20 centimeter lange bæsjen skulle forsikres.'),
  svar('Hva har mannen som bæsjer i julekrybba i Catalonia, på hodet?', 'nisse', ['En rød lue', 'En glorie', 'En krone', 'En kokkehatt'], 'Rød lue!', 'Han er en bonde med rød lue, nesten som nissen. Barna leter etter ham i krybba.'),
  svar('Hvor lenge kan honningbiene vente med å gå på do?', 'nisse', ['Hele vinteren', 'Et kvarter', 'Et døgn', 'Ei uke'], 'Hele vinteren!', 'I mars tar de renselsesutflukten. Da flyr de ut i sola og tømmer seg alle sammen.'),
  svar('Hvor mange poser med menneskebæsj og annet doavfall ligger på månen?', 'nisse', ['96 poser', '3 poser', '12 poser', 'Ingen'], '96 poser', 'Astronautene måtte spare vekt på vei hjem. Nå vil forskerne gjerne hente posene igjen.'),
  svar('Hvor mange ganger sin egen vekt kan den sterkeste møkkbillen dra?', 'nisse', ['1141 ganger', '20 ganger', '200 ganger', '50 000 ganger'], '1141 ganger', 'Det er som om du dro seks toetasjes busser, fulle av folk, helt alene.'),
  svar('Hvor lang tid kunne ett dobesøk ta for Apollo-astronautene?', 'nisse', ['45 minutter', '4 minutter', '45 sekunder', '7 timer'], '45 minutter', 'De kledde av seg nesten alt, teipet en pose til rumpa og måtte klare seg uten tyngdekraft.'),
  svar('Hvordan jager gråtrosten kråkene vekk fra reiret?', 'nisse', ['Den bæsjer på dem', 'Den kaster kongler', 'Den spiller død', 'Den bjeffer'], 'Bombe!', 'Hele kolonien bomber på én gang. Gråtrosten kalles også skittrost.'),
  svar('Hvor gammel er den eldste menneskebæsjen vi kjenner til?', 'nisse', ['50 000 år', '500 år', '5000 år', '5 millioner år'], '50 000 år', 'Den er fra neandertalere i Spania og viser at de spiste grønnsaker også.'),
  svar('Hva synger barna i Catalonia at julestokken ikke må bæsje?', 'nisse', ['Salt sild', 'Våte sokker', 'Grønnsaker', 'Skolebøker'], 'Ikke sild!', '«Bæsj nugat, for den er bedre», synger de og slår på stokken til den bæsjer gaver.'),
  svar('Hvorfor legger barna i Catalonia et teppe over julestokken?', 'nisse', ['Så den ikke skal fryse', 'Så den ikke skal lukte', 'Så katten ikke tar den', 'Så den skal sove lenge'], 'God og varm!', 'De gir den mat hver kveld fra 8. desember. I jula slår de på den til den bæsjer gaver.'),
  svar('Hvor lang er den største fossile bæsjen fra et rovdyr?', 'nisse', ['67 centimeter', '7 centimeter', '22 centimeter', '3 meter'], '67 centimeter', 'Den veier over ni kilo, heter Barnum og kom trolig ut av en T. rex.'),
  svar('Hvorfor legger graveugla møkk foran hula si?', 'nisse', ['For å lokke til seg mat', 'For å holde regnet ute', 'Så ungene finner hjem', 'For å imponere naboen'], 'Middag!', 'Møkka lokker til seg møkkbiller, og dem spiser ugla. Den fisker med bæsj som agn!'),
  svar('Hva lukter oterbæsj av, ifølge folk som har snust på den?', 'nisse', ['Jasminte', 'Bensin', 'Popkorn', 'Lakris'], 'Jasminte!', 'Andre synes den lukter fioler eller nyslått høy. Bare en frisk en, vel å merke!'),
  svar('Hvor lenge må kamelbæsj tørke før du kan fyre med den?', 'nisse', ['Ikke i det hele tatt', 'En ukes tid', 'Tre måneder', 'Et helt år'], 'Rett på bålet!', 'Kamelen sparer på hver eneste dråpe vann, så bæsjen kommer ut knusktørr.'),
  svar('Hvordan fant forskerne ut at svart hagemaur har egne doer?', 'nisse', ['De ga dem farget mat', 'De fulgte lukta', 'De hørte det plaske', 'De fant en liten dør'], 'Rødt og blått!', 'Snart ble hjørnene i tua røde og blå. Søppel og matrester lå et annet sted.'),
  svar('Hva skjer med det meste av bæsjen fra den internasjonale romstasjonen?', 'nisse', ['Den brenner i lufta', 'Den blir drikkevann', 'Den blir til plantejord', 'Den flyr mot sola'], 'Stjerneskudd!', 'Den faller mot jorda i et romskip fullt av søppel og lyser som et stjerneskudd. Ønsk deg noe!'),
  svar('Hva hjalp romferge-astronautene med å lære å treffe i doen?', 'nisse', ['Et kamera i doen', 'En laserstråle', 'Et speil i taket', 'En tegning på veggen'], 'Smil!', 'Hullet var bare ti centimeter bredt. På en skjerm så de rumpa si nedenfra.'),
  svar('Hvor mye bæsjer sjøpølsene på ett eneste australsk rev i året?', 'nisse', ['64 000 tonn', '640 kilo', '64 tonn', '64 millioner tonn'], '64 000 tonn', 'Tre millioner sjøpølser spiser sand og bæsjer den ut igjen. Det veier som fem Eiffeltårn.'),
  svar('Hva samlet folk i London hundebæsj til på 1800-tallet?', 'hund', ['Å lage fint skinn', 'Å tenne gatelykter', 'Å pusse sølvtøy', 'Å lage svart blekk'], 'Skinnsko!', 'Garverne gned den inn i skinnet med hendene. Så ble det sko, hansker og bøker av det.'),
  svar('Hva pyntet noen damer seg med på 1800-tallet, laget av fossil bæsj?', 'nisse', ['Øredobber', 'Hårspenner', 'Vifter', 'Paraplyer'], 'Lekkert!', 'De ante ikke hva de hadde på seg! En professor hadde også et stuebord av fossil bæsj.'),
  svar('Hva brukte folk i Oslo som dopapir i middelalderen?', 'nisse', ['Mose', 'Bjørkenever', 'Fiskeskinn', 'Kålblader'], 'Myk mose!', 'Arkeologer fant store mengder mose i en 700 år gammel do i Gamlebyen.'),
  // Løgnen står først. De tre andre påstandene er sanne, og alle kildene står i kilder.md
  lyver(['gaas: Jeg må på do tre ganger i døgnet', 'vombat: Jeg bæsjer terninger', 'bjorn: Jeg har propp i rumpa om vinteren', 'ku: Det er VM i å kaste bæsjen min'], 'Gåsa må på do rundt 80 ganger i døgnet. Tre ganger rekker den på én time.'),
  lyver(['dovendyr: Jeg går på do hver eneste time', 'elg: Bæsjen min faller fra helikopter', 'pingvin: Jeg skyter bæsjen over en meter', 'gaas: Reinsdyr spiser bæsjen min'], 'Dovendyret går på do én gang i uka, og da klatrer det helt ned på bakken.'),
  lyver(['panda: Jeg går på do én gang om dagen', 'flodhest: Halen min er en bæsjepropell', 'sjiraff: Bæsjen min er liten som en drue', 'hest: Føllet mitt spiser bæsjen min'], 'Pandaen må på do 40 til 50 ganger i døgnet. Resten av tida spiser den bambus.'),
  lyver(['hone: Jeg tisser først og bæsjer etterpå', 'hund: Jeg bæsjer helst nord–sør', 'papegoyefisk: Jeg bæsjer hvit sand', 'neshorn: Bæsjen min er en oppslagstavle'], 'Høna har bare ett hull til alt. Tiss og bæsj kommer ut i én og samme klatt.'),
  lyver(['bjorn: Jeg går ut og bæsjer hele vinteren', 'dovendyr: Jeg går på do én gang i uka', 'elefant: Folk lager papir av bæsjen min', 'kanin: Jeg spiser min egen bæsj'], 'Bjørnen holder seg til våren! En propp av hår og planter tetter tarmen i hiet.'),
  lyver(['pingvin: Jeg bæsjer rett ned på føttene', 'panda: Jeg må på do 45 ganger i døgnet', 'rev: Jeg bæsjer helst høyt oppe', 'sau: Julemat blir røykt på bæsjen min'], 'Pingvinen skyter bæsjen langt bakover, så reiret holder seg rent.'),
  lyver(['flodhest: Jeg går alltid på land for å bæsje', 'gris: Jeg har min egen dokrok', 'hone: Jeg tisser og bæsjer i én klatt', 'elg: Bæsjen min faller fra helikopter'], 'Omtrent halvparten havner i vannet. I Mara-elva blir det 36 tonn i døgnet.'),
  lyver(['rev: Jeg graver alltid ned bæsjen min', 'gaas: Jeg må på do 80 ganger i døgnet', 'blaahval: Jeg bæsjer 200 liter om gangen', 'hest: Sopp vokser i bæsjen min'], 'Reven gjør det motsatte: Den bæsjer på steiner og stubber, så alle skal se det.'),
  lyver(['sjiraff: Bæsjen min er stor som en fotball', 'hund: Jeg bæsjer helst nord–sør', 'vombat: Jeg bæsjer terninger', 'nisse: Bæsjen min ligger på månen'], 'Bæsjen til sjiraffen er små kuler, under to centimeter brede. De faller nesten to meter.'),
  lyver(['elefant: Bæsjen min er små, tørre perler', 'pingvin: Jeg skyter bæsjen over en meter', 'ku: Det er VM i å kaste bæsjen min', 'kanin: Jeg spiser min egen bæsj'], 'Elefanten lager digre baller, flere kilo om gangen, 10 til 20 ganger i døgnet.'),
  lyver(['neshorn: Jeg bæsjer aldri på samme sted', 'papegoyefisk: Jeg bæsjer hvit sand', 'katt: Jeg er ferdig på 12 sekunder', 'sau: Jeg slipper 1000 perler om dagen'], 'Neshornet går tilbake til den samme haugen igjen og igjen og leser nytt fra naboene.'),
  lyver(['hest: Jeg går på do én gang om dagen', 'bjorn: Jeg har propp i rumpa om vinteren', 'hund: Jeg bæsjer helst nord–sør', 'dovendyr: Jeg går på do én gang i uka'], 'Hesten går på do 4 til 13 ganger i døgnet, og det blir rundt 14 kilo til sammen.'),
  lyver(['ku: Kuruka mi er nesten helt tørr', 'elefant: Ungen min spiser bæsjen min', 'gris: Jeg har min egen dokrok', 'flodhest: Halen min er en bæsjepropell'], 'Kuruka er 84 prosent vann når den lander. Derfor sier den plask.'),
  lyver(['sau: Jeg lager én stor pølse om gangen', 'rev: Jeg bæsjer helst høyt oppe', 'elefant: Jeg er ferdig på 12 sekunder', 'panda: Jeg må på do 45 ganger i døgnet'], 'Sauen slipper rundt 75 små perler om gangen, 13 til 18 ganger i døgnet.'),
  lyver(['papegoyefisk: Jeg går på do én gang i året', 'neshorn: Bæsjen min er en oppslagstavle', 'gaas: Reinsdyr spiser bæsjen min', 'sjiraff: Bæsjen min er liten som en drue'], 'Papegøyefisken bæsjer sand hele dagen. En stor en kan lage over 300 kilo i året.'),
  lyver(['blaahval: Bæsjen min er svart som kull', 'katt: Jeg er ferdig på 12 sekunder', 'hest: Føllet mitt spiser bæsjen min', 'vombat: Jeg bæsjer terninger'], 'Blåhvalen spiser krill, som er små reker. Derfor blir bæsjen oransje eller rosa.'),
  lyver(['hund: Jeg spiser bare gammel bæsj', 'sau: Julemat blir røykt på bæsjen min', 'dovendyr: Jeg går på do én gang i uka', 'hone: Jeg tisser og bæsjer i én klatt'], 'Hunder som spiser bæsj, vil ha den fersk. Den skal helst ikke være over to dager gammel.'),
  lyver(['gris: Jeg bæsjer helst i senga mi', 'blaahval: Bæsjen min kan være oransje', 'elg: Bæsjen min faller fra helikopter', 'panda: Jeg må på do 45 ganger i døgnet'], 'Grisen er renslig! Den lager seg en egen dokrok, borte fra der den sover.'),
  lyver(['mus: Jeg slipper bare ett korn om dagen', 'pingvin: Jeg skyter bæsjen over en meter', 'nisse: Bæsjen min ligger på månen', 'elefant: Folk lager papir av bæsjen min'], 'Musa legger igjen 50 til 75 små korn i døgnet. Derfor blir den så ofte avslørt.'),
  lyver(['kanin: Jeg rører aldri min egen bæsj', 'gaas: Jeg må på do 80 ganger i døgnet', 'papegoyefisk: Jeg bæsjer hvit sand', 'bjorn: Jeg har propp i rumpa om vinteren'], 'Kaninen spiser myke klatter rett fra rumpa, og den kan bli syk uten dem.'),
  lyver(['nisse: Bæsjen min er mest gammel mat', 'hest: Sopp vokser i bæsjen min', 'neshorn: Bæsjen min er en oppslagstavle', 'flodhest: Halen min er en bæsjepropell'], 'Tre firedeler av bæsjen vår er vann, og mye av resten er bakterier.'),
  lyver(['vombat: Jeg bæsjer lange pølser', 'ku: Det er VM i å kaste bæsjen min', 'kanin: Jeg spiser min egen bæsj', 'rev: Jeg bæsjer helst høyt oppe'], 'Vombaten bæsjer terninger, 80 til 100 i døgnet. De triller ikke bort fra steinen.'),
];
