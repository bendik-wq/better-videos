// Skrotraketten i 3D: hylla der alle bygger (felles/skrot/hylle.js), utskytingen, ferden gjennom snødalen, landingene og seieren på skraphaugen.
// Turene regnes ut her med nøyaktig samme fysikk som på serveren, så bildet trenger bare farkosten, frøet og tida.
import { DELER } from '../felles/skrot/deler.js';
import { sted } from '../felles/skrot/fysikk.js';
import { lagHylle } from '../felles/skrot/hylle.js';
import { BANE, HOYDE } from './bane.js';
import { R, FARGE, delt, regnTurer } from './regi.js';
import lagVerden, { VX } from './verden.js';
const X0 = 1000, Z0 = 1000, ROT = BANE.rot; // langt unna landsbyen
const JET = { // hva motorene blåser ut. t: 0 ild, 1 skum, 2 luft
  fyrverkeri: { t: 0, l: 3.4, b: .8, f: '#ff8a2a', gn: ['#ffc928', '#ff5a3a', '#7fd0ff', '#ff8ae0', '#fff2c0'] }, rakett: { t: 0, l: 3.6, b: .8, f: '#ff8a2a', gn: ['#ffc928', '#ff6a1e', '#b98cff'] },
  brus: { t: 1, l: 2.4, b: .55, f: '#ffc890', gn: ['#ffb35c', '#a8f08a', '#ffffff'] }, slukker: { t: 1, l: 3.6, b: .9, f: '#e8f2ff', gn: ['#ffffff', '#dfeaff', '#ffffff'], stor: 1 }, grot: { t: 1, l: 2.2, b: .8, f: '#fff0d0', gn: ['#fff3da', '#f3dcae', '#ffe9c0'], stor: 1 }, do: { t: 1, l: 4, b: 1, f: '#8fd0ff', gn: ['#8fd0ff', '#ffffff', '#5aa8ff'], stor: 1 },
  stovsuger: { t: 2, l: 2, b: .5, f: '#c8d0e8', gn: ['#aab2c8', '#d8def0'] }, foner: { t: 2, l: 1.8, b: .5, f: '#ff9a8a', gn: ['#ffb8a0'] }, vifte: { t: 2, l: 2, b: .9, f: '#bff4ff', gn: ['#dff8ff'] }, lovblaser: { t: 2, l: 2.8, b: .6, f: '#ffd0a0', gn: ['#d8722a', '#e8a02a', '#a8501e'] }, // løvblåseren blåser løv
};
export default (k, S) => {
  const { T, V3, klem, mot, del, smelt, deler: D } = k, gr = k.gruppe, d = delt(S), pids = S.spillere.map(p => p.pid), N = Math.max(1, pids.length), PI = Math.PI;
  const tettS = N <= 8 ? Math.min(4.2, 26 / N) : Math.max(1.5, 30 / N), tettF = N <= 8 ? 2.3 : Math.max(1.15, 20 / N), halvS = (N - 1) / 2 * tettS, halvF = (N - 1) / 2 * tettF, halv = Math.max(8, halvF + 3), W = lagVerden(k, X0, Z0, { halv }), glatt = W.glatt;
  const H = lagHylle(k, S, R, { x: X0 + VX, z: Z0, regi: d.regi }), { Q, K, lys, lapp, mal, sikt, klipp } = H, TG = H.tegner, C = new T.Color(), O = new T.Object3D();
  const V = (x, y, z) => V3(X0 + x, y, Z0 + z), gulv = (x, z) => x < X0 - 100 ? 0 : Math.max(0, Math.abs(z - Z0) > halv + 5 ? W.hoyde(x - X0, z - Z0) : 0), sprut = (P, n, o) => k.sprut(P, n, o);
  let m = null, mode = '', slutt = 0, t0 = 0, u = -9, vinner = null, aktive = 1; const VF = N > 8 ? 6.3 : 4.4; // rangeringen dekker høyre side, så vinneren står til venstre

  // --- Rampa: ett spor per farkost, og et stillas under ---
  const LU = () => { const L = []; for (let j = 0; j < 2; j++) L.push(W.boks(4.5, .3, .95, j ? '#fff3da' : '#c9343f', [2.25, -.2 - j * .24, 0])); for (let i = 0; i < 6; i++) L.push(W.boks(.36, .1, 1, i % 2 ? '#d8202f' : '#ffffff', [.38 + i * .75, -.02, 0])); return smelt(L); };
  const FIN = N <= 8 && D.skrot_rampe, TL = FIN ? 3 : 4.5, NT = FIN ? 4 : 3, ramper = W.mange(FIN ? D.skrot_rampe : LU(), N * NT), bukker = W.mange(smelt([W.boks(.34, 1, .34, '#6b4326', [0, .5, 0])]), N * 4); for (const o of [ramper, bukker]) { o.frustumCulled = false; o.count = 0; }
  const nis = k.figur(0), kul = k.figur(12); for (const f of [nis, kul]) f.rot.visible = false;
  const laneS = i => (i - (N - 1) / 2) * tettS, laneF = i => (i - (N - 1) / 2) * tettF;

  // --- Stråler ut av motorene, ett tegnekall ---
  const JN = 160, jG = new T.CylinderGeometry(.42, .5, 1, 14, 6, true).translate(0, -.5, 0), jA = new T.InstancedBufferAttribute(new Float32Array(JN * 4), 4), jB = new T.InstancedBufferAttribute(new Float32Array(JN * 2), 2); jG.setAttribute('fa', jA); jG.setAttribute('sl', jB);
  const jet = new T.InstancedMesh(jG, new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { t: k.vannTid }, vertexShader: 'attribute vec4 fa;attribute vec2 sl;varying vec4 c;varying vec3 p;varying vec2 s;varying float n;void main(){c=fa;s=sl;p=position;float y=-position.y;vec3 q=position;q.xz*=s.x<.5?mix(.8,.12,y*y):s.x<1.5?mix(.45,1.35,y):mix(.6,1.5,y);vec4 v=viewMatrix*modelMatrix*instanceMatrix*vec4(q,1.);vec3 nn=normalize(mat3(viewMatrix*modelMatrix*instanceMatrix)*vec3(normal.x,0.,normal.z));n=abs(dot(nn,normalize(-v.xyz)));gl_Position=projectionMatrix*v;}',
    fragmentShader: k.ut('varying vec4 c;varying vec3 p;varying vec2 s;varying float n;uniform float t;float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}void main(){float y=-p.y,v=atan(p.z,p.x)*1.6,q=N(vec2(v+s.y,y*5.+s.y-t*17.))*.6+N(vec2(v*2.3,y*11.-t*29.+s.y))*.4;float a=pow(max(0.,1.-y),s.x<.5?.7:1.3)*smoothstep(y*.8-.2,1.,q+.35)*smoothstep(0.,.5,n);vec3 f=s.x<.5?mix(vec3(1.,.85,.5)*2.2,c.rgb*1.2,smoothstep(0.,.5,y)):c.rgb*(s.x<1.5?.75:.28);gl_FragColor=vec4(f*a*c.a,1.);}') }), JN); jet.frustumCulled = false; jet.renderOrder = 8; gr.add(jet); let jn = 0;
  const KV = new T.Quaternion(), KE = new T.Euler(), JM = new T.Matrix4(), JS = V3(1, 1, 1), nyJet = (P, rot, l, b, f, kr, t) => { if (jn >= JN) return; JM.compose(P, KV.setFromEuler(KE.set(0, 0, rot)), JS.set(b, l, b)); jet.setMatrixAt(jn, JM); C.set(f); jA.setXYZW(jn, C.r, C.g, C.b, kr); jB.setXY(jn, t, jn * 3.7 % 40); jn++; };

  // --- Sporet etter hver farkost: et mykt bånd i spillerens farge ---
  const SK = 30, SDT = .07, sG = new T.BufferGeometry(), sP = new Float32Array(N * (SK + 1) * 6), sC = new Float32Array(N * (SK + 1) * 8), ix = []; for (let i = 0; i < N; i++) for (let j = 0; j < SK; j++) { const a = (i * (SK + 1) + j) * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  sG.setIndex(ix); sG.setAttribute('position', new T.BufferAttribute(sP, 3)); sG.setAttribute('color', new T.BufferAttribute(sC, 4)); const spor = new T.Mesh(sG, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false })); spor.frustumCulled = false; spor.visible = false; spor.renderOrder = 7; gr.add(spor);

  // --- Snøklumper der noen treffer bakken, vimpler og ringer av trykk ---
  const KN = 170, klatt = W.mange(del(new T.IcosahedronGeometry(1, 1), '#f3f7ff'), KN); let kn = 0; const nyKlatt = (x, z, s) => { W.sett(klatt, kn % KN, x, s * .12, z, [s, s * .55, s * .9], 0, kn * 2.1); kn++; klatt.count = Math.min(KN, kn); klatt.instanceMatrix.needsUpdate = true; };
  const RN = 10, ringer = [], ringM = new T.InstancedMesh(new T.RingGeometry(.86, 1, 48), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .55, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false }), RN); gr.add(ringM); const nyRing = (P, f, s = 9) => { ringer.push({ P: P.clone(), f, s, t: k.tid }); if (ringer.length > RN) ringer.shift(); };
  const vimpel = W.mange(smelt([W.ror(.07, .09, 3.6, '#ffffff', [0, 1.8, 0], undefined, 1, 8), W.kule(.15, '#ffc93c', [0, 3.65, 0], 1, 1, 8), del(new T.ConeGeometry(.5, 1.5, 3).rotateZ(-PI / 2), '#ff4458', [.82, 3.1, 0], [1, 1, .16])]), N); for (const o of [klatt, ringM, vimpel]) { o.frustumCulled = false; o.count = 0; }

  function tilVerksted(straks) {
    mode = 'verk'; for (const q of Q.values()) Object.assign(q, { landet: 0, hi: 0, bn: '', b: null, turbo: 0, vimpel: null }), q.ild?.clear(); spor.visible = false; vimpel.count = ringM.count = klatt.count = kn = 0; ramper.visible = bukker.visible = false; nis.rot.visible = kul.rot.visible = false; H.apne(straks);
  }
  // Rampene bygges etter hvor brede farkostene er på undersiden, så alle hviler på sin egen skinne
  function tilRampe() {
    mode = 'bane'; H.lukk(); W.meterskilt(); klatt.count = kn = 0; vimpel.count = 0; vinner = null; let r = 0, b = 0; const c = Math.cos(PI / 2 + ROT), s = Math.sin(PI / 2 + ROT);
    for (const q of Q.values()) { Object.assign(q, { ild: new Map(), hi: 0, bn: '', landet: 0, turbo: 0, vimpel: null, b: null, fart: 0, pos: V3(0, 0, 0), vel: V3(0, 0, 0), med: false }); q.g.s = 1; q.g.helling = 0; const [, br, bak] = mal(q.g), un = br + .06, z = laneS(q.i), ox = s * un, oy = HOYDE - c * un, start = -Math.max(3.4, -bak + .4);
      for (let j = 0; j < NT; j++) { const a = start + j * TL; W.sett(ramper, r++, ox + c * a, oy + s * a, z, FIN ? [1, 1, Math.min(1.25, tettS / 1.7)] : [1, 1, Math.min(1.6, tettS * .92)], 0, 0, PI / 2 + ROT); }
      for (let j = 0; j < 4; j++) { const a = start + (j + .35) * TL * NT / 4, y = oy + s * a - .45; if (y > .2) W.sett(bukker, b++, ox + c * a + .15, 0, z + (j % 2 ? .4 : -.4), [1, y, 1]); } }
    ramper.count = r; bukker.count = b; ramper.instanceMatrix.needsUpdate = bukker.instanceMatrix.needsUpdate = true; ramper.visible = bukker.visible = true;
    for (const [f, x, z, v, s] of [[nis, -4.5, halvS + 3.6, .5, 1.3], [kul, 13, halvS + 3, -.6, 1.15]]) { f.rot.visible = true; f.pos.copy(V(x, 0, z)); f.mal.copy(f.pos); f.vend = v; f.rot.scale.setScalar(s); } kul.modus = 'dukk';
    Object.assign(lys, { himmel: .5, mane: 1.75, front: .75, varm: 110, kant: 2.3, varmFarge: '#ffc48a' });
  }
  const rampeKam = v => { const az = -(N <= 4 ? .55 : N <= 12 ? .86 : 1.02), br = Math.max(17, 2 * halvS * Math.sin(-az) + 9.5 * Math.cos(az) + 3), dd = br / (2 * Math.tan(20 * PI / 180) * 1.72) * (1.22 - .22 * v), e = .15 + .05 * v; return [[X0 + 2 + Math.sin(az) * Math.cos(e) * dd, 6.4 + Math.sin(e) * dd, Z0 + Math.cos(az) * Math.cos(e) * dd], [X0 + 2.6, 6.4 + v * .5, Z0], 40]; };

  // --- Ferden ---
  const G_ = [0, 0, 0], H_ = [0, 0, 0], IM = V3(0, 0, 0), v1 = V3(0, 0, 0), v2 = V3(0, 0, 0), synlig = P => P.distanceTo(K.l) < K.p.distanceTo(K.l) * 1.15;
  function hendelse(q, h, fersk) {
    const [t, type, i, x] = h, g = q.g, P = q.pos, dl = typeof i === 'number' ? g.deler[i] : null;
    if (type === 'tenn') { if (dl) q.ild.set(i, { id: dl.id, t }); }
    else if (type === 'slukk') q.ild.delete(i);
    else if (type === 'av') { q.ild.delete(i); if (!fersk) { if (dl) dl.borte = true; return; } const p = g.mist(i, q.vel.x, q.vel.y, 5); if (p) sprut(p, 8, { farger: ['#ffffff', '#c9b08a'], fart: 3, opp: 1.5, liv: .7, str: .22, glod: 1 }); q.redd = k.tid + 1.5; }
    else if (type === 'smell') { q.ild.delete(i); if (!fersk) { if (dl) dl.borte = true; return; } const p = g.dyse(i) || P.clone(); g.mist(i, q.vel.x, q.vel.y, 12); sprut(p, 90, { farger: ['#ffc928', '#ff5a3a', '#fff2c0', '#7fd0ff', '#ff8ae0'], fart: 15, opp: 1, liv: 1.3, tyngde: 5, str: .42, glod: 2.6, brems: .95 }); sprut(p, 34, { farger: ['#4a4458', '#6b6478', '#8d86a0'], fart: 5, opp: 2, liv: 1.7, tyngde: -.4, str: 1.5, glod: .8, brems: .93 }); nyRing(p, '#ffd98a', 10); if (synlig(p)) { k.rist(.95); k.slag(.7); k.blink('#ffe2a8', .5); } q.redd = k.tid + 3; }
    else if (type === 'sekk') { if (x === 0) q.ild.set(i, { id: 'rakett', t, l: 1.7 }); if (!fersk || !dl) return; const s = g.sted(dl), p = g.verden(s[0], s[1], .3); sprut(p, 40, { farger: [['#ffc928', '#ff6a1e'], ['#ff5a6e', '#5aa8ff', '#ffc928', '#4fe39a'], ['#ffffff', '#ffe9f0', '#e6d8ff'], ['#1a1420', '#2a2230', '#3a3040']][x] || ['#ffffff'], fart: 5, opp: 3, liv: x === 2 ? 2 : 1.2, tyngde: x === 1 ? -5 : x === 2 ? .8 : 5, str: x === 1 ? .7 : .4, glod: x === 3 ? .6 : 1.6 }); nyRing(p, '#c58bff', 5); }
    else if (type === 'bakke' && fersk) { const kr = klem(i / 22), p = V(x, .15, q.z), f = N > 12; sprut(p, Math.round((f ? 8 : 16) + kr * (f ? 14 : 34)), { farger: ['#ffffff', '#dbe8ff', '#f4f8ff'], fart: 3 + kr * 6, opp: 3 + kr * 6, liv: .8 + kr * .6, tyngde: 12, str: .3 + kr * .25, glod: 1.05 }); for (let j = 0; j < 1 + kr * 5; j++) nyKlatt(x + (Math.random() - .5) * (2 + kr * 3), q.z + (Math.random() - .5) * 2.4, .25 + Math.random() * .4 + kr * .3); if (synlig(p)) { k.rist(.2 + kr * .6); if (kr > .55) k.slag(.35); } g.ryst = Math.max(g.ryst, .5 + kr); }
  }
  function flyRigg(q, dt, vindu) {
    const g = q.g, tb = d.turer[q.p], u_ = Math.max(0, u); if (!tb || tb.r !== m.r) { if (!q.b) { g.x = X0; g.y = HOYDE; q.z = laneS(q.i); g.z = Z0 + q.z; g.rot = ROT; } return; } const b = q.b = tb.b;
    if (q.bn !== tb.n) { const for_ = q.bn; q.bn = tb.n; q.hi = 0; if (for_ || u > .7) { q.ild.clear(); const borte = new Set(); while (q.hi < b.hend.length && b.hend[q.hi][0] <= u - (for_ ? .12 : 0)) { const h = b.hend[q.hi++]; if (h[1] === 'av' || h[1] === 'smell') borte.add(h[2]); else if (h[1] !== 'bakke') hendelse(q, h, false); } for (const i of borte) q.ild.delete(i); g.deler.forEach((e, i) => { if (borte.has(i) && !e.borte) for_ ? g.mist(i, q.vel.x, q.vel.y) : e.borte = true; else if (!borte.has(i)) e.borte = false; }); } }
    sted(b, u_, G_); sted(b, Math.max(0, u_ - .05), H_); q.vel.set((G_[0] - H_[0]) * 20, (G_[1] - H_[1]) * 20, 0); q.fart = q.vel.length();
    q.z = laneS(q.i) + (laneF(q.i) - laneS(q.i)) * glatt((u - .5) / 2.6); g.x = X0 + G_[0]; g.y = G_[1]; g.z = Z0 + q.z; g.rot = G_[2]; q.pos.set(g.x, g.y, g.z);
    if (u < 0) { const s = klem((3.4 + u) / 3.4) ** 2; g.ryst = Math.max(g.ryst, s * 1.6); g.x += (Math.random() - .5) * .16 * s; g.y += (Math.random() - .5) * .12 * s; }
    if (u >= 0) while (q.hi < b.hend.length && b.hend[q.hi][0] <= u) { const h = b.hend[q.hi++]; hendelse(q, h, u - h[0] < .5); }
    if (u >= b.tid && !q.landet) { q.landet = k.tid; const x = b.slutt; if (b.Y[b.n - 1] < 8) { q.vimpel = x; if (u - b.tid < .6) sprut(V(x, 1.5, q.z), 24, { farger: ['#ffc928', '#fff2c0', FARGE[q.a.p.fig % 12]], fart: 3, opp: 5, liv: 1, str: .22, glod: 1.9 }); } }
    const ute = u >= 0 && (Math.abs(g.x - vindu[0]) > vindu[1] || Math.abs(g.y - vindu[2]) > vindu[1] * .8); g.vis = !ute; q.a.skjul = ute; if (ute) return;
    // Motorene hoster under nedtellingen, og så går de for fullt
    if (u < 0 && u > -2.2) g.deler.forEach((e, i) => { const J = JET[e.id]; if (!J || Math.random() > dt * 9 * (3.2 + u) / 2 * Math.min(1, 24 / N)) return; const P = g.dyse(i, IM); if (P) sprut(P, 1, { farger: J.t ? J.gn : ['#ffc928', '#ff8a2a', '#8d86a0'], fart: 1.4, opp: J.t === 1 ? .2 : 1, liv: 1, tyngde: J.t === 1 ? 5 : -.6, str: J.t === 1 ? .34 : .5, glod: 1.1 }); });
    for (const [i, il] of q.ild) { const e = u - il.t, J = JET[il.id]; if (!J || il.l && e > il.l) { q.ild.delete(i); continue; } const P = g.dyse(i, IM); if (!P) { q.ild.delete(i); continue; } const T_ = il.l || DELER[il.id]?.T || 1, pu = il.id === 'grot' ? (e * 2.6 % 1 < .62 ? 1.2 : .15) : 1, kr = klem(e * 9) * klem((T_ - e) * 5) * pu; if (kr < .05) continue; nyJet(P, g.rot, J.l * (.85 + .3 * Math.random()) * (.4 + .6 * kr), J.b, J.f, kr, J.t);
      const r = (J.t === 0 ? 34 : J.t === 1 ? 26 : 12) * Math.min(1, 22 / aktive) * kr; if (Math.random() < r * dt) { const a = Math.random() * J.l * .7; v1.set(P.x + Math.sin(g.rot) * a, P.y - Math.cos(g.rot) * a, P.z); sprut(v1, 1, { farger: [J.gn[Math.floor(Math.random() * J.gn.length)]], fart: J.t === 0 ? 1.6 : 1, opp: J.t === 1 ? -.5 : 0, liv: J.t === 1 ? 1.1 : .8, tyngde: J.t === 1 ? 5 : il.id === 'lovblaser' ? 2.5 : 1.5, str: J.stor ? .6 : J.t === 2 ? .24 : .32, glod: J.t === 0 ? 2.3 : 1.05, spre: .4 }); } }
    // Turbo: et kort, voldsomt drag
    if (tb.tu != null) { const e = u - tb.tu; if (e >= 0 && e < .55) { const bak = mal(g)[2], P = g.verden(0, bak, 0, IM), s = klem((.55 - e) * 5); nyJet(P, g.rot, 9 * s, 2.6, '#ffb84a', 1.5, 0); nyJet(P, g.rot, 6 * s, 1.4, '#fff2c0', 1.5, 0); if (Math.random() < dt * 60) sprut(P, N > 12 ? 1 : 3, { farger: ['#ffc928', '#fff2c0', '#ff7a1e'], fart: 5, opp: 0, liv: .9, tyngde: 3, str: .4, glod: 2.6 }); if (q.turbo !== tb.n) { q.turbo = tb.n; const p = g.verden(0, -2.5, 0); nyRing(p, '#ffd98a', 8); sprut(p, 26, { farger: ['#ffc928', '#fff2c0', '#ff7a1e'], fart: 9, opp: 0, liv: .9, tyngde: 2, str: .4, glod: 2.6 }); if (synlig(p)) { k.slag(.45); k.rist(.35); } } } }
    // Skrens i snøen
    if (g.y < 3.4 && q.fart > 3 && u > 1.5 && Math.random() < dt * Math.min(26, q.fart) * Math.min(1, 16 / N)) { sprut(v1.set(g.x - 1, .15, g.z), 2, { farger: ['#ffffff', '#dfeaff'], fart: 2, opp: 2.4, liv: .7, tyngde: 9, str: .3, glod: 1.05 }); if (Math.random() < .2) nyKlatt(g.x - X0 - 1, q.z + (Math.random() - .5) * 2, .2 + Math.random() * .25); }
  }
  function flyKam(dt, straks) {
    const L = [], se = straks ? 0 : .16; let lengst = null; for (const q of Q.values()) { const b = q.b; if (!b) continue; if (!lengst || b.slutt > lengst.b.slutt) lengst = q; if (u < b.tid + .35) { const P = sted(b, Math.max(0, u + se)); L.push([P[0], P[1], q]); } }
    if (u < .32 || !L.length && !lengst) { const [p, l, f] = rampeKam(1); return straks ? klipp(p, l, f) : sikt(p, l, f + 3, dt, 6); }
    let bx0, bx1, by0, by1, fart = 5.5; if (!L.length) { const q = lengst, x = q.b.slutt, y = Math.max(0, q.b.Y[q.b.n - 1]); bx0 = x - 3; bx1 = x + 3; by0 = y; by1 = y + 4; fart = 2.4; }
    else { // lederen er alltid med. Resten tas med så lenge bildet ikke blir så stort at ingen synes
      L.sort((a, b) => b[0] - a[0]); const l = L[0], tak = N > 14 ? 76 : 52, ro = L.slice(1).sort((a, b) => Math.hypot(a[0] - l[0], a[1] - l[1]) - Math.hypot(b[0] - l[0], b[1] - l[1])); bx0 = bx1 = l[0]; by0 = by1 = l[1]; for (const q of ro) { const a = Math.min(bx0, q[0]), b = Math.max(bx1, q[0]), c = Math.min(by0, q[1]), e = Math.max(by1, q[1]), T_ = tak * (q[2].med ? 1.18 : 1); q[2].med = b - a < T_ && (e - c) * 1.9 < T_; if (q[2].med) { bx0 = a; bx1 = b; by0 = c; by1 = e; } } if (by1 < 34) by0 = Math.min(by0, 0); }
    const bh = by1 - by0 + 11, bb = Math.max(bx1 - bx0 + 14, bh * 1.5, 21), fov = 34, av = bb / (2 * Math.tan(fov * PI / 360) * 1.74) + halvF * .5, az = -.2 * (1 - glatt((u - 5) / 3) * .55), cx = (bx0 + bx1) / 2 + (L.length ? bb * .09 : 0), cy = Math.max(by0 + bh / 2 - 3.6 - bb * .03, bb * .135), e = .13, st = glatt((u - .3) / 1.6);
    const p = [X0 + cx + Math.sin(az) * av, cy + Math.sin(e) * av + 1, Z0 + Math.cos(az) * av], l = [X0 + cx, cy, Z0]; straks ? klipp(p, l, fov) : sikt(p, l, fov, dt, 2.2 + (fart - 2.2) * st);
  }

  return {
    lys,
    spor() { for (const a of k.liste()) { a.visSkilt = false; if (!Q.has(a.p.pid)) a.skjul = true; } if (!mode) tilVerksted(true); else if (mode === 'verk') H.fokus(); H.send(); },
    ramme(n) {
      const f0 = m?.f; m = n; const ute = n.f === 'klar' || n.f === 'fly' || n.f === 'vis'; if (!ute && mode !== 'verk') tilVerksted(false); H.ramme(n); if (!ute) return;
      if (mode !== 'bane') { tilRampe(); const [p, l, f] = rampeKam(n.f === 'klar' ? 0 : 1); klipp(p, l, f); }
      if (n.f === 'klar') { const x = k.tid + n.om / 1000; if (Math.abs(x - t0) > .25) t0 = x; }
      if (n.f === 'fly') { const x = k.tid - n.ft / 1000; if (Math.abs(x - t0) > .2) t0 = x; if (f0 !== 'klar' && f0 !== 'fly') { regnTurer(d, m, 400); for (const q of Q.values()) q.b = d.turer[q.p]?.b; u = n.ft / 1000; flyKam(0, true); }
        if (f0 === 'klar') { k.rist(1.4); k.slag(1); k.blink('#ffe2b0', .5); for (const q of Q.values()) sprut(q.g.verden(0, -3.4, 0), Math.round(160 / N) + 4, { farger: ['#ffffff', '#cfd6ee', '#ffdca8', '#e8d8ff'], fart: 7, opp: 1.5, liv: 1.8, tyngde: .2, str: 1.25, glod: 1, brems: .93, spre: 1.4 }); } }
      if (n.f === 'vis' && f0 !== 'vis') { t0 = Math.min(t0 || 1e9, k.tid - 17); let b = null; for (const p in n.m) if (Q.has(p) && (!b || n.m[p] > n.m[b])) b = p; vinner = Q.get(b); k.fokus(null); if (vinner && f0) k.konfetti(V3(vinner.g.x, 4, vinner.g.z), 120); }
    },
    fasit(S) {
      if (mode === 'verk' || mode === 'bane' || !mode) H.lukk(); mode = 'seier'; slutt = k.tid; spor.visible = false; vimpel.count = ringM.count = klatt.count = 0; ramper.visible = bukker.visible = false; nis.rot.visible = kul.rot.visible = false; const re = S.fasit.rekke, n = re.length, best = r => Math.max(...r.slice(1).filter(x => x !== null), -999);
      const h = W.nett(D.skrot_haug || W.boks(9, 3, 4, '#8a5a33', [0, 1.5, 0])); h.position.copy(V(VX, -.1, 30)); h.scale.set(1.28, 1.12, 1.15); for (const a of k.liste()) { a.visSkilt = false; a.skjul = true; }
      re.forEach((r, j) => { const q = Q.get(r[0]); if (!q) return; q.plass = j; q.g.vis = false; q.g.hel(); q.inn = slutt + (j ? .5 + j % 12 * .1 : 0); const b = q.lapp = lapp('s' + q.p, [j ? `${j + 1}. ${q.a.p.navn}` : q.a.p.navn, `${best(r)} m`], !j); b.stor = j ? n > 14 ? .032 : n > 8 ? .036 : .043 : .062; b.viktig = j ? 0 : 1;
        if (!j) { q.g.sett(S.fasit.c?.[q.p] || q.g.tekst, { straks: true }); q.g.vis = true; q.st = V(VX - 1.9, 3.05, 30.7); } else { const i = j - 1, per = n > 24 ? 14 : 12, rad = Math.floor(i / per), s = i % 2 ? 1 : -1, l = Math.floor(i % per / 2); q.st = V(VX + s * (6.7 + l * (n > 9 ? n > 24 ? 1.35 : 1.6 : 1.95) + rad % 2 * .8), 0, 33.6 - rad * 2.2 - l * .5); } });
      klipp([X0 + VX + 5, 7.5, Z0 + 56], [X0 + VX, 5.4, Z0 + 30], 40); k.fokus(V(VX, 4, 31), { bredde: 7 }); k.konfetti(V(VX, 5, 33), 200); k.fest(1); k.slag(.6); Object.assign(lys, { himmel: .5, mane: 1.8, front: .7, varm: 150, kant: 2.2, varmFarge: '#ffbe72', varmPos: [X0 + VX, 9, Z0 + 40] });
    },
    steg(dt, tid) {
      jn = 0; H.start(dt); if (mode === 'verk') H.steg(dt, tid); else if (mode === 'bane' && m) stegBane(dt, tid); else if (mode === 'seier') stegSeier(dt, tid);
      for (const f of [nis, kul]) if (f.rot.visible) f.steg(tid, dt);
      jet.count = jn; jet.visible = jn > 0; if (jn) jet.instanceMatrix.needsUpdate = jA.needsUpdate = jB.needsUpdate = true;
      let r = 0; for (const q of ringer) { const e = (tid - q.t) / .5; if (e > 1) continue; O.position.copy(q.P); O.scale.setScalar(.5 + q.s * (1 - (1 - e) ** 3)); O.updateMatrix(); ringM.setMatrixAt(r, O.matrix); ringM.setColorAt(r++, C.set(q.f).multiplyScalar((1 - e) * 1.6)); } ringM.count = r; ringM.visible = r > 0; if (r) { ringM.instanceMatrix.needsUpdate = true; ringM.instanceColor.needsUpdate = true; }
      H.slutt(dt);
    },
    rydd() { H.rydd(); W.rydd(); },
  };

  function stegBane(dt, tid) {
    regnTurer(d, m, 4); u = tid - t0; const hb = K.p.distanceTo(K.l) * Math.tan(K.fov * PI / 360) * 1.78, vindu = [K.l.x, hb * 1.25 + 9, K.l.y]; aktive = 1; for (const q of Q.values()) aktive += q.ild.size;
    let vn = 0, leder = null; for (const q of Q.values()) {
      if (!k.spillere.has(q.p) || m.c[q.p] === undefined) { q.g.vis = false; q.a.skjul = true; continue; } flyRigg(q, dt, vindu); q.g.steg(dt, TG, { bakke: gulv }); const b = q.b, ned = q.landet; if (b && u > 0 && (!leder || q.g.x > leder.g.x)) leder = q;
      q.a.sk.modus = ned ? (vinner === q || b.meter > 260 ? 'jubel' : b.meter < 30 ? 'trist' : 'vink') : u < 0 ? (u < -1.4 ? 'ro' : 'skrem') : q.redd > tid || (q.i + Math.floor(u / 2)) % 3 ? 'skrem' : 'jubel';
      if (ned && q.vimpel != null) W.sett(vimpel, vn++, q.vimpel - 1.6, -.3, q.z + .7, [1, Math.max(.01, k.sprett(klem((tid - ned) / .6))), 1], 0, .25 * Math.sin(tid * 2 + q.i), Math.sin(tid * 3 + q.i) * .03);
    }
    vimpel.count = vn; if (vn) vimpel.instanceMatrix.needsUpdate = true;
    if (m.f === 'vis') { const q = vinner; if (q?.b) { const x = X0 + q.b.slutt, y = Math.max(1.6, q.b.Y[q.b.n - 1]); sikt([x + VF - 1.4 + Math.sin(tid * .3), y + 3.6, Z0 + q.z + 19], [x + VF, y + 1.6, Z0 + q.z], 34, dt, 2.2); if (Math.random() < dt * 5) k.konfetti(V3(x + (Math.random() - .5) * 5, y + 5, Z0 + q.z + 1), 8); } }
    else if (u < 0) { const [p, l, f] = rampeKam(glatt((3.4 + u) / 2.4)); K.p.set(...p); K.l.set(...l); K.fov = f - 3 * glatt((u + 1.2) / 1.2); H.send(); k.rist(klem((u + 2.6) / 2.6) * .42); } else flyKam(dt);
    if (u > 1.6) ramper.visible = bukker.visible = K.l.x < X0 + 70;
    // Navn i lufta: alle når det er plass, ellers de fremste
    const vis = [...Q.values()].filter(q => q.g.vis && q.b).sort((a, b) => b.g.x - a.g.x); vis.forEach((q, i) => { const ned = !!q.landet; if (!(u < 0 ? N <= 14 : ned || N <= 10 || i < 6) || m.f === 'vis' && q !== vinner && N > 12) return; const b = lapp(q.p, ned ? [q.a.p.navn, `${q.b.meter} m`] : [q.a.p.navn], ned && m.f === 'vis' ? q === vinner : !ned && q === leder && u > 1.2); b.fast = 0; b.stor = ned ? N > 12 ? .034 : .042 : N > 14 ? .032 : N > 8 ? .038 : .044; b.viktig = q === vinner ? 3 : q === leder ? 2 : ned ? 0 : 1; b.vis = true; b.p.set(q.g.x, q.g.y + (ned ? 3.4 : 3), q.g.z); });
    spor.visible = u > .1; if (spor.visible) stegSpor();
    nis.modus = u < 0 ? 'peker' : 'jubel'; lys.varmPos = [K.l.x, Math.max(6, K.l.y + 3), Z0 + 14]; lys.varm = mot(lys.varm, u < .5 ? 130 : 60, dt, 2);
  }
  function stegSpor() {
    const L = Math.min(1, K.p.distanceTo(K.l) / 40); for (const q of Q.values()) { const b = q.b, c = q.f; for (let j = 0; j <= SK; j++) { const o = (q.i * (SK + 1) + j) * 2, t = klem(Math.min(u, b?.tid || 0) - j * SDT, 0, 99); if (b) { sted(b, t, G_); sted(b, t + .05, H_); } else G_[1] = H_[1] = -50; v2.set(H_[0] - G_[0], H_[1] - G_[1], 0); const s = v2.length(); if (s > .001) v2.divideScalar(s); const br = (.16 + .55 * j / SK) * L; for (const e of [0, 1]) { const w = e ? -br : br, r = (o + e) * 3; sP[r] = X0 + G_[0] - v2.y * w; sP[r + 1] = G_[1] + v2.x * w; sP[r + 2] = Z0 + (q.z || 0); }
      const al = b && t > .02 && u < b.tid + SK * SDT ? .52 * (1 - j / SK) * klem(j / 3) * klem(s * 6) * klem(G_[1] - .5) : 0; for (const e of [0, 4]) { sC[o * 4 + e] = c.r; sC[o * 4 + e + 1] = c.g; sC[o * 4 + e + 2] = c.b; sC[o * 4 + e + 3] = al; } } } sG.attributes.position.needsUpdate = sG.attributes.color.needsUpdate = true;
  }
  // Vinneren på toppen av skraphaugen ved siden av raketten som gjorde det, og resten rundt
  function stegSeier(dt, tid) {
    const e = tid - slutt, n = Q.size; for (const q of Q.values()) {
      const a = q.a, w = q.plass == null ? 0 : klem((tid - q.inn) / .7); a.skjul = w <= 0; if (w <= 0) continue; const y = q.st.y + (1 - w * w) * 7, s = q.plass ? n > 14 ? .85 : 1.05 : 1.5; if (w >= 1 && !q.ned) { q.ned = 1; a.sk.trykk = 1; sprut(q.st, 14, { farger: ['#ffffff', '#dbe8ff'], fart: 3, opp: 3, liv: .7, tyngde: 9, str: .3, glod: 1.05 }); }
      if (!q.plass) { const g = q.g, [, , c, f] = mal(g); g.s = Math.min(.92, 5.4 / (f - c)); g.x = q.st.x + 3.5; g.y = 2.75 - c * g.s + (1 - k.sprett(klem((e - .15) / .7))) * 6; g.z = Z0 + 30.2; g.helling = 0; g.rot = -.13 + Math.sin(tid * 1.3) * .02; g.pilot = () => {}; g.steg(dt, TG); }
      a.skala = s; a.sk.rot.scale.setScalar(s); a.sk.pos.set(q.st.x, y, q.st.z); a.sk.mal.copy(a.sk.pos); a.sk.vend = q.plass ? q.st.x < X0 + VX ? .35 : -.35 : .1; a.sk.rot.rotation.x = a.sk.rot.rotation.z = 0; a.sk.fall = 0; a.sk.modus = !q.plass || q.plass < 3 ? 'jubel' : q.plass % 3 ? 'klapp' : 'dans'; const b = q.lapp; b.p.set(q.st.x, y + 2.55 * s, q.st.z); b.vis = w > .9;
    }
    if (Math.random() < dt * 1.6) k.konfetti(V(VX + (Math.random() - .5) * 12, 9, 33), 26); const v = glatt(e / 5); sikt([X0 + VX + 5 - v * 6 + Math.sin(tid * .25) * .8, 7.4 - v * .9, Z0 + 56 - v * 4.4], [X0 + VX, 5.2, Z0 + 30], 40, dt, 2);
  }
};
