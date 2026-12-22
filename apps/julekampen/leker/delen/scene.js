// Verkstedet: tingen kommer opp av en sjakt i gulvet mens den snurrer, stopper i den beste vinkelen (vinkler.js) og vokser mot kameraet, så delen havner midt i bildet.
import OMRADE from './omrade.js'; import VINKEL from './vinkler.js'; import { SKJULT } from './glb.js'; import { BANK, FARGE } from './bank.js';
const X0 = -60, Z0 = 300, STOPP = 1.6, NAER = 2.5, klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), glatt = (a, b, x) => { x = klem((x - a) / (b - a)); return x * x * (3 - 2 * x); }, ut3 = x => 1 - (1 - klem(x)) ** 3;
// Tynne deler blir tykkere når de lyser, så de synes fra sofaen
const TYNN = { vant: .035, eiker: .012, nerve: .02, visker: .02, sidelinje: .02, trinse: .012, pigg: .015, sprosse: .012 };
let speil; // fotostudioet som speiler seg i lakk og metall, laget én gang
function studio(T) {
  if (speil) return speil; const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 256; c.height = 128; const g = x.createLinearGradient(0, 0, 0, 128); [[0, '#8a93c8'], [.45, '#4a4a78'], [.52, '#6a4a44'], [1, '#2a1c20']].forEach(q => g.addColorStop(...q)); x.fillStyle = g; x.fillRect(0, 0, 256, 128);
  x.filter = 'blur(2px)'; for (const [a, b, w, h, f] of [[150, 16, 62, 22, '#ffffff'], [84, 34, 12, 40, '#cfe0ff'], [232, 30, 18, 44, '#ffe2b0'], [20, 20, 40, 14, '#fff3da'], [110, 8, 26, 12, '#ffffff']]) { x.fillStyle = f; x.fillRect(a, b, w, h); }
  speil = new T.CanvasTexture(c); speil.mapping = T.EquirectangularReflectionMapping; speil.colorSpace = T.SRGBColorSpace; return speil;
}
export default (k, S) => {
  const { T, V3, mat } = k, r = BANK[S.spor.lek.nr], { ting, del } = r, G = k.gruppe, V = VINKEL[ting], [gir, tipp0, ax, ay, az, R] = V[del], tipp = tipp0 - .1, FK = new T.Color(FARGE[ting]), n = k.liste().length;
  const lys = { himmel: .6, mane: 1.35, front: .95, varm: 150, varmFarge: '#ffcf96', varmPos: [X0 - 6, 9, Z0 + 7] }, sett = (o, x, y, z) => { o.position.set(X0 + x, y, Z0 + z); G.add(o); return o; };
  const sno = [...(G.parent?.children || [])].filter(o => o.isPoints && o.visible); let ryddet = false; // snøen hører ikke hjemme innendørs
  const kam = (inn = 0) => k.kamera([X0, 6.6 - inn * .2, Z0 + 21 - inn * .8], [X0, 3.55, Z0], 36, 2.2);

  // --- Rommet ---
  const vegg = new T.Mesh(new T.CylinderGeometry(19, 19, 26, 48, 1, true, Math.PI - 1.75, 3.5), new T.ShaderMaterial({ side: T.BackSide, fog: false, uniforms: { f: { value: FK }, t: k.vannTid }, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: k.ut(`varying vec3 p;uniform vec3 f;void main(){float a=atan(p.x,-p.z)*19.,b=a/1.7,q=fract(b),i=floor(b);float r=fract(sin(i*91.7)*437.5);vec3 tre=mix(vec3(.10,.055,.045),vec3(.15,.085,.06),r)*(.92+.08*sin(p.y*5.+r*40.+sin(p.y*1.3+r*9.)*2.));tre*=smoothstep(0.,.035,q)*smoothstep(1.,.965,q);float d=length(vec2(a*.8,(p.y+6.6)*1.05));float g=exp(-d*d*.017);vec3 c=tre*(.35+f*1.1)+f*(g*1.25+.05)*(.75+.25*(1.-smoothstep(.0,.05,abs(q-.5)-.44)));c+=vec3(1.,.9,.75)*g*g*.22;gl_FragColor=vec4(c,1.);}`) })); sett(vegg, 0, 12, 1);
  // Gulv med sjakt
  const form = new T.Shape(); form.absarc(0, 0, 30, 0, Math.PI * 2); const hull = new T.Path(); hull.absarc(0, 4.4, 5.9, 0, Math.PI * 2, true); form.holes.push(hull);
  const gulv = new T.Mesh(new T.ShapeGeometry(form, 48).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: '#6b4a3a', roughness: .5, side: T.FrontSide })); gulv.material.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 gp;').replace('#include <begin_vertex>', '#include <begin_vertex>\ngp=position.xz;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 gp;').replace('#include <color_fragment>', '#include <color_fragment>\nfloat gb=gp.x/1.3,gi=floor(gb),gq=fract(gb);diffuseColor.rgb*=(.72+.4*fract(sin(gi*12.9)*91.3))*smoothstep(0.,.04,gq)*(.93+.07*sin(gp.y*4.+gi*7.));'); }; gulv.receiveShadow = true; sett(gulv, 0, 0, 0);
  const sjakt = new T.Mesh(new T.CylinderGeometry(5.9, 5.9, 9, 48, 1, true), new T.ShaderMaterial({ side: T.BackSide, fog: false, uniforms: { f: { value: FK } }, vertexShader: 'varying float y;void main(){y=position.y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: k.ut('varying float y;uniform vec3 f;void main(){float u=(y+4.5)/9.;gl_FragColor=vec4(f*(.12+u*u*.9)+vec3(1.,.7,.3)*smoothstep(.93,1.,u)*.5,1.);}') })); sett(sjakt, 0, -4.5, -4.4);
  sett(new T.Mesh(new T.CircleGeometry(5.9, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: FK.clone().multiplyScalar(.14), fog: false })), 0, -8.9, -4.4);
  const gullring = new T.MeshStandardMaterial({ color: '#d99a2e', metalness: 1, roughness: .25, envMap: studio(T), emissive: '#7a4300', emissiveIntensity: .5 }), kant = new T.Mesh(new T.TorusGeometry(5.95, .17, 10, 72).rotateX(Math.PI / 2), gullring); kant.castShadow = true; sett(kant, 0, .08, -4.4);
  const paerer = new T.InstancedMesh(new T.SphereGeometry(.15, 10, 8), new T.MeshBasicMaterial({ color: '#ffffff' }), 48), O = new T.Object3D(), C = new T.Color(); for (let i = 0; i < 48; i++) { const a = i / 48 * Math.PI * 2; O.position.set(X0 + Math.cos(a) * 6.35, .12, Z0 - 4.4 + Math.sin(a) * 6.35); O.updateMatrix(); paerer.setMatrixAt(i, O.matrix); paerer.setColorAt(i, C.set('#ffc868')); } paerer.frustumCulled = false; G.add(paerer);
  // Verktøytavler og lyslenke
  const vgeo = k.deler.delen_verksted, vmat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .6, envMap: studio(T), envMapIntensity: .5 }), B = Math.min(11, 7 * k.aspekt * .92); for (const s of [-1, 1]) { const m = new T.Mesh(vgeo, vmat); m.castShadow = m.receiveShadow = true; m.scale.setScalar(1.25); m.rotation.y = -s * .55; sett(m, s * (B - .3), .5, -6.2); }
  const lenke = new T.InstancedMesh(new T.SphereGeometry(.17, 10, 8), new T.MeshBasicMaterial({ color: '#ffffff' }), 26), snor = []; for (let i = 0; i < 26; i++) { const u = i / 25 * 2 - 1, y = 9.7 + u * u * 1.5 + Math.cos(i * 1.05) * .18; O.position.set(X0 + u * 14, y, Z0 - 9); O.updateMatrix(); lenke.setMatrixAt(i, O.matrix); lenke.setColorAt(i, C.set(['#ffcf70', '#ff8a70', '#8fe0a0', '#8fc4ff'][i % 4]).multiplyScalar(1.5)); snor.push(V3(u * 14, y + .2, -9)); } lenke.frustumCulled = false; G.add(lenke); sett(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(snor), 60, .035, 5), new T.MeshBasicMaterial({ color: '#1a1020' })), 0, 0, 0);
  const kjegle = s => { const m = new T.Mesh(new T.CylinderGeometry(.4, 4.6, 15, 28, 1, true).translate(0, -7.5, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false, uniforms: { a: { value: .13 } }, vertexShader: 'varying vec2 u;varying float w;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);vec3 q=normalize(normalMatrix*normal);w=abs(dot(q,normalize(p.xyz)));gl_Position=projectionMatrix*p;}', fragmentShader: k.ut('varying vec2 u;varying float w;uniform float a;void main(){gl_FragColor=vec4(vec3(1.,.86,.62)*a*u.y*u.y*w*w,1.);}') })); sett(m, s * 9, 14, -5.5); m.rotation.z = -s * .5; return m; }, kjegler = k.kvalitet < 2 ? [kjegle(-1), kjegle(1)] : [];

  // --- Tingen ---
  const kilde = k.deler['delen_' + ting], U = { demp: { value: 0 } }, UM = { demp: { value: 0 }, glo: { value: 0 }, puls: { value: 0 }, tykk: { value: TYNN[del] || 0 } };
  const lagMat = (u, mal) => { const m = new T.MeshStandardMaterial({ vertexColors: true, envMap: studio(T), envMapIntensity: .75 }); m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float glo,tykk;').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=objectNormal*tykk*glo;'); Object.assign(s.uniforms, { glo: { value: 0 }, puls: { value: 0 }, tykk: { value: 0 } }, u); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float demp,glo,puls;')
    .replace('#include <roughnessmap_fragment>', 'float kd=vColor.a,ml=1.-step(.09,abs(kd-.6)),lk=1.-step(.09,abs(kd-.8)),gs=1.-step(.09,abs(kd-.4)),st=1.-step(.09,abs(kd-.2)),gd=1.-step(.09,kd);float roughnessFactor=.86-ml*.6-lk*.6-gs*.76-st*.38;vec3 gf=diffuseColor.rgb;diffuseColor.rgb=mix(gf,mix(vec3(dot(gf,vec3(.3,.59,.11))),gf,.28)*vec3(.40,.44,.60),demp);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.76,.22,.0),glo*.96);')
    .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=ml*(1.-glo*.6);').replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=gf*gd*1.4*(1.-demp*.6);float kf=pow(1.-saturate(dot(normal,normalize(vViewPosition))),2.2);totalEmissiveRadiance+=vec3(1.,.36,.0)*glo*(.10+.34*puls)+vec3(1.,.62,.12)*glo*kf*(.4+.7*puls);totalEmissiveRadiance+=gf*kf*.18*(1.-demp);')
    .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.indirectSpecular*=1.-max(demp*.65,glo*.75);reflectedLight.directSpecular*=1.-max(demp,glo)*.6;'); }; m.customProgramCacheKey = () => 'delen'; return m; };
  const rest = lagMat(U), gull = lagMat(UM), P = new T.Group(), indre = new T.Group(), biter = [], pos = kilde.attributes.position, idx = kilde.index.array, mid = V3(...V.midt); G.add(P); P.add(indre); indre.position.copy(mid).negate();
  for (const [d, [fra, ant]] of Object.entries(OMRADE[ting])) {
    if (d !== del && SKJULT.has(ting + '_' + d)) continue; const g = new T.BufferGeometry(); for (const [navn, a] of Object.entries(kilde.attributes)) g.setAttribute(navn, a); g.setIndex(new T.BufferAttribute(idx.slice(fra, fra + ant), 1));
    const m = new T.Mesh(g, d === del ? gull : rest), c = V3(0, 0, 0), q = V3(0, 0, 0); for (let i = fra; i < fra + ant; i += 7) c.add(q.fromBufferAttribute(pos, idx[i])); c.divideScalar(Math.ceil(ant / 7)); m.frustumCulled = false; m.castShadow = m.receiveShadow = true; indre.add(m); biter.push({ m, d, c, ut: c.clone().sub(mid).setLength(d === 'rest' ? 0 : .32) });
  }
  const maalet = biter.find(b => b.d === del), anker = V3(ax, ay, az).sub(mid), s0 = Math.min(5.9 / V.storst, 1.5), s1 = Math.max(s0 * 1.04, Math.min(s0 * 2, 1.75 / R), del === 'vant' ? s0 * 1.5 : 0), blanding = klem((s1 / s0 - 1) * 1.1, .15, .8);
  // Dreieskiva følger tingen
  const pr = Math.max(2.3, Math.min(4.3, V.storst * .52)), skive = new T.Mesh(new T.CylinderGeometry(pr, pr * 1.03, .28, 56), new T.MeshStandardMaterial({ color: '#4a3040', roughness: .35, metalness: .2, envMap: studio(T), envMapIntensity: .6 })), list = new T.Mesh(new T.TorusGeometry(pr * 1.02, .09, 8, 64).rotateX(Math.PI / 2), gullring); skive.position.y = V.bunn - mid.y - .15; list.position.y = V.bunn - mid.y - .04; skive.receiveShadow = true; P.add(skive, list);

  // --- Pil og ring ---
  const ps = new T.Shape(); [[0, 0], [.62, .78], [.26, .78], [.26, 1.75], [-.26, 1.75], [-.26, .78], [-.62, .78]].forEach(([x, y], i) => ps[i ? 'lineTo' : 'moveTo'](x, y)); ps.closePath();
  const eg = (b, d) => new T.ExtrudeGeometry(ps, { depth: d, bevelEnabled: true, bevelSize: b, bevelThickness: .08, bevelSegments: 4 }).translate(0, 0, -d / 2), pil = new T.Group(), pilR = new T.Mesh(eg(.07, .3), new T.MeshStandardMaterial({ color: '#c4001a', roughness: .3, emissive: '#e00018', emissiveIntensity: .3, envMap: studio(T), envMapIntensity: .5 })), pilH = new T.Mesh(eg(.17, .06), new T.MeshBasicMaterial({ color: '#fff6e0', toneMapped: false })); pilH.position.z = -.16; pil.add(pilR, pilH); pil.visible = false; G.add(pil);
  const rr = klem(R * s1 * .72, .55, 1.15), ring = new T.Mesh(new T.TorusGeometry(1, .075, 10, 56), new T.MeshBasicMaterial({ color: '#f5142f', toneMapped: false })), ringH = new T.Mesh(new T.TorusGeometry(1, .13, 10, 56), new T.MeshBasicMaterial({ color: '#fff6e0', toneMapped: false })), ringG = new T.Group(); ringH.position.z = -.12; ringG.add(ring, ringH); ringG.visible = false; G.add(ringG);

  let fasit = false, apnet = -1, dreid = 0, side = 1, navn, smalt = false, jubel = []; const A = V3(0, 0, 0), K = V3(0, 0, 0), D = V3(0, 0, 0), Q = new T.Quaternion(), E = new T.Euler(), kamPos = V3(X0, 6.6, Z0 + 21);
  const oppstill = () => { const l = k.liste(), stor = l.length > 14 ? .74 : l.length > 9 ? .88 : 1; l.forEach(a => { a.skala = stor; }); 
    const rader = Math.ceil(l.length / 12), per = Math.ceil(l.length / rader), dx = Math.min(1.8 * stor, Math.min(16.5, 9 * k.aspekt) / per); l.forEach((a, i) => { const rad = Math.floor(i / per), n = Math.min(per, l.length - rad * per); a.sk.mal.set(X0 + (i % per - (n - 1) / 2 + (rad % 2 ? .5 : 0) - (rader > 1 ? .25 : 0)) * dx, 0, Z0 + 4.3 + (rader > 1 ? .5 : 0) - rad * 1.5); a.sk.vend = 0; a.loft = rad * .55; }); };
  const apne = S => {
    if (apnet >= 0) return; apnet = 0; const rett = S.fasit.stemmer[S.fasit.rett] || []; jubel = rett; k.liste().forEach(a => { a.sk.modus = rett.includes(a.p.pid) ? 'jubel' : 'ro'; if (rett.includes(a.p.pid)) a.sk.hoppOpp(7); });
    navn = k.skilt([S.spor.lek.valg[S.fasit.rett]], true); navn.material.depthTest = false; navn.renderOrder = 20; G.add(navn); k.slag(.6); k.konfetti(V3(X0 - 6, 5, Z0 + 1), 110); k.konfetti(V3(X0 + 6, 5, Z0 + 1), 110); k.fest(1);
  };
  return {
    lys,
    spor(S, skifte) { kam(); oppstill(); k.modus('ro'); if (skifte !== false && k.faseTid < .3) { k.klippTil(); k.liste().forEach(a => a.sk.pos.copy(a.sk.mal)); } },
    fasit(S) { fasit = true; kam(1); oppstill(); if (k.avslort()) apne(S); },
    avslor(S) { apne(S); },
    steg(dt, tid) {
      if (!ryddet) for (const o of sno) o.visible = false;
      const t = fasit ? 99 : k.faseTid, inn = ut3(t / STOPP), z = glatt(STOPP + .05, NAER, t), v = apnet >= 0 ? (apnet += dt, ut3(apnet / .9)) : 0, dv = apnet >= 0 ? glatt(0, .7, apnet) : 0;
      if (!smalt && t > STOPP) { smalt = true; if (t < STOPP + .5) { k.rist(.3); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; k.sprut(V3(X0 + Math.cos(a) * 4, 2, Z0 + Math.sin(a) * 2), 4, { farger: ['#ffe2a0', '#ffffff'], fart: 3, opp: 2, liv: .6, str: .15, glod: 1.3 }); } } }
      // Inn: tre omdreininger som bremser. Deretter vogger tingen så vidt, så den lever
      const s = (s0 + (s1 - s0) * z) * (1 - .10 * v) * (.55 + .45 * inn), vogg = Math.sin(tid * .8) * .035 * z; dreid = -(1 - inn) * Math.PI * 5; P.rotation.set(tipp * (.4 + .6 * z), gir + dreid + vogg, 0, 'XYZ'); E.set(P.rotation.x, P.rotation.y, 0); Q.setFromEuler(E); P.scale.setScalar(s);
      A.copy(anker).applyQuaternion(Q).multiplyScalar(s); const fy = 5.05 - .2 * v; P.position.set(X0 - A.x * blanding * z, fy - A.y * blanding * z - (1 - inn) * 11 + Math.sin(tid * 1.3) * .05, Z0 - 1.6 - A.z * .55 * z);
      P.position.y += (klem(P.position.y + A.y, 3.3, 5.3) - P.position.y - A.y) * z;
      const M = V3(...P.position).add(A); // delen i verden
      U.demp.value = z * (1 - dv); UM.demp.value = 0; UM.glo.value = z * (1 - .1 * dv); UM.puls.value = .5 + .5 * Math.sin(tid * 5);
      // Fasit: delen løftes ut mot oss, resten går forsiktig fra hverandre
      D.set(0, .22, 1).normalize().applyQuaternion(Q.clone().invert()).multiplyScalar(1.15 / s * v); for (const b of biter) { if (b === maalet) { b.m.position.copy(D); const f = 1 + .12 * v + .03 * Math.sin(tid * 4) * v; b.m.scale.setScalar(f); b.m.position.addScaledVector(b.c, 1 - f); } else b.m.position.copy(b.ut).multiplyScalar(v / Math.max(.6, s)); }
      // Pil og ring ligger på siktelinja foran delen, så ingenting dekker dem
      const p = ut3((t - NAER) / .35), vis = p > 0 && apnet < .35; pil.visible = ringG.visible = vis; const foran = f => K.copy(kamPos).sub(M).normalize().multiplyScalar(f).add(M);
      if (vis) {
        const ff = 2.6 + R * s * .25; foran(ff); const mini = 1 - ff / kamPos.distanceTo(M), bort = apnet >= 0 ? 1 - apnet / .35 : 1; ringG.position.copy(K); ringG.lookAt(kamPos); ringG.scale.setScalar(rr * mini * bort * (1 + .07 * Math.sin(tid * 5)) * (1 + (1 - p) * 2));
        let dx = A.x * .8, dy = A.y; const l = Math.hypot(dx, dy); if (l < .25) { dx = .7; dy = .7; } if (M.y > 4.9) { dy = -.15; dx = Math.sign(dx || 1); } else if (M.y < 3.6 || dy < 0) dy = Math.abs(dx) * .35; if (Math.abs(dx) < .3) dx = .3 * Math.sign(dx || 1); side = Math.sign(dx); const vk = Math.atan2(dy, dx), hopp = rr + .12 + Math.abs(Math.sin(tid * 3.6)) * .38 + (1 - p) * 7; pil.position.set(K.x + Math.cos(vk) * hopp * mini, K.y + Math.sin(vk) * hopp * mini, K.z + .1); pil.rotation.set(0, Math.sin(tid * 1.8) * .35, 0); pil.rotation.z = vk - Math.PI / 2; pil.scale.setScalar(1.4 * mini * bort);
      }
      if (navn) { const u = k.sprett ? k.sprett(klem((apnet - .25) / .5)) : ut3((apnet - .25) / .5), h = 1.5, w = navn.userData.w / navn.userData.h * h, ma = 6.2 * k.aspekt - w / 2; navn.scale.set(w * Math.max(.001, u), h * Math.max(.001, u), 1); let x = M.x - X0 + side * (Math.min(R * s, 3) + w / 2 + .5); if (Math.abs(x) > ma) x = side * ma; navn.position.set(X0 + x, M.y + .1, M.z + 1.5); }
      for (let i = 0; i < 48; i++) { const u = fasit && apnet >= 0 ? (i + Math.floor(tid * 9)) % 2 : ((i / 48 * 3 - tid * .6) % 1 + 1) % 1; paerer.setColorAt(i, C.set('#ffb648').multiplyScalar(.45 + u * 1.25)); } paerer.instanceColor.needsUpdate = true; kjegler.forEach((m, i) => { m.rotation.z = (i ? -1 : 1) * (.5 + Math.sin(tid * .5 + i) * .05); m.material.uniforms.a.value = .1 + .05 * dv; });
      lys.varm = 150 + 60 * dv;
    },
    rydd() { ryddet = true; for (const o of sno) o.visible = true; },
  };
};
