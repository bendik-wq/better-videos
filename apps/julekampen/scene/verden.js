// Vinterlandsbyen: terreng, himmel, trær, hytter, lys og snø. Alt som står stille er slått sammen eller instansiert.
import * as T from 'three';
import { del, smelt, mat, stjerneGeo } from './figurer.js';

// Gir egne shadere samme toner og farger enten bildet går via glødeeffekten eller rett på skjermen.
export const ut = f => f.replace(/}\s*$/, '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}');
export const LOYPE = 90, BAL = new T.Vector3(-70, 0, 20), MAL = 150;
let fro = 7; const rnd = () => (fro = (fro * 16807) % 2147483647) / 2147483647;
const glatt = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export function hoyde(x, z) {
  const n = Math.sin(x * .07) * Math.cos(z * .06) * 1.6 + Math.sin(x * .17 + z * .11) * .55 + Math.sin(z * .23 - x * .05) * .35 + 1.2;
  const flat = Math.min(glatt(15, 30, Math.hypot(x, z * .9 + (z > 0 ? -z * .35 : 0))), glatt(9, 24, Math.hypot(x - BAL.x, z - BAL.z)), x > -45 ? glatt(12, 24, Math.abs(z - LOYPE - 3)) : 1);
  return n * flat + glatt(-45, -90, z) * 7 * (z < -45 ? 1 : 0);
}
const std = (o) => new T.MeshStandardMaterial(o);

