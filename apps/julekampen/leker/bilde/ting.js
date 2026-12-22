// Tingene i skyggeteateret og isblokka, bygget som presis geometri. Ingen nettleser her: 2D-utgaven og prøvetegneren bruker de samme modellene.
import { BufferGeometry, BufferAttribute, Shape, Path, ExtrudeGeometry, SphereGeometry, CylinderGeometry, Vector2, Vector3, Matrix4, Quaternion, Euler, Color, CatmullRomCurve3, IcosahedronGeometry } from 'three';
const V = (x, y, z = 0) => new Vector3(x, y, z), PI = Math.PI, S = Math.sin, C = Math.cos;
// Stoffer: [farge, ruhet, metall, mønster]. Mønster 1 er treårer, 2 børstet metall, 3 ru hud
const ST = { stal: ['#c9d2dc', .26, 1, 2], mork: ['#59626e', .35, 1, 2], svart: ['#23252d', .35, .2, 0], messing: ['#e6b04a', .24, 1, 2], gull: ['#ffc63a', .2, 1, 0], tre: ['#a8642c', .5, 0, 1], lyst: ['#d9a262', .5, 0, 1], morktre: ['#6b3518', .4, 0, 1], hvit: ['#f6f1e6', .35, 0, 0], rod: ['#c81e33', .22, 0, 0], gront: ['#3f9a3c', .55, 0, 3] };
const stoff = s => typeof s === 'string' ? ST[s] : s;

