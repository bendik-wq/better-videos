// Vinterlandsbyen: en håndlaget juleminiatyr av filt, ull, tre og glass, filmet med makrolinse om natta.
// Modellene og lyset på snøen er laget i Blender (modeller/lag.py). Himmel, fjell, snø, is, flammer og pærer har egne shadere her.
// Alt ligger rett i scenen, for noen leker skjuler verdenen mens de spiller. Derfor settes aldri visible i steg(), bare i niva().
import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { deler } from './figurer.js';
import { lys as stoff, mat } from './stoff.js';
import { hoyde, hytter, steder, bakskog, lystraer, naer, granform, pol, publikum, lenker, punkt, LOYPE, MAL, PORT, MAST, BUER, TRIB, TRE, FAKLER, ISLYKTER, BAL as BALP } from './plassering.js';

// Gir egne shadere samme toner og farger enten bildet går via filmkameraet eller rett på skjermen.
export const ut = f => f.replace(/}\s*$/, '\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}');
export const BAL = new T.Vector3(BALP[0], 0, BALP[1]);
export { hoyde, LOYPE, MAL };
let fro = 7; const rnd = () => (fro = (fro * 16807) % 2147483647) / 2147483647;
const F = (hex, k = 1) => new T.Color(hex).multiplyScalar(k), V3 = (x, y, z) => new T.Vector3(x, y, z);

const HASH = 'float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}vec3 h3(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}\n';
// Natthimmelen uten stjerner. Disen foran fjellene bruker samme funksjon, så fjell og himmel glir over i hverandre.
const NATT = `uniform float demp,fest;vec3 natthimmel(vec3 d){float y=max(d.y,0.);vec3 c=mix(vec3(.0125,.0260,.1050),vec3(.0016,.0040,.0240),smoothstep(0.,.5,y));c+=vec3(.012,.030,.070)*exp(-y*8.);c+=vec3(.020,.012,.022)*exp(-y*18.);return c*(1.+fest*vec3(-.1,.25,.05));}\n`;
// Disen over landskapet: samme mørke blå som tåka i scenen nærmest bakken, og over i himmelen høyere opp.
const DIS = 'vec3 disen(vec3 d,float h){return mix(vec3(.0105,.0165,.074),natthimmel(vec3(d.x,max(d.y,.03),d.z))*1.05,smoothstep(0.,1.,h));}\n';
// Lyskartet har to halvdeler: øverst lampelyset på snøen, og nederst månelyset med lange skygger etter trær og hus. MAANE er retningen mot månen.
const KART = 'uniform sampler2D tKart;const vec3 MAANE=vec3(-.268,.50,-.823);vec2 kartsted(vec3 w){return vec2((w.x+175.)/460.,clamp((160.-w.z)/600.,.002,.498));}vec3 lyskart(vec3 w){return texture2D(tKart,kartsted(w)+vec2(0.,.5)).rgb;}float maanelys(vec3 w){return texture2D(tKart,kartsted(w)).g;}\n';
// Lyset samles der det spilles: hovedlyset faller av utover, og kantlyset bakfra holder litt lenger. midt er (x, z, indre radius, ytre radius).
const SAMLET = 'uniform vec4 midt;float samlet(vec3 w){return smoothstep(midt.z,midt.w,length((w.xz-midt.xy)*vec2(.86,1.)));}\n';
const LYSSLOYFE = T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\ndirectLight.color *= directionalLight.direction.z < 0. ? lysBak : lysForan;').replace('getPointLightInfo( pointLight, geometryPosition, directLight );', 'getPointLightInfo( pointLight, geometryPosition, directLight );\ndirectLight.color *= min(1., 3.2 / max(.001, directLight.color.r));');

// Ett bilde med gråtoner deles i tre teksturer: isen (sprekker, skøytespor, bobler), snøen (helning, høyde, korn) og støy.
function lagFlater() {
  const ny = (f, n = 4) => { const t = new T.DataTexture(new Uint8Array(f), 1, 1); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = n; t.needsUpdate = true; return t; };
  const is = ny([0, 0, 0, 255], 8), sno = ny([128, 128, 128, 128], 8), stoy = ny([128, 128, 128, 128]), im = new Image();
  im.onload = () => {
    const c = document.createElement('canvas'); c.width = c.height = 2048; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, 2048, 2048).data, g = (a, b) => d[(b * 2048 + a) * 4];
    const sett = (t, n, f) => { const q = new Uint8Array(n * n * 4); for (let j = 0, i = 0; j < n; j++) for (let k = 0; k < n; k++, i += 4) f(q, i, k, j); t.dispose(); t.image = { data: q, width: n, height: n }; t.needsUpdate = true; }, s = (k, j) => g(1024 + (k & 511), 1024 + (j & 511));
    sett(is, 1024, (q, i, k, j) => { q[i] = g(k, j); q[i + 1] = g(1024 + k, j); q[i + 2] = g(k, 1024 + j); q[i + 3] = 255; });
    sett(sno, 512, (q, i, k, j) => { q[i] = 128 + (s(k + 1, j) - s(k - 1, j)) * 1.6; q[i + 1] = 128 + (s(k, j + 1) - s(k, j - 1)) * 1.6; q[i + 2] = s(k, j); q[i + 3] = g(1536 + k, 1536 + j); });
    sett(stoy, 512, (q, i, k, j) => { q[i] = g(1536 + k, 1024 + j); q[i + 1] = g(1024 + k, 1536 + j); q[i + 2] = g(1536 + k, 1536 + j); q[i + 3] = s(k, j); });
  };
  im.src = '/verden-flater.webp'; return { is, sno, stoy };
}

