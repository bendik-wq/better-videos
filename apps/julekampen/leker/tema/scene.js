// En karusell med tolv temaer på en snødekt slette. Tre stopper i lyset, ett velges, og så står det stort på scenen ved siden av et lerret i gullramme.
import { TEMA } from './navn.js';
import { mal } from './tegninger.js';
const X0 = 60, Z0 = 236, TAU = Math.PI * 2, R = 6.2, SNURR = 4.6;
export default (k, S) => {
  const { T, V3, mat, deler, mot, klem, sprett } = k, G = new T.Group(); G.position.set(X0, 0, Z0); k.gruppe.add(G);
  const lek = S.spor?.lek || {}, trz = lek.tema || TEMA.slice(0, 3), net = (geo, far = G) => { const m = new T.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; far.add(m); return m; }, O = new T.Object3D(), v = V3(0, 0, 0);
  // Landsbyen hviler: speilisen ville ellers tegnet alt én gang til
  const speil = (k.gruppe.parent?.children || []).filter(o => o.visible && (o.isReflector || o.type === 'Reflector')), sf = k.kvalitet;
  // --- sletta: snø, graner i en bue og lyspærer i lange buer ---
  const snoG = new T.CircleGeometry(75, 72, 0, TAU).rotateX(-Math.PI / 2), sno = net(k.del(snoG, '#dfe8ff')); sno.castShadow = false; sno.position.y = -.02;
  const NG = [54, 36, 20][sf], gran = new T.InstancedMesh(deler.gran0, mat, NG); gran.frustumCulled = false; G.add(gran); for (let i = 0; i < NG; i++) { const a = Math.PI * (.02 + .96 * (i + .5) / NG), r = 21 + i * 7919 % 13; O.position.set(-Math.cos(a) * r * 1.5, -.1, 2 - Math.sin(a) * r); O.rotation.set(0, i, 0); O.scale.setScalar(1.2 + i * 31 % 10 / 11); O.updateMatrix(); gran.setMatrixAt(i, O.matrix); }
  const NP = 90, paere = new T.InstancedMesh(new T.SphereGeometry(.17, 8, 6), new T.MeshBasicMaterial({ color: '#ffffff' }), NP), pf = ['#ffc63a', '#ff5a6a', '#6fd0ff', '#7ff0a0'].map(c => new T.Color(c).multiplyScalar(1.7)); paere.frustumCulled = false; G.add(paere);
  for (let i = 0; i < NP; i++) { const b = i / 30 | 0, u = i % 30 / 29; O.position.set(-24 + b * 16 + u * 16, 11.5 - Math.sin(u * Math.PI) * 2.6, -11); O.scale.setScalar(1); O.rotation.set(0, 0, 0); O.updateMatrix(); paere.setMatrixAt(i, O.matrix); paere.setColorAt(i, pf[i % 4]); }
  // --- karusellen ---
  const kar = new T.Group(), dreier = new T.Group(); kar.add(dreier); G.add(kar); net(deler.tema_gulv, dreier); net(deler.tema_tak, dreier);
  const rest = TEMA.filter(t => !trz.includes(t)).map((t, i) => [t, (i * 7 + (lek.fro || 0)) % 9]).sort((a, b) => a[1] - b[1]).map(x => x[0]), plass = [trz[1], trz[2], ...rest, trz[0]]; // plass 0 er rett foran, 11 til venstre og 1 til høyre
  const sokler = new T.InstancedMesh(deler.tema_sokkel, mat, 12); sokler.castShadow = sokler.receiveShadow = true; sokler.frustumCulled = false; dreier.add(sokler);
  const hjem = i => [Math.sin(i / 12 * TAU) * R, .6, Math.cos(i / 12 * TAU) * R]; for (let i = 0; i < 12; i++) { O.position.set(...hjem(i)); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); sokler.setMatrixAt(i, O.matrix); }
  const ting = plass.map((navn, i) => { const g = new T.Group(), inn = new T.Group(), kropp = net(deler['tema_' + navn], inn), x = { navn, i, g, inn, kropp, nr: trz.indexOf(navn), t0: -9 }; g.add(inn); G.add(g); if (navn === 'mat') { x.lokk = net(deler.tema_lokk, inn); x.lokk.position.y = 1.34; } if (navn === 'dyr') { x.vh = net(deler.tema_vinge, inn); x.vv = net(deler.tema_vinge, inn); x.vv.scale.x = -1; } const [a, b, c] = hjem(i); g.position.set(a, b + .52, c); return x; });
  // --- lyskjegler over de tre ---
  const lysU = { a: { value: 0 } }, lysM = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false, uniforms: lysU, vertexShader: 'varying vec2 u;varying vec3 q,w;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);q=normalize(normalMatrix*normal);w=normalize(-m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: k.ut('varying vec2 u;varying vec3 q,w;uniform float a;void main(){float f=pow(abs(dot(q,w)),1.5);gl_FragColor=vec4(vec3(1.,.86,.58)*a*f*(.02+.16*pow(u.y,1.6)),1.);}') }), lysG = new T.CylinderGeometry(.2, 1.9, 12, 32, 1, true).translate(0, 6, 0), kjegler = [0, 1, 2].map(() => { const m = new T.Mesh(lysG, lysM); m.visible = false; m.renderOrder = 4; G.add(m); return m; });
  // --- lerretet ---
  const flate = document.createElement('canvas'); [flate.width, flate.height] = sf > 1 ? [900, 600] : [1440, 960]; const fc = flate.getContext('2d'), tex = new T.CanvasTexture(flate); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const lerret = new T.Group(), ramme = net(deler.tema_ramme, lerret), bilde = new T.Mesh(new T.PlaneGeometry(5.9, 3.93), new T.MeshBasicMaterial({ map: tex, color: new T.Color(.93, .93, .93), fog: false, toneMapped: false })); bilde.position.z = .0; lerret.add(bilde); lerret.visible = false; lerret.position.set(2.5, 14, 6); G.add(lerret); let malt = '', harBilde = false;
  const podier = [-3.7, 3.7].map(x => { const m = net(deler.tema_sokkel); m.position.set(x, -3, 8); m.scale.set(1.15, 2.6, 1.15); m.visible = false; return m; });
  const NM = 26, mynt = new T.InstancedMesh(new T.CylinderGeometry(.26, .26, .08, 18).rotateX(Math.PI / 2), new T.MeshStandardMaterial({ color: '#ffc22e', metalness: .35, roughness: .3, emissive: '#c96a00', emissiveIntensity: .75 }), NM); mynt.frustumCulled = false; mynt.visible = false; G.add(mynt);

  const LYS = { hjul: { himmel: .6, mane: 1, front: 1.1, varm: 330 }, velg: { himmel: .42, mane: .7, front: 1.1, varm: 300 }, spor: { himmel: .5, mane: .8, front: 1.15, varm: 260 } }, lys = { ...LYS.hjul, varmFarge: '#ffc98a', varmPos: [X0, 9, Z0 + 11] };
  let f = '', t0 = null, valgt = -1, velger = lek.velger, ran = null, avslort = false, startet = false, karZ = 0, stoppet = 0; const A = p => k.spillere.get(p);
  const kam = (p, l, fov, tr) => k.kamera([X0 + p[0], p[1], Z0 + p[2]], [X0 + l[0], l[1], Z0 + l[2]], fov, tr), smal = () => Math.min(1, k.aspekt / 1.77);
  const rekke = (z = 11, uten = [], o = {}) => { const L = k.liste().filter(a => !uten.includes(a)), n = L.length; L.forEach(a => { a.skala = n > 24 ? .62 : n > 12 ? .72 : .85; a.sk.fart = 12; a.visSkilt = n <= 12 && !!o.navn; a.linjer = null; }); k.rekker(L, { x: X0, z: Z0 + z, bredde: 13 * smal(), maksPer: n > 24 ? 20 : 16, dz: -1, ...o }); };
  function fase(ny) {
    f = ny; const V = A(velger); k.liste().forEach(a => { a.sk.modus = 'ro'; });
    if (f === 'hjul') { rekke(10.8); kam([0, 5.6, 26], [0, 5.2, 0], 36, 1.6); }
    if (f === 'velg') { rekke(7.4, [V], { x: X0 + 2.6, bredde: 11 }); if (V) { V.sk.mal.set(X0 - 5.35, 0, Z0 + 9.2); V.sk.vend = .25; V.sk.fart = 14; V.skala = 1.75; V.visSkilt = false; V.sk.modus = 'dans'; } kam([0, 4.5, 21], [0, 3.5, 0], 36, 2.4); }
    if (f === 'vis') { rekke(7.4, [V], { x: X0 + 2.6, bredde: 11 }); if (V) V.sk.modus = 'jubel'; kam([0, 4, 20], [0, 3.5, 0], 36, 2.4); const x = ting.find(q => q.nr === valgt); if (x) { x.t0 = k.tid; k.sprut(V3(X0 + 1, 3.6, Z0 + 9), 90, { farger: ['#fff2c0', '#ffc928', '#ffffff'], fart: 8, opp: 3, liv: 1.1, tyngde: 6, str: .2, glod: 2.2 }); k.konfetti(V3(X0 - 5, 2, Z0 + 8), 90); k.konfetti(V3(X0 + 7, 2, Z0 + 8), 90); k.slag(.6); } }
    if (f === 'spor') { rekke(8.4); kam([0, 4.4, 21], [0, 3.95, 0], 36, 2.6); const b = S.spor.lek.b; if (b && malt !== b) { malt = b; const tegn = () => { const ok = mal(fc, flate.width, flate.height, b); tex.needsUpdate = true; if (!ok) setTimeout(() => malt === b && k.gruppe.parent && tegn(), 90); }; tegn(); } harBilde = !!b; lerret.visible = harBilde; if (harBilde && lerret.position.y > 13) lerret.position.y = 11; }
  }
  // Tingene lever på hver sin måte
  const LIV = {
    mat(x, t, st) { const h = Math.max(0, Math.sin(t * 3.1)) * .22; x.lokk.position.y = 1.34 + h; x.lokk.rotation.z = Math.sin(t * 9) * .12 * h * 4; if (st && h > .12 && Math.random() < .5) k.sprut(x.g.getWorldPosition(v).add(V3((Math.random() - .5) * 1.6, 1.5 * x.g.scale.x, .4)), 1, { farger: ['#ffffff', '#e6eeff'], fart: .5, opp: 2, liv: 1.1, tyngde: -1.5, str: .5, glod: 1 }); },
    dyr(x, t) { const a = .15 + Math.pow(.5 + .5 * Math.sin(t * 5), 1.4) * .95; x.vh.rotation.y = -a; x.vv.rotation.y = a; x.inn.position.y = .15 + Math.sin(t * 5 + 1) * .1; },
    sport(x, t) { const y = Math.abs(Math.sin(t * 2.6)), k_ = klem(1 - y * 5); x.inn.position.y = y * .75; x.inn.scale.set(1 + k_ * .1, 1 - k_ * .14, 1 + k_ * .1); x.kropp.rotation.y = t * 1.1; },
    musikk(x, t, st) { x.inn.rotation.z = Math.sin(t * 6) * .06; x.inn.scale.setScalar(1 + Math.max(0, Math.sin(t * 6)) * .05); if (st && Math.random() < .12) k.sprut(x.g.getWorldPosition(v).add(V3(1.7 * x.g.scale.x, 1.7 * x.g.scale.x, .3)), 1, { farger: ['#ffe27a', '#ff8ab8', '#8fd0ff'], fart: 2, opp: 3, liv: 1.2, tyngde: 1, str: .34, glod: 1.8 }); },
    fortid(x, t) { x.inn.rotation.z = Math.sin(t * 2.2) * .07; x.inn.position.y = Math.abs(Math.sin(t * 2.2)) * .08; },
    kropp(x, t) { const p = t * 1.15 % 1, s = Math.exp(-((p - .12) ** 2) / .003) + .7 * Math.exp(-((p - .34) ** 2) / .004); x.inn.scale.setScalar(1 + s * .11); },
    verktoy(x, t) { x.inn.rotation.z = Math.sin(t * 3) * .1; x.inn.position.y = Math.abs(Math.sin(t * 3)) * .1; },
    rom(x, t, st) { x.inn.position.y = .12 + Math.sin(t * 1.7) * .12; x.inn.rotation.z = Math.sin(t * 1.3) * .06; if (st) k.sprut(x.g.getWorldPosition(v).add(V3((Math.random() - .5) * .3, .85 * x.g.scale.x, .7)), 1, { farger: ['#fff2c0', '#ffb02e', '#ff5a14'], fart: .8, opp: -3, liv: .4, tyngde: 0, str: .4, glod: 2.6 }); },
    sprak(x, t) { x.inn.rotation.z = Math.sin(t * 4) * .05; x.inn.scale.set(1 + Math.sin(t * 8) * .025, 1 - Math.sin(t * 8) * .025, 1); },
    film(x, t, st) { x.inn.position.y = Math.sin(t * 1.6) * .06; if (st && Math.random() < .16) k.sprut(x.g.getWorldPosition(v).add(V3((Math.random() - .5) * 3, (1 + Math.random() * 1.5) * x.g.scale.x, .6)), 1, { farger: ['#ffe27a', '#ffffff', '#c9a6ff'], fart: .6, opp: 1, liv: 1, tyngde: -.6, str: .22, glod: 2.4 }); },
    barn(x, t) { x.inn.rotation.z = Math.sin(t * 3.4) * .1; x.inn.position.y = Math.abs(Math.sin(t * 3.4)) * .16; },
    hjem(x, t, st) { x.inn.scale.set(1, 1 + Math.sin(t * 3) * .015, 1); if (st && Math.random() < .2) k.sprut(x.g.getWorldPosition(v).add(V3(.55 * x.g.scale.x, 2.5 * x.g.scale.x, 0)), 1, { farger: ['#e6eeff', '#cfd8f0'], fart: .3, opp: 1.6, liv: 1.6, tyngde: -.8, str: .5, glod: 1 }); },
  };
  return {
    lys,
    spor(_, skifte) { if (!startet) { startet = true; k.kamera([X0 - 7, 3, Z0 + 23], [X0, 5, Z0], 40, 2); k.klippTil(); rekke(10.8); k.liste().forEach((a, i) => { a.sk.pos.copy(a.sk.mal); a.sk.fall = 5 + i * .4; }); fase('hjul'); } else if (skifte === false && f) { const g = f; fase(g); } },
    ramme(m, ny) {
      S = ny || S; if (t0 === null) t0 = k.tid - m.t / 1000; velger = m.v; if (m.ti !== null) valgt = m.ti; if (m.f !== f && (m.f !== 'spor' || S.spor.lek.valg)) fase(m.f);
      for (const h of m.h) if (h.t === 'svar') { const a = A(h.p); a?.sk.hoppOpp(4); }
    },
    fasit(ny) {
      S = ny; const F = S.fasit; if (!startet) { startet = true; t0 = k.tid - 99; velger = F.velger; valgt = Math.max(0, trz.indexOf(F.tema)); } if (f !== 'spor' && S.spor?.lek?.valg) { fase('spor'); }
      k.liste().forEach(a => { a.sk.modus = 'svart'; }); const r = F.flytt?.[0]; if (r) [[r[0], '−'], [r[1], '+']].forEach(([p, x]) => { const a = A(p); if (a) a.linjer = [a.p.navn, x + r[2]]; }); // skiltene lages her, men vises først når pengene flyr
    },
    avslor(ny) {
      S = ny || S; if (avslort) return; avslort = true; const F = S.fasit, ty = F.flytt?.[0], rett = F.stemmer[F.rett] || []; k.liste().forEach(a => { a.sk.modus = rett.includes(a.p.pid) ? 'jubel' : 'trist'; }); if (rett.length) { k.konfetti(V3(X0 - 6, 1, Z0 + 8), 100); k.konfetti(V3(X0 + 6, 1, Z0 + 8), 100); }
      if (ty) ran = { t: k.tid + 1.9, fra: A(ty[0]), til: A(ty[1]), sum: ty[2] };
    },
    steg(dt, tid) {
      for (const o of speil) o.visible = false; if (t0 === null) t0 = tid;
      const st = LYS[f] || LYS[f === 'vis' ? 'velg' : 'spor']; for (const n in st) lys[n] = mot(lys[n], st[n], dt, 3);
      const u = klem((tid - t0) / SNURR), e = 1 - Math.pow(1 - u, 2.6); if (u >= 1 && !stoppet) { stoppet = tid; if (f === 'hjul') { k.slag(.5); k.rist(.35); k.sprut(V3(X0, 3, Z0 + R + 1), 60, { farger: ['#fff2c0', '#ffc928'], fart: 7, opp: 3, liv: .9, str: .2, glod: 2.2 }); } }
      const rot = (1 - e) * -TAU * 2.6, drift = stoppet && f !== 'hjul' ? (tid - stoppet) * .06 : 0; dreier.rotation.y = rot + drift; karZ = mot(karZ, f === 'hjul' ? 0 : f === 'spor' ? -9 : -5, dt, 2.2); kar.position.z = karZ;
      const cs = Math.cos(dreier.rotation.y), sn = Math.sin(dreier.rotation.y), sm = smal();
      for (const x of ting) {
        const [hx, hy, hz] = hjem(x.i), px = hx * cs + hz * sn, pz = -hx * sn + hz * cs + karZ, tre = x.nr >= 0 && f !== 'hjul', hoved = x.nr === valgt && valgt >= 0 && (f === 'vis' || f === 'spor'); let mx = px, my = hy + .52, mz = pz, ms = .95, ry = Math.atan2(px, pz - karZ) * .75, fart = 60; const glo = f === 'hjul' && x.nr >= 0 && stoppet ? 1 + .12 * Math.max(0, Math.sin((tid - stoppet) * 9)) : 1; ms *= glo;
        if (tre && f === 'velg') { mx = (-1.45 + x.nr * 3.35) * sm; my = 2.15; mz = 9; ms = 1.12 + .05 * Math.sin(tid * 3 + x.nr * 2); ry = Math.sin(tid * 1.2 + x.nr) * .35; fart = 4.5; }
        else if (tre && !hoved && f !== 'velg') { mz = pz; ms = f === 'vis' ? .3 : .95; fart = 5; }
        if (hoved && f === 'vis') { mx = 1; my = 2.05; mz = 9; ms = 1.75; const w = klem((tid - x.t0) / 1.1); ry = (1 - (1 - w) ** 3) * TAU; fart = 6; }
        if (hoved && f === 'spor') { const ri = ran && tid > ran.t; mx = ri ? 0 : harBilde ? -5.35 * sm : 0; my = ri ? 3.4 : harBilde ? 1.75 : 1.5; mz = ri ? 1 : 6.6; ms = (harBilde || ri ? 1.5 : 2.1) * sm; ry = Math.sin(tid * .7) * .35 + (harBilde ? .22 : 0); fart = 5; }
        const g = x.g; if (fart > 50 && !x.ute) { g.position.set(mx, my, mz); g.scale.setScalar(ms); g.rotation.y = ry; } else { x.ute = tre || hoved; g.position.set(mot(g.position.x, mx, dt, fart), mot(g.position.y, my, dt, fart), mot(g.position.z, mz, dt, fart)); g.scale.setScalar(mot(g.scale.x, ms, dt, fart)); g.rotation.y = hoved && f === 'vis' ? ry : mot(g.rotation.y % TAU, ry, dt, fart); if (!tre && !hoved) x.ute = false; }
        LIV[x.navn](x, tid + x.i, hoved && k.kvalitet < 2 && Math.random() < dt * 60);
        if (x.nr >= 0) { const kj = kjegler[x.nr]; kj.position.set(g.position.x, g.position.y - .3, g.position.z); }
      }
      lysU.a.value = mot(lysU.a.value, (f === 'hjul' && stoppet) || f === 'velg' ? 1 : 0, dt, 5); kjegler.forEach(m => { m.visible = lysU.a.value > .02; });
      if (lerret.visible) { const opp = ran && tid > ran.t; lerret.position.set(2.75 * sm, mot(lerret.position.y, opp ? 15 : 4.42 + Math.sin(tid * 1.1) * .05, dt, opp ? 3 : 4.2), 5.6); lerret.scale.setScalar(1.2 * sm); lerret.rotation.set(0, -.1 + Math.sin(tid * .6) * .025, Math.sin(tid * .8) * .008); }
      if (ran && tid > ran.t) { const { fra, til } = ran; if (!ran.satt) { ran.satt = true; k.slag(.5); rekke(4.6, [fra, til]); for (const [a, x, s, tegn] of [[til, -3.7, .35, '+'], [fra, 3.7, -.35, '−']]) if (a) { a.sk.mal.set(X0 + x, 1.35, Z0 + 8); a.sk.vend = s; a.sk.fart = 16; a.skala = 1.35; a.visSkilt = true; a.sk.modus = tegn === '+' ? 'jubel' : 'skrem'; } }
        for (const m of podier) { m.visible = true; m.position.y = mot(m.position.y, 0, dt, 7); }
        mynt.visible = !!(fra && til); let igang = false; for (let i = 0; i < NM; i++) { const w = (tid - ran.t - .7 - i * .075) / .95, p = klem(w); if (w < 1) igang = true; if (w > 0 && w < 1) O.position.set(3.5 - 7 * p, 3 + Math.sin(p * Math.PI) * (2.3 + i % 3 * .5), 9.2 + (i % 5 - 2) * .12); else O.position.set(0, -9, 0); O.rotation.set(tid * 5 + i, tid * 7 + i, 0); O.scale.setScalar(1.15); O.updateMatrix(); mynt.setMatrixAt(i, O.matrix); if (w >= 1 && !(ran.n > i)) { ran.n = i + 1; k.sprut(V3(X0 - 3.6, 3.2, Z0 + 9.4), 5, { farger: ['#fff2c0', '#ffc928'], fart: 3, opp: 2, liv: .5, str: .18, glod: 2.2 }); } } mynt.instanceMatrix.needsUpdate = true; if (!igang) mynt.visible = false; }
    },
    rydd() { speil.forEach(o => { o.visible = k.kvalitet === 0; }); tex.dispose(); lysM.dispose(); },
  };
};
