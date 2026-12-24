// Borgfysikken: små stive kropper i to dimensjoner (klosser, planker, trekanter og en kule) med støt, friksjon og skader.
// Mobilen, TV-en og serveren regner ut nøyaktig det samme hver for seg: fast steg på 1/60 sekund, bare pluss, minus, gange, dele og rot
// (egne sin og cos), ingen tilfeldighet, og alt som går inn er avrundet. Løseren er «myke delsteg»: fire små steg per bilde med varmstart,
// først med retting av overlapp og så en runde uten, så stabler står helt stille og tunge ting kan ligge oppå lette.
const PI = Math.PI, TO = 2 * PI, H2 = PI / 2;
export const sin = v => { let x = v - Math.round(v / TO) * TO; if (x > H2) x = PI - x; else if (x < -H2) x = -PI - x; const q = x * x; return x * (1 - q / 6 * (1 - q / 20 * (1 - q / 42 * (1 - q / 72 * (1 - q / 110))))); }, cos = v => sin(v + H2);
export const G = 16, DT = 1 / 60, SUB = 4, RUTE = .25, BREDDE = 9, HOYDE = 9, PENGER = 100, MAKS = 14, SX = -11, SY = 2.3; // spretterten står i (SX, SY), tomta går fra -4,5 til 4,5
const klem = (x, a, b) => x < a ? a : x > b ? b : x;

// b, h: størrelse. tett: vekt per flate. mu: friksjon. e: sprett. liv: hvor mye juling den tåler
export const TYPER = {
  a: { navn: 'Trekloss', b: 1.5, h: 1.5, tett: .6, pris: 6, mu: .62, e: 0, liv: 30 },
  b: { navn: 'Planke', b: 4, h: .5, tett: .7, pris: 8, mu: .62, e: 0, liv: 26 },
  c: { navn: 'Stein', b: 2, h: 1.5, tett: 2.1, pris: 16, mu: .72, e: 0, liv: 1e6 },
  d: { navn: 'Is', b: 2.5, h: 1.5, tett: .8, pris: 4, mu: .06, e: 0, liv: 7 },
  e: { navn: 'Høy', b: 2, h: 1.5, tett: .42, pris: 9, mu: .95, e: 0, liv: 46, myk: 1 },
  f: { navn: 'Tak', b: 3, h: 1.5, tett: .6, pris: 8, mu: .5, e: 0, liv: 30, tri: 1 },
  k: { navn: 'Kongen', b: 1, h: 1.5, tett: .9, pris: 0, mu: .75, e: 0, liv: 1e6 },
  s: { navn: 'Støtte', b: 1, h: 1, tett: 1, pris: 0, mu: .8, e: 0, liv: 40 }, t: { navn: 'Støtte', b: 1, h: 2, tett: 1, pris: 0, mu: .8, e: 0, liv: 40 }, u: { navn: 'Støtte', b: 1, h: 3, tett: 1, pris: 0, mu: .8, e: 0, liv: 40 },
};
export const HYLLE = ['a', 'b', 'c', 'd', 'e', 'f'];
// Tre skudd, tre slags ammunisjon. vekk: sekunder fra første treff til den er borte
export const AMMO = [
  { navn: 'Snøball', rad: .45, m: 1.7, e: .05, mu: .5, v: 25, vekk: .1 },
  { navn: 'Julekule', rad: .55, m: 2.3, e: .82, mu: .2, v: 23.5, vekk: 2.4 },
  { navn: 'Brunost', b: 1.1, h: .8, m: 5.2, e: .02, mu: .5, v: 20.5, vekk: 2.2 },
];
export const fart0 = (am, p) => 8 + (AMMO[am].v - 8) * p; // kraften p er 0 til 1

