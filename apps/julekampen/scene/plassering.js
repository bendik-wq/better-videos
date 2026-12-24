// Hvor ting står i verden. Brukes både av nettleseren og av Blender når modellene lages og lyset bakes.
export const LOYPE = 90, BAL = [-70, 20], MAL = 150;
let fro = 7; const rnd = () => (fro = (fro * 16807) % 2147483647) / 2147483647;
const glatt = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export function hoyde(x, z) {
  const n = Math.sin(x * .07) * Math.cos(z * .06) * 1.6 + Math.sin(x * .17 + z * .11) * .55 + Math.sin(z * .23 - x * .05) * .35 + 1.2;
  const rt = Math.hypot(x, z * .9 + (z > 0 ? -z * .35 : 0)), rb = Math.hypot(x - BAL[0], z - BAL[1]), dl = Math.abs(z - LOYPE - 3);
  const flat = Math.min(glatt(15, 30, rt), glatt(9, 24, rb), x > -45 ? glatt(12, 24, dl) : 1);
  // Lave fonner som vinden har lagt opp. Bare utenfor plassene der det spilles.
  const fonn = (Math.sin(x * .41 + 1.3 * Math.sin(z * .23)) * Math.cos(z * .37 + x * .11) * .17 + Math.sin(x * .83 + z * .52) * Math.sin(z * .71 - x * .29) * .08) * Math.min(glatt(16, 25, Math.hypot(x, z)), glatt(11, 18, rb), glatt(10, 17, dl));
  return n * flat + glatt(-45, -90, z) * 7 * (z < -45 ? 1 : 0) + fonn;
}
export const hytter = [[-17, -21, .5], [-27, -11, .9], [17, -20, -.5], [28, -10, -1], [-11, -37, .15], [13, -38, -.2], [-38, -30, .7], [38, -29, -.7], [18, 66, 0], [62, 64, .1], [106, 67, -.1], [-88, 2, .8], [-52, 1, -.6]];
export const steder = [];
const tre = (x, z, s) => { if (Math.hypot(x, z) < 19 || (Math.abs(x) < 15 && z > -8 && z < 60) || Math.abs(z - LOYPE) < 9.5 || (x > -40 && z > LOYPE && z < 132) || Math.hypot(x - BAL[0], z - BAL[1]) < 11 || (Math.abs(x - BAL[0]) < 11 && z > BAL[1] && z < 52) || (z > 46 && z < 72 && x > -35 && rnd() < .5) || hytter.some(h => Math.hypot(x - h[0], z - h[1]) < 6.5) || Math.hypot(x, z + 27) < 9) return; steder.push([x, z, s, rnd() * 6]); };
for (let i = 0; i < 260; i++) tre(-140 + rnd() * 280, -95 + rnd() * 150, .8 + rnd() * 1.3);
for (let i = 0; i < 130; i++) tre(-30 + rnd() * 250, 60 + rnd() * 19, .7 + rnd() * .9);

// --- Scenerammen rundt isen. v er vinkelen fra rett bak (−z) mot høyre, r er avstanden fra midten ---
export const pol = (v, r, y = 0) => [Math.sin(v) * r, y, -Math.cos(v) * r];
export const TRIB = { v0: .56, v1: 1.07, rader: [[15.75, .34], [16.95, .86]] };     // to lave rader på hver side: avstand og setehøyde
export const PORT = [8.3, -14.5, 3.7], MAST = [[15.3, -6.6, 6.5], [16.6, 5.5, 6]];  // x (begge sider), z og høyde
export const BUER = { r: 18.15, v: [.56, .815, 1.07], hoyde: 1.5, opp: 1.35 };      // lave trebuer med pærer bak tribunene
export const TRE = { x: 0, z: -27, r: y => 6.5 * (1 - (y - 1.6) / 15.7) + .15 };    // det store treet: radius i høyden y over foten
let f2 = 41; const r2 = () => (f2 = (f2 * 16807) % 2147483647) / 2147483647;
export const publikum = [];  // [x, y, z, vridning, størrelse, luefarge]
for (const s of [-1, 1]) TRIB.rader.forEach(([r, y], i) => { const n = 10 + i; for (let k = 0; k < n; k++) { const v = TRIB.v0 + (TRIB.v1 - TRIB.v0) * (k + .5 + (r2() - .5) * .3) / n; publikum.push([...pol(s * v, r + (r2() - .5) * .16, y), -s * v + (r2() - .5) * .35, .86 + r2() * .26, Math.floor(r2() * 6)]); } });

