// Dommeren: en ren funksjon som måler hvor stygg en tegning er, fra 0 til 100. Den fine utgaven i motiver.js er målestokken.
// Tegningen flyttes, skaleres og speiles til den passer best mulig. Så måles avstanden begge veier: streker som ikke hører hjemme, og deler som mangler.
// I tillegg teller skjelvende strek, rare proporsjoner, feil farger og alt som er uferdig. Rent rabbel får bare omtrent halvparten: det må ligne litt også.
import { MOTIV } from './motiver.js';
import { BX, BY } from './strek.js';
const N = 64, STR = .72, TAK = .17, { abs, min, max, hypot, atan2, log, PI } = Math;
const klem = (x, a = 0, b = 1) => max(a, min(b, x)), glatt = (a, b, x) => { x = klem((x - a) / (b - a)); return x * x * (3 - 2 * x); };

// Jevne prøvepunkter langs strekene, med farge
function prov(streker, steg) {
  const X = [], Y = [], F = []; let len = 0;
  for (const s of streker) { const q = s.q; if (q.length < 2) continue; let igjen = 0; X.push(q[0]); Y.push(q[1]); F.push(s.f); for (let i = 2; i < q.length; i += 2) { const dx = q[i] - q[i - 2], dy = q[i + 1] - q[i - 1], l = hypot(dx, dy); if (!l) continue; len += l; let u = steg - igjen; while (u <= l) { X.push(q[i - 2] + dx * u / l); Y.push(q[i - 1] + dy * u / l); F.push(s.f); u += steg; } igjen = l - (u - steg); } }
  return { X, Y, F, len };
}
const andel = (a, u) => { const s = Float64Array.from(a).sort(); return s[Math.floor(klem(u) * (s.length - 1))]; };
function mal(p) { // midtpunkt og størrelse. Noen få løse streker langt unna skal ikke telle
  const x0 = andel(p.X, .012), x1 = andel(p.X, .988), y0 = andel(p.Y, .012), y1 = andel(p.Y, .988), w = max(14, x1 - x0), h = max(14, y1 - y0); return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w, h, k: STR / max(w, h) };
}
const norm = (p, m) => ({ x: Float32Array.from(p.X, v => (v - m.cx) * m.k + .5), y: Float32Array.from(p.Y, v => (v - m.cy) * m.k + .5) });
const rute = (x, y) => klem(Math.floor(y * N), 0, N - 1) * N + klem(Math.floor(x * N), 0, N - 1);
function kart({ x, y }) { // avstand fra hver rute til nærmeste strek
  const d = new Float32Array(N * N).fill(9), a = 1 / N, b = a * 1.4142; for (let i = 0; i < x.length; i++) d[rute(x[i], y[i])] = 0;
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const o = j * N + i; let v = d[o]; if (i) v = min(v, d[o - 1] + a); if (j) { v = min(v, d[o - N] + a); if (i) v = min(v, d[o - N - 1] + b); if (i < N - 1) v = min(v, d[o - N + 1] + b); } d[o] = v; }
  for (let j = N - 1; j >= 0; j--) for (let i = N - 1; i >= 0; i--) { const o = j * N + i; let v = d[o]; if (i < N - 1) v = min(v, d[o + 1] + a); if (j < N - 1) { v = min(v, d[o + N] + a); if (i) v = min(v, d[o + N - 1] + b); if (i < N - 1) v = min(v, d[o + N + 1] + b); } d[o] = v; }
  return d;
}
function skjelv(streker) { // hvor ofte streken vingler fram og tilbake på kort avstand
  let sum = 0, n = 0; for (const s of streker) { const p = prov([s], 17); let f = null, g = 0; for (let i = 1; i < p.X.length; i++) { const v = atan2(p.Y[i] - p.Y[i - 1], p.X[i] - p.X[i - 1]); if (f !== null) { let t = v - f; if (t > PI) t -= 2 * PI; if (t < -PI) t += 2 * PI; if (t * g < 0) sum += min(abs(t), abs(g)); g = t; n++; } f = v; } } return n > 6 ? sum / n : 0;
}
const dekke = (d, m) => { let n = 0, a = 0; const hx = STR / 2 * m.w / max(m.w, m.h), hy = STR / 2 * m.h / max(m.w, m.h); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (abs((i + .5) / N - .5) < hx && abs((j + .5) / N - .5) < hy) { a++; if (d[j * N + i] < 1.1 / N) n++; } return n / max(1, a); };

