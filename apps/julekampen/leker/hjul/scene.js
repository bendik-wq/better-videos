// Salen med lykkehjulet: et digert hjul i tre og messing på en sokkel, nattblått fløyelsteppe bak, og folk på hver sin sjetong på klosser til begge sider.
// Hjulet følger nøyaktig samme fysikk som serveren. Tunga er av lær og bøyer seg for hver pigg. Vinnerne løftes opp av et tårn av sjetonger.
import { FELT, N, SYM, TYV, SLIPP, lagSpinn, tomgang } from './hjulet.js';
const X0 = 60, Z0 = 236, STEG = Math.PI * 2 / N, HY = 6.42, RP = 3.79, SOK = 1.78, NP = 40, DRAX = 5.2, TYVX = -1.05, TOPP = 4.92, TL = 1.22; // HY: midten av hjulet, TOPP og TL: der lærtunga henger, og hvor lang den er
// Øynenes plass på hver figur, til tyvemaska: [høyde, dybde] i hodets egne mål
const OYNE = [[.51, .35], [.55, .3], [.5, .35], [.48, .14], [.54, .33], [.48, .38], [.18, .4], [.55, .2], [.47, .32], [.42, .37], [.5, .35], [.49, .39], [.5, .35]];

export default (k, S) => {
  const { T, V3, mat, deler, klem, sprett, mot } = k, gull = !!S.spor.lek.gull, G = new T.Group(), C = new T.Color(), O = new T.Object3D(), q0 = k.kvalitet, n0 = S.spillere.length; G.position.set(X0, 0, Z0); k.gruppe.add(G);
  const W = (x, y, z) => V3(X0 + x, y, Z0 + z), glatt = x => { x = klem(x); return x * x * (3 - 2 * x); }, A = p => k.spillere.get(p), feltFarge = SYM.map(s => new T.Color(s.farge));
  const gjemt = (k.gruppe.parent?.children || []).filter(o => o.visible && (o.isReflector || o.type === 'Reflector' || o.isInstancedMesh || (o.isMesh && (o.material === mat || o.material.emissiveMap)))); gjemt.forEach(o => { o.visible = false; });
  const mesh = (g, p, f = G, m = mat) => { const x = new T.Mesh(g, m); x.castShadow = x.receiveShadow = true; if (p) x.position.set(...p); f.add(x); return x; };
  const mange = (g, n, f = G, m = mat) => { const x = new T.InstancedMesh(g, m, n); x.castShadow = x.receiveShadow = true; x.frustumCulled = false; f.add(x); return x; };
  const VS = 'varying vec2 u;varying vec3 p;void main(){u=uv;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const lysMat = (f, uniforms = {}, o = {}) => new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, uniforms: { a: { value: 0 }, t: { value: 0 }, c: { value: new T.Color('#ffe7b0') }, ...uniforms }, vertexShader: VS, fragmentShader: k.ut(`varying vec2 u;varying vec3 p;uniform float a,t;uniform vec3 c;${f}`), ...o });
  // Samme form i gull: treet og lakken får gullfarge, men beholder skyggen som er bakt inn
  const forgyll = (g, rod) => { const n = g.clone(), c = g.attributes.color, ut = new Float32Array(c.count * 4), gf = new T.Color('#ffc93c'), h = i => Math.max(c.getX(i), c.getY(i), c.getZ(i)), alle = []; for (let i = 0; i < c.count; i += 7) alle.push(h(i)); alle.sort((a, b) => a - b); const ref = alle[Math.floor(alle.length * .6)] || 1;
    for (let i = 0; i < c.count; i++) { const r = c.getX(i), gr = c.getY(i), b = c.getZ(i), m = h(i), alt = (gr / r > .42 && gr / r < .93 && b / r < .14 && r > .1) || m < .03 || (rod && gr < r * .12), l = Math.min(1, .25 + .75 * m / ref) * .84; ut.set(alt ? [r, gr, b, c.itemSize > 3 ? c.getW(i) : 1] : [gf.r * l, gf.g * l, gf.b * l, 1], i * 4); } n.setAttribute('color', new T.BufferAttribute(ut, 4)); return n; };

  // --- Rommet ---
  { const m = mesh(deler.hjul_teppe, [0, 0, -4.6]); m.scale.x = 1.45; m.castShadow = false; } for (const s of [-1, 1]) { const m = mesh(deler.hjul_sideteppe, [s * 10.6, 0, -2.4]); m.scale.x = s; m.castShadow = false; } mesh(deler.hjul_kappe, [0, 15.1, -2.7]).castShadow = false;
  if (q0 < 2) for (const s of [-1, 1]) { const m = mesh(deler.hjul_tre, [s * 14.1, 0, -1.4]); m.scale.setScalar(1.5); m.rotation.y = -s * .3; m.castShadow = false; }
  mesh(deler.hjul_gaver, [-6.7, 0, 3.4]).rotation.y = .3; mesh(deler.hjul_gaver, [6.8, 0, 3.5]).rotation.y = -1.2;
  { const c = document.createElement('canvas'), s = c.width = c.height = q0 > 1 ? 1024 : 2048, x = c.getContext('2d'), e = s / 62; // blanke planker og en rund, rød løper med gullkant
    for (let i = 0; i < 62; i++) for (let j = -1; j < 13; j++) { const l = 17 + ((i * 37 + j * 91) % 8), y = j * 5 + (i % 3) * 1.7; x.fillStyle = `hsl(${19 + (i * 7 + j * 3) % 7} 50% ${l}%)`; x.fillRect(i * e, y * e, e - 1.5, 5 * e - 2); }
    x.translate(s / 2, s / 2 + 1.2 * e); x.scale(1, .62); for (const [r, f] of [[12.4, '#c98a1c'], [12.1, '#8d0f24'], [11.3, '#c98a1c'], [11.16, '#a5152c']]) { x.fillStyle = f; x.beginPath(); x.arc(0, 0, r * e, 0, 7); x.fill(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const g = new T.Mesh(new T.PlaneGeometry(62, 62).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: t, roughness: .55, envMapIntensity: .25 })); g.receiveShadow = true; G.add(g); }
  mesh(deler.hjul_sokkel);

  // --- Hjulet. Alt inni rotor snurrer med ---
  const H = new T.Group(), rotor = new T.Group(); H.position.y = HY; G.add(H); H.add(rotor);
  const DELT = { kant: mesh(deler.hjul_kant, null, rotor), nav: mesh(deler.hjul_nav, null, rotor), ring: mesh(deler.hjul_ring, null, H) }, gullGeo = gull ? Object.fromEntries(Object.entries(DELT).map(([n, m]) => [n, forgyll(m.geometry, n === 'nav')])) : null;
  const puter = mange(deler.hjul_felt, N, rotor), midt = i => (i + .5) * STEG;
  FELT.forEach((s, i) => { O.position.set(0, 0, 0); O.rotation.set(0, 0, midt(i)); O.scale.setScalar(1); O.updateMatrix(); puter.setMatrixAt(i, O.matrix); }); puter.castShadow = false;
  const puteF = FELT.map(s => s === TYV ? new T.Color('#1c1528') : feltFarge[s].clone().multiplyScalar(1.42));
  const symM = SYM.map((s, i) => { const l = FELT.flatMap((x, j) => x === i ? [j] : []), m = mange(deler['hjul_sym' + i], l.length, rotor); m.felt = l; return m; });
  // Tallene er trykt på filten: ett ark med alle åtte, og ett lite kort per felt
  const ark = document.createElement('canvas'); ark.width = 1024; ark.height = 512; { const x = ark.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; [2, 4, 8, 20, 4, 8, 16, 40].forEach((t, i) => { const X = (i % 4 + .5) * 256, Y = (i >> 2) * 256 + 134; x.font = `400 ${t > 9 ? 168 : 218}px 'Titan One',sans-serif`; x.lineWidth = 30; x.strokeStyle = '#2a0d06b0'; x.strokeText(t, X, Y + 7); x.fillStyle = i > 3 ? '#ffd873' : '#f6e0b4'; x.fillText(t, X, Y); }); }
  const tallT = new T.CanvasTexture(ark); tallT.colorSpace = T.SRGBColorSpace; tallT.anisotropy = 8; const tallM = new T.MeshStandardMaterial({ map: tallT, transparent: true, depthWrite: false, roughness: .85, envMapIntensity: .3 });
  const tallGeo = d => { const p = [], u = [], n = [], V = V3(0, 0, 0), Z = V3(0, 0, 1); FELT.forEach((s, i) => { if (s === TYV) return; const c = s + (d ? 4 : 0); for (const [x, y] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { V.set((x - .5) * .58, 2.2 + (y - .5) * .58, .122).applyAxisAngle(Z, midt(i)); p.push(V.x, V.y, V.z); n.push(0, 0, 1); u.push((c % 4 + x) / 4, 1 - ((c >> 2) + 1 - y) / 2); } }); const g = new T.BufferGeometry(); for (const [k, a, z] of [['position', p, 3], ['normal', n, 3], ['uv', u, 2]]) g.setAttribute(k, new T.Float32BufferAttribute(a, z)); return g; };
  const tall = mesh(tallGeo(false), null, rotor, tallM), tallG = gull ? mesh(tallGeo(true), null, rotor, tallM) : null; tall.castShadow = false; if (tallG) tallG.visible = tallG.castShadow = false;
  for (const d of ['sno', 'bar']) mesh(deler['hjul_' + d], null, H).castShadow = false;
  for (const m of [DELT.kant, DELT.nav, tall, ...symM]) m.castShadow = false; { const m = new T.Mesh(new T.CircleGeometry(4.1, 48), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); m.castShadow = true; H.add(m); }
  // Når det går fort, smøres feltene ut til ringer av farge, slik et kamera ville sett det
  const pal = new T.DataTexture(new Float32Array(FELT.flatMap(s => { const c = s === TYV ? new T.Color('#1c1528') : feltFarge[s]; return [c.r, c.g, c.b, 1]; })), N, 1, T.RGBAFormat, T.FloatType); pal.wrapS = T.RepeatWrapping; pal.needsUpdate = true;
  const smor = new T.Mesh(new T.RingGeometry(1.34, 3.53, 96, 1), lysMat('uniform sampler2D pal;uniform float v,b;void main(){float r=length(p.xy),w=-atan(p.x,p.y)/6.2831853,f=w+v;vec3 k=vec3(0.);for(int i=0;i<14;i++)k+=texture2D(pal,vec2(f+(float(i)/13.-.5)*b,.5)).rgb;k/=14.;float s=smoothstep(.42,.05,abs(r-2.98)),n=smoothstep(.26,.04,abs(r-2.06));k=mix(k,vec3(1.,.58,.10),s*.5);k=mix(k,vec3(.95,.82,.6),n*.3);float l=.42+.5*pow(max(0.,dot(normalize(p.xy),normalize(vec2(-.5,.85)))),2.)+.14*smoothstep(3.5,1.4,r);k*=l*(1.+.10*sin(r*46.));gl_FragColor=vec4(k*c,a);}', { pal: { value: pal }, v: { value: 0 }, b: { value: .02 }, c: { value: new T.Color(1, 1, 1) } }, { blending: T.NormalBlending })); smor.position.z = .34; smor.visible = false; H.add(smor);
  // Lyset i feltet under tunga: tennes for hvert klikk når hjulet går sakte, og blinker når det er avgjort
  const kile = new T.Shape(); { const a = STEG / 2 - .012; kile.moveTo(-Math.sin(a) * 1.36, Math.cos(a) * 1.36); kile.lineTo(-Math.sin(a) * 3.52, Math.cos(a) * 3.52); kile.absarc(0, 0, 3.52, Math.PI / 2 + a, Math.PI / 2 - a, true); kile.lineTo(Math.sin(a) * 1.36, Math.cos(a) * 1.36); kile.absarc(0, 0, 1.36, Math.PI / 2 - a, Math.PI / 2 + a, false); }
  const skinn = new T.Mesh(new T.ShapeGeometry(kile, 6), lysMat('void main(){float r=length(p.xy);gl_FragColor=vec4(c*a*(.55+.45*smoothstep(1.4,3.4,r)),1.);}')); skinn.position.z = .13; rotor.add(skinn);
  // Pærene i ringen
  const paere = mange(deler.hjul_paere, NP, H, new T.MeshBasicMaterial({ fog: false, vertexColors: true })); paere.castShadow = paere.receiveShadow = false; for (let i = 0; i < NP; i++) { const a = (i + .5) / NP * Math.PI * 2; O.position.set(-Math.sin(a) * 4.42, Math.cos(a) * 4.42, .30); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); paere.setMatrixAt(i, O.matrix); paere.setColorAt(i, C.set('#ffcf70')); }
  // Tunga henger i beslaget på toppen. Formen bøyes hjørne for hjørne
  mesh(deler.hjul_beslag, [0, TOPP + .06, .36], H).scale.setScalar(1.32); const tunge = mesh(deler.hjul_tunge.clone(), [0, TOPP, .60], H), tp = tunge.geometry.attributes.position, TB = Float32Array.from({ length: tp.count * 3 }, (_, i) => [tp.getX(i / 3 | 0), tp.getY(i / 3 | 0), tp.getZ(i / 3 | 0)][i % 3]); tunge.geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(TB), 3)); let bv = 9;
  const boy = v => { if (Math.abs(v - bv) < .002) return; bv = v; const q = tunge.geometry.attributes.position; for (let i = 0; i < q.count; i++) { const x = TB[i * 3], s = -TB[i * 3 + 1] * TL, u = klem(s / TL), w = v * (.62 + .55 * u); q.setXYZ(i, Math.sin(w) * s + Math.cos(w) * x, -Math.cos(w) * s + Math.sin(w) * x, TB[i * 3 + 2]); } q.needsUpdate = true; tunge.geometry.computeVertexNormals(); }; boy(0);
  // Symbolet som smetter ut av hjulet når det er avgjort, med stråler bak
  // Tyvemaska er svart med øyne som lyser i mørket, de andre symbolene er i dypt gull
  const svart = g => { const n = g.clone(), c = g.attributes.color, ut = new Float32Array(c.count * 4), mork = new T.Color('#1b1330'); for (let i = 0; i < c.count; i++) { const h = Math.max(c.getX(i), c.getY(i), c.getZ(i)), rod = c.getX(i) > 1.5 * c.getY(i) && h > .5, q = rod ? [.04, .015, .06, 1] : h > .1 ? [mork.r, mork.g, mork.b, 1] : [1, .74, .26, .42]; ut.set(q, i * 4); } n.setAttribute('color', new T.BufferAttribute(ut, 4)); return n; };
  const dyp = g => { const n = g.clone(), c = g.attributes.color, ut = new Float32Array(c.count * 4); for (let i = 0; i < c.count; i++) ut.set([c.getX(i) * .6, c.getY(i) * .55, c.getZ(i) * .5, 1], i * 4); n.setAttribute('color', new T.BufferAttribute(ut, 4)); return n; };
  const storGeo = SYM.map((s, i) => i === TYV ? svart(deler.hjul_sym4) : dyp(deler['hjul_sym' + i])), stor = storGeo.map(g => { const m = mesh(g, [0, HY, 2.4]); m.visible = false; return m; }), sol = new T.Mesh(new T.CircleGeometry(4.7, 64), lysMat('void main(){float d=length(p.xy)/4.7,w=atan(p.y,p.x),s=.5+.5*sin(w*12.+t*.8),q=.5+.5*sin(w*7.-t*.5);gl_FragColor=vec4(c*a*pow(1.-d,1.3)*(.35+.9*s*s+.4*q*q)*smoothstep(.05,.25,d),1.);}')); sol.position.set(0, HY, 1.3); sol.visible = false; G.add(sol);

  // --- Tribunene: hver spiller står på sin egen sjetong, på klosser i tre på hver side av hjulet. Bakerste rad høyest ---
  const cols = n0 <= 12 ? 2 : n0 <= 24 ? 3 : 4, sk = [0, 0, 1, .72, .54][cols], KH = 1.3 * sk, STIG = [0, 0, 2.85, 2.05, 1.58][cols], XY = [0, 0, 11.1, 11.4, 11.6][cols], plass = new Map(), rader = Math.max(n0 < 5 ? 1 : 2, Math.ceil(Math.ceil(n0 / 2) / cols));
  const sted = (side, rad, kol) => ({ x: side * (XY - (cols - 1 - kol + (rad % 2) * .5) * 2.02 * sk), y: KH + rad * STIG, z: 3.1 - rad * 1.72 * sk });
  { const l = []; for (const s of [-1, 1]) for (let r = 0; r < rader; r++) for (let c = 0; c < cols; c++) { const p = sted(s, r, c), h = r ? STIG / 2 : KH; for (let q = 0, n = !r ? 1 : c === 0 || c === cols - 1 ? Math.ceil(p.y / h) : 3; q < n; q++) l.push([p.x, p.y - h * (q + 1), p.z, h / 1.16]); } const m = mange(deler.hjul_kloss, l.length); l.forEach(([x, y, z, h], i) => { O.position.set(x, y, z); O.rotation.set(0, 0, 0); O.scale.set(sk, h, sk); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); }
  const fordel = () => { const l = k.liste(), h = Math.ceil(l.length / 2); l.forEach((a, i) => { if (plass.has(a)) return; const s = i < h ? -1 : 1, j = i < h ? i : i - h, r = Math.floor(j / cols), p = sted(s, r, j % cols); plass.set(a, { ...p, s, tarn: 0, vil: 0, bygg: 0, farge: 0, nr: i }); }); }; fordel();
  // Sjetongene under føttene, og tårnene de bygger når noen vinner. Én farge om gangen, så hver farge er ett tegnekall
  const TF = [...SYM.slice(0, 4).map(s => s.farge), '#ffc93c'], BMAX = Math.max(24, n0 + 130), brikker = mange(deler.hjul_brikke, BMAX), BH = .24;
  // Innsatsen: små sjetonger i feltets farge på kanten av klossen
  const SMAX = Math.max(20, n0 * 10), sma = mange(deler.hjul_sjetong, SMAX), innsatser = new Map(); let smaaRort = true;
  const visInnsats = (a, tekst, straks) => {
    const d = tekst.endsWith('d'), vil = [0, 1, 2, 3].flatMap(f => Array(+tekst[f] || 0).fill(f)); let q = innsatser.get(a); if (!q) innsatser.set(a, q = { t: '', l: [] }); if (q.t === tekst) return false; q.t = tekst; const gml = q.l.filter(x => !x.ut), ny = [];
    for (const [rad, L] of [[0, vil], [1, d ? vil : []]]) L.forEach((f, i) => { const j = gml.findIndex(x => x.f === f && x.rad === rad); if (j >= 0) { const x = gml.splice(j, 1)[0]; x.i = i; ny.push(x); } else ny.push({ f, i, rad, u: straks ? 1 : 0, vent: rad ? i * .05 : 0 }); });
    gml.forEach(x => { x.ut = { t: 0, fall: 1 }; }); q.l = [...ny, ...gml]; smaaRort = true; return ny.some(x => x.u === 0);
  };

  // --- Nissen er croupier, og tyvens utstyr ligger klart ---
  const nis = k.figur(0, { mik: true }); nis.rot.scale.setScalar(1.18); nis.pos.set(X0 - DRAX, SOK, Z0 + 1.15); nis.mal.copy(nis.pos); nis.modus = 'prat'; nis.vend = .25;
  const maske = mesh(deler.hjul_maske, null, null || G), sekk = mesh(deler.hjul_sekk); maske.visible = sekk.visible = false;
  const snoball = mange(new T.IcosahedronGeometry(.17, 2), 24), baller = []; snoball.material = new T.MeshStandardMaterial({ color: '#eef3ff', roughness: .9 }); for (let i = 0; i < 24; i++) snoball.setMatrixAt(i, O.matrix.makeScale(0, 0, 0));

  // --- Tilstand ---
  let m = null, F = S.fase === 'fasit' ? S.fasit : null, lt = 0, sistT = 0, sp = null, f = 0, v = 0, ta = 0, tv = 0, sistK = -1, forst = true, fase = '', f0 = 0, kamN = '', blunk = 0, drar = null, drarT = 0, tarT = 0, tyv = null, tatt = false, forgylt = false, totalt = 0, samlet = 0, jager = -1, vantS = -1, vinnere = [], hopp = new Map(), avgjortT = -1, blaff = 0, vises = false;
  const lys = { himmel: .3, mane: 1.15, front: .45, varm: 150, kant: 1.9, varmFarge: '#ffc88c', varmPos: [X0, 9.6, Z0 + 9.5] }, LYS = { vanlig: [.3, 1.15, .45, 150], naer: [.2, .72, .34, 145], fest: [.28, 1.1, .45, 120], tyv: [.24, .6, .34, 120] };
  const kam = (navn, p, l, fov, treg, klipp, skarp, bredde = 2.4) => { if (kamN === navn) return; kamN = navn; k.fokus(skarp || null, { bredde }); k.kamera([X0 + p[0], p[1], Z0 + p[2]], [X0 + l[0], l[1], Z0 + l[2]], fov, treg); if (klipp) k.klippTil(); };
  const VID = [[0, 6.4, 25.8], [0, 5.05, 0], 34]; // teksten ligger i nedre femtedel av bildet, så alt siktes litt lavt
  const hjem = a => { const p = plass.get(a); return V3(X0 + p.x, p.y + BH * sk * (1 + p.tarn), Z0 + p.z); };
  // Hopp i bue fra der figuren er til et nytt sted. til() leses levende
  const flytt = (a, til, tid = .7, hoyde = 1.8, stor = sk) => hopp.set(a, { fra: a.sk.pos.clone(), til, t: 0, v: tid, h: hoyde, s0: a.skala, s1: stor });
  const VP = [0, 1, 2, 3].map(() => V3(0, 0, 0)), visLys = i => { VP.forEach((p, j) => { const s = j % 2 ? 1 : -1; k.lyskaster(j, i == null ? null : p, { farge: j < 2 ? '#ffe2a0' : SYM[i].farge, styrke: j < 2 ? .6 : .85, bredde: 1.55, fra: [X0 + s * (j < 2 ? 13.5 : 6.4), 16, Z0 + (j < 2 ? 9 : 5)] }); }); vises = i != null; };
  const sett = () => { fordel(); k.liste().forEach(a => { const p = plass.get(a), h = hjem(a); a.skala = sk; a.visSkilt = n0 <= 14; a.linjer = [a.p.navn]; a.sk.vend = -p.s * .42; a.sk.modus = 'ro'; a.sk.pos.copy(h); a.sk.mal.copy(h); a.loft = 0; }); };
  const start = straks => { forst = false; sett(); kam('vid', ...VID, 1.6, true); if (straks) forgyll2(true); };
  const forgyll2 = straks => { if (!gull || forgylt) return; forgylt = true; for (const n in DELT) DELT[n].geometry = gullGeo[n]; tall.visible = false; tallG.visible = true; if (!straks) { for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; k.sprut(W(Math.cos(a) * 3.9, HY + Math.sin(a) * 3.9, .8), 9, { farger: ['#fff2c0', '#ffc928', '#ffae2e'], fart: 2.6, opp: 1.4, liv: 1.2, tyngde: 3, str: .2, glod: 2.6 }); } k.rist(.3); k.slag(.7); k.blink?.('#ffe2a0', .4); blaff = 1; k.liste().forEach(a => a.sk.hoppOpp(5 + Math.random() * 2)); } };
  const stegVis = tid => VP.forEach((p, j) => { const w = tid * (k.rolig ? .5 : 1.9) + j * 1.9; p.set(X0 + (j % 2 ? 1 : -1) * (9.9 + Math.sin(w) * 2.3), SOK - .4, Z0 + 3.2 + Math.cos(w * .77) * 1.3); });
  const symbolVed = x => FELT[((Math.floor(x) % N) + N) % N];

  // Hvem vant hva: tårnene, tegnene over hodet og ansiktene
  function utbetal(poeng, i, straks) {
    vantS = i; vinnere = []; for (const a of k.liste()) { const p = plass.get(a), g = poeng[a.p.pid] || 0; if (!p) continue; p.farge = i < 4 ? i : 4; p.vil = g > 0 && !(tyv && a === tyv) ? Math.max(1, Math.round(9.5 * Math.sqrt(Math.min(6000, g) / 6000) * (n0 > 24 ? .75 : 1))) : 0; if (straks) p.tarn = p.vil; if (g > 0) vinnere.push([a, g]); } vinnere.sort((a, b) => b[1] - a[1]);
  }
  // Etterpå blir den som vant, stående på tårnet sitt, og de andre ser trist på
  const miner = poeng => { for (const a of k.liste()) { const g = poeng[a.p.pid] || 0; a.sk.modus = a === tyv ? 'jubel' : g > 0 ? 'jubel' : g < 0 ? (tyv ? 'sint' : 'trist') : 'ro'; } };

  const nyFase = (navn, straks) => {
    fase = navn; f0 = 0; const L = k.liste(), har = a => !!innsatser.get(a)?.l.some(x => !x.ut);
    if (navn === 'sats') { kam('vid', ...VID, 1.6); nis.modus = 'prat'; }
    if (navn === 'dra') {
      drar = A(m.drar); drarT = 0; nis.modus = 'peker'; nis.vend = .9; kam('dra', [6.9, 6.0, 12.4], [2.9, 4.75, .4], 36, 2.6, false, W(3.6, 5, .9), 2.6); for (const a of L) if (a !== drar) { a.sk.modus = 'ro'; a.sk.vend = -plass.get(a).s * .7; }
      if (drar) { drar.visSkilt = true; flytt(drar, () => W(DRAX, SOK, 1.15), .85, 2.6, 1); drar.sk.vend = -.45; } k.lyskaster(0, W(DRAX, SOK, 1.15), { bredde: 1.5, styrke: .8, fra: [X0 + 13, 15, Z0 + 5] });
    }
    if (navn === 'snurr') { nis.modus = 'dans'; for (const a of L) if (a !== drar) a.sk.modus = har(a) ? 'dans' : 'ro'; if (!straks) { k.rist(.5); k.slag(.8); k.sprut(W(3.4, 5, .9), 60, { farger: ['#fff2c0', '#ffc928'], fart: 5, opp: 2, liv: .8, tyngde: 6, str: .15, glod: 2.4 }); } if (drar) { drar.sk.rot.rotation.z = 0; drar.sk.modus = 'jubel'; flytt(drar, () => W(DRAX, SOK, 1.15), .34, .3, 1); } kam('fort', [0, 6.1, 24.4], [0, 5.25, 0], 34, 1.4); k.lyskaster(0, null); }
    if (navn === 'ut' || navn === 'tyv') {
      avgjortT = 0; k.lyskaster(0, null); k.lyskaster(1, null); if (drar) { const a = drar; flytt(a, () => hjem(a), .8, 2.4); drar = null; if (n0 > 14) a.visSkilt = false; }
      if (!straks) { k.rist(.75); k.slag(1); }
    }
    if (navn === 'ut') {
      const i = FELT[m.felt], P = {}; for (const [p, s] of Object.entries(m.s)) { const ant = [...s.slice(0, 4)].map(Number), sum = ant.reduce((x, y) => x + y, 0), d = (s[4] ? 2 : 1) * m.v[p]; P[p] = Math.min(6000, ant[i] * d * SYM[i].ganger * (gull ? 2 : 1) - sum * d); } utbetal(P, i); miner(P); nis.modus = 'jubel'; k.stemning(i === 3 || gull ? 'gull' : 'fest');
      stegVis(0); visLys(i); kam('smell', ...VID, 5, true); k.blink?.('#fff0c8', .5); const topp = W(0, HY + 3, 1); k.sprut(topp, 90, { farger: ['#fff2c0', SYM[i].farge, '#ffc928'], fart: 7, opp: 3, liv: 1.3, str: .22, glod: 2.2 }); if (vinnere.length) for (const s of [-1, 1]) k.konfetti(W(s * 8, 3, 2.5), i === 3 ? 200 : 110);
      const per = Math.min(16, Math.floor(110 / Math.max(1, vinnere.length))); vinnere.slice(0, 22).forEach(([a], j) => k.mynter(W(0, HY + 3, 1), a, Math.max(3, per), { tid: .8, mellom: .07, hoyde: 2.5, str: .62 })); void 0;
      for (const [a, q] of innsatser) for (const x of q.l) if (!x.ut && x.f !== i) x.ut = { t: -.2 - Math.random() * .7, hus: 1 }; smaaRort = true;
    }
    if (navn === 'tyv') { tyv = A(m.tyv); tatt = false; samlet = 0; totalt = [...innsatser].reduce((s, [a, q]) => s + (a === tyv ? 0 : q.l.filter(x => !x.ut).length), 0); jager = -1; for (const a of L) { a.sk.modus = 'skrem'; a.sk.hoppOpp(5); } nis.modus = 'skrem'; k.stemning('ran'); k.blink?.('#ff2a1a', .5); kam('smell', ...VID, 5, true); }
  };

  return {
    lys,
    spor() { if (forst) start(false); },
    ramme(x) {
      if (forst) start(x.f !== 'sats' && gull); if (!m) { lt = x.t / 1000; } const ny = !m || m.f !== x.f, forrige = m; m = x; sistT = x.t / 1000; if (Math.abs(lt - sistT) > .4) lt = sistT;
      if (gull && !forgylt && (x.f !== 'sats' || x.t > 1500)) forgyll2(!forrige);
      fordel(); for (const [p, s] of Object.entries(x.s)) { const a = A(p); if (a && x.f !== 'ut' && x.f !== 'tyv' && visInnsats(a, s, !forrige) && !drar) { a.sk.hoppOpp(3.4); if (a.sk.modus === 'ro') a.sk.modus = 'dans'; } } if (x.f === 'sats') for (const [a, q] of innsatser) if (q.t && !x.s[a.p.pid]) visInnsats(a, '0000');
      if (x.v0 != null && !sp) { sp = lagSpinn(x.fra, x.v0); }
      if (ny) nyFase(x.f, !forrige);
      for (const h of x.h || []) { const a = A(h.p); if (h.t === 'doble' && a) { a.sk.hoppOpp(7.5); k.sprut(hjem(a).add(V3(0, 2 * sk, .3)), 26, { farger: ['#ffc928', '#fff2c0'], fart: 4, opp: 4, liv: .8, str: .18, glod: 2.2 }); } if (h.t === 'kast' && a && tyv && baller.length < 24) { baller.push({ a, t: 0, d: V3((Math.random() - .5) * 1.1, Math.random() * 1.1 + .4, 0) }); a.sk.hoppOpp(3.5); } }
    },
    fasit(S) {
      const straks = forst; if (forst) start(true); F = S.fasit; fase = 'fasit'; f0 = 0; drar = null; k.stemning('fest'); if (F.felt == null) { kam('vid', ...VID, 2); return; }
      const P = Object.fromEntries(S.spillere.map(p => [p.pid, p.pluss])), i = FELT[F.felt]; tyv = F.tyv ? A(F.tyv) : null; hopp.clear(); utbetal(P, i, straks); miner(P); if (straks) { for (const [p, s] of Object.entries(F.s)) { const a = A(p); if (a && !F.tyv) visInnsats(a, [...s].map((c, j) => j === i || j > 3 ? c : '0').join(''), true); } }
      const best = new Set([...vinnere.slice(0, n0 > 14 ? 6 : 99).map(x => x[0])]); for (const a of k.liste()) { const g = P[a.p.pid]; a.visSkilt = n0 <= 14 || best.has(a); a.linjer = g ? [a.p.navn, (g > 0 ? '+' : '−') + k.nb(Math.abs(g))] : [a.p.navn]; }
      if (tyv) { tatt = true; samlet = totalt = Math.max(1, totalt); tyv.sk.pos.copy(W(TYVX, SOK, 1.45)); tyv.sk.mal.copy(tyv.sk.pos); tyv.skala = 1; tyv.sk.vend = 0; tyv.visSkilt = true; nis.modus = 'skrem'; k.stemning('ran'); kam('tyvslutt', [-.4, 4.0, 11.2], [.05, 2.65, .8], 36, 2, false, W(TYVX, 3, 1.45), 2.6); k.lyskaster(0, tyv, { bredde: 1.7, styrke: .6, farge: '#ffe0b0' }); return; }
      if (i === 3 || gull) k.stemning('gull'); nis.modus = 'jubel'; const b = vinnere[0]; if (b && n0 <= 14) { const p = plass.get(b[0]), x = p.x, y = p.y + BH * p.vil; kam('best0', [x * .56, y + 1.9, 14.6], [x * .92, y + .5, 0], 36, 2.2, true, b[0], 2.4); kam('best', [x * .68, y + 1.05, 12.2], [x * .94, y + .5, 0], 36, .7, false, b[0], 2.4); k.lyskaster(0, b[0], { bredde: .9, styrke: .7, farge: '#ffe9c0' }); for (const a of k.liste()) if (plass.get(a).y < p.y - .5) a.visSkilt = false; } else kam('fasit', [0, 6.2, 24.8], [0, 5.1, 0], 34, 1.6); k.fest(vinnere.length ? 1 : 0);
    },
    steg(dt, tid) {
      f0 += dt; lt = Math.min(lt + dt, sistT + .45); const L = k.liste(), hast = Math.abs(v);
      // Hjulet
      if (fase === 'fasit' && F && !sp) { f = F.hvile; v = 0; } else if (sp && m) { sp.til(lt - m.t0 / 1000 + (fase === 'ut' || fase === 'tyv' ? 60 : 0) * 0); if (fase === 'snurr') { f = sp.f; v = sp.v; } } else if (m) { f = tomgang(S.spor.lek.base, lt); v = .34; }
      if (sp && fase !== 'snurr' && fase !== 'fasit' && avgjortT >= 0) { avgjortT += dt; sp.til(sp.t + dt * 1.0001); f = sp.f; v = sp.v; } if (fase === 'fasit' && sp) { sp.til(sp.t + dt); f = sp.f; v = sp.v; }
      rotor.rotation.z = -(f + SLIPP) * STEG; const c = sp ? sp.c : Math.floor(f), x = f - c, klikk = c !== sistK; sistK = c;
      // Lærtunga følger piggen til den slipper, og smetter tilbake med etterdønninger
      const ph = (x - 1 + SLIPP) * RP * STEG + .25, pv = (x + SLIPP) * RP * STEG - .25, ved = ph > 0 ? Math.atan2(ph, 1.1) : pv < 0 ? Math.atan2(pv, 1.1) : null; tv += (-ta * 1900 - tv * 17) * Math.min(dt, .02); ta += tv * Math.min(dt, .02); if (ved != null && (ved > 0 ? ta < ved : ta > ved)) { ta = ved; tv = 0; } ta = klem(ta, -.35, .6); boy(hast > 9 ? .33 + Math.sin(tid * 83) * .10 : ta);
      // Uskarpheten når det går fort
      const uk = glatt((hast - 7) / 7); smor.visible = uk > .01; if (smor.visible) { smor.material.uniforms.a.value = uk * .985; smor.material.uniforms.v.value = (f + SLIPP) / N; smor.material.uniforms.b.value = Math.min(.9, hast / N * .045); smor.material.uniforms.c.value.setScalar(lys.mane * .75 + .3); }
      // Feltene: det under tunga tennes når det går sakte, og vinnerfeltet blinker
      const na = ((c % N) + N) % N, sakte = fase === 'snurr' && hast < 5.5, ferdig = avgjortT >= 0 || (fase === 'fasit' && F?.felt != null), s0 = FELT[na]; if (klikk && sakte) blunk = 1; blunk = Math.max(0, blunk - dt * 2.2);
      const puls = k.rolig ? .5 : .5 + .5 * Math.sin(tid * 9); skinn.rotation.z = midt(na); skinn.visible = sakte || ferdig; skinn.material.uniforms.c.value.copy(s0 === TYV ? C.set('#ff2a1a') : feltFarge[s0]); skinn.material.uniforms.a.value = ferdig ? .5 + .9 * puls : (.35 + .75 * blunk) * glatt((5.5 - hast) / 2);
      for (let i = 0; i < N; i++) { const mrk = ferdig ? (i === na ? 1.25 : .34) : sakte ? .62 + .55 * (i === na) : 1; puteF[i].m = mot(puteF[i].m ?? 1, mrk, dt, 7); puter.setColorAt(i, C.copy(puteF[i]).multiplyScalar(puteF[i].m)); } puter.instanceColor.needsUpdate = true;
      symM.forEach(q => { q.felt.forEach((i, j) => { const her = i === na && (sakte || ferdig), g = q['g' + i] = mot(q['g' + i] ?? 1, her ? 1.22 + .1 * blunk : 1, dt, 12), a = midt(i), r = 2.97; O.position.set(-Math.sin(a) * r, Math.cos(a) * r, .125 + (g - 1) * .5); O.rotation.set(0, 0, a); O.scale.setScalar(.8 * g * (uk > .97 ? .001 : 1)); O.updateMatrix(); q.setMatrixAt(j, O.matrix); }); q.instanceMatrix.needsUpdate = true; });
      // Pærene løper rundt i takt med hjulet
      blaff = Math.max(0, blaff - dt * 1.4); const lop = fase === 'snurr' ? tid * Math.min(26, 5 + hast * 1.1) : tid * 5; for (let i = 0; i < NP; i++) { const topp = Math.min(i + .5, NP - i - .5); let p = (i + Math.floor(lop)) % 4 < 2 ? 1 : .12; if (sakte && hast < 3.2) p = topp < 2 + blunk * 5 ? 1 : 0; if (ferdig || blaff > 0) p = k.rolig ? .8 : Math.floor(tid * 6 + i % 2) % 2 ? 1 : .15; const rod = (fase === 'tyv' || (fase === 'fasit' && tyv)); C.set(rod ? '#ff3a24' : forgylt ? '#ffdc8c' : '#ffbe62').multiplyScalar(.22 + p * 2.6); paere.setColorAt(i, C); } paere.instanceColor.needsUpdate = true;
      // Det store symbolet
      { const i = ferdig ? s0 : -1, w = fase === 'fasit' ? 9 : avgjortT - .12, h = sprett(klem(w / .7)), vis = i >= 0 && w > 0 && !(tyv && (fase === 'fasit' || f0 > 2)); stor.forEach((q, j) => { q.visible = vis && j === i; if (q.visible) { q.scale.setScalar(.8 + 3.3 * h); q.position.set(0, HY + 3 * (1 - glatt(w / .45)), .6 + 2.1 * glatt(w / .45)); if (j === TYV) q.rotation.set(0, Math.sin(tid * 2.2) * .22, Math.sin(tid * 17) * .05); else q.rotation.set(0, (1 - glatt(w / 1.1)) * -6.283 + Math.sin(tid * 1.5) * .28, 0); } }); sol.visible = vis; sol.material.uniforms.t.value = tid; sol.material.uniforms.a.value = mot(sol.material.uniforms.a.value, vis ? .17 : 0, dt, 5); sol.material.uniforms.c.value.copy(i === TYV ? C.set('#ff2a1a') : C.set('#ffcf70')); }

      // Kamera og folk mens hjulet går
      if (fase === 'snurr') {
        if (f0 > 3.7 && hast < 9) kam('inn', [1.4, 8.0, 15.2], [0, 7.85, 0], 33, 1.5, false, W(0, HY + 2, .3), 3); if (hast < 3.1 && f0 > 3.7) { kam('tunge', [.8, 9.75, 9.0], [0, 9.3, .2], 34, 1.5, false, W(0, HY + 3.4, .4), 1.8); k.stemning('spenn'); }
        if (klikk && sakte) for (const a of L) { const q = innsatser.get(a)?.l; if (!q?.length) continue; if (q.some(b => b.f === s0 && !b.ut)) { a.sk.hoppOpp(3.2); a.sk.modus = 'jubel'; } else a.sk.modus = s0 === TYV ? 'skrem' : 'tenk'; }
      }
      if (fase === 'ut' && f0 > 1.25 && vinnere.length && n0 <= 14) { const l = vinnere.map(q => plass.get(q[0]).s), en = l.every(q => q === l[0]); if (en) kam('side', [l[0] * 7.4, 5.4, 17.5], [l[0] * 8.9, 3.6, .8], 37, 2, false, W(l[0] * 9.5, 3.6, 2), 3.6); }
      if (fase === 'fasit' && n0 > 14 && f0 > 3 && !tyv && vinnere[0]) { const a = vinnere[0][0], p = plass.get(a); kam('best', [p.x * .62, p.y + 2.2, 15.5], [p.x * .86, p.y + 1.5, 0], 34, 1.3, false, a, 3); }
      if (vises) { stegVis(tid); if (fase !== 'ut') vises = false; }
      const mal = LYS[fase === 'snurr' && sakte ? 'naer' : fase === 'tyv' || (fase === 'fasit' && tyv) ? 'tyv' : ferdig ? 'fest' : 'vanlig']; ['himmel', 'mane', 'front', 'varm'].forEach((q, i) => { lys[q] = mot(lys[q], mal[i], dt, 4); }); const alarm = fase === 'tyv' && f0 < 2.1; if (alarm && !k.rolig) lys.varm = mal[3] * (1.05 + .75 * Math.sin(f0 * 11)); lys.varmFarge = alarm ? '#ff4a30' : '#ffc88c'; lys.varmPos[1] = fase === 'snurr' && sakte ? 11 : 9.4;

      // Den som drar: henger etter en pigg med hele tyngden, så slipper den
      const heng = () => { const a = -.10 - .16 * klem((drarT - tarT) / 1.2) + .04 * Math.sin(tid * 5); return W(Math.cos(a) * RP + .30, HY + Math.sin(a) * RP - 2.05, .98); };
      if (fase === 'dra' && drar) { drarT += dt; if (m.tar && drarT > .85) { drar.sk.modus = 'jubel'; if (!tarT) { tarT = drarT; flytt(drar, heng, .32, .5, 1); } else if (!hopp.has(drar)) { drar.sk.pos.copy(heng()); drar.sk.mal.copy(drar.sk.pos); } drar.sk.rot.rotation.z = Math.sin(tid * 5) * .13; } else drar.sk.modus = 'dans'; }
      for (const [a, h] of hopp) { h.t += dt; const u = klem(h.t / h.v), til = h.til(); a.sk.pos.lerpVectors(h.fra, til, glatt(u)); a.skala = h.s0 + (h.s1 - h.s0) * u; a.sk.pos.y += Math.sin(u * Math.PI) * h.h; a.sk.mal.copy(a.sk.pos); if (u >= 1) { hopp.delete(a); a.sk.trykk = .8; } }

      // Tyven: lyskasterne leter, tunga i kinnet, og så rett i sekken med alt
      if (fase === 'tyv' && tyv) {
        const rang = [...L].sort((a, b) => a.p.poeng - b.p.poeng).slice(0, Math.max(2, Math.ceil(L.length / 2))), TT = [.5, .68, .88, 1.1, 1.36, 1.68, 2.05]; let j = -1; TT.forEach((q, i) => { if (f0 > q) j = i; });
        if (j >= 0 && j !== jager) { jager = j; const siste = j === TT.length - 1, a = siste ? tyv : rang[(plass.get(tyv).nr + (TT.length - 1 - j) * 3 + j) % rang.length]; k.lyskaster(0, a, { bredde: .95 * sk, styrke: siste ? .55 : 1, farge: '#fff0d0' }); k.lyskaster(1, a, { bredde: .95 * sk, styrke: siste ? .35 : .7, farge: '#ff6a50' }); if (siste) { tyv.visSkilt = true; tyv.sk.modus = 'ler'; tyv.sk.hoppOpp(7); const p = plass.get(tyv); const d = 6.4 * Math.max(.66, sk); kam('tyv0', [p.x * .74, p.y + 2.2 * sk, p.z + d * 1.35], [p.x, p.y + .72 * sk, p.z], 34, 4, true, tyv, 1.8); kam('tyv', [p.x * .78, p.y + 1.8 * sk, p.z + d], [p.x, p.y + .72 * sk, p.z], 34, 1.6, false, tyv, 1.8); k.slag(.8); for (const b of L) if (b !== tyv) b.sk.modus = 'skrem'; } }
        if (f0 > 3.3 && !tatt) { tatt = true; flytt(tyv, () => W(TYVX, SOK, 1.45), .9, 3, 1); tyv.sk.vend = 0; for (const b of L) if (b !== tyv) b.sk.modus = 'sint'; }
        if (tatt && f0 > 3.66 && kamN === 'tyv') { kam('sokkel0', [.9, 4.9, 15.2], [.1, 3.0, .8], 36, 3, true, W(TYVX, 3, 1.45), 2.6); kam('sokkel', [.2, 4.5, 13.0], [.1, 2.85, .8], 36, .7, false, W(TYVX, 3, 1.45), 2.6); }
        if (tatt && f0 > 4.1) { const skal = Math.min(totalt, Math.floor(totalt * (f0 - 4.1) / 2.2 + (m.grep || 0) * 1.2)); tyv.sk.modus = 'sniker'; let n = 0; for (const [a, q] of innsatser) if (a !== tyv) for (const b of q.l) { if (b.ut) { n++; continue; } if (n++ < skal) { b.ut = { t: 0, sekk: 1 }; smaaRort = true; } else n--; } }
      }
      if (tyv && (tatt || (fase === 'tyv' && f0 > 2.1))) { const o = OYNE[tyv.p.fig] || OYNE[0]; if (maske.parent !== tyv.sk.hode) { tyv.sk.hode.add(maske); maske.visible = true; } maske.position.set(0, o[0], o[1] - .36); maske.scale.setScalar(.98 * (fase === 'fasit' ? 1 : sprett(klem((f0 - 2.1) / .4)) + .001)); }
      if (tyv && tatt) { sekk.visible = true; const u = totalt ? samlet / totalt : .4, st = (.6 + .65 * u) * (fase === 'fasit' ? 1 : sprett(klem((f0 - 3.6) / .5)) + .001); sekk.scale.setScalar(st); sekk.position.set(tyv.sk.pos.x - X0 + 1.95, tyv.sk.pos.y + (fase === 'fasit' ? 0 : Math.abs(Math.sin(tid * 9)) * .06), tyv.sk.pos.z - Z0 + .1); sekk.rotation.set(0, Math.sin(tid * 3) * .12, Math.sin(tid * 7) * .04); }

      // Snøballene
      if (baller.length || snoball.bruk) { snoball.bruk = baller.length; const mp = tyv ? tyv.sk.pos : null; for (let i = 0; i < 24; i++) { const b = baller[i]; O.scale.setScalar(0); if (b && mp) { b.t += dt / .55; const u = klem(b.t), p = b.a.sk.pos.clone().add(V3(0, 1.6 * sk, .3)).lerp(mp.clone().add(b.d), u); p.y += Math.sin(u * Math.PI) * 1.5; O.position.set(p.x - X0, p.y, p.z - Z0); O.scale.setScalar(1); if (u >= 1) { k.sprut(p, 14, { farger: ['#ffffff', '#dfe9ff'], fart: 3, opp: 1.5, liv: .6, str: .2, glod: 1, tyngde: 8 }); tyv.sk.trykk = Math.max(tyv.sk.trykk || 0, .8); b.vekk = true; O.scale.setScalar(0); } } O.updateMatrix(); snoball.setMatrixAt(i, O.matrix); } for (let i = baller.length - 1; i >= 0; i--) if (baller[i].vekk || !mp) baller.splice(i, 1); snoball.instanceMatrix.needsUpdate = true; }

      // Tårnene vokser under vinnerne. Hver ny sjetong smetter inn nederst
      let bi = 0; for (const a of L) { const p = plass.get(a); if (!p) continue; if (p.tarn < p.vil && (fase === 'ut' ? f0 > .75 : fase === 'fasit')) { const for_ = Math.floor(p.tarn); p.tarn = Math.min(p.vil, p.tarn + dt * (3.5 + p.vil * .55)); if (Math.floor(p.tarn) > for_) a.sk.trykk = Math.max(a.sk.trykk || 0, .35); }
        const n = Math.ceil(p.tarn) + 1, del = p.tarn % 1 || 1; for (let i = 0; i < n && bi < BMAX; i++) { const h = i === 0 && n > 1 ? del : 1; O.position.set(p.x + (i % 2 ? .03 : -.03) * sk * (n > 1), p.y + (i === 0 ? 0 : (i - 1 + (n > 1 ? del : 1)) * BH * sk), p.z); O.rotation.set(0, i * .7 + p.nr, 0); O.scale.set(sk, sk * h, sk); O.updateMatrix(); brikker.setMatrixAt(bi, O.matrix); C.set(TF[n === 1 || i % 3 === 1 ? 4 : p.farge]).multiplyScalar(n === 1 || i % 3 === 1 ? 1.2 : 1.55); brikker.setColorAt(bi++, C); }
        if (!hopp.has(a) && a !== drar && !(a === tyv && tatt)) { const h = hjem(a); a.sk.pos.y = a.sk.mal.y = h.y; a.sk.mal.x = h.x; a.sk.mal.z = h.z; }
      } brikker.count = bi; brikker.instanceMatrix.needsUpdate = true; if (brikker.instanceColor) brikker.instanceColor.needsUpdate = true;

      // Innsatsene: hver sjetong flyr fra hånda og legger seg i stabelen. Ute av spill går de til huset eller i sekken
      if (smaaRort) { let i = 0, uro = false; for (const [a, q] of innsatser) { const p = plass.get(a); if (!p) continue; q.l = q.l.filter(b => !b.vekk); for (const b of q.l) { if (i >= SMAX) break; const sx = p.x - p.s * (b.rad ? -.60 : .60) * sk, sz = p.z + .50 * sk, sy = p.y + b.i * .143 * sk; let y = sy, xx = sx, zz = sz, st = 1.3 * sk, r = 0;
          if (b.vent > 0) { b.vent -= dt; uro = true; st = 0; } else if (b.u < 1) { b.u = Math.min(1, b.u + dt / .38); uro = true; const u = glatt(b.u); xx = p.x + (sx - p.x) * u; zz = p.z + .4 * sk + (sz - p.z - .4 * sk) * u; y = p.y + 1.3 * sk * (1 - u) + (sy - p.y) * u + Math.sin(b.u * Math.PI) * .9 * sk; r = (1 - u) * 5; }
          if (b.ut) { uro = true; b.ut.t += dt / (b.ut.sekk ? .6 : .55); const u = klem(b.ut.t), e = u * u * (3 - 2 * u); if (b.ut.fall) { st *= 1 - e; y += e * .8; } else { const mx = b.ut.sekk && tyv ? sekk.position.x : 0, my = b.ut.sekk && tyv ? sekk.position.y + 1.5 * sekk.scale.x : SOK - .3, mz = b.ut.sekk && tyv ? sekk.position.z : 1.4; xx += (mx - xx) * e; zz += (mz - zz) * e; y += (my - y) * e + Math.sin(u * Math.PI) * 2.6; r = u * 9; st *= 1 - .5 * e; } if (b.ut.t >= 1) { b.vekk = true; st = 0; if (b.ut.sekk) { samlet++; sekk.rotation.z = .1; } } }
          O.position.set(xx, y, zz); O.rotation.set(r, r * .4, 0); O.scale.setScalar(st); O.updateMatrix(); sma.setMatrixAt(i, O.matrix); sma.setColorAt(i, C.copy(feltFarge[b.f]).multiplyScalar(1.6)); i++; } } sma.count = i; sma.instanceMatrix.needsUpdate = true; if (sma.instanceColor) sma.instanceColor.needsUpdate = true; smaaRort = uro; }
      nis.steg(tid, dt);
    },
    rydd() { gjemt.forEach(o => { o.visible = true; }); maske.removeFromParent(); nis.rot.removeFromParent(); pal.dispose(); tallT.dispose(); tallM.dispose(); smor.material.dispose(); if (gullGeo) Object.values(gullGeo).forEach(g => g.dispose()); snoball.material.dispose(); storGeo.forEach(g => g.dispose()); },
  };
};