const HJ = {}; // hjørner og normaler i klossens eget rom, mot klokka
const hjorner = (b, h, tri) => HJ[b + '/' + h + '/' + (tri ? 1 : 0)] ||= (() => { const x = tri ? [-b / 2, b / 2, 0] : [-b / 2, b / 2, b / 2, -b / 2], y = tri ? [-h / 3, -h / 3, 2 * h / 3] : [-h / 2, -h / 2, h / 2, h / 2], n = x.length, nx = [], ny = []; for (let i = 0; i < n; i++) { const j = (i + 1) % n, ex = x[j] - x[i], ey = y[j] - y[i], l = Math.sqrt(ex * ex + ey * ey); nx.push(ey / l); ny.push(-ex / l); } return { x, y, nx, ny, n }; })();
function kropp(type, x, y, r, skade = 0) {
  const q = TYPER[type] || type, form = q.rad ? null : hjorner(q.b, q.h, q.tri), m = q.m || (q.tri ? .5 : 1) * q.b * q.h * q.tett, I = q.rad ? .5 * m * q.rad * q.rad : q.tri ? m * (q.b * q.b / 24 + q.h * q.h / 18) : m * (q.b * q.b + q.h * q.h) / 12;
  const o = { type, x, y, r, c: 1, s: 0, vx: 0, vy: 0, w: 0, dx: 0, dy: 0, dr: 0, m, im: 1 / m, ii: 1 / I, mu: q.mu, e: q.e, rad: q.rad || 0, form, n: form ? form.n : 0, X: [0, 0, 0, 0], Y: [0, 0, 0, 0], NX: [0, 0, 0, 0], NY: [0, 0, 0, 0], x0: 0, x1: 0, y0: 0, y1: 0, liv: q.liv || 1e9, skade, borte: 0, myk: q.myk || 0 };
  flate(o); return o;
}
function flate(o) { // regner ut hjørnene i verden
  if (o.rad) { o.x0 = o.x - o.rad; o.x1 = o.x + o.rad; o.y0 = o.y - o.rad; o.y1 = o.y + o.rad; return; }
  const c = o.c = cos(o.r), s = o.s = sin(o.r), F = o.form; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let i = 0; i < F.n; i++) { const x = o.x + c * F.x[i] - s * F.y[i], y = o.y + s * F.x[i] + c * F.y[i]; o.X[i] = x; o.Y[i] = y; o.NX[i] = c * F.nx[i] - s * F.ny[i]; o.NY[i] = s * F.nx[i] + c * F.ny[i]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  o.x0 = x0; o.x1 = x1; o.y0 = y0; o.y1 = y1;
}

// --- Kontakt mellom to kropper. U fylles med normal (fra A til B) og opptil to punkter ---
const U = { n: 0, nx: 0, ny: 0, x: [0, 0], y: [0, 0], s: [0, 0], id: [0, 0] };
let mS = 0, mI = 0;
function storstGap(A, B, marg) { // sida på A der B ligger lengst unna
  mS = -1e9; for (let i = 0; i < A.n; i++) { const nx = A.NX[i], ny = A.NY[i], ax = A.X[i], ay = A.Y[i]; let d = 1e9; for (let j = 0; j < B.n; j++) { const q = (B.X[j] - ax) * nx + (B.Y[j] - ay) * ny; if (q < d) d = q; } if (d > mS) { mS = d; mI = i; if (d > marg) return false; } } return true;
}
function kantKant(A, B, marg) {
  U.n = 0; if (!storstGap(A, B, marg)) return 0; const sa = mS, ia = mI; if (!storstGap(B, A, marg)) return 0; const snu = mS > sa + .002, R = snu ? B : A, I = snu ? A : B, i = snu ? mI : ia, i2 = (i + 1) % R.n, nx = R.NX[i], ny = R.NY[i], ex = -ny, ey = nx;
  let j = 0, best = 1e9; for (let q = 0; q < I.n; q++) { const d = I.NX[q] * nx + I.NY[q] * ny; if (d < best) { best = d; j = q; } }
  const j2 = (j + 1) % I.n, lo = R.X[i] * ex + R.Y[i] * ey, hi = R.X[i2] * ex + R.Y[i2] * ey; let px = I.X[j], py = I.Y[j], qx = I.X[j2], qy = I.Y[j2], u = px * ex + py * ey, v = qx * ex + qy * ey; const dx = qx - px, dy = qy - py, du = v - u;
  if ((u > hi && v > hi) || (u < lo && v < lo)) return 0;
  if (du < -1e-9 || du > 1e-9) { const px0 = px, py0 = py; if (u > hi) { const f = (hi - u) / du; px = px0 + dx * f; py = py0 + dy * f; } else if (u < lo) { const f = (lo - u) / du; px = px0 + dx * f; py = py0 + dy * f; } if (v > hi) { const f = (hi - u) / du; qx = px0 + dx * f; qy = py0 + dy * f; } else if (v < lo) { const f = (lo - u) / du; qx = px0 + dx * f; qy = py0 + dy * f; } }
  const s1 = (px - R.X[i]) * nx + (py - R.Y[i]) * ny, s2 = (qx - R.X[i]) * nx + (qy - R.Y[i]) * ny, id = (snu ? 128 : 0) + i * 32 + j * 4; let n = 0;
  if (s1 <= marg) { U.x[n] = px - nx * s1 / 2; U.y[n] = py - ny * s1 / 2; U.s[n] = s1; U.id[n++] = id; } if (s2 <= marg) { U.x[n] = qx - nx * s2 / 2; U.y[n] = qy - ny * s2 / 2; U.s[n] = s2; U.id[n++] = id + 1; }
  U.nx = snu ? -nx : nx; U.ny = snu ? -ny : ny; return U.n = n;
}
function kantKule(A, B, marg) { // B er kula
  U.n = 0; if (!storstGapKule(A, B, marg)) return 0; const i = mI, i2 = (i + 1) % A.n, x1 = A.X[i], y1 = A.Y[i], x2 = A.X[i2], y2 = A.Y[i2], ex = x2 - x1, ey = y2 - y1, u = ((B.x - x1) * ex + (B.y - y1) * ey) / (ex * ex + ey * ey); let nx = A.NX[i], ny = A.NY[i], d = mS;
  if (mS > 1e-6 && (u < 0 || u > 1)) { const hx = u < 0 ? x1 : x2, hy = u < 0 ? y1 : y2, qx = B.x - hx, qy = B.y - hy; d = Math.sqrt(qx * qx + qy * qy); if (d - B.rad > marg) return 0; nx = qx / d; ny = qy / d; }
  U.nx = nx; U.ny = ny; U.s[0] = d - B.rad; U.x[0] = B.x - nx * (B.rad + U.s[0] / 2); U.y[0] = B.y - ny * (B.rad + U.s[0] / 2); U.id[0] = 1; return U.n = 1;
}
function storstGapKule(A, B, marg) { mS = -1e9; for (let i = 0; i < A.n; i++) { const d = (B.x - A.X[i]) * A.NX[i] + (B.y - A.Y[i]) * A.NY[i]; if (d > mS) { mS = d; mI = i; if (d - B.rad > marg) return false; } } return true; }
function gulv(B, marg) { // bakken er flat i y = 0
  U.n = 0; U.nx = 0; U.ny = 1; if (B.rad) { const s = B.y - B.rad; if (s > marg) return 0; U.x[0] = B.x; U.y[0] = s / 2; U.s[0] = s; U.id[0] = 1; return U.n = 1; }
  let a = -1, b = -1; for (let i = 0; i < B.n; i++) { const y = B.Y[i]; if (y > marg) continue; if (a < 0 || y < B.Y[a]) { b = a; a = i; } else if (b < 0 || y < B.Y[b]) b = i; } if (a < 0) return 0; if (b >= 0 && b < a) { const q = a; a = b; b = q; }
  U.x[0] = B.X[a]; U.y[0] = B.Y[a] / 2; U.s[0] = B.Y[a]; U.id[0] = a + 1; if (b < 0) return U.n = 1; U.x[1] = B.X[b]; U.y[1] = B.Y[b] / 2; U.s[1] = B.Y[b]; U.id[1] = b + 1; return U.n = 2;
}

