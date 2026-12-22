// Auksjonen på torget: pakka på en dreieskive foran klokka, pristavla til venstre, auksjonarius til høyre og budgiverne foran.
import { nb, TAK, ROP } from './server.js';
const Z = -3.5, GULV = 1.53, PAPIR = ['#18b06a', '#e23a55', '#8a45e0'], TAVLE = [8, 0, -4.4], BOD = [-6.9, 0, -2.6];
export default (k, S) => {
  const { T, V3, mat, deler: D, klem, sprett, mot } = k, G = k.gruppe, stor = !!S.spor.lek.stor, PS = stor ? 1.2 : 1, n0 = S.spillere.length;
  const ting = (geo, p, s = 1, forelder = G) => { const m = new T.Mesh(geo, mat); m.position.set(...p); m.scale.setScalar(s); m.castShadow = m.receiveShadow = true; forelder.add(m); return m; };
  // Papiret i modellen er grått, så det kan farges her. Bånd og lys beholder fargen sin.
  const fargelagt = navn => { const g = D[navn].clone(), c = g.attributes.color, f = new T.Color(PAPIR[(S.q - 1) % 3] || PAPIR[0]); for (let i = 0; i < c.count; i++) { const [r, gr, b] = [c.getX(i), c.getY(i), c.getZ(i)]; if (b < r * .7 || c.getW(i) < .98) continue; c.setXYZ(i, ...[f.r, f.g, f.b].map((v, j) => Math.min(1, [r, gr, b][j] * (v * 1.5 + Math.max(0, r - .5) * .7)))); } return g; };
  ting(D.auksjon_podium, [0, 0, Z]); ting(D.auksjon_klokke, [0, 4.6, Z - 3.6], .92); ting(D.auksjon_tavle, TAVLE).rotation.y = -.14; ting(D.auksjon_talerstol, BOD, 1.15).rotation.y = .2;
  const skive = new T.Group(); skive.position.set(0, 1.34, Z); G.add(skive); ting(D.auksjon_skive, [0, 0, 0], 1, skive);
  const pakke = new T.Group(); pakke.position.y = .19; pakke.scale.setScalar(PS); skive.add(pakke); ting(fargelagt('auksjon_pakke'), [0, 0, 0], 1, pakke); const lokk = ting(fargelagt('auksjon_lokk'), [0, 2.35, 0], 1, pakke);

  // Lyspærene rundt klokka viser hvor langt prisen er kommet.
  const NP = 48, paerer = new T.InstancedMesh(new T.SphereGeometry(.17, 10, 8), new T.MeshBasicMaterial(), NP), O = new T.Object3D(), pa = new T.Color('#ffd25a').multiplyScalar(1.7), av = new T.Color('#5b2430'), rodt = new T.Color('#ff3a2a').multiplyScalar(1.6), kf = new T.Color();
  for (let i = 0; i < NP; i++) { const a = i / NP * Math.PI * 2; O.position.set(Math.sin(a) * 3.63, 4.6 + Math.cos(a) * 3.63, Z - 3.3); O.updateMatrix(); paerer.setMatrixAt(i, O.matrix); paerer.setColorAt(i, av); } G.add(paerer);

  // Prisen i store 3D-tall på tavla
  const tavle = new T.Group(); tavle.position.set(...TAVLE); tavle.rotation.y = -.14; G.add(tavle);
  const prove = k.skrift('0123456789'), sifre = prove.userData.b.map(m => m.geometry), tm = new T.MeshStandardMaterial({ vertexColors: true, roughness: .35, emissive: '#ffae00', emissiveIntensity: .1 });
  const tallene = new T.Group(); tallene.position.set(0, 3.95, .2); tavle.add(tallene); const spor4 = Array.from({ length: 4 }, () => { const m = new T.Mesh(sifre[0], tm); tallene.add(m); return m; });
  const skilt = k.skrift('Prisen nå'); skilt.scale.setScalar(.5); skilt.position.set(0, 5.2, .1); tavle.add(skilt); let vist = '', dunk = 0;
  const settTall = n => { const t = String(n); if (t === vist) return; vist = t; const b = .74; spor4.forEach((m, i) => { m.visible = i < t.length; if (m.visible) { m.geometry = sifre[+t[i]]; m.position.set((i - (t.length - 1) / 2) * b - m.geometry.userData.b / 2, -.36, 0); } }); dunk = Math.max(dunk, .45); };
  settTall(0);

  // Auksjonarius: nissen med klubbe
  const nisse = new T.Group(), indre = new T.Group(); nisse.position.set(BOD[0] - .3, .95, BOD[2] - 1.35); nisse.scale.setScalar(2.05); nisse.rotation.y = .28; nisse.add(indre); G.add(nisse); ting(D.auksjon_skive, [BOD[0] - .3, -.05, BOD[2] - 1.35], .62).scale.y = 5;
  ting(D.f0k, [0, 0, 0], 1, indre); const hode = ting(D.f0h, [0, .86, 0], 1, indre), arm = ting(D.f0a, [-.4, .76, 0], 1, indre), arm2 = ting(D.f0a, [.4, .76, 0], 1, indre); arm2.scale.x = -1; const klubbe = ting(D.auksjon_klubbe, [0, -.36, .02], .72, arm); klubbe.rotation.x = Math.PI; let slagTid = -9;

  // Budspadene følger hånda til hver spiller
  const spader = new T.InstancedMesh(D.auksjon_spade, mat, 40); spader.castShadow = true; spader.frustumCulled = false; spader.count = 0; G.add(spader); const M = new T.Matrix4(), M2 = new T.Matrix4(), hand = new T.Vector3(0, -.34, .02), Q0 = new T.Quaternion(), SK = new T.Vector3();

  // Innholdet og lysstrålen, som først vises når lokket går
  const straale = new T.Mesh(new T.CylinderGeometry(3.2, 1.15, 9, 28, 1, true).translate(0, 4.5, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { a: { value: 0 }, t: k.vannTid, f: { value: new T.Color('#ffcc59') } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: k.ut('varying vec2 u;uniform float a,t;uniform vec3 f;void main(){float s=.6+.4*sin(u.x*50.+t*2.);gl_FragColor=vec4(f*pow(clamp(1.-u.y,0.,1.),1.6)*a*s,1.);}') })); straale.position.set(0, GULV + 2.2 * PS, Z); straale.visible = false; G.add(straale);
  let innhold = null, verdi = null, apnet = -1, m0 = null, f = 0, fasit = null, rop = [], med = 0, regnTid = 0, vri = 0; const st = new Map(), lys = { himmel: .62, mane: 1.05, front: 1.1, varm: 190, varmPos: [0, 8.5, 2.5], varmFarge: '#ffbe72' };

  // Plassene: én rad opp til 9, ellers to eller tre rader på trapp
  const rader = n0 > 26 ? 3 : n0 > 9 ? 2 : 1, SKALA = n0 > 26 ? .68 : n0 > 14 ? .78 : n0 > 9 ? .88 : 1.05;
  if (rader > 1) for (let r = 1; r < rader; r++) { const g = k.del(new T.BoxGeometry(15, .5 * r, 1.25), r % 2 ? '#a5122a' : '#7b0a1d', [0, .25 * r, 5.6 - r * 1.3]); ting(k.smelt([g, k.del(new T.BoxGeometry(15.1, .1, .12), '#ffc93c', [0, .5 * r - .03, 6.24 - r * 1.3])]), [0, 0, 0]); }
  const plasser = () => { const L = k.liste(), per = Math.ceil(L.length / rader); L.forEach((a, i) => { const r = i / per | 0, nr = Math.min(per, L.length - r * per), d = Math.min(1.8, 11.6 / Math.max(1, nr - 1)), s = st.get(a.p.pid) || { s: 0 }; s.x = (i % per - (nr - 1) / 2) * d + (r % 2 ? d * .25 : 0); s.y = r * .5; s.z = 5.6 - r * 1.3; st.set(a.p.pid, s); }); };
  const sett = (a, s) => { const ute = s.s === 2, til = fasit && fasit.vinner === a.p.pid; if (til) return; a.sk.mal.set(s.x, s.y, s.z - (ute && rader === 1 ? .9 : 0)); a.sk.vend = 0; a.skala = SKALA * (ute ? .8 : 1); if (rader > 1) a.sk.pos.y = Math.max(a.sk.pos.y, 0); a.linjer = ute ? [a.p.navn, nb(s.ut)] : [a.p.navn]; a.visSkilt = n0 <= 12 || (s.s === 1 && med <= 8 && f > 0) || (n0 <= 26 && !f); };
  const oversikt = naer => k.kamera(naer ? [0, 5.7, 15.2] : [0, 6.4, 17.6], naer ? [0, 3.15, -1] : [0, 3.7, -1], 38, 1.8);
  const gnist = (p, n, farger, o = {}) => k.sprut(p, n, { farger, glod: 1.8, fart: 4, opp: 4, liv: 1, str: .2, ...o });

  function apne(S) {
    if (apnet >= 0) return; const F = S.fasit; apnet = k.tid; const gull = F.v >= 400, kull = F.v < 0;
    innhold = ting(D[kull ? 'auksjon_kull' : gull ? 'auksjon_skatt' : 'auksjon_votter'], [0, 0, 0], .01); innhold.position.set(0, GULV + 1.5 * PS, Z);
    verdi = k.skrift((F.v < 0 ? '-' : '') + nb(Math.abs(F.v)), .35); verdi.scale.setScalar(2.1); verdi.position.set(0, 1.6, Z + 3.4); G.add(verdi);
    straale.visible = !kull; straale.material.uniforms.f.value.set(gull ? '#ffcc59' : '#a9c8ff'); const p = V3(0, GULV + 2.6 * PS, Z);
    if (kull) { k.sprut(p, 260, { farger: ['#17131a', '#2a2230', '#3a3240', '#ff5a14'], opp: 7, fart: 9, liv: 2.8, str: .7, glod: 1, tyngde: 5 }); lys.varmFarge = '#ff3a1a'; lys.front = .8; k.rist(1.3); }
    else { gnist(p, gull ? 260 : 120, gull ? ['#ffc928', '#fff2c0', '#ffae00', '#ffffff'] : ['#ffffff', '#bcd6ff', '#ff8a9a'], { opp: 9, fart: 6, liv: 3, tyngde: 7, str: .24 }); k.rist(.5); if (gull) { k.fest(1); lys.varm = 180; } }
    k.slag(1); const v = k.spillere.get(F.vinner);
    k.liste().forEach(a => { const id = a.p.pid; a.visSkilt = n0 <= 12 || id === F.vinner; if (id === F.vinner) { a.sk.modus = F.netto > 0 ? 'jubel' : F.netto < 0 ? 'trist' : 'ro'; a.linjer = [a.p.navn, (F.netto > 0 ? '+' : '') + nb(F.netto)]; } else { a.linjer = a.p.pluss ? [a.p.navn, '+' + nb(a.p.pluss)] : [a.p.navn]; a.sk.modus = F.nese.includes(id) || (!F.vinner && kull) ? 'jubel' : F.vinner && F.netto <= 0 ? 'dans' : gull && !F.vinner ? 'trist' : 'ro'; } });
    if (v && F.netto > 0) k.konfetti(v.sk.pos.clone().add(V3(0, 2, 0)), 120);
  }
  return {
    lys,
    spor() { oversikt(false); k.kamera([0, 4.6, 9.5], [0, 3.4, Z], 40, 1.6); k.klippTil(); oversikt(false); plasser(); k.liste().forEach(a => { a.sk.modus = 'ro'; a.sk.fart = 12; sett(a, st.get(a.p.pid)); }); },
    ramme(m) {
      m0 = m; f = m.f; plasser(); med = Object.values(m.sp).filter(q => q[0] === 1).length;
      for (const [id, q] of Object.entries(m.sp)) { const a = k.spillere.get(id), s = st.get(id); if (!a || !s) continue; if (q[0] === 1 && s.s !== 1) { a.sk.hoppOpp(4); } s.s = q[0]; s.ut = q[1] || 0; a.sk.modus = m.f === 2 && m.vinner === id ? 'jubel' : s.s === 1 ? 'svart' : s.s === 2 ? 'trist' : 'ro'; if (m.f === 2 && m.slag > 2 && m.vinner === id) { a.linjer = [a.p.navn, nb(m.pris)]; a.sk.mal.set(s.x, s.y, s.z); } else sett(a, s); }
      settTall(m.f === 0 && m.start < 3000 && m.start > 0 ? Math.ceil(m.start / 1000) : m.pris);
      if (m.f === 1 && !m.apen) oversikt(med <= 3);
      if (m.f === 2) { if (m.vinner && m.slag < 3) k.kamera([-3, 4.9, 9.8], [-3.4, 3.6, -3], 40, 2.6); else oversikt(true); }
      for (const h of m.h) {
        const a = h.p && k.spillere.get(h.p), p = a && a.sk.pos.clone().add(V3(0, 1.9 * SKALA, 0));
        if (h.t === 'ut' && a) { k.sprut(p, 14, { farger: ['#cfd8ff', '#ffffff'], fart: 1.2, opp: 1.2, liv: 1.1, tyngde: -.6, str: .3, glod: .8 }); }
        if (h.t === 'slag') { slagTid = k.tid; if (h.i === 3) { k.rist(.9); k.slag(1); dunk = 1; const v = k.spillere.get(m.vinner); if (v) k.konfetti(v.sk.pos.clone().add(V3(0, 2, 0)), 110); } }
        if (h.t === 'lodd') k.rist(.4); if (h.t === 'lukket') dunk = 1;
        if (h.t === 'rop' && a && rop.length < 6) { const s = k.skilt([ROP[h.i]], true); G.add(s); rop.push({ s, a, t: k.tid, b: s.scale.x, h: s.scale.y }); a.sk.hoppOpp(3.5); }
      }
    },
    fasit(S) {
      fasit = S.fasit; f = 2; plasser(); for (const [id, u] of Object.entries(fasit.ute)) { const s = st.get(id); if (s) { s.s = 2; s.ut = u; } } settTall(fasit.pris);
      k.liste().forEach(a => { const s = st.get(a.p.pid); if (a.p.pid === fasit.vinner) { s.s = 1; a.sk.mal.set(-4.2, 0, .4); a.sk.vend = .35; a.sk.fart = 9; a.skala = 1.35; a.sk.modus = 'ro'; a.visSkilt = true; } else { if (s.s === 1) s.s = 0; sett(a, s); a.visSkilt = false; if (a.sk.modus === 'svart') a.sk.modus = 'ro'; } });
      k.kamera([-.4, 4.9, 10.2], [-.4, 3.4, Z], 38, 1.1); if (k.avslort()) apne(S);
    },
    avslor(S) { apne(S); k.kamera([.6, 5.9, 13.6], [.6, 3.35, Z], 40, 2.4); },
    steg(dt, tid) {
      const uro = fasit && apnet < 0 ? klem(k.faseTid / 2.6) : 0, jag = apnet >= 0;
      // Dreieskiva stopper når trommene begynner, så pakka står rett når lokket går.
      if (!fasit) vri += dt * (.5 + (m0?.f === 1 ? m0.pris / TAK : 0) * 1.6); else vri = mot(vri, Math.round(vri / (Math.PI / 2)) * Math.PI / 2, dt, 4); skive.rotation.y = vri;
      pakke.rotation.z = Math.sin(tid * 36) * uro * uro * .05; pakke.position.y = .19 + Math.abs(Math.sin(tid * 21)) * uro * uro * .22; lokk.position.y = 2.35 + Math.abs(Math.sin(tid * 27)) * uro * .16;
      if (uro > .3 && Math.random() < dt * 40 * uro) gnist(V3((Math.random() - .5) * 2.6, GULV + 2.4 * PS, Z + 1.3), 1, ['#ffe27a', '#ffffff'], { fart: 1.5, opp: 3, liv: .7 });
      if (jag) {
        const u = tid - apnet, o = klem(u / .7), w = sprett(klem((u - .1) / .8)), kull = fasit.v < 0; lokk.position.set(2.9 * o, 2.35 + Math.sin(o * Math.PI * .7) * 3 - (u > .7 ? (u - .7) ** 2 * 14 : 0), -2.4 * o); lokk.rotation.set(-1.1 * o, 0, -1.5 * o - u * .6); lokk.visible = u < 1.3;
        innhold.scale.setScalar(Math.max(.01, w * 1.35 * PS)); innhold.position.y = GULV + 1.2 * PS + w * .85 * PS + (kull ? 0 : Math.sin(tid * 1.8) * .1); innhold.rotation.y = kull ? .3 : fasit.v < 400 ? Math.sin(tid * 1.3) * .5 : tid * .9; k.stegSkrift(verdi); straale.material.uniforms.a.value = klem(u * 2) * .2;
        if (!kull && fasit.v >= 400 && (regnTid -= dt) < 0) { regnTid = .07; k.sprut(V3((Math.random() - .5) * 17, 11, Z + (Math.random() - .3) * 6), 1, { farger: ['#ffc928', '#fff2c0'], fart: .6, opp: 0, liv: 3.6, tyngde: 1.8, str: .3, glod: 2.2 }); }
        if (kull && (regnTid -= dt) < 0) { regnTid = .09; k.sprut(V3((Math.random() - .5) * 1.8, GULV + 3.4 * PS, Z), 1, { farger: ['#2a2230', '#4a4352'], fart: .4, opp: 1.6, liv: 2.6, tyngde: -.5, str: 1, glod: .8 }); }
      }
      // Pærene
      const n = m0 && !fasit ? m0.f === 0 ? -1 : m0.pris / TAK * NP : -1, tapt = jag && fasit.v < 0; for (let i = 0; i < NP; i++) paerer.setColorAt(i, kf.copy(n >= 0 ? (i < n ? (n > NP * .7 ? rodt : pa) : av) : (i + Math.floor(tid * (uro ? 16 : 5))) % 4 < 2 ? (tapt ? rodt : pa) : av)); paerer.instanceColor.needsUpdate = true;
      dunk = Math.max(0, dunk - dt * 3); tallene.scale.setScalar(2.05 * (1 + dunk * .16));
      // Klubba: henger klar over blokka og smeller ned
      const u = tid - slagTid, ned = u < .1 ? u / .1 : u < .3 ? 1 : Math.max(0, 1 - (u - .3) / .4), klar = m0?.f === 2 && !fasit ? 1 : 0; arm.rotation.set(-2.5 + ned * 1.45 + (klar ? 0 : 1.0 + Math.sin(tid * 3.1) * .16), 0, -.12); arm2.rotation.set(klar ? -.5 : -.9 + Math.sin(tid * 2.3) * .4, 0, .5 + Math.sin(tid * 1.9) * .25);
      if (slagTid > 0 && u < .13 && u + dt >= .13) gnist(V3(BOD[0] - .5, 2.95, BOD[2] + .5), 26, ['#ffe27a', '#ffffff', '#ffb02e'], { fart: 4, opp: 3, liv: .6 });
      hode.rotation.set(Math.sin(tid * 8) * (klar ? .02 : .06), Math.sin(tid * 1.1) * .4 - .1, 0); indre.position.y = Math.abs(Math.sin(tid * 4)) * .04 - ned * .05;
      // Spadene
      let c = 0; for (const a of k.liste()) { const s = st.get(a.p.pid); if (!s) continue; s.v = mot(s.v || 0, s.s === 1 && !fasit ? 1 : 0, dt, 12); if (s.v < .03 || c >= 40) continue; a.sk.rot.updateWorldMatrix(true, true); M2.compose(hand, Q0, SK.setScalar(s.v)); M.multiplyMatrices((a.sk.ah).matrixWorld, M2); SK.set(-1, 1, 1); M.scale(SK); spader.setMatrixAt(c++, M); } spader.count = c; spader.instanceMatrix.needsUpdate = true;
      rop = rop.filter(r => { const u = (tid - r.t) / 1.7; if (u >= 1 || fasit) { G.remove(r.s); r.s.material.map.dispose(); r.s.material.dispose(); return false; } const s = sprett(klem(u * 5)) * 1.25; r.s.scale.set(r.b * s, r.h * s, 1); r.s.position.copy(r.a.sk.pos).add(V3(0, 3.3 * SKALA + u * .8, .3)); return true; });
    },
  };
};
