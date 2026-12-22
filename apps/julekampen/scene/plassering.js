// Hvor ting står i verden. Brukes både av nettleseren og av Blender når lyset bakes.
export const LOYPE = 90, BAL = [-70, 20], MAL = 150;
let fro = 7; const rnd = () => (fro = (fro * 16807) % 2147483647) / 2147483647;
const glatt = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export function hoyde(x, z) {
  const n = Math.sin(x * .07) * Math.cos(z * .06) * 1.6 + Math.sin(x * .17 + z * .11) * .55 + Math.sin(z * .23 - x * .05) * .35 + 1.2;
  const flat = Math.min(glatt(15, 30, Math.hypot(x, z * .9 + (z > 0 ? -z * .35 : 0))), glatt(9, 24, Math.hypot(x - BAL[0], z - BAL[1])), x > -45 ? glatt(12, 24, Math.abs(z - LOYPE - 3)) : 1);
  return n * flat + glatt(-45, -90, z) * 7 * (z < -45 ? 1 : 0);
}
export const hytter = [[-17, -21, .5], [-27, -11, .9], [17, -20, -.5], [28, -10, -1], [-11, -37, .15], [13, -38, -.2], [-38, -30, .7], [38, -29, -.7], [18, 66, 0], [62, 64, .1], [106, 67, -.1], [-88, 2, .8], [-52, 1, -.6]];
export const steder = [];
const tre = (x, z, s) => { if (Math.hypot(x, z) < 19 || (Math.abs(x) < 15 && z > -8 && z < 60) || Math.abs(z - LOYPE) < 9.5 || (x > -40 && z > LOYPE && z < 132) || Math.hypot(x - BAL[0], z - BAL[1]) < 11 || (Math.abs(x - BAL[0]) < 11 && z > BAL[1] && z < 52) || (z > 46 && z < 72 && x > -35 && rnd() < .5) || hytter.some(h => Math.hypot(x - h[0], z - h[1]) < 6.5) || Math.hypot(x, z + 27) < 9) return; steder.push([x, z, s, rnd() * 6]); };
for (let i = 0; i < 260; i++) tre(-140 + rnd() * 280, -95 + rnd() * 150, .8 + rnd() * 1.3);
for (let i = 0; i < 130; i++) tre(-30 + rnd() * 250, 60 + rnd() * 19, .7 + rnd() * .9);