// --- Myke kontakter: 30 svingninger i sekundet, sterkt dempet ---
const H = DT / SUB, myk = (hz, z) => { const o = TO * hz, a1 = 2 * z + H * o, a2 = H * o * a1, a3 = 1 / (1 + a2); return [o / a1, a2 * a3, a3]; }, [BR, MS, IS] = myk(30, 10), [BRG, MSG, ISG] = myk(60, 10), N = 20, BAKKE = { x: 0, y: 0, vx: 0, vy: 0, w: 0, dx: 0, dy: 0, dr: 0, im: 0, ii: 0, mu: .8, e: 0, liv: 1e9, borte: 0, myk: 0, bakke: 1 };
const punkt = () => ({ id: 0, rax: 0, ray: 0, rbx: 0, rby: 0, s: 0, pn: 0, pt: 0, mn: 0, mt: 0, vr: 0, j: 0 });

export class Verden {
  // klosser: [[type, x, y, vinkel, skade, borte], …]
  constructor(klosser, vaken = true) { this.B = klosser.map(([t, x, y, r, sk = 0, borte = 0]) => { const o = kropp(t, x, y, r, sk); o.borte = borte; return o; }); this.vaken = vaken; this.t = 0; this.ro = 0; this.tab = []; this.K = []; this.kule = null; this.treff = -1; this.hend = []; this.hardest = 0; }
  skyt(am, a, p) { const q = AMMO[am], v = fart0(am, p), o = this.kule = kropp(q, SX, SY, 0); o.am = am; o.vx = v * cos(a); o.vy = v * sin(a); this.B.push(o); return this; }
  // Ett steg på 1/60 sekund. Gir false når alt har falt til ro
  steg() {
    const B = this.B, n = B.length, K = this.K, tab = this.tab, kule = this.kule, t = ++this.t; let nk = 0;
    if (!this.vaken && !kule) return false;
    for (let j = 0; j < n; j++) {
      const b = B[j]; if (b.borte || (!this.vaken && b !== kule)) continue; const marg = b === kule ? .03 + Math.sqrt(b.vx * b.vx + b.vy * b.vy) * DT : .03;
      if (b.y0 < marg && gulv(b, marg)) nk = this.kontakt(BAKKE, b, N - 1, j, nk);
      for (let i = 0; i < j; i++) { const a = B[i]; if (a.borte || a.x0 > b.x1 + marg || b.x0 > a.x1 + marg || a.y0 > b.y1 + marg || b.y0 > a.y1 + marg) continue; if (b.rad ? kantKule(a, b, marg) : kantKant(a, b, marg)) nk = this.kontakt(a, b, i, j, nk); }
    }
    if (kule && !kule.borte) for (let q = 0; q < nk; q++) { const M = K[q]; if (M.b !== kule) continue; let naer = false; for (let i = 0; i < M.n; i++) if (M.p[i].s + M.p[i].vr * DT < .01) naer = true; if (!naer) continue; if (this.treff < 0) { this.treff = t; const v = Math.sqrt(kule.vx * kule.vx + kule.vy * kule.vy); this.hend.push([t, 'treff', M.a.bakke ? -1 : B.indexOf(M.a), M.p[0].rbx + kule.x, M.p[0].rby + kule.y, v]); } if (!M.a.bakke) { this.vaken = true; if (M.a.myk && !M.brukt) { M.brukt = 1; kule.vx *= .42; kule.vy *= .42; kule.w *= .3; this.hend.push([t, 'demp', B.indexOf(M.a)]); } } }
    const vaken = this.vaken;
    for (let d = 0; d < SUB; d++) {
      for (let j = 0; j < n; j++) { const b = B[j]; if (b.borte || (!vaken && b !== kule)) continue; b.vy -= G * H; b.w *= .9995; }
      for (let q = 0; q < nk; q++) { const M = K[q], a = M.a, b = M.b, nx = M.nx, ny = M.ny; for (let i = 0; i < M.n; i++) { const p = M.p[i], X = p.pn * nx - p.pt * ny, Y = p.pn * ny + p.pt * nx; a.vx -= a.im * X; a.vy -= a.im * Y; a.w -= a.ii * (p.rax * Y - p.ray * X); b.vx += b.im * X; b.vy += b.im * Y; b.w += b.ii * (p.rbx * Y - p.rby * X); } }
      this.los(nk, true);
      for (let j = 0; j < n; j++) { const b = B[j]; if (b.borte || (!vaken && b !== kule)) continue; b.dx += b.vx * H; b.dy += b.vy * H; b.dr += b.w * H; }
      this.los(nk, false); for (let q = 0; q < nk; q++) { const M = K[q]; for (let i = 0; i < M.n; i++) M.p[i].j += M.p[i].pn; }
    }
    for (let q = 0; q < nk; q++) { const M = K[q]; if (M.e <= 0) continue; const a = M.a, b = M.b, nx = M.nx, ny = M.ny; for (let i = 0; i < M.n; i++) { const p = M.p[i]; if (p.vr > -1.5 || p.j <= 0) continue; const vn = (b.vx - b.w * p.rby - a.vx + a.w * p.ray) * nx + (b.vy + b.w * p.rbx - a.vy - a.w * p.rax) * ny; let f = -p.mn * (vn + M.e * p.vr); const ny2 = Math.max(p.pn + f, 0); f = ny2 - p.pn; p.pn = ny2; p.j += f; const X = f * nx, Y = f * ny; a.vx -= a.im * X; a.vy -= a.im * Y; a.w -= a.ii * (p.rax * Y - p.ray * X); b.vx += b.im * X; b.vy += b.im * Y; b.w += b.ii * (p.rbx * Y - p.rby * X); } }
    // skader: støt som er mye hardere enn vekta av det som ligger oppå
    for (let q = 0; q < nk; q++) { const M = K[q]; let j = 0; for (let i = 0; i < M.n; i++) j += M.p[i].j; if (j > this.hardest && (M.a === kule || M.b === kule)) this.hardest = j; if (j < 4) continue; for (const o of [M.a, M.b]) { if (o.liv > 1e5) continue; const g = j - (o.type === 'd' ? 5 : 9); if (g > 0) o.skade += g; } }
    let rolig = true;
    for (let j = 0; j < n; j++) {
      const b = B[j]; if (b.borte || (!vaken && b !== kule)) continue; b.x += b.dx; b.y += b.dy; b.r += b.dr; b.dx = b.dy = b.dr = 0; flate(b); const f = b.vx * b.vx + b.vy * b.vy; if (f > .012 || b.w > .09 || b.w < -.09) rolig = false;
      if (b.skade > b.liv) { b.borte = 1; this.hend.push([t, 'knus', j, b.x, b.y]); rolig = false; } else if (b.x > 15 || b.x < -15) { b.borte = 1; this.hend.push([t, 'vekk', j, b.x, b.y]); }
    }
    if (kule && !kule.borte) { rolig = false; if (this.treff > 0 && t - this.treff > AMMO[kule.am].vekk * 60) { kule.borte = 1; this.hend.push([t, 'kulevekk', n - 1, kule.x, kule.y]); } }
    this.ro = rolig ? this.ro + 1 : 0;
    if (this.ro > 24 || t > 540) { this.vaken = false; if (kule) kule.borte = 1; for (const b of B) b.vx = b.vy = b.w = 0; return false; }
    return !!(this.vaken || (kule && !kule.borte));
  }
  kontakt(a, b, i, j, nk) { // gjør U om til en kontakt og husker trykket fra forrige steg
    const M = this.tab[i * N + j] ||= { a: null, b: null, n: 0, nx: 0, ny: 0, mu: 0, e: 0, t: -9, brukt: 0, p: [punkt(), punkt()], br: 0, ms: 0, is: 0 }, varm = M.t === this.t - 1, p0 = M.p[0], p1 = M.p[1], i0 = p0.id, i1 = p1.id, n0 = p0.pn, n1 = p1.pn, t0 = p0.pt, t1 = p1.pt, gn = M.n;
    M.a = a; M.b = b; M.n = U.n; M.nx = U.nx; M.ny = U.ny; M.t = this.t; M.mu = Math.sqrt(a.mu * b.mu); M.e = a.e > b.e ? a.e : b.e; if (a.bakke) { M.br = BRG; M.ms = MSG; M.is = ISG; } else { M.br = BR; M.ms = MS; M.is = IS; } const nx = U.nx, ny = U.ny;
    for (let q = 0; q < U.n; q++) {
      const p = M.p[q], id = U.id[q]; p.rax = U.x[q] - a.x; p.ray = U.y[q] - a.y; p.rbx = U.x[q] - b.x; p.rby = U.y[q] - b.y; if (a.bakke) p.rax = p.ray = 0; p.s = U.s[q]; p.id = id; p.j = 0; p.pn = p.pt = 0;
      if (varm) { if (id === i0) { p.pn = n0; p.pt = t0; } else if (gn > 1 && id === i1) { p.pn = n1; p.pt = t1; } }
      const ka = p.rax * ny - p.ray * nx, kb = p.rbx * ny - p.rby * nx, ta = p.rax * nx + p.ray * ny, tb = p.rbx * nx + p.rby * ny; p.mn = 1 / (a.im + b.im + a.ii * ka * ka + b.ii * kb * kb); p.mt = 1 / (a.im + b.im + a.ii * ta * ta + b.ii * tb * tb);
      p.vr = (b.vx - b.w * p.rby - a.vx + a.w * p.ray) * nx + (b.vy + b.w * p.rbx - a.vy - a.w * p.rax) * ny;
    }
    this.K[nk] = M; return nk + 1;
  }
  los(nk, rett) {
    const K = this.K;
    for (let q = 0; q < nk; q++) {
      const M = K[q], a = M.a, b = M.b, nx = M.nx, ny = M.ny, tx = -ny, ty = nx, ia = a.im, ib = b.im, ja = a.ii, jb = b.ii; let ax = a.vx, ay = a.vy, aw = a.w, bx = b.vx, by = b.vy, bw = b.w;
      for (let i = 0; i < M.n; i++) { const p = M.p[i], vt = (bx - bw * p.rby - ax + aw * p.ray) * tx + (by + bw * p.rbx - ay - aw * p.rax) * ty, mk = M.mu * p.pn, ny2 = klem(p.pt - p.mt * vt, -mk, mk), f = ny2 - p.pt; p.pt = ny2; const X = f * tx, Y = f * ty; ax -= ia * X; ay -= ia * Y; aw -= ja * (p.rax * Y - p.ray * X); bx += ib * X; by += ib * Y; bw += jb * (p.rbx * Y - p.rby * X); }
      for (let i = 0; i < M.n; i++) {
        const p = M.p[i], s = p.s + (b.dx - b.dr * p.rby - a.dx + a.dr * p.ray) * nx + (b.dy + b.dr * p.rbx - a.dy - a.dr * p.rax) * ny; let bias = 0, ms = 1, is = 0; if (s > 0) bias = s / H; else if (rett) { const o = s + .004; bias = o < 0 ? Math.max(M.br * o, -3) : 0; ms = M.ms; is = M.is; }
        const vn = (bx - bw * p.rby - ax + aw * p.ray) * nx + (by + bw * p.rbx - ay - aw * p.rax) * ny; let f = -p.mn * ms * (vn + bias) - is * p.pn; const ny2 = p.pn + f > 0 ? p.pn + f : 0; f = ny2 - p.pn; p.pn = ny2; const X = f * nx, Y = f * ny; ax -= ia * X; ay -= ia * Y; aw -= ja * (p.rax * Y - p.ray * X); bx += ib * X; by += ib * Y; bw += jb * (p.rbx * Y - p.rby * X);
      }
      if (!a.bakke) { a.vx = ax; a.vy = ay; a.w = aw; } b.vx = bx; b.vy = by; b.w = bw;
    }
  }
  tilRo(maks = 560) { while (this.steg() && --maks > 0); return this; }
  klosser() { return this.B.filter(b => b !== this.kule); }
}

