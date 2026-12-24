// Reinsdyrløpet i 3D: stallen med oddstavla, heietoget som følger feltet, portalen av sukkerstenger og målfotoet. Dyrene selv bor i dyr3d.js.
// Serveren har kjørt løpet på forhånd. Her blir det regissert: hvert øyeblikk har sitt kamera, og kastene går i bue fra den som kastet.
import { DYR, MOSE, BJELLE, odds as od } from './dyr.js';
import { LENGDE, TUER } from './lop.js';
import { lagDyr, krans } from './dyr3d.js';

const START = 3, MAL = START + LENGDE, PORTAL = MAL + 3.2, SKINNER = 84.3, MIDT = 91.4, PI = Math.PI; // verdens-x for start, mål og portal, og z for togskinnene og midten av feltet
const BANER = [2, 3, 5, 1, 4, 0], BZ = d => 96.1 - 1.9 * BANER[d]; // de små dyrene løper nærmest kameraet, så ingen blir borte bak de store
const SX = -13.5, SZ = 88.6, GULV = .55, BB = 1.95; // midten av stallen, døråpningen, gulvet og bredden på hvert rom
const PX = MAL + 7.6, PZ = 91; // seierspallen, midt mellom portalene
const GULL = ['#ffc928', '#fff2c0'], SNO = ['#ffffff', '#dfeaff'];

