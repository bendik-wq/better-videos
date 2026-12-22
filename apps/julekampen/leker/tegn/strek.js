// Strekene: pakking, mottak og tegning. Brukes av mobilen, TV-en i 2D og 3D og av prøvene. Ingen avhengigheter.
// En strek er { id, f: farge 0-4, b: 0 tynn 1 tykk, p: tekst }. p er 4 tegn for startpunktet og så 2 tegn per punkt (forflytning på -31..31).
export const BX = 1024, BY = 768, FARGER = ['#ffffff', '#ff4a5c', '#ffd02e', '#35e07c', '#58c2ff'], BREDDE = [9, 27], MAKS = 9000, PER = 16;
const A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_', NR = Object.fromEntries([...A].map((c, i) => [c, i]));
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
export const blekk = strek => strek.reduce((a, s) => a + s.p.length + PER, 0);

// Pennen på mobilen: får rå fingerbevegelser og gir så få punkter som mulig uten at det synes.
export class Penn {
  constructor(x, y) { this.x = klem(Math.round(x), 0, BX - 1); this.y = klem(Math.round(y), 0, BY - 1); this.v = []; this.p = A[this.x >> 6] + A[this.x & 63] + A[this.y >> 6] + A[this.y & 63]; this.pts = [this.x, this.y]; }
  sett(x, y) { // legger til et punkt, delt opp hvis det er langt
    const dx = x - this.x, dy = y - this.y, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 31), x0 = this.x, y0 = this.y;
    for (let i = 1; i <= n; i++) { const a = Math.round(x0 + dx * i / n), b = Math.round(y0 + dy * i / n); this.p += A[a - this.x + 31] + A[b - this.y + 31]; this.x = a; this.y = b; this.pts.push(a, b); }
  }
  til(x, y) {
    x = klem(Math.round(x), 0, BX - 1); y = klem(Math.round(y), 0, BY - 1); const dx = x - this.x, dy = y - this.y, l = Math.hypot(dx, dy); if (l < 3) return;
    const skjev = this.v.some(([a, b]) => Math.abs((a - this.x) * dy - (b - this.y) * dx) / l > 1.7 || (a - this.x) * dx + (b - this.y) * dy < 0);
    if ((skjev || l > 30) && this.v.length) { const [a, b] = this.v[this.v.length - 1]; this.v = []; this.sett(a, b); }
    this.v.push([x, y]);
  }
  tom() { if (this.v.length) { const [a, b] = this.v[this.v.length - 1]; this.v = []; this.sett(a, b); } }
}
// Regner ut punktene i en strek, og fortsetter der den slapp når teksten vokser.
export function punkter(s) {
  s.pts ||= []; s.lest ||= 0; const p = s.p, q = s.pts;
  if (!s.lest && p.length >= 4) { q.push(NR[p[0]] * 64 + NR[p[1]], NR[p[2]] * 64 + NR[p[3]]); s.lest = 4; }
  if (s.lest) for (; s.lest + 1 < p.length; s.lest += 2) q.push(q[q.length - 2] + NR[p[s.lest]] - 31, q[q.length - 1] + NR[p[s.lest + 1]] - 31);
  return q;
}
// Del i av streken, som en myk kurve mellom midtpunktene. Skarpe hjørner får være skarpe.
function del(c, q, i) {
  const n = q.length / 2, x = q[i * 2], y = q[i * 2 + 1]; if (i >= n) return; const ax = i ? (q[i * 2 - 2] + x) / 2 : x, ay = i ? (q[i * 2 - 1] + y) / 2 : y; c.moveTo(ax, ay);
  if (i === n - 1) return c.lineTo(x + (i ? 0 : .01), y);
  const nx = q[i * 2 + 2], ny = q[i * 2 + 3], bx = (x + nx) / 2, by = (y + ny) / 2;
  if (i) { const ux = x - q[i * 2 - 2], uy = y - q[i * 2 - 1], vx = nx - x, vy = ny - y; if (ux * vx + uy * vy < .5 * Math.hypot(ux, uy) * Math.hypot(vx, vy)) { c.lineTo(x, y); c.lineTo(bx, by); return; } }
  c.quadraticCurveTo(x, y, bx, by);
}
export function tegnStrek(c, s, fra = 0, til = 1e9) {
  const q = punkter(s); til = Math.min(til, q.length / 2); if (fra >= til) return; c.strokeStyle = FARGER[s.f] || FARGER[0]; c.lineWidth = BREDDE[s.b] || BREDDE[0]; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let i = fra; i < til; i++) del(c, q, i); c.stroke();
}

