# Julekampen

Julegameshow for hele stua. TV-en er scenen, mobilene er kontrollene. Kjører på Cloudflare Workers
med én Durable Object per rom.

- `/tv` lager et rom og viser showet. `/` er mobilsiden der spillerne blir med.
- `/her` viser TV-en og en mobil side om side på samme skjerm. «Spill på denne skjermen» i lobbyen åpner den, så én person kan prøve alt uten telefon.
- «+ Robot» i lobbyen gir opptil fem motspillere. Trykk på figuren for å ta en robot ut igjen.
- Pila øverst til venstre på TV-en går ut av et spill: til menyen, samme spill en gang til eller neste spill. Esc og nettleserens tilbakeknapp gjør det samme (`public/tilbake.js`, og `ut()` i `src/worker.js`). Spillere, dyr og lag blir med videre.
- Vertens snarveier: mellomrom = neste, P = pause, L = lyd, F = fullskjerm, 3 = 3D av/på, 4 = lås til 4K.
- Lengder: kort, hele showet og maraton trekker leker tilfeldig (`src/program.js`). «Velg selv» lar verten plukke.
- De tolv faste rundene ligger i `src/`. De andre lekene er egne mapper i `leker/`, og nye mapper blir med av seg selv.

## Robotvennene

`src/robot.js` er en vanlig spiller med egen tilkobling, i en egen tråd på TV-siden, så bildet ikke hakker. Lekene i `leker/` spilles av `bot()` i lekens egen `test.js`,
den samme som prøvebenken bruker. En ny lek får altså robotspillere av seg selv. `bygg.mjs` pakker dem til `/robot.js`, som bare hentes når noen legger til en robot.
Kvisser sender aldri fasiten, så en ny kviss må også ha en linje i `VET` i `src/robot.js`. Ellers bare gjetter robotene.

    node test/robot.mjs <adresse> <lek,lek|kort|full> [antall]   # et helt show mot hverandre. Stopper ved feil eller hvis noe står stille

## Spørsmålene

- `src/spm/quiz.js` er julequizen, sortert i emner, med en forklaring til hvert svar. `src/spm/mer.js` er resten: Sant eller tull, Nærmest vinner, Flertallet, Julebløffen og finalen. Ett spørsmål per linje, feltene skilt med `|`.
- Annethvert spørsmål i julequizen er av et eget slag (`VRI` i `quiz.js`): gåte, rebus, ord, hva kom først, hvem er jeg eller hva hører ikke hjemme. En rebus slutter med to til seks smilefjes og tegn, og de vises store på sin egen linje. Kildene står i `src/spm/kilder.md`.
- `leker/tema/sporsmal.js`, `leker/hvem/sporsmal.js`, `leker/tegn/ord.js`, `leker/kart/bank.js`, `leker/delen/bank.js` og `leker/bilde/bank.js` hører til hver sin lek.
- Hvert svar er slått opp av én og kontrollert av en annen før det legges inn. Nye spørsmål må tåle at onkel protesterer: bare ett svar kan være riktig.
- `node test/bank.mjs` sjekker formen: like spørsmål, for lange linjer, og om det riktige svaret røper seg ved å være lengst.
- `leker/baesj/bank.js` har seks slag: `flokk` (200 gjess eller 3 hester?), `kropp` (i forhold til egen vekt), `ofte` (hvor mange ganger i døgnet), `hvem`, `svar` og `lyver` (tre snakker sant, én lyver). Ett spill er fire spørsmål av fire ulike slag. Kildene står i `leker/baesj/kilder.md`.
- TV-en husker hvilke spørsmål som er brukt (`jk-brukt` i nettleseren), så de ikke kommer igjen neste kveld før alt er brukt opp. Minnet er et avtrykk av teksten (`src/minne.js`), så listene kan endres når som helst. `node test/minne.mjs <adresse>` prøver det mot en kjørende server.

## Quiz med bilder, kupp og låter

