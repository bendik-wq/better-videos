// Nissekanonen i 3D: en stor kanon ved landsbyens utkant, en flyrute mellom hyttene og en pipe som stikker opp av snøen.
import { sted, MUNN, VINKEL, PIPE_H } from './fysikk.js';
const X0 = 60, Z0 = 272, PIVOT = 2.85, STR = 1.3; // kanonen står i (X0, Z0) og skyter mot -z
const RING = ['#e8364c', '#ffc42e', '#3f7be0'], SPOR = ['#ff8a96', '#ffd98a', '#9cc8ff', '#a6f0c4', '#e0b3ff', '#ffb08a', '#ffffff', '#ffa9de', '#9ff0ee', '#d6f08a', '#ffc7b0', '#b9c2ff'];
export default (k, S) => {
  const { T, V3, klem, mot, del, smelt, deler: D, mat } = k, V = (x, y, z) => V3(X0 + x, y, Z0 + z), glatt = u => { u = klem(u); return u * u * (3 - 2 * u); }, nett = (g, m = mat) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
  const O = new T.Object3D(), gr = k.gruppe, kf = new T.Color(); let kam = null, m = null, fly = null, slutt = false, malNr = -1, malT = 0, mm = null, puls = 0, tur = 0, kast = 0, rekyl = 0, lunte = 1, lagt = [];

  // --- Snøen: henger sammen med landsbyen bak, og er flat i flyruta ---
  const h = (x, z) => { const lx = Math.abs(x - X0), lz = z - Z0, ut = Math.max(glatt((lx - 21) / 26), glatt((lz - 9) / 20), glatt((-91 - lz) / 14)), t = glatt((z - 158) / 14); return (Math.sin(x * .13) * Math.cos(z * .11) * 1.3 + 1.9 + glatt((lx - 26) / 45) * 9 + Math.sin(x * .31 + z * .2) * .3) * ut * t + k.hoyde(x, z) * (1 - t) * (1 - t) - .03; };
  { const g = new T.PlaneGeometry(270, 176, 108, 88).rotateX(-Math.PI / 2).translate(X0, 0, 246), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, h(p.getX(i), p.getZ(i))); g.computeVertexNormals();
    const b = new T.Mesh(g, new T.MeshStandardMaterial({ color: '#d5e0fb', roughness: .9, emissive: '#1b2a63', emissiveIntensity: .45 })); b.receiveShadow = true; b.onBeforeRender = (r, s, c) => { if (c.layers.mask & 2) kam = c; }; gr.add(b); }
  let fro = 11; const rnd = () => (fro = fro * 16807 % 2147483647) / 2147483647;
  const trer = []; for (let i = 0; i < 400 && trer.length < 80; i++) { const x = (rnd() * 2 - 1) * 75, z = 12 - rnd() * 118; if (Math.abs(x) < 25 - (z > -50 && z < -14 ? 6 : 0) && z > -93 || Math.abs(x) < 11 && z > -100 || trer.some(q => Math.hypot(q[0] - x, q[1] - z) < 3.4)) continue; trer.push([x, z, .85 + rnd() * .9]); }
  { const I = new T.InstancedMesh(D.gran1, mat, trer.length); trer.forEach(([x, z, s], i) => { O.position.set(X0 + x, h(X0 + x, Z0 + z) - .1, Z0 + z); O.rotation.set(0, i, 0); O.scale.setScalar(s); O.updateMatrix(); I.setMatrixAt(i, O.matrix); }); I.receiveShadow = true; I.frustumCulled = false; gr.add(I); }
  [[-13, -25, .5], [-19, -41, .8], [17, -36, -.6], [15.5, -51, -.5], [-27, -62, .9], [27, -70, -.8]].forEach(([x, z, r], i) => { const q = nett(D['hytte' + i % 3]); q.position.set(X0 + x, h(X0 + x, Z0 + z) - .1, Z0 + z); q.rotation.y = r; q.scale.setScalar(1.15); gr.add(q); });
  { const R = []; for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const z = -8 - i * 10, x = s * (z < -48 ? 19 : 9.5); for (let j = 0; j < 4; j++) R.push(del(new T.CylinderGeometry(.13, .13, .4, 8), j % 2 ? '#ffffff' : '#d8202f', [X0 + x, .2 + j * .4, Z0 + z])); R.push(del(new T.SphereGeometry(.3, 10, 7), ['#ffc83a', '#ff5a6a', '#6fb6ff', '#6fe0a0'][i % 4], [X0 + x, 1.85, Z0 + z], 1, [0, 0, 0], 2.4)); } gr.add(nett(smelt(R))); }

  // --- Kanonen med lunte ---
  const kanon = new T.Group(), lop = new T.Group(); kanon.position.copy(V(0, 0, 0)); lop.position.y = PIVOT; const vogn = nett(D.kanon_vogn); vogn.position.y = PIVOT; lop.add(nett(D.kanon_lop)); kanon.add(vogn, lop); gr.add(kanon); lop.rotation.x = VINKEL;
  const kurve = new T.CatmullRomCurve3([V3(0, 2.2, 2.75), V3(.05, 2.9, 2.9), V3(.55, 3.5, 3.3), V3(1.35, 3.3, 3.9), V3(1.9, 3.75, 4.6), V3(2.7, 4.3, 4.6)]), LS = 40, tau = new T.Mesh(new T.TubeGeometry(kurve, LS, .13, 7), new T.MeshStandardMaterial({ color: '#f0dcae', roughness: .9, emissive: '#6b4a18', emissiveIntensity: .5 })), glo = new T.Mesh(new T.IcosahedronGeometry(.3, 1), new T.MeshBasicMaterial({ color: new T.Color('#ffb02e').multiplyScalar(2.6) })); lop.add(tau, glo);

  // --- Vindpølser: én ved kanonen og én ved målet ---
  const poser = [[-6.5, -7], [0, 0]].map(([x, z]) => { const g = new T.Group(), p = nett(D.kanon_pose); p.position.y = 5.15; g.add(nett(D.kanon_stang), p); g.position.copy(V(x, 0, z)); gr.add(g); return { g, p, r: 0, s: .5 }; });
  // Snøen som driver i vinden, så alle ser hvilken vei det blåser
  const VN = k.kvalitet > 1 ? 14 : 34, drev = Array.from({ length: VN }, () => ({ x: rnd() * 60 - 30, y: .6 + rnd() * 9, z: rnd() * 34 - 17, f: .7 + rnd() * .6 })), driv = new T.InstancedMesh(new T.BoxGeometry(1, .035, .035), new T.MeshBasicMaterial({ color: '#dcebff', transparent: true, opacity: .42, depthWrite: false }), VN); driv.frustumCulled = false; gr.add(driv);

  // --- Målet: tre malte ringer med tall og en pipe i midten ---
  const mal = new T.Group(), pipe = nett(D.kanon_pipe); let ringer = null; const lokk = nett(del(new T.SphereGeometry(1.02, 24, 10), '#f4f8ff', [0, PIPE_H - .12, 0], [1, .24, 1])); lokk.visible = false; mal.add(pipe, lokk); mal.visible = false; gr.add(mal);
  function byggMal(q) {
    if (ringer) { mal.remove(ringer); ringer.children.forEach(o => { if (o.isMesh) o.geometry.dispose(); }); } ringer = new T.Group(); const R = [], r = q.m.r, flate = (a, b, f, y) => R.push(del(new T.RingGeometry(a, b, 72, 1).rotateX(-Math.PI / 2), f, [0, y, 0], 1, [0, 0, 0], 1));
    [0, 1, 2].forEach(i => { flate(i ? r[i] : .2, r[i + 1], RING[i], .05); flate(r[i + 1] - .13, r[i + 1] + .13, '#ffffff', .08); }); const g = new T.Mesh(smelt(R), mat); g.receiveShadow = true; ringer.add(g);
    [3, 2, 1].forEach((n, i) => { const br = r[i + 1] - r[i], s = Math.min(2.3, br * .72); for (const sd of [-1, 1]) { const t = k.skrift(String(n * (q.nr === 2 ? 2 : 1))); t.rotation.x = -Math.PI / 2; t.scale.set(s, s, .35); t.position.set(sd * (r[i] + r[i + 1]) / 2, .1, s * .36); ringer.add(t); } });
    mal.add(ringer); pipe.scale.set(r[0] * 1.04, PIPE_H / 1.75, r[0] * 1.04); lokk.scale.set(r[0] * 1.08, 1, r[0] * 1.08);
  }

  // --- Snøspor i lufta, ett bånd per figur, alt i ett tegnekall ---
  const N = Math.max(1, S.spillere.length), SK = 18, sporG = new T.BufferGeometry(), sp = new Float32Array(N * (SK + 1) * 6), sc = new Float32Array(N * (SK + 1) * 8), ix = []; for (let i = 0; i < N; i++) for (let j = 0; j < SK; j++) { const a = (i * (SK + 1) + j) * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  sporG.setIndex(ix); sporG.setAttribute('position', new T.BufferAttribute(sp, 3)); sporG.setAttribute('color', new T.BufferAttribute(sc, 4)); const spor = new T.Mesh(sporG, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false })); spor.frustumCulled = false; spor.visible = false; gr.add(spor);
  const krater = new T.InstancedMesh(smelt(Array.from({ length: 9 }, (_, i) => del(new T.IcosahedronGeometry(.36 + .1 * Math.sin(i * 2.4), 1), '#f4f8ff', [Math.cos(i * .698) * .82, .04, Math.sin(i * .698) * .82], [1.1, .75, 1.1]))), mat, N); krater.castShadow = krater.receiveShadow = true; krater.frustumCulled = false; gr.add(krater);

  // --- Navnelapper som aldri dekker hverandre ---
  const lapp = new Map(), p1 = V3(0, 0, 0), p2 = V3(0, 0, 0), p3 = V3(0, 0, 0), opp = V3(0, 1, 0);
  function settLapp(b, tekst, gull = false) { const n = tekst + gull; if (b.ln === n) return; b.ln = n; if (b.l) { gr.remove(b.l); b.l.material.map.dispose(); b.l.material.dispose(); } b.l = k.skilt([tekst], gull); b.l.renderOrder = gull ? 7 : 6; b.l.material.depthTest = false; b.l.visible = false; gr.add(b.l); }
  function lapper(dt) {
    if (!kam) return; const stor = N <= 8 ? .058 : N <= 14 ? .048 : .037, f = Math.tan(kam.fov * Math.PI / 360), ute = []; opp.set(0, 1, 0).applyQuaternion(kam.quaternion);
    for (const b of lapp.values()) { if (!b.l) continue; b.l.visible = false; if (!b.vis) { b.dy = b.dx = 0; continue; } p1.copy(b.p).applyMatrix4(kam.matrixWorldInverse); if (p1.z > -2) continue; b.dyp = -p1.z; p2.copy(b.p).project(kam); if (Math.abs(p2.x) > 1.05 || p2.y < -1.1 || p2.y > 1.2) continue; const c = b.l.material.map.image, H = stor * (b.stor || 1) * 1.1; b.nx = p2.x; b.ny = p2.y + H * .8; b.nh = H; b.nb = H * c.width / c.height / kam.aspect; ute.push(b); }
    ute.sort((a, b) => a.ny - b.ny); lagt.length = 0;
    const tak = .6, opptatt = (x, y, b) => lagt.some(q => Math.abs(q.x - x) < q.nb + b.nb + .004 && Math.abs(q.y - y) < (q.nh + b.nh) * .95);
    for (const b of ute) { // nærmeste ledige plass: helst rett over, ellers litt til siden. Aldri opp under overskriften
      let best = 1e9; b.x = b.nx; b.y = Math.min(tak, b.ny); for (let i = 0; i < 12; i++) for (const sx of [0, .55, -.55, 1.1, -1.1, 1.7, -1.7, 2.4, -2.4, 3.2, -3.2]) { const y = Math.min(tak, b.ny) + (b.ny > tak - .12 ? -1 : 1) * i * b.nh * .97, x = b.nx + sx * b.nb, c = Math.abs(y - b.ny) + Math.abs(sx) * b.nb * .75; if (c < best && y <= tak && x + b.nb < .97 && x - b.nb > (fly && kast > k.tid ? -.44 : -.97) && !opptatt(x, y, b)) { best = c; b.x = x; b.y = y; } }
      lagt.push(b); b.dy = mot(b.dy || 0, b.y - b.ny, dt, 14); b.dx = mot(b.dx || 0, b.x - b.nx, dt, 14); const e = b.dyp * f; b.l.visible = true; b.l.scale.set(b.nb * 2 * e * kam.aspect, b.nh * 2 * e, 1); b.l.position.copy(b.p).addScaledVector(opp, (b.nh * .8 + b.dy) * e).addScaledVector(p3.set(1, 0, 0).applyQuaternion(kam.quaternion), b.dx * e * kam.aspect); }
  }
  const info = a => { let b = lapp.get(a.p.pid); if (!b) lapp.set(a.p.pid, b = { i: lapp.size % N, p: V3(0, 0, 0), dy: 0, hopp: 0 }); return b; };

  // --- Hjelp til figurene: plasser og drei rundt midten av kroppen ---
  const E = new T.Euler(), arm = V3(0, 0, 0);
  function sett(a, x, y, z, rx = 0, ry = 0, rz = 0) { const s = a.sk.rot.scale.x, c = .95 * s; E.set(rx, ry, rz); arm.set(0, c, 0).applyEuler(E); a.sk.pos.set(X0 + x - arm.x, y + c - arm.y, Z0 + z - arm.z); a.sk.mal.copy(a.sk.pos); a.sk.vend = ry; a.sk.rot.rotation.set(rx, ry, rz); a.sk.fall = 0; }
  const plass = (i, n) => { const per = n > 24 ? 11 : n > 14 ? 9 : 7, rad = Math.floor(i / per), d = n > 14 ? 1.42 : 1.75; return [5.6 + (i % per) * d + (rad % 2) * d / 2, -1.2 - rad * 2]; };

  // --- Kameraet ---
  const bilder = { kanon: u => k.kamera([X0 + 14.3 - u * 1.2, 8.4 - u * .8, Z0 + 21.5 - u * 2], [X0 + 5.1, 4.5, Z0 - 6], 41, 2.6), mal: (nr = 2.4) => k.kamera([X0 + mm.x, 17, Z0 + mm.z + 22], [X0 + mm.x, .6, Z0 + mm.z + .6], 40, nr) };
  function kamera() {
    if (!m || slutt) return; if (m.f !== 'fly') { const u = m.om / 8000; if (u > (m.nr ? .82 : .98)) k.kamera([X0 + mm.x + 3, 12, Z0 + mm.z + 21], [X0 + mm.x, .8, Z0 + mm.z], 38, 2.2); else bilder.kanon(1 - u); return; }
    const u = k.tid - fly.t0, langt = fly.pk; if (u < .42 || !langt.length) return bilder.kanon(1);
    const tm = Math.max(...langt.map(s => s[3])); if (u > tm * .52) return k.kamera([X0 + mm.x - 1.6, (u > tm + .4 ? 16.5 : 18.5) + (N > 14 ? 1.5 : 0), Z0 + mm.z + (u > tm + .4 ? 22 : 24) + (N > 14 ? 2 : 0)], [X0 + mm.x - 1.6, .6, Z0 + mm.z - .1], 38, 2.9);
    let x = 0, y = 0, z = 0; for (const s of langt) { const q = sted(s, m.v, u); x += q[0] / langt.length; y += q[1] / langt.length; z += q[2] / langt.length; } k.kamera([X0 + x * .5 + 7, y + 3, Z0 + z + 12.5], [X0 + x * .8, y + 1.8, Z0 + z - 3], 44, 6.5);
  }

  function landing(a, b, s) { // idet figuren treffer bakken eller pipa
    const po = s[6], pip = s[7] === 0 && po > 0, p = V(s[4], .3, s[5]); b.landet = k.tid; settLapp(b, po ? `${a.p.navn} +${po}` : a.p.navn, pip); b.stor = pip && N <= 14 ? 1.3 : 1;
    if (pip) { kast = k.tid + 2.6; b.plass = fly.piper++; const t = V(mm.x, PIPE_H + .3, mm.z); k.sprut(t, 60, { farger: ['#3a3340', '#5b5364', '#8d86a0'], fart: 2.4, opp: 6, liv: 1.7, tyngde: 1.5, str: .8, glod: 1, brems: .96 }); k.sprut(t, 45, { farger: ['#ffc928', '#ff8a2a', '#fff2c0'], fart: 4, opp: 9, liv: 1.4, str: .2, glod: 2.2 }); k.slag(.7); k.rist(.6); puls = 1; }
    else { k.sprut(p, N > 14 ? 22 : 38, { farger: ['#ffffff', '#dbe8ff'], fart: 3.4, opp: 5.5, liv: 1, tyngde: 12, str: .34, glod: 1.1 }); k.rist(.25); O.position.copy(V(s[4], .02, s[5])); O.rotation.set(0, b.i, 0); O.scale.setScalar(1.15); O.updateMatrix(); krater.setMatrixAt(b.i, O.matrix); krater.instanceMatrix.needsUpdate = true; }
  }
  const tomKrater = () => { O.scale.setScalar(0); O.position.set(X0, -5, Z0); O.updateMatrix(); for (let i = 0; i < N; i++) krater.setMatrixAt(i, O.matrix); krater.instanceMatrix.needsUpdate = true; }; tomKrater();

  const lys = { himmel: .72, mane: 1.45, front: 1.1, varm: 230 };
  return {
    lys, spor() { if (!m) { k.kamera([X0 + 3, 12, Z0 - 40], [X0, .8, Z0 - 61], 38, 2.2); } k.liste().forEach(a => { a.sk.fall = 0; a.visSkilt = false; a.sk.modus = 'ro'; }); },
    ramme(n) {
      const f0 = m?.f; m = n;
      if (n.nr !== malNr) { malNr = n.nr; malT = k.tid; if (!mm) mm = { ...n.m }; byggMal(n); mal.visible = true; tomKrater(); if (n.nr) for (const a of k.liste()) { const b = info(a); b.landet = b.inne = 0; b.hopp = k.tid + .75 + b.i * .02; b.stor = 1; settLapp(b, a.p.navn); } }
      if (n.f === 'fly') {
        if (!fly) { fly = { t0: k.tid - n.ft / 1000, piper: 0, pk: Object.values(n.sk).filter(s => s[3] > 2.2) }; if (n.ft < 900 && f0) { rekyl = 1; k.rist(1.5); k.slag(1); const q = V(MUNN[0], MUNN[1] + .7, MUNN[2] - .5); k.sprut(q, 150, { farger: ['#ffffff', '#cfd6ee', '#ffdca8'], fart: 7, opp: 5, liv: 1.7, tyngde: .6, str: 1.25, glod: 1, brems: .93, spre: 1.6 }); k.sprut(q, 110, { farger: ['#ffc928', '#ff6a1e', '#fff2c0', '#ff4458'], fart: 15, opp: 9, liv: 1.1, str: .3, glod: 2.6, spre: 1 }); } }
        const d = k.tid - n.ft / 1000 - fly.t0; if (Math.abs(d) > .3) fly.t0 += d;
      } else { fly = null; for (const p of n.inne) { const a = k.spillere.get(p); if (a) { const b = info(a); if (!b.inne) b.inne = Math.max(k.tid, b.hopp || 0); } } }
    },
    fasit(S, skifte) {
      slutt = true; lokk.visible = true; mm ||= { ...S.fasit.m }; if (!ringer) { byggMal({ m: S.fasit.m, nr: 2 }); mal.visible = true; } tomKrater(); fly = null; const re = S.fasit.rekke, n = re.length;
      k.liste().forEach(a => { a.visSkilt = false; const i = re.findIndex(q => q[0] === a.p.pid), b = info(a); b.fas = i; b.fasT = k.tid; if (i < 0) return; b.stor = i ? i < 3 ? 1.15 : .85 : 1.6; settLapp(b, i < 3 ? `${i + 1}. ${a.p.navn} ${re[i][1]}` : a.p.navn, i === 0); a.sk.modus = i < 3 ? 'jubel' : re[i][1] ? 'dans' : 'trist';
        if (i === 0) b.til = [0, PIPE_H + .1, 0]; else if (i < 3) b.til = [i === 1 ? -3.7 : 3.7, 0, 1.6]; else { const j = i - 3, r = n - 3, per = r > 16 ? 13 : r > 8 ? 9 : 8, rad = Math.floor(j / per), ir = Math.min(per, r - rad * per), v = ir > 1 ? (j % per / (ir - 1) - .5) * 2 : 0; b.til = [v * (7.6 + rad * 1.3), 0, -3 - rad * 2.1 + Math.abs(v) * 2.6]; if (Math.abs(b.til[0]) < 2.4 && ir > 1) b.til[2] -= .9; } });
      k.kamera([X0 + mm.x + 1.5, 6.6, Z0 + mm.z + 16.5], [X0 + mm.x, 3, Z0 + mm.z - .5], 40, 1.8); k.konfetti(V(mm.x, 3, mm.z + 1), 220); k.fest(1); k.slag(.5);
    },
    steg(dt, tid) {
      const L = k.liste(), n = L.length, v = m?.v ?? S.fasit?.v ?? 3; if (m) { const q = glatt((tid - malT) / 1.1); mm.x = mot(mm.x, m.m.x, dt, q * 5); mm.z = mot(mm.z, m.m.z, dt, q * 5); }
      if (mm) { mal.position.copy(V(mm.x, 0, mm.z)); poser[1].g.position.copy(V(mm.x - 12.4, 0, mm.z - 4)); puls = Math.max(0, puls - dt * 2); const u = klem((tid - malT) / .8), s = m ? .4 + .6 * k.sprett(u) : 1; ringer.scale.set(s, 1, s); const kl = Math.sin(puls * 14) * .16 * puls; pipe.scale.y = PIPE_H / 1.75 * (1 - kl); }
      kamera(); { const ved = mm && k.bilde.l.distanceTo(V(mm.x, 0, mm.z)) < 9; lys.varm = mot(lys.varm, ved ? 60 : 230, dt, 3); lys.mane = mot(lys.mane, ved ? 1.05 : 1.45, dt, 3); lys.front = mot(lys.front, ved ? .7 : 1.1, dt, 3); lys.himmel = mot(lys.himmel, ved ? .6 : .72, dt, 3); } // snøen nær pipa skal ikke brenne ut
      // kanonen, lunta og vinden
      rekyl = Math.max(0, rekyl - dt * 1.1); const sk = m && m.f !== 'fly' && m.om < 2200 ? (1 - m.om / 2200) : 0, r2 = rekyl * rekyl; kanon.position.z = Z0 + r2 * 2.4; lop.scale.set(1 + sk * .07 * (1 + Math.sin(tid * 38) * .5) - r2 * .1, 1 + sk * .07 * (1 + Math.sin(tid * 38) * .5) - r2 * .1, 1 - sk * .05 + Math.sin(rekyl * 16) * .1 * rekyl); lop.rotation.x = VINKEL + r2 * .16;
      lunte = m && m.f !== 'fly' ? mot(lunte, klem(m.om / 8000), dt, 12) : m ? 0 : 1; tau.geometry.setDrawRange(0, Math.ceil(lunte * LS) * 42); tau.visible = glo.visible = lunte > .015 && !slutt; if (glo.visible) { kurve.getPoint(lunte, glo.position); glo.scale.setScalar(.8 + Math.random() * .7); if (m && Math.random() < dt * 40) { p3.copy(glo.position).applyMatrix4(lop.matrixWorld); k.sprut(p3, 2, { farger: ['#ffc928', '#ff7a1e', '#fff2c0'], fart: 2.6, opp: 1.6, liv: .5, tyngde: 5, str: .16, glod: 2.6, spre: .1 }); } }
      const sty = klem(Math.abs(v) / 11); for (const [i, q] of poser.entries()) { q.r = mot(q.r, v < 0 ? Math.PI : 0, dt, 3); q.s = mot(q.s, sty, dt, 3); q.p.rotation.set(0, q.r + Math.sin(tid * (3 + sty * 6) + i) * .13, -(1 - q.s) * .75 + Math.sin(tid * (4 + sty * 9) + i) * .09, 'YXZ'); q.p.scale.set(.85 + q.s * .5, 1.25, 1.25); }
      const bl = k.bilde.l; drev.forEach((q, i) => { q.x += v * q.f * 1.7 * dt; if (Math.abs(q.x) > 30) q.x = -Math.sign(v) * 30; O.position.set(bl.x + q.x, q.y + Math.sin(tid + i) * .2, bl.z + q.z); O.rotation.set(0, 0, 0); O.scale.set(.5 + Math.abs(v) * .22, 1, 1); O.updateMatrix(); driv.setMatrixAt(i, O.matrix); }); driv.instanceMatrix.needsUpdate = true;
      // figurene
      const u = fly ? tid - fly.t0 : 0; spor.visible = !!fly && u < 7;
      L.forEach((a, i) => {
        const b = info(a), s = m?.sk[a.p.pid]; b.vis = false; if (slutt) { if (b.fas == null || b.fas < 0) { a.skjul = true; return; } const w = klem((tid - b.fasT) / .7), y = b.til[1]; a.skjul = false; a.skala = b.fas === 0 ? 1.45 : b.fas < 3 ? 1.35 : 1.1; if (tid - b.fasT < .05) a.sk.rot.scale.setScalar(.6); sett(a, mm.x + b.til[0], y + (1 - w * w) * 6 * (w < 1 ? 1 : 0), mm.z + b.til[2]); if (w >= 1 && !b.ned) { b.ned = 1; a.sk.trykk = 1; k.sprut(a.sk.pos, 10, { farger: ['#ffffff'], fart: 2, opp: 2, liv: .6, str: .25 }); } b.p.set(a.sk.pos.x, a.sk.pos.y + 2.25 * a.sk.rot.scale.x, a.sk.pos.z); b.vis = true; return; }
        if (!m) { a.skjul = true; return; }
        if (m.f !== 'fly') {
          const venter = tid < (b.hopp || 0), [x, z] = plass(i, n); if (venter) { b.vis = false; return; } // får bli stående i snøen til kameraet har flyttet seg
          if (!b.ln) settLapp(b, a.p.navn); a.skala = STR * (n > 14 ? .92 : 1);
          if (b.inne) { const w = (tid - b.inne) / .75; if (w >= 1) { if (b.oppi !== m.nr) { b.oppi = m.nr; b.tur = ++tur; rekyl = Math.max(rekyl, .3); k.sprut(V(MUNN[0], 7.4, MUNN[2] - .4), 12, { farger: ['#ffffff', '#ffc928'], fart: 2, opp: 3, liv: .6, str: .2 }); } const j = tur - b.tur; a.skjul = j > 2; if (a.skjul) return; a.skala = 1; a.sk.rot.scale.setScalar(1); a.sk.modus = m.om < 2500 ? 'skrem' : 'jubel'; const lx = [0, -.82, .82][b.tur % 3], dyp = -.75 + Math.sin(tid * 3 + b.tur * 2) * .12; sett(a, lx, 6.95 + dyp * .76, MUNN[2] - .1 - dyp * .64, -.3, .45, -lx * .2); return; } const e = klem(w); a.skjul = false; a.sk.modus = 'jubel'; sett(a, x + (MUNN[0] - x) * e, 6.6 * e + Math.sin(e * Math.PI) * 4.2, z + (MUNN[2] - .3 - z) * e, 0, .25, e * e * Math.PI); b.p.set(a.sk.pos.x, a.sk.pos.y + 2.4 * a.sk.rot.scale.x, a.sk.pos.z); return; }
          a.skjul = false; a.sk.modus = m.om < 2500 ? 'skrem' : 'ro'; sett(a, x, 0, z, 0, .3); b.p.set(a.sk.pos.x, 2.3 * a.sk.rot.scale.x, a.sk.pos.z); b.vis = true; return;
        }
        if (!s) { a.skjul = true; return; } const TT = s[3]; a.skala = STR * (n > 14 ? .9 : 1.05); a.skjul = false;
        if (!b.landet && u >= TT) landing(a, b, s);
        if (!b.landet) { const q = sted(s, m.v, Math.max(0, u)), runder = TT < 2.2 ? 1 : 2 + i % 2; a.sk.modus = 'skrem'; sett(a, q[0], q[1] - .95 * STR * (u / TT), q[2], -(runder * 2 - 1) * Math.PI * u / TT, Math.PI * (u / TT), Math.sin(u * 5 + i) * .35 * (1 - u / TT)); b.p.set(X0 + q[0], q[1] + 1.5, Z0 + q[2]); b.vis = n <= 12 && u > .7; if (u > .1 && Math.random() < dt * (n > 14 ? 9 : 22)) k.sprut(V3(X0 + q[0], q[1], Z0 + q[2]), 1, { farger: ['#ffffff', SPOR[a.p.fig % 12]], fart: .7, opp: 0, liv: .9, tyngde: 1.6, str: .2, glod: 1, spre: .7 }); return; }
        const e = tid - b.landet, sc = a.sk.rot.scale.x; b.vis = true;
        if (s[7] === 0 && s[6] > 0) { // ned i pipa, og ut igjen med et smell
          if (e < .5) { a.skjul = true; b.vis = false; return; } const w = klem((e - .5) / .85), vi = Math.PI / 2 + (b.plass % 2 ? 1 : -1) * Math.ceil(b.plass / 2) * .62, R = m.m.r[0] + 1.7 + Math.floor(b.plass / 9) * 1.5, y = PIPE_H * (1 - w) + Math.sin(w * Math.PI) * 5.5; if (!b.ut || b.ut !== b.landet) { b.ut = b.landet; puls = 1; k.sprut(V(mm.x, PIPE_H + .4, mm.z), 26, { farger: ['#3a3340', '#6b6478', '#ffb02e'], fart: 3, opp: 7, liv: 1.1, str: .5, glod: 1.1 }); }
          a.sk.modus = 'jubel'; sett(a, mm.x + Math.cos(vi) * R * w, y, mm.z + Math.sin(vi) * R * w, w * Math.PI * 2, 0); b.p.set(a.sk.pos.x, y + 2.3 * sc, a.sk.pos.z); if (w >= 1 && b.n !== b.landet) { b.n = b.landet; a.sk.trykk = 1; k.konfetti(V3(a.sk.pos.x, 1.5, a.sk.pos.z), 40); } return;
        }
        const OPP = 1.35; if (s[6] > 0 && e > OPP) { const w = klem((e - OPP) / .5); a.sk.modus = 'jubel'; sett(a, s[4], Math.sin(w * Math.PI) * 2 - (1 - w) * .9, s[5], Math.PI * (1 - w), Math.PI * (1 - w)); b.p.set(a.sk.pos.x, a.sk.pos.y + 2.3 * sc, a.sk.pos.z); if (w > .1 && b.n !== b.landet) { b.n = b.landet; k.sprut(V(s[4], .3, s[5]), 12, { farger: ['#ffffff'], fart: 2.4, opp: 4, liv: .7, str: .28 }); } return; }
        const spark = Math.exp(-e * 2.2), kav = Math.sin(tid * 13 + i * 2) * .13 + Math.sin(e * 24) * .3 * spark; a.sk.modus = 'skrem'; sett(a, s[4], -.95 * sc, s[5], Math.PI + .12 * Math.sin(i * 3.1), Math.PI, kav); b.p.copy(V(s[4], 1.15 * sc, s[5]));
      });
      if (spor.visible && kam) {
        L.forEach((a, i) => { if (i >= N) return; const s = m.sk[a.p.pid], c = kf.set(SPOR[a.p.fig % 12]), TT = s?.[3] || 0, etter = u > TT ? klem(1 - (u - TT) * 1.6) : 1; for (let j = 0; j <= SK; j++) { const o = (i * (SK + 1) + j) * 2, t = klem(Math.min(u, TT) - j * .055, 0, 9), q = s ? sted(s, m.v, t) : [0, -9, 0]; p1.set(X0 + q[0], q[1], Z0 + q[2]); const w = s ? sted(s, m.v, t + .05) : q; p2.set(X0 + w[0], w[1], Z0 + w[2]).sub(p1); p3.copy(kam.position).sub(p1).cross(p2).normalize().multiplyScalar(.42 * (1 - j / SK)); sp.set([p1.x + p3.x, p1.y + p3.y, p1.z + p3.z, p1.x - p3.x, p1.y - p3.y, p1.z - p3.z], o * 3); const al = s && u > .05 ? .5 * (1 - j / SK) * etter : 0; sc.set([c.r, c.g, c.b, al, c.r, c.g, c.b, al], o * 4); } }); sporG.attributes.position.needsUpdate = sporG.attributes.color.needsUpdate = true;
      }
      lapper(dt);
    },
  };
};