// Tar imot bitene fra serveren. Serveren sender hele tegningen om igjen i en rolig runddans, så en TV som lastes på nytt får alt i løpet av et par sekunder.
export class Mottak {
  constructor() { this.strek = []; this.nullstilt = false; }
  ta(m) {
    if (m.iv) { const n = this.strek.length; this.strek = this.strek.filter(s => m.iv.includes(s.id)); if (this.strek.length !== n) this.nullstilt = true; }
    for (const [id, f, b, o, p] of m.d || []) {
      let s = this.strek.find(x => x.id === id);
      if (!s) { if (o) continue; s = { id, f, b, p }; let i = this.strek.length; while (i && this.strek[i - 1].id > id) i--; if (i < this.strek.length) this.nullstilt = true; this.strek.splice(i, 0, s); }
      else if (o <= s.p.length && o + p.length > s.p.length) s.p += p.slice(s.p.length - o);
    }
  }
  alt(d) { this.strek = d.map(([id, f, b, p]) => ({ id, f, b, p })); this.nullstilt = true; }
}

// Tegner det mottatte på et lerret, litt etter litt, så streken flyter jevnt selv om dataene kommer i rykk. tip er der blyanten er nå.
export class Maler {
  constructor(lerret) { this.l = lerret; this.c = lerret.getContext('2d'); this.m = new Mottak(); this.tip = null; this.stille = 9; }
  rens() { this.c.setTransform(1, 0, 0, 1, 0, 0); this.c.clearRect(0, 0, this.l.width, this.l.height); }
  klar() { this.c.setTransform(this.l.width / BX, 0, 0, this.l.height / BY, 0, 0); }
  steg(dt, alt = false) { // true når bildet er endret
    let endret = false; const S = this.m.strek; if (this.m.nullstilt) { this.m.nullstilt = false; this.rens(); this.klar(); for (const s of S) { if (s.ferdig) tegnStrek(this.c, s); else if (s.n > 1) tegnStrek(this.c, s, 0, s.n - 1); } endret = true; }
    let igjen = 0; for (const s of S) igjen += punkter(s).length / 2 - (s.n || 0); this.stille = igjen ? 0 : this.stille + dt;
    this.rest = (this.rest || 0) + Math.max(igjen * (1 - Math.exp(-dt * 8)), dt * 40); let ta = alt ? 1e9 : Math.floor(this.rest); if (!igjen) this.rest = 0; else this.rest -= Math.min(ta, this.rest);
    this.klar();
    for (let i = 0; i < S.length; i++) {
      const s = S[i], q = s.pts, n = q.length / 2; s.n ||= 0;
      if (s.n < n && ta > 0) { const til = Math.min(n, s.n + ta); ta -= til - s.n; if (!s.n) tegnStrek(this.c, { ...s, pts: q.slice(0, 2), p: '', lest: 4 }); tegnStrek(this.c, s, Math.max(0, s.n - 1), til - 1); s.n = til; s.ferdig = false; endret = true; this.tip = { x: q[til * 2 - 2], y: q[til * 2 - 1], f: s.f, b: s.b }; }
      if (s.n === n && !s.ferdig && (alt || i < S.length - 1 || this.stille > .3)) { tegnStrek(this.c, s, n - 1); s.ferdig = true; endret = true; }
      if (ta <= 0 && s.n < n) break;
    }
    return endret;
  }
}
