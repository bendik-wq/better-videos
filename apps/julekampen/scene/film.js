// Kameraet. Scenen tegnes i HDR, og så gjør egne pass det et ekte kamera og en fargelegger gjør:
// myk skygge i krokene (AO), uskarp for- og bakgrunn med runde lysflekker (bokeh), glød rundt lamper, og til slutt tonekurve, farger, vignett og korn.
import * as T from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const DYBDE = `uniform sampler2D tD;uniform vec2 nf;float dyp(vec2 p){float z=texture2D(tD,p).r*2.-1.;return 2.*nf.x*nf.y/(nf.y+nf.x-z*(nf.y-nf.x));}`;
const pass = (fs, uniforms, o = {}) => new T.ShaderMaterial({ uniforms, vertexShader: VS, fragmentShader: fs, depthTest: false, depthWrite: false, toneMapped: false, blending: T.NoBlending, ...o });
const U = v => ({ value: v }), GLO = 6;

export function lagFilm(r) {
  const q = new FullScreenQuad(), nf = U(new T.Vector2(.5, 900)), tD = U(null), mal = [];
  const rt = (w, h, o = {}) => { const t = new T.WebGLRenderTarget(Math.max(1, Math.round(w)), Math.max(1, Math.round(h)), { type: T.HalfFloatType, depthBuffer: false, ...o }); t.texture.generateMipmaps = false; mal.push(t); return t; };
  let A, ao, ao2, d0, d1, d2, ned = [], opp = [], W = 1, H = 1, lett = false;

  // Skygge i krokene: elleve punkter i spiral rundt hvert punkt, målt i verdensmål så den er like stor uansett avstand.
  const mAo = pass(`${DYBDE}varying vec2 u;uniform vec2 px,tan2;uniform float radius;
    vec3 pos(vec2 p){float d=dyp(p);return vec3((p*2.-1.)*tan2*d,-d);}
    void main(){vec3 P=pos(u);float d=-P.z;if(d>130.){gl_FragColor=vec4(1.,d,0.,1.);return;}
      vec3 a=pos(u+vec2(px.x,0.))-P,b=P-pos(u-vec2(px.x,0.)),c=pos(u+vec2(0.,px.y))-P,e=P-pos(u-vec2(0.,px.y));
      vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
      float R=radius/(tan2.y*2.*d),f,s=0.;{vec2 g=mod(floor(gl_FragCoord.xy),4.);f=6.2832*fract((g.x*4.+g.y+.5)*.3819660);}R=min(R,.16);
      for(int i=0;i<11;i++){float k=(float(i)+.5)/11.,w=f+float(i)*2.399963;vec3 v=pos(u+vec2(cos(w)*px.x/px.y,sin(w))*R*k)-P;float l=dot(v,v),n=dot(v,N);s+=max(0.,n-.012*d*.06-.02)/(l+.05)*max(0.,1.-l/(radius*radius*1.6));}
      gl_FragColor=vec4(clamp(1.-s*2.6*radius/11.*1.9,0.,1.),d,0.,1.);}`, { tD, nf, px: U(new T.Vector2()), tan2: U(new T.Vector2()), radius: U(1.1) });
  const mAoB = pass(`varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){vec2 m=texture2D(t,u).rg;float s=0.,w=0.;for(int y=-2;y<2;y++)for(int x=-2;x<2;x++){vec2 a=texture2D(t,u+vec2(x,y)*px).rg;float k=exp(-abs(a.g-m.g)*6./(1.+m.g*.05))+1e-4;s+=a.r*k;w+=k;}gl_FragColor=vec4(s/w,m.g,0.,1.);}`, { t: U(null), px: U(new T.Vector2()) });

  // Dybdeuskarphet: først bildet i halv størrelse med uskarpheten i alfa, så en gylden spiral der lyse punkter blir til runde flekker.
  const SK = `uniform vec4 fok;float skarp(float d){return d>fok.x+fok.y?min(1.,(d-fok.x-fok.y)/d*fok.z):-min(1.,max(0.,(fok.x-fok.y-d)/d*fok.z*.8));}`;
  const mD0 = pass(`${DYBDE}${SK}varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);float w=0.;for(int i=0;i<4;i++){vec2 o=vec2(i%2,i/2)*2.-1.;vec3 a=min(texture2D(t,u+o*px*.5).rgb,vec3(24.));if(any(isnan(a)))a=vec3(0.);c+=a;w+=1.;}gl_FragColor=vec4(c/w,skarp(dyp(u)));}`, { tD, nf, t: U(null), px: U(new T.Vector2()), fok: U(new T.Vector4(20, 6, 1, 0)) });
  const mD1 = pass(`varying vec2 u;uniform sampler2D t;uniform vec2 px;uniform float maks;
    void main(){vec4 m=texture2D(t,u);float cs=abs(m.a)*maks,tot=1.,naer=max(0.,-m.a);vec3 c=m.rgb;float r=1.15,a=6.2832*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*.35;
      for(int i=0;i<44;i++){a+=2.399963;r+=1.15/r*(maks/11.);if(r>maks)break;vec4 s=texture2D(t,u+vec2(cos(a),sin(a))*px*r);float ss=abs(s.a)*maks;if(s.a>m.a)ss=min(ss,cs*2.);float k=smoothstep(r-.8,r+.8,ss);float l=1.+min(6.,dot(s.rgb,vec3(.3,.6,.1)))*.7;c+=mix(c/tot,s.rgb,k)*mix(1.,l,k);tot+=mix(1.,l,k);if(s.a<0.)naer=max(naer,k*-s.a);}
      gl_FragColor=vec4(c/tot,max(abs(m.a),naer));}`, { t: U(null), px: U(new T.Vector2()), maks: U(11) });
  const mD2 = pass(`varying vec2 u;uniform sampler2D t;uniform vec2 px;void main(){vec4 s=texture2D(t,u)*2.;for(int i=0;i<4;i++){vec2 o=vec2(i%2,i/2)*2.-1.;s+=texture2D(t,u+o*px*.75);}gl_FragColor=s/6.;}`, { t: U(null), px: U(new T.Vector2()) });

  // Glød: lyset halveres seks ganger og legges sammen igjen. Terskelen er myk, så snø og hvite figurer ikke koker over.
  const mNed = pass(`varying vec2 u;uniform sampler2D t,tE;uniform vec2 px;uniform float terskel;vec3 h(vec2 o){vec3 c=texture2D(t,u+o*px).rgb;return any(isnan(c))||any(isinf(c))?vec3(0.):min(c,vec3(30.));}
    void main(){vec3 c=h(vec2(0.))*.25+(h(vec2(-1.,-1.))+h(vec2(1.,-1.))+h(vec2(-1.,1.))+h(vec2(1.,1.)))*.125+(h(vec2(-2.,0.))+h(vec2(2.,0.))+h(vec2(0.,-2.))+h(vec2(0.,2.)))*.0625;
      if(terskel>0.){float m=max(c.r,max(c.g,c.b)),T=terskel/texture2D(tE,vec2(.5)).r;c*=smoothstep(T,T*2.6,m)/(1.+m*.06);}gl_FragColor=vec4(c,1.);}`, { t: U(null), tE: U(null), px: U(new T.Vector2()), terskel: U(0) });
  const mOpp = pass(`varying vec2 u;uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec3 s=texture2D(t,u).rgb*4.;for(int i=0;i<4;i++){vec2 o=vec2(i%2,i/2)*2.-1.;s+=texture2D(t,u+o*px).rgb*2.;}for(int i=0;i<4;i++){float a=float(i)*1.5708;s+=texture2D(t,u+vec2(cos(a),sin(a))*px*1.2).rgb;}gl_FragColor=vec4(texture2D(b,u).rgb+s/16.*k,1.);}`, { t: U(null), b: U(null), px: U(new T.Vector2()), k: U(1) });

  // Øyet venner seg til lyset: hvor lyst bildet er, måles i et rutenett, og ett eneste bildepunkt husker det fra bilde til bilde. Lyse områder teller mest, så snø og hvite figurer aldri brenner ut.
  const mOye = pass(`uniform sampler2D t,f;uniform float k,fro;uniform vec4 maal;void main(){float s=0.,w=0.;for(int y=0;y<10;y++)for(int x=0;x<18;x++){vec2 p=(vec2(x,y)+fract(vec2(.7549,.5698)*(fro+float(y*18+x))))/vec2(18.,10.);vec3 c=texture2D(t,p).rgb;if(any(isnan(c))||any(isinf(c)))continue;float l=min(dot(c,vec3(.3,.6,.1)),2.6),v=1.-.6*length(p-.5);s+=l*l*v;w+=l*v;}
    float b=s/max(w,1e-3),e=clamp(pow(maal.x/max(b,1e-3),maal.w),maal.y,maal.z);gl_FragColor=vec4(mix(texture2D(f,vec2(.5)).r,e,k),b,0.,1.);}`, { t: U(null), f: U(null), k: U(1), fro: U(0), maal: U(new T.Vector4(.62, .55, 1.12, .85)) });
  const oye = [0, 1].map(() => { const t = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, depthBuffer: false, minFilter: T.NearestFilter, magFilter: T.NearestFilter }); t.texture.generateMipmaps = false; return t; }); let oyeTid = -1e9, oyeNr = 0;
  // Framkallingen
  const mSlutt = pass(`${DYBDE}${SK}varying vec2 u;uniform sampler2D t,tA,tF,tG,tE;uniform vec2 res;uniform float tid,eks,glod,vig,korn,metning,varme,sort,aoS;uniform vec3 toning;uniform vec4 blaff;
    vec3 aces(vec3 c){const mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=a*(c/.6);c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(b*c,0.,1.);}
    void main(){vec2 v=u-.5;float r2=dot(v*vec2(1.,res.y/res.x*1.35),v*vec2(1.,res.y/res.x*1.35));
      vec3 c=texture2D(t,u).rgb;if(any(isnan(c))||any(isinf(c)))c=vec3(0.);
      #ifdef FULL
      float d=dyp(u);float ao=texture2D(tA,u).r;{float s=0.,w=0.;for(int i=0;i<4;i++){vec2 o=(vec2(i%2,i/2)*2.-1.)/res;vec2 a=texture2D(tA,u+o).rg;float k=exp(-abs(a.g-d)*4./(1.+d*.05))+1e-3;s+=a.r*k;w+=k;}ao=.22+.78*s/w;}
      float l=dot(c,vec3(.3,.6,.1));vec3 skygge=mix(vec3(.10,.07,.20),vec3(1.),ao);c*=mix(vec3(1.),skygge,aoS*(1.-smoothstep(1.2,3.,l)));
      vec4 f=texture2D(tF,u);float m=smoothstep(.06,.34,max(abs(skarp(d)),f.a*step(.02,f.a)));c=mix(c,f.rgb,m);
      #endif
      c+=texture2D(tG,u).rgb*glod;c*=toning;c*=eks*texture2D(tE,vec2(.5)).r*(1.-vig*smoothstep(.08,.62,r2));
      c=aces(c);float g=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(g),c,metning);
      c=mix(c,c*c*(3.-2.*c),.22);c+=vec3(.012,.004,.030)*(1.-smoothstep(0.,.45,g));c*=mix(vec3(1.),vec3(1.035,1.,.94),varme*smoothstep(.25,.9,g));
      c=c*(1.+1.7*blaff.a)+blaff.rgb*blaff.a*blaff.a*.4;c*=1.-sort;c=clamp(c,0.,1.);c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
      float n=fract(sin(dot(gl_FragCoord.xy+fract(tid)*61.,vec2(12.9898,78.233)))*43758.5453)-.5;c+=n*korn*(1.25-g);gl_FragColor=vec4(c,1.);}`,
    { tD, nf, t: U(null), tA: U(null), tF: U(null), tG: U(null), tE: U(null), res: U(new T.Vector2()), fok: mD0.uniforms.fok, tid: U(0), eks: U(1.15), glod: U(.55), vig: U(.5), korn: U(.022), metning: U(1.08), varme: U(1), sort: U(0), aoS: U(1), toning: U(new T.Color(1, 1, 1)), blaff: U(new T.Vector4(1, 1, 1, 0)) }, { defines: { FULL: 1 } });

  const til = (m, mal_) => { q.material = m; r.setRenderTarget(mal_); q.render(r); };
  function rydd() { mal.splice(0).forEach(t => { t.depthTexture?.dispose(); t.dispose(); }); ned = []; opp = []; }
  function storrelse(w, h, o = {}) {
    rydd(); W = Math.round(w); H = Math.round(h); lett = !!o.lett; const p = lett ? 2 : 4;
    const D = new T.DepthTexture(W, H, T.UnsignedIntType); D.minFilter = D.magFilter = T.NearestFilter; A = rt(W, H, { depthBuffer: true, samples: p, depthTexture: D }); tD.value = D; // dybden trengs også når navneskiltene skal vite hva som står foran dem
    if (!lett) { const g = Math.min(.5, 720 / H), f = Math.min(.5, 600 / H); ao = rt(W * g, H * g); ao2 = rt(W * g, H * g); d0 = rt(W * f, H * f); d1 = rt(W * f, H * f); d2 = rt(W * f, H * f); for (const t of [ao, ao2]) t.texture.minFilter = t.texture.magFilter = T.NearestFilter; }
    let gw = W * Math.min(.5, 540 / H), gh = H * Math.min(.5, 540 / H); for (let i = 0; i < GLO; i++) { ned.push(rt(gw, gh)); if (i < GLO - 1) opp.push(rt(gw, gh)); gw = Math.max(2, gw / 2); gh = Math.max(2, gh / 2); }
    mSlutt.uniforms.res.value.set(W, H); if (!!mSlutt.defines.FULL === lett) { if (lett) delete mSlutt.defines.FULL; else mSlutt.defines.FULL = 1; mSlutt.needsUpdate = true; }
  }
  // o: { fokus, bredde, styrke, tid, eks, metning, toning, sort, blaff, vig }
  function tegn(scene, cam, o) {
    const s = mSlutt.uniforms; nf.value.set(cam.near, cam.far); s.fok.value.set(o.fokus, o.bredde, o.styrke, 0);
    r.setRenderTarget(A); r.clear(); r.render(scene, cam); const auto = r.autoClear; r.autoClear = false;
    { const dt = o.tid - oyeTid, m = mOye.uniforms, fra = oye[oyeNr], til_ = oye[oyeNr ^= 1]; oyeTid = o.tid; m.t.value = A.texture; m.f.value = fra.texture; m.k.value = dt < 0 || dt > 1 || o.klipp ? 1 : 1 - Math.exp(-dt * 2.4); m.fro.value = Math.floor(o.tid * 60) % 512; til(mOye, til_); s.tE.value = mNed.uniforms.tE.value = til_.texture; }
    if (!lett) {
      const ty = Math.tan(cam.fov * Math.PI / 360); mAo.uniforms.tan2.value.set(ty * cam.aspect, ty); mAo.uniforms.px.value.set(1 / W, 1 / H).multiplyScalar(1.5); til(mAo, ao);
      mAoB.uniforms.t.value = ao.texture; mAoB.uniforms.px.value.set(1 / ao.width, 1 / ao.height); til(mAoB, ao2);
      mD0.uniforms.t.value = A.texture; mD0.uniforms.px.value.set(1 / d0.width, 1 / d0.height); til(mD0, d0);
      mD1.uniforms.t.value = d0.texture; mD1.uniforms.px.value.set(1 / d0.width, 1 / d0.height); mD1.uniforms.maks.value = d0.height * .0215; til(mD1, d1);
      mD2.uniforms.t.value = d1.texture; mD2.uniforms.px.value.set(1 / d1.width, 1 / d1.height); til(mD2, d2);
      s.tA.value = ao2.texture; s.tF.value = d2.texture;
    }
    ned.forEach((t, i) => { const f = i ? ned[i - 1] : A; mNed.uniforms.t.value = f.texture; mNed.uniforms.px.value.set(1 / (i ? f.width : t.width * 2), 1 / (i ? f.height : t.height * 2)); mNed.uniforms.terskel.value = i ? 0 : 1.05; til(mNed, t); });
    for (let i = GLO - 2; i >= 0; i--) { const f = i === GLO - 2 ? ned[GLO - 1] : opp[i + 1]; mOpp.uniforms.t.value = f.texture; mOpp.uniforms.b.value = ned[i].texture; mOpp.uniforms.px.value.set(1 / f.width, 1 / f.height); mOpp.uniforms.k.value = .82; til(mOpp, opp[i]); }
    s.t.value = A.texture; s.tG.value = opp[0].texture; s.tid.value = o.tid % 97; s.eks.value = o.eks ?? 1.15; s.metning.value = o.metning ?? 1.08; s.toning.value.copy(o.toning); s.sort.value = o.sort || 0; s.blaff.value.copy(o.blaff); s.vig.value = o.vig ?? .5;
    r.setRenderTarget(null); til(mSlutt, null); r.autoClear = auto;
  }
  const les = () => { const b = new Uint16Array(4); r.readRenderTargetPixels(oye[oyeNr], 0, 0, 1, 1, b); return [T.DataUtils.fromHalfFloat(b[0]), T.DataUtils.fromHalfFloat(b[1])]; }; // [justering, målt lysstyrke], bare til måling
  return { storrelse, tegn, les, maal: mOye.uniforms.maal.value, rydd: () => { rydd(); oye.forEach(t => t.dispose()); mOye.dispose(); [mAo, mAoB, mD0, mD1, mD2, mNed, mOpp, mSlutt].forEach(m => m.dispose()); q.dispose(); }, dybde: { tD, nf, res: mSlutt.uniforms.res }, stoff: mSlutt };
}
