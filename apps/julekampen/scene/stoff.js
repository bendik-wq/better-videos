// Stoffene: ett felles materiale for alt fra Blender. Hjørnefargen avgjør hva tingen er laget av, så modellene slipper egne teksturer:
// gull er blankt metall, nesten svart er blankt glass (øyne, støvler), hvitt er snø og ull, og resten er filt og malt tre med ørsmå fibre.
// Alfakanalen forteller hvor mye punktet lyser selv: 1 er ingenting. Litt under 1 (glod 1,05 til 1,25) er lakk og glass, som julekuler.
import * as T from 'three';

// Lyst stoff i sterkt lys skal ikke bli til en hvit flekk: det spredte lyset flater ut når det nærmer seg hvitt. Blanke refleksjoner og lamper får fortsatt gnistre.
T.ShaderChunk.opaque_fragment = `#ifdef STANDARD
#ifndef GLANS
#define GLANS vec2(1.6, .4)
#endif
{ float mS = max(totalSpecular.r, max(totalSpecular.g, totalSpecular.b)); vec2 gl = GLANS; if (mS > gl.x) outgoingLight -= totalSpecular * (1. - (gl.x + (mS - gl.x) / (1. + (mS - gl.x) * gl.y)) / mS); }
{ float mD = max(totalDiffuse.r, max(totalDiffuse.g, totalDiffuse.b)); if (mD > .7) outgoingLight -= totalDiffuse * (1. - (.7 + (mD - .7) / (1. + (mD - .7) * 1.15)) / mD); }
#endif
` + T.ShaderChunk.opaque_fragment;

// Fibre: tilfeldige korte streker som går rundt kantene, gjort om til en normalretning. Rød og grønn er helning, blå er høyde.
function lagFibre(N = 256) {
  const h = new Float32Array(N * N).fill(.5); let fro = 11; const rnd = () => (fro = fro * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 5200; i++) { let x = rnd() * N, y = rnd() * N, a = rnd() * 6.283; const l = 8 + rnd() * 22, k = (rnd() - .5) * .16, v = (rnd() - .42) * .34; for (let j = 0; j < l; j++) { h[(y & N - 1) * N + (x & N - 1)] += v * Math.sin(j / l * Math.PI); x = (x + Math.cos(a) + N) % N; y = (y + Math.sin(a) + N) % N; a += k; } }
  const g = new Float32Array(N * N), at = (f, x, y) => f[(y & N - 1) * N + (x & N - 1)]; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) g[y * N + x] = (at(h, x, y) * 4 + at(h, x + 1, y) * 2 + at(h, x - 1, y) * 2 + at(h, x, y + 1) * 2 + at(h, x, y - 1) * 2) / 12;
  const d = new Uint8Array(N * N * 4), b = v => Math.max(0, Math.min(255, v * 255));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4; d[i] = b(.5 + (at(g, x - 1, y) - at(g, x + 1, y)) * .9); d[i + 1] = b(.5 + (at(g, x, y - 1) - at(g, x, y + 1)) * .9); d[i + 2] = b(at(g, x, y)); d[i + 3] = 255; }
  const t = new T.DataTexture(d, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.magFilter = T.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
}
export const fibre = { value: lagFibre() };