class Modell {
  constructor() { this.d = []; }
  legg(g, s, p = [0, 0, 0], r = [0, 0, 0], k = 1) {
    const [f, ru, me, mo] = stoff(s), n = g.attributes.position.count, fa = new Color(f), c = new Float32Array(n * 3), q = new Float32Array(n * 3), lp = new Float32Array(g.attributes.position.array); for (let i = 0; i < n; i++) { fa.toArray(c, i * 3); q.set([ru, me, mo], i * 3); }
    if (g.farge) for (let i = 0; i < n; i++) { const e = g.farge(lp[i * 3], lp[i * 3 + 1], lp[i * 3 + 2], i); if (e) c.set(typeof e === 'string' ? new Color(e).toArray() : e.toArray(), i * 3); }
    const u = new BufferGeometry(); u.setAttribute('position', new BufferAttribute(new Float32Array(lp), 3)); u.setAttribute('normal', new BufferAttribute(new Float32Array(g.attributes.normal.array), 3)); if (g.index) u.setIndex([...g.index.array]);
    const sk = Array.isArray(k) ? k : [k, k, k]; u.applyMatrix4(new Matrix4().compose(V(...p), new Quaternion().setFromEuler(new Euler(...r)), V(...sk))); if (sk[0] * sk[1] * sk[2] < 0) { const a = u.index?.array; if (a) for (let i = 0; i < a.length; i += 3) [a[i], a[i + 1]] = [a[i + 1], a[i]]; }
    this.d.push({ u, c, q, lp }); return this;
  }
  ferdig(B = 7.6, H = 5.4, tilpass = true) { // samles, midtstilles og skaleres til bildeflaten
    let n = 0, m = 0; for (const { u } of this.d) { n += u.attributes.position.count; m += u.index ? u.index.count : u.attributes.position.count; }
    const p = new Float32Array(n * 3), no = new Float32Array(n * 3), c = new Float32Array(n * 3), q = new Float32Array(n * 3), l = new Float32Array(n * 3), ix = new Uint32Array(m); let a = 0, b = 0;
    for (const { u, c: cc, q: qq, lp } of this.d) { p.set(u.attributes.position.array, a * 3); no.set(u.attributes.normal.array, a * 3); c.set(cc, a * 3); q.set(qq, a * 3); l.set(lp, a * 3); const k = u.attributes.position.count; if (u.index) for (const i of u.index.array) ix[b++] = i + a; else for (let i = 0; i < k; i++) ix[b++] = i + a; a += k; }
    const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(p, 3)); g.setAttribute('normal', new BufferAttribute(no, 3)); g.setAttribute('color', new BufferAttribute(c, 3)); g.setAttribute('stoff', new BufferAttribute(q, 3)); g.setAttribute('lok', new BufferAttribute(l, 3)); g.setIndex(new BufferAttribute(ix, 1));
    if (!tilpass) return g; g.computeBoundingBox(); const o = g.boundingBox, s = Math.min(B / (o.max.x - o.min.x), H / (o.max.y - o.min.y)), w = o.getCenter(V(0, 0)); g.translate(-w.x, -w.y, -w.z); g.scale(s, s, s); g.computeBoundingSphere(); return g;
  }
}
const geo = (p, n, ix) => { const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setIndex(ix); if (n) g.setAttribute('normal', new BufferAttribute(new Float32Array(n), 3)); else g.computeVertexNormals(); return g; };
// Dreid form: [[r, y], …] nedenfra og opp langs utsiden. Skarpe hjørner beholdes. f(vinkel, y) kan bølge radien
function drei(pts, { n = 64, f, vinkel = .7 } = {}) {
  const seg = pts.slice(1).map((b, i) => { const a = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; }), P = [], N = [], I = [];
  seg.forEach((s, i) => { const nb = d => { const o = seg[i + d]; if (!o || o[0] * s[0] + o[1] * s[1] < C(vinkel)) return s; const x = o[0] + s[0], y = o[1] + s[1], l = Math.hypot(x, y); return [x / l, y / l]; }; const na = [nb(-1), nb(1)], b = P.length / 3;
    for (const e of [0, 1]) for (let k = 0; k <= n; k++) { const a = k / n * PI * 2, [r, y] = pts[i + e], R = r * (f ? f(a, y) : 1); P.push(S(a) * R, y, C(a) * R); N.push(S(a) * na[e][0], na[e][1], C(a) * na[e][0]); }
    for (let k = 0; k < n; k++) { const a = b + k, d = a + n + 1; I.push(a, a + 1, d, d, a + 1, d + 1); } });
  return f ? geo(P, null, I) : geo(P, N, I);
}
const mykt = (pts, n = 40) => new CatmullRomCurve3(pts.map(p => V(...p)), false, 'centripetal').getPoints(n).map(p => [Math.max(0, p.x), p.y]);
// Rør langs en myk kurve. r er et tall eller en funksjon av 0..1, flat trykker tverrsnittet
function ror(pts, r, { n = 0, k = 14, lukket = false, flat = 1, rett = false } = {}) {
  const K = rett ? null : new CatmullRomCurve3(pts.map(p => V(...p)), lukket, 'centripetal'), m = n || Math.max(8, pts.length * 10), Q = rett ? pts.map(p => V(...p)) : K.getPoints(m), P = [], N = [], I = []; if (lukket) Q.pop(); const L = Q.length; let nn = null, t0;
  const T = Q.map((p, i) => (lukket ? Q[(i + 1) % L].clone().sub(Q[(i - 1 + L) % L]) : Q[Math.min(i + 1, L - 1)].clone().sub(Q[Math.max(i - 1, 0)])).normalize());
  const hent = u => typeof r === 'function' ? r(u) : r;
  T.forEach((t, i) => { if (!nn) { nn = Math.abs(t.z) < .9 ? V(0, 0, 1) : V(0, 1, 0); nn.sub(t.clone().multiplyScalar(nn.dot(t))).normalize(); } else { const a = t0.clone().cross(t), s = a.length(); if (s > 1e-6) nn.applyAxisAngle(a.normalize(), Math.asin(Math.min(1, s))); nn.sub(t.clone().multiplyScalar(nn.dot(t))).normalize(); } t0 = t; const b = t.clone().cross(nn), R = hent(i / Math.max(1, L - 1));
    for (let j = 0; j <= k; j++) { const a = j / k * PI * 2, d = nn.clone().multiplyScalar(C(a) * flat).addScaledVector(b, S(a)), e = nn.clone().multiplyScalar(C(a)).addScaledVector(b, S(a) * flat).normalize(); P.push(Q[i].x + d.x * R, Q[i].y + d.y * R, Q[i].z + d.z * R); N.push(e.x, e.y, e.z); } });
  const R = lukket ? L : L - 1; for (let i = 0; i < R; i++) for (let j = 0; j < k; j++) { const a = i * (k + 1) + j, b = ((i + 1) % L) * (k + 1) + j; I.push(a, a + 1, b, b, a + 1, b + 1); }
  if (!lukket) for (const e of [0, 1]) { const o = P.length / 3, i = e ? L - 1 : 0, t = T[i].clone().multiplyScalar(e ? 1 : -1), rr = hent(e) * .35; P.push(Q[i].x + t.x * rr, Q[i].y + t.y * rr, Q[i].z + t.z * rr); N.push(t.x, t.y, t.z); for (let j = 0; j <= k; j++) { const q = i * (k + 1) + j; P.push(P[q * 3], P[q * 3 + 1], P[q * 3 + 2]); N.push(...V(N[q * 3], N[q * 3 + 1], N[q * 3 + 2]).add(t).normalize().toArray()); } for (let j = 0; j < k; j++) e ? I.push(o, o + 1 + j, o + 2 + j) : I.push(o, o + 2 + j, o + 1 + j); }
  return geo(P, N, I);
}
// Plate fra en SVG-bane (M L C Q Z, store bokstaver), med avrundede kanter
function bane(d) { const s = []; let c, m; const t = d.match(/[MLCQZ]|-?[\d.]+/g); for (let i = 0; i < t.length;) { if (/[MLCQZ]/.test(t[i])) m = t[i++]; if (m === 'Z') continue; const n = k => t.slice(i, i += k).map(Number); if (m === 'M') { const [x, y] = n(2); s.push(c = s.length ? new Path() : new Shape()); c.moveTo(x, y); m = 'L'; } else if (m === 'L') c.lineTo(...n(2)); else if (m === 'C') c.bezierCurveTo(...n(6)); else c.quadraticCurveTo(...n(4)); } s[0].holes = s.slice(1); return s[0]; }
const plate = (d, t, b = .06, { seg = 3, kurve = 14 } = {}) => new ExtrudeGeometry(typeof d === 'string' ? bane(d) : d, { depth: Math.max(.001, t - 2 * b), bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelOffset: -b, bevelSegments: seg, curveSegments: kurve }).translate(0, 0, -Math.max(.001, t - 2 * b) / 2);
const kasse = (b, h, d, r = .06) => { const x = b / 2, y = h / 2, q = Math.min(r * 1.6, x, y), s = new Shape(); s.moveTo(-x + q, -y); s.lineTo(x - q, -y); s.quadraticCurveTo(x, -y, x, -y + q); s.lineTo(x, y - q); s.quadraticCurveTo(x, y, x - q, y); s.lineTo(-x + q, y); s.quadraticCurveTo(-x, y, -x, y - q); s.lineTo(-x, -y + q); s.quadraticCurveTo(-x, -y, -x + q, -y); return plate(s, d, r, { kurve: 5 }); };
const kule = (r, n = 32) => new SphereGeometry(r, n, n >> 1), syl = (r, h, r2 = r, n = 32) => drei([[0, -h / 2], [r, -h / 2], [r2, h / 2], [0, h / 2]], { n });

