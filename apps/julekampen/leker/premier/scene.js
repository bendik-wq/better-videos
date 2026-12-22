// Nissens revyscene: rødt teppe, gullbue med lyspærer og tre gaver på podier. Vinneren hopper opp til gaven sin og blir stående med pokalen.
import { Skikkelse } from '../../scene/figurer.js';
import { T as TID } from './kat.js';
const X0 = 60, Z0 = 236, GX = [-3.5, 0, 3.5], PZ = -2.3, VZ = .7;
export default (k, S) => {
  const { T, V3, mat, deler, klem, sprett, del, mot } = k, G = new T.Group(), q0 = k.kvalitet, N = S.spillere.length, C = new T.Color(), RH = N <= 12 ? 1.2 : .82; G.position.set(X0, 0, Z0); k.gruppe.add(G);
  const W = (x, y, z) => V3(X0 + x, y, Z0 + z), glatt = x => { x = klem(x); return x * x * (3 - 2 * x); }, A = p => k.spillere.get(p);
  const gjemt = (k.gruppe.parent?.children || []).filter(o => o.visible && (o.isReflector || o.type === 'Reflector' || o.isInstancedMesh || (o.isMesh && (o.material === mat || o.material.emissiveMap)))); gjemt.forEach(o => { o.visible = false; });
  const mesh = (g, m = mat, p, f = G) => { const x = new T.Mesh(g, m); x.castShadow = x.receiveShadow = true; if (p) x.position.set(...p); f.add(x); return x; };
  const lysMat = (f, side = T.FrontSide) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side, blending: T.AdditiveBlending, fog: false, uniforms: { a: { value: 0 }, t: k.vannTid, c: { value: new T.Color('#ffe7b0') } }, vertexShader: 'varying vec2 u;varying vec3 q,v;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);q=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: k.ut(`varying vec2 u;varying vec3 q,v;uniform float a,t;uniform vec3 c;void main(){${f}}`) });

  // --- Tøyet: folder i formen, mørke i dalene og lyse på toppene ---
  const toy = (b, h, folder, dyp, farge, { rad = 1, bue = 0 } = {}) => {
    const g = new T.PlaneGeometry(b, h, folder * 8, rad), p = g.attributes.position, c = new Float32Array(p.count * 4), f = new T.Color(farge); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), v = Math.cos((x / b + .5) * folder * 6.2832 + Math.sin(x * 1.3) * .5), n = .42 + .4 * v + .2 * (y / h + .5); p.setZ(i, v * dyp); if (bue) p.setY(i, y - (y < 0 ? bue * Math.abs(Math.sin((x / b + .5) * bue * 9)) : 0)); c.set([f.r * n * 1.25, f.g * n, f.b * n, 1], i * 4); } g.setAttribute('color', new T.BufferAttribute(c, 4)); g.computeVertexNormals(); return g; };
  mesh(toy(46, 14, 30, .34, '#b3122c'), mat, [0, 6.6, -7.6]).castShadow = false;
  // --- Gulvet: blanke planker og en rund, rød løper med gullkant ---
  { const c = document.createElement('canvas'), s = c.width = c.height = q0 > 1 ? 1024 : 2048, x = c.getContext('2d'), e = s / 40; for (let i = 0; i < 40; i++) for (let j = -1; j < 8; j++) { const l = 30 + ((i * 37 + j * 91) % 11), y = j * 5 + (i % 3) * 1.7; x.fillStyle = `hsl(${20 + (i * 7 + j * 3) % 6} 52% ${l}%)`; x.fillRect(i * e, y * e, e - 1.5, 5 * e - 2); }
    x.translate(s / 2, s / 2 - .6 * e); x.scale(1, .52); for (const [r, f] of [[7.9, '#e0a020'], [7.65, '#a5122a'], [7.1, '#e0a020'], [6.98, '#bd1832']]) { x.fillStyle = f; x.beginPath(); x.arc(0, 0, r * e, 0, 7); x.fill(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const g = new T.Mesh(new T.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: t, roughness: .34 })); g.receiveShadow = true; G.add(g); }
  // --- Gullbuen med stråler bak og pærer som løper rundt ---
  const R = 6.6, BY = 1.2, BZ = -6.4; { const l = [del(new T.TorusGeometry(R, .26, 12, 72, Math.PI), '#ffbf30', [0, BY, BZ]), del(new T.TorusGeometry(R - .62, .13, 8, 72, Math.PI), '#ffbf30', [0, BY, BZ])]; for (const s of [-1, 1]) l.push(del(new T.CylinderGeometry(.42, .5, BY, 20), '#ffbf30', [s * (R - .3), BY / 2, BZ]));
    const cols = N <= 12 ? 2 : N <= 24 ? 3 : 4, rad = Math.max(1, Math.ceil(Math.ceil(N / 2) / cols)), b = cols === 2 ? 4.2 : cols === 3 ? 4.9 : 5.1; for (const s of [-1, 1]) for (let r = 1; r < rad; r++) { const h = RH * r, z = -.4 - r * 1.25; l.push(del(new T.BoxGeometry(b, h, 1.25), r % 2 ? '#3a2468' : '#4a2f82', [s * (5.15 + b / 2 - .4), h / 2, z]), del(new T.BoxGeometry(b, .08, .08), '#ffbf30', [s * (5.15 + b / 2 - .4), h, z + .63], 1, [0, 0, 0], 1.25)); }
    mesh(k.smelt(l)); }
  const sol = new T.Mesh(new T.CircleGeometry(R - .6, 72, 0, Math.PI), new T.ShaderMaterial({ fog: false, uniforms: { t: k.vannTid }, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: k.ut('varying vec2 p;uniform float t;void main(){float d=length(p)/6.,s=smoothstep(-.06,.06,sin(atan(p.y,p.x)*14.+t*.25));vec3 k=mix(vec3(.10,.05,.30),vec3(.23,.10,.50),s);k=mix(k*1.25,k*.5,smoothstep(.1,1.,d));gl_FragColor=vec4(k,1.);}') })); sol.position.set(0, BY, BZ - .2); G.add(sol);
  const NP = 34, paere = new T.InstancedMesh(new T.SphereGeometry(.15, 12, 8), new T.MeshBasicMaterial({ fog: false }), NP), O = new T.Object3D(); for (let i = 0; i < NP; i++) { const a = Math.PI * (i + .5) / NP; O.position.set(Math.cos(a) * R, BY + Math.sin(a) * R, BZ + .3); O.updateMatrix(); paere.setMatrixAt(i, O.matrix); paere.setColorAt(i, C.set('#ffd98a')); } paere.frustumCulled = false; G.add(paere);

  // --- Podiene, gavene og lyset fra dem ---
  const gave = GX.map((x, i) => {
    const z = PZ + (i === 1 ? -.5 : 0); mesh(deler.premier_podie, mat, [x, 0, z]); const g = new T.Group(); g.position.set(x, 1.1, z); G.add(g); const eske = mesh(deler['premier_eske' + i], mat, null, g), lokk = mesh(deler['premier_lokk' + i], mat, [0, 1.5, 0], g);
    const str = new T.Mesh(new T.CylinderGeometry(1.7, .7, 4.6, 32, 1, true).translate(0, 2.3, 0), lysMat('float s=.6+.4*sin(u.x*44.+t*2.);gl_FragColor=vec4(vec3(1.,.74,.3)*a*s*pow(1.-u.y,1.6)*pow(abs(dot(q,v)),1.3),1.);', T.DoubleSide)); str.position.y = 1.3; str.renderOrder = 4; g.add(str); return { g, eske, lokk, str, x, z, t0: null, pokal: null, p: null };
  });
  // To følgespotter: kjegle fra taket og en flekk på gulvet
  const spotter = [-1, 1].map(s => { const g = new T.Mesh(new T.CylinderGeometry(.16, 1, 1, 40, 1, true).translate(0, -.5, 0), lysMat('gl_FragColor=vec4(c*a*pow(abs(dot(q,v)),1.6)*(.02+.1*pow(u.y,1.5)),1.);', T.DoubleSide)), f = new T.Mesh(new T.CircleGeometry(1.05, 40).rotateX(-Math.PI / 2), lysMat('float d=length(u-.5)*2.;gl_FragColor=vec4(c*a*.1*smoothstep(1.,.6,d),1.);')); g.renderOrder = f.renderOrder = 4; G.add(g, f); return { g, f, x: s * 5, z: 1, r: 1.4, a: .6, s, topp: V3(s * 7.5, 14, -3) }; });
  const rette = (s, x, z, r, a, dt, fart) => { s.x = mot(s.x, x, dt, fart); s.z = mot(s.z, z, dt, fart); s.r = mot(s.r, r, dt, 5); s.a = mot(s.a, a, dt, 5); const m = V3(s.x, 0, s.z), d = m.clone().sub(s.topp), l = d.length(); s.g.position.copy(s.topp); s.g.quaternion.setFromUnitVectors(V3(0, -1, 0), d.normalize()); s.g.scale.set(s.r, l, s.r); s.f.position.set(s.x, .04, s.z); s.f.scale.setScalar(s.r); s.g.material.uniforms.a.value = s.f.material.uniforms.a.value = s.a; };
  // Fortepppet: to halvdeler som trekkes til side i starten
  const teppe = [-1, 1].map(s => { const m = mesh(toy(11, 13, 9, .3, '#d01c38'), mat, [s * 5.4, 6.2, 4.6]); m.castShadow = false; return { m, s }; }); let apen = S.fase === 'fasit' ? 1 : 0;
  const nis = new Skikkelse(0, { mik: true }); nis.rot.scale.setScalar(1.28); nis.pos.set(1.75, 0, 1); nis.mal.copy(nis.pos); nis.modus = 'prat'; G.add(nis.rot);

  // --- Plassene på trappene: annenhver til venstre og høyre, vendt inn mot midten ---
  const cols = N <= 12 ? 2 : N <= 24 ? 3 : 4, dx = [0, 0, 1.85, 1.5, 1.22][cols], s0 = [0, 0, .92, .76, .62][cols], ute = new Map(), plass = new Map();
  const fordel = () => k.liste().forEach((a, i) => { const s = i % 2 ? 1 : -1, j = i >> 1, r = Math.floor(j / cols), c = j % cols; plass.set(a, { x: s * (5.5 + c * dx + (r % 2) * dx * .35), y: RH * r, z: -.4 - r * 1.25, s }); }); fordel();
  const sett = () => k.liste().forEach(a => { const h = plass.get(a); a.skala = s0; a.visSkilt = N <= 12; a.linjer = [a.p.navn]; a.sk.vend = -h.s * .35; a.sk.modus = 'ro'; a.sk.pos.set(X0 + h.x, h.y, Z0 + h.z); a.sk.mal.copy(a.sk.pos); });

  // --- Vinnerskiltet: navnet og gevinsten over hodet ---
  const skilt = (navn, tall) => { const c = document.createElement('canvas'); c.width = 640; c.height = 300; const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; let pz = 74; do { x.font = `800 ${pz}px Figtree,sans-serif`; } while (pz-- > 44 && x.measureText(navn).width > 560); while (navn.length > 2 && x.measureText(navn).width > 580) navn = navn.replace(/…$/, '').slice(0, -1).trimEnd() + '…'; const w1 = x.measureText(navn).width, f1 = x.font; x.font = "400 138px 'Titan One',sans-serif"; const w = Math.min(636, Math.max(w1, x.measureText(tall).width) + 60); x.fillStyle = '#10143cf5'; x.beginPath(); x.roundRect(320 - w / 2, 8, w, 284, 52); x.fill(); x.lineWidth = 9; x.strokeStyle = '#ffc928'; x.stroke(); x.fillStyle = '#ffc928'; x.fillText(tall, 320, 194, w - 30); x.font = f1; x.fillStyle = '#fff'; x.fillText(navn, 320, 74);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = new T.Sprite(new T.SpriteMaterial({ map: t, depthWrite: false, depthTest: false, fog: false, toneMapped: false, transparent: true })); m.center.set(.5, 0); m.renderOrder = 7; m.layers.set(1); G.add(m); return m; };
  const skilter = [];

  const lys = { himmel: .42, mane: .45, front: .75, varm: 150, varmFarge: '#ffd9a0', varmPos: [X0, 8, Z0 + 4] }; let kamN = '', forst = true, akt = null, u0 = 0;
  const kam = (n, i = 0) => { if (kamN === n + i) return; kamN = n + i; const K = { vid: [[0, 4.3, 17], [0, 3.05, 0], 38, 2.4], mot: [[GX[i] * .62, 3.3, 12.6], [GX[i] * .86, 2.7, -1], 38, 2.2], vis: [[GX[i] * .75, 3.1, 11.4], [GX[i] * .92, 3.0, -1], 38, 4], slutt: [[0, 3.6, 14.6], [0, 3.05, 0], 38, 2.4] }[n]; k.kamera([X0 + K[0][0], K[0][1], Z0 + K[0][2]], [X0 + K[1][0], K[1][1], Z0 + K[1][2]], K[2], K[3]); };
  const apne = (i, x, straks) => {
    const g = gave[i]; if (g.p) return; g.p = x; g.t0 = k.tid - (straks ? 9 : 0); g.pokal = mesh(deler['premier_' + x.k], mat, [0, 1, 0], g.g); const a = A(x.p); nis.modus = 'jubel';
    if (!straks) { k.sprut(W(g.x, 2.8, g.z), 120, { farger: ['#fff2c0', '#ffc928', '#ff8a3a'], opp: 8, fart: 5, liv: 1.3, str: .2, glod: 2 }); k.konfetti(W(g.x, 4, g.z), 110); k.rist(.45); k.slag(.7); }
    if (a) { ute.set(a, { x: g.x, z: g.z + 3, t0: k.tid + (straks ? -9 : .12), i, fra: a.sk.pos.clone().sub(V3(X0, 0, Z0)) }); a.visSkilt = false; a.sk.modus = 'jubel'; skilter[i] = skilt(a.p.navn, '+' + k.nb(x.s)); }
    for (const b of k.liste()) if (!ute.has(b)) b.sk.modus = 'jubel';
  };
  return {
    lys,
    spor() { if (forst) { forst = false; sett(); kam('vid'); k.klippTil(); } },
    ramme(m) {
      if (forst) { forst = false; sett(); kam('vid'); k.klippTil(); } akt = m; u0 = k.tid - m.u / 1000; m.a.forEach((x, i) => apne(i, x, i < m.i || (m.f === 'slutt')));
      for (const h of m.h) if (h.t === 'klapp') { const a = A(h.p); if (a && !(ute.get(a)?.t0 > k.tid - .9)) a.sk.hoppOpp(4.2); }
      if (m.f === 'virvel') { kam('mot', m.i); nis.modus = 'prat'; nis.mal.set(GX[m.i] + (m.i === 2 ? -1.75 : 1.75), 0, 1); for (const a of k.liste()) if (!ute.has(a)) a.sk.modus = 'ro'; } if (m.f === 'vis') kam('vis', m.i); if (m.f === 'slutt') { kam('slutt'); nis.mal.set(1.75, 0, 1.4); }
    },
    fasit(S) { if (forst) { forst = false; sett(); } apen = 1; akt = { f: 'slutt', i: 2 }; S.fasit.premier.forEach((x, i) => apne(i, x, true)); kam('slutt'); nis.modus = 'jubel'; nis.mal.set(1.75, 0, 1.4); for (const a of k.liste()) a.sk.modus = ute.has(a) ? 'jubel' : 'dans'; k.fest(1); },
    steg(dt, tid) {
      const f = akt?.f || 'intro', i0 = akt?.i ?? -1, u = tid - u0; apen = Math.min(1, apen + (akt && u > .35 ? dt / 1.15 : 0)); const o = glatt(apen);
      for (const { m, s } of teppe) { m.visible = apen < 1; m.scale.x = 1 - .82 * o; m.position.x = s * (5.4 + 5.6 * o); m.position.z = 4.6 + Math.sin(tid * 2 + s) * .04; }
      nis.vend = f === 'virvel' ? (i0 === 2 ? .35 : -.35) : 0; nis.steg(tid, dt);
      const v = f === 'virvel' ? klem(u / (TID.virvel / 1000)) : 0; for (let i = 0; i < NP; i++) { const p = f === 'virvel' ? (i + Math.floor(tid * 14)) % 4 < 2 : f === 'vis' ? Math.floor(tid * (k.rolig ? 2 : 5)) % 2 : (i + Math.floor(tid * 4)) % 3 > 0; paere.setColorAt(i, C.set('#ffcf70').multiplyScalar(p ? 2 : .55)); } paere.instanceColor.needsUpdate = true;
      gave.forEach((g, i) => {
        const w = g.p ? tid - g.t0 : -1, naa = i === i0 && f === 'virvel'; if (!g.p) { const r = naa ? v * v : 0; g.g.rotation.z = Math.sin(tid * 41) * .055 * r * (k.rolig ? .4 : 1); g.g.rotation.y = Math.sin(tid * 1.1 + i) * .12 + Math.sin(tid * 33) * .05 * r; g.g.scale.set(1 + .05 * r, 1 + .07 * r * Math.abs(Math.sin(tid * 20)), 1 + .05 * r); g.lokk.position.y = 1.5 + .13 * r * Math.abs(Math.sin(tid * 25)); g.str.material.uniforms.a.value = r * .5; g.str.visible = r > .02; return; }
        g.g.rotation.z = 0; g.g.rotation.y = mot(g.g.rotation.y, 0, dt, 5); g.g.scale.setScalar(1 + .12 * Math.max(0, 1 - w * 4)); const l = klem(w / .9); g.lokk.visible = l < 1; g.lokk.position.set((i - 1 || .6) * 3.2 * l, 1.5 + l * 7 - l * l * 3.4, -2.6 * l); g.lokk.rotation.set(-l * 3, 0, l * 4);
        g.str.visible = true; g.str.material.uniforms.a.value = .5 * klem(w * 5) * (1 - .8 * klem((w - .4) / .9)); const h = sprett(klem((w - .08) / .75)); g.pokal.position.y = .3 + 1.75 * h + Math.sin(tid * 2 + i) * .05; g.pokal.scale.setScalar(.01 + 1.02 * glatt(w / .4)); g.pokal.rotation.y = w < 1.2 ? (1 - glatt(w / 1.2)) * -6.283 : Math.sin(tid * 1.2 + i) * .4; g.eske.scale.y = 1;
      });
      for (const a of k.liste()) { const h = ute.get(a); if (!plass.has(a)) { fordel(); } if (!h) continue; const w = klem((tid - h.t0) / .7), p = h.fra.clone().lerp(V3(h.x, 0, h.z), glatt(w)); p.y += Math.sin(w * Math.PI) * 2.4; a.skala = s0 + (1.12 - s0) * glatt(w); a.sk.vend = 0; a.sk.pos.set(X0 + p.x, p.y, Z0 + p.z); a.sk.mal.copy(a.sk.pos); const m = skilter[h.i], v2 = sprett(klem((tid - h.t0 - .55) / .45)); if (m) { m.visible = v2 > .01; m.scale.set(1.9 * v2 + .001, .89 * v2 + .001, 1); m.position.set(h.x, 2.42 + p.y + (a.sk.hoyde || 0), h.z + .1); } }
      for (const g of gave) if (g.p && skilter.length) { const i = gave.indexOf(g); if (skilter[i] && !A(g.p.p)) skilter[i].visible = false; }
      const mal = f === 'virvel' || f === 'vis' ? GX[i0] : null; spotter.forEach(s => { if (mal === null) rette(s, f === 'slutt' ? s.s * 3 : Math.sin(tid * 1.1 + s.s) * 4.5, VZ, f === 'slutt' ? 2.3 : 1.7, .8, dt, 3); else rette(s, mal + s.s * .12, f === 'vis' ? VZ : PZ + 1, f === 'vis' ? 1.55 : 1.9, .9, dt, 5); });
      const x = mal ?? 0; lys.varmPos = [mot(lys.varmPos[0], X0 + x, dt, 4), 8, Z0 + 4.5]; lys.himmel = mot(lys.himmel, f === 'virvel' ? .3 : .42, dt, 4); lys.mane = mot(lys.mane, f === 'virvel' ? .25 : .45, dt, 4); lys.varm = mot(lys.varm, f === 'virvel' ? 130 : 150, dt, 4);
    },
    rydd() { gjemt.forEach(o => { o.visible = true; }); for (const m of skilter) if (m) { m.material.map.dispose(); m.material.dispose(); } nis.rot.removeFromParent(); },
  };
};
