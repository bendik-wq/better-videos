// Amfiet i skogen. Krona ligger på puta midt på scenen mens lyskasterne leter blant folk. Så blir det mørkt, lyslenkene flyr fra den som peker til den det pekes på,
// og krona svever over den som leder, til den faller. Vinneren hopper opp på søylen, får kongekappe, og har siste ord.
import { FARGE } from './farger.js';
const X0 = 60, Z0 = 236, TAU = Math.PI * 2, CZ = 2.2, SZ = 2, TOPP = 1.21; // buens sentrum, scenens midte og høyden på søylen
const SX = 1.15, VM = 1.34, R0 = 5, DY = 1.75, H = [1, 2.1, 3.2]; // de samme tallene som i modell.py
const NB = 20, MAKS = 14, STORT = 14, SI = { ler: 'Ha ha!', nei: 'Ikke jeg!', hurra: 'Hurra!', be: 'Nåde!' };

export default (k, S) => {
  const { T, V3, mat, deler, mot, klem, sprett } = k, G = new T.Group(), O = new T.Object3D(), C = new T.Color(), v = V3(0, 0, 0), v2 = V3(0, 0, 0), q1 = new T.Quaternion(), NED = V3(0, -1, 0), OPP = V3(0, 1, 0), sf = k.kvalitet;
  G.position.set(X0, 0, Z0); k.gruppe.add(G);
  const W = (x, y, z) => V3(X0 + x, y, Z0 + z), glatt = x => { x = klem(x); return x * x * (3 - 2 * x); }, A = p => k.spillere.get(p), til = Math.random;
  const net = (g, p = [0, 0, 0], far = G, m = mat) => { const x = new T.Mesh(g, m); x.castShadow = x.receiveShadow = true; x.position.set(...p); far.add(x); return x; };
  const mange = (geo, l, m = mat, skygge = true) => { const x = new T.InstancedMesh(geo, m, l.length); x.frustumCulled = false; x.castShadow = x.receiveShadow = skygge; l.forEach(([a, b, c, ry = 0, s = 1, rx = 0], i) => { O.position.set(a, b, c); O.rotation.set(rx, ry, 0, 'YXZ'); O.scale.setScalar(s); O.updateMatrix(); x.setMatrixAt(i, O.matrix); }); G.add(x); return x; };
  const lysMat = (f, u = {}) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false, uniforms: { a: { value: 0 }, t: k.vannTid, ...u }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: k.ut(`varying vec2 u;uniform float a,t;void main(){${f}}`) });
  const pol = (a, r, h) => [Math.sin(a) * r * SX, h, CZ - Math.cos(a) * r], ut = a => -Math.atan2(Math.sin(a) * SX, Math.cos(a)); // punkt på buen, og retningen inn mot midten

  // --- Lysninga: snø som stiger mot skogen, graner og amfiet ---
  {
    const g = new T.RingGeometry(.01, 90, 72, 20), p = g.attributes.position, c = new Float32Array(p.count * 4); g.rotateX(-Math.PI / 2);
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z - 1), h = glatt((r - 13.5) / 22) * 5 * (z > 6 ? glatt(1.6 - z / 14) : 1) + (Math.sin(x * .7) * Math.cos(z * .6) * .12 + Math.sin(x * .23 + z * .31) * .2) * glatt((r - 9) / 6); p.setY(i, h - .03); C.set('#dbe5ff').multiplyScalar(.86 + .14 * Math.sin(x * .9 + z * .5)); c.set([C.r, C.g, C.b, 1], i * 4); }
    g.setAttribute('color', new T.BufferAttribute(c, 4)); g.computeVertexNormals(); net(g).castShadow = false;
    const l = [[], []], n = [58, 40, 22][sf]; for (let i = 0; i < n; i++) { const a = -2.05 + 4.1 * (i + .5) / n, r = 12.6 + i * 7919 % 13 * 1.35, x = Math.sin(a) * r * 1.2, z = 1 - Math.cos(a) * r; l[i % 3 ? 0 : 1].push([x, glatt((Math.hypot(x, z - 1) - 13.5) / 22) * 5 - .2, z, i, 1.05 + i * 31 % 10 / 11]); }
    mange(deler.gran0, l[0]); mange(deler.gran1, l[1]);
    for (let t = 0; t < 3; t++) net(deler['hvem_trinn' + t], [0, 0, CZ]); net(deler.hvem_scene, [0, 0, SZ]); net(deler.hvem_loper, [0, 0, SZ]).castShadow = false;
    const sl = []; for (let t = 0; t < 3; t++) { const m = 9 + t * 2; for (let q = 1; q < m; q++) { const a = -VM + 2 * VM * q / m; sl.push([...pol(a, R0 + t * DY - .34, H[t] - .2), ut(a)]); } } mange(deler.hvem_sloyfe, sl);
  }
  const STOLPE = [[-8.9, 0, 2.3], [8.9, 0, 2.3], [-11.8, 0, -3], [11.8, 0, -3], [-6.6, .6, -11.2], [6.6, .6, -11.2]]; mange(deler.hvem_stolpe, STOLPE.map(([x, y, z], i) => [x, y, z, i, i < 2 ? 1.3 : 1.35]));

  // Pynt på trinnene som står tomme, i lukene mellom hodene, og pakker ved stolpene
  let pynt = null; function pynte(rader, luker) {
    if (pynt) pynt.forEach(x => x.removeFromParent()); pynt = []; const l = { lykt: [], gran: [], g: [[], [], [], []] }, pakke = (x, y, z, s, i) => l.g[i % 4].push([x, y, z, i * 1.7, s]);
    for (let t = rader; t < 3; t++) luker.forEach((a, i) => { const [x, y, z] = pol(a, R0 + t * DY + 1.0, H[t]); if ((i + t) % 3 === 0) l.gran.push([x, y - .05, z, i, .2 + t * .02]); else if ((i + t) % 3 === 1) l.lykt.push([x, y, z, ut(a), .95]); else { pakke(x - .22, y, z, .19, i + t); pakke(x + .3, y, z + .1, .14, i + t + 1); pakke(x + .02, y + .5, z, .1, i + t + 2); } });
    for (const s of [-1, 1]) { pakke(s * 5.7, 0, 2.6, .3, 1 + s); pakke(s * 5.5, 0, 3.6, .22, 2 + s); pakke(s * 6.4, 0, 4.1, .26, 3 + s); l.lykt.push([s * 4.9, 0, 3.1, s, 1.25]); l.gran.push([s * 8.4, -.05, 3.4, s, .7]); }
    if (l.lykt.length) pynt.push(mange(deler.hvem_lykt, l.lykt)); if (l.gran.length) pynt.push(mange(deler.gran0, l.gran)); l.g.forEach((x, i) => { if (!x.length) return; pynt.push(mange(deler['gave' + i], x), mange(deler['lokk' + i], x.map(([a, b, c, r, z]) => [a, b + 2.5 * z, c, r, z]))); });
  }

  // --- Lyspærene: langs granbaret, rundt scenen og i lenker over det hele. Mønsteret følger det som skjer ---
  const PB = [], LF = ['#ffb84a', '#ff5a5a', '#ffd98a', '#5ac8ff', '#ffb84a', '#6fe08a'].map(c => new T.Color(c));
  for (let t = 0; t < 3; t++) { const m = 9 + t * 2; for (let q = 0; q < m; q++) for (const w of sf > 1 ? [.5] : [.12, .37, .63, .88]) { const a = -VM + 2 * VM * (q + w) / m; PB.push([...pol(a, R0 + t * DY - .36, H[t] - .13 - .34 * Math.sin(w * Math.PI) - .06), .062, 0, a]); } }
  for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; PB.push([Math.sin(a) * 2.98, .1, SZ + Math.cos(a) * 2.98, .07, 1, a]); }
  { const topp = [0, 9.4, -2.4]; STOLPE.forEach(([x, y, z], j) => { const s = j < 2 ? 1.3 : 1.35, n = sf > 1 ? 9 : 17; for (let i = 1; i < n; i++) { const u = i / n; PB.push([x + (topp[0] - x) * u, y + 5.5 * s + (topp[1] - y - 5.5 * s) * u - Math.sin(u * Math.PI) * 1.5, z + (topp[2] - z) * u, .105, 2, u * 3 + j]); } }); }
  const paere = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial(), PB.length); paere.frustumCulled = false; G.add(paere); PB.forEach(([x, y, z, r], i) => { O.position.set(x, y, z); O.rotation.set(0, 0, 0); O.scale.setScalar(r); O.updateMatrix(); paere.setMatrixAt(i, O.matrix); });
  { const topp = V3(0, 9.4, -2.4), l = STOLPE.map(([x, y, z], j) => { const s = j < 2 ? 1.3 : 1.35, P = Array.from({ length: 13 }, (_, i) => { const u = i / 12; return V3(x, y + 5.5 * s, z).lerp(topp, u).add(V3(0, .09 - Math.sin(u * Math.PI) * 1.5, 0)); }); return k.del(new T.TubeGeometry(new T.CatmullRomCurve3(P), 20, .025, 4), '#1a2a22'); }); net(k.smelt(l)); }
  let paerM = 'pek', flamme = { a: 0, t: -9, c: new T.Color('#fff') };
  function stegPaerer(t) {
    PB.forEach(([, , , , g, a], i) => {
      let s = .9 + .35 * Math.sin(t * 2.2 + i * 2.1); C.copy(LF[g === 1 ? 0 : i % 6]);
      if (paerM === 'mork') s = g === 1 ? (Math.sin(a * 3 - t * 14) > .55 ? 1.6 : .08) : .1 + .05 * Math.sin(t * 9 + i);
      if (paerM === 'fest') { s = .5 + 1.4 * Math.max(0, Math.sin(t * 7 - (g === 2 ? a * 2 : a * 5) + (i & 1) * Math.PI)); if (i % 3 === 0) C.set('#ffc93c'); }
      const b = 1 - (t - flamme.t) * 1.7; if (b > 0 && g < 2) { const d = Math.abs(a - flamme.a) - (1 - b) * 1.6; if (g === 0 && Math.abs(d) < .3) { C.copy(flamme.c); s = 2.4 * b; } } // en lysbølge ut fra den som ble truffet
      paere.setColorAt(i, C.multiplyScalar(s * 1.7));
    }); paere.instanceColor.needsUpdate = true;
  }

  // --- Plassene: ett trinn til åtte, to til seksten og tre til resten ---
  const st = new Map(); let skala = 1.2, N = 0, plasser = '';
  function plassering() {
    const L = k.liste(), n = L.length, ids = L.map(a => a.p.pid).join(); if (ids === plasser) return false; plasser = ids; N = n; skala = n <= 8 ? 1.42 : n <= 16 ? 1.12 : n <= 24 ? .96 : .82;
    const r = n <= 8 ? [n] : n <= 16 ? [n >> 1, n - (n >> 1)] : [Math.floor(n * .28), Math.floor(n * .33), n - Math.floor(n * .28) - Math.floor(n * .33)]; let i = 0;
    r.forEach((m, t) => { const dv = Math.min(n > 8 ? .33 : .31, 2.2 / Math.max(1, m - 1)); for (let j = 0; j < m; j++, i++) { const a = L[i], x = st.get(a.p.pid) || { a, arm: 'ah', aim: 0, aimMal: null, vs: 0, tall: 0, roTid: 0 }; if (!st.has(a.p.pid)) { st.set(a.p.pid, x); vikle(x); } const vi = (j - (m - 1) / 2) * dv; Object.assign(x, { i, v: vi, t, rad: r.length, p: V3(X0, 0, Z0).add(v.set(...pol(vi, R0 + t * DY + .82, H[t]))), farge: new T.Color(FARGE(i)) }); } });
    vottM.count = pyntM.count = Math.min(44, n); pynte(r.length, Array.from({ length: Math.max(6, r[0]) }, (_, j, m = Math.max(6, r[0])) => (j - (m - 1) / 2) * (r[0] > 1 ? Math.min(n > 8 ? .33 : .31, 2.2 / Math.max(1, r[0] - 1)) : .31))); return true;
  }
  // Figurens egen bevegelse kommer først, og så legger vi armen, votten og hoppet oppå.
  function vikle(x) { const sk = x.a.sk, gml = Object.getPrototypeOf(sk).steg; sk.steg = (t, dt) => { if (x.hopp) hoppSteg(x, dt); gml.call(sk, t, dt); armSteg(x, dt); }; }
  const vottM = new T.InstancedMesh(deler.hvem_vott, mat, 44), pyntM = new T.InstancedMesh(deler.hvem_vottpynt, mat, 44); for (const m of [vottM, pyntM]) { m.castShadow = true; m.frustumCulled = false; O.scale.setScalar(0); O.updateMatrix(); for (let i = 0; i < 44; i++) m.setMatrixAt(i, O.matrix); k.gruppe.add(m); }
  const bx = V3(0, 0, 0), by = V3(0, 0, 0), bz = V3(0, 0, 0), BM = new T.Matrix4();
  function armSteg(x, dt) {
    const sk = x.a.sk, arm = sk[x.arm], s = sk.rot.scale.x; if (!arm || x.i > 43) return; x.aim = mot(x.aim, x.aimMal ? 1 : 0, dt, 11); sk.indre.updateWorldMatrix(true, false);
    if (x.aim > .01 && (x.aimMal || x.sistMal)) { x.sistMal = x.aimMal || x.sistMal; v.copy(typeof x.sistMal === 'function' ? x.sistMal() : x.sistMal); sk.indre.worldToLocal(v).sub(arm.position).normalize(); q1.setFromUnitVectors(NED, v); arm.quaternion.slerp(q1, glatt(x.aim)); }
    arm.updateWorldMatrix(false, false); x.vs = mot(x.vs, x.skjulVott ? 0 : 1, dt, 14); x.stot = Math.max(0, (x.stot || 0) - dt * 3.4);
    v.set(0, -.3, 0); arm.localToWorld(v); bz.set(0, -1, 0).transformDirection(arm.matrixWorld); if (x.stot) v.addScaledVector(bz, Math.sin(x.stot * Math.PI) * .3 * s); by.copy(OPP); if (Math.abs(bz.y) > .93) by.set(Math.sin(sk.rot.rotation.y), 0, Math.cos(sk.rot.rotation.y)).multiplyScalar(-Math.sign(bz.y)); bx.crossVectors(by, bz).normalize(); by.crossVectors(bz, bx);
    const z = Math.max(.0001, x.vs * s * .7 * (x.a.skjul ? 0 : 1) * (1 + .25 * glatt(x.aim))); BM.makeBasis(bx, by, bz).scale(v2.setScalar(z)).setPosition(v); vottM.setMatrixAt(x.i, BM); pyntM.setMatrixAt(x.i, BM); vottM.setColorAt(x.i, C.copy(x.farge).multiplyScalar(.62)); x.tupp = (x.tupp || V3(0, 0, 0)).copy(v).addScaledVector(bz, z * 1.1);
    vottM.instanceMatrix.needsUpdate = pyntM.instanceMatrix.needsUpdate = true; if (vottM.instanceColor) vottM.instanceColor.needsUpdate = true;
  }
  const bryst = a => () => v2.copy(a.sk.pos).add(V3(0, 1.0 * a.sk.rot.scale.x + (a.sk.hoyde || 0), .15));
  function hoppSteg(x, dt) { // et ordentlig sprang fra trinnet til søylen, og tilbake
    const h = x.hopp, sk = x.a.sk; h.u = Math.min(1, h.u + dt / h.v); const e = h.u; sk.pos.lerpVectors(h.fra, h.til, e); sk.pos.y += Math.sin(e * Math.PI) * h.h; sk.mal.copy(sk.pos); sk.indre.rotation.z = 0; if (h.u >= 1) { x.hopp = null; sk.pos.copy(h.til); sk.mal.copy(h.til); sk.trykk = 1; h.saa?.(); }
  }
  const sprang = (x, p, { v: varer = .75, h = 2.2, saa } = {}) => { x.hopp = { u: 0, v: varer, h, fra: x.a.sk.pos.clone(), til: p.clone(), saa }; };
  const hjem = (x, straks) => { const a = x.a; x.hopp = null; a.skala = skala; a.sk.mal.copy(x.p); if (straks) a.sk.pos.copy(x.p); a.sk.vend = -x.v * .62; a.sk.fart = 9; };

  // --- Krona, puta, søylen, kappa og strålene ---
  const DELT = [null, null, [1.32, 1.34, .95], [1.95, 1.14, .8], [2.25, .96, .62]], soyler = [0, 1, 2, 3].map(() => { const m = net(deler.hvem_soyle, [0, -1.2, SZ]); m.visible = false; return m; }); // deler flere krona, får hver sin søyle: [ytterste plass, figurens størrelse, søylens bredde]
  const soyle = net(deler.hvem_soyle, [0, .26, SZ]), pute = net(deler.hvem_pute, [0, TOPP, SZ]), stral = new T.Mesh(new T.PlaneGeometry(13, 13), lysMat('vec2 p=(u-.5)*2.;float r=length(p),w=atan(p.y,p.x);float s=pow(.5+.5*sin(w*13.+t*.7),2.)*.7+pow(.5+.5*sin(w*7.-t*.45),3.)*.6;gl_FragColor=vec4(vec3(1.,.72,.26)*a*s*pow(max(0.,1.-r),1.7)*smoothstep(.02,.2,r),1.);')); stral.position.set(0, 3.2, SZ - 1.5); stral.layers.set(2); stral.visible = false; G.add(stral);
  const skinn = new T.Mesh(new T.PlaneGeometry(4.6, 4.6), lysMat('float r=length(u-.5)*2.;gl_FragColor=vec4(vec3(1.,.74,.3)*a*pow(max(0.,1.-r),2.4),1.);')); skinn.layers.set(2); k.gruppe.add(skinn);
  const issetopp = geo => { // hvor høyt på hodet krona skal sitte, uansett lue og gevir
    const p = geo?.attributes?.position; if (!p) return .85; let smal = 0, bred = 0; const rad = {}; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), r = Math.hypot(x, p.getZ(i)); if (r < .12) smal = Math.max(smal, y); const n = Math.round(y / .03), q = rad[n] ||= [0, 0]; if (x < -.17) q[0] = 1; if (x > .17) q[1] = 1; }
    for (const n in rad) if (rad[n][0] && rad[n][1]) bred = Math.max(bred, n * .03); return klem(Math.min(smal || 9, bred || 9), .55, 1.2); };
  const kroner = Array.from({ length: 4 }, (_, i) => { const g = new T.Group(), m = new T.Mesh(deler.hvem_krone, mat); m.castShadow = true; g.add(m); g.visible = !i; k.gruppe.add(g); return { g, m, i, pos: W(0, TOPP + .26, SZ), fart: V3(0, 0, 0), mal: W(0, TOPP + .26, SZ), modus: 'pute', a: null, u: 0, s: 1.35, snurr: 0 }; }), K = kroner[0];
  const isse = a => { const h = a.sk.hode, g = h.geometry || h.children.find(c => c.geometry)?.geometry; a.isse ??= issetopp(g); return v.set(0, a.isse - .07, 0); };
  const kapper = kroner.map(() => { const m = new T.Mesh(deler.hvem_kappe, mat); m.castShadow = m.receiveShadow = true; m.visible = false; k.gruppe.add(m); return m; });
  function kle(kr, a) { kr.modus = 'hode'; kr.a = a; const h = a.sk.hode; h.add(kr.g); kr.g.position.copy(isse(a)); kr.g.rotation.set(-.05, 0, -.07); kr.g.scale.setScalar(1.12); kr.g.visible = true; kr.lande = 1; }
  function stegKrone(dt, t) {
    for (const x of kroner) {
      if (x.modus === 'hode') { x.lande = Math.max(0, (x.lande || 0) - dt * 2.6); const p = Math.sin(x.lande * 11) * x.lande * .3; x.g.scale.set(1.12 * (1 + p), 1.12 * (1 - p), 1.12 * (1 + p)); continue; }
      if (!x.g.visible) continue;
      if (x.modus === 'fall') { x.u += dt / .36; const m = x.a.sk.hode.localToWorld(isse(x.a).clone()), e = Math.min(1, x.u); x.g.position.set(x.fra.x + (m.x - x.fra.x) * Math.min(1, e * 1.6), x.fra.y + (m.y - x.fra.y) * e * e, x.fra.z + (m.z - x.fra.z) * Math.min(1, e * 1.6)); x.g.rotation.y += dt * 16 * (1 - e); x.s = mot(x.s, 1.12 * x.a.sk.rot.scale.x, dt, 12); x.g.scale.setScalar(x.s); if (x.u >= 1) { kle(x, x.a); x.saa?.(); } continue; }
      const sveve = x.modus === 'sveve'; if (sveve) { v.copy(x.mal).sub(x.pos).multiplyScalar(46); x.fart.addScaledVector(v, dt).multiplyScalar(Math.exp(-dt * 8.5)); x.pos.addScaledVector(x.fart, dt); } else x.pos.lerp(x.mal, 1 - Math.exp(-dt * 10));
      x.hoppV = Math.max(0, (x.hoppV || 0) - dt * 2.4); x.snurr += dt * (x.fartS ?? .5); x.g.position.copy(x.pos); x.g.position.y += sveve ? Math.sin(t * 2.6) * .1 : Math.sin(x.hoppV * Math.PI) * .45; if (x.uro) x.g.position.x += Math.sin(t * 47) * .05 * x.uro; x.g.rotation.set(sveve ? klem(x.fart.z * .05, -.5, .5) : 0, x.snurr, sveve ? klem(-x.fart.x * .07, -.6, .6) : Math.sin(t * 1.3) * .03); x.s = mot(x.s, sveve ? 1.25 : 1.35, dt, 6); x.g.scale.setScalar(x.s);
      if (til() < dt * (sveve ? 16 : 5)) k.sprut(v.copy(x.g.position).add(v2.set((til() - .5) * 1.1, til() * .7, (til() - .5) * 1.1)), 1, { farger: ['#ffe9a8', '#ffc93c'], fart: .3, opp: sveve ? -.6 : .5, liv: .9, tyngde: .4, str: .15, glod: 2.4 });
    }
    skinn.position.copy(K.modus === 'hode' ? v.setFromMatrixPosition(K.g.matrixWorld) : K.g.position); skinn.position.y += .35; skinn.quaternion.copy(vendt); skinn.material.uniforms.a.value = mot(skinn.material.uniforms.a.value, K.modus === 'hode' ? .03 : K.modus === 'sveve' ? .4 + (K.uro || 0) * .3 : .1, dt, 6);
  }
  const vendt = new T.Quaternion(); // strålene og skinnet vender alltid mot kameraet

  // --- Lyslenkene ---
  const lenkeM = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshBasicMaterial(), MAKS * NB); lenkeM.frustumCulled = false; k.gruppe.add(lenkeM); O.scale.setScalar(0); O.updateMatrix(); for (let i = 0; i < MAKS * NB; i++) { lenkeM.setMatrixAt(i, O.matrix); lenkeM.setColorAt(i, C.set('#fff')); }
  lenkeM.count = 0; const lenker = [];
  function nyLenke(nr, fra, tilA, { farge, straks, sikker, treff } = {}) {
    const a = fra.a, selv = fra.a === tilA.a, P0 = (fra.tupp || bryst(a)()).clone(), n = tilA.tall, b = tilA.a.sk, z = b.rot.scale.x, vi = (n % 2 ? 1 : -1) * Math.ceil(n / 2) * .42, P2 = selv ? b.pos.clone().add(V3(0, 1.95 * z, .15)) : b.pos.clone().add(V3(Math.sin(vi) * .48 * z, (1.02 + .16 * Math.cos(n * 1.9)) * z, Math.cos(vi) * .5 * z)), d = P0.distanceTo(P2);
    const M1 = P0.clone().lerp(P2, .5).add(V3(0, Math.min(2.3 + d * .24 + nr % 3 * .3, .5 + d * 1.4), .4 + d * .08));
    const kurve = selv ? new T.CatmullRomCurve3(Array.from({ length: 21 }, (_, i) => { const w = i / 20, e = (tilA.v > 0 ? -1 : 1) * (w * 13 - 2.2), r = .8 * z * (1 - .1 * w); return V3(b.pos.x + Math.sin(e) * r, b.pos.y + (1.42 - w * 1.02) * z, b.pos.z + Math.cos(e) * r); })) : new T.QuadraticBezierCurve3(P0, M1, P2), f = new T.Color(farge || fra.farge), snor = new T.Mesh(new T.TubeGeometry(kurve, 44, sikker ? .05 : .032, 6), new T.MeshBasicMaterial({ color: f.clone().multiplyScalar(1.15) })), glo = new T.Mesh(new T.TubeGeometry(kurve, 44, sikker ? .2 : .13, 8), new T.MeshBasicMaterial({ color: f, transparent: true, opacity: .2, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
    glo.layers.set(2); snor.frustumCulled = glo.frustumCulled = false; k.gruppe.add(snor, glo); const x = { nr, kurve, f, snor, glo, fra, til: tilA, u: straks ? 1 : 0, v: selv ? .62 : Math.max(.3, Math.min(.5, .24 + d * .028)), sikker, treff, truffet: !!straks, bort: 0, styrke: 1, dod: 0 }; lenker.push(x); lenkeM.count = Math.max(lenkeM.count, (nr + 1) * NB); return x;
  }
  function stegLenker(dt, t) {
    let med = false; for (let l = lenker.length - 1; l >= 0; l--) {
      const x = lenker[l]; med = true; x.u = Math.min(1, x.u + dt / x.v); if (x.u >= 1 && !x.truffet) { x.truffet = true; x.treff?.(); }
      if (x.inn) x.bort = Math.min(1, x.bort + dt / .42); x.styrke = mot(x.styrke, x.dempet ? 0 : 1, dt, 4.5); if (x.dempet) x.dod += dt; // inn: lyset suges inn i krona. dempet: lenka slukner og faller
      const e = glatt(x.u), r0 = Math.floor(x.bort * 44) * 36, r1 = Math.floor(e * 44) * 36; x.snor.geometry.setDrawRange(r0, Math.max(0, r1 - r0)); x.glo.geometry.setDrawRange(Math.floor(x.bort * 44) * 48, Math.max(0, Math.floor(e * 44) - Math.floor(x.bort * 44)) * 48); x.snor.material.color.copy(x.f).multiplyScalar(1.15 * x.styrke); x.glo.material.opacity = (x.sikker ? .2 : .13) * x.styrke * (x.puls ? 1.15 + Math.sin(t * 14) * .4 : 1);
      for (let i = 0; i < NB; i++) { const w = (i + .5) / NB, inne = w <= e && w >= x.bort; O.scale.setScalar(inne ? (x.sikker ? .115 : .088) * klem((e - w) * 14 + .3, 0, 1) * Math.max(.0001, x.styrke > .03 ? 1 : 0) : 0); if (inne) { x.kurve.getPoint(w, O.position); if (x.dod) O.position.y -= x.dod * x.dod * (3 + i % 4 * 1.2); } O.updateMatrix(); lenkeM.setMatrixAt(x.nr * NB + i, O.matrix); lenkeM.setColorAt(x.nr * NB + i, C.copy(x.f).lerp(HVIT, .2 + .5 * Math.max(0, Math.sin(i * .9 - t * (x.puls ? 20 : 8)))).multiplyScalar((1.1 + .9 * Math.max(0, Math.sin(i * .9 - t * (x.puls ? 20 : 8)))) * x.styrke)); }
      if ((x.bort >= 1 || (x.dempet && x.dod > 1)) && !x.borte) { x.borte = true; for (const m of [x.snor, x.glo]) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); } lenker.splice(l, 1); O.scale.setScalar(0); O.updateMatrix(); for (let i = 0; i < NB; i++) lenkeM.setMatrixAt(x.nr * NB + i, O.matrix); }
    }
    if (med) { lenkeM.instanceMatrix.needsUpdate = true; lenkeM.instanceColor.needsUpdate = true; }
  }
  const HVIT = new T.Color('#fff');

  // --- Tallene over hodene, snakkeboblene, plaketten og hjertene ---
  const flate = (b, h, tegn) => { const c = document.createElement('canvas'); c.width = b; c.height = h; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; tegn(x); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const merke = (map, b, h, dyp = false) => { const s = new T.Sprite(new T.SpriteMaterial({ map, depthTest: dyp, depthWrite: false, fog: false, toneMapped: false, transparent: true })); s.layers.set(1); s.scale.set(b, h, 1); s.userData = { b, h }; s.visible = false; s.renderOrder = 8; k.gruppe.add(s); return s; };
  const tallTex = {}, tallKart = n => tallTex[n] ||= flate(220, 220, x => { const g = x.createRadialGradient(84, 70, 8, 110, 110, 108); g.addColorStop(0, '#fff3b8'); g.addColorStop(.45, '#ffc93c'); g.addColorStop(1, '#c47a10'); x.fillStyle = '#10143c'; x.beginPath(); x.arc(110, 110, 108, 0, 7); x.fill(); x.fillStyle = g; x.beginPath(); x.arc(110, 110, 99, 0, 7); x.fill(); x.lineWidth = 5; x.strokeStyle = '#fff0b0'; x.beginPath(); x.arc(110, 110, 84, 0, 7); x.stroke(); x.fillStyle = '#3a1808'; x.font = `400 ${n > 9 ? 104 : 132}px 'Titan One',sans-serif`; x.fillText(n, 110, 118); });
  const teller = new Map(); function settTall(p, n, pop = 1) { const x = st.get(p); if (!x || !n) return; let s = teller.get(p); if (!s) teller.set(p, s = merke(tallKart(n), 1, 1)); if (s.userData.n !== n) { s.material.map = tallKart(n); s.userData.n = n; s.userData.pop = pop; } s.visible = true; }
  const boblTex = {}, bobler = []; function boble(a, r, varer = 1.5) { // spissen peker ned mot den som snakker, og boblene ytterst til høyre er speilvendt
    if (!a) return; const tekst = SI[r], side = (st.get(a.p.pid)?.v || 0) > .62 ? -1 : 1, navn = r + side; boblTex[navn] ||= flate(420, 200, x => { x.font = "400 74px 'Titan One',sans-serif"; const b = Math.min(404, x.measureText(tekst).width + 72), v = 210 - side * (b / 2 - 62); x.fillStyle = '#fffaf0'; x.strokeStyle = '#10143c'; x.lineWidth = 8; x.lineJoin = 'round'; x.beginPath(); x.roundRect(210 - b / 2, 8, b, 128, 58); x.fill(); x.stroke(); x.beginPath(); x.moveTo(v - 20, 128); x.lineTo(v - side * 34, 188); x.lineTo(v + 30, 128); x.fill(); x.stroke(); x.fillRect(v - 26, 112, 62, 20); x.fillStyle = r === 'nei' ? '#c4142f' : r === 'be' ? '#5a3f9e' : '#1c6a48'; x.fillText(tekst, 210, 78); });
    let b = bobler.find(q => q.a === a); if (!b) { b = bobler.find(q => !q.s.visible) || (bobler.length < 5 ? bobler[bobler.push({ s: merke(boblTex[navn], 2, .9), t: 0 }) - 1] : null); if (!b) return; } b.a = a; b.t = b.v = varer; b.side = side; b.s.material.map = boblTex[navn]; b.s.visible = true; }
  const flytere = []; function flyt(a, tekst, farge, vent = 0, side = 0) { // −200 faller fra brystet på den ene, +200 stiger ved siden av krona på den andre. Ansiktene er alltid fri
    const s = merke(flate(330, 150, x => { x.font = "400 112px 'Titan One',sans-serif"; x.lineJoin = 'round'; x.lineWidth = 24; x.strokeStyle = '#10143c'; x.strokeText(tekst, 165, 80); x.fillStyle = farge; x.fillText(tekst, 165, 80); }), 1, 1); s.renderOrder = 9; flytere.push({ s, a, t: -vent, side, ned: tekst[0] === '−' });
  }
  function stegFlytere(dt) { for (let i = flytere.length - 1; i >= 0; i--) { const q = flytere[i], m = q.s.material; q.t += dt; if (q.t < 0) continue; const u = q.t / 2.3, z = klem(q.a.sk.rot.scale.x, .8, 1.5), b = sprett(Math.min(1, q.t * 3.4)) * z; q.s.visible = true; const st_ = q.side ? 1.75 : 1.5; q.s.scale.set(st_ * b, st_ * .4545 * b, 1); q.s.position.copy(q.a.sk.pos); q.s.position.x += q.side * 1.38 * z; q.s.position.y += (q.side ? 1.5 + glatt(u) * 1.1 : q.ned ? .95 - glatt(u) * .75 : .35 + glatt(u) * .55) * z; q.s.position.z += (q.side ? .6 : .95) * z; if (q.side) { const B = k.bilde, d = q.s.position.z, midt = B.p.x + (B.l.x - B.p.x) * (B.p.z - d) / (B.p.z - B.l.z || 1), g = Math.max(0, k.halvB(d) - 1.02 * z); q.s.position.x = klem(q.s.position.x, midt - g, midt + g); } // aldri utenfor kanten av bildet
      m.opacity = klem((1 - u) * 4); if (u >= 1) { q.s.removeFromParent(); m.map.dispose(); m.dispose(); flytere.splice(i, 1); } } }
  const NH = 44, hjerteM = new T.InstancedMesh(deler.hvem_hjerte, mat, NH), HJ = []; hjerteM.frustumCulled = false; hjerteM.castShadow = true; hjerteM.visible = false; k.gruppe.add(hjerteM);
  function stegHjerter(t) { if (!HJ.length) { hjerteM.visible = false; return; } hjerteM.visible = true; hjerteM.count = HJ.length; for (let i = 0; i < HJ.length; i++) { const h = HJ[i]; O.scale.setScalar(0); O.rotation.set(0, 0, 0); if (h) { const u = (t - h.t0) / h.v; if (u > 0 && u < 1) { const e = glatt(u); O.position.lerpVectors(h.fra, h.til(), e); O.position.y += Math.sin(u * Math.PI) * h.h; O.position.x += Math.sin(u * 9 + i) * .25 * (1 - u); O.scale.setScalar(h.s * Math.min(1, u * 7) * (1 + .15 * Math.sin(t * 12 + i))); O.rotation.set(0, Math.sin(t * 4 + i) * .6, Math.sin(t * 5 + i) * .25); } else if (u >= 1 && !h.ferdig) { h.ferdig = 1; h.a.sk.trykk = .8; k.sprut(h.til(), 14, { farger: ['#ff5a7a', '#ffd0da', '#ffc93c'], fart: 3, opp: 2.5, liv: .8, tyngde: 5, str: .2, glod: 1.8 }); } } O.updateMatrix(); hjerteM.setMatrixAt(i, O.matrix); } hjerteM.instanceMatrix.needsUpdate = true; if (HJ.every(h => t - h.t0 > h.v + .1)) HJ.length = 0; }
  function stegMerker(dt, t) {
    for (const [p, s] of teller) { const x = st.get(p); if (!s.visible || !x) continue; const a = x.a, u = s.userData, leder = lederne.includes(p); u.pop = Math.max(0, (u.pop || 0) - dt * 3); s.material.opacity = mot(s.material.opacity, u.bort ? 0 : 1, dt, 7); const b = (leder ? 1 : .8) * Math.max(.8, a.sk.rot.scale.x) * (1 + .75 * Math.sin(u.pop * Math.PI) * u.pop); s.scale.set(b, b, 1); s.position.copy(a.sk.pos); s.position.y += .34 * a.sk.rot.scale.x; s.position.z += .8 * a.sk.rot.scale.x; }
    for (const b of bobler) { if (!b.s.visible) continue; b.t -= dt; if (b.t <= 0) { b.s.visible = false; b.a = null; continue; } const u = Math.min(1, (b.v - b.t) * 5), z = sprett(u) * Math.min(1, b.t * 6) * klem(b.a.sk.rot.scale.x, .8, 1.2); b.s.scale.set(1.4 * z, .667 * z, 1); b.s.position.copy(b.a.sk.pos); b.s.position.y += 1.72 * b.a.sk.rot.scale.x + (b.a.sk.hoyde || 0); b.s.position.x += b.side * (vinnere.includes(b.a.p.pid) ? 1.16 : .76) * b.a.sk.rot.scale.x; b.s.position.z += .7; }
  }

  // --- Det som skjer: fra meldingene ---
  let f = '', d = '', vist = 0, lederne = [], vinnere = [], kand = [], valgt = {}, startet = false, kv = 0, sonar = 0; const LP = { pek: [.38, 1.3, .65, 185, 2.4, .5], avsl: [.36, 1.2, .55, 150, 2.6, 1.3], krone: [.38, 1.2, .5, 130, 2.5, .6], hevn: [.36, 1.2, .55, 150, 2.4, .7], fasit: [.36, 1.1, .5, 140, 2.2, .5] }, LN = ['himmel', 'mane', 'front', 'varm', 'kant', 'miljo']; let lysM = 'pek'; // lyset skrus etter hva som skjer: himmel, måne, fyll, varmt lys, kant og speiling
  const lys = { ...Object.fromEntries(LN.map((n, i) => [n, LP.pek[i]])), varmFarge: '#ffb869', varmPos: [X0, 10, Z0 + 7] };
  const kam = (p, l, fov, tr) => k.kamera([X0 + p[0], p[1], Z0 + p[2]], [X0 + l[0], l[1], Z0 + l[2]], fov, tr), ut_ = () => (N <= 8 ? 0 : N <= 16 ? 1.7 : 4.2) + Math.max(0, 1.77 - k.aspekt) * 7;
  const vidt = (tr = 1.4) => { const u = ut_(); kam([0, 5 + u * .35, 12.7 + u], [0, 3 + u * .16, -1.5], 38, tr); };
  const ro = x => { const a = x.a; if (!x.aimMal) a.sk.modus = x.klar ? 'svart' : 'tenk'; };
  const skilt = () => { for (const x of st.values()) x.a.visSkilt = N <= 16 && !vinnere.includes(x.a.p.pid); };

  // Lyskasterne som streifer: raskt av sted, stopp på én, og den kvepper til
  const sok = [0, 1].map(i => ({ p: W(i ? 3 : -3, 0, 1), t: .4 + i * .9, v: 1, a: null }));
  function streif(dt, jakt = 1) {
    sok.forEach((q, i) => {
      q.t -= dt * jakt; if (q.t <= 0) { const l = k.liste().filter(a => a !== sok[1 - i].a && a !== q.a); if (!l.length) return; q.a = l[Math.floor(til() * l.length)]; q.fra = q.p.clone(); q.t = q.v = 1.9 + til() * 1.2; q.sett = false; }
      if (!q.a) return; const u = 1 - q.t / q.v, e = glatt(u / .42), m = q.a.sk.pos; q.p.lerpVectors(q.fra, m, e); q.p.z += Math.sin(e * Math.PI) * 1.6; q.p.y = Math.max(0, m.y * e);
      if (u > .42 && !q.sett) { q.sett = true; const x = st.get(q.a.p.pid); if (f === 'pek' && x) { x.skvett = .75; q.a.sk.modus = 'skrem'; q.a.sk.hoppOpp(3.6); K.hoppV = 1; } }
    });
  }
  const lysene = (n = 1) => { for (const i of [0, 1]) k.lyskaster(i, sok[i].p, { farge: i ? '#ffe2ae' : '#fff2cf', styrke: n * .62, bredde: 1.35 }); };

  function vekt(p) { return teller.get(p)?.userData.n || 0; }
  function finnLedere() { const m = Math.max(0, ...[...teller.values()].map(s => s.userData.n || 0)); lederne = m ? [...teller.keys()].filter(p => vekt(p) === m) : []; }
  function pekPaa(r, i, straks) { // én lyslenke fra r[0] til r[1]
    const x = st.get(r[0]), y = st.get(r[1]); if (!x || !y) return; const selv = x === y, dx = y.p.x - x.p.x, dz = y.p.z - x.p.z, w = selv ? 0 : klem(Math.atan2(dx, dz), -1.25, 1.25);
    x.a.sk.vend = selv ? -x.v * .4 : w; x.arm = selv ? (x.v > 0 ? 'av' : 'ah') : dx > 0 ? 'av' : 'ah'; x.aimMal = selv ? () => v2.set(x.a.sk.pos.x, x.a.sk.pos.y + 2.5 * x.a.sk.rot.scale.x, x.a.sk.pos.z + .5) : bryst(y.a); x.skjulVott = false; x.paa = r[1]; x.a.sk.modus = 'peker'; if (straks) x.aim = 1; else { x.stot = 1; x.a.sk.trykk = .5; }
    const slipp = () => { x.ventL = null; const l = nyLenke(i % MAKS, x, y, { straks, sikker: r[2], farge: r[2] ? '#ffc93c' : null, treff: () => truffet(y, x, r[2]) }); if (straks) { y.tall++; settTall(r[1], y.tall, 0); } return l; }; if (straks) slipp(); else x.ventL = { t: .2, slipp };
  }
  function truffet(y, x, sikker) {
    y.tall++; settTall(y.a.p.pid, y.tall); const a = y.a, foer = lederne.join(); finnLedere(); const n = y.tall; a.sk.trykk = 1; a.sk.hoppOpp(2.6 + Math.min(3, n * .5)); a.sk.modus = 'skrem'; y.skvett = .7; flamme = { a: y.v, t: k.tid, c: x.farge.clone() };
    k.sprut(bryst(a)().clone(), sikker ? 40 : 22, { farger: ['#' + x.farge.getHexString(), '#ffffff', '#ffe9a8'], fart: 4.2, opp: 2, liv: .8, tyngde: 6, str: .22, glod: 2.2 }); k.slag(.12 + Math.min(.4, n * .06)); if (n > 2) k.rist(.1 + n * .04); if (foer !== lederne.join()) K.byttet = 1; siktKam(y);
  }
  const siktKam = y => { const u = ut_(), x = y.p.x - X0; kam([x * .07, 4.6 + u * .35, 11.8 + u], [x * .11, 3.72 + u * .1, -2], 37, 2.2); };

  // Når krona er delt ut, hopper de andre til side, så ingen står skjult bak den som får den
  function rydVei(straks) {
    const luke = vinnere.length > 1 ? [.6, .82, .84][vinnere.length - 2] : N > 16 ? .3 : .4;
    for (let t = 0; t < 3; t++) {
      const l = [...st.values()].filter(x => x.t === t && !vinnere.includes(x.a.p.pid)).sort((a, b) => a.v - b.v); if (!l.length) continue;
      const nv = l.filter(x => x.v < 0).length > l.length / 2 ? Math.ceil(l.length / 2) : l.length >> 1, dv = Math.min(N > 8 ? .21 : .27, (1.2 - luke) / Math.max(1, Math.max(nv, l.length - nv) - 1));
      l.forEach((x, i) => { x.v = i < nv ? -luke - (nv - 1 - i) * dv : luke + (i - nv) * dv; x.p.set(...pol(x.v, R0 + t * DY + .82, H[t])).add(G.position); if (straks) hjem(x, true); else sprang(x, x.p, { v: .3 + til() * .12, h: .55 }); x.a.sk.vend = motMidten(x); });
    }
  }
  const motMidten = x => klem(Math.atan2(X0 - x.p.x, Z0 + SZ - x.p.z), -1.1, 1.1);
  const vinnerPlass = (j, n) => W(n === 1 ? 0 : (j / (n - 1) * 2 - 1) * DELT[n][0], TOPP + .04, SZ + (n > 2 && (j === 0 || j === n - 1) ? .3 : 0));
  function kronet(l, m, straks) { // krona faller, lenkene suges inn, og vinneren springer opp på søylen
    vinnere = l.filter(p => st.has(p)); if (!vinnere.length) return; if (straks) rydVei(true); skilt(); k.stemning('gull'); paerM = 'fest'; lysM = 'krone'; const n = vinnere.length;
    for (const x of st.values()) if (!vinnere.includes(x.a.p.pid)) { x.a.sk.vend = motMidten(x); const mot_ = x.paa && vinnere.includes(x.paa); x.aimMal = mot_ ? bryst(st.get(x.paa).a) : null; x.a.sk.modus = straks ? (mot_ ? 'peker' : 'klapp') : 'jubel'; x.etter = straks ? 0 : 2.2 + til(); x.hyl = mot_ ? 'peker' : 'klapp'; }
    for (const q of lenker) { if (vinnere.includes(q.til.a.p.pid) && !straks) q.inn = true; else q.dempet = true; } K.uro = 0; pute.visible = false; if (n > 1) { soyle.userData.ned = true; soyler.forEach((m, j) => { if (j >= n) return; const q = vinnerPlass(j, n); m.visible = true; m.position.set(q.x - X0, straks ? .26 : -1.2, q.z - Z0); m.scale.set(DELT[n][2], 1, DELT[n][2]); m.userData.opp = 1; }); if (!straks) k.rist(.5); }
    vinnere.forEach((p, j) => {
      const x = st.get(p), a = x.a, kr = kroner[j]; x.aimMal = null; x.skjulVott = true; a.skala = n > 1 ? DELT[n][1] : 1.46; a.sk.vend = 0;
      const opp = () => { if (!j && !straks) rydVei(); a.sk.modus = 'jubel'; kapper[j].visible = true; a.sk.indre.add(kapper[j]); kapper[j].userData.u = straks ? 1 : 0; const q = vinnerPlass(j, n); if (straks) { a.sk.pos.copy(q); a.sk.mal.copy(q); x.hopp = null; } else sprang(x, q, { v: .72, h: 2.6, saa: () => { k.rist(.5); k.slag(.8); k.konfetti(q.clone().add(V3(0, 1.6, .4)), 150); k.sprut(q, 60, { farger: ['#ffc93c', '#fff2c0', '#ffffff'], fart: 7, opp: 2, liv: 1, tyngde: 7, str: .22, glod: 2.2 }); } }); };
      if (straks) { kr.g.visible = true; kle(kr, a); opp(); return; }
      if (j) { kr.g.visible = true; kr.pos.copy(K.pos); kr.g.position.copy(K.g.position); } kr.modus = 'fall'; kr.u = 0; kr.fra = kr.g.position.clone(); kr.a = a; kr.fra.y = Math.max(kr.fra.y, a.sk.pos.y + 3.6 * a.sk.rot.scale.x); kr.saa = () => { a.sk.trykk = 1; k.blink('#fff0c0', .5); k.slag(1); k.rist(.7); k.sprut(kr.g.getWorldPosition(V3(0, 0, 0)), 70, { farger: ['#ffc93c', '#fff2c0', '#ffffff'], fart: 6, opp: 3, liv: 1.1, tyngde: 6, str: .24, glod: 2.4 }); x.vent = { t: .42, saa: opp }; };
    });
    stral.visible = true;
    kam([n > 1 ? 0 : .9, 4.3, n > 1 ? 14 : 13.6], [0, 3.4, SZ], n > 1 ? 37 : 35, 2.4); for (const s of teller.values()) s.userData.bort = 1; kv = 0;
    { const bredde = n === 1 ? 1.5 : 1.3 + n * .55; k.lyskaster(0, vinnerLys, { farge: '#ffe9b0', styrke: .3, bredde }); k.lyskaster(1, null); for (const i of [2, 3]) k.lyskaster(i, vinnerLys, { farge: '#ffd98a', styrke: .75, bredde }); } k.fokus(vinnerLys, { bredde: 6.5, styrke: .7 });
  }
  const vinnerLys = W(0, .2, SZ);

  // Den med krona har bestemt seg: gull tilbake fra én, eller en klem til alle
  function hevn(p, valg, hos, straks) {
    if (valgt[p]) return; valgt[p] = valg; const x = st.get(p); if (!x || straks) return; const a = x.a;
    if (valg === 'klem') { a.sk.modus = 'jubel'; k.stemning('fest'); lysM = 'fasit'; const l = (hos || []).map(q => st.get(q)).filter(Boolean); l.slice(0, 22).forEach((y, i) => { for (const e of l.length < 8 ? [0, .28] : [0]) if (HJ.length < NH) HJ.push({ fra: a.sk.pos.clone().add(V3((til() - .5) * .8, 2.2, .3)), til: () => v2.copy(y.a.sk.pos).add(V3(0, 1.5 * y.a.sk.rot.scale.x, .3)), a: y.a, t0: k.tid + i * .09 + e, v: .9 + til() * .25, h: 1.5 + til(), s: .95 }); y.aimMal = null; y.klem = .8 + i * .09; if (l.length <= STORT) flyt(y.a, '+50', '#ffc0d0', .85 + i * .09); }); flyt(a, '+100', '#ffd24a', .25, a.sk.pos.x < X0 - .2 ? -1 : 1); k.sprut(a.sk.pos.clone().add(V3(0, 2, .3)), 50, { farger: ['#ff5a7a', '#ffd0da', '#ffffff'], fart: 5, opp: 4, liv: 1.4, tyngde: 4, str: .26, glod: 1.6 }); vidt(2.2); lysene(.6); }
    else { const y = st.get(valg); if (!y) return; k.stemning('ran'); a.sk.vend = klem(Math.atan2(y.p.x - a.sk.pos.x, y.p.z - a.sk.pos.z), -.95, .95); x.arm = y.p.x > a.sk.pos.x ? 'av' : 'ah'; x.skjulVott = false; x.aimMal = bryst(y.a); a.sk.modus = 'peker'; x.stot = 1; k.lyskaster(0, y.a, { farge: '#ff6a55', styrke: .9, bredde: 1.4 }); y.aimMal = null; y.a.sk.modus = 'skrem'; y.a.sk.hoppOpp(5); k.rist(.45); y.ran = .35; y.tilHvem = a; flyt(y.a, '−200', '#ff6a6a', .3); flyt(a, '+200', '#ffd24a', 1.35, vinnere.length > 1 ? (a.sk.pos.x < X0 ? -1 : 1) : y.p.x > a.sk.pos.x ? -1 : 1); const u = ut_() * .6, yx = y.p.x - X0; kam([yx * .2, 4.6 + u * .5, 12.2 + u], [yx * .4, 3 + y.t * .4, -.4], 36, 2.4); }
  }

  function nyDel(m) {
    f = m.f; if (f === 'pek') { k.stemning('vanlig'); lysene(); paerM = 'pek'; }
    if (f === 'avsl') { lysM = 'avsl'; for (const x of st.values()) { x.skjulVott = true; x.klar = false; x.a.sk.modus = 'tenk'; x.tall = 0; x.aimMal = null; } }
    if (f === 'hevn' && !Object.keys(m.valg || {}).length) { const u = ut_(); kam([-1.4, 5 + u * .35, 13 + u], [0, 3.1 + u * .14, -.3], 38, 1.5); k.stemning('spenn'); lysM = 'hevn'; lysene(1.1); k.lyskaster(2, vinnerLys, { farge: '#ffe2a0', styrke: .8, bredde: 1.5 }); k.fokus(null); }
  }
  function nyDrama(m) {
    d = m.d; if (d === 'mork') { k.stemning('morke'); paerM = 'mork'; K.modus = 'sveve'; K.mal.copy(W(0, 4.6, -1.2)); K.fartS = 3.2; lysene(.9); const u = ut_(); kam([0, 4.6 + u * .35, 11.8 + u], [0, 3.4 + u * .12, -2], 37, 1.2); }
    if (d === 'strek') { k.stemning('spenn'); paerM = 'pek'; K.modus = 'sveve'; for (const i of [0, 1]) k.lyskaster(i, null); }
    if (d === 'pust') { K.uro = .6; for (const q of lenker) if (lederne.includes(q.til.a.p.pid)) q.puls = 1; const y = st.get(lederne[0]); if (y && lederne.length === 1) { const u = ut_() * .7, yx = y.p.x - X0; kam([yx * .32, 4.5 + y.t * .5 + u * .3, 10.8 + u], [yx * .46, 3.72 + y.t * .7 + u * .06, -2], 36, 1.4); k.fokus(y.a, { bredde: 4.5 }); k.lyskaster(0, y.a, { styrke: .7, bredde: 1.3 }); } else vidt(1.6); k.stemning('morke'); }
  }

  return {
    lys, rydd() { for (const x of st.values()) { delete x.a.sk.steg; x.a.sn = ''; } for (const q of kroner) q.g.removeFromParent(); for (const m of kapper) m.removeFromParent(); for (const t of [...Object.values(tallTex), ...Object.values(boblTex)]) t.dispose(); },
    spor(ny, skifte) {
      S = ny; const nyP = plassering(); if (nyP || !startet) for (const x of st.values()) if (A(x.a.p.pid) === x.a && !vinnere.includes(x.a.p.pid)) hjem(x, !startet); for (const [p, x] of st) if (!k.spillere.has(p)) { st.delete(p); const s = teller.get(p); if (s) s.visible = false; }
      skilt(); if (!startet) { startet = true; k.liste().forEach((a, i) => { a.sk.fall = k.rolig ? 0 : 5 + i % 9 * .5; }); kam([1.9, 2.5, 6.6], [0, 1.95, SZ], 32, 2); k.klippTil(); k.fokus(W(0, 1.7, SZ), { bredde: 2.2 }); kv = 1.25; }
    },
    ramme(m, ny) {
      S = ny || S; if (plassering()) for (const x of st.values()) if (!vinnere.includes(x.a.p.pid)) hjem(x); const straks = f === ''; if (m.f !== f) nyDel(m);
      if (f === 'pek') for (const p of m.klar) { const x = st.get(p); if (x && !x.klar) { x.klar = true; if (!x.skvett) ro(x); if (!straks) { x.a.sk.hoppOpp(4.2); x.stot = 1; k.sprut(x.a.sk.pos.clone().add(V3(0, 2.4 * x.a.sk.rot.scale.x, 0)), 14, { farger: ['#' + x.farge.getHexString(), '#ffffff'], fart: 3, opp: 2.5, liv: .8, tyngde: 5, str: .2, glod: 2 }); } } }
      if (m.d && m.d !== d) nyDrama(m); if (m.d) kand = m.kand || [];
      if (m.pek) { const alt = straks || m.pek.length - vist > 2; while (vist < m.pek.length) { pekPaa(m.pek[vist], vist, alt); vist++; } if (alt) finnLedere(); }
      if (m.tall) for (const [p, n] of m.tall) { const x = st.get(p); if (n && x && x.tall !== n) { x.a.visSkilt = true; x.tall = n; settTall(p, n, .6); x.a.sk.hoppOpp(2.4); x.a.sk.modus = 'skrem'; x.skvett = .5; finnLedere(); if (!straks) k.slag(.12); } }
      if (m.topp?.length && !vinnere.length) kronet(m.topp, m, straks); if (m.valg) for (const p in m.valg) hevn(p, m.valg[p], m.hos?.[p], straks);
      for (const h of m.h) { const x = st.get(h.p); if (!x) continue; if (h.t === 'reak') { boble(x.a, h.r); if (!x.hopp) { x.a.sk.hoppOpp(3.4); if (!x.aimMal && !vinnere.includes(h.p)) { x.a.sk.modus = h.r === 'nei' ? 'skrem' : h.r === 'ler' ? 'ler' : 'jubel'; x.skvett = 1.1; } } } if (h.t === 'be') { boble(x.a, 'be'); x.a.sk.modus = 'dukk'; x.skvett = 1; x.aimMal = null; if (HJ.length < NH && vinnere.length) { const w = st.get(vinnere[0]); HJ.push({ fra: x.a.sk.pos.clone().add(V3(0, 1.6, .3)), til: () => v2.copy(w.a.sk.pos).add(V3(0, 2, .3)), a: w.a, t0: k.tid, v: 1, h: 1.4, s: .55 }); } } }
    },
    fasit(ny) {
      S = ny; const F = S.fasit; plassering(); const straks = !startet; startet = true; if (straks) { for (const x of st.values()) hjem(x, true); k.liste().forEach(a => { a.sk.pos.copy(a.sk.mal); }); }
      for (const q of lenker) q.dempet = true; for (const s of teller.values()) s.userData.bort = 1; f = 'fasit'; k.stemning('fest'); paerM = 'fest'; if (!vinnere.length && F.topp.length) kronet(F.topp, F, true); lysM = 'fasit';
      const best = []; if (N > 16) for (const x of [...st.values()].filter(x => x.a.p.pluss > 0 && !vinnere.includes(x.a.p.pid)).sort((a, b) => b.a.p.pluss - a.a.p.pluss || b.t - a.t)) if (best.length < 6 && Math.abs(x.v) > .42 && best.every(p => Math.abs(st.get(p).v - x.v) > .3)) best.push(x.a.p.pid); // mange spillere: noen av de beste får navneskilt, med luft mellom
      for (const x of st.values()) { const p = x.a.p.pid, g = x.a.p.pluss || 0, vinn = vinnere.includes(p); x.aimMal = null; x.skjulVott = true; x.skvett = 0; x.etter = 0; x.a.sk.vend = vinn ? 0 : -x.v * .5; x.a.sk.modus = vinn ? 'dans' : g > 0 ? 'jubel' : 'trist'; if (!vinn) { x.etter = g > 0 ? 1.6 + til() * 1.5 : 2.6; x.hyl = 'dans'; } x.a.visSkilt = !vinn && (N <= 16 || best.includes(p)); }
      const u = ut_(); if (vinnere.length) { kam([0, 4.5 + u * .3, 13.4 + u * .9], [0, 3.02 + u * .1, -.2], 37, 1.3); k.lyskaster(0, vinnerLys, { farge: '#ffe9b0', styrke: .28, bredde: 1.5 }); k.lyskaster(1, W(-4.4, .9, -1.5), { farge: '#5ab0ff', styrke: .55, bredde: 1.6 }); k.lyskaster(2, W(4.4, .9, -1.5), { farge: '#ff7ab8', styrke: .9, bredde: 1.6 }); k.lyskaster(3, vinnerLys, { farge: '#ffc65a', styrke: .7, bredde: 1.8 }); for (const s of [-1, 1]) k.konfetti(W(s * 5, 1.2, 2), 120); k.fest(1); } else { vidt(1.3); K.modus = 'pute'; K.mal.copy(W(0, TOPP + .26, SZ)); k.stemning('vanlig'); }
      k.fokus(null);
    },
    steg(dt, t) {
      LN.forEach((n, i) => { lys[n] = mot(lys[n], LP[lysM][i], dt, 5); }); vendt.copy(kamQ()); if (kv > 0 && f !== 'fasit') { kv -= dt; if (kv <= 0 && (f === 'pek' || f === '')) { vidt(1.5); k.fokus(null); } }
      if (f === 'pek') streif(dt); if (f === 'avsl' && d === 'mork') streif(dt, 3.4); if (f === 'hevn' && !Object.keys(valgt).length) streif(dt, 1.5);
      for (const x of st.values()) {
        const sk = x.a.sk, q = x.a.skilt; if (q && !q.userData.fri) { const m = q.material; q.userData.fri = true; q.material = new T.SpriteMaterial({ map: m.map, depthTest: false, depthWrite: false, fog: false, toneMapped: false }); q.renderOrder = 6; m.dispose(); } if (x.ventL && (x.ventL.t -= dt) <= 0) x.ventL.slipp(); if (x.vent && (x.vent.t -= dt) <= 0) { const w = x.vent; x.vent = null; w.saa(); } if (x.skvett > 0 && (x.skvett -= dt) <= 0) { x.skvett = 0; if (f === 'pek') ro(x); else sk.modus = x.aimMal ? 'peker' : x.hyl || 'tenk'; if (f === 'hevn' && x.paa && vinnere.includes(x.paa) && !valgt[x.paa] && !vinnere.includes(x.a.p.pid)) { x.aimMal = bryst(st.get(x.paa).a); sk.modus = 'peker'; } } if (x.etter > 0 && (x.etter -= dt) <= 0) { x.etter = 0; sk.modus = x.hyl; }
        if (x.klem > 0 && (x.klem -= dt) <= 0) { sk.modus = 'jubel'; sk.hoppOpp(5); } if (x.ran > 0 && (x.ran -= dt) <= 0) { x.ran = 0; k.mynter(x.a, x.tilHvem, 26, { tid: .9, hoyde: 2.6, mellom: .045, str: .62 }); x.trist = .5; } if (x.trist > 0 && (x.trist -= dt) <= 0) { x.trist = 0; sk.modus = 'trist'; }
      }
      // Krona svever over den som leder. Står det likt, vingler den mellom dem, og er alle uenige, hopper den fra hode til hode
      if (f === 'avsl' && K.modus === 'sveve' && d !== 'mork') { const l = kand.length ? kand : lederne; if (l.length) { sonar += dt * (kand.length ? 5.2 : l.length > 1 ? 1.5 : 1); const y = st.get(l[Math.floor(sonar) % l.length]); if (y) { K.mal.copy(y.a.sk.pos); K.mal.y += 2.45 * y.a.sk.rot.scale.x + .72; if (kand.length && Math.floor(sonar) !== K.sist) { K.sist = Math.floor(sonar); y.a.sk.hoppOpp(3); k.lyskaster(0, y.a, { styrke: .8, bredde: 1.3 }); } } } K.fartS = d === 'pust' ? 6 : 2.2; }
      if (f === 'pek') { K.fartS = .55; if (til() < dt * .22) K.hoppV = 1; } lys.varmPos[0] = mot(lys.varmPos[0], K.modus === 'hode' ? X0 : K.g.position.x, dt, 4); pute.scale.setScalar(1); const ned = soyle.userData.ned; soyle.position.y = mot(soyle.position.y, ned ? -1.1 : .26, dt, 6); if (ned) for (const m of soyler) if (m.visible) m.position.y = mot(m.position.y, .26, dt, 7);
      kapper.forEach(m => { if (!m.visible) return; m.userData.u = Math.min(1, (m.userData.u || 0) + dt * 2.4); const z = Math.max(.001, sprett(m.userData.u)); m.scale.set(1.04 * z, z, 1.04 * z); m.rotation.y = Math.sin(t * 2.4) * .03; });
      const a = stral.material.uniforms.a; a.value = mot(a.value, vinnere.length ? .22 : 0, dt, 3); stral.position.y = 3.6; stegPaerer(t); stegLenker(dt, t); stegKrone(dt, t); stegMerker(dt, t); stegFlytere(dt); stegHjerter(t);
    },
  };
  function kamQ() { const b = k.bilde; O.position.copy(b.p); O.rotation.set(0, 0, 0); BM.lookAt(b.p, b.l, OPP); return q1.setFromRotationMatrix(BM); }
};
