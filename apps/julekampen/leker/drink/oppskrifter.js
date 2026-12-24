// Ekte oppskrifter. Kildene står i kilder.md.
//
// del    det som må være med: [vare, mengde i cl], eller antall kvister, klyper eller kuler for det som ikke måles i cl.
//        'kanel|gloggkrydder' betyr at begge er like riktige.
// kan    dette kan også være med uten at det trekker ned
// is     1 = med is i glasset, 0 = uten, 2 = begge deler går
// miks   1 = ristes, 2 = røres, 0 = bare helles, 3 = røres eller bare helles, 4 = ristes eller røres
// glass og pynt: de som passer
// linjer og metode: den ekte oppskriften, så familien kan lage den hjemme
// ord    det gjesten sier. Aldri hva som skal i, bare hvordan den er
const o = (id, navn, alk, ord, del, x) => ({ id, navn, alk: !!alk, ord, del, kan: [], is: 1, miks: 3, glass: [1], pynt: [], ...x });

export const OPPSKRIFTER = [
  // Med alkohol
  o('cosmopolitan', 'Cosmopolitan', 1, 'Rosa, syrlig og elegant.', [['vodka', 4], ['appelsinlikor', 1.5], ['lime', 1.5], ['tranebaer', 3]],
    { is: 2, miks: 1, glass: [0], pynt: [0], bestill: 1, linjer: ['4 cl sitronvodka', '1,5 cl appelsinlikør', '1,5 cl nypresset limejuice', '3 cl tranebærjuice'], metode: 'Rist alt godt med is. Sil over i et stort cocktailglass, og pynt med litt sitronskall.' }),
  o('gintonic', 'Gin tonic', 1, 'Bitter, kald og full av bobler.', [['gin', 5], ['tonic', 12.5]],
    { kan: ['lime', 'sitron'], glass: [1, 3], pynt: [0], bestill: 1, linjer: ['5 cl gin', '10 til 15 cl tonic', 'en skive lime'], metode: 'Fyll et høyt glass med is. Hell i ginen og så tonicen, rør én gang og pynt med lime.' }),
  o('mojito', 'Mojito', 1, 'Grønn, frisk og full av urter.', [['lysrom', 4.5], ['lime', 2], ['sukkerlake', 1], ['mynte', 1], ['sodavann', 6]],
    { glass: [1], pynt: [3], bestill: 1, linjer: ['4,5 cl lys rom', '2 cl nypresset limejuice', '6 kvister mynte', '2 ts sukker', 'kullsyrevann'], metode: 'Bland mynte, sukker og lime i glasset. Ha i en skvett kullsyrevann og fyll opp med is. Hell i rommen, topp med kullsyrevann og rør lett.' }),
  o('margarita', 'Margarita', 1, 'Syrlig og solvarm.', [['tequila', 5], ['appelsinlikor', 2], ['lime', 1.5]],
    { is: 2, miks: 1, glass: [0], pynt: [0], bestill: 1, linjer: ['5 cl tequila', '2 cl appelsinlikør', '1,5 cl nypresset limejuice', 'salt til kanten, om du vil'], metode: 'Rist alt med is, og sil over i et kaldt cocktailglass. Dypp gjerne halve kanten i salt først.' }),
  o('daiquiri', 'Daiquiri', 1, 'Enkel, syrlig og iskald.', [['lysrom', 6], ['lime', 2], ['sukkerlake', 1]],
    { is: 2, miks: 1, glass: [0], pynt: [0], bestill: 1, linjer: ['6 cl lys rom', '2 cl nypresset limejuice', '2 barskjeer finkornet sukker'], metode: 'Rør ut sukkeret i rom og lime. Ha i is og rist godt. Sil over i et kaldt cocktailglass.' }),
  o('negroni', 'Negroni', 1, 'Rød, bitter og bestemt.', [['gin', 3], ['rodbitter', 3], ['vermut', 3]],
    { miks: 2, glass: [2], pynt: [], bestill: 1, linjer: ['3 cl gin', '3 cl rød bitter', '3 cl rød vermut'], metode: 'Hell alt i et lavt glass fylt med is. Rør forsiktig, og pynt med en halv appelsinskive.' }),
  o('whiterussian', 'White Russian', 1, 'Myk, mørk og med noe hvitt på toppen.', [['vodka', 5], ['kaffelikor', 2], ['flote', 3]],
    { glass: [2], pynt: [], bestill: 1, linjer: ['5 cl vodka', '2 cl kaffelikør', '3 cl fløte'], metode: 'Hell vodka og kaffelikør i et lavt glass med is, og rør. La fløten flyte på toppen, og rør den sakte inn.' }),
  o('moscowmule', 'Moscow Mule', 1, 'Sterk på nesa, helst i et kobberkrus.', [['vodka', 4.5], ['ingefaerol', 12], ['lime', 1]],
    { glass: [4], pynt: [0, 3], bestill: 1, linjer: ['4,5 cl vodka', '12 cl ingefærøl', '1 cl nypresset limejuice'], metode: 'Hell vodka og ingefærøl i et krus med is. Ha i limejuicen, rør forsiktig og pynt med en limeskive.' }),
  o('spritz', 'Oransje spritz', 1, 'Solnedgang i et vinglass.', [['musserende', 9], ['aperitiff', 6], ['sodavann', 2]],
    { glass: [3], pynt: [0], bestill: 1, linjer: ['9 cl prosecco', '6 cl oransje aperitiff', 'en skvett kullsyrevann'], metode: 'Bygg alt i et vinglass fylt med is. Rør forsiktig, og pynt med en appelsinskive.' }),
  o('espressomartini', 'Espresso Martini', 1, 'Mørk, med skum, og holder deg våken.', [['vodka', 5], ['kaffelikor', 3], ['kaffe', 3], ['sukkerlake', 1]],
    { is: 2, miks: 1, glass: [0], pynt: [], bestill: 1, linjer: ['5 cl vodka', '3 cl kaffelikør', '1 sterk espresso', '1 cl sukkerlake'], metode: 'Rist alt kraftig med is, og sil over i et kaldt cocktailglass. Pynt med tre kaffebønner.' }),
  o('whiskysour', 'Whisky Sour', 1, 'Gyllen, sur og litt søt.', [['whisky', 4.5], ['sitron', 2.5], ['sukkerlake', 2]],
    { miks: 1, glass: [2], pynt: [1, 0], bestill: 1, linjer: ['4,5 cl bourbon', '2,5 cl nypresset sitronjuice', '2 cl sukkerlake', 'noen dråper eggehvite, om du vil'], metode: 'Rist alt godt med is, og sil over i et lavt glass fylt med is. Pynt med appelsinskive og kirsebær.' }),
  o('cubalibre', 'Cuba Libre', 1, 'Brun, søt og sprudlende.', [['lysrom', 5], ['cola', 12], ['lime', 1]],
    { glass: [1], pynt: [0], bestill: 1, linjer: ['5 cl lys rom', '12 cl cola', '1 cl nypresset limejuice'], metode: 'Hell alt i et høyt glass fylt med is. Pynt med en limebåt.' }),
  o('tequilasunrise', 'Tequila Sunrise', 1, 'Den skal se ut som en soloppgang.', [['tequila', 4.5], ['appelsin', 9], ['grenadine', 1.5]],
    { miks: 0, glass: [1], pynt: [1, 0], bestill: 1, linjer: ['4,5 cl tequila', '9 cl appelsinjuice', '1,5 cl grenadine'], metode: 'Hell tequila og juice i et høyt glass med is. Ha i grenadinen til slutt og la være å røre: den synker og lager soloppgangen.' }),
  o('pinacolada', 'Pina Colada', 1, 'Hvit, kremet og full av palmesus.', [['lysrom', 5], ['kokos', 3], ['ananas', 5]],
    { miks: 1, glass: [1, 3], pynt: [2, 1, 4], bestill: 1, linjer: ['5 cl lys rom', '3 cl kokoskrem', '5 cl ananasjuice'], metode: 'Kjør alt med is i en hurtigmikser. Hell i et stort glass, og server med sugerør, ananas og et kirsebær.' }),
  o('irishcoffee', 'Irish Coffee', 1, 'Varm og mørk, med en hvit dyne.', [['whisky', 5], ['kaffe', 12], ['flote', 5], ['sukkerlake', .5]],
    { is: 0, glass: [5], pynt: [], bestill: 1, linjer: ['5 cl irsk whisky', '12 cl varm kaffe', '5 cl kald fløte', '1 ts sukker'], metode: 'Hell kaffen i et varmt glass, og rør ut whisky og sukker. Hell tykk, kald fløte forsiktig over baksiden av en skje, så den flyter.' }),
  o('mimosa', 'Mimosa', 1, 'Gul og festlig.', [['appelsin', 7.5], ['musserende', 7.5]], { is: 0, glass: [3, 0], pynt: [0] }),
  o('johncollins', 'John Collins', 1, '', [['gin', 4.5], ['sitron', 3], ['sukkerlake', 1.5], ['sodavann', 6]], { glass: [1], pynt: [0, 1] }),
  o('french75', 'French 75', 1, '', [['gin', 3], ['sitron', 1.5], ['sukkerlake', 1.5], ['musserende', 6]], { is: 2, miks: 4, glass: [3, 0], pynt: [0] }),
  o('sidecar', 'Sidecar', 1, '', [['konjakk', 5], ['appelsinlikor', 2], ['sitron', 2]], { is: 2, miks: 1, glass: [0], pynt: [0] }),
  o('norskkaffe', 'Norsk kaffe', 1, '', [['kaffe', 8], ['akevitt', 4], ['sukkerlake', 1], ['flote', 2]], { is: 0, glass: [5], pynt: [] }),
  o('hottoddy', 'Hot Toddy', 1, '', [['whisky', 4], ['honning', 1], ['sitron', 1.5], ['vann', 10]], { is: 0, miks: 2, glass: [5], pynt: [0] }),
  o('glogg', 'Gløgg', 1, '', [['rodvin', 12], ['gloggkrydder', 1], ['sukkerlake', 1.5]], { kan: ['kanel', 'sitron', 'appelsin', 'konjakk', 'akevitt', 'ingefaer', 'honning'], is: 0, glass: [5], pynt: [5] }),
  o('garibaldi', 'Garibaldi', 1, '', [['rodbitter', 4.5], ['appelsin', 12]], { glass: [1], pynt: [0] }),
  o('americano', 'Americano', 1, '', [['rodbitter', 3], ['vermut', 3], ['sodavann', 2]], { glass: [2, 1], pynt: [0] }),
  o('karsk', 'Kaffekarsk', 1, '', [['kaffe', 8], ['vodka|akevitt', 6]], { kan: ['sukkerlake'], is: 0, glass: [5], pynt: [] }),
  // Uten alkohol
  o('virginmojito', 'Alkoholfri mojito', 0, 'Grønn og sprudlende, uten sprit.', [['mynte', 1], ['lime', 1], ['sukkerlake', .5], ['sodavann', 14]],
    { glass: [1], pynt: [3, 4], bestill: 1, linjer: ['6 friske mynteblader', '1 cl limejuice', '1 ts brunt sukker', '14 cl kullsyrevann, gjerne med sitronsmak'], metode: 'Knus mynte, lime og sukker lett i et høyt glass. Fyll opp med knust is, hell i kullsyrevannet sakte og rør et par ganger.' }),
  o('shirleytemple', 'Shirley Temple', 0, 'Rosa og boblende, med et bær på toppen.', [['ingefaerol', 16.5], ['grenadine', .75], ['sitron|lime', 1]],
    { glass: [1], pynt: [1, 0], bestill: 1, linjer: ['16,5 cl ingefærbrus', '0,75 cl grenadine', '1 cl nypresset sitronjuice'], metode: 'Hell alt i et høyt, kaldt glass, og fyll opp med is. Pynt med sitronskive og kirsebær.' }),
  o('kakao', 'Varm kakao med krem', 0, 'Varm, brun og med en sky på toppen.', [['kakao', 16], ['flote', 4]],
    { kan: ['kanel', 'sukkerlake'], is: 0, glass: [5], pynt: [5], bestill: 1, linjer: ['8 dl helmelk', '3 ss kakao', '1 ss sukker', '100 g melkesjokolade', '2 dl kremfløte'], metode: 'Til fire kopper: Rør kakao og sukker glatt med litt av melken. Varm opp med resten, og smelt sjokoladen i uten at det koker. Topp med lettpisket krem.' }),
  o('eplemost', 'Varm eplemost med kanel', 0, 'Varm frukthage med litt jul i.', [['eplemost', 14], ['kanel|gloggkrydder', 1]],
    { kan: ['honning', 'ingefaer', 'kanel', 'gloggkrydder', 'sitron'], is: 0, glass: [5], pynt: [5], bestill: 1, linjer: ['8 dl eplemost', '1 kanelstang', '2 cm frisk ingefær', '2 nellikspiker og 1 ts hel kardemomme', '1 ss honning'], metode: 'Til seks kopper: Varm mosten med krydderet til rett under kokepunktet. La det trekke i minst fem minutter, og rør inn honningen.' }),
  o('solbaertoddy', 'Solbærtoddy', 0, 'Lilla og varm, god for halsen.', [['solbaer', 4], ['vann', 16]],
    { kan: ['honning', 'ingefaer', 'eplemost', 'sukkerlake', 'kanel'], is: 0, glass: [5], pynt: [5, 0], bestill: 1, linjer: ['0,5 dl solbærsaft', '2 dl kokende vann'], metode: 'Hell saften i en stor kopp som tåler varme, og fyll på med det varme vannet. Server med en gang.' }),
  o('askepott', 'Askepott', 0, 'Tre slags frukt, bobler og et eventyr.', [['sitron', 3], ['appelsin', 3], ['ananas', 3], ['ingefaerol', 15], ['grenadine', .5]],
    { glass: [1], pynt: [1, 0, 4], bestill: 1, linjer: ['3 cl sitronjuice', '3 cl appelsinjuice', '3 cl ananasjuice', '1 ts grenadine', '15 cl ingefærbrus'], metode: 'Rør sammen juice og grenadine i et høyt glass. Fyll glasset halvfullt med is, og topp med ingefærbrus.' }),
  o('virgincolada', 'Alkoholfri pina colada', 0, 'Hvit, kremet og rett fra stranda.', [['ananas', 7.5], ['kokos', 5]],
    { kan: ['lime', 'eplemost', 'sukkerlake'], miks: 1, glass: [1, 3], pynt: [2, 1, 4], bestill: 1, linjer: ['7,5 cl ananasjuice', '5 cl kokoskrem', 'saften av 1 lime', '3 ss eplejuice', '1 ts sukkerlake'], metode: 'Kjør alt glatt i en hurtigmikser med en liten håndfull is. Hell i et stort glass, og pynt med ananas.' }),
  o('virginmule', 'Alkoholfri mule', 0, 'Den river litt i nesa, helt uten sprit.', [['ingefaerol', 12], ['lime', 2], ['sukkerlake|mynte', 1]],
    { kan: ['mynte', 'sukkerlake', 'ingefaer'], glass: [4], pynt: [3, 0], bestill: 1, linjer: ['12 cl ingefærøl uten alkohol', '2 cl nypresset limejuice', '2 cl myntesirup, eller sukkerlake og frisk mynte'], metode: 'Rør lime og sirup sammen i et krus. Fyll opp med knust is og topp med ingefærøl. Pynt med lime og mynte.' }),
  o('limonade', 'Limonade med bobler', 0, 'Gul og sur, men snill.', [['sitron', 4], ['sukkerlake', 3], ['sodavann', 10]],
    { kan: ['mynte'], glass: [1], pynt: [0, 4, 3], bestill: 1, linjer: ['8 sitroner', '225 g sukker', '9 dl kullsyrevann', 'rikelig med is'], metode: 'Til en stor mugge, omtrent åtte glass: Press sitronene, og rør juicen med sukkeret til alt er løst. Fyll mugga med is, hell over sitronblandingen, og topp med kullsyrevann.' }),
  o('ingefaertoddy', 'Ingefærtoddy', 0, 'Varm og sterk, uten en dråpe sprit.', [['vann', 14], ['ingefaer', 1], ['honning', 1], ['sitron', .5]],
    { is: 0, miks: 3, glass: [5], pynt: [0], bestill: 1, linjer: ['2,5 dl vann', '3 til 4 cm frisk ingefær', '1,5 ts honning', 'litt sitronjuice'], metode: 'Skjær ingefæren i tynne skiver, og knus dem lett i koppen. Hell på kokende vann, rør inn honning og sitron, og la det trekke noen minutter.' }),
  o('iskaffe', 'Kaffe med vaniljeis', 0, 'Varm og kald på én gang.', [['kaffe', 12], ['vaniljeis', 2]],
    { kan: ['flote'], is: 2, glass: [1, 5], pynt: [4], bestill: 1, linjer: ['1 l sterk kaffe', '0,5 l vaniljeis'], metode: 'Til fire glass: Legg en kule is i et høyt glass, og hell kaffen sakte over til glasset er halvfullt. Ha i en kule til, og fyll opp med kaffe.' }),
  o('barneglogg', 'Alkoholfri gløgg', 0, 'Varm og mørk, det lukter jul.', [['solbaer', 7], ['eplemost', 7], ['kanel|gloggkrydder', 1]],
    { kan: ['kanel', 'gloggkrydder', 'ingefaer', 'vann'], is: 0, glass: [5], pynt: [5], bestill: 1, linjer: ['5 dl solbærsaft', '5 dl eplemost', '1 kanelstang', '1 bit frisk ingefær', '5 nellikspiker', 'mandler og rosiner'], metode: 'Til seks kopper: Varm saft og most med krydderet, og la det trekke. Ta ut krydderet, og ha i mandler og rosiner.' }),
  o('julekakao', 'Julekakao', 0, '', [['kakao', 16], ['flote', 5], ['kanel|gloggkrydder', 1]], { is: 0, glass: [5], pynt: [5] }),
  o('brusmedis', 'Brus med is', 0, '', [['cola|julebrus', 12], ['vaniljeis', 2]], { is: 2, glass: [1], pynt: [4, 1] }),
];
export const OPPSKRIFT = Object.fromEntries(OPPSKRIFTER.map((x) => [x.id, x]));
export const BESTILLES = OPPSKRIFTER.filter((x) => x.bestill);
// Navnet midt i en setning: egennavn beholder den store bokstaven, resten får liten («en gin tonic», «en Cosmopolitan»)
const LITEN = new Set('gintonic spritz norskkaffe glogg karsk virginmojito kakao eplemost solbaertoddy virgincolada virginmule limonade ingefaertoddy iskaffe barneglogg julekakao brusmedis'.split(' '));
export const midt = (r) => (LITEN.has(r.id) ? r.navn[0].toLowerCase() + r.navn.slice(1) : r.navn);
