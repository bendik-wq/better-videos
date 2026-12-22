// En isbane ut av det store juletreet. Kulene triller mot fire messingbjeller, og alt følger klokka til låta.
import { lagNoter, lagForm, SLAG, START, TAKT, DEL, SLUTT, FARGE, LYS } from './felles.js';
import { form } from '/delt.js';
const ZL = 4.3, ZS = -22.6, ZE = 8.1, REISE = 2500, V = (ZL - ZS) / REISE, R = .8, BZ = 9.3;
const hoy = z => 1.25 + 5.2 * (Math.max(0, -z - 1) / 21.5) ** 1.5, bred = z => 4.9 - 2.4 * Math.max(0, Math.min(1, (6.5 - z) / 29)), sporX = (l, z) => (l - 1.5) * bred(z) / 2; // lik modell.py
export default (k, S) => {
  const { T, V3, mat, deler, klem } = k, noter = lagNoter(S.spor.lek.speil), O = new T.Object3D(), F = new T.Color(), G = k.gruppe, bx = l => (l - 1.5) * 2.45;
  let kl = S.varighet - S.igjen || 0, skyld = 0, kor = 0, korVis = 0, fest = 0, slutt = S.fase === 'fasit', sistSlag = -1, neste = 0, fyr = 0, m = null;
  const traff = {}, ferdig = {}, sla = [0, 0, 0, 0], vink = [0, 0, 0, 0], vf = [0, 0, 0, 0], faser = new Map(), lys = { himmel: .36, mane: .72, front: .85, varm: 140, varmFarge: '#ffbe72', varmPos: [0, 8, -8] };
  const legg = (geo, ma, sk = true) => { const x = new T.Mesh(geo, ma); x.castShadow = x.receiveShadow = sk; G.add(x); return x; };
  legg(deler.bjeller_kant, mat); legg(deler.bjeller_port, mat); const stativ = legg(deler.bjeller_stativ, mat);

  // Isen: sporfarger, taktstreker som ruller med kulene, og lys som slår ut fra streken ved treff
  const NZ = 70, NX = 16, pos = [], uv = [], ix = []; for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { const z = ZE - (ZE - ZS) * j / NZ, u = i / NX; pos.push((u - .5) * 2 * bred(z), hoy(z), z); uv.push(u * 4, z); if (i < NX && j < NZ) { const a = j * (NX + 1) + i; ix.push(a, a + 1, a + NX + 1, a + 1, a + NX + 2, a + NX + 1); } }
  const isGeo = new T.BufferGeometry(); isGeo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); isGeo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); isGeo.setIndex(ix);
  const u = { slag: { value: 0 }, sla: { value: new T.Vector4() }, fest: { value: 0 }, t: k.vannTid, f: { value: FARGE.map(c => new T.Color(c)) } };
  const is = legg(isGeo, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: u, vertexShader: 'varying vec2 u;varying vec3 w;void main(){u=uv;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: k.ut(`varying vec2 u;varying vec3 w;uniform float slag,fest,t;uniform vec4 sla;uniform vec3 f[4];
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),q.x),q.y);}
    void main(){int l=int(clamp(floor(u.x),0.,3.));vec3 c=l==0?f[0]:l==1?f[1]:l==2?f[2]:f[3];float s=l==0?sla.x:l==1?sla.y:l==2?sla.z:sla.w;float x=fract(u.x),d=${ZL.toFixed(2)}-u.y,naer=1.-clamp(d/27.,0.,1.);
      vec3 v=normalize(cameraPosition-w);float fr=pow(1.-clamp(v.y,0.,1.),3.);float sk=n(w.xz*vec2(1.6,.5)),rip=smoothstep(.47,.5,n(w.xz*3.1))*smoothstep(.53,.5,n(w.xz*3.1));
      vec3 o=mix(vec3(.02,.07,.24),c*.8,.72)*(.55+.45*sk)*(.5+.5*naer);o+=rip*vec3(.10,.16,.26);o+=fr*mix(vec3(.10,.22,.42),vec3(.05,.55,.35),fest)*(.35+.4*sk);
      float kant=min(x,1.-x),aa=fwidth(u.x)+.001;o=mix(o,vec3(.75,.9,1.15),smoothstep(.028+aa,.028,kant)*.8);
      float b=slag+d/${(V * SLAG).toFixed(4)},bf=min(fract(b),1.-fract(b))*${(V * SLAG).toFixed(4)},ba=fwidth(d)+.01,helt=1.-step(.5,mod(floor(b+.5),4.));
      o+=smoothstep(.05+ba+helt*.05,.05,bf)*(.10+.35*helt)*vec3(.7,.85,1.)*step(0.,d+.2);
      o+=c*exp(-abs(d)*.55)*s*2.2+vec3(1.,.95,.8)*exp(-abs(d)*2.2)*s*.7;float r=(1.-s)*9.;o+=c*s*smoothstep(.7,.0,abs(d-r))*1.6;
      float str=smoothstep(.16,.10,abs(d));o=mix(o,vec3(1.5,1.35,.95)*(1.+.5*(1.-fract(slag))),str);
      o+=fest*c*(.25+.25*sin(d*1.4+slag*6.283))*.9;o+=vec3(1.,.62,.22)*exp(-(27.-d)*.28)*.9;gl_FragColor=vec4(o,1.);}`) }), false);
  // Varmt lys inne i porten
  const glo = legg(new T.CircleGeometry(2.9, 28), new T.ShaderMaterial({ vertexShader: 'varying vec2 u;void main(){u=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', uniforms: u, fragmentShader: k.ut('varying vec2 u;uniform float slag,fest;void main(){float d=length(u)*2.;gl_FragColor=vec4(mix(vec3(1.7,1.0,.34),vec3(.25,.06,.02),smoothstep(0.,1.,d))*(.75+.25*(1.-fract(slag))+fest*.4),1.);}') }), false); glo.position.set(0, hoy(-21.9) + .7, -21.45);

  // Bjellene: blank messing uten omgivelseskart
  const mc = document.createElement('canvas'); mc.width = mc.height = 256; { const c = mc.getContext('2d'), g = c.createLinearGradient(40, 0, 190, 256); [[0, '#fff6cf'], [.22, '#ffcf4f'], [.45, '#d98a14'], [.58, '#7a3f08'], [.70, '#e09a22'], [.86, '#ffd976'], [1, '#6b3a10']].forEach(([a, b]) => g.addColorStop(a, b)); c.fillStyle = g; c.fillRect(0, 0, 256, 256); for (const [x, y, r, a] of [[88, 66, 46, 1], [190, 108, 22, .8], [66, 176, 18, .5]]) { const s = c.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, `rgba(255,255,245,${a})`); s.addColorStop(1, 'rgba(255,240,200,0)'); c.fillStyle = s; c.fillRect(0, 0, 256, 256); } }
  const mt = new T.CanvasTexture(mc); mt.colorSpace = T.SRGBColorSpace;
  const merke = l => { const c = document.createElement('canvas'), s = 256; c.width = c.height = s; const x = c.getContext('2d'); x.fillStyle = '#fff'; x.beginPath(); x.arc(128, 128, 124, 0, 7); x.fill(); x.fillStyle = FARGE[l]; x.beginPath(); x.arc(128, 128, 108, 0, 7); x.fill(); x.fillStyle = x.strokeStyle = '#fff'; lagForm(form(l))(x, 128, 130, 150); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
  const bjeller = [0, 1, 2, 3].map(l => {
    const g = new T.Group(), b = new T.Mesh(deler.bjeller_bjelle, new T.MeshMatcapMaterial({ matcap: mt, vertexColors: true })), kv = new T.Mesh(deler.bjeller_kolv, mat), t = merke(l), p = new T.Mesh(new T.CircleGeometry(.46, 28), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false }));
    b.castShadow = kv.castShadow = true; p.position.set(0, -1.02, .74); p.rotation.x = -.2; g.add(b, kv, p); g.position.set(bx(l), 2.72, BZ); g.scale.setScalar(1.06); G.add(g);
    const pl = new T.Mesh(new T.CircleGeometry(.72, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: t, transparent: true, opacity: .95, toneMapped: false, depthWrite: false })); pl.position.set(sporX(l, ZL), hoy(ZL) + .03, ZL); pl.renderOrder = 1; G.add(pl);
    const st = new T.Mesh(new T.CylinderGeometry(1.15, .8, 4.4, 20, 1, true).translate(0, 2.2, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { a: { value: 0 }, c: { value: new T.Color(LYS[l]) } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: k.ut('varying vec2 u;uniform float a;uniform vec3 c;void main(){gl_FragColor=vec4(c*a*pow(1.-u.y,2.)*.3,1.);}') })); st.position.set(sporX(l, ZL), hoy(ZL), ZL); G.add(st);
    return { g, b, kv, pl, st };
  });
  // Kulene, glansen under dem og gullbåndet mellom doble noter
  const inst = (geo, ma, n) => { const x = new T.InstancedMesh(geo, ma, n); x.frustumCulled = false; x.count = 0; G.add(x); return x; };
  const kuler = [0, 1, 2, 3].map(l => { const x = inst(deler['bjeller_kule' + l], mat, 12); x.castShadow = true; return x; });
  const dc = document.createElement('canvas'); dc.width = dc.height = 64; { const c = dc.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.35, '#999'); g.addColorStop(1, '#000'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); }
  const glans = inst(new T.PlaneGeometry(3, 4.2).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: new T.CanvasTexture(dc), transparent: true, depthWrite: false, blending: T.AdditiveBlending }), 40); glans.setColorAt(0, F.set('#fff'));
  const band = inst(new T.CylinderGeometry(.13, .13, 1, 8).rotateZ(Math.PI / 2), new T.MeshBasicMaterial({ color: new T.Color('#ffc928').multiplyScalar(1.6) }), 6);
  // Koret fyller treet med lys nedenfra og opp
  const LN = k.kvalitet > 1 ? 90 : 190, pynt = inst(new T.IcosahedronGeometry(.26, 1), new T.MeshBasicMaterial(), LN); pynt.count = LN;
  for (let i = 0; i < LN; i++) { const y = i / LN, a = i * .47, r = (6.6 * (1 - y * .82 - .16) + .45); O.position.set(Math.sin(a) * r, 4.6 + y * 12, -27 + Math.cos(a) * r); O.rotation.set(0, 0, 0); O.scale.setScalar(1.1 - y * .4); O.updateMatrix(); pynt.setMatrixAt(i, O.matrix); pynt.setColorAt(i, F.set('#203')); }

  const kam = () => k.kamera([0, 9.9, 21.6], [0, 1.7, -7], 50, 1.7);
  const plasser = () => { const L = k.liste(), n = L.length, per = Math.ceil(n / 2), rad = per <= 5 ? 5 : 6; L.forEach((a, i) => { const s = i % 2 ? 1 : -1, j = i >> 1, r = j % rad, kol = Math.floor(j / rad), z = (per <= 5 ? 4.6 - r * 3.1 : 5 - r * 2.15) - kol * .9; a.hjem = per <= 5 ? [s * (r % 2 ? 6.7 : 9.3), 0, z] : [s * (bred(z) + 2.2 + kol * 2), 0, z]; a.skala = per <= 5 ? 1.25 : 1; a.sk.mal.set(...a.hjem); a.sk.vend = -s * .35; a.navnAlltid = n <= 14; if (!faser.has(a)) faser.set(a, a.sk.fase); }); };
  const smell = (i, n) => { // kula treffer bjella
    const l = noter[i][1], z = Math.min(ZE, ZL - (noter[i][0] - kl) * V), a = klem(n / Math.max(2, Object.keys(m?.p || { a: 1, b: 1 }).length)); ferdig[i] = 1; sla[l] = Math.min(1.3, .55 + a * .6); vf[l] += 3.5 + a * 5.5;
    k.sprut(V3(sporX(l, z), hoy(z) + .9, z), Math.round((k.kvalitet > 1 ? 8 : 16) + a * 34), { farger: [LYS[l], '#ffffff', '#ffd24a', LYS[l]], fart: 3.5 + a * 3.5, opp: 3 + a * 4, liv: .9, tyngde: 11, str: .2 + a * .08, glod: 1.7 }); if (a > .75) { k.rist(.18); k.slag(.25); }
  };
  return {
    lys,
    spor(S, skifte) { plasser(); k.liste().forEach(a => { a.sk.modus = 'dans'; a.sk.fart = 12; }); if (skifte) { k.kamera([0, 12.5, 2], [0, 9, -26], 48, 9); k.klippTil(); } kam(); },
    ramme(ny) {
      m = ny; const d = ny.t - kl - skyld; if (Math.abs(d) > 300) { kl = ny.t; skyld = 0; } else skyld += d * (d > 0 ? .4 : .08);
      kor = ny.kor / 100; if (ny.fest && !fest) { k.sprut(V3(0, 15, -24), 160, { farger: ['#ffc928', '#fff2c0', '#ff7ad9', '#3fe08c'], fart: 12, opp: 3, liv: 2.2, tyngde: 4, str: .5, glod: 2.2 }); k.rist(.4); k.slag(.8); } fest = ny.fest; k.fest(fest);
      for (const [i, n] of ny.tr) { traff[i] = (traff[i] || 0) + n; if (ferdig[i]) { const l = noter[i][1]; sla[l] = Math.min(1.3, sla[l] + n * .08); vf[l] += .8; } }
    },
    fasit(S) {
      slutt = true; stativ.visible = false; bjeller.forEach(b => { b.g.visible = false; }); fest = 1; kor = 1; k.fest(1); plasser(); const topp = S.fasit.rekke.slice(0, 3).filter(r => r[1]).map(r => k.spillere.get(r[0])).filter(Boolean);
      k.liste().forEach(a => { a.linjer = null; a.visSkilt = a.navnAlltid || topp.includes(a); a.sk.modus = 'dans'; a.sk.pos.y = 0; });
      topp.forEach((a, i) => { const x = [0, -2.7, 2.7][i], z = i ? 1.6 : 3; a.hjem = [x, hoy(z), z]; a.sk.pos.set(x, hoy(z), z); a.sk.mal.copy(a.sk.pos); a.sk.fall = 5 + i * 2; a.sk.vend = 0; a.sk.modus = 'jubel'; a.skala = i ? 1.15 : 1.5; });
      k.kamera([0, 6.6, 16.5], [0, 3.7, -1], 42, 1.6); for (const s of [-1, 1]) k.konfetti(V3(s * 6, 1, 3), 170);
    },
    steg(dt, tid) {
      const f = klem(skyld, -dt * 80, dt * 80); skyld -= f; kl += dt * 1000 + f; const slag = (kl - START) / SLAG, sf = slag - Math.floor(slag), puls = (1 - sf) ** 2, takt = (kl - START) / TAKT, i0 = Math.floor(slag);
      u.slag.value = slag; u.fest.value = k.mot(u.fest.value, fest ? 1 : 0, dt, 3); const tell = [0, 0, 0, 0]; let ng = 0, nb = 0;
      if (!slutt) for (let i = neste; i < noter.length; i++) {
        const [nt, l] = noter[i], r = nt - kl; if (r > REISE) break; if (r < -900) { if (i === neste) neste++; continue; } if (ferdig[i]) continue; if (traff[i] && r <= 0) { smell(i, traff[i]); continue; }
        const z = ZL - r * V, falt = Math.max(0, z - ZE) / V / 1000, zz = Math.min(z, ZE + falt * 5), inn = klem((REISE - r) / 220), x = sporX(l, zz), y = hoy(zz) + R * inn - falt * falt * 26 + (r > 0 ? Math.abs(Math.sin(slag * Math.PI)) * .12 : 0); if (y < -1.5 || tell[l] >= 12) continue;
        O.position.set(x, y, zz); O.rotation.set(z / R, 0, 0); O.scale.setScalar(R * inn * (.72 + .28 * bred(zz) / 4.9)); O.updateMatrix(); kuler[l].setMatrixAt(tell[l]++, O.matrix);
        if (!falt) { const st = (hoy(zz - .3) - hoy(zz + .3)) / .6; O.position.set(x, hoy(zz) + .06, zz); O.rotation.set(Math.atan(st), 0, 0); O.scale.setScalar(inn * bred(zz) / 4.9); O.updateMatrix(); glans.setMatrixAt(ng, O.matrix); glans.setColorAt(ng++, F.set(LYS[l]).multiplyScalar(.75)); }
        if (noter[i + 1]?.[0] === nt && !falt && !ferdig[i + 1] && nb < 6) { const x2 = sporX(noter[i + 1][1], zz); O.position.set((x + x2) / 2, y, zz); O.rotation.set(0, 0, 0); O.scale.set(Math.abs(x2 - x), 1, 1); O.updateMatrix(); band.setMatrixAt(nb++, O.matrix); }
      }
      kuler.forEach((x, l) => { x.count = tell[l]; x.instanceMatrix.needsUpdate = true; }); glans.count = ng; glans.instanceMatrix.needsUpdate = glans.instanceColor.needsUpdate = true; band.count = nb; band.instanceMatrix.needsUpdate = true;
      if (i0 !== sistSlag) { sistSlag = i0; if (slutt && i0 % 2 === 0) { const l = (i0 >> 1) & 3; sla[l] = .8; vf[l] += 5; } if (takt >= DEL[1] && i0 % 4 === 0 && !slutt && kl < SLUTT - 900) k.slag(.22); if (!slutt) for (const a of k.liste()) { const q = m?.p?.[a.p.pid]?.[0] || 0; a.sk.modus = q >= 20 ? 'jubel' : 'dans'; if (q >= 8 && (i0 + a.sk.pid.length) % 2 === 0) a.sk.hoppOpp(q >= 20 ? 5 : 3.6); if (q >= 10) k.sprut(V3(a.sk.pos.x, .3, a.sk.pos.z), q >= 20 ? 5 : 3, { farger: ['#ffc928', '#ff8a2e', '#fff2c0'], fart: .8, opp: 2.6, liv: .7, tyngde: 0, str: .24, glod: 1.9, spre: 1 }); a.visSkilt = a.navnAlltid || q >= 10; } }
      bjeller.forEach((b, l) => { vf[l] += (-150 * vink[l] - 3.2 * vf[l]) * dt; vink[l] += vf[l] * dt; sla[l] = Math.max(0, sla[l] - dt * 2.6); b.g.rotation.x = vink[l] * .75; b.kv.rotation.x = -vink[l] * .5; const s = sla[l]; b.b.material.color.setScalar(1 + s * 1.5); b.pl.scale.setScalar(1 + s * .35 + puls * .05); b.st.material.uniforms.a.value = s; b.st.visible = s > .02 && !slutt; }); u.sla.value.set(...sla);
      korVis = k.mot(korVis, fest ? 1.05 : kor, dt, 5); for (let i = 0; i < LN; i++) { const y = i / LN, pa = y < korVis; pynt.setColorAt(i, pa ? F.set(fest ? ['#ffc928', '#ff5a6e', '#5fe0a4', '#86b6ff'][(i + i0 + 400) % 4] : '#ffc23a').multiplyScalar(1.9 + puls * 1.2 + (i % 3) * .2) : F.set('#3a4a6a').multiplyScalar(.12)); } pynt.instanceColor.needsUpdate = true;
      for (const a of k.liste()) { if (!faser.has(a)) { plasser(); } a.sk.fase = Math.PI * slag / (a.sk.modus === 'jubel' ? 6 : 4.2) - tid; if (slutt) a.sk.mal.y = a.hjem?.[1] || 0; }
      lys.varm = 110 + puls * 70 + fest * 80; lys.varmFarge = fest ? ['#ffc23a', '#ff6a8a', '#58e0a0', '#7aa8ff'][((i0 >> 1) % 4 + 4) % 4] : '#ffbe72';
      if ((fest || slutt) && !k.rolig && (fyr -= dt) < 0) { fyr = .38; k.sprut(V3((Math.random() - .5) * 44, 14 + Math.random() * 8, -36), k.kvalitet > 1 ? 40 : 80, { farger: [LYS[Math.floor(Math.random() * 4)], '#ffffff'], fart: 11, opp: 1, liv: 1.5, tyngde: 3.5, str: .5, glod: 2.2, spre: 0, brems: .965 }); }
    },
    rydd() { mt.dispose(); for (const [a, f] of faser) { a.sk.fase = f; delete a.hjem; delete a.navnAlltid; } },
  };
};
