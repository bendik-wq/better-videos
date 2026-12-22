// Trommeslagene er de samme for serveren, mobilen og TV-en: alle regner dem ut fra nummeret på draget og når det startet.
export const INN = 3, MAKS = 17; // tre slag inntelling, og så høyst så mange slag det kan dras på
const tabell = [0, 1, 2].map(d => { const ut = [0]; let t = 0; for (let i = 0; i < INN + MAKS; i++) { t += Math.max(440, (800 - d * 60) * .972 ** Math.max(0, i - INN)); ut.push(Math.round(t)); } return ut; }); // det går fortere og fortere
export const slag = d => tabell[d] || tabell[2];
export const naermest = (d, t) => { const s = slag(d); let b = 0; for (let i = 1; i < s.length; i++) if (Math.abs(s[i] - t) < Math.abs(s[b] - t)) b = i; return b; };
// Hvor langt vi er kommet mot neste slag: [nummeret på neste slag, 0 til 1, lengden i ms]
export const mot = (d, t) => { const s = slag(d); let i = 0; while (i < s.length && s[i] <= t) i++; const l = i ? (s[i] ?? s[i - 1] + 440) - s[i - 1] : s[1]; return [i, i ? (t - s[i - 1]) / l : 1 + (t - s[0]) / l, l]; };
export const LAG = ['Rød', 'Grønn'];
