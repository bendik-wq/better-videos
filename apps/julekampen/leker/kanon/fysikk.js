// Kulebanen, felles for server, TV og mobil. Luftmotstanden er lineær, så banen kan regnes ut direkte for et hvilket som helst tidspunkt.
// Aksene: kanonen står i origo, -z er framover, x er til høyre og y er opp. Alt er i meter og sekunder.
export const G = 12, DRAG = .13, VINKEL = .87, MUNN = [0, 6.5, -3.4], PIPE_H = 1.7, AMAX = .5;
const rund = (x, n = 1000) => Math.round(x * n) / n;
export const fart = p => 9 + 30 * p; // draget fra 0 til 1 gir utgangsfarten
export const start = (a, p) => { const v = fart(p), h = v * Math.cos(VINKEL); return [rund(Math.sin(a) * h), rund(v * Math.sin(VINKEL)), rund(-Math.cos(a) * h)]; };
export function sted([vx, vy, vz], vind, t) { const e = (1 - Math.exp(-DRAG * t)) / DRAG; return [MUNN[0] + vind * t + (vx - vind) * e, MUNN[1] + (vy + G / DRAG) * e - G * t / DRAG, MUNN[2] + vz * e]; }
export function tidTil(v, y) { let a = v[1] / G * .8, b = 9; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; sted(v, 0, m)[1] > y ? a = m : b = m; } return rund((a + b) / 2); } // når figuren er på vei ned gjennom høyden y
// Målet: { x, z, r: [pipe, 3-ring, 2-ring, 1-ring] }
export function land(a, p, vind, m) {
  const v = start(a, p), tp = tidTil(v, PIPE_H), tb = tidTil(v, 0), [px, , pz] = sted(v, vind, tp), [x, , z] = sted(v, vind, tb), d = Math.hypot(x - m.x, z - m.z);
  if (Math.min(d, Math.hypot(px - m.x, pz - m.z)) < m.r[0]) return { v, T: tp, x: m.x, z: m.z, po: 5, d: 0 };
  return { v, T: tb, x: rund(x, 100), z: rund(z, 100), po: d < m.r[1] ? 3 : d < m.r[2] ? 2 : d < m.r[3] ? 1 : 0, d: rund(d, 100) };
}
