// Regning på kloden: avstand i kilometer. Uten kartet, så serveren holder seg liten.
const G = Math.PI / 180;
export const km = (a, b) => { const p = Math.sin((b[0] - a[0]) * G / 2) ** 2 + Math.cos(a[0] * G) * Math.cos(b[0] * G) * Math.sin((b[1] - a[1]) * G / 2) ** 2; return 12742 * Math.asin(Math.min(1, Math.sqrt(p))); };
export const kmTekst = d => d < 1 ? 'under 1 km' : `${(d < 10 ? Math.round(d * 10) / 10 : Math.round(d)).toLocaleString('nb-NO')} km`;
