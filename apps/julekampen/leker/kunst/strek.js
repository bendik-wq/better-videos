// Strekene på papiret: pakking, mottak og maling. Brukes av mobilen, TV-en i 2D og 3D, serveren og prøvene. Ingen avhengigheter.
// En strek på mobilen er { id, f: farge 0-5, b: 0 tynn 1 tykk, p }. p er 4 tegn for startpunktet og 2 tegn per punkt etterpå (forflytning på -31..31).
// En hel tegning er én tekst: ett tegn for farge og bredde foran hver p, og punktum mellom strekene.
export const BX = 1024, BY = 896, FARGER = ['#2b2142', '#e8344e', '#ffb31a', '#2fa85a', '#2f80e8', '#8f5730'], FNAVN = ['Svart', 'Rød', 'Gul', 'Grønn', 'Blå', 'Brun'], BREDDE = [14, 38], MAKS = 2900, PER = 12, PAPIR = '#fff8ea';
const A = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_', NR = Object.fromEntries([...A].map((c, i) => [c, i]));
const klem = (x, a, b) => Math.max(a, Math.min(b, x));
export const blekk = l => l.reduce((a, s) => a + s.p.length + PER, 0);

// Pennen på mobilen: får rå fingerbevegelser og gir så få punkter som mulig uten at det synes.
export class Penn {
  constructor(x, y) { this.x = klem(Math.round(x), 0, BX - 1); this.y = klem(Math.round(y), 0, BY - 1); this.v = []; this.p = A[this.x >> 6] + A[this.x & 63] + A[this.y >> 6] + A[this.y & 63]; this.pts = [this.x, this.y]; }
  sett(x, y) { // legger til et punkt, delt opp hvis det er langt
    const dx = x - this.x, dy = y - this.y, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 31), x0 = this.x, y0 = this.y;
    for (let i = 1; i <= n; i++) { const a = Math.round(x0 + dx * i / n), b = Math.round(y0 + dy * i / n); this.p += A[a - this.x + 31] + A[b - this.y + 31]; this.x = a; this.y = b; this.pts.push(a, b); }
  }
  til(x, y) {
    x = klem(Math.round(x), 0, BX - 1); y = klem(Math.round(y), 0, BY - 1); const dx = x - this.x, dy = y - this.y, l = Math.hypot(dx, dy); if (l < 6) return;
    const skjev = this.v.some(([a, b]) => Math.abs((a - this.x) * dy - (b - this.y) * dx) / l > 2.4 || (a - this.x) * dx + (b - this.y) * dy < 0);
    if ((skjev || l > 31) && this.v.length) { const [a, b] = this.v[this.v.length - 1]; this.v = []; this.sett(a, b); }
    this.v.push([x, y]);
  }
  tom() { if (this.v.length) { const [a, b] = this.v[this.v.length - 1]; this.v = []; this.sett(a, b); } }
}
export function punkter(p) {
  const q = []; if (typeof p !== 'string' || p.length < 4) return q; q.push(NR[p[0]] * 64 + NR[p[1]], NR[p[2]] * 64 + NR[p[3]]);
  for (let i = 4; i + 1 < p.length; i += 2) q.push(q[q.length - 2] + NR[p[i]] - 31, q[q.length - 1] + NR[p[i + 1]] - 31); return q;
}
export const samle = l => l.map(s => A[s.f + s.b * 6] + s.p).join('.');
export const les = d => d ? d.split('.').map(s => { const n = NR[s[0]]; return { f: n % 6, b: n > 5 ? 1 : 0, q: punkter(s.slice(1)) }; }) : [];

// Små utgaver til avstemningen: færre punkter, tre tegn for hvert.
function forenkle(q, eps) { // Douglas-Peucker
  const n = q.length / 2; if (n < 3) return q; const med = new Uint8Array(n); med[0] = med[n - 1] = 1; const ko = [[0, n - 1]];
  while (ko.length) { const [a, b] = ko.pop(), ax = q[a * 2], ay = q[a * 2 + 1], dx = q[b * 2] - ax, dy = q[b * 2 + 1] - ay, l = dx * dx + dy * dy || 1; let m = 0, j = 0; for (let i = a + 1; i < b; i++) { const u = klem(((q[i * 2] - ax) * dx + (q[i * 2 + 1] - ay) * dy) / l, 0, 1), d = Math.hypot(q[i * 2] - ax - u * dx, q[i * 2 + 1] - ay - u * dy); if (d > m) { m = d; j = i; } } if (m > eps) { med[j] = 1; ko.push([a, j], [j, b]); } }
  const ut = []; for (let i = 0; i < n; i++) if (med[i]) ut.push(q[i * 2], q[i * 2 + 1]); return ut;
}
export function smaa(d, maks = 175) {
  let l = les(d), eps = 4; for (let r = 0; r < 14; r++) { const e = l.map(s => ({ ...s, q: forenkle(s.q, eps) })), n = e.reduce((a, s) => a + s.q.length / 2 + 1, 0); if (n <= maks || r > 11) { l = e; break; } eps *= 1.35; }
  let igjen = maks * 1.5; return l.filter(s => (igjen -= s.q.length / 2 + 1) > 0).map(s => { let t = A[s.f + s.b * 6]; for (let i = 0; i < s.q.length; i += 2) { const v = klem(s.q[i] >> 1, 0, 511) * 512 + klem(s.q[i + 1] >> 1, 0, 511); t += A[v >> 12 & 63] + A[v >> 6 & 63] + A[v & 63]; } return t; }).join('.');
}
export const lesSmaa = d => d ? d.split('.').map(s => { const n = NR[s[0]], q = []; for (let i = 1; i + 2 < s.length; i += 3) { const v = NR[s[i]] << 12 | NR[s[i + 1]] << 6 | NR[s[i + 2]]; q.push((v >> 9) * 2, (v & 511) * 2); } return { f: n % 6, b: n > 5 ? 1 : 0, q }; }) : [];

