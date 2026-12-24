// Varene i baren. Brukes av server, mobil, TV og scene: bare rene data, ingen import.
//
// farge   fargen på væsken (den som legges i glasset)
// klar    0 = helt tett (fløte), 1 = klar som vann
// smak    0 til 1 per mål: sott surt bittert sterkt salt kremet boble frukt urt krydder
// flaske  hvilken flaske i hylla:
//   0 høy og slank          (vodka, gin, akevitt)
//   1 bred med korte skuldre (rom, whisky, konjakk, tequila)
//   2 rund mage, lang hals   (likører, sirup)
//   3 liten brusflaske       (tonic, cola, julebrus …)
//   4 vinflaske              (rødvin, musserende, vermut, bitter)
//   5 karaffel med håndtak   (juice, saft, kaffe, kakao, varmt vann)
//   6 melkeflaske, vid tut   (fløte, kokoskrem, vaniljeis, rømme)
//   7 krukke med lokk        (honning, krydder, urter, brunost, sild …)
// etikett fargen på etiketten og korken
// kort    navnet på mobilen (får plass på en knapp)
// mal     hva ett trykk er: 'cl' = 2 cl, ellers teksten som vises («1 klype»)
const smak = (o) => ({ sott: 0, surt: 0, bittert: 0, sterkt: 0, salt: 0, kremet: 0, boble: 0, frukt: 0, urt: 0, krydder: 0, ...o });
const v = (id, navn, slag, farge, klar, flaske, etikett, s, x) => ({ id, navn, slag, farge, klar, flaske, etikett, kort: navn, mal: 'cl', smak: smak(s), ...x });