- `leker/kart` (kart og nål), `delen` (hva heter delen), `bilde` (gåtebilder), `tema` (sisteplassen velger) og `laat` (spillet spiller låta) er kunnskapsrundene. Felles kode ligger i `leker/felles/`.
- `leker/kupp` er stjelerunden og `leker/premier` deler ut premier før finalen. De settes inn av `src/program.js` og står ikke i menyen.
- «Egne låter» på TV-siden: verten velger egne lydfiler. De lagres bare i nettleseren på TV-maskinen. Fra fire låter blir «Våre egne låter» med i showet.
- Fotografier legges i `leker/<id>/bilder/` og må stå i `kreditering.json`. De vises på `/kreditering`.
- `node test/egne.mjs` og `node test/laat.mjs` måler at det faktisk kommer lyd.

## Skrotlekene: bygg noe som kommer lengst

`leker/skrot` (raketten), `leker/skihopp` og `leker/flaate`. Alle bygger av de samme 32 delene, høyst ti per farkost. Først bygger man og prøver,
så stjeler man én del fra en annen, skrur om og prøver igjen. Det beste forsøket teller, og poengene følger lengden.

- Felles kode ligger i `leker/felles/skrot/`: `deler.js` (delene og rutenettet), `fysikk.js` (simuleringen), `lek.js` (gangen i runden), `mobil.js` og `spillmobil.js` (verkstedet på mobilen), `hylle.js`, `rigg.js` og `regi.js` (TV-en).
- Serveren, TV-en og mobilen regner ut nøyaktig den samme turen hver for seg fra ett frø. Endres fysikken, må alle tre legges ut samtidig.
- 3D-delene bygges med `python modeller/lek.py skrot`. Delene på mobilen er tegnet av de samme modellene: `leker/skrot/atlas.py` lager `modeller/ut/skrotdeler.webp`. Skihoppet og flåten låner modellene, så bygg dem alltid sammen med `skrot`.


## Kjæledyrene

Alle adopterer et dyr med hver sin superkraft, og dyret følger spilleren hele kvelden: hund, katt, rev, pinnsvin, skunk, elg, gris og kanin.

- `leker/dyr` (Adopter et dyr): tre runder der dyret i smug angriper, tisser på noen eller passer på matskåla. Angrip slår tiss, tiss slår pass på, pass på slår angrip. Reglene ligger i `regler.js` som rene funksjoner, så balansen kan regnes ut.
- `leker/tog` (Dyretoget), `leker/utstilling` (Dyreutstillingen) og `leker/baesj` (Hvem har størst bæsj?) bruker de samme dyrene eller den samme stilen.
- Felles kode ligger i `leker/felles/dyr/`: `dyr.js` (dyrene, navnene og adopsjonen), `flokk.js` (riggen i 3D), `maal.js` (leddene, skrives av modellen), `velg.js` (velgeren på mobilen) og `tegn2d.js`.
- Dyret ligger i `k.show.dyr`, minnet som varer hele kvelden. `fin` går fra -100 (vanstelt) til 100 (nystelt) og endres med `stell(k, pid, endring)`: et dyr som blir tisset på i ett spill, ser verre ut på utstillingen.
- I Dyreutstillingen kan et dyr ta på seg den forbudte Ribbedrakten. Den koster 100 poeng, og så avgjør Skjebnehjulet: jackpot, slikket ren eller middag. Et dyr som blir middag, spøker resten av showet i hagen og i alle dyrespillene (`sp: 1` på dyret), og får nytt liv når neste show starter. `SPOK=1 node leker/benk.mjs bilder tog` viser hvordan det ser ut.
- Modellene bygges med `python modeller/lek.py dyr`. Leker som låner dem, må bygges sammen med `dyr`.

## Hagen

Alle velger kjæledyr og frø på mobilen i lobbyen. Mellom rundene vanner og høster de planten sin, og sender dyret på tur etter poeng: til skogen, til fjøset eller bort for å stjele hos naboen.

- Reglene ligger i `src/hage.js` som ren logikk. `public/hage.js` er stripa på mobilen, `public/tvhage.js` vinduskarmen på TV-en, og `public/hagetegn.js` plantene og tallene.
- `node test/hage.mjs` spiller mange kvelder og passer på at hagen ikke avgjør dem alene.

## Lag og Julemarsvinet

