// Bygger kloden: hevede leketøysplater, snøkanter, grenser, elver, glød langs kysten og hav. Alt ligger på en kule med radius 1,
// og tykkelser og strekbredder settes i shaderne, så de ser like ut enten hele kloden eller bare Vestlandet er i bildet.
import { hentKart, FARGER, leser } from './kartdata.js';
import { LYS } from './lysdata.js';
const G = Math.PI / 180, MAKS = 5;
export const paaKule = (b, l) => { const c = Math.cos(b * G); return [c * Math.sin(l * G), Math.sin(b * G), c * Math.cos(l * G)]; }; // lengde 0 peker mot +z, øst er +x
const lang = (a, b) => Math.hypot((b[0] - a[0]) * Math.cos((a[1] + b[1]) / 2 * G), b[1] - a[1]) > MAKS, midt = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const tett = r => { const ut = []; const del = (a, b) => { if (lang(a, b)) { const m = midt(a, b); del(a, m); del(m, b); } else ut.push(b); }; r.forEach((p, i) => i ? del(r[i - 1], p) : ut.push(p)); return ut; };
const kant = (a, b) => (Math.abs(a[0]) > 179.9 && Math.abs(b[0]) > 179.9) || (a[1] < -89.5 && b[1] < -89.5); // skjøten bak på kartet skal ikke synes
let lager;