export const VARER = [
  // Sprit
  v('vodka', 'Vodka', 'sprit', '#dff1fb', .96, 0, '#3f8fd6', { sterkt: 1 }),
  v('gin', 'Gin', 'sprit', '#d3f2ea', .95, 0, '#2f9e7a', { sterkt: .95, urt: .5, bittert: .08 }),
  v('lysrom', 'Lys rom', 'sprit', '#f6efc9', .94, 1, '#e8e2d0', { sterkt: .9, sott: .14 }),
  v('morkrom', 'Mørk rom', 'sprit', '#a4551c', .8, 1, '#5b2b12', { sterkt: .92, sott: .22, krydder: .35 }),
  v('tequila', 'Tequila', 'sprit', '#f3dc94', .92, 1, '#4f9a3d', { sterkt: .95, urt: .3, krydder: .1 }),
  v('whisky', 'Whisky', 'sprit', '#d1811f', .84, 1, '#7a1f1c', { sterkt: .98, krydder: .3, sott: .08 }),
  v('konjakk', 'Konjakk', 'sprit', '#b8601a', .82, 1, '#c9a24a', { sterkt: .95, frukt: .25, sott: .12, krydder: .15 }),
  v('akevitt', 'Akevitt', 'sprit', '#e9cf77', .9, 0, '#b3261e', { sterkt: .98, krydder: .6, urt: .25 }),
  // Likør, vin og bitter
  v('appelsinlikor', 'Appelsinlikør', 'likør', '#ffb23e', .9, 2, '#e8701a', { sterkt: .6, sott: .62, frukt: .6, bittert: .06 }, { kort: 'Appelsin-likør' }),
  v('kaffelikor', 'Kaffelikør', 'likør', '#3a1c10', .3, 2, '#d9a441', { sterkt: .38, sott: .8, bittert: .22 }, { kort: 'Kaffelikør' }),
  v('vermut', 'Rød vermut', 'likør', '#8e2426', .72, 4, '#c8a14a', { sterkt: .32, sott: .5, bittert: .24, urt: .45, krydder: .2 }),
  v('rodbitter', 'Rød bitter', 'likør', '#e3132c', .82, 4, '#f3efe2', { sterkt: .45, bittert: .95, sott: .5, urt: .3, frukt: .15 }),
  v('aperitiff', 'Oransje aperitiff', 'likør', '#ff6a1f', .86, 4, '#1f3f7a', { sterkt: .2, bittert: .45, sott: .55, frukt: .4, urt: .15 }, { kort: 'Oransje aperitiff' }),
  v('musserende', 'Musserende vin', 'likør', '#f7e08a', .92, 4, '#d8b24c', { sterkt: .22, surt: .2, sott: .1, boble: .85, frukt: .3 }, { kort: 'Musserende vin' }),
  v('rodvin', 'Rødvin', 'likør', '#6d1029', .5, 4, '#efe6cf', { sterkt: .24, surt: .18, bittert: .2, frukt: .45 }),
  // Blandevann og varmt
  v('tonic', 'Tonic', 'blande', '#e6f7ff', .97, 3, '#f2c61f', { boble: .95, bittert: .24, sott: .3 }),
  v('sodavann', 'Kullsyrevann', 'blande', '#e9fbff', .99, 3, '#39a9e0', { boble: 1 }, { kort: 'Kullsyre-vann' }),
  v('cola', 'Cola', 'blande', '#4a210f', .4, 3, '#d9202a', { boble: .85, sott: .5, surt: .14, krydder: .2 }),
  v('julebrus', 'Julebrus', 'blande', '#d2283a', .75, 3, '#1f8a46', { boble: .85, sott: .58, frukt: .5, surt: .06 }),
  v('ingefaerol', 'Ingefærøl', 'blande', '#efcf83', .8, 3, '#b0672a', { boble: .85, sott: .42, krydder: .6, surt: .08 }, { kort: 'Ingefærøl' }),
  v('kaffe', 'Sterk kaffe', 'blande', '#2a140b', .15, 5, '#8b5a34', { bittert: .62 }, { varm: true }),
  v('kakao', 'Varm kakao', 'blande', '#6f3d22', .05, 5, '#e6c9a0', { sott: .46, kremet: .42, bittert: .14 }, { varm: true }),
  v('vann', 'Varmt vann', 'blande', '#e4f3fa', .98, 5, '#9fb7c6', {}, { varm: true }),
  // Juice og saft
  v('tranebaer', 'Tranebærjuice', 'saft', '#d5163f', .8, 5, '#a30f2f', { surt: .3, sott: .36, frukt: .8, bittert: .1 }, { kort: 'Tranebær-juice' }),
  v('appelsin', 'Appelsinjuice', 'saft', '#ffa01e', .35, 5, '#f47c12', { surt: .2, sott: .42, frukt: .9 }, { kort: 'Appelsin-juice' }),
  v('ananas', 'Ananasjuice', 'saft', '#ffd84a', .42, 5, '#5aa33c', { surt: .2, sott: .5, frukt: .95 }, { kort: 'Ananas-juice' }),
  v('eplemost', 'Eplemost', 'saft', '#e9a83a', .7, 5, '#c5352c', { surt: .2, sott: .46, frukt: .85 }),
  v('solbaer', 'Solbærsaft', 'saft', '#4d1140', .5, 5, '#6b2a77', { surt: .3, sott: .8, frukt: .95 }),
  // Surt
  v('lime', 'Limejuice', 'surt', '#c9e65a', .6, 5, '#4f9f2b', { surt: 1, frukt: .3, bittert: .05 }),
  v('sitron', 'Sitronjuice', 'surt', '#fbe98a', .6, 5, '#f2c71c', { surt: 1, frukt: .3 }),
  // Søtt
  v('sukkerlake', 'Sukkerlake', 'søtt', '#fdf3d4', .93, 2, '#f7a8c0', { sott: 1.25 }),
  v('grenadine', 'Grenadine', 'søtt', '#e0123f', .7, 2, '#8c0f2c', { sott: 1.15, frukt: .45, surt: .06 }),
  v('honning', 'Honning', 'søtt', '#f3a51c', .75, 7, '#f6d15a', { sott: 1.3, urt: .1 }),
  // Kremet
  v('flote', 'Fløte', 'kremet', '#fff6e4', .02, 6, '#7fb7e6', { kremet: 1, sott: .08 }),
  v('kokos', 'Kokoskrem', 'kremet', '#fdfaf2', .04, 6, '#7a4a2a', { kremet: .8, sott: .75, frukt: .2 }),
  v('vaniljeis', 'Vaniljeis', 'kremet', '#fdebb8', .02, 6, '#f2d27a', { kremet: .85, sott: .75 }, { mal: 'kule' }),
  // Urter og krydder
  v('mynte', 'Mynteblader', 'urt', '#5fc06a', .8, 7, '#2f8f45', { urt: 1 }, { kort: 'Mynte', mal: 'kvast' }),
  v('kanel', 'Kanel', 'krydder', '#a8632c', .4, 7, '#7c421a', { krydder: .9, sott: .05 }, { mal: 'klype' }),
  v('gloggkrydder', 'Gløggkrydder', 'krydder', '#8a4a24', .45, 7, '#b3261e', { krydder: 1, bittert: .06 }, { kort: 'Gløgg-krydder', mal: 'klype' }),
  v('ingefaer', 'Frisk ingefær', 'krydder', '#e8c878', .55, 7, '#c08a3e', { krydder: .95, surt: .05 }, { kort: 'Ingefær', mal: 'bit' }),
  // Rart
  v('brunost', 'Brunost', 'rart', '#b87536', 0, 7, '#c8321f', { sott: .6, salt: .4, kremet: .6 }, { mal: 'skive' }),
  v('tran', 'Tran', 'rart', '#e8b52a', .7, 2, '#1f5fa8', { kremet: .25, bittert: .3 }, { mal: 'skje' }),
  v('sild', 'Sildelake', 'rart', '#b9b8a4', .4, 7, '#2f6f8f', { salt: .95, surt: .6, krydder: .2 }),
  v('romme', 'Rømme', 'rart', '#fbf7ec', 0, 6, '#3f9a55', { kremet: .9, surt: .45, salt: .1 }, { mal: 'skje' }),
  v('sennep', 'Sennep', 'rart', '#d9a514', 0, 7, '#b8860b', { krydder: .8, surt: .4, salt: .45, bittert: .15 }, { mal: 'skje' }),
  v('ribbefett', 'Ribbefett', 'rart', '#ecd9a0', .15, 7, '#a5562a', { salt: .7, kremet: .7 }, { mal: 'skje' }),
  v('lutefisk', 'Lutefiskkraft', 'rart', '#dfe3cd', .3, 7, '#8fa3a0', { salt: .6, bittert: .3 }, { kort: 'Lutefisk-kraft' }),
];
export const VARE = Object.fromEntries(VARER.map((x) => [x.id, x]));

