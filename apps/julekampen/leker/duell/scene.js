// Snøballduellen i 3D: små slottsbaner i tre og snø på en lysning i skogen, med snømenn som publikum.
// Serveren sier hva som skjer og når ballen treffer. Alt annet her er skuespill, regnet ut fra tiden siden valgene ble låst.
import { dekod, vises, rutenett, tegning } from './regi.js';
import { LAD, KAST, DUKK, TID, STORM, bytt } from './regler.js';
const X0 = 60, Z0 = 252, HX = 2.55, STR = 1.42; // midten av lysningen, hvor langt fra midten av banen figurene står, og hvor store de er
const SNO = ['#ffffff', '#dbe8ff'], GULL = ['#ffc928', '#fff2c0', '#ffae00'], TAU = Math.PI * 2;

export default (k, S) => {
  const { T, V3, klem, mot, deler: D, mat, sprett, del, smelt } = k, gr = k.gruppe, O = new T.Object3D(), glatt = u => { u = klem(u); return u * u * (3 - 2 * u); }, bue = u => Math.sin(klem(u) * Math.PI);
  const N = Math.max(1, Math.ceil(S.spillere.length / 2)), G = rutenett(N), s = G.s, FZ = G.bz + 7.5, lett = N > 6 ? 6 / N : 1; // FZ: der pallen står. lett: færre gnister per bane når det er mange
  const W = (b, x, y, z, ut = V3(0, 0, 0)) => ut.set(X0 + b.x + x * s, b.y + y * s, Z0 + b.z + z * s);
  let m = null, mT = 0, r = -1, kam = gr.parent?.children.find(o => o.isPerspectiveCamera), slutt = false, F = null, publ = 0, grontT = -9, stormen = 0, naa = '', fok = null, aspekt = 0;

  // ------------------------------ lysningen: snø, skog, hytter, det store treet, lyslenker og publikum ------------------------------
  let fro = 24; const rnd = () => (fro = fro * 16807 % 2147483647) / 2147483647, XB = G.bx + 1.6, ZB = -G.bz - 1.6, ZF = G.bz + 18;
  const ZA = (G.rad - 2) / 2 * G.dz, ZR = (G.rad - 1) * G.dz, trapp = z => ZR ? G.topp * klem((ZA - z) / ZR) : 0, under = (x, z) => ZR && Math.abs(x) < G.kol * G.dx / 2 - .4 && z < ZA && z > ZA - ZR ? .35 : 0;
  const h = (x, z) => { const lx = Math.abs(x - X0), lz = z - Z0, ut = Math.max(glatt((lx - XB - 5) / 20), glatt((ZB - 5 - lz) / 13), glatt((lz - ZF) / 16)), t = glatt((z - 158) / 14); return ((Math.sin(x * .13) * Math.cos(z * .11) * 1.3 + 1.9 + glatt((lx - XB - 9) / 40) * 9 + Math.sin(x * .31 + z * .2) * .3) * ut + Math.sin(x * .9) * Math.sin(z * .7) * .05 + trapp(lz) - under(lx, lz)) * t + k.hoyde(x, z) * (1 - t) * (1 - t) - .06; };
  const bakke = new T.MeshStandardMaterial({ color: '#7088cc', roughness: .92, emissive: '#101c50', emissiveIntensity: .35 });
  { const g = new T.PlaneGeometry(250, 170, 150, 110).rotateX(-Math.PI / 2).translate(X0, 0, 243), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, h(p.getX(i), p.getZ(i))); g.computeVertexNormals();
    const b = new T.Mesh(g, bakke); b.receiveShadow = true; gr.add(b); }
  const nett = (g, x, z, ry = 0, st = 1) => { const o = new T.Mesh(g, mat); o.position.set(X0 + x, h(X0 + x, Z0 + z) - .06, Z0 + z); o.rotation.y = ry; o.scale.setScalar(st); o.castShadow = o.receiveShadow = true; gr.add(o); return o; };
  const inst = (g, n, skygge = true, m2 = mat) => { const I = new T.InstancedMesh(g, m2, Math.max(1, n)); I.castShadow = skygge; I.receiveShadow = true; I.frustumCulled = false; gr.add(I); return I; };
  const sett = (I, i, x, y, z, ry = 0, sx = 1, sy = sx, sz = sx, rx = 0, rz = 0) => { O.position.set(x, y, z); O.rotation.set(rx, ry, rz); O.scale.set(sx, sy, sz); O.updateMatrix(); I.setMatrixAt(i, O.matrix); I.instanceMatrix.needsUpdate = true; };
  { const tr = []; for (let i = 0; i < 700 && tr.length < 90; i++) { const x = (rnd() * 2 - 1) * (XB + 52), z = ZF + 10 - rnd() * (ZF - ZB + 60); if ((Math.abs(x) < XB + 6.5 && z > ZB - 5.5) || (Math.abs(x) < 11 && z > ZB - 28) || tr.some(q => Math.hypot(q[0] - x, q[1] - z) < 3.3)) continue; tr.push([x, z, .8 + rnd() * .8]); }
    const I = inst(D.gran1, tr.length, false); tr.forEach(([x, z, q], i) => sett(I, i, X0 + x, h(X0 + x, Z0 + z) - .1, Z0 + z, i, q)); }
  [[-XB - 1.5, ZB - 9, .55], [XB + 1.5, ZB - 9.5, -.5], [-XB - 9.5, -1.5, 1.1], [XB + 9.5, -2.5, -1.15]].forEach(([x, z, ry], i) => nett(D['hytte' + i % 3], x, z, ry, 1.1));
  const STRE = [0, ZB - 17]; nett(D.storetre, ...STRE); { const g = new T.Mesh(k.stjerneGeo, new T.MeshBasicMaterial({ color: new T.Color('#ffd257').multiplyScalar(2.4) })); g.position.set(X0, h(X0, Z0 + STRE[1]) + 17.4, Z0 + STRE[1]); g.scale.setScalar(1.3); gr.add(g); }
  // Lyslenkene henger mellom stripete stolper rundt hele lysningen, og treet har egne lys
  { const st = []; for (let i = 0; i <= Math.round((ZF - 9 - ZB) / 6.2); i++) for (const sd of [-1, 1]) st.push([sd * (XB + 1.8 + i * .25), ZB + i * 6.2, sd, i]); const I = inst(D.duell_stolpe, st.length); st.forEach(([x, z], i) => sett(I, i, X0 + x, h(X0 + x, Z0 + z), Z0 + z, i, 1));
    const P = [], pf = ['#ffd27a', '#ff5d70', '#7fc0ff', '#74e8a8'], kule = new T.IcosahedronGeometry(1, 1), heng = (a, b, n, dyp, fl) => { for (let i = 0; i <= n; i++) { const u = i / n; P.push(del(kule, fl ? pf[i % 4] : '#ffd08a', [X0 + a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * dyp, Z0 + a[2] + (b[2] - a[2]) * u], .12, [0, 0, 0], 2.5)); } };
    for (const sd of [-1, 1]) { const l = st.filter(q => q[2] === sd); l.forEach(([x, z], i) => { if (i) heng([l[i - 1][0], 4.7, l[i - 1][1]], [x, 4.7, z], 8, .9, true); }); heng([l[0][0], 4.7, l[0][1]], [0, 9.6, STRE[1] + 2.5], 16, 1.5, true); }
    for (let i = 0; i < 90; i++) { const y = i / 90, a = i * .74, q = (6.7 * (1 - y) + .2) * 1.02; P.push(del(kule, pf[i % 4], [X0 + Math.cos(a) * q, h(X0, Z0 + STRE[1]) + 1.7 + y * 15, Z0 + STRE[1] + Math.sin(a) * q], .17, [0, 0, 0], 2.4)); }
    const o = new T.Mesh(smelt(P), mat); o.frustumCulled = false; gr.add(o); }
  const bak = G.b.filter(b => b.y > 0); if (bak.length) { const t = inst(D.duell_trinn, bak.length), o = inst(new T.PlaneGeometry(10.9, 6.4).rotateX(-Math.PI / 2), bak.length, false, bakke); bak.forEach((b, i) => { sett(t, i, X0 + b.x, b.y, Z0 + b.z, 0, s); sett(o, i, X0 + b.x, b.y + .02, Z0 + b.z, 0, s); }); }
  // En varm lysdam på snøen rundt hver bane, så banene lyser i mørket
  { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 8, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(.55, '#8a8a8a'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new T.CanvasTexture(c), I = inst(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), N, false, new T.MeshBasicMaterial({ map: t, color: '#ff9d45', transparent: true, opacity: .5, blending: T.AdditiveBlending, depthWrite: false, fog: false })); I.receiveShadow = false; I.renderOrder = 1; G.b.forEach((b, i) => sett(I, i, X0 + b.x, b.y + .06, Z0 + b.z + (b.y ? 0 : .5), 0, (b.y ? 10.9 : 14.5) * s, 1, (b.y ? 6.4 : 9.5) * s)); }
  // Publikum: snømenn langs kanten bak og på sidene. De hopper når det smeller.
  const PU = []; for (let i = 0, n = Math.max(6, Math.round(G.bx * 1.05)); i < n; i++) { const u = (i + .5) / n * 2 - 1; PU.push([u * (XB + .4) + (rnd() - .5) * .4, ZB - 1.3 - (i % 2) * 1.35, -u * .35]); } for (let i = 0; i < G.rad * 3; i++) for (const sd of [-1, 1]) PU.push([sd * (XB + 1.3 + (i % 2) * 1.1), ZB + 3.1 + i * 2.1, -sd * 1.05]);
  const tilsk = [0, 1].map(q => inst(D['duell_tilskuer' + q], PU.filter((_, i) => i % 2 === q).length)); PU.forEach(p => { p.f = rnd() * 6; p.s = 1.02 + rnd() * .35; p.y = h(X0 + p[0], Z0 + p[1]) + .04; });

  // ------------------------------ banene ------------------------------
  const I = { brett: inst(D.duell_brett, N), gjerde: inst(D.duell_gjerde, N), tarn: [inst(D.duell_tarn_r, N), inst(D.duell_tarn_g, N)], vern: [inst(D.duell_vern_v, N), inst(D.duell_vern_h, N)], pute: inst(D.duell_pute, N * 2), ball: inst(D.duell_ball, N * 8), kjempe: inst(D.duell_kjempe, N * 4), lys: inst(D.duell_lys, 2) };
  const glass = inst(new T.SphereGeometry(.47, 20, 14), 6, false, new T.MeshStandardMaterial({ roughness: .12 })), glo = inst(new T.SphereGeometry(.49, 20, 14), 6, false, new T.MeshBasicMaterial()), KF = new T.Color(), LF = [['#0c3f24', '#2bff7c'], ['#4d3905', '#ffc21a'], ['#520a14', '#ff2038']]; // nederst grønt, så gult og rødt
  const biter = inst(D.duell_ball, 150), BI = Array.from({ length: 150 }, () => ({ liv: 0 })); let bitNr = 0;
  const stj = inst(k.stjerneGeo, N * 2, false, new T.MeshStandardMaterial({ color: '#ffc93c', roughness: .25, metalness: .75, emissive: '#ff9d00', emissiveIntensity: .55 })), SJ = Array.from({ length: N * 2 }, () => null);
  const B = G.b.map((p, i) => ({ i, ...p, d: null, akt: null, rist: [0, 0], knust: [0, 0], ball: [0, 1].map(() => [0, 1, 2].map(() => ({ paa: 0, t: -9, x: 0, y: 0, z: 0 }))), kl: [0, 0], skjult: false, f: [null, null], vis: null, ln: '', sk: null }));

  // Kortene som viser hva hver av dem valgte, over hodene
  const kort = [LAD, KAST, DUKK].map(v => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const f = { [LAD]: '#2467cf', [KAST]: '#d3213a', [DUKK]: '#17794c' }[v]; x.fillStyle = '#fff'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.fillStyle = f; x.beginPath(); x.arc(128, 128, 110, 0, 7); x.fill();
    const im = new Image(); im.onload = () => { x.drawImage(im, 42, 40, 172, 172); t.needsUpdate = true; }; im.src = 'data:image/svg+xml,' + encodeURIComponent(tegning(v, 'width="344" height="344"')); const q = inst(new T.PlaneGeometry(1, 1), N * 2, false, new T.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, fog: false })); q.receiveShadow = false; q.layers.set(1); q.renderOrder = 8; return q; });

  // Snøen som driver over banen når snøstormen kommer
  const VN = k.kvalitet > 1 ? 30 : 90, flak = Array.from({ length: VN }, () => [rnd() * 40 - 20, rnd() * 11, rnd() * 26 - 13, .7 + rnd() * .6]), driv = inst(new T.IcosahedronGeometry(1, 0), VN, false, new T.MeshBasicMaterial({ color: '#eaf1ff', transparent: true, opacity: .8 })); driv.receiveShadow = false; driv.visible = false;

  // ------------------------------ figurene ------------------------------
  const FI = new Map();
  function figur(pid, b, j) { // Kullnissen kan være med i flere dueller på én gang hvis noen har gått, så han får en figur per plass
    const id = pid || `kull${b.i}-${j}`; let f = FI.get(id); if (f) return f; const a = pid ? k.spillere.get(pid) : null, sk = pid ? a?.sk : k.figur(12); if (!sk) return null;
    f = { id, a, sk, pid, b: null, j: 0, t: rnd() * 6, fart: 1, x: HX, y: 0, z: 0, vend: 0, rz: 0, modus: 'ro', skall: 0, P: {}, q: null, reise: null, hoppT: 0 }; FI.set(id, f); if (!a) { sk.rot.scale.setScalar(STR * s); }
    const p = Object.getPrototypeOf(sk); sk.rot.rotation.order = 'ZYX'; sk.steg = (_, dt) => { const d = dt * f.fart; f.t += d; p.steg.call(sk, f.t, d); positur(f, dt); };
    f.kropp = new T.Mesh(D.duell_skall, mat); f.hode = new T.Mesh(D.duell_hode, mat); for (const o of [f.kropp, f.hode]) { o.castShadow = o.receiveShadow = true; o.visible = false; } sk.indre.add(f.kropp); sk.hode.add(f.hode); return f;
  }
  // Armene og ryggen legges oppå det figuren ellers gjør, og alt glir mykt over i hverandre.
  function positur(f, dt) {
    const { sk, P } = f, { av, ah, indre, hode } = sk, ka = f.j ? ah : av, an = f.j ? av : ah, sg = f.j ? 1 : -1, w = [av.rotation.x, av.rotation.z, ah.rotation.x, ah.rotation.z, indre.rotation.x, hode.rotation.x, indre.position.y, indre.scale.y, hode.rotation.y], sa = (o, x, z) => { const i = o === av ? 0 : 2; w[i] = x; w[i + 1] = z; };
    if (P.lad) { const u = Math.sin(f.t * 21); sa(av, -1.05 + u * .3, -.16); sa(ah, -1.05 - u * .3, .16); w[4] = .62 * P.lad; w[5] = -.2; w[6] = -.1 * P.lad; }
    if (P.opp) { if (P.to) { sa(av, -2.9, -.34); sa(ah, -2.9, .34); w[4] = -.16 + Math.sin(f.t * 9) * .05; w[5] = -.45; w[6] = Math.abs(Math.sin(f.t * 9)) * .05; } else { sa(ka, -3.5 * P.opp, sg * .3); sa(an, -1.2 * P.opp, -sg * .25); w[4] = -.26 * P.opp; } }
    if (P.sving) { const u = P.sving; if (P.to) { sa(av, -2.9 + 1.7 * u, -.2); sa(ah, -2.9 + 1.7 * u, .2); w[4] = -.16 + .66 * u; } else { sa(ka, -3.5 + 2.6 * u, sg * .15); sa(an, .5 * u, -sg * .3); w[4] = -.26 + .66 * u; } }
    if (P.sta) { sa(ka, 0, sg * 2.7 + Math.sin(f.t * 13) * .25); w[5] = -.12; } // rekker hånda i været: klar, eller «jeg tør»
    if (P.trekk) { const u = Math.sin(f.t * 15) * .05; sa(ka, .12 + u, sg * .82); sa(an, -.1 - u, -sg * .6); w[4] = .1; w[5] = -.1; w[6] = -.03; }
    if (P.loft) { sa(av, -3.02, -.3); sa(ah, -3.02, .3); w[4] = 0; w[5] = -.25; }
    if (f.skall > .5) { w[4] = 0; w[5] = -.06; w[8] = Math.sin(f.t * 1.7) * .3; indre.rotation.z = Math.sin(f.t * 34) * .016; }
    const e = 1 - Math.exp(-dt * f.fart * (P.sving ? 34 : 17)); f.q = f.q ? f.q.map((v, i) => v + (w[i] - v) * e) : w; const q = f.q; av.rotation.set(q[0], 0, q[1]); ah.rotation.set(q[2], 0, q[3]); indre.rotation.x = q[4]; hode.rotation.x = q[5]; indre.position.y = q[6]; indre.scale.y = q[7]; hode.rotation.y = q[8];
    const sn = f.skall > .02; av.visible = ah.visible = !sn; f.kropp.visible = f.hode.visible = sn; if (sn) { const u = sprett(klem(f.skall)); f.kropp.scale.setScalar(.35 + .65 * u); f.hode.scale.setScalar(.35 + .65 * u); }
  }
  const plasser = (f, x, y, z, st) => { const c = .95 * st, { sk } = f; sk.pos.set(x + Math.sin(f.rz) * c, y + c - Math.cos(f.rz) * c, z); sk.mal.copy(sk.pos); sk.vend = f.vend; sk.rot.rotation.z = f.rz; sk.fall = 0; sk.modus = f.modus; };
  const vis = (f, ja) => { if (f.a) { f.a.skjul = !ja; f.a.visSkilt = false; } else f.sk.rot.visible = ja; };

  // ------------------------------ effekter ------------------------------
  const p1 = V3(0, 0, 0), p2 = V3(0, 0, 0), p3 = V3(0, 0, 0);
  function smuldre(p, n, fart, str = 1, gulv = 0) { for (let i = 0; i < n; i++) { const q = BI[bitNr = (bitNr + 1) % BI.length], a = Math.random() * TAU, v = fart * (.4 + Math.random() * .7); Object.assign(q, { liv: 1.3 + Math.random() * .8, x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * v, vy: fart * (.5 + Math.random() * .8), vz: Math.sin(a) * v * .45, s: (.05 + Math.random() * .1) * str * s, r: Math.random() * 6, gulv: gulv + .16 * s }); } }
  function snosky(p, stor, gull, gulv = 0) { // ballen sprekker: en sky av snø, klumper og noen gnister
    const n = lett * (stor ? 1.9 : 1); k.sprut(p, Math.round(46 * n), { farger: SNO, fart: stor ? 7.5 : 4.6, opp: stor ? 4 : 2.2, liv: stor ? 1.6 : 1, tyngde: 7, str: (stor ? .62 : .4) * s, glod: 1, spre: .5, brems: .95 }); k.sprut(p, Math.round(26 * n), { farger: SNO, fart: 2, opp: 1.2, liv: 1.7, tyngde: 1.2, str: .95 * s, glod: .75, spre: 1, brems: .94 });
    smuldre(p, Math.round((stor ? 26 : 11) * Math.max(.5, lett)), stor ? 6 : 4.2, stor ? 1.5 : 1, gulv); if (gull) k.sprut(p, Math.round(26 * n), { farger: GULL, fart: 7, opp: 3.5, liv: .8, str: .2 * s, glod: 2.4 });
  }
  const hale = (p, dt, stor) => { if (Math.random() < dt * (stor ? 70 : 42) * lett) k.sprut(p, stor ? 2 : 1, { farger: SNO, fart: .7, opp: .3, liv: stor ? 1.1 : .8, tyngde: 1.4, str: (stor ? .62 : .32) * s, glod: .95, spre: stor ? .8 : .25 }); };

  // ------------------------------ en ny runde og nye tilstander fra serveren ------------------------------
  function nyRunde(n) {
    const forste = r < 0; r = n.r; fok = null; stormen = 0;
    n.d.forEach((q, i) => { const b = B[i]; if (!b) return; b.d = dekod(q); b.akt = null; b.seier = null; b.rist = [0, 0]; b.knust = [0, 0]; b.vis = { b: [...b.d.b], tr: [...b.d.tr] }; b.ball.forEach((l, j) => l.forEach((x, c) => { x.paa = c < b.vis.b[j] ? 1 : 0; x.t = k.tid + (forste ? -9 : .9) + c * .1; })); });
    kobl(n, forste); if (forste) for (const f of FI.values()) { f.reise = null; if (f.a) { f.a.skala = STR * s; f.sk.rot.scale.setScalar(STR * s); f.a.visSkilt = false; } }
  }
  function kobl(n, straks) { // hvem som står hvor
    const med = new Set(); n.d.forEach((q, i) => { const b = B[i]; if (!b) return; [0, 1].forEach(j => { if (q[9] === 4) { b.f[j] = null; return; } const f = figur(q[j], b, j); b.f[j] = f; if (!f) return; med.add(f); if (f.b === b && f.j === j) return; const v = f.b ? [f.wx, f.wz, f.wy] : null; f.b = b; f.j = j; f.skallTil = 0; f.P = {}; if (!straks) f.reise = v ? { t0: k.tid + .1 + (i % 6) * .07 + j * .1, T: 1, fra: v } : { t0: k.tid + .2, T: .9, fra: [X0 + b.x + (j ? 1 : -1) * 14, Z0 + b.z + 3, b.y] }; }); });
    for (const f of FI.values()) if (!med.has(f)) { f.b = null; vis(f, false); }
  }
  // Alle slår til samtidig. Vi regner ut det samme som serveren, så ballene og stjernene kommer på plass i det øyeblikket det treffer.
  function smell(e) {
    const t0 = k.tid; grontT = t0; fok = null; for (const [i, va, vb, ut, kj, ms] of e.u) {
      const b = B[i]; if (!b?.d) continue; const la = { b: b.vis.b[0], tr: b.vis.tr[0], d: b.d.dk[0] }, lb = { b: b.vis.b[1], tr: b.vis.tr[1], d: b.d.dk[1] }, ny = bytt(la, lb, va, vb, e.n >= STORM), A = b.akt = { t0, T: ms / 1000, v: [va, vb], ut, k: kj, ny, traff: false, fok: i === e.fok }; A.slipp = A.fok ? A.T * .52 : .17; A.klipp = A.fok ? (e.u.length > 1 ? .5 : .02) : 9; if (A.fok) fok = b;
      A.v.forEach((v, j) => { if (v !== KAST) return; const antall = kj >> j & 1 ? 3 : 1, l = b.ball[j].filter(x => x.paa); l.slice(-antall).forEach(x => { x.paa = 0; }); });
    }
  }
  function traff(b, A) { // ballen er framme
    A.traff = true; const { ut, k: kj, ny } = A, naer = A.fok && naa.startsWith('fok'), w = ut === 1 || ut === 4 ? 0 : 1, sx = w ? 1 : -1, stor = !!(kj & (w ? 2 : 1)); b.vis = { b: [ny.a.b, ny.b.b], tr: [ny.a.tr, ny.b.tr] };
    b.ball.forEach((l, j) => { let n = b.vis.b[j] - l.filter(x => x.paa).length; for (const x of l) if (n > 0 && !x.paa) { n--; x.paa = 1; x.t = k.tid + n * .12; } for (const x of [...l].reverse()) if (n < 0 && x.paa) { n++; x.paa = 0; } });
    if (ut === 1 || ut === 2) {
      const o = b.f[1 - w], f = b.f[w]; W(b, -sx * (HX - .1), 1.6, .1, p1); snosky(p1, stor, true, b.y); publ = Math.max(publ, stor || naer ? 1 : .6); if (A.v[1 - w] === DUKK || stor) b.knust[1 - w] = 1; if (o) { o.truffet = k.tid; o.stor = stor; o.sk.trykk = 1; }
      if (f) f.sk.trykk = .5; const nr = b.i * 2 + w; SJ[nr] = { t0: k.tid, fra: p1.clone(), b, w, n: b.vis.tr[w] }; k.rist(naer ? (stor ? 1.3 : .8) : stor ? .6 : .28); if (naer) { k.slag(1); k.blink('#eaf2ff', stor ? .55 : .35); }
    } else if (ut === 3) { W(b, 0, 2.3, .1, p1); snosky(p1, kj === 3, true, b.y); k.rist(kj ? .7 : .22); publ = Math.max(publ, .5); }
    else if (ut === 4 || ut === 5) { W(b, -sx * (HX - 1.0), 1.15, .25, p1); snosky(p1, false, false, b.y); b.rist[1 - w] = 1; }
    else if (A.v[0] === LAD && A.v[1] === LAD && N < 5) for (const x of [-HX, HX]) k.sprut(W(b, x * .82, .4, .7, p1), 6, { farger: SNO, fart: 1.5, opp: 1.6, liv: .5, str: .25, glod: 1 });
  }
  function hendelse(e) {
    const b = B[e.i];
    if (e.t === 'smell') smell(e);
    else if (e.t === 'start') { publ = .7; for (const f of FI.values()) if (f.b) f.sk.hoppOpp(4); }
    else if (e.t === 'seier' && b) { b.seier = { t0: k.tid, ...e, mynt: 0 }; publ = 1; }
    else if (e.t === 'skudd' && b) { const v = [0, 0]; v[e.v] = KAST; b.akt = { t0: k.tid, T: .48, v, ut: e.v + 1, k: 0, slipp: .1, klipp: 9, traff: false, duell: true, ny: { a: { b: 0, tr: e.v ? b.vis.tr[0] : 2 }, b: { b: 0, tr: e.v ? 2 : b.vis.tr[1] } } }; }
    else if (e.t === 'kast') { grontT = k.tid; k.slag(.8); publ = .6; }
    else if (e.t === 'tor' && b?.f[e.j]) { b.f[e.j].tor = 1; b.f[e.j].sk.hoppOpp(5); }
    else if (e.t === 'dobbel' && b) { b.gullT = k.tid; k.sprut(W(b, 0, 1.4, .4, p1), 90, { farger: GULL, fart: 8, opp: 6, liv: 1.4, str: .26, glod: 2.4 }); k.slag(.5); for (const f of b.f) f?.sk.hoppOpp(6.5); }
    else if (e.t === 'hei') { const f = FI.get(e.p), hb = B[m.hv]; if (f && f.b && !f.reise) { f.sk.hoppOpp(4.5); if (hb) { W(f.b, f.j ? HX : -HX, 2.5, .2, p1); k.sprut(p1, 4, { farger: e.v ? ['#3fd08c', '#c8ffe2'] : ['#ff5a70', '#ffd0d8'], fart: 1.6, opp: 3, liv: .9, tyngde: 3, str: .22, glod: 1.9 }); } } }
    else if (e.t === 'oppgjor') { publ = 1; for (const q of B) if (q.seier) q.seier.mynt = -(k.tid + .25 + q.i % 4 * .12); }
  }

  // ------------------------------ kameraet ------------------------------
  // Finner hvor kameraet må stå for at alle punktene skal være innenfor rammen [bredde, nederst, øverst] i bildet.
  function passInn(Q, stup, fov, [bx, y0, y1]) {
    const th = Math.tan(fov * Math.PI / 360), A = k.aspekt, sp = Math.sin(stup), cp = Math.cos(stup); let d = 24, lz = 0;
    for (let i = 0; i < 40; i++) { let lo = 9, hi = -9, br = 0; for (const [x, y, z] of Q) { const r2 = z - lz, dyp = Math.max(1, d - y * sp - r2 * cp), v = (y * cp - r2 * sp) / dyp / th; lo = Math.min(lo, v); hi = Math.max(hi, v); br = Math.max(br, Math.abs(x) / dyp / th / A); } lz += ((y0 + y1) / 2 - (lo + hi) / 2) * d * th / sp * .8; d *= 1 + (Math.max((hi - lo) / (y1 - y0), br / bx) - 1) * .7; }
    return { d, lz, p: [X0, d * sp, Z0 + lz + d * cp], l: [X0, 0, Z0 + lz], fov };
  }
  const plateSted = (b, x, ut) => b.y && !/^(vs|duell)/.test(naa) ? W(b, x, -.62, 3.62, ut) : W(b, x, .06, 2.95, ut); // plata henger på terrassens vegg, eller ligger foran brettet
  let VID = null; const vid = () => { if (!VID || aspekt !== k.aspekt) { aspekt = k.aspekt; const Q = []; for (const b of B) for (const x of [-1, 1]) Q.push([b.x + x * 4.65 * s, b.y - (b.y ? 1.1 : .35) * s, b.z + (b.y ? 3.6 : 3.1) * s], [b.x + x * HX * s, b.y + 3.6 * s, b.z], [b.x + x * 3.8 * s, b.y + 3 * s, b.z + .5 * s]); VID = passInn(Q, [.27, .40, .42, .44][G.rad - 1], 25, [.925, -.775, .77]); } return VID; };
  const skudd = (navn, klipp, p, l, fov, treg = 3) => { k.kamera(p, l, fov, treg); if (navn !== naa) { const kl = klipp && naa !== ''; naa = navn; if (kl || klipp === 2) k.klippTil(); } };
  const L3 = (b, x, y, z) => [X0 + b.x + x * s, b.y + y * s, Z0 + b.z + z * s];
  const oversikt = (navn = 'vid', klipp = true, inn = 0, treg = 2.4) => { const v = vid(), sv = Math.sin(k.tid * .22) * .035 * v.d, u = 1 - inn; skudd(navn, klipp, [v.p[0] + sv, v.l[1] + (v.p[1] - v.l[1]) * u, v.l[2] + (v.p[2] - v.l[2]) * u], v.l, v.fov, treg); };
  const om = () => m ? Math.max(0, m.om - (k.tid - mT) * 1000) : 0;
  function regi() {
    if (slutt || !m) return; const n = B.length, f = m.f, t = k.tid;
    if (f === 'i' && !m.r) { const o = om(), v = vises(m, o); if (v >= 0) { const b = B[v], u = (TID.intro[0] - o) / 1000 - v * [2.3, 1.5, 1.08, .83][n - 1], sd = v % 2 ? -1 : 1; return skudd('vs' + v, 2, L3(b, sd * (2.2 - u * 1.1), 1.9 + u * .15, 9.9 - u * .7), L3(b, sd * .25, 1.62, 0), 33, 9); } return oversikt('vid', false, 0, 2.1); }
    if (f === 'v' && fok) {
      const A = fok.akt, e = t - A.t0, w = A.ut === 2 || A.ut === 5 ? 1 : 0, sx = w ? 1 : -1, stor = !!(A.k & (w ? 2 : 1));
      if (e > A.klipp && e < A.T + 2.05 && !(e > A.T + 1.15 && !fok.seier)) {
        if (e < A.slipp + .1) { const u = klem((e - A.klipp) / (A.slipp - A.klipp + .1)); return skudd('fok1', true, L3(fok, sx * (.7 + u * .3), stor ? 1.7 : 1.8, (stor ? 9.4 : 6.8) - u * .8), L3(fok, sx * 2.1, stor ? 2.75 : 1.95, 0), 36, 8); }
        if (e < A.T) { const u = klem((e - A.slipp) / (A.T - A.slipp)), bx = sx * (HX - .6) * (1 - u) + -sx * (HX - .3) * u; return skudd('fok2', false, L3(fok, bx * .62 + sx * .5, 2.0, 8.4 - u * 1.0), L3(fok, bx * .75 - sx * (.9 - u * .5), 2.35 - u * .2, 0), 38, 6.5); }
        if (e < A.T + 1.0 || !fok.seier) return skudd('fok3', false, L3(fok, -sx * 1.0, 2.1, 8.8), L3(fok, -sx * 2.6, 2.05, 0), 36, 4);
        return skudd('fok4', true, L3(fok, sx * 1.3, 1.5, 7.0), L3(fok, sx * 2.45, 1.95, 0), 34, 3);
      }
    }
    if (f === 't') {
      const i = B.filter(b => b.d && (b.d.fe === 0 || b.akt?.duell)); if (i.length === 1 || (B.length === 1)) { const b = i[0] || B[0], u = klem((t - tT) / 4), A = b.akt?.duell ? b.akt : null, e = A ? t - A.t0 : -1; if (A && e > A.T + .1) { const sx = A.v[1] ? -1 : 1; return skudd('ferdig', false, L3(b, sx * 1.3, 1.6, 7.0), L3(b, sx * 2.8, 1.6, 0), 36, 3.5); } return skudd('duell', true, L3(b, .5 - u * .5, 1.3, 10 - u * 1.9), L3(b, 0, 2.15, 0), 38, 4); }
      return oversikt('mork', true, .1, 1.6);
    }
    if (f === 's') return oversikt('gjor', true, 0);
    oversikt('vid', !(f === 'i' && m.r), f === 'v' && om() < 900 ? .035 : 0, f === 'i' ? 1.6 : 2.6);
  }

  // ------------------------------ det som skjer hvert bilde ------------------------------
  let tT = 0;
  function side(b, j, dt, tid) {
    const f = b.f[j]; if (!f) return; const sx = j ? 1 : -1, A = b.akt, v = A ? A.v[j] : 0, P = f.P = {}, vant = b.seier && b.seier.v === j, tapte = b.seier && b.seier.v !== j; let x = HX, y = 0, z = 0, vend = -sx * 1.02, modus = 'ro', rz = 0, skall = 0, fart = 1;
    if (A) {
      const e = tid - A.t0, i = e - A.T, sen = A.fok && e > A.klipp && i < 0 ? .3 : 1; fart = sen; const offer = (A.ut === 1 && j === 1) || (A.ut === 2 && j === 0);
      if (i < 0) {
        if (v === LAD) { P.lad = klem(e * 7); if (offer && A.fok && e > A.slipp + .25) { P.lad = 0; modus = 'skrem'; vend = -sx * 1.25; } }
        if (v === KAST) { P.to = A.k >> j & 1; if (e < A.slipp) P.opp = glatt(e / A.slipp * 1.4); else P.sving = klem((e - A.slipp) / (A.fok ? .3 : .12)); }
        if (v === DUKK) { modus = 'dukk'; x = HX - .35 * klem(e * 7); }
        if (A.duell && !v) modus = 'skrem';
      } else if (offer) { // bakover i en salto, og så en snømann som rister seg løs
        const FL = f.stor ? .8 : .62, q = i / FL, bak = f.stor ? 1.0 : .85; if (q < 1) { x = HX + bak * q; y = bue(q) * (f.stor ? 1.1 : 1.45); rz = -sx * TAU * glatt(q); } else { x = HX + bak; if (!f.landa) { f.landa = 1; f.sk.trykk = 1; W(b, sx * x, .3, .2, p1); k.sprut(p1, Math.round(16 * lett), { farger: SNO, fart: 2.6, opp: 2.2, liv: .7, str: .3 * s, glod: 1 }); } }
        z = .5 * klem(q); skall = klem(i / .12); const fri = i - 1.72; if (!tapte && !b.seier && fri > 0) { if (!f.fri) { f.fri = 1; W(b, sx * x, 1, .3, p1); snosky(p1, false, false, b.y); } skall = 0; x = HX + bak * (1 - glatt(fri / .35)); y = bue(fri / .35) * .8; z = .5 * (1 - klem(fri / .35)); if (fri > .35) f.landa = 0; }
        vend = -sx * .75;
      } else if (A.ut === (j ? 2 : 1)) { if (i < 1.15 || vant) { modus = 'jubel'; vend = -sx * .6; } }
      else if (A.ut === 3 && i < .5) { modus = 'skrem'; x = HX + .25 * bue(i / .5); } else if (v === DUKK) { if (i < .45) { modus = 'dukk'; x = HX - .35; } else if (i < 1.15 && A.ut) { P.sta = 1; vend = -sx * .7; } }
      if (!offer || i < 0) { f.landa = f.fri = 0; }
    }
    if (m && m.f === 'i' && m.r && b.d.dob[j]) P.sta = 1; if (m && m.f === 't' && !b.seier && !b.akt?.duell && b.d.fe === 0) { P.trekk = 1; vend = -sx * 1.05; }
    if (b.seier) { if (vant) { modus = tid - b.seier.t0 < 3.2 || m.f === 's' ? 'jubel' : 'dans'; vend = -sx * .35; } else if (tid - b.seier.t0 > .2) { skall = 1; if (x === HX) { x = HX + .85; z = .5; } modus = tid - b.seier.t0 > 1.4 ? 'trist' : 'ro'; vend = -sx * .45; } }
    f.skall = skall ? Math.max(f.skall, .05) + (1 - f.skall) * Math.min(1, dt * 12) : mot(f.skall, 0, dt, 22); f.fart = fart; f.modus = modus; f.rz = rz; f.vend = vend;
    const st = STR * s; W(b, sx * x, .17 + y, z, p1); if (f.reise) { const R = f.reise, u = klem((tid - R.t0) / R.T), g = glatt(u); if (u >= 1) { f.reise = null; f.sk.trykk = 1; k.sprut(p1, Math.round(12 * lett) + 2, { farger: SNO, fart: 2.2, opp: 2, liv: .6, str: .28 * s, glod: 1 }); } else { p1.x = R.fra[0] + (p1.x - R.fra[0]) * g; p1.z = R.fra[1] + (p1.z - R.fra[1]) * g; p1.y = R.fra[2] + (p1.y - R.fra[2]) * g + bue(u) * (3.2 + (b.i % 3) * .7); f.rz = (j ? -1 : 1) * TAU * g; f.modus = 'jubel'; } }
    f.wx = p1.x; f.wy = p1.y; f.wz = p1.z; plasser(f, p1.x, p1.y, p1.z, st); vis(f, !b.skjult);
    if (f.a) f.a.skala = st; else f.sk.rot.scale.setScalar(st);
    if (b.d.klar[j] && !f.klar && m.f === 'v' && f.pid) f.sk.hoppOpp(3); f.klar = b.d.klar[j];
  }
  // Hvor ballen er: fra puta, opp i hånda, bakover og så av gårde i en bue
  function kastet(b, j, A, tid, dt) {
    const sx = j ? 1 : -1, stor = A.k >> j & 1, e = tid - A.t0, KN = b.i * 4 + j; if (A.v[j] !== KAST || e > A.T + .02) return; const u = e / A.slipp, treff = A.ut === j + 1, krasj = A.ut === 3 || (A.v[1 - j] === KAST && !treff), hy = stor ? 3.85 : 2.5;
    let x, y, z, st = stor ? 1.04 : .33; if (u < 1) { const q = glatt(u * 1.8), l = A.duell ? 1 : q; x = sx * (HX + (stor ? 0 : .5) * l); y = .75 + (hy - .75) * l + (stor ? Math.sin(tid * 9) * .04 : 0); z = 1.6 * (1 - l) + (stor ? 0 : .3) * l; if (stor) { st = .3 + .74 * sprett(klem(u * 1.7 - .35)); if (Math.random() < dt * 50) k.sprut(W(b, x, y, z, p1), 1, { farger: [...GULL, '#ffffff'], fart: 2.6, opp: .6, liv: .8, tyngde: 2, str: .2, glod: 2.2, spre: 1.6 * s }); } }
    else { let w = klem((e - A.slipp) / (A.T - A.slipp)); if (krasj && A.ut !== 3 && w > .5) { if (!A.midt) { A.midt = 1; snosky(W(b, 0, 2.35, .1, p1), false, false, b.y); } return; } if (krasj) w *= A.ut === 3 ? .5 : 1; const x1 = -sx * (treff ? HX - .3 : krasj ? HX : HX - 1.02), y1 = treff ? 1.6 : krasj ? 1.7 : 1.1; x = sx * (HX - .55) + (x1 - sx * (HX - .55)) * w; y = (stor ? 3.1 : 2.3) + (y1 - (stor ? 3.1 : 2.3)) * w + bue(w) * (stor ? 1.0 : .55); z = .25 * (1 - w) + .1 * w; hale(W(b, x, y, z, p1), dt * (A.fok ? 1.4 : 1), stor); }
    W(b, x, y, z, p1); if (b.skjult) st = 0; const sn = -sx * tid * (A.fok ? 5 : 13); if (stor) sett(I.kjempe, KN, p1.x, p1.y, p1.z, .5, st * s, st * s, st * s, 0, sn * .5); else sett(I.ball, b.i * 8 + 6 + j, p1.x, p1.y, p1.z, 0, st * s * 1.12, st * s * 1.12, st * s * 1.12, .4, sn);
  }
  function banene(dt, tid) {
    const foran = /^(vs|fok|duell|ferdig)/.test(naa) ? (naa.startsWith('vs') ? B[+naa.slice(2)] : naa.startsWith('fok') ? fok : B.filter(b => b.d && (b.d.fe === 0 || b.akt?.duell))[0] || B[0]) : null;
    for (const b of B) {
      const A = b.akt; if (A && !A.traff && tid - A.t0 >= A.T) traff(b, A); b.skjult = !b.d || b.d.fe === 4 || !!(foran && b !== foran && b.z > foran.z + 1); const q = b.skjult ? 0 : s, x = X0 + b.x, z = Z0 + b.z, gs = b.d?.x ? 1 : 0;
      sett(I.brett, b.i, x, b.y, z, 0, q); sett(I.gjerde, b.i, x, b.y + .12 * s, z, 0, q);
      for (const j of [0, 1]) {
        const sx = j ? 1 : -1, r2 = b.rist[j] = Math.max(0, b.rist[j] - dt * 2.4), kn = b.knust[j], tr = b.seier && b.seier.v === j ? Math.abs(Math.sin(tid * 7)) * .05 : 0; if (kn) b.knust[j] = Math.max(0, kn - dt * .62); const sy = 1 - .72 * Math.min(1, kn * 2.2) * (kn > 0 ? 1 : 0);
        sett(I.tarn[j], b.i, x + sx * 3.66 * s, b.y + .13 * s, z - 1.2 * s, j ? -.25 : .25, q * .86, q * .9 * (1 + tr), q * .86, 0, Math.sin(tid * 40) * r2 * .03);
        sett(I.vern[j], b.i, x + sx * (HX + r2 * .12) * s, b.y + .14 * s, z, 0, q * (1 + (1 - sy) * .15), q * sy * 1.28, q * (1 + (1 - sy) * .15), 0, Math.sin(tid * 36) * r2 * .06);
        sett(I.pute, b.i * 2 + j, x + sx * HX * s, b.y + .15 * s, z + 1.72 * s, 0, q * .92);
        const trekk = m?.f === 't' && !b.d?.fe && !A?.duell, full = b.ball[j].every(l => l.paa) && !b.d?.fe && m?.f !== 't', kl = b.kl[j] = mot(b.kl[j], full ? 1 : 0, dt, 5); if (full && !b.skjult && Math.random() < dt * 9) k.sprut(W(b, sx * HX, 1.05, 1.7, p1), 1, { farger: GULL, fart: 1.3, opp: 1.8, liv: .8, tyngde: 1, str: .17 * s, glod: 2.4, spre: 1.5 * s });
        b.ball[j].forEach((l, c) => { // tre baller begynner å sveve rundt hverandre: neste kast blir en kjempeball
          const u = klem((tid - l.t) / .34), a = tid * 4.4 + c * TAU / 3, bx = HX * sx + (c - 1) * .6, by = .72, bz = 1.7, hop = bue(u) * .9; if (m?.f === 't' || !l.paa || u <= 0 || b.d?.fe) { l.s = mot(l.s || 0, trekk && c === 1 ? 1 : 0, dt, trekk ? 9 : 26); } else l.s = sprett(u); const x2 = bx + (sx * HX + Math.cos(a) * .46 - bx) * kl, y2 = by + hop + (.62 + Math.sin(a * 2) * .06) * kl, z2 = bz - (1 - u) * .8 + Math.sin(a) * .3 * kl; if (trekk && c === 1) W(b, sx * (HX + .98), 1.16 + Math.sin(tid * 15) * .03, .42, p1); else W(b, x2, y2, z2, p1); sett(I.ball, b.i * 8 + j * 3 + c, p1.x, p1.y, p1.z, c * 2 + kl * tid * 3, (b.skjult ? 0 : l.s) * .33 * s);
        });
        sett(I.ball, b.i * 8 + 6 + j, x, -5, z, 0, 0); sett(I.kjempe, b.i * 4 + j, x, -5, z, 0, 0); if (A) kastet(b, j, A, tid, dt);
        // er man truffet av en kjempeball, ruller man inn i den og stikker ut øverst
        const f = b.f[j], ig = f && A && A.traff && f.stor && ((A.ut === 1 && j) || (A.ut === 2 && !j)) ? tid - A.t0 - A.T : 9; if (ig < 1.25) { const st = (ig < .12 ? 1.04 : 1.04 + .14 * bue((ig - .12) / .3)) * s; W(b, 0, .95, 0, p2); sett(I.kjempe, b.i * 4 + 2 + j, f.wx, f.sk.pos.y + .55 * s + (1 - Math.cos(f.rz)) * .95 * STR * s, f.sk.pos.z, .4, b.skjult ? 0 : st, b.skjult ? 0 : st, b.skjult ? 0 : st, 0, f.rz); f.sprakk = 0; } else { sett(I.kjempe, b.i * 4 + 2 + j, x, -5, z, 0, 0); if (f && f.stor && !f.sprakk && A?.traff && ig < 2) { f.sprakk = 1; if (!b.skjult) snosky(V3(f.wx, f.wy + 1, f.wz), true, false, b.y); } }
        side(b, j, dt, tid);
      }
      if (gs && !b.skjult && Math.random() < dt * 14 * lett) k.sprut(W(b, (Math.random() - .5) * 9, .5, (Math.random() - .5) * 4.4, p1), 1, { farger: GULL, fart: .4, opp: 1.6, liv: 1.3, tyngde: -.4, str: .16, glod: 2.2 });
      const q2 = b.seier; if (q2 && !b.skjult) { const vf = b.f[q2.v], tf = b.f[1 - q2.v]; if (vf && vf.pid) { const til = vf.a || W(b, q2.v ? HX : -HX, 1.4, 0), fra = tf?.a || W(b, q2.v ? -HX : HX, 1.4, 0), M = 1 / Math.sqrt(N); if (!q2.mynt && tid - q2.t0 > .55) { q2.mynt = 1; if (q2.tap) k.mynter(fra, til, Math.round(16 * M) + 3, { tid: .8, hoyde: 2.4 * s, str: .56 * s, mellom: .05 }); if (q2.sum > q2.tap) k.mynter(W(b, 0, 7, 0), til, Math.round(9 * M) + 2, { tid: .9, hoyde: .4, str: .56 * s, mellom: .06 }); } if (q2.mynt < 0 && tid > -q2.mynt) { q2.mynt = 2; if (q2.tap) k.mynter(fra, til, Math.min(40, Math.round(120 / N)), { tid: .85, hoyde: 3 * s, str: .6 * s, mellom: .035, spre: 1.2 }); else k.mynter(W(b, 0, 8, 0), til, 10, { tid: .9, hoyde: .4, str: .6 * s, mellom: .05 }); } } }
    }
    // Startlysene teller ned til det smeller
    const o = om(), f = m?.f, flyr = B.some(b => b.akt && !b.akt.traff && b.akt.t0 !== undefined && !b.akt.duell), gr2 = tid - grontT < .6; let paa = [0, 0, 0]; if (gr2 || (f === 't' && m.tk === 3)) paa = [1, 0, 0]; else if (f === 'v' && !flyr && o > 0 && m.n < 8) paa = [0, o < 1050 ? 1 : 0, o < 1900 ? 1 : 0]; else if (f === 't') paa = [0, 0, 1]; else if (f !== 'v' && f) { const c = Math.floor(tid * 5) % 3; paa = [0, 1, 2].map(i => i === c ? 1 : 0); }
    const en = B.filter(b => b.d && (b.d.fe === 0 || b.akt?.duell)), flytt = f === 't' && en.length === 1 && N > 1 ? en[0] : null; // i en trekkduell stiller lyset seg midt mellom de to
    [0, 1].forEach(i => { const L = G.lys[i]; let x = 0, z = 0, st = 0, y0 = 0; if (L) { [x, z, st, y0] = L; if (flytt) { if (i) st = 0; else { x = flytt.x; z = flytt.z - 2.72 * s; y0 = flytt.y; st = .82 * s; } } else if (foran && Math.abs(z - foran.z) < 9 && z > foran.z - 1) st = 0; } const p = lysP[i], ny = x !== p.x || z !== p.z; if (ny) { p.v -= dt * 8; if (p.v <= 0) { p.x = x; p.y = y0; p.z = z; p.v = 0; } } else p.v = Math.min(1, p.v + dt * 4); st = st || p.st; p.st = st; const v = (L && !(foran && !flytt && z > foran.z - 1 && Math.abs(z - foran.z) < 9) ? 1 : 0) * sprett(klem(p.v)) * st, hopp = gr2 ? bue((tid - grontT) / .35) * .25 : 0;
      sett(I.lys, i, X0 + p.x, p.y + .02, Z0 + p.z, 0, v * (1 + hopp * .2), v * (1 + hopp * .3), v); for (let c = 0; c < 3; c++) { const y = p.y + (2.35 + c * 1.15) * v * (1 + hopp * .3), a = paa[c] ? 1 + Math.sin(tid * 18) * .03 : 0; sett(glass, i * 3 + c, X0 + p.x, y, Z0 + p.z + .17 * v, 0, v); glass.setColorAt(i * 3 + c, KF.set(LF[c][0])); sett(glo, i * 3 + c, X0 + p.x, y, Z0 + p.z + .18 * v, 0, v * a * 1.01); glo.setColorAt(i * 3 + c, KF.set(LF[c][1]).multiplyScalar(2.1)); } }); glass.instanceColor.needsUpdate = glo.instanceColor.needsUpdate = true;
  }
  const lysP = [0, 1].map(i => ({ x: G.lys[i]?.[0] || 0, y: G.lys[i]?.[3] || 0, z: G.lys[i]?.[1] || 0, v: 1, st: G.lys[i]?.[2] || 1 }));

  // ------------------------------ navneplatene foran banene ------------------------------
  const PB = 1100, PH = 118, stjerneTegn = (x, cx, cy, q, full) => { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, w = i % 2 ? q * .46 : q; x.lineTo(cx + Math.cos(a) * w, cy + Math.sin(a) * w); } x.closePath(); x.lineJoin = 'round'; if (full) { x.fillStyle = '#ffc928'; x.fill(); x.lineWidth = 5; x.strokeStyle = '#fff2c0'; x.stroke(); } else { x.fillStyle = '#00000055'; x.fill(); x.lineWidth = 4; x.strokeStyle = '#ffffff66'; x.stroke(); } };
  function plate(b) {
    const d = b.d, i0 = m.f === 'i', L = [0, 1].map(j => { const p = d.p[j] ? k.spillere.get(d.p[j])?.p : null, vant = d.fe === j + 1, tapte = d.fe && d.fe < 3 && !vant; return { navn: p?.navn || 'Kullnissen', tr: b.vis?.tr[j] ?? d.tr[j], gull: vant, svak: tapte || d.fe === 3, sum: d.fe ? (vant ? (d.p[j] ? '+' + k.nb(d.fikk) : 'Vant') : d.fe === 3 ? 'Uavgjort' : d.mistet ? '−' + k.nb(d.mistet) : '') : i0 && d.p[j] ? '+' + k.nb(d.sum[j]) : '', klar: !d.fe && m.f === 'v' && !b.flyr && d.klar[j] && d.p[j] }; }), n = JSON.stringify([L, d.x, i0]); if (b.ln === n) return; b.ln = n;
    if (!b.sk) { const c = document.createElement('canvas'); c.width = PB; c.height = PH; b.sk = k.skilt(['A']); b.sk.material.map.dispose(); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; b.sk.material = new T.SpriteMaterial({ map: t, depthTest: false, depthWrite: false, fog: false, toneMapped: false }); b.sk.renderOrder = 6; gr.add(b.sk); }
    const c = b.sk.material.map.image, x = c.getContext('2d'); x.clearRect(0, 0, PB, PH); x.textBaseline = 'middle';
    L.forEach((q, j) => {
      const x0 = j ? PB / 2 + 34 : 4, w = PB / 2 - 38, g = x.createLinearGradient(0, 0, 0, PH); if (q.gull) { g.addColorStop(0, '#ffe07a'); g.addColorStop(1, '#ffb916'); } else if (q.svak) { g.addColorStop(0, '#2a3263'); g.addColorStop(1, '#1a2048'); } else { g.addColorStop(0, j ? '#1f8f5c' : '#c91f38'); g.addColorStop(1, j ? '#0f5a38' : '#86122a'); }
      x.fillStyle = '#0d1136'; x.beginPath(); x.roundRect(x0, 4, w, PH - 8, 44); x.fill(); x.fillStyle = g; x.beginPath(); x.roundRect(x0 + 6, 10, w - 12, PH - 20, 38); x.fill(); const tx = q.gull ? '#1c1430' : '#fff', inn = j ? x0 + 34 : x0 + w - 34, uten = j ? x0 + w - 30 : x0 + 30; let br = 0;
      if (q.sum) { x.font = "400 50px 'Titan One',sans-serif"; x.textAlign = j ? 'left' : 'right'; x.fillStyle = q.gull ? '#1c1430' : q.svak ? '#c9d2f5' : '#ffd24a'; x.fillText(q.sum, inn, PH / 2 + 3); br = x.measureText(q.sum).width + 22; } else { for (const c2 of [0, 1]) stjerneTegn(x, inn + (j ? 1 : -1) * (c2 * 62 + 20), PH / 2 + 2, 27, q.tr > (j ? c2 : 1 - c2)); br = 128; }
      let px = 52, t = q.navn; const maks = w - 66 - br - (q.klar ? 44 : 0); x.textAlign = j ? 'right' : 'left'; for (; px > 34; px -= 2) { x.font = `800 ${px}px Figtree,sans-serif`; if (x.measureText(t).width <= maks) break; } while (x.measureText(t).width > maks && t.length > 2) t = t.replace(/…$/, '').slice(0, -1).trimEnd() + '…'; x.fillStyle = tx; x.fillText(t, uten, PH / 2 + 3);
      if (q.klar) { const kx = uten + (j ? -1 : 1) * (x.measureText(t).width + 30); x.fillStyle = '#fff'; x.beginPath(); x.arc(kx, PH / 2, 19, 0, 7); x.fill(); x.strokeStyle = '#17794c'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(kx - 8, PH / 2 + 1); x.lineTo(kx - 2, PH / 2 + 8); x.lineTo(kx + 9, PH / 2 - 7); x.stroke(); }
    });
    if (d.x) { x.fillStyle = '#0d1136'; x.beginPath(); x.arc(PB / 2, PH / 2, 57, 0, 7); x.fill(); const g = x.createLinearGradient(0, 0, 0, PH); g.addColorStop(0, '#ffe07a'); g.addColorStop(1, '#ffae00'); x.fillStyle = g; x.beginPath(); x.arc(PB / 2, PH / 2, 50, 0, 7); x.fill(); x.fillStyle = '#1c1430'; x.font = "400 56px 'Titan One',sans-serif"; x.textAlign = 'center'; x.fillText('x2', PB / 2, PH / 2 + 3); }
    b.sk.material.map.needsUpdate = true;
  }
  function platene() {
    if (!kam || slutt) { if (slutt) for (const b of B) if (b.sk) b.sk.visible = false; return; } const th = Math.tan(kam.fov * Math.PI / 360);
    for (const b of B) { if (!b.d || !m) continue; plate(b); const paa = !b.skjult && !/^(fok|ferdig)/.test(naa) && (!naa.startsWith('vs') || B[+naa.slice(2)] === b) && (naa !== 'duell' || b.d.fe === 0) && (naa !== 'mork' || b.d.fe === 0 || !!b.akt?.duell); b.sk.visible = paa; if (!paa) continue; plateSted(b, 0, p1); p2.copy(p1).applyMatrix4(kam.matrixWorldInverse); const dyp = -p2.z, tak = dyp * th * kam.aspect * 2 * .8, w = Math.min(9.3 * s, tak); b.sk.position.copy(p1); b.sk.scale.set(w, w * PH / PB, 1); }
  }
  function kortene(tid) { // det hver av dem valgte
    const nr = [0, 0, 0]; if (kam) for (const b of B) { const A = b.akt; if (!A || A.duell || b.skjult) continue; const e = tid - A.t0, ut = A.fok ? A.klipp : A.T + .55; if (e > ut + .15) continue; A.v.forEach((v, j) => { const u = sprett(klem(e / .16)) * (1 - klem((e - ut) / .15)), i = v - 1, st = 1.45 * s * u * (N > 6 ? 1.2 : 1); W(b, (j ? 1 : -1) * (HX + 1.2), 2.45, .7, p1); O.position.copy(p1); O.quaternion.copy(kam.quaternion); O.scale.setScalar(Math.max(.0001, st)); O.updateMatrix(); kort[i].setMatrixAt(nr[i]++, O.matrix); }); }
    kort.forEach((q, i) => { q.count = nr[i]; q.visible = nr[i] > 0; q.instanceMatrix.needsUpdate = true; });
  }
  function smaating(dt, tid) {
    BI.forEach((q, i) => { if (q.liv <= 0) { if (q.s) { q.s = 0; sett(biter, i, 0, -9, 0, 0, 0); } return; } q.liv -= dt; q.vy -= 15 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < q.gulv && q.vy < 0) { q.y = q.gulv; q.vy *= -.25; q.vx *= .5; q.vz *= .5; } const st = q.s * klem(q.liv * 3); sett(biter, i, q.x, q.y, q.z, q.r + q.liv * 4, st, st, st, q.liv * 6); if (q.liv <= 0) q.s = 1; });
    // stjernen for et treff flyr fra den som ble truffet, og ned på navneplata til den som kastet
    SJ.forEach((q, i) => { if (!q || q.b.skjult) { if (q && tid - q.t0 > .9) SJ[i] = null; sett(stj, i, 0, -9, 0, 0, 0); return; } const u = (tid - q.t0) / .85; if (u >= 1) { SJ[i] = null; k.sprut(p3, 5, { farger: GULL, fart: 2.4, opp: 2, liv: .5, str: .16, glod: 2.2 }); return; } const g = glatt(u), sx = q.w ? 1 : -1; if (naa.startsWith('fok')) W(q.b, sx * HX, 4.4, .3, p2); else plateSted(q.b, sx * (1.05 + (q.n > 1 ? 0 : .5)), p2); p3.lerpVectors(q.fra, p2, g); p3.y += bue(u) * 2.6 * s; const st = .52 * s * sprett(klem(u * 4)) * (1 - .45 * klem((u - .75) / .25)); sett(stj, i, p3.x, p3.y, p3.z, tid * 7, st); });
    publ = Math.max(0, publ - dt * .8); PU.forEach((p, i) => { const q = tilsk[i % 2], a = tid * (publ > .1 ? 11 : 2.2) + p.f, hy = publ > .02 ? Math.abs(Math.sin(a)) * .55 * publ : Math.abs(Math.sin(a)) * .05; sett(q, i >> 1, X0 + p[0], p.y + hy, Z0 + p[1], p[2] + Math.sin(a * .5) * .12, p.s, p.s * (1 + Math.sin(a * 2) * .03), p.s, 0, Math.sin(a) * .07); });
    const vil = m && m.f === 'v' && m.n >= STORM && !slutt ? 1 : 0; stormen = mot(stormen, vil, dt, 1.5); driv.visible = stormen > .03; if (driv.visible) { const { l } = k.bilde; flak.forEach((q, i) => { q[0] += (9 + q[3] * 9) * dt; if (q[0] > 20) q[0] -= 40; sett(driv, i, l.x + q[0], q[1] * (1 + G.topp * .1) + Math.sin(tid * 2 + i) * .5, l.z + q[2], 0, .13 * stormen * q[3], .06 * stormen, .06 * stormen); }); }
  }
  let stem = '';
  function lyset() { // stemning og lyskastere følger det som skjer
    if (!m || slutt) return; const t = k.tid, A = fok?.akt, sen = m.f === 'v' && A && naa.startsWith('fok'), en = m.f === 't' ? B.filter(b => b.d && !b.skjult && (b.d.fe === 0 || b.akt?.duell)) : []; const ny = sen ? (t - A.t0 < A.T ? 'spenn' : fok.seier ? 'gull' : 'vanlig') : m.f === 't' ? (m.tk < 3 ? 'morke' : 'spenn') : m.f === 's' ? 'gull' : m.f === 'i' && m.r ? 'fest' : m.f === 'v' && m.n >= STORM ? 'rom' : 'vanlig'; if (ny !== stem) { stem = ny; k.stemning(ny); }
    if (sen) { const w = A.ut === 2 ? 1 : 0, a = W(fok, (w ? 1 : -1) * HX, 0, 0), o = W(fok, (w ? -1 : 1) * (HX + .4), 0, 0); k.lyskaster(0, a, { farge: '#ffe2b0', styrke: .85, bredde: 1.7 * s }); k.lyskaster(1, o, { farge: t - A.t0 < A.T ? '#9cc4ff' : '#fff2cf', styrke: 1, bredde: 1.8 * s }); k.lyskaster(2, null); k.lyskaster(3, null); }
    else if (m.f === 't') { const l = []; for (const b of en.slice(0, 2)) for (const j of [0, 1]) l.push(W(b, (j ? 1 : -1) * HX, 0, 0)); [0, 1, 2, 3].forEach(i => k.lyskaster(i, l[i] || null, { farge: '#fff0cc', styrke: 1, bredde: 1.75 * s })); }
    else { const hb = m.hv >= 0 && m.f === 'v' ? B[m.hv] : null; k.lyskaster(0, hb ? W(hb, -HX, 0, 0) : null, { farge: '#ffd98a', styrke: .5, bredde: 1.9 * s }); k.lyskaster(1, hb ? W(hb, HX, 0, 0) : null, { farge: '#ffd98a', styrke: .5, bredde: 1.9 * s }); k.lyskaster(2, null); k.lyskaster(3, null); }
  }

  // ------------------------------ fasiten: mesteren løfter den gylne snøballen ------------------------------
  function byggFasit() {
    const re = S.fasit?.rekke || k.S.fasit.rekke, n = re.length, pall = new T.Mesh(D.duell_pall, mat), gull = new T.Mesh(D.duell_gull, mat); for (const o of [pall, gull]) { o.castShadow = o.receiveShadow = true; gr.add(o); } pall.position.set(X0, 0, Z0 + FZ); F = { t0: k.tid, gull, l: [] }; const c0 = re[0]?.[1] > 0 ? 0 : -1;
    for (const f of FI.values()) { f.b = null; if (!f.pid) vis(f, false); }
    re.forEach(([pid, sum, seiere], i) => {
      const f = figur(pid, B[0], 0); if (!f) return; f.reise = null; f.P = {}; f.rz = 0; f.fart = 1; let x, z, st = STR; if (i === c0) { x = 0; z = 0; st = 1.55; } else { const j = i - (c0 + 1), r1 = n - (c0 + 1), per = r1 > 22 ? 14 : r1 > 12 ? 12 : 10, rad = Math.floor(j / per), ir = Math.min(per, r1 - rad * per), iR = j % per, sd = iR % 2 ? 1 : -1, nr = iR >> 1; x = sd * (3.35 + nr * (r1 > 12 ? 1.55 : 1.85) + (rad % 2) * .75); z = 1.3 - nr * .42 - rad * 2.0; st = r1 > 12 ? 1.0 : STR; }
      F.l.push({ f, i, x, z, st, sum, seiere, y: i === c0 ? 1.26 : 0, t: k.tid + .15 + Math.min(1.1, (n - i) * .09) }); f.skallMal = sum < 0 && i !== c0 ? 1 : 0; const a = f.a; a.skjul = false; a.visSkilt = n <= 16 || i < 6; a.linjer = n <= 16 ? [a.p.navn, (sum > 0 ? '+' : sum < 0 ? '−' : '') + k.nb(Math.abs(sum))] : [a.p.navn]; a.skala = st; f.sk.rot.scale.setScalar(st);
    });
    gull.visible = c0 === 0; if (S.fasit?.storst) { const [fra, til] = S.fasit.storst; F.storst = [fra, til]; }
  }

  const lys = { himmel: .5, mane: 1.5, front: .55, varm: 170, kant: 2.3 };
  return {
    lys,
    spor() { if (!m) { const v = vid(); k.kamera([X0 - 9, 4.2, Z0 + FZ + 15], [X0, 2.4 + G.topp * .4, Z0], 38, 2.2); for (const a of k.liste()) { a.skjul = true; a.visSkilt = false; a.sk.fall = 0; a.sk.pos.set(X0, 0, Z0 + ZB); a.sk.mal.copy(a.sk.pos); } void v; } },
    ramme(n) {
      const f0 = m?.f; m = n; mT = k.tid; if (n.r !== r) nyRunde(n); else { kobl(n, false); n.d.forEach((q, i) => { const b = B[i]; if (!b) return; b.d = dekod(q); b.flyr = b.akt && !b.akt.traff; if (!b.flyr && !(b.akt?.duell)) { b.d.b.forEach((antall, j) => { const l = b.ball[j], har = l.filter(x => x.paa).length; if (har !== antall && !b.d.fe) l.forEach((x, c) => { const p = c < antall ? 1 : 0; if (p && !x.paa) x.t = k.tid; x.paa = p; }); }); b.vis.b = [...b.d.b]; b.vis.tr = [...b.d.tr]; } if (b.d.fe && !b.seier && b.d.fe < 3) b.seier = { t0: k.tid - 2, v: b.d.fe - 1, sum: b.d.fikk, tap: b.d.mistet, mynt: 1 }; }); }
      if (n.f === 't' && f0 !== 't') tT = k.tid; for (const e of n.h || []) hendelse(e);
    },
    fasit(S2, skifte) {
      if (F) return; slutt = true; byggFasit(); k.stemning('fest'); k.lysshow(9, .8); k.fest(1); const p = [X0 + 2.2, 3.7, Z0 + FZ + 17.5], l = [X0, 3.45, Z0 + FZ]; naa = 'fasit'; k.kamera([X0 - 3, 2.2, Z0 + FZ + 10], [X0, 3.6, Z0 + FZ], 36, 1.4); if (skifte !== false) k.klippTil(); k.kamera(p, l, 36, 1.1);
      if (S2.fasit.rekke[0]?.[1] > 0) k.konfetti(V3(X0, 4.5, Z0 + FZ), 260); k.slag(.7); publ = 1;
    },
    steg(dt, tid) {
      if (slutt) {
        const [mester] = F.l; for (const q of F.l) {
          const { f } = q, u = klem((tid - q.t) / .55), en = q.i === 0 && q.y > 0; f.vend = en ? Math.sin(tid * .8) * .2 : -klem(q.x / 9, -1, 1) * .45; f.modus = en ? 'ro' : f.skallMal ? 'trist' : q.sum > 0 ? 'jubel' : 'ro'; f.P = en && u >= 1 ? { loft: 1 } : {}; f.skall = f.skallMal ? mot(f.skall, u >= 1 ? 1 : 0, dt, 10) : 0; f.rz = 0; plasser(f, X0 + q.x, q.y + (1 - u * u) * 7 + (en ? Math.abs(Math.sin(tid * 4)) * .1 : 0), Z0 + FZ + q.z, q.st); f.a.skala = q.st; f.a.skjul = u <= 0; f.a.loft = en ? 1.75 : f.skallMal ? .55 : 0;
          if (u >= 1 && !q.ned) { q.ned = 1; f.sk.trykk = 1; k.sprut(f.sk.pos, 10, { farger: SNO, fart: 2, opp: 2, liv: .6, str: .3, glod: 1 }); if (en) { k.slag(.5); k.rist(.3); } if (f.skallMal) snosky(V3(f.sk.pos.x, 1, f.sk.pos.z), false, false); }
        }
        if (F.gull.visible && mester) { const { f } = mester, st = mester.st; F.topp ??= Math.max(1.55, new T.Box3().setFromObject(f.sk.hode).max.y - f.sk.rot.getWorldPosition(p2).y - .1 * st); F.gull.position.set(f.sk.pos.x, f.sk.pos.y + F.topp + Math.sin(tid * 4) * .02, f.sk.pos.z + .1); F.gull.rotation.y = tid * 1.3; F.gull.scale.setScalar(1.18 * sprett(klem((tid - mester.t - .3) / .5))); if (Math.random() < dt * 16) k.sprut(p1.copy(F.gull.position).add(p2.set(0, 1, 0)), 1, { farger: GULL, fart: 2.2, opp: 1.2, liv: 1, tyngde: 1.5, str: .2, glod: 2.4, spre: 1.4 }); }
        if (F.storst && tid - F.t0 > 2.6) { const [fra, til] = F.storst.map(p => k.spillere.get(p)); F.storst = null; if (fra && til) k.mynter(fra, til, 34, { tid: 1, hoyde: 4, str: .62, mellom: .05 }); } if (tid - F.t0 > 4.6 && !F.konf) { F.konf = 1; if (F.gull.visible) for (const sd of [-5, 5]) k.konfetti(V3(X0 + sd, 1, Z0 + FZ + 1), 90); publ = 1; }
      } else { regi(); banene(dt, tid); lyset(); }
      if (slutt) { const q = B.some(b => b.d); for (const b of B) if (!q) for (const l of [I.brett, I.gjerde, ...I.tarn, ...I.vern]) sett(l, b.i, X0 + b.x + (l === I.tarn[0] ? -3.66 * s : l === I.tarn[1] ? 3.66 * s : l === I.vern[0] ? -HX * s : l === I.vern[1] ? HX * s : 0), b.y + .1, Z0 + b.z - (I.tarn.includes(l) ? 1.2 * s : 0), 0, s * (I.tarn.includes(l) ? .86 : 1)); }
      for (const f of FI.values()) if (!f.a && f.sk.rot.visible) f.sk.steg(tid, dt);
      kortene(tid); platene(); smaating(dt, tid);
    },
    rydd() { for (const f of FI.values()) { delete f.sk.steg; f.sk.rot.rotation.order = 'XYZ'; f.kropp.removeFromParent(); f.hode.removeFromParent(); f.sk.av.visible = f.sk.ah.visible = true; } },
  };
};