// --- Pakking: 8 tegn per kloss (slag, x, y, vinkel, skade), så 40 borger får plass i en TV-melding. Alle regner videre fra de avrundede tallene ---
const TEGN = Array.from({ length: 94 }, (_, i) => String.fromCharCode(33 + i)).filter(c => c !== '"' && c !== '\\').join(''), L = TEGN.length, NR = Object.fromEntries([...TEGN].map((c, i) => [c, i]));
const to = v => { v = klem(Math.round(v), 0, L * L - 1); return TEGN[Math.floor(v / L)] + TEGN[v % L]; }, fra = (s, i) => NR[s[i]] * L + NR[s[i + 1]];
export const pakk = v => v.klosser().map(b => { const r = b.r - Math.floor(b.r / TO) * TO; return b.type + to((b.x + 21) * 200) + to((b.y + 1) * 200) + to(r / TO * L * L) + (b.borte ? '~' : TEGN[klem(Math.floor(b.skade / Math.min(b.liv, 1e3) * 9), 0, 8)]); }).join('');
export const pakkUt = s => { const ut = []; for (let i = 0; i + 8 <= s.length; i += 8) { const t = s[i], q = TYPER[t]; if (!q) continue; const b = s[i + 7] === '~' ? 1 : 0; ut.push([t, fra(s, i + 1) / 200 - 21, fra(s, i + 3) / 200 - 1, fra(s, i + 5) / (L * L) * TO, b ? 0 : NR[s[i + 7]] / 9 * Math.min(q.liv, 1e3), b]); } return ut; };