- I lobbyen kan verten velge to til fire lag (`src/lag.js`). Laget får snittet av poengene til sine egne, så lagene kan være ulikt store. Mellom to leker kan et lag stemme ut en av sine egne, og den som ryker, går til et annet lag med sluttpakke. En lek som vil vite laget, leser `k.spiller(pid).lag`. `node test/lag.mjs` prøver reglene.
- Julemarsvinet (`src/marsvin.js`) putter av og til én spiller i sekken før en lek. Den må rømme i et lite spill på mobilen (`public/romning.js`): bonus hvis det går, minuspoeng hvis ikke. `node test/marsvin.mjs` prøver reglene.

## Lekene fra julaften

Alle er egne mapper i `leker/` og følger `leker/LES-MEG.md`.

- `promp` (Promperaketten): fôr kjæledyret til magen er full, og styr prompen jevnt i den grønne stripa. `borg` (Borg og sprettert): bygg en borg, og skyt ned de andres. `lava` (Lavahuset): bygg et hus for 100 kroner, og se hvem som står lengst når vulkanen nyser.
- `hundre` (Hundre nisser svarte): lagspill der svarene er veid etter hvor vanlige de er. `oppuss` (Oppussingsfesten): riv, handle og stem på det beste rommet. `kunst` (Verdens verste tegning): den styggeste tegningen vinner, og `dommer.js` regner ut hvor stygg den er.
- `skroll` (Skrollekongen): 59 oppdiktede småvideoer i `videoer.js`. `tavla` (Kortveggen): 25 kort, der dyrere kort gir vanskeligere spørsmål. Kildene står i `leker/tavla/kilder.md`.
- Merker du teksten i en adjektivhistorie med `~`, blir den snøvlet: bølgete bokstaver på TV-en, og beskjed til den som leser.

## Musikk, effekter og Nissen som programleder

Alt er laget for Julekampen: musikken er egne arrangementer av frie melodier, og Nissen har en kunstig stemme som ikke ligner på noen. Kilder og lisenser står i `lyd/kilder.md`.
`public/lyd.js` spiller lydene, og `public/tvlyd.js` bestemmer hvilken musikk og hvilken replikk som hører til hvert øyeblikk. «Nissen snakker» i lobbyen slår stemmen av og på.

- Replikkene står i `lyd/replikker.json`. En replikk som mangler, er bare stille, så en dårlig en kan trygt slettes.
- `node test/lyd.mjs` hører etter at alt faktisk spiller, og tar noen minutter. `lyd.js` må være under 22 000 byte, og alle lydfilene til sammen under 10,4 MB.
- Lydene lages på nytt fra `apps/julekampen`. Det trengs bare når noe skal endres, og tar rundt 12 GB plass:

        export LYD_ARB=/sti/til/arbeidsmappe
        bash lyd/lag/hent.sh                                 # opptak, instrumenter og modeller
        $LYD_ARB/venv/bin/python lyd/lag/musikk.py           # så stikk.py og effekter.py på samme måte
        $LYD_ARB/tts/venv/bin/python lyd/lag/stemme.py 2     # legg til navn på replikker for å lage bare dem
        $LYD_ARB/tts/venv/bin/python lyd/lag/kryssjekk.py
        $LYD_ARB/venv/bin/python lyd/lag/velg_stemme.py      # plukker det beste opptaket av hver replikk
        $LYD_ARB/venv/bin/python lyd/lag/pakk.py             # skriver mp3-filene, lyd.json og lista i lyd.js

## Stjele og satse

- `src/triks.js` er alt som skjer mellom rundene: trikskort, veddemål, dobbelt eller kvitt og Julepotten. Kortene står i `public/kort.js`, og bildene på dem lages av `modeller/kort.py`.
- Leker der man stjeler: `tyver`, `pakke`, `delstjel`, `duell`, `kupp` og `tema`. Leker der man satser: `hjul`, `rein`, `rakett`, `bank` og `auksjon`. Sjetongene er felles (`leker/felles/innsats.js`).

## Adjektivene

Etter hver runde får alle et adjektiv foran navnet, som «Grådige Kari» eller «Skråsikre Ola», ut fra hvordan de faktisk spiller. Serveren teller riktige og gale svar, fart, glemte svar, tyveri, satsing, stygge kort og plasseringer, og sammenligner med de andre i rommet. Den som vinner en runde, får ofte ordet som hører til leken: «Oppfinnsomme» for Skrotraketten, «Musikalske» for Gjett låta.