export const TING = {
  springer(m) {
    m.legg(drei([[0, 0], [1.25, 0], [1.3, .06], [1.3, .24], [1.2, .34], ...mykt([[1.2, .34], [1.12, .5], [.92, .62], [.84, .72]], 10).slice(1), [.98, .76], [1, .84], [.96, .92], [0, .94]], { n: 80 }), 'lyst');
    m.legg(plate('M -.78 .85 C -1 1.4 -1.12 2.1 -.95 2.7 C -.8 3.3 -.4 3.72 -.02 3.9 C 0 4.05 .02 4.2 .1 4.32 C .22 4.22 .34 4.06 .4 3.88 C .66 3.8 .82 3.62 .95 3.36 C 1.1 3.06 1.3 2.82 1.46 2.6 C 1.58 2.42 1.56 2.2 1.4 2.08 C 1.24 1.98 1.06 2.02 .96 2.14 C .82 2.3 .58 2.36 .3 2.3 C .4 1.95 .82 1.6 .82 .85 Z', .86, .3, { seg: 8, kurve: 24 }), 'lyst');
    for (const s of [-1, 1]) { m.legg(kule(.1), 'svart', [.55, 3.32, s * .37], [0, 0, 0], [1, 1, .5]); m.legg(kule(.05), 'svart', [1.36, 2.42, s * .24], [0, 0, 0], [1, 1, .6]); }
    for (let i = 0; i < 9; i++) { const u = i / 8, a = [[-.2, 3.8], [-.58, 3.52], [-.82, 3.12], [-.96, 2.68], [-1.03, 2.3], [-1.03, 1.95], [-.99, 1.6], [-.92, 1.3], [-.84, 1.02]][i]; m.legg(kule(.2, 20), 'lyst', [a[0] + .06, a[1], 0], [0, 0, .9 + u * .7], [.8, 1.15, 1.25]); }
  },
  saks(m) {
    for (const s of [1, -1]) { const d = 'M .34 -.35 C .36 .5 .3 2.2 .02 4.4 C -.06 4.5 -.1 4.4 -.12 4.2 L -.3 .5 C -.3 0 -.2 -.3 -.05 -.45 Z', k = plate(d, .12, .035), a = s * .2, z = s * .07;
      m.legg(k, 'stal', [0, 0, z], [0, 0, a], [s, 1, 1]); const R = p => { const [x, y] = p; return [x * C(a) - y * S(a), x * S(a) + y * C(a), z]; };
      m.legg(ror([[.06 * s, .1], [.12 * s, -.5], [.26 * s, -1.15]].map(R), u => .23 - .04 * u, { flat: .6 }), 'rod');
      m.legg(ror(Array.from({ length: 14 }, (_, i) => { const t = i / 14 * PI * 2; return R([s * .42 + C(t) * .62, -1.95 + S(t) * (s > 0 ? .95 : .82) * (1 + .1 * C(t))]); }), .17, { lukket: true, n: 90, flat: 1.15 }), 'rod'); }
    m.legg(drei([[0, -.2], [.17, -.2], [.2, -.16], [.2, .16], [.17, .2], [0, .2]], { n: 40 }), 'messing', [0, 0, 0], [PI / 2, 0, 0]); m.legg(kasse(.28, .05, .03, .01), 'mork', [0, 0, .2], [0, 0, .6]);
  },
  skiftenokkel(m) {
    m.legg(plate('M -.34 -.1 L -.42 -4 C -.44 -4.7 .44 -4.7 .42 -4 L .34 -.1 C .5 .3 1 .55 1.18 1 C 1.3 1.4 1.1 1.75 .9 1.9 L .42 1.66 L .42 1.05 L -.44 1.05 L -.44 2.2 C -.44 2.5 -.7 2.75 -1 2.8 L -1.1 2.6 C -1.3 1.8 -1.3 .9 -.9 .4 C -.7 .15 -.45 .1 -.34 -.1 Z M 0 -4.32 C -.24 -4.32 -.24 -3.95 0 -3.95 C .24 -3.95 .24 -4.32 0 -4.32 Z'.replace(' L .42 1.66 L .42 1.05', ' L .5 1.7 L .5 1.05'), .5, .09), 'stal');
    m.legg(plate('M .42 1.1 L 1.02 1.1 C 1.14 1.5 1.02 2 .74 2.36 L .5 2.62 C .42 2.6 .36 2.5 .36 2.4 Z', .56, .08), 'stal', [-.06, 0, 0]); m.legg(plate('M -.17 -.4 L -.2 -3.4 C -.2 -3.62 .2 -3.62 .2 -3.4 L .17 -.4 C .15 -.25 -.15 -.25 -.17 -.4 Z', .56, .05), 'mork', [0, -.1, 0]);
    m.legg(syl(.23, .62, .23, 40), 'messing', [.32, .72, 0], [0, 0, PI / 2]); for (let i = 0; i < 6; i++) m.legg(ror(Array.from({ length: 12 }, (_, k) => [0, C(k / 12 * PI * 2) * .25, S(k / 12 * PI * 2) * .25]), .035, { lukket: true, n: 30, k: 8 }), 'messing', [.07 + i * .1, .72, 0]);
  },
  spark(m) {
    for (const z of [-.72, .72]) { m.legg(ror([[-4.6, .1, z], [-2, .02, z], [1, .02, z], [2.7, .08, z], [3.5, .42, z], [3.75, .95, z]], .06, { n: 80, k: 10 }), 'stal'); m.legg(ror([[-.55, .1, z], [-.8, 1.4, z], [-1.05, 2.9, z], [-1.2, 3.55, z]], .1, { flat: .8 }), 'tre'); m.legg(ror([[1.3, .1, z], [1.22, .8, z], [1.12, 1.45, z]], .09), 'tre'); m.legg(ror([[-.6, 1.42, z], [.4, 1.42, z], [1.5, 1.46, z]], .085), 'tre'); m.legg(ror([[-.62, .55, z], [.3, .62, z], [1.24, .55, z]], .06), 'tre'); m.legg(kasse(.5, .06, .3, .02), 'svart', [-.62, .09, z]); }
    for (let i = 0; i < 6; i++) m.legg(kasse(.27, .09, 1.7, .03), 'lyst', [-.42 + i * .36, 1.54, 0]); for (let i = 0; i < 3; i++) m.legg(kasse(.09, .24, 1.46, .03), 'lyst', [-.92 - i * .07, 2.0 + i * .42, 0], [0, 0, .16]);
    m.legg(ror([[-1.2, 3.55, -1.15], [-1.22, 3.6, -.6], [-1.22, 3.6, .6], [-1.2, 3.55, 1.15]], .1), 'tre'); for (const z of [-1, 1]) m.legg(ror([[-1.2, 3.565, z * .84], [-1.2, 3.55, z * 1.24]], .14), 'svart'); m.legg(ror([[1.24, .75, -.72], [1.24, .75, .72]], .06), 'tre'); m.legg(ror([[-.7, .75, -.72], [-.7, .75, .72]], .06), 'tre');
  },
  kaffekvern(m) {
    m.legg(kasse(3.1, .26, 3.1, .09), 'morktre', [0, .13, 0]); m.legg(kasse(2.5, 2.1, 2.5, .06), 'tre', [0, 1.3, 0]); m.legg(kasse(2.95, .24, 2.95, .09), 'morktre', [0, 2.42, 0]);
    m.legg(kasse(1.8, .78, .12, .05), 'lyst', [0, .84, 1.27]); m.legg(drei([[0, 0], [.09, 0], [.08, .14], [.17, .22], [.18, .32], [0, .4]], { n: 32 }), 'messing', [0, .84, 1.32], [PI / 2, 0, 0]);
    const skal = mykt([[.5, 2.54], [.62, 2.62], [1, 2.95], [1.2, 3.35], [1.22, 3.5]], 24); m.legg(drei([[0, 2.54], [.62, 2.54], ...skal, [1.3, 3.52], [1.3, 3.58], [1.17, 3.58], ...[...skal].reverse().map(([r, y]) => [Math.max(0, r - .07), y + .05])], { n: 72 }), 'messing');
    m.legg(ror([[-1.24, 3.5, 0], [-.8, 3.95, 0], [0, 4.12, 0], [.8, 3.95, 0], [1.24, 3.5, 0]], .1, { flat: 1.6 }), 'messing'); m.legg(syl(.12, 1.5), 'mork', [0, 3.6, 0]); m.legg(drei([[0, 0], [.22, 0], [.22, .14], [.1, .26], [0, .28]], { n: 32 }), 'messing', [0, 4.18, 0]);
    m.legg(ror([[0, 4.28, 0], [.7, 4.34, .1], [1.6, 4.62, .3], [2.3, 4.7, .45]], u => .1 - .02 * u, { flat: 1.4 }), 'mork'); m.legg(drei([[0, 0], [.1, 0], [.12, .1], [.3, .35], [.34, .62], [.22, .86], [0, .92]].map(p => p), { n: 40, vinkel: 1.2 }), 'morktre', [2.3, 4.74, .45]);
    for (let i = 0; i < 26; i++) m.legg(kule(.12, 12), ['#4a2512', .4, 0, 0], [S(i * 2.4) * .2 * Math.sqrt(i), 3.28 + (i % 3) * .06, C(i * 2.4) * .2 * Math.sqrt(i)], [i, i * 2, 0], [1.2, .8, .75]);
  },
  grammofon(m) {
    m.legg(kasse(3.5, .22, 3.2, .08), 'morktre', [0, .11, 0]); m.legg(kasse(3.1, .95, 2.8, .07), 'tre', [0, .68, 0]); m.legg(kasse(3.4, .2, 3.1, .08), 'morktre', [0, 1.22, 0]); for (const x of [-1, 0, 1]) m.legg(kasse(.8, .5, .06, .04), 'lyst', [x * .96, .68, 1.41]);
    m.legg(syl(1.25, .1, 1.25, 72), 'mork', [0, 1.4, .05]); m.legg(drei([[0, 0], [1.2, 0], [1.2, .05], ...Array.from({ length: 30 }, (_, i) => [1.16 - i * .025, .05 + (i % 2) * .012]), [.42, .06], [0, .06]], { n: 90 }), ['#16161c', .28, .1, 0], [0, 1.45, .05]); m.legg(syl(.4, .03), 'rod', [0, 1.52, .05]); m.legg(kule(.07), 'messing', [0, 1.56, .05]);
    m.legg(ror([[1.55, .75, 0], [1.95, .75, 0], [2.05, .7, .1], [2.05, .3, .5]], .06), 'mork'); m.legg(ror([[2.05, .28, .5], [2.4, .28, .5]], .11), 'morktre');
    m.legg(ror([[.42, 1.72, .5], [.2, 1.9, .1], [-.5, 2.15, -.9], [-1.0, 2.5, -1.35], [-1.05, 3.1, -1.3], [-.75, 3.6, -.9]], u => .1 + .1 * u, { n: 60 }), 'messing'); m.legg(syl(.24, .16), 'stal', [.45, 1.68, .55], [PI / 2, 0, 0]); m.legg(ror([[-1.35, 1.3, -1.35], [-1.2, 2, -1.45], [-1.0, 2.5, -1.35]], .09), 'mork');
    const pr = mykt([[.2, 0], [.3, .7], [.5, 1.5], [.85, 2.25], [1.45, 2.85], [2.2, 3.15]], 44), b = (a, y) => 1 + .055 * Math.max(0, y / 3.15) ** 2 * Math.abs(S(a * 4)) * 2; const tr = drei([...pr, ...[...pr].reverse().map(([r, y]) => [Math.max(0, r - .05), y + .04])], { n: 128, f: b }); tr.farge = (x, y, z) => y > 2.98 ? '#ffd873' : null; m.legg(tr, 'messing', [-.75, 3.55, -.95], [1.0, .55, -.45, 'YXZ']);
  },
  paraply(m) {
    const n = 8, P = [], I = [], R = 3.2, N = 10, M = 96; for (let j = 0; j <= N; j++) for (let i = 0; i <= M; i++) { const u = j / N, a = i / M * PI * 2, q = Math.abs(((i / M * n) % 1) - .5) * 2, sk = 1 - .075 * (1 - q * q) * u * u, h = 1.7 * (1 - u ** 2.1) + .15 * (1 - q * q) * u ** 3; P.push(S(a) * R * S(u * PI / 2 * .98) * sk, h, C(a) * R * S(u * PI / 2 * .98) * sk); }
    for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) { const a = j * (M + 1) + i, b = a + M + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } const ut = geo(P, null, I), inn = geo(P.map((p, i) => i % 3 === 1 ? p - .03 : p * .99), null, I.map((_, i) => I[i - i % 3 + 2 - i % 3])), f = (x, y, z) => Math.floor(((Math.atan2(x, z) / PI / 2 + 1) % 1) * n + 1e-4) % 2 ? '#fff4e0' : null; ut.farge = f; inn.farge = f; m.legg(ut, ['#d3263a', .5, 0, 0], [0, 2.4, 0]); m.legg(inn, ['#a81c2c', .6, 0, 0], [0, 2.4, 0]);
    m.legg(ror([[0, 4.55, 0], [0, 4.1, 0]], u => .03 + .06 * u), 'stal'); m.legg(ror([[0, 4.2, 0], [0, -.6, 0]], .07), 'stal'); m.legg(ror([[0, -.5, 0], [0, -1.7, 0], [.08, -2.15, 0], [.5, -2.42, 0], [.92, -2.15, 0], [1, -1.75, 0]], .15, { n: 50 }), 'tre'); m.legg(syl(.18, .16), 'messing', [0, -.5, 0]);
    for (let i = 0; i < n; i++) { const a = i / n * PI * 2; m.legg(ror([[0, 2.2, 0], [S(a) * 1.5, 3.42, C(a) * 1.5]], .025, { k: 6 }), 'stal'); m.legg(kule(.07, 10), 'stal', [S(a) * R * .985, 2.38, C(a) * R * .985]); }
  },
  vindmolle(m) {
    m.legg(drei([[0, 0], [1.75, 0], [1.75, .5], [1.6, .55]], { n: 8 }), ['#9a4a34', .8, 0, 3]); m.legg(drei([[1.6, .5], [1.05, 3.9], [0, 3.9]], { n: 8, vinkel: .3 }), ['#f0e6d2', .7, 0, 3]); m.legg(drei([[0, 1.5], [2.05, 1.5], [2.05, 1.6], [0, 1.6]], { n: 8 }), 'tre'); for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2; m.legg(syl(.035, .42, .035, 8), 'morktre', [S(a) * 1.92, 1.8, C(a) * 1.92]); } m.legg(ror(Array.from({ length: 16 }, (_, i) => [S(i / 16 * PI * 2) * 1.92, 2.02, C(i / 16 * PI * 2) * 1.92]), .045, { lukket: true, n: 64, k: 8 }), 'morktre');
    m.legg(drei([[1.22, 3.85], [1.24, 4.0], ...mykt([[1.24, 4.0], [1.15, 4.45], [.75, 4.95], [.2, 5.2], [0, 5.22]], 16).slice(1)], { n: 32 }), 'morktre'); m.legg(ror([[0, 4.45, .9], [0, 4.5, 1.75]], .16), 'mork'); m.legg(kasse(.75, 1.2, .1, .03), 'morktre', [0, .62, 1.62]); for (const y of [2.5, 3.2]) m.legg(kasse(.4, .5, .1, .03), ['#ffcf6a', .3, 0, 0], [0, y, 1.62 - y * .15 + .02], [-.16, 0, 0]);
    for (let i = 0; i < 4; i++) { const a = i * PI / 2 + .42, L = new Modell(); L.legg(kasse(.12, 3.5, .1, .03), 'tre', [0, 1.75, 0]); L.legg(kasse(.05, 2.7, .05, .01), 'tre', [.78, 2.1, 0]); for (let j = 0; j < 10; j++) L.legg(kasse(.84, .05, .05, .01), 'tre', [.38, .8 + j * .29, 0]); L.legg(kasse(.72, 2.64, .02, 0), ['#fff8ea', .8, 0, 0], [.4, 2.1, -.05]); for (const d of L.d) { d.u.applyMatrix4(new Matrix4().makeRotationZ(a).setPosition(0, 4.5, 1.72)); m.d.push(d); } }
    m.legg(kule(.2), 'messing', [0, 4.5, 1.8]);
  },
  ananas(m) {
    const R = y => 1.38 * Math.sqrt(Math.max(0, 1 - Math.abs((y - 2) / 2.12) ** 2.5)), k = drei(mykt(Array.from({ length: 13 }, (_, i) => [R(-.08 + i * .345), -.08 + i * .345]), 50), { n: 60 }); m.legg(k, ['#8a5a1a', .6, 0, 3]);
    const p = plate('M 0 -.36 L .33 0 L 0 .36 L -.33 0 Z', .26, .12, { seg: 4 }); const q = drei([[0, 0], [.05, 0], [0, .24]], { n: 8 }); for (let r = 0; r < 13; r++) for (let i = 0; i < 13; i++) { const y = .1 + r * .315, a = (i + (r % 2) / 2) / 13 * PI * 2, rr = R(y), s = Math.min(1, rr / 1.15), t = Math.atan2(R(y + .1) - R(y - .1), .2), gr = r / 12; m.legg(p, [['#e0a02a', '#d8932a', '#c9982e', '#b59a36'][Math.min(3, gr * 4 | 0)], .5, 0, 3], [S(a) * rr, y, C(a) * rr], [t, a, 0, 'YXZ'], [s, 1, 1]); m.legg(q, ['#7a4a16', .6, 0, 0], [S(a) * (rr + .1), y - .02, C(a) * (rr + .1)], [1.0, a, 0, 'YXZ'], s); }
    for (let r = 0; r < 6; r++) for (let i = 0; i < 9 - r; i++) { const a = i / (9 - r) * PI * 2 + r * .7, u = .95 - r * .15, h = 1.2 + r * .3, x = d => [S(a) * d, C(a) * d]; m.legg(ror([[0, 0], [.35, .45], [.75, .8], [1.1, .9]].map(([d, y], j) => { const [px, pz] = x(.18 + d * u); return [px, 4 + y * h + r * .06 - (j === 3 ? .12 * (5 - r) * .4 : 0), pz]; }), v => .2 * (1 - v) ** .7 + .012, { n: 14, k: 8, flat: 1 }), [['#2f7d3a', '#3b8f3f', '#58a548'][r % 3], .45, 0, 0]); }
  },
  gulrot(m) {
    const pr = mykt([[0, 0], [.1, .1], [.3, 1], [.52, 2.2], [.78, 3.6], [.98, 4.6], [.95, 5], [.6, 5.2], [.25, 5.16], [0, 5.1]], 90).map(([r, y], i) => [r * (1 + .025 * S(y * 9) * S(y * 23) + (Math.abs(S(y * 5.3)) > .985 ? -.05 : 0)), y]), g = drei(pr, { n: 56, vinkel: 1.4 }); g.farge = (x, y, z) => { const c = new Color('#f07a1a'); if (S(y * 14 + S(Math.atan2(x, z) * 2) * 1.5) > .96) c.multiplyScalar(.72); if (y > 4.9) c.lerp(new Color('#7a8a2a'), Math.min(1, (y - 4.9) * 3)); return c; }; m.legg(g, ['#f07a1a', .42, 0, 3], [0, 0, 0], [0, 0, .0]);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .1 + .05 * i, h = 1.7 + (i * 7 % 5) * .28, L = .55 + (i % 3) * .3, top = [S(a) * (r + L), 5.1 + h, C(a) * (r + L)], P = [[S(a) * r * .8, 5.05, C(a) * r * .8], [S(a) * (r + L * .25), 5.1 + h * .5, C(a) * (r + L * .25)], top], K = new CatmullRomCurve3(P.map(p => V(...p))); m.legg(ror(P, u => .07 - .045 * u, { k: 8 }), 'gront'); for (let j = 0; j < 9; j++) { const u = .38 + j * .075, c = K.getPoint(Math.min(1, u)); for (const s of [-1, 1]) { const l = .52 * (1.15 - u) + .12, b = a + s * 1.35; m.legg(ror([[c.x, c.y, c.z], [c.x + S(b) * l * .6, c.y + l * .45, c.z + C(b) * l * .6], [c.x + S(b) * l, c.y + l * .6, c.z + C(b) * l]], v => .075 * S(Math.min(1, .25 + v) * PI * .95) + .012, { n: 6, k: 6, flat: .5 }), 'gront'); } } }
  },
  fotball(m) {
    const ico = new IcosahedronGeometry(1, 0).attributes.position, H = [], F = []; const finn = v => { let i = H.findIndex(h => h.distanceTo(v) < .01); if (i < 0) { i = H.length; H.push(v); } return i; }; for (let i = 0; i < ico.count; i += 3) F.push([0, 1, 2].map(k => finn(V(0, 0).fromBufferAttribute(ico, i + k)))); const kant = (a, b) => H[a].clone().lerp(H[b], 1 / 3), flater = [];
    for (const [a, b, c] of F) flater.push({ m: H[a].clone().add(H[b]).add(H[c]), p: [kant(a, b), kant(b, a), kant(b, c), kant(c, b), kant(c, a), kant(a, c)], f: '#f8f8f4' }); H.forEach((h, i) => { const na = [...new Set(F.filter(f => f.includes(i)).flat())].filter(j => j !== i), e = na.map(j => kant(i, j)), u = e[0].clone().sub(h.clone().multiplyScalar(e[0].dot(h))).normalize(), w = h.clone().cross(u); e.sort((x, y) => Math.atan2(x.dot(w), x.dot(u)) - Math.atan2(y.dot(w), y.dot(u))); flater.push({ m: h.clone(), p: e, f: '#22242c' }); });
    for (const { m: mid, p, f } of flater) { mid.normalize(); const P = [], I = [], N = 9, k = p.length, q = 6; for (let r = 0; r <= N; r++) for (let e = 0; e < k; e++) for (let s = 0; s < q; s++) { const v = p[e].clone().lerp(p[(e + 1) % k], s / q), u = r / N; v.normalize().lerp(mid, 1 - u).normalize(); const d = (1 - u), h = 3 * (1 - .028 * Math.exp(-d * 16)); P.push(v.x * h, v.y * h, v.z * h); } const L = k * q; for (let r = 0; r < N; r++) for (let i = 0; i < L; i++) { const a = r * L + i, b = r * L + (i + 1) % L; I.push(a, a + L, b, b, a + L, b + L); } m.legg(geo(P, null, I), [f, .32, 0, 3]); } m.d.forEach(d => { d.u.rotateX(.35); d.u.rotateY(.3); });
  },
  hengelas(m) {
    m.legg(kasse(3.2, 2.7, 1.1, .2), 'messing', [0, 1.35, 0]); for (const y of [.28, 2.42]) m.legg(kasse(3.3, .16, 1.2, .07), 'gull', [0, y, 0]); m.legg(ror([[-1.02, 2.5, 0], [-1.02, 3.6, 0], [-.9, 4.35, 0], [-.45, 4.9, 0], [0, 5.02, 0], [.45, 4.9, 0], [.9, 4.35, 0], [1.02, 3.6, 0], [1.02, 2.5, 0]], .3, { n: 90, k: 28 }), 'stal'); for (const x of [-1.02, 1.02]) m.legg(drei([[.3, 0], [.46, 0], [.46, .1], [.36, .18], [.3, .18]], { n: 40 }), 'gull', [x, 2.68, 0]);
    m.legg(drei([[0, 0], [.62, 0], [.62, .06], [.52, .12], [0, .12]], { n: 56 }), 'stal', [0, 1.4, .54], [PI / 2, 0, 0]); m.legg(plate('M -.13 -.42 L .13 -.42 L .09 -.02 C .3 .1 .22 .4 0 .4 C -.22 .4 -.3 .1 -.09 -.02 Z', .06, .01), 'svart', [0, 1.4, .67]); for (const x of [-1.35, 1.35]) for (const y of [.62, 2.08]) m.legg(kule(.1, 16), 'gull', [x, y, .54], [0, 0, 0], [1, 1, .6]);
  },
  trekkspill(m) {
    for (const s of [-1, 1]) { m.legg(kasse(1.15, 4.6, 1.9, .16), 'rod', [s * 2.75, 0, 0]); for (const y of [-2.05, 2.05]) m.legg(kasse(1.22, .14, 1.97, .05), 'gull', [s * 2.75, y, 0]); }
    const n = 13; for (let i = 0; i < n; i++) { const x = -2.0 + i * 4 / (n - 1), P = 'M -.17 0 L 0 .2 L .17 0 Z'; for (const [w, h] of [[4.3, 1.75]]) { const a = w / 2, b = h / 2; const v = [], ix = []; for (const [dx, k] of [[-.168, -.14], [0, .06], [.168, -.14]]) for (const [y, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) v.push(dx, y * (a + k), z * (b + k)); for (let r = 0; r < 2; r++) for (let j = 0; j < 4; j++) { const p = r * 4 + j, q = r * 4 + (j + 1) % 4; ix.push(p, p + 4, q, q, p + 4, q + 4); } const g = geo(v, null, ix).toNonIndexed(); g.computeVertexNormals(); g.farge = X => Math.abs(X) < .01 ? '#ffd76a' : '#2a1420'; m.legg(g, ['#ffffff', .5, .1, 0], [x, 0, 0]); } }
    for (let i = 0; i < 15; i++) m.legg(kasse(.72, .27, .16, .03), 'hvit', [3.72, -2 + i * .285, .72]); for (let i = 0; i < 14; i++) if (![2, 6, 9, 13].includes(i)) m.legg(kasse(.44, .15, .16, .03), 'svart', [3.56, -1.86 + i * .285, .84]); for (let i = 0; i < 7; i++) for (let j = 0; j < 3; j++) m.legg(kule(.1, 14), 'hvit', [-3.05 + j * .28, -1.5 + i * .5, .96], [0, 0, 0], [1, 1, .6]); for (let i = 0; i < 6; i++) m.legg(kasse(.6, .1, .06, .03), 'gull', [2.62, -1.4 + i * .56, .95], [0, 0, .5]);
    m.legg(kasse(.2, 4.3, .2, .05), ['#8c1426', .3, 0, 0], [3.32, 0, .7]); m.legg(ror([[-3.4, 1.7, -.2], [-3.85, .9, .2], [-3.9, 0, .3], [-3.85, -.9, .2], [-3.4, -1.7, -.2]], .16, { flat: 2.4 }), 'svart');
  },
  knop(m) {
    const h = .3, A = [[-4.6, .62, .05], [-3.2, .5, .1], [-2.0, .42, h * .9], [-1.35, .48, h], [-.6, .72, 0], [0, .98, -h], [.7, 1.2, 0], [1.25, 1.0, h], [1.55, .45, h * 1.15], [1.6, 0, h * 1.2]], full = [...A, ...A.slice(0, -1).reverse().map(([x, y, z]) => [x, -y, z])];
    const tau = (P, f) => { const K = new CatmullRomCurve3(P.map(p => V(...p)), false, 'centripetal'), n = 240, L = K.getLength(); for (let s = 0; s < 3; s++) { const pts = [], N = V(0, 0, 1); for (let i = 0; i <= n; i++) { const u = i / n, c = K.getPointAt(u), t = K.getTangentAt(u), a = N.clone().sub(t.clone().multiplyScalar(N.dot(t))).normalize(), b = t.clone().cross(a), w = u * L * 3.6 + s * PI * 2 / 3; pts.push(c.addScaledVector(a, C(w) * .15).addScaledVector(b, S(w) * .15).toArray()); } m.legg(ror(pts, .165, { rett: true, k: 9 }), f); } };
    tau(full, ['#e8455a', .7, 0, 3]); tau(full.map(([x, y, z]) => [-x, y, -z]), ['#f2e3c0', .7, 0, 3]);
  },
  skrue(m) {
    m.legg(drei([[0, 0], [.3, .7], [.34, 1.2], [.36, 4.6], [.5, 4.8]], { n: 48, vinkel: .5 }), 'stal'); const P = [], n = 14, k = 22; for (let i = 0; i <= n * k; i++) { const u = i / (n * k), a = i / k * PI * 2, y = .12 + u * 3.9, r = Math.min(.34, y * .42); P.push([S(a) * r, y, C(a) * r]); }
    m.legg(ror(P, u => .2 * Math.min(1, .25 + u * 4) * Math.min(1, (1 - u) * 12 + .1), { rett: true, k: 6, flat: 1 }), 'stal'); m.legg(drei([[.36, 4.5], ...mykt([[.38, 4.62], [.62, 4.9], [1.08, 5.26]], 10), [1.12, 5.32], [1.08, 5.38], [0, 5.42]], { n: 72 }), 'stal'); for (const r of [0, PI / 2]) m.legg(kasse(1.15, .2, .22, .02), 'svart', [0, 5.35, 0], [0, r, 0]);
  },
};
export const bygg = navn => { const m = new Modell(); TING[navn](m); return m.ferdig(); };

export const enkelt = f => { const m = new Modell(); f(m, { drei, ror, plate, kasse, kule, syl }); return m.ferdig(0, 0, false); }; // rekvisitter i egne mål