export default (k, S) => {
  const { T, V3, del, smelt, mat, deler, mot, klem } = k, info = S.spor?.lek || { odds: S.fasit?.odds || [2, 2, 2, 2, 2, 2], tuer: TUER, nr: S.fasit?.nr || 0 }, svak = k.kvalitet >= 2, siste = info.nr > 0, O = new T.Object3D(), F1 = new T.Color();
  const gr = () => { const g = new T.Group(); k.gruppe.add(g); return g; }, stall = gr(), bane = gr(), tog = gr(), pall = gr();
  const ting = (g, n, p = [0, 0, 0], ry = 0, s = 1) => { const m = new T.Mesh(typeof n === 'string' ? deler['rein_' + n] : n, mat); m.position.set(...p); m.rotation.y = ry; m.scale.setScalar(s); m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  const inst = (g, geo, n, skygge = true, stoff = mat) => { const m = new T.InstancedMesh(typeof geo === 'string' ? deler['rein_' + geo] : geo, stoff, n); m.castShadow = m.receiveShadow = skygge; m.frustumCulled = false; g.add(m); return m; };
  const sett = (m, i, x, y, z, { rx = 0, ry = 0, rz = 0, s = 1 } = {}) => { O.position.set(x, y, z); O.rotation.set(rx, ry, rz); Array.isArray(s) ? O.scale.set(...s) : O.scale.setScalar(s); O.updateMatrix(); m.setMatrixAt(i, O.matrix); m.instanceMatrix.needsUpdate = true; };
  const flate = (g, b, h, px, tegn, p, ry = 0) => { const c = document.createElement('canvas'); c.width = px; c.height = Math.round(px * h / b); const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; tegn(x, c.width, c.height); const m = new T.Mesh(new T.PlaneGeometry(b, h), new T.MeshBasicMaterial({ map: t, transparent: true, fog: false, color: '#e8e8e8' })); m.position.set(...p); m.rotation.y = ry; g.add(m); return { m, ny: f => { f(x, c.width, c.height); t.needsUpdate = true; } }; };
  const skrift = (x, t, px, py, str, farge, maks = 1e4, kant = 0) => { x.font = `400 ${str}px 'Titan One',sans-serif`; const b = x.measureText(t).width; if (b > maks) x.font = `400 ${str * maks / b}px 'Titan One',sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (kant) { x.lineJoin = 'round'; x.lineWidth = kant; x.strokeStyle = '#2a0f1c'; x.strokeText(t, px, py); } x.fillStyle = farge; x.fillText(t, px, py); };

  // --- Stallen ---
  const bx = d => SX + (d - 2.5) * BB, rom = inst(stall, 'boks', 6), dor = inst(stall, 'dor', 6), pynt = inst(stall, 'dorpynt', 6), stolper = inst(stall, 'stolpe', 7);
  for (let i = 0; i < 7; i++) { if (i < 6) { for (const m of [rom, dor, pynt]) sett(m, i, bx(i), GULV, SZ); dor.setColorAt(i, F1.set(DYR[i].farge).lerp(new T.Color('#ffffff'), .06)); } sett(stolper, i, SX + (i - 3) * BB, GULV, SZ); }
  ting(stall, 'sokkel', [SX, 0, SZ + .1]); ting(stall, 'tak', [SX, 6.0, SZ]); ting(stall, 'tavle', [SX, 4.84, SZ + .15]);
  const vist = [0, 0, 0, 0, 0, 0], tegnTavle = x => { // den store tavla: nummer, navn og hvor mye du får igjen
    x.clearRect(0, 0, 2016, 278); for (let d = 0; d < 6; d++) {
      const X = d * 336, q = DYR[d]; x.fillStyle = '#1b0e16'; x.fillRect(X, 0, 336, 278); const g = x.createLinearGradient(0, 0, 0, 278); g.addColorStop(0, 'rgba(255,170,80,.16)'); g.addColorStop(1, 'rgba(255,170,80,.02)'); x.fillStyle = g; x.fillRect(X, 0, 336, 278);
      x.fillStyle = q.farge; x.beginPath(); x.roundRect(X + 20, 16, 296, 76, 22); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(X + 60, 54, 29, 0, 7); x.fill(); skrift(x, d + 1, X + 60, 57, 44, q.mork); skrift(x, q.kort.toUpperCase(), X + 202, 57, 42, '#fff', 206);
      if (vist[d]) { const t = od(vist[d]), b = t.length > 2 ? 142 : 160; skrift(x, t, X + 148, 186, b, '#ffd24a', 220); x.font = "400 70px 'Titan One',sans-serif"; skrift(x, '×', X + 282, 196, 84, '#ff9d3c'); }
    }
  };
  const tavle = flate(stall, 11.76, 1.62, 2016, tegnTavle, [SX, 4.84, SZ + .285]), PP = [];
  for (let i = 0; i <= 28; i++) PP.push([-6 + i * 12 / 28, .93], [6 - i * 12 / 28, -.93]); for (const y of [-.47, 0, .47]) PP.push([-6, y], [6, -y]);
  const paere = inst(stall, new T.SphereGeometry(.075, 10, 8), PP.length, false, new T.MeshBasicMaterial({ fog: false })); PP.forEach(([x, y], i) => { sett(paere, i, SX + x, 4.84 + y, SZ + .40); paere.setColorAt(i, F1.set('#ffb648')); });

  // --- Løypa: skinner, fakler, portaler, målstrek og de fristende mosetuene ---
  const gjenta = (geo, n, per, forst, legg, skygge = true, stoff = mat) => { const I = inst(bane, geo, n, skygge, stoff); let sist = null; return cx => { const o = Math.round((cx - forst) / per); if (o === sist) return; sist = o; for (let i = 0; i < n; i++) { legg(I, i, forst + (o + i - (n >> 1)) * per); } }; }; // rekvisitter langs løypa flyttes med kameraet, så noen få rekker til alt
  const skinne = new T.Mesh(smelt([-.55, .55].map(z => del(new T.BoxGeometry(210, .11, .09), '#6d7390', [70, .17, SKINNER + z]))), mat); skinne.receiveShadow = true; bane.add(skinne);
  const glans = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,170,80,.75)'); g.addColorStop(.4, 'rgba(255,130,50,.28)'); g.addColorStop(1, 'rgba(255,110,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }); })();
  const lysflekk = new T.PlaneGeometry(8.4, 8.4).rotateX(-PI / 2), FP = 9, F0 = MAL + 6, FZ = 81.6; // faklene står bare bak løypa, for foran ville de stått midt i bildet
  const ruller = [gjenta('sville', svak ? 40 : 64, .92, 0, (I, i, x) => sett(I, i, x, 0, SKINNER), false), gjenta('fakkel', 12, FP, F0, (I, i, x) => sett(I, i, x, 0, FZ)), gjenta('flamme', 12, FP, F0, (I, i, x) => sett(I, i, x, 1.86, FZ, { s: 1.25 }), false), gjenta(lysflekk, 12, FP, F0, (I, i, x) => sett(I, i, x, .09, FZ + 1.2), false, glans),
    gjenta(del(new T.CylinderGeometry(.06, .08, 4.2, 8), '#8a4a24', [0, 2.1, 0]), 10, 8, 2, (I, i, x) => sett(I, i, x, 0, 81.9), false), gjenta(del(new T.SphereGeometry(.17, 12, 9), '#ffc93c', [0, 4.25, 0]), 10, 8, 2, (I, i, x) => sett(I, i, x, 0, 81.9), false), gjenta('vimpel', 10, 8, 2, (I, i, x) => sett(I, i, x, 4.1, 81.95, { s: [2, 1.9, 1.9] }), false)]; // stolper med vimpler bak toget;
  const buer = inst(bane, 'portal', 4), skilter = inst(bane, 'skilt', 2); sett(buer, 0, START - 3.4, 0, 90, { s: [.85, .74, 1] }); sett(buer, 1, START - 3.4, 0, 90, { ry: PI, s: [.85, .74, 1] }); sett(buer, 2, PORTAL, 0, 90); sett(buer, 3, PORTAL, 0, 90, { ry: PI });
  sett(skilter, 0, START - 3.4, 5.1, 90, { ry: PI / 2, s: .9 }); sett(skilter, 1, PORTAL, 7.0, 90, { ry: PI / 2 });
  for (const [t, x, y, s] of [['START', START - 3.4, 5.1, .9], ['MÅL', PORTAL, 7, 1]]) for (const r of [-1, 1]) flate(bane, 4.3 * s, 1.1 * s, 860, (c, w, h) => { c.clearRect(0, 0, w, h); skrift(c, t, w / 2, h * .54, h * .92, '#ffd24a', w, 16); }, [x + r * .17 * s, y, 90], r * PI / 2);
  const lampe = inst(bane, new T.SphereGeometry(.36, 20, 14), 3, false, new T.MeshBasicMaterial({ fog: false })), felg = inst(bane, del(new T.TorusGeometry(.4, .07, 8, 28), '#ffc93c', [0, 0, 0], 1, [0, PI / 2, 0]), 3); for (let i = 0; i < 3; i++) { sett(lampe, i, START - 3.2, 3.75, 90 + (1 - i) * 1.15); sett(felg, i, START - 3.1, 3.75, 90 + (1 - i) * 1.15); lampe.setColorAt(i, F1.set('#3a1420')); }
  const strek = [], hvitt = '#f4f8ff', svart = '#1c1430'; for (let i = 0; i < 20; i++) for (let j = 0; j < 2; j++) strek.push(del(new T.BoxGeometry(.36, .02, .74), (i + j) & 1 ? svart : hvitt, [MAL + .18 + j * .36, .075, 82.9 + i * .75])); for (let i = 0; i < 10; i++) strek.push(del(new T.BoxGeometry(.14, .02, 14.6 / 10), '#e0322f', [START, .07, 82.8 + (i + .5) * 1.46]));
  for (let b = 0; b <= 6; b++) strek.push(del(new T.BoxGeometry(LENGDE, .012, .06), '#8fb0e6', [START + LENGDE / 2, .06, 97.05 - b * 1.9])); // banene
  const st = new T.Mesh(smelt(strek), mat); st.receiveShadow = true; bane.add(st);
  const mose = inst(bane, 'mose', 3), plakat = [['GODE', 'MOSE!'], ['MER', 'MOSE!'], ['SISTE', 'MOSE!']]; info.tuer.forEach((x, i) => { sett(mose, i, START + x, 0, BZ(MOSE), { ry: .0 }); flate(bane, 1.36, .44, 340, (c, w, h) => { c.clearRect(0, 0, w, h); skrift(c, plakat[i].join(' '), w / 2, h * .54, h * .62, '#3b1c0e', w * .96); }, [START + x + .1, 1.4, BZ(MOSE) - .3]); });
  const apparat = ting(bane, 'apparat', [MAL + .4, 0, 82.95], 0, 1.05);

  // --- Heietoget: alle spillerne følger feltet på en tribune ---
  const antall = S.spillere?.length || 7, VOGNER = antall <= 4 ? 1 : antall <= 16 ? 2 : 3, RADER = antall <= 8 ? 1 : 2, PER = Math.ceil(antall / (VOGNER * RADER)), dx = Math.min(1.12, 4.3 / PER), FS = Math.min(.84, dx * .76);
  const lok = ting(tog, 'lok'), vogner = inst(tog, 'vogn', VOGNER), hjul = inst(tog, 'hjul', 6 + VOGNER * 4), vx = i => ((VOGNER - 1) / 2 - i) * 5.0; let tx = START - 1, rull = 0, royk = 0;
  const sete = i => { const v = Math.floor(i / (PER * RADER)), j = i % (PER * RADER), rad = Math.floor(j / PER), iv = Math.min(PER * RADER, antall - v * PER * RADER), ir = Math.min(PER, iv - rad * PER); return [vx(v) + (j % PER - (ir - 1) / 2) * dx, rad ? 1.55 : 1.05, rad ? -.52 : .42]; };
  const stegTog = (dt, t) => {
    const hopp = Math.abs(Math.sin(rull * 1.7)) * .035; tog.position.set(tx, .12, SKINNER); lok.position.set(vx(0) + 4.42, hopp * .8, 0);
    for (let i = 0; i < VOGNER; i++) sett(vogner, i, vx(i), Math.abs(Math.sin(rull * 1.7 + 1 + i)) * .035, 0); const lx = vx(0) + 4.42; let n = 0;
    for (const z of [.62, -.62]) { for (const x of [-.95, .1, 1.1]) sett(hjul, n++, lx + x, .42, z, { rz: -rull / .41, ry: z < 0 ? 0 : 0 }); for (let i = 0; i < VOGNER; i++) for (const x of [-1.55, 1.55]) sett(hjul, n++, vx(i) + x, .42, z * 1.35, { rz: -rull / .41 }); }
    if ((royk -= dt) < 0 && tog.visible) { royk = .11; k.sprut(V3(tx + lx + 1.38, 2.95, SKINNER), 1, { farger: ['#e6ecff', '#ffffff'], fart: .35, opp: 2.1, liv: 1.7, tyngde: -.4, str: .95, glod: .75, spre: .2, brems: .97 }); }
  };

  // --- Dyrene, med navn over hodet og en stjerne til den som leder ---
  const D = DYR.map((_, d) => lagDyr(k, d, k.gruppe)), plate = DYR.map((q, d) => { const c = document.createElement('canvas'); c.width = 400; c.height = 104; const x = c.getContext('2d'); x.fillStyle = 'rgba(20,10,30,.55)'; x.beginPath(); x.roundRect(4, 8, 392, 94, 47); x.fill(); x.fillStyle = q.farge; x.beginPath(); x.roundRect(4, 2, 392, 92, 46); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(50, 48, 37, 0, 7); x.fill(); skrift(x, d + 1, 50, 52, 58, q.mork); skrift(x, q.kort, 238, 52, 50, '#fff', 280); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthWrite: false, depthTest: false, fog: false, toneMapped: false })); s.layers.set(1); s.renderOrder = 4; s.visible = false; k.gruppe.add(s); return s; });
  const leder = new T.Mesh(k.stjerneGeo, new T.MeshBasicMaterial({ color: new T.Color('#ffd257').multiplyScalar(1.7) })); leder.scale.setScalar(.01); k.gruppe.add(leder);
  ting(pall, 'podium', [PX, 0, PZ]);

  // --- Kast: gulrøtter og snøballer i bue fra den som kastet ---
  const KN = 10, gul = inst(k.gruppe, 'gulrot', KN), gull = inst(k.gruppe, deler.rein_gulrot.clone(), KN), snoen = inst(k.gruppe, 'snoball', KN), ALT = [gul, gull, snoen], luft = Array.from({ length: KN }, () => null), MU = V3(0, 0, 0); let kn = 0;
  { const c = gull.geometry.attributes.color, a = F1.set('#ffc93c'); for (let i = 0; i < c.count; i++) if (c.getX(i) > c.getY(i) * 1.8 && c.getZ(i) < c.getX(i) * .12) c.setXYZ(i, a.r, a.g, a.b); } // gullgulroten til den som ligger sist
  ALT.forEach(I => { for (let i = 0; i < KN; i++) sett(I, i, 0, -9, 0, { s: .001 }); });
  const kast = (h, hva) => { const a = k.spillere.get(h.p); kn = (kn + 1) % KN; luft[kn] = { a, d: h.d, hva, gull: h.gull, t0: k.tid, r: Math.random() * 6, fra: a ? V3(a.sk.pos.x, a.sk.pos.y + 1.6 * FS, a.sk.pos.z + .3) : V3(D[h.d].x, 6, SKINNER) }; if (a) { a.sk.hoppOpp(5); a.kaster = k.tid + 1.6; } };
  const stegKast = t => { for (let i = 0; i < KN; i++) {
    const q = luft[i]; if (!q) continue; const u = klem((t - q.t0) / .55), I = q.hva === 'b' ? snoen : q.gull ? gull : gul; D[q.d].mule(MU, q.hva === 'b' ? .35 : 0);
    if (u >= 1) { luft[i] = null; sett(I, i, 0, -9, 0, { s: .001 }); if (q.hva === 'b') { D[q.d].truffet = klokke; k.sprut(MU, 34, { farger: SNO, fart: 4.6, opp: 2.4, liv: .9, tyngde: 9, str: .30, glod: 1.05 }); } else { D[q.d].nam = klokke; ivrig[q.d] = t + (q.gull ? 2.4 : 1.6); k.sprut(MU, q.gull ? 40 : 20, { farger: q.gull ? GULL : ['#ff8a2a', '#ffc27a', '#6ed04a'], fart: 3.4, opp: 2.6, liv: .8, tyngde: 8, str: .2, glod: q.gull ? 2 : 1.3 }); } continue; }
    const x = q.fra.x + (MU.x - q.fra.x) * u, z = q.fra.z + (MU.z - q.fra.z) * u, y = q.fra.y + (MU.y - q.fra.y) * u + Math.sin(u * PI) * 1.9; sett(I, i, x, y, z, { rx: t * 9 + q.r, rz: -t * 11, s: (q.hva === 'b' ? 1.25 : q.gull ? 1.25 : 1) * Math.min(1, u * 6 + .3) }); if (q.gull || q.hva === 'b') k.sprut(MU.set(x, y, z), 1, { farger: q.gull ? GULL : SNO, fart: .4, opp: 0, liv: .5, tyngde: 2, str: .2, glod: q.gull ? 2.2 : 1 });
  } };

  // --- Regi ---
  let M = null, naa = 0, klokke = 0, fase = '', skudd = '', skuddT = 0, delT = 0, fx = START, W = 13, vr = 6, moseT = -9, moseX = 0, r0 = null, tent = -1, tavT = 0, malT = 0; const ivrig = [0, 0, 0, 0, 0, 0], FOK = V3(0, 1, MIDT), pris = V3(PX, 2.6, PZ + .4);
  const klipp = n => { skudd = n; skuddT = k.tid; nyttKlipp = true; }; let nyttKlipp = false;
  const kam = (p, l, fov, treg = 30) => { k.kamera(p, l, fov, treg); if (nyttKlipp) { nyttKlipp = false; k.klippTil(); } };
  const hoydeIBildet = q => { const { p, l, fov } = k.bilde, dx = l.x - p.x, dy = l.y - p.y, dz = l.z - p.z, h = Math.hypot(dx, dz), n = Math.hypot(h, dy), fram = ((q.x - p.x) * dx + (q.z - p.z) * dz) / h, opp = q.y - p.y; return (opp * h - fram * dy) / n / Math.max(.1, (fram * h + opp * dy) / n) / Math.tan(fov * PI / 360); }; // -1 nederst, 1 øverst
  const bredde = (b, avst) => Math.min(75, 2 * Math.atan(b / 2 / k.aspekt / avst) * 180 / PI); // synsvinkelen som gir en bestemt bredde i bildet, uansett skjermform
  const vis = (a, b, c, d) => { stall.visible = a; bane.visible = b; tog.visible = c; pall.visible = d; };
  const lyslinje = (i, f, s = 1) => { lampe.setColorAt(i, F1.set(f).multiplyScalar(s)); lampe.instanceColor.needsUpdate = true; };

  // Spillerne foran stallen: de som har satset, står foran dyret sitt
  const nr0 = new Map(), feltA = () => k.liste();
  const foranStallen = straks => {
    const L = feltA(), n = L.length, s = n <= 8 ? .74 : n <= 14 ? .62 : n <= 24 ? .52 : .42, kol = Array.from({ length: 6 }, () => []), ute = [];
    for (const a of L) { const v = M?.p?.[a.p.pid]; if (v && !nr0.has(a.p.pid)) nr0.set(a.p.pid, nr0.size); a.skala = s; a.visSkilt = false; v ? kol[v[0]].push(a) : ute.push(a); const ny = v ? v[0] : -1; if (a.dyr !== ny) { a.dyr = ny; if (v) a.landet = 0; } a.linjer = null; } // hvem som har satset på hva, står i fanene nederst
    kol.forEach((K, d) => { K.sort((a, b) => nr0.get(a.p.pid) - nr0.get(b.p.pid)); const per = s > .6 ? 2 : s > .5 ? 3 : 4, bb = Math.min(.92, 1.7 / per); K.forEach((a, i) => { const rad = Math.floor(i / per), ir = Math.min(per, K.length - rad * per); a.sk.mal.set(bx(d) + (i % per - (ir - 1) / 2) * bb, 0, SZ + 2.0 + rad * (.7 + s * .5)); a.sk.vend = 0; a.sk.fart = 8; if (!a.landet && Math.hypot(a.sk.mal.x - a.sk.pos.x, a.sk.mal.z - a.sk.pos.z) < .3) { a.landet = 1; a.sk.hoppOpp(5.5); } a.sk.modus = k.tid % 5 < 1.4 && a.landet ? 'jubel' : 'ro'; }); });
    ute.forEach((a, i) => { const b = Math.min(1.25, 10.8 / Math.max(1, ute.length - 1)); a.sk.mal.set(SX + (i - (ute.length - 1) / 2) * b, 0, SZ + 4.1); a.sk.vend = PI - .5 * Math.sign(a.sk.mal.x - SX || 1); a.sk.modus = 'ro'; });
    if (straks) for (const a of L) { a.sk.pos.copy(a.sk.mal); a.sk.rot.rotation.y = a.sk.vend; }
  };
  const iToget = t => feltA().forEach((a, i) => {
    const [x, y, z] = sete(i), d = M?.p?.[a.p.pid], heier = M?.hei?.includes(a.p.pid), plass = d >= 0 && M?.r ? M.r.indexOf(d) : 9; a.skala = FS; a.visSkilt = false; a.linjer = null;
    a.sk.pos.x = tx + x; a.sk.pos.z = SKINNER + z; a.sk.pos.y = y + .12 + Math.abs(Math.sin(rull * 1.7 + i)) * .03; a.sk.mal.copy(a.sk.pos); a.sk.vend = .38;
    const m = M?.s?.[d]; a.sk.modus = m === 'm' || m === 'n' ? 'skrem' : heier && plass < 6 ? 'jubel' : plass === 0 ? 'dans' : 'ro'; if (heier && Math.random() < .03) a.sk.hoppOpp(3.4);
  });

  const hendelse = h => {
    if (h.t === 'gulrot' || h.t === 'snoball') kast(h, h.t === 'gulrot' ? 'g' : 'b');
    else if (h.t === 'mose') { D[h.d].spiser = true; if (k.tid - moseT > 9 && k.tid - skuddT > 1.2 && !M.spurt && skudd === 'side') { moseT = k.tid; moseX = START + info.tuer[h.i]; klipp('mose'); } }
    else if (h.t === 'forbi') D[h.d].hopp = klokke + .06; else if (h.t === 'byks') { D[h.d].byks = klokke; k.sprut(V3(D[h.d].x - 1, .2, D[h.d].z), 24, { farger: ['#6fe6df', '#ffffff'], fart: 3, opp: 3, liv: .8, str: .22, glod: 1.6 }); }
    else if (h.t === 'snubl') { D[h.d].snubl = klokke; k.sprut(V3(D[h.d].x, .3, D[h.d].z), 60, { farger: SNO, fart: 4.5, opp: 3.2, liv: 1.1, tyngde: 8, str: .32, glod: 1.05 }); k.rist(.25); }
    else if (h.t === 'start') { for (let i = 0; i < 3; i++) lyslinje(i, '#3fe08c', 2.4); k.slag(.7); k.rist(.35); for (const q of D) k.sprut(V3(q.x - 1.8, .2, q.z), 26, { farger: SNO, fart: 3.6, opp: 2.6, liv: 1, tyngde: 7, str: .3, glod: 1.05 }); }
    else if (h.t === 'mal') { malT = malT || k.tid; if (h.n === 1) { k.konfetti(V3(MAL + 1, 4.6, 86), 90); k.konfetti(V3(MAL + 1, 4.6, 97), 90); } k.sprut(V3(MAL, 1, D[h.d].z), 26, { farger: [DYR[h.d].lys, '#ffffff'], fart: 4, opp: 3, liv: 1, str: .22, glod: 1.6 }); }
    else if (h.t === 'foto') { k.blink('#ffffff', 1); k.slag(.8); k.sprut(V3(MAL + .9, 2.9, 83.3), 30, { farger: ['#ffffff', '#fff2c0'], fart: 5, opp: 1, liv: .5, str: .3, glod: 3 }); }
  };

  const nyFase = n => { // fra velg til startstrek til løp
    fase = n; delT = k.tid; for (const q of D) Object.assign(q, { fri: false, vend: 0, y: .04, glad: 0, trist: 0, skrap: 0, spiser: false, se: 0, nikk: 0 });
    if (n === 'velg') { vis(true, false, false, false); D.forEach((q, d) => Object.assign(q, { fri: true, x: bx(d), z: SZ - .52, y: GULV + .06 + (d === BJELLE ? .24 : 0), vend: -PI / 2, v: 0 })); foranStallen(true); klipp('parade'); k.fokus(FOK, { bredde: 5.5, styrke: .9 }); }
    else { vis(false, true, true, false); D.forEach((q, d) => { q.z = BZ(d); if (n === 'klar') { q.x = START; q.v = 0; q.skrap = 1; } }); k.fokus(FOK, { bredde: 11, styrke: .8 }); if (n === 'klar') { tx = START - 1.5; klipp('klar'); for (let i = 0; i < 3; i++) lyslinje(i, '#3a1420'); } else if (skudd !== 'klar') klipp('side'); if (n === 'lop' && M) M.x.forEach((x, d) => { D[d].x = START + x; }); fx = START + Math.max(0, ...(M?.x || [0])) - 2; iToget(k.tid); }
  };

  const kamVelg = t => { // sveip langs hodene, og så hele tavla
    const u = t - delT, a = k.klem((u - .1) / 3.5), e = a * a * (3 - 2 * a), b = klem((u - 3.5) / 1.3), w = b * b * (3 - 2 * b), x = SX - 4.9 + 9.8 * e, bl = (p, q) => p.map((v, i) => v + (q[i] - v) * w), pust = klem((u - 4.8) / 10);
    kam(bl([x + .9, 2.75, SZ + 5.6], [SX, 4.35 - .1 * pust, SZ + 17 - .7 * pust]), bl([x, 2.35, SZ], [SX, 3.95, SZ]), (1 - w) * bredde(5.4, 5.6) + w * bredde(14.3, 17)); FOK.set(x * (1 - w) + SX * w, 2, SZ + .6 + w * .6); D.forEach((q, d) => { const s = klem(1 - Math.abs(q.x - x) / 1.6) * (1 - w); q.nikk = .16 * s - .06; q.se = -.26 * (q.x - SX) / 5 * w + .3 * Math.sin(t * .8 + d * 2.1) * (1 - s) * (.4 + .6 * w); });
  };
  // Klippene følger hvor langt dyrene er kommet, ikke bare klokka, så kameraet aldri blir stående igjen på en treg TV
  const kamLop = (dt, t) => {
    const f = M ? M.f : 1, sort = [...D].sort((a, b) => b.x - a.x), forst = sort[0].x, u = t - skuddT, sp1 = skudd === 'spurt', naer = sort.filter(q => q.x > forst - (sp1 ? 5 : 6.5)).slice(0, sp1 ? 3 : 4), sp = forst - naer.at(-1).x, lopt = forst - START;
    vr = mot(vr, M && !M.n ? Math.max(3, D.reduce((s, q) => s + q.v, 0) / 6) : 0, dt, 3); const fm = Math.min(MAL, forst - sp * .5 - 1.2); fx = klem(mot(fx + vr * f * dt, fm, dt, 2.6), fm - 1.5, fm + 1.5); W = mot(W, sp + (sp1 ? 5.8 : 7), dt, 1.6); fz = mot(fz, naer.reduce((s, q) => s + q.z, 0) / naer.length * .45 + Math.max(...naer.map(q => q.z)) * .55, dt, 1.8); // sikter mest på det nærmeste dyret i tetgruppa, så det ikke havner under fanene
   
    if (fase === 'klar') { const e = klem(u / 2.4); kam([START + 9.6 - 1.7 * e, 1.75 - .25 * e, 93.2], [START - .6, 1.95, 91.2], bredde(13.4, 10.6), 30); FOK.set(START - .6, 1, 91.4); return; }
    if (M?.las) { if (!['mal', 'etter'].includes(skudd)) klipp('mal'); if (skudd === 'mal' && M.n && f > .5 && lopt > LENGDE + 3.2) klipp('etter'); }
    else if (M?.spurt) { if (skudd !== 'spurt') klipp('spurt'); }
    else if (skudd === 'klar') { if (lopt > 15) klipp('side'); }
    else if (skudd === 'mose') { if (u > 1.45 || forst > moseF + 12) klipp('side'); else moseF ||= forst; }
    else if (skudd === 'front') { if (u > 2.8 || lopt > 80) klipp('side'); }
    else if (u > 2.2 && lopt > 50 && lopt < 64 && !frontT) { frontT = t; klipp('front'); }
    if (skudd !== 'mose') moseF = 0;
    if (skudd === 'klar') { const e = klem(lopt / 12); kam([forst + 7.9 - .5 * e, 1.5 + .4 * e, 93.2 + 1.2 * e], [forst - .6 - .8 * e, 1.5, 91.4], bredde(13.4 - 1.6 * e, 10.6 - 1.2 * e), 60); FOK.set(forst - 1, 1, 91.4); return; } // rygger foran feltet ut fra start
    if (skudd === 'mose') { kam([moseX + 2.7, 1.35, BZ(MOSE) + 5.2], [moseX - .25, .95, BZ(MOSE)], bredde(4.8, 5.8), 30); FOK.set(moseX, .8, BZ(MOSE)); return; }
    if (skudd === 'front') { kam([forst + 7.6 - u * .3, 2.3, fz + 3.4 - u * .6], [forst - 2, 1.45, fz], bredde(10.6, 9.8), 60); FOK.set(forst - 1.2, 1, fz); return; }
    if (skudd === 'mal') { const sv = Math.sin(k.tid * .23) * .7; if (M.foto) kam([MAL - sv, 6.6, MIDT + 12.8], [MAL - .9, 1.35, MIDT], bredde(10.2, 13.8), 60); else { const fx1 = Math.min(MAL + .4, forst); kam([fx1 + 9.4, 2.7, 92.4], [fx1 - 1.4, 1.45, MIDT], bredde(11.4, 10.6), 60); }; FOK.set(MAL, 1, MIDT); return; } // målfotoet tas fra siden, høyt nok til at alle seks banene synes. Ellers rygger vi foran dem over streken, midt i løypa, uten noe foran linsa
    if (skudd === 'etter') { const v = D[+M.r[0]], inn = v.z < MIDT ? 1 : -1, a = 6.4 - Math.min(1, u * .25); kam([v.x + a, 1.95, v.z + inn * .9], [v.x - .9, 1.5, v.z + inn * .7], bredde(6.6, a), 60); FOK.set(v.x - .6, 1.3, v.z); return; } // seierherren alene i bildet
    const gir = sp1 ? .44 : .36, hel = sp1 ? .21 : .24, fov = sp1 ? 30 : 33, R = Math.max(sp1 ? 10.6 : 11.6, W / (2 * Math.tan(fov * PI / 360) * k.aspekt)); kam([fx + Math.sin(gir) * Math.cos(hel) * R, 1.35 + Math.sin(hel) * R, fz + Math.cos(gir) * Math.cos(hel) * R], [fx, sp1 ? 1.5 : 1.7, fz - 1.2], fov, 60); FOK.set(fx, 1, fz);
  };
  let frontT = 0, moseF = 0, fz = MIDT;

  // Plasser en gruppe figurer i rader
  const still = (A, x, z, b, s, modus, vend = 0) => { const per = Math.max(1, Math.floor(b / (1.36 * s))); A.forEach((a, i) => { const rad = Math.floor(i / per), ir = Math.min(per, A.length - rad * per); a.skala = s; a.sk.mal.set(x + (i % per - (ir - 1) / 2) * Math.min(1.5 * s, b / ir), 0, z - rad * 1.05 * s); a.sk.pos.copy(a.sk.mal); a.sk.vend = vend; a.sk.rot.rotation.y = vend; a.etterpaa = modus; a.sk.modus = 'ro'; const g = F.gi[a.p.pid] || 0; a.visSkilt = false; a.linjer = [a.p.navn, g > 0 ? '+' + k.nb(g) : g < 0 ? '−' + k.nb(-g) : '0']; }); };
  let F = null, kr = null, delt = false;

  return {
    get lys() { return siste ? { himmel: .40, mane: 1.75, front: .5, varm: 250, kant: 2.5, varmFarge: '#ffb03a' } : { himmel: .44, mane: 1.9, front: .55, varm: 200, kant: 2.4 }; },
    spor(S, skifte) { if (siste) k.stemning('gull'); if (fase !== 'velg' && !M) nyFase('velg'); void S; void skifte; },
    ramme(m, S) {
      const for_ = M?.d; M = m; naa = k.tid; if (m.d !== for_) nyFase(['velg', 'klar', 'lop'][m.d]); for (const h of m.h || []) hendelse(h); void S;
    },
    steg(dt, tid, S) {
      const f = M && M.d === 2 && fase === 'lop' ? M.f : 1; klokke += dt * f; const t = tid;
      if (fase === 'velg') {
        foranStallen(false); for (const a of feltA()) a.skjul = t - delT < 3.7; kamVelg(t); // ingen går foran linsa mens vi sveiper langs hodene
        const u = t - delT, n = PP.length, L = svak ? 0 : 1; if (t > tavT) { let ny = false; for (let d = 0; d < 6; d++) { const klar = 1.0 + d * .42; const v = u > klar ? info.odds[d] : L && u > .3 ? [2, 5, 3.5, 8, 11, 4, 6.5][Math.floor(t * 14 + d * 3) % 7] : 0; if (v !== vist[d]) { vist[d] = v; ny = true; } } if (ny) tavle.ny(tegnTavle); tavT = t + .07; }
        for (let i = 0; i < n; i++) { const p = (i / n * 6 + t * .9) % 1, s = u < 3.4 ? (Math.sin(t * 9 + i * 1.7) > 0 ? 1.7 : .4) : .55 + 1.5 * Math.pow(Math.max(0, Math.cos(p * PI * 2)), 3); paere.setColorAt(i, F1.set(i % 2 ? '#ffb648' : '#ff7a4a').multiplyScalar(s)); } paere.instanceColor.needsUpdate = true;
      } else if (fase === 'klar' || fase === 'lop') {
        if (fase === 'klar') { const u = t - delT, n = Math.floor(u / .8); if (n !== tent && n < 3) { tent = n; for (let i = 0; i <= n; i++) lyslinje(i, ['#ff3b30', '#ffb02e', '#ffb02e'][n], 2.2); } if (Math.random() < dt * 9) { const q = D[Math.floor(Math.random() * 6)]; q.mule(MU, .05); k.sprut(MU, 2, { farger: ['#eef4ff'], fart: .4, opp: .4, liv: .9, tyngde: -.4, str: .45, glod: .7 }); } }
        else if (M) for (const [d, q] of D.entries()) {
          const mx = START + M.x[d] + M.v[d] * M.f * Math.min(.2, t - naa); q.x = Math.abs(mx - q.x) > 4 ? mx : mot(q.x + M.v[d] * M.f * dt, mx, dt, M.f ? 9 : 14); q.v = mot(q.v, M.v[d], dt * Math.max(.2, f), 8); q.spiser = M.s[d] === 'm'; q.iver = mot(q.iver, ivrig[d] > t || (M.spurt && !M.n) ? 1 : 0, dt, 5);
          if (q.v > 1.5 && Math.random() < dt * f * (svak ? 7 : 15)) k.sprut(V3(q.x - 1.9 - Math.random(), .12, q.z), 2, { farger: SNO, fart: 1.5, opp: 1.9, liv: .7, tyngde: 6, str: .26, glod: 1 }); if (ivrig[d] > t && Math.random() < dt * 40) k.sprut(V3(q.x - 1.6 - Math.random() * 1.6, .5 + Math.random() * 1.2, q.z), 1, { farger: GULL, fart: .5, opp: .3, liv: .7, tyngde: 0, str: .24, glod: 2.2 });
          if (q.spiser && Math.random() < dt * 12) { q.mule(MU, -.2); k.sprut(MU, 1, { farger: ['#9ac23e', '#5d8a2a'], fart: 1.4, opp: 1.6, liv: .6, tyngde: 7, str: .15, glod: 1 }); }
        }
        const forst = Math.max(...D.map(q => q.x)); if (fase === 'lop') { const m0 = Math.min(MAL - 3.4, (['spurt', 'mal', 'etter'].includes(skudd) ? forst - 1.5 : fx) - 2.6), g = tx; tx = Math.max(tx, mot(tx + vr * f * dt * (tx < MAL - 5 ? 1 : 0), m0, dt, 2)); rull += tx - g; }
        kamLop(dt, t); iToget(t); stegTog(dt * f, t); stegKast(t);
        const l = M?.r ? +M.r[0] : -1; plate.forEach((s, d) => { const q = D[d], pa = fase === 'lop' && (skudd === 'etter' ? d === l : !M?.n && !['mose', 'mal'].includes(skudd) && t - delT > .3); s.visible = pa; if (!pa) return; const av = k.bilde.p.distanceTo(q.g.position), z = klem(av / 17, .55, 1.4) * .5; s.position.set(q.x - .75, q.y + (q.spiser ? 1.9 : 2.95) * q.s + q.kropp.position.y, q.z); s.scale.set(z * 3.85, z, 1); if (skudd !== 'etter') { s.visible = hoydeIBildet(s.position) < .47; } });
        const vl = l >= 0 && fase === 'lop' && t - delT > 2.4 && !M.n && !['mose', 'mal'].includes(skudd), ls = leder.scale.x; leder.scale.setScalar(mot(ls, vl ? .30 : .001, dt, 9)); if (vl) { const q = D[l], p = leder.position; p.x = mot(p.x, q.x - .75, dt, 14); p.y = mot(p.y, 3.75 * q.s + Math.sin(t * 5) * .07, dt, 14); p.z = mot(p.z, q.z, dt, 14); leder.rotation.y = t * 2.6; }
      } else if (F) {
        const u = t - delT, v = F.rekke[0]; k.lyskaster(0, V3(PX, 0, PZ), { bredde: 2.6, styrke: .35 });
        const a = klem((u - .1) / 1.2), b = klem((u - 1.15) / 1.5), w = b * b * (3 - 2 * b), n0 = [PX + 4.4 - a * .8, 2.7, PZ + 5.4], n1 = [PX - .3, 3.0, PZ + 13 - klem((u - 2.6) / 8) * .9], l0 = [PX + .9, 2.55, PZ], l1 = [PX, 1.95, PZ]; kam(n0.map((q, i) => q + (n1[i] - q) * w), l0.map((q, i) => q + (l1[i] - q) * w), (1 - w) * bredde(5.8, 6.6) + w * bredde(12.8, 13)); FOK.set(PX, 1.5, PZ + 1 + w);
        if (!delt && u > 1.9) { delt = true; for (const a of feltA()) { a.sk.modus = a.etterpaa || 'ro'; const g = F.gi[a.p.pid] || 0; a.visSkilt = g > 0 && F.skilt; if (g > 0) { k.mynter(pris, a, Math.min(26, 8 + Math.round(g / 130)), { tid: .95, hoyde: 2.2, spre: 1 }); a.sk.hoppOpp(6); } } if (F.vant) { k.konfetti(V3(PX - 5, 1, PZ + 1)); k.konfetti(V3(PX + 5, 1, PZ + 1)); } }
        if (F.vant && delt && Math.random() < dt * 14) k.sprut(V3(PX + (Math.random() - .5) * 9, 7.5, PZ + Math.random() * 3), 1, { farger: GULL, fart: .5, opp: 0, liv: 3, tyngde: 1.6, str: .22, glod: 2 }); D[v].glad = mot(D[v].glad, 1, dt, 3); stegTog(0, t);
      }
      ruller.forEach(r => bane.visible && r(k.bilde.l.x)); for (const q of D) q.steg(dt, klokke, f); void S;
    },
    fasit(S) {
      const gi = Object.fromEntries(S.spillere.map(p => [p.pid, p.pluss || 0])); F = { ...S.fasit, gi, vant: Object.values(gi).some(g => g > 0) }; // motoren sender gevinsten som pluss på spillerne, ikke i fasiten
      fase = 'fasit'; delT = k.tid; delt = false; vis(false, true, true, true); const [a, b, c] = F.rekke, sist = F.rekke.slice(3); klipp('fasit'); k.fokus(FOK, { bredde: 6, styrke: .8 }); leder.scale.setScalar(.001); plate.forEach(s => { s.visible = false; }); tx = Math.max(tx, MAL - 3.4); luft.fill(null); ALT.forEach(I => { for (let i = 0; i < KN; i++) sett(I, i, 0, -9, 0, { s: .001 }); });
      D.forEach(q => Object.assign(q, { fri: true, v: 0, gal: 0, iver: 0, spis: 0, spiser: false, skrap: 0, glad: 0, trist: 0, y: .04, se: 0, nikk: 0, snubl: -9, byks: -9, hopp: -9 }));
      Object.assign(D[a], { x: PX - .15, y: .72, z: PZ, vend: -.85, se: -.25 }); Object.assign(D[b], { x: PX - 3.7, z: PZ - 1.7, vend: -1.0, glad: .25 }); Object.assign(D[c], { x: PX + 3.6, z: PZ - 1.9, vend: -2.0 }); sist.forEach((d, i) => Object.assign(D[d], { x: PX - 3.6 + i * 3.4, z: PZ - 5.2, vend: [-.9, -1.4, -2.1][i], trist: 1 }));
      kr ||= krans(k, D[a]); const A = feltA(), n = A.length, s = n <= 8 ? .82 : n <= 14 ? .68 : n <= 24 ? .55 : .45, hvem = d => A.filter(x => F.valg[x.p.pid]?.[0] === d), V = hvem(a), B = hvem(b), T_ = A.filter(x => !V.includes(x) && !B.includes(x)), h = Math.ceil(T_.length / 2);
      const hV = Math.ceil(V.length / 2); F.skilt = V.length <= 4; still(V.slice(0, hV), PX - 3.1, PZ + 3.3, 2.6, s, 'jubel', .2); still(V.slice(hV), PX + 3.1, PZ + 3.3, 2.6, s, 'jubel', -.2); // de som vant, jubler på hver sin side, så seierherren står fritt
      still(B, PX - 5.6, PZ + .9, 2.2, s * .94, 'ro', .3); still(B.length ? T_ : T_.slice(0, h), B.length ? PX + 5.6 : PX - 5.6, PZ + .9, 2.2, s * .94, 'trist', B.length ? -.3 : .3); if (!B.length) still(T_.slice(h), PX + 5.6, PZ + .9, 2.2, s * .94, 'trist', -.3);
      if (siste) k.stemning('gull'); else k.stemning('fest');
    },
    rydd() { for (const a of k.spillere.values()) { a.dyr = a.landet = a.kaster = a.etterpaa = undefined; } apparat.visible = false; },
  };
};
