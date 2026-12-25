# Lekene i Julekampen

Hver lek er en mappe `leker/<id>/` som kobles til av seg selv når den har en `server.js`. **Rør bare din egen mappe.** Se `leker/isflak/` for et ferdig eksempel som bruker nesten alt.

Julekampen: TV-en er scenen (3D, med 2D som reserve), mobilen er kontrollen, og serveren (Cloudflare Durable Object) bestemmer alt. 2 til 40 spillere, vanligvis 5 til 12. Besteforeldre og barn skal skjønne leken på fem sekunder.

## Filer

| Fil | Innhold |
|---|---|
| `server.js` | Reglene. Ren JavaScript uten import av nettleser- eller Node-ting. |
| `mobil.js`, `mobil.css` | Kontrollen på mobilen. |
| `tv.js`, `tv.css` | Tekst, lyd og 2D-utgaven på TV-en. |
| `scene.js` | 3D-utgaven. |
| `test.js` | Robotene som spiller leken på prøvebenken. |
| `modell.py`, `modell.glb` | Valgfritt: egne modeller bygget i Blender. |

Alle CSS-velgere må begynne med `.lek-<id>`. Ingen nye pakker, ingen nettadresser, ingen `localStorage`.

## server.js

```js
export default {
  id, navn, regel,            // navn: under 22 tegn (kun bokstavene i norsk alfabet, tall, mellomrom og ! ? . , -). regel: én eller to korte setninger, under 120 tegn
  tid: 45,                    // sekunder, eller k => sekunder
  fasitTid: 9,                // sekunder resultatet står
  spenn: 0,                   // sekunder trommevirvel før svaret avsløres (0 når alle allerede har sett hvem som vant)
  antall: 1,                  // antall omganger. k.q er 0, 1, 2 … Øk vanskeligheten etter k.q
  minSpillere: 2, hz: 10,     // tikk i sekundet, 5 til 15
  mobilHver: 2,               // send til mobilene hvert n-te tikk
  start(k) → L,               // tilstanden. MÅ tåle JSON.stringify/parse når som helst (ingen Map, Set, undefined, Infinity, funksjoner, delte referanser)
  apent(L) → {},              // det alle får vite ved start og ved ny tilkobling: S.spor.lek på TV og mobil. ALDRI hemmeligheter
  inn(k, L, pid, v, t),       // det mobilen sendte med hj.send(v). STOL ALDRI PÅ v: den kan være hva som helst (null, NaN, enorme tall, feil type)
  tikk(k, L, t, dt) → bool,   // t = ms siden start, dt = ms siden sist. Returner true når leken er over. Fristen avslutter også
  tv(k, L, t) → {},           // sendes til TV-en hvert tikk som m, med m.t og m.h (hendelser) lagt til. Under 9000 tegn med 40 spillere, helst under 3000. Rund av tallene
  mobil(k, L, pid, t) → {} | null, // sendes til én mobil. Her kan spillerens egne hemmeligheter være med. Under 2500 tegn. Bruk ALDRI feltnavnet h eller t: h er engangsmeldinger, t er tiden
  fasit(k, L) → { gi: { pid: poeng }, ...synlig }, // gi er poengene. Resten blir S.fasit på TV og mobil
};
```

`k`: `pids` (de som er med og ikke er fjernet, kan krympe underveis), `spiller(pid)` → `{navn, fig, poeng}`, og `lag` (0 til 3) når kvelden spilles på lag, `paa(pid)` tilkoblet?, `tilfeldig(n)` heltall 0..n-1, `rnd()` 0..1, `stokk(liste)`, `q`, `antall`, `hendelse({t:'type', …})` sendes én gang til TV-en i `m.h`, `til(pid, {…})` engangsmelding til én mobil (kommer som `m.h`), `svart(pid)` merker at spilleren er ferdig, `alleSvart()` alle tilkoblede er ferdige, `ikkeSvart()` nullstiller, `apentEndret()` sender `apent(L)` på nytt til alle. `show` er et objekt som varer hele kvelden og deles av lekene (kjæledyrene ligger i `k.show.dyr`, se `leker/felles/dyr/dyr.js`). Det må også tåle JSON.

