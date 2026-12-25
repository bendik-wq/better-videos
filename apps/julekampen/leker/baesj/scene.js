// Fire utedoer i vinterskogen. Dyrene trår på stedet til tiden er ute, stormer inn på hver sin do, og så går dørene opp fra den minste til den største bæsjen.
// Alt i avsløringen er regnet ut fra k.faseTid og klokka i tid.js, så bildet følger lyden på TV-en. Banen ligger for seg selv langt bak landsbyen.
import { lagFlokk } from '../felles/dyr/flokk.js';
import { MAAL } from '../felles/dyr/maal.js';
import { SPENN, INNE, APNE, TELL, LAND, PRUTT, SPIS, REST, storrelser, telling } from './tid.js';
import { DYR as KJAELE } from '../felles/dyr/dyr.js';
import { kjaeledyr, FIRE } from './dyrene.js';
const X0 = 0, Z0 = 330, GULV = .55, DS = 1.15, DZ = -2, AZ = 1, PZ = 6.9, { sin, cos, PI, min, max, abs } = Math, TAU = PI * 2, FRAM = -PI / 2; // FRAM: modellene ser langs +x, og med denne vridningen ser de mot kameraet
const glatt = (a, b, x) => { x = min(1, max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, bland = (a, b, u) => a + (b - a) * u, bue = u => sin(min(1, max(0, u)) * PI);
const KJAE = { hund: .95, katt: .82, elg: 1.45, gris: 1.05, kanin: .74, rev: .85 }; // kjæledyrene er like store i de andre spillene, men her skal en elg være større enn en katt
const gx = i => ((i + .5) / 4 * 2 - 1) * .945, KAM = { p: [0, 5, 18], l: [0, 1.42, 0], fov: 33 }, HB = z => { const d = [KAM.l[1] - KAM.p[1], KAM.l[2] - KAM.p[2]], n = Math.hypot(...d); return ((0 - KAM.p[1]) * d[0] + (z - KAM.p[2]) * d[1]) / n * Math.tan(KAM.fov * PI / 360) * 16 / 9; };
const doX = i => gx(i) * HB(DZ) + .78, dyrX = i => gx(i) * HB(AZ) - .90, haugX = i => gx(i) * HB(1.6) + .3, skiltX = (i, luft = 0) => min(doX(i), HB(DZ + 1.9) - 1.62 - luft); // det ytterste skiltet flyttes litt inn, så det ikke stikker ut av bildet
const SKITT = { ruke: ['ruke', [[0, 0, 0, 1], [.46, 0, .3, .26], [-.44, 0, .32, .2]]], kuler: ['kule', [...Array.from({ length: 8 }, (_, j) => [cos(j * TAU / 8 + .2) * .36, 0, sin(j * TAU / 8 + .2) * .33, .28]), ...Array.from({ length: 6 }, (_, j) => [cos(j * TAU / 6) * .25, .205, sin(j * TAU / 6) * .23, .28]), ...[0, 1, 2, 3].map(j => [cos(j * TAU / 4 + .8) * .15, .41, sin(j * TAU / 4 + .8) * .14, .27]), [0, .60, 0, .26]]],
  perler: ['perle', Array.from({ length: 84 }, (_, j) => { const u = 1 - (j + .5) / 84, v = j * 2.399, r = .43 * Math.sqrt(1 - u * u * .92), n = sin(j * 91.7) * .02; return [cos(v) * r + n, u * .40, sin(v) * r - n, .15]; }).reverse()], terninger: ['terning', [...Array.from({ length: 9 }, (_, j) => [(j % 3 - 1) * .32 + sin(j * 7) * .02, 0, ((j / 3 | 0) - 1) * .32, .29]), ...[0, 1, 2, 3].map(j => [(j % 2 - .5) * .33, .275, ((j >> 1) - .5) * .33 + .02, .29]), [.02, .55, .03, .29]]],
  klatt: ['klatt', [[0, 0, 0, 1, 1.5], [.03, .15, 0, .78, 1.6], [-.03, .29, .01, .56, 1.7], [.01, .41, 0, .35, 2]]], polse: ['polse', [[-.02, 0, .27, .62], [.05, 0, 0, .66], [-.03, 0, -.27, .6], [-.14, .2, .02, .6, 1, 1.4], [.16, .2, 0, .58, 1, 1.75], [0, .40, .02, .56, 1, .25]]],
  sprut: ['sprut', [[0, 0, 0, 1, 1.6], [.04, .06, .02, .66, 3.2], [-.03, .16, 0, .36, 6]]], krill: ['krill', [[0, 0, -.05, .82], [.36, 0, .18, .42], [-.36, 0, .14, .46], [.05, 0, .36, .36], [.02, .40, -.04, .42]]], sand: ['sand', [[0, 0, 0, 1], [.40, 0, .28, .4], [-.42, 0, .24, .34]]] };

export default (k, S) => {
  const { T, V3, mat, del, smelt, klem, sprett } = k, G = new T.Group(); G.position.set(X0, GULV, Z0); k.gruppe.add(G);
  const lek = S.spor.lek, mest = !!lek.maal, dr = k.rolig ? 0 : 1, skiltY = lek.tekst.length > 46 ? 2.62 : 3.22, enkel = k.kvalitet === 2, D3 = new T.Object3D(), P0 = V3(0, 0, 0), verden = (x, y, z) => V3(X0 + x, GULV + y, Z0 + z), kast = [];
  const hent = (navn, lag) => k.deler[navn] ||= lag(), ting = (g, p, s = 1, vend = 0, skygge = true) => { const m = new T.Mesh(g, mat); m.position.set(...p); m.scale.setScalar(s); m.rotation.y = vend; m.castShadow = skygge; m.receiveShadow = true; G.add(m); return m; };
  const flere = (g, n, farge) => { const m = new T.InstancedMesh(g, mat, n); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.instanceMatrix.setUsage(T.DynamicDrawUsage); if (farge) m.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); for (let i = 0; i < n; i++) m.setMatrixAt(i, D3.matrix.makeScale(0, 0, 0)); G.add(m); kast.push(m); return m; };
  const sett = (m, i, x, y, z, s, rx = 0, ry = 0, rz = 0, sy = s) => { D3.position.set(x, y, z); D3.rotation.set(rx, ry, rz); D3.scale.set(s, sy, s); D3.updateMatrix(); m.setMatrixAt(i, D3.matrix); };

  // Landsbyen bak bakken hviler så lenge leken varer
  const hviler = (k.gruppe.parent?.children || []).filter(o => o.visible && (o.isReflector || o.type === 'Reflector' || o.isInstancedMesh || (o.isMesh && (o.material === mat || o.material.emissiveMap)))), foer = hviler.map(o => o.visible); hviler.forEach(o => { o.visible = false; });

  // --- Lysningen i skogen ---
  ting(hent('baesj_mark', () => {
    const g = new T.PlaneGeometry(130, 96, 104, 76).rotateX(-PI / 2).translate(0, 0, -22), p = g.attributes.position, c = new Float32Array(p.count * 4), A = new T.Color('#ffffff'), B = new T.Color('#6f86d0'), F = new T.Color();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), ut = max(0, abs(x) - 11.5), bak = max(0, -4.6 - z), foran = glatt(3.4, 4.6, z), y = -GULV * foran + ut * .10 + ut * ut * .012 * (z < 6 ? 1 : .3) + bak * .13 + bak * bak * .008 + (ut + bak > .1 ? (sin(x * .42 + z * .2) * cos(z * .37) * .35 + sin(x * 1.1) * sin(z * .9) * .10) * min(1, (ut + bak) / 4) : sin(x * 1.7 + z) * sin(z * 1.3) * .018); p.setY(i, y); F.lerpColors(A, B, klem(.05 + .85 * glatt(7, 17, Math.hypot(x * .82, (z - .5) * (z < 0 ? 1.7 : 1))) + foran * (1 - glatt(4.6, 6, z)) * .35)).toArray(c, i * 4); c[i * 4 + 3] = 1; }
    g.setAttribute('color', new T.BufferAttribute(c, 4)); g.deleteAttribute('uv'); g.computeVertexNormals(); return g; }), [0, 0, 0], 1, 0, false);
  const markY = (x, z) => { const ut = max(0, abs(x) - 11.5), bak = max(0, -4.6 - z); return ut * .10 + ut * ut * .012 + bak * .13 + bak * bak * .008; };
  const skog = (navn, l) => { const m = flere(k.deler[navn], l.length, true), C = new T.Color(), nar = new T.Color('#9cc2bd'), langt = new T.Color('#3a5a9a'); l.forEach(([x, z, s, v], i) => { sett(m, i, x, markY(x, z) - .15, z, s, 0, v, 0, s * (1 + sin(i * 5) * .12)); C.lerpColors(nar, langt, glatt(-7, -20, z)).multiplyScalar(.85 + .3 * fro(i + 7)).toArray(m.instanceColor.array, i * 3); }); m.castShadow = false; return m; }, fro = i => { const x = sin(i * 127.1 + 4.7) * 43758.5; return x - Math.floor(x); };
  skog('gran0', Array.from({ length: enkel ? 9 : 17 }, (_, i) => [(i - (enkel ? 4 : 8)) * (enkel ? 4.1 : 2.35) + (fro(i) - .5) * 1.4, -8.6 - fro(i + 30) * 3.6, 1.0 + fro(i + 60) * .5, fro(i + 90) * 6])); skog('gran1', Array.from({ length: enkel ? 24 : 58 }, (_, i) => [(fro(i + 200) - .5) * 64, -13 - fro(i + 300) * 26, 1.1 + fro(i + 400) * .7, fro(i) * 6]));
  ting(hent('baesj_pynt', () => {
    const d = [], TRE = '#7a4a30', LYST = '#a8703f', kasse = (x, y, z, w, h, l, f, r) => d.push(del(new T.BoxGeometry(w, h, l), f, [x, y, z], 1, r || [0, 0, 0]));
    for (let i = 0; i < 13; i++) { const x = (i - 6) * 1.95, z = -5.0 - abs(i - 6) * .02; d.push(del(new T.CylinderGeometry(.09, .11, 1.5, 7), TRE, [x, .62, z], 1, [0, 0, (fro(i) - .5) * .12]), del(new T.SphereGeometry(.17, 9, 6), '#ffffff', [x, 1.38, z], [1, .55, 1])); if (i < 12) for (const y of [.5, .98]) kasse(x + .97, y + (fro(i + y) - .5) * .08, z + .07, 2.05, .10, .06, LYST, [0, 0, (fro(i * 3 + y) - .5) * .05]); }
    // Lyslenka mellom to stolper, med pærer i alle fargene
    for (const s of [-1, 1]) { d.push(del(new T.CylinderGeometry(.12, .15, 6.1, 9), TRE, [s * 11.3, 3, -3.4]), del(new T.SphereGeometry(.24, 10, 8), '#ffd257', [s * 11.3, 6.15, -3.4])); }
    const P = u => [bland(-11.3, 11.3, u), 5.95 - sin((u * 3 % 1) * PI) * .75, -3.4]; for (let i = 0; i < 60; i++) { const a = P(i / 60), b = P((i + .999) / 60), l = Math.hypot(b[0] - a[0], b[1] - a[1]); d.push(del(new T.CylinderGeometry(.018, .018, l, 4), '#22181c', [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, -3.4], 1, [0, 0, Math.atan2(b[1] - a[1], b[0] - a[0]) - PI / 2])); }
    for (let i = 0; i < 36; i++) { const [x, y, z] = P((i + .5) / 36); d.push(del(new T.SphereGeometry(.13, 9, 7), ['#ff5a4a', '#ffcf5a', '#5ad08a', '#6ab4ff', '#ff8ad0'][i % 5], [x, y - .17, z], [1, 1.25, 1], [0, 0, 0], 1.9)); }
    // Stabler med dorull og en benk med avis i hver ende
    for (const s of [-1, 1]) { const x = s * 10.4; kasse(x, .46, -.4, 1.5, .1, .62, LYST); for (const q of [-1, 1]) kasse(x + q * .58, .2, -.4, .12, .44, .5, TRE); d.push(del(new T.SphereGeometry(.5, 12, 7), '#ffffff', [x + .1, .50, -.5], [1.2, .12, .5])); }
    return smelt(d); }), [0, 0, 0]);
  { const g = k.deler.baesj_rull, l = []; for (const s of [-1, 1]) for (const [a, y, b] of [[-.42, .52, 0], [.05, .52, .05], [.5, .52, -.04], [-.18, .92, .02], [.28, .92, 0], [.05, 1.32, .02]]) l.push([s * 10.4 + a, y, -.38 + b]); const m = flere(g, l.length); l.forEach(([x, y, z], i) => sett(m, i, x, y, z, .46, 0, fro(i) * 6, 0)); }
  if (!enkel) for (const [n, x, z, v] of [['hytte0', -17.5, -21, .5], ['hytte1', 18.5, -23, -.55]]) if (k.deler[n]) ting(k.deler[n], [x, markY(x, z) + .3, z], 1.15, v);
  // Filtmatter i svarfargene, så alle ser hvilket dyr som hører til hvilken knapp
  for (let i = 0; i < 4; i++) ting(hent('baesj_matte' + i, () => smelt([del(new T.CylinderGeometry(1.42, 1.46, .07, 40), '#fff3dc', [0, .035, 0]), del(new T.CylinderGeometry(1.28, 1.28, .05, 40), k.FARGER[i], [0, .065, 0]), del(new T.CylinderGeometry(.86, .86, .05, 36), '#fff3dc', [0, .072, 0]), del(new T.CylinderGeometry(.76, .76, .05, 36), k.FARGER[i], [0, .08, 0])])), [dyrX(i), 0, AZ], 1, 0, false);

  // --- Utedoene. Døra er hengslet på venstre side, og lyset bak hjertet tennes når noen sitter der ---
  const lysG = hent('baesj_lys', () => smelt([del(new T.PlaneGeometry(.62, .62), '#ffc25a', [0, 1.63, .84], 1, [0, 0, 0], 1.4), del(new T.SphereGeometry(.12, 10, 8), '#fff0c0', [0, 2.12, -.2], 1, [0, 0, 0], 1.9)]));
  const doer = lek.dyr.map((_, i) => { const g = new T.Group(); g.position.set(doX(i), 0, DZ); g.scale.setScalar(DS); G.add(g); const legg = (geo, p) => { const m = new T.Mesh(geo, mat); m.position.set(...p); m.castShadow = m.receiveShadow = true; g.add(m); return m; }; const hus = legg(k.deler.baesj_do, [0, 0, 0]), dor = legg(k.deler.baesj_dor, [-.61, .10, 1.0]), lys = legg(lysG, [0, 0, 0]); lys.castShadow = false; lys.visible = false; return { g, hus, dor, lys, apen: 0, smell: false }; });

  // --- Dyrene. Alle står i en holder som ser langs +x, enten de er en modell, et av kjæledyrene eller Nissen ---
  const F = lagFlokk(k, { maks: 4 }); let harKjae = false;
  const dyr = lek.dyr.map((id, i) => {
    const hold = new T.Object3D(), q = { id, i, hold, s: 1, topp: V3(0, 2, 0), l: 1.6, b: 1, h: 1.6 }, nr = kjaeledyr(id); hold.rotation.order = 'YZX'; G.add(hold);
    if (id === 'nisse') { q.fig = k.figur(lek.type === 'svar' ? FIRE[i] : 0); hold.add(q.fig.rot); q.fig.vend = PI / 2; q.fig.rot.rotation.y = PI / 2; q.b = 1.5; q.h = 2; q.topp.set(0, 2.05, 0); }
    else if (nr >= 0) { harKjae = true; q.kj = F.ny(nr, { vend: 0, str: 1.22 }); q.kj.feste = hold; q.b = 1.2; q.h = 1.8; q.l = 2; q.topp.set(.6, 1.9, 0); }
    else { const g = k.deler['baesj_' + id], m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; hold.add(m); g.boundingBox || g.computeBoundingBox(); const bb = g.boundingBox, p = g.attributes.position; q.l = bb.max.x - bb.min.x; q.b = bb.max.z - bb.min.z; q.h = bb.max.y; let n = 0; q.topp.set(0, 0, 0); for (let j = 0; j < p.count; j++) if (p.getY(j) > q.h - .1) { q.topp.x += p.getX(j); q.topp.z += p.getZ(j); n++; } q.topp.x /= n; q.topp.z /= n; q.topp.y = q.h - .06; }
    q.s = q.kj ? KJAE[id] || 1 : min(q.h < 2 ? 1.12 : 1, 3.6 / (q.b * .94 + q.l * .28), 3.1 / q.h); return q;
  });
  const pose = (q, x, y, z, vend, s = 1, { rull = 0, nikk = 0, sx = 1, sy = 1 } = {}) => { const h = q.hold; h.position.set(x, y, z); h.rotation.set(rull, vend, nikk); h.scale.set(q.s * s * sx, q.s * s * sy, q.s * s * sx); h.visible = s > .01; if (q.kj) q.kj.synlig = h.visible; if (q.fig) q.fig.rot.visible = h.visible; };

  // --- Promp og røyk: myke dotter som vokser og krymper ---
  const PN = enkel ? 40 : 96, dotter = flere(hent('baesj_dott', () => del(new T.IcosahedronGeometry(1, 2), '#ffffff')), PN, true), DO = Array(PN).fill(null), GF = ['#b9d65a', '#9cc24a', '#cfe07a'].map(f => new T.Color(f)), HF = ['#ffffff', '#efe6dc', '#d9c8b4'].map(f => new T.Color(f)); let dn = 0;
  const pust = (x, y, z, n, o = {}) => { for (let j = 0; j < n; j++) DO[dn = (dn + 1) % PN] = { x: x + (Math.random() - .5) * (o.spre || .3), y: y + (Math.random() - .5) * (o.spre || .3), z: z + (Math.random() - .5) * (o.spre || .3), vx: (Math.random() - .5) * (o.fart || 1) + (o.vx || 0), vy: (o.opp ?? .9) * (.6 + Math.random() * .7), vz: (Math.random() - .5) * (o.fart || 1) + (o.vz || 0), r: (o.r || .22) * (.6 + Math.random() * .7), t: 0, v: (o.liv || 1.2) * (.7 + Math.random() * .5), f: (o.hvit ? HF : GF)[j % 3], ny: true }; };
  function stegDotter(dt) { let med = false; for (let i = 0; i < PN; i++) { const q = DO[i]; if (!q) continue; med = true; q.t += dt; const u = q.t / q.v; if (u >= 1) { DO[i] = null; sett(dotter, i, 0, 0, 0, 0); continue; } const b = 1 - dt * 1.8; q.vx *= b; q.vz *= b; q.vy *= 1 - dt * .7; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.ny) { q.f.toArray(dotter.instanceColor.array, i * 3); dotter.instanceColor.needsUpdate = true; q.ny = false; } sett(dotter, i, q.x, q.y, q.z, q.r * (.35 + 1.1 * Math.sqrt(u)) * (1 - glatt(.55, 1, u)), q.t, i, 0); } dotter.visible = med; if (med) dotter.instanceMatrix.needsUpdate = true; }

  // --- Skiltene ---
  const brett = (b, h, gull) => hent('baesj_skilt' + (gull ? 'g' : ''), () => { const rund = (w, l, r) => { const f = new T.Shape(), x = w / 2, y = l / 2; f.moveTo(-x + r, -y); f.lineTo(x - r, -y); f.quadraticCurveTo(x, -y, x, -y + r); f.lineTo(x, y - r); f.quadraticCurveTo(x, y, x - r, y); f.lineTo(-x + r, y); f.quadraticCurveTo(-x, y, -x, y - r); f.lineTo(-x, -y + r); f.quadraticCurveTo(-x, -y, -x + r, -y); return f; }, plate = (w, l, r, d, f, z) => del(new T.ExtrudeGeometry(rund(w, l, r), { depth: d, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 2, curveSegments: 6 }), f, [0, 0, z]);
    const d = [plate(b + .16, h + .16, .2, .08, gull ? '#b3202e' : '#7a4a30', -.10), plate(b, h, .15, .07, gull ? '#ffb01e' : '#f1d7a8', 0)]; for (let i = 0; i < 9; i++) d.push(del(new T.SphereGeometry(.2, 10, 7), '#ffffff', [(i - 4) * b / 8.6, h / 2 + .10, -.02], [1.35, .55 + fro(i) * .35, .75])); if (!gull) for (const s of [-1, 1]) d.push(del(new T.SphereGeometry(.05, 8, 6), '#8c8f9a', [s * (b / 2 - .14), 0, .1])); else for (const s of [-1, 1]) d.push(del(new T.CylinderGeometry(.08, .08, 1.3, 8), '#7a4a30', [s * b * .36, -h / 2 - .45, -.1]), del(k.stjerneGeo, '#ffd24a', [s * (b / 2 + .04), h / 2, .12], .2, [0, 0, s * .2])); return smelt(d); });
  function lagSkilt(gull) {
    const b = gull ? 3.7 : 3.1, h = gull ? 1.12 : .92, g = new T.Group(), c = document.createElement('canvas'); c.width = 768; c.height = 230; const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    const m = new T.Mesh(brett(b, h, gull), mat), f = new T.Mesh(new T.PlaneGeometry(b * .96, b * .96 * 230 / 768), new T.MeshBasicMaterial({ map: t, transparent: true, fog: false })); m.castShadow = true; f.position.z = .112; g.add(m, f); g.visible = false; G.add(g); let naa = null;
    return { g, skriv(tekst) { if (tekst === naa) return; naa = tekst; x.clearRect(0, 0, 768, 230); let px = 172; x.textAlign = 'center'; x.textBaseline = 'middle'; do x.font = `400 ${px}px 'Titan One',sans-serif`; while (x.measureText(tekst).width > 735 && (px -= 6) > 40); x.fillStyle = '#3a1610'; x.fillText(tekst, 384, 122); t.needsUpdate = true; } };
  }

  // --- Haugene. Hver haug er mange like biter i ett tegnekall. Bitene flyr ut av døra, eller faller fra himmelen for vinneren ---
  function lagHaug(i, [form, farge], b, vin) {
    const [navn, L] = SKITT[form] || SKITT.ruke, geo = k.deler['baesj_' + navn], m = flere(geo, L.length, true); geo.boundingBox || geo.computeBoundingBox(); const bb = geo.boundingBox, w = max(bb.max.x - bb.min.x, bb.max.z - bb.min.z), midt = [(bb.max.x + bb.min.x) / 2, (bb.max.z + bb.min.z) / 2];
    // Modellene er brune fra før. Fargen fra banken legges på som forholdet mellom den og snittet i modellen
    const C = geo.attributes.color, snitt = [0, 0, 0], n = C.count, onsk = new T.Color(farge), ton = new T.Color(1, 1, 1); for (let j = 0; j < n; j++) { snitt[0] += C.getX(j) / n; snitt[1] += C.getY(j) / n; snitt[2] += C.getZ(j) / n; } if (!['sprut', 'krill', 'sand'].includes(form)) ton.setRGB(...['r', 'g', 'b'].map((q, j) => klem(bland(1, onsk[q] / snitt[j], .6), .5, 1.6)));
    for (let j = 0; j < L.length; j++) ton.toArray(m.instanceColor.array, j * 3); m.visible = false; const topp = max(...L.map(([, y, , s, sy = 1]) => y + s * sy * (bb.max.y - bb.min.y) / w * .9)) * b;
    return { m, b, topp, geo, ton, x: vin ? gx(i) * HB(1.2) + .85 : haugX(i), z: vin ? 1.2 : 1.75, vin, ferdig: false, L: L.map(([x, y, z, s, sy = 1, ry], j) => ({ x: x * b, y: y * b, z: z * b, s: s * b / w, sy, ry: ry ?? (L.length > 12 ? fro(j) * 6 : (fro(j) - .5) * .8), t: vin ? LAND - .22 + j / L.length * .5 : .10 + j / L.length * .42, dt: vin ? .34 : .44, v: (fro(j + 9) - .5) * 9, midt })) };
  }
  function stegHaug(h, u, i) { // u: sekunder siden døra gikk opp
    if (!h || u < 0 || h.ferdig) return; h.m.visible = true; let alle = true;
    h.L.forEach((q, j) => { const v = (u - q.t) / q.dt; if (v < 0) { alle = false; return sett(h.m, j, 0, 0, 0, 0); } const w = min(1, v), etter = (v - 1) * q.dt; if (etter < .8) alle = false; const fx = h.vin ? h.x + q.x * 1.6 : doX(i), fy = h.vin ? 11 : 1.1, fz = h.vin ? h.z : DZ + 1; const klem_ = v >= 1 ? 1 - .42 * Math.exp(-6.5 * etter) * cos(etter * 19) : 1.12, s = q.s * (h.vin ? 1 : .35 + .65 * w), bred = v >= 1 ? 2 - klem_ : .95;
      const x = bland(fx, h.x + q.x, w), y = h.vin ? bland(fy, q.y, w * w) : bland(fy, q.y, w) + bue(w) * 1.5, z = bland(fz, h.z + q.z, w); D3.position.set(x, y, z); D3.rotation.set((1 - w) * q.v, q.ry, (1 - w) * q.v * .7); D3.scale.set(s * bred, s * q.sy * klem_, s * bred); D3.updateMatrix(); h.m.setMatrixAt(j, D3.matrix); if (v >= 1 && !q.lagt) { q.lagt = true; if (j % 6 === 0 || h.L.length < 14) k.sprut(verden(h.x + q.x, .15, h.z + q.z + .2), h.vin ? 14 : 5, { farger: ['#ffffff', '#e6efff', '#8a5c34'], fart: 2 + h.b * .9, opp: 1.6 + h.b * .5, liv: .7, tyngde: 9, str: .14 + h.b * .03, glod: 1 }); } });
    h.m.instanceMatrix.needsUpdate = true; h.m.boundingSphere = null; if (alle) h.ferdig = true;
  }

  // --- Eim og fluer over haugene ---
  const eim = flere(hent('baesj_eim', () => del(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 9 }, (_, i) => V3(sin(i * 1.5) * .13, i * .13, 0))), 30, .045, 7), '#a9c94a', [0, 0, 0], 1, [0, 0, 0], 1.15)), 14), fluer = flere(hent('baesj_flue', () => smelt([del(new T.SphereGeometry(.075, 8, 6), '#171226'), del(new T.SphereGeometry(.06, 6, 4), '#dfe8ff', [0, .07, .06], [1.2, .3, .8]), del(new T.SphereGeometry(.06, 6, 4), '#dfe8ff', [0, .07, -.06], [1.2, .3, .8])])), 14); eim.castShadow = fluer.castShadow = false; eim.visible = fluer.visible = false;

  // --- Smellet: planker, ruller og dør ---
  let vrak = null; function smell(i) {
    const d = doer[i], x = doX(i); d.hus.visible = d.lys.visible = false; vrak = { i, pl: flere(k.deler.baesj_planke, enkel ? 18 : 34, false), ru: flere(k.deler.baesj_rull, 8, false), L: [] };
    const n = vrak.pl.count, legg = (m, j, s, p, f) => vrak.L.push({ m, j, s, p, f, r: [Math.random() * 6, Math.random() * 6, Math.random() * 6], w: [(Math.random() - .5) * 16, (Math.random() - .5) * 12, (Math.random() - .5) * 16], ro: false });
    for (let j = 0; j < n; j++) { const a = fro(j) * TAU, h = fro(j + 50) * 3.4, kr = 3.5 + fro(j + 70) * 6; legg(vrak.pl, j, 1.15 + fro(j + 20) * .5, [x + cos(a) * 1.0, .3 + h, DZ + sin(a) * 1.0], [cos(a) * kr, 5.5 + fro(j + 90) * 9, sin(a) * kr * .75 + 1.5]); }
    for (let j = 0; j < 8; j++) { const a = fro(j + 11) * TAU; legg(vrak.ru, j, .62, [x, 1.4, DZ], [cos(a) * 6, 9 + fro(j + 5) * 6, sin(a) * 4 + 2]); }
    d.g.remove(d.dor); G.add(d.dor); d.dor.scale.setScalar(DS); vrak.L.push({ o: d.dor, s: DS, p: [x - .7, .2, DZ + 1.1], f: [i > 1 ? -3.5 : 3.5, 11, 5.5], r: [0, 0, 0], w: [-7, 3, 5], ro: false });
    pust(x, 1.6, DZ, enkel ? 14 : 34, { spre: 1.6, fart: 11, opp: 2.6, r: .85, liv: 1.5, hvit: true }); pust(x, 1.8, DZ, enkel ? 8 : 18, { spre: 1.4, fart: 8, opp: 3.4, r: .62, liv: 1.9 });
    k.sprut(verden(x, 1.6, DZ + .6), 130, { farger: ['#ffb02e', '#ff6a1e', '#ffe27a', '#ffffff'], fart: 11, opp: 6, liv: 1.3, tyngde: 9, str: .34, glod: 2 }); k.sprut(verden(x, 1.6, DZ + .6), 90, { farger: ['#7a4a26', '#5d371c', '#96613a'], fart: 10, opp: 7, liv: 1.7, tyngde: 13, str: .3, glod: 1 }); k.konfetti(verden(x, 2, DZ), 160);
  }
  function stegVrak(dt) {
    if (!vrak) return; for (const q of vrak.L) { if (!q.ro) { q.f[1] -= 17 * dt; for (let a = 0; a < 3; a++) { q.p[a] += q.f[a] * dt; q.r[a] += q.w[a] * dt; } const gulv = markY(q.p[0], q.p[2]) + .06 - (q.p[2] > 4 ? GULV : 0); if (q.p[1] < gulv && q.f[1] < 0) { q.p[1] = gulv; if (abs(q.f[1]) < 3.4) { q.ro = true; q.r[0] = q.m === vrak.ru ? PI / 2 : q.o ? -PI / 2 : 0; q.r[2] = 0; } else { q.f[1] *= -.34; q.f[0] *= .55; q.f[2] *= .55; q.w = q.w.map(v => v * .5); } } } if (q.o) { q.o.position.set(...q.p); q.o.rotation.set(...q.r); } else sett(q.m, q.j, ...q.p, q.s, ...q.r); } vrak.pl.instanceMatrix.needsUpdate = vrak.ru.instanceMatrix.needsUpdate = true;
  }

  // --- Gullrullen og strålene bak vinneren ---
  let gull = null, straaler = null; function premie() {
    gull = ting(k.deler.baesj_gullrull, [0, 0, 0], .9); gull.visible = false; const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.translate(256, 256); for (let j = 0; j < 16; j++) { x.rotate(TAU / 16); const g = x.createLinearGradient(0, 0, 0, -256); g.addColorStop(0, 'rgba(255,226,130,.95)'); g.addColorStop(1, 'rgba(255,200,80,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(-26, -256); x.lineTo(26, -256); x.fill(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; straaler = new T.Mesh(new T.PlaneGeometry(15, 15), new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: 0 })); straaler.visible = false; G.add(straaler);
  }

  // --- Spillerne står i snøen foran ---
  let plassert = ''; function plasser(igjen = false) {
    const L = k.liste(), n = L.length, rader = n <= 9 ? 1 : n <= 26 ? 2 : 3, per = Math.ceil(n / rader), sk = n <= 6 ? .86 : n <= 9 ? .78 : n <= 18 ? .64 : n <= 26 ? .54 : .46, nokkel = L.map(a => a.p.pid).join(); if (plassert === nokkel) return; const forst = !plassert && !igjen; plassert = nokkel;
    L.forEach((a, i) => { const r = i / per | 0, ant = min(per, n - r * per), z = PZ - r * 1.05, dx = min(1.7, HB(z) * 1.86 / max(1, per)); a.skala = sk; a.visSkilt = n <= 14; a.lx = (i % per - (ant - 1) / 2) * dx + (r % 2 ? dx / 2 : 0) * (ant === per ? 1 : 0); a.sk.mal.set(X0 + a.lx, 0, Z0 + z); a.sk.vend = PI; a.sk.fart = 9; if (forst) { a.sk.pos.copy(a.sk.mal); a.sk.fall = 0; } });
  }
  const kam = (o = {}) => { const b = max(1, 1.74 / k.aspekt), fov = Math.atan(Math.tan(KAM.fov * PI / 360) * b * (o.zoom || 1)) * 360 / PI, x = o.x || 0; k.kamera([X0 + x * .85, GULV + KAM.p[1] + (o.py || 0), Z0 + KAM.p[2] + (o.pz || 0)], [X0 + x, GULV + KAM.l[1] + (o.ly || 0), Z0 + (o.lz || 0)], fov, o.treg || 2.2); };

  // --- Når haugen blir spist opp. Alt følger SPIS i tid.js, så lyden på TV-en treffer tennene ---
  // E er den som spiser: dyret selv, eller ungen når det er moras haug. P er hvor den står ved hvert bitt, og dyp er hvor langt ned hodet må
  let E = null; const SB = SPIS.bitt, SKRA = .42, NUGAT = new T.Color('#c08a50');
  function lagSpiser(q, h) {
    const unge = f.spis === 2, vs = klem(2.45 / (q.h * q.s), .8, 1.5), M = q.kj && MAAL[q.id], st = q.s * vs * (unge ? .56 : 1), S1 = st * (q.kj ? 1.22 : 1), tarn = h.L.length < 6, dyp = tarn ? [-.06, .28, .62, 1.0] : [.25, .5, .8, 1.02], midt = tarn ? [-.14, -.24, -.04, .02] : [-.30, -.18, -.04, .06];
    const P = dyp.map((d, j) => { const r = (M ? M.nakke[0] + M.nese[0] * cos(d) + M.nese[1] * sin(d) : q.l * .46) * S1 * .93; return [h.x + midt[j] * h.b - r * cos(SKRA), h.z + .12 - r * sin(SKRA)]; });
    E = { q, h, unge, st, S1, M, dyp, P, n: 0, fly: [], b0: h.b, topp0: h.topp, munn: V3(h.x, 1, h.z), mx: (P[0][0] + h.x) / 2 + (unge ? -.35 : .05) };
    if (unge) { const hold = new T.Object3D(), m = new T.Mesh(k.deler['baesj_' + q.id], mat); hold.rotation.order = 'YZX'; m.castShadow = m.receiveShadow = true; hold.add(m); hold.visible = false; G.add(hold); E.barn = { hold, s: st }; }
    else { // kinnene og tunga sitter fast i hodet, og kjeven og halen styres herfra
      const D = KJAELE[kjaeledyr(q.id)], del1 = g => { const m = new T.Mesh(g, mat); m.matrixAutoUpdate = false; m.castShadow = true; m.visible = false; k.gruppe.add(m); return m; }; E.kinn = [1, -1].map(() => del1(hent('baesj_kinn_' + q.id, () => del(new T.SphereGeometry(1, 18, 14), D.lys))));
      E.tunge = del1(hent('baesj_tunge', () => smelt([del(new T.SphereGeometry(1, 16, 12), '#ff6f8a', [0, .20, 0], [.055, .24, .115]), del(new T.SphereGeometry(1, 10, 8), '#f0567a', [.045, .19, 0], [.014, .17, .012])]))); E.kjeve = k.gruppe.children.find(o => o.isInstancedMesh && o.geometry === k.deler[`dyr_${q.id}_kjeve`]); E.hale = k.gruppe.children.find(o => o.isInstancedMesh && o.geometry === k.deler[`dyr_${q.id}_hale`]);
    }
    // Bitene i en haug av kuler blir tatt ovenfra og fra siden dyret står på
    const nk = j => h.L[j].x / h.b * .9 - h.L[j].y / h.b * 1.7 + fro(j) * .12; E.ko = h.L.map((_, j) => j).sort((a, b) => nk(a) - nk(b)); if (tarn) { E.haug = new T.Mesh(finere(h.geo, [h.ton.r, h.ton.g, h.ton.b], 2), mat); const o = h.L[0]; E.haug.position.set(h.x + o.x, o.y, h.z + o.z); E.haug.rotation.y = o.ry; E.haug.scale.setScalar(o.s); E.haug.castShadow = E.haug.receiveShadow = true; E.haug.visible = false; G.add(E.haug); }
    // Snøvollen publikum faller ned på når doen smeller
    const n = k.liste().length, rader = n <= 8 ? 1 : n <= 18 ? 2 : 3; E.rader = rader; E.voll = ting(smelt(Array.from({ length: rader }, (_, r) => del(new T.SphereGeometry(1, 30, 12), '#ffffff', [0, 0, -r * .95], [VB, .62 + r * .62, .95]))), [doX(q.i), 0, -1.75]); E.voll.visible = false;
  }
  const VB = 4.1;
  // Deler hver trekant i fire, så tannmerkene blir runde
  function finere(geo, ton, runder) {
    const A = geo.attributes, n = A.position.count, les = a => Array.from({ length: n }, (_, i) => Array.from({ length: a.itemSize }, (_, q) => a.getComponent(i, q))), P = les(A.position), N = les(A.normal), C = les(A.color).map(c => c.map((x, q) => q < 3 ? x * ton[q] : x)); let tri = geo.index ? Array.from(geo.index.array) : P.map((_, i) => i);
    while (runder--) { const M = new Map(), ut = [], midt = (a, b) => { const nk = min(a, b) * 1e6 + max(a, b); let i = M.get(nk); if (i === undefined) { i = P.length; for (const L of [P, N, C]) L.push(L[a].map((x, q) => (x + L[b][q]) / 2)); M.set(nk, i); } return i; }; for (let i = 0; i < tri.length; i += 3) { const a = tri[i], b = tri[i + 1], c = tri[i + 2], x = midt(a, b), y = midt(b, c), z = midt(c, a); ut.push(a, x, z, x, b, y, z, y, c, x, y, z); } tri = ut; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P.flat(), 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N.flat(), 3)); g.setAttribute('color', new T.Float32BufferAttribute(C.flat(), A.color.itemSize)); g.setIndex(tri); return g;
  }
  // Ett bitt: alt som ligger inni kula, blir trykt ned til bunnen av den. Kanten er bølgete som et tannmerke, og inni er haugen lys som nugat
  function ta(m, [cx, cy, cz], r, [dx, dy, dz]) {
    const g = m.geometry, P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, v = m.rotation.y, x0 = cx * cos(v) - cz * sin(v), z0 = cx * sin(v) + cz * cos(v), ex = dx * cos(v) - dz * sin(v), ez = dx * sin(v) + dz * cos(v);
    for (let i = 0; i < P.count; i++) { const x = P.getX(i) - x0, y = P.getY(i) - cy, z = P.getZ(i) - z0, R = r * (1 + .08 * cos(Math.atan2(z, x) * 8)), l = x * x + y * y + z * z; if (l >= R * R) continue; const a = x * ex + y * dy + z * ez, q = -a + Math.sqrt(a * a + R * R - l), px = x + q * ex, py = y + q * dy, pz = z + q * ez, lys = .82 + .34 * fro(i); P.setXYZ(i, x0 + px, max(.015, cy + py), z0 + pz); N.setXYZ(i, -px / R, -py / R, -pz / R); C.setX(i, NUGAT.r * lys); C.setY(i, NUGAT.g * lys); C.setZ(i, NUGAT.b * lys); }
    P.needsUpdate = N.needsUpdate = C.needsUpdate = true;
  }
  const TAK = [[[-.10, .84, .10], .36, [.34, -.94, 0]], [[-.34, .60, .16], .38, [.60, -.78, -.17]], [[.16, .50, .12], .40, [.10, -.99, -.10]]];
  // Hva hodet gjør u sekunder etter smellet: snuser, gaper, hogger til, tygger med øynene igjen, slikker seg rundt munnen og raper
  function hodet(u, tid) {
    const j0 = SB.findIndex(t => u < t + .8), j = j0 < 0 ? 3 : j0, Tj = SB[j], for_ = u < Tj, tau = for_ ? (j ? u - SB[j - 1] : -1) : u - Tj, sl = j === 3 && !for_ ? .22 : 0;
    const opp = glatt(Tj - .50, Tj - .16, u), ned = glatt(Tj - .16, Tj - .01, u), igjen = glatt(Tj + .16, Tj + .42, u), vind = opp * (1 - ned), bit = ned * (1 - igjen), tygg = tau < 0 ? 0 : glatt(.26, .44, tau) * (1 - glatt(.78 + sl, .92 + sl, tau)), kinn = tau < 0 ? 0 : glatt(.02, .16, tau) * (1 - glatt(.72 + sl, 1 + sl, tau));
    const snus = glatt(SPIS.snus, SPIS.snus + .2, u) * (1 - glatt(SPIS.snus + .78, SPIS.snus + .95, u)), slikk = klem((u - SPIS.slikk) / 1.0), rap = u > SPIS.rap ? bue((u - SPIS.rap) / .8) : 0, mett = glatt(SB[3] + .30, SB[3] + .85, u), g = glatt(Tj - .62, Tj - .12, u);
    return { j, g, vind, bit, tygg, kinn: kinn * (1 + .13 * sin(tid * 19)), snus, slikk: slikk > 0 && slikk < 1 ? slikk : -1, rap, mett, nikk: .34 * vind - E.dyp[j] * bit + tygg * (.10 + .06 * sin(tid * 19)) - snus * (.26 + .09 * sin(tid * 23)) + .42 * rap, vri: -.72 * tygg * (1 - mett) + .15 * bit * sin(tid * 46) + snus * .3 * sin(tid * 5), gap: max(.82 * opp * (1 - glatt(Tj - .04, Tj + .03, u)), tygg * .24 * (.5 + .5 * sin(tid * 19)), .9 * rap, slikk > 0 && slikk < 1 ? .16 : 0), lukk: tygg > .3 || bit > .7 || (slikk > 0 && slikk < 1) };
  }
  function stegSpiser(dt, tid, u) {
    const { q, h, P, dyp } = E, H1 = E.v = hodet(u, tid), kom = glatt(1.55, 2.15, u), a = P[max(0, H1.j - 1)], b = P[H1.j], g = H1.j ? H1.g : 1, til = glatt(SPIS.rap + .72, SPIS.rap + 1.1, u), x = bland(bland(a[0], b[0], g) - (H1.j ? 0 : .30 * (1 - H1.g)), h.x - (E.unge ? 1.65 : 1.85), til), z = bland(a[1], b[1], g), hopp = bue(g < 1 && H1.j ? g : 0) * .16 + bue(til) * .7, S1 = E.S1, r = sin(tid * 5.2) * dr, vend = bland(-SKRA, FRAM + .30, H1.mett), fram = (.16 * H1.bit - .20 * H1.vind) * S1, sq = H1.tygg * .035 * sin(tid * 19) + .10 * H1.rap;
    if (E.unge) { // mora står bak og ser stolt på, og ungen hopper fram fra gjemmestedet
      const mx = P[0][0] - .75, lx = q.hold.position.x, lz = q.hold.position.z; pose(q, bland(lx, mx, kom), q.hold.position.y * (1 - kom) + abs(r) * .05 * kom, bland(lz, -.45, kom), FRAM + .42 + sin(tid * 1.3) * .08, E.st / .56 / q.s, { nikk: .05 * sin(tid * 3) }); const c = glatt(1.35, 2.0, u); if (c > 0) pose(E.barn, bland(mx + .2, x + fram, c), bue(c) * 1.1 + hopp + (H1.mett > .9 ? abs(r) * .16 : 0), bland(-.6, z, c), bland(-2.4, vend, c), .3 + .7 * c, { nikk: H1.nikk * .62, rull: H1.bit * .06 * sin(tid * 46) + (H1.mett > .9 ? r * .06 : 0), sy: 1 - sq, sx: 1 + sq });
      E.munn.set(q.l * .47, q.h * .40, 0).applyMatrix4((E.barn.hold.updateMatrix(), E.barn.hold.matrix));
    } else {
      const o = q.hold.position, y0 = o.y; pose(q, bland(o.x, x + fram * cos(SKRA), kom), y0 * (1 - kom) + hopp + (u > SPIS.rap + .9 ? abs(r) * .13 : 0), bland(o.z, z + fram * sin(SKRA), kom), bland(q.hold.rotation.y, vend, kom), E.st / q.s, { nikk: (.10 * H1.vind - .13 * H1.bit * max(0, dyp[H1.j])) , rull: u > SPIS.rap + .9 ? r * .05 : 0, sy: 1 - sq, sx: 1 + sq });
      const K1 = q.kj; K1.modus = u > SPIS.rap + .9 ? 'glad' : 'staa'; K1.nikk = H1.nikk * kom; K1.vri = H1.vri * kom; if (H1.lukk) K1.blunk = tid + .07;
    }
    // Bittene: et søkk i haugen, smuler til alle kanter, og alle rundt skvetter
    while (E.n < 4 && u >= SB[E.n]) {
      const j = E.n++, m = E.munn; k.rist(.34); k.slag(.25); k.sprut(verden(m.x, m.y, m.z + .2), enkel ? 18 : 40, { farger: ['#8a5428', '#c08a50', '#5d371c'], fart: 4, opp: 3.4, liv: 1, tyngde: 12, str: .24, glod: 1 }); E.dask = tid;
      if (E.haug && j < 3) ta(E.haug, ...TAK[j]); else if (!E.haug || j === 3) { const n = E.ko.length, l = E.haug ? E.ko.filter(i => i) : E.ko.slice(Math.round(n * (1 - REST[j])), Math.round(n * (1 - REST[j + 1]))); l.forEach((i, y) => E.fly.push({ i, t: u + y * .18 / l.length })); }
      h.b = E.b0 * Math.sqrt(REST[E.n]); h.topp = E.topp0 * Math.sqrt(REST[E.n]); if (E.n === 4) { h.spist = true; E.borte = u; }
      for (const p of dyr) if (p !== q && p.kj) p.kj.gjor('sjokk'); redsel(j);
    }
    if (h.ferdig) { const d = tid - (E.dask ?? -9), v = 1 - .20 * Math.exp(-6 * d) * cos(d * 20); if (E.haug) { if (!E.haug.visible && !E.borte) { E.haug.visible = true; sett(h.m, 0, 0, 0, 0, 0); h.m.instanceMatrix.needsUpdate = true; } const o = h.L[0], w = E.borte ? klem((u - E.borte) / .24) : 0, s1 = o.s * (1 - w) * [1, .98, .95, .9, .9][E.n]; E.haug.scale.set(s1 * (2 - v), s1 * v, s1 * (2 - v)); E.haug.position.set(bland(h.x + o.x, E.munn.x, w * w), bland(o.y, E.munn.y, w), bland(h.z + o.z, E.munn.z, w * w)); if (w >= 1) E.haug.visible = false; } else h.m.scale.y = v; }
    if (E.fly.length) { for (const p of E.fly) { const w = klem((u - p.t) / .22), o = h.L[p.i]; sett(h.m, p.i, bland(h.x + o.x, E.munn.x, w * w), bland(o.y, E.munn.y, w) + bue(w) * .2, bland(h.z + o.z, E.munn.z, w * w), w >= 1 ? 0 : o.s * (1 - .55 * w), w * 5, o.ry, 0); p.ferdig = w >= 1; } E.fly = E.fly.filter(p => !p.ferdig); h.m.instanceMatrix.needsUpdate = true; }
    if (H1.tygg > .4 && Math.random() < dt * 16) k.sprut(verden(E.munn.x, E.munn.y - .05, E.munn.z + .15), 3, { farger: ['#8a5428', '#c08a50'], fart: 1.5, opp: 1, liv: .7, tyngde: 11, str: .16, glod: 1 });
    if (H1.rap > .15 && u < SPIS.rap + .5 && Math.random() < dt * 34) pust(E.munn.x + .15, E.munn.y - .1, E.munn.z + .2, 1, { vz: 1.1, vx: 3.0, opp: .5, fart: .8, r: .25, liv: 1.3, spre: .12 }); if (u > SPIS.rap && !E.rapte) { E.rapte = true; k.rist(.5); redsel(4); }
  }
  // Etter at flokken er regnet ut: kjeven, halen, kinnene og tunga følger hodet
  const MA = new T.Matrix4(), MB = new T.Matrix4(), EU = new T.Euler();
  function stegMunn(tid) {
    if (!E?.v || E.unge) return; const { q, M, v } = E, N = q.kj.N, fest = (m, i, B, x, y, rx, ry, rz) => { if (!m || !m.count) return; MA.copy(B).multiply(MB.makeRotationFromEuler(EU.set(rx, ry, rz, 'YZX')).setPosition(x, y, 0)).toArray(m.instanceMatrix.array, i * 16); };
    const u = k.faseTid - SPENN; if (u > 1.6 && u < SPIS.rap + .9) { fest(E.kjeve, 0, N, M.kjeve[0], M.kjeve[1], 0, 0, -v.gap); fest(E.hale, 0, q.kj.K, M.hale[0], M.hale[1], 0, sin(tid * 17) * .85, -.45); }
    E.kinn.forEach((m, i) => { m.visible = v.kinn > .03; const s = v.kinn; m.matrix.copy(N).multiply(MB.makeScale(.13 + .10 * s, .11 + .10 * s, .06 + .13 * s).setPosition(M.nese[0] * .60, M.nese[1] * .50, (i ? -1 : 1) * .235)); m.matrixWorldNeedsUpdate = true; });
    E.tunge.visible = v.slikk >= 0; if (v.slikk >= 0) { const s = bue(v.slikk) ** .45, a = bland(2.1, -2.1, glatt(.08, .92, v.slikk)) ; E.tunge.matrix.copy(N).multiply(MB.makeRotationFromEuler(EU.set(a, 0, -.12, 'XYZ')).setPosition(M.nese[0] * .97, M.nese[1] - .13, 0)).multiply(MA.makeScale(M.nese[0] / .83, s * M.nese[0] / .83, M.nese[0] / .83)); E.tunge.matrixWorldNeedsUpdate = true; }
    G.worldToLocal(q.kj.punkt('nese', E.munn)); E.munn.y -= .10 * E.S1;
  }
  // Publikum: kastes opp av smellet, lander på snøvollen bak haugen og må se på
  function bakHaugen() {
    const L = k.liste(), n = L.length, per = Math.ceil(n / E.rader), sk = n <= 8 ? .84 : n <= 18 ? .66 : .52, x0 = doX(E.q.i); E.voll.visible = true;
    L.forEach((a, i) => { const r = i / per | 0, ant = min(per, n - r * per), dx = min(1.12, 6.6 / per), x = (i % per - (ant - 1) / 2) * dx + (r % 2 ? dx / 2 : 0); a.skala = sk; a.sk.mal.set(X0 + x0 + x, GULV + (.62 + r * .62) * Math.sqrt(max(.1, 1 - (x / VB) ** 2)) - .05, Z0 - 1.6 - r * .95); a.sk.pos.copy(a.sk.mal); a.sk.fall = 7 + fro(i) * 3; a.sk.vend = klem(-x * .08, -.4, .4); a.sk.modus = 'skrem'; a.bak = a.sk.mal.z; });
  }
  function redsel(j) { k.liste().forEach((a, i) => { a.sk.modus = j === 4 || (i + j) % 3 === 0 ? 'dukk' : 'skrem'; a.sk.hoppOpp(2.4 + fro(i + j * 9) * 2.6); a.sk.mal.z = a.bak - .10 * (j + 1); }); }

  function naerKam(e) { if (!E.naer) { E.naer = true; k.fokus(verden(E.mx, 1.1, .9), { bredde: 3.6 }); } const b = max(1, 1.74 / k.aspekt), d = 11.4 - 1.0 * glatt(1.7, 8, e); k.kamera([X0 + E.mx - .5, GULV + 2.1, Z0 + 1 + d], [X0 + E.mx, GULV + 1.80, Z0 + .8], Math.atan(Math.tan(KAM.fov * PI / 360) * b) * 360 / PI, 2.6); }

  // Er dyrene mange, står antallet på et treskilt over doen til dørene smeller igjen
  const flokk = lek.type === 'flokk' ? lek.valg.map((v, i) => { const s = lagSkilt(false); s.skriv('× ' + v.split(' ')[0]); return s; }) : [];
  const stegFlokk = (t, tid) => flokk.forEach((s, i) => { const inn = f ? 1 - glatt(0, .35, t) : sprett(klem((t - .7 - i * .24) / .45)); s.g.visible = inn > .01; s.g.scale.setScalar(max(.01, inn)); s.g.position.set(skiltX(i), skiltY + sin(tid * 1.6 + i) * .02 + (1 - inn) * .8, DZ + 1.62 * DS); s.g.rotation.set(-.05, 0, sin(tid * 1.6 + i) * .015); });

  // --- Dyrenes historie ---
  let H = null, skilt = [], landet = [], prutt = 0, sist = '', f = null, smalt = false, skjult = false;
  const VEND = FRAM + .34, apner = i => { const n = f.rekke.indexOf(i); return n ? APNE[3 - n] : SPENN; };
  function trippe(q, t, tid, styrke) { // på tå hev foran doen
    const i = q.i, a = styrke, r = sin(tid * (5.5 + 4.5 * a) + i * 1.9), holder = bue(((tid * .31 + i * .37) % 1) * 3.2) * (((tid * .31 + i * .37) % 1) < .3125 ? 1 : 0), ser = bue(((tid * .19 + i * .29) % 1) * 4) * (((tid * .19 + i * .29) % 1) < .25 ? 1 : 0);
    return [dyrX(i) + r * .05 * a, abs(r) * .20 * a * dr * (1 - holder), AZ, VEND - ser * 1.0 + sin(tid * 41) * .05 * holder * dr, 1, { rull: r * .11 * a * dr + sin(tid * 53 + i) * .03 * holder * dr, nikk: -.05 * holder, sx: 1 + .10 * holder + .02 * r, sy: 1 - .13 * holder - .02 * r }];
  }
  function spor(dt, tid, t) {
    for (const q of dyr) { const t0 = .15 + q.i * .24, u = (t - t0) / .5; if (u < 0) { pose(q, dyrX(q.i), 0, AZ, VEND, 0); continue; } if (u < 1) { pose(q, dyrX(q.i), 9 * (1 - u * u), AZ, VEND + (1 - u) * 3, 1, { sy: 1.12, sx: .94 }); continue; }
      if (!landet[q.i]) { landet[q.i] = true; const v = q.h * q.s; k.sprut(verden(dyrX(q.i), .1, AZ + .6), 14 + v * 14 | 0, { farger: ['#ffffff', '#dfeaff'], fart: 2 + v * 1.2, opp: 2, liv: .9, tyngde: 9, str: .22, glod: 1 }); k.rist(.06 + v * .09); q.land = tid; }
      const e = tid - q.land, l = .30 * Math.exp(-6 * e) * cos(e * 17), P = trippe(q, t, tid, (.35 + .65 * klem(t / 17)) * klem(e * 1.6)); P[5].sy *= 1 - l; P[5].sx *= 1 + l * .6; if (q.pip && tid - q.pip < .9) { const v = (tid - q.pip) / .9; P[1] += bue(v * 1.5) * .8; P[3] += sin(tid * 22) * .22 * (1 - v); } pose(q, ...P); }
    // Noen klarer ikke å holde seg
    const n = PRUTT.filter(x => t * 1000 >= x).length; if (n > prutt) { prutt = n; const q = dyr[(n * 7 + S.q * 3 + S.runde) % 4]; q.pip = tid; pust(dyrX(q.i) + .5, .75, AZ - .7, 9, { vx: 1.4, fart: 1.2, r: .3, liv: 1.6 }); }
  }
  function avslor(dt, tid, t) {
    const vinner = f.rekke[0], SLUTT = E ? SPIS.slutt : 5, naer = t > SPENN && t < SPENN + SLUTT, us = t - SPENN, ekkelt = E ? SB.reduce((a, b) => a + bue((us - b) / .6), us > SPIS.rap ? bue((us - SPIS.rap) / .6) : 0) : 0; for (const q of dyr) {
      const i = q.i, d = doer[i], T0 = apner(i), v = t - T0, vin = i === vinner, x0 = dyrX(i), dx = doX(i), h = H[i];
      // Døra: opp når dyret stormer inn, igjen med et smell, og opp på nytt når det er dyrets tur
      if (!(vin && v >= 0)) { d.apen = v >= 0 ? 1 - Math.exp(-7 * v) * cos(v * 14) : max(0, glatt(0, .22, t) - glatt(.70, .92, t)); d.dor.rotation.y = -1.95 * d.apen; }
      if (t > .92 && !d.smalt) { d.smalt = true; d.klem = 1; k.rist(.22); k.sprut(verden(dx, 2.9, DZ + 1.3), 12, { farger: ['#ffffff', '#e6efff'], fart: 2, opp: 1.2, liv: .9, tyngde: 9, str: .2, glod: 1 }); }
      // Doen rister og svulmer mens noen presser
      const trykk = t < INNE || v >= 0 ? 0 : vin ? .30 + 1.3 * glatt(APNE[2], SPENN, t) : .30 + .8 * glatt(T0 - 1.1, T0, t), svulm = vin && v < 0 ? glatt(APNE[2] + .2, SPENN, t) : 0; d.klem = max(0, (d.klem || 0) - dt * 4); if (v >= 0 && !d.apnet) { d.apnet = true; d.klem = 1; if (!vin) { pust(dx, 1.3, DZ + 1.5, enkel ? 5 : 10, { vz: 3.4, fart: 2.4, r: .28, liv: 1.1, opp: .9 }); k.rist(mest ? .25 + h.b * .12 : .15); } }
      const pr = trykk * dr, puls = svulm * (.5 + .5 * sin(tid * 13)) * .05; d.g.rotation.z = sin(tid * 37 + i * 2) * .034 * pr; d.g.rotation.x = sin(tid * 29 + i) * .018 * pr; d.g.position.y = abs(sin(tid * 21 + i)) * .05 * pr; d.g.scale.set(DS * (1 + svulm * .17 + puls + d.klem * .05), DS * (1 + svulm * .07 + puls - d.klem * .07), DS * (1 + svulm * .15 + puls)); d.lys.visible = t > .8 && v < 0;
      if (trykk > .25 && Math.random() < dt * (2 + 9 * trykk)) pust(dx + (Math.random() - .5) * 1.3, 1.2 + Math.random() * 2, DZ + 1.2, 1, { r: .15 + .16 * trykk, liv: 1.1, opp: 1.1, fart: 1.6, vz: .7 });
      if (trykk > .8 && Math.random() < dt * 16) k.sprut(verden(dx + (Math.random() - .5) * 2.4, 3.1, DZ + .9), 2, { farger: ['#ffffff', '#e6efff'], fart: 1.4, opp: .8, liv: .9, tyngde: 9, str: .16, glod: 1 });
      // Dyret: inn, borte, og ut igjen
      if (t < .86) { const u = glatt(.04 + i * .03, .78, t); pose(q, bland(x0, dx, u), bue(u) * 1.0, bland(AZ, DZ + .2, u), bland(VEND, PI / 2, min(1, u * 2)), 1 - .52 * u, { nikk: .2 * bue(u), sy: 1 + .12 * bue(u * 2 % 1) }); if (u > .93) pose(q, dx, 0, DZ, 0, 0); }
      else if (v < 0) pose(q, dx, 0, DZ, 0, 0);
      else if (!vin) { const u = glatt(.22, .72, v), e = max(0, v - .72), hopp = t > SPENN ? bue((t - SPENN) / .5) * .7 : 0, mot = t > SPENN + .3 ? klem((t - SPENN - .3) * 2) * (vinner > i ? .55 : -.75) : 0, l = .25 * Math.exp(-6 * e) * cos(e * 17) * (e > 0 ? 1 : 0); if (v < .14) { pose(q, dx, 0, DZ, 0, 0); continue; }
        const glad = mest || f.glad, flau = glad ? 0 : 1, nei = flau * sin(tid * 7 + i) * .38 * (1 - glatt(2.2, 2.8, e)); pose(q, bland(dx, x0 - .1, u) + (i === vinner + 1 ? .95 : 0) * glatt(SPENN, SPENN + .45, t), bue(u) * 1.1 + hopp + ekkelt * .5 + (glad ? abs(sin(tid * 4 + i)) * .07 * (1 - klem(t - SPENN)) : 0), bland(DZ + .6, mest ? .25 : AZ, u), VEND + mot + nei + (1 - u) * 2.6, .5 + .5 * u, { rull: glad ? sin(tid * 4 + i) * .035 : 0, nikk: flau * -.07 + ekkelt * .16, sy: (1 - l) * (1 - .06 * flau), sx: 1 + l * .6 }); if (q.kj) q.kj.modus = glad ? 'glad' : 'trist'; if (q.fig) q.fig.modus = glad ? 'dans' : 'trist'; }
      else { const u = klem((v - .12) / (LAND + .45)), e = v - LAND - .57, vs = klem(2.45 / (q.h * q.s), .8, 1.5), vx = h.x - h.b * .47 - (q.b * .9 + q.l * .25) * q.s * vs * .42; if (v < .12) { pose(q, dx, 0, DZ, 0, 0); continue; } const l = e > 0 ? .28 * Math.exp(-5.5 * e) * cos(e * 16) : 0, r = sin(tid * 5.2); pose(q, bland(dx, vx, u), 1.5 * (1 - u) + bue(u) * 6 + (e > .4 ? abs(r) * .13 * dr : 0), bland(DZ, .95, u), FRAM + .30 + (1 - u) * 9 + (e > 0 ? sin(tid * 1.3) * .22 : 0), vs, { rull: e > .4 ? r * .05 * dr : 0, sy: 1 - l, sx: 1 + l * .6 }); if (q.kj) q.kj.modus = 'glad'; if (q.fig) q.fig.modus = 'jubel'; if (E && us > 1.35) stegSpiser(dt, tid, us);
        if (e > 0 && !q.landet) { q.landet = true; k.rist(.4); if (!E) k.konfetti(verden(h.x - 1, 3.5, h.z + 1), 200); k.fest(1); } const eg = E && !E.unge ? us - SPIS.rap - .75 : e; if (gull && eg > .25) { q.hold.updateMatrix(); P0.copy(q.topp).applyMatrix4(q.hold.matrix); if (q.kj) { G.worldToLocal(q.kj.punkt('topp', P0)); } const w = klem((eg - .25) / .5); gull.visible = true; gull.position.set(P0.x, P0.y + (1 - w * w) * 5 + .02, P0.z); gull.rotation.set(.62, 0, sin(tid * 5.2) * .10); gull.rotateY(tid * 1.1); gull.scale.setScalar(.78 * (w >= 1 ? 1 : 1.1)); if (w >= 1 && !q.gull) { q.gull = true; k.sprut(verden(P0.x, P0.y + .5, P0.z + .4), 50, { farger: ['#ffd257', '#fff3c4'], fart: 5, opp: 3, liv: 1.1, tyngde: 6, str: .2, glod: 2 }); } } }
      if (mest || vin) stegHaug(h, v, i);
      if (vin && v > LAND && !d.landet) { d.landet = true; k.rist(1.1); k.slag(1); pust(h.x, .2, h.z + .4, enkel ? 8 : 18, { spre: h.b * 1.1, fart: 10, opp: .5, r: .36, liv: .9, hvit: true }); k.sprut(verden(h.x, .3, h.z + 1), 90, { farger: ['#ffffff', '#dfeaff', '#8a5c34'], fart: 8, opp: 4, liv: 1.2, tyngde: 10, str: .32, glod: 1.05 }); }
      // Skiltet
      const s = skilt[i], w = v - (vin ? E ? SPIS.rap + .95 : LAND + .15 : .3); const ute = t - SPENN - SLUTT - .12 * f.rekke.indexOf(i); if (!vin && naer) s.g.visible = false; else if (w > 0) { const e = sprett(klem((vin || t < SPENN ? w : ute) / .4)); s.g.visible = true; s.g.scale.setScalar(max(.01, e)); if (vin) { if (E) s.g.position.set(h.x + 1.12, 1.42 + (1 - e) * 1.5, h.z - .1); else s.g.position.set(h.x + .42, min(2.8, h.topp + .38) + (1 - e) * 1.5, h.z + h.b * .16 + .25); s.g.rotation.set(-.06, 0, sin(tid * 1.7) * .02); } else { s.g.position.set(skiltX(i, .85), skiltY + sin(tid * 1.6 + i) * .02, DZ + 1.62 * DS); s.g.rotation.set(-.05, 0, (1 - e) * .5 + sin(tid * 1.6 + i) * .015); } s.skriv(mest ? telling(f.vis[i], w / (vin ? TELL * 1.5 : TELL)) : vin ? f.vis[i] : f.nei); }
    }
    if (t >= SPENN && !smalt) { smalt = true; smell(vinner); k.rist(1.6); }
    stegVrak(dt);
    // Eimen og fluene: litt over de små haugene, mye over den største
    let e = 0, fl = 0; for (const h of H) { if (!h?.ferdig || h.spist) continue; const n = h.vin ? 5 : h.b > 1.4 ? 3 : 2, st = .5 + h.b * .28; for (let j = 0; j < n && e < 14; j++) { const u = (tid * .32 + j / n + h.x) % 1; sett(eim, e++, h.x + (h.vin ? (j % 2 ? 1 : -1) * h.b * (.26 + .09 * j) : (j - (n - 1) / 2) * h.b * .2), h.vin ? .5 + u * 1.0 : h.topp * .8 + u * .7 * st, h.z + h.b * (h.vin ? .30 : .15), (h.vin ? .85 : st) * bue(u), 0, j, 0); } for (let j = 0; j < (h.vin ? 6 : 2) && fl < 14; j++) { const a = tid * (2.1 + j * .4) + j * 2.2, r = h.b * .5 + .25; sett(fluer, fl++, h.x + cos(a) * r, h.topp * .75 + .3 + sin(tid * 3.7 + j * 2) * .25, h.z + sin(a) * r * .7, 1, 0, -a, 0); } }
    eim.count = max(1, e); fluer.count = max(1, fl); eim.visible = e > 0; fluer.visible = fl > 0; eim.instanceMatrix.needsUpdate = fluer.instanceMatrix.needsUpdate = true;
    if (straaler && t > SPENN + LAND) { const h = H[vinner], a = glatt(0, .8, t - SPENN - LAND); straaler.visible = true; straaler.position.set(E ? E.mx : h.x, (E ? E.topp0 * .7 : h.topp) + 1.0, E ? -4.2 : -3.0); straaler.rotation.z = tid * .22 * dr; straaler.material.opacity = a * .62; if (!h.spist && Math.random() < dt * 3.5) pust(h.x + (Math.random() - .5) * h.b * .8, h.topp * .7, h.z + .2, 1, { hvit: true, r: .13, liv: 1.5, opp: 1.5, fart: .4 }); }
    if (naer !== skjult) { skjult = naer; if (naer) for (let i = 0; i < 4; i++) k.lyskaster(i, null); else { if (E) { plassert = ''; plasser(true); skarpt(); } for (const a of k.liste()) { a.sk.mal.y = -.42; a.sk.vend = 0; if (E) a.sk.modus = a.etter; if (a.etter === 'jubel') a.sk.hoppOpp(6); } } const mange = k.liste().length > 14; for (const a of k.liste()) a.visSkilt = !naer && !mange; }
    // Kameraet: følger dørene litt, kryper inn mot den siste, og løfter blikket til haugen
    const na = APNE.findLastIndex(a => t >= a - .25); if (t < SPENN) { if (t < APNE[2] + .9) kam({ x: na < 0 ? 0 : haugX(f.rekke[3 - na]) * .10, pz: -.4, treg: 2 }); else { const u = glatt(APNE[2] + .9, SPENN, t); kam({ x: doX(vinner) * .5 * u, pz: -.4 - 3.2 * u, ly: .35 * u, treg: 3 }); } } else { const h = H[vinner], e = t - SPENN; if (e < LAND) kam({ x: h.x * .6, pz: -1.2, ly: .8, treg: 5 }); else if (E && e < SLUTT) { if (e > 1.7) naerKam(e); else kam({ x: E.mx, pz: -3.7, py: -1.4, ly: .6, treg: 3.2 }); } else if (e < 5) kam({ x: h.x - 1.05, pz: -3.7 - .1 * e, py: -1, ly: .78, treg: 3.2 }); else kam({ x: gx(vinner) * .9, pz: 2, ly: .86, treg: 1.7 }); }
    const st = t < APNE[2] + 1.0 ? 'vanlig' : t < SPENN ? 'spenn' : 'fest'; if (st !== sist) { sist = st; k.stemning(st); if (st === 'spenn') { k.lyskaster(0, verden(doX(vinner), .2, DZ + 1.2), { farge: '#ffd98a', bredde: 1.7, styrke: .6 }); k.lyskaster(1, verden(doX(vinner), .2, DZ + 1.2), { farge: '#ff9a7a', bredde: 1.7, styrke: .6 }); } }
  }

  const skarpt = () => k.fokus(verden(0, 1.2, .3), { bredde: 4.4 });
  return {
    lys: { himmel: .20, mane: 1.15, front: .40, varm: 140, kant: 2.4 },
    spor(S1, skifte) { plasser(); kam(); skarpt(); if (skifte) { for (const a of k.liste()) a.sk.modus = 'ro'; } },
    ramme() { plasser(); },
    fasit(S1) {
      if (f) return; f = S1.fasit; plasser(); const stt = storrelser(f.haug.map(h => h[2]), f.spis ? 2.7 : 3.5); H = f.haug.map((h, i) => mest || i === f.rett ? lagHaug(i, h, stt[i], i === f.rekke[0]) : null); skilt = f.haug.map((_, i) => lagSkilt(i === f.rekke[0])); if (f.spis) lagSpiser(dyr[f.rett], H[f.rett]); premie(); kam(); skarpt(); for (let i = 0; i < 4; i++) k.lyskaster(i, null); for (const a of k.liste()) { a.sk.modus = 'ro'; a.etter = f.stemmer[f.rett].includes(a.p.pid) ? 'jubel' : 'trist'; }
    },
    avslor() { k.stemning('fest'); k.blink('#fff2d0', .9); },
    steg(dt, tid) {
      const t = k.faseTid; stegFlokk(t, tid); if (f) avslor(dt, tid, t); else spor(dt, tid, t);
      for (const q of dyr) if (q.fig) { if (!f) q.fig.modus = 'ro'; q.fig.steg(tid, dt); } if (harKjae) { G.updateMatrixWorld(true); F.steg(dt, tid); stegMunn(tid); } stegDotter(dt);
      const J = f && t > SPENN && t < SPENN + .5; if (J && E) { if (!E.voll.visible) bakHaugen(); } else for (const a of k.liste()) if (J && !a.skvatt) { a.skvatt = true; a.sk.hoppOpp(5); }
    },
    rydd() { F.rydd(); for (const m of kast) m.dispose(); hviler.forEach((o, i) => { o.visible = /Reflector/.test(o.type) || o.isReflector ? k.kvalitet === 0 : foer[i]; }); for (const a of k.liste()) a.skvatt = false; },
  };
};
