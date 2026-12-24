# Julekampen

Julegameshow for hele stua. TV-en er scenen, mobilene er kontrollene. Kjører på Cloudflare Workers
med én Durable Object per rom.

- `/tv` lager et rom og viser showet. `/` er mobilsiden der spillerne blir med.
- Vertens snarveier: mellomrom = neste, P = pause, L = lyd, F = fullskjerm, 3 = 3D av/på, 4 = lås til 4K.
- Lengder: kort, hele showet og maraton trekker leker tilfeldig (`src/program.js`). «Velg selv» lar verten plukke.
- De tolv faste rundene ligger i `src/`. De andre lekene er egne mapper i `leker/`, og nye mapper blir med av seg selv.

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

Unngå leker som krever et trykk i akkurat riktig øyeblikk mot det som skjer på TV-en: forsinkelsen fra mobil til TV gjør dem urettferdige.

## Bildet

TV-siden er en 3D-verden i Three.js (`scene/`): `verden.js` er landsbyen, `figurer.js` de tolv figurene og
`scene.js` regissøren som iscenesetter hver fase. Bildet tegnes i ekte 4K når skjermen har det. Går det tregt, faller oppløsningen først, så effektene, og til slutt byttes det til 2D.
`/tv?4k=1` låser 3840 × 2160.
`/tv?3d=0` tvinger 2D, `/tv?kvalitet=0|1|2` låser kvaliteten, og tasten 3 bytter underveis.
`bygg.mjs` bunter alt, og kjøres automatisk av wrangler. En gratis Worker får bare være 3 MB, så modellene og fotografiene ligger i fjorten små
lager-Workere (`julekampen-lager-0` til `-13`, antallet er `LAGRE` i `bygg.mjs`) som bare hovedprogrammet når. `legg-ut.mjs` legger ut alt i riktig rekkefølge.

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