Regler for poeng: den beste i en omgang får omtrent 1000, en middels spiller 300 til 600, den svakeste litt for innsatsen. Aldri over 1500 eller under -1000 per omgang. Mange omganger → færre poeng i hver. Klart sterkere spillere skal klart oftere vinne, men de svake skal ha det gøy og få noe.

Regler ellers: serveren avgjør alt. Mobilen skal ikke kunne jukse ved å sende oftere (motoren slipper gjennom 40 meldinger i sekundet) eller ved å påstå resultater. Den som blir slått ut, må ha noe morsomt å gjøre. Den som mister forbindelsen eller aldri rører mobilen, må aldri stoppe leken. Alle `pid` kan forsvinne når som helst. Spillernavn er skrevet av brukere: alltid `hj.esc()` i HTML.

## mobil.js

```js
export default {
  start(rot, S, hj) { rot.innerHTML = …; return { ramme(m) {…}, slutt() {…} }; }, // rot fyller skjermen under tidslinja
  resultat(S, hj) → { tittel, under },   // tekst på resultatskjermen, begge kan utelates
};
```

`start` kalles på nytt hvis mobilen kobler til igjen, så hent tilstanden fra første `ramme`. `hj`: `esc tall figur(fig) form(0-3) jeg meg(=pid) S spiller(pid) tid()` (ms siden start) `send(v)` (nå, viktige ting) `jevnt(v)` (bevegelser: bare nyeste, 12 i sekundet) `spak(el, (x,y)=>…)` (ferdig styrespak) `vibrer(mønster) regn(antall)` (konfetti) `rolig`.
Mobilen er 390×780 og ned til 340×560. Trykkflater minst 48 px, `touch-action:none` på flater man drar på, `pointerdown` i stedet for `click` når tempo teller. Folk ser på TV-en: gi svar med vibrasjon og store farger. Fargene er `--rod --natt --natt2 --gul --blekk --v0…--v3`, og overskriftene bruker `var(--tittel)`.

## tv.js

```js
export default {
  musikk: 'fort',             // 'fort' (standard), 'rolig', 'tenk' eller false
  spor(S, hj) → { topp, ned }, // HTML over og under selve leken. topp starter med <h2>. Bruk class="pille" på andre tekster
  klar(el, S, hj),            // valgfri, kalles når HTML-en er på plass
  ramme(m, S, hj),            // hvert tikk: oppdater teksten og spill lyd fra m.h. Brukes både i 2D og 3D
  tegn2d(c, W, H, m, S, hj, dt, siden), // tegner 2D-utgaven på en flate, 60 ganger i sekundet. m er siste melding (null i fasiten hvis siden ble lastet på nytt)
  forhand(S, hj),             // valgfri, vises under trommevirvelen (når spenn > 0)
  fasit(S, hj) → { topp, ned },
};
```

`hj`: `esc tall figur form ikon(fig)` (bilde til drawImage) `fs(pids)` → spillere, `spiller(pid) q(velger) minne` (eget objekt som tømmes hver omgang) `om(sekunder, fn)` `stas(html, klasse)` (kort melding til venstre, klasser: gave rekke brutt treff) `lapper(spillere, tekst)` `beste()` `tre` (er 3D på?) `lyd` (se `public/lyd.js`: ferdige lyder og byggeklossene `lyd.klokke(tone,t,lengde,styrke,type)`, `lyd.stoy({t,l,f,til,q,v,type})`, `lyd.glid(fra,til,{t,l,v,type})`, og `lyd.buss()` → `{ c, ut }` eller null for egne instrumenter). Lag egne lyder som passer leken, men maks noen få i sekundet.
2D-utgaven er reserven for svake TV-er. Den må være fullt spillbar og pen, men trenger ikke være overdådig.