// --- Byggeplanen: [slag, x, y, kvart omdreining] i ruter på en kvart enhet, der x og y er midt i klossens ramme ---
export const ramme = (t, q) => q % 2 ? [TYPER[t].h, TYPER[t].b] : [TYPER[t].b, TYPER[t].h];
export const fraPlan = ([t, x, y, q]) => { const o = TYPER[t].tri ? -TYPER[t].h / 6 : 0, r = q * H2; return [t, x * RUTE - (q === 1 ? o : q === 3 ? -o : 0), y * RUTE + (q === 0 ? o : q === 2 ? -o : 0), r]; };
const kropper = new Map(), planKropp = p => { const n = p.join(); let o = kropper.get(n); if (!o) { if (kropper.size > 4000) kropper.clear(); kropper.set(n, o = kropp(...fraPlan(p))); } return o; };
export const krasjer = (p, q, tol = .03) => { const a = planKropp(p), b = planKropp(q); return !(a.x0 > b.x1 - tol || b.x0 > a.x1 - tol || a.y0 > b.y1 - tol || b.y0 > a.y1 - tol) && storstGap(a, b, -tol) && storstGap(b, a, -tol); };
const bunn = (t, q) => ramme(t, q)[1] / 2 / RUTE, side = (t, q) => (BREDDE - ramme(t, q)[0]) / 2 / RUTE, topp = (t, q) => HOYDE / RUTE - bunn(t, q) + (t === 'k' ? 6 : 0);
export const pris = plan => plan.reduce((a, p) => a + TYPER[p[0]].pris, 0);
// Slipper en kloss ned fra der fingeren er: opp til det er ledig, så ned til den lander
export function land(plan, [t, x, y, q]) {
  const s = Math.floor(side(t, q)), b = bunn(t, q), tp = topp(t, q); x = klem(Math.round(x), -s, s); if ((ramme(t, q)[0] / RUTE) % 2) x = klem(Math.round(x - .5) + .5, -s - .5, s + .5); y = klem(Math.round(y - b) + b, b, tp); const fri = v => !plan.some(p => krasjer([t, x, v, q], p));
  while (!fri(y) && y < 60) y++; while (y - 1 >= b && fri(y - 1)) y--; return y > tp ? null : [t, x, y, q];
}
export function fallSammen(plan) { const ut = []; for (const p of [...plan].sort((a, b) => a[2] - bunn(a[0], a[3]) - b[2] + bunn(b[0], b[3]))) { const q = land(ut, p); if (q) ut.push(q); } return plan.map(p => ut.find(q => q[0] === p[0] && q[1] === p[1] && q[3] === p[3] && !q.tatt && (q.tatt = 1))).filter(Boolean).map(p => [p[0], p[1], p[2], p[3]]); }
export const planTekst = plan => plan.map(([t, x, y, q]) => t + TEGN[Math.round(x * 2) + 40] + TEGN[klem(Math.round(y * 2), 0, 91)] + q).join('');
export function lesPlan(s, streng = true) { // tåler hva som helst, og gir alltid en lovlig plan med nøyaktig én konge
  const ut = []; let kr = 0, konge = 0; if (typeof s === 'string' && s.length <= 80) for (let i = 0; i + 4 <= s.length; i += 4) { const t = s[i], x = (NR[s[i + 1]] - 40) / 2, y = NR[s[i + 2]] / 2, q = +s[i + 3]; if (!(HYLLE.includes(t) || t === 'k') || !Number.isFinite(x) || !Number.isFinite(y) || ![0, 1, 2, 3].includes(q)) continue; if (t === 'k') { if (konge++) continue; } else { kr += TYPER[t].pris; if (kr > PENGER || ut.length - konge >= MAKS) break; } const p = [t, x, y, t === 'k' ? 0 : q]; if (Math.abs(x) > side(t, p[3]) + .01 || y < bunn(t, p[3]) - .01 || y > topp(t, p[3]) + .01) { if (t === 'k') konge--; continue; } if (streng && ut.some(r => krasjer(p, r, .1))) { if (t === 'k') konge--; continue; } ut.push(p); }
  if (!konge) ut.push(land(ut, ['k', 0, 3, 0]) || ['k', 0, 3, 0]); return ut;
}
// Hvilke klosser flytter seg når tyngdekraften slår inn? Tom liste betyr at borgen står støtt
export function vakler(plan, steg = 150) { const f = plan.map(fraPlan), v = new Verden(f); for (let i = 0; i < steg && v.steg(); i++); const ut = []; v.B.forEach((b, i) => { const dx = b.x - f[i][1], dy = b.y - f[i][2]; if (dx * dx + dy * dy > .14 || Math.abs(b.r - f[i][3]) > .14 || b.borte) ut.push(i); }); return ut; }