- Reglene og ordene ligger i `src/tilnavn.js`. En ny lek får sitt ord i `MESTER`, og `node test/tilnavn.mjs` sier fra hvis det mangler.
- Ordene skal tåle å stå på både femåringer og besteforeldre. Grunnen skal passe etter både «Kari» og «Du», altså uten «seg» og «sin».
- `node test/tilnavn.mjs 300 vis` spiller 300 kvelder med sju ulike typer spillere, og viser én av dem runde for runde.

## TV og høyttaler uten kabel

`public/send.js`: «Vis på TV» sender showet til en Chromecast eller TV med Cast rett fra Chrome på en datamaskin, og forklarer AirPlay, Android, Windows og kabel. «Høyttaler» sender lyden til
en Bluetooth-høyttaler. Bluetooth kan bare bære lyd, så bildet går alltid over wifi eller kabel.

## Lage en ny lek

Les `leker/LES-MEG.md` og kopier `leker/isflak/`. Prøv den uten å starte serveren:

    node leker/benk.mjs logikk <id>          # regler, poeng, juks og 2 til 40 spillere
    node leker/benk.mjs bilder <id> 7 3d     # bilder av TV og mobil
    node test/finger.mjs <adresse> <id>      # ekte berøring på mobilskjermen, mot en kjørende server
    node test/tilbake.mjs <adresse>          # inn i og ut av hver eneste lek, mot en kjørende server

Unngå leker som krever et trykk i akkurat riktig øyeblikk mot det som skjer på TV-en: forsinkelsen fra mobil til TV gjør dem urettferdige.

## Bildet

TV-siden er en 3D-verden i Three.js (`scene/`): `verden.js` er landsbyen, `figurer.js` de tolv figurene og
`scene.js` regissøren som iscenesetter hver fase. Bildet tegnes i ekte 4K når skjermen har det. Går det tregt, faller oppløsningen først, så effektene, og til slutt byttes det til 2D.
`/tv?4k=1` låser 3840 × 2160.
`/tv?3d=0` tvinger 2D, `/tv?kvalitet=0|1|2` låser kvaliteten, og tasten 3 bytter underveis.
`bygg.mjs` bunter alt, og kjøres automatisk av wrangler. En gratis Worker får bare være 3 MB, så modellene og fotografiene ligger i fjorten små
lager-Workere (`julekampen-lager-0` til `-19`, antallet er `LAGRE` i `bygg.mjs`) som bare hovedprogrammet når. `legg-ut.mjs` legger ut alt i riktig rekkefølge.

Modellene og lyset på snøen lages i Blender. De ferdige filene ligger i `modeller/ut/`, så Blender trengs bare når noe skal endres:
`pip install bpy pillow` (Python 3.13), så `node modeller/dump.mjs`, `python modeller/lag.py landsby`, `… lyskart` og `node modeller/pakk.mjs`.
Figurene har sin egen fil: `python modeller/figurer.py 0,5 lett` (nummer og `lett` eller `full`, uten noe bygges alt), så `node modeller/pakk-fig.mjs`.
Se på dem med `node test/figurer.mjs nart,modus <mappe>`, og lag portrettene med `node test/figurer.mjs portrett modeller/ut skarp`.

Belønningene ligger i `belonn()` i `src/worker.js`: rekker, raskest, medvind for sisteplassen, overraskelsesgaver og gullspørsmål.
Hvor lenge svaret holdes tilbake, styres av `spenn()` i `public/delt.js`, som TV, 3D-scene og mobil deler.

Spørsmål, regler, tider og rekkefølge ligger i `src/innhold.js`. Poeng og faser ligger i `src/worker.js`.

    npm install
    npm run dev        # http://localhost:8788
    npm test           # roboter spiller hele showet mot den lokale serveren
    node test/spill.mjs <adresse> maraton      # eller kort, full, eller lek,lek,lek
    TVSIDE=<mappe> node test/spill.mjs <adresse> kort   # en ekte TV-side i 3D ser på hele showet og stopper ved feil
    npm run deploy     # trenger CLOUDFLARE_API_TOKEN med Workers-tilgang

Rom slettes tolv timer etter siste aktivitet. `public/qrcode.js` er qrcode-generator 1.4.4 (MIT, Kazuhiko Arase).
Three.js er MIT, og skriften Titan One er OFL.
