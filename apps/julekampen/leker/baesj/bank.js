// Bæsj på ett døgn, fersk vekt uten tiss. kg er et typisk tall fra kildene i kilder.md, og vis er det som står på skiltet.
// kg: null betyr at vi ikke fant noe godt tall. Da er dyret bare med i hvem-spørsmålene, og haug er en fri størrelse til tegningen (ikke fakta).
// form: ruke, kuler, perler, terninger, klatt, polse, sprut, krill eller sand. kjeledyr: nummeret i felles/dyr/dyr.js når dyret hentes derfra.
export const DYR = {
  elefant: { navn: 'Elefant', den: 'elefanten', kg: 100, vis: '100 kilo', form: 'kuler', farge: '#7a5a34' },
  ku: { navn: 'Ku', den: 'kua', kg: 40, vis: '40 kilo', form: 'klatt', farge: '#5f4a22' },
  neshorn: { navn: 'Neshorn', den: 'neshornet', kg: 20, vis: '20 kilo', form: 'kuler', farge: '#6a4c2a' },
  flodhest: { navn: 'Flodhest', den: 'flodhesten', kg: 17, vis: '17 kilo', form: 'klatt', farge: '#4f4a24' },
  hest: { navn: 'Hest', den: 'hesten', kg: 15, vis: '15 kilo', form: 'kuler', farge: '#96703a' },
  panda: { navn: 'Panda', den: 'pandaen', kg: 12, vis: '12 kilo', form: 'polse', farge: '#8c8a3a' },
  gris: { navn: 'Gris', den: 'grisen', kg: 3, vis: '3 kilo', form: 'polse', farge: '#6b4326', kjeledyr: 6 },
  sau: { navn: 'Sau', den: 'sauen', kg: 2, vis: '2 kilo', form: 'perler', farge: '#4a3420' },
  gaas: { navn: 'Gås', den: 'gåsa', kg: .7, vis: '700 gram', form: 'polse', farge: '#6f7a34' },
  hund: { navn: 'Hund', den: 'hunden', kg: .35, vis: '350 gram', form: 'ruke', farge: '#7b4a22', kjeledyr: 0 },
  nisse: { navn: 'Menneske', den: 'et menneske', kg: .13, vis: '130 gram', form: 'ruke', farge: '#80502a' },
  hone: { navn: 'Høne', den: 'høna', kg: .12, vis: '120 gram', form: 'sprut', farge: '#8a7350' },
  kanin: { navn: 'Kanin', den: 'kaninen', kg: .09, vis: '90 gram', form: 'perler', farge: '#8a6a3c', kjeledyr: 7 },
  katt: { navn: 'Katt', den: 'katten', kg: .04, vis: '40 gram', form: 'polse', farge: '#5d3d24', kjeledyr: 1 },
  mus: { navn: 'Mus', den: 'musa', kg: .001, vis: '1 gram', form: 'perler', farge: '#3b2a1c' },
  // Bare i hvem-spørsmålene
  blaahval: { navn: 'Blåhval', den: 'blåhvalen', kg: null, vis: '', haug: 200, form: 'krill', farge: '#e8693a' },
  papegoyefisk: { navn: 'Papegøyefisk', den: 'papegøyefisken', kg: null, vis: '', haug: 1, form: 'sand', farge: '#f0dcae' },
  pingvin: { navn: 'Pingvin', den: 'pingvinen', kg: null, vis: '', haug: .15, form: 'sprut', farge: '#f1e6e0' },
  vombat: { navn: 'Vombat', den: 'vombaten', kg: null, vis: '', haug: 1, form: 'terninger', farge: '#5e4326' },
  dovendyr: { navn: 'Dovendyr', den: 'dovendyret', kg: null, vis: '', haug: 1, form: 'perler', farge: '#5a4428' },
  bjorn: { navn: 'Bjørn', den: 'bjørnen', kg: null, vis: '', haug: 3, form: 'ruke', farge: '#4c3222' },
  sjiraff: { navn: 'Sjiraff', den: 'sjiraffen', kg: null, vis: '', haug: 8, form: 'perler', farge: '#5b4023' },
  elg: { navn: 'Elg', den: 'elgen', kg: null, vis: '', haug: 5, form: 'perler', farge: '#6a4a28', kjeledyr: 5 },
  rev: { navn: 'Rev', den: 'reven', kg: null, vis: '', haug: .1, form: 'polse', farge: '#5a3c26', kjeledyr: 2 },
};

// Riktig svar står alltid først. I mest-spørsmålene står resten i synkende rekkefølge.
const mest = (valg, fordi) => ({ type: 'mest', valg, fordi });
// skilt: en kort tekst som passer på skiltet når det riktige dyret slipper sin
// spis: haugen blir spist opp i avsløringen. 1: dyret spiser den selv. 2: ungen spiser moras. Feilsvarene er dyr som helt sikkert ikke gjør det
const hvem = (spm, valg, skilt, fordi, spis = 0) => ({ type: 'hvem', spm, valg, skilt, fordi, ...(spis && { spis }) });

