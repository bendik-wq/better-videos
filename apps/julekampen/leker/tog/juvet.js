// Verdenen til Dyretoget: et dypt juv med fire veier som ligger trappevis bakover. Spor 0 er nærmest og lavest, og spor 3 er tunnelen innerst i fjellet.
// Alt måles fra midten av juvet: x er langs brua, y er opp, og z er mot kameraet. Brukes bare av scene.js.
export const X0 = 1000, Z0 = 1000, HALV = 7, VANN = -12, sporY = i => 2.8 * i, sporZ = i => -5.6 * i;
export default function lagJuvet(k) {
  const { T, V3, mat, del, smelt, deler: D, klem } = k, gr = k.gruppe, lite = k.kvalitet > 1, O = new T.Object3D(), PI = Math.PI; let fro = 23; const rnd = () => (fro = fro * 16807 % 2147483647) / 2147483647, glatt = u => { u = klem(u); return u * u * (3 - 2 * u); };
  const nett = (g, m = mat, skygge = true) => { const o = new T.Mesh(g, m); o.castShadow = skygge; o.receiveShadow = true; o.position.set(X0, 0, Z0); gr.add(o); return o; }, mange = (g, n, m = mat, skygge = true) => { const o = new T.InstancedMesh(g, m, n); o.castShadow = skygge; o.receiveShadow = true; gr.add(o); return o; };
  const sett = (I, i, x, y, z, s = 1, ry = 0, rz = 0) => { O.position.set(X0 + x, y, Z0 + z); O.rotation.set(0, ry, rz); typeof s === 'number' ? O.scale.setScalar(s) : O.scale.set(...s); O.updateMatrix(); I.setMatrixAt(i, O.matrix); };
  const boksGeo = (w, h, d, r = .06) => { r = Math.min(r, w / 3, h / 3, d / 3); const s = new T.Shape(), a = w / 2 - r, b = h / 2 - r; s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath(); return new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 1, curveSegments: 1 }).translate(0, 0, r - d / 2); };
  const boks = (w, h, d, f, p = [0, 0, 0], rot, glod, r) => del(boksGeo(w, h, d, r), f, p, 1, rot, glod), kule = (r, f, p, s = 1, glod, n = 12) => del(new T.SphereGeometry(r, n, Math.ceil(n * .7)), f, p, s, undefined, glod), ror = (r1, r2, h, f, p, rot, glod, n = 12) => del(new T.CylinderGeometry(r1, r2, h, n), f, p, 1, rot, glod);
  const verktoy = { boks, kule, ror, nett, mange, sett, rnd, glatt };

  // --- Landsbyen skjules, og fjellene stilles på rekke bak juvet ---
  const sc = gr.parent, fjellG = [0, 1, 2, 3, 4, 5].map(i => D['fjell' + i]).filter(Boolean), fjell = sc.children.filter(o => o.isMesh && fjellG.includes(o.geometry)), fogFor = sc.fog.density; sc.fog.density = .0052;
  const gjemt = sc.children.filter(o => o !== gr && o.visible && (o.isReflector || o.type === 'Reflector' || o.isInstancedMesh && o.geometry !== D.mynt || (o.isMesh && !fjell.includes(o) && (o.material === mat || o.material.emissiveMap)))); gjemt.forEach(o => { o.visible = false; });
  fjell.forEach((o, i) => { o.geometry.computeBoundingSphere(); const c = o.geometry.boundingSphere.center, v = Math.atan2(c.x, -c.z), r = Math.hypot(c.x, c.z); o.rotation.y = v; o.position.set(X0 - 400 + i * 160, -14, Z0 - 262 + r); o.updateMatrixWorld(); });

  // --- Terrenget: hyllene på begge sider, fjellet med tunnelen og den frosne fossen ---
  if (D.tog_juv) nett(D.tog_juv); else {
    const L = []; for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) { const y = sporY(i), z = sporZ(i); L.push(boks(44, 16 + y, 5.6, ['#6a78b8', '#5f6dae', '#5563a4', '#4b5999'][i], [s * (HALV + 22), (y - 16) / 2 - .1, z], undefined, 1, .4), boks(44.4, .5, 5.9, '#f2f7ff', [s * (HALV + 22), y - .2, z], undefined, 1, .2)); } L.push(boks(44, 13, 15, '#6a78b8', [s * (HALV + 22), -7.4, 10], undefined, 1, .4), boks(44.4, .5, 15.4, '#f2f7ff', [s * (HALV + 22), -1, 10], undefined, 1, .2)); }
    L.push(boks(120, 40, 14, '#48569a', [0, -6, -29], undefined, 1, 2), boks(120, 1.2, 15, '#f2f7ff', [0, 14.4, -29], undefined, 1, .5)); nett(smelt(L));
  }
  if (!D.tog_tunnel) { const L = []; for (let i = 0; i < 5; i++) L.push(boks(1, 4.6, 1.6, '#59679f', [-6.6 + i * 3.3, sporY(3) + 2.2, sporZ(3) + 1.9], undefined, 1, .2)); L.push(boks(16, 1.8, 5, '#59679f', [0, sporY(3) + 5, sporZ(3) + .4], undefined, 1, .5), boks(16.6, .7, 5.4, '#f2f7ff', [0, sporY(3) + 6.1, sporZ(3) + .4], undefined, 1, .3), boks(15, .5, 4, '#59679f', [0, sporY(3) - .3, sporZ(3)])); nett(smelt(L)); } else nett(D.tog_tunnel);
  if (D.tog_foss) nett(D.tog_foss, mat, false); if (D.tog_stasjon) { const o = nett(D.tog_stasjon); o.position.set(X0 - 17.6, 0, Z0 - 1.2); }

  // --- Elva: bølgene renner mot kameraet, nordlyset og månen speiler seg i den, og det skummer langs fjellet ---
  const elv = new T.Mesh(new T.PlaneGeometry(HALV * 2 + 5, 66, 1, 1).rotateX(-PI / 2), new T.ShaderMaterial({ fog: false, uniforms: { t: k.vannTid, o: { value: new T.Vector3(X0, HALV, Z0) } }, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: k.ut(`varying vec3 w;uniform float t;uniform vec3 o;
      void main(){
        vec2 p=w.xz-o.xz,q=p+vec2(0.,-t*1.5),g=vec2(0.);float d=length(cameraPosition-w),K=.55,a=.62,s=.9,v=.6,topp=0.,naer=1./(1.+d*d*.0011);
        for(int i=0;i<8;i++){vec2 r=vec2(cos(v),sin(v));float x=dot(r,q)*K+t*s,e=exp(sin(x)-1.),b=e*cos(x)*a,m=i<4?1.:mix(.25,1.,naer);g+=r*b*K*m;topp+=e*a;q-=r*b*.55;K*=1.33;s*=1.12;a*=.77;v+=2.4;}
        vec3 n=normalize(vec3(-g.x*.6,1.,-g.y*.6)),V=normalize(cameraPosition-w),r=reflect(-V,n);r.y=abs(r.y);
        float f=.03+.97*pow(1.-max(dot(n,V),0.),4.2),c0=clamp(topp*.42,0.,1.);
        vec3 himmel=mix(vec3(.10,.16,.42),vec3(.012,.02,.09),smoothstep(0.,.6,r.y));himmel+=vec3(.03,.62,.42)*smoothstep(-.1,.9,sin(r.x*3.2+sin(r.z*2.+t*.2)+t*.15));
        vec3 c=mix(vec3(.002,.03,.085),vec3(.010,.17,.24),c0*c0);c=mix(c,himmel,f);c+=vec3(.02,.20,.20)*pow(c0,3.);
        vec3 M=normalize(vec3(-.30,.50,-.80));float m=max(dot(r,M),0.);c+=vec3(1.,.90,.72)*(pow(m,500.)*3.+pow(m,60.)*.30);
        float kant=o.y-abs(p.x)+.55*sin(p.y*.9)+.3*sin(p.y*2.3+1.),bak=p.y+15.2+.5*sin(p.x*1.4+t);float sk=smoothstep(1.5,.2,kant)*.55+smoothstep(3.4,.2,bak)*.9;sk*=smoothstep(.25,.75,c0+.35*sin(p.y*3.+t*2.6+p.x*2.)*.5+.12);
        c=mix(c,vec3(.62,.82,.95),clamp(sk,0.,.85));
        gl_FragColor=vec4(mix(c,vec3(.02,.04,.13),1.-exp(-d*d*.00010)),1.);}`) })); elv.position.set(X0, VANN, Z0 + 17); gr.add(elv);

  // --- Nordlyset står rett bak fjellet, så det alltid er med i bildet ---
  const nord = [[-10, 24, -92, 190, 34, 0], [26, 30, -100, 170, 38, 2.6]].map(([x, y, z, b, h, f], i) => { const g = new T.PlaneGeometry(b, h, 90, 1), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const a = p.getX(j); p.setZ(j, Math.sin(a * .06 + f) * 9 + Math.sin(a * .13 + f * 2) * 4); p.setY(j, p.getY(j) + Math.sin(a * .045 + f) * 5); }
    const o = new T.Mesh(g, new T.ShaderMaterial({ fog: false, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: { t: k.vannTid, f: { value: f } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: k.ut(`varying vec2 u;uniform float t,f;float h(float x){return fract(sin(x*127.1+f)*43758.5);}float n(float x){float i=floor(x),r=fract(x);r=r*r*(3.-2.*r);return mix(h(i),h(i+1.),r);}
        void main(){float s=.35*n(u.x*46.+t*.35)+.4*n(u.x*17.-t*.22)+.45*n(u.x*6.+t*.12),y=u.y,b=smoothstep(.0,.10,y)*pow(1.-y,1.7)*(1.4+.6*n(u.x*90.+t*.5)),k=smoothstep(0.,.14,u.x)*smoothstep(1.,.86,u.x);
        vec3 c=mix(vec3(.05,1.,.55),mix(vec3(.10,.55,1.),vec3(.75,.20,1.),smoothstep(.3,.8,y)),smoothstep(.08,.6,y));gl_FragColor=vec4(c*b*pow(s,1.8)*k*1.05,1.);}`) })); o.position.set(X0 + x, y, Z0 + z); o.renderOrder = -2; o.frustumCulled = false; gr.add(o); return o; });

  // --- Trærne og husene på hyllene ---
  { const fin = [], enkel = []; const tre = (x, y, z, s, f) => (f && !lite ? fin : enkel).push([x, y, z, s]);
    for (const s of [-1, 1]) { for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { const x = s * ((s < 0 ? 13 : 16.5) + j * 3.1 + rnd() * 2.6), z = sporZ(i) - 2.3 + rnd() * .5; if (s < 0 && i === 0 && x > -23) continue; tre(x, sporY(i) - .1, z, .75 + rnd() * .5, j < 3); } for (let j = 0; j < 9; j++) tre(s * (12 + j * 3.6 + rnd() * 2), sporY(3) + 5 + rnd() * 5, sporZ(3) - 5 - rnd() * 10, .9 + rnd() * .7, false); }
    for (let j = 0; j < 8; j++) tre(-23 - rnd() * 9, -1.5, 1 + rnd() * 10, .9 + rnd() * .6, j < 4); for (let j = 0; j < 9; j++) tre(18.5 + rnd() * 10, -1.4, 2.8 + rnd() * 9, .9 + rnd() * .5, j < 4); tre(8.9, -.9, 5.6, .8, true); tre(10.6, -1.1, 7.4, 1.05, true);
    for (const [l, g] of [[fin, D.gran0], [enkel, D.gran1]]) if (l.length && g) { const I = mange(g, l.length, mat, true); l.forEach(([x, y, z, s], i) => sett(I, i, x, y, z, s, i * 1.7)); I.computeBoundingSphere(); } }
  if (D.hytte0) { const a = nett(D.hytte0); a.position.set(X0 + 15.6, -1.1, Z0 + 4.4); a.rotation.y = -.5; a.scale.setScalar(.8); }
  // Lyktene ved hver bru: varmt lys på begge sider
  { const g = D.tog_lykt || smelt([ror(.06, .09, 1.7, '#22181c', [0, .85, 0], undefined, 1, 8), boks(.34, .42, .34, '#ffd27a', [0, 1.9, 0], undefined, 1.7), del(new T.ConeGeometry(.34, .26, 4), '#22181c', [0, 2.24, 0], 1, [0, PI / 4, 0]), kule(.2, '#f4f8ff', [0, 2.32, 0], [1, .45, 1])]), l = []; for (let i = 0; i < 4; i++) for (const s of [-1, 1]) l.push([s < 0 ? -HALV - .8 : 14.3, sporY(i), sporZ(i) + (i === 3 ? 2.3 : 1.95), 1]); for (let i = 0; i < 4; i++) l.push([-21.5 + i * 4.1, -.55, 1.95, 1]); const I = mange(g, l.length); l.forEach(([x, y, z, s], i) => sett(I, i, x, y, z, s)); I.computeBoundingSphere(); }
  // Skinnene på hyllene: to spor side om side på hver vei
  { const L = [], sv = []; for (let i = 0; i < 4; i++) for (const s of i === 3 ? [0] : [-1, 1]) { const a = s ? HALV + .5 : -30, b = s ? s < 0 && !i ? 13.4 : 30 : 30, y = sporY(i), z = sporZ(i); for (const q of [-1.22, -.38, .38, 1.22]) L.push(del(new T.BoxGeometry(b - a, .10, .085), '#99a2c6', [s ? s * (a + b) / 2 : 0, y + .055, z + q])); for (let x = a + .2; x < b; x += .66) for (const q of [-.8, .8]) sv.push([s ? s * x : x, y - .01, z + q]); }
    nett(smelt(L), mat, false); const I = mange(del(new T.BoxGeometry(.3, .10, 1.3), '#8a5a34'), sv.length, mat, false); sv.forEach(([x, y, z], i) => sett(I, i, x, y, z)); I.computeBoundingSphere(); }
  // Isflak som driver nedover elva
  const flakG = D.tog_flak || (() => { const g = new T.CylinderGeometry(1, .92, .36, 9, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), r = 1 + .13 * Math.sin(a * 3 + 1) + .08 * Math.sin(a * 5); p.setX(i, x * r); p.setZ(i, z * r); } g.computeVertexNormals(); return del(g, '#eaf6ff'); })(), driv = mange(flakG, 16, mat, false), DR = Array.from({ length: 16 }, (_, i) => ({ x: (rnd() - .5) * 11.5, z: rnd() * 46, s: .35 + rnd() * .75, v: .5 + rnd() * .5, r: rnd() * 6 })); driv.frustumCulled = false;
  const steg = tid => { DR.forEach((q, i) => sett(driv, i, q.x + .5 * Math.sin(tid * .3 + i), VANN + .06 + .05 * Math.sin(tid * 1.4 + i * 2), -14 + (q.z + tid * q.v * 1.2) % 46, [q.s, .7, q.s * .85], q.r + tid * .05 * (i % 2 ? 1 : -1), .03 * Math.sin(tid + i))); driv.instanceMatrix.needsUpdate = true; };
  return { ...verktoy, steg, flakG, rydd() { gjemt.forEach(o => { o.visible = true; }); fjell.forEach(o => { o.position.set(0, 0, 0); o.rotation.set(0, 0, 0); o.updateMatrixWorld(); }); sc.fog.density = fogFor; elv.geometry.dispose(); elv.material.dispose(); nord.forEach(o => { o.geometry.dispose(); o.material.dispose(); }); } };
}
