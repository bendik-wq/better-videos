// Det banken sier når den ringer. Hver replikk passer til situasjonen, og ingen brukes to ganger i samme omgang.
export const REPLIKKER = {
  forste: ['Banken her. Skal vi gjøre dette raskt?', 'Hallo? Jeg hører dere har en gave jeg vil ha.', 'God kveld. Jeg har talt pengene to ganger.', 'Et lite tilbud fra en nisse med små lommer.', 'Den første som går, får den varmeste kakaoen.'],
  raus: ['Jeg er i julestemning. Skynd dere før det går over!', 'Oi, jeg trykket feil. Nå må jeg stå for det.', 'Ikke si det til noen, men i kveld er jeg raus.'],
  opp: ['Mer enn sist. Nå svetter jeg under hatten.', 'Dere har flaks. Jeg liker ikke flaks.', 'Greit! Jeg tar det fra sparegrisen.', 'Dette svir i lommeboka.', 'Jeg måtte selge reservehatten for å få råd.'],
  ned: ['Prisen falt. Det gjorde visst humøret deres også.', 'Angrer dere på at dere ikke tok det forrige?', 'Salg! Nå er gaven nesten ingenting verdt.', 'Jeg ler ikke. Det er telefonen som spraker.'],
  storUte: ['Hørte jeg et sukk? Det var vel 3 000 som gikk.', 'Uten 3 000 er det mest papir igjen.'],
  storInne: ['Det kan ligge 3 000 i den. Det er derfor jeg ringer.', 'Ta pengene, så får jeg sove i natt.'],
  kullUte: ['Dere fant kullet mitt. Da må jeg betale mer.', 'Vet dere hvor lang tid jeg brukte på å pakke det kullet?'],
  kullInne: ['Kullet er der ennå. Jeg pakket det selv.', 'Kjenner dere lukta? Det kan være kull.'],
  lite: ['Innholdet er så som så. Men papiret er pent.', 'Det er ikke mye, men det er mer enn en pepperkake.'],
  mye: ['Så mye har jeg aldri betalt for en eske.', 'Jeg må sette meg litt. Dette er dyrt.'],
  alene: ['Bare du igjen? Da er det deg og meg.', 'De andre drikker kakao. Er ikke du tørst?'],
  ingenGikk: ['Ingen tok pengene? Jeg er litt såret.', 'Er dere modige eller bare sta? Det høres likt ut på telefon.'],
  mangeGikk: ['De lure sitter allerede på benken.', 'Nå er dere så få at jeg hører hjertene deres.'],
  siste: ['Siste tilbud. Så legger jeg på.', 'To gaver igjen, og jeg har svette votter.', 'Nå sier jeg ikke et ord til. Jo: ta pengene!', 'Vil dere bytte? Det hadde jeg ikke turt.'],
};
// Velger blant replikkene som passer akkurat nå. n: { runde, raus, tilbud, forrige, rest, nyss, inne, gikk }, brukt: det som er sagt før
export function velgReplikk(n, brukt, tilfeldig) {
  const g = [], legg = (navn, vekt = 1) => { for (let i = 0; i < vekt; i++) g.push(navn); }, snitt = n.rest.reduce((a, b) => a + b, 0) / n.rest.length;
  if (n.raus) legg('raus', 99); // et godt tilbud skal kunne høres
  if (n.runde === 0) legg('forste', 3); if (n.runde === 3) legg('siste', 3);
  if (n.nyss.includes(3000)) legg('storUte', 4); else if (n.rest.includes(3000) && n.runde > 0) legg('storInne');
  if (n.nyss.includes(-500)) legg('kullUte', 3); else if (n.rest.includes(-500) && n.runde > 0) legg('kullInne');
  if (n.runde > 0 && n.runde < 3) { if (n.tilbud > n.forrige * 1.1) legg('opp', 2); if (n.tilbud < n.forrige * .9) legg('ned', 3); if (!n.gikk) legg('ingenGikk'); }
  if (n.inne === 1 && n.runde > 0) legg('alene', 3); else if (n.gikk > 1) legg('mangeGikk', 2);
  if (snitt < 220) legg('lite', 2); if (snitt > 1050) legg('mye', 2);
  for (let i = 0; i < 40; i++) { const l = REPLIKKER[g[tilfeldig(g.length)] || 'forste'], r = l[tilfeldig(l.length)]; if (!brukt.includes(r)) return r; }
  return Object.values(REPLIKKER).flat().find(r => !brukt.includes(r)) || REPLIKKER.siste[0];
}
