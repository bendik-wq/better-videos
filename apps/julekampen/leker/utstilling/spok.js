// Spøkelsesstoffet: blekt, gjennomsiktig og lysende i kanten. En egen flokk med dette stoffet gir de samme dyrene som spøkelser, uten at flokk.js trenger å vite om det:
//   const G = lagSpokelser(k, lagFlokk, { maks: 8 });   så G.ny, G.steg, G.fjern og G.rydd som i flokk.js
export function spokStoff(k) {
  return new k.T.ShaderMaterial({ transparent: true, depthWrite: true, vertexColors: true, fog: false, uniforms: { t: k.vannTid },
    vertexShader: `varying vec3 vN,vV,vC;uniform float t;void main(){vec4 p=vec4(position,1.);vec3 n=normal;
#ifdef USE_INSTANCING
p=instanceMatrix*p;n=mat3(instanceMatrix)*n;
#endif
vec4 w=modelMatrix*p;w.x+=.05*sin(w.y*3.2+t*3.);w.z+=.035*cos(w.y*2.6+t*2.3);vec4 mv=viewMatrix*w;vN=normalize(mat3(viewMatrix)*mat3(modelMatrix)*n);vV=normalize(-mv.xyz);
#if defined(USE_COLOR_ALPHA)||defined(USE_COLOR)
vC=color.rgb;
#else
vC=vec3(.8);
#endif
gl_Position=projectionMatrix*mv;}`,
    fragmentShader: k.ut('varying vec3 vN,vV,vC;void main(){float f=pow(1.-abs(dot(normalize(vN),normalize(vV))),1.7),l=dot(vC,vec3(.3,.55,.15));vec3 c=mix(vec3(.30,.46,.90),vec3(.78,.88,1.),.15+.85*smoothstep(0.,.5,l));c=mix(c,vC*1.2+.08,.22)+vec3(.45,.68,1.)*f*.8;float a=.62+.36*f;if(l<.017){c=vec3(.07,.07,.18);a=.92;}gl_FragColor=vec4(c,a);}') });
}
export function lagSpokelser(k, lagFlokk, o = {}) {
  const { T } = k, foreldre = new T.Group(), F = lagFlokk(Object.create(k, { mat: { value: spokStoff(k) } }), { ...o, foreldre }), ny = F.ny; (o.foreldre || k.gruppe).add(foreldre);
  F.ny = (...a) => { const d = ny(...a); d.spok = true; foreldre.traverse(q => { q.castShadow = q.receiveShadow = false; }); return d; }; return F;
}