export function klodeGeo(T) {
  if (lager) return lager; const K = hentKart(), farge = new T.Color();
  const lagFlate = () => ({ P: [], N: [], C: [], L: [], I: [] }), ferdig = o => { const g = new T.BufferGeometry(); g.setIndex(o.P.length / 3 > 65535 ? new T.BufferAttribute(new Uint32Array(o.I), 1) : new T.BufferAttribute(new Uint16Array(o.I), 1)); for (const [n, a, s] of [['position', o.P, 3], ['normal', o.N, 3], ['color', o.C, 3], ['lag', o.L, 1]]) g.setAttribute(n, new T.BufferAttribute(new Float32Array(a), s)); g.boundingSphere = new T.Sphere(new T.Vector3(), 1.1); return g; };
  function topp(o, bit, hex, lag = 1) {
    const [ytre, ...hull] = bit.map(r => { r = tett(r); const a = r[0], b = r.at(-1); return a[0] === b[0] && a[1] === b[1] ? r.slice(0, -1) : r; }); if (ytre.length < 3) return; const pk = [...ytre, ...hull.flat()], v2 = r => r.map(p => new T.Vector2(p[0], p[1])); let tr; try { tr = T.ShapeUtils.triangulateShape(v2(ytre), hull.map(v2)); } catch { return; }
    farge.set(hex); const start = o.P.length / 3, nye = new Map(), legg = p => { const q = paaKule(p[1], p[0]); o.P.push(...q); o.N.push(...q); o.C.push(farge.r, farge.g, farge.b); o.L.push(lag); }; pk.forEach(legg);
    const m = (a, b) => { const n = a < b ? a + '_' + b : b + '_' + a; let i = nye.get(n); if (i === undefined) { i = pk.length; pk.push(midt(pk[a], pk[b])); legg(pk[i]); nye.set(n, i); } return i; };
    const del = (a, b, c) => { const f = [[a, b, c], [b, c, a], [c, a, b]].filter(([p, q]) => lang(pk[p], pk[q])).sort((s, t) => avst(t) - avst(s))[0]; if (f) { const [p, q, r] = f, n = m(p, q); del(p, n, r); del(n, q, r); } else { const A = pk[a], B = pk[b], C = pk[c]; (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]) > 0 ? o.I.push(start + a, start + b, start + c) : o.I.push(start + a, start + c, start + b); } }, avst = ([p, q]) => { const A = pk[p], B = pk[q]; return ((B[0] - A[0]) * Math.cos((A[1] + B[1]) / 2 * G)) ** 2 + (B[1] - A[1]) ** 2; };
    for (const [a, b, c] of tr) del(a, b, c);
  }
  const a = new T.Vector3(), b = new T.Vector3(), n = new T.Vector3();
  function vegg(o, r, ovre, nedre) { r = tett(r); for (let i = 1; i < r.length; i++) { if (kant(r[i - 1], r[i])) continue; a.set(...paaKule(r[i - 1][1], r[i - 1][0])); b.set(...paaKule(r[i][1], r[i][0])); n.copy(b).sub(a).cross(a).normalize(); const s = o.P.length / 3; for (const [p, lag] of [[a, 1], [b, 1], [a, 0], [b, 0]]) { o.P.push(p.x, p.y, p.z); o.N.push(n.x, n.y, n.z); farge.set(lag ? ovre : nedre); o.C.push(farge.r, farge.g, farge.b); o.L.push(lag); } o.I.push(s, s + 2, s + 1, s + 1, s + 2, s + 3); } }
  function baand(o, r, hex, bredde, lag, glod = 1) {
    r = tett(r); if (r.length < 2) return; farge.set(hex).multiplyScalar(glod); const lukket = r[0][0] === r.at(-1)[0] && r[0][1] === r.at(-1)[1], p = r.map(q => new T.Vector3(...paaKule(q[1], q[0]))), N = p.length, s0 = o.P.length / 3, t1 = new T.Vector3(), t2 = new T.Vector3(), s1 = new T.Vector3(), s2 = new T.Vector3(), s = new T.Vector3();
    for (let i = 0; i < N; i++) { const f = i ? p[i - 1] : lukket ? p[N - 2] : null, e = i < N - 1 ? p[i + 1] : lukket ? p[1] : null; t1.copy(p[i]).sub(f || p[i]); t2.copy(e || p[i]).sub(p[i]); if (!f || !t1.lengthSq()) t1.copy(t2); if (!e || !t2.lengthSq()) t2.copy(t1); s1.crossVectors(p[i], t1).normalize(); s2.crossVectors(p[i], t2).normalize(); s.copy(s1).add(s2); if (s.lengthSq() < .1) s.copy(s1); s.normalize(); const m = 1 / Math.max(.45, s.dot(s1)); for (const k of [-1, 1]) { o.P.push(p[i].x, p[i].y, p[i].z); o.S.push(s.x * m * k, s.y * m * k, s.z * m * k, k); o.C.push(farge.r, farge.g, farge.b); o.L.push(lag); o.B.push(bredde); } if (i && !kant(r[i - 1], r[i])) { const j = s0 + i * 2; o.I.push(j - 2, j - 1, j, j - 1, j + 1, j); } }
  }
  // Gløden i sjøen: ett bredt felt per linjestykke som regner avstanden til stranda. Lyseste vinner, så skjøtene synes ikke.
  function strand(o, r) { r = tett(r); let f = r[0]; for (let i = 1; i < r.length; i++) { const e = r[i]; if (i < r.length - 1 && Math.hypot((e[0] - f[0]) * Math.cos(e[1] * G), e[1] - f[1]) < .035) continue; if (!kant(f, e)) { const p = paaKule(f[1], f[0]), q = paaKule(e[1], e[0]), s = o.P.length / 3; for (const [x, y] of [[0, -1], [0, 1], [1, -1], [1, 1]]) { o.P.push(...p); o.Q.push(...q); o.H.push(x, y); } o.I.push(s, s + 1, s + 2, s + 2, s + 1, s + 3); } f = e; } }
  const lagBaand = () => ({ P: [], S: [], C: [], L: [], B: [], I: [] }), ferdigB = o => { const g = new T.BufferGeometry(); g.setIndex(new T.BufferAttribute(new Uint32Array(o.I), 1)); for (const [navn, l, s] of [['position', o.P, 3], ['side', o.S, 4], ['color', o.C, 3], ['lag', o.L, 1], ['bredde', o.B, 1]]) g.setAttribute(navn, new T.BufferAttribute(new Float32Array(l), s)); g.boundingSphere = new T.Sphere(new T.Vector3(), 1.1); return g; };
  const flate = lagFlate(), vegger = lagFlate(), sjo = lagFlate(), streker = lagBaand(), glod = { P: [], Q: [], H: [], I: [] };
  for (const l of K.land) for (const bit of l.biter) topp(flate, bit, FARGER[l.farge % 7]); for (const r of K.kyst) { vegg(vegger, r, '#fff6ea', '#a5708a'); baand(streker, r, '#ffffff', .03, 1); strand(glod, r); }
  for (const r of K.fjorder) baand(streker, r, '#2f86ea', .062, 1.02); for (const r of K.grenser) baand(streker, r, '#7a3b63', .052, 1); for (const r of K.sjoer) { topp(sjo, [r], '#4aa8f0', 1); baand(streker, r, '#dff4ff', .03, 1); } for (const e of K.elver) for (const r of e.l) baand(streker, r, '#46a0ee', .045, 1);
  const by = []; { const { tall, sik } = leser(LYS), n = tall(); let x = 0, y = 0; for (let i = 0; i < n; i++) { x += sik(); y += sik(); by.push([y / 50, x / 50, tall()]); } } const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(new Float32Array(by.flatMap(q => paaKule(q[0], q[1]))), 3)); bg.setAttribute('str', new T.BufferAttribute(new Float32Array(by.map(q => q[2])), 1)); bg.boundingSphere = new T.Sphere(new T.Vector3(), 1.1);
  return lager = { flate: ferdig(flate), vegger: ferdig(vegger), sjo: ferdig(sjo), streker: ferdigB(streker), glod: (() => { const g = new T.BufferGeometry(); g.setIndex(new T.BufferAttribute(new Uint32Array(glod.I), 1)); for (const [n, l, a] of [['position', glod.P, 3], ['til', glod.Q, 3], ['hj', glod.H, 2]]) g.setAttribute(n, new T.BufferAttribute(new Float32Array(l), a)); g.boundingSphere = new T.Sphere(new T.Vector3(), 1.1); return g; })(), byer: bg,
    land: iso => { const o = lagFlate(), v = lagFlate(), s = lagBaand(), l = K.land.find(q => q.iso === iso); for (const bit of l.biter) { topp(o, bit, '#ffc928'); for (const r of bit) { vegg(v, r, '#ffe9a0', '#c07a10'); baand(s, r, '#fffbe0', .06, 1, 1.5); } } return [ferdig(o), ferdig(v), ferdigB(s)]; },
    elv: navn => { const s = lagBaand(); for (const r of K.elver.find(e => e.navn === navn).l) baand(s, r, '#4fd8ff', .13, 1, 1.9); return ferdigB(s); } };
}