// --- Poeng: hvor mye av borgen står igjen? ---
const HALV = b => b.type === 'k' ? .75 : TYPER[b.type].h / 2;
export function verdi(foer, naa) {
  const a = pakkUt(foer), b = pakkUt(naa); let mat = 0, topp = 0, staar = 0, antall = 0, konge = 0, hoyde = 0, oppe = false;
  b.forEach((q, i) => { const o = a[i] || q; if (q[5]) { antall++; return; } const v = kropp(q[0], q[1], q[2], q[3]), dv = Math.abs(sin((q[3] - o[3]) / 2)), dx = q[1] - o[1], dy = q[2] - o[2];
    if (q[0] === 'k') { const opp = cos(q[3]); hoyde = Math.max(0, v.y0); oppe = opp > .6 && dy > -.9; konge = oppe ? .22 + .78 * klem(hoyde / 6, 0, 1) : 0; return; }
    antall++; if (v.y1 > topp) topp = v.y1; const st = dy > -.55 && dx * dx < 1.3 && dv < .28; if (st) { staar++; mat += TYPER[q[0]].pris || 6; } });
  return { mat: klem(mat / PENGER, 0, 1), topp: klem(topp / 7, 0, 1), konge, oppe, hoyde, staar, antall, sum: .3 * klem(mat / 90, 0, 1) + .22 * klem(topp / 7, 0, 1) + .48 * konge };
}

