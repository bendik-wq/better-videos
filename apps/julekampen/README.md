# Julekampen

Julegameshow for hele stua. TV-en er scenen, mobilene er kontrollene. Kjører på Cloudflare Workers
med én Durable Object per rom.

- `/tv` lager et rom og viser showet. `/` er mobilsiden der spillerne blir med.
- Vertens snarveier: mellomrom = neste, P = pause, L = lyd, F = fullskjerm.
- Åtte rundetyper: quiz, sant eller tull, nærmest vinner, emojinøtta, flertallet, sledekappløp, bløff og finale med innsats.

TV-siden er en 3D-verden i Three.js (`scene/`): `verden.js` er landsbyen, `figurer.js` de tolv figurene og
`scene.js` regissøren som iscenesetter hver fase. Svake TV-er skrus ned i to trinn og faller så tilbake til 2D.
`/tv?3d=0` tvinger 2D, `/tv?kvalitet=0|1|2` låser kvaliteten, og tasten 3 bytter underveis.
`bygg.mjs` bunter alt inn i Workeren, og kjøres automatisk av wrangler.

Spørsmål, regler, tider og rekkefølge ligger i `src/innhold.js`. Poeng og faser ligger i `src/worker.js`.

    npm install
    npm run dev        # http://localhost:8788
    npm test           # roboter spiller hele showet mot den lokale serveren
    npm run deploy     # trenger CLOUDFLARE_API_TOKEN med Workers-tilgang

Rom slettes tolv timer etter siste aktivitet. `public/qrcode.js` er qrcode-generator 1.4.4 (MIT, Kazuhiko Arase).
Three.js er MIT, og skriften Titan One er OFL.
