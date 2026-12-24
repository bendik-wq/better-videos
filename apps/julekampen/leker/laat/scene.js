// Konsertsalen: en kjempestor spilledåse der piggene på valsen ER melodien, og et orkester som bare lyser når de spiller.
import { Skikkelse } from '../../scene/figurer.js';
import { LAATER } from './laater.js';
import { arr } from './arrangement.js';
import { Folger, BAND, FARGER, tonefarge, stilFest, tittelLinjer } from './folger.js';
const TENNER = 26, VL = 11.4, VR = 1.04, KY = 1.96, KZ = .7, OMEGA = .92, PY = 2.3, TR = -1.18; // vals: lengde, radius, høyde, dybde, fart og vinkelen der piggen treffer tannen
export default (k, S) => {
  const { T, V3, mat, deler, del, smelt } = k, G = k.gruppe, O = new T.Object3D(), fa = new T.Color(), rot = G.parent, skjult = [], HV = new T.Color('#ffffff'), PL = new T.Color(2.6, 2.1, 1.2); let F = null, nr = '', Ts = 0, fest = false, tittel = null, pott = 1000, styrke = .5, storSlag = 0, sist = 0;
  // Vi er innendørs: landsbyen, isen og snøværet skjules så lenge konserten varer. Konfettien (punkter uten egen tid) blir
  for (const o of rot.children) if (o !== G && o.visible && (o.isMesh || o.isPoints && o.material.uniforms?.t || o.isGroup && Math.abs(o.position.z + 27) < .6)) { o.visible = false; skjult.push(o); }
  const ny = (g, sk = true) => { const m = new T.Mesh(g, mat); m.castShadow = sk; m.receiveShadow = true; G.add(m); return m; };
  const inst = (g, n, material = mat) => { const m = new T.InstancedMesh(g, material, n); m.frustumCulled = false; m.castShadow = false; for (let i = 0; i < n; i++) { m.setMatrixAt(i, O.matrix.makeScale(0, 0, 0)); m.setColorAt(i, fa.set('#ffffff')); } G.add(m); return m; };
  const legg = (m, i, x, y, z, sx, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => { O.position.set(x, y, z); O.rotation.set(rx, ry, rz); O.scale.set(sx, sy, sz); O.updateMatrix(); m.setMatrixAt(i, O.matrix); };

  // --- Salen: gulv, teppe, kapper og podium ---
  const foldet = (b, h, nx, ny_, bolger, dyp, topp, bunn, kant = 0) => { const g = new T.PlaneGeometry(b, h, nx, ny_).toNonIndexed(), p = g.attributes.position, c = new Float32Array(p.count * 4), A = new T.Color(topp), B = new T.Color(bunn), C = new T.Color(); for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) / h + .5, f = Math.sin(x * bolger) + .35 * Math.sin(x * bolger * 2.3 + 1); p.setZ(i, f * dyp); C.copy(B).lerp(A, y).multiplyScalar(.62 + .3 * f); if (kant && y < .02) p.setY(i, p.getY(i) - Math.abs(Math.sin(x * kant)) * .7); c.set([Math.max(0, C.r), Math.max(0, C.g), Math.max(0, C.b), 1], i * 4); } g.deleteAttribute('uv'); g.setAttribute('color', new T.BufferAttribute(c, 4)); g.computeVertexNormals(); return g; };
  const bak = ny(foldet(54, 26, 260, 1, 1.7, .5, '#4a0a22', '#b3152f'), false); bak.position.set(0, 12.2, -8.6);
  for (const s of [-1, 1]) { const v = ny(foldet(9, 24, 60, 1, 2.3, .4, '#7a0f28', '#e0203c'), false); v.position.set(s * 17.2, 11.5, -4.4); v.rotation.y = -s * .5; }
  const kappe = ny(foldet(44, 3.1, 220, 6, 2.1, .3, '#8a1028', '#ef2a48', .72), false); kappe.position.set(0, 12.3, -5.2);
  const planker = []; for (let i = 0; i < 24; i++) planker.push(del(new T.BoxGeometry(2.0, .06, 34), i % 2 ? '#a3622f' : '#8d5226', [-23 + i * 2, .0, 6])); ny(smelt(planker), false);
  const R = k.kvalitet > 1 ? 24 : 48, pod = [[0, 0], [12.6, 0], [12.6, PY - .16], [12.5, PY], [0, PY]].map(p => new T.Vector2(...p));
  ny(smelt([del(new T.LatheGeometry(pod, R * 2), '#7a2b57', [0, 0, -4.6], [1, 1, .27]), del(new T.TorusGeometry(12.62, .1, 8, R * 2), '#ffc63a', [0, PY - .05, -4.6], [1, .27, 1], [Math.PI / 2, 0, 0], 1.15), del(new T.LatheGeometry([[0, 0], [2.7, 0], [2.7, .7], [2.6, .8], [0, .8]].map(p => new T.Vector2(...p)), R), '#5a1d4a', [0, PY, -5.2], [1, 1, .62]), del(new T.TorusGeometry(2.71, .08, 8, R), '#ffc63a', [0, PY + .75, -5.2], [1, .62, 1], [Math.PI / 2, 0, 0], 1.15)]));
  // Lyspærer langs podiet
  const PN = 34, paerer = inst(new T.SphereGeometry(.13, 12, 8), PN, new T.MeshBasicMaterial({ color: '#ffffff' })); const px = i => (i / (PN - 1) - .5) * 24.4; for (let i = 0; i < PN; i++) legg(paerer, i, px(i), PY - .42, -4.6 + Math.sqrt(Math.max(0, 1 - (px(i) / 12.62) ** 2)) * 3.42, 1);

  // --- Orgelpipene ---
  const ON = 27, pipe = inst(deler.laat_pipe, ON), pH = i => { const u = Math.abs(i / (ON - 1) - .5) * 2; return 3.1 + 2.7 * (1 - u) ** .8 + (i % 2 ? .35 : 0); }; for (let i = 0; i < ON; i++) legg(pipe, i, (i - (ON - 1) / 2) * .86, PY - .1, -7.3 + (i % 2) * .22, 1.05, pH(i), 1.05); const pLys = new Float32Array(ON); let senk = 0;

  // --- Spilledåsen ---
  const kasse = ny(deler.laat_kasse); kasse.position.set(0, 0, KZ); const sveiv = ny(deler.laat_sveiv); sveiv.position.set(6.8, KY, KZ);
  const vg = [del(new T.CylinderGeometry(VR, VR, VL, 56, 1).rotateZ(Math.PI / 2), '#b8701c', [0, 0, 0])]; for (let i = 0; i <= TENNER; i++) vg.push(del(new T.TorusGeometry(VR, .014, 5, 48).rotateY(Math.PI / 2), i % 13 ? '#8a4d10' : '#ffd98a', [(i / TENNER - .5) * VL, 0, 0], i % 13 ? 1 : 1.02)); for (let i = 0; i < 12; i++) vg.push(del(new T.BoxGeometry(VL, .02, .03), '#96560f', [0, Math.cos(i / 12 * Math.PI * 2) * VR, Math.sin(i / 12 * Math.PI * 2) * VR], 1, [i / 12 * Math.PI * 2, 0, 0]));
  const vals = ny(smelt(vg)); vals.position.set(0, KY, KZ);
  const tx = i => ((i + .5) / TENNER - .5) * VL, tann = inst(deler.laat_tann, TENNER), tS = new Float32Array(TENNER), tF = Array(TENNER).fill('#ffffff');
  const PIG = 90, pigg = inst(new T.SphereGeometry(.22, 14, 10), PIG, new T.MeshStandardMaterial({ color: '#ffffff', roughness: .45 })), tannAv = n => Math.max(0, Math.min(TENNER - 1, Math.round((n - F.lav) / Math.max(1, F.hoy - F.lav) * (TENNER - 3)) + 1));

  // --- Notene som spretter opp ---
  const NN = 26, noteMat = new T.MeshStandardMaterial({ color: '#ffffff', roughness: .4 }), noter = [inst(deler.laat_note1, NN, noteMat), inst(deler.laat_note2, NN, noteMat)], flyr = [0, 1].map(() => Array.from({ length: NN }, () => ({ a: 9 }))); let neste = 0;
  const sprett = (x, f, st = 1) => { const q = neste++, j = q % 2, i = (q >> 1) % NN; flyr[j][i] = { a: 0, x, vx: x * .05 + (Math.sin(q * 2.4)) * .5, f: q * 1.7, st, d: 2.1 }; noter[j].setColorAt(i, fa.set(f).multiplyScalar(.75)); noter[j].instanceColor.needsUpdate = true; };

  // --- Lysene som brenner ned med potten ---
  const lysX = Math.min(11.4, k.halvB(0) - 1.5), voksG = del(new T.CylinderGeometry(.44, .5, 1, 24).translate(0, .5, 0), '#fff0d2', [0, 0, 0], 1, [0, 0, 0], 1.12), voks = [], flammer = []; const flMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, side: T.DoubleSide, uniforms: { t: k.vannTid }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: k.ut('varying vec2 u;uniform float t;void main(){vec2 p=(u-vec2(.5,.36))*vec2(2.,1.6);p.x+=sin(t*9.+u.y*7.)*.05*u.y;float d=length(p*vec2(3.2-1.4*min(1.,1.-u.y),1.9));float f=smoothstep(1.,.15,d);float h=max(0.,exp(-dot(p,p)*7.)-.03)*.3*smoothstep(.5,.3,length(u-.5));gl_FragColor=vec4(mix(vec3(1.,.42,.08),vec3(1.,.95,.62),smoothstep(.1,.8,f))*f*2.2+vec3(1.,.55,.2)*h,1.);}') });
  for (const s of [-1, 1]) { const b = ny(deler.laat_stake), v = ny(voksG), f = new T.Mesh(new T.PlaneGeometry(3, 3), flMat); b.scale.setScalar(1.35); b.position.set(s * lysX, 0, .2); v.position.set(s * lysX, 1.56, .2); f.position.set(s * lysX, 5, .4); f.renderOrder = 6; G.add(f); voks.push(v); flammer.push(f); }

  // --- Orkesteret, hver med sin egen lyskjegle ---
  const kj = new T.CylinderGeometry(.35, 1.75, 11, 32, 1, true).translate(0, 5.5, 0), kMat = f => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.BackSide, blending: T.AdditiveBlending, fog: false, uniforms: { a: { value: 0 }, c: { value: new T.Color(f) } }, vertexShader: 'varying vec2 u;varying vec3 q,v;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);q=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: k.ut('varying vec2 u;varying vec3 q,v;uniform float a;uniform vec3 c;void main(){float f=pow(abs(dot(q,v)),1.8);gl_FragColor=vec4(c*a*f*(.02+.36*pow(u.y,1.5)),1.);}') });
  const rock = S.spor.lek.st === 'rock', LF = ['#ffe08a', '#ff8fb0', '#9bd0ff', '#ffb46b', '#a8f0c0', '#ffd23f', '#d0a8ff'];
  const band = BAND.map((b, i) => {
    const sk = new Skikkelse(b.id === 'fiolin' && rock ? 8 : b.fig), x = (i - 3) * 3.05, bakerst = b.id === 'tromme', z = -3.5 + (bakerst ? -2.0 : 0) + Math.abs(i - 3) * .16, y = PY + (bakerst ? .8 : 0); sk.pos.set(x, y, z); sk.mal.copy(sk.pos); sk.vend = -(i - 3) * .09; sk.fase = i * 1.3; sk.rot.scale.setScalar(1.5); G.add(sk.rot);
    const fest_ = (g, til, p, r = [0, 0, 0], s = 1) => { const m = new T.Mesh(deler[g], mat); m.castShadow = true; m.position.set(...p); m.rotation.set(...r); m.scale.setScalar(s); til.add(m); return m; }, o = { b, sk, v: 0, x, y, z, hender: 0 };
    if (b.id === 'piano') { o.ting = fest_('laat_piano', sk.rot, [0, 0, .95], [0, 0, 0], .86); }
    if (b.id === 'tromme') { o.ting = fest_('laat_tromme', sk.rot, [0, -.08, 1.0], [0, 0, 0], .72); for (const a of [sk.av, sk.ah]) fest_('laat_stikke', a, [0, -.42, .05], [1.5, 0, 0], .95); }
    if (b.id === 'klokke') { o.ting = fest_('laat_klokke', sk.rot, [0, -.02, .95], [0, 0, 0], .84); for (const a of [sk.av, sk.ah]) fest_('laat_klubbe', a, [0, -.42, .05], [1.5, 0, 0], .8); }
    if (b.id === 'fiolin') { o.ting = fest_(rock ? 'laat_gitar' : 'laat_fiolin', sk.rot, rock ? [.05, .5, .56] : [-.42, .74, .55], rock ? [-.1, 0, -1.05] : [-.25, .1, .85], rock ? .82 : .95); if (!rock) o.bue = fest_('laat_bue', sk.rot, [-.35, .84, .78], [0, 0, -.5], .85); }
    if (b.id === 'trompet') { o.ting = fest_('laat_trompet', sk.hode, [0, .3, .52], [-.12, 0, 0], .95); }
    if (b.id === 'bass') { o.ting = fest_('laat_bass', sk.rot, [-.62, -.02, .62], [-.08, .15, .1], .92); }
    if (b.id === 'bjeller') { o.ting = fest_('laat_bjeller', sk.rot, [.78, .95, .4], [.5, 0, -.35], 1); o.to = fest_('laat_bjeller', sk.rot, [-.78, .95, .4], [.5, 0, .35], 1); }
    o.kjegle = new T.Mesh(kj, kMat(LF[i])); o.kjegle.position.set(x, y - .1, z + .3); o.kjegle.renderOrder = 5; G.add(o.kjegle); return o;
  });
  const LYS = { himmel: .5, mane: .75, front: .8, varm: 330, varmFarge: '#ffbe72', varmPos: [0, 10, 10] };

  // --- Låta ---
  function velg(l, stil, T0) { const n = l + stil; if (n === nr) return; nr = n; F = new Folger(arr(LAATER[l], stil)); Ts = T0; for (let i = 0; i < TENNER; i++) tann.setColorAt(i, fa.set('#ffffff')); F.mel.forEach(q => { q.k = tannAv(q.n); q.f = tonefarge(q.n, F); }); }
  const oppstilling = z => { const L = k.liste(), r = Math.ceil(L.length / 11); L.forEach(a => { a.skala = L.length > 22 ? .9 : 1; }); k.rekker(L, { z: z + (r - 1) * 1.05, dz: -1.2, bredde: 18, dx: 1.9 }); L.forEach(a => { a.sk.vend = fest ? 0 : Math.PI; }); };
  function skriv(t) { // tittelen i store bokstaver over orkesteret. ü, ö og apostrof bygges av det skriften har
    const g = new T.Group(), L = tittelLinjer(t, 18), rad = L.map(x => { const ren = x.replace(/ü/g, 'u').replace(/ö/g, 'o').replace(/é/g, 'e').replace(/’/g, ','), s = k.skrift(ren); let j = 0; [...x].forEach((b, i) => { if (b === ' ') return; const m = s.userData.b[j++]; if (!m) return; if (b === '’') m.userData.apo = 1; if ('üö'.includes(b)) { m.geometry.computeBoundingBox(); const q = m.geometry.boundingBox; for (const d of [-1, 1]) { const p = new T.Mesh(prikk, mat); p.position.set((q.min.x + q.max.x) / 2 + d * .16, .8, (q.min.z + q.max.z) / 2); m.add(p); } } }); return s; }), b = k.halvB(-1) * 1.5, h = L.length > 1 ? 1.22 : 1.75;
    const sk = Math.min(h, ...rad.map(s => b / s.userData.w)); rad.forEach((s, r) => { s.scale.setScalar(sk); s.position.set(0, (L.length - 1 - r) * sk * 1.08, 0); g.add(s); }); g.position.set(0, L.length > 1 ? 6.6 : 7, -1); g.rader = rad; G.add(g); return g;
  }
  const prikk = del(new T.SphereGeometry(.12, 12, 8), '#ffc63a');

  return {
    lys: LYS,
    spor(S) { fest = false; k.kamera([0, 6.4, 20.6], [0, 3.55, 0], 38, 2.6); k.klippTil(); oppstilling(4.9); k.modus('ro'); },
    ramme(m, S) { if (fest || m.l == null) return; velg(m.l, S.spor.lek.st, m.t / 1000); const d = m.t / 1000 - Ts; if (Math.abs(d) > .4) Ts = m.t / 1000; pott = m.pott; for (const h of m.h || []) if (h.t === 'svar') { const a = k.spillere.get(h.p); if (a) { a.sk.modus = 'svart'; a.sk.hoppOpp(4.5); } } },
    steg(dt, tid) {
      const lyd = globalThis.jkLaat?.(), pause = k.S?.pause; if (!pause) Ts += dt; if (lyd && Math.abs(lyd.T - Ts) < .4) Ts += (lyd.T - Ts) * Math.min(1, dt * 6);
      const slag = F ? F.til(Ts) : [], V = {}; for (const h of slag) { V[h.i] = Math.max(V[h.i] || 0, h.v); if (h.m) { const t = tannAv(h.n), f = tonefarge(h.n, F); tS[t] = 1; tF[t] = f; if (Ts - sist > .07) { sist = Ts; sprett(tx(t), f, fest ? 1.25 : 1); } } if (h.i === 'orgel') pLys[Math.min(ON - 1, Math.max(0, Math.round((h.n - 48) / 34 * (ON - 1))))] = 1.4; if (h.i === 'cymbal') storSlag = 1; }
      const spiller = slag.length ? 1 : 0; styrke = k.mot(styrke, F && Ts < .4 ? .35 : Math.min(1.15, .45 + band.filter(o => o.v > .05).length * .13), dt, 2.2); LYS.front = (.5 + .62 * styrke) * (k.kvalitet ? 1 : .75); LYS.himmel = .34 + .26 * styrke; LYS.varm = (170 + 200 * styrke) * (tittel ? .26 : fest ? .75 : 1) * (k.kvalitet ? 1 : .7); LYS.mane = .5 + .35 * styrke;
      // Valsen, piggene og tennene
      vals.rotation.x = Ts * OMEGA; sveiv.rotation.x = Ts * OMEGA * 2; let p = 0;
      if (F) for (const q of F.mel) { const d = q.t - Ts; if (d < -.9 || d > 4.6 || p >= PIG) continue; const v = TR + d * OMEGA + Math.PI / 2, na = Math.max(0, 1 - Math.abs(d) * 5), s = Math.min(1, (d + .9) * 3, (4.6 - d) * 2) * (1 + na * .7); legg(pigg, p, tx(q.k), KY + Math.sin(v) * (VR + .06), KZ + Math.cos(v) * (VR + .06), s); pigg.setColorAt(p, fa.set(q.f).multiplyScalar(.6 + na * 1.6)); p++; }
      for (; p < PIG; p++) legg(pigg, p, 0, -5, 0, 0); pigg.instanceMatrix.needsUpdate = pigg.instanceColor.needsUpdate = true;
      for (let i = 0; i < TENNER; i++) { tS[i] = Math.max(0, tS[i] - dt * 2.6); const s = tS[i], u = 1 - Math.abs(i / (TENNER - 1) - .5); O.position.set(tx(i), 1.04, KZ + 1.62); O.rotation.set(-Math.PI / 2 + .32 + Math.sin(tid * 60) * .07 * s + s * .12, 0, 0); O.scale.set(1.12, .62 + .16 * u, 1); O.updateMatrix(); tann.setMatrixAt(i, O.matrix); tann.setColorAt(i, s > .01 ? fa.set(tF[i]).multiplyScalar(1 + s * 1.8).lerp(HV, 1 - s) : HV); } tann.instanceMatrix.needsUpdate = tann.instanceColor.needsUpdate = true;
      const sm = k.mot(senk, fest ? 1 : 0, dt, 2.5), rorer = Math.abs(sm - senk) > .001; senk = sm; for (let i = 0; i < ON; i++) if (pLys[i] > 0 || rorer) { pLys[i] = Math.max(0, pLys[i] - dt * 2); pipe.setColorAt(i, fa.setRGB(1, 1, 1).lerp(PL, pLys[i])); legg(pipe, i, (i - (ON - 1) / 2) * .86, PY - .1, -7.3 + (i % 2) * .22, 1.05 + pLys[i] * .08, pH(i) * (1 - senk * .5) * (1 + pLys[i] * .05), 1.05 + pLys[i] * .08); pipe.instanceMatrix.needsUpdate = pipe.instanceColor.needsUpdate = true; }
      // Notene stiger og vugger
      flyr.forEach((L, j) => { L.forEach((q, i) => { if (q.a > q.d) return; q.a += dt; const u = q.a / q.d, s = q.a > q.d ? 0 : .62 * q.st * Math.min(1, q.a * 7) * Math.min(1, (1 - u) * 3); legg(noter[j], i, q.x + q.vx * q.a + Math.sin(q.a * 3 + q.f) * .25, 2.7 + 6.2 * (1 - (1 - u) ** 1.7), KZ + 1.3 - u * 1.2, s, s, s, 0, Math.sin(q.a * 2 + q.f) * .5, Math.sin(q.a * 4 + q.f) * .2); }); noter[j].instanceMatrix.needsUpdate = true; });
      // Orkesteret
      band.forEach((o, i) => {
        const t = Math.max(0, ...o.b.i.map(q => V[q] || 0), o.b.id === 'fiolin' && rock ? V.gitar || 0 : 0); if (t > .05) { o.v = 1; o.slo = 1; o.hender ^= 1; } o.v = Math.max(0, o.v - dt * 1.1); o.slo = Math.max(0, (o.slo || 0) - dt * 6); o.lys = k.mot(o.lys || 0, o.v > 0 ? .75 + .55 * o.v : 0, dt, 12); o.kjegle.material.uniforms.a.value = o.lys * (tittel ? .35 : 1); o.kjegle.visible = o.lys > .02;
        const { sk } = o, pa = o.v > 0; sk.modus = 'ro'; sk.steg(tid, dt); sk.indre.position.y += pa ? o.slo * .1 : 0; sk.hode.rotation.x = pa ? .12 + o.slo * .16 : sk.hode.rotation.x; const L = sk.av.rotation, H = sk.ah.rotation, sl = o.slo, h = o.hender, b = o.b.id, w = Math.sin(Ts * 7) * (pa ? 1 : 0);
        if (b === 'piano') { L.set(-1.25 - (h ? sl : 0) * .4, 0, -.15); H.set(-1.25 - (h ? 0 : sl) * .4, 0, .15); }
        if (b === 'tromme' || b === 'klokke') { L.set(-1.0 - (h ? sl : .15) * .75, 0, -.12); H.set(-1.0 - (h ? .15 : sl) * .75, 0, .12); }
        if (b === 'fiolin') { L.set(-1.3, 0, -.5); H.set(-1.2 + w * .2, 0, -.35 + w * .25); if (o.bue) { o.bue.position.x = -.3 + w * .26; o.bue.position.y = .86 + w * .13; } else o.ting.rotation.z = -1.05 + sl * .12; sk.indre.rotation.z = w * .05; }
        if (b === 'trompet') { L.set(-1.75, 0, .35); H.set(-1.75, 0, -.35); sk.hode.rotation.set(pa ? -.12 - sl * .14 : .08, 0, 0); o.ting.scale.setScalar(.95 + sl * .12); }
        if (b === 'bass') { L.set(-1.3, 0, -.6); H.set(-1.0 - sl * .4, 0, -.5); o.ting.rotation.z = .1 + w * .05; sk.indre.rotation.z = w * .06; }
        if (b === 'bjeller') { const r = sl * Math.sin(tid * 38) * .3; L.set(-1.1, 0, -.55); H.set(-1.1, 0, .55); o.ting.rotation.z = -.35 + r; o.to.rotation.z = .35 - r; o.ting.position.y = o.to.position.y = .95 + sl * .16; }
        if (fest && Ts > 1.2) sk.rot.rotation.y = -(i - 3) * .09 + Math.sin(Ts * 3.5 + i) * .22;
      });
      for (let i = 0; i < PN; i++) paerer.setColorAt(i, fa.set(FARGER[(i + Math.floor(Ts * 2.5)) % 9]).multiplyScalar(.7 + 1.3 * styrke * ((i + Math.floor(Ts * 5)) % 2 && !k.rolig ? .5 : 1))); paerer.instanceColor.needsUpdate = true;
      const hv = fest ? 1.2 : .7 + 3.9 * (pott - 400) / 600; voks.forEach((v, i) => { v.scale.y = k.mot(v.scale.y, hv, dt, 4); flammer[i].position.y = 1.56 + v.scale.y + .62; flammer[i].visible = !fest || Ts < 1.2; });
      storSlag = Math.max(0, storSlag - dt * 3); if (spiller && storSlag > .9 && fest) k.slag?.(.12);
      if (tittel) { const u = Ts; tittel.rader.forEach((s, r) => { k.stegSkrift(s); s.userData.b.forEach((m, j) => { if (m.userData.apo) m.position.y = .62; else if (!k.rolig) m.rotation.z = Math.sin(u * 5 + j * .7 + r) * .045; }); }); }
      if (fest && Ts > 1.2 && slag.some(h => h.i === 'tromme') && !k.rolig) { const L = k.liste(), n = L.length; for (let j = 0; j < Math.min(3, n); j++) L[(neste * 5 + j * 3) % n].sk.hoppOpp(3.6); }
    },
    fasit(S) { fest = true; velg(S.fasit.l, stilFest(S.fasit.st), Math.max(0, (S.varighet - S.igjen) / 1000)); k.kamera([0, 6.3, 21.5], [0, 4.45, 0], 41, 1.6); oppstilling(4.2); },
    avslor(S) { if (tittel) return; tittel = skriv(S.spor.lek.valg[S.fasit.rett]); k.liste().forEach(a => { a.sk.modus = a.p.pluss > 0 ? 'jubel' : 'dans'; }); k.fest(1); k.lysshow(0); k.lyskaster(0, V3(-7.4, 2.6, -2.5), { farge: '#ff9ad0', styrke: .7, fra: [-12.5, 12, 3] }); k.lyskaster(1, V3(7.4, 2.6, -2.5), { farge: '#8ad0ff', styrke: .7, fra: [12.5, 12, 3] }); /* tittelen skal være lett å lese, så lyset går utenom */ k.konfetti(V3(-7, 7, 0), 90); k.konfetti(V3(7, 7, 0), 90); },
    rydd() { for (const o of skjult) o.visible = true; },
  };
};