export const BANK = [
  // Elefanten vinner
  mest(['elefant', 'ku', 'hund', 'katt'], 'Elefanten bæsjer rundt 100 kilo i døgnet, omtrent like mye som 300 hunder til sammen.'),
  mest(['elefant', 'hest', 'gris', 'gaas'], 'Elefanten går på do 10 til 20 ganger i døgnet, og hver gang lander det flere kilo.'),
  mest(['elefant', 'panda', 'sau', 'nisse'], 'Elefantbæsj er så full av plantefiber at folk vasker den og lager papir av den.'),
  mest(['elefant', 'ku', 'gaas', 'mus'], 'Det trengs omtrent 100\u00a0000 mus for å lage like mye bæsj som én elefant.'),
  mest(['elefant', 'flodhest', 'sau', 'kanin'], 'Forskere i Kenya talte over 13\u00a0000 biller i én klump elefantbæsj etter bare én natt.'),
  mest(['elefant', 'neshorn', 'gris', 'hund'], 'Frø kan reise opptil 65 kilometer inni en elefant før de lander i en varm møkkhaug.'),
  // Kua vinner
  mest(['ku', 'gris', 'gaas', 'hone'], 'Omtrent 85 prosent av ei kuruke er vann. Derfor sier det klask og ikke dunk.'),
  mest(['ku', 'gris', 'hund', 'katt'], 'Kua slipper rundt 12 kuruker i døgnet. Hver av dem veier omtrent like mye som en nyfødt baby.'),
  mest(['ku', 'sau', 'hund', 'katt'], 'Kubæsj kan bli til strøm: I biogassanlegg lager bakterier gass av den.'),
  mest(['ku', 'gris', 'gaas', 'kanin'], 'Mange steder i verden former folk kubæsj til flate kaker, tørker dem og fyrer med dem.'),
  mest(['ku', 'gris', 'nisse', 'katt'], 'Ei melkeku kan drikke over 100 liter vann i døgnet, så det er ikke rart at det plasker.'),
  // Neshornet vinner
  mest(['neshorn', 'sau', 'nisse', 'katt'], 'Neshornet spiser over 50 kilo planter i døgnet, og over 20 kilo kommer ut igjen bak.'),
  mest(['neshorn', 'gris', 'gaas', 'nisse'], 'Neshornet legger igjen over 20 kilo i døgnet. Det er omtrent det en seksåring veier.'),
  mest(['neshorn', 'gaas', 'kanin', 'mus'], 'Når neshornet er ferdig, sparker det gjerne møkka utover med bakbeina.'),
  mest(['neshorn', 'gris', 'hone', 'katt'], 'Neshornbæsj er et matfat for møkkbiller, fugler og til og med små manguster.'),
  // Hesten vinner
  mest(['hest', 'sau', 'hone', 'katt'], 'Hestebæsj kalles hestepærer, og en hest legger igjen rundt fem tonn av dem i året.'),
  mest(['hest', 'sau', 'kanin', 'mus'], 'Rundt år 1900 la hestene i New York igjen over 1000 tonn møkk hver eneste dag.'),
  mest(['hest', 'gaas', 'nisse', 'mus'], 'Før bilene kom, fant gråspurvene i byen mye mat i hestepærene på gata.'),
  mest(['hest', 'hund', 'katt', 'mus'], 'Sjampinjong har lenge vært dyrket i en blanding av hestemøkk og halm. God appetitt!'),
  // Pandaen vinner
  mest(['panda', 'sau', 'hund', 'mus'], 'Pandaen får bare nytte av 17 prosent av bambusen. Resten kommer ut som bæsj.'),
  mest(['panda', 'gaas', 'nisse', 'katt'], 'Pandaen spiser bambus i opptil 14 timer om dagen, så det må jo komme noe ut.'),
  mest(['panda', 'sau', 'nisse', 'mus'], 'Pandaen bæsjer mer på ett døgn enn et menneske gjør på to måneder.'),
  mest(['panda', 'gaas', 'hone', 'mus'], 'Pandaen bæsjer 10 til 15 kilo i døgnet. En toåring veier omtrent like mye.'),
  // Flodhesten vinner
  mest(['flodhest', 'sau', 'hone', 'mus'], 'Flodhesten spiser opptil 40 kilo gress på én natt, og mye av det havner i elva.'),
  mest(['flodhest', 'sau', 'hund', 'katt'], 'I Mara-elva i Øst-Afrika slipper flodhestene ut 36 tonn bæsj hvert eneste døgn.'),
  mest(['flodhest', 'gaas', 'hone', 'katt'], 'Ei lita høne lager nesten like mye bæsj i døgnet som et voksent menneske.'),
  // Grisen vinner
  mest(['gris', 'nisse', 'katt', 'mus'], 'Grisen er renslig: Får den god plass, velger den seg en fast dokrok langt fra senga.'),
  mest(['gris', 'hund', 'katt', 'mus'], 'En slaktegris lager rundt 3 kilo i døgnet. Ei purke lager over dobbelt så mye.'),
  // Sauen vinner
  mest(['sau', 'nisse', 'katt', 'mus'], 'På Island blir julekjøttet gjerne røykt over tørket sauebæsj. God jul!'),
  mest(['sau', 'hone', 'katt', 'mus'], 'Sauen slipper rundt 1000 små perler i døgnet. Forskere i Skottland har faktisk talt dem.'),
  // Gåsa overrasker
  mest(['gaas', 'nisse', 'katt', 'mus'], 'En stor gås kan bæsje hvert tjuende minutt og lager fem ganger så mye som et menneske.'),
  mest(['gaas', 'hone', 'katt', 'mus'], 'På Svalbard spiser reinsdyrene gåsebæsj, og de velger den gjerne framfor plantene.'),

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
];
