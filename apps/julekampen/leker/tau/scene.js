// Snøbanen på torget: to lag i hver sin ende av tauet, en råk full av isvann i midten, og en snømann som slår takten.
import { slag, mot, naermest, INN } from './takt.js';
const Z0 = 1.2, GULV = .47, D = 1.75, FORAN = 4, ZB = -2.15, PAUSE = 4300, VANN = .16;
const FARGE = ['#ff3048', '#1fc06a'], glatt = x => (x = Math.max(0, Math.min(1, x))) * x * (3 - 2 * x), klem = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export default (k, S) => {
  const { T, V3, mat, del, smelt, deler, gruppe } = k, lag = S.spor.lek.lag, fig = new Map(), mesh = (g, m = mat, skygge = true) => { const x = new T.Mesh(g, m); x.castShadow = x.receiveShadow = skygge; gruppe.add(x); return x; };
  // --- Hvem står hvor: forrest nærmest råken, store lag får to tau ---
  const lagene = [0, 1].map(g => Object.keys(lag).filter(p => lag[p] === g)), storst = Math.max(...lagene.map(l => l.length)), rader = storst > 7 ? 2 : 1, per = Math.ceil(storst / rader), skala = rader === 1 ? (per > 5 ? .95 : 1.08) : per > 7 ? .78 : .92, dx = 1.06 * skala, BAK = FORAN + (per - 1) * dx, H = GULV + .66 * skala;
  lagene.forEach((l, g) => l.forEach((p, i) => { const sg = g ? 1 : -1, rad = i % rader, nr = Math.floor(i / rader); fig.set(p, { p, g, sg, rad, nr, i, x0: sg * (FORAN + nr * dx + rad * dx * .5), z0: (rad ? ZB : 0) - .42 * skala, drag: 0, skli: 0, lene: .3, rz: 0, px: 0, py: GULV, pz: 0, rekke: 0, fart: .85 + (i * 37 % 10) / 33 }); }));
  // --- Banen, tromma og pynten ---
  const bane = mesh(deler.tau_bane); bane.position.set(0, 0, Z0); const sno = mesh(deler.tau_snomann); sno.position.set(0, .1, Z0 - 5.1);
  const tromme = mesh(deler.tau_tromme); tromme.position.set(0, 1.5, Z0 - 3.35); const armer = [-1, 1].map(s => { const a = mesh(deler.tau_arm); a.position.set(s * .74, 2.62, Z0 - 4.75); a.rotation.y = -s * .3; a.scale.setScalar(1.12); return a; });
  const bmat = c => new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(1.7), transparent: true, depthWrite: false }), ring = mesh(new T.TorusGeometry(1.22, .085, 8, 56), bmat('#ffc21c'), false); ring.position.set(0, 1.56, Z0 - 3.3); ring.rotation.x = -Math.PI / 2 + .62;
  const FX = Math.min(9.5, FORAN + 1 + (per - 1) * dx * .5), stjerneAv = new T.MeshStandardMaterial({ color: '#4a1626', roughness: .7 }), stjernePaa = new T.MeshStandardMaterial({ color: '#ffc928', emissive: '#ffb300', emissiveIntensity: 1.1, roughness: .35 });
  const stjerner = [0, 1].map(g => { const f = mesh(deler['tau_flagg' + g]); f.position.set((g ? 1 : -1) * FX, .1, Z0 - 4.7); f.scale.setScalar(.86); return [-1, 1].map(s => { const m = mesh(k.stjerneGeo, stjerneAv); m.scale.setScalar(.27); m.position.set(f.position.x + s * .36, 3.25, Z0 - 4.42); return m; }); });
  // --- Vannet i råken, med isbiter som dupper ---
  const vann = mesh(new T.CircleGeometry(2.05, 40).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: { t: k.vannTid, uro: { value: 0 } }, vertexShader: 'varying vec3 w;varying vec2 q;void main(){q=position.xz;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: k.ut(`varying vec3 w;varying vec2 q;uniform float t,uro;void main(){float r=length(q);vec3 n=normalize(vec3(sin(q.x*5.+t*1.6)+sin(q.y*8.-t*2.)*.6+uro*sin(r*14.-t*13.)*q.x*2.,5.,cos(q.y*5.+t*1.3)+sin(q.x*9.+t)*.5+uro*sin(r*14.-t*13.)*q.y*2.));vec3 v=normalize(cameraPosition-w),e=reflect(-v,n);float f=pow(1.-max(dot(n,v),0.),3.);vec3 c=mix(vec3(.006,.07,.17),vec3(.03,.24,.42),smoothstep(.5,2.,r));c+=vec3(.25,.55,.8)*f*.55+vec3(1.,.95,.8)*pow(max(dot(e,normalize(vec3(-.42,.6,-.5))),0.),40.)*.9;c+=vec3(.6,.85,1.)*uro*.35*smoothstep(.6,1.,sin(r*14.-t*13.));gl_FragColor=vec4(c,1.);}`) }), false); vann.position.set(0, VANN, Z0);
  const biter = [[-.9, .7, .34], [.8, -.7, .28], [.5, 1, .22], [-.7, -.9, .25]].map(([x, z, s], i) => { const m = mesh(del(new T.BoxGeometry(1.5, .6, 1.1, 1, 1, 1), '#bfe6ff', [0, 0, 0], s, [0, i, 0], 1.12)); m.position.set(x, VANN, Z0 + z); m.userData = { x, z, i }; return m; });
  // --- Tauet: et snodd rør som regnes ut på nytt hvert bilde ---
  const LEN = BAK + 3.1, tett = k.kvalitet > 1 ? 7 : 13, N = Math.ceil(LEN * 2 * tett), M = 10, R = .135 * Math.max(.85, skala);
  const lagTau = rad => {
    const p = new Float32Array((N + 1) * M * 3), n = new Float32Array(p.length), c = new Float32Array((N + 1) * M * 4), idx = [], r = new Float32Array((N + 1) * M), fa = new T.Color(), hamp = new T.Color('#f3d59a'), mork = new T.Color('#8a5426'), l = FARGE.map(f => new T.Color(f));
    for (let i = 0; i <= N; i++) for (let j = 0; j < M; j++) { const s = (i / N * 2 - 1) * LEN, fase = j / M * Math.PI * 2 + s * 4.6, u = Math.abs(Math.cos(fase * 1.5)), tråd = ((Math.floor(fase * 1.5 / Math.PI + .5) % 3) + 3) % 3, q = i * M + j; r[q] = R * (.8 + .26 * u); fa.copy(tråd === 0 && Math.abs(s) > 1 ? l[s > 0 ? 1 : 0] : hamp).lerp(mork, (1 - u) ** 2 * .7).toArray(c, q * 4); c[q * 4 + 3] = .97; if (i < N) idx.push(q, i * M + (j + 1) % M, q + M, q + M, i * M + (j + 1) % M, (i + 1) * M + (j + 1) % M); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('normal', new T.BufferAttribute(n, 3)); g.setAttribute('color', new T.BufferAttribute(c, 4)); g.setIndex(idx); const m = mesh(g); m.frustumCulled = false; return { rad, g, p, n, r, cx: new Float32Array(N + 1), cy: new Float32Array(N + 1), cz: new Float32Array(N + 1) };
  };
  const tau = Array.from({ length: rader }, (_, i) => lagTau(i)), COS = Array.from({ length: M }, (_, j) => Math.cos(j / M * Math.PI * 2)), SIN = Array.from({ length: M }, (_, j) => Math.sin(j / M * Math.PI * 2));
  let bolge = 0, slakk = .6, taux = 0, tauf = 0, tN = 0, m = null, visD = 0, slutt = 0, taper = -1, fasit = null, forJ = -1, puls = 0, uro = 0, sving = 0, svingF = 0, b0 = 0;
  const midt = V3(0, 0, 0), kant = (s, rad) => { // tauets midtlinje i avstanden s fra midten
    const a = Math.abs(s), sg = Math.sign(s), hale = glatt((a - BAK - .7 * skala) / 1.5), spenn = klem(1 - (a / (FORAN - .3)) ** 2);
    return [s + taux - sg * hale * .25, Math.max(GULV + .5 - .5 * glatt(a / 2.4), k.mot(H, GULV + .1, 1, slakk * 3 * (.35 + .65 * glatt(a / 3))) * (1 - hale) + (GULV + .08) * hale - spenn * (.1 + slakk * .2)) + bolge * Math.sin(s * 2.2 - k.tid * 30) * .075 * (1 - hale) * (.4 + spenn), Z0 + (rad ? ZB * glatt((a - .25) / 3) : 0) + hale * Math.sin((a - BAK) * 2.4 + rad) * .4 + .04];
  };
  function stegTau() {
    for (const q of tau) {
      const { cx, cy, cz, p, n, r } = q; for (let i = 0; i <= N; i++) { const a = kant((i / N * 2 - 1) * LEN, q.rad); cx[i] = a[0]; cy[i] = a[1]; cz[i] = a[2]; }
      for (let i = 0; i <= N; i++) { const a = Math.max(0, i - 1), b = Math.min(N, i + 1); let tx = cx[b] - cx[a], ty = cy[b] - cy[a], tz = cz[b] - cz[a]; const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l; const h = Math.hypot(tx, tz) || 1, bx = -tz / h, bz = tx / h, ux = -bz * ty, uy = bz * tx - bx * tz, uz = bx * ty;
        for (let j = 0; j < M; j++) { const o = (i * M + j) * 3, c = COS[j], s = SIN[j], w = r[i * M + j], X = bx * c + ux * s, Y = uy * s, Z = bz * c + uz * s; n[o] = X; n[o + 1] = Y; n[o + 2] = Z; p[o] = cx[i] + X * w; p[o + 1] = cy[i] + Y * w; p[o + 2] = cz[i] + Z * w; } }
      q.g.attributes.position.needsUpdate = q.g.attributes.normal.needsUpdate = true;
    }
    midt.set(...kant(0, 0));
  }
  const sloyfe = mesh(deler.tau_sloyfe), bjelle = mesh(deler.tau_bjelle); bjelle.scale.setScalar(1.05);
  // --- Figurene får egen holdning mens de drar ---
  const beltegeo = new T.TorusGeometry(1, .17, 8, 28).rotateX(Math.PI / 2).scale(1, 1.25, 1), belter = FARGE.map(f => new T.MeshStandardMaterial({ color: f, roughness: .5, emissive: f, emissiveIntensity: .25 })), pyntet = [];
  function klargjor(a, b) {
    if (b.a === a) return; b.a = a; const { sk } = a, orig = Object.getPrototypeOf(sk).steg, belte = new T.Mesh(beltegeo, belter[b.g]); const v = sk.kropp.geometry.attributes.position; let bx = .2, bz = .2; for (let i = 0; i < v.count; i++) if (Math.abs(v.getY(i) - .36) < .09) { bx = Math.max(bx, Math.abs(v.getX(i))); bz = Math.max(bz, Math.abs(v.getZ(i))); } belte.position.y = .36; belte.scale.set(bx * .95, .4, bz * .95); sk.indre.add(belte); pyntet.push([sk, belte]); sk.rot.rotation.order = 'ZYX';
    sk.steg = function (t, dt) {
      orig.call(this, t, dt); this.rot.rotation.z = b.rz; if (!b.hold) return void (this.av.scale.y = this.ah.scale.y = 1);
      const d = b.drag, s = b.skli; this.indre.position.y = -.03 * d; this.indre.rotation.set(.05, 0, Math.sin(t * 23 + b.i) * .02 * (1 + d)); this.av.scale.y = this.ah.scale.y = 1.22;
      this.hode.rotation.set(-.12 - d * .2 + s * .3, -b.sg * -.12, Math.sin(t * 19 + b.i) * .05 * d); this.av.rotation.set(-1.25 - d * .12, 0, .42); this.ah.rotation.set(-1.25 - d * .12, 0, -.42); if (s > .25) { this.av.rotation.set(-1.9 + Math.sin(t * 26) * .7, 0, -.6); }
    };
  }
  const skilter = [0, 1].map(g => { const s = k.skilt(['Hiv ohoi!'], true); s.visible = false; s.userData.b = [s.scale.x, s.scale.y]; gruppe.add(s); return s; }), hiv = [-9, -9];
  // --- Kameraet: nok plass til alle, og nærmere når det spisser seg til ---
  const kam = (treg = 2) => {
    const as = Math.max(1.3, k.aspekt || 1.78), halv = BAK + 1.75 * skala, dist = Math.max(11.2, halv / (Math.tan(18 * Math.PI / 180) * as)), u = Math.abs(taux) / D;
    if (fasit) { const v = fasit.vinner, l = v < 0 ? storst : lagene[v].length, b = Math.max(3.6, 2.2 + Math.ceil(l / (l > 10 ? 3 : l > 4 ? 2 : 1)) * .75), sg = v < 0 ? 0 : v ? 1 : -1, ds = Math.max(11.2, (b + 2) / (.325 * as)); return k.kamera([sg * (b * .5 + .6), 1 + ds * .33, Z0 + ds * .93], [sg * b * .5, fig.size > 8 ? 1.1 : 2.35, Z0 - .4], 36, 1.8); }
    if (slutt) { const v = k.tid - slutt; if (v < 2.9 && taper >= 0) { const sg = taper ? 1 : -1; return k.kamera([sg * 1.4, 3.7, Z0 + 8.6], [sg * .75, .8, Z0 - .3], 38, 3.2); } }
    const n = 1 - .12 * u * u; k.kamera([taux * .5, 1 + dist * .25 * n, Z0 + dist * .95 * n], [taux * .55, 2.4, Z0 - .5], 36, treg);
  };
  const hjem = b => [b.x0, Z0 + b.z0];
  // Plassene i vannet og på kanten når laget har tapt
  const plass = b => { const v = rader === 1 ? 4 : 6; if (b.i < v) { const n = Math.min(v, lagene[b.g].length), a = b.i / n * 6.28 + .8, r = n < 2 ? 0 : n < 4 ? .75 : .9; return { vann: true, x: Math.cos(a) * r * 1.2 + b.sg * .1, z: Z0 + Math.sin(a) * r * 1.05 - .1 }; } const j = b.i - v; return { x: b.sg * (2.75 + Math.floor(j / 3) * 1.05), z: Z0 + [-.3, -1.6, .9][j % 3] }; };
  const vinnerplass = b => { const n = lagene[b.g].length, r = n > 10 ? 3 : n > 4 ? 2 : 1, i = b.i; return [b.sg * (2.75 + Math.floor(i / r) * 1.24 * Math.min(1, 7 / Math.ceil(n / r)) + (i % r) * .6), Z0 + (r > 1 ? 1 : .3) - (i % r) * 1.3]; };
  function plask(x, z, stor = 1) { k.sprut(V3(x, VANN + .1, z), 70 * stor | 0, { farger: ['#ffffff', '#a8dcff', '#4f9be8'], fart: 3.2, opp: 8.5, liv: 1.4, tyngde: 14, str: .3, glod: 1.1 }); k.sprut(V3(x, VANN + .1, z), 26, { farger: ['#ffffff', '#d5efff'], fart: 6, opp: 3.5, liv: .9, tyngde: 11, str: .4, glod: 1 }); k.rist(.6); uro = 1; }
  const settStjerner = s => stjerner.forEach((l, g) => l.forEach((q, i) => { const paa = s[g] > i; if (paa && q.material !== stjernePaa) { q.material = stjernePaa; q.userData.t = k.tid; k.sprut(q.position, 30, { farger: ['#ffc928', '#fff2c0'], fart: 4, opp: 2, liv: 1, str: .2, glod: 2 }); } }));
  function nySlutt(w) { slutt = k.tid; taper = w < 0 ? -1 : 1 - w; k.slag(.6); k.rist(.5); for (const b of fig.values()) { b.sx = b.px; b.sy = b.py; b.sz = b.pz; b.srz = b.rz; b.plasket = false; } }
  return {
    spor() { kam(); k.liste().forEach(a => { const b = fig.get(a.p.pid); if (!b) { a.skjul = true; return; } klargjor(a, b); }); },
    ramme(ny) {
      const forste = !m; m = ny; tN = Math.abs(m.t - tN) > 260 ? m.t : tN + (m.t - tN) * .15; settStjerner(m.s);
      if (forste && m.w !== null) nySlutt(m.w); if (m.w === null && slutt) { slutt = 0; taper = -1; visD = m.d; }
      for (const h of m.h) {
        if (h.t === 'tak') for (const [p, q] of h.l) { const b = fig.get(p); if (!b) continue; if (q) { b.drag = Math.max(b.drag, .45 + q * .75); b.rekke++; bolge = Math.min(1, bolge + .25 + q * .2); k.sprut(V3(b.px - b.sg * .15, GULV + .05, b.pz + .25), storst > 7 ? 3 : 4 + q * 5 | 0, { farger: ['#ffffff', '#dcebff'], fart: 1.8, opp: 2.6, liv: .6, tyngde: 9, str: .22, glod: 1 }); if (q > .9) k.sprut(V3(b.px + b.sg * .4, GULV + 1.7 * skala, b.pz + .3), 3, { farger: ['#ffd23c', '#fff2c0'], fart: 1.6, opp: 2.2, liv: .7, tyngde: 3, str: .16, glod: 2 }); } else { b.skli = 1; b.rekke = 0; k.sprut(V3(b.px, GULV + .05, b.pz + .3), 12, { farger: ['#ffffff', '#bcd8ff'], fart: 2.6, opp: 2, liv: .7, tyngde: 8, str: .26, glod: 1 }); } }
        if (h.t === 'hiv') { hiv[h.g] = k.tid; k.slag(.35); bolge = 1; for (const b of fig.values()) if (b.g === h.g) b.drag = 1.3; }
        if (h.t === 'slutt') nySlutt(h.w);
      }
    },
    fasit(S) {
      if (!fasit) { fasit = S.fasit; settStjerner(fasit.s); if (!slutt) { slutt = k.tid - 2; taper = fasit.vinner < 0 ? -1 : 1 - fasit.vinner; for (const b of fig.values()) { b.sx = b.x0; b.sy = GULV; b.sz = Z0 + b.z0; b.srz = 0; b.plasket = true; } } else if (fasit.vinner >= 0 && taper !== 1 - fasit.vinner) { taper = 1 - fasit.vinner; for (const b of fig.values()) { b.sx = b.px; b.sy = b.py; b.sz = b.pz; b.srz = 0; } } b0 = k.tid; if (fasit.vinner >= 0) { k.konfetti(V3((fasit.vinner ? 1 : -1) * 3.6, 1.2, Z0), 220); k.fest(1); } }
      k.liste().forEach(a => { const b = fig.get(a.p.pid); if (b) klargjor(a, b); else a.skjul = true; }); kam();
    },
    steg(dt, tid) {
      tN += dt * 1000; const lever = m && m.w === null && !fasit, u = m ? tN - m.f : -9e3, [j, f] = m ? mot(m.d, u) : [0, 0], sl = slag(m?.d || 0), i = lever && u >= -20 && u < sl.at(-1) + 60 ? naermest(m.d, u) : -1;
      const forbi = lever && u >= 0 ? j - 1 : -1; if (forbi !== forJ) { if (forbi >= 0) puls = 1; forJ = forbi; } puls = Math.max(0, puls - dt * 4.2); bolge = Math.max(0, bolge - dt * 2.4); uro = Math.max(0, uro - dt * .55); vann.material.uniforms.uro.value = uro;
      // Snømannen slår på tromma
      const spiller = lever && u > -900 && j < sl.length; armer.forEach((a, q) => { const min = (j + q) % 2 === 0, w = min && spiller ? Math.sin(klem(f, 0, 1) ** 1.6 * Math.PI) ** .7 : .38 + Math.sin(tid * 2 + q) * .04; a.rotation.x = .56 - 1.35 * w; });
      tromme.scale.set(1 + puls * .07, 1 - puls * .12, 1 + puls * .07); sno.scale.set(1 + puls * .025, 1 - puls * .035, 1 + puls * .025); sno.rotation.z = Math.sin(tid * 1.9) * .025; sno.rotation.y = Math.sin(tid * .8) * .12;
      ring.visible = puls > .05 || (spiller && f >= 0 && f <= 1); const naa = puls > .6; ring.scale.setScalar(naa ? 1.05 + (1 - puls) * .5 : 1 + (1 - klem(f)) * 1.7); ring.material.opacity = naa ? puls : .35 + .65 * klem(f);
      // Hvor langt tauet er dratt
      const ut = slutt ? tid - slutt : 0, over = slutt && taper >= 0, opp = m && slutt && !fasit && tN > m.wt + PAUSE - 1500 && Math.max(...m.s) < 2 && m.d < 2, tilbake = opp ? glatt((tN - m.wt - PAUSE + 1500) / 1300) : 0;
      const mal = opp ? 0 : over ? (taper ? -1 : 1) * (D + 1.1 * glatt(ut / .5)) : m ? m.x * D : 0, F = opp ? 5 : slutt ? 9 : 90; tauf += ((mal - taux) * F - tauf * (slutt ? 7 : 15)) * dt; if (slutt || !m) taux = k.mot(taux, mal, dt, opp ? 4 : 8); else taux += tauf * dt;
      slakk = k.mot(slakk, slutt ? (opp ? .4 : 1) : u < -300 ? .5 : 0, dt, slutt && !opp ? 4 : 3);
      stegTau(); svingF += (-sving * 40 - tauf * 1.2 - svingF * 2.2) * dt; sving = klem(sving + svingF * dt, -1.1, 1.1); sloyfe.position.copy(midt); sloyfe.rotation.set(0, 0, -sving * .15); sloyfe.scale.setScalar(1 + puls * .1); bjelle.position.set(midt.x, midt.y - .1, midt.z); bjelle.rotation.z = sving + (slutt ? Math.sign(taux) * 1.2 * glatt((Math.abs(taux) - 1.6) / .8) : 0);
      for (const b of biter) { const { x, z, i } = b.userData; b.position.set(x + Math.sin(tid * .5 + i) * .08, VANN + Math.sin(tid * 1.7 + i * 2) * .05 + uro * Math.sin(tid * 9 + i) * .12, Z0 + z); b.rotation.set(Math.sin(tid * 1.3 + i) * .1, tid * .06 * (i % 2 ? 1 : -1), Math.sin(tid + i * 2) * .12); }
      stjerner.flat().forEach(q => { const v = q.userData.t ? k.sprett(klem((tid - q.userData.t) / .7)) : 1; q.scale.setScalar(.27 * (q.userData.t ? .6 + v * .75 : 1)); });
      skilter.forEach((s, g) => { const v = tid - hiv[g]; s.visible = v < .95; if (!s.visible) return; const q = k.sprett(klem(v / .3)) * (v > .75 ? (0.95 - v) * 5 : 1) * Math.max(1.25, BAK / 4.6); s.scale.set(s.userData.b[0] * q, s.userData.b[1] * q, 1); s.position.set((g ? 1 : -1) * (FORAN - .5 + (BAK - FORAN) * .5) + taux * .5, .75 + v * .35, Z0 + 1.7); });
      const topp = [0, 1].map(g => Math.max(0, ...lagene[g].map(p => fig.get(p).rekke)));
      for (const b of fig.values()) {
        const { a, sg } = b; if (!a || !k.spillere.has(b.p)) continue; const { sk } = a, taperen = over && b.g === taper; a.skala = skala; if (sk.rot.scale.x > skala + .3 || !b.sett) sk.rot.scale.setScalar(skala);
        b.drag = Math.max(0, b.drag - dt * 2.6); b.skli = Math.max(0, b.skli - dt * 2.2); b.hold = false; sk.modus = 'ro'; let vend = -sg * (Math.PI / 2 - .72), [x, z] = hjem(b), y = GULV, rz = 0; a.skjul = false; a.visSkilt = storst <= 6 || !!fasit && (storst <= 6 || b.g === fasit.vinner && b.i < 0);
        if (!slutt) { // drar
          b.hold = true; const klar = u < -300 ? .4 : 1, press = klem(-m?.x * sg || 0); b.lene = k.mot(b.lene, klar * (.42 + b.drag * .3 + press * .14 + (i >= INN ? puls * .06 : 0)) + b.skli * .42, dt, 16); rz = -sg * b.lene; x += taux + sg * b.drag * .13 - sg * b.skli * .22; if (b.skli > .3) y -= .02;
        } else if (taperen) {
          const p = plass(b), T0 = .1 + b.nr * .13 + b.rad * .06, T1 = .55 + b.nr * .1, v = klem((ut - T0) / T1), e = v * v * (1.6 - .6 * v); sk.modus = 'skrem';
          if (opp) { const q = klem(tilbake * 1.25 - b.nr * .05), g = glatt(q); x = p.x + (x - p.x) * g; z = p.z + (z - p.z) * g; y = (p.vann ? VANN - .78 * skala : GULV) * (1 - g) + GULV * g + Math.sin(g * Math.PI) * 1.5; rz = 0; if (p.vann && q > .15 && !b.opp) { b.opp = 1; k.sprut(V3(p.x, VANN + .2, p.z), 16, { farger: ['#ffffff', '#a8dcff'], fart: 1.6, opp: 4, liv: .9, tyngde: 11, str: .22, glod: 1 }); } }
          else { b.opp = 0; x = b.sx + (p.x - b.sx) * e; z = b.sz + (p.z - b.sz) * e; if (v < 1) { y = GULV + Math.sin(e * Math.PI) * (p.vann ? .95 : .35); rz = b.srz + (sg * 1.25 - b.srz) * glatt(v * 1.3); }
            else { const w = ut - T0 - T1; if (!b.plasket) { b.plasket = true; if (p.vann) plask(p.x, p.z); else { k.sprut(V3(p.x, GULV + .1, p.z), 40, { farger: ['#ffffff', '#dcebff'], fart: 3, opp: 4, liv: .9, tyngde: 9, str: .3, glod: 1 }); k.rist(.3); } }
              if (p.vann) { y = VANN - .78 * skala + Math.sin(tid * 2.3 + b.i * 2) * .07 - .7 * Math.exp(-w * 3.2) * Math.cos(w * 6); rz = sg * 1.25 * Math.exp(-w * 5) + Math.sin(tid * 1.8 + b.i) * .1; vend = Math.sin(b.i * 2.1) * .5; if (w > 1.2) sk.modus = fasit ? 'trist' : 'skrem'; }
              else { const opps = glatt((w - .9) / .5); y = GULV + .28 * skala * (1 - opps); rz = sg * 1.35 * (1 - opps); sk.modus = opps ? 'trist' : 'skrem'; vend = -sg * .8; } } }
        } else if (over) { // vinnerne ramler på baken, og så jubler de
          const fall = Math.sin(klem(ut / 1.05) * Math.PI), v = fasit ? glatt((tid - b0) / .9) : 0, [vx, vz] = vinnerplass(b); x = b.sx + sg * .5 * glatt(ut / .4) * (1 - tilbake) + (x - b.sx) * tilbake; x += (vx - x) * v; z += (vz - z) * v; y += Math.sin(v * Math.PI) * .7; rz = -sg * 1.12 * fall; b.hold = ut < .12; if (ut > .95) { sk.modus = opp && tilbake > .7 ? 'ro' : 'jubel'; vend = fasit ? 0 : -sg * .45; }
        } else sk.modus = fasit ? 'trist' : 'ro';
        if (!b.sett) { b.sett = 1; sk.rot.rotation.y = vend; } b.px = x; b.py = y; b.pz = z; b.rz = rz; sk.vend = vend; sk.pos.set(x, y, z); sk.mal.set(x, y, z);
        // Skiltet følger hodet, og annethvert er høyere så navnene ikke dekker hverandre
        a.loft = b.hold ? -.42 * skala + (b.nr % 2) * .52 : fasit ? (taperen ? (lagene[b.g].length === 3 ? b.i === 2 : b.i % 2) * .95 : (b.i % 2) * .15) : (b.nr % 2) * .5; if (storst > 6 && !slutt && b.rekke > 4 && b.rekke === topp[b.g] && lagene[b.g].find(p => fig.get(p).rekke === topp[b.g]) === b.p) a.visSkilt = true;
        if (taperen && !fasit && ut < 2.8) a.visSkilt = false;
      }
      this.lys.varm = 115 + puls * 95; kam(slutt ? 2.2 : 2);
    },
    rydd() { for (const [sk, belte] of pyntet) { delete sk.steg; sk.indre.remove(belte); sk.rot.rotation.order = 'XYZ'; sk.av.scale.y = sk.ah.scale.y = 1; } beltegeo.dispose(); belter.forEach(q => q.dispose()); stjerneAv.dispose(); stjernePaa.dispose(); },
    lys: { himmel: .6, mane: 1.1, front: .85, varm: 120 },
  };
};