export function lagVerden(scene) {
  const V = { tid: { value: 0 }, natt: { value: 0 } };

  // Himmel med måne, stjerner og nordlys
  const himmel = new T.Mesh(new T.SphereGeometry(420, 32, 20), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false, uniforms: { t: V.tid, fest: V.natt },
    vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: ut(`varying vec3 v;uniform float t,fest;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){vec3 d=normalize(v);float y=max(d.y,0.);
      vec3 c=mix(vec3(.022,.034,.13),vec3(.002,.004,.022),smoothstep(0.,.5,y));c+=vec3(.075,.03,.085)*exp(-y*9.);
      vec2 s=d.xz/(d.y+.35)*70.;vec2 g=floor(s);float r=h(g);vec2 o=fract(s)-.5-(vec2(h(g+3.),h(g+7.))-.5)*.6;
      c+=step(.93,r)*smoothstep(.09,.0,length(o))*(.6+.4*sin(t*2.+r*90.))*smoothstep(.03,.2,d.y)*1.3;
      vec2 p=d.xz/(d.y+.18);float a=0.;for(int i=0;i<3;i++){float k=float(i);float w=p.y*.55+k*.75+sin(p.x*.7+t*.11+k*2.)*.55+n(p*.9+t*.06+k*9.)*.8;float b=exp(-pow((fract(w*.32)-.5)*5.5,2.));a+=b*(.45+.55*n(vec2(p.x*7.+k*5.,t*.35)));}
      a*=smoothstep(.05,.2,d.y)*smoothstep(.9,.3,d.y);
      c+=a*mix(vec3(.02,.42,.24),vec3(.26,.05,.42),smoothstep(.1,.5,d.y+n(p)*.15))*(.55+fest*.5);
      vec3 m=normalize(vec3(-.42,.36,-.82));float q=dot(d,m);c+=vec3(1.,.95,.82)*(smoothstep(.9988,.9991,q)*1.5+pow(max(q,0.),260.)*.35);
      gl_FragColor=vec4(c,1.);}`),
  }));
  scene.add(himmel);

  // Snøterreng
  const g = new T.PlaneGeometry(460, 300, 230, 150).rotateX(-Math.PI / 2).translate(55, 0, 10), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, hoyde(p.getX(i), p.getZ(i)));
  g.computeVertexNormals();
  const bakke = new T.Mesh(g, std({ color: '#cdd9f8', roughness: .88 })); bakke.receiveShadow = true; scene.add(bakke);

  // Fjell med snøtopper
  const fjell = [];
  for (let i = 0; i < 30; i++) {
    const a = -1.75 + i / 29 * 3.5, R = 175 + rnd() * 50, h = 26 + rnd() * 36, b = 34 + rnd() * 26, k = new T.ConeGeometry(b, h, 7, 6).toNonIndexed(), q = k.attributes.position, v = new T.Vector3();
    for (let j = 0; j < q.count; j++) { v.fromBufferAttribute(q, j); const s = Math.sin(v.x * 1.7 + v.y) * Math.cos(v.z * 1.3 + i) * 3; q.setXYZ(j, v.x + s, v.y, v.z + s * .7); }
    k.computeVertexNormals(); const m = del(k, '#3a4590', [Math.sin(a) * R + 30, h / 2 - 4, -Math.cos(a) * R * .8 + 10]), c = m.attributes.color, y = m.attributes.position;
    for (let j = 0; j < c.count; j += 3) { const my = (y.getY(j) + y.getY(j + 1) + y.getY(j + 2)) / 3; if (my > h * (.4 + rnd() * .14)) for (let e = 0; e < 3; e++) c.setXYZ(j + e, .85, .9, 1); }
    fjell.push(m);
  }
  scene.add(new T.Mesh(smelt(fjell), std({ vertexColors: true, roughness: 1, flatShading: true })));

  // Snødekte graner
  const kj = (r, h, y, c) => del(new T.ConeGeometry(r, h, 9), c, [0, y, 0]);
  const granGeo = smelt([del(new T.CylinderGeometry(.22, .28, 1, 7), '#4f3020', [0, .4, 0]), ...[[1.65, 1.9, 1.6], [1.3, 1.7, 2.6], [.95, 1.5, 3.55], [.55, 1.1, 4.4]].flatMap(([r, h, y]) => [kj(r, h, y, '#1b5f49'), kj(r * .72, h * .62, y + h * .235, '#f3f7ff')])]);
  const steder = [];
  const provTre = (x, z, s) => { if (Math.hypot(x, z) < 19 || (Math.abs(x) < 15 && z > -8 && z < 60) || Math.abs(z - LOYPE) < 9.5 || (x > -40 && z > LOYPE && z < 132) || Math.hypot(x - BAL.x, z - BAL.z) < 11 || (Math.abs(x - BAL.x) < 11 && z > BAL.z && z < 52) || (z > 46 && z < 72 && x > -35 && rnd() < .5) || hytter.some(h => Math.hypot(x - h[0], z - h[1]) < 6.5) || Math.hypot(x, z + 27) < 9) return; steder.push([x, z, s]); };
  const hytter = [[-17, -21, .5], [-27, -11, .9], [17, -20, -.5], [28, -10, -1], [-11, -37, .15], [13, -38, -.2], [-38, -30, .7], [38, -29, -.7], [18, 66, 0], [62, 64, .1], [106, 67, -.1], [-88, 2, .8], [-52, 1, -.6]];
  for (let i = 0; i < 260; i++) provTre(-140 + rnd() * 280, -95 + rnd() * 150, .8 + rnd() * 1.3);
  for (let i = 0; i < 130; i++) provTre(-30 + rnd() * 250, 60 + rnd() * 19, .7 + rnd() * .9);
  const graner = new T.InstancedMesh(granGeo, mat, steder.length), O = new T.Object3D();
  steder.forEach(([x, z, s], i) => { O.position.set(x, hoyde(x, z) - .1, z); O.rotation.y = rnd() * 6; O.scale.set(s, s * (.9 + rnd() * .35), s); O.updateMatrix(); graner.setMatrixAt(i, O.matrix); });
  graner.castShadow = graner.receiveShadow = true; graner.frustumCulled = false; scene.add(graner);

  // Hytter
  const hus = [], lys = [], piper = [], farger = ['#9c2233', '#a8562a', '#2c5f8a', '#b3822c', '#7c1c2c'];
  hytter.forEach(([x, z, r], i) => {
    const y = hoyde(x, z) - .1, c = farger[i % 5], tak = new T.Shape([new T.Vector2(-2.7, 0), new T.Vector2(0, 2.1), new T.Vector2(2.7, 0), new T.Vector2(2.45, -.25), new T.Vector2(0, 1.65), new T.Vector2(-2.45, -.25)]);
    const gavl = new T.ExtrudeGeometry(new T.Shape([new T.Vector2(-2, 0), new T.Vector2(0, 1.65), new T.Vector2(2, 0)]), { depth: 3.6, bevelEnabled: false });
    const d = [del(new T.BoxGeometry(4, 2.4, 3.6), c, [0, 1.2, 0]), del(gavl, c, [0, 2.4, -1.8]), del(new T.ExtrudeGeometry(tak, { depth: 4.5, bevelEnabled: true, bevelSize: .1, bevelThickness: .12, bevelSegments: 2 }), '#f5f8ff', [0, 2.55, -2.25]), del(new T.BoxGeometry(.6, 1.5, .6), '#5a3038', [1.1, 3.9, -.6]), del(new T.BoxGeometry(.72, .18, .72), '#ffffff', [1.1, 4.7, -.6]),
      del(new T.BoxGeometry(.9, 1.6, .1), '#3a1820', [0, .8, 1.82]), del(new T.TorusGeometry(.24, .08, 6, 14), '#2e9e74', [0, 1.15, 1.9]), ...[-1.25, 1.25].flatMap(u => [del(new T.BoxGeometry(.95, .95, .08), '#ffffff', [u, 1.3, 1.81]), del(new T.BoxGeometry(.75, .75, .1), '#ffc25a', [u, 1.3, 1.83], 1, [0, 0, 0], 2.6), del(new T.BoxGeometry(.07, .8, .14), '#ffffff', [u, 1.3, 1.84]), del(new T.BoxGeometry(.8, .07, .14), '#ffffff', [u, 1.3, 1.84])])];
    const M = new T.Matrix4().makeRotationY(r).setPosition(x, y, z); d.forEach(e => hus.push(e.applyMatrix4(M)));
    piper.push(new T.Vector3(1.1, 4.9, -.6).applyMatrix4(M));
    for (let k = 0; k <= 12; k++) { const u = -2.6 + k * 5.2 / 12; lys.push([new T.Vector3(u, 2.5 + 2 * (1 - Math.abs(u) / 2.6) - .1, 2.38).applyMatrix4(M), k, .3]); }
  });
  const husM = new T.Mesh(smelt(hus), mat); husM.castShadow = husM.receiveShadow = true; scene.add(husM);

  // Det store juletreet midt i landsbyen
  const tre = new T.Group(); tre.position.set(0, hoyde(0, -27) - .2, -27); const lag = [];
  for (let i = 0; i < 7; i++) lag.push(kj(6.2 - i * .82, 4, 3 + i * 2.05, i % 2 ? '#1c6b4e' : '#175c43'), kj((6.2 - i * .82) * .5, 2, 4.02 + i * 2.05, '#eef4ff'));
  lag.push(del(new T.CylinderGeometry(.8, 1, 3, 10), '#4f3020', [0, 1, 0]));
  const treM = new T.Mesh(smelt(lag), mat); treM.castShadow = true;
  V.stjerne = new T.Mesh(stjerneGeo, new T.MeshBasicMaterial({ color: new T.Color('#ffd257').multiplyScalar(2.6) })); V.stjerne.position.y = 18.3; V.stjerne.scale.setScalar(1.25);
  tre.add(treM, V.stjerne); scene.add(tre);
  for (let i = 0; i < 260; i++) { const y = i / 260, a = i * .33, r = (6.05 * (1 - y) + .15) * (.93 + .07 * Math.sin(i)); lys.push([new T.Vector3(Math.cos(a) * r, 1.6 + y * 15.7, Math.sin(a) * r).add(tre.position), i, .62]); }

  // Scenen: rund isflate med trekant, og lyspærer rundt kanten
  const is = new T.Mesh(new T.CylinderGeometry(13.5, 14, .5, 64), [std({ color: '#7c1022', roughness: .6 }), std({ color: '#9fc4ee', roughness: .18, metalness: .25 }), std()]); is.position.y = -.24; is.receiveShadow = true; scene.add(is);
  const kant = new T.Mesh(new T.TorusGeometry(13.7, .28, 8, 90).rotateX(Math.PI / 2), std({ color: '#ffffff', roughness: .9 })); kant.position.y = .02; kant.receiveShadow = true; scene.add(kant);
  for (let i = 0; i < 72; i++) { const a = i / 72 * 6.2832; lys.push([new T.Vector3(Math.cos(a) * 13.9, .32, Math.sin(a) * 13.9), i, .42]); }
  // Lyslenker over scenen
  for (const [a, b] of [[[-15, 7, -9], [0, 8.8, -12]], [[0, 8.8, -12], [15, 7, -9]], [[-15, 7, -9], [-17, 6.5, 6]], [[15, 7, -9], [17, 6.5, 6]]]) for (let i = 0; i <= 18; i++) { const u = i / 18, v = new T.Vector3(...a).lerp(new T.Vector3(...b), u); v.y -= Math.sin(u * Math.PI) * 1.5; lys.push([v, i, .5]); }
  const stolper = new T.Mesh(smelt([[-15, -9, 7], [0, -12, 8.8], [15, -9, 7], [-17, 6, 6.5], [17, 6, 6.5]].flatMap(([x, z, h]) => [0, 1, 2, 3, 4, 5, 6, 7].map(i => del(new T.CylinderGeometry(.17, .17, h / 8, 10), i % 2 ? '#ffffff' : '#d8202f', [x, h / 16 + i * h / 8, z])))), mat); stolper.castShadow = true; scene.add(stolper);

  // Sledeløypa
  const bane = new T.Mesh(new T.PlaneGeometry(205, 15).rotateX(-Math.PI / 2), std({ color: '#b9d2f5', roughness: .35 })); bane.position.set(75, .04, LOYPE); bane.receiveShadow = true; scene.add(bane);
  const gjerde = [];
  for (let x = -24; x < 176; x += 4) for (const s of [-1, 1]) { gjerde.push(del(new T.CylinderGeometry(.09, .09, s < 0 ? 1.3 : .6, 6), (x / 4) & 1 ? '#d8202f' : '#ffffff', [x, .4, LOYPE + s * 7.6])); if (s < 0) lys.push([new T.Vector3(x, 1.25, LOYPE - 7.6), x / 4 + 40, .5]); }
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) gjerde.push(del(new T.CylinderGeometry(.35, .35, .8, 12), i % 2 ? '#ffffff' : '#d8202f', [MAL, .4 + i * .8, LOYPE + s * 7.6]));
  for (let i = 0; i < 20; i++) for (let k = 0; k < 2; k++) gjerde.push(del(new T.BoxGeometry(.3, .8, .8), (i + k) & 1 ? '#1c1430' : '#ffffff', [MAL, 6.4 + k * .8, LOYPE - 7.6 + i * .8]), del(new T.BoxGeometry(.8, .02, .75), (i + k) & 1 ? '#1c1430' : '#ffffff', [MAL + k * .8, .07, LOYPE - 7.2 + i * .75]));
  const gM = new T.Mesh(smelt(gjerde), mat); gM.castShadow = true; scene.add(gM);

  // Bålet
  const bal = new T.Group(); bal.position.copy(BAL);
  const kubber = []; for (let i = 0; i < 6; i++) { const a = i * 1.047; kubber.push(del(new T.CylinderGeometry(.16, .2, 2, 8), '#5a3418', [Math.cos(a) * .5, .45, Math.sin(a) * .5], 1, [Math.sin(a) * -.95, 0, Math.cos(a) * .95])); }
  for (let i = 0; i < 12; i++) { const a = i * .5236; kubber.push(del(new T.DodecahedronGeometry(.32), '#7c84a8', [Math.cos(a) * 1.5, .1, Math.sin(a) * 1.5])); }
  const kM = new T.Mesh(smelt(kubber), mat); kM.castShadow = true; bal.add(kM);
  V.flammer = ['#ff5a14', '#ff9a1e', '#ffe27a'].map((c, i) => { const f = new T.Mesh(new T.ConeGeometry(.75 - i * .2, 2.5 - i * .6, 9, 5).translate(0, 1.25 - i * .3, 0), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(1.7 + i * .5), transparent: true, opacity: .82, blending: T.AdditiveBlending, depthWrite: false })); f.position.y = .3; bal.add(f); return f; });
  scene.add(bal);

  // Alle lyspærene i ett kall, blinkingen skjer i shaderen
  const lp = new Float32Array(lys.length * 3), lc = new Float32Array(lys.length * 3), ls = new Float32Array(lys.length * 2), pal = ['#ff3b4e', '#ffc83a', '#4ea2ff', '#3fe08c', '#ff7ad9'].map(c => new T.Color(c));
  lys.forEach(([v, k, s], i) => { v.toArray(lp, i * 3); pal[Math.abs(Math.round(k)) % 5].toArray(lc, i * 3); ls[i * 2] = s; ls[i * 2 + 1] = k; });
  const lg = new T.BufferGeometry(); lg.setAttribute('position', new T.BufferAttribute(lp, 3)); lg.setAttribute('color', new T.BufferAttribute(lc, 3)); lg.setAttribute('s', new T.BufferAttribute(ls, 2));
  V.skala = { value: 600 };
  const prikk = new T.Points(lg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: V.tid, skala: V.skala, fest: V.natt },
    vertexShader: 'attribute vec3 color;attribute vec2 s;uniform float t,skala,fest;varying vec3 c;void main(){float b=.55+.45*sin(t*(2.2+fest*5.)+s.y*1.9);c=color*(b*1.7+.35);vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(s.x*skala/-m.z*1.5,2.,90.);}',
    fragmentShader: ut('varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,d);gl_FragColor=vec4(c*(a*a*.7)+vec3(1.)*smoothstep(.34,.12,d)*c.r*.4+c*smoothstep(.42,.2,d),1.);}') }));
  prikk.frustumCulled = false; scene.add(prikk);

  // Snøfall som følger kameraet
  const N = 2600, sp = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) sp[i] = rnd();
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3)); V.kam = { value: new T.Vector3() };
  V.sno = new T.Points(sg, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: V.tid, k: V.kam, skala: V.skala },
    vertexShader: 'uniform float t,skala;uniform vec3 k;varying float a;void main(){vec3 B=vec3(46.,24.,46.);vec3 p=position*B;p.y-=t*(1.1+position.x*1.3);p.x+=sin(t*.6+position.z*30.)*.9+t*.5;p=mod(p-k+B*.5,B)-B*.5+k;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp((.05+position.z*.07)*skala/-m.z*1.6,1.,9.);a=smoothstep(3.,8.,-m.z)*.8;}',
    fragmentShader: ut('varying float a;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(1.,1.,1.,smoothstep(1.,.3,d)*a);}') }));
  V.sno.frustumCulled = false; scene.add(V.sno);
  V.piper = piper;
  V.steg = (t, dt) => {
    V.tid.value = t; V.stjerne.rotation.y = t * .8;
    V.flammer.forEach((f, i) => { f.scale.set(1 + Math.sin(t * 9 + i * 2) * .13, 1 + Math.sin(t * 13 + i) * .2 + Math.sin(t * 7.3) * .1, 1 + Math.cos(t * 8 + i) * .13); f.rotation.y = t * (1 + i); });
  };
  return V;
}
