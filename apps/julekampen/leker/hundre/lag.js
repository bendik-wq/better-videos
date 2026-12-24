// Navn og farge på lagene, likt på TV og mobil. Spiller dere i lag hele kvelden, brukes de lagene.
const FARGE = ['#d42a40', '#16875a', '#2b66cf', '#8445c0'], NAVN = ['Rødt lag', 'Grønt lag', 'Blått lag', 'Lilla lag'];
export const tone = (hex, f) => '#' + [1, 3, 5].map(i => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(Math.max(0, Math.min(255, f > 0 ? v + (255 - v) * f : v * (1 + f)))).toString(16).padStart(2, '0'); }).join('');
const lum = h => [1, 3, 5].reduce((a, i, j) => a + (parseInt(h.slice(i, i + 2), 16) / 255) ** 2.2 * [.2126, .7152, .0722][j], 0);
const dyp = h => { for (let i = 0; i < 12 && lum(h) > .2; i++) h = tone(h, -.09); return h; }; // kveldens lagfarger er lyse, her må hvit tekst synes
export const lagene = S => (S.spor?.lek?.lag || S.fasit?.lag || []).map((l, i) => { const n = l.nr >= 0 ? l.nr : i, e = l.nr >= 0 ? S.lag?.[l.nr] : null; return { i, p: l.p, navn: String(e?.navn || NAVN[n] || `Lag ${n + 1}`), farge: /^#[0-9a-f]{6}$/i.test(e?.farge) ? dyp(e.farge) : FARGE[n] || FARGE[0] }; });