// Materialene. U er felles verdier: r (radius nå), tykk (platenes høyde i forhold til radius), t (tid)
export function klodeMat(T, U, bilder, ut) {
  const VP = 'attribute float lag;uniform float tykk,loft;varying vec3 vP;\n', std = (o, fn) => { const m = new T.MeshStandardMaterial({ fog: false, ...o }); m.onBeforeCompile = s => { Object.assign(s.uniforms, U, m.userData.u || {}); fn(s); }; m.customProgramCacheKey = () => 'kart' + fn.toString().length; return m; };
  const opp = 'vec3 transformed=position*(1.+lag*tykk*loft);vP=position;', hus = { loft: { value: 1 } };
  const land = std({ vertexColors: true, roughness: .72 }, s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VP).replace('#include <begin_vertex>', opp);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vP;uniform sampler2D b0,b1,b2;uniform float r,klar;
vec2 rute(vec2 g,vec4 b){return vec2((g.x-b.x)/(b.y-b.x),(g.y-b.z)/(b.w-b.z));}
float inni(vec2 u){vec2 q=smoothstep(0.,.04,u)*smoothstep(1.,.96,u);return q.x*q.y;}`).replace('#include <color_fragment>', `#include <color_fragment>
{vec3 p=normalize(vP);vec2 g=vec2(atan(p.x,p.z),asin(clamp(p.y,-1.,1.)))*57.29578;vec2 u0=rute(g,vec4(-180.,180.,-90.,90.)),u1=rute(g,vec4(-28.,45.,34.,72.)),u2=rute(g,vec4(3.5,33.5,56.5,72.));
vec3 q=texture2D(b0,u0).rgb,q1=texture2D(b1,u1).rgb,q2=texture2D(b2,u2).rgb;q=mix(q,q1,inni(u1));q=mix(q,q2,inni(u2)*smoothstep(12.,26.,r));
float sk=((q.r+q.b)*.5-.11)/.7,sno=clamp((q.b-q.r)/.392*.98+.5,0.,1.);sk=mix(.5,sk,klar);sno*=klar;sno=max(sno,smoothstep(60.,76.,abs(g.y))*.55);
vec3 f=diffuseColor.rgb;f=mix(f*f*.82,f,smoothstep(.15,.6,sk));f=mix(f,mix(vec3(.52,.62,.92),vec3(1.,1.,1.),smoothstep(.12,.58,sk)),smoothstep(.12,.7,sno)*.94);f*=.62+.76*sk;diffuseColor.rgb=f;}`);
  });
  Object.assign(U, { b0: { value: bilder[0] }, b1: { value: bilder[1] }, b2: { value: bilder[2] } }); land.userData.u = hus;
  const enkel = o => { const m = std({ vertexColors: true, roughness: .5, ...o }, s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + VP).replace('#include <begin_vertex>', opp); }); m.userData.u = { loft: { value: 1 } }; return m; };
  const gull = enkel({ roughness: .3, emissive: '#ff9d00', emissiveIntensity: .25 }), vegg = enkel({ side: T.DoubleSide }), sjo = enkel({ roughness: .2, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
  const hav = std({ color: '#1f74e0', roughness: .62, metalness: 0 }, s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', 'vec3 transformed=position;vP=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vP;uniform float r,t;
float hs(vec3 p){p=fract(p*.3183+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
float bl(vec3 p){return ns(p*1.7+vec3(0.,t*.35,t*.2))+.5*ns(p*4.1-vec3(t*.5,0.,t*.3));}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nvec3 hp=normalize(vP)*min(r,60.)*1.15+normalize(vP)*max(0.,r-60.)*.2;float b0h=bl(hp);diffuseColor.rgb*=.86+.2*b0h;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{vec3 e=vec3(.09,0.,0.);vec3 gr=vec3(bl(hp+e.xyy)-b0h,bl(hp+e.yxy)-b0h,bl(hp+e.yyx)-b0h)/.09;normal=normalize(normal-(viewMatrix*vec4(gr,0.)).xyz*.17);}`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n{vec3 c=hp*3.2,i=floor(c);float h=hs(i+3.7);float gn=step(.93,h)*smoothstep(.34,.05,length(fract(c)-.5))*pow(max(0.,sin(t*1.7+h*170.)),6.);totalEmissiveRadiance+=vec3(1.4,1.7,2.1)*gn;float fr=pow(1.-max(0.,dot(normalize(vViewPosition),normal)),3.);totalEmissiveRadiance+=vec3(.05,.16,.42)*fr;}`);
  });
  const BV = 'attribute vec4 side;attribute vec3 color;attribute float lag,bredde;uniform float tykk,r,loft;varying vec3 c;varying float k;void main(){c=color;k=side.w;vec3 p=position*(1.+lag*tykk*loft+.012/r)+side.xyz*bredde*.5/r;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}';
  const strek = () => { const m = new T.ShaderMaterial({ fog: false, side: T.DoubleSide, uniforms: { ...U, loft: { value: 1 } }, vertexShader: BV, fragmentShader: ut('varying vec3 c;varying float k;void main(){gl_FragColor=vec4(c,1.);}') }); return m; };
  const glod = new T.ShaderMaterial({ fog: false, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendEquation: T.MaxEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, uniforms: U, vertexShader: 'attribute vec3 til;attribute vec2 hj;uniform float r,tykk;varying vec2 q;varying float l;void main(){float w=.34/r;vec3 d=til-position;float n=max(length(d),1e-7);d/=n;vec3 s=normalize(cross(position,d));l=n/w;q=vec2(hj.x>.5?l+1.:-1.,hj.y);vec3 p=(hj.x>.5?til+d*w:position-d*w)+s*hj.y*w;gl_Position=projectionMatrix*modelViewMatrix*vec4(p*(1.+.05*tykk),1.);}', fragmentShader: ut('uniform float t;varying vec2 q;varying float l;void main(){float d=length(vec2(q.x-clamp(q.x,0.,l),q.y)),a=max(0.,1.-d);float b=.62+.1*sin(t*1.2);gl_FragColor=vec4(vec3(.13,.62,.86)*a*a*1.05+vec3(.5,.8,.9)*smoothstep(.07,0.,abs(d-b))*.5*a*1.6,1.);}') });
  const byer = new T.ShaderMaterial({ fog: false, transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: U, vertexShader: 'attribute float str;uniform float tykk,r,skala,t;varying float a;void main(){vec3 p=position*(1.+tykk+.03/r);vec4 m=modelViewMatrix*vec4(p,1.);vec3 n=normalize((modelViewMatrix*vec4(position,0.)).xyz);a=smoothstep(.0,.25,dot(n,normalize(-m.xyz)))*(.75+.25*sin(t*2.+str*9.+position.x*300.));float s=(.05+str*.0042)*mix(.42,1.,smoothstep(5.,30.,r));gl_Position=projectionMatrix*m;gl_PointSize=clamp(s*skala/-m.z*3.2,1.5,60.);}', fragmentShader: ut('varying float a;uniform float lav;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.62,.16)*a*(smoothstep(1.,0.,d)*.4+smoothstep(.42,.2,d)*1.5)*mix(1.,.3,lav),1.);}') });
  const dybde = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide }); dybde.onBeforeCompile = s => { Object.assign(s.uniforms, U, { loft: { value: 1 } }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float lag;uniform float tykk,loft;').replace('#include <begin_vertex>', 'vec3 transformed=position*(1.+lag*tykk*loft);'); }; dybde.customProgramCacheKey = () => 'kartdybde';
  return { land, gull, vegg, sjo, hav, strek, glod, byer, dybde, enkel };
}
