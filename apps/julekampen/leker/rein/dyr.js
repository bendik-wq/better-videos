// De seks reinsdyrene. Nummeret på dekkenet er plassen i lista pluss én, og fargen er lik på dekken, tavle, mobil og oddslapper.
export const DYR = [
  { navn: 'Lyn-Lasse', kort: 'Lasse', om: 'Lynrask ut, men blir sliten', farge: '#e0322f', lys: '#ff6b5e', mork: '#8f1620' },
  { navn: 'Tante Klumpfot', kort: 'Klumpfot', om: 'Treg først, vill til slutt', farge: '#8a4bc4', lys: '#b782ee', mork: '#4f2380' },
  { navn: 'Sindige Sverre', kort: 'Sverre', om: 'Bryr seg ikke om snøballer', farge: '#2f6fd6', lys: '#6aa6ff', mork: '#173a80' },
  { navn: 'Mosefnys', kort: 'Mosefnys', om: 'Raskest av alle, men elsker mose', farge: '#1d8a5b', lys: '#4cc98f', mork: '#0b4a30' },
  { navn: 'Kakemons', kort: 'Kakemons', om: 'Går av skaftet for en gulrot', farge: '#ee7420', lys: '#ffa155', mork: '#8a3a08' },
  { navn: 'Bitte Bjelle', kort: 'Bjelle', om: 'Liten, lett og helt uberegnelig', farge: '#1fb9b4', lys: '#6fe6df', mork: '#0b5f60' },
];
export const [LASSE, KLUMPFOT, SVERRE, MOSE, KAKE, BJELLE] = [0, 1, 2, 3, 4, 5];
export const odds = o => String(o).replace('.', ','); // 2,5 på norsk
// Høyeste innsats som gir mening på et dyr, så gevinsten aldri går over taket på 5900. Skjer bare med høy odds.
export const virksom = (sum, odds) => Math.min(sum, Math.floor(5900 / (odds - 1) / 10) * 10);
export const TAKT = [620, 500], SLARK = 170, KLAR = 2400; // ms mellom heiaropene i marsjen og i innspurten, hvor mye man kan bomme på takten, og hvor lenge dyrene står på startstreken
// Hodene ligger i ett bilde (tre i bredden, to i høyden). hode(d) gir et lite portrett til tekst på TV og mobil.
export const hode = (d, k = '') => `<i class="hode ${k}" style="background-position:${d % 3 * 50}% ${d > 2 ? 100 : 0}%"></i>`;
export const GULROT = '<svg class="rting" viewBox="0 0 48 48"><path d="M28 17C31 9 37 5 44 6c-1 7-5 11-12 14ZM25 16C22 10 23 5 27 2c4 4 5 9 3 15Z" fill="#4fbf4a"/><path d="M32 17c4 4 3 9-1 13C24 37 13 44 5 45c0-9 7-20 13-26 4-5 10-6 14-2Z" fill="#ff7f1f"/><path d="m22 20 5 4M16 27l5 4M12 34l4 3" stroke="#c64f06" stroke-width="2.4" stroke-linecap="round"/></svg>';
export const SNO = '<svg class="rting" viewBox="0 0 48 48"><circle cx="24" cy="24" r="19" fill="#eef4ff"/><path d="M24 43a19 19 0 0 0 18-24c-1 10-9 18-20 18-5 0-10-2-14-5 3 7 9 11 16 11Z" fill="#a9bfe8"/><circle cx="17" cy="16" r="4.5" fill="#fff"/><path d="M29 14h.1M34 24h.1M22 28h.1M15 26h.1" stroke="#a9bfe8" stroke-width="4" stroke-linecap="round"/></svg>';