// Del i av streken, som en myk kurve mellom midtpunktene. Skarpe hjørner får være skarpe.
function del(c, q, i) {
  const n = q.length / 2, x = q[i * 2], y = q[i * 2 + 1]; if (i >= n) return; const ax = i ? (q[i * 2 - 2] + x) / 2 : x, ay = i ? (q[i * 2 - 1] + y) / 2 : y; c.moveTo(ax, ay);
  if (i === n - 1) return c.lineTo(x + (i ? 0 : .01), y);
  const nx = q[i * 2 + 2], ny = q[i * 2 + 3], bx = (x + nx) / 2, by = (y + ny) / 2;
  if (i) { const ux = x - q[i * 2 - 2], uy = y - q[i * 2 - 1], vx = nx - x, vy = ny - y; if (ux * vx + uy * vy < .5 * Math.hypot(ux, uy) * Math.hypot(vx, vy)) { c.lineTo(x, y); c.lineTo(bx, by); return; } }
  c.quadraticCurveTo(x, y, bx, by);
}
export function tegnStrek(c, s, fra = 0, til = 1e9, tykk = 1) {
  const q = s.q; til = Math.min(til, q.length / 2); if (fra >= til) return; c.strokeStyle = FARGER[s.f] || FARGER[0]; c.lineWidth = BREDDE[s.b ? 1 : 0] * tykk; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let i = fra; i < til; i++) del(c, q, i); c.stroke();
}
// Papiret, med litt korn og en skygge langs kanten
export function papir(c, B, H) {
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = PAPIR; c.fillRect(0, 0, B, H); let f = 7; const r = () => (f = f * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 90; i++) { c.fillStyle = i % 2 ? '#e9d9b833' : '#ffffff66'; c.beginPath(); c.ellipse(r() * B, r() * H, B * (.01 + r() * .05), H * (.004 + r() * .012), r() * 3, 0, 7); c.fill(); }
  const g = c.createRadialGradient(B / 2, H / 2, H * .35, B / 2, H / 2, B * .72); g.addColorStop(0, '#d9b77a00'); g.addColorStop(1, '#c99a5240'); c.fillStyle = g; c.fillRect(0, 0, B, H);
}
export const skaler = (c, B, H, x = 0, y = 0) => c.setTransform(B / BX, 0, 0, H / BY, x, y);
// Den fine utgaven fra motiver.js: fargeleggingen under strekene
export function tegnFin(c, motiv, tykk = 1) {
  for (const [f, b, q, fyll] of motiv.s) { if (fyll) { c.fillStyle = fyll; c.beginPath(); c.moveTo(q[0], q[1]); for (let i = 2; i < q.length; i += 2) c.lineTo(q[i], q[i + 1]); c.closePath(); c.fill(); } tegnStrek(c, { f, b, q }, 0, 1e9, tykk); }
}

// TV-en samler bitene fra serveren her. nr er plassen i galleriet, og en tegning er hel når den er så lang som serveren har sagt.
export class Samling {
  constructor() { this.b = []; this.len = []; }
  ta(d) { for (const [nr, o, p] of d || []) { const s = this.b[nr] || ''; if (o <= s.length && o + p.length > s.length) this.b[nr] = s + p.slice(s.length - o); } }
  hel(nr) { return this.len[nr] != null && (this.b[nr] || '').length >= this.len[nr]; }
}
// Ett bilde på ett lerret. spill() tegner det opp på nytt strek for strek, så man ser kunstneren i arbeid.
export class Bilde {
  constructor(B) { this.l = document.createElement('canvas'); this.l.width = B; this.l.height = Math.round(B * BY / BX); this.c = this.l.getContext('2d'); this.d = null; this.ny = true; this.blank(); }
  blank() { papir(this.c, this.l.width, this.l.height); this.s = []; this.i = this.n = 0; this.ferdig = true; this.d = null; this.ny = true; }
  vis(d) { if (this.d === d && this.ferdig) return; this.blank(); this.d = d; this.s = les(d); skaler(this.c, this.l.width, this.l.height); for (const s of this.s) tegnStrek(this.c, s); }
  fin(motiv) { this.blank(); this.d = motiv; skaler(this.c, this.l.width, this.l.height); tegnFin(this.c, motiv); }
  spill(d, sek = 1.3) { this.blank(); this.d = d; this.s = les(d); this.ferdig = !this.s.length; this.fart = Math.max(60, this.s.reduce((a, s) => a + s.q.length / 2 + 2, 0) / sek); this.rest = 0; }
  steg(dt) { // true når bildet er endret
    if (!this.ferdig) { this.rest += dt * this.fart; skaler(this.c, this.l.width, this.l.height); while (this.rest >= 1 && !this.ferdig) { const s = this.s[this.i], n = s.q.length / 2, til = Math.min(n, this.n + Math.floor(this.rest)); tegnStrek(this.c, s, this.n, til); this.rest -= til - this.n; this.n = til; if (til >= n) { this.i++; this.n = 0; this.rest -= 2; if (this.i >= this.s.length) this.ferdig = true; } } this.ny = true; }
    const x = this.ny; this.ny = false; return x;
  }
}
