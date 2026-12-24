// Nissens rakett i 3D. Avgangen skjer på torget. Så stuper kameraet inn i en sky, og resten av turen går i en egen himmel langt unna,
// der raketten står nesten stille mens skyene, nordlyset, månen, julekuleplanetene og Julestjernen kommer imot. Alt følger tida siden avgang (tu), som serveren styrer.
import { FLUKT, ganger, tidVed, skriv } from './fart.js';
const VI = 27 * Math.PI / 180, DX = Math.cos(VI), DY = Math.sin(VI), H = 6, PZ = -2.6; // rakettens helning, og nullpunktet på torget
const SX = 1500, SY = 8, BYTT = 1.42; // midten av himmelen, og når (s) vi klipper fra torget og dit
const W = t => 24 * t + .5 * t * t, SKYTOPP = W(3.55); // hvor langt vi har flydd etter t sekunder, og hvor skylaget slutter
const FARGE = ['#e8364c', '#3f7be0', '#ffb01f', '#21a366', '#9a56dc', '#ff7a3c', '#e2579f', '#18a3b8', '#b8d24a', '#8a5cff', '#ff9a8a', '#5fd0ff'];
export default (k, S) => {
  const { T, V3, mat, deler: D, klem, sprett, mot } = k, gr = k.gruppe, lite = k.kvalitet > 1, cam = gr.parent.children.find(o => o.isCamera), O = new T.Object3D(), C = new T.Color(), C2 = new T.Color(), NUL = V3(0, 0, 0);
  let fro = 17; const rnd = () => (fro = fro * 16807 % 2147483647) / 2147483647, r2 = () => Math.random() - .5, glatt = (a, b, x) => { x = klem((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const nett = (g, m = mat, p) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; if (p) o.position.set(...p); return o; }, mange = (g, n, m = mat, kast = false) => { const o = new T.InstancedMesh(g, m, n); o.frustumCulled = false; o.receiveShadow = true; o.castShadow = kast; return o; };
  const sett = (I, i, x, y, z, s, rx = 0, ry = 0, rz = 0) => { O.position.set(x, y, z); O.rotation.set(rx, ry, rz); typeof s === 'number' ? O.scale.setScalar(Math.max(0, s)) : O.scale.set(...s); O.updateMatrix(); I.setMatrixAt(i, O.matrix); }, gjem = (I, i) => sett(I, i, 0, -900, 0, 0);
  const lysmat = (fs, uniforms = {}, o = {}) => new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { t: k.vannTid, a: { value: 1 }, ...uniforms }, vertexShader: `varying vec2 u;varying vec3 p;void main(){u=uv;p=position;vec4 q=vec4(position,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\ngl_Position=projectionMatrix*modelViewMatrix*q;}`, fragmentShader: k.ut(fs), ...o });
  const STOY = 'float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}';

  // --- Det vi viser ---
  const rekke = S.spor.lek.rekke.filter(p => k.spillere.has(p)), n = Math.max(1, rekke.length), A = p => k.spillere.get(p), hopp = new Map(), ombord = new Map(), landet = new Map(), baller = []; // hopp: pid → avhopp. ombord: pid → når figuren hoppet opp i kurven
  let f = 'sats', tu = 0, m = null, sted = '', slutt = null, dytt = 0, dyttV = 0, fart0 = 0, uro = 0, x = 0, forrigeHel = 1;

  // --- Bomull: skyer, røyk og ildkula er av samme myke stoff, med lodne kanter som slipper lyset gjennom ---
  const bom = { L: { value: V3(-.42, .74, .52).normalize() }, sk: { value: new T.Color('#6f78c8') }, ly: { value: new T.Color('#f1f5ff') }, kant: { value: new T.Color('#8fb0ff') }, varm: { value: new T.Color('#ff8a3a') }, vp: { value: V3(0, 0, 0) }, vs: { value: 0 }, luft: { value: new T.Color('#4d5cb8') }, tett: { value: 0 } };
  const bomull = new T.ShaderMaterial({ transparent: true, fog: false, uniforms: bom,
    vertexShader: 'attribute vec4 color,rk;attribute vec2 gl;varying vec3 vN,vW,vO,vF,vK;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vN=mat3(modelMatrix)*mat3(instanceMatrix)*normal;vW=w.xyz;vO=position*2.2+gl.y;vF=1.-rk.rgb;vK=vec3(rk.w,gl.x,color.r);gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: k.ut(`varying vec3 vN,vW,vO,vF,vK;uniform vec3 L,sk,ly,kant,varm,vp,luft;uniform float vs,tett;
      float H3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
      float N3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(H3(i),H3(i+vec3(1,0,0)),f.x),mix(H3(i+vec3(0,1,0)),H3(i+vec3(1,1,0)),f.x),f.y),mix(mix(H3(i+vec3(0,0,1)),H3(i+vec3(1,0,1)),f.x),mix(H3(i+vec3(0,1,1)),H3(i+vec3(1,1,1)),f.x),f.y),f.z);}
      void main(){vec3 V=cameraPosition-vW,N=normalize(vN);float d=length(V);V/=d;float n1=N3(vO*1.4),n2=N3(vO*6.),n3=N3(vO*15.),nv=dot(N,V);
        float a=smoothstep(.0,.42,nv+(n1-.5)*.16+(n2-.5)*.26+(n3-.5)*.16)*smoothstep(0.,.32,vK.x*1.34-n1*.62-n2*.40);if(a<.025)discard;
        vec3 M=normalize(N+(vec3(n1,n2,n3)-.5)*.5);float b=dot(M,L)*.5+.5;vec3 c=mix(sk,ly,mix(b,b*b,.4))*(.7+.3*vK.z);
        float r=1.-max(nv,0.);c+=kant*r*r*.30;vec3 q=vp-vW;c+=varm*vs/(1.+dot(q,q)*.05)*(.3+.7*max(0.,dot(M,normalize(q))));
        c*=vF;float g=vK.y*(.55+.9*n1);c=mix(c,vec3(1.,.40,.08)*g*2.+vec3(1.,.78,.38)*max(0.,g-.7)*3.4,clamp(g*1.6,0.,1.));
        gl_FragColor=vec4(mix(luft,c,exp(-d*d*tett)),a);}`) });
  const ull = (geo, n) => { const g = geo.clone(); g.setAttribute('rk', new T.InstancedBufferAttribute(new Float32Array(n * 4).map((_, i) => +(i % 4 === 3)), 4)); g.setAttribute('gl', new T.InstancedBufferAttribute(new Float32Array(n * 2).map((_, i) => i % 2 ? i * 3.7 % 60 : 0), 2)); const I = mange(g, n, bomull); I.receiveShadow = false; return I; };

  // --- Raketten ---
  const R = new T.Group(), kropp = new T.Group(); R.add(kropp); gr.add(R); R.rotation.z = VI;
  for (const d of ['skrog', 'nese', 'dekk', 'dyse']) kropp.add(nett(D['rakett_' + d]));
  const finner = mange(D.rakett_finne, 2, mat, true), stenger = mange(D.rakett_stang, 2, mat, true); [0, 1].forEach(i => sett(finner, i, 0, 0, 0, 1, i * Math.PI)); [-1, 1].forEach((s, i) => sett(stenger, i, -3.6, -1.15, s * 1.62, 1.12)); kropp.add(finner, stenger);
  const rute = new T.Mesh(D.rakett_rute, new T.MeshStandardMaterial({ color: '#bcd8ff', transparent: true, opacity: .22, roughness: .05, metalness: .3, side: T.DoubleSide, depthWrite: false })); kropp.add(rute);
  { const s = k.skrift('24'); s.scale.set(.62, .62, .3); s.position.set(4.1, -.12, 1.62); s.children.forEach(o => { o.castShadow = false; }); kropp.add(s); }

  // Plassene: én rad for små selskap, to eller tre rader når det er mange
  const rader = n <= 8 ? 1 : n <= 18 ? 2 : 3, per = Math.ceil(n / rader), avst = Math.min([0, 1.46, 1.2, 1.05][rader], 8.3 / Math.max(1, per - 1 + (rader > 1 ? .5 : 0))), FS = Math.min(1, avst / 1.3), midt = (rader > 1 ? -.45 : -.55) + (per < 6 ? .3 : 0);
  const sete = rekke.map((_, i) => { const r = i % rader, j = Math.floor(i / rader), her = Math.ceil((n - r) / rader); return { r, x: midt + ((her - 1) / 2 - j) * avst + (rader > 1 && r % 2 ? avst / 2 : 0) * (rader === 3 ? .8 : 1), y: 1.93 + r * .42 * FS * (rader > 1 ? 1 : 0), z: rader === 1 ? 0 : (rader === 2 ? .52 : .82) * (1 - r * (rader === 2 ? 2 : 1)) * FS * 1.15, s: FS }; });
  const kurver = mange(D.rakett_kurv, n, mat, true); sete.forEach((q, i) => sett(kurver, i, q.x, q.y, q.z, q.s * 1.02)); kropp.add(kurver);

  // Nissen er pilot, med flybriller og et skjerf som flagrer
  const pilot = k.figur(0); pilot.rot.scale.setScalar(1.12); pilot.rot.rotation.order = 'ZYX';
  { const g = D.f0h, p = g.attributes.position, c = g.attributes.color; let y = 0, z = 0, q = 0; for (let i = 0; i < p.count; i++) if (Math.max(c.getX(i), c.getY(i), c.getZ(i)) < .03 && p.getZ(i) > .1) { y += p.getY(i); z = Math.max(z, p.getZ(i)); q++; } const b = nett(D.rakett_briller); b.position.set(0, (q ? y / q : .5) + .01, (q ? z : .4) - .02); b.scale.setScalar(1.02); pilot.hode.add(b); }
  const SL = 14, skG = new T.BufferGeometry(), skP = new Float32Array((SL + 1) * 6), skC = new Float32Array((SL + 1) * 6); { const ix = []; for (let i = 0; i < SL; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); for (let i = 0; i <= SL; i++) for (let j = 0; j < 2; j++) C.set(i % 4 < 2 ? '#d8202f' : '#fff3da').toArray(skC, (i * 2 + j) * 3); skG.setIndex(ix); skG.setAttribute('position', new T.BufferAttribute(skP, 3)); skG.setAttribute('normal', new T.BufferAttribute(new Float32Array((SL + 1) * 6).map((_, i) => +(i % 3 === 2)), 3)); skG.setAttribute('color', new T.BufferAttribute(skC, 3)); }
  const skjerf = new T.Mesh(skG, new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, side: T.DoubleSide })); skjerf.frustumCulled = false; kropp.add(skjerf);

  // Ilden: en ytre og en indre flamme i hoveddysa, og én i hver sukkerstangrakett
  const ildMat = (s, l) => lysmat(`varying vec3 p;uniform float t,a;${STOY}void main(){float y=clamp(-p.x,0.,1.),v=atan(p.z,p.y);float q=N(vec2(v*2.2+t*3.,y*5.-t*16.))*.6+N(vec2(v*5.,y*11.-t*27.))*.4;float s=pow(1.-y,${l ? '1.2' : '.8'})*smoothstep(y*.8-.15,1.05,q+.35);vec3 c=mix(${l ? 'vec3(1.,.80,.42),vec3(1.,.42,.08)' : 'vec3(1.,.40,.06),vec3(.80,.07,.03)'},smoothstep(.0,.75,y));gl_FragColor=vec4(c*s*a*${s},1.);}`);
  const kon = (r0, r1) => new T.CylinderGeometry(r0, r1, 1, 26, 10, true).rotateZ(-Math.PI / 2).translate(-.5, 0, 0); // fra 0 til -1 langs x
  const ild = [[kon(1.16, .42), -7.35, 0, 0, 7.5, ildMat('1.15', 0)], [kon(.74, .08), -7.3, 0, 0, 4.6, ildMat('1.9', 1)], [kon(.42, .1), -6.1, -1.15, 1.62, 3, ildMat('1.7', 1)], [kon(.42, .1), -6.1, -1.15, -1.62, 3, ildMat('1.7', 1)]].map(([g, x, y, z, l, mt]) => { const o = new T.Mesh(g, mt); o.position.set(x, y, z); o.renderOrder = 3; kropp.add(o); return { o, l }; });
  const glo = new T.PointLight('#ff8a30', 0, 20, 1.7); glo.position.set(-9.8, .3, 1.2); R.add(glo);
  // Snø som sitter igjen etter treff
  const klatt = mange(D.rakett_haug, 24); klatt.count = 0; kropp.add(klatt); let klattN = 0;

  // --- Røyken: ett basseng for eksos, avgangsrøyk og ildkula. Sorteres bakfra hvert bilde, så de myke kantene blir riktige ---
  const RN = lite ? 60 : 150, royk = ull(D.rakett_dott, RN), rk = royk.geometry.attributes.rk, gl = royk.geometry.attributes.gl, RY = Array.from({ length: RN }, (_, i) => ({ liv: 0, fr: i * 3.7 % 60 })); let rn = 0; royk.count = 0; royk.renderOrder = 2; gr.add(royk);
  const puff = (p, v, { liv = 1.2, s0 = .3, s1 = 1.6, farge = '#ffffff', til = farge, brems = 0, g = 0, glod = 0, slukk = 3, vent = 0 } = {}) => Object.assign(RY[rn = (rn + 1) % RN], { x: p.x, y: p.y, z: p.z, vx: v.x, vy: v.y, vz: v.z, liv, max: liv, s0, s1, r: Math.random() * 6, rv: r2() * 2, brems, g, a: new T.Color(farge), b: new T.Color(til), glod, slukk, vent });
  function stegRoyk(dt) {
    const L = []; cam.getWorldDirection(F_); for (const q of RY) { if (q.liv <= 0) continue; if (q.vent > 0) { q.vent -= dt; continue; } q.liv -= dt; if (q.liv <= 0) continue; const b = Math.exp(-q.brems * dt); q.vx *= b; q.vy = q.vy * b + q.g * dt; q.vz *= b; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.d = (q.x - cam.position.x) * F_.x + (q.y - cam.position.y) * F_.y + (q.z - cam.position.z) * F_.z; L.push(q); }
    L.sort((a, b) => b.d - a.d).forEach((q, i) => { const u = 1 - q.liv / q.max, e = 1 - (1 - u) ** 2; sett(royk, i, q.x, q.y, q.z, (q.s0 + (q.s1 - q.s0) * e) * Math.min(1, u * 9 + .25), q.r + q.rv * u, q.r * 2, q.r); C.copy(q.a).lerp(q.b, Math.min(1, u * 1.6)); rk.setXYZW(i, 1 - C.r, 1 - C.g, 1 - C.b, klem((1 - u) * 1.9)); gl.setXY(i, Math.max(0, q.glod - u * q.max * q.slukk), q.fr); });
    royk.count = L.length; royk.visible = L.length > 0; royk.instanceMatrix.needsUpdate = rk.needsUpdate = gl.needsUpdate = true;
  }
  const F_ = V3(0, 0, 0), P = V3(0, 0, 0), Q = V3(0, 0, 0), plass = V3(0, 0, 0), E = new T.Euler(0, 0, 0, 'ZYX'), ZA = V3(0, 0, 1);

  // --- Torget: rampa raketten står på ---
  const rampe = nett(D.rakett_rampe, mat, [0, 0, PZ]); gr.add(rampe);

  // --- Himmelen ---
  const HI = new T.Group(); HI.position.set(SX, SY, 0); HI.visible = false; gr.add(HI);
  const uh = { value: 0 }, ug = { value: 0 }, uv = { value: 0 }, SD = { value: V3(.62, .33, -.72).normalize() };
  const kuppel = new T.Mesh(new T.SphereGeometry(420, 40, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { t: k.vannTid, h: uh, g: ug, vei: uv, sd: SD }, vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: k.ut(`varying vec3 v;uniform float t,h,g,vei;uniform vec3 sd;${STOY}
      float F(vec2 p){return N(p)*.52+N(p*2.13+7.)*.28+N(p*4.41+3.)*.2;}
      vec3 stj(vec2 q,float s,float d,float r){q*=s;vec2 i=floor(q);float a=H(i);vec2 o=fract(q)-.5-(vec2(H(i+3.1),H(i+7.7))-.5)*.7;float l=length(o),b=step(1.-d,a)*(.4+.6*H(i+5.5))*(.6+.4*sin(t*(1.5+a*3.)+a*80.));return mix(vec3(1.,.84,.62),vec3(.66,.80,1.),H(i+1.3))*b*(smoothstep(r,0.,l)+.22*smoothstep(r*3.,0.,l));}
      void main(){vec3 d=normalize(v);vec2 q=vec2(atan(d.x,-d.z),asin(d.y));vec2 f=q+vec2(.89,.45)*vei*.00055;
        vec3 c=mix(mix(vec3(.052,.082,.255),vec3(.020,.022,.095),h),mix(vec3(.008,.015,.075),vec3(.004,.004,.022),h),smoothstep(-.35,.5,q.y));
        float bd=dot(f-vec2(.25,.1),vec2(-.62,.78)),m=F(f*3.2+vec2(3.,1.)),band=exp(-bd*bd*15.)*(.15+1.1*m);float ro=smoothstep(.15,.7,h);
        c+=ro*band*mix(vec3(.045,.06,.19),vec3(.17,.06,.17),F(f*2.1+9.))*(1.-.75*smoothstep(.45,.75,F(f*6.+4.))*exp(-bd*bd*60.));
        c+=ro*pow(F(f*2.4+20.),3.)*vec3(.06,.03,.15);
        c+=stj(f,26.,.16,.075)*(.5+h)*1.5+stj(f+5.,58.,.12,.11)*(.3+.5*h)*.8+stj(f+9.,120.,.16*smoothstep(.1,.7,h)*(.3+band),.2)*.4;
        float w=max(dot(d,sd),0.);c+=vec3(1.,.55,.16)*g*(pow(w,90.)*.40+pow(w,14.)*.11);
        c+=(H(gl_FragCoord.xy+fract(t))-.5)/200.;gl_FragColor=vec4(max(c,0.),1.);}`) })); kuppel.renderOrder = -5; HI.add(kuppel);

  // Skyene: noen suser tett forbi, resten ligger som et hav under oss når vi bryter gjennom
  const SN = lite ? 24 : 51, skyer = [0, 1, 2].map(i => { const I = ull(D['rakett_sky' + i], SN / 3); HI.add(I); return I; }), sky = Array.from({ length: SN }, (_, i) => {
    if (i < SN * .42) { const naer = i % 4 === 0, z = naer ? 3.5 + rnd() * 4 : -4 - rnd() * 34, o = naer ? (i % 8 ? -7.5 - rnd() * 4 : 8.5 + rnd() * 4) : (rnd() * 2 - 1) * (5 - z * .5); return { t: 1.0 + rnd() * 3.1, o, z, s: naer ? 1 + rnd() * .8 : 1.7 + rnd() * 2 - z * .05, r: rnd() * 6 }; }
    const z = -26 - rnd() ** .8 * 215; return { hav: 1, x: rnd(), y: -rnd() * 6 - 1, z, s: 4.6 - z * .054 + rnd() * 3, r: rnd() * 6 };
  }).sort((a, b) => a.z - b.z); // bakfra og fram
  // Nordlyset: gardiner av lys
  const nordMat = lysmat(`varying vec2 u;uniform float t,a;${STOY}void main(){float r=.25+.95*pow(N(vec2(u.x*70.+sin(t*.23+u.x*9.)*2.,t*.35)),1.6);r*=.55+.6*N(vec2(u.x*9.-t*.12,3.));float b=smoothstep(0.,.05,u.y)*pow(1.-u.y,1.5)*smoothstep(0.,.12,u.x)*smoothstep(1.,.88,u.x);vec3 c=mix(vec3(.07,1.,.48),vec3(.52,.13,.95),smoothstep(.05,.62,u.y));c=mix(c,vec3(1.,.2,.5),.5*smoothstep(.55,1.,u.y));gl_FragColor=vec4(c*r*b*a*1.15,1.);}`, {}, { vertexShader: 'varying vec2 u;uniform float t;void main(){u=uv;vec3 p=position;float w=p.x*.045+instanceMatrix[3][2];p.z+=sin(w+t*.25)*9.+sin(w*2.3-t*.4)*3.5;p.x+=sin(w*1.7)*4.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);}' });
  const nord = mange(new T.PlaneGeometry(190, 46, 110, 1).translate(0, 23, 0), 3, nordMat); nord.renderOrder = -3; HI.add(nord);
  // Månen med myk ring, planetene, og en pepperkake på romtur
  const halo = (r, hex, st) => { const o = new T.Mesh(new T.PlaneGeometry(r * 2, r * 2), lysmat('varying vec2 u;uniform float a;uniform vec3 f;void main(){float d=length(u-.5)*2.;gl_FragColor=vec4(f*a*(exp(-d*d*5.)-.0067)*smoothstep(1.,.7,d),1.);}', { f: { value: new T.Color(hex).multiplyScalar(st) } })); o.renderOrder = -2; return o; };
  const mane = new T.Group(), maneM = nett(D.rakett_maane, k.lys(new T.MeshStandardMaterial({ vertexColors: true, roughness: .8, emissive: '#ffcf80', emissiveIntensity: .09 }), .8)); maneM.castShadow = false; maneM.scale.setScalar(12.5); const maneH = halo(36, '#ffe6b0', .6); maneH.position.z = -9; mane.add(maneH, maneM); HI.add(mane);
  // [type, tid den passerer, ut til siden, dybde, størrelse, dreining]
  const KU = [[0, 10.9, 7, -30, 4.6, .3], [1, 12.1, -8.5, -17, 3, 1.2], [2, 12.7, 9, -44, 5.6, 2], [1, 13.6, 7, -24, 2.6, 4], [0, 14.4, -11, -30, 5.2, 5], [2, 14.9, -7, -9, 1.6, 1], [2, 11.6, -8, 6, 1.1, 0], [1, 15.7, 13, -50, 7, 0]].slice(0, lite ? 5 : 8), kuler = [0, 1, 2].map(i => { const I = mange(D['rakett_kule' + i], 4); HI.add(I); return I; });
  const traad = mange(new T.CylinderGeometry(.03, .03, 60, 5).translate(0, 30, 0), KU.length, new T.MeshBasicMaterial({ color: '#d9a94a' })); HI.add(traad);
  const kake = nett(D.rakett_kake); kake.scale.setScalar(1.7); HI.add(kake);
  // Julestjernen: lyser svakt oppe til høyre fra starten, og vokser når vi kommer nærmere
  const stj = new T.Group(), stjM = nett(D.rakett_stjerne, k.lys(new T.MeshStandardMaterial({ vertexColors: true, roughness: .3, emissive: '#ff9a1a', emissiveIntensity: .55 }), .2)); stjM.castShadow = false;
  const stjG = new T.Mesh(new T.PlaneGeometry(2, 2), lysmat(`varying vec2 u;uniform float a,t;void main(){vec2 q=u*2.-1.;float d=length(q),v=atan(q.y,q.x);float r=pow(abs(sin(v*2.5+.785+t*.1)),14.)*.8+pow(abs(sin(v*8.-t*.16)),7.)*.35+pow(abs(sin(v*13.+t*.23)),9.)*.2;float s=exp(-d*3.2)*1.1+r*exp(-d*3.)*.9;gl_FragColor=vec4(mix(vec3(1.,.9,.62),vec3(1.,.55,.12),smoothstep(0.,.6,d))*s*a*smoothstep(1.,.55,d),1.);}`)); stjG.position.z = -1.5; stjG.renderOrder = -1; stj.add(stjG, stjM); HI.add(stj);
  // Fartsstriper som tynnes ut i endene
  const FN = lite ? 14 : 34, striper = mange(new T.PlaneGeometry(1, .07), FN, lysmat('varying vec2 u;uniform float a;void main(){float s=smoothstep(0.,.75,u.x)*smoothstep(1.,.8,u.x)*(1.-abs(u.y*2.-1.));gl_FragColor=vec4(vec3(.72,.84,1.)*s*a,1.);}')), ST = Array.from({ length: FN }, () => ({ u: rnd(), o: (rnd() * 2 - 1) * 13, z: rnd() < .2 ? 3 + rnd() * 6 : -2 - rnd() * 24, v: .8 + rnd() * .7 })); HI.add(striper);
  // Trykkbølger: ved hvert nye hele tall, og når det smeller
  const bolger = [0, 1].map(() => { const o = new T.Mesh(new T.PlaneGeometry(2, 2), lysmat('varying vec2 u;uniform float a,q,b;uniform vec3 f;void main(){float d=length(u-.5)*2.,w=b*(1.2-q);gl_FragColor=vec4(f*a*smoothstep(q-w,q,d)*smoothstep(q+.03,q,d),1.);}', { q: { value: 1 }, b: { value: .3 }, f: { value: new T.Color() } })); o.visible = false; o.renderOrder = 4; gr.add(o); return { o, u: 1 }; }); let bn = 0;
  const bolge = (p, farge, r, v = 1.6, st = 1, b = .3) => { const q = bolger[bn ^= 1]; q.o.position.copy(p); q.o.scale.setScalar(r); q.o.material.uniforms.f.value.set(farge).multiplyScalar(st); q.o.material.uniforms.b.value = b; q.u = 0; q.v = v; };

  // --- Fallskjermer, snøballer og vrakdeler ---
  const skjermer = mange(D.rakett_skjerm, n + 1, mat, true); gr.add(skjermer); for (let i = 0; i <= n; i++) { skjermer.setColorAt(i, C.set(i < n ? FARGE[i % 12] : '#4c4650')); gjem(skjermer, i); }
  const BN = 40, ball = mange(new T.IcosahedronGeometry(.3, 2), BN, new T.MeshStandardMaterial({ color: '#f4f8ff', roughness: .95 }), true); for (let i = 0; i < BN; i++) gjem(ball, i); gr.add(ball);
  const midte = g => { const q = g.clone(); q.computeBoundingBox(); const c = q.boundingBox.getCenter(V3(0, 0, 0)); q.translate(-c.x, -c.y, -c.z); return [q, c]; }, vrak = [], VR = new T.Group(); VR.visible = false; gr.add(VR); // rakettens egne deler, klare til å fly hver sin vei
  for (const [g, antall] of [[D.rakett_nese, 1], [D.rakett_finne, 2], [D.rakett_dyse, 1], [D.rakett_stang, 2]]) { const [q, c] = midte(g); for (let i = 0; i < antall; i++) { const o = nett(q); VR.add(o); vrak.push({ o, c: g === D.rakett_finne ? c.clone().applyAxisAngle(V3(1, 0, 0), i * Math.PI) : g === D.rakett_stang ? V3(-3.6, -1.15, i ? 1.62 : -1.62) : c, v: V3(0, 0, 0), w: V3(0, 0, 0), r0: g === D.rakett_finne ? i * Math.PI : 0 }); } }
  const PN = lite ? 16 : 34, planker = mange(D.rakett_planke, PN, mat, true), PL = []; VR.add(planker); for (let i = 0; i < PN; i++) planker.setColorAt(i, C.set(i % 4 === 0 ? '#fbeed6' : i % 5 === 1 ? '#6a4630' : '#c4162c'));

  // --- Sot: hele figuren blir svart, bare øynene lyser hvitt ---
  const sotMat = hode => { const q = k.lys(new T.MeshStandardMaterial({ vertexColors: true, roughness: .95 }), .55, { stoff: false }), f0 = q.onBeforeCompile; q.onBeforeCompile = s => { f0(s); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n{float l=max(vColor.r,max(vColor.g,vColor.b));diffuseColor.rgb=${hode ? 'l<.034?vec3(.93,.95,1.):' : ''}vec3(.0085,.0105,.0200)*(.75+1.1*sqrt(l));}`); }; q.customProgramCacheKey = () => 'rakett-sot' + hode; return q; }, sotH = sotMat(1), sotK = sotMat(0), sotet = [];
  function sot(sk) { if (sk.sotet) return; sk.sotet = 1; const paaHode = new Set(); sk.hode.traverse(o => paaHode.add(o)); sk.rot.traverse(o => { if (o.isMesh) { sotet.push([o, o.material, sk]); o.material = paaHode.has(o) ? sotH : sotK; } }); }

  // --- Blaffet: hvitt over hele bildet, både i skyen og når det smeller ---
  const blaff = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false, uniforms: { f: { value: new T.Color('#f4f8ff') }, a: { value: 0 } }, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'uniform vec3 f;uniform float a;void main(){gl_FragColor=vec4(f,a);}' })); blaff.frustumCulled = false; blaff.renderOrder = 90; blaff.layers.set(1); gr.add(blaff); let blink = 0;

  // --- Det store tallet: henger i kameraet, brenner varmere jo høyere vi er, og knuses når det smeller ---
  const TG = new T.Group(), tallMat = k.lys(new T.MeshStandardMaterial({ vertexColors: true, roughness: .16, emissive: '#ff5a10', emissiveIntensity: 0 }), .35, { filt: .4 }), GEO = {}, kob = t => GEO[t] ||= (() => { const g = k.skrift(t); return { g: g.children[0].geometry, b: g.userData.w }; })(); cam?.add(TG); TG.position.z = -10;
  { const s = new T.Shape(), a = .13, b = .36; s.moveTo(a, a); for (const [x, y] of [[b, a], [b, -a], [a, -a], [a, -b], [-a, -b], [-a, -a], [-b, -a], [-b, a], [-a, a], [-a, b], [a, b]]) s.lineTo(x, y); const g = new T.ExtrudeGeometry(s, { depth: .28, bevelEnabled: true, bevelThickness: .06, bevelSize: .035, bevelSegments: 3 }).rotateZ(Math.PI / 4).translate(.4, .36, 0), N = g.attributes.normal, c = new Float32Array(N.count * 3); for (let i = 0; i < N.count; i++) C.set(N.getY(i) > .6 ? '#ffffff' : N.getZ(i) > .45 ? '#ffbe14' : '#b0142c').toArray(c, i * 3); g.setAttribute('color', new T.BufferAttribute(c, 3)); GEO['×'] = { g, b: .84 }; }
  const siffer = Array.from({ length: 6 }, () => { const o = new T.Mesh(GEO['×'].g, tallMat); o.layers.set(1); o.renderOrder = 8; TG.add(o); return o; }); let tekst = '', slag = 0, skala = 1;
  function settTall(t) { // det hele tallet er størst, gangetegnet og desimalene er mindre
    if (t === tekst) return; tekst = t; let x = 0, s = t[0] === '×' ? .56 : 1; siffer.forEach((o, i) => { const q = t[i] && kob(t[i]); o.visible = !!q; if (!q) return; if (t[i] === ',') s = .6; o.geometry = q.g; o.scale.set(s, s, 1); Object.assign(o.userData, { x, y: t[i] === '×' ? .17 : 0 }); x += q.b * 1.03 * s; if (t[i] === '×') s = 1; }); TG.userData.b = x;
  }
  const splint = mange(new T.TetrahedronGeometry(.075, 0), 46, new T.MeshStandardMaterial({ color: '#ffb014', roughness: .25, metalness: .75, emissive: '#7a2600', emissiveIntensity: .8 })), SP = []; splint.layers.set(1); splint.renderOrder = 9; splint.visible = false; TG.add(splint);

  // --- Navneskilt: tegnes skarpt oppå bildet. Mørkt er vanlig, gull er sistemann, rødt er tapt ---
  function tegnSkilt(navn, tall, stil) {
    const linje = stil === 'linje', s = k.skilt(tall && !linje ? [navn, tall] : [navn + (tall ? '    ' + tall : '')], stil === 'gull'); if (!tall || !['rod', 'linje'].includes(stil)) return s;
    const c = s.material.map.image, x = c.getContext('2d'), w = c.width / 2, h = c.height / 2; x.clearRect(0, 0, w, h); x.fillStyle = linje ? '#10143c' : '#b8142a'; x.beginPath(); x.roundRect(2, 2, w - 4, h - 4, 34); x.fill(); x.fillStyle = '#fff'; x.font = '800 48px Figtree,sans-serif';
    if (linje) { x.textAlign = 'left'; x.fillText(navn, 26, 44); x.textAlign = 'right'; x.font = "400 50px 'Titan One',sans-serif"; x.fillStyle = '#ffc928'; x.fillText(tall, w - 24, 46); } else { x.fillText(navn, w / 2, 42); x.font = "400 60px 'Titan One',sans-serif"; x.fillText(tall, w / 2, 106); }
    s.material.map.needsUpdate = true; return s;
  }
  const lapper = new Map(); function lapp(pid, navn, tall = '', stil = '') { const q = lapper.get(pid) || {}, t = [navn, tall, stil].join('|'); if (q.t !== t) { if (q.o) { gr.remove(q.o); q.o.material.map.dispose(); q.o.material.dispose(); } q.t = t; q.o = tegnSkilt(navn, tall, stil); q.o.renderOrder = stil === 'gull' ? 7 : 6; gr.add(q.o); lapper.set(pid, q); } return q.o; }
  // h: høyden i meter, eller i bildepunkter (av 720) når px er satt. maks: største bredde i samme mål
  function visLapp(o, p, h, { px = 0, maks = 1e9, under = 0 } = {}) { const z = Q.copy(p).sub(cam.position).dot(cam.getWorldDirection(F_)); if (z < 1) return; const e = px ? z * Math.tan(cam.fov * Math.PI / 360) / 360 : 1; h *= e; h *= Math.min(1, maks * e / (h * o.userData.w / o.userData.h)); o.visible = true; o.position.copy(p); o.position.y -= under * h * .5; o.scale.set(h * o.userData.w / o.userData.h, h, 1); }

  // --- Kameraet styres her, så vi vet nøyaktig hvor ting havner på skjermen ---
  const K = { p: V3(0, 8, 30), l: V3(0, 5, 0), fov: 40 }, KM = { p: V3(0, 8, 30), l: V3(0, 5, 0), fov: 40, treg: 3 }, sikt = (p, l, fov, treg = 3) => { KM.p.set(...p); KM.l.set(...l); KM.fov = fov; KM.treg = treg; }, klipp = () => { K.p.copy(KM.p); K.l.copy(KM.l); K.fov = KM.fov; };
  const HO = V3(0, 0, 0), OP = V3(0, 0, 0), FR = V3(0, 0, 0), retn = q => { FR.copy(q.l).sub(q.p).normalize(); HO.crossVectors(FR, V3(0, 1, 0)).normalize(); OP.crossVectors(HO, FR); };
  function skjerm(x, y, d, ut) { retn(K); const h = Math.tan(K.fov * Math.PI / 360) * d; return ut.copy(K.p).addScaledVector(FR, d).addScaledVector(HO, x * h * k.aspekt).addScaledVector(OP, y * h); } // punktet (x, y) på skjermen, d meter inn i bildet
  function ram(p, px, cx, cy, az, el, fov, treg) { // p havner i (cx, cy) på skjermen, med px bildepunkter per meter, sett fra retningen (az, el)
    const hh = 360 / px, d = hh / Math.tan(fov * Math.PI / 360); FR.set(-Math.sin(az) * Math.cos(el), -Math.sin(el), -Math.cos(az) * Math.cos(el)); HO.crossVectors(FR, V3(0, 1, 0)).normalize(); OP.crossVectors(HO, FR); KM.l.copy(p).addScaledVector(HO, -cx * hh * k.aspekt).addScaledVector(OP, -cy * hh); KM.p.copy(KM.l).addScaledVector(FR, -d); KM.fov = fov; KM.treg = treg;
  }
  // De som har hoppet av, svever nede til høyre. De som gikk ned, havner nede til venstre. Hver rad er én kortere enn den under, så ingen kommer borti raketten.
  const [kol, SV, dxS, dyS, LP] = n <= 7 ? [4, .62, 130, 184, 56] : n <= 14 ? [6, .5, 102, 140, 46] : n <= 24 ? [8, .4, 80, 112, 37] : [10, .31, 63, 90, 30], SD0 = 18.4;
  function plassNr(i) { let r = 0, c = kol; while (i >= c) { i -= c; r++; c = Math.max(3, c - 1); } return [r, i]; }
  function svev(i, side, ut) { const [r, j] = plassNr(i), x = 640 - 34 - dxS * .5 - j * dxS - (r % 2) * dxS * .5; return skjerm(side * x / 640, 1 - (720 - 64 - LP - r * dyS) / 360 + Math.sin(k.tid * 1.3 + i * 1.9) * .012, SD0 + r * .8, ut); }

  // --- Regien ---
  const sitt = (i, ut) => { const q = sete[i]; return kropp.localToWorld(ut.set(q.x, q.y + .1 * q.s, q.z)); }, stig = pid => { if (!ombord.has(pid)) ombord.set(pid, k.tid); };
  function av(pid, mg) { const i = rekke.indexOf(pid), a = A(pid); if (hopp.has(pid) || !a || i < 0) return; stig(pid); const h = { t0: k.tid, fra: sitt(i, V3(0, 0, 0)).clone(), nr: [...hopp.values()].filter(q => !q.ned).length, m: mg, i }; hopp.set(pid, h); a.sk.modus = 'jubel'; k.sprut(h.fra, 26, { farger: ['#ffffff', '#ffe9a8', FARGE[i % 12]], fart: 4, opp: 3, liv: .9, tyngde: 5, str: .2, glod: 1.5 }); }
  function smell() {
    slutt = { ...(slutt || {}), t: k.tid, f: 'smell' }; blink = 1; blaff.material.uniforms.f.value.set('#fffaf0'); k.rist(1.6); k.slag(1); knus(); VR.visible = true; kropp.visible = false; kropp.updateWorldMatrix(true, false); const M = kropp.matrixWorld, c = R.position;
    for (const q of vrak) { q.o.position.copy(q.c).applyMatrix4(M); q.o.rotation.set(q.r0, 0, VI); q.v.copy(q.o.position).sub(c).normalize().multiplyScalar(7 + Math.random() * 6).add(V3(r2() * 4, 4, 2 + Math.random() * 4)); q.w.set(r2() * 7, r2() * 7, r2() * 9); }
    PL.length = 0; for (let i = 0; i < PN; i++) { const a = Math.random() * 6.283; PL.push({ p: V3(-5 + 10 * Math.random(), Math.cos(a) * 1.6, Math.sin(a) * 1.6).applyMatrix4(M), v: V3(r2() * 11, Math.cos(a) * (5 + Math.random() * 9), Math.sin(a) * (4 + Math.random() * 8) + 2), r: [a, Math.random() * 6, Math.random() * 6], w: [r2() * 12, r2() * 12, r2() * 12], s: .5 + Math.random() * .6 }); }
    for (let i = 0, N = lite ? 26 : 58; i < N; i++) { const a = Math.random() * 6.283, b = Math.random() * 2 - 1, r = Math.sqrt(1 - b * b), v = 5 + Math.random() * 11; puff(V3(r2() * 11, r2(), r2()).applyMatrix4(M), { x: Math.cos(a) * r * v, y: Math.sin(a) * r * v, z: b * v * .6 }, { liv: 2 + Math.random() * 1.8, s0: .5, s1: 1.4 + Math.random() * 1.7, brems: 3, g: 1.2, glod: 2.5, slukk: 1.1 + Math.random() * .8, farge: '#ffe0b4', til: i % 3 ? '#8b84ad' : '#cfcbe6' }); }
    bolge(c, '#ffd9a0', 26, 1.5, 1.6); k.konfetti(c, 260); k.sprut(c, 170, { farger: ['#ffd24a', '#ff8a2a', '#ff4a2a', '#fff2c0'], fart: 17, opp: 3, liv: 1.7, tyngde: 9, str: .26, glod: 2.6, spre: 5 });
    let nr = 0; rekke.forEach((pid, i) => { const a = A(pid); if (!a || hopp.has(pid) || !ombord.has(pid)) return; sot(a.sk); a.sk.modus = 'skrem'; const q = sete[i]; hopp.set(pid, { ned: 1, t0: k.tid, p: sitt(i, V3(0, 0, 0)).clone(), v: V3(q.x * 1.15 + r2() * 3, 6 + Math.random() * 4, 2 + Math.random() * 3 + q.z * 2), w: r2() * 9, r: VI, nr: nr++, i }); });
    sot(pilot); pilot.modus = 'skrem'; pilot.fly = { t0: k.tid, p: kropp.localToWorld(V3(5, 1.2, 0)), v: V3(5, 8, 3), r: VI, w: -5 };
  }
  function knus() { SP.length = 0; for (let i = 0; i < 46; i++) SP.push({ x: Math.random() * (TG.userData.b || 2), y: Math.random() * .7, z: .1, vx: r2() * 5, vy: Math.random() * 5 - 1, vz: r2() * 1.6, r: Math.random() * 6, s: .5 + Math.random() * 1.3 }); siffer.forEach(o => { o.userData.kr = r2() * .42; o.userData.ky = r2() * .22 - .04; }); tallMat.emissive.set('#ff2a10'); }
  function stjerne() { slutt = { ...(slutt || {}), t: k.tid, f: 'mal' }; blink = .85; blaff.material.uniforms.f.value.set('#ffe9a0'); k.rist(.9); k.slag(1); k.stemning('gull'); bolge(stj.getWorldPosition(P), '#ffd257', 34, 1.1, 1.6); rekke.forEach(p => { const a = A(p); if (a && !hopp.has(p)) a.sk.modus = 'jubel'; }); pilot.modus = 'jubel'; }

  const api = {
    lys: { himmel: .34, mane: 1.75, front: .4, varm: 150, kant: 2.2, varmFarge: '#ffbe72', varmPos: [0, 9, 7] },
    spor(S, skifte) {
      for (const a of k.liste()) { a.visSkilt = false; a.sk.rot.rotation.order = 'ZYX'; a.sk.modus = 'ro'; a.sk.fart = 9; } k.rekker(rekke.map(A).filter(Boolean), { z: .7, bredde: 14.5, dx: 1.9, dz: 1.5, maksPer: 12 });
      if (skifte) { torg(); sikt([10, 7.5, 27], [0, 5.4, 0], 41); klipp(); k.kamera(K.p.toArray(), K.l.toArray(), K.fov, 60); k.klippTil(); }
    },
    ramme(ny) {
      m = ny; if (m.f !== f) { f = m.f; tu = m.u; } else tu = Math.abs(m.u - tu) > 350 ? m.u : tu + (m.u - tu) * .25; x = m.x / 100;
      for (const [pid, r] of Object.entries(m.r)) { if (r[0]) stig(pid); if (r[1] && f !== 'mal' && r[1] < 6) av(pid, r[1]); }
      for (const h of m.h || []) { if (h.t === 'av') av(h.p, h.m); if (h.t === 'ball') kast(h.p); if (h.t === 'smell' && !slutt) smell(); if (h.t === 'mal' && !slutt) stjerne(); if (h.t === 'tom') slutt = { t: k.tid, f: 'tom', fra: m.ved, til: m.til }; }
      if (f === 'smell' && !slutt) smell(); if (f === 'mal' && !slutt) stjerne(); if (f === 'tom' && !slutt) slutt = { t: k.tid - m.u / 1000, f: 'tom', fra: m.ved, til: m.til };
    },
    steg, fasit,
    rydd() { visLandsby(true); cam?.remove(TG); GEO['×'].g.dispose(); splint.geometry.dispose(); splint.material.dispose(); splint.dispose(); tallMat.dispose(); for (const [o, mt, sk] of sotet) { o.material = mt; sk.sotet = 0; } sotH.dispose(); sotK.dispose(); for (const a of k.liste()) { a.sk.rot.rotation.order = 'XYZ'; a.sk.rot.rotation.set(0, a.sk.rot.rotation.y, 0); a.sk.pos.y = a.sk.mal.y = 0; } },
  };
  // Landsbyen og snøfallet hører ikke hjemme over skyene, og skjermkortet får hvile
  const landsby = (gr.parent?.children || []).filter(o => o.visible && o !== gr && (o.isReflector || o.type === 'Reflector' || o.isInstancedMesh || o.isMesh && (o.material === mat || o.material.emissiveMap) || o.isPoints && o.geometry.attributes.position.count > 1550)), visLandsby = v => landsby.forEach(o => { o.visible = v; });
  function torg() { sted = 'torg'; HI.visible = false; rampe.visible = true; visLandsby(true); bom.sk.value.set('#6a6cae'); Object.assign(api.lys, { himmel: .34, mane: 1.7, front: .4, varm: 70, kant: 2.2, varmFarge: '#ffbe72', varmPos: [-3, 5, 9] }); }
  function opp() { sted = 'himmel'; HI.visible = true; rampe.visible = false; bom.sk.value.set('#6d77c9'); for (const q of RY) q.liv = 0; visLandsby(false); }
  function kast(pid) { const h = hopp.get(pid), a = A(pid); if (!h || !a) return; const i = baller.findIndex(b => b.ferdig), b = { p: V3(0, 0, 0), fra: a.sk.pos.clone().add(V3(0, 1.4 * SV, .3)), t0: k.tid, til: V3(-7.3 + Math.random() * 1.9, -.5 + Math.random() * .9, 1.15) }; if (i >= 0) baller[i] = b; else if (baller.length < BN) baller.push(b); a.sk.modus = 'svart'; h.kast = k.tid; }

  function steg(dt, tid) {
    if (sted === '') torg(); tu += dt * 1000; const s = tu / 1000, iFly = ['fly', 'smell', 'mal', 'tom'].includes(f), eT = slutt ? tid - slutt.t : 0;
    let t = f === 'fly' ? s : 0; if (slutt) { // turen er over: tida i lufta står stille der det sluttet, eller raketten flyr videre alene
      const alene = slutt.fra && !slutt.smalt, v = alene ? slutt.fra + (slutt.til - slutt.fra) * glatt(0, 1.7, eT) : slutt.fra ? slutt.til : m?.til || 1; t = tidVed(Math.max(1, v)) / 1000; if (alene && eT > 1.75) { slutt.smalt = 1; slutt.til < 6 ? smell() : stjerne(); } }
    const mg = ganger(t * 1000), varme = klem((mg - 1) / 5), smalt = slutt?.f === 'smell', framme = slutt?.f === 'mal';
    if (iFly && t > BYTT && sted === 'torg') { opp(); kameraFly(t); klipp(); }
    regi(t, dt, tid, varme, smalt, framme, eT); himmel(t, dt, tid, varme, smalt, framme, eT); rakett(t, dt, tid, varme, smalt, framme, eT); folk(t, dt, tid, varme, smalt, framme, eT); tall(t, dt, tid, mg, varme, smalt, framme, eT);
    if (f === 'fly' && Math.floor(mg) > forrigeHel) { forrigeHel = Math.floor(mg); if (sted === 'himmel' && mg < 6) { bolge(R.position, '#ffd257', 13, 1.5, .4, .07); k.slag(.45); k.sprut(R.position, 60, { farger: ['#ffc928', '#fff2c0', '#ffffff'], fart: 11, opp: 1, liv: 1.1, tyngde: 3, str: .24, glod: 2.2, spre: 6 }); } }
    for (const q of bolger) { q.u += dt * (q.v || 1); q.o.visible = q.u < 1; if (!q.o.visible) continue; const e = 1 - (1 - q.u) ** 2.4; q.o.quaternion.copy(cam.quaternion); q.o.material.uniforms.q.value = e; q.o.material.uniforms.a.value = (1 - q.u) ** 1.3; }
    blink = Math.max(0, blink - dt * (smalt ? 2.2 : 1.6)); const b = blaff.material.uniforms.a; b.value = Math.max(k.rolig ? Math.min(.35, blink) : blink, iFly && !slutt ? glatt(BYTT - .24, BYTT - .03, t) * (1 - glatt(BYTT + .02, BYTT + .42, t)) : 0); blaff.visible = b.value > .003;
  }

  // Kameravalg: bredt når noe skal forstås, nært når noe avgjøres
  const MIDT = V3(SX, SY, 0), TORG = V3(0, H, PZ);
  function kameraFly(t) {
    const v = klem((ganger(t * 1000) - 1) / 5), igjen = n > 1 && m?.r ? Object.values(m.r).filter(r => r[0] > 0 && !r[1]).length : 9, tett = igjen === 1 ? 6 : 0; // bare én igjen: kameraet lener seg fram
    if (t < 3.5) ram(MIDT, 62, -.05, -.2, -.42, -.10, 40, 2.2); // tett på, skrått bakfra, midt i skyene
    else if (t < 6.6) ram(MIDT, 49, -.05, -.22, -.12, .09, 40, 1.1); // ut av skyene: bredt, litt ovenfra
    else if (t < 10.7) ram(MIDT, 53 + tett, -.05, -.25, .10, -.05, 38, .9); // forbi månen
    else ram(MIDT, 53 + v * 5 + tett, -.07, -.25, -.26 - .12 * v, -.07 - .05 * v, 40, .9); // mot stjernen
  }
  function regi(t, dt, tid, varme, smalt, framme, eT) {
    if (f === 'sats') { const u = Math.max(klem(tu / 9000), ombord.size / n * .85), v = glatt(.1, 1, u); ram(TORG, 38 + v * 8, .01 - v * .03, .02 - v * .17, .32 - v * .3, .02 + v * .03, 38, 1.1); }
    else if (f === 'ned') { // 3: dysen, 2: ansiktene, 1: hele raketten nedenfra
      const nr = Math.min(2, Math.floor(tu / 1000)); if (nr !== regi.nr) { regi.nr = nr; [() => sikt([-10.5, 2, 9.2], [-4.4, 3.9, PZ], 40), () => sikt([4.6, 8.9, 12.2], [-1.5, 7.9, PZ], 38), () => sikt([-9, 1.6, 21], [.6, 7, PZ], 45)][nr](); klipp(); }
      if (nr === 0) KM.p.x += dt * .9; if (nr === 1) KM.p.x -= dt * 1.4; if (nr === 2) KM.p.z -= dt * 1.3;
    } else if (sted === 'torg') { const u = Math.max(0, t - .2); sikt([-9 + u * 3, 1.6 + u * .6, 20 + u * 2], [.6 + u * u * 9, 7 + u * u * 5.5, PZ], 46, 7); }
    else if (smalt) ram(MIDT, 46 - Math.min(3, eT), -.04, .10, -.16, -.04, 41, 2.2);
    else if (framme) ram(MIDT, 47, -.16, -.22, -.24, -.12, 42, 1.4);
    else kameraFly(t);
    const u = 1 - Math.exp(-dt * KM.treg); K.p.lerp(KM.p, u); K.l.lerp(KM.l, u); K.fov += (KM.fov - K.fov) * u;
    const r = (k.rolig ? .25 : 1) * (sted === 'himmel' && !slutt ? .03 + varme * .13 + x * .22 : f === 'ned' ? .02 + .03 * (tu / 3000) : f === 'fly' ? .16 * (1 - t / 3) : 0), a = tid * 61, b = tid * 47; // risting som bygger seg opp: raske, myke svingninger
    P.copy(K.p); P.x += (Math.sin(a) + Math.sin(a * .37 + 2)) * r * .5; P.y += (Math.sin(b + 1) + Math.sin(b * .43)) * r * .5; k.kamera([P.x, P.y, P.z], [K.l.x + Math.sin(b * .7) * r * .3, K.l.y + Math.sin(a * .8) * r * .3, K.l.z], K.fov, 200);
  }

  let fall = 0; function himmel(t, dt, tid, varme, smalt, framme, eT) {
    if (sted !== 'himmel') return; fall = smalt ? fall + dt * Math.min(15, eT * 7) : 0; const vei = W(t) + (smalt ? 9 * (1 - Math.exp(-eT * 2.5)) - fall : framme ? 5 * (1 - Math.exp(-eT * 2)) : 0), hh = klem((vei - W(1.4)) / (W(15) - W(1.4))); uh.value = klem(hh * 1.15); uv.value = vei;
    let nr = [0, 0, 0]; if (vei < W(9.5)) sky.forEach((q, i) => { const I = skyer[i % 3], j = nr[i % 3]++; if (q.hav) { const b = 300 - q.z * 1.5, xx = ((q.x * b - vei * DX * .9) % b + b) % b - b / 2; sett(I, j, xx, (SKYTOPP - vei) * DY + q.y - 3, q.z, q.s, 0, q.r, 0); } else { const d = W(q.t) - vei; sett(I, j, DX * d - DY * q.o, DY * d + DX * q.o, q.z, Math.abs(d) < 130 ? q.s : 0, 0, q.r, .1); } }); skyer.forEach((I, i) => { I.count = nr[i]; I.visible = nr[i] > 0; I.instanceMatrix.needsUpdate = true; }); bom.tett.value = .00003;
    const na = glatt(3, 4.6, t) * (1 - glatt(8.4, 10.4, t)); nordMat.uniforms.a.value = na; nord.visible = na > .01; if (nord.visible) { const d = (W(5.4) - vei) * .28; for (let i = 0; i < 3; i++) sett(nord, i, -8 + i * 26 + d * DX, -16 + i * 7 + d * DY, -78 - i * 26, [1, 1 + i * .15, 1], 0, (i - 1) * .22, .08 - i * .07); nord.instanceMatrix.needsUpdate = true; }
    { const d = (W(9.9) - vei) * .42; mane.visible = Math.abs(d) < 75; mane.position.set(4 + DX * d, 5.2 + DY * d, -46); maneM.rotation.set(-.12, .22, .16 + Math.sin(tid * .5) * .03); }
    nr = [0, 0, 0]; KU.forEach(([ty, ti, o, z, st, r], i) => { const d = (W(ti) - vei) * (z < -20 ? .72 : 1), j = nr[ty]++, X = DX * d - DY * o, Y = DY * d + DX * o, vis = Math.abs(d) < 110 ? st : 0; sett(kuler[ty], j, X, Y, z, vis, Math.sin(tid * .8 + i) * .05, r + tid * .25, Math.sin(tid * .7 + i * 2) * .08); sett(traad, i, X, Y + st * 1.34, z, vis ? 1 : 0); }); kuler.forEach((I, i) => { I.count = nr[i]; I.instanceMatrix.needsUpdate = true; }); traad.instanceMatrix.needsUpdate = true;
    { const d = W(12.6) - vei; kake.visible = Math.abs(d) < 60; kake.position.set(DX * d * .8 - DY * 6.4, DY * d * .8 + DX * 6.4, -8); kake.rotation.set(Math.sin(tid) * .25, .2 + Math.sin(tid * .9) * .5, -.25 + Math.sin(tid * 1.4) * .35); }
    // Stjernen henger øverst til høyre på skjermen og vokser. Til slutt flyr vi rett inn i den
    const st = .8 + 1.4 * glatt(2, 9, t) + 7.4 * glatt(9, 16, t) ** 2.2 + (framme ? 3.2 * glatt(0, 1, eT) : 0), z = framme ? 42 : 62; skjerm(framme ? .3 : .77 - .15 * glatt(12, 16, t), framme ? .34 : .52 - .06 * glatt(12, 16, t), z, P); stj.position.lerp(P.sub(HI.position), framme ? 1 - Math.exp(-dt * 3) : 1); stj.quaternion.copy(cam.quaternion); stjM.scale.setScalar(st); stjM.rotation.set(0, Math.sin(tid * .8) * .3, Math.sin(tid * .5) * .06); stjG.scale.setScalar(st * (5.2 - 1.6 * varme)); stjG.material.uniforms.a.value = (.55 + .14 * Math.sin(tid * 2.2) + .5 * varme) * (smalt ? .6 : 1) * (framme ? 1.35 : 1); SD.value.copy(stj.position).add(HI.position).sub(K.p).normalize(); ug.value = .25 + 1.5 * varme + (framme ? .8 : 0);
    const sf = smalt ? -.35 : framme ? .12 : 1; ST.forEach((q, i) => { q.u = (q.u - dt * (.55 + varme * .9) * q.v * sf + 2) % 1; const d = (q.u - .5) * 74; sett(striper, i, DX * d - DY * q.o, DY * d + DX * q.o, q.z, [(2.5 + varme * 8) * Math.abs(sf), 1, 1], 0, 0, VI); }); striper.instanceMatrix.needsUpdate = true; striper.visible = t > 2; striper.material.uniforms.a.value = .28 + .3 * varme;
    // Lyset følger høyden: kaldt måneskinn i skyene, grønt i nordlyset, varmt og gyllent ved stjernen
    const L = api.lys; L.himmel = .30 + .05 * na; L.mane = 1.5 - .2 * hh; L.front = .38; L.kant = 2.4; L.varm = 50 + 170 * varme ** 1.5 + (framme ? 110 : 0); C.set('#ff9d4a').lerp(C2.set('#5dffb0'), na * .5); L.varmFarge = '#' + C.getHexString(); L.varmPos = [SX + 7, SY + 5, 9];
  }

  function rakett(t, dt, tid, varme, smalt, framme, eT) {
    dyttV += (-dytt * 90 - dyttV * 7) * dt; dytt += dyttV * dt; uro = mot(uro, x + varme * .25, dt, 4); // rykk fra snøballer fjærer ut igjen
    const u = Math.max(0, t), her = sted === 'torg'; let ild1 = 0;
    if (her) { const d = f === 'fly' || slutt ? 2 * u ** 2.3 * (1 + u * 1.5) : 0, p = f === 'ned' ? tu / 3000 : 0; R.position.set(DX * d + (f === 'ned' ? Math.sin(tid * 70) * .02 * p : 0), H + DY * d + (f === 'sats' ? 0 : Math.sin(tid * 83) * .02 * p), PZ); ild1 = f === 'ned' ? .12 + .38 * p * p : f === 'fly' ? 1.15 : 0; R.visible = d < 60; }
    else { R.visible = true; const a = framme ? .4 : 1; R.position.set(SX + Math.sin(tid * .9) * .35 * a + (framme ? glatt(0, 1.2, eT) * 1.2 : 0), SY + Math.sin(tid * 1.3) * .28 * a + dytt * .6, 0); ild1 = framme ? .45 : 1 + .1 * Math.sin(tid * 9) + varme * .35; }
    R.rotation.set(Math.sin(tid * 1.1) * .06 + Math.sin(tid * 23) * .012 * (1 + uro * 8), 0, VI + (her ? 0 : Math.sin(tid * .8) * .025 + dytt * .16 + Math.sin(tid * 31) * .006 * uro * 9));
    const host = uro > .06 && Math.sin(tid * 17) * Math.sin(tid * 7.3) > .55 - uro * .5; // motoren hoster når den er full av snø
    ild.forEach((q, i) => { const b = .72 + .28 * Math.min(1.2, ild1); q.o.visible = ild1 > .02; q.o.scale.set(q.l * ild1 * (host ? .35 : 1) * (.93 + .1 * Math.sin(tid * 47 + i * 2)), b, b); q.o.material.uniforms.a.value = Math.min(1.2, .5 + ild1 * .7); }); glo.intensity = ild1 * (host ? 30 : 95) * (.9 + .15 * Math.sin(tid * 41));
    kropp.localToWorld(bom.vp.value.set(-9.4, 0, 1)); bom.vs.value = kropp.visible ? ild1 * (host ? .5 : 1.5) : .8 * Math.max(0, 1 - eT);
    if (kropp.visible && R.visible) { // røyk og gnister fra dysen
      const dy = kropp.localToWorld(P.set(-8.6, 0, 0)); fart0 += dt * (her ? f === 'fly' ? 80 : f === 'ned' ? 12 + 30 * (tu / 3000) : 2.5 : framme ? 10 : 34); while (fart0 > 1) { fart0--; if (her) { const a = Math.random() * 6.283, st = f === 'ned' ? .5 + tu / 3000 : 1.7; if (f === 'sats') puff({ x: dy.x + .5, y: 1.4, z: PZ + r2() }, { x: -.5, y: .6, z: .4 }, { liv: 2.6, s0: .15, s1: .8 }); else puff({ x: -7.6 + Math.random() * 1.5, y: .7, z: PZ + r2() * 2 }, { x: Math.cos(a) * 7 * st - 2, y: .4 + Math.random() * 1.5, z: Math.sin(a) * 6 * st }, { liv: 3.2, s0: .5, s1: 1.5 + st * 1.1, brems: 1.7, glod: .5, slukk: 1.6 }); }
        else { const svart = host || Math.random() < x * 1.4; puff({ x: dy.x - DX * Math.random(), y: dy.y - DY * Math.random(), z: dy.z + r2() * .7 }, { x: -DX * 17, y: -DY * 17, z: r2() * 2 }, { liv: 1.1, s0: .42, s1: svart ? 1.9 : 1.5, farge: svart ? '#7a7690' : '#ffffff', til: svart ? '#5a5670' : '#e6ebff', glod: svart ? 0 : .9, slukk: 3.4 }); } }
      if (ild1 > .3 && Math.random() < dt * 40) k.sprut(dy, 2, { farger: ['#ffd24a', '#ff8a2a', '#fff2c0'], fart: 2.5, opp: -DY * 11, liv: .7, tyngde: 3, str: .15, glod: 2.6, spre: 1 });
    }
    stegRoyk(dt);
    // Nissen og skjerfet
    if (!pilot.fly) { kropp.localToWorld(P.set(5.02, 1.12, 0)); pilot.pos.copy(P); pilot.mal.copy(P); pilot.vend = .95 + Math.sin(tid * .7) * .35; pilot.rot.rotation.z = R.rotation.z; if (!framme) pilot.modus = uro > .2 ? 'skrem' : f === 'sats' ? 'prat' : t > 0 && t < 2.6 ? 'jubel' : varme > .5 ? 'svart' : 'ro'; pilot.rot.visible = R.visible; gjem(skjermer, n); }
    else dal(pilot, pilot.fly, n, 1.12 * .8, dt, tid, eT, () => skjerm(-.02, -.42 + Math.sin(tid * 1.2) * .012, SD0 + 2, P));
    pilot.steg(tid, dt); const v = her && f !== 'fly' ? .35 : 1; for (let i = 0; i <= SL; i++) { const q = i / SL, l = q * 1.9, b = .15 * (1 - q * .2), x0 = 4.72 - l * (v < 1 ? .3 : 1), y0 = 2.3 + Math.sin(tid * 15 * v - i * .8) * .20 * q * v + (v < 1 ? -l * .5 : l * .05), z0 = .52 + q * .62 + Math.sin(tid * 11 * v - i * .6) * .16 * q; skP.set([x0, y0 + b, z0, x0, y0 - b, z0 + .05], i * 6); } skG.attributes.position.needsUpdate = true;
    if (smalt && VR.visible) { const d = dt * (eT < .3 ? .3 : 1); // et kort øyeblikk i sakte film
      for (const q of vrak) { q.v.y -= 7 * d; q.v.multiplyScalar(Math.exp(-d * .5)); q.o.position.addScaledVector(q.v, d); q.o.rotation.x += q.w.x * d; q.o.rotation.y += q.w.y * d; q.o.rotation.z += q.w.z * d; if (Math.random() < d * 11) puff(q.o.position, { x: 0, y: 1, z: 0 }, { liv: 1.1, s0: .3, s1: .75, farge: '#a7a3bd', til: '#7d7995' }); }
      PL.forEach((q, i) => { q.v.y -= 7 * d; q.v.multiplyScalar(Math.exp(-d * .7)); q.p.addScaledVector(q.v, d); for (let j = 0; j < 3; j++) q.r[j] += q.w[j] * d; sett(planker, i, q.p.x, q.p.y, q.p.z, q.s, ...q.r); }); planker.instanceMatrix.needsUpdate = true; }
    if (framme && Math.random() < dt * 46) k.sprut(skjerm(r2() * 1.9, 1.05, 14 + Math.random() * 12, P), 2, { farger: ['#ffc928', '#fff2c0', '#ffae00'], fart: .8, opp: 0, liv: 4, tyngde: 1.6, str: .24, glod: 2.2, papir: Math.random() < .5 });
  }

  // Fallskjerm over figuren sk (plass nr. i), åpnet st (0 til 1)
  function falls(i, sk, s, st, tid) { if (st < .01) return gjem(skjermer, i); const r = s * 1.02 * st, z = sk.rot.rotation.z; E.set(0, tid * .15 + i, z * .8); O.position.set(0, 1.3 * s + .72 * r, 0).applyAxisAngle(ZA, z).add(sk.pos); O.quaternion.setFromEuler(E); O.scale.setScalar(r); O.updateMatrix(); skjermer.setMatrixAt(i, O.matrix); }
  // Sotsvart figur: virvler av gårde, får opp en svidd fallskjerm og daler ned på plassen sin
  function dal(sk, h, i, s, dt, tid, eT, maal) {
    const e = tid - h.t0, d = dt * (eT < .3 ? .3 : 1); if (e < 1.05) { h.v.y -= 13 * d; h.v.multiplyScalar(Math.exp(-d * .35)); h.p.addScaledVector(h.v, d); h.r += h.w * d; } else { h.fra ||= h.p.clone(); h.p.copy(h.fra).lerp(maal(), glatt(1.05, 2.5, e)); h.p.y += Math.sin(klem((e - 1.05) / 1.45) * Math.PI) * .9; h.r = mot(h.r, Math.sin(tid * 2 + i) * .16, dt, 4); }
    sk.pos.copy(h.p); sk.mal.copy(h.p); sk.vend = .15; sk.rot.rotation.z = h.r; if (!h.farget && i < n) { h.farget = 1; skjermer.setColorAt(i, C.set('#4c4650')); skjermer.instanceColor.needsUpdate = true; } falls(i, sk, s, sprett(klem((e - 1.05) / .45)) * klem((e - 1.05) * 9), tid);
    if (Math.random() < dt * 9) puff({ x: h.p.x + r2() * .4, y: h.p.y + s * 1.6, z: h.p.z - .4 }, { x: 0, y: 1.6, z: 0 }, { liv: .9, s0: .1, s1: .34, farge: '#8a8699', til: '#5f5b70' });
  }

  function folk(t, dt, tid, varme, smalt, framme, eT) {
    for (const q of lapper.values()) q.o.visible = false; const pott = m?.pott || 0, sist = m?.sist && hopp.has(m.sist) && !hopp.get(m.sist).ned ? m.sist : null;
    if (smalt && pott && sist && eT > 2 && !slutt.mynter) { slutt.mynter = tid; const ned = rekke.filter(p => hopp.get(p)?.ned); ned.forEach(p => k.mynter(A(p), A(sist), Math.max(5, Math.round(26 / ned.length)), { hoyde: 2, str: .55, tid: .8, mellom: .04 })); }
    rekke.forEach((pid, i) => {
      const a = A(pid); if (!a) return gjem(skjermer, i); const h = hopp.get(pid), q = sete[i], om = ombord.get(pid), r = m?.r?.[pid]; a.skala = FS; a.visSkilt = false; a.skjul = false;
      if (h?.ned) { a.skala = FS + (SV - FS) * glatt(.8, 2.2, tid - h.t0); dal(a.sk, h, i, a.skala, dt, tid, eT, () => svev(h.nr, -1, P)); if (tid - h.t0 > 1.3) visLapp(lapp(pid, a.p.navn, r ? '−' + k.nb(r[0]) : '', 'rod'), P.copy(a.sk.pos).add(V3(0, -.12, .3)), r ? LP : LP * .56, { px: 1, maks: dxS + 6, under: 1 }); }
      else if (h) { // hoppet av: spretter opp av kurven, skjermen åpner seg, og figuren daler ned til plassen sin
        const e = tid - h.t0, u = glatt(0, 1.45, e); svev(h.nr, 1, P); plass.copy(h.fra).lerp(P, u); plass.y += Math.sin(Math.min(1, e / 1.1) * Math.PI) * 1.9; plass.z += Math.sin(u * Math.PI) * 3; a.skala = FS + (SV - FS) * u; a.sk.pos.copy(plass); a.sk.mal.copy(plass); a.sk.vend = -.35 - .3 * Math.sin(i); a.sk.rot.rotation.z = VI * (1 - u) + Math.sin(tid * 1.7 + i) * .10 * u + (smalt ? Math.sin(eT * 7 + i) * .5 * Math.exp(-eT * 1.6) : 0); falls(i, a.sk, a.skala, sprett(klem((e - .35) / .5)) * klem((e - .35) * 9), tid);
        if (h.kast && tid - h.kast > .35) { h.kast = 0; a.sk.modus = 'jubel'; } else if (!h.kast && e > 1.9) a.sk.modus = smalt ? 'jubel' : 'dans';
        const sum = r ? r[2] - r[0] + (sist === pid && slutt?.mynter && tid > slutt.mynter + .8 ? pott : 0) : 0, siste = sist === pid; if (siste && slutt?.mynter && tid > slutt.mynter + .8 && !h.fikk) { h.fikk = 1; k.slag(.4); } const stor = siste ? 1.1 + (h.fikk ? .14 : 0) : 1; visLapp(lapp(pid, a.p.navn, r ? '+' + k.nb(sum) : '', siste ? 'gull' : ''), P.copy(plass).add(V3(0, -.12, .3 + siste * .5)), LP * stor, { px: 1, maks: (dxS + 6) * stor, under: 1 });
      } else if (om !== undefined) { // i kurven
        sitt(i, P); const u = klem((tid - om) / .8), inne = u >= 1 || sted !== 'torg'; if (!inne) { if (!landet.has(pid)) landet.set(pid, { fra: a.sk.pos.clone() }); const { fra } = landet.get(pid), g = u * u * (3 - 2 * u); plass.copy(fra).lerp(P, g); plass.y += Math.sin(u * Math.PI) * 3.4; a.sk.rot.rotation.z = R.rotation.z * g; a.sk.modus = 'jubel'; } else { plass.copy(P); a.sk.rot.rotation.z = R.rotation.z; const l = landet.get(pid); if (l && !l.nede) { l.nede = 1; a.sk.trykk = 1; k.sprut(P, 14, { farger: ['#ffffff', '#dfe9ff'], fart: 2.4, opp: 2, liv: .7, tyngde: 6, str: .2, glod: 1 }); }
          a.sk.modus = framme ? 'jubel' : f === 'ned' ? tu > 1000 ? i % 2 ? 'skrem' : 'jubel' : 'ro' : t > 0 && t < 3.4 ? i % 3 === 1 ? 'skrem' : 'jubel' : varme > .42 ? (i + Math.floor(tid * .6)) % 3 ? 'skrem' : 'jubel' : f === 'sats' ? tid - om < 2.2 ? 'jubel' : 'dans' : (i + Math.floor(tid * .5)) % 4 ? 'ro' : 'jubel'; }
        if (sted === 'himmel') plass.y += Math.abs(Math.sin(tid * (9 + i % 3) + i * 1.7)) * (.03 + .1 * varme + x * .2); a.sk.pos.copy(plass); a.sk.mal.copy(plass); a.sk.vend = .42 + .25 * Math.sin(tid * .6 + i * 2.1); a.skjul = !R.visible; gjem(skjermer, i);
        if (R.visible && !smalt && (n <= 14 || i % 6 === 0)) { const vis = r && r[0] > 0 && f === 'ned' ? k.nb(r[0]) : framme && r ? '+' + k.nb(r[2] - r[0]) : '', hoy = Math.max(.3, avst * .44) * (rader > 1 ? 1.1 : 1); visLapp(lapp(pid, a.p.navn, vis, vis ? 'linje' : ''), !inne ? P.copy(plass).add(V3(0, 2.5 * FS, 0)) : kropp.localToWorld(P.set(q.x, q.r % 2 ? q.y + 2.45 * q.s : q.y + .32 * q.s, q.z + (q.r % 2 ? 0 : .95 * q.s))), hoy); }
      } else { gjem(skjermer, i); if (sted === 'torg' && f === 'sats') visLapp(lapp(pid, a.p.navn), P.copy(a.sk.pos).add(V3(0, 2.42 * FS + a.sk.fall, 0)), n > 14 ? 20 : 27, { px: 1 }); } // venter foran rampa
    }); skjermer.instanceMatrix.needsUpdate = true;
    baller.forEach((b, i) => { // snøballene treffer motoren
      if (b.ferdig) return; const u = (tid - b.t0) / (FLUKT / 1000); kropp.localToWorld(P.copy(b.til)); if (u >= 1 || smalt) { b.ferdig = 1; gjem(ball, i); if (smalt) return; k.sprut(P, 34, { farger: ['#ffffff', '#dfeaff'], fart: 6, opp: 1.5, liv: .9, tyngde: 9, str: .3, glod: 1.1 }); for (let j = 0; j < 3; j++) puff(P, { x: -6 + r2() * 5, y: 1 + r2() * 5, z: 2 }, { liv: .7, s0: .2, s1: .8, brems: 2 }); dyttV += 5; k.rist(.45); const j = klattN++ % 24; sett(klatt, j, b.til.x, b.til.y, Math.sqrt(Math.max(.2, 1.72 - b.til.y ** 2)) - .05, .2 + Math.random() * .12, Math.PI / 2 - b.til.y * .5, 0, Math.random() * 6); klatt.count = Math.min(24, klattN); klatt.instanceMatrix.needsUpdate = true; return; }
      plass.copy(b.fra).lerp(P, u); plass.y += Math.sin(u * Math.PI) * 1.8; sett(ball, i, plass.x, plass.y, plass.z, 1, tid * 9, tid * 7, 0); if (Math.random() < dt * 30) k.sprut(plass, 1, { farger: ['#ffffff'], fart: .4, opp: 0, liv: .4, tyngde: 2, str: .16, glod: 1 });
    }); ball.instanceMatrix.needsUpdate = true; ball.visible = baller.some(b => !b.ferdig);
  }

  function tall(t, dt, tid, mg, varme, smalt, framme, eT) {
    const ned = f === 'ned', v = ned ? String(3 - Math.min(2, Math.floor(tu / 1000))) : f === 'fly' || slutt ? '×' + skriv(smalt || framme ? (slutt.til || m?.til || mg) : mg) : ''; if (v[0] === '×' && tekst[0] === '×' && Math.floor(mg) > Math.floor(+tekst.slice(1).replace(',', '.') || 1) || ned && v !== tekst) slag = 1; slag = Math.max(0, slag - dt * 2.4); settTall(v); TG.visible = !!v; if (!v) return;
    skala = ned ? 1 : mot(skala, 1 + varme * .1, dt, 6); const hh = Math.tan(cam.fov * Math.PI / 360) * 10, hw = hh * cam.aspect, s = hh * (ned ? .95 : .53) * skala * (1 + slag * (ned ? .3 : .16)); TG.scale.setScalar(s); TG.position.set(((ned ? 84 : 46) / 640 - 1) * hw, (1 - (ned ? 392 : 238) / 360) * hh, -10 - .36 * s); TG.rotation.set(.05, .12, .03 + Math.sin(tid * 1.4) * .012);
    const ris = (k.rolig ? .3 : 1) * (.004 + varme * .022 + x * .04) * (slutt ? 0 : 1), e = smalt ? sprett(klem(eT / .5)) : 0; siffer.forEach((o, i) => { if (!o.visible) return; const w = o.userData; o.position.set(w.x + Math.sin(tid * 53 + i * 2) * ris, w.y + Math.sin(tid * 67 + i * 3) * ris + (w.ky || 0) * e, 0); o.rotation.set(0, Math.sin(tid * 1.2 + i * .4) * .06, (w.kr || 0) * e); });
    if (smalt) { tallMat.color.setScalar(mot(tallMat.color.r, .16, dt, 5)); tallMat.emissiveIntensity = .3 + .3 * Math.max(0, 1 - eT) + .06 * Math.sin(tid * 19); splint.visible = eT < 1.6; SP.forEach((q, i) => { q.vy -= 9 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; sett(splint, i, q.x, q.y, q.z, q.s * klem(1.6 - eT), q.r + tid * 6, q.r * 2 + tid * 5, 0); }); splint.instanceMatrix.needsUpdate = true; }
    else { tallMat.color.setRGB(1, 1 - .25 * varme, 1 - .4 * varme); tallMat.emissiveIntensity = framme ? .35 : varme * .55 + slag * .4; tallMat.emissive.set(framme ? '#ffb020' : '#ff5a10'); splint.visible = false; }
  }

  // --- Resultatet: tilbake på torget. De som gikk ned, stuper i hver sin snøhaug til venstre, de andre daler ned til høyre med gevinsten. Vraket ryker bak ---
  let FA = null; function fasit(S) {
    if (FA) return; const X = S.fasit || {}, r = X.r || {}, mal = X.utfall === 'mal'; torg(); f = sted = 'fasit'; bom.vs.value = 0; bom.tett.value = 0; for (const o of [rampe, R, VR, TG, blaff, ball]) o.visible = false; for (const q of [...lapper.values(), ...bolger]) q.o.visible = false; for (const q of RY) q.liv = 0; hopp.clear();
    const pluss = p => A(p).p.pluss ?? (r[p]?.[1] ? r[p][2] - r[p][0] + (X.sist === p ? X.pott || 0 : 0) : -(r[p]?.[0] || 0)), alle = rekke.filter(A).sort((a, b) => pluss(b) - pluss(a)), ned = alle.filter(p => X.ned?.includes(p)), oppe = alle.filter(p => !ned.includes(p)), delt = ned.length && oppe.length;
    const VS = delt ? ned : alle.filter((_, i) => i % 2), HS = delt ? oppe : alle.filter((_, i) => !(i % 2)), rad = n <= 9 ? 1 : n <= 20 ? 2 : n <= 32 ? 3 : 4, kv = Math.ceil(VS.length / rad), kh = Math.ceil(HS.length / rad), dx = Math.min(1.85, 17.5 / Math.max(1, kv + kh)), s = Math.min(1, dx / 1.45), X0 = c => (c - (kv + kh) / 2) * dx; // midtplassen er Nissens
    const folk = [[VS, j => kv - 1 - j % kv, kv], [HS, j => kv + 1 + j % kh, kh]].flatMap(([L, kol, per]) => L.map((pid, j) => { const q = Math.floor(j / per), iNed = ned.includes(pid); return { a: A(pid), pid, i: rekke.indexOf(pid), ned: iNed, s, p: V3(X0(kol(j)) + (q % 2 ? .5 * dx * (L === VS ? 1 : -1) : 0), q * 1.05, 4.6 - q * 2.1), t: iNed ? .15 + ned.indexOf(pid) * Math.min(.26, 1.3 / ned.length) : (ned.length ? 2 : mal ? 0 : 1.7) + oppe.indexOf(pid) * Math.min(.14, .9 / oppe.length), sum: pluss(pid), g: q * 1.05 }; }));
    for (const q of folk) { const { a } = q; a.visSkilt = false; a.skala = s; a.skjul = q.ned; a.sk.rot.rotation.order = 'ZYX'; a.sk.rot.rotation.x = a.sk.rot.rotation.z = 0; a.sk.vend = q.p.x * -.02; a.sk.modus = 'jubel'; if (q.ned) sot(a.sk); q.p.y += (q.ned ? -.12 : .5) * s; a.sk.pos.copy(q.p); a.sk.mal.copy(q.p); }
    if (rad > 1) { const t = mange(k.del(new T.CapsuleGeometry(1, 1, 8, 24).rotateZ(Math.PI / 2), '#f4f8ff'), rad - 1); for (let q = 1; q < rad; q++) sett(t, q - 1, 0, q * 1.05 - 1.02, 4.6 - q * 2.1 - .1, [(kv + kh + 2) * dx / 3, 1.05, 1.3]); gr.add(t); } // de bakerste står på hver sin snøkant
    const nisse = V3(X0(kv), 0, delt || n > 9 ? 3.1 : 4.2), H_ = mange(D.rakett_haug, folk.length + 4, mat, true), haug = (i, x, y, z, st, h = 1) => sett(H_, i, x, y, z, [st, st * h, st], 0, i * 2.1, 0); const N0 = folk.length; gr.add(H_); folk.forEach((q, i) => { q.h = i; haug(i, q.p.x, q.g, q.p.z, s * (q.ned ? 1.05 : .95), q.ned ? 1 : .8); }); for (let i = N0; i < N0 + 4; i++) gjem(H_, i);
    pilot.fly = null; pilot.rot.visible = true; pilot.rot.rotation.x = pilot.rot.rotation.z = 0; pilot.vend = 0; if (!mal) { sot(pilot); nisse.y = -.12; haug(N0, nisse.x, 0, nisse.z, 1.15); } pilot.rot.scale.setScalar(1.12); pilot.pos.copy(nisse); pilot.mal.copy(nisse); pilot.modus = mal ? 'jubel' : 'skrem';
    if (mal) { // framme: raketten står på torget, og Julestjernen henger over dem alle
      R.visible = kropp.visible = true; R.scale.setScalar(.5); R.position.set(-6.6, 4.05, -4.6); R.rotation.set(0, -.5, Math.PI / 2); for (const q of ild) q.o.visible = false; glo.intensity = 0; klatt.count = 0; haug(N0 + 1, -6.6, 0, -4.6, 2.1, .7); gr.add(stj); stj.quaternion.identity(); stj.position.set(0, 6.6, -13); stjM.scale.setScalar(3.3); stjG.scale.setScalar(15); stjG.material.uniforms.a.value = 1.1; k.stemning('gull'); k.lysshow(5);
    } else { // vraket: halen i været, nesa for seg selv, og en finne som en haifinne i snøen
      const svidd = k.lys(new T.MeshStandardMaterial({ vertexColors: true, color: '#a39ca8', roughness: .95 }), .5), vr = new T.Group(), z = -3.8, vx = (delt ? (X0(kv - 1) + X0(0)) / 2 : nisse.x - 3) + .6; for (const g of [D.rakett_skrog, D.rakett_dyse, D.rakett_finne]) vr.add(nett(g, svidd)); vr.scale.setScalar(.6); vr.position.set(vx, 2.35, z); vr.rotation.set(0, .3, -1.24); gr.add(vr); FA = { vr }; haug(N0 + 1, vx + .8, .1, z + .1, 2.6, 1.1);
      VR.visible = true; planker.visible = false; vrak.forEach((q, i) => { q.o.visible = i === 0 || i === 2; q.o.material = svidd; q.o.scale.setScalar(.6); }); const N_ = vrak[0].o, F2 = vrak[2].o, nx = vx + 8.6; N_.position.set(nx, 1.15, z + .4); N_.rotation.set(.3, .7, .5); haug(N0 + 2, nx - .7, 0, z + .5, 1.5, .9); F2.position.set(vx + 4.2, 1.1, z + .4); F2.rotation.set(0, .5, -.35); haug(N0 + 3, vx + 4.2, 0, z + .4, 1.3, .8);
      const flekk = new T.Mesh(new T.CircleGeometry(6.5, 40).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, fog: false, vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: k.ut(`varying vec2 p;${STOY}void main(){float d=length(p)/6.5,q=N(p*1.3)*.6+N(p*4.)*.4;gl_FragColor=vec4(.012,.010,.020,.8*smoothstep(1.,.15,d+.55*q-.1));}`) })); flekk.position.set(vx, .03, z); flekk.renderOrder = 1; gr.add(flekk);
    }
    const TA = Math.tan(19 * Math.PI / 180), W_ = ((kv + kh) * dx + 2.2) / 2, d = Math.max(11, W_ / Math.min(1.78, k.aspekt) / TA + 1.75) + (rad - 1) * 1.3, h = (rad - 1) * .75, cy = 3.2 + h * 1.7, vidt = [[0, cy, 4.6 + d], [0, cy - Math.tan(Math.atan(cy / (d - 1.3)) - Math.atan(.82 * TA)) * d, 4.6], 38], midtN = ned.length ? (X0(kv - 1) + X0(0)) / 2 : nisse.x, vN = ned.length ? kv * dx : 1;
    FA = { ...FA, t0: k.tid, folk, H_, haug, nisse, mal, rad, dx, s, best: folk.find(q => q.pid === alle[0]), vidt, bred: ned.length || !mal ? 1.75 : 1.9 }; if (mal) k.kamera([3, 2.2, 13], [-.6, 6.4, -10], 44, 1); else k.kamera([midtN + 2.4, 2.4 + h, 4.6 + Math.max(7.6, vN * .95 + 4.4)], [midtN + .2, 2.1 + h, 4], 38, 2); k.klippTil(); api.steg = stegFasit;
    Object.assign(api.lys, { himmel: .36, mane: 1.75, front: .42, varm: mal ? 210 : 130, kant: 2.3, varmFarge: '#ffbe72', varmPos: [0, 7.5, 9] });
  }
  function stegFasit(dt, tid) {
    const e = tid - FA.t0, { folk, haug, nisse, mal, rad, dx, s, best } = FA; skjermer.visible = true; if (FA.bred && e > FA.bred) { FA.bred = 0; k.kamera(...FA.vidt, 1.9); } else if (!FA.bred) { const [p, l, fov] = FA.vidt; k.kamera([p[0], p[1], p[2] - Math.min(.5, (e - 2) * .1)], l, fov, 1.9); }
    for (const q of folk) { const { a, p } = q, u = e - q.t; let h = 0;
      if (q.ned) { // rett i snøhaugen, så bare hodet og armene stikker opp
        gjem(skjermer, q.i); if (u < 0) { a.skjul = true; continue; } if (!q.falt) { q.falt = 1; a.skjul = false; a.sk.pos.copy(p); a.sk.fall = 8; a.sk.fallV = 6; a.sk.modus = 'skrem'; }
        if (a.sk.fall > 0) continue; if (!q.nede) { q.nede = tid; k.slag(.22); k.sprut(P.copy(p).setY(p.y + .6), 46, { farger: ['#ffffff', '#dfeaff'], fart: 4, opp: 4.5, liv: 1, tyngde: 11, str: .26, glod: 1 }); for (let j = 0; j < 5; j++) puff({ x: p.x, y: p.y + .5, z: p.z + .5 }, { x: r2() * 5, y: 1.4 + r2(), z: 1.5 + r2() * 2 }, { liv: .9, s0: .25, s1: .8, brems: 2.4 }); }
        const v = tid - q.nede; haug(q.h, p.x, q.g, p.z, s * (1.05 + .16 * Math.sin(Math.min(1, v * 3) * Math.PI)), 1 - .45 * Math.sin(Math.min(1, v * 3) * Math.PI)); a.sk.modus = v < .9 ? 'skrem' : 'trist'; if (Math.random() < dt * 5) puff({ x: p.x + r2() * .4, y: p.y + 1.9 * s, z: p.z - .3 }, { x: .2, y: 1.1, z: 0 }, { liv: 1.3, s0: .1, s1: .36, farge: '#8a8699', til: '#6b677c' });
      } else { // daler ned, lander og jubler
        h = mal && r_(q) ? 0 : Math.max(0, q.t + .75 - e) * 3.4; if (h) { a.sk.modus = 'jubel'; q.luft = 1; } else if (q.luft) { q.luft = 0; q.nede = tid; a.sk.trykk = 1; k.sprut(P.copy(p).setY(p.y + .1), 16, { farger: ['#ffffff', '#dfeaff'], fart: 3, opp: 2, liv: .7, tyngde: 7, str: .2, glod: 1 }); } a.sk.pos.set(p.x, p.y + h, p.z); a.sk.mal.copy(a.sk.pos); a.sk.rot.rotation.z = h ? Math.sin(tid * 2.2 + q.i) * .08 : 0; if (!h) a.sk.modus = q.sum > 0 ? q === best || (e + q.i) % 3 < 2 ? 'jubel' : 'dans' : 'ro';
        falls(q.i, a.sk, s, h ? 1 : q.nede ? Math.max(0, 1 - (tid - q.nede) * 3.2) : 0, tid);
      }
      if (mal && FA.bred) { lapper.get(q.pid) && (lapper.get(q.pid).o.visible = false); continue; } const stor = q === best && q.sum > 0 ? 1.12 : 1, hs = (rad > 1 ? .8 : .95) * Math.min(1, dx / 1.6) * stor; visLapp(lapp(q.pid, a.p.navn, q.sum ? (q.sum > 0 ? '+' : '−') + k.nb(Math.abs(q.sum)) : '', q.sum < 0 ? 'rod' : q === best && q.sum > 0 ? 'gull' : ''), P.set(p.x, q.g + h + hs + .04, p.z + 1.25 * s), hs, { maks: dx * .97 * stor, under: 1 });
    }
    FA.H_.instanceMatrix.needsUpdate = skjermer.instanceMatrix.needsUpdate = true; pilot.pos.copy(nisse); pilot.mal.copy(nisse); if (!mal) { pilot.modus = e < 2.4 ? 'skrem' : (e | 0) % 3 ? 'ro' : 'trist'; if (Math.random() < dt * 6) puff({ x: nisse.x + r2() * .4, y: 2.1, z: nisse.z - .3 }, { x: .2, y: 1.2, z: 0 }, { liv: 1.4, s0: .12, s1: .42, farge: '#8a8699', til: '#6b677c' }); }
    pilot.steg(tid, dt); if (e > 3 && !FA.hyllet && best?.sum > 0) { FA.hyllet = 1; if (!mal) { k.lyskaster(0, best.a, { farge: '#ffe7a8', styrke: .5, bredde: 1.5 }); k.mynter(V3(best.p.x, 11, best.p.z), best.a, 26, { hoyde: .4, spre: 1.5 }); } best.a.sk.hoppOpp(6); k.slag(.35); k.sprut(P.copy(best.p).setY(best.p.y + 2.4 * s), 60, { farger: ['#ffc928', '#fff2c0', '#ffae00'], fart: 5, opp: 6, liv: 1.8, tyngde: 8, str: .22, glod: 2 }); }
    if (mal) { stjM.rotation.set(0, Math.sin(tid * .8) * .3, Math.sin(tid * .5) * .06); stjG.material.uniforms.a.value = 1.05 + .15 * Math.sin(tid * 2.2); if (!FA.regn && e > 2.2) { FA.regn = 1; const L = folk.filter(q => q.sum > 0 && r_(q)); L.forEach(q => k.mynter(V3(q.p.x, 12, q.p.z), q.a, Math.max(4, Math.round(90 / L.length)), { hoyde: .4, spre: 1.4, mellom: .06 })); } if (Math.random() < dt * 26) k.sprut(P.set(r2() * 22, 11, r2() * 8), 1, { farger: ['#ffc928', '#fff2c0'], fart: .5, opp: 0, liv: 4.5, tyngde: 1.1, str: .22, glod: 2.1 }); }
    else { fart0 += dt * 11; while (fart0 > 1) { fart0--; const c = FA.vr.localToWorld(P.set(-7.4, r2(), r2())); puff(c, { x: .5 + r2() * .5, y: 1.5 + Math.random(), z: .1 }, { liv: 2.8, s0: .3, s1: 1.35, farge: '#8f8ba8', til: '#c5c2da', glod: .5, slukk: 1.4 }); } if (Math.random() < dt * 9) k.sprut(P, 1, { farger: ['#ffb14a', '#ff6a2a'], fart: 1, opp: 2.4, liv: 1.4, tyngde: 1, str: .13, glod: 2.4 }); }
    stegRoyk(dt);
  }
  const r_ = q => k.S?.fasit?.fram?.includes(q.pid); // satt på helt til Julestjernen
  return api;
};