// Reparasjon: kongen eller den klossen som har falt lengst, settes tilbake på en stripete støtte
export function reparer(foer, naa) {
  const a = pakkUt(foer), b = pakkUt(naa), v = new Verden(b, false); let verst = -1, hvor = .5;
  b.forEach((q, i) => { if (q[5] || 'stu'.includes(q[0]) || !a[i]) return; const d = (a[i][2] - q[2]) * (q[0] === 'k' ? 4 : 1) + Math.abs(sin((q[3] - a[i][3]) / 2)) * (q[0] === 'k' ? 6 : 1.5); if (d > hvor) { hvor = d; verst = i; } });
  if (verst < 0) { const i = b.findIndex(q => q[5]); if (i < 0) return null; verst = i; } // ingenting har falt: en knust kloss kommer tilbake
  const o = a[verst], t = o[0], B = v.B; B[verst].borte = 1; const fri = q => !B.some(p => !p.borte && !(q.x0 > p.x1 - .01 || p.x0 > q.x1 - .01 || q.y0 > p.y1 - .01 || p.y0 > q.y1 - .01) && storstGap(q, p, -.01) && storstGap(p, q, -.01));
  const lander = (type, x, r) => { let y = 9.5; const p = kropp(type, x, y, r); while (y > 0) { p.y = y - .05; flate(p); if (p.y0 < 0 || !fri(p)) break; y -= .05; } p.y = y; flate(p); return p; };
  let best = null; for (const dx of [0, -.5, .5, -1, 1, -1.6, 1.6, -2.4, 2.4]) { const p = lander(t, klem(o[1] + dx, -4, 4), Math.round(o[3] / H2) * H2), mangler = o[2] - p.y, st = mangler > 2.6 ? 'u' : mangler > 1.6 ? 't' : mangler > .6 ? 's' : null, f = p.y + (st ? TYPER[st].h : 0) - Math.abs(dx) * .5; if (!best || f > best.f + .1) best = { f, p, st }; }
  const kl = b.map((q, i) => i === verst ? [t, best.p.x, best.p.y + (best.st ? TYPER[best.st].h : 0), best.p.r, 0, 0] : q); if (best.st) kl.push([best.st, best.p.x, best.p.y0 + TYPER[best.st].h / 2, 0, 0, 0]);
  const w = new Verden(kl); w.tilRo(200); return { b: pakk(w), hvem: verst, t };
}

