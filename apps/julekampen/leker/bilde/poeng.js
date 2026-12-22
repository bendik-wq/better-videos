// Det et riktig svar er verdt akkurat nå: 1000 med en gang, ned mot 300. Brattere enn ellers, så det lønner seg å tørre.
export const VENT = 1500, TID = 18, verdi = t => 300 + 70 * Math.round(10 * (1 - Math.min(1, Math.max(0, (t - VENT) / (TID * 1000 - VENT)))));
// Hvor langt avsløringen er kommet, 0 til 1. Alt er synlig når det er tre sekunder igjen
export const START = 500, SLUTT = 15000, avsloring = t => Math.min(1, Math.max(0, (t - START) / (SLUTT - START)));