// Hengende ledninger: [fra, til, heng, antall pærer]
const treTopp = [0, hoyde(0, -27) + 16.6, -27];
export const lenker = [];
for (const s of [-1, 1]) {
  const [a, b] = MAST.map(([x, z, h]) => [s * x, h, z]), p = [s * PORT[0], PORT[2] + .1, PORT[1]];
  lenker.push([a, treTopp, 2.2, 42], [p, [s * 2.3, hoyde(0, -27) + 11.6, -25], 1.3, 22], [a, b, 1, 19], [p, a, 1.15, 17]);
}
export const punkt = ([a, b, heng], u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 4 * u * (1 - u) * heng, a[2] + (b[2] - a[2]) * u];
export const FAKLER = [[-1.13, 15.3, 1.75], [1.13, 15.3, 1.75], [-.50, 15.5, 1.55], [.50, 15.5, 1.55], [-1.95, 15.4, 1.75], [1.95, 15.4, 1.75]];  // [v, r, høyde til flammen]
export const ISLYKTER = [-.40, -.27, -.14, .14, .27, .40, -1.42, 1.42, -1.72, 1.72, -2.25, 2.25, -2.7, 2.7].map(v => [v, 14.75, .74]);
export const STILYKTER = [[-2.7, -17.4], [2.7, -17.4], [-3.5, -20.2], [3.5, -20.2]];  // små lykter langs stien inn til treet
export const bakskog = [];   // skogen bak landsbyen, som gjør overgangen til fjellene myk
for (let i = 0; i < 170; i++) { const x = -172 + r2() * 370, z = -136 + r2() * 44; if (Math.sin(x * .045 + 1) + Math.sin(z * .11 + x * .02) > -.75) bakskog.push([x, z, 1.1 + r2() * 1.2, r2() * 6]); }
// Hvor langt et punkt er fra nærmeste sted det spilles
export const naer = (x, z) => Math.min(Math.hypot(x, z), Math.hypot(x - BAL[0], z - BAL[1]), Math.abs(z - LOYPE) + Math.max(0, -28 - x));
// Graner med lyslenke: numre i steder, noen rundt landsbyen og noen langs løypa
export const lystraer = [...steder.map((_, i) => i).filter(i => i % 3 === 0 && steder[i][1] < 58 && naer(steder[i][0], steder[i][1]) < 44).slice(0, 18), ...steder.map((_, i) => i).filter(i => i % 6 === 0 && steder[i][1] >= 58 && naer(steder[i][0], steder[i][1]) < 34).slice(0, 14)];

// Formen på en gran: lag av hengende greiner rundt en stamme, uten farger. Nettleseren legger snøen på i shaderen, og Blender maler den i hjørnene.
// g er fire tall per punkt: hvor langt ute på greina (0 innerst, 1 ytterst, over 1 er undersiden), hvor midt på greina (1 midt på, 0 mellom to), skygge og stamme (1) eller ikke.
export function granform({ hoy = 5, bred = 1.8, lag = 7, gren = 10, kol = 4, ring = 4, fro = 1, stamme = 6 } = {}) {
  let f = fro * 7919 + 13; const r = () => (f = (f * 16807) % 2147483647) / 2147483647, p = [], g = [], i = [], T2 = Math.PI * 2; for (let k = 0; k < 6; k++) r();
  const punkt_ = (x, y, z, s, l, a, w) => (p.push(x, y, z), g.push(s, l, a, w), p.length / 3 - 1);
  for (let j = 0; j < 2; j++) for (let k = 0; k < stamme; k++) { const a = k / stamme * T2, q = bred * (j ? .07 : .115); punkt_(Math.cos(a) * q, j ? hoy * .30 : -.4, Math.sin(a) * q, 0, 0, j ? .3 : .85, 1); if (!j) i.push(k, k + stamme, (k + 1) % stamme, (k + 1) % stamme, k + stamme, (k + 1) % stamme + stamme); }
  for (let j = 0; j < lag; j++) {
    const u = j / (lag - 1), topp = j === lag - 1, yb = hoy * (.055 + .75 * u ** .96), h = hoy * (topp ? .20 : .25 - .075 * u), R = bred * (1 - .86 * u ** .9) * (.96 + .08 * r()), n = Math.max(4, Math.round(gren * (1 - .5 * u))), K = n * kol, vri = r() * T2, w = r() * .5;
    const len = Array.from({ length: n }, () => .86 + r() * .26), heng = Array.from({ length: n }, () => (r() - .35) * .20), rader = [], ap = punkt_(0, yb + h * 1.02, 0, 0, 1, topp ? 1 : .35, w);
    for (let q = 1; q <= ring + 2; q++) { const s = Math.min(1, q / ring), leppe = q === ring + 1, under = q === ring + 2, rad = []; for (let k = 0; k < K; k++) {
      const m = Math.round(k / kol), t = k / kol - m, L = Math.cos(t * Math.PI) ** .75, l = len[m % n], sk = s * (.58 + (l - .58) * L), a = vri + k / K * T2, ut = under ? .42 : sk * (leppe ? .965 : 1);
      let y = yb + h * (1 - (.26 * sk + .74 * sk * sk)) - h * L * s * s * (.05 + heng[m % n]) + R * .15 * L * Math.sin(Math.PI * Math.min(1, s * .92)) ** .8; if (leppe) y -= R * .10; if (under) y = yb + h * .42;
      rad.push(punkt_(Math.cos(a) * R * ut, y, Math.sin(a) * R * ut, under ? 1.7 : leppe ? 1.14 : s, L, under ? .12 : (topp ? .75 + .25 * s : .22 + .78 * Math.min(1, s * 1.35) ** 1.5) * (.58 + .42 * L), w));
    } rader.push(rad); }
    for (let k = 0; k < K; k++) { const k2 = (k + 1) % K; i.push(ap, rader[0][k2], rader[0][k]); for (let q = 0; q < rader.length - 1; q++) { const [a, b, c, d] = [rader[q][k], rader[q][k2], rader[q + 1][k], rader[q + 1][k2]]; i.push(a, b, c, b, d, c); } }
  }
  return { p, g, i };
}