// --- Ferdige borger. De tre første er de enkle fra «Bygg for meg» ---
const P = (...l) => l.map(([t, x, y, q = 0]) => [t, Math.round(x / RUTE), Math.round(y / RUTE), q]);
export const ENKLE = [
  P(['a', -1.25, .75], ['a', 1.25, .75], ['a', -1.25, 2.25], ['a', 1.25, 2.25], ['b', 0, 3.25], ['e', -3.25, .75], ['k', 0, 4.25]),
  P(['a', -1.5, .75], ['a', 0, .75], ['a', 1.5, .75], ['a', -.75, 2.25], ['a', .75, 2.25], ['e', -3.5, .75], ['k', 0, 3.75]),
  P(['c', -1.25, .75], ['c', 1.25, .75], ['b', 0, 1.75], ['a', -1.25, 2.75], ['a', 1, 2.75], ['b', 0, 3.75], ['k', 0, 4.75]),
];
export const LURE = [
  P(['c', -2, .75], ['c', 0, .75], ['c', 2, .75], ['c', -1, 2.25], ['c', 1, 2.25], ['c', 0, 3.75], ['k', 0, 5.25]), // steinpyramiden
  P(['c', -2.25, .75], ['c', 2.25, .75], ['a', 0, .75], ['b', -1.5, 1.75], ['b', 2.5, 1.75], ['a', -2, 2.75], ['a', 2, 2.75], ['k', 0, 2.75], ['b', 0, 3.75], ['f', 0, 4.75]), // stua med tak
  P(['c', -1, .75], ['c', 1, .75], ['c', 0, 2.25], ['a', -1.25, 3.75], ['a', 1.25, 3.75], ['b', 0, 4.75], ['a', -1.25, 5.75], ['a', 1.25, 5.75], ['b', 0, 6.75], ['k', 0, 7.75]), // høytårnet
  P(['e', -3.5, .75], ['e', -3.5, 2.25], ['c', -1, .75], ['c', 1, .75], ['a', -1.25, 2.25], ['a', .25, 2.25], ['a', 1.75, 2.25], ['b', 0, 3.25], ['e', -1.5, 4.25], ['k', .25, 4.25]), // høyborgen
  P(['c', -1.5, 1, 1], ['c', 1.5, 1, 1], ['b', 0, 2.25], ['c', -1.5, 3.5, 1], ['c', 1.5, 3.5, 1], ['b', 0, 4.75], ['k', 0, 3.25], ['f', 0, 5.75]), // tårnet med vegger
];
