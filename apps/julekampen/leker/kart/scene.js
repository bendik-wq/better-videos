// Kloden henger i verdensrommet. Kameraet står stille mens kloden vokser og snur seg, så flyturen ned til stedet alltid har fin skygge og skarpe kanter.
// A er punktet på skjermen der stedet havner, tilt er hvor skrått vi ser på bakken. Nåler festes til kloden med bredde og lengde.
import { klodeGeo, klodeMat, paaKule } from './klode.js';
import { km, kmTekst } from './regn.js';
import { lagKort } from './postkort.js';
const X0 = 60, Y0 = 30, Z0 = 236, G = Math.PI / 180, glatt = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const OMR = { N: [64.6, 15.5, 16.5], E: [51, 13, 40], V: [18, 12, 200] }, SMELL = 3.55;
export default (k, S) => {
  const { T, V3, klem, mat } = k, L = S.spor?.lek || {}, rolig = k.rolig, geo = klodeGeo(T), rot = new T.Group(), R0 = 4.75; k.gruppe.add(rot); rot.position.set(X0, Y0, Z0);
  const kast = [], last = new T.TextureLoader(), tom = n => { const t = last.load(`/bilde-kart-${n}.webp`, () => { if (!--igjen) klar = 1; }); t.anisotropy = 8; t.wrapS = n === '90' ? T.RepeatWrapping : T.ClampToEdgeWrapping; kast.push(t); return t; }; let igjen = 3, klar = 0;
  const U = { r: { value: R0 }, tykk: { value: .02 }, t: { value: 0 }, klar: { value: 0 }, lav: { value: 0 }, skala: k.skaler }, M = klodeMat(T, U, ['90', '91', '92'].map(tom), k.ut);
  const klode = new T.Group(); rot.add(klode); const legg = (g, m, o = {}) => { const x = new T.Mesh(g, m); x.frustumCulled = false; Object.assign(x, o); klode.add(x); return x; };
  const hav = legg(new T.SphereGeometry(1, 180, 90), M.hav, { receiveShadow: true }); legg(geo.glod, M.glod, { renderOrder: 1 }); legg(geo.flate, M.land, { receiveShadow: true }); legg(geo.vegger, M.vegg, { castShadow: true, customDepthMaterial: M.dybde }); legg(geo.sjo, M.sjo, { receiveShadow: true }); legg(geo.streker, M.strek());
  const byer = new T.Points(geo.byer, M.byer); byer.frustumCulled = false; byer.renderOrder = 2; klode.add(byer);
  // Landet eller elva det spørres om, løftes opp i gull eller lyser
  const lyser = []; if (L.iso) { const [a, b, c] = geo.land(L.iso), s = M.strek(), h = { value: 1 }; const v = M.enkel({ side: T.DoubleSide, emissive: '#7a3d00', emissiveIntensity: .3 }); for (const m of [M.gull, v]) m.userData.u = { loft: h }; s.uniforms.loft = h; legg(a, M.gull, { receiveShadow: true }); legg(b, v, { castShadow: true }); legg(c, s); lyser.push(h); }
  let elvM = null; if (L.elv) { elvM = M.strek(); legg(geo.elv(L.elv), elvM, { renderOrder: 1 }); }

  // Rommet rundt: stjerner, melkevei og en myk glød bak kloden. Dekker landsbyen, som hviler så lenge.
  const rom = new T.Mesh(new T.SphereGeometry(200, 32, 20), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: U, vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: k.ut(`varying vec3 v;uniform float t,r;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec3 d=normalize(v);vec2 q=vec2(atan(d.x,-d.z),d.y)*vec2(1.,1.1);vec3 c=mix(vec3(.018,.03,.12),vec3(.05,.03,.14),n(q*2.3));float m=n(q*3.+n(q*6.))*exp(-pow((q.y+q.x*.45-.06)*3.2,2.));c+=m*vec3(.10,.08,.26);
  for(int i=0;i<2;i++){float f=i==0?46.:95.;vec2 s=q*f+float(i)*9.,g=floor(s);float a=h(g);vec2 o=fract(s)-.5-(vec2(h(g+3.),h(g+7.))-.5)*.6;c+=step(i==0?.955:.93,a)*smoothstep(i==0?.10:.12,0.,length(o))*(.65+.35*sin(t*2.+a*90.))*(i==0?1.7:.7);}
  c+=vec3(.10,.26,.62)*exp(-length(q-vec2(0.,.03))*3.4)*.75;gl_FragColor=vec4(c,1.);}`) })); rom.renderOrder = .5; rom.frustumCulled = false; rot.add(rom);
  const luft = new T.Mesh(new T.SphereGeometry(1.13, 64, 40), new T.ShaderMaterial({ side: T.BackSide, transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, vertexShader: 'varying vec3 n,p;void main(){vec4 m=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);p=normalize(m.xyz);gl_Position=projectionMatrix*m;}', fragmentShader: k.ut('varying vec3 n,p;void main(){float a=clamp(dot(normalize(n),p),0.,1.);gl_FragColor=vec4(vec3(.16,.5,1.)*pow(a,2.2)*2.6*smoothstep(0.,.22,a),1.);}') })); klode.add(luft);
  const naboer = (k.gruppe.parent?.children || []).filter(o => o !== k.gruppe && o.visible && (o.isReflector || o.type === 'Reflector' || o.isInstancedMesh || (o.isMesh && (o.material === mat || o.material.isMeshStandardMaterial || o.material.emissiveMap)))), naboerFoer = naboer.map(o => o.visible);

  // Skyer og nissesleden, bare i den første delen av turen
  const O = new T.Object3D(), pynt = new T.Group(); klode.add(pynt); { const sky = k.smelt([[0, 0, .5], [.55, -.08, .36], [-.55, -.06, .38], [.2, .22, .34], [-.24, .2, .3]].map(([x, y, s]) => k.del(new T.IcosahedronGeometry(1, 2), '#ffffff', [x, y, 0], [s, s * .8, s * .55]))), m = new T.InstancedMesh(sky, mat, 15); for (let i = 0; i < 15; i++) { const b = [14, -22, 40, 58, -40, 4, 30, -8, 66, 22, -30, 48, -52, 10, 35][i], p = paaKule(b, i * 137.5); O.position.set(...p).multiplyScalar(1.085); O.lookAt(0, 0, 0); O.scale.setScalar(.085 + .05 * (i % 3) / 2); O.updateMatrix(); m.setMatrixAt(i, O.matrix); } m.castShadow = true; m.frustumCulled = false; pynt.add(m); }
  const slede = k.deler.slede ? new T.Mesh(k.deler.slede, mat) : null; if (slede) { slede.castShadow = true; rot.add(slede); slede.visible = false; }

  // Nåla: en blank rød dråpe med lysende hvit prikk, laget av to dreide former
  const dreid = (p, hex, glod = 1) => k.del(new T.LatheGeometry(p.map(q => new T.Vector2(...q)), 40), hex, [0, 0, 0], 1, [0, 0, 0], glod), draape = []; for (let i = 0; i <= 22; i++) { const a = -Math.PI / 2 * .62 + i / 22 * (Math.PI / 2 * 1.62); draape.push([Math.max(0, Math.cos(a) * .52), 1.75 + Math.sin(a) * .52]); }
  const naalG = hex => k.smelt([dreid([[0, 0], [.035, .09], [.12, .6], [.24, 1.02], ...draape], hex), k.del(new T.SphereGeometry(.3, 24, 16), '#ffffff', [0, 1.8, .33], [1, 1, .72], [0, 0, 0], hex === '#e6162f' ? 1.35 : 1)]);
  const naal = new T.Group(), naalM = new T.Mesh(naalG('#e6162f'), new T.MeshStandardMaterial({ vertexColors: true, roughness: .16, metalness: .05, fog: false, emissive: '#ff1030', emissiveIntensity: .22 })); naalM.castShadow = true; naal.add(naalM); rot.add(naal); naal.visible = false;
  const additiv = (f, geom, mer = {}) => { const m = new T.Mesh(geom, new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { t: U.t, a: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: k.ut(`varying vec2 u;uniform float t,a;void main(){${f}}`), ...mer })); m.frustumCulled = false; m.renderOrder = 3; return m; };
  const ring = additiv('float d=length(u-.5)*2.,f=fract(t*.7),g=fract(t*.7+.5);float q=smoothstep(.07,0.,abs(d-f))*(1.-f)+smoothstep(.07,0.,abs(d-g))*(1.-g)+smoothstep(.16,.05,d)*.6;gl_FragColor=vec4(vec3(1.,.82,.25)*q*1.7*a,1.);', new T.PlaneGeometry(3.4, 3.4)), sjokk = additiv('float d=length(u-.5)*2.,f=1.-a;gl_FragColor=vec4(vec3(1.,.9,.6)*smoothstep(.12,0.,abs(d-f))*a*2.4,1.);', new T.PlaneGeometry(9, 9)), soyle = additiv('float x=abs(u.x-.5)*2.;gl_FragColor=vec4(vec3(1.,.72,.2)*pow(1.-x,2.4)*pow(1.-u.y,1.5)*a*(.85+.15*sin(t*5.)),1.);', new T.PlaneGeometry(1.5, 9).translate(0, 4.5, 0)); rot.add(ring, sjokk, soyle);

  // Snøkanten figurene står på
  const HY = 1.78, hylle = new T.Mesh(k.smelt([k.del(new T.CapsuleGeometry(.5, 17, 10, 28).rotateZ(Math.PI / 2), '#c4d3f3', [0, 0, 0], [1, .36, 1.3]), k.del(new T.BoxGeometry(20, 3, 1.1), '#8fa9dd', [0, -1.55, -.06])]), mat); hylle.receiveShadow = hylle.castShadow = true; hylle.position.set(0, HY - .17, 7.2); rot.add(hylle);
  const n = k.liste().length, FS = n > 26 ? .32 : n > 13 ? .37 : .43, rader = n > 13 ? 2 : 1;
  function oppstilling(l) { const per = Math.ceil(l.length / rader); l.forEach((a, i) => { const r = i / per | 0, ir = Math.min(per, l.length - r * per), d = Math.min(n > 7 ? 1.12 : 1.5, 11 / Math.max(1, ir - 1)); a.sk.mal.set(X0 + (i % per - (ir - 1) / 2 + (rader > 1 && r ? .5 : 0)) * d, Y0 + HY + r * .3, Z0 + 7.35 - r * .6); a.sk.vend = 0; a.skala = FS; a.sk.fart = 6; }); }
  const plasser = () => { oppstilling(k.liste()); for (const a of k.liste()) if (a.sk.pos.distanceTo(a.sk.mal) > 14) { a.sk.pos.copy(a.sk.mal); a.sk.fall = 3 + Math.random() * 2; } };

  // --- Kameraturen: hvor vi ser [bredde, lengde], hvor mange grader som får plass i høyden, og skråningen ---
  const TILT = .56, kam = { b: 30, l: 0, v: 200, z0: 0 }, qA = new T.Quaternion(), qB = new T.Quaternion(), eul = new T.Euler(), n1 = V3(0, 0, 0), A = V3(0, 0, 0), radius = v => Math.max(R0, 11.7 / (v * G)), UTE = V3(0, 4.35, -3), INNE = V3(0, 4.45, 0), FASIT = V3(0, 3.5, 0); let ned = 0;
  let R = R0, tilt = 0, inne = 0;
  function pose(b, l, v) { // kloden snus så (b, l) peker mot kameraet, og nord er opp
    R = radius(v); inne = glatt(Math.log(R0), Math.log(R0 * 1.9), Math.log(R)); tilt = TILT * inne; klode.quaternion.setFromEuler(eul.set(b * G - tilt, 0, 0)).multiply(qB.setFromEuler(eul.set(0, -l * G, 0)));
    n1.set(0, Math.sin(tilt), Math.cos(tilt)); A.lerpVectors(INNE, FASIT, ned); A.lerpVectors(UTE, A.clone(), inne); klode.position.copy(A).addScaledVector(n1, -R * inne); klode.scale.setScalar(R); U.r.value = R; U.tykk.value = (.085 + .1 * inne + .1 * inne * (1 - glatt(30, 80, R))) / R; klode.updateMatrixWorld(true);
  }
  const sted = (b, l, h = 0, ut = V3(0, 0, 0)) => ut.set(...paaKule(b, l)).multiplyScalar(1 + U.tykk.value + h / R).applyMatrix4(klode.matrix), flateQ = (b, l) => { n1.set(...paaKule(b, l)).applyQuaternion(klode.quaternion); return qA.setFromUnitVectors(V3(0, 0, 1), n1); };
  const reiseQ = qA.clone(), oppV = V3(0, 0, 0), staa = (g, b, l, s, h = 0) => { sted(b, l, h, g.position); oppV.set(...paaKule(b, l)).applyQuaternion(klode.quaternion); const bak = oppV.z < .05; oppV.multiplyScalar(.55).add(V3(0, .75, .12)).normalize(); g.quaternion.setFromUnitVectors(V3(0, 1, 0), oppV); g.scale.setScalar(s * (1 - glatt(.0, -.15, 0))); return !bak; };
  const kort_ = { m: null, inn: 0, mal: 0 }; let foto = null;
  const visKort = (b, tekst) => { if (!b) return; foto ||= lagKort(b); foto.klar(c => { if (!kort_.m) { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const w = 4.7, h = w * c.height / c.width; kort_.m = new T.Mesh(new T.PlaneGeometry(w, h, 12, 1), new T.MeshBasicMaterial({ map: t, fog: false, toneMapped: false, transparent: true })); const p = kort_.m.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, -.035 * p.getX(i) ** 2); kort_.m.renderOrder = 6; rot.add(kort_.m); } }); foto.tekst(tekst, () => { if (kort_.m) kort_.m.material.map.needsUpdate = true; }); kort_.mal = 1; };

  let tm = 0, fase = 'spor', smelt_ = false, ft = -1, fs = null, mal = null, fra = null, skrift = null, vist = 0; const andre = [], pinner = [], kiler = [];
  const fly = (b, l, v, sek) => { let dl = l - kam.l; dl = ((dl + 540) % 360 + 360) % 360 - 180; fra = { b: kam.b, l: kam.l, v: kam.v }; mal = { b, l: kam.l + dl, v, t: k.tid, sek }; };
  const smell = (kraft = 1) => { sjokk.material.uniforms.a.value = 1; k.rist(.8 * kraft); k.slag(.7 * kraft); const p = naal.position.clone().add(rot.position); k.sprut(p, 70, { farger: ['#ffffff', '#dfeaff', '#ffe9a8'], fart: 5, opp: 3, liv: 1.1, tyngde: 9, str: .2, glod: 1.4 }); k.sprut(p, 26, { farger: ['#ffc928', '#fff2c0'], fart: 7, opp: 4, liv: .8, tyngde: 8, str: .13, glod: 2.6 }); k.liste().forEach((a, i) => i % 2 && a.sk.hoppOpp(3)); };
  const festet = []; // [gruppe, bredde, lengde, størrelse, start, fall]
  function kvissSpor() {
    const u = tm, [b, l] = L.s, z = glatt(.75, SMELL - .1, u), y = Math.log(200) + (Math.log(L.v) - Math.log(200)) * z; kam.b = 18 + (b - 18) * glatt(.2, 2.4, u); kam.l = l - 150 * (1 - glatt(-.4, 2.3, u)) * (rolig ? .2 : 1) + (u > SMELL && !rolig ? Math.sin((u - SMELL) * .16) * L.v * .06 : 0); kam.v = Math.exp(y) * (u > SMELL ? 1 - .06 * glatt(0, 14, u - SMELL) : 1);
  }
  function stegNaal(dt) { // hovednåla faller, står og puster
    const [b, l] = fase === 'spor' ? L.s : fs.sted, start = fase === 'spor' ? SMELL - .3 : -9, u = klem(((fase === 'spor' ? tm : 99) - start) / .3), f = 1 - u; naal.visible = u > 0; if (!naal.visible) return; staa(naal, b, l, (fs?.naal ? .72 : L.iso ? .72 : 1.02) + Math.sin(k.tid * 2.6) * .025 * (u >= 1), 7 * f * f); if (u >= 1 && !smelt_) { smelt_ = true; if (tm < SMELL + 1 || fase !== 'spor') smell(); }
    const tr = Math.max(0, 1 - (tm - SMELL) * 3); if (fase === 'spor' && tr) naal.scale.y *= 1 - .3 * Math.sin(tr * Math.PI) * tr;
  }
  const ledd = V3(0, 0, 0);
  function nyNaal(b, l, m, s, t0, fall = 8) { const g = new T.Group(); g.add(...m); g.visible = false; rot.add(g); festet.push({ g, b, l, s, t0, fall }); return g; }

  // --- Fasiten ---
  const navnOpp = t => { if (skrift) skrift.removeFromParent(); skrift = k.skilt([t], true); skrift.scale.multiplyScalar(Math.min(2.6, 5.4 / skrift.scale.x)); skrift.position.set(4.7, 4.2, 2); rot.add(skrift); };
  function kvissFasit(f) {
    const [b, l] = f.sted = L.s, D = f.steder.map(s => km(s, L.s)); let v = L.v * 1.25; for (const [i, d] of D.entries()) if (i !== f.rett && d / 111 * 2.5 < 75) v = Math.max(v, d / 111 * 2.5); v = Math.min(v, L.iso || L.elv ? L.v * 1.35 : 75); fs = f; f.v = v;
    const graa = naalG('#7c86ad'), gm = mat; f.steder.forEach((s, i) => { if (i === f.rett) return; const sk = k.skilt([S.spor.lek.valg[i]]); sk.position.y = 2.75; sk.scale.multiplyScalar(2.1); const m = new T.Mesh(graa, gm); m.castShadow = true; nyNaal(...s, [m, sk], .62, .35 + i * .16); });
    const rette = new Set(f.stemmer[f.rett]); k.liste().forEach(a => { a.linjer = rette.has(a.p.pid) && a.p.pluss > 0 ? ['+' + k.nb(a.p.pluss)] : null; a.sk.modus = rette.has(a.p.pid) ? 'jubel' : 'trist'; }); if (rette.size) { k.fest(1); for (const s of [-1, 1]) k.konfetti(V3(X0 + s * 5, Y0 + 2, Z0 + 5), 90); } fly(b, l, v, 1.5); visKort(f.b, f.navn); if (!f.b) navnOpp(f.navn); k.slag(.6); k.liste().forEach(a => { a.visSkilt = n <= 10 && !!a.linjer; });
  }
  function naalFasitInn(f) { // under trommevirvelen: alle nålene regner ned
    fs = f; const l = f.rekke, hs = n > 12 ? .34 : .43; const stang = k.del(new T.CylinderGeometry(.05, .012, 1.2, 10).translate(0, .6, 0), '#dfe6ff');
    l.forEach(([pid, b, le, d], i) => { const a = k.spillere.get(pid); if (!a) return; const h = new T.Mesh(k.deler[`f${a.p.fig}h`], mat), s = new T.Mesh(stang, mat); h.scale.setScalar(hs / .52); h.position.y = 1.12; h.castShadow = true; const g = nyNaal(b, le, [s, h], n > 12 ? .78 : 1, .1 + (l.length - 1 - i) / Math.max(1, l.length) * .75, 9); g.pid = pid; g.nr = i; });
    const bredest = Math.max(1.4, ...l.slice(0, Math.ceil(l.length * .75)).map(q => q[3] / 111)); f.v = klem(bredest * 2.7, { N: 4.6, E: 8, V: 14 }[L.o] || 6, 190); fly(f.sted[0], f.sted[1], Math.max(f.v, OMR[L.o]?.[2] * .55 || 0), 1.1); k.liste().forEach(a => { a.visSkilt = false; a.sk.modus = 'ro'; });
  }
  function naalFasitUt(f) {
    fly(f.sted[0], f.sted[1], f.v, 1.6); smelt_ = false; ft = k.tid; if (!f.b) navnOpp(f.navn);
    const l = f.rekke; l.forEach(([pid, b, le, d], i) => { // buet strek fra nåla til riktig sted
      const p0 = V3(...paaKule(b, le)), p1 = V3(...paaKule(...f.sted)), vin = p0.angleTo(p1); if (vin < 1e-5) return; const pk = [], RF = radius(f.v); for (let j = 0; j <= 24; j++) { const u = j / 24, s = Math.sin(vin); const q = s < 1e-4 ? p0.clone().lerp(p1, u).normalize() : p0.clone().multiplyScalar(Math.sin((1 - u) * vin) / s).addScaledVector(p1, Math.sin(u * vin) / s); pk.push(q.multiplyScalar(1 + U.tykk.value * radius(kam.v) / RF + Math.sin(u * Math.PI) * Math.min(1.7 / RF, vin * .28) + .02 / RF)); }
      const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pk), 30, (i ? .035 : .06) / RF, 6), new T.MeshBasicMaterial({ color: new T.Color(i ? '#ffffff' : '#ffc928').multiplyScalar(i ? 1 : 1.8), fog: false, transparent: true, opacity: i ? .8 : 1 })); m.frustumCulled = false; m.geometry.setDrawRange(0, 0); klode.add(m); kiler.push({ m, t0: k.tid + .5 + i * .08, n: m.geometry.index.count });
    });
    festet.forEach(q => { const i = q.g.nr; if (i < 1) { const sk = k.skilt(n <= 9 ? [kmTekst(l[i][3])] : [k.spillere.get(q.g.pid)?.p.navn || '', kmTekst(l[i][3])], i === 0); sk.position.y = i === 0 ? 2.55 : 2.4; sk.scale.multiplyScalar(i === 0 ? 1.7 : 1.15); sk.visible = false; q.g.add(sk); q.sk = [sk, k.tid + .7 + i * .12]; } });
    const orden = l.map(q => k.spillere.get(q[0])).filter(Boolean); k.liste().forEach(a => orden.includes(a) || orden.push(a)); oppstilling(orden); orden.forEach((a, i) => { a.linjer = l[i] && l[i][0] === a.p.pid ? [a.p.navn, kmTekst(l[i][3])] : null; a.sk.modus = i === 0 && l.length ? 'jubel' : i < orden.length / 2 ? 'dans' : 'ro'; a.visSkilt = n <= 9; }); if (orden[0] && l.length) { orden[0].skala = FS * 1.25; k.fest(1); for (const s of [-1, 1]) k.konfetti(V3(X0 + s * 5, Y0 + 2, Z0 + 5), 120); }
    visKort(f.b, f.navn);
  }
  const lys = { himmel: .95, mane: 1.75, front: .8, varm: 70, varmFarge: '#ffd9a0', varmPos: [X0 - 4, Y0 + 9, Z0 + 12] };
  return {
    lys,
    spor(S, skifte) { fase = 'spor'; plasser(); k.kamera([X0, Y0 + 4, Z0 + 17], [X0, Y0 + 4, Z0], 38, 3); k.klippTil(); tm = Math.max(tm, (S.varighet - S.igjen) / 1000 || 0); k.liste().forEach(a => { a.visSkilt = false; a.sk.modus = a.p.svart ? 'svart' : 'ro'; }); if (L.naal) { const o = OMR[L.o]; Object.assign(kam, { b: o[0] - 8, l: o[1] - 140, v: 200 }); fly(o[0], o[1], o[2], 3); if (L.b) visKort(L.b, L.navn); } },
    ramme(m) { tm = Math.max(tm, m.t / 1000); if (m.b && !vist) { vist = 1; visKort(m.b, 'Hint!'); k.slag(.3); } for (const h of m.h || []) { const a = k.spillere.get(h.p); if (a) { a.sk.hoppOpp(h.t === 'satt' ? 4 : 6); a.sk.modus = h.t === 'satt' ? 'ro' : 'svart'; const p = a.sk.pos.clone().add(V3(0, 1.2, .2)); k.sprut(p, 14, { farger: ['#ffc928', '#fff2c0'], fart: 2.5, opp: 2, liv: .7, tyngde: 5, str: .11, glod: 2.2 }); } } },
    fasit(S) { const f = { ...S.fasit }; plasser(); k.kamera([X0, Y0 + 4, Z0 + 17], [X0, Y0 + 4, Z0], 38, 3); k.klippTil(); if (fase === 'spor') { tm = 99; if (!L.naal) { kvissSpor(); f.sted = L.s; } else if (!mal) Object.assign(kam, { b: OMR[L.o][0], l: OMR[L.o][1], v: OMR[L.o][2] }); } fase = 'vent'; if (f.naal) naalFasitInn(f); else { fs = f; smelt_ = true; k.liste().forEach(a => { a.sk.modus = 'ro'; }); } vist = 1; k.liste().forEach(a => { a.visSkilt = false; }); festet.forEach(q => { q.t0 += k.tid; q.lagt = 1; }); },
    avslor() { if (!fs) return; fase = 'fasit'; if (fs.naal) naalFasitUt(fs); else { kvissFasit(fs); ft = k.tid; } festet.forEach(q => { if (!q.lagt) { q.t0 += k.tid; q.lagt = 1; } }); },
    steg(dt, tid) {
      naboer.forEach(o => { o.visible = false; }); tm += dt; U.t.value = rolig ? 0 : tid; U.lav.value = k.kvalitet > 0 ? 1 : 0; U.klar.value = k.mot(U.klar.value, klar, dt, 3);
      if (fase === 'spor' && !L.naal) kvissSpor(); else if (mal) { const u = klem((tid - mal.t) / mal.sek), e = u * u * (3 - 2 * u), w = mal.v < fra.v ? glatt(0, .75, u) : e; kam.b = fra.b + (mal.b - fra.b) * w; kam.l = fra.l + (mal.l - fra.l) * w; kam.v = Math.exp(Math.log(fra.v) + (Math.log(mal.v) - Math.log(fra.v)) * e); if (u >= 1 && fase === 'spor' && L.naal) { kam.l = mal.l + (rolig ? 0 : L.o === 'V' ? (tid - mal.t - mal.sek) * 7 : Math.sin((tid - mal.t - mal.sek) * .25) * L_v() * .1); } }
      ned = k.mot(ned, fase === 'fasit' ? 1 : 0, dt, 3); pose(kam.b, kam.l, kam.v); luft.visible = R < 40; pynt.visible = R < 9; pynt.scale.setScalar(1 + .7 * glatt(5, 9, R)); if (pynt.visible) pynt.rotation.y = tid * .02;
      if (slede) { slede.visible = fase === 'spor' && !L.naal ? tm < 2.6 && R < 8 : L.naal && L.o === 'V' && fase === 'spor'; if (slede.visible) { const a = tid * 1.1, q = R + 1.0; slede.position.set(Math.sin(a) * q, .8 * Math.sin(a * 1.3) + 1.3, Math.cos(a) * q).add(klode.position); slede.rotation.set(.12, a + Math.PI / 2 - Math.PI / 2, 0); slede.scale.setScalar(.55); if (Math.random() < dt * 50) k.sprut(slede.position.clone().add(rot.position), 1, { farger: ['#ffc928', '#fff2c0'], fart: .3, opp: 0, liv: 1, tyngde: .4, str: .13, glod: 2.4 }); } }
      const harNaal = (fase === 'spor' && !L.naal) || (fs && !fs.naal) || fase === 'fasit'; if (harNaal) stegNaal(dt); const paa = harNaal && smelt_ && naal.visible ? 1 : 0, s = naal.visible && fs ? fs.sted : L.s;
      if (s) { for (const m of [ring, sjokk]) { sted(...s, .05, m.position); m.quaternion.copy(flateQ(...s)); } soyle.position.copy(naal.position); } ring.material.uniforms.a.value = k.mot(ring.material.uniforms.a.value, paa, dt, 5); sjokk.material.uniforms.a.value = Math.max(0, sjokk.material.uniforms.a.value - dt * 1.5); soyle.material.uniforms.a.value = k.mot(soyle.material.uniforms.a.value, paa * (fase === 'fasit' ? .8 : .28), dt, 4); for (const m of [ring, sjokk, soyle]) m.visible = m.material.uniforms.a.value > .01;
      for (const h of lyser) h.value = 1 + (fase === 'fasit' ? 1.5 : 1.1 + .25 * Math.sin(tid * 2.4)) * glatt(1.6, 3, tm); if (elvM) elvM.uniforms.loft.value = 1.14 + .08 * Math.sin(tid * 3);
      for (const q of festet) { const u = klem((tid - q.t0) / .42); q.g.visible = u > 0 && q.lagt === 1; if (!q.g.visible) continue; const f = 1 - u, foran = staa(q.g, q.b, q.l, q.s, q.fall * f * f); if (u >= 1 && !q.ned) { q.ned = 1; const p = q.g.position.clone().add(rot.position); k.sprut(p, 12, { farger: ['#ffffff', '#dfeaff'], fart: 3, opp: 2, liv: .7, tyngde: 8, str: .13, glod: 1.2 }); } q.g.visible = foran; if (q.sk) q.sk[0].visible = tid > q.sk[1]; }
      for (const q of kiler) q.m.geometry.setDrawRange(0, Math.floor(klem((tid - q.t0) / .7) * q.n / 3) * 3);
      if (kort_.m) { kort_.inn = klem(kort_.inn + dt * (kort_.mal ? 1.5 : -2)); const e = k.sprett(kort_.inn), hb = Math.tan(19 * G) * 13.6 * k.aspekt; kort_.m.position.set(hb - 2.75 + (1 - e) * 7, 5.05 + Math.sin(tid * 1.1) * .06, 3.4); kort_.m.rotation.set(-.03, -.16, -.055 + (1 - e) * -.7 + Math.sin(tid * .8) * .012); kort_.m.visible = kort_.inn > 0; }
    },
    rydd() { naboer.forEach((o, i) => { o.visible = /Reflector/.test(o.type) || o.isReflector ? k.kvalitet === 0 : naboerFoer[i]; }); kast.forEach(t => t.dispose()); M.dybde.dispose(); },
  };
  function L_v() { return OMR[L.o][2]; }
};