## scene.js

```js
export default (k, S) => {   // kalles når omgangen starter, eller i fasiten hvis TV-en ble lastet på nytt
  // bygg rekvisitter og legg dem i k.gruppe (ryddes og frigjøres av seg selv)
  return { spor(S, skifte), ramme(m, S), steg(dt, tid, S), fasit(S, skifte), avslor(S), rydd(), lys: {…} };
};
```

Alt i `return` er valgfritt. `ramme` kommer 5 til 15 ganger i sekundet, `steg` kjøres hvert bilde: flytt ting mykt i `steg` med `k.mot(fra, til, dt, fart)`. `avslor` kalles når trommevirvelen er ferdig (`spenn`), så ikke røp svaret i `fasit` før det. `lys` kan overstyre `{ himmel, mane, front, varm, kant, varmFarge, varmPos }` og kan endres underveis.

`k`: `T` (three 0.180) `V3 mat del smelt deler ut stjerneGeo gruppe spillere` (Map pid → a) `liste() rekker(liste,{z,dx,dz,x,bredde,vend,maksPer}) modus(navn|fn) kamera([x,y,z],[mot],fov,treghet) klippTil()` (hopp rett dit) `halvB(z)` (halve bildebredden ved dybde z) `aspekt sprut(punkt,antall,{farger,fart,opp,liv,tyngde,str,glod,spre,brems}) konfetti(punkt,antall) rist(0-1.6) slag(0-1) fest(1) tittel(tekst,{x,y,z,maksB,maksH}) skrift(tekst)` + `stegSkrift(g)` (3D-bokstaver) `skilt([linjer], gull)` (navneskilt-sprite) `hoyde(x,z) LOYPE MAL BAL tid faseTid kvalitet` (0 best, 2 svakest: dropp pynt på 2) `rolig` (mindre risting og blinking) `klem sprett mot`.

Spilleren `a`: `a.p` (navn, fig, poeng, pluss, pid), `a.sk` figuren med `pos`, `mal` (går dit selv), `vend` (retning når den står), `fart`, `modus` (`ro jubel trist dans svart dra dukk skrem prat`), `hoppOpp(fart)`, `rot` (gruppen), `fall`, `trykk`. En figur er ca. 2 høy og 1,2 bred. `a.skala`, `a.skjul`, `a.visSkilt`, `a.linjer = ['navn','tekst']` styrer størrelse, synlighet og skilt. Vil du at figuren skal flyttes uten å gå, sett både `pos` og `mal`. Alt på `a` nullstilles etterpå.

Steder (y er opp, kameraet ser vanligvis mot -z): torget er en rund isflate med radius 13,4 i origo med det store juletreet på z=-27. Løypa går langs x fra -27 til 177 på z=LOYPE (90), 15 bred. Bålplassen er ved BAL (-70, 20). Snøterrenget slutter ved z=160: utenfor det er det tomt, så der kan du bygge din egen verden med eget gulv (isflak-leken ligger ved 60,236). Bruk et sted som ikke skjuler leken bak trær og hytter.

`mat` er ett felles materiale med hjørnefarger: bygg geometri med `del(geometri, '#farge', [pos], skala, [rot], glod)` og slå sammen med `smelt([...])`. `glod` over 1 lyser (glødeeffekten slår inn over 1). Mange like ting → `InstancedMesh`. Lag alt én gang ved start, ikke per bilde. Egne shadere må ha `k.ut(fragmentShader)`. Hele leken bør ligge under 120 tegnekall og 300 000 trekanter utover verden. Sett `castShadow`/`receiveShadow`.

## Kamera, stoff og lys (ny grafikkmotor, `scene/film.js` og `scene/stoff.js`)

