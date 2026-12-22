// Gaveregn på isen foran det store treet. Alle ting, ringer og sleder er instansierte, så hele leken er noen få tegnekall.
import { FARGER, FARGENAVN, GULL, VERDI, sledeX } from './server.js';
const PAKKER = ['#f0323f', '#2f7bea', '#1fae58', '#a24fe8', '#ff7a1a', '#ff6fb5'], HAUG = [];
for (const [y, rader] of [[0, [[-.5, -.24], [0, -.26], [.5, -.24], [-.5, .24], [0, .26], [.5, .24]]], [.4, [[-.36, -.2], [.12, -.22], [-.3, .22], [.2, .2], [.58, 0]]], [.8, [[-.2, -.12], [.24, .05], [-.1, .28]]], [1.2, [[.02, .06]]]]) for (const [x, z] of rader) HAUG.push([x, y, z]);
export default (k, S) => {
  const { T, V3, deler: D, mat } = k, { rx, rz, hj, hjem } = S.spor.lek, n = S.spillere.length, g = k.gruppe, lag = n > 8, O = new T.Object3D(), C = new T.Color(), HF = FARGER.map(f => new T.Color(f)), skala = n > 24 ? .82 : n > 14 ? .95 : 1;
  const inst = (geo, antall, skygge = true, m = mat) => { const q = new T.InstancedMesh(geo, m, antall); q.castShadow = skygge; q.receiveShadow = skygge; q.frustumCulled = false; q.count = 0; q.maks = antall; g.add(q); return q; };
  const sett = (q, farge) => { if (q.count >= q.maks) return; O.updateMatrix(); q.setMatrixAt(q.count, O.matrix); if (farge) q.setColorAt(q.count, farge); q.count++; };
  const I = { pakke: inst(D.regn_pakke, 620), band: inst(D.regn_band, 620, false), stor: inst(D.regn_stor, 220), storband: inst(D.regn_storband, 220, false), stjerne: inst(D.regn_stjerne, 60), kull: inst(D.regn_kull, 60), skjerm: inst(D.regn_skjerm, 60), svim: inst(k.stjerneGeo, 80, false, new T.MeshBasicMaterial({ color: new T.Color('#ffd84a').multiplyScalar(1.4) })) };
  for (const q of [I.pakke, I.stor]) q.setColorAt(0, C.set('#fff'));
  const PF = PAKKER.map(f => new T.Color(f)), GF = new T.Color('#ffb400').multiplyScalar(1.5), ting = (kind, i, s) => { // O har plass og dreining fra før
    if (kind === 3) { O.scale.multiplyScalar(s * 1.05); return sett(I.stjerne); } if (kind === 4) { O.scale.multiplyScalar(s * 1.25); return sett(I.kull); }
    const f = kind > 4 ? GF : PF[i % 6]; O.scale.multiplyScalar(s); if (kind === 2 || kind === 6) { sett(I.stor, f); sett(I.storband); } else { sett(I.pakke, f); sett(I.band); } };
  const HOY = [0, .9, 1.02, 1.25, 0, .9, 1.02];

  // Ringene på isen: 0 liten, 1 stor, 2 gull, 3 kull, 4 hjemmeplass, 5 under føttene, 6 bare skygge
  const RN = 260, info = new T.InstancedBufferAttribute(new Float32Array(RN * 3), 3), rf = new T.InstancedBufferAttribute(new Float32Array(RN * 3), 3), rgeo = new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2); rgeo.setAttribute('info', info); rgeo.setAttribute('rf', rf);
  const ringer = inst(rgeo, RN, false, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: k.vannTid }, vertexShader: 'attribute vec3 info,rf;varying vec2 p;varying vec3 i,f;void main(){p=position.xz;i=info;f=rf;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader: k.ut(`varying vec2 p;varying vec3 i,f;uniform float t;float R(float d,float r,float b){return smoothstep(b+.03,b-.01,abs(d-r));}
    void main(){float d=length(p),a=atan(p.y,p.x),s=i.x,u=i.y;vec3 c=f;float o=0.;if(d>1.)discard;
    if(s>5.5){o=smoothstep(1.,.2,d)*.5;c=vec3(.01,.01,.06);}
    else if(s>4.5){o=R(d,.84,.09)+smoothstep(.95,.3,d)*.28;c=f*1.1;}
    else if(s>3.5){float m=step(.0,sin(a*14.+t*.7));o=smoothstep(1.,.97,d)*.42+R(d,.92,.05)*(.45+.55*m);c=f*(1.+i.z);}
    else{float sk=smoothstep(.40,.1,d/max(.35,u)*.8);float kant=R(d,.42,.045),inn=R(d,mix(.96,.42,u),.035);if(s>2.5){float x=min(abs(p.x-p.y),abs(p.x+p.y));kant=max(kant*step(0.,sin(a*10.)),smoothstep(.09,.06,x)*step(d,.3));}
      float l=max(kant,inn);o=max(l,sk*(.25+.5*u));c=mix(vec3(.01,.01,.07),f*1.25,l);o=max(o,s>1.5&&s<2.5?smoothstep(.42,.0,d)*.35:0.);if(s>1.5&&s<2.5)c=mix(c,f*1.3,.5);o*=min(1.,u*6.);}
    gl_FragColor=vec4(c,clamp(o,0.,1.));}`) })); ringer.renderOrder = 1;
  const ring = (x, z, r, slag, u, farge, puls = 0, y = .05) => { if (ringer.count >= RN) return; O.position.set(x, y, z); O.rotation.set(0, 0, 0); O.scale.setScalar(r); info.setXYZ(ringer.count, slag, u, puls); rf.setXYZ(ringer.count, farge.r, farge.g, farge.b); sett(ringer); };
  const RF = [new T.Color('#ffffff'), new T.Color('#5fe0ff'), new T.Color('#ffc21a'), new T.Color('#ff2028')];

  // Hjemmesledene, skiltene og kanten rundt banen
  const kjelke = inst(D.regn_kjelke, hj.length), beslag = inst(D.regn_beslag, hj.length), SK = lag ? 1.3 : 1.2, dreie = hj.map(([x], i) => (x > .5 ? Math.PI : 0) + (i % 2 ? .22 : -.22));
  const eier = Object.fromEntries(Object.entries(hjem).map(([p, h]) => [h, p])), navn = Object.fromEntries(S.spillere.map(p => [p.pid, p.navn])), mork = [3, 6, 7];
  const lerret = (b, h) => { const c = document.createElement('canvas'); c.width = b; c.height = h; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthWrite: false, fog: false, toneMapped: false })); s.layers.set(1); g.add(s); return { c, x: c.getContext('2d'), t, s }; };
  const skilt = hj.map(([x, z], i) => { const q = lerret(320, 176), l = Math.hypot(x, z), v = k.klem((z / rz + 1) / 2); q.s.position.set(x + x / l * .5 * v, 2.75 - v * 1.95, z + (v > .6 ? 1.75 * v : -.5)); q.s.renderOrder = v > .6 ? 9 : 4; if (v > .6) q.s.material.depthTest = false; q.v = -1; q.pop = 0; q.st = v > .6 ? .92 : 1.12; return q; });
  const tegnSkilt = (q, i, v) => { if (q.v === v) return; if (q.v >= 0) q.pop = 1; q.v = v; const { c, x } = q, t = lag ? FARGENAVN[i][0].toUpperCase() + FARGENAVN[i].slice(1) : navn[eier[i]] || FARGENAVN[i]; x.clearRect(0, 0, 320, 176); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(2, 2, 316, 172, 40); x.fill(); x.fillStyle = FARGER[i]; x.beginPath(); x.roundRect(11, 11, 298, 154, 32); x.fill(); x.fillStyle = mork.includes(i) ? '#1c1430' : '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = 56; do x.font = `800 ${s}px Figtree,sans-serif`; while (x.measureText(t).width > 272 && (s -= 3) > 20); x.fillText(t, 160, 44); x.font = "400 92px 'Titan One',sans-serif"; x.fillText(v, 160, 116); q.t.needsUpdate = true; };
  const lapp = new Map(), lagLapp = a => { const i = hjem[a.p.pid] ?? 0, q = lerret(16, 60), f = '800 38px Figtree,sans-serif', t = a.p.navn; q.x.font = f; q.c.width = Math.ceil(q.x.measureText(t).width) + 40; const x = q.x; x.fillStyle = FARGER[i]; x.beginPath(); x.roundRect(1, 1, q.c.width - 2, 58, 26); x.fill(); x.lineWidth = 3; x.strokeStyle = '#fff'; x.stroke(); x.font = f; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = mork.includes(i) ? '#1c1430' : '#fff'; x.fillText(t, q.c.width / 2, 32); const h = (n > 14 ? .5 : .6) * (rz / 6.9) ** .5; q.s.scale.set(h * q.c.width / 60, h, 1); q.s.renderOrder = 6; lapp.set(a.p.pid, q); return q; };
  const KN = 84, kant = inst(new T.SphereGeometry(.17, 10, 8), KN, false, new T.MeshBasicMaterial()), KF = ['#ff3b4e', '#ffc83a', '#4ea2ff', '#3fe08c'].map(c => new T.Color(c)), stripe = [];
  for (let i = 0; i < KN; i++) { const a = i / KN * Math.PI * 2, x = Math.cos(a) * (rx + .75), z = Math.sin(a) * (rz + .75), v = Math.atan2(Math.cos(a) * rz, Math.sin(a) * rx); stripe.push(k.del(new T.CapsuleGeometry(.09, Math.PI * (rx + rz) / KN - .1, 3, 8).rotateZ(Math.PI / 2), i % 2 ? '#ffffff' : '#e02038', [x, .09, z], 1, [0, v, 0])); }
  const tau = new T.Mesh(k.smelt(stripe), mat); tau.receiveShadow = true; g.add(tau);

  // Nissesleden med seks reinsdyr
  const slede = new T.Group(), kasse = new T.Mesh(D.regn_nisseslede, mat); kasse.castShadow = true; slede.add(kasse); slede.visible = false; g.add(slede);
  const nisse = new T.Group(), arm = []; for (const [d, x, y] of [['f0k', 0, 0], ['f0h', 0, .86], ['f0a', -.4, .76], ['f0a', .4, .76]]) { const m = new T.Mesh(D[d], mat); m.position.set(x, y, 0); if (d === 'f0a') { arm.push(m); if (x > 0) m.scale.x = -1; } nisse.add(m); } nisse.position.set(.45, .72, 0); nisse.rotation.y = .95; slede.add(nisse);
  const rein = ['regn_rein', 'regn_beinF', 'regn_beinB'].map(d => { const q = new T.InstancedMesh(D[d], mat, 6); q.castShadow = true; q.frustumCulled = false; slede.add(q); return q; });
  slede.add(new T.Mesh(k.smelt([[-.45, 1.05], [.45, 1.05], [0, .85]].map(([z, y]) => k.del(new T.CylinderGeometry(.028, .028, 6.6, 5).rotateZ(Math.PI / 2), '#7a1020', [4.6, y, z]))), mat));
  const SS = rz / 6.9 * 1.02; slede.scale.setScalar(SS); let tur = null; const spos = V3(0, 0, 0), sp0 = V3(0, 0, 0);
  const sledeSted = (u, ut) => { const w = u * 2 - 1; return ut.set(sledeX(tur.r, u, rx), (4.7 + (1 - w * w) * .8) * SS, (-9.4 - w * w * 5) * SS); };
  // Lysstråler over gullstjernene
  const stral = Array.from({ length: 3 }, () => { const m = new T.Mesh(new T.CylinderGeometry(.55, 1, 22, 24, 1, true).translate(0, 11, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { a: { value: 0 }, t: k.vannTid }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: k.ut('varying vec2 u;uniform float a,t;void main(){float s=.65+.35*sin(u.x*44.+t*2.5);gl_FragColor=vec4(vec3(1.,.72,.2)*pow(clamp(1.-u.y,0.,1.),1.6)*a*s,1.);}') })); m.visible = false; g.add(m); return m; });

  const T_ = new Map(), B = new Map(), flyr = [], f = rz / 6.9; let gull = 0, slutt = null, skrift = null, start = null; const lys = { himmel: .56, mane: 1.05, front: .75, varm: 420, varmFarge: '#ffbe72', varmPos: [0, 13, 14.5 * rz / 6.9] };
  const kam = (treg = 2) => k.kamera([0, 10.2 * f, 21.6 * f], [0, 1.35 * f, -1.9 * f], 38.5, treg), P = (x, y, z) => V3(x, y, z);
  const bunkeTopp = b => { let h = 2.02 * skala; for (const c of b.b) h += HOY[c] * .6 * skala; return h; };
  return {
    lys,
    spor(S, skifte) { if (start === null) { start = k.tid; k.kamera([0, 5.2 * f, 21 * f], [0, 4.4 * f, -5 * f], 40, 9); k.klippTil(); } k.liste().forEach(a => { a.visSkilt = false; a.skala = skala; a.sk.modus = 'ro'; }); },
    ramme(m) {
      if (slutt) return; const fra = {}; if (m.t > 900) kam(1.8);
      for (const h of m.h) {
        const b = B.get(h.p), a = k.spillere.get(h.p)?.sk.pos;
        if (h.t === 'slede') { tur = { r: h.r, d: h.d / 1000, t0: k.tid, g: h.g }; slede.visible = true; }
        if (h.t === 'gull') { gull = 1; k.slag(1); k.fest(1); k.rist(.4); lys.varmFarge = '#ffb020'; lys.varm = 760; lys.himmel = .46; skrift = k.skrift('Gullregn!'); skrift.scale.setScalar(2.5 * f); skrift.position.set(0, 3.7 * f, -1 * f); skrift.rotation.x = -.25; skrift.t = k.tid; g.add(skrift); }
        if (h.t === 'mist' || h.t === 'kull') for (const i of h.i) fra[i] = h.p;
        if (h.t === 'dunk') { k.sprut(P(h.x / 20, 1.1, h.z / 20), 16, { farger: ['#ffffff', '#ffe27a'], fart: 4.5, opp: 1.5, liv: .5, str: .24, glod: 1.5 }); k.rist(.22); }
        if (h.t === 'kull') { const p = P(h.x / 20, .8, h.z / 20); k.sprut(p, 46, { farger: ['#17131a', '#2f2738', '#4a3d52'], fart: 5, opp: 4, liv: 1.3, tyngde: 5, str: .62, glod: 1 }); k.sprut(p, 22, { farger: ['#ff5a14', '#ffb02e'], fart: 6, opp: 4, liv: .8, str: .2, glod: 2 }); k.rist(.45); k.spillere.get(h.p)?.sk.hoppOpp(4.5); }
        if (h.t === 'tok' && a) { const q = T_.get(h.i); if (b) b.pop = 1; k.spillere.get(h.p).sk.trykk = .5; const st = h.k === 3; k.sprut(P(a.x, 2.1, a.z), st ? 60 : 7, { farger: st ? ['#ffc928', '#fff2c0'] : ['#ffffff', '#ffe27a'], fart: st ? 6 : 2.6, opp: st ? 5 : 2.5, liv: st ? 1.3 : .5, str: .2, glod: st ? 2 : 1.4 }); if (st) k.slag(.5); if (q) q.tatt = 1; }
        if (h.t === 'lev' && a) { const i = hjem[h.p], [x, z] = hj[i], y0 = b ? bunkeTopp(b) : 3; [...h.b].forEach((c, j) => { if (flyr.length < 90) flyr.push({ k: +c, i: j, fra: P(a.x, y0 - j * .5, a.z), til: P(x, 1.1, z), t0: k.tid + j * .055 }); }); if (b) b.b = ''; k.spillere.get(h.p).sk.hoppOpp(h.v > 5 ? 5.5 : 4); k.sprut(P(x, 1.5, z), Math.min(90, 14 + h.v * 6), { farger: [FARGER[i], '#ffffff', '#ffc928'], fart: 4, opp: 6, liv: 1.3, str: .22, glod: 1.6 }); if (h.v >= 9) k.slag(.35); }
      }
      const sum = hj.map(() => 0); for (const [id, q] of Object.entries(m.sp)) { let b = B.get(id); if (!b) { B.set(id, b = { sx: 0, sz: 0, vx: 0, vz: 0, pop: 0, x: q[0] / 20, z: q[1] / 20, ny: 1 }); } b.x = q[0] / 20; b.z = q[1] / 20; b.b = q[2]; b.s = q[4]; sum[hjem[id]] += q[3]; } sum.forEach((v, i) => tegnSkilt(skilt[i], i, v));
      const med = new Set(); for (const [i, kind, x, z, l] of m.ti) { med.add(i); let q = T_.get(i); if (!q) { const p = fra[i] && k.spillere.get(fra[i]); q = { i, k: kind, x: x / 20, z: z / 20, t0: k.tid, fra: p ? P(p.sk.pos.x, 2.6, p.sk.pos.z) : l > 6 && slede.visible ? spos.clone().add(P(-1 * (tur?.r || 1), .6, 0)) : P(x / 20, l > 6 ? 9 : 0, z / 20), kast: l <= 6, land: k.tid + l / 10, v: i * 2.4 }; T_.set(i, q); } }
      for (const [i, q] of T_) if (!med.has(i)) { if (!q.tatt && q.k !== 4) k.sprut(P(q.x, .4, q.z), 5, { farger: ['#ffffff'], fart: 1.5, opp: 1, liv: .5, str: .2, glod: 1 }); T_.delete(i); }
    },
    fasit(S) {
      const { v, rekke } = S.fasit, best = v[rekke[0]] || 0, vinn = rekke.filter(p => best && v[p] === best).slice(0, 4), sum = hj.map(() => 0); slutt = { vinn, n: k.klem(Math.round(best / 4), 3, 6) }; for (const p in v) sum[hjem[p]] += v[p]; sum.forEach((x, i) => { skilt[i].v = -1; tegnSkilt(skilt[i], i, x); }); T_.clear(); if (skrift) { skrift.removeFromParent(); skrift = null; }
      for (const q of lapp.values()) q.s.visible = false; const andre = k.liste().filter(a => !vinn.includes(a.p.pid)).sort((a, b) => rekke.indexOf(a.p.pid) - rekke.indexOf(b.p.pid)), per = Math.min(5, Math.max(1, Math.ceil(andre.length / 2 / Math.ceil(andre.length / 10))));
      k.liste().forEach(a => { a.skala = 1; a.sk.fart = 6; a.sk.rot.rotation.z = 0; a.visSkilt = !vinn.includes(a.p.pid) && (andre.length < 13 || rekke.indexOf(a.p.pid) < 6); }); andre.forEach((a, i) => { const h = i >> 1, rad = Math.floor(h / per); a.sk.mal.set((i % 2 ? 1 : -1) * (1.6 + vinn.length * .8 + (h % per) * 1.95 + (rad % 2) * .9), 0, 1.6 - rad * 1.7); a.sk.vend = i % 2 ? -.25 : .25; a.sk.modus = v[a.p.pid] ? 'jubel' : 'ro'; });
      vinn.forEach((id, i) => { const a = k.spillere.get(id); if (!a) return; a.sk.mal.set((i - (vinn.length - 1) / 2) * 2.6, 0, 3); a.sk.vend = 0; a.sk.modus = 'ro'; });
      k.kamera([0, 4.4, 17.5], [0, 2.5, 0], 38, 1.6); k.fest(1); if (vinn.length) k.konfetti(P(0, 2, 3), 240); lys.varm = 420;
    },
    steg(dt, tid) {
      for (const q of Object.values(I)) q.count = 0; ringer.count = kjelke.count = beslag.count = kant.count = 0; stral.forEach(s => { s.visible = false; });
      // Kanten blinker rolig, og løper rundt i gull når gullregnet kommer
      for (let i = 0; i < KN; i++) { const a = i / KN * Math.PI * 2; O.position.set(Math.cos(a) * (rx + .75), .3, Math.sin(a) * (rz + .75)); O.rotation.set(0, 0, 0); O.scale.setScalar(1); const p = gull ? .5 + 1.6 * Math.max(0, Math.sin(i * .6 - tid * 9)) : .85 + .4 * Math.sin(tid * 2 + i * 1.9); C.copy(gull ? KF[1] : KF[i % 4]).multiplyScalar(p); sett(kant, C); }
      // Sleden
      if (tur) { const u = (tid - tur.t0) / tur.d; if (u > 1.25) slede.visible = false; else if (slede.visible) {
        sledeSted(u + .01, sp0); sledeSted(u, spos); slede.position.copy(spos); slede.position.y += Math.sin(tid * 5) * .12; slede.rotation.set(0, Math.atan2(-(sp0.z - spos.z), sp0.x - spos.x), Math.atan2(sp0.y - spos.y, Math.abs(sp0.x - spos.x)) * .8);
        rein.forEach(q => { q.count = 0; }); for (let i = 0; i < 6; i++) { const par = i >> 1, s = i % 2 ? 1 : -1, w = tid * 12 - par * .8 + s * .3, x = 3.3 + par * 2, y = .1 + Math.sin(w) * .13; O.scale.setScalar(1); O.position.set(x, y, s * .62); O.rotation.set(0, 0, Math.cos(w) * .09); sett(rein[0]); O.position.set(x + .4, y + .78, s * .62); O.rotation.z = Math.sin(w + .5) * .85 + .2; sett(rein[1]); O.position.set(x - .45, y + .78, s * .62); O.rotation.z = -Math.sin(w + .9) * .85 - .1; sett(rein[2]); } rein.forEach(q => { q.instanceMatrix.needsUpdate = true; });
        arm[0].rotation.set(0, 0, -.5); arm[1].rotation.set(0, 0, 2.4 + Math.sin(tid * 9) * .4); if (Math.random() < dt * 60) k.sprut(P(spos.x - tur.r * 2.2, spos.y + .3, spos.z), k.kvalitet > 1 ? 1 : 3, { farger: ['#ffd257', '#fff2c0', tur.g ? '#ffae00' : '#bfe0ff'], fart: .9, opp: .3, liv: 1.7, tyngde: 1.6, str: .34, glod: 2, spre: 1.1 });
      } }
      if (gull && !slutt && Math.random() < dt * 34) k.sprut(P((Math.random() - .5) * rx * 2.2, 10, (Math.random() - .5) * rz * 2), 1, { farger: ['#ffc928', '#fff2c0'], fart: .4, opp: 0, liv: 3.6, tyngde: 1.6, str: .26, glod: 2.2 });
      if (skrift) { k.stegSkrift(skrift); const u = tid - skrift.t; if (u > 1.7) skrift.position.y += dt * (u - 1.7) * 30; if (u > 2.7) { skrift.removeFromParent(); skrift = null; } }
      // Hjemmesledene med haugen som vokser
      hj.forEach(([x, z], i) => { const q = skilt[i]; q.pop = Math.max(0, q.pop - dt * 2.4); const p = Math.sin(q.pop * Math.PI); ring(x, z, 2.05, 4, 1, HF[i], p); O.position.set(x, .02, z); O.rotation.set(0, dreie[i], 0); O.scale.set(SK * (1 + p * .08), SK * (1 - p * .12), SK * (1 + p * .08)); sett(kjelke, HF[i]); sett(beslag);
        const c = Math.cos(dreie[i]), s = Math.sin(dreie[i]), ant = Math.min(HAUG.length, Math.ceil(q.v / (lag ? 5 : 2.2))); for (let j = 0; j < ant; j++) { const [a, y, b] = HAUG[j]; O.position.set(x + (a * c + b * s) * SK, (.62 + y) * SK + p * .15 * (y + .3), z + (-a * s + b * c) * SK); O.rotation.set(0, dreie[i] + j * 1.3, 0); O.scale.setScalar(1); ting(1, i + j * 5 + 1, .5); }
        const w = 1.95 * q.st * (1 + p * .3) * f ** .6; q.s.scale.set(w, w * .55, 1); if (slutt) q.s.visible = false; });
      // Tingene i lufta og på isen
      let nr = 0; for (const q of T_.values()) {
        const igjen = q.land - tid, u = k.klem((tid - q.t0) / Math.max(.05, q.land - q.t0)), stor = q.k === 2 || q.k === 6, s = (n > 24 ? .82 : 1) * (stor ? .98 : .95), sl = q.k === 4 ? 3 : q.k === 3 || q.k > 4 ? 2 : stor ? 1 : 0; let y = 0, sx = 1, rot = 0;
        if (igjen > 0) { const w = 1 - (1 - u) ** 2; O.position.set(q.fra.x + (q.x - q.fra.x) * w, 0, q.fra.z + (q.z - q.fra.z) * w); y = q.kast ? q.fra.y * (1 - u) + Math.sin(u * Math.PI) * 1.6 : stor || q.k === 3 ? q.fra.y * (1 - u) + Math.sin(u * Math.PI) * .8 : q.fra.y * (1 - u * u) + Math.sin(Math.min(1, u * 2.5) * Math.PI) * .7; rot = stor || q.k === 3 ? 0 : (1 - u) * 6; if (q.k === 4 && Math.random() < dt * 22) k.sprut(P(O.position.x, y + .5, O.position.z), 1, { farger: ['#4a3f55', '#ff6a1e'], fart: .4, opp: .4, liv: .8, tyngde: -.6, str: .5, glod: 1.1 }); if (!q.kast && igjen < 1.55) ring(q.x, q.z, (stor || q.k === 3 ? 2.5 : 2.1) * (n > 14 ? .82 : 1), sl, k.klem(1 - igjen / 1.5, .02), RF[sl], 0, .055); }
        else { const e = tid - q.land; O.position.set(q.x, 0, q.z); if (!q.nede) { q.nede = 1; q.v = q.i * 2.4; k.sprut(P(q.x, .15, q.z), q.k === 3 ? 40 : 8, { farger: q.k === 3 ? ['#ffc928', '#fff2c0'] : ['#ffffff', '#dfeaff'], fart: 2.6, opp: 1.5, liv: .6, str: .22, glod: q.k === 3 ? 2 : 1 }); } const h = Math.max(0, 1 - e * 2.4); sx = 1 + Math.sin(e * 22) * .28 * h; y = Math.abs(Math.sin(e * 9)) * .35 * h + (q.k === 4 ? 0 : .06 + Math.sin(tid * 3 + q.i) * .05); ring(q.x, q.z, stor ? 1.35 : 1.05, 6, 1, RF[0], 0, .045); if (q.k === 4 || q.k === 3) ring(q.x, q.z, 2.1, sl, 1, RF[sl], 0, .05); if (q.k === 4 && Math.random() < dt * 4) k.sprut(P(q.x, .8, q.z), 1, { farger: ['#ff7a1e', '#6a5a70'], fart: .3, opp: 1.2, liv: .9, tyngde: -.4, str: .2, glod: 1.6 }); }
        O.position.y = y; O.rotation.set(rot, (q.k === 3 ? Math.sin(tid * 2.4) * .7 : q.v % .9 - .45) + (igjen > 0 && !stor && q.k !== 3 ? (1 - u) * 5 : 0), rot * .6); const px = O.position.x, pz = O.position.z; O.scale.set(sx, 2 - sx, sx); ting(q.k, q.i, s);
        if (stor && !q.kast && igjen > -.3) { const ap = k.klem((tid - q.t0 - .25) * 4) * (igjen > 0 ? 1 : 1 + igjen * 3.3); if (ap > .02) { O.position.set(px, y + 1.9 * s, pz); O.rotation.set(Math.sin(tid * 3 + q.i) * .12, q.i, Math.cos(tid * 2.6 + q.i) * .12); O.scale.set(1.25 * ap, 1.25 * (.5 + ap * .5), 1.25 * ap); sett(I.skjerm); } }
        if (q.k === 3 && nr < 3) { const l = stral[nr++]; l.visible = true; l.position.set(q.x, 0, q.z); l.material.uniforms.a.value = .075 + .02 * Math.sin(tid * 7); }
      }
      // Gavene som flyr fra hodet og ned i sleden
      for (let i = flyr.length - 1; i >= 0; i--) { const q = flyr[i], u = (tid - q.t0) / .42; if (u >= 1) { flyr.splice(i, 1); continue; } const w = Math.max(0, u); O.position.lerpVectors(q.fra, q.til, w); O.position.y += Math.sin(w * Math.PI) * 1.8; O.rotation.set(w * 6, w * 4, 0); O.scale.setScalar(1); ting(q.k, q.i, .62 - w * .12); }
      // Spillerne og bunkene på hodet
      for (const a of k.liste()) {
        const id = a.p.pid, sk = a.sk, b = B.get(id); if (!slutt) { if (!b) { a.skjul = B.size > 0; const [hx, hz] = hj[hjem[id] ?? 0]; sk.pos.set(hx * .7, 0, hz * .7); sk.mal.copy(sk.pos); continue; } a.skjul = false; if (b.ny) { b.ny = 0; sk.pos.set(b.x, 0, b.z); sk.mal.copy(sk.pos); sk.fall = 6 + Math.random() * 3; }
          const dx = b.x - sk.pos.x, dz = b.z - sk.pos.z, d = Math.hypot(dx, dz); if (d > 4) sk.pos.set(b.x, 0, b.z); sk.mal.set(b.x, 0, b.z); sk.fart = Math.max(1.2, d * 9.5); if (b.s) { sk.vend = sk.rot.rotation.y + 1.4; sk.modus = 'skrem'; sk.rot.rotation.z = Math.sin(tid * 13) * .16; for (let i = 0; i < 3; i++) { const w = tid * 6 + i * 2.09; O.position.set(sk.pos.x + Math.cos(w) * .8, 2.35 * skala + Math.sin(w * 2) * .1, sk.pos.z + Math.sin(w) * .8); O.rotation.set(0, w, 0); O.scale.setScalar(.2); sett(I.svim); } } else { sk.rot.rotation.z = 0; sk.modus = b.b ? 'svart' : 'ro'; if (d > .15) sk.vend = Math.atan2(dx, dz); }
          let q = lapp.get(id) || lagLapp(a); q.s.position.set(sk.pos.x, .32, sk.pos.z + .95); ring(sk.pos.x, sk.pos.z, .98 * skala, 5, 1, HF[hjem[id] ?? 0], 0, .07); }
        // bunken henger etter når man snur, og svaier mer jo høyere den er
        const v = slutt ? slutt.vinn.includes(id) : b?.b; if (!v || a.skjul) { if (b) { b.lx = sk.pos.x; b.lz = sk.pos.z; b.sx = b.sz = b.vx = b.vz = 0; } continue; } const w = b || (B.set(id, { sx: 0, sz: 0, vx: 0, vz: 0, pop: 0 }), B.get(id)), h = Math.max(dt, .001), mx = k.klem((sk.pos.x - (w.lx ?? sk.pos.x)) / h, -7, 7), mz = k.klem((sk.pos.z - (w.lz ?? sk.pos.z)) / h, -7, 7); w.lx = sk.pos.x; w.lz = sk.pos.z; const st = Math.min(dt, .05); w.vx += ((-mx * .055 - w.sx) * 60 - w.vx * 5) * st; w.vz += ((-mz * .055 - w.sz) * 60 - w.vz * 5) * st; w.sx += w.vx * st; w.sz += w.vz * st; w.pop = Math.max(0, w.pop - dt * 4);
        const liste = slutt ? Array.from({ length: slutt.n }, (_, i) => i === slutt.n - 1 ? 3 : i % 4 === 0 ? 2 : i % 3 === 0 ? 5 : 1) : [...v].map(Number), s0 = .62 * (slutt ? 1 : skala); let y = (sk.pos.y + sk.indre.position.y) + 1.93 * (slutt ? 1 : skala);
        liste.forEach((kind, i) => { const e = (i + 1) ** 1.35 * .3; O.position.set(sk.pos.x + w.sx * e + Math.sin(tid * 4.5 + i * .55) * .012 * i, y, sk.pos.z + w.sz * e); O.rotation.set(w.sz * .5 * (1 + i * .12), sk.rot.rotation.y * .2 + (i * 1.7 % .7 - .35), -w.sx * .5 * (1 + i * .12)); O.scale.setScalar(i === liste.length - 1 ? 1 + Math.sin(w.pop * Math.PI) * .45 : 1); ting(kind, i * 5 + a.p.fig, s0); y += HOY[kind] * s0; });
      }
      for (const q of [...Object.values(I), ringer, kjelke, beslag, kant]) { q.instanceMatrix.needsUpdate = true; if (q.instanceColor) q.instanceColor.needsUpdate = true; } info.needsUpdate = rf.needsUpdate = true;
      if (slutt && Math.random() < dt * 5) k.sprut(P((Math.random() - .5) * 14, 9, Math.random() * 4), 3, { farger: ['#ffc928', '#ff4458', '#4aa3ff', '#ffffff'], fart: 1.4, opp: 0, liv: 3.4, tyngde: 2, str: .24 });
    },
  };
};
