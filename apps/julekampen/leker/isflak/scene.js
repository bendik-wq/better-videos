// Et lite ishav utenfor landsbyen. Flakene er instansierte, så hele isen er ett tegnekall.
const X0 = 60, Z0 = 236;
export default (k, S) => {
  const { T, V3 } = k, { R, flak } = S.spor.lek, n = flak.length, O = new T.Object3D(), farge = new T.Color(), hel = new T.Color('#eaf5ff'), sprukket = new T.Color('#7fb2ea');
  // Ishavet: ni bølgetog med spisse topper, månen som bryter seg i dem, nordlys i speilet og en lysende isfot rundt flakene.
  const kant = Math.max(...flak.map(([x, z]) => Math.max(Math.abs(z), Math.abs(x) * .866 + Math.abs(z) * .5))) + .72, hav = new T.Mesh(new T.CircleGeometry(170, 64).rotateX(-Math.PI / 2), new T.ShaderMaterial({ fog: false, uniforms: { t: k.vannTid, o: { value: new T.Vector3(X0, kant, Z0) } }, vertexShader: 'varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: k.ut(`varying vec3 w;uniform float t;uniform vec3 o;
      void main(){
        vec2 p=w.xz,q=p,g=vec2(0.);float d=length(cameraPosition-w),K=.42,a=.62,s=.9,v=.6,topp=0.,naer=1./(1.+d*d*.0011);
        for(int i=0;i<9;i++){vec2 r=vec2(cos(v),sin(v));float x=dot(r,q)*K+t*s,e=exp(sin(x)-1.),b=e*cos(x)*a,m=i<4?1.:mix(.25,1.,naer);g+=r*b*K*m;topp+=e*a;q-=r*b*.55;K*=1.31;s*=1.1;a*=.77;v+=2.4;}
        vec3 n=normalize(vec3(-g.x*.62,1.,-g.y*.62)),V=normalize(cameraPosition-w),r=reflect(-V,n);r.y=abs(r.y);
        float f=.02+.98*pow(1.-max(dot(n,V),0.),5.),c0=clamp(topp*.42,0.,1.);
        vec3 himmel=mix(vec3(.13,.15,.40),vec3(.012,.02,.09),smoothstep(0.,.55,r.y));himmel+=vec3(.02,.42,.30)*smoothstep(.12,.4,r.y)*smoothstep(.85,.45,r.y)*smoothstep(-.1,.9,sin(r.x*3.6+sin(r.z*2.+t*.15)+t*.12));
        vec3 c=mix(vec3(.001,.012,.045),vec3(.004,.075,.13),c0*c0);c=mix(c,himmel,f);
        vec3 M=normalize(vec3(-.42,.36,-.82));float m=max(dot(r,M),0.);c+=vec3(1.,.90,.72)*(pow(m,900.)*5.+pow(m,140.)*.55+pow(m,24.)*.035);
        vec2 h=abs(p-o.xz);float l=max(h.y,h.x*.866+h.y*.5)-o.y,u=max(l,0.);c+=vec3(.008,.20,.27)*exp(-u*u*.42)*(.28+.6*c0)*smoothstep(-.9,-.1,l);c+=vec3(.55,.75,.9)*smoothstep(.07,.0,abs(l-.30-.22*c0))*smoothstep(.25,.75,c0)*.30;
        gl_FragColor=vec4(mix(c,vec3(.012,.018,.07),1.-exp(-d*d*.00006)),1.);}`) }));
  hav.position.set(X0, -.75, Z0); k.gruppe.add(hav);
  const geo = new T.CylinderGeometry(.99, .86, .62, 6, 1), topp = new T.CylinderGeometry(.93, .985, .1, 6, 1).translate(0, .34, 0), is = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ color: '#5fa0dc', roughness: .22, metalness: .05, emissive: '#0d3a6e', emissiveIntensity: .5 }), n), sno = new T.InstancedMesh(topp, new T.MeshStandardMaterial({ color: '#ffffff', roughness: .75 }), n);
  for (const m of [is, sno]) { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; k.gruppe.add(m); }
  const st = flak.map(([x, z], i) => ({ x, z, s: 0, y: 0, v: 0, r: (i * 7919 % 10 - 5) * .008, tid: 0 })), minne = new Map(); let slutt = false;
  const settIs = tekst => st.forEach((f, i) => { const s = +tekst[i]; if (s === f.s) return; f.s = s; f.tid = k.tid; if (s === 1) k.sprut(V3(X0 + f.x, .3, Z0 + f.z), 7, { farger: ['#ffffff', '#bfe0ff'], fart: 2, opp: 2, liv: .7, str: .16, glod: 1 }); else k.sprut(V3(X0 + f.x, -.3, Z0 + f.z), 16, { farger: ['#cfe8ff', '#6fb0ef'], fart: 2.4, opp: 4, liv: .9, str: .22, glod: 1 }); });
  const kam = () => k.kamera([X0, R * 2.2 + 2.4, Z0 + R * 2.7 + 6], [X0, -.3, Z0 + .6], 40, 2);
  return {
    spor() { kam(); k.liste().forEach(a => { a.sk.modus = 'ro'; a.sk.vend = 0; a.sk.fart = 14; }); },
    ramme(m) {
      settIs(m.is);
      for (const [id, q] of Object.entries(m.sp)) { const a = k.spillere.get(id); if (!a) continue; let b = minne.get(id); if (!b) { minne.set(id, b = {}); if (q) { a.sk.pos.set(X0 + q[0], 0, Z0 + q[1]); a.sk.fall = 7 + minne.size * .25; } } if (q) b.til = q; }
      for (const h of m.h) {
        if (h.t === 'plask') { const b = minne.get(h.p); if (b) b.fall = k.tid; k.sprut(V3(X0 + h.x, -.4, Z0 + h.z), 90, { farger: ['#ffffff', '#9fd0ff', '#4f9be8'], fart: 3.5, opp: 8, liv: 1.5, tyngde: 13, str: .3, glod: 1.1 }); k.rist(.55); }
        if (h.t === 'dunk') k.sprut(V3(X0 + h.x, .8, Z0 + h.z), 10, { farger: ['#ffffff', '#ffe27a'], fart: 3, opp: 1.5, liv: .5, str: .18 });
      }
    },
    fasit(S) {
      settIs(S.fasit.is); const v = S.fasit.vinnere; slutt = true; for (const [id, q] of Object.entries(S.fasit.sp)) { const b = minne.get(id) || {}; b.til = q; b.fall = 0; minne.set(id, b); }
      k.liste().forEach(a => { const b = minne.get(a.p.pid); if (!v.includes(a.p.pid)) { if (!b?.fall) a.skjul = true; } else { a.sk.modus = 'jubel'; a.skjul = false; } });
      const q = S.fasit.sp[v[0]]; if (q && v.length === 1) { k.kamera([X0 + q[0] * .8, 3.9, Z0 + q[1] + 9.6], [X0 + q[0], 1.05, Z0 + q[1]], 38, 1.6); k.konfetti(V3(X0 + q[0], 1.2, Z0 + q[1]), 220); } else kam(); k.fest(1);
    },
    steg(dt, tid) {
      st.forEach((f, i) => {
        const u = tid - f.tid, risting = f.s === 1 ? Math.sin(tid * 42 + i) * .03 : 0; f.y = f.s === 2 ? -Math.min(3, u * u * 5) : Math.sin(tid * 1.1 + f.x * .5 + f.z * .3) * .045; O.position.set(X0 + f.x + risting, f.y - .39, Z0 + f.z); O.rotation.set(f.r + (f.s === 2 ? u * .8 : risting), 0, f.r * .7 + (f.s === 2 ? u * .5 : 0)); O.scale.setScalar(f.s === 2 ? Math.max(.001, 1 - u * .6) : 1); O.updateMatrix(); is.setMatrixAt(i, O.matrix); sno.setMatrixAt(i, O.matrix);
        sno.setColorAt(i, farge.copy(f.s ? sprukket : hel));
      }); is.instanceMatrix.needsUpdate = sno.instanceMatrix.needsUpdate = sno.instanceColor.needsUpdate = true;
      for (const a of k.liste()) {
        const b = minne.get(a.p.pid); if (!b) { a.skjul = !!minne.size || slutt; a.sk.mal.set(X0, 0, Z0); a.sk.pos.copy(a.sk.mal); continue; }
        if (b.fall) { const u = tid - b.fall; a.sk.modus = 'skrem'; a.sk.mal.y = a.sk.pos.y = -Math.min(4, u * u * 6); a.sk.rot.rotation.x = u * 1.2; if (u > .9) a.skjul = true; continue; }
        if (!b.til) continue; const x = X0 + b.til[0], z = Z0 + b.til[1], dx = x - a.sk.pos.x, dz = z - a.sk.pos.z, f = Math.hypot(dx, dz);
        a.sk.pos.x = k.mot(a.sk.pos.x, x, dt, 11); a.sk.pos.z = k.mot(a.sk.pos.z, z, dt, 11); a.sk.mal.set(a.sk.pos.x, 0, a.sk.pos.z); // sklir uten å gå
        if (!slutt) { if (f > .12) a.sk.vend = Math.atan2(dx, dz); a.sk.modus = f > .3 ? 'dans' : 'ro'; } else a.sk.vend = 0;
      }
    },
    lys: { himmel: .75, mane: 1.5, varm: 60, front: 1 },
  };
};
