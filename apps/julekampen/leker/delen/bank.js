// Tingene og delene. Første svar er riktig. Navnene på delene er de samme som i modell.py, og kildene står i kilder.md.
const TING = {
  dor: ['døra', '#7a4a86', {
    terskel: [['Terskel', 'Gerikt', 'Fotlist', 'Dørspeil'], 'Terskelen er bunnen av karmen og tetter mot trekk under døra.'],
    karm: [['Karm', 'Terskel', 'Dørblad', 'Hengsel'], 'Karmen er den faste ramma som dørbladet er hengslet i.'],
    hengsel: [['Hengsler', 'Låskasser', 'Dørvridere', 'Sluttstykker'], 'Hengslene fester døra til karmen og lar den svinge.'],
    vrider: [['Dørvrider', 'Dørpumpe', 'Hengsel', 'Sluttstykke'], 'Dørvrideren trekker inn låsefallen når du trykker den ned.'],
    fylling: [['Fylling', 'Sprosse', 'Gerikt', 'Terskel'], 'Fyllingen, også kalt dørspeil, er plata mellom rammetrærne i døra.'],
    brev: [['Brevsprekk', 'Kikkhull', 'Nøkkelhull', 'Luftventil'], 'Gjennom brevsprekken havner posten rett på gulvet i gangen.'] }],
  bil: ['bilen', '#1f7f86', {
    panser: [['Panser', 'Støtfanger', 'Skjerm', 'Bagasjelokk'], 'Panseret er lokket over motorrommet på en bil som denne.'],
    stotfanger: [['Støtfanger', 'Spoiler', 'Grill', 'Skjerm'], 'Støtfangeren tar imot små støt, så karosseriet slipper skade.'],
    kapsel: [['Hjulkapsel', 'Bremseskive', 'Støtdemper', 'Dekk'], 'Hjulkapselen pynter og beskytter midten av hjulet.'],
    skjerm: [['Skjerm', 'Panser', 'Støtfanger', 'Spoiler'], 'Skjermen hvelver seg over hjulet og stopper spruten.'],
    visker: [['Vindusviskere', 'Antenner', 'Spylerdyser', 'Solskjermer'], 'Viskerne sveiper regn og snø av frontruta.'],
    takgrind: [['Takgrind', 'Veltebøyle', 'Soltak', 'Hengerfeste'], 'På takgrinda får du med deg det som ikke får plass inni, som et juletre.'] }],
  sykkel: ['sykkelen', '#c25a3a', {
    eiker: [['Eiker', 'Felger', 'Vaiere', 'Ventiler'], 'Eikene er tynne stenger som holder felgen rundt navet.'],
    gaffel: [['Gaffel', 'Krankarm', 'Styrestem', 'Sadelstolpe'], 'Gaffelen holder forhjulet og svinger med styret.'],
    skjerm: [['Skjermer', 'Felger', 'Dekk', 'Kjedekasser'], 'Skjermene fanger spruten, så du slipper stripe på ryggen.'],
    brett: [['Bagasjebrett', 'Støttehjul', 'Kjedekasse', 'Sadelstolpe'], 'På bagasjebrettet sitter veska, og av og til en venn.'],
    krank: [['Krankarmer', 'Girører', 'Bremseklosser', 'Styrestem'], 'Krankarmene går fra pedalene inn til kranken.'],
    felg: [['Felg', 'Nav', 'Eike', 'Slange'], 'Felgen er metallringen som dekket sitter på.'] }],
  seilbat: ['seilbåten', '#2a78a8', {
    bom: [['Bom', 'Mast', 'Rorkult', 'Kjøl'], 'Bommen strekker ut storseilet nederst. Pass hodet når den svinger.'],
    fokk: [['Fokk', 'Storseil', 'Spinnaker', 'Mesan'], 'Fokken er det trekantede seilet foran masta.'],
    kjol: [['Kjøl', 'Ror', 'Dekk', 'Bom'], 'Den tunge kjølen hindrer at båten velter og driver sidelengs.'],
    ror: [['Ror', 'Kjøl', 'Anker', 'Mast'], 'Roret bakerst snur båten når du styrer.'],
    rorkult: [['Rorkult', 'Pullert', 'Fender', 'Bom'], 'Rorkulten er spaken du styrer roret med.'],
    vant: [['Vant', 'Skjøter', 'Årer', 'Fendere'], 'Vantene er vaierne som støtter masta fra sidene.'] }],
  fiolin: ['fiolinen', '#2f5f9a', {
    stol: [['Stol', 'Sadel', 'Benk', 'Krakk'], 'Stolen bærer strengene og sender svingningene ned i kassa.'],
    holder: [['Strengeholder', 'Gripebrett', 'Hakebrett', 'Stemmeskrue'], 'I strengeholderen er strengene festet nederst.'],
    gripebrett: [['Gripebrett', 'Hakebrett', 'Strengeholder', 'Lokk'], 'Fingrene trykker strengene mot gripebrettet for å lage ulike toner.'],
    skrue: [['Stemmeskruer', 'Strengeholdere', 'Stoler', 'Klaffer'], 'Med stemmeskruene strammer du strengene til tonen er ren.'],
    hake: [['Hakebrett', 'Gripebrett', 'Strengeholder', 'Skulderstøtte'], 'Her hviler haken, så venstre hånd er fri til å spille.'],
    fhull: [['F-hull', 'S-spor', 'C-bue', 'Lydpinner'], 'Hullene er formet som bokstaven f og slipper lyden ut.'] }],
  hus: ['huset', '#3a7f5a', {
    mone: [['Møne', 'Gesims', 'Takskjegg', 'Grunnmur'], 'Mønet er den øverste kanten, der de to takflatene møtes.'],
    renne: [['Takrenne', 'Vindski', 'Møne', 'Sprosse'], 'Takrenna samler regnvannet fra taket.'],
    vindski: [['Vindskier', 'Takrenner', 'Geriktlister', 'Mønepanner'], 'Vindskiene beskytter kanten av taket på gavlsida mot vind og vann.'],
    mur: [['Grunnmur', 'Brannmur', 'Gavl', 'Levegg'], 'Hele huset hviler på grunnmuren.'],
    gavl: [['Gavl', 'Kvist', 'Møne', 'Karnapp'], 'Gavlen er endeveggen opp mot spissen av taket.'],
    sprosse: [['Sprosser', 'Vindskier', 'Karmer', 'Skodder'], 'Sprossene deler vinduet i små ruter.'] }],
  hest: ['hesten', '#4a76b8', {
    man: [['Man', 'Hale', 'Kode', 'Hovskjegg'], 'Manen er håret langs nakken. På fjordhester klippes den gjerne kort.'],
    hov: [['Hover', 'Klover', 'Labber', 'Koder'], 'Hoven er av horn, omtrent som neglene våre.'],
    mule: [['Mule', 'Manke', 'Tryne', 'Bringe'], 'Mulen er den myke munndelen på hesten.'],
    manke: [['Manke', 'Mule', 'Kode', 'Bringe'], 'Manken er overgangen fra hals til rygg. Der måles høyden på hesten.'],
    kode: [['Koder', 'Muler', 'Hover', 'Manker'], 'Koden er delen av foten rett over hoven.'] }],
  laks: ['laksen', '#8a4a5a', {
    ryggfinne: [['Ryggfinne', 'Gattfinne', 'Halefinne', 'Brystfinne'], 'Ryggfinnen holder fisken stødig i vannet.'],
    fettfinne: [['Fettfinne', 'Gattfinne', 'Brystfinne', 'Bukfinne'], 'Den lille fettfinnen uten finnestråler er et kjennetegn på laksefisk.'],
    gjellelokk: [['Gjellelokk', 'Kjevebein', 'Svelg', 'Brystfinne'], 'Gjellelokket beskytter gjellene, som fisken puster med.'],
    sidelinje: [['Sidelinje', 'Ryggrad', 'Finnestråle', 'Gjellebue'], 'Med sidelinja kjenner fisken bevegelser i vannet rundt seg.'],
    gattfinne: [['Gattfinne', 'Fettfinne', 'Ryggfinne', 'Brystfinne'], 'Gattfinnen sitter under buken, bak tarmåpningen.'],
    brystfinne: [['Brystfinne', 'Ryggfinne', 'Fettfinne', 'Halefinne'], 'Fisken har to brystfinner, en på hver side rett bak gjellelokket.'] }],
  blomst: ['blomsten', '#2f7f78', {
    pollen: [['Støvbærere', 'Begerblader', 'Kronblader', 'Frøemner'], 'Støvbærerne, også kalt pollenbærere, er hanndelene og lager pollenet.'],
    arr: [['Arr', 'Pollenknapp', 'Begerblad', 'Rotknoll'], 'Arret er toppen av hunndelen. Der skal pollenet lande.'],
    kronblad: [['Kronblader', 'Begerblader', 'Støvbærere', 'Frøblader'], 'De fargerike kronbladene lokker til seg insekter.'],
    begerblad: [['Begerblader', 'Kronblader', 'Støvbærere', 'Barnåler'], 'De grønne begerbladene beskytter blomsten mens den er knopp.'],
    nerve: [['Midtnerver', 'Pollentråder', 'Kronblader', 'Røtter'], 'Midtnerven frakter vann og næring og stiver av bladet.'] }],
  sko: ['støvelen', '#3a6fa0', {
    tunge: [['Pløse', 'Hempe', 'Såle', 'Hælkappe'], 'Pløsen, også kalt tunge, beskytter vrista mot lissene.'],
    hempe: [['Hempe', 'Malje', 'Pløse', 'Spenne'], 'Hempa er løkka du drar i når støvelen skal på.'],
    maljer: [['Maljer', 'Nagler', 'Hemper', 'Spenner'], 'Maljene forsterker hullene som lissene går gjennom.'],
    taahette: [['Tåhette', 'Hælkappe', 'Pløse', 'Skaft'], 'Tåhetta dekker og verner spissen av skoen.'],
    hael: [['Hæl', 'Skaft', 'Pløse', 'Tåhette'], 'Hælen løfter bakfoten og gir godt feste i bratta.'] }],
  symaskin: ['symaskinen', '#a85a78', {
    trykkfot: [['Trykkfot', 'Fotpedal', 'Fingerbøl', 'Sveiv'], 'Trykkfoten holder stoffet på plass mens nåla syr.'],
    snelle: [['Trådsnelle', 'Fingerbøl', 'Håndhjul', 'Nålepute'], 'Overtråden vikler seg av trådsnella på toppen.'],
    hjul: [['Håndhjul', 'Trådsnelle', 'Trykkfot', 'Skyttel'], 'Håndhjulet går rundt og flytter nåla opp og ned.'],
    sveiv: [['Sveiv', 'Skyttel', 'Trykkfot', 'Snelle'], 'Før strømmen kom, ble symaskiner drevet med sveiv eller fot.'] }],
  fly: ['flyet', '#4a5fb0', {
    balanse: [['Balanseror', 'Høyderor', 'Sideror', 'Halefinne'], 'Balanserorene ytterst på vingene får flyet til å krenge.'],
    flaps: [['Flaps', 'Sideror', 'Høyderor', 'Meier'], 'Flapsene gir ekstra løft når flyet går sakte, som ved landing.'],
    sideror: [['Sideror', 'Balanseror', 'Høyderor', 'Flaps'], 'Sideroret svinger nesa på flyet mot høyre eller venstre.'],
    hoyderor: [['Høyderor', 'Sideror', 'Balanseror', 'Flaps'], 'Høyderoret får nesa på flyet opp eller ned.'],
    understell: [['Understell', 'Halefinne', 'Vingestag', 'Lasterom'], 'Understellet bærer flyet på bakken og tar støtet i landingen.'],
    propell: [['Propell', 'Turbin', 'Rotor', 'Vifterem'], 'Propellen skrur seg gjennom lufta og drar flyet framover.'] }],
  ski: ['skiutstyret', '#5a4f9a', {
    trinse: [['Trinse', 'Pigg', 'Stropp', 'Binding'], 'Trinsa hindrer staven i å synke dypt i snøen.'],
    pigg: [['Pigg', 'Trinse', 'Binding', 'Stropp'], 'Piggen gir staven feste i hardt føre.'],
    binding: [['Bindinger', 'Trinser', 'Skitupper', 'Stropper'], 'Bindingene holder skoene fast til skiene.'],
    reim: [['Stropper', 'Trinser', 'Bindinger', 'Pigger'], 'Stroppene fører kraften fra hendene ned i stavene.'],
    tupp: [['Skitupper', 'Skispenn', 'Trinser', 'Bindinger'], 'Skituppen er bøyd opp, så skia glir over snøen i stedet for ned i den.'] }],
};
// Disse svarene står i flertall, og da spør vi om «disse delene»
const FLERE = 'Hengsler Skjermer Vindusviskere Eiker Krankarmer Vant Stemmeskruer F-hull Vindskier Sprosser Hover Koder Støvbærere Kronblader Begerblader Midtnerver Maljer Flaps Høyderor Bindinger Stropper Skitupper'.split(' ');
export const NAVN = Object.keys(TING), FARGE = Object.fromEntries(NAVN.map(t => [t, TING[t][1]]));
export const BANK = NAVN.flatMap(t => Object.entries(TING[t][2]).map(([del, [valg, fordi]]) => ({ ting: t, del, av: TING[t][0], valg, fordi, flere: FLERE.includes(valg[0]) })));