- På beste nivå (`KVALITET=0`) går bildet gjennom et ekte kamera: myk skygge i krokene, uskarp bakgrunn med runde lysflekker, glød rundt lamper, fargetoning og vignett. Nivå 1 har bare glød og farger. Se ALLTID på minst noen bilder med `KVALITET=0`, det er det folk får på en vanlig PC.
- Skarpheten følger punktet kameraet ser på, med et felt på en tredel av avstanden til begge sider. Er noe viktig utenfor (langt bak eller helt nær linsa), kall `k.fokus(punkt, { bredde })` eller `k.fokus(false)`. Det gjelder til neste fase, så kall det både i `spor` og `fasit`.
- Hjørnefargen avgjør stoffet: gull (`#ffc93c`, `#ffd24a`, `#ffd257`, `#ffbe14`) er blankt metall som speiler omgivelsene, nesten svart (`#171226`, `#22181c`) er blankt glass og lakk, hvitt er snø og ull, alt annet er filt og malt tre med fine fibre. `glod` 1,05–1,25 gir blank glasskule, over 1,3 lyser tingen selv. Store, helt flate gullflater blir mørke fordi de speiler natta: gi dem relieff eller avrunding. Egne materialer: `k.lys(new k.T.MeshStandardMaterial({ vertexColors: true, roughness: .5 }), kant)` gir samme stoff.
- Lag: `layers.set(1)` er tekst og skilt som tegnes helt skarpt oppå det ferdige bildet (uten å skjules av annet enn ting som står minst en halv meter foran, og bare når du bruker `k.skilt`). `layers.set(2)` er ting som ikke skal speiles i isen.
- `k.sprut` og `k.konfetti` med standardfarger gir ekte papirkonfetti. Egne `farger` gir lysende gnister. `papir: true/false` tvinger det ene eller andre.
- Hovedlyset (`mane`, med skygge) kommer varmt fra venstre foran, `front` er svakt fyll fra høyre, og et kaldt lys bakfra (`kant`) tegner en lys kant rundt alt. Vanlige verdier i `lys`: `{ himmel: .34, mane: 1.75, front: .4, varm: 150, kant: 2.2 }`. Har leken din egen verden, sjekk at det ikke blir for lyst: snø og hvitt skal ikke brenne ut.

- Stemning og lysshow: trommevirvelen (mens `spenn` går) blir mørk med to søkelys av seg selv, og ved avsløringen kommer farger, blitz og et lysshow på 3,6 s. Kaller leken din `k.stemning(...)` eller `k.lyskaster(...)`, tar du over selv. `k.lysshow(sek, fart)` starter showet når du vil, `k.blink(farge, styrke)` gir ett glimt (høyst to i sekundet). De to første kasterne kaster ekte lys på det de peker på.

## Satse, stjele og vinne (nytt)

- `risiko: true` i server.js: leken setter egne poeng på spill. Ingen bonuser oppå, og `gi` kan være fra alt spilleren har (motoren stopper på 0) og opp til 6000. Snittet over mange omganger skal ligge nær 0 eller litt i pluss, så det lønner seg å tørre, men ikke for lederen spesielt.
- `k.tak(pid, andel, { minst, maks })`: hvor mye spilleren får satse. `leker/felles/innsats.js` har `innsatser(k, pid)` → tre beløp (10, 25 og 50 % av egne poeng, høyst 600/1200/2000, minst 100/200/300) og `innsatsvelger(el, beløp, hj, ved)` som tegner tre store sjetonger på mobilen. Bruk dem, så satsing ser likt ut overalt. Husk innsatsen i `L` ved start (regnet ut én gang), aldri fra mobilen.
- `flytter: true` med `flytt: [[fra, til, sum], …]` i fasiten når poeng går fra spiller til spiller.
- 3D-verktøy: `k.mynter(fra, til, antall, { tid, mellom, hoyde, str })` lar gullmynter fly i bue fra en spiller `a` eller et punkt til en annen, og gir sekundene til siste mynt lander (mynt nr. i lander etter ca. `tid + i * mellom`, standard .85 og .045). `k.lyskaster(0-3, a eller V3 eller null, { farge, styrke, bredde })`: synlig lyskaster som følger målet. `k.stemning('vanlig'|'spenn'|'fest'|'ran'|'gull'|'morke'|'rom')`: lyset i hele verden, faller tilbake ved neste fase. `k.fokus(V3 eller avstand, { bredde, styrke })`: hvor bildet er skarpt (resten blir mykt uskarpt på beste kvalitet; `false` slår det av, uten kall velges det automatisk rundt punktet kameraet ser på). `k.figur(0)` er Nissen, `k.figur(12)` er Kullnissen: en ekstra figur i `k.gruppe` (kall `.steg(tid, dt)` selv). Geometri: `k.deler.mynt`, `k.deler.sjetong0`–`5` (rød, blå, grønn, lilla, svart, gull, liggende, .15 tykke).
- Nye lyder i `lyd` (de kommer underveis, så skriv `lyd.mynt?.(n)`): `mynt(n) mynter() kasse() hjul() terning() kort() sjetong() sus() sus2() glitter() dunk() eksplosjon() rakett() latter() applaus(l) jubel() oi() buu() hjerte() gong() tyv() skrell() bjelle() pling() feil() sikring() hund() vind() tada()`, og `musikk: 'kasino' | 'kupp' | 'rom' | 'vedde' | 'fort' | 'rolig' | 'tenk'` i tv.js.