const husk = [];
function fasit(i) { return husk[i] ||= (() => { const s = MOTIV[i].s.map(([f, , q]) => ({ f, q })), p = prov(s, 9), m = mal(p), n = norm(p, m), d = kart(n); return { m, n, d, len: p.len * m.k, sk: skjelv(s), dek: dekke(d, m) }; })(); }

// streker: [{ f, b, q: [x, y, x, y …] }]. Svaret: s er styggpoengene, g grunnen, og resten er målingene bak.
export function dom(i, streker) {
  const M = MOTIV[i], R = fasit(i), p = prov(streker, 9); if (p.len < 130) return { s: 5, g: 'tomt' };
  const m = mal(p), n = norm(p, m), d = kart(n), len = p.len * m.k, lengde = n.x.length, hopp = max(1, lengde / 420 | 0), rl = R.n.x.length, rhopp = max(1, rl / 420 | 0);
  let best = null; for (const sp of [1, -1]) for (const k of [.9, 1, 1.12]) for (const dx of [-.06, 0, .06]) for (const dy of [-.06, 0, .06]) {
    let a = 0, b = 0, na = 0, nb = 0; for (let j = 0; j < lengde; j += hopp) { a += min(TAK, R.d[rute((n.x[j] - .5) * k * sp + .5 + dx, (n.y[j] - .5) * k + .5 + dy)]); na++; } for (let j = 0; j < rl; j += rhopp) { b += min(TAK, d[rute((R.n.x[j] - .5 - dx) / k * sp + .5, (R.n.y[j] - .5 - dy) / k + .5)] * k); nb++; }
    const v = a / na + b / nb + (sp < 0 ? .002 : 0); if (!best || v < best.v) best = { v, a: a / na, b: b / nb, sp, k, dx, dy };
  }
  let ekstra = 0, na = 0, mangler = 0, nb = 0, rar = {}, feil = 0; const { sp, k, dx, dy } = best;
  for (let j = 0; j < lengde; j += hopp) { if (R.d[rute((n.x[j] - .5) * k * sp + .5 + dx, (n.y[j] - .5) * k + .5 + dy)] > .07) ekstra++; na++; if (!M.f.includes(p.F[j])) { feil++; rar[p.F[j]] = (rar[p.F[j]] || 0) + 1; } }
  for (let j = 0; j < rl; j += rhopp) { if (d[rute((R.n.x[j] - .5 - dx) / k * sp + .5, (R.n.y[j] - .5 - dy) / k + .5)] > .07) mangler++; nb++; } ekstra /= na; mangler /= nb; feil /= na;
  const vri = log((m.w / m.h) / (R.m.w / R.m.h)), sk = max(0, skjelv(streker) - R.sk * .7), stor = max(m.w / BX, m.h / BY), dek = dekke(d, m), antall = streker.filter(s => s.q.length > 4).length;
  const x = { form: glatt(.007, .040, (best.a + best.b) / 2), skjelv: glatt(.06, .31, sk), farge: glatt(.06, .7, feil), fasong: glatt(.12, .75, abs(vri)), mangler: glatt(.03, .38, mangler), ekstra: glatt(.03, .36, ekstra), liten: glatt(.42, .2, stor) };
  const V = { form: .72, skjelv: .55, farge: .42, fasong: .42, mangler: .40, ekstra: .40, liten: .30 }; let u = 1; for (const q in x) u *= 1 - V[q] * x[q]; u = 1 - u;
  const rabbel = klem(glatt(.12, .32, dek - R.dek) + glatt(4, 9, len / max(1, antall))) * (1 - .75 * glatt(3, 8, antall)), lite = 1 - glatt(1.6, 5, len + antall * .35);
  let s = 104 * u; s += (36 + 18 * u - s) * rabbel; s += (12 + 14 * u - s) * lite; s = Math.round(klem(s, 6, 100)); let g = 'form', h = 0; for (const q in x) { const v = V[q] * x[q] * (q === 'form' ? .62 : 1); if (v > h) { h = v; g = q; } }
  if (rabbel > .5) g = 'rabbel'; else if (lite > .5) g = 'lite'; else if (s < 24) g = 'pent';
  return { s, g, farge: +(Object.entries(rar).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0), bred: vri > 0, x, rabbel, lite, best, mangler, ekstra, feil, sk, len, dek, antall };
}
