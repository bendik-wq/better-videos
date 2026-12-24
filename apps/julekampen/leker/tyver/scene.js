// Nattens tyver: et lite bytorg om natta. Alle gavene er instansiert, så hele plassen er noen få tegnekall.
import { TID, START, HALV, GULL, SLAG, FARGER, KJEGLE, BAER, GULLVERDI, fra, erGull } from './server.js';
const X0 = 60, Z0 = 236, VISES = 60, PAPIR = '#f6e2bd', BAAND = '#d01c36', KREM = '#fff3dc', MORKTEKST = [3, 6, 7, 8, 9], LUFT = .27;
// Hvor øynene sitter på hver figur (høyde og dybde på hodet), så masken havner riktig
const OYNE = [[.51, .35], [.55, .3], [.5, .35], [.48, .14], [.54, .33], [.48, .38], [.18, .4], [.55, .2], [.47, .32], [.42, .37], [.5, .35], [.49, .39], [.5, .35]];
const rykte = fro => () => (fro = fro * 16807 % 2147483647) / 2147483647;

export default (k, S) => {
  const { T, V3, mat, deler: D } = k, lag = S.spor.lek, m = lag.hj.length, n = S.spillere.length, rnd = rykte(77), W = new T.Group(), O = new T.Object3D(), FT = new T.Color(), M = new T.Matrix4(), M2 = new T.Matrix4(), tom = new T.Matrix4().makeScale(0, 0, 0);
  W.position.set(X0, 0, Z0); k.gruppe.add(W);
  const SKALA = n <= 8 ? 1.2 : n <= 14 ? 1.12 : n <= 24 ? .95 : .85, FG = FARGER.map(c => new T.Color(c)), F0 = new T.Color(PAPIR), F1 = new T.Color(BAAND), F2 = new T.Color(KREM), F3 = new T.Color('#2f6fd6');
  // Resten av landsbyen hviler mens vi er på torget
  const gjemt = (k.gruppe.parent?.children || []).filter(o => o.visible && (o.isReflector || o.type === 'Reflector' || o.isInstancedMesh || (o.isMesh && (o.material === mat || o.material.emissiveMap)))); gjemt.forEach(o => { o.visible = false; });
  const ting = (geo, x = 0, y = 0, z = 0, r = 0, s = 1, hvor = W) => { const q = new T.Mesh(geo, mat); q.position.set(x, y, z); q.rotation.y = r; q.scale.setScalar(s); q.castShadow = q.receiveShadow = true; hvor.add(q); return q; };
  const inst = (geo, antall, { skygge = true, stoff = mat, hvor = W, farge = false } = {}) => { const q = new T.InstancedMesh(geo, stoff, antall); q.castShadow = skygge; q.receiveShadow = stoff === mat; q.frustumCulled = false; q.count = 0; q.maks = antall; if (farge) q.setColorAt(0, F0); hvor.add(q); return q; };
  const sett = (q, farge) => { if (q.count >= q.maks) return; O.updateMatrix(); q.setMatrixAt(q.count, O.matrix); if (farge) q.setColorAt(q.count, farge); q.count++; };
  const ferdig = (...l) => l.forEach(q => { q.instanceMatrix.needsUpdate = true; if (q.instanceColor) q.instanceColor.needsUpdate = true; });
  const faste = (geo, steder, o = {}) => { const q = inst(geo, steder.length, o), f = o.tone && new T.Color(o.tone); for (const [x, y, z, r = 0, s = 1] of steder) { O.position.set(x, y, z); O.rotation.set(0, r, 0); O.scale.setScalar(s); sett(q, f); } ferdig(q); return q; };

  // --- Bakken: tråkket snø og brostein, malt på et lerret. Lyspyttene ligger i et eget lyskart, så de lyser selv når resten blir mørkt.
  const B0 = 68, D0 = 52, ZM = -4, { rx, rz, hx, hz } = lag, lykter = [[-rx * .98, -rz - 2.1], [rx * .98, -rz - 2.1], [-rx * .34, -rz - 3.2], [rx * .34, -rz - 3.2]], URX = -rx - 3.7, URZ = -rz * .34, BOX = rx + 4.6, BOZ = -rz * .3, husZ = -rz - 6.6;
  const lerret = (b, h, f) => { const c = document.createElement('canvas'); c.width = b; c.height = h; const x = c.getContext('2d'); f(x); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
  const flekk = (x, px, pz, r, farge, a, sy = 1) => { x.save(); x.translate(px, pz); x.scale(1, sy); const g = x.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, farge + Math.round(a * 255).toString(16).padStart(2, '0')); g.addColorStop(.45, farge + Math.round(a * 130).toString(16).padStart(2, '0')); g.addColorStop(1, farge + '00'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); x.restore(); };
  const kart = lerret(2048, 1568, x => {
    const q = 2048 / B0; x.fillStyle = '#56659f'; x.fillRect(0, 0, 2048, 1568); x.scale(q, q); x.translate(B0 / 2, D0 / 2 - ZM);
    for (let i = 0; i < 260; i++) flekk(x, (rnd() - .5) * B0, (rnd() - .5) * D0 + ZM, 1 + rnd() * 3.6, rnd() < .5 ? '#7585c0' : '#414f8b', .1 + rnd() * .16, .7);
    // Brostein der folk har gått: tettest mellom sekken og sledene, borte under snøen lenger ut
    const gi = (rx + hx) / 2, gj = (rz + hz) / 2; for (let r = -13; r <= 13; r++) for (let c = -18; c <= 18; c++) {
      const X = c * .66 + (r % 2 ? .33 : 0) + (rnd() - .5) * .08, Z = r * .56 + (rnd() - .5) * .07, e = Math.hypot(X / (rx + .9), Z / (rz + .8)), naer = Math.exp(-(((Math.hypot(X / gi, Z / gj) - 1) / .42) ** 2)), v = Math.max(0, Math.min(1, naer * 1.15 - rnd() * .55 - Math.max(0, e - .86) * 5)); if (v < .08) continue;
      const b = .27 + rnd() * .035, h = .225 + rnd() * .03, f = ['#46518a', '#505b8c', '#3e4980', '#596496', '#4a5580'][Math.floor(rnd() * 5)]; x.globalAlpha = v * .62; x.fillStyle = '#262f63'; x.beginPath(); x.roundRect(X - b - .025, Z - h - .02, b * 2 + .05, h * 2 + .07, .13); x.fill(); x.globalAlpha = v * .85; x.fillStyle = f; x.beginPath(); x.roundRect(X - b, Z - h, b * 2, h * 2, .12); x.fill();
      x.globalAlpha = v * .5; x.strokeStyle = '#8290c6'; x.lineWidth = .035; x.beginPath(); x.moveTo(X - b + .09, Z - h + .045); x.lineTo(X + b - .09, Z - h + .045); x.stroke(); if (rnd() < .5) { x.globalAlpha = v * .8; x.fillStyle = '#7e8dc4'; x.beginPath(); x.ellipse(X + (rnd() - .5) * .3, Z + (rnd() - .5) * .2, .06 + rnd() * .13, .04 + rnd() * .07, 0, 0, 7); x.fill(); }
    } x.globalAlpha = 1;
    for (const [X, Z] of lag.hj) { flekk(x, X, Z + .1, 2.1, '#1b2354', .7, .62); x.strokeStyle = '#414e88'; x.lineWidth = .1; const ut = X < 0 ? -1 : 1; for (const s of [-.46, .46]) { x.globalAlpha = .55; x.beginPath(); x.moveTo(X, Z + s); x.quadraticCurveTo(X + ut * 3.2, Z + s, X + ut * 9, Z + s - 4.5); x.stroke(); } x.globalAlpha = 1; }
    flekk(x, 0, .1, hx + 1.2, '#1b2354', .7, .55); for (const [X, Z] of lykter) flekk(x, X, Z, .9, '#1b2354', .5, .7);
    for (let i = 0; i < 1500; i++) { x.globalAlpha = .12 + rnd() * .3; x.fillStyle = rnd() < .55 ? '#a4b4ea' : '#364380'; x.fillRect((rnd() - .5) * B0, (rnd() - .5) * D0 + ZM, .03 + rnd() * .05, .03 + rnd() * .04); } x.globalAlpha = 1;
  });
  const lyskart = lerret(512, 392, x => {
    const q = 512 / B0; x.fillStyle = '#000'; x.fillRect(0, 0, 512, 392); x.scale(q, q); x.translate(B0 / 2, D0 / 2 - ZM); x.globalCompositeOperation = 'lighter';
    for (const [X, Z] of lykter) { flekk(x, X, Z + .3, 6.2, '#ff9436', .5, .8); flekk(x, X, Z + .2, 2.4, '#ffc878', .45, .8); } lag.hj.forEach(([X, Z], i) => { flekk(x, X, Z + .2, 3.3, FARGER[i], .42, .78); flekk(x, X, Z + .2, 1.9, '#ffb35a', .16, .78); }); for (let i = -3; i <= 3; i++) flekk(x, i * 5.1, husZ + 1.6, 4.2, '#ff9a3c', .36, .6);
  });
  const bakkeM = k.lys(new T.MeshStandardMaterial({ map: kart, bumpMap: kart, bumpScale: 2.2, roughness: .92, emissive: '#ffffff', emissiveMap: lyskart, emissiveIntensity: .95 }), .15, { filt: .7, stoff: false }), bakke = new T.Mesh(new T.PlaneGeometry(B0, D0, 1, 1).rotateX(-Math.PI / 2), bakkeM); bakke.position.set(0, 0, ZM); bakke.receiveShadow = true; W.add(bakke);
  const NV = n > 10 ? 2 : 1, uV = { value: Array.from({ length: NV }, () => new T.Vector4(0, 0, 0, 0)) }, uVF = { value: Array.from({ length: NV }, () => new T.Color('#ffc14d')) }, gmlBakke = bakkeM.onBeforeCompile;
  bakkeM.onBeforeCompile = (s, r) => {
    gmlBakke.call(bakkeM, s, r); s.uniforms.uV = uV; s.uniforms.uVF = uVF;
    s.fragmentShader = `uniform vec4 uV[${NV}];uniform vec3 uVF[${NV}];vec3 vF;
      vec3 lysfelt(vec2 p){float w=length(fwidth(p))*.7;vec3 o=vec3(0.,0.,1.);vF=uVF[0];for(int i=0;i<${NV};i++){vec2 d=p-uV[i].xy;float r=length(d),a=abs(mod(atan(d.x,d.y)-uV[i].z+3.14159265,6.2831853)-3.14159265),n=min((${KJEGLE.v.toFixed(3)}-a)*r,${KJEGLE.r.toFixed(2)}-r),m=smoothstep(-w,w,n)*uV[i].w;if(m>o.x){o=vec3(m,m*smoothstep(.13+w,.13-w,n)*smoothstep(.7,1.3,r),r/${KJEGLE.r.toFixed(2)});vF=uVF[i];}}return o;}\n` + s.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>\nvec3 vL=lysfelt(vOP.xz+vec2(0.,${ZM.toFixed(1)}));float vS=clamp(diffuseColor.g*7.5,0.,1.6);diffuseColor.rgb=mix(diffuseColor.rgb,vF*(.35+1.55*vS),vL.x*.92);`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vF*vL.x*(.1+.26*vS)*mix(1.15,.55,vL.z)+(vF*.7+.3)*vL.y*1.3;');
  }; bakkeM.customProgramCacheKey = () => 'tyvbakke' + NV;
  const ytter = new T.Mesh(new T.PlaneGeometry(300, 260).rotateX(-Math.PI / 2), k.lys(new T.MeshStandardMaterial({ color: '#56659f', roughness: .95 }), .1, { stoff: false })); ytter.position.set(0, -.06, -40); W.add(ytter);

  // --- Byen rundt: hus bak, lykter, byuret til venstre, bod til høyre, trær og brøytekanter
  const rekke = [2, 1, 0, 2, 1, 0, 2, 1, 0], bredder = [5.25, 6.05, 4.65]; let hx0 = -bredder[rekke[0]] / 2 - rekke.slice(0, 4).reduce((s, h) => s + bredder[h], 0) + bredder[rekke[0]] / 2 - 1.2; const hus = [[], [], []]; rekke.forEach((h, i) => { hx0 += bredder[h] / 2; hus[h].push([hx0, 0, husZ - .5 * Math.abs(i - 4) % 1, 0, 1]); hx0 += bredder[h] / 2; }); hus.forEach((l, i) => l.length && faste(D['tyver_hus' + i], l, { skygge: false, tone: '#aeb0cc' }));
  faste(D.tyver_lykt, lykter.map(([x, z], i) => [x, 0, z, x < 0 ? .4 : -.4, i > 1 ? .95 : 1]));
  const uret = ting(D.tyver_klokke, URX, 0, URZ, .42, 1.12), viser1 = ting(D.tyver_viser1, 0, 3.55, .36, 0, 1, uret), viser0 = ting(D.tyver_viser0, 0, 3.55, .34, 0, 1, uret), bod = ting(D.tyver_bod, BOX, 0, BOZ, -.55, 1.12); [uret, viser1, viser0, bod].forEach(o => { o.castShadow = false; });
  const graner = [[-rx - 6.6, 0, -rz - 1.9, .3, 1.05], [rx + 6.8, 0, -rz - 2, 1.2, 1.1], [-rx - 8.2, 0, 2.6, 2, .85], [rx + 8.6, 0, 3.4, .7, .95], [-rx - 6.2, 0, rz + 1.2, 0, .55], [rx + 6.4, 0, rz + 1.6, 1, .6]]; faste(D.gran0, graner, { skygge: false, tone: '#b4bede' });
  { const l = [], N = Math.round((rx + rz) * 1.25); for (let i = 0; i < N; i++) { const a = (i + .5) / N * 6.283; l.push([Math.sin(a) * (rx + 3.9), -.08, Math.cos(a) * (rz + 3.5) + .1, Math.atan2((rz + 3.5) * Math.sin(a), (rx + 3.9) * Math.cos(a)) + (rnd() - .5) * .12, .82 + rnd() * .16]); } faste(D.tyver_voll, l.filter(([x, , z]) => ![...lykter, [URX, URZ], [BOX, BOZ]].some(([X, Z], i) => Math.hypot(x - X, z - Z) < (i > 3 ? 2.3 : 1.2))), { skygge: false, tone: '#8f9fd8' }); }
  { // Lyslenker fra lykt til lykt bak plassen
    const p = [], lenke = (a, b, slakk) => { for (let i = 0; i <= 13; i++) { const u = i / 13; p.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * slakk, a[2] + (b[2] - a[2]) * u]); } }, l = lykter.map(([x, z]) => [x, 3.75, z]); lenke(l[0], l[2], .8); lenke(l[2], l[3], .9); lenke(l[3], l[1], .8); lenke([URX, 5.9, URZ], l[0], .7); lenke(l[1], [BOX, 3.3, BOZ], .5);
    const q = inst(new T.SphereGeometry(.085, 8, 6), p.length, { skygge: false, stoff: new T.MeshBasicMaterial({ toneMapped: false }), farge: true }), f = ['#ffc46a', '#ff8a5c', '#ffd98f', '#ffb14d'].map(c => new T.Color(c).multiplyScalar(2.4)); p.forEach(([x, y, z], i) => { O.position.set(x, y, z); O.rotation.set(0, 0, 0); O.scale.setScalar(1); sett(q, f[i % 4]); }); ferdig(q);
    const s = new T.BufferGeometry(), v = []; for (let i = 0; i < p.length - 1; i++) if (i % 14 !== 13) v.push(...p[i], ...p[i + 1]); s.setAttribute('position', new T.Float32BufferAttribute(v, 3)); W.add(new T.LineSegments(s, new T.LineBasicMaterial({ color: '#141a3c' })));
  }

  // --- Sledene, gavene, sekken og alt som telles
  const sleder = inst(D.tyver_slede, m, { farge: true }), beslag = inst(D.tyver_beslag, m, { skygge: false }), gaver = inst(D.tyver_gave, 560, { farge: true }), baand = inst(D.tyver_band, 560, { farge: true, skygge: false }), sekk = ting(D.tyver_sekk, 0, 0, 0, 0, 1.12), gull = ting(D.tyver_gull); gull.visible = false;
  const soneM = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: k.vannTid }, vertexShader: 'varying vec2 u;varying vec3 f;void main(){u=uv*2.-1.;f=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: k.ut('varying vec2 u;varying vec3 f;uniform float t;void main(){float r=length(u),a=atan(u.y,u.x);float kant=smoothstep(.88,.91,r)*smoothstep(.985,.955,r)*smoothstep(-.15,.15,sin(a*18.+t*.7));float fyll=smoothstep(1.,.35,r)*.2;gl_FragColor=vec4(f*1.15+.06,(kant*.9+fyll)*step(r,1.));}') });
  const soner = inst(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), m, { skygge: false, stoff: soneM, farge: true }); soner.layers.set(2);
  const STABEL = []; [[4, 2, .53, .53], [4, 2, .5, .49], [3, 2, .52, .47], [2, 2, .52, .45], [2, 1, .5, 0], [1, 1, 0, 0]].forEach(([a, b, dx, dz], y) => { const l = []; for (let i = 0; i < a * b; i++) l.push([(i % a - (a - 1) / 2) * dx + (rnd() - .5) * .06, .5 + y * .47, (Math.floor(i / a) - (b - 1) / 2) * dz + (rnd() - .5) * .05, (rnd() - .5) * .34]); STABEL.push(...l.sort((p, q) => Math.abs(p[0]) - Math.abs(q[0]) + (q[2] - p[2]) * .1)); });
  // Haugen: gaver oppi og rundt sekken. De ytterste og øverste går først.
  const HAUG = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, r = i ? .28 + .09 * i ** .6 : 0; HAUG.push([Math.cos(a) * r * 1.35, 1.5 + (i < 4 ? .34 : .05), Math.sin(a) * r * 1.35, i, 1.12, 9 - i * .2]); }
  for (let y = 0; y < 2; y++) for (let r = -3; r <= 3; r++) for (let c = -7; c <= 7; c++) { const x = c * .58 + (r % 2 ? .29 : 0), z = r * .55, e = Math.hypot(x / (hx + .1), z / (hz + .15)) + y * .3; if (e < 1 && Math.hypot(x, z) > 1.42 - y * .12) HAUG.push([x + (rnd() - .5) * .12, y * .5, z + (rnd() - .5) * .12, rnd() * 6, 1.08 + rnd() * .12, (1 - e) * 5 + 1.5 - y * 1.4 + rnd()]); } HAUG.sort((a, b) => b[5] - a[5]);
  const sl = Array.from({ length: m }, () => ({ v: 2, g: 0, paa: 0, hopp: 0, vis: 0, pop: 0 })); let hg = lag.h0, sekkY = 1;
  const plass = i => lag.hj[i], snu = i => (plass(i)[0] > .5 ? Math.PI : 0) + Math.sin(i * 7.3) * .07;

  // --- Skilt: tall over sledene og navn over tyvene. k.skilt gir riktig lag og dybde, vi bytter bare bildet
  const nyttSkilt = (b, h, f) => { const c = document.createElement('canvas'); c.width = b * 2; c.height = h * 2; const x = c.getContext('2d'); x.scale(2, 2); f(x); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const s = k.skilt(['x']); s.material.map.dispose(); s.material.map = t; s.layers.set(1); s.userData = { b, h, x, t }; k.gruppe.add(s); return s; };
  const navnlapp = (navn, i) => { const x = document.createElement('canvas').getContext('2d'); x.font = "800 40px Figtree,sans-serif"; const txt = navn.length > 12 ? navn.slice(0, 11) + '…' : navn, b = Math.ceil(x.measureText(txt).width) + 44; return nyttSkilt(b, 64, c => { c.fillStyle = '#0d1236'; c.beginPath(); c.roundRect(0, 0, b, 64, 32); c.fill(); c.fillStyle = FARGER[i]; c.beginPath(); c.roundRect(4, 4, b - 8, 56, 28); c.fill(); c.font = "800 40px Figtree,sans-serif"; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = MORKTEKST.includes(i) ? '#14183c' : '#fff'; c.fillText(txt, b / 2, 34); }); };
  const tegnTall = (s, tekst, i) => { const { x, t } = s.userData; x.clearRect(0, 0, 150, 110); x.fillStyle = '#0d1236'; x.beginPath(); x.roundRect(3, 3, 144, 104, 40); x.fill(); x.fillStyle = FARGER[i]; x.beginPath(); x.roundRect(10, 10, 130, 90, 34); x.fill(); x.font = "400 76px 'Titan One',sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = MORKTEKST.includes(i) ? '#14183c' : '#fff'; x.fillText(tekst, 75, 59); t.needsUpdate = true; };
  const tall = lag.hj.map((_, i) => { const s = nyttSkilt(150, 110, () => { }); s.userData.sist = '2'; tegnTall(s, '2', i); return s; });
  const rop = Array.from({ length: 8 }, () => { const s = nyttSkilt(110, 110, x => { x.fillStyle = '#fff'; x.beginPath(); x.arc(55, 55, 53, 0, 7); x.fill(); x.fillStyle = '#e3203a'; x.beginPath(); x.arc(55, 55, 45, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = "400 78px 'Titan One',sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', 55, 60); }); s.visible = false; return s; });
  const kroner = inst(D.tyver_krone, 8, { skygge: false }); let leder = -1, kroneS = .001; const kroneP = V3(0, 6, 0), settKrone = (x, y, z, s) => { O.position.set(x, y + Math.sin(k.tid * 2.4 + x) * .06, z); O.rotation.set(0, k.tid * .9, 0); O.scale.setScalar(s); sett(kroner); };

  // --- Tyveutstyr og forkledninger: kappe, maske, snømann, snøfonn, svimmelstjerner og spor i snøen
  const kapper = inst(D.tyver_kappe, Math.max(1, n), { hvor: k.gruppe, farge: true }), masker = inst(D.tyver_maske, Math.max(1, n), { hvor: k.gruppe, skygge: false }), snomenn = inst(D.tyver_snomann, 14), fonner = inst(D.tyver_fonn, 14), stjerner = inst(new T.OctahedronGeometry(.13, 0), 60, { skygge: false, stoff: new T.MeshBasicMaterial({ color: new T.Color('#ffd65a').multiplyScalar(1.7), toneMapped: false }) });
  for (const q of [kapper, masker]) { q.count = n; for (let i = 0; i < n; i++) q.setMatrixAt(i, tom); }
  const NS = k.kvalitet > 1 ? 160 : 620, sporT = lerret(32, 48, x => { x.fillStyle = '#fff'; x.beginPath(); x.ellipse(16, 17, 9, 13, 0, 0, 7); x.ellipse(16, 38, 7, 7, 0, 0, 7); x.fill(); }), spor = inst(new T.PlaneGeometry(.2, .33).rotateX(-Math.PI / 2), NS, { skygge: false, stoff: new T.MeshBasicMaterial({ map: sporT, color: '#1c2759', transparent: true, opacity: .42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }) }); let sporNr = 0;
  const settSpor = (x, z, r, side, s = 1) => { O.position.set(x + Math.cos(r) * side * .17, .012, z - Math.sin(r) * side * .17); O.rotation.set(0, r + Math.PI, 0); O.scale.setScalar(s); O.updateMatrix(); spor.setMatrixAt(sporNr % NS, O.matrix); sporNr++; spor.count = Math.min(NS, sporNr); spor.instanceMatrix.needsUpdate = true; };

  // --- Vakta: kropp, hode, arm, lykt og to tøfler, med ekte lys i lykta og en tydelig lysvifte på bakken
  const vifteG = (() => { const N = 28, v = [], u = [], ix = []; for (let i = 0; i <= N; i++) { const a = -KJEGLE.v + i / N * KJEGLE.v * 2; for (const r of [0, 1]) { v.push(Math.sin(a) * r * KJEGLE.r, 0, Math.cos(a) * r * KJEGLE.r); u.push(i / N * 2 - 1, r); } if (i < N) { const q = i * 2; ix.push(q, q + 1, q + 3, q, q + 3, q + 2); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g; })();
  const vakter = Array.from({ length: NV }, (_, i) => {
    const g = new T.Group(), over = new T.Group(), fotter = new T.Group(); W.add(g); g.add(over, fotter); g.scale.setScalar(1.12); const kropp = ting(D.tyver_vaktkropp, 0, 0, 0, 0, 1, over), hode = ting(D.tyver_vakthode, 0, 1.86, 0, 0, 1, over), arm = ting(D.tyver_vaktarm, .5, 1.52, .04, 0, 1, over), lykt = ting(D.tyver_vaktlykt, -.03, .47, .95, 0, .95, arm), f1 = ting(D.tyver_vaktfot, -.32, 0, 0, 0, 1, fotter), f2 = ting(D.tyver_vaktfot, .32, 0, 0, 0, 1, fotter); lykt.castShadow = false;
    const u = { f: { value: uVF.value[i] }, a: { value: 0 } }, vifte = new T.Group(); W.add(vifte);
    const sg = vifteG.clone(), sp = sg.attributes.position; for (let j = 0; j < sp.count; j += 2) sp.setXYZ(j, .3, 1.55, .9); const straale = new T.Mesh(sg, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: u, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: k.ut('varying vec2 u;uniform vec3 f;uniform float a;void main(){gl_FragColor=vec4(f*a*.34*pow(1.-u.y,1.5)*(1.-u.x*u.x),1.);}') })); straale.layers.set(2); straale.frustumCulled = false; vifte.add(straale);
    const l = new T.SpotLight('#ffd591', 0, 11, .52, .5, .35); l.castShadow = k.kvalitet === 0 || (k.kvalitet === 1 && n <= 10); l.shadow.mapSize.set(1024, 1024); l.shadow.camera.near = .35; l.shadow.camera.far = 12; l.shadow.bias = -.002; l.shadow.normalBias = .03; l.shadow.radius = 3; W.add(l, l.target);
    return { nr: i, g, over, fotter, kropp, hode, arm, lykt, f1, f2, vifte, u, l, x: 0, z: 0, v: 0, gang: 0, takt: 0, til: null, alarm: 0, hopp: 0, ny: 1 };
  });

  // --- Tilstand som følger meldingene fra serveren
  const B = new Map(), los = new Map(), fly = []; let naaT = 0, naaTid = k.tid, sluttet = false, fase = 'spor', nedtelling = 0, slagNr = -1, gullBaerer = null, gullPos = V3(0, 0, 0), kamPuls = 0; const gavefarge = g => fra(g) < 0 ? F0 : FG[fra(g)], baandfarge = g => fra(g) < 0 ? F1 : fra(g) === 8 ? F3 : F2, tidMs = () => naaT + (k.tid - naaTid) * 1000;
  const ny = a => {
    const i = lag.hjem[a.p.pid] ?? 0, b = { i, nr: B.size, x: plass(i)[0] * .7, z: plass(i)[1] * .7, x1: 0, z1: 0, fikk: 0, b: '', paa: 0, f: 0, stil: 0, fall: 0, takt: 0, sx: 0, sz: 0, side: 1, sway: V3(0, 0, 0), sno: 0, fonn: 0, lapp: navnlapp(a.p.navn, i), fart: 0, svei: 0, fig: a.p.fig ?? 0 }; B.set(a.p.pid, b); if (b.nr < kapper.maks) kapper.setColorAt(b.nr, FG[i]); kapper.instanceColor.needsUpdate = true; a.visSkilt = false; a.skala = SKALA;
    // Etter figurens egne bevegelser: armene opp med gavene, framoverlent i rykket, og kappe og maske festet på
    const sk = a.sk, gml = Object.getPrototypeOf(sk).steg, [oy, oz] = OYNE[b.fig] || OYNE[0]; sk.steg = (t, dt) => {
      gml.call(sk, t, dt); const h = b.b.length && !(b.f & 3) && fase === 'spor'; b.opp = k.mot(b.opp || 0, h ? 1 : 0, dt, 14); if (b.opp > .02) { sk.av.rotation.z = k.T.MathUtils.lerp(sk.av.rotation.z, -2.72 + Math.sin(t * 9) * .05, b.opp); sk.ah.rotation.z = k.T.MathUtils.lerp(sk.ah.rotation.z, 2.72 - Math.sin(t * 9) * .05, b.opp); sk.av.rotation.x *= 1 - b.opp; sk.ah.rotation.x *= 1 - b.opp; }
      b.len = k.mot(b.len || 0, b.f & 4 ? 1 : 0, dt, 18); if (b.len > .02) { sk.indre.rotation.x += b.len * .62; sk.av.rotation.x -= b.len * 1.7; sk.ah.rotation.x -= b.len * 1.7; }
      if (b.nr >= kapper.maks) return; if (a.skjul || !sk.rot.visible) { kapper.setMatrixAt(b.nr, tom); masker.setMatrixAt(b.nr, tom); return; }
      sk.rot.updateWorldMatrix(true, true); O.position.set(0, .92, 0); O.rotation.set(Math.min(.95, b.fart * .1) + Math.sin(t * 11 + b.nr) * (.03 + b.fart * .012), Math.sin(t * 7 + b.nr) * .05, 0); O.scale.set(1.04, 1, 1.04); O.updateMatrix(); M.multiplyMatrices(sk.kropp.matrixWorld, O.matrix); M2.makeTranslation(0, -.92, 0); M.multiply(M2); kapper.setMatrixAt(b.nr, M);
      O.position.set(0, oy, oz + .065); O.rotation.set(0, 0, 0); O.scale.set(1, 1.05, 1); O.updateMatrix(); masker.setMatrixAt(b.nr, M.multiplyMatrices(sk.hode.matrixWorld, O.matrix));
    }; return b;
  };
  const inn = a => B.get(a.p.pid) || ny(a), vp = (x, y, z) => V3(X0 + x, y, Z0 + z), gnist = (x, y, z, antall, farger, o) => k.sprut(vp(x, y, z), antall, { farger, liv: .8, str: .2, ...o }), snosprut = (x, z, antall, o = {}) => gnist(x, .15, z, antall, ['#ffffff', '#dfe8ff', '#b9c8f2'], { fart: 3, opp: 3, tyngde: 11, liv: .7, str: .24, glod: 1, ...o });
  // En gave som flyr i bue. til kan være et punkt eller en funksjon, så den treffer den som løper
  const kast = (g, a, til, { tid = LUFT, hoyde = 1, ved } = {}) => fly.push({ g, a: a.clone(), til: typeof til === 'function' ? til : () => til, t0: k.tid, tid, hoyde, ved, r: rnd() * 6 });
  const slot = (i, j) => { const [x, y, z, r] = STABEL[Math.min(j, STABEL.length - 1)], [X, Z] = plass(i), s = snu(i), c = Math.cos(s), q = Math.sin(s); return [X + x * c + z * q, y + sl[i].hopp * .12, Z - x * q + z * c, r + s]; }, slotV = (i, j) => { const [x, y, z] = slot(i, j); return V3(x, y, z); };
  const overHode = (b, j) => V3(b.vx ?? b.x, (2.02 + j * .47) * SKALA, b.vz ?? b.z);
  const hendelse = (h, m_) => {
    const b = h.p && B.get(h.p), a = h.p && k.spillere.get(h.p); if (h.p && (!b || !a)) return;
    if (h.t === 'tok') { const g = parseInt(h.g, 36), j = Math.max(0, b.nye++); let p; if (h.f >= 0) { p = slotV(h.f, Math.max(0, Math.min(sl[h.f].v, STABEL.length) - 1)); sl[h.f].hopp = 1; gnist(p.x, p.y + .3, p.z, 7, [FARGER[h.f], '#fff6d8'], { fart: 2.4, opp: 2.6, papir: false }); } else if (h.f === -2 && los.has(h.i)) { const q = los.get(h.i); p = V3(q.vx ?? q.x, .3, q.vz ?? q.z); } else p = V3(b.x * .45, .8, b.z * .45); b.paa++; kast(g, p, () => overHode(b, j), { hoyde: .8, ved: () => { b.paa = Math.max(0, b.paa - 1); a.sk.trykk = .55; } }); if (erGull(g)) { k.slag(.7); k.rist(.25); gnist(b.x, 2.4, b.z, 46, ['#ffd24a', '#fff2c0', '#ffb020'], { fart: 6, opp: 4, liv: 1.1, glod: 2 }); } }
    if (h.t === 'la') { const g = parseInt(h.g, 36), s = sl[h.s]; s.paa++; if (erGull(g)) s.gpaa = 1; kast(g, overHode(b, Math.max(0, b.b.length - 1)), slotV(h.s, Math.min(s.v, STABEL.length - 1)), { hoyde: .9, tid: .3, ved: () => { s.paa = Math.max(0, s.paa - 1); s.gpaa = 0; s.hopp = 1; s.pop = 1; const [X, Z] = plass(h.s); gnist(X, 1.3, Z, erGull(g) ? 70 : 9, erGull(g) ? ['#ffd24a', '#fff2c0', FARGER[h.s]] : [FARGER[h.s], '#fff6d8'], { fart: erGull(g) ? 7 : 2.6, opp: erGull(g) ? 6 : 3, liv: erGull(g) ? 1.4 : .7, glod: 1.6, papir: false }); if (erGull(g)) { k.slag(1); k.rist(.4); } } }); }
    if (h.t === 'rykk') { b.stov = .24; snosprut(b.x, b.z, 9); }
    if (h.t === 'takl') { const x = h.x / 20, z = h.z / 20; for (const i of h.i) nyLos.set(i, { x: b.x, y: 1.7, z: b.z }); k.rist(h.n ? .42 : .2); k.slag(h.n ? .5 : .2); snosprut(x, z, h.n ? 34 : 14, { fart: 4.5, opp: 4 }); gnist(x, 1.2, z, h.n ? 26 : 10, ['#fff3c4', '#ffc23c', '#ffffff'], { fart: 6.5, opp: 2.5, liv: .45, str: .26, glod: 2 }); a.sk.hoppOpp?.(h.n ? 5 : 3); a.sk.trykk = 1; const t = k.spillere.get(h.a); if (t) t.sk.trykk = .6; }
    if (h.t === 'sett') b.rop = k.tid;
    if (h.t === 'tatt') { const w = vakter[h.v] || vakter[0]; w.alarm = 1.7; w.hopp = 1; for (const i of h.i) nyLos.set(i, { x: b.x, y: 1.6, z: b.z }); h.til.forEach(([i, g], j) => { sl[i].paa++; if (erGull(g)) sl[i].gpaa = 1; kast(g, V3(b.x, 1.8 + j * .4, b.z), slotV(i, Math.min(sl[i].v, STABEL.length - 1)), { hoyde: 3.4, tid: .85 + j * .1, ved: () => { sl[i].paa = Math.max(0, sl[i].paa - 1); sl[i].gpaa = 0; sl[i].hopp = sl[i].pop = 1; gnist(plass(i)[0], 1.3, plass(i)[1], 14, [FARGER[i], '#ffffff'], { fart: 3, opp: 3, papir: false }); } }); }); b.fonnT = k.tid; b.fx = b.x; b.fz = b.z; k.rist(.5); k.blink('#ff3a2a', .28); snosprut(b.x, b.z, 60, { fart: 5, opp: 6, str: .3 }); }
    if (h.t === 'snur') { const w = vakter[h.v]; if (w) w.hopp = .5; }
    if (h.t === 'halv') vakter.forEach(w => { w.hopp = 1.2; w.vaken = 1; });
    if (h.t === 'tomt') { k.rist(.3); snosprut(0, 0, 40, { fart: 5, opp: 3 }); }
    if (h.t === 'gull') { nyLos.set('gull', 1); k.lyskaster(0, vp(0, .3, 0), { farge: '#ffcf5a', styrke: 1.5, bredde: 2, fra: [X0, 24, Z0 - 3] }); }
  }; let nyLos = new Map();

  // --- Kameraene: hele plassen under leken, lavt og nært i starten og i fasiten
  const f = () => Math.max(rz / 6.9, (rx + 5.5) / 14.9 * Math.min(1.6, 1.7778 / k.aspekt)), oversikt = (treg = 1.6, naer = 1) => k.kamera([X0, 14.2 * f() * naer, Z0 + 19.7 * f() * naer], [X0, .1, Z0 - .5 * f()], 38, treg);
  // Fasiten: sledene på rad mot kameraet, med eierne ved siden av og gavene i tårn
  const rader = m <= 7 ? 1 : 2, bak = Math.ceil(m / rader), per = Math.max(1, ...lag.hj.map((_, i) => Object.values(lag.hjem).filter(h => h === i).length)), AVST = per > 2 ? 4.3 : per > 1 ? 3.7 : 2.8, HYLLE = 2.5; let tellPlan = null, F = null; const fPos = i => { const r = rader > 1 && i >= bak ? 1 : 0, ant = r ? m - bak : rader > 1 ? bak : m, j = r ? i - bak : i; return [(j - (ant - 1) / 2) * AVST, rader > 1 && !r ? HYLLE : 0, rader > 1 ? (r ? 1.6 : -3.4) : 0]; };
  const taarn = (i, j) => { const [x, y, z] = fPos(i); return V3(x - AVST * .2 + (j % 2 - .5) * .53, y + .5 + Math.floor(j / 4) * .485, z + (Math.floor(j / 2) % 2 - .5) * -.53); };
  let hylle = null;

  const lys = { himmel: .24, mane: .95, front: .3, varm: 55, kant: 2, varmFarge: '#ffb066' };
  const stegGave = (g, x, y, z, rx_, ry, rz_, s) => { if (erGull(g)) { gull.visible = true; gull.position.set(x, y, z); gull.rotation.set(rx_, ry, rz_); gull.scale.setScalar(Math.max(.001, s)); return; } O.position.set(x, y, z); O.rotation.set(rx_, ry, rz_); O.scale.setScalar(Math.max(.001, s)); sett(gaver, gavefarge(g)); sett(baand, baandfarge(g)); };
  const maal = (w, x) => { const [px, pz, v, st] = x; w.x1 = px / 20; w.z1 = pz / 20; w.v1 = v; w.staar = st; if (w.ny) { w.ny = 0; w.x = w.x1; w.z = w.z1; w.v = v; } };

  return {
    spor(S_, skifte) {
      fase = 'spor'; k.liste().forEach(a => { inn(a); a.sk.modus = 'ro'; a.sk.fall = 0; }); if (skifte) { k.kamera([X0 - rx * .55, 1.7, Z0 + rz + 2.6], [X0 + .6, 2.5, Z0 - rz], 44, 1); k.klippTil(); k.kamera([X0 - rx * .3, 2.3, Z0 + rz + 3.6], [X0 + .4, 2.3, Z0 - rz], 44, .9); } else oversikt(2);
    },
    ramme(m_) {
      naaT = m_.t; naaTid = k.tid; if (sluttet) return; nyLos = new Map(); for (const b of B.values()) b.nye = b.b.length; for (const h of m_.h) if (h.t !== 'takl' || h.p) hendelse(h, m_);
      for (const [id, q] of Object.entries(m_.sp)) { const a = k.spillere.get(id); if (!a) continue; const b = inn(a); b.x1 = q[0] / 20; b.z1 = q[1] / 20; b.b = q[2]; b.f = q[3]; if (!b.fikk) { b.fikk = 1; b.x = b.x1; b.z = b.z1; a.sk.pos.set(X0 + b.x, 0, Z0 + b.z); a.sk.mal.copy(a.sk.pos); a.sk.rot.rotation.y = a.sk.vend = Math.atan2(-b.x, 4 - b.z); } }
      m_.sl.forEach((v, i) => { sl[i].g = v >= 100 ? 1 : 0; sl[i].v = v % 100; }); hg = m_.hg; m_.va.forEach((v, i) => vakter[i] && maal(vakter[i], v));
      const finnes = new Set(); for (const [i, g, x, z, l] of m_.li) { finnes.add(i); if (los.has(i)) continue; const c = parseInt(g, 36), fraF = nyLos.get(i) || (erGull(c) && nyLos.has('gull') ? { x: 0, y: 17, z: -.01 } : null); los.set(i, { g: c, x: x / 20, z: z / 20, a: fraF, t0: k.tid, tid: Math.max(.05, l / 10), r: rnd() * 6, sp: (rnd() - .5) * 14 }); } for (const i of los.keys()) if (!finnes.has(i)) los.delete(i);
      gullBaerer = null; for (const [id, q] of Object.entries(m_.sp)) if (/[k-w]/.test(q[2])) gullBaerer = id;
    },
    fasit(S_, skifte) {
      F = S_.fasit; fase = 'fasit'; sluttet = true; fly.length = 0; los.clear(); gull.visible = false; k.liste().forEach(inn); const sp = k.spenn(), verdier = F.v, maks = Math.max(1, ...verdier), nest = [...new Set(verdier)].sort((a, b) => b - a)[1] ?? 0;
      // Tellingen: alle stiger i takt, de laveste stopper først, så en liten pust før vinneren drar ifra
      tellPlan = u => u >= 1 ? maks : u < .72 ? nest * (u / .72) ** .85 : u < .82 ? nest : nest + (maks - nest) * ((u - .82) / .18); if (!sp) tellPlan = () => maks;
      if (rader > 1 && !hylle) {
        const b = bak * AVST + 1.2, N = Math.round(b / .52), pl = []; for (let i = 0; i < N; i++) pl.push(k.del(new T.BoxGeometry(b / N * .95, HYLLE, .2), ['#8a5233', '#7b4629', '#6f3f25'][(i * 7 + 3) % 3], [(i + .5) * b / N - b / 2, HYLLE / 2 - .02, -1.92])); pl.push(k.del(new T.BoxGeometry(b, HYLLE - .1, 2.6), '#3a2438', [0, HYLLE / 2 - .06, -3.3]), k.del(new T.CapsuleGeometry(.3, b, 6, 14).rotateZ(Math.PI / 2), '#f4f8ff', [0, HYLLE - .16, -3.35], [1, .62, 5.4]));
        hylle = new T.Mesh(k.smelt(pl), mat); hylle.receiveShadow = hylle.castShadow = true; W.add(hylle); const q = inst(new T.SphereGeometry(.1, 8, 6), N * 2, { skygge: false, stoff: new T.MeshBasicMaterial({ toneMapped: false }), farge: true }), pf = ['#ffc46a', '#ff7a5c', '#ffd98f', '#ffb14d'].map(c => new T.Color(c).multiplyScalar(2.2)); for (let i = 0; i <= N; i++) { O.position.set((i / N - .5) * b, HYLLE - .62 - Math.abs(Math.sin(i / N * Math.PI * bak)) * .42, -1.74); O.rotation.set(0, 0, 0); O.scale.setScalar(1); sett(q, pf[i % 4]); } ferdig(q);
      }
      const topp = 2.2 + Math.ceil(maks / 4) * .485 + (F.gull >= 0 ? .5 : 0) + (rader > 1 ? HYLLE : 0), b = (rader > 1 ? bak : m) * AVST, dyp = Math.max((b / 2 + .7) / (.268 * k.aspekt), topp / .53 / .536, 12), my = .25 * dyp * .536;
      if (skifte) { k.kamera([X0 - b * .34, .9, Z0 + dyp * .56], [X0 + b * .1, my * .8, Z0], 34, 1); k.klippTil(); } F.vidt = treg => k.kamera([X0, my + dyp * .07, Z0 + dyp], [X0, my, Z0], 30, treg); F.vidt(1.5);
      k.fokus(vp(0, 1.5, rader > 1 ? -1 : 0), { bredde: rader > 1 ? 7 : 4.5, styrke: .8 }); lys.mane = 1.3; lys.front = .55; lys.himmel = .28; bakkeM.emissiveIntensity = .3;
      F.eiere.forEach((l, i) => l.forEach((p, j) => { const a = k.spillere.get(p); if (!a) return; const [x, y, z] = fPos(i), b_ = B.get(p); a.skjul = false; a.sk.rot.rotation.x = a.sk.rot.rotation.z = 0; a.skala = l.length > 2 ? .92 : l.length > 1 ? 1.05 : 1.2; const kx = l.length > 2 ? (j % 2) * 1.05 + .15 : j * 1.12 + .18; a.sk.pos.set(X0 + x + AVST * .13 + kx - (l.length > 1 ? .1 : -.12), y, Z0 + z + .55 + (l.length > 2 ? (j > 1 ? .95 : -.25) : j * .3)); a.sk.mal.copy(a.sk.pos); a.sk.vend = -.12; a.sk.modus = 'ro'; b_.b = ''; b_.f = 0; b_.fart = 0; }));
      vakter.forEach((w, i) => { w.vifte.visible = false; w.fasit = 1; w.x1 = w.x = (i ? 1 : -1) * (b / 2 + 1.9); w.z1 = w.z = -1.4; w.v1 = i ? -.5 : .5; w.staar = 1; }); sekk.visible = false; rop.forEach(s => { s.visible = false; });
    },
    avslor() {
      if (!F) return; const vinner = F.rekke[0], best = F.v[vinner], v = F.rekke.filter(i => F.v[i] === best); F.apnet = k.tid; F.eiere.forEach((l, i) => l.forEach(p => { const a = k.spillere.get(p); if (!a) return; a.sk.modus = v.includes(i) ? 'jubel' : i === F.rekke[F.rekke.length - 1] ? 'trist' : F.v[i] > best * .6 ? 'dans' : 'ro'; }));
      v.slice(0, 2).forEach((i, j) => { const [x, y, z] = fPos(i); k.lyskaster(j, vp(x, y, z), { farge: '#ffe2a0', styrke: 1.25, bredde: 2 }); }); for (const i of v) { const [x, y, z] = fPos(i); k.konfetti(vp(x, y + 3, z + .6), 170); gnist(x, y + 2.6, z + .4, 90, ['#ffd24a', '#fff2c0', FARGER[i]], { fart: 8, opp: 6, liv: 1.7, glod: 2 }); } k.fest(1); k.rist(.5);
      if (v.length === 1) { const [x, y, z] = fPos(vinner), h = 3.05 + Math.ceil(best / 4) * .485 + (F.gull === vinner ? .9 : 0), d = Math.max(15.5, h / .53 / .536), my = y + .25 * d * .536; k.kamera([X0 + x * .72, my + d * .06, Z0 + z + d], [X0 + x * .84, my, Z0 + z], 30, 1.2); }
    },
    steg(dt, tid) {
      const ms = tidMs(), u = k.klem(ms / (TID * 1000)), rest = TID * 1000 - ms; gaver.count = baand.count = sleder.count = beslag.count = soner.count = snomenn.count = fonner.count = stjerner.count = kroner.count = 0; gull.visible = false;
      if (F?.apnet && !F.ute && tid - F.apnet > 3.8) { F.ute = 1; F.vidt(1.4); }
      // Uret går mot midnatt, og rister på seg for hvert av de ti siste slagene
      viser1.rotation.z = -u * 6.2832; viser0.rotation.z = -(11 + u) / 12 * 6.2832; const sek = Math.ceil(rest / 1000); if (fase === 'spor' && sek !== slagNr) { slagNr = sek; if (sek <= 10 && sek > 0) { nedtelling = 1; kamPuls = 1; } } nedtelling = Math.max(0, nedtelling - dt * 2.6); uret.scale.setScalar(1.12 * (1 + nedtelling * .13)); uret.rotation.z = Math.sin(tid * 46) * nedtelling * .035;

      if (fase === 'spor') {
        // Kameraet: litt nærmere mot slutten, og et hjerteslag for hvert sekund
        kamPuls = Math.max(0, kamPuls - dt * 3); if (ms > 950) oversikt(ms < 4000 ? 2.1 : 2.4, 1 - k.klem((ms - SLAG) / 9000) * .05 - kamPuls * .012);
        lys.mane = k.mot(lys.mane, ms > SLAG ? .62 : ms > HALV ? .82 : .95, dt, 1.2); lys.himmel = k.mot(lys.himmel, ms > SLAG ? .17 : .24, dt, 1.2); bakkeM.emissiveIntensity = k.mot(bakkeM.emissiveIntensity, ms > SLAG ? 1.2 : .95, dt, 1.2);
        for (const a of k.liste()) {
          const b = inn(a), sk = a.sk; if (!b.fikk) { a.skjul = false; sk.pos.set(X0 + b.x, 0, Z0 + b.z); sk.mal.copy(sk.pos); sk.vend = Math.atan2(-b.x, 4 - b.z); }
          else {
            const dx = X0 + b.x1 - sk.pos.x, dz = Z0 + b.z1 - sk.pos.z, d = Math.hypot(dx, dz), sno = b.f & 16, fonn = b.f & 2; sk.mal.set(X0 + b.x1, 0, Z0 + b.z1); sk.fart = Math.max(1.2, d * 9.5); if (d > 4.5) sk.pos.set(X0 + b.x1, 0, Z0 + b.z1); if (d > .15 && !fonn) sk.vend = Math.atan2(dx, dz); b.fart = k.mot(b.fart, d * 9.5, dt, 9);
            sk.modus = b.f & 1 ? 'skrem' : 'ro'; b.sno = k.mot(b.sno, sno ? 1 : 0, dt, sno ? 13 : 16); if (sno && !b.varSno) { snosprut(b.x, b.z, 16, { opp: 4 }); } b.varSno = sno; a.skjul = b.sno > .55;
            if (fonn) { const q = k.klem((tid - (b.fonnT || 0)) / .34), ut = Math.sin(tid * 17) * .16; sk.rot.rotation.z = Math.PI + ut; sk.rot.rotation.x = Math.cos(tid * 13) * .12; sk.pos.y = sk.mal.y = 1.75 * SKALA * .96 + Math.sin(q * Math.PI) * 2.2 * (1 - q) + (1 - q) * .4; b.fonn = k.mot(b.fonn, 1, dt, 14); b.i_fonn = 1; } else { if (b.i_fonn) { b.i_fonn = 0; sk.rot.rotation.x = sk.rot.rotation.z = 0; sk.pos.y = sk.mal.y = 0; sk.hoppOpp?.(6); snosprut(b.x, b.z, 30, { opp: 5 }); } sk.mal.y = 0; b.fonn = k.mot(b.fonn, 0, dt, 4); }
          }
          b.x = sk.pos.x - X0; b.z = sk.pos.z - Z0; const v = SKALA;
          if (b.stov > 0) { b.stov -= dt; if (Math.random() < dt * 40) snosprut(b.x, b.z, 2, { fart: 1.6, opp: 1.8, liv: .5 }); }
          // Spor i snøen
          if (b.fart > 1.2 && !(b.f & 2) && Math.hypot(b.x - b.sx, b.z - b.sz) > .62) { settSpor(b.x, b.z, Math.atan2(b.x - b.sx, b.z - b.sz), b.side, v); b.sx = b.x; b.sz = b.z; b.side = -b.side; }
          // Gavene på hodet svaier etter farten
          b.vx = k.mot(b.vx ?? b.x, b.x, dt, 22); b.vz = k.mot(b.vz ?? b.z, b.z, dt, 22); const hopp = Math.abs(Math.sin(sk.takt || 0)) * .28 * v, ant = Math.max(0, b.b.length - b.paa); if (!(b.f & 3)) for (let j = 0; j < ant; j++) { const g = parseInt(b.b[j], 36), l = 1 + j * .55; stegGave(g, b.x + (b.vx - b.x) * l * .55, (2.0 + j * .485) * v + hopp + (b.sno > .1 ? .32 * b.sno : 0), b.z + (b.vz - b.z) * l * .55, (b.vz - b.z) * .16 * l, sk.rot.rotation.y + j * .22, -(b.vx - b.x) * .16 * l, erGull(g) ? .92 : 1.06 * v); if (erGull(g)) gullPos.set(b.x, 2.4, b.z); }
          if (b.sno > .03) { O.position.set(b.x, 0, b.z); O.rotation.set(0, sk.rot.rotation.y * .35, Math.sin(tid * 2) * .015); const q = k.sprett ? k.sprett(k.klem(b.sno)) : b.sno; O.scale.set(1.08 * q * v, 1.02 * q * v, 1.08 * q * v); sett(snomenn); }
          if (b.fonn > .03) { O.position.set(b.fx ?? b.x, -.05, b.fz ?? b.z); O.rotation.set(0, b.nr, 0); O.scale.set(.78 * v, .86 * b.fonn * v, .78 * v); sett(fonner); }
          if (b.f & 1) for (let j = 0; j < 3; j++) { const q = tid * 6 + j * 2.094; O.position.set(b.x + Math.cos(q) * .55 * v, 2.25 * v + Math.sin(q * 2) * .06, b.z + Math.sin(q) * .4 * v); O.rotation.set(q, q, 0); O.scale.setScalar(v); sett(stjerner); }
          const s = b.lapp, hh = (n <= 8 ? .58 : n <= 14 ? .55 : n <= 24 ? .5 : .46); b.topp = b.f & 2 ? 2.5 * v : (b.sno > .3 ? 2.85 : 2.2) * v + ant * .485 * v; const skjult = lag.hj.some(([X, Z]) => Z > b.z + .2 && Z - b.z < 3 && Math.abs(X - b.x) < 2.1) || (hg > 0 && b.z < 0 && b.z > -3.8 && Math.abs(b.x) < 2.6); b.over = k.mot(b.over ?? 0, skjult ? 1 : 0, dt, 9); s.position.set(sk.pos.x, .16 + (b.topp + .22) * b.over, sk.pos.z + .82 * v * (1 - b.over)); s.scale.set(hh * s.userData.b / s.userData.h, hh, 1); s.visible = true; s.material.opacity = a.p.på ? 1 : .4;
        }
        let r = 0; for (const a of k.liste()) { const b = B.get(a.p.pid); if (!(b.f & 8) || r >= rop.length) continue; const s = rop[r++]; s.visible = true; s.position.set(a.sk.pos.x, b.topp + .6 + b.over * .6, a.sk.pos.z); s.scale.setScalar(1.1 + Math.sin(tid * 20) * .12); } while (r < rop.length) rop[r++].visible = false;

        // Løse gaver: de spretter og triller til ro. Gullgaven kommer fra himmelen og snurrer til noen tar den
        for (const q of los.values()) {
          const v = k.klem((tid - q.t0) / q.tid), au = erGull(q.g); if (q.a && v < 1) { const h = au ? 17 * (1 - v * v) : q.a.y * (1 - v) + Math.sin(v * Math.PI) * 1.9; stegGave(q.g, q.a.x + (q.x - q.a.x) * v, h, q.a.z + (q.z - q.a.z) * v, q.sp * (1 - v) * .5, q.r + v * 3, q.sp * (1 - v) * .4, au ? 1.35 : 1.06 * SKALA); if (au) { gullPos.set(q.x, h, q.z); if (Math.random() < dt * 60) gnist(q.x, h + 1, q.z, 2, ['#ffd24a', '#fff2c0'], { fart: 1.5, opp: 1, liv: .8, tyngde: 2, glod: 2 }); } continue; }
          if (q.a && !q.lagt) { q.lagt = 1; q.land = tid; if (au) { k.rist(.75); k.slag(1); snosprut(q.x, q.z, 90, { fart: 7, opp: 5, str: .34 }); gnist(q.x, 1, q.z, 110, ['#ffd24a', '#fff2c0', '#ffb020'], { fart: 8, opp: 6, liv: 1.6, glod: 2 }); } else snosprut(q.x, q.z, 4, { fart: 1.5, opp: 1.6, liv: .4 }); }
          const e = tid - (q.land || tid - 9), sp = e < .4 ? Math.abs(Math.sin(e * 13)) * .3 * (1 - e / .4) : 0; if (au) { const midt = hg > 0 && Math.hypot(q.x, q.z) < 1 ? 2.3 : hg === 0 && Math.hypot(q.x, q.z) < 1.2 ? .75 : .18; stegGave(q.g, q.x, midt + sp * 2 + .16 + Math.sin(tid * 3) * .12, q.z, 0, tid * 1.6, Math.sin(tid * 2) * .06, 1.3); gullPos.set(q.x, midt + .5, q.z); if (Math.random() < dt * 9) gnist(q.x + (Math.random() - .5), midt + 1 + Math.random() * .6, q.z + (Math.random() - .5), 1, ['#fff2c0', '#ffd24a'], { fart: .6, opp: 1, liv: 1, tyngde: .5, glod: 2.2, str: .16 }); } else stegGave(q.g, q.x, sp, q.z, 0, q.r, Math.sin(q.r * 9) * .05, 1.06 * SKALA);
        }
        // Haugen og sekken
        const vis = Math.ceil(hg / lag.h0 * Math.min(HAUG.length, lag.h0, VISES)); for (let i = 0; i < vis; i++) { const [x, y, z, r, s] = HAUG[i]; stegGave(0, x, y, z, 0, r, Math.sin(r * 5) * .07, s); } sekkY = k.mot(sekkY, hg > 0 ? .82 + .18 * hg / lag.h0 : .3, dt, 5); sekk.scale.set(1.12 * (1 + (1 - sekkY) * .32), 1.12 * sekkY, 1.12 * (1 + (1 - sekkY) * .26));
      }

      // Sledene med stabler. I fasiten står de på rad, og tårnene vokser i takt
      const tu = F ? k.klem((k.faseTid) / Math.max(.01, k.spenn())) : 0, naa = F ? (F.apnet || !k.spenn() ? 999 : tellPlan(tu)) : 0; let lederNaa = -1; const verdiN = i => sl[i].v + sl[i].g * GULLVERDI; if (!F && ms > 7000) { const v = sl.map((_, i) => verdiN(i)), mx = Math.max(...v); if (mx >= 4 && v.filter(x => x === mx).length === 1) lederNaa = v.indexOf(mx); else if (leder >= 0 && v[leder] === mx) lederNaa = leder; }
      for (let i = 0; i < m; i++) {
        const s = sl[i], [X, Z] = plass(i); s.hopp = Math.max(0, s.hopp - dt * 4.5); s.pop = Math.max(0, s.pop - dt * 3.6); const kl = Math.sin(s.hopp * 9) * s.hopp * .1, ta = tall[i]; let tekst, tx, ty, tz, th = n <= 8 ? 1.15 : n <= 14 ? 1.15 : 1.25;
        if (F) {
          const [x, y, z] = fPos(i), v = Math.min(F.v[i], Math.floor(naa)), harGull = F.gull === i, van = Math.max(0, harGull ? Math.min(v, F.v[i] - GULLVERDI) : v), gv = harGull && v > F.v[i] - GULLVERDI; if (v !== s.tv) { s.tv = v; s.pop = 1; }
          O.position.set(x - AVST * .2, y, z); O.rotation.set(0, -Math.PI / 2 + .12, 0); O.scale.set(1, 1, 1); sett(sleder, FG[i]); sett(beslag); for (let j = 0; j < van; j++) { const p = taarn(i, j), ny_ = j === van - 1 ? s.pop : 0; stegGave(i + 1, p.x, p.y + ny_ * .5, p.z, 0, Math.sin(j * 3.1 + i) * .13, 0, 1.03); } const ty0 = .5 + Math.ceil(van / 4) * .485; if (gv) stegGave(21 + i, x - AVST * .2, y + ty0 + s.pop * .3, z, 0, .3 + Math.sin(tid * .8) * .2, 0, 1.02);
          tekst = String(v); tx = x - AVST * .2; ty = y + ty0 + (gv ? 1.2 : 0) + .85; tz = z + .3; th = m > 7 ? 1.05 : 1.15; if (F.apnet && F.rekke.length && F.v[i] === F.v[F.rekke[0]]) th *= 1.25;
        } else {
          O.position.set(X, 0, Z); O.rotation.set(0, snu(i), Math.sin(tid * 30) * s.hopp * .03); O.scale.set(1 + kl, 1 - kl, 1 + kl); sett(sleder, FG[i]); sett(beslag); const ant = Math.max(0, s.v - (s.paa - (s.gpaa ? 1 : 0))), visn = Math.min(ant, STABEL.length); for (let j = 0; j < visn; j++) { const [x, y, z, r] = slot(i, j); stegGave(i + 1, x, y, z, 0, r, 0, 1.02); } const lagN = visn > 27 ? 5.4 : visn > 26 ? 5 : visn > 22 ? 4 : visn > 16 ? 3 : visn > 8 ? 2 : visn > 0 ? 1 : 0; if (s.g && !s.gpaa) { stegGave(21 + i, X, .52 + lagN * .47, Z, 0, tid * .9, 0, .95); gullPos.set(X, 1.4 + lagN * .47, Z); }
          O.position.set(X, .03, Z); O.rotation.set(0, 0, 0); O.scale.set(2.57, 1, 2.12); sett(soner, FG[i]); tekst = ms > SLAG && ms < TID * 1000 + 500 ? '?' : String(verdiN(i)); const over = 1.5 + lagN * .47 + (s.g ? 1.15 : 0); if (Z > -.6) { tx = X; ty = -.12; tz = Z + .84; th *= .84; } else { tx = X; ty = over; tz = Z - .1; } s.krone = Z > -.6 ? over : over + th + .42;
        }
        s.ty = k.mot(s.ty ?? ty, ty, dt, 8); if (tekst !== ta.userData.sist) { ta.userData.sist = tekst; tegnTall(ta, tekst, i); s.pop = Math.max(s.pop, .8); } const st = th * (1 + Math.sin(Math.min(1, s.pop) * Math.PI) * .32); ta.position.set(X0 + tx, s.ty + st * .5, Z0 + tz); ta.scale.set(st * 150 / 110, st, 1);
      }
      // Krona svever over sleden til den som leder, så alle vet hvem som bør ranes
      if (!F) { if (lederNaa !== leder) leder = lederNaa; const syn = leder >= 0 && ms < SLAG; if (syn) { const [X, Z] = plass(leder); kroneP.x = k.mot(kroneP.x, X, dt, 6); kroneP.y = k.mot(kroneP.y, sl[leder].krone, dt, 6); kroneP.z = k.mot(kroneP.z, Z, dt, 6); } kroneS = k.mot(kroneS, syn ? 1.05 : .001, dt, 8); if (kroneS > .02) settKrone(kroneP.x, kroneP.y, kroneP.z, kroneS); }
      else if (F.apnet) { const u = k.klem((tid - F.apnet) / .7), v = F.v[F.rekke[0]]; if (v) for (const i of F.rekke) if (F.v[i] === v) for (const p of F.eiere[i]) { const a = k.spillere.get(p); if (a) settKrone(a.sk.pos.x - X0, a.sk.pos.y + 2.32 * a.skala + a.sk.indre.position.y + (1 - u * u) * 6, a.sk.pos.z - Z0, 1.05); } }

      // Gaver i lufta
      for (let i = fly.length - 1; i >= 0; i--) { const q = fly[i], v = k.klem((tid - q.t0) / q.tid), p = q.til(), e = v * v * (3 - 2 * v); stegGave(q.g, q.a.x + (p.x - q.a.x) * e, q.a.y + (p.y - q.a.y) * e + Math.sin(v * Math.PI) * q.hoyde, q.a.z + (p.z - q.a.z) * e, v * 5, q.r + v * 4, 0, erGull(q.g) ? 1.05 : 1.04); if (v >= 1) { fly.splice(i, 1); q.ved?.(); } }
      if (fase === 'spor' && ms >= GULL) k.lyskaster(0, V3(X0 + gullPos.x, Math.max(0, Math.min(1.2, gullPos.y - 1)), Z0 + gullPos.z), { farge: '#ffcf5a', styrke: ms > SLAG ? 1.25 : 1, bredde: 1.75, fra: [X0 + gullPos.x * .4, 24, Z0 - 4] });

      // Vakta tasser, svinger lykta og hopper når hen ser noe
      for (const w of vakter) {
        if (w.x1 === undefined) { w.g.visible = w.vifte.visible = false; continue; } w.g.visible = true; const px = w.x, pz = w.z; w.x = k.mot(w.x, w.x1, dt, 10); w.z = k.mot(w.z, w.z1, dt, 10); let dv = ((w.v1 - w.v + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; w.v += dv * Math.min(1, dt * 11); const fart = Math.hypot(w.x - px, w.z - pz) / Math.max(.001, dt); if (fart > .3) { const r = Math.atan2(w.x - px, w.z - pz); let q = ((r - w.gang + Math.PI) % 6.2832 + 6.2832) % 6.2832 - Math.PI; w.gang += q * Math.min(1, dt * 7); } w.takt += dt * Math.min(12, fart * 4.2);
        w.alarm = Math.max(0, w.alarm - dt); w.hopp = Math.max(0, w.hopp - dt * 2.2); const st = Math.sin(w.takt); w.g.position.set(w.x, Math.abs(Math.sin(w.hopp * Math.PI)) * .7, w.z); w.over.rotation.set(0, w.v, st * .05); w.over.position.y = Math.abs(Math.cos(w.takt)) * .06; w.fotter.rotation.y = w.gang; w.f1.position.set(-.32, Math.max(0, st) * .2, st * .3); w.f2.position.set(.32, Math.max(0, -st) * .2, -st * .3); w.hode.rotation.set(w.alarm > 0 ? -.12 : .1 + Math.sin(tid * 1.7) * .03, w.fasit ? 0 : Math.sin(tid * .9) * .08, w.alarm > 0 ? Math.sin(tid * 26) * .12 : st * .03); w.arm.rotation.set(-.12 + Math.sin(w.takt * 2) * .04 - (w.alarm > 0 ? .25 : 0), 0, 0); w.lykt.rotation.set(.12 + Math.sin(tid * 2.6) * .1 - w.arm.rotation.x, 0, Math.sin(tid * 3.3 + st) * .13);
        const c = Math.cos(w.v), s = Math.sin(w.v), lx = w.x + c * .52 + s * 1.5, lz = w.z - s * .52 + c * 1.5; w.vifte.position.set(w.x, .05, w.z); w.vifte.rotation.y = w.v; const roed = w.alarm > 0, noen = fase === 'spor' && [...B.values()].some(b => b.f & 8); w.u.f.value.lerp(FT.set(roed ? '#ff2414' : noen ? '#ff7414' : '#ffc14d'), Math.min(1, dt * 14)); w.u.a.value = k.mot(w.u.a.value, F ? 0 : 1, dt, 6); uV.value[w.nr].set(w.x, w.z, w.v, w.u.a.value);
        w.l.position.set(lx, 1.62, lz); w.l.target.position.set(w.x + s * 6.4, .3, w.z + c * 6.4); w.l.color.copy(w.u.f.value).lerp(FT.set('#ffffff'), .12); w.l.intensity = k.mot(w.l.intensity, F ? 0 : 17, dt, 4); w.vifte.visible = !F;
        if (fart > .6 && !F) { w.sp = (w.sp || 0) + fart * dt; if (w.sp > .8) { w.sp = 0; w.side = -(w.side || 1); settSpor(w.x, w.z, w.gang, w.side * 1.7, 1.5); } }
      }
      if (F) for (const a of k.liste()) { const b = inn(a), s = b.lapp; const hh = per > 1 ? .5 : m > 7 ? .6 : .64; { const l = F.eiere[b.i], j = l.indexOf(a.p.pid), [fx, fy, fz] = fPos(b.i), en = l.length < 2, kol = l.length > 2 ? 2 : 1; s.position.set(X0 + fx + (en ? AVST * .02 : AVST * .13 + .64 + (kol > 1 ? (j % 2 - .5) * 1.9 : 0)), fy + .34 + (en ? 0 : (Math.ceil(l.length / kol) - 1 - Math.floor(j / kol)) * .5), Z0 + fz + 1.65); } s.scale.set(hh * s.userData.b / s.userData.h, hh, 1); s.visible = n <= 24 || (F.apnet && F.eiere[F.rekke[0]].includes(a.p.pid)); b.fart = 0; }
      ferdig(gaver, baand, sleder, beslag, soner, snomenn, fonner, stjerner, kroner, kapper, masker);
    },
    rydd() { gjemt.forEach(o => { o.visible = true; }); for (const a of k.spillere.values()) { delete a.sk.steg; a.sk.rot.rotation.x = a.sk.rot.rotation.z = 0; a.sk.mal.y = 0; a.visSkilt = true; } kart.dispose(); lyskart.dispose(); },
    lys,
  };
};