## Modeller fra Blender

Ting som er store på skjermen skal lages i Blender. `modell.py` har `def bygg(L): … return [objekter]` der `L` er `modeller/lag.py` (les den og se hvordan `landsby()` bruker `L.objekt L.mal L.endre L.slaa L.ao L.b`). Blender har z opp. Hvert objekt heter `<id>_noe`, får hjørnefarger med `L.mal` og bakt skygge med `L.ao`, og dukker opp som `k.deler.<id>_noe` (geometri) til bruk med `mat`. Mykt og leketøysaktig: avrundede kanter (BEVEL, SUBSURF), under 15 000 trekanter per objekt, hele fila under 250 kB. Bygg med `node leker/benk.mjs modell <id>`.

## test.js

```js
export default {
  bot({ pid, i, m, h, info, minne, t, flink, tilfeldig, pids, tv }) → [v, …], // det mobilen ville sendt i dette tikket. flink er 0-1
  stunder: [3000, 12000],     // når det skal tas bilder (ms). Kan utelates
  sjekk({ rom, S, gi, n, nr, ok, flink }), // egne krav: ok(betingelse, 'hva som er galt'). nr 0-1 vanlig spill, 2 ingen gjør noe, 3-4 juks og frakobling, 5 alle har 0 poeng
};
```

## Kviss med fire svar (`leker/felles/`)

Leker med fire svaralternativer deler regler, svarknapper og svarbokser, så du bare lager innholdet og bildet. Se `leker/bilde/`.

