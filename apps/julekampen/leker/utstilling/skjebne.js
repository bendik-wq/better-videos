// Ribbedrakten og Skjebnehjulet i 3D, og det som kommer etterpå: gullregn, sølvlokk, et bein med sløyfe, engelen som flyr og tunga som slikker.
// Alt legges i tegnelista på nytt hvert bilde og regnes ut fra v, slik resten av catwalken gjør. v: 0 er fram fra teppet, LAND er når hjulet stopper, LOKK er når lokket smeller ned.
import { MAAL } from '../felles/dyr/maal.js';
import { LAND, LOKK } from './regler.js';
import { hjulbilde, dreining } from './ribbe.js';
const { sin, cos, abs, min, max, PI, round, floor } = Math, TAU = PI * 2;

export function lagSkjebne(k, { mange, skriv, fest, NS }) {
  const { T, V3, del, smelt, deler, klem, sprett } = k, glatt = (a, b, x) => { x = klem((x - a) / (b - a)); return x * x * (3 - 2 * x); }, O = new T.Object3D(), va = V3(0, 0, 0), C = new T.Color(), til = Math.random;
  const lag = (n, f) => deler['utst_' + n] ||= f(), kule = (p, s, f, glod = 1, n = 12) => del(new T.SphereGeometry(1, n, max(5, n * .7 | 0)), f, p, s, [0, 0, 0], glod), ferdig = (g, f, glod = 1) => del(g, f, [0, 0, 0], 1, [0, 0, 0], glod);

  // --- Drakta: svorjakka støpes etter kroppen til hver dyresort, så den passer på alle åtte ---
  function jakke(id) {
    const g0 = deler[`dyr_${id}_kropp`], M = MAAL[id], cy = (M.rygg + M.fram[1]) / 2, c = V3(-.03, cy, 0), NT = 15, NA = 13, r = [], ret = (th, a, ut) => ut.set(cos(th), sin(th) * cos(a), sin(th) * sin(a));
    const m = g0 && new T.Mesh(g0, new T.MeshBasicMaterial({ side: T.DoubleSide })), ray = new T.Raycaster(), d = V3(0, 0, 0);
    for (let i = 0; i < NT; i++) for (let j = 0; j < NA; j++) { ret(PI * i / (NT - 1), PI * j / (NA - 1), d); let l = 0; if (m) { ray.set(va.copy(c).addScaledVector(d, 3), d.clone().negate()); l = 3 - (ray.intersectObject(m)[0]?.distance ?? 3); } r.push(l > .05 ? l : 1 / Math.hypot(d.x / .5, d.y / ((M.rygg - M.fram[1]) / 2 + .06), d.z / (M.fram[2] + .1))); } m?.material.dispose();
    const at = (i, j) => r[klem(i, 0, NT - 1) * NA + abs(j > NA - 1 ? 2 * (NA - 1) - j : j)], jevn = r.map((x, n) => { const i = n / NA | 0, j = n % NA; return max(x * .6 + .4 * (at(i - 1, j) + at(i + 1, j) + at(i, j - 1) + at(i, j + 1)) / 4, id === 'pinnsvin' ? 0 : x); }), les = (u, v) => { const i = min(NT - 2, floor(u)), j = min(NA - 2, floor(v)), p = u - i, q = v - j, f = (a, b) => jevn[a * NA + b]; return (f(i, j) * (1 - q) + f(i, j + 1) * q) * (1 - p) + (f(i + 1, j) * (1 - q) + f(i + 1, j + 1) * q) * p; };
    const [nt, na] = k.kvalitet > 1 ? [44, 64] : [64, 92], P = new Float32Array((nt + 1) * (na + 1) * 3), K = new Float32Array((nt + 1) * (na + 1) * 4), ix = [], bunn = (g0?.boundingBox || (g0?.computeBoundingBox(), g0?.boundingBox))?.min.y ?? cy - .3, F = n => C.set(n).toArray(), topp = ['#f2a444', '#dd8427', '#f8b65c', '#cf7620'].map(F), rille = F('#4f1f08'), fett = F('#fff0da'), kjott = F('#a4482f');
    for (let i = 0; i <= nt; i++) for (let j = 0; j <= na; j++) {
      const n = i * (na + 1) + j, th = PI * i / nt, a = TAU * j / na, aa = a > PI ? TAU - a : a, l = les(th / PI * (NT - 1), aa / PI * (NA - 1)) + .045; ret(th, a, d); const x = c.x + d.x * l, y = c.y + d.y * l, z = abs(d.z * l), A = (x + z + y) / .20, B = (x + z - y) / .20, e = min(abs(A - round(A)), abs(B - round(B))), hs = y - bunn, svor = glatt(.085, .115, hs), h = glatt(.05, .20, e) * svor, L = l + h * .034 + (1 - svor) * .012, q = topp[abs(floor(A) * 7 + floor(B) * 13) % 4];
      P[n * 3] = c.x + d.x * L; P[n * 3 + 1] = c.y + d.y * L; P[n * 3 + 2] = d.z * L; const f = svor > .5 ? q.map((w, o) => rille[o] + (w - rille[o]) * h) : hs > .03 ? fett : kjott; K.set([...f, svor > .5 && h > .5 ? .95 : 1], n * 4); if (i < nt && j < na) ix.push(n, n + na + 1, n + 1, n + 1, n + na + 1, n + na + 2);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('color', new T.BufferAttribute(K, 4)); g.setIndex(ix); g.computeVertexNormals(); return g;
  }
  const polse = (r, l, f) => new T.CapsuleGeometry(r, l, 5, 10), PF = ['#b8391c', '#a83016', '#c44a26'];
  const skjerfGeo = () => { const l = [], N = 8, R = 1.20; for (let i = 0; i < N; i++) { const a = (i + .5) / N * TAU, b = i / N * TAU; l.push(ferdig(polse(.33, .44).rotateX(PI / 2).rotateY(-a).translate(cos(a) * R, .05 * sin(i * 2.4), sin(a) * R), PF[i % 3], 1.15), kule([cos(b) * R * 1.03, 0, sin(b) * R * 1.03], .13, '#ffe3b0', 1, 6)); } for (let i = 0; i < 3; i++) l.push(ferdig(polse(.33, .52).rotateX(-.10 + i * .08).rotateZ(.16).translate(1.42 + i * .16, -.72 - i * 1.02, .62 + .10 * sin(i * 2)), PF[(i + 1) % 3], 1.15), kule([1.34 + i * .16, -.18 - i * 1.02, .62], .13, '#ffe3b0', 1, 6)); return smelt(l); };
  function hattGeo() {
    const pot = new T.SphereGeometry(1, 18, 12), p = pot.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = 1 + .05 * sin(x * 4 + 1) * cos(z * 3.4) + .04 * sin(y * 5 + z * 3); p.setXYZ(i, x * q * 1.02, y * q * .74 + .56, z * q * 1.22); } pot.computeVertexNormals();
    const l = [ferdig(pot, '#e8c682', 1.1), ...[[.86, .72, .35], [.80, .42, -.55], [.55, 1.02, -.3], [.62, .36, .85]].map(q => kule(q, [.05, .07, .07], '#8a5a2a', 1, 6))], ox = -.42, oy = 1.62, R = 1.34, skive = (r, t, f, glod) => ferdig(new T.CylinderGeometry(r, r, t, 34).rotateZ(PI / 2).translate(ox, oy, 0), f, glod); // potet med en appelsinskive på høykant bak
    l.push(skive(R, .30, '#ff8412', 1.12), skive(R * .88, .33, '#fff1da')); for (const s of [1, -1]) for (let i = 0; i < 8; i++) l.push(ferdig(new T.CircleGeometry(R * .76, 6, .10, TAU / 8 - .20).rotateZ(i * TAU / 8).rotateY(s * PI / 2).translate(ox + s * .185, oy, 0), '#ff9d22', 1.15));
    for (let i = 0; i < 9; i++) { const a = i * 2.4, q = .12 + i * .035; l.push(del(new T.IcosahedronGeometry(1, 1), i % 3 ? '#3f9a34' : '#86d85e', [-.05 + cos(a) * q, .62 + (i % 4) * .17, 1.42 + sin(a) * q], .24)); } l.push(del(new T.CylinderGeometry(.06, .05, .7, 6), '#2f7a2c', [0, .2, 1.25], 1, [.35, 0, 0])); return smelt(l);
  }
  const jakker = {}, skjerf = mange(lag('skjerf', skjerfGeo), NS), hatt = mange(lag('hatt', hattGeo), NS), jakkene = id => jakker[id] ||= (q => (alt.push(q), q))(mange(lag('jakke_' + id, () => jakke(id)), NS));

  // --- Hjulet: skiva har tegningen fra ribbe.js, kanten er gull, og ramma henger i to kjettinger ---
  const bilde = new T.CanvasTexture(hjulbilde(1024, false)); bilde.colorSpace = T.SRGBColorSpace; bilde.anisotropy = 8; const skiveMat = new T.MeshBasicMaterial({ map: bilde, color: '#b9b9b9' }); // lyser likt uansett hvilke lyskastere som treffer, så feltene alltid kan leses
  const solv = new T.MeshStandardMaterial({ color: '#eef3f9', metalness: 1, roughness: .17, side: T.DoubleSide, emissive: '#7488a8', emissiveIntensity: .16 }), HN = 4, PN = 20;
  const skive = mange(new T.CircleGeometry(1, 72), HN, k.gruppe, true, false, skiveMat), kant = mange(lag('hjulkant', () => smelt([ferdig(new T.TorusGeometry(1.0, .055, 10, 56), '#ffc93c'), kule([0, 0, .06], [.17, .17, .10], '#ffc93c', 1, 18), kule([0, 0, .16], [.075, .075, .04], '#c4122e', 1.15), ...Array.from({ length: 8 }, (_, i) => { const a = (i + .5) / 8 * TAU; return kule([cos(a) * .97, sin(a) * .97, .07], .045, '#fff6dc', 1.1, 8); })])), HN);
  const ramme = mange(lag('hjulramme', () => smelt([ferdig(new T.CylinderGeometry(1.2, 1.2, .12, 48).rotateX(PI / 2).translate(0, 0, -.10), '#5a0a1c'), ferdig(new T.TorusGeometry(1.15, .085, 12, 56), '#c4122e', 1.12), ferdig(new T.TorusGeometry(1.255, .03, 8, 56), '#ffc93c'), del(new T.ConeGeometry(.17, .40, 5), '#fff3d0', [0, 1.02, .16], [1, 1, .5], [PI, 0, 0], 1.12), kule([0, 1.24, .14], [.17, .17, .10], '#ffc93c', 1, 14), kule([0, 1.24, .24], .07, '#ff2f4a', 1.4, 8), ...[-1, 1].flatMap(s => [...Array.from({ length: 9 }, (_, i) => ferdig(new T.TorusGeometry(.075, .024, 6, 12).scale(1, 1.4, 1).rotateY(i % 2 ? PI / 2 : 0).translate(s * .62, 1.12 + i * .17, -.05), '#ffc93c')), del(new T.ConeGeometry(.16, .5, 7), '#1f7a45', [s * .22, 1.27, .06], [1, 1, .5], [0, 0, s * 1.25]), del(new T.ConeGeometry(.13, .4, 7), '#2f9a58', [s * .26, 1.36, .08], [1, 1, .5], [0, 0, s * .9])])])), HN);
  const paerer = mange(new T.IcosahedronGeometry(1, 1), HN * PN, k.gruppe, false, true, new T.MeshBasicMaterial());

  // --- Lokk, fat, bein, engel, tunge og mynter ---
  const dreid = (p, n = 44) => new T.LatheGeometry(p.map(q => new T.Vector2(...q)), n), lokk = mange(dreid([[1.13, 0], [1.16, .04], [1.10, .08], [1.0, .10], [.995, .42], [.93, .80], [.74, 1.14], [.44, 1.36], [.13, 1.43], [.08, 1.48], [.17, 1.56], [.20, 1.65], [.14, 1.75], [0, 1.78]]), HN, k.gruppe, true, false, solv), fat = mange(dreid([[0, .03], [.95, .03], [1.10, .07], [1.36, .13], [1.40, .16], [1.34, .18], [1.06, .11], [.95, .08], [0, .08]]), HN, k.gruppe, true, false, solv);
  const bein = mange(lag('bein', () => { const f = '#fff3dc', r = '#e01c38'; return smelt([ferdig(new T.CylinderGeometry(.15, .15, 1.5, 14).rotateZ(PI / 2), f, 1.1), ...[-1, 1].flatMap(s => [-1, 1].map(t => kule([s * .80, t * .19, 0], .26, f, 1.1, 14))), ferdig(new T.TorusGeometry(.19, .07, 8, 20).rotateY(PI / 2), r, 1.12), ...[-1, 1].flatMap(s => [del(new T.SphereGeometry(1, 14, 10), r, [s * .30, .36, .12], [.30, .20, .12], [0, 0, s * .45], 1.12), del(new T.BoxGeometry(.13, .52, .05), '#b0142c', [s * .17, -.12, .24], 1, [0, 0, s * .38], 1.1)]), kule([0, .29, .16], .12, '#ff5a70', 1.12)]); }), HN);
  const glorie = mange(lag('glorie', () => ferdig(new T.TorusGeometry(.62, .075, 10, 40).rotateX(PI / 2), '#ffe27a', 1.5)), NS, k.gruppe, false), vinge = mange(lag('vinge', () => smelt([[.0, .62, .30], [.30, .52, .26], [.62, .40, .22], [.95, .28, .18]].map(([a, l, b]) => del(new T.SphereGeometry(1, 10, 7), '#ffffff', [-sin(a) * l * .5, cos(a) * l + .02, 0], [b * .62, l, .07], [0, 0, a], 1.12)))), NS * 2, k.gruppe, false);
  const tunge = mange(lag('tunge', () => smelt([del(new T.SphereGeometry(1, 20, 14), '#f2447a', [0, 0, 0], [.62, 1.35, .22], [0, 0, 0], 1.14), del(new T.CapsuleGeometry(.035, 1.5, 4, 8), '#a3163f', [0, -.1, .215], [1, 1, .5]), kule([-.22, .5, .17], [.13, .24, .04], '#ffd0dc', 1.18, 8)])), HN, k.gruppe, true), mynt = mange(lag('smaamynt', () => smelt([ferdig(new T.CylinderGeometry(.26, .26, .05, 18), '#ffc93c'), ferdig(new T.TorusGeometry(.245, .035, 6, 20).rotateX(PI / 2), '#ffbe14'), kule([0, .03, 0], [.11, .02, .11], '#ffe28a', 1, 8), kule([0, -.03, 0], [.11, .02, .11], '#ffe28a', 1, 8)])), 150);
  const alt = [skjerf, hatt, skive, kant, ramme, paerer, lokk, fat, bein, glorie, vinge, tunge, mynt], legg = (m, x, y, z, ry = 0, s = 1, rx = 0, rz = 0, c) => { O.position.set(x, y, z); O.rotation.set(rx, ry, rz, 'YXZ'); s.isVector3 ? O.scale.copy(s) : O.scale.setScalar(s); O.updateMatrix(); skriv(m, O.matrix, c); };

  function kle(d, u = 1, hva = 7) { // hva: 1 hatten, 2 pølsene, 4 jakka
    if (!d.synlig) return; const q = MAAL[d.id], h = q.hatt || [.1, .5, .3], n = q.hals, s = sprett(klem(u)), l = (1 - klem(u)) * 1.3; if (hva & 4) skriv(jakkene(d.id), fest(d, d.K, 0, (1 - s) * .3, 0, max(.01, s)));
    if (hva & 2) skriv(skjerf, fest(d, d.K, n[0] + .03, n[1] + .02 + l, 0, n[2] * 1.12 * s, n[3] - PI / 2 + .28)); if (hva & 1) skriv(hatt, fest(d, d.N, h[0] - .03, h[1] - .08 + l * 1.4, 0, h[2] * (d.id === 'elg' ? 1.1 : .92) * s, -.08));
  }
  function damp(d, dt, s) { if (til() < dt * 5) { d.punkt('rygg', va); k.sprut(V3(va.x + (til() - .5) * s, va.y + .2 * s, va.z + .25 * s), 1, { farger: ['#fff6e6', '#ffe9c8'], fart: .35, opp: 1.3, liv: 1.5, tyngde: -.5, str: .34 * s, glod: .95, brems: .985 }); } }
  function engel(d, t) { // glorie og vinger på et spøkelse
    if (!d.synlig) return; const q = MAAL[d.id], h = q.hatt || [.1, .5, .3], f = .55 + .45 * sin(t * 9 + d.f); skriv(glorie, fest(d, d.N, h[0], max(h[1] + .34, q.topp - q.nakke[1] + .10) + .04 * sin(t * 2.6), 0, h[2] * 1.45, -.12)); for (const s of [-1, 1]) skriv(vinge, fest(d, d.K, -.10, q.rygg * .86, s * (q.fram[2] + .04), .80, .25, s * (.55 + .75 * f)));
  }
  // Hjulet over eller ved siden av dyret. felt er det serveren har trukket (eller null før TV-en vet det)
  function hjul(x, y, z, s, ry, v, felt, t) {
    const inn = klem((v + .01) / .11), Y = y + (1 - sprett(inn)) * 7 + glatt(.78, .92, v) * 9; if (inn <= 0 || Y > y + 8.5) return; const nr = floor(x * 7 + z), a = dreining(felt ?? 0, klem(v / LAND), 5, .22 * sin(nr * 2.3 + (felt ?? 0))), gyng = .05 * sin(t * 2.2 + nr) * (1 - glatt(.3, .5, v)), stoppet = v >= LAND;
    legg(ramme, x, Y, z, ry, s, 0, gyng); const R = O.matrix.clone(); legg(skive, x, Y, z, ry, s, 0, gyng - a); legg(kant, x + .02 * s, Y, z + .02 * s, ry, s, 0, gyng - a);
    for (let i = 0; i < PN; i++) { const b = i / PN * TAU, l = stoppet ? (sin(t * 22) > 0 === !(i % 2) ? 2.2 : .5) : .5 + 1.9 * max(0, sin(b * 2 - t * 9)); va.set(cos(b) * 1.15, sin(b) * 1.15, .10).applyMatrix4(R); legg(paerer, va.x, va.y, va.z, 0, .052 * s, 0, 0, C.set(i % 2 ? '#ffd25a' : '#ff5a3c').multiplyScalar(l)); }
  }
  // Sølvlokket: ned med et smell, og opp igjen. Under ligger fatet og beinet (hvis det var et levende dyr)
  function middag(x, y, z, s, v, t, tomt) {
    const ned = klem((v - LOKK + .035) / .035), opp = glatt(.625, .76, v), vekk = 1 - glatt(.86, .92, v); if (ned <= 0 || vekk <= 0) return; const Y = y + (1 - ned * ned) * 9 + opp * 10; if (opp < 1) legg(lokk, x, Y, z, 0, s, .0, .10 * sin((v - LOKK) * 150) * max(0, 1 - (v - LOKK) * 25) * (v > LOKK ? 1 : 0));
    if (v < LOKK || tomt) return; legg(fat, x, y, z, 0, s * vekk); legg(bein, x, y + (.42 + .05 * sin(t * 3)) * s, z + .1, -.25 + .15 * sin(t * 1.3), s * .92 * vekk, .1, .16);
  }
  function slikk(x, y, z, s, v) { // tre raske slikk fra hver sin kant
    for (let i = 0; i < 3; i++) { const u = (v - LAND - .02 - i * .07) / .07; if (u <= 0 || u >= 1) continue; const m = i % 2 ? -1 : 1, e = u * u * (3 - 2 * u); legg(tunge, x + m * (.75 - e * .75) * s, y + (-.5 + e * 2.5) * s, z + (1.05 - .25 * sin(u * PI)) * s, -m * .25, V3(s * .9, s * (.55 + .4 * sin(u * PI)), s * .9), -.35 + e * .8, m * (.5 - e * .8)); }
  }
  const MB = Array.from({ length: 150 }, (_, i) => { const h = n => { const q = sin(i * 12.9898 + n * 78.233) * 43758.5453; return q - floor(q); }; return { a: h(1) * TAU, r: .25 + Math.sqrt(h(2)) * 1.75, t: h(3) * 1.5, v: 5 + h(4) * 9, h: h(5), s: .8 + h(6) * .5 }; });
  function gullregn(x, y, z, s, tid, bort, n, fra = 0) { // myntene faller, spretter én gang og blir liggende i en haug rundt dyret. tid: sekunder siden hjulet stoppet
    for (let i = fra; i < min(150, fra + n); i++) { const q = MB[i], u = tid - q.t * .8; if (u < 0) continue; const topp = 8.2 - y, hvil = .05 + .42 * max(0, 1 - q.r / 1.5) * q.h, fall = Math.sqrt(2 * (topp - hvil) / 19), X = x + cos(q.a) * q.r * s, Z = z + sin(q.a) * q.r * .72 * s; let Y, r = u * q.v; if (u < fall) Y = topp - 9.5 * u * u; else { const w = u - fall, T1 = .34; Y = hvil + (w < T1 ? 4 * .55 * (w / T1) * (1 - w / T1) : 0); r = w < T1 ? (fall + w) * q.v : round((fall + T1) * q.v / PI) * PI + (q.h - .5) * .5; } legg(mynt, X, y + Y, Z, q.a, q.s * s * .95 * (1 - bort), r, 0); }
  }
  return { alt, kle, damp, engel, hjul, middag, slikk, gullregn, rydd() { bilde.dispose(); solv.dispose(); skiveMat.dispose(); } };
}
