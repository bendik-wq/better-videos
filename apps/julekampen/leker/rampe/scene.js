// Torget: storsleden i midten, gjengen i to vinger rundt, og sekken som avslører innholdet i lufta over. I finalen er det mørkt, med én lyskjegle.
const G2 = ['#e8455a', '#2f6fd6', '#1fa06a', '#f0882a'], CZ = 3;
export default (k, S) => {
  const { T, V3, mat, deler, klem, sprett } = k, O = new T.Object3D(), farge = new T.Color(), n = S.spillere.length, stor = n > 12, per = n > 26 ? 14 : 12, ant = stor ? Math.ceil(n / per) : 1, FS = n > 26 ? .8 : n > 12 ? .9 : 1.12;
  const inst = (navn, m, geo) => { const x = new T.InstancedMesh(geo || deler[navn], mat, m); x.castShadow = true; x.frustumCulled = false; for (let i = 0; i < m; i++) x.setMatrixAt(i, O.matrix.makeScale(0, 0, 0)); k.gruppe.add(x); return x; };
  const M = { pose: inst('rampe_pose', 90), g: inst('rampe_gave', 40), t: inst('rampe_kake', 40), k: inst('rampe_kull', 40) }; for (let i = 0; i < 40; i++) M.g.setColorAt(i, farge.set(G2[i % 4]).multiplyScalar(1.15));
  // Glørende skinn bak hver kullklump, så den synes mot det mørke treet
  M.glo = new T.InstancedMesh(new T.CircleGeometry(1.15, 28), new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, uniforms: { t: k.vannTid }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: k.ut('varying vec2 u;uniform float t;void main(){float d=length(u-.5)*2.;gl_FragColor=vec4(vec3(1.,.36,.06)*pow(max(0.,1.-d),1.3)*(1.7+.4*sin(t*7.)),1.);}') }), 40); M.glo.frustumCulled = false; k.gruppe.add(M.glo);
  const legg = (m, i, p, s, rx = 0, ry = 0, rz = 0) => { O.position.copy(p); O.rotation.set(rx, ry, rz); O.scale.setScalar(Math.max(0, s)); O.updateMatrix(); m.setMatrixAt(i, O.matrix); };
  const slede = new T.Group(), kropp = new T.Mesh(deler.rampe_slede, mat), sekk = new T.Mesh(deler.rampe_sekk, mat); for (const m of [kropp, sekk]) { m.castShadow = m.receiveShadow = true; slede.add(m); } sekk.position.set(-.35, 1.0, 0); k.gruppe.add(slede);
  if (stor) { const l = []; for (let r = 1; r < ant; r++) { const y = r * .8, R = 7.2 + r * 1.6; l.push(k.del(new T.LatheGeometry([[R - .8, 0], [R - .8, y - .06], [R - .74, y], [R + .8, y], [R + .8, 0]].map(p => new T.Vector2(...p)), 56, Math.PI / 2 + .02, Math.PI), r % 2 ? '#dfe9ff' : '#f4f8ff', [0, 0, 0], [1.2, 1, 1]), k.del(new T.TorusGeometry(R - .78, .05, 6, 56, Math.PI), '#ffc63a', [0, y, 0], [1.2, 1, 1], [-Math.PI / 2, 0, 0], 1.3)); } const g = new T.Mesh(k.smelt(l), mat); g.position.z = CZ; g.receiveShadow = true; g.castShadow = true; k.gruppe.add(g); }
  const ringer = new T.InstancedMesh(new T.TorusGeometry(.72, .085, 8, 32).rotateX(Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffffff' }), 40); ringer.frustumCulled = false; k.gruppe.add(ringer); const gull = new T.Color('#ffc928').multiplyScalar(1.7), gronn = new T.Color('#3fe08c').multiplyScalar(1.6); for (let i = 0; i < 40; i++) { legg(ringer, i, V3(0, 0, 0), 0); ringer.setColorAt(i, gull); }
  // Lyskjeglen og lysflekken på isen
  const lysMat = (f, side) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side, blending: T.AdditiveBlending, fog: false, uniforms: { a: { value: 0 }, c: { value: new T.Color('#ffe7b0') } }, vertexShader: 'varying vec2 u;varying vec3 q,v;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);q=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: k.ut(`varying vec2 u;varying vec3 q,v;uniform float a;uniform vec3 c;void main(){${f}}`) });
  const kjegle = new T.Mesh(new T.CylinderGeometry(.25, 2.3, 14, 48, 1, true).translate(0, 7, 0), lysMat('float f=pow(abs(dot(q,v)),1.6);gl_FragColor=vec4(c*a*f*(.08+.26*pow(u.y,1.4)),1.);', T.DoubleSide)), flekk = new T.Mesh(new T.CircleGeometry(2.5, 40).rotateX(-Math.PI / 2), lysMat('float d=length(u-.5)*2.;gl_FragColor=vec4(c*a*.14*smoothstep(1.,.72,d),1.);', T.FrontSide)); kjegle.renderOrder = flekk.renderOrder = 4; k.gruppe.add(kjegle, flekk);
  const luer = Array.from({ length: 3 }, () => new T.Mesh(deler.rampe_lue, mat)), glorier = Array.from({ length: 5 }, () => new T.Mesh(deler.rampe_glorie, mat)); let nl = 0, ng = 0; const pynt = [];
  const kle = (a, slem) => { if (!a || a.kledd) return; const m = slem ? luer[nl++] : glorier[ng++]; if (!m) return; a.kledd = m; a.loft = slem ? 1.05 : .5; a.sk.hode.add(m); m.scale.setScalar(slem ? .82 : .8); pynt.push({ m, a, t0: k.tid, y: slem ? .88 : 1.5, slem }); };

  const LYS = { varm: { himmel: .55, mane: 1, front: 1.1, varm: 330 }, spent: { himmel: .36, mane: .6, front: .75, varm: 300 }, rod: { himmel: .34, mane: .6, front: .95, varm: 330 }, mork: { himmel: .13, mane: .14, front: .3, varm: 95 } }, FV = { varm: '#ffbe72', spent: '#ffa04a', rod: '#ff2f1c', mork: '#ffdf9e' };
  const lys = { ...LYS.varm, varmFarge: '#ffbe72', varmPos: [0, 9, 2] }, vf = new T.Color(FV.varm), vmal = new T.Color(); let stem = 'varm', spot = 0, spotX = 0, spotZ = 0, spotF = '#ffe7b0';
  let del = '', m = null, kast = [], ting = [], kastet = new Set(), res = 0, borte = 0, sledeT = 0, skrift = null, kandNr = '', midt = [], sekkRist = 0, startet = false;
  const A = p => k.spillere.get(p), hopp = (a, v = 5) => a && a.sk.hoppOpp(v), alle = () => k.liste();
  const skriv = (t, o) => { if (skrift) { skrift.removeFromParent(); skrift = null; } if (!t) return; skrift = k.skrift(t); const s = Math.min(o.b / skrift.userData.w, o.h); skrift.scale.setScalar(s); skrift.position.set(0, o.y, o.z); k.gruppe.add(skrift); skrift.snurr = o.snurr; };
  // Plassering: vinger med åpning til sleden, eller hel halvring når de mistenkte stilles opp
  function ring(hel, uten = []) {
    const L = alle().filter(a => !uten.includes(a)), N = L.length, rader = N > 12 ? Math.ceil(N / per) : 1, pr = Math.ceil(N / rader);
    L.forEach((a, i) => { const r = i / pr | 0, j = i % pr, ir = Math.min(pr, N - r * pr), R = (stor ? 7.2 : 6.2) + r * 1.6, vm = hel ? Math.min(1.3, ir * .19) : 0, h = Math.ceil(ir / 2); let v;
      if (hel) v = ir > 1 ? (j / (ir - 1) * 2 - 1) * vm : 0; else { const V = j < h, q = V ? j : j - h, m = V ? h : ir - h; v = (V ? -1 : 1) * (.62 + (m > 1 ? q / (m - 1) : .3) * .72); }
      a.sk.mal.set(Math.sin(v) * R * 1.2, r * .8, CZ - Math.cos(v) * R); a.sk.vend = -v * .6; a.sk.fart = 9; a.skala = FS; });
  }
  function fram(mann) { // mannskapet går fram på hver side av sleden
    const L = mann.map(A).filter(Boolean), pr = L.length > 8 ? 4 : 4; [0, 1].forEach(s => L.filter((_, i) => i % 2 === s).forEach((a, i) => { const r = i / pr | 0; a.sk.mal.set((s ? 1 : -1) * (3.95 + (i % pr) * (stor ? 1.22 : 1.5) + r * .55), 0, 4 - r * 1.35); a.sk.vend = s ? -.35 : .35; a.skala = FS * (stor ? 1 : 1.05); a.sk.fart = 11; })); const R = alle().filter(a => !L.includes(a)); R.forEach((a, i) => { a.skala = FS * .86; if (!stor) { const s = i % 2 ? 1 : -1; a.sk.mal.set(s * (5 + (i >> 1) * 1.7), 0, -3.4 + (i >> 1) * .5); a.sk.vend = -s * .5; } });
  }
  const KAM = { rolle: [[0, 4.7, 15.4], [0, 2.1, 0], 38, 1.6], pakk: [[0, 5.9, 16.9], [0, 1.9, 0], 38, 2.2], aapne: [[0, 5.0, 16.3], [0, 3.0, 0], 38, 2], stem: [[0, 5.2, 14.6], [0, .9, 0], 38, 1.6], sveip: [[0, 4.2, 14.2], [0, 1.7, 0], 38, 1.3], kand: [[0, 3.6, 13.2], [0, 2.75, 0], 38, 2.6] }, kam = n => { const [p, l, f, t] = KAM[n], stor_ = stor && n !== 'kand'; k.kamera(stor_ ? [p[0], p[1] + 1.2, p[2] + 3.4] : p, stor_ ? [l[0], l[1] + .5, l[2]] : l, f, t); };
  const apning = () => { const p = V3(-.35, 3.35, 0).applyMatrix4(slede.matrixWorld); return p; };
  function kastFra(id) { const a = A(id); if (!a || kastet.has(id)) return; kastet.add(id); hopp(a, 4.5); kast.push({ fra: a.sk.pos.clone().add(V3(0, 1.5 * FS, .2)), t0: k.tid + .1 }); }
  function nyDel(ny) {
    const f = ny.f; del = f + ny.nr; res = 0; if (f !== 'avsl') alle().forEach(a => { a.linjer = null; a.sk.modus = 'ro'; });
    if (f === 'rolle') { ring(false); kam('rolle'); stem = 'varm'; }
    if (f === 'pakk') { ting.forEach(x => x.bort ||= k.tid); kast = []; kastet = new Set(ny.klar); ring(false); if (ny.nr) fram(ny.mann); sledeT = 0; stem = ny.nr ? 'spent' : 'varm'; kam('pakk'); }
    if (f === 'aapne') { ny.mann.forEach(kastFra); ting = []; stem = 'spent'; kam('aapne'); sekkRist = 1; if (ny.nr) fram(ny.mann); else ring(false); }
    if (f === 'stem') { ting.forEach(x => x.bort ||= k.tid); borte = k.tid; ring(true); stem = 'spent'; kam('stem'); skriv('?', { b: 5, h: stor ? 2.6 : 2.1, y: .35, z: stor ? 1.5 : 1.6, snurr: 1 }); }
    if (f === 'avsl') { skriv(''); borte ||= k.tid - 9; ring(true); stem = 'mork'; kam('sveip'); spot = 1; }
  }
  const slotter = n => { const pr = n <= 9 ? n : n <= 20 ? Math.ceil(n / 2) : Math.ceil(n / 3), s = n <= 7 ? 1.25 : n <= 9 ? 1.05 : n <= 20 ? .92 : n <= 30 ? .84 : .66; return i => { const r = i / pr | 0, ir = Math.min(pr, n - r * pr), rader = Math.ceil(n / pr); return { p: V3((i % pr - (ir - 1) / 2) * 1.42 * s, (stor ? 5.2 : 4.95) + ((rader - 1) / 2 - r) * 1.28 * s, 1.6 + .02 * i), s }; }; };
  function lofte(L, retning = 0) { // én eller flere opp i lyset
    midt = L.filter(Boolean); const N = midt.length; ring(true, midt); midt.forEach((a, i) => { a.sk.mal.set((i - (N - 1) / 2) * 3, 1.15, 2.5); a.sk.vend = 0; a.sk.fart = 8; a.skala = N > 2 ? 1.05 : 1.3; if (N > 2 && a.dom) a.loft = 1.2; }); kam('kand'); spot = 2;
  }
  function kandidat(q, forste) {
    const a = A(q.p); if (forste) { alle().forEach(b => { b.linjer = b.dom ? [b.p.navn, b.dom] : null; if (!b.dom) b.sk.modus = 'ro'; }); skriv(''); spotF = '#ffe7b0'; stem = 'mork'; if (a) { a.linjer = [a.p.navn, `${q.s} ${q.s === 1 ? 'stemme' : 'stemmer'}`]; a.sk.modus = 'ro'; } lofte([a]); k.slag(.7); k.rist(.4); }
    if (q.r === null || !a || a.dom) return; a.dom = q.r ? 'rampenisse' : 'uskyldig'; kle(a, q.r); const p = V3(0, 3.4, 2.6);
    if (q.r) { a.sk.modus = 'skrem'; stem = 'rod'; spotF = '#ff5a3a'; k.rist(1.3); k.slag(1); sot(p, 150); k.konfetti(V3(-5, 2, 3), 90); k.konfetti(V3(5, 2, 3), 90); alle().forEach(b => { if (b !== a && !b.dom) { b.sk.modus = 'jubel'; } }); skriv('Rampenisse!', { b: 7, h: 1.15, y: .3, z: 3.6 }); }
    else { a.sk.modus = 'trist'; spotF = '#8fd0ff'; k.sprut(p, 60, { farger: ['#fff2c0', '#ffffff', '#ffe07a'], fart: 3, opp: 3, liv: 1.6, tyngde: 2, str: .2, glod: 2 }); k.slag(.4); alle().forEach(b => { if (b !== a && !b.dom) b.sk.modus = 'skrem'; }); skriv('Uskyldig!', { b: 6, h: 1.15, y: .3, z: 3.6 }); }
  }
  const sot = (p, n) => { k.sprut(p, n, { farger: ['#17131a', '#2a2230', '#3b3346', '#120e18'], fart: 6, opp: 3, liv: 1.7, tyngde: 2.5, str: .75, glod: 1, brems: .95 }); k.sprut(p, n / 3 | 0, { farger: ['#ff5a14', '#ffb02e', '#ffe27a'], fart: 8, opp: 4, liv: 1, tyngde: 9, str: .16, glod: 2.6 }); };
  function ekte(l) { const L = l.map(A).filter(Boolean); if (!L.length) { stem = 'spent'; spotF = '#ffe7b0'; kam('kand'); k.fest(1); k.konfetti(V3(-5, 2, 3), 120); k.konfetti(V3(5, 2, 3), 120); alle().forEach(b => { if (b.dom !== 'rampenisse') b.sk.modus = 'jubel'; }); skriv(''); return; } alle().forEach(b => { if (!b.dom) b.sk.modus = 'skrem'; if (!L.includes(b)) b.linjer = null; }); L.forEach(a => { a.dom = 'rampenisse'; a.linjer = [a.p.navn, 'rampenisse']; kle(a, 1); a.sk.modus = 'dans'; }); lofte(L); stem = 'rod'; spotF = '#ff5a3a'; k.rist(1.2); k.slag(1); sot(V3(0, 3, 2.6), 160); skriv('Slapp unna!', { b: 7, h: 1.15, y: .3, z: 3.6 }); }
  return {
    lys,
    spor(_, skifte) { if (!startet) { startet = true; ring(false); alle().forEach((a, i) => { a.sk.pos.copy(a.sk.mal); a.sk.fall = 6 + i * 6 / n; a.sk.modus = 'ro'; a.dom = null; a.kledd = null; }); } kam('rolle'); },
    ramme(ny) {
      if (ny.f + ny.nr !== del) nyDel(ny); m = ny;
      for (const h of ny.h) { if (h.t === 'pakket') kastFra(h.p); if (h.t === 'gisp') hopp(A(h.p), 5); }
      if (ny.f === 'aapne') { const sl = slotter(ny.ant); for (let i = ting.length; i < ny.vist.length; i++) ting.push({ ...sl(i), type: ny.vist[i], t0: k.tid, i });
        if (ny.res && !res) { res = ny.res.ok ? 1 : -1; sledeT = k.tid; const crew = new Set(ny.mann); if (ny.res.k) stem = 'rod'; else if (ny.res.ok) { stem = 'varm'; k.konfetti(V3(-3, 2, 2), 110); k.konfetti(V3(3, 2, 2), 110); } alle().forEach(a => { a.sk.modus = ny.res.ok ? 'jubel' : ny.res.k ? (crew.has(a.p.pid) || !ny.nr ? 'skrem' : 'prat') : 'trist'; }); } }
      if (ny.f === 'avsl') { const q = ny.kand.at(-1); if (ny.d === 'kand' && q) { const nr = ny.kand.length + '|' + q.r; if (nr !== kandNr) { const forste = kandNr.split('|')[0] !== String(ny.kand.length); kandNr = nr; kandidat(q, forste); } } if (ny.ekte && kandNr !== 'ekte') { kandNr = 'ekte'; ekte(ny.ekte); } }
    },
    fasit(S) {
      const F = S.fasit; borte ||= k.tid - 9; ting = []; kast = []; if (!startet) alle().forEach(a => { a.dom = null; a.kledd = null; }); startet = true; const L = F.rampe.map(A).filter(Boolean); L.forEach(a => { kle(a, 1); a.linjer = null; a.sk.modus = F.tatt.includes(a.p.pid) ? 'trist' : 'dans'; }); alle().forEach(a => { a.linjer = null; if (!L.includes(a)) a.sk.modus = F.jegere.includes(a.p.pid) ? 'jubel' : F.tatt.length ? 'dans' : 'trist'; });
      lofte(L); stem = 'spent'; spotF = F.tatt.length ? '#ffe7b0' : '#ff7a50'; skriv(''); k.fest(1);
    },
    steg(dt, tid) {
      for (const n of ['himmel', 'mane', 'front', 'varm']) lys[n] = k.mot(lys[n], LYS[stem][n], dt, 4); vf.lerp(vmal.set(FV[stem]), 1 - Math.exp(-dt * 4)); lys.varmFarge = '#' + vf.getHexString();
      // lyskjeglen: 1 leter langs rekka, 2 står på den som er i midten
      const mx = spot === 1 ? Math.sin(tid * 1.9) * 6.4 : 0, mz = spot === 1 ? CZ - Math.sqrt(Math.max(0, 1 - (mx / 7.5) ** 2)) * 6.2 : 2.5; spotX = k.mot(spotX, mx, dt, 6); spotZ = k.mot(spotZ, mz, dt, 6); const a = kjegle.material.uniforms.a; a.value = k.mot(a.value, spot ? (midt.length > 1 ? .45 : 1) : 0, dt, 5); flekk.material.uniforms.a.value = a.value; kjegle.material.uniforms.c.value.lerp(vmal.set(spotF), 1 - Math.exp(-dt * 6)); flekk.material.uniforms.c.value.copy(kjegle.material.uniforms.c.value);
      const br = spot === 2 ? Math.max(1, midt.length * .95) : 1; kjegle.visible = flekk.visible = a.value > .02; kjegle.position.set(spotX, 0, spotZ); kjegle.scale.set(br, 1, br); flekk.position.set(spotX, .05, spotZ); flekk.scale.set(br, 1, br); if (spot === 2 && midt.length > 1) lys.varm = Math.min(lys.varm, 170); lys.varmPos = spot ? [spotX, 6.4, spotZ + 2.2] : [0, 8, 3.5];
      // sleden: gynger av kast, letter når lasset er rent, synker sammen når det er kull, og drar når det skal stemmes
      const u = tid - sledeT, ute = borte ? klem((tid - borte) / 1.6) : 0; let y = 0, rz = 0, x = 0; if (res > 0) { y = Math.sin(klem(u / 2.6) * Math.PI) * 1.1; rz = Math.sin(u * 4) * .05; } else if (res < 0) rz = -.09 * klem(u * 3) + Math.sin(u * 40) * .03 * Math.max(0, 1 - u * 1.5);
      if (ute) { x = ute * ute * 26; y = ute * ute * 9; rz = ute * .3; if (ute < 1 && Math.random() < dt * 60) k.sprut(V3(x - 2, y + .3, 0), 2, { farger: ['#fff2c0', '#ffc928'], fart: 1, opp: 0, liv: 1.1, tyngde: 1, str: .2, glod: 2 }); } slede.visible = ute < 1; slede.position.set(x, y, .4); slede.rotation.set(0, -.16, rz); slede.updateMatrixWorld();
      sekkRist = Math.max(0, sekkRist - dt * .9); const sr = m?.f === 'aapne' && !m.res ? Math.max(sekkRist, .35) : 0, tr = kast.reduce((s, q) => { const v = tid - q.t0 - .6; return v > 0 && v < .35 ? Math.max(s, Math.sin(v / .35 * Math.PI)) : s; }, 0); sekk.rotation.z = Math.sin(tid * 31) * .05 * sr; sekk.scale.set(.86 * (1 + tr * .08), .86 * (1 - tr * .1 + Math.sin(tid * 23) * .02 * sr), .8 * (1 + tr * .08));
      let np = 0; const ap = apning(), p = V3(0, 0, 0);
      for (const q of kast) { const v = (tid - q.t0) / .6; if (v < 0 || v >= 1 || np > 89) continue; p.lerpVectors(q.fra, ap, v); p.y += Math.sin(v * Math.PI) * 2.6; legg(M.pose, np++, p, 1.05 * (v > .85 ? (1 - v) / .15 * .7 + .3 : 1), v * 7, v * 4); }
      const tell = { g: 0, t: 0, k: 0 }; for (const q of ting) {
        const v = (tid - q.t0) / .45, ut = q.bort ? 1 - klem((tid - q.bort) / .3) : 1; if (ut <= 0) continue;
        if (v < 1) { const e = v * v * (3 - 2 * v); p.lerpVectors(ap, q.p, e); p.y += Math.sin(v * Math.PI) * .8; if (np < 90) legg(M.pose, np++, p, q.s * (.6 + .4 * v), v * 4, v * 9); continue; }
        if (!q.apnet) { q.apnet = true; const o = q.p.clone(); if (q.type === 'k') { sot(o, n > 20 ? 55 : 90); k.rist(.95); k.slag(.8); stem = 'rod'; alle().forEach(a => { if (Math.random() < .6) hopp(a, 4 + Math.random() * 3); }); } else if (q.type === 'g') k.sprut(o, n > 20 ? 14 : 34, { farger: ['#fff2c0', '#ffc928', '#ffffff'], fart: 4, opp: 1.5, liv: .8, tyngde: 5, str: .16, glod: 2 }); else k.sprut(o, 18, { farger: ['#b8733a', '#8a4a1a', '#e6c092'], fart: 2.5, opp: 1, liv: .9, tyngde: 9, str: .13, glod: 1 }); }
        const w = tid - q.t0 - .45, sp = sprett(klem(w / .4)), ty = q.type, i = tell[ty]++; p.copy(q.p); p.y += Math.sin(tid * 1.6 + q.i) * .06; legg(M[ty], i, p, q.s * ut * sp * (ty === 'k' ? 1.3 : ty === 't' ? .82 : .92), ty === 'g' ? .3 : ty === 'k' ? tid * .4 : 0, ty === 'g' ? .5 + Math.sin(tid + q.i) * .25 : ty === 'k' ? tid * .7 + q.i : Math.sin(tid * 1.3 + q.i) * .35);
        if (ty === 'k') legg(M.glo, i, new T.Vector3(p.x, p.y, p.z - .5), q.s * ut * sp * 1.2);
        if (ty === 'k' && ut === 1 && Math.random() < dt * 5) k.sprut(p, 1, { farger: ['#4a3f55', '#2a2230'], fart: .3, opp: 1, liv: 1.5, tyngde: -.4, str: .5, glod: 1, spre: .5 });
      }
      for (const [ty, i] of [['pose', np], ['glo', tell.k], ...Object.entries(tell)]) { const x = M[ty]; for (let j = i; j < (x.brukt || 0); j++) legg(x, j, p, 0); x.brukt = i; x.count = i; x.instanceMatrix.needsUpdate = true; }
      // gullringer under mannskapet, grønne når de har pakket
      const mann = m?.f === 'pakk' || (m?.f === 'aapne' && m.nr && !m.res) ? m.mann : [], klar = new Set(m?.f === 'aapne' ? [] : m?.klar || []); for (let i = 0; i < 40; i++) { const b = A(mann[i]); if (b && !borte) { legg(ringer, i, p.set(b.sk.pos.x, b.sk.pos.y + .08, b.sk.pos.z), FS * (1 + Math.sin(tid * 5) * .04)); ringer.setColorAt(i, klar.has(mann[i]) ? gronn : gull); } else legg(ringer, i, p, 0); } ringer.instanceMatrix.needsUpdate = ringer.instanceColor.needsUpdate = true;
      if (skrift) { k.stegSkrift(skrift); if (skrift.snurr) { skrift.rotation.y = Math.sin(tid * 1.1) * .6; } }
      for (const q of pynt) { const v = klem((tid - q.t0) / .45); q.m.position.y = q.y + (1 - v * v) * 3.5; if (!q.slem) q.m.rotation.y = tid; }
      for (const a of midt) if (spot === 2 && a.sk.mal.y > 1) a.sk.mal.y = 1.15 + Math.sin(tid * 1.7) * .12;
    },
    rydd() { pynt.forEach(q => q.m.removeFromParent()); skrift?.removeFromParent(); for (const a of alle()) { a.dom = null; a.kledd = null; } },
  };
};
