// Trikskortene: navn, tekst og regler. Brukes av serveren, mobilen og TV-en, så her er det bare data og tegning av selve kortet.
// mal: kortet spilles på en annen. n: færrest spillere. neste: virker i neste vanlige runde. bak: for dem som ligger bak. slag: fargen på kortet.
export const KORT = {
  tyv: { navn: 'Lommetyven', slag: 'stjel', tekst: 'Stjel 10 % av poengene til den du velger.', mal: 'Hvem skal lommetyven besøke?', n: 2 },
  snylter: { navn: 'Snylteren', slag: 'stjel', tekst: 'Ta halvparten av alt den du velger vinner i neste runde.', mal: 'Hvem vil du snylte på?', n: 2, neste: true },
  vakt: { navn: 'Vakthunden', slag: 'vern', tekst: 'Passer på deg i hemmelighet. Den neste som prøver seg på deg, blir bitt.', n: 2 },
  dobbel: { navn: 'Dobbel gløgg', slag: 'sats', tekst: 'Alt du vinner i neste runde, teller dobbelt.', n: 1, neste: true },
  mynt: { navn: 'Sjansemynten', slag: 'sats', tekst: 'Kron gir deg en god slant. Mynt koster deg halvparten så mye.', n: 1 },
  storm: { navn: 'Snøstormen', slag: 'luring', tekst: 'Snø ned mobilen til den du velger når neste runde starter.', mal: 'Hvem skal snø ned?', n: 2, neste: true },
  bytte: { navn: 'Byttenissen', slag: 'luring', tekst: 'Bytt poeng med den som ligger rett foran deg. Høyst 2000 skifter hender.', n: 2, bak: true },
  robin: { navn: 'Robin Nisse', slag: 'stjel', tekst: 'Ta 12 % fra den som leder, og del på de tre som ligger sist.', n: 4, bak: true },
  skatt: { navn: 'Skattefuten', slag: 'stjel', tekst: 'Alle som ligger foran deg, må betale deg 100 hver.', n: 3, bak: true },
  lodd: { navn: 'Skrapeloddet', slag: 'sats', tekst: 'Skrap og se. Du kan få alt fra kull til hele Julepotten.', n: 1 },
};
export const kortHtml = (id, klasse = '') => `<span class="kort k-${KORT[id]?.slag || 'bak'} ${klasse}"><img src="/kort-${KORT[id] ? id : 'bak'}.webp" alt="" draggable="false" onerror="this.remove()">${KORT[id] ? `<b>${KORT[id].navn}</b>` : ''}</span>`;
export const myntHtml = (vant, klasse = '') => `<span class="myntkast ${klasse}" style="--slutt:${vant ? 1800 : 1980}deg"><img src="/kort-kron.webp" alt=""><img src="/kort-kull.webp" alt=""></span>`;