// Med alkohol: sprit, likør, vin og bitter
export const medAlkohol = (id) => { const x = VARE[id]; return !!x && (x.slag === 'sprit' || x.slag === 'likør'); };

export const MAKS = 10;                // så mange mål er det plass til i glasset
export const GLASS = [                 // nummeret er det samme som drink_glass0–5
  { navn: 'Cocktailglass', kort: 'Cocktail' }, { navn: 'Høyt glass', kort: 'Høyt' }, { navn: 'Lavt glass', kort: 'Lavt' },
  { navn: 'Vinglass', kort: 'Vinglass' }, { navn: 'Kobberkrus', kort: 'Kobber' }, { navn: 'Varm kopp', kort: 'Kopp' },
];
export const PYNT = [                  // nummeret er det samme som drink_pynt0–5, -1 er ingen pynt
  { navn: 'Sitronskive', kort: 'Sitron' }, { navn: 'Kirsebær', kort: 'Bær' }, { navn: 'Paraply', kort: 'Paraply' },
  { navn: 'Mynte', kort: 'Mynte' }, { navn: 'Sugerør', kort: 'Sugerør' }, { navn: 'Kanelstang', kort: 'Kanel' },
];
export const SABOTASJE = {             // det som kan dryppes i andres glass
  tran: { navn: 'tran', farge: '#e8b52a', tekst: 'dryppet tran i' }, salt: { navn: 'salt', farge: '#f4f8ff', tekst: 'strødde salt i' }, chili: { navn: 'chili', farge: '#e0241b', tekst: 'gjemte chili i' },
};
