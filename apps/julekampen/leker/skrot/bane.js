// Rampa og målestokken. Likt på serveren, TV-en og mobilen, ellers flyr de tre ulike turer.
export const VINKEL = 52, METER = 2, HOYDE = 6.4; // rampa peker 52 grader opp, én enhet i scenen er to meter på skiltene, og setet starter 6,4 enheter over snøen
export const BANE = { x: 0, y: HOYDE, rot: -(90 - VINKEL) * Math.PI / 180, fart: 9, skinne: 7, maks: 16 };
export const meter = b => Math.round(b.slutt * METER);
