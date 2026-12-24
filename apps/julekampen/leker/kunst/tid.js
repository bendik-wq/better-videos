// Tidsplanen, felles for serveren, mobilen og TV-en. Alt i ms.
export const TEGN = 32000, LUFT = 1000, AAPNE = 1900, STEM = 14000, SLUTT = 400, DOMT = 1650; // DOMT: så lenge etter at teppet går opp, kommer dommen
export const plan = n => { const b = n <= 10 ? 1 : n <= 20 ? 2 : 3, g = Math.max(1, Math.ceil(n / b)); return { b, g, per: Math.round(Math.min(5000, Math.max(2850, 40000 / g))) }; };
// Hvor åpent teppet er (0 til 1) når gruppen har hengt i u ms
const glatt = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const teppe = (u, per) => Math.min(glatt(0, 620, u), 1 - glatt(per - 430, per - 60, u));
// Plassene på veggen når alle bildene henger der samtidig: [x, y, bredde] innenfor B x H med midten i 0,0
export function veggplan(n, B, H, forhold, luft, maks = 1e9) {
  let best = null; for (let k = 1; k <= n; k++) { const r = Math.ceil(n / k), b = Math.min(maks, B / k - luft, (H / r - luft) * forhold); if (!best || b > best.b + 1e-6) best = { k, r, b }; }
  const { k, r, b } = best || { k: 1, r: 1, b: maks }, cb = b + luft, ch = b / forhold + luft; return Array.from({ length: n }, (_, i) => { const rad = i / k | 0, m = rad === r - 1 ? n - rad * k : k; return [(i % k - (m - 1) / 2) * cb, ((r - 1) / 2 - rad) * ch, b]; });
}
