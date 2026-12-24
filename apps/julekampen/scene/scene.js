// Regissøren: tar imot spilltilstanden fra tv.js og iscenesetter den i 3D.
import * as T from 'three';
import { Font } from 'three/addons/loaders/FontLoader.js';
import { TextGeometry } from 'three/addons/geometries/TextGeometry.js';
import fontData from '../.gen/font.json';
import { Skikkelse, del, deler, hent, smelt, stjerneGeo } from './figurer.js';
import { spenn, kastTid, apningTid } from '/delt.js';
import { lagFilm } from './film.js';
import { lagOmgivelser, lys, mat } from './stoff.js';
import { lagVerden, ut, LOYPE, BAL, MAL, hoyde } from './verden.js';
import LEK from 'leker:scene';
import lekModeller from 'leker:modeller';

const font = new Font(fontData), V3 = (x, y, z) => new T.Vector3(x, y, z), klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sprett = x => x >= 1 ? 1 : 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;
const FARGER = ['#e8455a', '#2f6fd6', '#1d8a5b', '#8a4bc4'], nb = n => Math.round(n).toLocaleString('nb-NO');

export const forbered = skarp => Promise.all(['landsby', ...Array.from({ length: 13 }, (_, i) => (skarp ? 'xfig' : 'fig') + i)].map(n => hent(`/${n}.glb`)).concat(lekModeller.map(hent)));
export function lagScene(vert, { former, fjern, giOpp, kvalitet, firek }) {
  const rolig = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const r = new T.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.15; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  vert.append(r.domElement);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(38, 16 / 9, .5, 900);
  scene.fog = new T.FogExp2('#141a48', .0072); scene.add(cam); // lag 1: navneskilt og tekst, tegnes skarpt oppå det ferdige bildet. Lag 2: ringer og lysstråler, som ikke speiles i isen
  scene.environment = lagOmgivelser(r); scene.environmentIntensity = .5; const film = lagFilm(r);
  const V = lagVerden(scene);

  // Hovedlys med skygge fra venstre, mykt fyll fra høyre, og kaldt månelys bakfra som tegner en lys kant rundt figurene.
  const himmellys = new T.HemisphereLight('#8ea6ff', '#6a5a86', .4), mane = new T.DirectionalLight('#ffe6c8', 1.9), varm = new T.PointLight('#ffb35c', 260, 46, 1.7), front = new T.DirectionalLight('#ffc9a0', .4), kant = new T.DirectionalLight('#8fb0ff', 2.4);
  mane.castShadow = true; mane.shadow.mapSize.set(2048, 2048); mane.shadow.bias = -.0006; mane.shadow.normalBias = .04;
  Object.assign(mane.shadow.camera, { left: -24, right: 24, top: 20, bottom: -20, near: 5, far: 110 });
  scene.add(himmellys, mane, mane.target, varm, front, front.target, kant, kant.target); for (const l of [himmellys, mane, varm, front, kant]) l.layers.enable(1); // lyser også på det som tegnes skarpt til slutt

  // --- Kvalitet: svake TV-er skrus ned trinn for trinn, og faller til slutt tilbake til 2D ---
  // På det beste nivået tegnes alt i skjermens egen oppløsning, helt opp til ekte 4K. Rekker ikke skjermkortet det, går oppløsningen ned før effektene ryker.
  const PIKSLER = [3840 * 2160, 3200 * 1800, 2560 * 1440, 1920 * 1080];
  let niva = 0, opp = 0, medFilm = false, last = kvalitet != null || !!firek, B = 1, H = 1, PR = 1;
  try { niva = kvalitet ?? (firek ? 0 : +(sessionStorage.getItem('jk-3d') || 0)); opp = firek ? 0 : +(sessionStorage.getItem('jk-opp') || 0); } catch {}
  function storrelse() {
    B = vert.clientWidth || innerWidth; H = vert.clientHeight || innerHeight;
    const tak = Math.sqrt([PIKSLER[opp], 1920 * 1080, 1280 * 720][niva] / (B * H)), pr = PR = firek && niva === 0 ? tak : Math.min([devicePixelRatio, 1, .7][niva], tak), hoy = H * pr;
    const sk = niva === 0 && hoy > 1500 ? 4096 : 2048; if (mane.shadow.mapSize.x !== sk) { mane.shadow.mapSize.set(sk, sk); mane.shadow.map?.dispose(); mane.shadow.map = null; }
    if (niva === 0) V.speil.getRenderTarget().setSize(Math.round(B * pr / 2), Math.round(hoy / 2)); V.kart.anisotropy = niva === 0 ? r.capabilities.getMaxAnisotropy() : 4;
    r.setPixelRatio(pr); r.setSize(B, H); cam.aspect = B / H; cam.updateProjectionMatrix();
    r.shadowMap.enabled = mane.castShadow = niva < 2; V.sno.geometry.setDrawRange(0, [2600, 1500, 600][niva]);
    medFilm = niva < 2; if (medFilm) film.storrelse(B * pr, hoy, { lett: niva === 1 }); cam.layers.set(0); cam.layers.enable(2); if (!medFilm) cam.layers.enable(1); dybdeTest.value = medFilm ? 1 : 0;
    V.speil.visible = niva === 0; V.niva(niva); V.skala.value = H * pr; if (S) sett(S, true);
  }

  // --- Partikler: gnister, røyk og snø som lyser mykt, og konfetti av papir som snurrer og faller ---
  const kf = new T.Color(), lagPott = (N, papir) => {
    const P = Array.from({ length: N }, () => ({ liv: 0 })), pp = new Float32Array(N * 3).fill(-999), pc = new Float32Array(N * 4), ps = new Float32Array(N * 3), g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pp, 3)); g.setAttribute('farge', new T.BufferAttribute(pc, 4)); g.setAttribute('s', new T.BufferAttribute(ps, 3));
    const m = new T.Points(g, new T.ShaderMaterial({ transparent: !papir, depthWrite: papir, uniforms: { skala: V.skala },
      vertexShader: 'attribute vec4 farge;attribute vec3 s;uniform float skala;varying vec4 c;varying vec2 w;void main(){c=farge;w=s.yz;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(s.x*skala/-m.z*1.5,1.,skala*.11);}',
      fragmentShader: ut(papir ? 'varying vec4 c;varying vec2 w;void main(){vec2 p=gl_PointCoord*2.-1.;float a=cos(w.x),b=sin(w.x),f=cos(w.y);p=mat2(a,-b,b,a)*p;p.x/=max(.12,abs(f));if(abs(p.x)>.52||abs(p.y)>.86||c.a<.03)discard;gl_FragColor=vec4(c.rgb*(f>0.?1.:.62)*(.8+.75*pow(abs(f),6.)),1.);}' : 'varying vec4 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c.rgb,c.a*smoothstep(1.,.25,d));}') }));
    m.frustumCulled = false; scene.add(m); let pi = 0;
    return { ny: () => P[pi = (pi + 1) % N], steg(dt) {
      let med = 0; for (let i = 0; i < N; i++) {
        const q = P[i]; if (q.liv <= 0) { if (ps[i * 3]) { ps[i * 3] = 0; pp[i * 3 + 1] = -999; med = 1; } continue; } med = 1;
        q.liv -= dt; q.vy -= q.g * dt; const b = q.br ** (dt * 60); q.vx *= b; q.vy *= b; q.vz *= b; if (papir) { q.vy = Math.max(q.vy, -2.6 - q.r2); q.vx += Math.sin(q.sn * 1.3 + q.r2 * 9) * dt * 3; q.sn += q.sv * dt; q.ro += q.sv * .22 * dt; if (q.y < .06 && q.vy < 0 && q.y > -1) { q.y = .06; q.vx = q.vz = q.vy = 0; q.sv *= .8; } } q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
        pp[i * 3] = q.x; pp[i * 3 + 1] = q.y; pp[i * 3 + 2] = q.z; ps[i * 3] = papir ? q.s * Math.min(1, q.liv * 2.5) : q.s; ps[i * 3 + 1] = q.ro || 0; ps[i * 3 + 2] = q.sn || 0; pc[i * 4] = q.r; pc[i * 4 + 1] = q.gr; pc[i * 4 + 2] = q.b; pc[i * 4 + 3] = klem(q.liv / q.max * 2);
      }
      m.visible = !!med; if (med) for (const k of ['position', 'farge', 's']) g.attributes[k].needsUpdate = true;
    } };
  }, glo = lagPott(1500, false), papir = lagPott(1100, true);
  function sprut(p, n, o = {}) {
    const { farger = ['#ff4458', '#ffc928', '#4aa3ff', '#3fe08c', '#ffffff'], fart = 7, opp = 5, liv = 2, tyngde = 8, str = .2, glod = 1.2, spre = .2, brems = .985 } = o, konf = o.papir ?? (!o.farger && opp >= 4), pott = konf ? papir : glo;
    for (let i = 0; i < n; i++) {
      const q = pott.ny(), a = Math.random() * 6.283, u = Math.random() * 2 - 1, w = Math.sqrt(1 - u * u), f = fart * (.4 + Math.random() * .6);
      kf.set(farger[i % farger.length]).multiplyScalar(konf ? .9 : glod);
      Object.assign(q, { x: p.x + (Math.random() - .5) * spre, y: p.y + (Math.random() - .5) * spre, z: p.z + (Math.random() - .5) * spre, vx: Math.cos(a) * w * f, vy: u * f + opp, vz: Math.sin(a) * w * f, liv, max: liv * (.7 + Math.random() * .3) * (konf ? 1.5 : 1), g: tyngde, s: str * (.6 + Math.random() * .8) * (konf ? 1.25 : 1), r: kf.r, gr: kf.g, b: kf.b, br: brems, sn: Math.random() * 6, sv: 5 + Math.random() * 9, ro: Math.random() * 6, r2: Math.random() }); q.liv = q.max;
    }
  }
  const stegP = dt => { glo.steg(dt); papir.steg(dt); };

  // --- 3D-bokstaver med snø på toppen ---
  const bokstavLager = {};
  function bokstav(t) {
    if (bokstavLager[t]) return bokstavLager[t];
    const g = new TextGeometry(t, { font, size: 1, depth: .28, curveSegments: 9, bevelEnabled: true, bevelThickness: .06, bevelSize: .035, bevelSegments: 4 }), n = g.attributes.normal, c = new Float32Array(n.count * 3), gul = new T.Color('#ffbe14'), rod = new T.Color('#b0142c'), sno = new T.Color('#ffffff');
    for (let i = 0; i < n.count; i++) (n.getY(i) > .55 ? sno : n.getZ(i) > .45 ? gul : rod).toArray(c, i * 3);
    g.setAttribute('color', new T.BufferAttribute(c, 3)); g.computeBoundingBox(); g.userData.b = fontData.glyphs[t].ha / fontData.resolution; return bokstavLager[t] = g;
  }
  const skriftMat = lys(new T.MeshStandardMaterial({ vertexColors: true, roughness: .16 }), .35, { filt: .5 });
  { const f0 = skriftMat.onBeforeCompile; skriftMat.onBeforeCompile = s => { f0(s); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{ float g = step(vColor.b, .2) * step(.3, vColor.g); diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(.72,.17,.004), vec3(1.,.62,.05), smoothstep(-.12, .62, vOP.y)), g); }'); }; skriftMat.customProgramCacheKey = () => 'skrift'; } // gullet er mørkt nederst og lyst øverst, som på en ordentlig kinoplakat
  skriftMat.defines = { ...skriftMat.defines, GLANS: 'vec2(.7, 1.1)' }; // tittelen skal være lesbar også når alle lyskasterne står på den
  const flyt = []; // bokstavene som er i lufta, så kameraet kan holde dem skarpe
  function skrift(tekst, start = 0) {
    const g = new T.Group(); let x = 0; g.userData.b = [];
    for (const t of tekst) { const geo = t === ' ' ? null : bokstav(t); if (geo) { const m = new T.Mesh(geo, skriftMat); m.castShadow = true; m.position.x = x; g.add(m); g.userData.b.push(m); } x += geo ? geo.userData.b * 1.02 : .32; }
    g.children.forEach(m => m.position.x -= x / 2); g.userData.w = x; g.userData.t0 = tid + start; flyt.push(g); if (flyt.length > 40) flyt.splice(0, flyt.length, ...flyt.filter(q => q.parent || q === g)); return g;
  }
  function stegSkrift(g) { g.userData.b.forEach((m, i) => { const u = klem((tid - g.userData.t0 - i * .06) / .7), s = sprett(u); m.position.y = (1 - s) * 7 + Math.sin(tid * 1.8 + i * .5) * .035; m.rotation.set((1 - u) * 1.4, Math.sin(tid * 1.1 + i * .35) * .09, (1 - s) * (i % 2 ? .6 : -.6)); m.visible = u > 0; }); }

  // --- Navneskilt ---
  // Skiltene tegnes etter kameraets uskarphet, så de alltid er lette å lese. De ser i dybdebildet om noe står foran dem.
  const dybdeTest = { value: 0 }; function bakTing(m) { m.onBeforeCompile = s => { s.uniforms.tD = film.dybde.tD; s.uniforms.nf = film.dybde.nf; s.uniforms.resD = film.dybde.res; s.uniforms.paaD = dybdeTest; s.vertexShader = s.vertexShader.replace('void main() {', 'varying float vZ;void main() {').replace('#include <fog_vertex>', '#include <fog_vertex>\nvZ=-mvPosition.z;'); s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform sampler2D tD;uniform vec2 nf,resD;uniform float paaD;varying float vZ;void main() {\nif(paaD>.5){float z=texture2D(tD,gl_FragCoord.xy/resD).r*2.-1.;if(2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x))<vZ-.5)discard;}'); }; m.customProgramCacheKey = () => 'skilt'; return m; }
  function skilt(linjer, gull, over) { // over: adjektivet, lite og gyllent over navnet
    const c = document.createElement('canvas'), x = c.getContext('2d'), o = over ? 38 : 0, FO = '800 37px Figtree,sans-serif'; const hs = (linjer.length > 1 ? 150 : 84) + o; c.height = hs * 2; const f = i => i ? "400 60px 'Titan One',sans-serif" : "800 48px Figtree,sans-serif";
    const w = Math.max(...linjer.map((l, i) => { x.font = f(i); return x.measureText(l).width; }), over ? (x.font = FO, x.measureText(over).width) : 0) + 52; c.width = Math.ceil(w) * 2; x.scale(2, 2);
    x.fillStyle = gull ? '#ffc928' : '#10143c'; x.beginPath(); x.roundRect(2, 2, w - 4, hs - 4, 34); x.fill(); x.textAlign = 'center'; x.textBaseline = 'middle';
    linjer.forEach((l, i) => { x.font = f(i); x.fillStyle = gull ? '#1c1430' : i ? '#ffc928' : '#fff'; x.fillText(l, w / 2, o + (i ? 106 : linjer.length > 1 ? 42 : 44)); }); if (over) { x.font = FO; x.fillStyle = gull ? '#8a3300' : '#ffd96a'; x.fillText(over, w / 2, 36); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(bakTing(new T.SpriteMaterial({ map: t, depthWrite: false, fog: false, toneMapped: false }))); s.userData.w = c.width / 2; s.userData.h = hs; t.anisotropy = 4; s.scale.set(c.width / 168 * .42, hs / 84 * .42, 1); s.renderOrder = 5; return s;
  }
  const kast = o => o.traverse(x => { if (x.isSprite) { x.material.map?.dispose(); x.material.dispose(); } });

  // --- Spillere ---
  const spillere = new Map(), ringGeo = new T.TorusGeometry(.56, .06, 8, 32).rotateX(Math.PI / 2), ringMat = new T.MeshBasicMaterial({ color: new T.Color('#ffc928').multiplyScalar(1.6) });
  function settSkilt(a, linjer, gull, over = '') { const n = linjer.join('|') + gull + over; if (a.sn === n) return; a.sn = n; if (a.skilt) { a.sk.rot.parent && scene.remove(a.skilt); kast(a.skilt); } a.skilt = skilt(linjer, gull, over); a.skilt.layers.set(1); scene.add(a.skilt); }
  function synk(liste) {
    const ids = new Set(liste.map(p => p.pid));
    for (const [id, a] of spillere) if (!ids.has(id)) { sprut(a.sk.pos.clone().add(V3(0, 1, 0)), 40, { farger: ['#ffffff', '#cfe0ff'], fart: 4, opp: 2 }); scene.remove(a.sk.rot, a.skilt, a.ring, a.slede); kast(a.skilt); spillere.delete(id); }
    for (const p of liste) {
      let a = spillere.get(p.pid);
      if (!a) {
        a = { sk: new Skikkelse(p.fig), ny: true, ring: new T.Mesh(ringGeo, ringMat), slede: new T.Mesh(deler.slede, mat) }; a.sk.pid = p.pid; a.ring.layers.set(2); a.ring.visible = a.slede.visible = false; a.slede.castShadow = true;
        a.sk.rot.traverse(o => o.userData.pid = p.pid); scene.add(a.sk.rot, a.ring, a.slede); spillere.set(p.pid, a); a.sk.fall = rolig ? 0 : 13 + Math.random() * 3; a.sk.fart = 7;
      }
      if (p.svart && !a.p?.svart && S?.fase !== 'lobby') a.sk.hoppOpp(5.5);
      a.p = p;
    }
  }
  const verdt = new Skikkelse(0, { mik: true }), kjempe = new Skikkelse(0); scene.add(verdt.rot, kjempe.rot); verdt.rot.scale.setScalar(1.35); verdt.modus = 'prat'; verdt.pos.set(-30, 0, -4); verdt.fart = 9;
  kjempe.rot.scale.setScalar(30); kjempe.rot.visible = false; kjempe.rot.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; });

  // Vakten i «Nissen snur seg», med et rødt blikk, og Kullnissen som gjemmer seg i gavene.
  const vakt = new Skikkelse(0), kull = new Skikkelse(12), VS = 3.1, LX = x => MAL - 20 + x * 20;
  vakt.rot.scale.setScalar(VS); kull.rot.scale.setScalar(2.3); vakt.rot.visible = kull.rot.visible = false; scene.add(vakt.rot, kull.rot); vakt.pos.set(MAL + 6.5, 0, LOYPE - 1); vakt.mal.copy(vakt.pos);
  const blikk = new T.Mesh(new T.ConeGeometry(8, 30, 40, 1, true).translate(0, -15, 0).rotateZ(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { a: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: ut('varying vec2 u;uniform float a;void main(){gl_FragColor=vec4(vec3(1.,.07,.05)*a*(.05+.4*u.y*u.y),1.);}') })); blikk.position.set(MAL + 5.6, 4.1, LOYPE - 1); blikk.rotation.z = .1; scene.add(blikk);
  let lysS = 'fri', ryst = 0, slag = 0;
  function lysNytt(m) {
    if (S?.type !== 'lys' || S.fase !== 'spor') return; if (m.s !== lysS && m.s === 'snudd') ryst = Math.max(ryst, .5); lysS = m.s;
    for (const [id, x] of Object.entries(m.x)) { const a = spillere.get(id); if (a) { a.sk.mal.x = LX(x) + (x >= 1 ? 2.2 : 0); a.sk.fart = a.kastes > tid ? 15 : 3.6; } }
    for (const id of m.tatt) { const a = spillere.get(id); if (!a) continue; a.kastes = tid + 1.2; a.sk.fart = 15; a.sk.hoppOpp(8); a.sk.modus = 'skrem'; ryst = 1; sprut(a.sk.pos.clone().add(V3(0, .5, 0)), 45, { farger: ['#ffffff', '#ff8a7a'], fart: 5, opp: 4, liv: 1.1, str: .26 }); }
    for (const id of m.mal) { const a = spillere.get(id); if (a) { a.sk.modus = 'jubel'; slag = .6; sprut(a.sk.pos.clone().add(V3(0, 1.4, 0)), 70, { opp: 7, liv: 2.4 }); } }
  }

  // --- Rekvisitter ---
  const gaver = FARGER.map((f, i) => {
    const g = new T.Group(), b = new T.Mesh(deler['gave' + i], mat), l = new T.Mesh(deler['lokk' + i], mat);
    b.castShadow = b.receiveShadow = l.castShadow = true; l.position.y = 2.5;
    const merke = new T.Mesh(new T.PlaneGeometry(1.35, 1.35), new T.MeshBasicMaterial({ transparent: true, color: '#fff', opacity: 0 })); merke.position.set(.42, 1.22, 1.34);
    const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 512; c.getContext('2d').drawImage(im, 16, 16, 480, 480); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; merke.material.map = t; merke.material.opacity = 1; merke.material.needsUpdate = true; }; im.src = 'data:image/svg+xml,' + encodeURIComponent(former[i]);
    const strale = new T.Mesh(new T.CylinderGeometry(3.4, 1.1, 11, 28, 1, true).translate(0, 5.5, 0), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { a: { value: 0 }, t: V.tid }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: ut('varying vec2 u;uniform float a,t;void main(){float s=.6+.4*sin(u.x*50.+t*2.);gl_FragColor=vec4(vec3(1.,.8,.35)*pow(clamp(1.-u.y,0.,1.),1.6)*a*s,1.);}') })); strale.position.y = 2.2;
    const st = new T.Mesh(stjerneGeo, new T.MeshBasicMaterial({ color: new T.Color('#ffd257').multiplyScalar(1.7) })); st.position.y = 2; st.visible = false;
    g.add(b, l, merke, strale, st); g.visible = false; scene.add(g); return { g, l, st, strale, apen: -1, feil: false, inn: 0, hopp: 0 };
  });
  const midler = new T.Group(); scene.add(midler); // tømmes ved hvert sceneskifte
  const pall = [];
  const PALL = 3.5; // høyden på den høyeste søyla når stillingen vises. Navneskiltet over må gå klar av tittelen, også når alle ligger likt
  let skrifter = [], S = null, nokkel = '', tid = 0, faseTid = 0, tapp = {}, bilde, fest = 0, neste = {}, sledeSlutt = null, kast_ = [], slipp = [], avslort = true, forP = {};

  // Det kameraet er stilt inn på akkurat nå: skarphet, lysstyrke, farger og blitz.
  const FO = { fokus: 20, bredde: 6, styrke: 1, eks: 1.15, metning: 1.08, vig: .5, toning: new T.Color(1, 1, 1), blaff: new T.Vector4(1, 1, 1, 0) }, BF = new T.Color();
  function blink(farge = '#fff6e0', styrke = .55) { BF.set(farge); FO.blaff.set(BF.r, BF.g, BF.b, Math.max(FO.blaff.w, styrke * (rolig ? .25 : 1))); }

  // --- Kamera ---
  const kp = V3(0, 9, 34), kl = V3(0, 3, 0); let kfov = 38;
  let skyvX = 0; const sett3 = (p, l, fov = 38, treg = 2.4) => { bilde = { p: V3(p[0] + skyvX, p[1], p[2]), l: V3(l[0] + skyvX, l[1], l[2]), fov, treg }; };
  // Halve bildebredden ved en gitt dybde, så ting kan plasseres etter svarkortene på skjermen.
  const halvB = z => { const d = bilde.p.distanceTo(bilde.l), a = Math.abs(bilde.p.z - z); return a * Math.tan(bilde.fov * Math.PI / 360) * cam.aspect * (d > 0 ? 1 : 1); };

  // --- Mynter som flyr fra en til en annen, sjetonger og lyskastere: felles rekvisitter for alt som stjeles og satses ---
  const skive = (r1, h) => new T.CylinderGeometry(r1, r1, h, 40).rotateX(Math.PI / 2), kantring = z => del(new T.TorusGeometry(.375, .05, 8, 40), '#ffdf7a', [0, 0, z]);
  deler.mynt ||= smelt([del(skive(.42, .11), '#ffc93c'), kantring(.055), kantring(-.055), del(stjerneGeo, '#ffe28a', [0, 0, .05], .21), del(stjerneGeo, '#ffe28a', [0, 0, -.05], .21)]);
  ['#e8455a', '#2f6fd6', '#1d8a5b', '#8a4bc4', '#1c1430', '#e0a010'].forEach((f, i) => { deler['sjetong' + i] ||= smelt([del(new T.CylinderGeometry(.5, .5, .15, 40), f), ...Array.from({ length: 8 }, (_, j) => del(new T.BoxGeometry(.13, .156, .17), '#fff8ea', [Math.sin(j * Math.PI / 4) * .44, 0, Math.cos(j * Math.PI / 4) * .44], 1, [0, j * Math.PI / 4, 0])), del(new T.CylinderGeometry(.3, .3, .17, 32), '#fff8ea'), del(stjerneGeo, f, [0, .07, 0], .2, [-Math.PI / 2, 0, 0])]); });
  const MN = 180, myntM = new T.InstancedMesh(deler.mynt, mat, MN), MY = Array.from({ length: MN }, () => null), MO = new T.Object3D(); let myntNr = 0; myntM.castShadow = true; myntM.frustumCulled = false; myntM.visible = false; scene.add(myntM);
  const sted = x => x.sk ? V3(x.sk.pos.x, x.sk.pos.y + 1.25 * (x.skala ?? 1), x.sk.pos.z + .2) : x;
  function mynter(fra, til, n = 14, { tid: varer = .85, spre = .8, hoyde: bue = 3, mellom = .045, str = .6 } = {}) {
    n = Math.min(n, 60); for (let i = 0; i < n; i++) MY[myntNr = (myntNr + 1) % MN] = { fra, til, t0: tid + i * mellom, v: varer * (.9 + Math.random() * .2), d: V3((Math.random() - .5) * spre, (Math.random() - .5) * spre, (Math.random() - .5) * spre), h: bue * (.7 + Math.random() * .6), s: str, r: Math.random() * 6 };
    return (n - 1) * mellom + varer;
  }
  function stegMynter() { // bare myntene som er i lufta, tegnes. Alle 180 på én gang var tyngre enn hele landsbyen
    let n = 0; for (let i = 0; i < MN; i++) {
      const q = MY[i]; if (!q) continue; const u = (tid - q.t0) / q.v;
      if (u >= 1) { const b = sted(q.til); MY[i] = null; if (q.til.sk) q.til.sk.trykk = Math.max(q.til.sk.trykk || 0, .4); sprut(b, 3, { farger: ['#ffc928', '#fff2c0'], fart: 2.6, opp: 2, liv: .5, str: .16, glod: 2.2 }); }
      else if (u > 0) { const e = u * u * (3 - 2 * u), a = sted(q.fra), b = sted(q.til); MO.position.lerpVectors(a, b, e).addScaledVector(q.d, Math.sin(u * Math.PI) + (1 - u) * .5); MO.position.y += Math.sin(u * Math.PI) * q.h; MO.rotation.set(tid * 7 + q.r, tid * 9 + q.r, 0); MO.scale.setScalar(q.s * Math.min(1, u * 8)); MO.updateMatrix(); myntM.setMatrixAt(n++, MO.matrix); } }
    myntM.count = n; myntM.visible = n > 0; if (n) myntM.instanceMatrix.needsUpdate = true;
  }
  // Fire lyskastere fra riggen. Kjegla er synlig i lufta, og det faller en lyssirkel på gulvet.
  const kastere = [[-10, 16, 9], [10, 16, 9], [-8, 17, -7], [8, 17, -7]].map(p => {
    const u = { a: { value: 0 }, f: { value: new T.Color('#fff2cf') } }, o = { transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: u, vertexShader: 'varying vec2 u;varying vec3 n,w;void main(){u=uv;vec4 m=modelViewMatrix*vec4(position,1.);n=normalMatrix*vec3(normal.x,0.,normal.z);w=-m.xyz;gl_Position=projectionMatrix*m;}' };
    const kjegle = new T.Mesh(new T.CylinderGeometry(1, .06, 1, 40, 1, true).translate(0, .5, 0), new T.ShaderMaterial({ ...o, fragmentShader: ut('varying vec2 u;varying vec3 n,w;uniform float a;uniform vec3 f;void main(){float k=abs(dot(normalize(n),normalize(w)));gl_FragColor=vec4(f*a*(.05+.42*pow(1.-u.y,1.4))*smoothstep(.02,.75,k)*k,1.);}') })), flekk = new T.Mesh(new T.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new T.ShaderMaterial({ ...o, fragmentShader: ut('varying vec2 u;uniform float a;uniform vec3 f;void main(){float d=length(u-.5)*2.;gl_FragColor=vec4(f*a*.26*smoothstep(1.,.55,d),1.);}') }));
    const g = new T.Group(); g.add(kjegle, flekk); g.visible = false; g.traverse(x => { x.frustumCulled = false; x.layers.set(2); }); scene.add(g); return { p: V3(...p), g, kjegle, flekk, u, mal: null, styrke: 0, til: 0, bredde: 1.5, x: V3(0, 0, 0) };
  });
  const ektelys = [0, 1].map(() => { const l = new T.SpotLight('#fff2cf', 0, 0, .12, .45, 0); l.layers.enable(1); scene.add(l, l.target); return l; }); // de to fremste kaster ekte lys på figurene
  const YOPP = V3(0, 1, 0), KR = V3(0, 0, 0);
  function lyskaster(i, mal, { farge = '#fff2cf', styrke = 1, bredde = 1.5, fra } = {}) { const q = kastere[i % 4]; if (!mal) { q.til = 0; return; } if (q.styrke < .02) q.x.copy(mal.sk ? mal.sk.pos : mal); q.mal = mal; q.til = styrke; q.bredde = bredde; q.fra = fra ? V3(...fra) : null; q.u.f.value.set(farge); }
  function stegKastere(dt) {
    for (const [i, q] of kastere.entries()) {
      if (ektelys[i]) ektelys[i].intensity = q.styrke * 1.9;
      q.styrke += (q.til - q.styrke) * Math.min(1, dt * 7); q.g.visible = q.styrke > .01; if (!q.g.visible || !q.mal) continue; const m = q.mal.sk ? q.mal.sk.pos : q.mal; q.x.lerp(m, Math.min(1, dt * 6));
      const topp = q.fra || KR.copy(q.p).add(V3(kl.x, 0, kl.z)), d = q.x.clone().sub(topp), L = d.length(); q.kjegle.position.copy(topp); q.kjegle.scale.set(q.bredde, L, q.bredde); q.kjegle.quaternion.setFromUnitVectors(YOPP, d.divideScalar(L)); q.flekk.position.set(q.x.x, (q.mal.sk ? q.x.y : q.x.y) + .05, q.x.z); q.flekk.scale.setScalar(q.bredde * 1.15); q.u.a.value = q.styrke;
      const e = ektelys[i]; if (e) { e.position.copy(topp); e.target.position.copy(q.x).y += .8; e.angle = Math.atan(q.bredde * 1.05 / L); e.color.copy(q.u.f.value); }
    }
  }
  // Stemningen styrer både lyset og framkallingen av bildet. Settes av lekene eller regissøren og faller tilbake til vanlig ved neste fase.
  // l: himmel, hovedlys, fyll, varmt lys, kantlys. eks: lysstyrke i bildet. met: metning. ton: fargetone. vig: mørke hjørner.
  const STEMNING = {
    vanlig: { l: [1, 1, 1, 1, 1], eks: 1.15, met: 1.08, ton: [1, 1, 1], vig: .5 }, spenn: { l: [.3, .2, .3, .35, .95], eks: 1.05, met: 1, ton: [.9, .95, 1.1], vig: 1 },
    fest: { l: [1, .92, 1, 1.35, 1.3], eks: 1.16, met: 1.18, ton: [1.03, 1, .97], vig: .35 }, ran: { l: [.35, .24, .35, 1.1, 1.1], farge: '#ff2a1a', eks: 1.1, met: 1.1, ton: [1.1, .9, .92], vig: .9 },
    triks: { l: [.4, .3, .5, 1.1, 1.1], farge: '#ffb52e', eks: 1.08, met: 1.1, ton: [1.06, 1, .9], vig: .95 }, gull: { l: [.7, .65, .9, 1.5, 1], farge: '#ffb52e', eks: 1.15, met: 1.12, ton: [1.07, 1, .86], vig: .6 }, morke: { l: [.12, .22, .08, .2, .8], eks: 1, met: .95, ton: [.86, .93, 1.12], vig: 1 },
    rom: { l: [.5, .8, .9, .3, 1.1], farge: '#8aa4ff', eks: 1.12, met: 1.08, ton: [.94, .97, 1.1], vig: .7 } };
  const stemF = [1, 1, 1, 1, 1]; let stem = 'vanlig', stemEgen = false, fokus = null, vis = 0, visFart = 1;
  // Lysshowet: fire fargede kastere som sveiper over scenen. Kjører av seg selv når fasiten kommer, og hele tiden på premieutdelingen.
  const VISF = ['#ff5a6e', '#ffd257', '#5ab0ff', '#5ff0a8', '#ff8ae0'], VISP = kastere.map(() => V3(0, 0, 0)); let kastEgen = false;
  function stegVis(dt) {
    if (vis <= 0) return; vis -= dt; if (kastEgen) return; const z0 = kl.z + 2.5;
    kastere.forEach((q, i) => { const f = tid * 1.5 * visFart + i * 1.9; VISP[i].set(kl.x + Math.sin(f) * 7.5, 0, z0 + Math.cos(f * .73 + i) * 3); if (vis <= .1) { q.til = 0; return; } q.mal = VISP[i]; q.fra = null; q.bredde = 1.9; q.til = .8; q.u.f.value.set(VISF[(i + Math.floor(tid * .9)) % VISF.length]); });
  }

  // --- Lekene i leker/<id>/scene.js får dette verktøyskrinet ---
  let lek = null;
  const K = { T, V3, klem, sprett, mat, del, smelt, deler, ut, hoyde, LOYPE, MAL, BAL, rolig, FARGER, nb, stjerneGeo, skaler: V.skala, vannTid: V.tid,
    kamera: (p, l, fov, treg) => sett3(p, l, fov, treg), get bilde() { return bilde; }, get aspekt() { return cam.aspect; }, halvB: z => halvB(z), klippTil: () => { kp.copy(bilde.p); kl.copy(bilde.l); kfov = bilde.fov; fokusNy = true; },
    get tid() { return tid; }, get faseTid() { return faseTid; }, get kvalitet() { return niva; }, get S() { return S; }, spenn: () => spenn(S), avslort: () => avslort,
    spillere, liste: () => liste(), rekker: (a, o) => rekker(a, o), modus: (m, f) => modus(m, f), sprut, konfetti: (p, n = 130) => sprut(p, n, { opp: 11, fart: 6, liv: 3, tyngde: 8, str: .24 }),
    rist: x => { ryst = Math.max(ryst, x); }, slag: x => { slag = Math.max(slag, x); }, fest: x => { fest = x; }, tittel: (t, o) => tittel(t, o), skrift: t => skrift(t), stegSkrift, skilt: (l, g) => { const s = skilt(l, g); s.layers.set(1); return s; },
    mot: (a, b, dt, fart = 8) => a + (b - a) * (1 - Math.exp(-dt * fart)),
    lys, mynter, lyskaster: (i, mal, o) => { kastEgen = true; lyskaster(i, mal, o); }, lysshow: (sek = 3.5, fart = 1) => { kastEgen = false; vis = sek; visFart = fart; }, blink, stemning: n => { stem = STEMNING[n] ? n : 'vanlig'; stemEgen = true; }, fokus: (p, o = {}) => { fokus = p === false ? false : p == null ? null : { p, ...o }; },
    figur: (nr, o) => { const f = new Skikkelse(nr, o); K.gruppe.add(f.rot); return f; } };
  function ryddLek() {
    if (!lek) return; lek.o.rydd?.(); scene.remove(lek.gruppe); const delt = new Set(Object.values(deler));
    lek.gruppe.traverse(x => { if (x.geometry && !delt.has(x.geometry) && !x.isSprite) x.geometry.dispose(); for (const m of [x.material].flat()) if (m && m !== mat) { m.map?.dispose(); m.dispose(); } }); lek = null;
    for (const a of spillere.values()) { a.skjul = false; a.skala = 1; a.linjer = null; a.visSkilt = true; a.loft = 0; a.sk.rot.visible = true; a.sk.rot.rotation.x = a.sk.rot.rotation.z = 0; a.sk.pos.y = Math.max(0, a.sk.pos.y); a.sk.mal.y = 0; }
  }
  function settLek(skifte) {
    const nr = [S.type, S.runde, S.q].join('|'); if (!lek) { const gruppe = new T.Group(); scene.add(gruppe); lek = { nr, gruppe }; K.gruppe = gruppe; lek.o = LEK[S.type](K, S); }
    if (S.fase === 'spor') lek.o.spor?.(S, skifte); else { lek.o.fasit?.(S, skifte); }
    if (kp.distanceTo(bilde.p) > 45) { kp.copy(bilde.p).add(V3(0, 5, 9)); kl.copy(bilde.l); fokusNy = true; }
  }
  const liste = () => [...spillere.values()], sortert = () => liste().sort((a, b) => b.p.poeng - a.p.poeng);
  function rekker(ar, { z = 3.4, dx = 1.75, dz = -1.35, y = 0, bredde = 15, vend = 0, x = 0, maksPer = 99 } = {}) {
    const n = ar.length, per = Math.min(maksPer, Math.max(1, Math.min(n, Math.ceil(n / Math.ceil(n / 11)))));
    ar.forEach((a, i) => { const rad = Math.floor(i / per), iRad = Math.min(per, n - rad * per), d = Math.min(dx, bredde / Math.max(1, iRad - 1 || 1)); a.sk.mal.set(x + (i % per - (iRad - 1) / 2) * d + (rad % 2 ? d / 2 : 0), y, z + rad * dz); a.sk.vend = vend; });
  }
  // --- Trikskortene: lyskaster på dem det gjelder, kamera nærmere, og mynter som skifter eier i det øyeblikket kortet treffer ---
  let trikset = null;
  function triks(e, treff, sek) {
    if (lek && S.fase === 'fasit' && e.k !== 'kvitt') return; triksSlutt(); const A = spillere.get(e.av), B = spillere.get(e.paa), d = Object.entries(e.d || {}).map(([p, n]) => [spillere.get(p), n]).filter(x => x[0]), ta = d.filter(x => x[1] < 0), faa = d.filter(x => x[1] > 0);
    const hvem = [...new Set([A, B, ...ta.map(x => x[0]), ...faa.map(x => x[0]), ...[e.til || [], e.vinnere || []].flat().map(p => spillere.get(p))])].filter(a => a?.sk.rot.visible); if (!hvem.length) return;
    trikset = { e, t: tid + treff, slutt: tid + sek, ta, faa, A, B, hvem, foer: hvem.map(a => [a, a.sk.modus]), bilde: { ...bilde } }; kastEgen = true; stem = ['tyv', 'robin', 'skatt', 'snylter'].includes(e.k) ? 'ran' : ['pott', 'mynt', 'lodd', 'kvitt', 'vedd', 'dobbel'].includes(e.k) ? 'triks' : 'morke'; stemEgen = true;
    const to = [B || A, A].filter(Boolean); [0, 1].forEach(i => lyskaster(i, to[i] || hvem[i], { farge: i ? '#ffd98a' : '#ffffff', bredde: 1.5 })); if (A) A.sk.modus = ['kvitt', 'mynt', 'lodd'].includes(e.k) ? 'ro' : 'jubel'; if (B) B.sk.modus = 'ro';
    if (!lek) { const xs = hvem.map(a => a.sk.pos.x), y = Math.max(...hvem.map(a => a.sk.pos.y)), x = (Math.min(...xs) + Math.max(...xs)) / 2, vidde = Math.max(...xs) - Math.min(...xs), z = hvem[0].sk.pos.z; sett3([x * .8, y + 3.1, z + Math.max(11.5, vidde * 1.05 + 7.5)], [x, y + 2.5, z], 38, 3.2); }
  }
  function stegTriks() {
    const q = trikset; if (!q) return; const { e } = q;
    if (!q.ferdig && tid >= q.t) {
      q.ferdig = true; slag = 1; ryst = Math.max(ryst, .3); const ta = q.ta.map(x => x[0]), faa = q.faa.map(x => x[0]), sum = q.faa.reduce((a, x) => a + x[1], 0) || 1, antall = n => Math.max(6, Math.min(30, Math.round(n / 28)));
      if (ta.length && faa.length && e.k !== 'vedd') { for (const [a, n] of q.ta) for (const [b, m] of q.faa) mynter(a, b, Math.ceil(antall(-n) * m / sum), { mellom: .04, spre: .9 }); }
      else { for (const [a, n] of q.faa) mynter(V3(a.sk.pos.x, a.sk.pos.y + 8.5, a.sk.pos.z), a, antall(n), { hoyde: .4, spre: 1.6 }); for (const [a, n] of q.ta) mynter(a, V3(a.sk.pos.x, a.sk.pos.y + 9, a.sk.pos.z - 2), antall(-n), { hoyde: .5, spre: 1.4 }); }
      for (const p of e.k === 'pott' ? e.til : []) { const a = spillere.get(p); if (a) { mynter(V3(a.sk.pos.x, a.sk.pos.y + 9, a.sk.pos.z), a, 50, { hoyde: .3, spre: 2.6, mellom: .03 }); a.sk.modus = 'jubel'; a.sk.hoppOpp(6); } }
      for (const a of ta) { a.sk.modus = 'trist'; a.sk.trykk = 1; } for (const a of faa) { a.sk.modus = 'jubel'; a.sk.hoppOpp(5); }
      if (e.bitt && q.A) { q.A.sk.modus = 'skrem'; q.A.sk.hoppOpp(7); if (q.B) q.B.sk.modus = 'jubel'; blink('#ff4a3a', .5); }
      if (e.k === 'storm') { const a = e.bitt ? q.A : q.B; if (a) { a.sk.modus = 'skrem'; sprut(V3(a.sk.pos.x, a.sk.pos.y + 3.4, a.sk.pos.z), 160, { farger: ['#ffffff', '#dfeaff'], fart: 3, opp: 1, liv: 2.2, tyngde: 6, str: .26, glod: 1.1 }); } }
      if (e.k === 'dobbel' && q.A) sprut(V3(q.A.sk.pos.x, q.A.sk.pos.y + 1.6, q.A.sk.pos.z + .4), 60, { farger: ['#ff9a3a', '#ffd27a'], fart: 3, opp: 5, liv: 1.4, glod: 1.9 });
      if (e.vant || e.pott || e.k === 'pott' || (e.k === 'vedd' && e.rett.length)) { blink('#ffe9a8', .45); for (const a of faa.length ? faa : q.hvem) sprut(V3(a.sk.pos.x, a.sk.pos.y + 2.6, a.sk.pos.z), 70, { farger: ['#ffc928', '#fff2c0', '#ff7ad9'], fart: 6, opp: 7, liv: 2.2, glod: 1.9 }); }
    }
    if (tid >= q.slutt) triksSlutt();
  }
  function triksSlutt() { const q = trikset; if (!q) return; trikset = null; for (const [a, m] of q.foer) a.sk.modus = m; if (!lek) bilde = q.bilde; kastEgen = stemEgen = false; stem = S.fase === 'fasit' && avslort ? 'fest' : 'vanlig'; kastere.forEach(k => { k.til = 0; }); }
  const modus = (m, f) => liste().forEach(a => a.sk.modus = typeof m === 'function' ? m(a) : m);
  function tom() {
    kast(midler); midler.clear(); skrifter.forEach(s => s.removeFromParent()); skrifter = []; pall.length = 0; neste = {}; sledeSlutt = null; kast_ = []; slipp = []; vakt.rot.visible = kull.rot.visible = false; lysS = 'fri';
    for (const a of spillere.values()) a.slede.visible = false;
  }
  function tittel(tekst, { z, y, maksB, maksH = 2.4, start = .15, x = 0 }) { const s = skrift(tekst, start), k = Math.min(maksB / s.userData.w, maksH); s.scale.setScalar(k); s.position.set(x, y, z); scene.add(s); skrifter.push(s); return s; }

  function sett(ny, tvunget) {
    const f = S; S = ny; synk(S.spillere);
    const key = [S.fase, S.runde, S.q].join('|'), skifte = key !== nokkel, { fase, type } = S; if (skifte) skyvX = 0;
    if (!skifte && !tvunget) return smating();
    trikset = null; const var_ = nokkel; nokkel = key; faseTid = skifte ? 0 : faseTid; if (skifte) { stem = 'vanlig'; stemEgen = kastEgen = false; vis = 0; fokus = null; kastere.forEach(q => { q.til = 0; }); }
    if (!skifte && fase === 'fasit') return; // bare endret vindusstørrelse
    const erLek = !!LEK[type] && ['spor', 'fasit'].includes(fase); if (lek && (!erLek || lek.nr !== [type, S.runde, S.q].join('|'))) ryddLek();
    tom(); const L = liste(), vent = fase === 'fasit' ? spenn(S) : 0; fest = 0; avslort = !vent;
    L.forEach(a => { a.sk.fart = 7; a.loft = 0; a.etter = null; if (!erLek) { a.visSkilt = fase !== 'vedd' || L.length > 9; a.sk.rot.visible = true; } }); pall.apning = null;
    const medGaver = (S.spor?.valg && ['quiz', 'sant', 'flertall', 'finale'].includes(type)) || (type === 'husk' && ['spor', 'fasit'].includes(fase));
    gaver.forEach(g => { if (!medGaver || fase === 'spor') { g.apen = -1; g.feil = false; } g.vis = false; });
    kjempe.vil = type === 'finale' && fase !== 'slutt'; verdt.vil = false; if (kjempe.vil) kjempe.rot.visible = true;

    if (erLek) { settLek(skifte); L.forEach(a => a.ny = false); return smating(); }
    if (fase === 'lobby') {
      sett3([0, 5.6, 21], [0, 4.1, 0], 38, 1.6); modus('dans');
      const s = skrift('Julekampen', .3); s.userData.fast = [-.36, .7, .56]; s.traverse(o => o.layers.set(1)); cam.add(s); skrifter.push(s);
    } else if (fase === 'apning') { // kameraet stuper ned fra stjernene, logoen smeller inn, og spillerne faller ned på scenen i tur og orden
      sett3([0, 4.1, 17], [0, 2.7, 0], 40, 1.4); rekker(L, { z: .6, bredde: 14 }); modus('dans'); const n = L.length; pall.apning = L.map((a, i) => { const t = apningTid(i, n); if (faseTid < t && skifte) { a.sk.rot.visible = a.visSkilt = false; } return { a, t, ferdig: false }; });
      pall.apning.slutt = apningTid(n - 1, n) + .95; tittel('Julekampen', { z: -3.2, y: 5.1, maksB: halvB(-3.2) * 1.6, maksH: 3.2, start: 2.4 }); stem = 'spenn'; stemEgen = true; kastEgen = true; if (skifte) { kp.copy(APN[0][1]); kl.copy(APN[0][2]); kfov = 52; fokusNy = true; }
    } else if (fase === 'intro') {
      sett3([0, 4.6, 19], [0, 4.4, 0], 40, 1.5); if (skifte) { kp.set(-9, 9.5, 27); kl.set(1, 6.5, -4); kfov = 46; fokusNy = true; } modus('dans'); verdt.vil = true; verdt.mal.set(halvB(1.5) * -.66, 0, 1.2); verdt.vend = .4;
      rekker(L, { z: 1.4, bredde: 13, x: 1.4 });
      tittel(S.navn, { z: -3, y: 4.9, maksB: halvB(-3) * 1.6, maksH: 2.5 }); sprut(V3(0, 7, -3), 70, { farger: ['#ffffff', '#dbe8ff'], fart: 5, opp: 1, tyngde: 3, str: .16 });
    } else if (type === 'slede' && (fase === 'spor' || fase === 'fasit')) {
      const n = L.length, dz = Math.min(1.7, 12.5 / Math.max(1, n));
      if (fase === 'spor') tapp = {};
      else { const m = Object.fromEntries(S.fasit?.rekke || []); tapp = m; }
      const topp = Math.max(1, ...Object.values(tapp));
      L.forEach((a, i) => { a.loft = i % 2 * .6; a.lz = LOYPE - 6 + (i + .5) * 12.5 / n; a.k = Math.min(1, dz / 1.35 + .25); a.slede.visible = true; a.sk.modus = 'dra'; a.sk.vend = Math.PI / 2; if (fase === 'spor') { a.lx = -3; a.sk.pos.set(-3, .5, a.lz); a.sk.mal.copy(a.sk.pos); a.sk.fall = 0; a.sk.rot.rotation.y = Math.PI / 2; } a.andel = (tapp[a.p.pid] || 0) / topp; a.vant = topp > 1 && (tapp[a.p.pid] || 0) === topp; });
      if (fase === 'spor') { const naer = klem((n - 3) / 9); a_ = { x: 6.2 + naer * 2, y: 4.9 + naer * 2.2, z: 11.6 + naer * 4 }; sett3([a_.x - 3, a_.y, LOYPE + a_.z], [-8, 1.5, LOYPE - 1.2], 42, 9); if (var_) { kp.copy(bilde.p); kl.copy(bilde.l); } }
      else { sett3([MAL + 13, 4.4, LOYPE + 16], [MAL + 1.5, 2, LOYPE - 1], 42, 3); fest = 1; L.forEach(a => { a.sk.modus = a.vant ? 'jubel' : 'ro'; }); neste.konfetti = .7; }
    } else if (type === 'bloff' && ['spor', 'stem', 'fasit'].includes(fase)) {
      const n = L.length, per = 14;
      L.forEach((a, i) => { const rad = Math.floor(i / per), m = Math.min(per, n - rad * per), v = m > 1 ? (i % per / (m - 1) - .5) * 3.3 : .6, R = 3.7 + rad * 1.4 + Math.max(0, m - 8) * .15; a.sk.mal.set(BAL.x + Math.sin(v) * R * 1.25, 0, BAL.z - Math.cos(v) * R); a.sk.vend = -v * .75; if (!bilde || Math.abs(a.sk.pos.x - BAL.x) > 25) { a.sk.pos.copy(a.sk.mal).add(V3(0, 0, 0)); a.sk.fall = 6 + i * .35; } });
      if (fase === 'spor') { sett3([BAL.x + 1, 3.3, BAL.z + 14], [BAL.x, 2.4, BAL.z - 1], 40, 2); modus('ro'); }
      else { sett3([BAL.x - 5, 6.4, BAL.z + 17], [BAL.x, 1.5, BAL.z], 40, 1.6); modus(a => 'ro'); if (fase === 'fasit') { L.forEach(a => a.etter = a.p.pluss > 0 ? 'jubel' : 'trist'); neste.konfetti = vent; } }
    } else if (type === 'lys' && (fase === 'spor' || fase === 'fasit')) {
      sett3([MAL + 1, 8.6, LOYPE + 23], [MAL - 5.4, 2.7, LOYPE - 1], 42, 3); vakt.rot.visible = true; const n = L.length;
      L.forEach((a, i) => {
        a.lz = LOYPE - 5 + (i + .5) * 11 / n; a.loft = i % 2 * .6; a.sk.vend = Math.PI / 2;
        if (fase === 'spor' && skifte) { a.sk.pos.set(LX(0), 0, a.lz); a.sk.mal.copy(a.sk.pos); a.sk.fall = 5 + i * .25; a.sk.modus = 'ro'; a.sk.rot.rotation.y = Math.PI / 2; }
        if (fase === 'fasit') { const iMal = S.fasit.rekke.includes(a.p.pid); a.sk.mal.set(LX(S.fasit.x[a.p.pid] || 0) + (iMal ? 1.7 + i % 2 * 1.7 : 0), 0, a.lz); a.sk.vend = iMal ? .3 : Math.PI / 2; a.sk.modus = iMal ? 'jubel' : 'trist'; }
      });
      if (fase === 'fasit') { fest = 1; neste.konfetti = .3; }
    } else if (type === 'snoball' && (fase === 'spor' || fase === 'fasit')) {
      sett3([0, 5.8, 20], [0, 2.7, 0], 38, 2); const n = L.length, per = n > 9 ? Math.ceil(n * .58) : n;
      L.forEach((a, i) => { const bak = i < per, m = bak ? per : n - per, j = bak ? i : i - per, v = m > 1 ? (j / (m - 1) - .5) * 2.7 : 0, R = bak ? 7 : 4.2; a.sk.mal.set(Math.sin(v) * R * 1.3, 0, 5 - Math.cos(v) * R); a.sk.vend = -v * .55; a.sk.modus = 'ro'; });
      if (fase === 'fasit') {
        const dukk = new Set(S.fasit.dukk), k = S.fasit.kast; L.forEach(a => { if (dukk.has(a.p.pid)) a.sk.modus = 'dukk'; a.etter = a.p.pluss > 0 ? 'jubel' : a.p.pluss < 0 ? 'trist' : 'ro'; });
        kast_ = k.map(([f, t, traff], i) => { const m = new T.Mesh(ballGeo, snoMat); m.castShadow = true; m.visible = false; midler.add(m); return { m, f: spillere.get(f), t: spillere.get(t), traff, t0: kastTid(i, k.length) }; }).filter(q => q.f && q.t);
      }
    } else if (type === 'lykke' && (fase === 'spor' || fase === 'fasit')) {
      sett3(fase === 'spor' ? [0, 5.4, 20] : [0, 4.6, 16.5], [0, 3.3, 0], 38, fase === 'spor' ? 2 : 1.1);
      const inne = new Set(fase === 'spor' ? S.spor.inne : S.fasit.igjen), I = L.filter(a => inne.has(a.p.pid)), U = L.filter(a => !inne.has(a.p.pid)), g = gaver[(S.q - 1) % 4];
      g.vis = true; g.stor = true; g.k = 1.55; g.g.position.set(-.3, 0, -3.2); if (fase === 'spor' && skifte) { g.inn = -.1; g.st.visible = false; }
      rekker(I, { z: 2.6, bredde: 9, x: -2.6, maksPer: 7 }); rekker(U, { z: 3, dx: 1.5, bredde: 4.4, x: halvB(3) - 3.1, maksPer: 4 }); I.forEach(a => a.sk.modus = 'ro'); U.forEach(a => { a.sk.modus = 'dans'; a.sk.vend = -.5; });
      if (fase === 'fasit') { neste.apne = vent; neste.stor = g; I.forEach(a => a.etter = S.fasit.kull ? 'trist' : 'jubel'); U.forEach(a => a.etter = 'dans'); neste.rett = [gaver.indexOf(g)]; neste.kull = S.fasit.kull; }
    } else if (medGaver && (fase === 'spor' || fase === 'fasit')) {
      const n = type === 'husk' ? 4 : S.spor.valg.length, zg = -2.4; sett3(fase === 'spor' ? [0, 6, 20.5] : [0, 5.4, 19], [0, 2.7, 0], 38, fase === 'spor' ? 2.6 : 1.5);
      const gx = i => ((i + .5) / n * 2 - 1) * (n === 2 ? .72 : .96), k = Math.min(1.3, halvB(zg) * 2 / n / 4.1);
      gaver.forEach((g, i) => { g.vis = i < n; if (!g.vis) return; g.g.position.x = gx(i) * halvB(zg); g.g.position.z = zg; g.k = k; if (fase === 'spor' && skifte) { g.inn = -.15 * i; g.st.visible = false; } });
      gaver.forEach(g => g.stor = false);
      if (type === 'husk' && fase === 'fasit') { modus('ro'); L.forEach(a => a.etter = a.p.pluss >= 500 ? 'jubel' : 'trist'); rekker(L, { z: 4.6 }); neste.konfetti = vent; }
      else if (fase === 'spor') { modus('ro'); rekker(L, { z: 4.6 }); }
      else {
        const rett = type === 'flertall' ? S.fasit.topp : [S.fasit.riktig], grupper = S.fasit.stemmer || [], med = new Set(grupper.flat());
        grupper.forEach((g, i) => { const m = g.map(id => spillere.get(id)).filter(Boolean), per = Math.max(3, Math.ceil(m.length / 3)); m.forEach((a, j) => { const rad = Math.floor(j / per), ir = Math.min(per, m.length - rad * per), z = 2.7 - rad * -.95, bredde = halvB(z) * 2 / n * .74; a.sk.mal.set(gx(i) * halvB(z) + (j % per - (ir - 1) / 2) * Math.min(1.35, bredde / Math.max(1, ir - 1 || 1)), 0, z); a.sk.vend = 0; a.sk.fart = 10; a.sk.modus = 'ro'; a.loft = j % 2 * .62; a.etter = rett.includes(i) ? 'jubel' : 'trist'; }); });
        L.filter(a => !med.has(a.p.pid)).forEach((a, i) => { a.sk.mal.set((i % 2 ? 1 : -1) * (halvB(1) * .98 + i * .3), 0, 1); a.sk.modus = 'ro'; a.etter = 'trist'; });
        neste.apne = vent; neste.rett = rett;
      }
    } else if (type === 'naermest' && (fase === 'spor' || fase === 'fasit')) {
      sett3([0, 5, 20], [0, 3.7, 0], 38);
      if (fase === 'spor') { modus('ro'); rekker(L, { z: 3.4 }); const s = tittel('?', { z: -2.5, y: 2.6, maksB: 5, maksH: 4.2 }); s.userData.snurr = true; }
      else {
        const orden = S.fasit.rekke.map(([id]) => spillere.get(id)).filter(Boolean); L.forEach(a => orden.includes(a) || orden.push(a));
        rekker(orden, { z: 3.2 }); orden.forEach(a => { a.sk.modus = 'ro'; a.etter = a.p.pluss >= 500 ? 'jubel' : a.p.pluss ? 'dans' : 'trist'; });
        tittel(S.spor.enhet ? nb(S.fasit.tall).replace(/\s/g, ' ') : String(S.fasit.tall), { z: -2.5, y: 3.3, maksB: halvB(-2.5) * 1.3, maksH: 3.6, start: vent }); neste.konfetti = vent + .5;
      }
    } else if (fase === 'vedd') { // oddsen står på skiltene, og sjetongene flyr dit folk satser
      sett3([0, 3.4, 15], [0, .95, 0], 38, 1.6); modus('dans'); const n = L.length; if (n > 9) rekker(sortert(), { z: 1.4, bredde: 13.5 }); else sortert().forEach((a, i) => { a.sk.mal.set(((i + .5) / n * 2 - 1) * halvB(1.4) * .955, 0, 1.4); a.sk.vend = 0; }); stem = 'gull';
    } else if (fase === 'innsats') { sett3([0, 2.6, 17], [0, 6.2, -8], 46, 1.2); modus('ro'); rekker(L, { z: 1.5, bredde: 14, x: -2 }); L.forEach(a => a.sk.vend = Math.PI * .75); }
    else if (fase === 'stilling' || fase === 'slutt') {
      const s = sortert(), topp = Math.max(1, s[0]?.p.poeng), slutt = fase === 'slutt', n = Math.min(slutt ? 3 : 10, s.length), bunn = Math.min(0, s[n - 1]?.p.poeng || 0);
      sett3(slutt ? [0, 3.6, 18] : [0, 5.4, 21], slutt ? [0, 4.1, 0] : [0, 4.6, 0], 38, slutt ? 1 : 1.3); if (!slutt && S.hage) sett3([0, 4.1, 23.8], [0, 3.35, 0], 38, 1.3); if (skifte) { if (slutt) { kp.set(-10, 1.6, 15); kl.set(-1, 3, 0); } else { kp.set(9, 2.4, 13); kl.set(3, 1.6, 0); } fokusNy = true; }
      const d = slutt ? 3 : Math.min(2.6, halvB(0) * 1.75 / n);
      s.forEach((a, i) => {
        if (i >= n) return; const x = slutt ? [0, -1, 1][i] * d : (i - (n - 1) / 2) * d, h = slutt ? [3, 2.1, 1.4][i] : .35 + PALL * Math.max(0, a.p.poeng - bunn) / topp, h0 = slutt || !(a.p.pid in forP) ? 0 : .35 + PALL * Math.max(0, forP[a.p.pid] - bunn) / topp;
        const plass = 1 + s.findIndex(q => q.p.poeng === a.p.poeng), m = new T.Mesh(deler['pallsoyle' + (slutt ? Math.min(3, plass) : i ? '' : 1)], mat), t = new T.Mesh(deler.palltopp, mat), k = slutt ? 1.45 : Math.min(1.12, d / 1.95);
        m.scale.set(k, .01, k); t.scale.setScalar(k); m.castShadow = m.receiveShadow = t.castShadow = t.receiveShadow = true; m.position.set(x, 0, slutt ? 1 : 0); t.position.copy(m.position); const fot = new T.Mesh(deler.pallfot, mat); fot.position.copy(m.position); fot.scale.setScalar(k); fot.receiveShadow = true; midler.add(m, t, fot);
        a.sk.mal.set(x, 0, m.position.z); a.sk.vend = 0; a.sk.fart = 14; a.sk.modus = slutt ? 'jubel' : i ? 'ro' : 'jubel'; pall.push({ m, t, a, h, h0, start: .5 + (n - i) * (slutt ? .55 : .12) });
      });
      pall.plan = slutt ? null : { bunn }; forP = slutt ? {} : Object.fromEntries(L.map(a => [a.p.pid, a.p.poeng]));
      if (slutt) s.slice(n).forEach((a, i) => { const k = i >> 1; a.sk.mal.set((i % 2 ? -1 : 1) * (6 + k % 3 * 1.7), 0, 2.6 - (k / 3 | 0) * 1.5); a.sk.vend = i % 2 ? .4 : -.4; }); else rekker(s.slice(n), { z: 4.6, bredde: 13 }); s.slice(n).forEach(a => a.sk.modus = slutt ? 'dans' : 'ro');
      if (slutt) { fest = 1; neste.konfetti = 1.9; neste.fyr = 1; stem = 'fest'; vis = 9999; visFart = .55; }
    }
    // På vei mellom to steder langt fra hverandre skal ingen gå hele veien.
    if (type !== 'bloff' || !['spor', 'stem', 'fasit'].includes(fase)) if (!(['slede', 'lys'].includes(type) && ['spor', 'fasit'].includes(fase))) L.forEach((a, i) => { if (a.sk.pos.distanceTo(a.sk.mal) > 26) { a.sk.pos.copy(a.sk.mal); a.sk.fall = 5 + i * .3; } });
    if (kp.distanceTo(bilde.p) > 45) { kp.copy(bilde.p).add(V3(0, 7, 12)); kl.copy(bilde.l); fokusNy = true; }
    L.forEach(a => a.ny = false); smating();
  }
  function smating() { // det som kan endre seg midt i en scene
    const L = liste();
    if (S.fase === 'lobby') { L.forEach(a => { a.sk.modus = 'dans'; a.visSkilt = !S.lag; }); rekker(L, { z: 5, dz: -1.7, dx: 1.75, bredde: 9.6, x: -2.1, maksPer: 7 }); }
    const ber = ['spor', 'stem', 'innsats'].includes(S.fase) && !['slede', 'lys'].includes(S.type) && !lek, s = S.fase === 'stilling' || S.fase === 'slutt';
    const gjett = S.type === 'naermest' && S.fasit ? Object.fromEntries(S.fasit.rekke) : null;
    const vinner = Math.max(...L.map(a => a.p.poeng));
    if (S.fase === 'stilling' && pall.length && pall.plan) { // et triks har flyttet poeng: søylene vokser og synker
      const topp = Math.max(1, ...L.map(a => a.p.poeng)), { bunn } = pall.plan; for (const p of pall) { const h = .35 + PALL * Math.max(0, p.a.p.poeng - bunn) / topp; if (Math.abs(h - p.h) > .01) { p.h0 = p.m.scale.y; p.h = h; p.start = Math.max(faseTid, p.start); } } forP = Object.fromEntries(L.map(a => [a.p.pid, a.p.poeng])); }
    for (const a of L) {
      if (ber && !(S.type === 'lykke' && !S.spor.inne.includes(a.p.pid))) a.sk.modus = a.p.svart ? 'svart' : 'ro';
      a.ring.visible = ber && a.p.svart;
      settSkilt(a, S.fase === 'vedd' && S.vedd ? [a.p.navn, `×${String(S.vedd.odds[a.p.pid] ?? 2).replace('.', ',')}`] : lek && a.linjer ? a.linjer : s && (L.length <= 12 || pall.some(p => p.a === a)) ? [a.p.navn, nb(a.p.poeng)] : S.fase === 'fasit' && avslort && gjett ? [a.p.navn, a.p.pid in gjett ? (S.spor.enhet ? nb(gjett[a.p.pid]) : String(gjett[a.p.pid])) : '–'] : S.fase === 'fasit' && avslort && a.p.pluss ? [a.p.navn, (a.p.pluss > 0 ? '+' : '') + nb(a.p.pluss)] : [a.p.navn], s ? a.p.poeng === vinner : (avslort && !!gjett && a.p.pluss >= 1000), s && !(S.fase === 'slutt' && a.p.poeng === vinner) && (L.length <= 12 || pall.some(p => p.a === a)) ? a.p.adj : ''); // vinneren har sitt i overskriften
    }
  }
  const ballGeo = new T.IcosahedronGeometry(.3, 2);
  const snoMat = new T.MeshStandardMaterial({ color: '#ffffff', roughness: .9 });

  // --- Bildet for bilde ---
  // Kameraturen i åpningen: [sekund, sted, blikk]
  const APN = [[0, V3(-26, 54, 74), V3(6, 40, -60)], [1.5, V3(-20, 30, 48), V3(0, 12, -14)], [2.9, V3(-7, 8.5, 28), V3(0, 5.2, -2)], [4.4, V3(0, 4.1, 17), V3(0, 2.7, 0)]], myk = u => u * u * (3 - 2 * u);
  function stegApning() {
    const P = pall.apning; if (!P || S.fase !== 'apning') return;
    if (faseTid < 4.4) { let i = 0; while (i < APN.length - 2 && faseTid > APN[i + 1][0]) i++; const [a, b] = [APN[i], APN[i + 1]], p = APN[Math.max(0, i - 1)], n = APN[Math.min(APN.length - 1, i + 2)], u = klem((faseTid - a[0]) / (b[0] - a[0])), kr = (k, x) => { const [A, B, C, D] = [p[k][x], a[k][x], b[k][x], n[k][x]]; return .5 * (2 * B + (C - A) * u + (2 * A - 5 * B + 4 * C - D) * u * u + (3 * B - A - 3 * C + D) * u ** 3); }; kp.set(kr(1, 'x'), kr(1, 'y'), kr(1, 'z')); kl.set(kr(2, 'x'), kr(2, 'y'), kr(2, 'z')); kfov = 52 - 12 * myk(klem(faseTid / 4.4)); }
    if (!P.logo && faseTid > 2.9) { P.logo = true; slag = 1; ryst = Math.max(ryst, .8); blink('#fff2d0', .5); sprut(V3(0, 6, -3), 200, { opp: 7, fart: 10, liv: 2.6, glod: 1.8 }); }
    for (const q of P) if (!q.ferdig && faseTid >= q.t) { q.ferdig = true; const { a } = q; a.sk.rot.visible = a.visSkilt = true; a.sk.pos.copy(a.sk.mal); a.sk.fall = 7; a.sk.modus = 'jubel'; slag = Math.max(slag, .7); lyskaster(P.indexOf(q) % 2, a, { farge: '#fff2cf', bredde: 1.7 }); sprut(V3(a.sk.mal.x, .4, a.sk.mal.z), 40, { farger: ['#ffffff', '#dfeaff', '#ffd97a'], fart: 5, opp: 4, liv: 1.1, glod: 1.4 }); }
    if (!P.ferdig && faseTid >= P.slutt) { P.ferdig = true; stem = 'fest'; kastEgen = false; vis = 9; visFart = 1.2; neste.konfetti = faseTid; blink('#fff2d0', .4); for (const a of spillere.values()) { a.sk.modus = 'jubel'; a.sk.hoppOpp(6 + Math.random() * 2); } }
  }
  const til = V3(0, 0, 0), k_rolig = () => ['lys', 'slede'].includes(S.type); let a_ = { x: 6.2, y: 4.9, z: 11.6 }; let skudd = 0, royk = 0;
  // Trommevirvelen: mørkt i salen mens to søkelys leter over spillerne.
  function stegVirvel() {
    if (avslort || S.fase !== 'fasit' || S.type === 'bloff') return; if (!stemEgen) stem = 'spenn'; if (kastEgen) return;
    const L = liste(); if (!L.length) return; for (const i of [0, 1]) { const q = kastere[i], n = Math.floor(tid * 2.6 + i * 1.7) * 7 + i * 3; q.mal = L[n % L.length]; q.til = 1; q.bredde = 1.35; q.fra = null; q.u.f.value.set('#fff2cf'); }
  }
  function steg(dt) {
    tid += dt; faseTid += dt; if (!S) return; V.show.value = fest; V.jubel.value = fest > .6 ? 1 : 0; V.steg(tid, dt); V.natt.value += (fest - V.natt.value) * Math.min(1, dt * 1.5);
    if (lek) lek.o.steg?.(dt, tid, S);
    const iLoype = S.type === 'slede' && ['spor', 'fasit'].includes(S.fase);
    if (iLoype) {
      const u = klem(faseTid / (S.varighet / 1000)), topp = Math.max(1, ...Object.values(tapp)), leder = S.fase === 'spor' ? -3 + Math.min(1, u * 1.02) * (MAL - 6) : MAL + 1; let forst = -99;
      for (const a of spillere.values()) {
        const an = (tapp[a.p.pid] || 0) / topp, malX = S.fase === 'spor' ? leder - (1 - an) * Math.min(17, 3 + faseTid * 3) - (topp > 1 ? 0 : 0) : MAL + 5.5 - (1 - an) * 15;
        a.lx += (Math.max(-3, malX) - a.lx) * Math.min(1, dt * (S.fase === 'spor' ? 2.6 : 1.8)); forst = Math.max(forst, a.lx);
        const y = .1 + Math.abs(Math.sin(a.lx * 1.3 + a.lz)) * .07; a.slede.position.set(a.lx, y, a.lz); a.slede.scale.setScalar(a.k * 1.15); a.slede.rotation.z = Math.sin(a.lx * .9 + a.lz) * .04;
        a.sk.pos.set(a.lx + .12, y + .5 * a.k, a.lz); a.sk.mal.copy(a.sk.pos); a.sk.rot.scale.setScalar(a.k);
        if (S.fase === 'spor' && an > .05 && Math.random() < dt * 14) sprut(V3(a.lx - .9, .15, a.lz), 2, { farger: ['#ffffff', '#dfeaff'], fart: 1.6, opp: 1.8, liv: .6, tyngde: 6, str: .22, glod: 1 });
      }
      if (S.fase === 'spor') { bilde.p.x = forst + a_.x; bilde.l.x = forst - 4.6; }
    } else for (const a of spillere.values()) { const s = a.sk.rot.scale.x; const m = a.skala ?? 1; if (s !== m) a.sk.rot.scale.setScalar(s < m ? Math.min(m, s + dt * 3) : Math.max(m, s - dt * 3)); }

    for (const p of pall) { const u = sprett(klem((faseTid - p.start) / .8)), h = Math.max(.01, p.h0 + (p.h - p.h0) * u); p.m.scale.y = h; p.t.position.y = h; if (Math.hypot(p.a.sk.pos.x - p.m.position.x, p.a.sk.pos.z - p.m.position.z) < .9) p.a.sk.mal.y = p.a.sk.pos.y = h + .16; }
    stegVirvel(); if (!avslort && faseTid >= spenn(S)) {
      avslort = true; if (!stemEgen) stem = 'fest'; if (!kastEgen && !k_rolig()) { vis = 3.6; visFart = 1; } lek?.o.avslor?.(S); if (spenn(S)) blink('#fff2d0', .4); slag = 1; ryst = Math.max(ryst, .35); smating(); if (!neste.apne) for (const a of spillere.values()) if (a.etter) a.sk.modus = a.etter;
      for (const [id, l] of Object.entries(S.ekstra || {})) if (spillere.has(id) && l.some(e => e.t === 'gave')) { const m = new T.Group(), g = Math.floor(Math.random() * 4), b = new T.Mesh(deler['gave' + g], mat), k = new T.Mesh(deler['lokk' + g], mat); k.position.y = 2.5; m.add(b, k); m.scale.setScalar(.34); m.visible = false; midler.add(m); slipp.push({ m, a: spillere.get(id), t0: faseTid + 1 }); }
    }
    slipp = slipp.filter(q => { // overraskelsesgaven faller ned på spilleren og sprekker
      const u = (faseTid - q.t0) / .75, p = q.a.sk.pos; if (u < 0) return true; q.m.visible = true; q.m.position.set(p.x, p.y + 2.1 + 9 * (1 - u * u), p.z); q.m.rotation.set(u * 3, u * 5, 0); if (u < 1) return true;
      q.m.visible = false; sprut(q.m.position, 120, { farger: ['#ffc928', '#fff2c0', '#ff7ad9', '#4aa3ff'], opp: 6, fart: 7, liv: 2.4, glod: 1.8 }); q.a.sk.hoppOpp(7); q.a.sk.trykk = 1; ryst = .7; return false;
    });
    for (const q of kast_) {
      const u = (faseTid - q.t0) / .5; if (u < 0 || q.ferdig) continue; if (!q.m.visible) { q.m.visible = true; q.f.sk.hoppOpp(4); q.fra = q.f.sk.pos.clone().add(V3(0, 1.5, .3)); }
      const v = q.traff ? u : u * .8, t = q.t.sk.pos; q.m.position.lerpVectors(q.fra, V3(t.x, q.traff ? 1.2 : 2.2, t.z), v); q.m.position.y += Math.sin(Math.min(1, v) * Math.PI) * 2.2; q.m.rotation.x += dt * 9; if (Math.random() < dt * 40) sprut(q.m.position, 1, { farger: ['#ffffff'], fart: .4, opp: 0, liv: .5, tyngde: 3, str: .16, glod: 1 });
      if (q.traff && u >= 1) { q.ferdig = true; q.m.visible = false; q.t.sk.trykk = 1; q.t.sk.modus = 'trist'; q.t.sk.hoppOpp(3.5); ryst = Math.max(ryst, .55); sprut(q.m.position, 50, { farger: ['#ffffff', '#dfeaff'], fart: 5, opp: 2.5, liv: 1, tyngde: 9, str: .3, glod: 1.1 }); }
      else if (u >= 1.7) { q.ferdig = true; q.m.visible = false; sprut(q.m.position, 14, { farger: ['#ffffff'], fart: 2, opp: 1, liv: .7, str: .2, glod: 1 }); }
    }
    const lysSpill = S.type === 'lys' && ['spor', 'fasit'].includes(S.fase); blikk.visible = lysSpill;
    if (lysSpill) {
      if (S.fase === 'spor' && bilde) { const xs = [...spillere.values()].map(a => a.sk.pos.x).sort((a, b) => a - b), v = klem((xs[Math.floor(xs.length * .25)] - LX(0)) / (MAL - LX(0))) * .95, m = (a, b) => a + (b - a) * v; bilde.p.set(m(MAL + 1, MAL + 2.2), m(8.2, 4.8), LOYPE + m(21.5, 13.5)); bilde.l.set(m(MAL - 5.4, MAL - 1.6), m(2.7, 2.3), LOYPE - 1); } // jo nærmere de sniker seg, jo tettere på er kameraet
      const rod = S.fase === 'spor' && lysS === 'snudd'; vakt.vend = rod ? -Math.PI / 2 : lysS === 'lur' ? 0 : S.fase === 'fasit' ? -.7 : Math.PI / 2; vakt.modus = rod ? 'skrem' : S.fase === 'fasit' ? 'jubel' : 'ro'; vakt.steg(tid, dt);
      const m = blikk.material.uniforms.a; m.value += ((rod ? 1 : 0) - m.value) * Math.min(1, dt * 12); blikk.rotation.y = Math.sin(tid * 2.2) * .09;
      for (const a of spillere.values()) if (a.kastes && a.kastes < tid) { a.kastes = 0; if (a.sk.modus === 'skrem') a.sk.modus = 'ro'; }
    }
    if (kull.rot.visible) { const u = sprett(klem((faseTid - spenn(S)) / .6)); { const v = klem((faseTid - spenn(S)) / .7); kull.mal.set(-.3, (1 - v) * 2 + Math.sin(v * Math.PI) * 2.4, -3 + 2.9 * v); } kull.pos.copy(kull.mal); kull.modus = 'skrem'; kull.steg(tid, dt); kull.rot.position.y += Math.sin(tid * 20) * .05; }
    for (const a of spillere.values()) if ((a.p.rekke || 0) >= 3 && ['spor', 'fasit', 'stilling'].includes(S.fase) && !['slede', 'lys'].includes(S.type) && !lek && Math.random() < dt * Math.min(30, 9 + a.p.rekke * 3)) sprut(V3(a.sk.pos.x, a.sk.pos.y + .15, a.sk.pos.z - .15), 2, { farger: ['#ff6a1e', '#ffb02e', '#ffe27a'], fart: .5, opp: 2, liv: .8, tyngde: -2, str: .3, glod: 1.9, spre: 1 }); // på rad: det brenner under føttene
    if (S.gull && ['spor', 'fasit'].includes(S.fase) && Math.random() < dt * 26) sprut(V3((Math.random() - .5) * 24, 11, -3 + Math.random() * 5), 1, { farger: ['#ffc928', '#fff2c0'], fart: .5, opp: 0, liv: 4.5, tyngde: 1.1, str: .24, glod: 2.2 });
    if (S.fase === 'stilling' || S.fase === 'slutt' || lek) {} else for (const a of spillere.values()) if (!iLoype) a.sk.mal.y = 0;

    for (const a of spillere.values()) {
      const { sk } = a; sk.steg(tid, dt); a.ring.position.set(sk.pos.x, sk.pos.y + .06, sk.pos.z);
      const naer = kp.distanceTo(sk.pos), st = klem(naer / 17, .75, 1.35) * (spillere.size > 12 && !pall.length ? .8 : 1);
      if (a.skilt) { const c = a.skilt.userData; a.skilt.position.set(sk.pos.x, sk.pos.y + (2.45 + (c.h > 130 ? .42 + (c.h - 150) / 336 : 0)) * sk.rot.scale.x + sk.fall + (sk.hoyde || 0) + (a.loft || 0), sk.pos.z); a.skilt.scale.set(c.w / 84 * .5 * st, c.h / 84 * .5 * st, 1); a.skilt.material.opacity = a.p.på ? 1 : .4; if (lek) { sk.rot.visible = !a.skjul; a.skilt.visible = !a.skjul && a.visSkilt !== false; } else a.skilt.visible = a.visSkilt !== false; }
    }
    verdt.mal.x = verdt.vil ? verdt.mal.x : -34; verdt.steg(tid, dt); verdt.rot.visible = verdt.vil || verdt.pos.x > -28;
    if (kjempe.rot.visible) { const m = kjempe.vil ? -15 : -75; kjempe.rot.position.set(33, kjempe.rot.position.y || -75, -78); kjempe.y = (kjempe.y ?? -75) + (m - (kjempe.y ?? -75)) * Math.min(1, dt * .9); kjempe.vend = -.42; kjempe.modus = S.fase === 'fasit' ? 'jubel' : 'ro'; kjempe.mal.set(33, kjempe.y, -78); kjempe.pos.copy(kjempe.mal); kjempe.steg(tid * .45, dt * .45); if (!kjempe.vil && kjempe.y < -70) kjempe.rot.visible = false; }

    gaver.forEach((g, i) => {
      g.inn = klem(g.inn + (g.vis ? dt * 1.7 : -dt * 4), g.vis ? -1 : 0); const s = Math.max(0, g.vis ? sprett(klem(g.inn)) : g.inn) * (g.k || 1); g.g.visible = s > .001; if (!g.g.visible) return;
      const apen = g.apen >= 0; if (apen) g.apen += dt;
      g.hopp = Math.max(0, g.hopp - dt * 2.6); const uro = S.fase === 'fasit' && neste.apne ? klem(faseTid / neste.apne) ** 2 : 0;
      if (S.type === 'husk' && ['spor', 'fasit'].includes(S.fase) && !apen) { const m = S.fase === 'spor' ? S.monster : S.fasit.monster, start = S.fase === 'spor' ? .9 : .15, dl = S.fase === 'spor' ? .65 : .85 / m.length, n = Math.floor((faseTid - start) / dl); if (m?.[n] === i && g.sett !== nokkel + n) { g.sett = nokkel + n; g.hopp = 1; sprut(g.g.position.clone().add(V3(0, 3 * g.k, .5)), 16, { farger: ['#fff2c0', '#ffc928'], fart: 3, opp: 4, liv: .7, glod: 2 }); } }
      const vri = uro ? .25 + uro * 1.2 : S.fase === 'spor' && S.type !== 'husk' ? Math.max(0, Math.sin(tid * 1.7 + i * 1.6) - .86) * 1.2 : 0; g.g.rotation.z = Math.sin(tid * 34) * vri * .22; g.g.position.y = g.feil ? Math.max(-1.35 * s, g.g.position.y - dt * 1.5) : Math.sin(g.hopp * Math.PI) * 1.3 + (uro ? Math.abs(Math.sin(tid * 22 + i)) * uro * .16 : 0); g.g.scale.set(s, g.feil ? s * .92 : s, s);
      const o = apen ? klem(g.apen / .55) : 0; g.l.position.set(-1.9 * o * o * 1.1, 2.5 + Math.sin(o * Math.PI * .62) * 2.6 - (o >= 1 ? 0 : 0), -1.2 * o); g.l.rotation.set(-.4 * o, 0, 1.15 * o); g.l.visible = g.apen < 1.2 || !apen; if (apen && g.apen > .55) { g.l.position.y -= (g.apen - .55) ** 2 * 22; g.l.position.x -= (g.apen - .55) * 3; }
      g.strale.material.uniforms.a.value = apen ? klem(g.apen * 1.6) * .42 : g.hopp * .7; g.strale.visible = (apen && !neste.kullute) || g.hopp > 0; g.st.visible = apen && !neste.kullute; g.st.scale.setScalar(.85 * sprett(klem(g.apen / .8))); g.st.position.y = 1.6 + 2.1 * sprett(klem(g.apen / 1.1)); g.st.rotation.y = tid * 2.4;
    });
    if (neste.apne && faseTid > neste.apne) { neste.apne = 0; const rett = neste.rett; if (neste.kull) { neste.kullute = true; kull.rot.visible = true; ryst = 1.6; const p = V3(-.3, 4, -3); sprut(p, 220, { farger: ['#17131a', '#2a2230', '#ff5a14'], opp: 8, fart: 11, liv: 2.6, str: .5, glod: 1 }); for (const a of spillere.values()) if (a.etter === 'trist') { a.sk.hoppOpp(8); a.sk.mal.z += 1.2; } } gaver.forEach((g, i) => { if (!g.vis) return; if (rett.includes(i)) { g.apen = 0; if (rett.length === 1 && !g.stor && !lek) { const x = g.g.position.x; sett3([x * .42, 4.7, 16.8], [x * .5, 3, 0], 37, 1.7); } if (!neste.kull) sprut(g.g.position.clone().add(V3(0, 3.6 * g.k, 0)), S.gull || g.stor ? 320 : 170, { ...(S.gull || g.stor ? { farger: ['#ffc928', '#fff2c0', '#ffae00', '#ffffff'], glod: 2 } : {}), opp: 9, fart: 6, liv: 3.2, tyngde: 7, str: .24 }); } else if (!g.stor) g.feil = true; }); for (const a of spillere.values()) a.sk.modus = a.etter || 'ro'; }
    if (neste.konfetti && faseTid > neste.konfetti) { neste.konfetti = 0; for (const s of [-1, 1]) sprut(V3(bilde.l.x + s * 7, .6, bilde.l.z + 2), 130, { opp: 12, fart: 6, liv: 3.4, tyngde: 8, str: .24 }); }
    if (neste.fyr && (skudd -= dt) < 0) { skudd = .55 + Math.random() * .5; const f = [['#ff4458', '#ffd0d5'], ['#ffc928', '#fff2c0'], ['#4aa3ff', '#d5e8ff'], ['#3fe08c', '#d8ffe9'], ['#ff7ad9', '#ffe0f6']][Math.floor(Math.random() * 5)]; sprut(V3((Math.random() - .5) * 46, 15 + Math.random() * 9, -34), 110, { farger: f, fart: 13, opp: 1, liv: 1.9, tyngde: 3.5, str: .55, glod: 2.4, spre: 0, brems: .965 }); }
    if ((royk -= dt) < 0) { royk = .22; const p = V.piper[Math.floor(Math.random() * V.piper.length)]; if (p.distanceTo(kp) < 90) sprut(p, 1, { farger: ['#aeb8dd'], fart: .3, opp: 1.1, liv: 4.5, tyngde: -.15, str: 1.7, glod: .5, spre: .2 }); if (kp.distanceTo(BAL) < 40) sprut(V3(BAL.x, 1.6, BAL.z), 5, { farger: ['#ffb02e', '#ff6a1e'], fart: 1.1, opp: 3.2, liv: 1.8, tyngde: -.6, str: .1, glod: 2.6, spre: .9 }); }

    stegApning();
    // Kamera og lys
    const s = 1 - Math.exp(-dt * (bilde?.treg || 2)), dr = rolig ? 0 : 1; if (bilde) { kp.lerp(bilde.p, s); kl.lerp(bilde.l, s); kfov += (bilde.fov - kfov) * s; }
    ryst = Math.max(0, ryst - dt * 1.9); slag = Math.max(0, slag - dt * 1.6); const rx = dr * ryst * ryst * .32;
    cam.position.set(kp.x + (Math.random() - .5) * rx + Math.sin(tid * .23) * .7 * dr * (S.fase === 'lobby' ? 2.6 : 1), kp.y + (Math.random() - .5) * rx + Math.sin(tid * .31) * .22 * dr, kp.z); const zoom = kfov - dr * slag * slag * 3; if (Math.abs(cam.fov - zoom) > .01) { cam.fov = zoom; cam.updateProjectionMatrix(); } cam.lookAt(kl); V.kam.value.copy(cam.position);
    skrifter.forEach(g => { stegSkrift(g); const f = g.userData.fast; if (f) { const z = 9, h = Math.tan(cam.fov * Math.PI / 360) * z, b = h * cam.aspect, k = Math.min(b * 2 * f[2] / g.userData.w, h * .34); g.scale.setScalar(k); g.position.set((-.86 + f[2]) * b, f[1] * h - k * .2, -z); g.rotation.set(.06, .1 + Math.sin(tid * .5) * .05, 0); } if (g.userData.snurr) g.rotation.y = Math.sin(tid * .9) * .6; });
    til.set(kl.x, 0, kl.z); kant.position.set(kl.x + 15, 20, kl.z - 30); kant.target.position.copy(til); mane.position.set(kl.x - 15, 27, kl.z + 24); mane.target.position.copy(til); front.position.set(kl.x + 9, 9, kl.z + 24); front.target.position.copy(til);
    const vedBal = Math.abs(kl.x - BAL.x) < 20; varm.position.set(vedBal ? BAL.x : kl.x, vedBal ? 2.6 : 9, vedBal ? BAL.z : kl.z + 7); varm.intensity = vedBal ? 70 + Math.sin(tid * 11) * 10 + Math.sin(tid * 17) * 7 : 150; varm.color.set(vedBal ? '#ff8a30' : '#ffbe72'); front.intensity = vedBal ? .12 : iLoype ? .6 : .4; himmellys.intensity = vedBal ? .25 : .34; mane.intensity = vedBal ? .55 : 1.75; kant.intensity = vedBal ? 1.4 : 2.2; if (S.gull) varm.color.set('#ffc23a'); if (kull.rot.visible || (lysSpill && lysS === 'snudd' && S.fase === 'spor')) { varm.color.set('#ff2a1a'); varm.intensity = 260; front.intensity = .7; }
    const egne = lek?.o.lys, alle = { himmel: himmellys, mane, front, varm, kant }; if (egne) { for (const n in alle) if (egne[n] != null) alle[n].intensity = egne[n]; if (egne.varmFarge) varm.color.set(egne.varmFarge); if (egne.varmPos) varm.position.set(...egne.varmPos); }
    { const m = STEMNING[stem], u = Math.min(1, dt * 3.5); Object.values(alle).forEach((o, i) => { stemF[i] += (m.l[i] - stemF[i]) * u; o.intensity *= stemF[i]; }); if (m.farge && !egne?.varmFarge) varm.color.set(m.farge);
      scene.environmentIntensity = (egne?.miljo ?? .5) * (.2 + .8 * Math.min(1.1, stemF[0])); FO.eks += (m.eks - FO.eks) * u; FO.metning += (m.met - FO.metning) * u; FO.vig += (m.vig - FO.vig) * u; FO.toning.r += (m.ton[0] - FO.toning.r) * u; FO.toning.g += (m.ton[1] - FO.toning.g) * u; FO.toning.b += (m.ton[2] - FO.toning.b) * u; FO.blaff.w *= Math.exp(-dt * 7); }
    stegVis(dt); stegTriks();
    stegMynter(); stegKastere(dt); stegP(dt);
  }
  r.info.autoReset = false;
  // Skarpheten følger det kameraet ser på, og strekkes så alle figurene og bokstavene som er i bildet er med. Lekene kan styre den selv med k.fokus.
  const FP = V3(0, 0, 0), RET = V3(0, 0, 0), FN = V3(0, 0, 0); let fokusNy = true;
  function settFokus() {
    const f = fokus, d = cam.getWorldDirection(RET), dyp = p => FP.copy(p).sub(cam.position).dot(d), se = dyp(kl); let n = se * .7, l = se * 1.33, st = .85;
    if (f === false) st = 0; else if (f) { const a = typeof f.p === 'number' ? f.p : dyp(f.p.sk ? f.p.sk.pos : f.p), b = f.bredde ?? a * .2; n = a - b; l = a + b; st = f.styrke ?? 1; }
    else for (const g of [...liste().filter(a => a.sk.rot.visible).map(a => a.sk.rot), ...flyt]) { if (!g.parent || !g.visible) continue; g.getWorldPosition(FN); const z = dyp(FN); if (z < 1.5 || z > se * 1.9) continue; FN.project(cam); if (Math.abs(FN.x) > 1.05 || Math.abs(FN.y) > 1.3) continue; n = Math.min(n, z - 1.2); l = Math.max(l, z + 1.2); }
    const u = fokusNy ? 1 : .14; fokusNy = false; FO.fokus += ((n + l) / 2 - FO.fokus) * u; FO.bredde += ((l - n) / 2 - FO.bredde) * u; FO.styrke += (st - FO.styrke) * u; FO.tid = tid;
  }
  const tegn = () => {
    r.info.reset(); if (!medFilm) return r.render(scene, cam); FO.klipp = fokusNy; settFokus(); film.tegn(scene, cam, FO);
    const a = r.autoClear, sk = r.shadowMap.autoUpdate; r.autoClear = false; r.shadowMap.autoUpdate = false; cam.layers.set(1); r.render(scene, cam); cam.layers.set(0); cam.layers.enable(2); r.autoClear = a; r.shadowMap.autoUpdate = sk;
  };

  // Måler over tid, ikke antall bilder: en svært treg TV må også rekke å bli skrudd ned.
  let forrige = null; const husk = () => { try { sessionStorage.setItem('jk-3d', niva); sessionStorage.setItem('jk-opp', opp); } catch {} };
  let raf = 0, sist = 0, malt = 0, sum = 0, varme = 0, stoppet = false;
  document.addEventListener('visibilitychange', () => { malt = sum = varme = 0; sist = performance.now(); });
  function lokke(n) {
    raf = requestAnimationFrame(lokke); const d = (n - sist) / 1000; sist = n; if (d <= 0) return;
    steg(S?.pause ? 0 : Math.min(.06, d)); tegn();
    if (last || document.hidden) return;
    if (varme < 2) { varme += Math.min(d, .5); return; } // de første bildene bygger shadere og teller ikke
    malt++; sum += d;
    if (malt < 90 && (sum < 3 || malt < 3)) return;
    const snitt = sum / malt; malt = sum = 0;
    // Hjalp det ikke å skru ned, og bildene kommer jevnt, er det skjermen som går på 30 Hz. Da får den skarpheten tilbake.
    if (forrige && snitt > forrige.snitt * .93 && snitt < .0345) { ({ niva, opp } = forrige); last = true; forrige = null; husk(); return storrelse(); }
    const skarp = niva === 0 && opp < 3 && B * H * PR * PR > PIKSLER[opp + 1] * 1.05;
    if (snitt <= (skarp ? .023 : [.030, .036, .055][niva])) { forrige = null; return; }
    if (niva === 2) return stopp(true);
    forrige = { niva, opp, snitt }; if (skarp && snitt < .09) { do opp++; while (opp < 3 && snitt > .045 && B * H * PR * PR > PIKSLER[opp + 1] * 1.05); } else niva = snitt > .09 ? 2 : niva + 1;
    varme = 1; husk(); storrelse();
  }
  function stopp(svak) { if (stoppet) return; stoppet = true; cancelAnimationFrame(raf); removeEventListener('resize', storrelse); film.rydd(); r.dispose(); r.domElement.remove(); if (svak) giOpp(); }
  r.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); stopp(true); });
  const stråle = new T.Raycaster(), mus = new T.Vector2();
  r.domElement.addEventListener('click', e => { if (S?.fase !== 'lobby') return; mus.set(e.clientX / B * 2 - 1, 1 - e.clientY / H * 2); stråle.setFromCamera(mus, cam); const t = stråle.intersectObjects(liste().map(a => a.sk.rot))[0]; if (t) fjern(t.object.userData.pid); });
  sett3([0, 5.6, 21], [0, 4.1, 0]); storrelse(); addEventListener('resize', storrelse);
  const sjetonger = (fra, til) => { const a = spillere.get(fra), b = spillere.get(til); if (a && b) mynter(a === b ? V3(a.sk.pos.x, a.sk.pos.y + 5, a.sk.pos.z) : a, b, 9, { hoyde: 2.4 }); };
  const skyv = x => { bilde.p.x += x - skyvX; bilde.l.x += x - skyvX; bilde.treg = 1.6; skyvX = x; }; // flytter hele bildet sidelengs til neste fase, så det blir plass til noe ved siden av
  return { triks, triksSlutt, sjetonger, skyv, vis: sett, tapp: t => { tapp = t; }, lys: lysNytt, lek: m => { if (lek && S.fase === 'spor') lek.o.ramme?.(m, S); }, start: () => { sist = performance.now(); raf = requestAnimationFrame(lokke); }, stopp, spol: (sek, tegnNaa = true) => { for (let i = 0; i < sek * 60; i++) steg(1 / 60); if (tegnNaa) tegn(); }, maal: film.maal, info: () => ({ ...(medFilm && { oye: film.les() }), kall: r.info.render.calls, trekanter: r.info.render.triangles, niva, bilde: [r.domElement.width, r.domElement.height] }) };
}
