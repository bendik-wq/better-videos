// Dyreutstillingen i 3D: først salongen, der hvert dyr står i sitt eget badekar, så hallen med catwalken, dommerne og pressen, og til slutt pallen.
// Serveren har regien (m.g er puljen og m.u hvor langt den er kommet). Her regnes alt ut fra ett tall, v: 0 er fram fra teppet, TALL er når tavlene løftes, 1 er ferdig.
import { DYR } from '../felles/dyr/dyr.js';
import { lagFlokk, MOT_KAMERA } from '../felles/dyr/flokk.js';
import { MAAL } from '../felles/dyr/maal.js';
import { STELL, PYNT, TALL, VASK, BORST, MAT, KOS, DOM, fint, finAv, trinn, poeng } from './regler.js';
const { sin, cos, abs, min, max, PI } = Math, TAU = PI * 2, HAAR = ['#ffd9a0', '#dfe4ff', '#ffa860', '#ffe2ac', '#ffffff', '#ffb878', '#ffe08e', '#ffd0e2'], FRAM = .40, UT = .83; // v når dyret er framme, og når det går igjen

export default (k, S) => {
  const { T, V3, mat, deler, klem, sprett, mot } = k, X0 = 60, Z0 = 236, SX = X0 - 54, til = Math.random, glatt = (a, b, x) => { x = klem((x - a) / (b - a)); return x * x * (3 - 2 * x); }, bland = (a, b, u) => a + (b - a) * u;
  const M = n => deler['utstilling_' + n] ||= k.del(new T.SphereGeometry(.3, 10, 8), '#ffc93c'), HALL = new T.Group(), SAL = new T.Group(); HALL.position.set(X0, 0, Z0); SAL.position.set(SX, 0, Z0); k.gruppe.add(HALL, SAL); HALL.visible = false;
  const W = (x, y, z) => V3(X0 + x, y, Z0 + z), O = new T.Object3D(), A = new T.Matrix4(), B = new T.Matrix4(), R = new T.Matrix4(), E = new T.Euler(), C = new T.Color(), va = V3(0, 0, 0), vb = V3(0, 0, 0), vc = V3(0, 0, 0), d1 = V3(0, 0, 0), NS = max(6, S.spillere.length + 6), sf = min(2, k.kvalitet);
  const net = (g, p, far, skygge = true, m = mat) => { const x = new T.Mesh(g, m); x.castShadow = x.receiveShadow = skygge; x.position.set(...p); far.add(x); return x; };
  const mange = (g, n, far = k.gruppe, skygge = true, farge = false, m = mat) => { const x = new T.InstancedMesh(g, m, n); x.count = 0; x.frustumCulled = false; x.castShadow = x.receiveShadow = skygge; x.instanceMatrix.setUsage(T.DynamicDrawUsage); if (farge) x.instanceColor = new T.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); far.add(x); return x; };
  const skriv = (m, M4, c) => { if (m.count >= m.instanceMatrix.count) return; const i = m.count++; M4.toArray(m.instanceMatrix.array, i * 16); if (c) c.toArray(m.instanceColor.array, i * 3); }, paa = (m, x, y, z, ry = 0, s = 1, rx = 0, rz = 0, c) => { O.position.set(x, y, z); O.rotation.set(rx, ry, rz, 'YXZ'); s.isVector3 ? O.scale.copy(s) : O.scale.setScalar(s); O.updateMatrix(); skriv(m, O.matrix, c); };
  const fast = (g, l, far, skygge = true) => { const m = mange(g, max(1, l.length), far, skygge); for (const q of l) paa(m, ...q); return m; }, ferdig = m => { m.visible = m.count > 0; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; };
  const lysMat = f => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false, uniforms: { a: { value: 1 }, f: { value: new T.Color('#fff') }, t: k.vannTid }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: k.ut(`varying vec2 u;uniform float a,t;uniform vec3 f;void main(){${f}}`) });

  // --- Salongen ---
  net(M('salong'), [0, 0, -6.2], SAL); const trinnene = [], kar = mange(M('balje'), NS, SAL), skum = mange(M('skum'), NS, SAL, false), bord = mange(M('bord'), NS, SAL);
  // --- Hallen: snø, graner, løperen, portalen, dommerbordet, tauene og pressen ---
  {
    const g = new T.RingGeometry(.01, 90, 64, 18), p = g.attributes.position, c = new Float32Array(p.count * 4); g.rotateX(-PI / 2); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); p.setY(i, glatt(15, 40, r) * 5 * (z > 4 ? glatt(20, 5, z) : 1) + sin(x * .7) * cos(z * .6) * .08 - .04); C.set('#dbe5ff').multiplyScalar(.86 + .14 * sin(x * .9 + z * .5)); c.set([C.r, C.g, C.b, 1], i * 4); } g.setAttribute('color', new T.BufferAttribute(c, 4)); g.computeVertexNormals(); net(g, [0, 0, 0], HALL).castShadow = false;
    const l = [[], []]; for (let i = 0; i < [46, 32, 18][sf]; i++) { const a = -1.9 + 3.8 * (i + .5) / [46, 32, 18][sf], r = 15.5 + i * 7919 % 13 * 1.2, x = sin(a) * r * 1.25, z = -cos(a) * r; l[i % 2].push([x, glatt(15, 40, Math.hypot(x, z)) * 5 - .2, z, i, 1.15 + i * 31 % 10 / 10]); } if (deler.gran0) { fast(deler.gran0, l[0], HALL); fast(deler.gran1, l[1], HALL); }
  }
  const loper = net(M('catwalk'), [0, 0, 0], HALL), portal = net(M('portal'), [0, 0, -9.4], HALL), pult = net(M('pult'), [6.3, .0, -2.1], HALL), pall = net(M('pall'), [0, 0, 6.2], HALL); pult.rotation.y = -.42; pall.visible = false;
  const stolper = mange(M('stolpe'), 14, HALL), kameraer = mange(M('kamera'), 14, HALL), trapper = mange(k.del(new T.BoxGeometry(1, 1, 1), '#eaf0ff'), 12, HALL), vifte = net(M('vifte'), [-4.5, 1.4, 4.0], HALL), blad = net(M('blad'), [0, 0, 0], vifte); vifte.rotation.y = 1.25; vifte.visible = false; let viftA = 0;
  // Lyspærene: rutenett på veggen, rundt buen og langs løperen
  const PB = []; for (const s of [-1, 1]) for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) PB.push([s * (5.2 + i * 1.0), 1.35 + j * 1.12, -8.9, .17, 0, i, j]); for (let i = 0; i < 25; i++) { const a = i / 24 * PI; PB.push([cos(a) * 4.02, 6.8 + sin(a) * 2.05, -9.1, .13, 1, i, 0]); } for (const s of [-1, 1]) for (let i = 0; i < 17; i++) PB.push([s, .22, 2.2 - i * .68, .085, 2, i, 0]); for (let i = 1; i < 12; i++) { const a = i / 12 * PI; PB.push([-cos(a), .22, 2.62 + sin(a) * 1.96, .085, 2, -i, 1]); }
  const paerer = mange(new T.IcosahedronGeometry(1, 1), PB.length, HALL, false, true, new T.MeshBasicMaterial()), LF = ['#ffb84a', '#ff7ac8', '#ffd98a', '#7ac8ff'].map(c => new T.Color(c)); let paerM = 'vent', bw = 2.4;
  const kjegler = [0, 1, 2, 3].map(i => { const g = new T.ConeGeometry(1.9, 10.5, 28, 1, true); g.translate(0, -5.25, 0); const m = new T.Mesh(g, lysMat('gl_FragColor=vec4(f*a*pow(u.y,1.5)*smoothstep(1.,.72,u.y)*(.75+.25*sin(u.x*44.+t*.5)),1.);')); m.position.set([-5.4, -1.8, 1.8, 5.4][i], 10.2, -5.4); m.material.uniforms.f.value.set(['#ff8ad0', '#ffe2a8', '#ffe2a8', '#8ac8ff'][i]); m.layers.set(2); HALL.add(m); return m; });
  const glor = new T.Mesh(new T.PlaneGeometry(9, 9), lysMat('vec2 p=(u-.5)*2.;float r=length(p),w=atan(p.y,p.x);float s=.35+pow(.5+.5*sin(w*11.+t*.8),2.)*.6+pow(.5+.5*sin(w*6.-t*.5),3.)*.5;gl_FragColor=vec4(f*a*s*pow(max(0.,1.-r),1.6)*smoothstep(.02,.25,r),1.);')); glor.material.uniforms.f.value.set('#ff9ad0'); glor.layers.set(2); glor.visible = false; HALL.add(glor);
  const blits = mange(new T.PlaneGeometry(1, 1), 24, HALL, false, true, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, vertexShader: 'varying vec2 u;varying vec3 c;void main(){u=uv;c=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: k.ut('varying vec2 u;varying vec3 c;void main(){vec2 p=(u-.5)*2.;float r=length(p);float s=pow(max(0.,1.-r),3.)*1.6+.05/(abs(p.x)*9.+.05)*pow(max(0.,1.-abs(p.y)),3.)+.05/(abs(p.y)*9.+.05)*pow(max(0.,1.-abs(p.x)),3.);gl_FragColor=vec4(c*s*smoothstep(1.,.7,r),1.);}') })); blits.layers.set(2);
  const glimt = [], KP = []; // blitzene og hvor kameraene står

  // --- Det som sitter på dyrene, det som flyr og det som fester seg ---
  const pynt = PYNT.map(([id]) => mange(M(id), NS)), vipper = mange(M('vipper'), 8, k.gruppe, false), lepper = mange(M('lepper'), 8, k.gruppe, false), klatter = mange(M('klatt'), NS * 11, k.gruppe, false), rode = mange(M('tomatklatt'), 40, k.gruppe, false), verktoy = ['svamp', 'borste', 'kjeks', 'hjerte'].map(n => mange(M(n), NS * 2)), tomater = mange(M('tomat'), 24), hjerter = mange(M('hjerte'), 90, k.gruppe, false), klyper = mange(M('klype'), 48, k.gruppe, false), tavler = mange(M('tavle'), 14, k.gruppe), rosett = mange(M('rosett'), 1), bobler = mange(k.del(new T.IcosahedronGeometry(1, 2), '#f4fbff', [0, 0, 0], 1, [0, 0, 0], 1.06), NS * 10, k.gruppe, false);
  const alt = [kar, skum, bord, ...pynt, vipper, lepper, klatter, rode, ...verktoy, tomater, hjerter, klyper, tavler, rosett, bobler], F = lagFlokk(k, { maks: max(10, NS) }), pl = new Map(), flyr = [], fester = [], sveve = [];
  // Hårmanken til de supersexy: tjukke lokker på hvert dyr, bøyd av vindmaskinen
  const LOK = 11, LED = 9, SIDE = 5, manke = (() => { const g = new T.BufferGeometry(), n = 4 * LOK * LED * SIDE, ix = []; for (let l = 0; l < 4 * LOK; l++) for (let j = 0; j < LED - 1; j++) for (let i = 0; i < SIDE; i++) { const a = (l * LED + j) * SIDE + i, b = (l * LED + j) * SIDE + (i + 1) % SIDE; ix.push(a, b, a + SIDE, b, b + SIDE, a + SIDE); } g.setIndex(ix); for (const [navn, s] of [['position', 3], ['normal', 3], ['color', 4]]) g.setAttribute(navn, new T.BufferAttribute(new Float32Array(n * s).fill(navn === 'color' ? 1 : 0), s).setUsage(T.DynamicDrawUsage)); const m = new T.Mesh(g, mat); m.frustumCulled = false; m.castShadow = true; k.gruppe.add(m); return m; })(); let harN = 0;
  // Tallene på tavlene: ett bilde med 1 til 10, og en plate for hvert tall
  const tallbilde = (() => { const l = document.createElement('canvas'); l.width = 1280; l.height = 512; const c = l.getContext('2d'); c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < 10; i++) { const n = i + 1; c.font = `400 ${n > 9 ? 170 : 215}px 'Titan One',sans-serif`; c.fillStyle = n > 8 ? '#c4122e' : n > 5 ? '#1d8a5b' : n > 3 ? '#1c2a6a' : '#6b4220'; c.fillText(n, (i % 5 + .5) * 256, ((i / 5 | 0) + .5) * 256 + 10); } const t = new T.CanvasTexture(l); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; })();
  const tallGeo = Array.from({ length: 10 }, (_, i) => { const g = new T.PlaneGeometry(1.16, 1.16), u = g.attributes.uv; for (let j = 0; j < 4; j++) u.setXY(j, (i % 5 + u.getX(j)) / 5, 1 - ((i / 5 | 0) + 1 - u.getY(j)) / 2); return g; }), tallMat = new T.MeshBasicMaterial({ map: tallbilde, transparent: true, alphaTest: .4 }), tall = Array.from({ length: 12 }, () => { const m = new T.Mesh(tallGeo[0], tallMat); m.matrixAutoUpdate = false; m.visible = false; k.gruppe.add(m); return m; });
  const ordene = [], ord = i => ordene[i] ||= (() => { const g = k.skrift(['ÆSJ!', 'HELT GREI', 'NYDELIG!', 'SUPERSEXY!'][i]); g.visible = false; k.gruppe.add(g); return g; })(), smaa = []; let ordet = -1;
  const dommer = [0, 12, 2].map(n => { const f = k.figur(n); f.rot.visible = false; return f; }), trone = net(deler.dyr_trone || k.del(new T.BoxGeometry(1.7, .9, 1.2), '#ffc93c', [0, .45, 0]), [.35, 1.52, 6.0], HALL); trone.visible = false; trone.scale.setScalar(.96);

  let f = '', m = null, lek = S.spor?.lek, N = 0, stasj = 1, B_ = 1, gjettU = 0, gjettT = 0, vu = -.4, puljeN = -99, flokkT = 0, slutt = null, SAK = 1, SETE = 1, seter = [], G0 = {};

  function hent(a, i) { let p = pl.get(a.p.pid); if (!p) pl.set(a.p.pid, p = { pid: a.p.pid, d: null, x: null, py: -1, pyT: 0, skum: .75, saape: 0, verk: -1, nr: i, gjort: {}, x0: 0, y0: 0, z0: 0, gy: 0 }); p.a = a; p.nr = i; return p; }
  const fin = x => x ? finAv(fint(x)) : 0, tr_ = p => trinn(fint(p.x || [0, 0, 0, 0]));
  function dyr(p, v, sprett_) { if (!v) return; if (p.d && p.d.d === v[0]) return; if (p.d) F.fjern(p.d); p.d = F.ny(v[0], { x: SX + p.x0, y: f === 'pynt' ? p.gy + .84 * stasj : p.y0, z: Z0 + p.z0, str: 1.12 * stasj, vend: MOT_KAMERA + .62 }); p.d.fin = v[2] / 100; if (sprett_) { p.d.gjor('hopp', { hoyde: 1.7 }); p.d.klem = 1; k.sprut(V3(SX + p.x0, 1.2 * stasj, Z0 + p.z0), 26, { farger: ['#ffffff', '#ffd257', '#7ad0ff'], fart: 4, opp: 4, liv: 1, tyngde: 8, str: .16, glod: 1.4 }); p.a.sk.modus = 'jubel'; p.jub = k.tid + 1.5; } }

  // --- Salongen: hvem står hvor ---
  function salong(brått) {
    const L = k.liste(); N = L.length; const rad = N <= 5 ? 1 : N <= 10 ? 2 : N <= 24 ? 3 : 4, per = Math.ceil(N / rad), dx = rad === 1 ? min(3.7, 14 / N) : [0, 3.2, 2.3, 1.86][rad - 1], s = stasj = klem(dx / 3.2, .5, 1.1); HALL.visible = false; SAL.visible = true;
    while (trinnene.length < rad - 1) { const r = trinnene.length + 1, h = .62 * s * r; trinnene.push(net(k.smelt([k.del(new T.BoxGeometry(30, h, 3.3 * s), '#f6ecd9', [0, h / 2, 0]), k.del(new T.BoxGeometry(30, .09, .12), '#ffc93c', [0, h, 1.65 * s])]), [0, 0, 2.0 - r * 2.9 * s - .1], SAL)); }
    L.forEach((a, i) => { const p = hent(a, i), r = i / per | 0, q = min(per, N - r * per); p.x0 = (i % per - (q - 1) / 2 + (r % 2 && q === per ? .22 : 0)) * dx; p.gy = .62 * s * r; p.y0 = p.gy + .34 * s; p.z0 = 2.0 - r * 2.9 * s; a.skala = .96 * s; a.skjul = false; a.visSkilt = N <= 14; a.sk.vend = .25; a.sk.mal.set(SX + p.x0 - .92 * s, p.gy + .50 * s, Z0 + p.z0 - 1.05 * s); if (brått) a.sk.pos.copy(a.sk.mal); if (p.d) { p.d.str = 1.12 * s; p.d.stil = ''; p.d.vis = null; p.d.synlig = true; p.d.modus = 'staa'; p.d.flytt(SX + p.x0, p.y0, Z0 + p.z0); p.d.hvil = p.d.vend = MOT_KAMERA + .62; } });
    const bak = rad - 1; k.kamera([SX + .2, 3.7 + bak * 1.0, Z0 + (rad === 1 ? max(9.6, 5.6 + N * 1.25) : [0, 11.9, 12.9, 13.9][bak])], [SX, 1.85 + bak * .25, Z0 + .6 - bak * .9], rad === 1 ? 37 : 38, 1.8);
  }
  // --- Hallen: publikum i to blokker, dommere, press og tau, tilpasset bredden på løperen ---
  function hall(b) {
    SAL.visible = false; HALL.visible = true; B_ = b; bw = [2.25, 2.9, 3.6, 4.3][b - 1]; loper.scale.set(bw / 2.42, 1, 1); pult.position.x = bw + 3.9; SAK = [1.75, 1.45, 1.22, 1.02][b - 1];
    stolper.count = kameraer.count = trapper.count = 0; KP.length = 0; for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) paa(stolper, s * (bw + .30), 0, -.6 - i * 2, PI / 2, 1); for (let i = 0; i < 3; i++) { const x = s * (bw + .95), z = -.4 - i * 2.1; if (s > 0 && i === 0) continue; paa(kameraer, x, 0, z, s * (-PI / 2 + .55), 1.05); KP.push([x + .2, 2.1, z + .35]); } } for (const x of [-4.3, -2.75, 2.75, 4.3]) { const X = x * (1 + b * .06); paa(kameraer, X, 0, 7.6 + b * .5, PI - x * .06, 1); KP.push([X - .28, 2.0, 7.45 + b * .5]); } [stolper, kameraer].forEach(ferdig);
    dommer.forEach((d, i) => { const a = -.42, x = (i - 1) * 1.42; d.rot.visible = true; d.pos.set(X0 + pult.position.x + x * cos(a) - .5 * sin(a), .52, Z0 - 2.1 - x * sin(a) - .5 * cos(a) + (i === 1 ? -.1 : .12)); d.mal.copy(d.pos); d.vend = -.5; d.rot.rotation.y = -.5; d.modus = 'ro'; d.rot.scale.setScalar(1.04); });
    const n = k.liste().length, s = SETE = n <= 10 ? .96 : n <= 26 ? .8 : .66, per = n <= 8 ? 2 : n <= 26 ? 3 : 4, dx = 1.42 * s; seter = []; for (let r = 0; r < 8; r++) for (let j = 0; j < per; j++) for (const side of [-1, 1]) seter.push(side < 0 ? [-(bw + 2.0 + j * dx + (r % 2) * .4 * dx), r * .55 * s, -.1 - r * 1.35 * s, .42] : [bw + 1.9 + j * dx + (r % 2) * .4 * dx, .9 + r * .55 * s, -4.9 - r * 1.35 * s, -.36]);
    const rad = Math.ceil(n / (per * 2)); for (let r = 0; r < rad; r++) for (const side of [-1, 1]) { const y = side < 0 ? r * .55 * s : .9 + r * .55 * s, z = side < 0 ? -.1 - r * 1.35 * s : -4.9 - r * 1.35 * s, br = (per + .6) * dx; if (y > .1) paa(trapper, side * (bw + 1.9 + br / 2 - .5 * dx), y / 2 - .02, z - .1, 0, vc.set(br, y, 1.34 * s).clone()); } ferdig(trapper);
  }
  function plasser(paaScenen, brått) { // eierne til dem på løperen står ved siden av den når det er plass, de andre sitter i publikum
    const n = paaScenen.length; for (const p of pl.values()) { const a = p.a, j = paaScenen.indexOf(p.pid); if (j >= 0 && n <= 2) { a.sk.mal.copy(W(j ? bw + .95 : -(bw + .95), 0, 1.7)); a.sk.vend = j ? -.5 : .5; a.skala = 1.05; a.visSkilt = true; a.sk.fart = 9; p.sete = null; } else { const q = seter[p.nr % seter.length]; a.sk.mal.copy(W(q[0], q[1], q[2])); a.sk.vend = q[3]; a.skala = SETE; a.visSkilt = N <= 4; p.sete = q; } if (brått) a.sk.pos.copy(a.sk.mal); }
  }
  const kamHall = (treg = 2) => k.kamera([X0 + .2, 2.9 + B_ * .12, Z0 + 12.0 + B_ * .75], [X0 + .5, 3.35, Z0 - .5], 36, treg);

  function settFase(ny) {
    if (ny === f) return; const foer = f; f = ny; if (ny === 'adopt' || ny === 'stell') { if (!SAL.visible || !foer) { salong(true); k.klippTil(); } if (ny === 'stell') { k.stemning('vanlig'); for (const p of pl.values()) p.a.sk.modus = 'ro'; } }
    if (ny === 'pynt') { if (!foer) { salong(true); k.klippTil(); } for (const p of pl.values()) { p.bordT = k.tid + p.nr * .02; p.verk = -1; if (p.d) { p.d.gjor('hopp', { hoyde: 1.1 * stasj }); p.d.y = p.gy + .84 * stasj; } } }
    if (ny === 'vis') { const ko = lek.ko || []; hall(max(1, ...ko.map(q => q.length))); for (const p of pl.values()) { if (p.d) { p.d.synlig = false; p.d.modus = 'staa'; p.d.str = SAK; } p.x = lek.x?.[p.pid] || p.x; p.py = lek.py?.[p.pid] ?? -1; p.a.sk.modus = 'klapp'; } plasser([], true); kamHall(1.5); k.klippTil(); k.stemning('vanlig'); paerM = 'vent'; vu = -.3; }
  }

  // --- Der ting sitter på dyret ---
  const fest_ = (d, H, x, y, z, s, rz = 0, rx = 0) => A.copy(H).multiply(R.makeRotationFromEuler(E.set(rx, 0, rz, 'ZYX')).setPosition(x, y, z)).multiply(B.makeScale(s, s, s)), paaHode = (d, ...a) => fest_(d, d.N, ...a), paaKropp = (d, ...a) => fest_(d, d.K, ...a);
  function kle(d, py, u = 1) { // u: hvor langt pynten har spratt på plass
    if (py < 0 || !d.synlig) return; const q = MAAL[d.id], o = q.oyne || [.42, .26, .15, .1], h = q.hatt || [.1, .5, .3], n = q.hals, s = sprett(klem(u)), l = (1 - klem(u)) * 1.2, id = PYNT[py][0];
    if (id === 'solbriller') paaHode(d, o[0] + (o[3] || .12) * .92, o[1] - (o[3] || .12) * (d.d === 5 ? .10 : .28) + l, 0, o[2] * 1.12 * s, -.10); else if (id === 'krone') paaHode(d, h[0] - .02, h[1] - .05 + l, 0, h[2] * .98 * s, -.10); else if (id === 'flosshatt') paaHode(d, h[0] - .02, h[1] - .05 + l, 0, h[2] * .84 * s, -.13, .10); else if (id === 'sloyfe') paaHode(d, h[0] + .04, h[1] + .02 + l, 0, h[2] * 1.12 * s, -.10);
    else if (id === 'boa') paaKropp(d, n[0] + .03, n[1] + .03 + l, 0, n[2] * 1.16 * s, n[3] - PI / 2 + .28); else paaKropp(d, n[0] + .02, n[1] + .01 + l, 0, n[2] * 1.12 * s, n[3] - PI / 2 + .28); skriv(pynt[py], A);
  }
  const KL = [[-.10, .15], [.16, .85], [-.32, .7], [.02, 1.45], [-.22, -.55], [.24, -.9], [-.40, 1.5], [.10, -1.5]];
  function skitt(d, x) { // gjørmeklumpene: flere jo skitnere dyret er
    if (!x || !d.synlig) return; const q = MAAL[d.id], n = Math.round(klem((70 - x[0]) / 62) * 8), yc = (q.rygg + q.fram[1]) / 2, ry = (q.rygg - q.fram[1]) / 2 + .01, rz = q.fram[2] + .10; for (let i = 0; i < n; i++) { const [u, a] = KL[i]; paaKropp(d, u * .95, yc + cos(a) * ry, sin(a) * rz, .62 + (i * 7 % 5) * .07, 0, a); skriv(klatter, A); } if (n > 2) { const h = q.hatt || [.1, .5, .3], o = q.oyne || [.42, .26, .15]; paaHode(d, h[0] + .16, h[1] - .06, h[2] * .4, .52, -.5); skriv(klatter, A); if (n > 5) { paaHode(d, o[0] - .12, o[1] - .20, -(o[2] + .15), .5, 0, -1.25); skriv(klatter, A); } }
  }
  function hud(d) { // supersexy: vipper og leppestift
    const q = MAAL[d.id], o = q.oyne || [.42, .26, .15, .1]; paaHode(d, o[0] + (o[3] || .12) * .72, o[1], 0, o[2] * 1.02); skriv(vipper, A); paaHode(d, q.nese[0] - .055, q.nese[1] - .155, 0, .135, .12); skriv(lepper, A);
  }
  function haar(d, vind, t) { // lokkene starter bak på hodet og ned langs nakken
    if (harN >= 4) return; const q = MAAL[d.id], h = q.hatt || [.1, .5, .3], g = manke.geometry, P = g.attributes.position.array, Nn = g.attributes.normal.array, K = g.attributes.color.array, s = d.str, b0 = harN * LOK * LED * SIDE; C.set(HAAR[d.d]); const lys = [C.r, C.g, C.b]; C.set(DYR[d.d].farge); const mork = [bland(C.r, lys[0], .45), bland(C.g, lys[1], .45), bland(C.b, lys[2], .45)];
    for (let l = 0; l < LOK; l++) {
      const j = l / (LOK - 1), sd = l % 2 ? 1 : -1; va.set(h[0] + .10 - j * .42, h[1] + .02 - j * j * .42, sd * h[2] * (.12 + .42 * ((l * 7 % 5) / 5))).applyMatrix4(d.N); const len = (1.02 + .34 * ((l * 3) % 4) / 3) * s, tykk = (.128 - .022 * j) * s; vb.set(0, 1, 0).applyMatrix4(A.extractRotation(d.N)).multiplyScalar(.8).add(vc.set(0, .25, -.15)); let px = va.x, py = va.y, pz = va.z;
      for (let i = 0; i < LED; i++) {
        const u = i / (LED - 1), w = vind * glatt(0, .55, u), dx = bland(vb.x, 1.0, w), dy = bland(vb.y - u * 1.3, .30 + .55 * sin(t * 6.2 - u * 5.5 + l * 1.1) * u, w), dz = bland(vb.z, -.34 + .30 * sin(t * 4.6 - u * 4 + l * 2.3) * u, w), dl = Math.hypot(dx, dy, dz) || 1, st = len / (LED - 1); if (i) { px += dx / dl * st; py += dy / dl * st; pz += dz / dl * st; }
        const r = tykk * (u < .15 ? .55 + u * 3 : 1) * Math.pow(1 - u * .985, .5), ax = -dy / dl, ay = dx / dl, al = Math.hypot(ax, ay) || 1, bx = ay * dz / dl / al, by = -ax * dz / dl / al, bz = (ax * dy - ay * dx) / dl / al;
        for (let c = 0; c < SIDE; c++) { const v = c / SIDE * TAU, cx = cos(v), sx = sin(v) * .8, e = b0 + (l * LED + i) * SIDE + c, nx = ax / al * cx + bx * sx, ny = ay / al * cx + by * sx, nz = bz * sx, lf = glatt(0, .7, u) * (l % 3 ? 1 : .55); P[e * 3] = px + nx * r; P[e * 3 + 1] = py + ny * r; P[e * 3 + 2] = pz + nz * r; Nn[e * 3] = nx; Nn[e * 3 + 1] = ny; Nn[e * 3 + 2] = nz; for (let y = 0; y < 3; y++) K[e * 4 + y] = bland(mork[y], lys[y], lf); K[e * 4 + 3] = 1; }
      }
    }
    harN++;
  }
  const hjerte = (p, o = {}) => { if (sveve.length < 70) sveve.push({ x: p.x + (til() - .5) * (o.spre || .8), y: p.y, z: p.z + (til() - .5) * .4, t: 0, l: 1.3 + til() * .6, s: (o.s || .42) * (.7 + til() * .6), f: til() * 6, v: 1.3 + til() * .8 }); };

  // --- Salongen, hvert bilde ---
  function stegSalong(dt, t) {
    const s = stasj, pynter = f === 'pynt';
    for (const p of pl.values()) {
      const { d, a } = p, x = p.x; if (p.jub && t > p.jub) { p.jub = 0; a.sk.modus = 'ro'; } const pb = pynter ? klem((t - p.bordT) * 3.4) : 0; if (pb < 1) paa(kar, p.x0, p.gy, p.z0, 0, s * (1 - pb)); if (pb > 0) paa(bord, p.x0, p.gy, p.z0, 0, s * sprett(pb)); p.skum = mot(p.skum, p.verk === VASK ? 1.18 : x && x[0] > 94 ? .72 : .88, dt, 3); if (pb < 1) paa(skum, p.x0, p.gy + (p.verk === VASK ? .02 * sin(t * 22) : 0), p.z0, 0, vc.set(s, s * p.skum, s).multiplyScalar(1 - pb).clone());
      if (!d) continue; if (x) { d.fin = mot(d.fin, fin(x), dt, 4); d.klem = klem((x[2] - 100) / 60) * .62; } const v = p.verk; d.vri = v === BORST ? .12 * sin(t * 9) : 0; if (v !== p.sistV) { p.sistV = v; if (!p.jub) a.sk.modus = v < 0 ? 'ro' : v === KOS ? 'jubel' : 'klapp'; if (d.modus === 'glad' || d.modus === 'staa') d.modus = v === KOS ? 'glad' : 'staa'; } p.saape = mot(p.saape, v === VASK ? 1 : 0, dt, v === VASK ? 3 : .7);
      const mid = d.punkt('rygg', va.clone()), S_ = s * 1.15;
      if (v === VASK) { const u = t * 11; paa(verktoy[0], mid.x + .1 * s + cos(u) * .36 * s, mid.y - .02 * s + sin(u * 2) * .09 * s, mid.z + (.30 + .10 * sin(u)) * s, .4, S_, -.5, sin(u) * .3); if (til() < dt * 7) k.sprut(V3(mid.x + (til() - .5) * s, mid.y, mid.z + .3 * s), 2, { farger: ['#ffffff', '#e6f6ff', '#cfeaff'], fart: 1.2, opp: 1.9, liv: 1.3, tyngde: -.4, str: .17 * s, glod: 1.05, brems: .97 }); }
      if (v === BORST) { const u = (t * 1.5) % 1, w = sin(u * PI); paa(verktoy[1], mid.x + bland(.20, -.55, u) * s, mid.y + (.10 + (u > .85 ? .3 : 0) + .05 * w) * s, mid.z + .12 * s, PI - .4, S_, 0, .42); if (til() < dt * 5) k.sprut(V3(mid.x + (til() - .5) * s, mid.y, mid.z + .2), 1, { farger: ['#fff3c4', '#ffffff'], fart: 1.2, opp: 1.5, liv: .7, tyngde: 1, str: .13 * s, glod: 1.6 }); }
      if (v === MAT) { const u = (t * 1.7) % 1, n = d.punkt('nese', vb.clone()); paa(verktoy[2], bland(a.sk.pos.x + .6 * s, n.x, u), bland(a.sk.pos.y + 1.2 * s, n.y - .1 * s, u) + sin(u * PI) * .9 * s, bland(a.sk.pos.z, n.z, u), u * 5, S_, u * 7); if (!d.akt) d.gjor('brol', { varer: .55 }); }
      if (v === KOS) { const q = 1 + .16 * sin(t * 9); paa(verktoy[3], mid.x - .15 * s, mid.y + .95 * s, mid.z, .3 * sin(t * 2), S_ * .62 * q); if (til() < dt * 3) hjerte(V3(mid.x, mid.y + .4 * s, mid.z + .3 * s), { s: .30 * s, spre: s }); }
      if (p.saape > .08 && pb < 1) for (let i = 0; i < 9; i++) { const q = MAAL[d.id], a_ = (i * 2.4) % 2.6 - 1.3, u = (i * .37) % 1 * .8 - .42; paaKropp(d, u, (q.rygg + q.fram[1]) / 2 + cos(a_) * (q.rygg - q.fram[1]) / 2 * 1.04, sin(a_) * (q.fram[2] + .13), (.10 + (i % 3) * .035) * klem(p.saape * 1.6 - i * .06)); skriv(bobler, A); }
      if (x) skitt(d, x); if (p.py >= 0) kle(d, p.py, (t - p.pyT) * 2.6);
    }
  }

  // --- Catwalken, hvert bilde. v er hvor langt puljen til dyret er kommet ---
  function gang(v, tr) { // [z, fart]
    if (tr === 0) { const a = glatt(-.14, .12, v), b = glatt(.33, .47, v); return [bland(bland(-8.8, -2.2, a), 2.5, b), v < .12 ? 2.4 * (1 - a * .3) : v > .33 && v < .46 ? 2.0 : 0]; }
    const w = klem((v + .14) / (FRAM + .14)), e = 1 - Math.pow(1 - w, 1.55); return [bland(-8.8, 2.55, e), w < 1 ? bland(4.4, 1.4, w) : 0];
  }
  function stegHall(dt, t) {
    const per = lek?.per || 4000, ko = lek?.ko || []; { const mal = gjettU + (t - gjettT) * 1000 / per; vu = abs(mal - vu) > .4 ? mal : mot(vu + dt * 1000 / per, mal, dt, 5); } const g = Math.floor(vu), v0 = vu - g, l = (ko[g] || []).map(q => pl.get(q)).filter(p => p?.d), tr = l.length ? max(...l.map(tr_)) : 1, lav = l.length ? min(...l.map(tr_)) : 1;
    for (const p of pl.values()) if (p.d) p.d.synlig = false; let sakte = 1;
    for (const gg of [g - 1, g, g + 1]) (ko[gg] || []).forEach((pid, i, alle) => {
      const p = pl.get(pid), v = vu - gg; if (!p?.d || v < -.14 || v > 1.17) return; const d = p.d, c = fint(p.x), q = trinn(c), n = alle.length, spor = (i - (n - 1) / 2) * [0, 2.5, 2.25, 2.05][B_ - 1], G = p.gjort, en = (navn, fra, fn) => { if (v >= fra && !G[navn]) { G[navn] = 1; if (v < fra + .3) fn(); } }; d.synlig = true; d.str = SAK * (q === 0 ? .97 : 1); d.fin = q === 3 ? max(.8, finAv(c)) : finAv(c); const fet = klem((p.x[2] - 100) / 60); d.klem = max(fet * .62, G.klemT > t ? .5 : 0);
      let [z, fart] = gang(v, q), y = .5, x = spor, vend = MOT_KAMERA; d.stil = q >= 2 ? 'catwalk' : ''; d.nikk = d.vri = 0;
      if (v > UT) { const w = klem((v - UT) / .33), s = spor > .1 || (abs(spor) <= .1 && gg % 2) ? 1 : -1, w2 = w * w * (1.6 - .6 * w); x = spor + s * (9.6 - abs(spor) * .3) * w2; z = 2.55 + 4.0 * w; y = z > 4.2 || abs(x) > bw ? max(0, .5 - w * .7) : .5; vend = MOT_KAMERA + s * .95 * glatt(0, .4, w); fart = 5.2; d.modus = q === 0 ? 'trist' : 'staa'; }
      else if (fart > 0) { d.modus = q === 0 ? 'trist' : 'staa'; if (q === 0) { x += .12 * sin(t * 5); vend += .22 * sin(t * 5 + 1); } }
      else if (q === 3) { d.modus = 'stolt'; const w = v - FRAM; vend += .55 * sin(w * 9) * (1 - glatt(.12, .2, w)) + TAU * glatt(.20, .34, w) - (w > .34 ? .5 * glatt(.34, .38, w) : 0); d.nikk = .10 * sin(t * 2.4); d.vri = .25 * sin(t * 1.7); sakte = .55; }
      else if (q === 2) { d.modus = 'stolt'; vend += .7 * sin((v - FRAM) * 13); }
      else if (q === 1) { d.modus = 'staa'; vend += .25 * sin((v - FRAM) * 8); }
      else if (v > .4) { d.modus = 'trist'; vend += .35; }
      if (G.blunkT > t || (q === 3 && v > FRAM + .33 && v < FRAM + .41)) d.blunk = flokkT + .06;
      if (G.snurr) { const w = (t - G.snurr) / .8; if (w < 1) { vend += TAU * glatt(0, 1, w); y += sin(w * PI) * .5; } }
      d.vis = fart || null; d.vend = d.hvil = vend; d.x = X0 + x; d.y = y; d.z = Z0 + z; d.mal = null;
      if (q === 0) { en('fall', .11, () => { d.gjor('fall', { varer: per * .23 / 1000 }); k.rist(.25); k.sprut(W(x, .7, z), 12, { farger: ['#6b4220', '#4b2d14'], fart: 3, opp: 2.5, liv: .7, tyngde: 9, str: .16, glod: 1 }); }); en('rist', .50, () => { d.gjor('rist', { varer: min(1.1, per * .22 / 1000) }); k.sprut(d.punkt('rygg').clone(), 34, { farger: ['#6b4220', '#4b2d14', '#8a5a30'], fart: 6, opp: 4, liv: 1, tyngde: 11, str: .2, glod: 1 }); }); }
      if (q === 1) { en('snus', FRAM + .02, () => d.gjor('snus', { varer: min(1.6, per * .16 / 1000) })); en('hopp', .62, () => d.gjor('hopp', { hoyde: .8 })); } if (q === 2) en('hopp', .66, () => d.gjor('hopp', { hoyde: 1 }));
      if (fet > .1) en('rap', .46, () => { d.gjor('brol', { varer: .9 }); k.sprut(d.punkt('nese').clone(), 16, { farger: ['#b8dc6a', '#dff0a0'], fart: 2.6, opp: 1.6, liv: 1.1, tyngde: -1, str: .3, glod: 1.05, brems: .95 }); });
      if (q === 3) { en('konf', FRAM + .02, () => { k.sprut(W(x, 1.6, z), 60, { farger: ['#ff9ad0', '#ffffff', '#ffd257'], fart: 6, opp: 5, liv: 1.6, tyngde: 6, str: .2, glod: 1.6 }); }); if (til() < dt * 9) k.sprut(W(x - 2.6 + til(), .8 + til() * 3, z + .4), 1, { farger: ['#fff3c4', '#ff9ad0', '#ffffff'], fart: .6, opp: .4, liv: 1.2, tyngde: -.4, str: .17, glod: 1.8 }); if (til() < dt * 7 && v > FRAM - .05) { const e = seter[Math.floor(til() * min(seter.length, max(1, N - 1)))]; if (e) hjerte(W(e[0], e[1] + 1.9 * SETE, e[2]), { s: .44 }); } }
    });
    // Puljen som er på vei inn, bestemmer stemningen
    if (v0 > -.02 && g !== puljeN && ko[g]) { puljeN = g; plasser(ko[g]); paerM = tr === 3 ? 'sexy' : tr === 0 ? 'dod' : 'gaa'; G0 = {}; k.stemning(tr === 3 ? 'gull' : tr === 0 && lav === 0 ? 'rom' : 'vanlig'); if (B_ === 1) k.kamera([X0 + (g % 2 ? 1.1 : -1.0), 3.0, Z0 + 12.9], [X0 + .5, 3.4, Z0 - .8], 36, 2.2); else kamHall(2); for (const p of l) p.a.sk.modus = tr_(p) === 0 ? 'skrem' : 'jubel'; for (const i of [0, 1]) k.lyskaster(i, null); }
    if (l.length && v0 > .06 && !G0.lys) { G0.lys = 1; l.slice(0, 2).forEach((p, i) => k.lyskaster(i, p.lysP = V3(p.d.x, .5, p.d.z), { farge: tr === 3 ? '#ffd0ea' : tr === 0 ? '#c8e08a' : '#fff2cf', styrke: tr === 3 ? .5 : .7, bredde: 1.5 })); } l.slice(0, 2).forEach(p => p.lysP?.set(p.d.x, .5, p.d.z));
    if (l.length && v0 > .20 && !G0.pub) { G0.pub = 1; publikum(tr); }
    if (l.length && v0 > FRAM - .03 && !G0.pose) { G0.pose = 1; if (B_ === 1) tr === 3 ? k.kamera([X0 - 1.4, 1.5, Z0 + 11.7], [X0 + .6, 3.24, Z0 + 1.2], 40, 2.6) : k.kamera([X0 - .6, 2.6, Z0 + 13.1], [X0 + .7, 2.95, Z0 + 1], 36, 2.2); visOrd(tr, l); }
    if (l.length && v0 > UT - .02 && !G0.bort) { G0.bort = 1; ordet = -1; tomSmaa(); kamHall(2.4); for (const i of [0, 1]) k.lyskaster(i, null); }
    // Dommerne og tavlene
    let ti = 0; const b = l.length; if (b && v0 < UT + .05) l.forEach(p => { const dm = p.dom; if (!dm) return; const topp = .5 + MAAL[p.d.id].topp * SAK; dm.forEach((n, i) => { const e = klem((v0 - TALL - i * .045) * 11), s = sprett(e) * (1 - glatt(UT, UT + .05, v0)); if (e <= 0 || ti >= 12) return; if (B_ === 1) { const q = dommer[i].pos; O.position.set(q.x - .05, q.y + 1.95 + s * .95, q.z + .55); O.rotation.set(0, -.30, sin(t * 3 + i) * .06); O.scale.setScalar(1.12 * s + .001); } else { const w = [1, .62, .53, .46][B_ - 1]; O.position.set(p.d.x + (i - 1) * 1.46 * w, topp + .72 * w + .1, p.d.z + .3); O.rotation.set(0, 0, sin(t * 3 + i) * .05); O.scale.setScalar(w * s + .001); } O.updateMatrix(); skriv(tavler, O.matrix); const x = tall[ti++]; x.geometry = tallGeo[n - 1]; x.visible = true; x.matrix.copy(O.matrix).multiply(R.makeTranslation(0, 0, .075)); x.matrixWorldNeedsUpdate = true; }); }); for (; ti < 12; ti++) tall[ti].visible = false;
    if (v0 >= TALL) dommer.forEach((q, i) => { const n = l.length ? max(...l.map(p => (p.dom || [5, 5, 5])[i])) : 5; if (v0 < UT) q.modus = i === 1 ? (n >= 8 ? 'skrem' : 'sint') : n >= 8 ? 'jubel' : n >= 5 ? 'klapp' : i ? 'skrem' : 'ler'; else q.modus = i === 1 ? 'vink' : 'ro'; }); else dommer.forEach((q, i) => { q.modus = i === 1 ? 'sint' : v0 > .2 && tr === 0 ? 'skrem' : v0 > .2 && tr === 3 ? 'klapp' : 'tenk'; });
    // Vindmaskinen, håret, pynten og møkka
    const sexy = l.some(p => tr_(p) === 3), blas = sexy && v0 > .1 && v0 < UT + .06 ? 1 : 0; viftA = mot(viftA, blas, dt, 5); vifte.visible = viftA > .02; if (vifte.visible) { vifte.position.set(-(bw + 2.0), -1.7 + 3.1 * sprett(viftA), 3.9); vifte.scale.setScalar(1.05); blad.rotation.z -= dt * 26 * viftA; if (til() < dt * 14 * viftA) k.sprut(W(vifte.position.x + .8, 1 + til() * 1.4, 3.6), 1, { farger: ['#ffffff', '#cfeaff'], fart: 9, opp: .4, liv: .5, tyngde: 0, str: .10, glod: 1.4 }); }
    for (const p of pl.values()) if (p.d?.synlig) { kle(p.d, p.py); skitt(p.d, p.x); if (tr_(p) === 3) { hud(p.d); haar(p.d, max(.12, viftA), t); } }
    glor.visible = viftA > .05 && B_ === 1; if (glor.visible) { const d = l[0]?.d; if (d) glor.position.set(d.x - X0, 2.3, d.z - Z0 - 2.2); glor.material.uniforms.a.value = .34 * viftA; }
    // Blitzregn
    const takt = b ? [0, 1.2, 4, 8][tr] * (k.rolig ? .4 : 1) * (v0 > .08 && v0 < UT ? (v0 > FRAM - .04 ? 1.6 : 1) : 0) : 1; if (til() < dt * takt && KP.length) glimt.push({ p: KP[Math.floor(til() * KP.length)], t: 0 });
    return b && v0 > FRAM && v0 < UT ? sakte : 1;
  }
  const tomSmaa = () => { for (const s of smaa.splice(0)) { k.gruppe.remove(s); s.material.map?.dispose(); s.material.dispose(); } };
  function visOrd(tr, l) { // dommen med store bokstaver
    if (B_ === 1) { ordet = tr; const o = ord(tr), h = [.84, .80, .86, 1.0][tr]; o.userData.t0 = k.tid; o.visible = true; o.scale.setScalar(min(5.6 / o.userData.w, h)); o.position.copy(W(tr === 3 ? .1 : 0, tr === 3 ? .60 : .46, 4.95)); } else l.forEach(p => { const q = tr_(p), s = k.skilt([DOM[q]], q === 3); s.userData.b = s.scale.clone().multiplyScalar([1, 1.1, .95, .82][B_ - 1]); s.userData.p = p; s.userData.t = k.tid; k.gruppe.add(s); smaa.push(s); });
    if (tr === 3) { k.blink('#ffe0f0', .35); k.slag(.5); for (let i = 0; i < 9; i++) glimt.push({ p: KP[i % KP.length], t: -i * .06 }); }
  }
  function publikum(tr) { for (const p of pl.values()) { if (!p.sete) continue; const r = til(); p.a.sk.modus = tr === 3 ? (r < .5 ? 'jubel' : r < .8 ? 'dans' : 'klapp') : tr === 2 ? (r < .7 ? 'klapp' : 'jubel') : tr === 1 ? (r < .5 ? 'klapp' : 'prat') : r < .5 ? 'skrem' : r < .8 ? 'sint' : 'ler'; if (tr === 3) p.a.sk.hoppOpp(3 + til() * 3); p.a.klype = tr === 0 ? k.tid + til() * .5 : 0; } dommer.forEach(d => { d.klype = tr === 0 ? k.tid + til() * .4 : 0; }); }
  function klypene(t) { for (const q of [...[...pl.values()].map(p => p.a), ...dommer]) if (q.klype && t > q.klype) { const sk = q.sk || q, s = sk.rot.scale.x, u = sprett(klem((t - q.klype) * 3)), r = sk.rot.rotation.y, f_ = .60 * s; paa(klyper, sk.pos.x + sin(r) * f_, sk.pos.y + 1.30 * s, sk.pos.z + cos(r) * f_, r, s * u); } }

  // --- Kast: hjerter, tomater og gjørme ---
  function kast(x) { const fra = pl.get(x.p), mal = pl.get(x.til); if (!mal?.d) return; flyr.push({ i: x.i, p: mal, fra: fra ? fra.a.sk.pos.clone().add(V3(0, 1.7 * (fra.a.skala || 1), .3)) : W(0, 4, 8), t: 0, l: .62 }); if (fra) fra.a.sk.hoppOpp(3.5); }
  function stegKast(dt, t) {
    for (let i = flyr.length - 1; i >= 0; i--) { const q = flyr[i], d = q.p.d; q.t += dt; const u = klem(q.t / q.l); va.copy(d.punkt('midt', vb)); const x = bland(q.fra.x, va.x, u), y = bland(q.fra.y, va.y + .2, u) + sin(u * PI) * 1.5, z = bland(q.fra.z, va.z + .3, u); if (q.gj) paa(klatter, x, y, z, u * 9, 1.5 * q.s, u * 7); else paa(q.i ? tomater : hjerter, x, y, z, u * (q.i ? 9 : 2), q.i ? 1 : 1.1, q.i ? u * 8 : 0);
      if (u < 1) continue; flyr.splice(i, 1);
      if (q.gj) { k.sprut(V3(x, y, z), 26, { farger: ['#6b4220', '#4b2d14', '#8a5a30'], fart: 5 * q.s, opp: 3.5, liv: .9, tyngde: 11, str: .22 * q.s, glod: 1 }); d.gjor('sjokk'); q.p.a.sk.modus = 'sint'; q.p.jub = t + 1.6; }
      else if (q.i) { k.sprut(V3(x, y, z), 26, { farger: ['#e0301c', '#ff6a4a', '#b01c10'], fart: 5, opp: 3, liv: .9, tyngde: 11, str: .2, glod: 1.05 }); if (d.akt?.navn !== 'fall') d.gjor('sjokk', { varer: .6 }); fester.push({ p: q.p, u: (til() - .4) * .6, a: .4 + til() * 1.0, s: .9 + til() * .4 }); k.rist(.12); }
      else { k.sprut(V3(x, y, z), 20, { farger: ['#ff6a92', '#ffd0dc', '#ffffff'], fart: 4, opp: 3, liv: 1, tyngde: 4, str: .18, glod: 1.6 }); for (let j = 0; j < 4; j++) hjerte(V3(x, y + .3, z), { s: .34 }); q.p.gjort.klemT = t + .12; } }
    for (const q of fester) if (q.p.d?.synlig) { const M_ = MAAL[q.p.d.id]; paaKropp(q.p.d, q.u, (M_.rygg + M_.fram[1]) / 2 + cos(q.a) * (M_.rygg - M_.fram[1]) / 2, sin(q.a) * (M_.fram[2] + .10), q.s, 0, q.a); skriv(rode, A); }
    for (let i = sveve.length - 1; i >= 0; i--) { const q = sveve[i]; q.t += dt; const u = q.t / q.l; if (u >= 1) { sveve.splice(i, 1); continue; } paa(hjerter, q.x + sin(q.t * 3 + q.f) * .16, q.y + q.t * q.v, q.z, sin(q.t * 4 + q.f) * .7, q.s * sprett(klem(u * 6)) * (1 - glatt(.75, 1, u))); }
    for (let i = glimt.length - 1; i >= 0; i--) { const q = glimt[i]; q.t += dt; if (q.t > .22) { glimt.splice(i, 1); continue; } if (q.t < 0) continue; const u = 1 - q.t / .22; C.setRGB(1, .97, .9).multiplyScalar(2.1 * u); paa(blits, q.p[0], q.p[1], q.p[2], 0, (q.p[2] > 5 ? 1.1 : 1.8) * (.6 + .4 * u), 0, q.p[0], C); }
  }
  function stegPaerer(t) { PB.forEach(([x, y, z, r, g, i, j], n) => { let s = .75 + .35 * sin(t * 2 + n * 2.1); C.copy(LF[g === 0 ? (i + j) % 4 : 0]); if (paerM === 'sexy') { s = g === 0 ? .25 + 1.7 * max(0, sin(t * 6 - Math.hypot(i, j - 2.5) * .9)) : .4 + 1.7 * max(0, sin(t * 12 - i * .8)); if (g === 0) C.set((i + j) % 2 ? '#ff6ab8' : '#ffd98a'); } else if (paerM === 'dod') { s = g === 0 ? (sin(t * 23 + n * 7) > .9 ? .9 : .13) : .22; if (g === 0) C.set('#a8c85a'); } else if (paerM === 'gaa') s = g === 0 ? .4 + .9 * max(0, sin(t * 4 - i * .7)) : .4 + 1.3 * max(0, sin(t * 8 - i * .7)); else if (paerM === 'fest') { s = .4 + 1.6 * max(0, sin(t * 7 - i * .9 - j * .6)); if (g === 0) C.set(['#ffc93c', '#ff5a8a', '#7ac8ff'][(i + j) % 3]); } paa(paerer, g === 2 ? (j ? x * bw * .985 : x * bw * 1.02) : x, y, z, 0, r, 0, 0, C.multiplyScalar(s * 1.5)); }); }

  // --- Pallen ---
  function pallen(F_) {
    f = 'fasit'; const L_ = F_.rekke.filter(q => pl.get(q[0])); N = pl.size; for (const q of L_) { const p = pl.get(q[0]); p.x = F_.x[q[0]] || p.x; p.py = q[5]; if (!p.d) dyr(p, F_.dyr[q[0]]); } hall(1); kameraer.count = 5; ferdig(kameraer); KP.length = 5; pall.visible = true; vifte.visible = glor.visible = false; ordet = -1; tomSmaa(); fester.length = flyr.length = 0; for (const t of tall) t.visible = false; for (const i of [0, 1, 2, 3]) k.lyskaster(i, null);
    slutt = { topp: L_.slice(0, 3).map(q => pl.get(q[0])), alle: L_.map(q => pl.get(q[0])) }; const trinnY = [1.56, 1.01, .66], tx = [0, -2.7, 2.7]; trone.visible = !!deler.dyr_trone; let i = 0;
    for (const q of L_) { const p = pl.get(q[0]), j = slutt.topp.indexOf(p), d = p.d, a = p.a; if (!d) continue; d.fin = finAv(q[2] / 100); d.stil = ''; d.vis = null; d.akt = null; d.klem = d.nikk = d.vri = 0;
      if (j >= 0) { const y = trinnY[j], tr = !j && trone.visible; d.synlig = true; d.str = [1.36, 1.16, 1.1][j]; d.flytt(X0 + tx[j] + (j ? .28 : tr ? .35 : .2), y + (tr ? .98 : 0), Z0 + 6.3 + (j ? .15 : .1)); d.vend = d.hvil = MOT_KAMERA + (j === 1 ? .35 : j === 2 ? -.35 : 0); d.modus = j ? 'stolt' : 'sitt'; a.skala = .92; a.visSkilt = true; a.sk.mal.copy(W(tx[j] - (j ? .72 : 1.26) * (j === 2 ? -1 : 1), y, 5.75 - (j ? 0 : .1))); a.sk.vend = 0; a.sk.modus = j ? 'klapp' : 'jubel'; p.sete = null; }
      else { const nr = i++, sd = nr % 2 ? 1 : -1, kol = nr / 2 | 0, bred = N <= 12, e = bred ? [sd * (5.5 + kol % 2 * 2.0), 0, 3.6 - (kol / 2 | 0) * 2.4, -sd * .3] : seter[nr]; p.sete = e; a.sk.mal.copy(W(e[0], e[1], e[2])); a.sk.vend = e[3]; a.skala = SETE; a.visSkilt = bred; a.sk.modus = 'klapp'; d.synlig = bred; if (d.synlig) { d.str = .92; d.flytt(X0 + e[0] + .5, e[1], Z0 + e[2] + 1.0); d.vend = d.hvil = MOT_KAMERA + (e[0] < 0 ? .3 : -.3); d.modus = q[2] < 37 ? 'trist' : 'staa'; } }
      a.klype = 0; a.sk.pos.copy(a.sk.mal); }
    dommer.forEach((d, n) => { d.klype = 0; d.modus = n === 1 ? 'sint' : 'klapp'; }); paerM = 'fest'; k.stemning('fest'); k.kamera([X0 + .3, 3.6, Z0 + 20.6], [X0, 3.1, Z0 + 6.3], 36, 1.2); k.klippTil(); k.fest(1); slutt.topp.forEach((p, i) => p?.d && k.lyskaster(i, V3(p.d.x, 0, p.d.z), { farge: ['#ffe9b0', '#ffc0e0', '#bfe0ff'][i], styrke: [.42, .34, .34][i], bredde: 1.5 })); for (const s of [-1, 1]) k.konfetti(W(s * 5, 2, 7), 110);
  }

  const lys = { himmel: .6, mane: 1.0, front: 1.05, varm: 150, kant: 1.8, varmFarge: '#ffd0a0', varmPos: [SX, 6.4, Z0 + 6], miljo: .55 };
  // Hele tilstanden kommer på nytt når noen har adoptert eller en ny del begynner
  function oppdater(S_, skifte) {
    S = S_; lek = S.spor?.lek; const L = k.liste(); if (skifte) { f = ''; salong(true); k.klippTil(); } let ny = false; L.forEach((a, i) => { if (!pl.has(a.p.pid)) { hent(a, i); ny = true; } else pl.get(a.p.pid).a = a; }); if (ny && f && f !== 'vis') salong(); if (lek?.f) settFase(lek.f); for (const [pid, v] of Object.entries(lek?.dyr || {})) { const p = pl.get(pid); if (p) dyr(p, v, f === 'adopt' && !skifte); }
    if (f === 'vis') { if (ny) plasser(lek.ko?.[puljeN] || []); for (const p of pl.values()) { p.x = lek.x?.[p.pid] || p.x || [0, 0, 0, 0]; p.py = lek.py?.[p.pid] ?? -1; if (p.d) { p.d.str = SAK; if (skifte) p.d.synlig = false; } } }
  }
  return {
    lys, spor: oppdater,
    ramme(m_, S_) {
      m = m_; if (S_?.spor?.lek && S_.spor.lek !== lek) oppdater(S_, false); if (lek && m.f !== f && !(m.f === 'vis' && !lek.ko)) settFase(m.f); if (m.x) for (const [pid, x] of Object.entries(m.x)) { const p = pl.get(pid); if (p) { p.x = x; p.verk = x[4]; } } if (m.py) for (const [pid, i] of Object.entries(m.py)) { const p = pl.get(pid); if (p && p.py !== i) { p.py = i; p.pyT = k.tid; if (p.d) k.sprut(p.d.punkt('topp').clone(), 12, { farger: ['#ffd257', '#ff9ad0', '#ffffff'], fart: 3, opp: 3, liv: .8, tyngde: 6, str: .14, glod: 1.6 }); } }
      if (m.f === 'vis') { gjettU = m.g + m.u; gjettT = k.tid; for (const [pid, d] of Object.entries(m.dom || {})) { const p = pl.get(pid); if (p) p.dom = d; } }
      for (const x of m.h || []) {
        if (x.t === 'gjorme') { const a = pl.get(x.p), p = pl.get(x.til); if (a && p?.d) { flyr.push({ gj: 1, i: 1, s: stasj, p, fra: a.a.sk.pos.clone().add(V3(0, 1.6 * stasj, .3)), t: 0, l: .5 }); a.a.sk.modus = 'ler'; a.jub = k.tid + 1.4; } } if (x.t === 'kast') kast(x);
        if (x.t === 'pos') { const p = pl.get(x.p), d = p?.d; if (!d?.synlig) continue; if (x.i === 0) p.gjort.snurr = k.tid; else if (x.i === 1) { p.gjort.blunkT = k.tid + .45; d.gjor('hopp', { hoyde: .4 }); const n = d.punkt('nese').clone(); k.sprut(n, 14, { farger: ['#fff3c4', '#ff9ad0'], fart: 3, opp: 2.4, liv: .8, tyngde: 2, str: .2, glod: 1.9 }); for (let i = 0; i < 3; i++) hjerte(n, { s: .4 }); } else { d.gjor('hopp', { hoyde: .5 }); const q = d.punkt('midt').clone(); k.sprut(V3(q.x - .6, q.y, q.z - .7), 40, { farger: ['#b8dc6a', '#dff0a0', '#8fb840'], fart: 3.2, opp: 1.4, liv: 1.3, tyngde: -1, str: .42, glod: 1.04, brems: .94 }); k.rist(.2); for (const o of pl.values()) if (o.sete) o.a.sk.modus = 'ler'; } }
      }
    },
    steg(dt, t, S_) {
      if (S_?.spor?.lek && S_.spor.lek !== lek && f !== 'fasit') oppdater(S_, false); for (const x of alt) x.count = 0; paerer.count = blits.count = 0; harN = 0; let fart = 1; const H = HALL.visible; lys.varmPos[0] = H ? X0 + 1 : SX; lys.varmPos[2] = Z0 + (H ? 7 : 6); lys.himmel = H ? (f === 'fasit' ? .30 : .42) : .62; lys.front = H ? (f === 'fasit' ? .6 : .85) : 1.05; lys.varm = f === 'fasit' ? 105 : 150;
      if (f === 'vis') fart = stegHall(dt, t); else if (f !== 'fasit') stegSalong(dt, t);
      flokkT += dt * fart; F.steg(dt * fart, flokkT);
      if (f === 'fasit' && slutt) { const [v] = slutt.topp; for (const p of slutt.alle) { if (!p.d?.synlig) continue; kle(p.d, p.py); skitt(p.d, p.x); if (tr_(p) === 3 && slutt.topp.includes(p)) { hud(p.d); haar(p.d, .5 + .2 * sin(t), t); } } if (v?.d) { const q = MAAL[v.d.id]; paaKropp(v.d, q.hals[0] + q.hals[2] * 1.12, q.hals[1] - .24, 0, .27, -.05); skriv(rosett, A); if (til() < dt * 3) hjerte(V3(v.d.x, v.d.y + 1.6, v.d.z), { s: .4, spre: 2.4 }); } if (til() < dt * 5) glimt.push({ p: KP[Math.floor(til() * KP.length)], t: 0 }); }
      stegKast(dt, t); klypene(t); if (H) { stegPaerer(t); kjegler.forEach((q, i) => { q.rotation.z = sin(t * .7 + i * 1.7) * .24; q.rotation.x = .30 + .10 * sin(t * .5 + i); q.material.uniforms.a.value = paerM === 'dod' ? .10 : paerM === 'sexy' ? .24 : f === 'fasit' ? .24 : .32; }); dommer.forEach(d => d.steg(t, dt)); }
      ordene.forEach((o, i) => { if (!o) return; o.visible = i === ordet; if (o.visible) k.stegSkrift(o); }); for (const s of smaa) { const u = klem((t - s.userData.t) * 4), b = s.userData.b, p = s.userData.p; s.position.set(p.d.x, .5 + MAAL[p.d.id].topp * SAK + (p.dom ? 1.45 * [1, .62, .53, .46][B_ - 1] + .45 : .5), p.d.z + .4); s.scale.set(b.x * sprett(u), b.y * sprett(u), 1); }
      manke.visible = harN > 0; if (harN) { manke.geometry.setDrawRange(0, harN * LOK * (LED - 1) * SIDE * 6); for (const n of ['position', 'normal', 'color']) manke.geometry.attributes[n].needsUpdate = true; } alt.forEach(ferdig); ferdig(paerer); ferdig(blits);
    },
    fasit(S_) { S = S_; lek = S.spor?.lek || lek; k.liste().forEach((a, i) => { if (!pl.has(a.p.pid)) hent(a, i); else pl.get(a.p.pid).a = a; }); if (S.fasit && f !== 'fasit') pallen(S.fasit); },
    rydd() { F.rydd(); tomSmaa(); tallbilde.dispose(); tallGeo.forEach(g => g.dispose()); },
  };
};