// kant: styrken på kantlyset. filt: hvor tydelig fibrene er. stoff: om fargen skal avgjøre hva tingen er laget av.
export function lys(m, kant = .5, { filt = 1, stoff = true, storrelse = .85 } = {}) {
  m.onBeforeCompile = s => {
    s.uniforms.tFibre = fibre;
    s.vertexShader = 'varying vec3 vOP;varying vec3 vON;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position; vON = normal;');
    s.fragmentShader = 'varying vec3 vOP;varying vec3 vON;uniform sampler2D tFibre;uniform mat3 normalMatrix;float sGull,sMork,sHvit,sLakk;\n' + s.fragmentShader
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = roughness;
      #if defined(USE_COLOR) || defined(USE_COLOR_ALPHA)
      { vec3 k = vColor.rgb; float r1 = max(k.r, 1e-3), mx = max(k.r, max(k.g, k.b)), mn = min(k.r, min(k.g, k.b));
        sGull = smoothstep(.43, .5, k.g / r1) * smoothstep(.92, .8, k.g / r1) * smoothstep(.13, .1, k.b / r1) * smoothstep(.1, .25, k.r) * ${stoff ? '1.' : '0.'};
        sMork = smoothstep(.036, .02, mx) * ${stoff ? '1.' : '0.'}; sHvit = smoothstep(.5, .72, mn); }
      #ifdef USE_COLOR_ALPHA
      sLakk = smoothstep(.995, .97, vColor.a) * smoothstep(.86, .92, vColor.a);
      #endif
      roughnessFactor = mix(mix(mix(mix(roughness + .24, .95, sHvit), .27, sGull), .07, sMork), .1, sLakk);
      #endif`)
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = max(metalnessFactor, sGull * .72);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
      { vec3 b = pow(abs(vON), vec3(4.)); b /= max(1e-4, b.x + b.y + b.z); vec3 p = vOP * ${storrelse.toFixed(2)}; vec2 a = texture2D(tFibre, p.zy).xy - .5, e = texture2D(tFibre, p.xz).xy - .5, f = texture2D(tFibre, p.xy).xy - .5;
        vec3 d = vec3(0., a.y, a.x) * b.x + vec3(e.x, 0., e.y) * b.y + vec3(f.x, f.y, 0.) * b.z; normal = normalize(normal + normalize(normalMatrix * vON + 1e-5) * 0. + normalMatrix * d * ${(filt * 1.5).toFixed(2)} * (1. - .8 * sGull) * (1. - sMork) * (1. - sLakk)); }`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      #ifdef USE_COLOR_ALPHA
      totalEmissiveRadiance += vColor.rgb * max(0., 1. - vColor.a - .085 * sLakk) * 3.6; diffuseColor.a = 1.;
      #endif
      { float f = pow(clamp(1. - dot(normal, normalize(vViewPosition)), 0., 1.), 3.); totalEmissiveRadiance += diffuseColor.rgb * mix(vec3(.75, .85, 1.25), vec3(1.), .3) * f * ${kant.toFixed(2)} * (1. - sGull) * (1. - .75 * sHvit); totalEmissiveRadiance += diffuseColor.rgb * sGull * .1; }`)
      .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\nradiance *= 1. + 1.5 * sGull;'); // litt eget lys, så gull aldri blir svart
  };
  m.customProgramCacheKey = () => ['stoff', kant, filt, stoff, storrelse].join('|');
  return m;
}
export const mat = lys(new T.MeshStandardMaterial({ vertexColors: true, roughness: .55, metalness: 0 }));

// Omgivelsene som speiler seg i gull, øyne og is: natthimmel, varme vinduer, en stor myk lampe og en ring med pærer.
export function lagOmgivelser(r) {
  const s = new T.Scene(), g = (hex, k = 1) => new T.MeshBasicMaterial({ color: new T.Color(hex).multiplyScalar(k), side: T.DoubleSide });
  s.add(new T.Mesh(new T.SphereGeometry(50, 32, 20), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 v;void main(){float y=v.y;vec3 c=mix(vec3(.16,.13,.34),vec3(.03,.045,.16),smoothstep(0.,.8,y));float h=exp(-y*y*9.);c+=mix(vec3(.16,.22,.50),vec3(.62,.40,.24),smoothstep(-.5,.6,v.z))*h;c=mix(vec3(.24,.21,.34),c,smoothstep(-.45,.0,y));gl_FragColor=vec4(c,1.);}' })));
  const flate = (b, h, p, hex, k) => { const m = new T.Mesh(new T.PlaneGeometry(b, h), g(hex, k)); m.position.set(...p); m.lookAt(0, 0, 0); s.add(m); };
  flate(20, 12, [-20, 24, 22], '#ffe2b8', 7); flate(14, 9, [24, 14, 16], '#ffc27a', 3.4); flate(26, 7, [6, 18, -30], '#8fb4ff', 5); // hovedlys, fyll og kantlys
  flate(46, 13, [-4, 5, 34], '#ffcf9a', .95); flate(16, 20, [-34, 8, 4], '#c9a4ff', 1.1); // salen foran scenen, så flatt gull har noe å speile
  for (let i = 0; i < 9; i++) flate(1.7, 2.2, [Math.sin(i * .7) * 30, 1.5 + i % 3 * 2.4, -Math.cos(i * .7) * 30], '#ffb04a', 9);
  for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, k = new T.Mesh(new T.SphereGeometry(.55, 8, 6), g(['#ffd48a', '#ff8a7a', '#9cc4ff', '#ffd48a'][i % 4], 16)); k.position.set(Math.cos(a) * 26, 9 + Math.sin(a * 5) * 1.6, Math.sin(a) * 26); s.add(k); }
  const p = new T.PMREMGenerator(r), t = p.fromScene(s, .012).texture; p.dispose(); s.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); return t;
}
