// Farten er lik for serveren, mobilen og TV-en: gangeren vokser jevnt, og raketten når Julestjernen på ×6 etter 16 sekunder.
export const G = .112, STJERNE = 6;
export const ganger = ms => Math.min(STJERNE, Math.exp(G * Math.max(0, ms) / 1000)), tidVed = m => Math.log(m) / G * 1000;
export const FERDIG = tidVed(STJERNE), LAAST = 500, NED = 3000, FLUKT = 620; // reisetid, låst knapp i starten, nedtelling, og tida en snøball er i lufta (alt i ms)
export const skriv = m => (Math.floor(m * 100 + 1e-6) / 100).toFixed(2).replace('.', ',');
// Stedene raketten passerer på veien. Brukes av høydemåleren på TV-en, scenen og mobilen.
export const STEDER = [[1.5, 'Skyene'], [2, 'Nordlyset'], [3, 'Månen'], [4, 'Julekulene'], [6, 'Julestjernen']];