export function lagVerden(scene) {
  const U = v => ({ value: v }), V = { tid: U(0), natt: U(0), show: U(0), jubel: U(0), skala: U(600), kam: U(new T.Vector3()) };
  const { is: tIs, sno: tSno, stoy: tStoy } = lagFlater(), demp = U(1), show = U(0), jubel = U(0), myk = U(1), midt = U(new T.Vector4(0, -2, 15, 44)), lysForan = U(1), lysBak = U(1), legg = (o, lag = 0) => { if (lag) o.layers.set(lag); o.userData.landsby = true; scene.add(o); return o; }; // lag 2 speiles ikke i isen
  // Lekene som har sin egen verden, skjuler alt som er instansiert (og bakken og speilet). Derfor er også enkeltmodeller instansierte, med antall 1.
  const enkel = (g, m) => { const o = new T.InstancedMesh(g, m, 1); o.setMatrixAt(0, new T.Matrix4()); return o; };
  const kart = V.kart = new T.TextureLoader().load('/lyskart.webp'); kart.colorSpace = T.SRGBColorSpace; kart.anisotropy = 4;
  const UTE = 'vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(q,1.);gl_Position=vec4(p.xy,p.w*.99998,p.w);'; // uendelig langt borte, følger kameraet

  // --- Himmel: gradient, melkevei og måne med myk ring ---
  const maane = V3(Math.sin(-.315) * .966, .232, -Math.cos(-.315) * .966).normalize();
  const himmel = new T.Mesh(new T.SphereGeometry(10, 48, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, uniforms: { t: V.tid, fest: V.natt, demp, tS: U(tStoy), mR: U(maane) },
    vertexShader: `varying vec3 v;void main(){v=position;vec3 q=position;${UTE}}`,
    fragmentShader: ut(HASH + NATT + `varying vec3 v;uniform float t;uniform sampler2D tS;uniform vec3 mR;
    void main(){vec3 d=normalize(v);vec3 c=natthimmel(d);
      vec3 n=normalize(vec3(.42,.80,-.43)),e=normalize(cross(n,vec3(0.,1.,.1)));float b=dot(d,n)-.16;vec2 m=vec2(atan(dot(d,e),dot(d,cross(n,e)))*.55,b*1.4);float s1=texture2D(tS,m*vec2(1.,1.)).r,s2=texture2D(tS,m*vec2(2.7,3.1)+.3).r;
      float mv=exp(-b*b*26.)*(.35+.9*s1)*(1.-.75*exp(-pow(b+(s2-.5)*.22,2.)*190.)*smoothstep(.25,.7,s2));c+=mv*mix(vec3(.018,.026,.062),vec3(.055,.045,.075),s1*s2*1.6)*smoothstep(.02,.24,d.y);
      vec3 mx=normalize(cross(vec3(0.,1.,0.),mR)),my=cross(mR,mx);vec2 q=vec2(dot(d,mx),dot(d,my))/.0335;float r=length(q),f=dot(d,mR);
      if(f>0.){float flekk=texture2D(tS,q*.17+.62).r*.65+texture2D(tS,q*.41+.1).g*.35;vec3 mc=vec3(1.,.93,.80)*(.95-.62*smoothstep(.42,.72,flekk))*(1.-.35*r*r)*smoothstep(-1.5,.9,q.x*-.5+q.y*.5+1.1);c=mix(c,mc*1.5*demp,smoothstep(1.02,.965,r));
        c+=demp*(vec3(.30,.31,.40)*exp(-max(r-1.,0.)*1.15)+vec3(.070,.082,.135)*exp(-max(r-1.,0.)*.20)+vec3(.030,.034,.050)*exp(-pow((r-7.6)*1.5,2.)))*step(1.,r);}
      c*=mix(.42,1.,demp);c*=1.+(h1(gl_FragCoord.xy)-.5)*.07;gl_FragColor=vec4(c,1.);}`) }));
  himmel.renderOrder = 6; himmel.frustumCulled = false; legg(himmel);

  // Stjerner: mange fine og noen få klare, i kalde og varme toner, tettest langs melkeveien
  { const n = 1500, P = new Float32Array(n * 3), S = new Float32Array(n * 3), N = V3(.42, .80, -.43).normalize(), p = V3(0, 0, 0); let i = 0;
    while (i < n) { p.set(rnd() * 2 - 1, rnd() * .98 + .02, rnd() * 2 - 1); if (p.lengthSq() > 1 || p.lengthSq() < .05) continue; p.normalize(); if (rnd() > .34 + Math.exp(-((p.dot(N) - .16) ** 2) * 16)) continue; p.multiplyScalar(10).toArray(P, i * 3); S[i * 3] = Math.min(1, .10 + .9 * rnd() ** 7); S[i * 3 + 1] = rnd() * 60; S[i * 3 + 2] = rnd(); i++; }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('s', new T.BufferAttribute(S, 3));
    const st = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: V.tid, skala: V.skala, myk },
      vertexShader: `attribute vec3 s;uniform float t,skala,myk;varying vec3 c;void main(){vec3 q=position;${UTE}float y=normalize(q).y;c=mix(mix(vec3(.62,.76,1.),vec3(1.,.97,.92),smoothstep(0.,.6,s.z)),vec3(1.,.78,.52),smoothstep(.75,1.,s.z))*(.30+1.9*s.x)*(.78+.22*sin(t*(1.+s.z*2.4)+s.y))*smoothstep(.03,.22,y)*(1.+myk*3.);gl_PointSize=max(1.6,(1.7+mix(2.8,1.5,myk)*s.x)*skala/900.);}`,
      fragmentShader: ut('varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*smoothstep(1.,.1,d),1.);}') }));
    st.frustumCulled = false; st.renderOrder = 7; V.stjerner = legg(st, 2); }

  // Nordlys: tre gardiner som folder seg langsomt, med loddrette stråler, skarp grønn underkant og lilla topp. Sterkere når V.natt går mot 1.
  { const P = [], I = [], N = 260, K = 3; for (let k = 0; k < K; k++) for (let i = 0; i <= N; i++) for (const h of [0, 1]) { P.push(i / N, h, k); if (i < N && !h) { const a = (k * (N + 1) + i) * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I);
    const n = new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { t: V.tid, fest: V.natt, demp, tS: U(tStoy) },
      vertexShader: `uniform float t;varying vec3 u;varying float ty;void main(){float s=position.x,k=position.z,w=t*.05+k*2.4;vec3 q=vec3(-520.+1040.*s+26.*cos(s*(29.+k*5.)-w*2.),0.,-(350.+k*70.)+80.*sin(s*(5.+k)+w)+38.*sin(s*13.-w*1.4)+15.*sin(s*31.+w*2.2));
        float b=52.+k*17.+14.*sin(s*7.+w*1.1+k)+5.*sin(s*17.-w);q.y=b+position.y*(120.+k*30.+34.*sin(s*9.-w*1.6));u=vec3(s,position.y,k);ty=smoothstep(0.,.12,s)*smoothstep(1.,.86,s);${UTE}}`,
      fragmentShader: ut(`varying vec3 u;varying float ty;uniform float t,fest,demp;uniform sampler2D tS;void main(){float s=u.x,h=u.y,k=u.z,w=t*.012+k*.37;
        float bred=texture2D(tS,vec2(s*1.7+w,.21+k*.3)).r,ray=texture2D(tS,vec2(s*7.5-w*2.,.5+k*.17+h*.012)).r,fin=texture2D(tS,vec2(s*23.+w*3.,.8+k*.11+h*.02)).r;
        float str=smoothstep(.22,.78,bred)*(.35+1.25*smoothstep(.25,.85,ray))*(.62+.76*smoothstep(.2,.9,fin)),kant=smoothstep(0.,.05+.05*ray,h),topp=exp(-h*(3.4-1.7*ray))*smoothstep(1.,.62,h);
        vec3 c=mix(vec3(.045,.95,.42),vec3(.06,.55,.62),smoothstep(.10,.34,h));c=mix(c,vec3(.42,.16,.88),smoothstep(.22,.62,h));c+=vec3(.75,.10,.34)*exp(-h*26.)*fest*.6;
        gl_FragColor=vec4(c*str*kant*topp*ty*(.17+.17*fest)*(k<.5?1.:k<1.5?.62:.42)*mix(.75,1.,demp),1.);}`) }));
    n.frustumCulled = false; n.renderOrder = 8; V.nordlys = legg(n); }

  // --- Fjellene: tre lag med dis imellom. Lys, snø og kroker er bakt i hjørnefargene, og støyen gir skarpe kanter mellom snø og stein ---
  const mFjell = new T.ShaderMaterial({ vertexColors: true, uniforms: { t: V.tid, fest: V.natt, demp, tS: U(tStoy) },
    vertexShader: 'varying vec4 c;varying vec3 w;void main(){c=color;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}',
    fragmentShader: ut(HASH + NATT + DIS + `varying vec4 c;varying vec3 w;uniform float t;uniform sampler2D tS;void main(){vec3 d=normalize(w-cameraPosition);float lag=(1.-c.a)*5.;
      if(c.a<.45){float b=.8+.2*sin(t*1.7+w.x);gl_FragColor=vec4(vec3(1.,.50,.16)*3.4*b*demp,1.);return;}
      float n=texture2D(tS,w.xz*.013+w.y*.021).r,m=texture2D(tS,vec2(w.x-w.z,w.y*2.2)*.034).g;float sno=smoothstep(.26,.50,c.g+(n-.5)*.55+(m-.5)*.35),ma=c.r*(.72+.56*n);
      vec3 f=mix(vec3(.034,.044,.090),vec3(.40,.50,.78),sno),l=vec3(.060,.098,.250)*c.b+vec3(.46,.55,.86)*ma*mix(.6,1.,demp)+vec3(.02,.13,.075)*fest*c.b*(.4+.6*n);
      float bunn=exp(-max(w.y+2.,0.)/(6.+7.*lag)),dis=clamp(.14+.20*lag+(.56-.06*lag)*bunn,0.,.94);
      vec3 o=mix(f*l,disen(d,smoothstep(0.,.5,1.-bunn)),dis);gl_FragColor=vec4(o*(1.+(h1(gl_FragCoord.xy)-.5)*.05),1.);}`) });
  for (let i = 0; deler['fjell' + i]; i++) { const m = new T.Mesh(deler['fjell' + i], mFjell); m.renderOrder = 5; legg(m, 2); }

  // --- Stoffet på alt fra Blender: som i stoff.js, men med lyset samlet rundt spillet og varmt skinn fra snøen ved føttene ---
  function landsbystoff({ nisser = false, tre = false, gjenskinn = 1.1 } = {}) {
    const m = stoff(new T.MeshStandardMaterial({ vertexColors: !tre, roughness: .55, metalness: 0 })), grunn = m.onBeforeCompile;
    m.onBeforeCompile = s => { grunn(s); Object.assign(s.uniforms, { tKart: U(kart), midt, lysForan, lysBak, t: V.tid, jubel, demp, tS: U(tStoy) });
      s.vertexShader = 'varying vec3 vW;varying float vH;uniform float t,jubel;' + (nisser ? 'attribute vec3 aLue,aKappe;attribute float aFase;\n' : tre ? 'attribute vec4 aG;varying vec4 vG;varying float vFro;\n' : '\n') + s.vertexShader.replace('vOP = position; vON = normal;', 'vOP = position; vON = normal;' + (nisser ? `{float y=position.y,a=smoothstep(.2,.3,abs(position.x))*step(y,.58)*step(.2,y);transformed.x+=(sin(t*1.5+aFase)*.06+sin(t*6.+aFase)*.09*jubel)*y;transformed.z+=sin(t*1.1+aFase*1.7)*.03*y;transformed.y+=abs(sin(t*5.6+aFase*1.7))*.40*jubel+a*jubel*(.42+.1*sin(t*11.+aFase));transformed.x*=1.-a*jubel*.12;}` : ''))
        .replace('#include <project_vertex>', '#include <project_vertex>\n{mat4 mm=modelMatrix;\n#ifdef USE_INSTANCING\nmm=modelMatrix*instanceMatrix;\n#endif\nvW=(mm*vec4(transformed,1.)).xyz;vH=vW.y-mm[3].y;' + (tre ? 'vG=aG;vFro=fract(mm[3].x*.137+mm[3].z*.291);' : '') + '}');
      if (nisser) s.vertexShader = s.vertexShader.replace('#include <color_vertex>', '#include <color_vertex>\nif(color.g<.04*max(color.r,color.b)&&color.r>.01)vColor.rgb=aLue*color.r*1.8;else if(color.r<.04*max(color.g,color.b))vColor.rgb=aKappe*color.g*2.35;');
      s.fragmentShader = 'varying vec3 vW;varying float vH;uniform float demp;' + KART + SAMLET + 'uniform float lysForan,lysBak;' + (tre ? 'varying vec4 vG;varying float vFro;uniform sampler2D tS;float hSno;\n' : '\n') + s.fragmentShader.replace('#include <lights_fragment_begin>', `float ute_=samlet(vW);float lF_=lysForan*${tre ? 'mix(.66,.05,ute_)' : 'mix(1.,.26,ute_)'},lB_=lysBak*mix(1.,.55,ute_);\n${LYSSLOYFE.replace('lysBak : lysForan', 'lB_ : lF_')}`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*lyskart(vW)*(${gjenskinn.toFixed(2)}*exp(-max(vH,0.)*.42))*(.55+.45*clamp(1.-vON.y,0.,1.));\n{vec3 nW=inverseTransformDirection(normal,viewMatrix);float m_=max(0.,dot(nW,MAANE))+${tre ? '(.42+.24*samlet(vW))' : '.16'}*(.5+.5*nW.y);totalEmissiveRadiance+=diffuseColor.rgb*vec3(.17,.25,.50)*m_*${tre ? 'vG.z' : '.8'};}`);
      if (tre) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 q=vOP.xz*.30+vOP.y*vec2(.13,.21)+vFro*7.;float n=texture2D(tS,q,2.4).r,n2=texture2D(tS,q*2.3+.3,1.5).r,k=vG.x*.80+(1.-vG.y)*.30+(n-.5)*.40+(n2-.5)*.13,av=max(fwidth(k),.012),ikke=step(vG.w,.6);
          float sno=(1.-smoothstep(.90-av,.90+av,k))*ikke;hSno=(1.-smoothstep(.52,.94,k))*ikke;
          vec3 gr=mix(vec3(.020,.064,.046),vec3(.062,.160,.092),smoothstep(.1,1.,vG.x)*(.35+n))*vColor*1.15,sn=vec3(.78,.85,.98)*mix(vec3(1.),vColor,.45);
          diffuseColor.rgb=(vG.w>.6?vec3(.060,.036,.026):mix(gr,sn,sno))*mix(vec3(.10,.17,.40),vec3(1.),vG.z); }`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);float hx=dFdx(hSno)*.16,hy=dFdy(hSno)*.16;vec3 r1=cross(dy,normal),r2=cross(normal,dx);float det=dot(dx,r1);normal=normalize(abs(det)*normal-sign(det)*(hx*r1+hy*r2)*smoothstep(70.,25.,vViewPosition.z)); }`); };
    m.customProgramCacheKey = () => 'landsby' + nisser + tre + gjenskinn; return m;
  }
  const matL = landsbystoff(), modell = (n, o = {}) => { const m = enkel(deler[n], o.mat || matL); m.position.set(o.x || 0, o.y || 0, o.z || 0); m.rotation.y = o.r || 0; m.castShadow = o.skygge !== false; m.receiveShadow = true; return m; };

  // --- Bakken: tettest rutenett der det spilles. Brøytekanter langs løypa, og flat under isen ---
  { const linjer = (...d) => { const l = []; for (const [a, b, s] of d) for (let x = a; x < b - s * .4; x += s) l.push(x); l.push(d.at(-1)[1]); return l; };
    const X = linjer([-175, -92, 5.5], [-92, -50, 1.7], [-50, -24, 2.6], [-24, 24, 1.05], [24, 180, 3], [180, 285, 8]), Z = linjer([-140, -60, 5], [-60, -26, 2.2], [-26, 36, 1.05], [36, 78, 3.5], [78, 81, 1.5], [81, 83, .3], [83, 97, 3.5], [97, 99, .3], [99, 160, 7]), P = [], u = [], I = [], W = X.length;
    Z.forEach((z, j) => X.forEach((x, i) => { const r = Math.hypot(x, z), d = Math.abs(z - LOYPE), inne = T.MathUtils.smoothstep(x, -30, -25) * (1 - T.MathUtils.smoothstep(x, 176, 181)); let y = hoyde(x, z); y += .30 * Math.exp(-(((d - 8.15 - .22 * Math.sin(x * .7) - .12 * Math.sin(x * 1.9)) / .42) ** 2)) * (.75 + .25 * Math.sin(x * 1.13 + d)) * inne; if (r < 13.7) y = -.35; P.push(x, y, z); u.push((x + 175) / 460, .5 + Math.min(.498, Math.max(.002, (160 - z) / 600))); if (i < W - 1 && j < Z.length - 1) { const a = j * W + i; I.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); } }));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(I); g.computeVertexNormals();
    const m = V.bakkeMat = new T.MeshStandardMaterial({ color: '#8ba6d0', roughness: .93, emissive: '#ffffff', emissiveIntensity: 1.15, emissiveMap: kart, envMapIntensity: .8 }); m.defines = { ...m.defines, FIN: 1 };
    m.onBeforeCompile = s => { Object.assign(s.uniforms, { tKart: U(kart), midt, lysForan, lysBak, tN: U(tSno), tS: U(tStoy), demp, fest: V.natt });
      s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
      s.fragmentShader = 'varying vec3 vW;uniform sampler2D tN,tS;uniform float demp,fest,lysForan,lysBak;float gLoype,gFin;' + HASH + KART + SAMLET + '\n' + s.fragmentShader
        .replace('#include <color_fragment>', `#include <color_fragment>
        { float d=abs(vW.z-${LOYPE.toFixed(1)}),n=texture2D(tS,vW.xz*.021).r;gLoype=smoothstep(7.75,7.25,d+(n-.5)*.7)*smoothstep(-29.,-26.,vW.x)*smoothstep(180.,176.,vW.x);vec4 a=texture2D(tN,vW.xz*.041);gFin=texture2D(tN,vW.xz*.133).b;
          diffuseColor.rgb*=.80+.24*a.b+.10*(gFin-.5)+.12*(n-.5);float ls=texture2D(tS,vec2(vW.x*.010,vW.z*.055+.3)).r,lf=texture2D(tS,vec2(vW.x*.006,vW.z*.36)).b;diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.83,1.)*(.62+.52*ls+.22*(lf-.5)),gLoype*.9); }`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec2 g=(texture2D(tN,vW.xz*.041).rg-.5)*.95*(1.-gLoype*.9);
          #ifdef FIN
          g+=(texture2D(tN,vec2(vW.x*.96+vW.z*.28,vW.z*.96-vW.x*.28)*.133).rg-.5)*.62*(1.-gLoype*.85);
          #endif
          float r=abs(vW.z-${LOYPE.toFixed(1)});g.y+=gLoype*sin(r*21.)*.16*smoothstep(.16,.05,fwidth(r));g.y+=gLoype*(texture2D(tS,vec2(vW.x*.004,vW.z*.21)).b-.5)*.9; // sporene etter sledene
          normal=normalize(normal-(viewMatrix*vec4(g.x,0.,g.y,0.)).xyz); }`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.55,gLoype);')
        .replace('#include <lights_fragment_begin>', `float ute_=samlet(vW),lF_=lysForan*mix(1.,.20,ute_),lB_=lysBak*mix(.34,.10,ute_);\n${LYSSLOYFE.replace('lysBak : lysForan', 'lB_ : lF_')}`)
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directDiffuse*=.56;reflectedLight.indirectDiffuse*=.80;reflectedLight.directSpecular=min(reflectedLight.directSpecular,vec3(.07));') // snøen skal ligge under figurene i lysstyrke
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=diffuseColor.rgb*1.9*mix(.75,1.,demp);{float ml=maanelys(vW)*clamp(dot(inverseTransformDirection(normal,viewMatrix),MAANE)/.5,0.,1.7);totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.17,.25,.50)*ml*mix(.75,1.,demp)+vec3(.012,.024,.070)+vec3(.0,.030,.016)*fest);}')
        .replace('#include <opaque_fragment>', `
        #ifdef FIN
        { vec2 q=vW.xz*19.;float f=max(fwidth(q.x),fwidth(q.y));if(f<1.3){vec2 i=floor(q);vec3 h=h3(i);vec2 o=fract(q)-.5-(h.xy-.5)*.55;vec3 vr=normalize(cameraPosition-vW),hv=normalize(vr+normalize(vec3(-.42,.76,.50))),fa=normalize(vec3((h.x-.5)*1.5,1.,(h.z-.5)*1.5));
          float gl=smoothstep(.990,.9996,dot(hv,fa))*step(.45,h.y)*smoothstep(.26*max(1.,f*2.4),0.,length(o))*smoothstep(1.1,.35,f);float li=dot(outgoingLight,vec3(.3,.6,.1));outgoingLight+=vec3(.9,.95,1.)*gl*smoothstep(.06,.30,li)*5.*li*4.; } }
        #endif
        #include <opaque_fragment>`); };
    m.customProgramCacheKey = () => 'sno'; const b = new T.Mesh(g, m); b.receiveShadow = true; b.renderOrder = 2; V.bakke = legg(b, 2); }

  // --- Isen: mørk og blank, med sprekker i dybden, bobler, rim ved kanten, skøytespor og en gullstjerne innfelt i midten ---
  const isMat = speil => {
    const m = new T.MeshStandardMaterial({ color: '#0c2238', roughness: .16, metalness: 0, envMapIntensity: speil ? .12 : .9 }), u = { tI: U(tIs), tS: U(tStoy), tid: V.tid, fest: V.natt, show, demp, midt, lysForan, lysBak }; m.defines = { ...m.defines, ...(speil ? { SPEIL: 1 } : {}) };
    if (speil) Object.assign(u, speil);
    m.onBeforeCompile = s => { Object.assign(s.uniforms, u);
      s.vertexShader = (speil ? 'uniform mat4 tekM;varying vec4 vU;' : '') + 'varying vec3 vW;\n' + s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;${speil ? 'vU=tekM*vec4(transformed,1.);' : ''}`);
      s.fragmentShader = 'varying vec3 vW;uniform sampler2D tI,tS;uniform float tid,show;' + NATT + (speil ? 'uniform sampler2D tDiff,tDyp;uniform mat4 invP;uniform vec2 pkt;varying vec4 vU;' : '') + `float rim_,gull_,spor_,glans_;
        float stjerne(vec2 p,float r,float k){const float an=.6283185;float a=atan(p.x,-p.y);float b=mod(a,2.*an)-an;vec2 q=length(p)*vec2(cos(b),abs(sin(b)));vec2 A=vec2(r,0.),B=k*vec2(cos(an),sin(an)),e=B-A,g=q-A;return (e.x*g.y-e.y*g.x)/length(e);}
        ${speil ? `vec3 speilet(vec2 uv,float D,float ru){
          float t=0.;for(int i=0;i<4;i++){vec2 o=vec2(float(i%2)*2.-1.,float(i/2)*2.-1.)*.004;o.x*=pkt.x/pkt.y;float z=texture2D(tDyp,uv+o).r;vec4 q=invP*vec4((uv+o)*2.-1.,z*2.-1.,1.);t+=z>.9998||q.w<=0.?60.:clamp(length(q.xyz/q.w)-D,0.,60.);}t*=.25;float r=(.0010+.017*t/(t+D*.6))*ru,a=.7,lod=max(0.,log2(r/pkt.y*.72));
          vec3 c=vec3(0.);float w=0.;for(int i=0;i<14;i++){float k=(float(i)+.5)/14.,b=a+float(i)*2.399963;vec2 o=vec2(cos(b)*.62*pkt.x/pkt.y,sin(b)*1.35)*sqrt(k)*r;vec3 s=min(textureLod(tDiff,uv+o,lod).rgb,vec3(5.));float v=1.+min(3.,dot(s,vec3(.3,.6,.1)))*.6;c+=s*v;w+=v;}return c/w;}` : ''}
        ` + s.fragmentShader
        .replace('#include <color_fragment>', `#include <color_fragment>
        { vec2 p=vW.xz,u=p/28.+.5;vec3 vr=normalize(cameraPosition-vW);vec2 par=vr.xz/max(vr.y,.10)*.76;float r=length(p),n=texture2D(tS,p*.055).r,n2=texture2D(tS,p*.19+.4).r;
          float sp=0.,sk=0.;for(int i=0;i<5;i++){float k=float(i)/4.;float c=texture2D(tI,u-par*k*.34/28.).r;sp=max(sp,smoothstep(.80+.06*k,.97,c)*(1.-.72*k));sk=max(sk,c*c*(1.-.7*k));}
          float b=texture2D(tI,u-par*.42/28.).b,b2=texture2D(tI,(u-par*.9/28.)*1.31+.17).b;vec3 l=texture2D(tI,u).rgb;spor_=smoothstep(.62,.98,l.g)*.75;
          rim_=smoothstep(9.4,13.6,r+(n-.5)*4.2+(n2-.5)*1.4);rim_=rim_*rim_;float pudder=smoothstep(.62,.90,n)*.10*(.4+.6*n2);
          vec3 c=diffuseColor.rgb*(.62+.75*n);c+=vec3(.006,.030,.044)*smoothstep(.2,.9,texture2D(tS,(p-par*1.2)*.021+.3).r);c+=vec3(.09,.15,.22)*(sp*.80+sk*.07);c+=vec3(.08,.13,.18)*(smoothstep(.46,.62,b)*.22+smoothstep(.12,.42,b)*.08+smoothstep(.5,.62,b2)*.12);
          c=mix(c,vec3(.30,.40,.56),clamp(spor_*.30+pudder,0.,1.));c=mix(c,vec3(.36,.46,.66),rim_*.72);
          vec2 q=p;float s=stjerne(q,2.45,1.02),fw=fwidth(q.y)*1.2+.004,inn=smoothstep(-fw,fw,s),bord=inn*(1.-smoothstep(.09-fw,.09+fw,s)),ring=1.-smoothstep(.045,.045+fw,abs(length(q)-3.05)),ring2=1.-smoothstep(.02,.02+fw,abs(length(q)-3.24));
          float an=atan(q.x,-q.y),fk=floor(an/.6283185),fa=(fk+.5+(mod(fk,2.)*2.-1.)*1.7)*.6283185;vec3 R=reflect(-vr,normalize(vec3(sin(fa)*.17+(n2-.5)*.10,1.,-cos(fa)*.17+(n-.5)*.10))); // hver fasett i stjernen speiler sitt eget sted i salen
          glans_=smoothstep(.15,.95,.5+.5*sin(R.x*4.2+R.z*3.1+1.3));glans_=mix(glans_,.75,clamp(bord+max(ring,ring2),0.,1.));gull_=clamp(max(max(inn*.94,ring),ring2),0.,1.)*(1.-spor_*.35);c=mix(c,mix(vec3(.30,.125,.010),vec3(.86,.50,.085),glans_),gull_);diffuseColor.rgb=c; }`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,.34,gull_),.75,max(rim_*.9,spor_*.5));')
        .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor=gull_*.62;')
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec2 u=vW.xz/28.+.5,e=vec2(1.6/1024.,0.);vec3 a=texture2D(tI,u).rgb;float g0=a.g+a.r*.5;vec2 g=vec2(texture2D(tI,u+e).g+texture2D(tI,u+e).r*.5-g0,texture2D(tI,u+e.yx).g+texture2D(tI,u+e.yx).r*.5-g0)+(texture2D(tS,vW.xz*.09).rg-.5)*.20;normal=normalize(normal-(viewMatrix*vec4(g.x,0.,g.y,0.)).xyz*.55); }`)
        .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directSpecular=min(reflectedLight.directSpecular*.5,vec3(.055,.070,.100)+vec3(.62,.40,.12)*gull_);')
        .replace('#include <opaque_fragment>', `
        { vec3 vr=normalize(cameraPosition-vW);float D=length(cameraPosition-vW),fr=.13+.80*pow(1.-clamp(vr.y,0.,1.),2.6);fr*=1.-.72*rim_-.30*spor_;fr=mix(fr,.24,gull_);vec3 sp;
          vec2 bg=(texture2D(tS,vW.xz*.031+.1).rg-.5);
          #ifdef SPEIL
          sp=speilet(vU.xy/vU.w+bg*.005,D,1.+2.2*rim_+spor_);
          #else
          vec3 R=reflect(-vr,normalize(vec3(bg.x*.06,1.,bg.y*.06)));sp=natthimmel(vec3(R.x,R.y*.8,R.z))*1.3;vec2 tr=vec2(R.x/max(.05,-R.z)*(27.+vW.z)+vW.x,R.y/max(.05,-R.z)*(27.+vW.z));float tre=smoothstep(6.8,1.5,abs(tr.x)+tr.y*.36)*step(R.z,0.);
          sp=mix(sp,vec3(.030,.060,.045)+vec3(.34,.20,.07)*pow(texture2D(tS,tr*.045).g,3.)*3.2,tre*.85);sp+=vec3(.55,.30,.09)*exp(-R.y*11.)*(.35+.65*texture2D(tS,vec2(atan(R.x,-R.z)*1.3,.3)).r)+vec3(.02,.16,.09)*(.3+fest)*smoothstep(.1,.3,R.y)*smoothstep(.75,.3,R.y)*texture2D(tS,vec2(R.x*.5,.7)).r;
          #endif
          outgoingLight=outgoingLight*(1.-fr*.55)+sp*fr*mix(vec3(1.),vec3(1.5,1.05,.45),gull_*.8)+vec3(1.,.60,.15)*gull_*glans_*glans_*.30*mix(.35,1.,demp); }
        #include <opaque_fragment>`); };
    m.customProgramCacheKey = () => 'is' + !!speil; return m;
  };
  const isGeo = new T.RingGeometry(0, 13.5, 128, 6); // speilet tegnes først, så koster den enkle isen under ingenting når speilet er på
  { const e = enkel(isGeo, isMat()); e.rotation.x = -Math.PI / 2; e.position.y = .006; e.receiveShadow = true; e.renderOrder = 1; V.is = legg(e, 2);
    const sp = V.speil = new Reflector(new T.CircleGeometry(13.5, 128), { textureWidth: 960, textureHeight: 540, clipBias: .003, multisample: 0 }), rt = sp.getRenderTarget(), gml = sp.material; rt.texture.generateMipmaps = true; rt.texture.minFilter = T.LinearMipmapLinearFilter; rt.depthTexture = new T.DepthTexture(960, 540, T.UnsignedIntType); rt.depthTexture.minFilter = rt.depthTexture.magFilter = T.NearestFilter;
    const invP = U(new T.Matrix4()), pkt = U(new T.Vector2()); sp.material = isMat({ tDiff: U(rt.texture), tDyp: U(rt.depthTexture), tekM: gml.uniforms.textureMatrix, invP, pkt }); gml.dispose(); sp.receiveShadow = true;
    sp.camera.layers.enable(3); const for_ = sp.onBeforeRender; sp.onBeforeRender = function (r, s, k) { for_.call(this, r, s, k); invP.value.copy(sp.camera.projectionMatrix).invert(); pkt.value.set(1 / rt.width, 1 / rt.height); }; sp.rotation.x = -Math.PI / 2; sp.position.y = .022; sp.renderOrder = 0; legg(sp); }

  // Et enkelt bakteppe som bare speilet ser: snøen bak sargen, skogkanten og fjellet
  { const R = [14.1, 16, 18.5, 22, 27, 34, 44, 58, 76, 96, 130], P = [], K = [], I = [], n = 60; R.forEach((r, j) => { for (let i = 0; i <= n; i++) { const a = (i / n - .5) * 3.7, [x, , z] = pol(a, r), skog = j > 7 ? [5 + 2.4 * Math.sin(i * 2.7) + 1.6 * Math.sin(i * 1.3), 14 + 3 * Math.sin(i * .9), 27 + 5 * Math.sin(i * .37 + 1) - 9 * Math.exp(-((a / .2) ** 2))][j - 8] : 0; P.push(x, hoyde(x, z) * (j > 7 ? .6 : 1) + skog, z); K.push(j < 7 ? 0 : j === 7 ? .35 : j === 8 ? 1 : j === 9 ? 1.6 : 2); if (i < n && j < R.length - 1) { const b = j * (n + 1) + i; I.push(b, b + 1, b + n + 1, b + 1, b + n + 2, b + n + 1); } } });
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('k', new T.Float32BufferAttribute(K, 1)); g.setIndex(I);
    V.bakteppe = legg(new T.Mesh(g, new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { tKart: U(kart), demp, fest: V.natt }, vertexShader: 'attribute float k;varying float vK;varying vec3 w;void main(){vK=k;w=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}', fragmentShader: ut(NATT + KART + 'varying float vK;varying vec3 w;void main(){vec3 s=vec3(.26,.37,.62)*(lyskart(w)*2.+vec3(.10,.15,.34)*(.4+.6*demp)),t=vec3(.010,.022,.040),f=mix(vec3(.030,.048,.13),natthimmel(normalize(w-cameraPosition)),smoothstep(1.7,2.,vK));gl_FragColor=vec4(vK<1.?mix(s,t,smoothstep(.1,1.,vK)):mix(t,f,smoothstep(1.,1.5,vK)),1.);}') })), 3); }

  // --- Det faste rundt scenen, det store treet, bålet og målporten ---
  legg(modell('ramme'));
  const foot = hoyde(0, -27) - .2, tre = new T.Group(); tre.position.set(0, foot, -27);
  V.stjerne = new T.Mesh(deler.stjerne, new T.MeshStandardMaterial({ vertexColors: true, color: '#ffffff', roughness: .28, metalness: .55, emissive: '#ff9d2e', emissiveIntensity: .75 })); V.stjerne.position.y = 18.1; V.stjerne.scale.setScalar(1.35); tre.add(modell('storetre'), V.stjerne); legg(tre);
  legg(modell('bal', { x: BAL.x, z: BAL.z }), 2); legg(modell('malport', { x: MAL, z: LOYPE }), 2);

  // --- Flokker: trær, hytter og stolper er instansierte, og bare de som kan være i bildet blir tegnet ---
  const O = new T.Object3D(), flokker = []; let kameraet = null, nivaa = 0;
  function flokk(ting, varianter, velg, o = {}) { // ting: [{ M, x, z, y, R, farge }], varianter: navn på modeller, velg(ting, avstand) gir nummeret eller -1
    const I = varianter.map(n => { const m = new T.InstancedMesh(deler[n] || n, o.mat || matL, ting.length); m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.setColorAt(0, F('#fff')); m.instanceColor.setUsage(T.DynamicDrawUsage); m.count = 0; m.frustumCulled = false; m.receiveShadow = true; m.castShadow = !!o.skygge?.(n); return legg(m, o.lag?.(n) ?? 0); });
    flokker.push({ ting, velg, I, A: I.map(() => 0) }); return I;
  }
  const MV = new T.Matrix4(), sist = new T.Matrix4();
  function velgSynlige(cam) {
    cam.updateMatrixWorld(); MV.copy(cam.matrixWorld).invert(); const a = MV.elements, b = sist.elements; if (Math.abs(a[12] - b[12]) + Math.abs(a[13] - b[13]) + Math.abs(a[14] - b[14]) < .4 && Math.abs(a[0] - b[0]) + Math.abs(a[2] - b[2]) + Math.abs(a[6] - b[6]) < .012 && sist.fov === cam.fov && sist.niva === nivaa) return;
    sist.copy(MV); sist.fov = cam.fov; sist.niva = nivaa; const tx = Math.tan(cam.fov * Math.PI / 360) * cam.aspect; V.publikum.count = Math.hypot(cam.matrixWorld.elements[12], cam.matrixWorld.elements[14]) > 62 ? 0 : publikum.length; // for små til å synes fra løypa og bålet
    for (const { ting, velg, I } of flokker) {
      const n = I.map(() => 0);
      for (const q of ting) { const vx = a[0] * q.x + a[4] * q.y + a[8] * q.z + a[12], vz = -(a[2] * q.x + a[6] * q.y + a[10] * q.z + a[14]); if (vz < -q.R - 5 || Math.abs(vx) > Math.max(0, vz) * tx * 1.05 + q.R * 1.25 + 5) continue; const k = velg(q, Math.hypot(vx, vz)); if (k < 0) continue; I[k].setMatrixAt(n[k], q.M); I[k].setColorAt(n[k]++, q.farge); }
      I.forEach((m, i) => { m.count = n[i]; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; });
    }
  }
  scene.onBeforeRender = (r, s, cam) => { if (cam === (kameraet ||= scene.children.find(o => o.isCamera))) velgSynlige(cam); };
  const plasser = (x, y, z, r, k, h = k) => { O.position.set(x, y, z); O.rotation.set(0, r, 0); O.scale.set(k, h, k); O.updateMatrix(); return O.matrix.clone(); }, hvit = F('#ffffff');

  // Graner: tre slag på nært hold, to lettere lenger unna og én lett bakerst. Fargen varierer, og de mørkner bakover.
  const gran = o => { const { p, g, i } = granform(o), b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(p, 3)); b.setAttribute('aG', new T.Float32BufferAttribute(g, 4)); b.setIndex(i); b.computeVertexNormals(); b.userData = o; return b; };
  const SLAG = [{ hoy: 5, bred: 1.9, lag: 7, gren: 10, fro: 3 }, { hoy: 6.4, bred: 1.55, lag: 9, gren: 9, fro: 8 }, { hoy: 3.8, bred: 1.75, lag: 5, gren: 10, fro: 14 }];
  const granene = [...SLAG.map(gran), gran({ ...SLAG[0], lag: 6, gren: 9, kol: 2, ring: 3 }), gran({ ...SLAG[1], lag: 7, gren: 8, kol: 2, ring: 3 }), gran({ hoy: 5, bred: 1.85, lag: 5, gren: 6, kol: 2, ring: 2, stamme: 4 })];
  const traer = [...steder, ...bakskog].map(([x, z, k, r], i) => {
    const a = rnd(), slag = a < .46 ? 0 : a < .80 ? 1 : 2, h = k * (.88 + rnd() * .3) * (slag === 2 ? 1.12 : 1), m = 1 - .30 * T.MathUtils.smoothstep(naer(x, z), 30, 110), g = .80 + rnd() * .30; return { x, y: hoyde(x, z) + 2.5 * k, z, R: 3 * k, i, slag, k, h, r, M: plasser(x, hoyde(x, z) - .12, z, r, k * (slag === 1 ? 1.04 : 1), h), farge: new T.Color(g * m * (.88 + rnd() * .18), g * m, g * m * (.90 + rnd() * .22)) };
  });
  V.traer = flokk(traer, granene, (q, d) => nivaa && q.i % (nivaa + 1) === 1 && naer(q.x, q.z) > 21 ? -1 : d < [31, 22, 0][nivaa] ? q.slag : d < [74, 56, 42][nivaa] ? (q.slag === 1 ? 4 : 3) : 5, { mat: landsbystoff({ tre: true }), skygge: n => n.userData.kol === undefined, lag: n => n.userData.kol ? 2 : 0 });

  // Hytter med røyk fra pipa
  V.piper = []; const husene = hytter.map(([x, z, r], i) => { const M = plasser(x, hoyde(x, z) - .1, z, r, 1); V.piper.push(V3(1.15, 5.35, -.7).applyMatrix4(M)); return { x, y: hoyde(x, z) + 2.4, z, R: 4.6, M, i, farge: hvit }; });
  flokk(husene, ['hytte0', 'hytte1', 'hytte2'], q => q.i % 3, { skygge: () => true });

  // Løypa: stolper og vimpler
  const stolper = [], paerer = [], lp = (p, farge, str, fase, gruppe = 0) => paerer.push([p, farge, str, fase, gruppe]);
  for (let x = -24, i = 0; x < 176; x += 4, i++) { stolper.push({ x, y: 1, z: LOYPE - 8.05, R: 1.5, k: 0, M: plasser(x, .18, LOYPE - 8.05, i, 1), farge: hvit }, { x, y: 1, z: LOYPE + 8.05, R: 1.5, k: 1, M: plasser(x, .16, LOYPE + 8.05, i * 2, 1), farge: hvit }); if (x < 172) stolper.push({ x: x + 2, y: 1, z: LOYPE - 8.05, R: 3, k: 2, M: plasser(x, .18, LOYPE - 8.05, 0, 1), farge: hvit }); lp([x, 1.42, LOYPE - 8.05], 0, .085, i * .9, 1); }
  flokk(stolper, ['stolpe0', 'stolpe1', 'vimpel'], q => q.k, { skygge: () => true, lag: () => 2 });

  // Publikum av filt, som duver litt og hopper når V.jubel er over 0
  { const n = publikum.length, g = deler.publ.clone(), luer = ['#b3202e', '#23638c', '#1f7350', '#cf8f22', '#74408c', '#d8c8ae'], kapper = ['#4d5377', '#6a4a36', '#3b5f58', '#73323c', '#5a6170'], A = [[], [], []]; const m = new T.InstancedMesh(g, landsbystoff({ nisser: true, gjenskinn: .7 }), n);
    publikum.forEach(([x, y, z, r, k, f], i) => { m.setMatrixAt(i, plasser(x, y, z, r, k * .98)); F(luer[f]).toArray(A[0], i * 3); F(kapper[(f * 2 + i) % 5]).toArray(A[1], i * 3); A[2][i] = i * 2.4; });
    g.setAttribute('aLue', new T.InstancedBufferAttribute(new Float32Array(A[0]), 3)); g.setAttribute('aKappe', new T.InstancedBufferAttribute(new Float32Array(A[1]), 3)); g.setAttribute('aFase', new T.InstancedBufferAttribute(new Float32Array(A[2]), 1)); m.receiveShadow = true; V.publikum = legg(m); }

  // --- Lyslenker og pærer. Gruppe 0 blinker rolig, 1 er showlys som løper når V.show går mot 1, og 2 er bølger i det store treet ---
  { const P = [], I = [], n = 4, v = V3(0, 0, 0), w = V3(0, 0, 0); // ledningene
    for (const l of lenker) { const N = 26, b0 = P.length / 3; for (let i = 0; i <= N; i++) { v.set(...punkt(l, i / N)); w.set(...punkt(l, Math.min(1, i / N + .01))).sub(v); const s = V3(-w.z, 0, w.x).normalize(); for (let k = 0; k < n; k++) { const a = k / n * 6.283; P.push(v.x + s.x * Math.cos(a) * .022, v.y + Math.sin(a) * .022, v.z + s.z * Math.cos(a) * .022); if (i < N) { const a0 = b0 + i * n + k, a1 = b0 + i * n + (k + 1) % n; I.push(a0, a0 + n, a1, a1, a0 + n, a1 + n); } } }
      const [a, b, , m] = l, hoved = b[1] > 9; for (let i = 0; i < m; i++) { const p = punkt(l, (i + .5) / m); p[1] -= .13; lp(p, i % 4 === 3 ? 1 : 0, hoved ? .135 : .11, i * .8, hoved ? 0 : 1); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); legg(enkel(g, new T.MeshStandardMaterial({ color: '#10241d', roughness: .8 }))); }
  for (let i = 0; i < 84; i++) lp(pol(i / 84 * 6.2832, 13.71, .33), 0, .085, i, 1); // rundt sargen
  for (const s of [-1, 1]) { // langs tribunene og over buene bak dem
    for (let i = 0; i < 24; i++) { const u = (i + .5) / 24; lp(pol(s * (TRIB.v0 + (TRIB.v1 - TRIB.v0) * u), 15.0, .19 - .15 * Math.abs(Math.sin(u * Math.PI * 5)) + .05), i % 3 ? 0 : 2, .062, i, 1); }
    for (let b = 0; b < 2; b++) for (let i = 0; i <= 15; i++) { const u = i / 15 * Math.PI; lp(pol(s * (BUER.v[b] + (BUER.v[b + 1] - BUER.v[b]) * (.5 - .5 * Math.cos(u))), BUER.r - .13, BUER.hoyde + BUER.opp * Math.sin(u) + .02), 0, .085, i + b * 16, 1); }
    for (const [x, z, h] of MAST) for (let i = 0; i < 22; i++) { const u = i / 22, a = u * 22; lp([s * x + Math.cos(a) * .2, .55 + (h - .8) * u, z + Math.sin(a) * .2], 0, .055, i, 1); } }
  { const fv = [0, 0, 1, 2, 0, 1, 3, 0, 4, 1]; for (let i = 0; i < 330; i++) { const u = (i + .5) / 330, y = 1.7 + 15.3 * (1 - Math.sqrt(1 - u * .985)), a = i * 2.39996, r = TRE.r(y) * (.97 + .05 * Math.sin(i * 7)); lp([Math.cos(a) * r, foot + y - .18, -27 + Math.sin(a) * r], fv[i % 10], i % 7 ? .12 : .17, y * 1.1 + (i % 3) * .5, 2); } }
  husene.forEach(({ M, i }) => { for (let k = 0; k <= 14; k++) { const u = -2.66 + k * 5.32 / 14; lp(V3(u, 4.18 - .784 * Math.abs(u), 2.36).applyMatrix4(M).toArray(), [0, 0, 1, 2, 0, 1, 4][(k + i) % 7], .085, k * 1.3 + i, 0); } });
  lystraer.forEach((nr, n) => { const q = traer[nr], { hoy, bred } = SLAG[q.slag]; for (let i = 0; i < 26; i++) { const u = (i + .5) / 26, a = i * 1.08 + q.r, r = bred * q.k * (1 - .86 * u ** .9) * .93 + .06, y = hoy * q.h * (.08 + .74 * u ** 1.06); lp([q.x + Math.cos(a) * r, hoyde(q.x, q.z) + y, q.z + Math.sin(a) * r], n % 3 ? 0 : 1, .075 * Math.max(1, q.k * .8), i * .7 + n, 0); } }); // graner med lyslenke
  for (const s of [-1, 1]) for (let i = 0; i < 15; i++) lp([MAL + s * .24, 5.86, LOYPE - 7.2 + i * 1.03], 0, .11, i, 1);
  { const g = new T.IcosahedronGeometry(1, 0), n = paerer.length, m = new T.InstancedMesh(g, null, n), c = new Float32Array(n * 3), f = new Float32Array(n * 2), pal = [F('#ffc877'), F('#ff9a35'), F('#ff2c22'), F('#2fe07c'), F('#3f86ff')]; g.setAttribute('normal', g.attributes.position.clone());
    paerer.forEach(([p, k, s, fase, gr], i) => { m.setMatrixAt(i, O.matrix.makeScale(s, s * 1.15, s).setPosition(...p)); pal[k].toArray(c, i * 3); f[i * 2] = fase; f[i * 2 + 1] = gr; }); g.setAttribute('aF', new T.InstancedBufferAttribute(c, 3)); g.setAttribute('aG', new T.InstancedBufferAttribute(f, 2));
    m.material = new T.ShaderMaterial({ uniforms: { t: V.tid, skala: V.skala, fest: V.natt, show, demp }, vertexShader: `attribute vec3 aF;attribute vec2 aG;uniform float t,skala,fest,show,demp;varying vec3 c,n,v;void main(){float r=length(instanceMatrix[0].xyz);vec4 o=modelViewMatrix*vec4(instanceMatrix[3].xyz,1.);float px=r*skala*projectionMatrix[1][1]*.5/max(.1,-o.z),k=max(1.,1.15/px);vec4 m=modelViewMatrix*instanceMatrix*vec4(position*k,1.);
        float ro=.72+.28*sin(t*1.25+aG.x*1.7),bo=.38+.62*pow(.5+.5*sin(t*1.05-aG.x),2.),lo=.28+1.25*pow(.5+.5*sin(t*(5.5+show*2.)-aG.x*1.0472),3.);float b=aG.y<.5?ro:aG.y<1.5?mix(ro,lo,show):mix(bo,1.05,fest*.3);
        c=aF*(.55+2.9*b)/(k*k*.7+.3)*mix(.6,1.,demp)*(1.-.3*fest);n=normalize(normalMatrix*normal);v=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`,
      fragmentShader: ut('varying vec3 c,n,v;void main(){float f=clamp(dot(normalize(n),v),0.,1.);gl_FragColor=vec4(c*(.45+.75*f*f)+vec3(1.,.8,.5)*dot(c,vec3(.3,.5,.2))*.35*f*f*f*f,1.);}') });
    m.frustumCulled = false; V.paerer = legg(m); V.antallPaerer = n;
    // Uten filmkamera (svakeste nivå) finnes ingen glød, så da får de største pærene en myk halo
    const hp = new Float32Array(n * 3), hg = new T.BufferGeometry(); paerer.forEach(([p], i) => hp.set(p, i * 3)); hg.setAttribute('position', new T.BufferAttribute(hp, 3)); hg.setAttribute('aF', new T.BufferAttribute(c, 3)); hg.setAttribute('s', new T.BufferAttribute(new Float32Array(paerer.map(p => p[2])), 1));
    const h = new T.Points(hg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: V.tid, skala: V.skala, demp }, vertexShader: 'attribute vec3 aF;attribute float s;uniform float skala;varying vec3 c;void main(){c=aF;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(s*11.*skala/-m.z,3.,skala*.06);}', fragmentShader: ut('varying vec3 c;uniform float demp;void main(){float d=length(gl_PointCoord-.5)*2.;d=max(0.,1.-d);gl_FragColor=vec4(c*d*d*.5*demp,1.);}') }));
    h.frustumCulled = false; h.visible = false; h.userData.gjemt = true; V.halo = legg(h, 2); }

  // --- Flammer: bålet, faklene og de små lysene i islyktene. Myke tunger som vrir seg i støyen ---
  { const L = [[0, .2, 0, 1.75, 2.9, 1], [-.34, .15, .22, 1.2, 2.0, .9], [.38, .15, .18, 1.25, 2.2, .9], [.06, .12, .42, 1.0, 1.45, 1.1], [-.1, .2, -.35, 1.4, 2.4, .7]].map(([x, y, z, ...r]) => [BAL.x + x, y, BAL.z + z, ...r]);
    for (const [v, r, h] of FAKLER) L.push([...pol(v, r, h - .12), .34, .80, 1]); for (const [v, r, h] of ISLYKTER) L.push([...pol(v, r, h - .26), .10, .24, 1.3]);
    const g = new T.PlaneGeometry(2, 1, 1, 4).translate(0, .5, 0); g.setAttribute('aP', new T.InstancedBufferAttribute(new Float32Array(L.flatMap(l => l.slice(0, 3))), 3)); g.setAttribute('aS', new T.InstancedBufferAttribute(new Float32Array(L.flatMap((l, i) => [l[3], l[4], l[5], i * 3.7])), 4));
    const m = new T.InstancedMesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, uniforms: { t: V.tid, tS: U(tStoy) },
      vertexShader: 'attribute vec3 aP;attribute vec4 aS;uniform float t;varying vec2 u;varying vec2 f;void main(){u=vec2(position.x,position.y);f=aS.zw;vec3 h=vec3(viewMatrix[0][0],0.,viewMatrix[2][0]);float l=1.+.10*sin(t*9.+aS.w)+.06*sin(t*15.7+aS.w*2.);vec3 p=aP+normalize(h)*position.x*aS.x+vec3(sin(t*2.3+aS.w)*.10*aS.x*position.y,position.y*aS.y*l,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
      fragmentShader: ut('varying vec2 u,f;uniform float t;uniform sampler2D tS;void main(){vec2 p=u;float n=texture2D(tS,vec2(p.x*.10+f.y*.37,p.y*.16-t*.42+f.y)).r,m=texture2D(tS,vec2(p.x*.26+f.y*.7,p.y*.34-t*.80)).r;p.x+=((n-.5)*1.5+(m-.5)*.6)*p.y;float b=mix(.70,.05,pow(p.y,.8))*smoothstep(-.05,.16,p.y),d=1.-smoothstep(b*.25,b,abs(p.x));d*=smoothstep(1.,.45,p.y+(m-.5)*.7);float k=d*d;vec3 c=mix(vec3(.95,.12,.012),vec3(1.,.42,.06),smoothstep(.1,.6,k));c=mix(c,vec3(1.15,.74,.26),smoothstep(.5,1.,k)*(1.-p.y*.8));gl_FragColor=vec4(c*d*f.x*1.05,1.);}') }), L.length);
    m.frustumCulled = false; m.renderOrder = 9; V.flammer = [legg(m)]; }

  // --- Snøfall som følger kameraet. Fnuggene nærmest er store og myke, som foran en makrolinse ---
  { const N = 2600, sp = new Float32Array(N * 3); for (let i = 0; i < N * 3; i++) sp[i] = rnd(); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(sp, 3));
    V.sno = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: V.tid, k: V.kam, skala: V.skala, demp },
      vertexShader: 'uniform float t,skala;uniform vec3 k;varying float a,m_;void main(){vec3 B=vec3(48.,24.,48.);vec3 p=position*B;p.y-=t*(.75+position.x*.95);p.x+=sin(t*.5+position.z*30.)*1.1+t*.35;p.z+=sin(t*.37+position.x*40.)*.7;p=mod(p-k+B*.5,B)-B*.5+k;vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float d=-m.z,s=.035+.075*position.z*position.z;m_=smoothstep(9.,3.,d);gl_PointSize=clamp(s*(1.+m_*1.6)*skala/d*1.6,1.2,skala*.016);a=smoothstep(1.6,4.,d)*mix(.85,.30,m_)*smoothstep(26.,16.,d);}',
      fragmentShader: ut('uniform float demp;varying float a,m_;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(.80,.86,1.)*mix(.45,.92,demp),smoothstep(1.,mix(.15,.55,m_),d)*a);}') }));
    V.sno.frustumCulled = false; V.sno.renderOrder = 10; legg(V.sno, 2); }

  // --- Kvalitet: 0 best, 1 middels, 2 svakest. Bare ting nivået selv har skjult, blir vist igjen ---
  const vis = (o, paa) => { if (paa) { if (o.userData.gjemt) { o.visible = true; o.userData.gjemt = false; } } else if (o.visible) { o.visible = false; o.userData.gjemt = true; } };
  V.niva = n => { nivaa = n; vis(V.publikum, n < 2); vis(V.fjernt, n < 1); myk.value = n < 1 ? 1 : 0; vis(V.halo, n === 2); V.nordlys.geometry.setDrawRange(0, n === 2 ? 260 * 6 : Infinity); const b = V.bakkeMat; if (!!b.defines.FIN !== n < 1) { if (n < 1) b.defines.FIN = 1; else delete b.defines.FIN; b.needsUpdate = true; } };

  // Uskarpheten har et tak: det som er lengst borte får dybden sin flyttet nærmere til slutt, så himmel og fjell er myke, men til å kjenne igjen
  { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); const m = V.fjernt = new T.Mesh(g, new T.ShaderMaterial({ colorWrite: false, transparent: true, uniforms: { bort: U(48) }, vertexShader: 'uniform float bort;void main(){vec4 c=projectionMatrix*vec4(0.,0.,-bort,1.);gl_Position=vec4(position.xy,c.z/c.w,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(0.);}' })); m.frustumCulled = false; m.renderOrder = 1e6; legg(m, 2); }

  let hl = null, dl = null;
  V.steg = (t, dt) => {
    V.tid.value = t; V.stjerne.rotation.y = Math.sin(t * .4) * .5; const u = Math.min(1, dt * 5); show.value += (V.show.value - show.value) * u; jubel.value += (V.jubel.value - jubel.value) * u;
    hl ||= scene.children.find(o => o.isHemisphereLight); dl ||= scene.children.find(o => o.isDirectionalLight); // stemningen i scene.js styrer lysene, og det som lyser selv her følger etter
    if (hl) demp.value += (Math.min(1.05, .12 + .88 * hl.intensity / .34) - demp.value) * Math.min(1, dt * 4 + (t < .1 ? 1 : 0));
    if (dl?.target && kameraet) { const d = kameraet.position.distanceTo(dl.target.position); V.fjernt.material.uniforms.bort.value = Math.max(44, Math.min(d * 2.1, d + 50)); }
    if (dl?.target) { const p = dl.target.position, m = midt.value, vb = Math.abs(p.x - BAL.x) < 20; m.x += (p.x - m.x) * u; m.y += (p.z - 2 - m.y) * u; m.z = vb ? 7 : 14; m.w = vb ? 30 : Math.abs(p.z - LOYPE) < 25 ? 52 : 42; if (Math.hypot(p.x - m.x, p.z - 2 - m.y) > 25) { m.x = p.x; m.y = p.z - 2; } }
  };
  return V;
}
