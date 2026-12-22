// Ringen av figurer er en levende urskive på isen, og de store viserne peker på dem som holder gavene.
import { ventetid, FLY } from './server.js';
const TAU = Math.PI * 2, SPISS = [.585, 2.2, -.12];
export default (k, S) => {
  const { T, V3, mat, deler, mot, klem } = k, G = k.gruppe, ring = S.spor.lek.ring, n0 = ring.length, info = new Map(), O = new T.Object3D(), v = V3(0, 0, 0), farge = new T.Color();
  const egen = (o, m = new T.MeshStandardMaterial({ vertexColors: true, ...o })) => { m.onBeforeCompile = mat.onBeforeCompile; return m; }, sot = egen({ color: '#2f2a38', roughness: 1 });
  let ute = [], alle = ring, R = 0, ferdig = false, klar = false;
  const maal = n => klem(3.1 + n * .27, 3.7, 10.4), dyp = r => r * .6 + .35;
  R = maal(n0) + 1.4;

  // --- urskiva, viserne og benkene ---
  const net = (geo, m = mat, skygge = true) => { const x = new T.Mesh(geo, m); x.castShadow = skygge; x.receiveShadow = true; G.add(x); return x; };
  const skive = net(deler.tikk_skive, mat, false), nav = net(deler.tikk_nav), benker = new T.InstancedMesh(deler.tikk_benk, mat, n0), benkS = new Float32Array(n0); skive.position.y = nav.position.y = .045; benker.castShadow = benker.receiveShadow = true; benker.frustumCulled = false; G.add(benker);
  // --- gavene ---
  const pott = Array.from({ length: Math.min(14, Math.max(2, Math.ceil(n0 / 3) + 1)) }, () => {
    const g = new T.Group(), m = egen({ roughness: .38, emissive: '#000000' }), del = (geo, x, y, z, m_ = mat) => { const e = new T.Mesh(geo, m_); e.position.set(x, y, z); e.castShadow = true; g.add(e); return e; };
    del(deler.tikk_gave, 0, 0, 0, m); const viser = del(deler.tikk_viser, 0, .5, .735), f1 = del(deler.tikk_fot, -.36, -.27, .1), f2 = del(deler.tikk_fot, .36, -.27, .1), peker = net(deler.tikk_peker, mat, false); g.visible = peker.visible = false; peker.rotation.order = 'YXZ'; G.add(g); return { g, m, viser, f1, f2, peker, id: 0 };
  }), gave = new Map();
  // --- sotflekker, trykkbølger og papirbiter ---
  const flekkMat = new T.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: k.ut('varying vec2 u;void main(){float a=atan(u.y,u.x),r=length(u);float s=1.-smoothstep(.1,.86+.07*sin(a*5.)+.05*sin(a*13.+1.),r);gl_FragColor=vec4(.02,.014,.035,s*.62);}') });
  const flekker = new T.InstancedMesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), flekkMat, 40); flekker.count = 0; flekker.frustumCulled = false; flekker.position.y = .06; G.add(flekker);
  const bolger = [0, 1, 2].map(() => { const b = new T.Mesh(new T.RingGeometry(.82, 1, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffb35c', transparent: true, depthWrite: false, blending: T.AdditiveBlending })); b.visible = false; b.position.y = .1; G.add(b); return { b, t: -9 }; }); let bn = 0;
  const PN = 150, bit = Array.from({ length: PN }, () => ({ liv: 0, p: V3(0, -9, 0), v: V3(0, 0, 0), r: 0, w: 0, s: 1 })), biter = new T.InstancedMesh(new T.BoxGeometry(.34, .02, .16), new T.MeshStandardMaterial({ roughness: .5 }), PN); let pn = 0; biter.frustumCulled = false; biter.castShadow = true; G.add(biter);
  const FB = ['#7a35ee', '#ffc22e', '#a678ff', '#ffc22e', '#241a2e'].map(c => new T.Color(c)); for (let i = 0; i < PN; i++) { biter.setColorAt(i, FB[i % 5]); O.position.set(0, -9, 0); O.scale.setScalar(.001); O.updateMatrix(); biter.setMatrixAt(i, O.matrix); }

  // Hvor nummer i av n står. Åpningen i ringen vender mot kamera, så ingen står i veien.
  const sted = (i, n) => { if (n === 1) return [0, .2]; const gap = Math.max(TAU / n, n > 12 ? .55 : 1.5), a = gap / 2 + i / (n - 1) * (TAU - gap); return [Math.sin(a) * R, Math.cos(a) * dyp(R)]; };
  const utested = i => { const st = 1.18 / (R + 1.6), per = Math.max(6, Math.floor(3.5 / st)), rad = Math.floor(i / per), j = i % per, a = Math.PI + (j % 2 ? 1 : -1) * (Math.floor(j / 2) + .5) * st, r = 2.3 + rad * 1.35; return [Math.sin(a) * (R + r), Math.cos(a) * (dyp(R) + r), a, 1 + rad * 1.7]; };
  const varm = () => [...gave.values()].sort((a, b) => b.takt - a.takt || a.id - b.id)[0];
  function kam() {
    const h = varm(), x = h ? h.g.position.x : 0, z = h ? h.g.position.z : 0, hast = h ? h.takt / 9 : 0, d = (R + 1.75) / (.325 * k.aspekt) + dyp(R) * .35 - hast * .9;
    k.kamera([x * .16, d * .56 + 1.1, d * .86 + 1.2], [x * .2, 2.3 - R * .06, z * .1 - .45], 36, 2.1);
  }
  function smell(id, pid) {
    const g = gave.get(id), a = k.spillere.get(pid); const p = g ? g.g.position.clone() : a ? a.sk.pos.clone().add(V3(0, 2, 0)) : V3(0, 2, 0); p.y += .6;
    k.sprut(p, 42, { farger: ['#120e18', '#241d2c', '#3a3144'], fart: 4.2, opp: 1.6, liv: 1.9, tyngde: -.7, str: 1.5, glod: 1, brems: .94, spre: 1 });
    k.sprut(p, 70, { farger: ['#fff2c0', '#ffb02e', '#ff5a14'], fart: 12, opp: 3, liv: .95, tyngde: 9, str: .26, glod: 2.6 });
    k.sprut(p, 14, { farger: ['#fff2c0', '#ff8a2e'], fart: 1.5, opp: .5, liv: .28, tyngde: 0, str: 3.2, glod: 2.2 });
    k.sprut(V3(p.x, .3, p.z), 26, { farger: ['#ffffff', '#dbe8ff'], fart: 6, opp: 2, liv: 1, tyngde: 8, str: .34, glod: 1 });
    for (let i = 0; i < 46; i++) { const q = bit[pn = (pn + 1) % PN], b = Math.random() * TAU, f = 2 + Math.random() * 5; q.p.copy(p); q.v.set(Math.cos(b) * f, 3 + Math.random() * 7, Math.sin(b) * f); q.liv = 3.2 + Math.random(); q.r = b; q.w = 5 + Math.random() * 9; q.s = .6 + Math.random() * .9; }
    const w = bolger[bn = (bn + 1) % 3]; w.t = k.tid; w.b.position.set(p.x, .1, p.z);
    const c = flekker.count % 40; O.position.set(p.x, 0, p.z); O.rotation.set(0, p.x * 3, 0); O.scale.setScalar(1.35); O.updateMatrix(); flekker.setMatrixAt(c, O.matrix); flekker.count = Math.min(40, c + 1); flekker.instanceMatrix.needsUpdate = true;
    k.rist(1.25); k.slag(1); if (a) { const b = info.get(pid); b.smell = k.tid; a.sk.hoppOpp(8.5); }
  }
  const mal = a => { for (const d of ['kropp', 'hode', 'av', 'ah']) a.sk[d].material = sot; };
  function settUte(liste, brått) {
    for (const p of liste) { const b = info.get(p), a = k.spillere.get(p); if (!b || b.ute || !a) continue; b.ute = true; b.nr = ute.length; b.smell ??= brått ? -9 : k.tid; mal(a); ute.push(p); } alle = ring.filter(p => k.spillere.has(p) && !ute.includes(p));
  }
  ring.forEach(p => info.set(p, { ute: false, jubel: 0 }));
  return {
    spor() {
      kam(); k.liste().forEach(a => { const i = ring.indexOf(a.p.pid); if (i < 0) { a.skjul = true; return; } a.sk.fart = 9; if (!klar) { const [x, z] = sted(i, n0); a.sk.pos.x = x; a.sk.pos.z = z; a.sk.mal.set(x, 0, z); } }); if (!klar) { k.kamera([0, 9, R * 2 + 14], [0, 1, 0], 36, 1); k.klippTil(); } klar = true;
    },
    ramme(m) {
      for (const h of m.h) {
        if (h.t === 'smell') smell(h.g, h.p);
        if (h.t === 'kast') { const b = info.get(h.f), a = k.spillere.get(h.f); if (b) b.jubel = k.tid + .9; if (a) { a.sk.hoppOpp(4); k.sprut(a.sk.pos.clone().add(V3(0, 2.4, 0)), h.rask ? 26 : 10, { farger: ['#ffe27a', '#ffffff', '#c9a6ff'], fart: 4, opp: 2, liv: .6, str: .2, glod: 2 }); } }
        if (h.t === 'kil') { const a = k.spillere.get(h.p), g = gave.get(h.g); if (a && g) { a.sk.hoppOpp(5); const fra = a.sk.pos.clone().add(V3(0, 1.4, 0)), til = g.g.position; for (let i = 0; i < 14; i++) k.sprut(v.lerpVectors(fra, til, i / 13).add(V3(0, Math.sin(i / 13 * Math.PI) * 1.4, 0)), 1, { farger: ['#7dffb0', '#ffffff'], fart: .5, opp: .3, liv: .5 + i * .03, tyngde: 0, str: .24, glod: 2 }); g.kilt = k.tid; } }
        if (h.t === 'pff') { const g = gave.get(h.g); if (g) k.sprut(g.g.position, 40, { farger: ['#ffffff', '#c9a6ff'], fart: 4, liv: .8, str: .3 }); }
      }
      settUte(m.ute || [], !gave.size && !m.h.length); const med = new Set();
      for (const [id, h, fra, luft, takt, fase, lost, kil] of m.g) {
        med.add(id); let g = gave.get(id); if (!g) { g = pott.find(x => !x.id); if (!g) continue; g.id = id; g.fase = fase; g.h = null; g.kilt = -9; g.vinkel = null; g.lyn = 0; gave.set(id, g); }
        if (g.h !== h) { g.fra = fra ? g.g.position.clone() : null; g.h = h; g.lengde = fra ? FLY / 1000 : 1.3; g.land = k.tid + luft / 1000; g.landet = luft <= 0; }
        g.takt = takt; const d = fase - g.fase; g.fase += Math.abs(d) > .6 ? d : d * .3; g.lost = lost; g.kil = kil;
      }
      for (const [id, g] of gave) if (!med.has(id)) { g.g.visible = g.peker.visible = false; g.id = 0; gave.delete(id); }
    },
    fasit(S) {
      ferdig = true; for (const g of gave.values()) { g.g.visible = g.peker.visible = false; g.id = 0; } gave.clear(); settUte(S.fasit.ute || [], true); const V = S.fasit.vinnere; k.fest(1);
      if (V.length === 1) { k.kamera([0, 3.6, 10.2], [0, 1.5, 0], 36, 1.7); k.konfetti(V3(-2.5, .5, .5), 120); k.konfetti(V3(2.5, .5, .5), 120); } else { k.kamera([0, R * 1.1 + 3, R * 2.1 + 7], [0, 1.4, 0], 36, 1.6); k.konfetti(V3(0, 1, 0), 200); }
    },
    steg(dt, tid) {
      const n = alle.length; R = mot(R, maal(ferdig ? Math.min(n, 5) : Math.max(2, n)), dt, 1.3); const stor = 1 + Math.max(0, R - 5) * .075, dR = dyp(R);
      skive.scale.set(R - 1.05, 1.6, dR - .75); nav.scale.setScalar(ferdig ? 1.5 : .62 + R * .05); if (!ferdig) kam();
      const h0 = varm(), holder = new Map(); for (const g of gave.values()) holder.set(g.h, g);
      // figurene
      for (const a of k.liste()) {
        const p = a.p.pid, b = info.get(p); if (!b) { a.skjul = true; continue; } const { sk } = a;
        if (b.ute) {
          const u = tid - b.smell, [x, z, , hoy] = utested(b.nr); a.visSkilt = n0 <= 12 && u > 1.2 && !ferdig;
          if (u < 1.15) { sk.modus = 'skrem'; sk.mal.set(sk.pos.x, 0, sk.pos.z); sk.vend = 0; a.skala = 1; a.visSkilt = false; if (Math.random() < dt * 30) k.sprut(v3(sk, 1.4), 1, { farger: ['#2a2432', '#4a4256'], fart: .5, opp: 1.4, liv: 1.1, tyngde: -.6, str: .7, glod: 1 }); }
          else { a.skala = .66; sk.fart = 8; const naer = Math.hypot(x - sk.pos.x, z - sk.pos.z) < .5; sk.mal.set(x, naer ? .45 * hoy : 0, z); sk.vend = Math.atan2(-sk.pos.x * .6, -sk.pos.z + 4); sk.modus = ferdig ? 'dans' : u < 4 ? 'trist' : a.sk.hoyde > 0 ? 'jubel' : (p.charCodeAt(p.length - 1) + (tid / 3 | 0)) % 3 ? 'ro' : 'dans'; a.loft = -.1; }
          continue;
        }
        const i = alle.indexOf(p), g = holder.get(p), iLuft = g && tid < g.land; let [x, z] = sted(Math.max(0, i), n);
        if (ferdig) { if (n === 1) { z = 0; sk.mal.y = .3; } a.loft = 0; sk.modus = 'jubel'; sk.vend = 0; sk.mal.x = x; sk.mal.z = z; a.visSkilt = n > 1; continue; }
        sk.fart = 9; sk.mal.set(x, 0, z); a.skala = Math.min(1.12, .86 + stor * .16);
        const se = g && !iLuft ? null : (g || h0)?.g.position; let vend = se ? Math.atan2(se.x - sk.pos.x, se.z - sk.pos.z) : 0; if (Math.abs(vend) > 1) vend = Math.sign(vend); sk.vend = g ? vend * .5 : vend;
        sk.modus = g ? 'skrem' : b.jubel > tid ? 'jubel' : h0 && h0.takt > 6 && Math.hypot(sk.pos.x - h0.g.position.x, sk.pos.z - h0.g.position.z) < 3.4 ? 'dukk' : gave.size ? 'ro' : 'dans';
        a.loft = g && !iLuft ? 2.15 * g.g.scale.x + .05 : 0; a.visSkilt = true;
      }
      // gavene
      let lys = 0;
      for (const g of gave.values()) {
        const a = k.spillere.get(g.h); if (!a) continue; g.fase += dt * 1000 / ventetid(g.takt); const fr = g.fase - Math.floor(g.fase), slag = Math.exp(-fr * 4.5), hast = g.takt / 9, sk = a.sk, topp = sk.pos.y + (sk.hoyde || 0) + sk.fall + 2.12 * sk.rot.scale.x; g.g.visible = g.peker.visible = true; 
        v.set(sk.pos.x, topp, sk.pos.z + .1); const kil = klem(1 - (tid - g.kilt) * 1.4); let s = (.78 + hast * .34 + slag * (.05 + hast * .09)) * stor * Math.max(.7, 1 - Math.max(0, gave.size - 2) * .06), rz, rx = 0, ry = Math.sin(tid * 1.7 + g.id) * .22;
        if (tid < g.land) {
          const u = klem(1 - (g.land - tid) / g.lengde); if (g.fra) { const av = Math.hypot(v.x - g.fra.x, v.z - g.fra.z); g.g.position.lerpVectors(g.fra, v, u); g.g.position.y += Math.sin(u * Math.PI) * (2.1 + av * .16); rz = -Math.sign(v.x - g.fra.x || 1) * u * TAU; ry += u * TAU; } else { g.g.position.copy(v); g.g.position.y += (1 - u * u) * 13; rz = (1 - u) * 3; }
          k.sprut(g.g.position, Math.random() < dt * 90 ? 2 : 0, { farger: ['#ffe27a', '#ffb02e', '#c9a6ff'], fart: .7, opp: .2, liv: .85, tyngde: 1.2, str: .34, glod: 2.2, spre: .7 }); s *= 1 + Math.sin(u * Math.PI) * .22;
        } else {
          if (!g.landet) { g.landet = true; sk.trykk = 1; g.lyn = 1; k.sprut(v, 16, { farger: ['#ffe27a', '#ffffff'], fart: 3.4, opp: 1, liv: .5, str: .2, glod: 1.8 }); k.rist(.28); }
          g.g.position.copy(v); g.g.position.y += .1 * stor + slag * .12; rz = Math.sin(g.fase * Math.PI) * (.09 + hast * .13) + Math.sin(tid * 47) * (.05 * hast * hast + kil * .12); rx = Math.sin(tid * 39) * .05 * hast * hast;
        }
        g.lyn = Math.max(0, g.lyn - dt * 4); s *= 1 - klem(g.g.position.z / R, -1, 1) * .13; g.g.scale.set(s * (1 + slag * .05 + g.lyn * .2), s * (1 - slag * .04 - g.lyn * .22), s); g.g.rotation.set(rx, ry, rz);
        g.m.color.setRGB(1, 1 - hast * hast * .55, 1 - hast * hast * .72); g.m.emissive.setRGB((.08 + slag * .92) * hast * hast * .7, 0, 0); g.viser.rotation.z = -Math.floor(g.fase) * TAU / 12 - Math.min(1, fr * 6) * TAU / 12; g.f1.rotation.x = Math.sin(g.fase * Math.PI) * .7; g.f2.rotation.x = -g.f1.rotation.x;
        if (Math.random() < dt * (26 + hast * 50)) { const q = V3(...SPISS).applyMatrix4(g.g.matrixWorld); k.sprut(q, 2, { farger: ['#fff2c0', '#ffb02e', '#ff6a1e'], fart: 1.6 + hast * 2, opp: 1.4, liv: .45, tyngde: 5, str: .17 + hast * .08, glod: 2.8, spre: .06 }); }
        const px = g.g.position.x, pz = g.g.position.z, l = Math.hypot(px, pz), til = Math.atan2(px, pz); if (g.vinkel == null) g.vinkel = til; let dv = (til - g.vinkel) % TAU; if (dv > Math.PI) dv -= TAU; if (dv < -Math.PI) dv += TAU; g.vinkel += dv * Math.min(1, dt * 11); g.peker.position.y = .07 + (g.id % 5) * .012; g.peker.rotation.y = g.vinkel; const len = Math.max(1, l - .85); g.peker.scale.set(1.6 + R * .12, 1.2, len * (1 + slag * .03));
        if (g === h0) lys = slag;
      }
      if (h0) { const q = h0.g.position, x = h0.takt / 9; this.lys.varmPos = [q.x * .8, q.y + 2.4, q.z + 4.4]; this.lys.varm = 45 + x * 60 * (.3 + lys); farge.set('#ffbe72').lerp(new T.Color('#ff2a1a'), x * x); this.lys.varmFarge = farge; } else { this.lys.varmPos = [0, 8, 3]; this.lys.varm = 260; this.lys.varmFarge = '#ffbe72'; }
      // benkene følger etter når ringen krymper
      for (let i = 0; i < benker.count; i++) { const [x, z, v, hoy] = utested(i), sm = klem((ute.length - i) * 2); benkS[i] = mot(benkS[i], sm, dt, 4); O.position.set(x, 0, z); O.rotation.set(0, v + Math.PI, 0); O.scale.set(.62 * benkS[i] + .001, benkS[i] * hoy + .001, benkS[i] + .001); O.updateMatrix(); benker.setMatrixAt(i, O.matrix); } benker.instanceMatrix.needsUpdate = true;
      for (const w of bolger) { const u = (tid - w.t) / .7; w.b.visible = u < 1; if (u < 1) { w.b.scale.setScalar(.5 + (1 - (1 - u) ** 3) * 6.5); w.b.material.opacity = (1 - u) ** 2 * .55; } }
      for (let i = 0; i < PN; i++) { const q = bit[i]; if (q.liv <= 0) continue; q.liv -= dt; q.v.y -= 9 * dt; q.v.multiplyScalar(.975 ** (dt * 60)); q.p.addScaledVector(q.v, dt); q.r += q.w * dt; if (q.p.y < .09) { q.p.y = .09; q.v.set(0, 0, 0); q.w = 0; } O.position.copy(q.p); O.rotation.set(q.w ? q.r : 0, q.r * .7, q.w ? q.r * .5 : 0); O.scale.setScalar(Math.max(.001, q.s * Math.min(1, q.liv))); O.updateMatrix(); biter.setMatrixAt(i, O.matrix); } biter.instanceMatrix.needsUpdate = true;
    },
    rydd() { for (const a of k.spillere.values()) for (const d of ['kropp', 'hode', 'av', 'ah']) a.sk[d].material = mat; sot.dispose(); },
    lys: { himmel: .8, mane: 1.35, front: 1.15, varm: 260 },
  };
};
const v3 = (sk, y) => ({ x: sk.pos.x, y: sk.pos.y + y, z: sk.pos.z });