- `felles/kviss.js`: `kviss({ id, navn, regel, antall, bank, tid, vent, velg?(k, bank) → indeks, spor(rad, L) → det alle får se (må ha tekst), ekstra?(k), tvEkstra?(k, L, t), fasitEkstra?(rad, L) })`. En rad er `{ valg: [riktig, feil, feil, feil], fordi: 'én kort setning', … }`. 500 poeng for riktig og opptil 500 for fart. `vent` er ms før svarene vises. Tilstanden L har `i` (rad), `valg`, `rett`, `svar`. Skal poengene regnes annerledes, bytt ut `fasit` i objektet du får tilbake.
- `felles/mobil.js`: `svarknapper({ tekst, over })` og `kvissResultat`. `felles/tv.js`: `kvissTv({ tekst, tegn2d, … })`: spørsmålet øverst, fire bokser nederst (ca. 100 px av 720 i 3D). `fasit` på TV har `S.fasit.rett`, `stemmer` (pid-er per svar) og `fordi`, som vises under spørsmålet.
- `felles/kviss.js` har også `bot` til `test.js`.
- Når fasiten har `rett` og `stemmer`, regnes de som svarte riktig som vinnere uansett poengsum.
- `kunnskap: true` gir rekker, raskest-bonus, gullspørsmål og ransspørsmål av seg selv.
- `k.trekk(antall, navn?, id?)` gir et tall som ikke er brukt i rommet før. Gi `id: i => teksten til nummer i` når tallet peker inn i en spørsmålsliste. Da tåler minnet at lista endres senere. `k.stat(pid)` gir `{ stj, tapt, rett, rask }` så langt i showet.
- Sett ALDRI svaret inn i `apent`, og ikke som ord i det TV-en får før fasiten. Indekser og modellnavn er greit.
- Spørsmål skal være sanne, entydige og sjekket mot en god kilde. Skriv kilden i `kilder.md` i mappa. Feilsvarene skal være troverdige, men helt sikkert gale.
- Sett figurene med `k.rekker(k.liste(), { z: 4.2 })` og bildet over dem, mellom spørsmålet og svarene. Det er bildet folk skal se på: stort, lyst og tydelig på fire meters avstand.
- `flytter: true` i server.js betyr at leken flytter poeng mellom spillere: ingen bonuser, ingen grense på 1500. Send `flytt: [[fra, til, sum], …]` i fasiten. `skjult: true` holder leken utenfor menyen.

## Vertens egne låter (`leker/egne/`)

TV-siden har knappen «Egne låter» (`public/egne.js`). Filene ligger i IndexedDB på TV-maskinen og sendes aldri. Rommet får bare `[[id, tittel]]` (`k.laater`). `laater: true` i server.js holder leken utenfor til det finnes minst fire. Lyden går gjennom `lyd.buss()`, og `globalThis.jkNivaa()` gir 16 nivåer til bildet. Prøves med `node test/egne.mjs <adresse> <mappe med lydfiler> [bilder] [2d|3d]`.

## Fotografier

Ekte bilder kan ligge i `leker/<id>/bilder/<navn>.webp` og hentes på `/bilde-<id>-<navn>.webp` (vanlig `<img>`, `Image` eller `new k.T.TextureLoader()`). Bare fri lisens: offentlig eie, CC0, CC BY eller CC BY-SA (ikke NC eller ND), fra f.eks. Wikimedia Commons eller Openverse. Åpne filsiden og kontroller lisensen. Hvert bilde må stå i `bilder/kreditering.json`: `[{ "fil": "navn.webp", "tittel", "opphav", "lisens", "url": "https://filsiden" }]`, ellers stopper byggingen. Høyst 1600 px bredt og 180 kB per bilde. Ingen gjenkjennelige privatpersoner, logoer eller vernede kunstverk. Se på hvert bilde før det brukes: det skal vise akkurat det svaret sier, og ikke ha tekst som røper det. Filnavnet er synlig i nettet, så bruk nummer, ikke svaret.

## Prøvebenken (fra `apps/julekampen`)

- `node leker/benk.mjs logikk <id>`: noen sekunder. Hastigheter, juks, frakobling, størrelser, poengfordeling.
- `node leker/benk.mjs bilder <id> 7 3d` og `… 7 2d` og `… 24 3d`: ett halvt minutt. Legg til et fjerde argument for egen bildemappe. `KVALITET=0` slår på glød og speiling, `Q=2` tar tredje omgang, `MEG=3` velger hvilken spiller mobilen er. Se på `ark-tv.png` og `ark-mobil.png`.
- `node leker/benk.mjs modell <id>`: bygger modellene.

To tunge jobber kjører om gangen på maskinen, så kommandoen kan vente litt på tur. Aldri start egne nettlesere, servere eller Blender utenom benken.

## Språk og smak

Alt spillerne ser er på godt, muntert og riktig norsk bokmål. Ingen engelske ord, ingen utropstegn etter hver setning, ingen andres figurer, merkenavn, låter eller replikker (bare melodier som er fri, som «Jingle Bells»). Kode og kommentarer på norsk som i resten av prosjektet. Skriv tett, men lesbart.
