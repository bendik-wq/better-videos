// Et julemarked i trapper oppover en snøbakke, bygget for kameraet. Hele mengden danser i hjørneshaderen, så prosessoren har nesten ingenting å gjøre,
// og sverm() lager én instansiert figur per type. Kullnissen settes ut til slutt, der kameraet ser ham midt i den ruta serveren har bestemt.
import { MeshoptSimplifier as Forenkler } from 'meshoptimizer';
import { Skikkelse } from '../../scene/figurer.js';
const X0 = 60, Z0 = 236, KOL = 8, RAD = 5, H = 1.15, D = 2, NT = 12;
const RUTE = { x0: -.935, x1: .935, y0: 1 - 2 * .131, y1: 1 - 2 * .915 }; // rutenettet på skjermen (-1 til 1, y opp)
const slump = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const glatt = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const DANS = `attribute float ledd;attribute vec4 fa;attribute float bort;uniform float ftid,snu,uro;
mat2 fR(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
void dans(inout vec3 p,inout vec3 n){float f=ftid*(.85+.3*fract(fa.x*7.3))+fa.x*6.283,m=fa.y,y=0.,vz=0.,nikk=sin(f*1.3)*.06,ry=sin(f*.7)*.35,A=.25+sin(f*2.)*.07,B=A;
 float s=smoothstep(0.,1.,snu*1.6-fract(fa.x*3.7)*.6);
 if(m>.5&&m<1.5){y=abs(sin(f*4.2))*.13;vz=sin(f*4.2)*.1;A=1.1+sin(f*4.2)*.7;B=1.1-sin(f*4.2)*.7;}
 else if(m>1.5&&m<2.5){B=2.7+sin(f*5.)*.28;}
 else if(m>2.5&&m<3.5){y=abs(sin(f*5.))*.22;A=2.5+sin(f*10.)*.25;B=A;}
 else if(m>3.5){vz=sin(f*2.2)*.08;A=.5+sin(f*2.2)*.2;B=.5-sin(f*2.2)*.2;}
 y=mix(y,abs(sin(f*7.))*.28*uro,s);A=mix(A,1.9+sin(f*13.)*.25,s*uro);B=mix(B,1.9-sin(f*13.)*.25,s*uro);ry*=1.-s;
 if(ledd>.5&&ledd<1.5){mat2 a=fR(nikk),b=fR(-ry);p.yz=a*p.yz;n.yz=a*n.yz;p.xz=b*p.xz;n.xz=b*n.xz;p.y+=.86;}
 else if(ledd>1.5){bool v=ledd<2.5;mat2 a=fR(v?-A:B);p.xy=a*p.xy;n.xy=a*n.xy;p+=vec3(v?-.4:.4,.76,0.);}
 mat2 z=fR(vz);p.xy=z*p.xy;n.xy=z*n.xy;p.y+=y;mat2 g=fR(-mix(fa.z,fa.w,s));p.xz=g*p.xz;n.xz=g*n.xz;p*=1.-bort;p.y+=bort*(1.-bort)*7.;}\n`;

export default (k, S) => {
  let q = k.kvalitet; // endres hvis TV-en må skrus ned midt i leken, og da bygges mengden på nytt med færre trekanter
  const { T, V3, klem } = k, G = new T.Group(); G.position.set(X0, 0, Z0); k.gruppe.add(G);
  const nr = S.spor?.lek?.nr || 0, fro = S.spor?.lek?.fro || 1, dr = k.rolig ? 0 : 1, vis = new T.PerspectiveCamera(26, 16 / 9, .5, 900);
  const SOK = { p: [0, 10, 30], l: [0, 6.2, -9], fov: 26 };
  const U = { ftid: { value: 0 }, snu: { value: 0 }, uro: { value: 0 }, mork: { value: 1 }, asp: { value: 1.78 }, lk: { value: [V3(0, 0, .4), V3(0, 0, .4), V3(0, 0, .4)] }, strom: { value: 1 } };
  const kast = [];

  // --- Materialer: samme som resten av landsbyen, men med dansen og lyskasterne lagt til ---
  function lapp(m, danser, snittGrunn) {
    m.onBeforeCompile = s => {
      snittGrunn?.(s); Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float mork,asp;uniform vec3 lk[3];varying float vLys;\n${danser ? DANS : ''}`)
        .replace('#include <fog_vertex>', '#include <fog_vertex>\n{vec2 e=gl_Position.xy/gl_Position.w;float a=0.;for(int i=0;i<3;i++)a=max(a,1.-smoothstep(lk[i].z*.7,lk[i].z,length((e-lk[i].xy)*vec2(asp,1.))));vLys=mix(mork,1.+.25*(1.-mork),max(a,smoothstep(.8,1.,mork)));}');
      if (danser) s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 dp=position,objectNormal=normal;dans(dp,objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed=dp;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLys;').replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb*=vLys;');
    };
    m.customProgramCacheKey = () => 'finn' + !!danser + !!snittGrunn; kast.push(m); return m;
  }
  const grunn = s => k.mat.onBeforeCompile(s), folk = lapp(new T.MeshStandardMaterial({ vertexColors: true, roughness: .55 }), true, grunn), ting = lapp(new T.MeshStandardMaterial({ vertexColors: true, roughness: .55 }), false, grunn), sno = lapp(new T.MeshStandardMaterial({ vertexColors: true, roughness: .9 }), false);
  const dybde = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); dybde.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + DANS).replace('#include <begin_vertex>', 'vec3 transformed=position,dn=vec3(0.,1.,0.);dans(transformed,dn);'); }; dybde.customProgramCacheKey = () => 'finndybde'; kast.push(dybde);

  // --- Figurene: fire deler smeltes sammen, og ledd-tallet sier hvilken del punktet hører til ---
  function lagFigur(i, maal, glod = 1) {
    const P = [], N = [], C = [], L = [], I = [], ant = d => k.deler[`f${i}${d}`].index.count / 3, hode = Math.min(1, maal * .5 / ant('h')), resten = (maal - hode * ant('h')) / (ant('k') + 2 * ant('a')); // ansiktet får mest, for det er der folk ser
    ['k', 'h', 'a', 'a'].forEach((d, ledd) => {
      const del = d === 'h' ? hode : resten;
      const g = k.deler[`f${i}${d}`], A = g.attributes, n = A.position.count; let ix = new Uint32Array(g.index.array);
      if (del < 1 && i === 9) { const sett = new Map(); ix = ix.map(v => { const n = [A.position.getX(v), A.position.getY(v), A.position.getZ(v)].map(x => Math.round(x * 500)).join(); if (!sett.has(n)) sett.set(n, v); return sett.get(n); }); } // ulla på sauen er løse flater, som må sys sammen før de kan forenkles
      if (del < 1) { const f = new Float32Array(n * 3); for (let j = 0; j < n; j++) for (let c = 0; c < 3; c++) f[j * 3 + c] = A.color.array[j * A.color.itemSize + c]; ix = Forenkler.simplifyWithAttributes(ix, A.position.array, 3, f, 3, d === 'k' ? [2, 2, 2] : [.7, .7, .7], null, Math.floor(ix.length / 3 * del) * 3, .2, [])[0]; }
      const ny = new Map(), sp = ledd === 3 ? -1 : 1, nyI = v => { let w = ny.get(v); if (w === undefined) { ny.set(v, w = P.length / 3); P.push(A.position.getX(v) * sp, A.position.getY(v), A.position.getZ(v)); N.push(A.normal.getX(v) * sp, A.normal.getY(v), A.normal.getZ(v)); C.push(A.color.getX(v), A.color.getY(v), A.color.getZ(v), A.color.itemSize > 3 ? 1 - (1 - A.color.getW(v)) * glod : 1); L.push(ledd); } return w; };
      for (let j = 0; j < ix.length; j += 3) sp > 0 ? I.push(nyI(ix[j]), nyI(ix[j + 1]), nyI(ix[j + 2])) : I.push(nyI(ix[j]), nyI(ix[j + 2]), nyI(ix[j + 1]));
    });
    const g = new T.BufferGeometry(); g.setIndex(I); for (const [navn, a, s] of [['position', P, 3], ['normal', N, 3], ['color', C, 4], ['ledd', L, 1]]) g.setAttribute(navn, new T.BufferAttribute(new Float32Array(a), s)); return g;
  }
  const MAAL = () => [2300, 850, 480][q], SKYGGE = () => [380, 240, 1][q], TING = () => [.62, .34, .22][q];
  const forenkle = g => { const A = g.attributes, n = A.position.count, f = new Float32Array(n * 3); for (let j = 0; j < n; j++) { f[j * 3] = A.color.getX(j); f[j * 3 + 1] = A.color.getY(j); f[j * 3 + 2] = A.color.getZ(j); } const u = g.clone(); u.setIndex(new T.BufferAttribute(Forenkler.simplifyWithAttributes(new Uint32Array(g.index.array), A.position.array, 3, f, 3, [.5, .5, .5], null, Math.floor(g.index.count / 3 * TING()) * 3, .2, [])[0], 1)); return u; };
  // Landsbyen ligger gjemt bak bakken, og speilisen der ville tegnet hele mengden én gang til. Alt det hviler så lenge leken varer.
  const speil = (k.gruppe.parent?.children || []).filter(o => o.visible && (o.isReflector || o.type === 'Reflector' || o.isInstancedMesh || (o.isMesh && (o.material === k.mat || o.material.emissiveMap)))), speilFoer = speil.map(o => o.visible);

  // --- Bakken: trappetrinn av snø med myke kanter. Karusellen får sin egen flate over to trinn ---
  let kar = null, R, bygd = null, fasitTid = null;
  const bolge = x => .55 * Math.sin(x * .21 + fro % 7) + .28 * Math.sin(x * .53 + fro % 5), uAv = (x, z) => (-z + bolge(x)) / D, zAv = (x, u) => bolge(x) - u * D;
  function hoyU(x, u) {
    let y = u <= 0 ? 0 : u >= NT ? H * NT + H * glatt(0, .2, u - NT) - Math.max(0, u - NT - 3) * .5 : H * (Math.floor(u) + glatt(0, .2, u - Math.floor(u)));
    if (kar && u > kar.t && u < kar.t + 2.2) { const w = 1 - glatt(2.35, 2.95, Math.abs(x - kar.x)); y += (H * (kar.t + 1) * glatt(kar.t, kar.t + .2, u) + H * kar.t * (1 - glatt(kar.t, kar.t + .2, u)) - y) * w * (1 - glatt(kar.t + 2.02, kar.t + 2.2, u)); }
    return y;
  }
  function lagBakke() {
    const us = [-9, -4, -2, -1, -.5, -.15]; for (let t = 0; t <= NT; t++) us.push(t, t + .05, t + .1, t + .15, t + .2, t + .5, t + .8); us.push(NT + 3, NT + 8, NT + 20);
    const nx = q > 1 ? 70 : 150, B = 38, P = [], C = [], I = [], topp = new T.Color('#e6eeff'), side = new T.Color('#9db4e6'), c = new T.Color();
    us.forEach((u, j) => { for (let i = 0; i <= nx; i++) { const x = (i / nx * 2 - 1) * B, f = u - Math.floor(u), kant = u >= 0 && u < NT + 1 && f > 0 && f < .19; P.push(x, hoyU(x, u) + Math.sin(x * 1.9 + u * 3) * .03, zAv(x, u)); c.copy(kant ? side : topp).multiplyScalar(.94 + .06 * Math.sin(x * 3.1 + j * 1.7)); C.push(c.r, c.g, c.b, 1); if (j && i) { const a = j * (nx + 1) + i; I.push(a - nx - 2, a - nx - 1, a - 1, a - nx - 1, a, a - 1); } } });
    const g = new T.BufferGeometry(); g.setIndex(I); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(C), 4)); g.computeVertexNormals(); const m = new T.Mesh(g, sno); m.receiveShadow = true; G.add(m);
  }

  // --- Regning på skjermen ---
  function siktInn() { vis.aspect = k.aspekt; vis.fov = SOK.fov; vis.position.set(...SOK.p); vis.up.set(0, 1, 0); vis.lookAt(...SOK.l); vis.updateProjectionMatrix(); vis.updateMatrixWorld(); U.asp.value = k.aspekt; }
  const paaSkjerm = (x, y, z) => V3(x, y, z).project(vis);
  const maalt = o => { const b = paaSkjerm(o.x, o.y, o.z), a = paaSkjerm(o.x + 1, o.y, o.z), c = paaSkjerm(o.x, o.y + 1, o.z); return { bx: b.x, by: b.y, ux: (a.x - b.x) * (o.s || 1), uy: (c.y - b.y) * (o.s || 1) }; };
  const inni = (o, m, sx, sy) => { const lx = (sx - m.bx) / m.ux, ly = (sy - m.by) / m.uy; if (!o.type) return (lx / .5) ** 2 + ((ly - .5) / .56) ** 2 < 1 || (lx / .5) ** 2 + ((ly - 1.32) / .52) ** 2 < 1; return ly > 0 && ly < o.h && Math.abs(lx) < o.w * (o.type === 'gran0' ? 1.05 - ly / o.h : 1); };
  // Hvor mye av ham er dekket av det som står nærmere kameraet? Gir andel av hele figuren, andel av hodet og hvem som dekker.
  function dekket(han, alle) {
    const m = maalt(han), pk = []; for (let i = 0; i < 9; i++) for (let j = 0; j < 17; j++) { const lx = (i / 8 - .5) * 1.02, ly = .03 + j / 16 * 2.05, sx = m.bx + lx * m.ux, sy = m.by + ly * m.uy; if (inni({}, m, sx, sy) || (ly > 1.6 && Math.abs(lx) < .42)) pk.push([sx, sy, ly > .98]); }
    const skyld = [], tatt = pk.map(() => 0); for (const o of alle) { if (o.borte || o === han || o.z <= han.z + .02 || Math.abs(o.x - han.x) > 5) continue; const mo = maalt(o); let n = 0, h = 0; pk.forEach((p, i) => { if (inni(o, mo, p[0], p[1])) { tatt[i] = 1; n++; if (p[2]) h++; } }); if (n) skyld.push([o, n + h * 3]); }
    const hode = pk.filter(p => p[2]).length; return { alt: tatt.reduce((a, b) => a + b, 0) / pk.length, hode: tatt.filter((t, i) => t && pk[i][2]).length / hode, skyld: skyld.sort((a, b) => b[1] - a[1]) };
  }

  function bygg(rute, u, v) {
    if (bygd) { G.remove(...bygd.alt); bygd.alt.forEach(o => o.traverse(x => { if (x.geometry && !Object.values(k.deler).includes(x.geometry)) x.geometry.dispose(); x.dispose?.(); })); }
    siktInn(); R = slump(fro); const r = R, foer = new Set(G.children), kol = rute % KOL, rad = Math.floor(rute / KOL), bb = RUTE.x1 - RUTE.x0, hh = RUTE.y0 - RUTE.y1;
    const maalX = RUTE.x0 + (kol + .36 + .28 * u) / KOL * bb, maalY = RUTE.y0 - (rad + .47 + .08 * v) / RAD * hh; kar = null;
    // Finn trinnet der midten av figuren havner i ruta, og regn x baklengs gjennom kameraet.
    let han = null; for (let t = -1; t < NT; t++) for (let f = .42; f < .8; f += .06) { let x = 0, p; const s = .98; for (let n = 0; n < 5; n++) { p = paaSkjerm(x, hoyU(x, t + f) + 1.02 * s, zAv(x, t + f)); const e = paaSkjerm(x + 1, hoyU(x, t + f) + 1.02 * s, zAv(x, t + f)); x += (maalX - p.x) / (e.x - p.x); } p = paaSkjerm(x, hoyU(x, t + f) + 1.02 * s, zAv(x, t + f)); const av = Math.abs(p.y - maalY); if (!han || av < han.av) han = { av, t, f, x, z: zAv(x, t + f), y: hoyU(x, t + f), s, rest: maalY - p.y }; }
    { const m = maalt(han), loft = klem(han.rest / m.uy, 0, .5); if (loft > .12) { han.kasse = loft; han.y += loft; } }
    // Karusellen, bodene, trærne, gavene og lyktene
    const bredde = t => { const p = 30 + (t + .5) * D; return p * Math.tan(13 * Math.PI / 180) * k.aspekt + 1.2; }, P = [];
    for (let i = 0; i < 30 && !kar; i++) { const t = 3 + Math.floor(r() * 4), x = (r() * 2 - 1) * (bredde(t) - 5); if (Math.abs(x - han.x) > 4.2 || han.t > t + 2 || han.t < t - 3) kar = { t, x }; }
    const ledig = (t, x, w) => !P.some(p => (p.t === t && Math.abs(p.x - x) < p.w + w)) && !(kar && (t === kar.t || t === kar.t + 1) && Math.abs(x - kar.x) < 2.6 + w), sett = (type, t, x, f, s, w, h, rot = 0) => { if (!ledig(t, x, w) || (han.t === t && Math.abs(x - han.x) < w + .75)) return null; const o = { type, t, x, f, z: zAv(x, t + f), y: hoyU(x, t + f), s, w: w / s, h, rot }; P.push(o); return o; };
    const vei = (t, ant, fn) => { for (let i = 0; i < ant; i++) fn(t, (r() * 2 - 1) * (bredde(t) - .5)); };
    for (let t = 0; t < NT; t++) {
      if (t % 2 === 1) { const n = 2 + (t > 6 ? 1 : 0); for (let i = 0; i < n; i++) sett('finn_bod' + Math.floor(r() * 3), t, ((i + .25 + r() * .5) / n * 2 - 1) * bredde(t), .62, 1, 1.42, 2.75, (r() - .5) * .3); }
      if (t % 3 === 0) for (let i = 0, n = 4; i < n; i++) sett('finn_lykt', t, ((i + .3 + r() * .4) / n * 2 - 1) * bredde(t), .4, 1, .3, 3.3);
      vei(t, 1 + t % 2, (t, x) => { const s = .36 + r() * .2; sett('gran0', t, x, .7, s, 1.7 * s, 4.9, r() * 6); }); vei(t, 2, (t, x) => { const s = .26 + r() * .16; sett('gave' + Math.floor(r() * 4), t, x, .5, s, 1.6 * s, 3.5, (r() - .5) * 1.4); });
      vei(t, 1, (t, x) => sett('slede', t, x, .5, .95, 1.05, 1.2, (r() - .5) * .8)); vei(t, 1, (t, x) => sett('finn_tonne', t, x, .4, 1, .45, 1.3)); vei(t, 1 + nr, (t, x) => sett('finn_kull', t, x, .45, 1, .6, 1.15, (r() - .5)));
    }
    // Det som skjuler for mye av ham, må vekk. Litt pynt foran føttene er bare fint.
    for (const o of [...P]) { const d = dekket(han, [o]); if (d.hode > .02 || d.alt > .22) P.splice(P.indexOf(o), 1); }
    // Mengden. Fra runde to kommer slektningene i mørk pels.
    const F = [], vanlig = [0, 1, 2, 3, 4, 5, 6, 7, 9, 10, 11], morkAndel = [.05, .24, .42][nr];
    const ekstra = (t, side) => (side ? kol > 6 : kol < 1) && Math.abs(t - han.t - .5) < 3 ? 5 : 0; // når han står ytterst, må mengden rekke ut i fasitbildet også
    for (let t = -1; t < NT; t++) for (let x = -bredde(t) - ekstra(t, 0) + r() * .6; x < bredde(t) + ekstra(t, 1); x += .94 + r() * .3) {
      let f = .36 + r() * .5; const bod = P.find(p => p.t === t && p.type.startsWith('finn_bod') && Math.abs(p.x - x) < 1.5); if (P.some(p => p !== bod && p.t === t && Math.abs(p.x - x) < p.w * p.s + .32) || (bod && Math.abs(bod.x - x) > .9) || (kar && (t === kar.t || t === kar.t + 1) && Math.abs(x - kar.x) < 2.75) || (t === han.t && Math.abs(x - han.x) < .86)) continue; if (bod) f = .64;
      const o = { x, t, f, z: zAv(x, t + f), y: hoyU(x, t + f), s: .9 + r() * .16, fig: vanlig[Math.floor(r() * vanlig.length)], fase: r(), modus: [0, 1, 1, 2, 2, 3, 4, 4][Math.floor(r() * 8)], vend: (r() - .5) * 1.3, lys: .92 + r() * .16, tone: null };
      if (r() < morkAndel) { const a = r(); if (a < .45 || nr < 1) o.fig = 8; else if (a < .7) { o.fig = 9; o.tone = '#4a3d52'; } else if (a < .85) { o.fig = 1; o.tone = nr > 1 ? '#57465a' : '#8a7484'; } else { o.fig = 0; o.tone = nr > 1 ? '#4b4152' : '#7d7080'; } }
      F.push(o);
    }
    // Skyv på naboene til han er passe gjemt: hodet fritt, og aldri mer enn omtrent en tredel av kroppen borte.
    const [min, max] = [[0, .2], [.1, .28], [.16, .34]][nr]; let d;
    for (let i = 0; i < 60; i++) { d = dekket(han, F); if (d.alt <= max && d.hode <= .12) break; const o = d.skyld[0][0]; o.x += (o.x >= han.x ? 1 : -1) * .22; o.z = zAv(o.x, o.t + o.f); o.y = hoyU(o.x, o.t + o.f); }
    // Først en skulder å titte fram bak, eller en gave foran føttene. Øynene og hornene skal alltid synes.
    for (let i = 0; i < 40 && min && dekket(han, F.concat(P)).alt < min; i++) {
      const f = Math.max(.26, han.f - .28 - r() * .12), side = r() < .5 ? -1 : 1, x = han.x + side * (.5 + r() * .3), gave = i % 3 === 0, s = gave ? .24 + r() * .06 : .92, o = { x: gave ? han.x + side * r() * .35 : x, t: han.t, f, s, fase: r(), modus: 0, vend: side * -.3, lys: 1, tone: null, fig: vanlig[Math.floor(r() * vanlig.length)], rot: (r() - .5) }; if (nr > 1 && !gave && r() < .6) o.fig = 8; if (gave) Object.assign(o, { type: 'gave' + (fro + i) % 4, w: 1.6, h: 3.5 });
      o.z = zAv(o.x, o.t + f); o.y = hoyU(o.x, o.t + f); d = dekket(han, F.concat(P, [o])); if (d.alt >= min && d.alt <= max + .02 && d.hode <= .2) { (gave ? P : F).push(o); const ny = F.filter(q => q === o || q.t !== o.t || Math.abs(q.x - o.x) > .8); F.length = 0; F.push(...ny); break; }
    }
    for (let i = 0; i < 40 && dekket(han, F.concat(P)).alt < min; i++) { const naere = F.filter(o => o.t === han.t - 1 && Math.abs(o.x - han.x) < 2.2); if (!naere.length) break; const o = naere[Math.floor(r() * naere.length)], x = o.x; o.x = han.x + (r() - .5) * 1.5; d = dekket(han, F); if (d.alt > max || d.hode > .1) o.x = x; o.z = zAv(o.x, o.t + o.f); o.y = hoyU(o.x, o.t + o.f); }
    for (const [o] of dekket(han, F).skyld) o.modus = 0; for (const o of F) if (Math.abs(o.x - han.x) < 1.7 && o.t >= han.t - 2 && o.t <= han.t && (o.modus === 1 || o.modus === 3 || o.modus === 2)) o.modus = 4;
    d = dekket(han, F.concat(P)); bygd = { han, F, P, d, asp: k.aspekt, rute, u, v };

    lagBakke(); const O = new T.Object3D(), farge = new T.Color(), hvit = new T.Color('#fff');
    const sverm = (geo, sk, l, mat = folk) => {
      const n = l.length, fa = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4), bort = new T.InstancedBufferAttribute(new Float32Array(n), 1), ut = [];
      l.forEach((o, i) => { fa.setXYZW(i, o.fase, o.modus, o.vend, Math.atan2(han.x - o.x, han.z - o.z + (o.t === han.t ? 1.4 : 0))); o.bort = [bort, i]; });
      for (const [g, skygge] of [[geo, false], [sk, true]]) { if (!g) continue; g.setAttribute('fa', fa); g.setAttribute('bort', bort); const m = new T.InstancedMesh(g, mat, n); l.forEach((o, i) => { O.position.set(o.x, o.y, o.z); O.rotation.set(0, 0, 0); O.scale.setScalar(o.s); O.updateMatrix(); m.setMatrixAt(i, O.matrix); if (!skygge) m.setColorAt(i, farge.copy(o.tone ? new T.Color(o.tone) : hvit).multiplyScalar(o.lys)); }); m.frustumCulled = false; m.receiveShadow = true;
        // Skyggene tegnes med en mye enklere utgave, som ikke er med i selve bildet.
        if (skygge) { m.castShadow = true; m.receiveShadow = false; m.customDepthMaterial = dybde; m.count = 0; m.onBeforeShadow = () => { m.count = n; }; m.onAfterShadow = () => { m.count = 0; }; } G.add(m); ut.push(m); }
      return ut;
    };
    for (let i = 0; i < 12; i++) { const l = F.filter(o => o.fig === i); if (l.length) sverm(lagFigur(i, MAAL()), q < 2 && lagFigur(i, SKYGGE()), l); }
    Object.assign(han, { fase: .37, modus: 4, vend: (R() - .5) * [.7, 1, 1.2][nr], lys: 1, tone: null }); bygd.hanM = sverm(lagFigur(12, [9000, 5000, 2600][q], [.7, .5, .4][nr]), q < 2 && lagFigur(12, SKYGGE()), [han]);
    if (han.kasse) P.push({ type: 'finn_kasse', t: han.t, x: han.x, z: han.z, y: han.y - .52, s: 1, w: .5, h: .5, rot: 0 });
    // Skogen og hyttene på toppen av bakken
    for (let i = 0; i < 46; i++) { const x = (i / 45 * 2 - 1) * 36 + R() * 1.2, u2 = NT + .9 + R() * 2.4, s = .8 + R() * .8; P.push({ type: 'gran0', t: 99, x, z: zAv(x, u2), y: hoyU(x, u2) - .1, s, rot: R() * 6 }); }
    for (const x of [-17, -6.5, 7, 18]) { const u2 = NT + 2.6; P.push({ type: 'hytte' + Math.floor(R() * 3), t: 99, x, z: zAv(x, u2), y: hoyU(x, u2) - .2, s: .95, rot: (R() - .5) * .5 }); }
    for (const type of new Set(P.map(p => p.type))) {
      const l = P.filter(p => p.type === type), g = type.startsWith('gave') ? k.smelt([k.deler[type].clone(), k.deler['lokk' + type[4]].clone().translate(0, 2.5, 0)]) : k.deler[type]; if (!g) continue; const m = new T.InstancedMesh(forenkle(g), ting, l.length);
      l.forEach((o, i) => { O.position.set(o.x, o.y - .02, o.z); O.rotation.set(0, o.rot || 0, 0); O.scale.setScalar(o.s); O.updateMatrix(); m.setMatrixAt(i, O.matrix); o.m = [m, i]; }); m.castShadow = type[0] !== 'h'; m.receiveShadow = true; m.frustumCulled = false; G.add(m);
    }
    if (kar) { const g = new T.Group(); g.position.set(kar.x, H * (kar.t + 1) - .02, zAv(kar.x, kar.t + 1.16)); for (const n of ['finn_fot', 'finn_topp']) { const m = new T.Mesh(k.deler[n], ting); m.castShadow = m.receiveShadow = true; g.add(m); } g.scale.setScalar(1.05); G.add(g); bygd.kar = g; }
    // Lyslenker mellom lyktene, og aldri foran ansiktet hans
    const lp = [], lc = [], ls = [], pal = ['#ffc45a', '#ff4b5c', '#5aaeff', '#4fe39a', '#ff86dc'].map(c => new T.Color(c)), hm = paaSkjerm(han.x, han.y + 1.1, han.z);
    for (let t = 0; t < NT; t += 3) { const l = P.filter(p => p.type === 'finn_lykt' && p.t === t).sort((a, b) => a.x - b.x), e = bredde(t) + 1; const pk = [{ x: -e, y: H * (t + 1) + .3, z: zAv(-e, t + .4) }, ...l, { x: e, y: H * (t + 1) + .3, z: zAv(e, t + .4) }]; for (let i = 1; i < pk.length; i++) { const a = pk[i - 1], b = pk[i], n = Math.round((b.x - a.x) / .42); for (let j = 1; j < n; j++) { const w = j / n, x = a.x + (b.x - a.x) * w, y = a.y + (b.y - a.y) * w + 3.05 - Math.sin(w * Math.PI) * .55, z = a.z + (b.z - a.z) * w, s = paaSkjerm(x, y, z); if (Math.abs(s.x - hm.x) < .05 && Math.abs(s.y - hm.y) < .14) continue; lp.push(x, y, z); const c = pal[j % 5]; lc.push(c.r, c.g, c.b); ls.push(j); } } }
    const lg = new T.BufferGeometry(); for (const [n, a, s] of [['position', lp, 3], ['farge', lc, 3], ['nr', ls, 1]]) lg.setAttribute(n, new T.BufferAttribute(new Float32Array(a), s));
    const pr = new T.Points(lg, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: U.ftid, skala: k.skaler, strom: U.strom }, vertexShader: 'attribute vec3 farge;attribute float nr;uniform float t,skala,strom;varying vec3 c;void main(){float b=.7+.3*sin(t*2.4+nr*1.9);c=farge*b*strom*1.5;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(.26*skala/-m.z*1.9,2.,90.);}', fragmentShader: k.ut('varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*(smoothstep(1.,0.,d)*.35+smoothstep(.42,.25,d))+vec3(.5)*c.r*smoothstep(.25,.1,d),1.);}') })); pr.frustumCulled = false; kast.push(pr.material); G.add(pr);
    bygd.alt = G.children.filter(o => !foer.has(o)); lagRutenett();
  }

  // --- Rutenettet: tynne linjer på et plan i mengdens dybde, regnet ut fra kameraet, så det stemmer med mobilen ---
  const linjeM = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false, toneMapped: false }), tegnM = new T.MeshBasicMaterial({ transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false, toneMapped: false }), gullM = new T.MeshBasicMaterial({ color: new T.Color('#ffc928').multiplyScalar(1.5), transparent: true, opacity: 0, depthTest: false, depthWrite: false, fog: false }); kast.push(linjeM, tegnM, gullM);
  { const c = document.createElement('canvas'), x = c.getContext('2d'), n = 160; c.width = n * 13; c.height = n; x.font = `400 ${n * .64}px 'Titan One',sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; [...'ABCDEFGH12345'].forEach((t, i) => { x.fillStyle = '#10143c'; x.beginPath(); x.arc((i + .5) * n, n / 2, n * .48, 0, 7); x.fill(); x.fillStyle = '#ffc928'; x.fillText(t, (i + .5) * n, n * .54); }); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; tegnM.map = t; }
  const firkanter = (l, uv, farger) => { // [x0, y0, x1, y1] på skjermen → plan i rommet
    const plan = V3(...SOK.p).distanceTo(V3(...SOK.l)), fram = V3(...SOK.l).sub(V3(...SOK.p)).normalize(), P = [], I = [], T2 = [], C = []; l.forEach(([x0, y0, x1, y1], i) => { for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) { const s = V3(x, y, .5).unproject(vis).sub(vis.position).normalize(); s.multiplyScalar(plan / s.dot(fram)).add(vis.position); P.push(s.x, s.y, s.z); } if (uv) T2.push(uv[i] / 13, 0, (uv[i] + 1) / 13, 0, (uv[i] + 1) / 13, 1, uv[i] / 13, 1); if (farger) for (let j = 0; j < 4; j++) C.push(...farger[i]); I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); });
    const g = new T.BufferGeometry(); g.setIndex(I); g.setAttribute('position', new T.BufferAttribute(new Float32Array(P), 3)); if (uv) g.setAttribute('uv', new T.BufferAttribute(new Float32Array(T2), 2)); if (farger) g.setAttribute('color', new T.BufferAttribute(new Float32Array(C), 4)); return g;
  };
  let nett = [];
  function lagRutenett() {
    nett.forEach(m => { G.remove(m); m.geometry.dispose(); }); const a = k.aspekt, { x0, x1, y0, y1 } = RUTE, l = [], f = [], tx = i => x0 + (x1 - x0) * i / KOL, ty = i => y0 - (y0 - y1) * i / RAD, skygge = [.006, .01, .06, .5];
    for (const b of [[-1.1, y0, 1.1, 1.1], [-1.1, -1.1, 1.1, y1], [-1.1, y1, x0, y0], [x1, y1, 1.1, y0]]) { l.push(b); f.push(skygge); } // alt utenfor rutenettet dempes, så leken får en ramme
    for (const [b, c] of [[.0052, [.01, .02, .12, .5]], [.0019, [1, 1, 1, .95]]]) { for (let i = 0; i <= KOL; i++) { l.push([tx(i) - b / a, y1, tx(i) + b / a, y0]); f.push(c); } for (let i = 0; i <= RAD; i++) { l.push([x0, ty(i) - b, x1, ty(i) + b]); f.push(c); } }
    const s = .037, bs = [], uv = []; for (let i = 0; i < KOL; i++) { const x = (tx(i) + tx(i + 1)) / 2; bs.push([x - s / a, y0 + .008, x + s / a, y0 + .008 + s * 2]); uv.push(i); } for (let i = 0; i < RAD; i++) for (const x of [x0 - .032, x1 + .032]) { const y = (ty(i) + ty(i + 1)) / 2; bs.push([x - s * 1.15 / a, y - s * 1.15, x + s * 1.15 / a, y + s * 1.15]); uv.push(8 + i); }
    const c = bygd.rute % KOL, r = Math.floor(bygd.rute / KOL), w = .009; const ramme = [[tx(c) - w / a, ty(r) - w, tx(c + 1) + w / a, ty(r) + w], [tx(c) - w / a, ty(r + 1) - w, tx(c + 1) + w / a, ty(r + 1) + w], [tx(c) - w / a, ty(r + 1), tx(c) + w / a, ty(r)], [tx(c + 1) - w / a, ty(r + 1), tx(c + 1) + w / a, ty(r)]];
    nett = [new T.Mesh(firkanter(l, null, f), linjeM), new T.Mesh(firkanter(bs, uv), tegnM), new T.Mesh(firkanter(ramme), gullM)]; nett.forEach((m, i) => { m.renderOrder = 20 + i; m.frustumCulled = false; G.add(m); });
  }

  // --- Kamera uten svai: regissøren legger på en liten bevegelse, og her trekkes den fra igjen ---
  function pose(p, l, fov, tid) { k.kamera([X0 + p[0] - Math.sin(tid * .23) * .7 * dr, p[1] - Math.sin(tid * .31) * .22 * dr, Z0 + p[2]], [X0 + l[0], l[1], Z0 + l[2]], fov, 1e5); }
  const bland = (a, b, u) => a.map((x, i) => x + (b[i] - x) * u), sirkler = () => { const t = U.ftid.value; [[.62, .5, .53, 0], [.7, .55, .39, 2.1], [.55, .6, .47, 4.2]].forEach(([bx, by, f, o], i) => U.lk.value[i].set(Math.sin(t * f + o) * bx * 1.25, Math.cos(t * f * 1.31 + o * 2) * by - .05, .52)); };

  // --- Fasiten ---
  const kullN = new Skikkelse(12), gaveG = k.smelt([k.deler.gave0.clone(), k.deler.lokk0.clone().translate(0, 2.5, 0)]), pall = new T.Mesh(gaveG, ting); kullN.rot.visible = pall.visible = false; pall.castShadow = true; G.add(kullN.rot, pall); let start = null, naerP = null, plasser = [], puff = 0, steg_ = {};
  function avslutt(S) {
    const F = S.fasit; if (!bygd) bygg(F.rute, F.u, F.v); fasitTid = k.tid; steg_ = {}; const { han } = bygd, L = k.liste(), fant = new Map(F.funn.map((f, i) => [f[0], i]));
    L.sort((a, b) => (fant.get(a.p.pid) ?? 99) - (fant.get(b.p.pid) ?? 99)); plasser = [];
    const trinn = [[han.t, [2.05, 3.25, 4.45, 5.6]], [Math.min(NT - 1, han.t + 1), [1.7, 2.9, 4.1, 5.3]], [han.t - 1, [3, 4.2, 5.4]]].filter(([t]) => t >= -1);
    for (const [t, xs] of trinn) for (const x of xs) for (const s of [-1, 1]) if (!(kar && (t === kar.t || t === kar.t + 1) && Math.abs(han.x + s * x - kar.x) < 2.6 && plasser.length > 12)) plasser.push([t, han.x + s * x]);
    if (L.length < 9) plasser.splice(0, 6, ...[2.05, 3.5, 4.95].flatMap(x => [[han.t, han.x - x], [han.t, han.x + x]]));
    L.forEach((a, i) => { a.plass = plasser[i]; a.skjul = true; const f = fant.has(a.p.pid); a.jubler = f; a.linjer = L.length > 16 ? [a.p.navn] : [a.p.navn, a.p.pluss ? '+' + k.nb(a.p.pluss) : '0']; });
    const nyttT = new Set(plasser.slice(0, L.length).map(p => p[0])), bredest = Math.max(1.6, ...plasser.slice(0, L.length).map(p => Math.abs(p[1] - han.x))) + .7; bygd.ryddes = bygd.F.filter(o => { const dx = Math.abs(o.x - han.x); return (nyttT.has(o.t) && dx < bredest) || (o.t === han.t && dx < 1.7) || (o.t === han.t - 1 && dx < 2.1); });
    naerP = { p: [han.x + (han.x > 0 ? -1.6 : 1.6), han.y + 4.7, han.z + 12.5], l: [han.x, han.y + 2.1, han.z], fov: 35 }; start = { p: [...SOK.p], l: [...SOK.l], fov: SOK.fov }; k.liste().forEach(a => { a.sk.modus = 'ro'; });
  }
  function stegFasit(dt, tid) {
    const f = tid - fasitTid, { han } = bygd, u = glatt(.45, 1.35, f), e = u * u * (3 - 2 * u), O = new T.Object3D(); linjeM.opacity = tegnM.opacity = Math.max(0, 1 - f * 2.2); gullM.opacity = f < .1 ? f * 10 : Math.max(0, 1 - glatt(.75, 1.05, f)) * (.75 + .25 * Math.sin(f * 22));
    const glid = Math.max(0, f - 1.4) * .12; pose(bland(start.p, naerP.p, e).map((x, i) => i === 0 ? x + glid * (han.x > 0 ? 1 : -1) : x), bland(start.l, naerP.l, Math.min(1, e * 1.15)), start.fov + (naerP.fov - start.fov) * e, tid);
    const m = paaSkjerm(han.x, han.y + 1, han.z); U.mork.value = nr > 1 ? .2 + .8 * glatt(1.0, 1.7, f) : 1; U.strom.value = nr > 1 ? glatt(1, 1.7, f) : 1; if (nr > 1) U.lk.value.forEach((p, i) => { p.x = k.mot(p.x, m.x * (1 - e), dt, 9); p.y = k.mot(p.y, m.y * (1 - e), dt, 9); p.z = .3 + e; });
    U.snu.value = klem((f - .85) / .8); U.uro.value = f < 4 ? 1 : Math.max(.25, 1 - (f - 4) * .4);
    if (f > .8 && !steg_.rydd) { steg_.rydd = 1; for (const o of bygd.P) if (o.m && o.t !== 99 && Math.abs(o.x - han.x) < 7 && o.t >= han.t - 4 && o.t <= han.t + 1) { O.scale.setScalar(0); O.updateMatrix(); o.m[0].setMatrixAt(o.m[1], O.matrix); o.m[0].instanceMatrix.needsUpdate = true; } if (bygd.kar && Math.abs(kar.x - han.x) < 8.5 && kar.t <= han.t + 1 && kar.t + 1 >= han.t - 4) bygd.kar.visible = false; }
    if (f > .8 && f < 1.5) { for (const o of bygd.ryddes) { o.bort[0].array[o.bort[1]] = klem((f - .8 - Math.abs(o.x - han.x) * .04) / .3); o.bort[0].needsUpdate = true; } }
    if (f > 1 && !steg_.hopp) { // Der spretter han fram
      steg_.hopp = 1; bygd.hanM.forEach(x => { x.visible = false; }); kullN.rot.visible = pall.visible = true; kullN.vend = han.x > 0 ? -.12 : .12; kullN.rot.rotation.y = han.vend; const p = V3(X0 + han.x, han.y + 1, Z0 + han.z + .5); k.sprut(p, 150, { farger: ['#17131a', '#2e2636', '#ff5a14'], opp: 6, fart: 8, liv: 1.9, str: .42, glod: 1 }); k.rist(.8);
    }
    if (steg_.hopp) {
      const v = klem((f - 1) / .55), s = 1 + .4 * k.sprett(v), h = .33 * 3.05; pall.scale.setScalar(.33 * k.sprett(klem((f - 1) / .3))); pall.position.set(han.x, hoyU(han.x, uAv(han.x, han.z)), han.z + .3);
      kullN.pos.set(han.x, han.y + (pall.position.y + h - han.y) * v + Math.sin(v * Math.PI) * 1.9, han.z + .3 * v); kullN.mal.copy(kullN.pos); kullN.rot.scale.setScalar(s); kullN.modus = f < 2.6 ? 'jubel' : Math.floor(f / 1.5) % 2 ? 'skrem' : 'jubel'; if (v >= 1 && !kullN.fart0 && (steg_.neste ||= f + .1) < f) { steg_.neste = f + 1.25; kullN.hoppOpp(3.2); kullN.trykk = .7; k.sprut(V3(X0 + han.x, kullN.pos.y + .1, Z0 + han.z + .3), 16, { farger: ['#2a2230', '#ff7a2e'], fart: 3, opp: 2, liv: .8, str: .24, glod: 1.2 }); } kullN.steg(tid, dt);
    }
    const L = k.liste(); if (f > 1.05) for (const a of L) { if (!a.plass) { a.skjul = true; continue; } if (a.inne) continue; a.inne = true; const [t, x] = a.plass, y = hoyU(x, t + .55); a.sk.pos.set(X0 + x, y, Z0 + zAv(x, t + .55)); a.sk.mal.copy(a.sk.pos); a.sk.fall = 2.5 + Math.abs(x - han.x) * .4; a.sk.vend = klem((han.x - x) * .09, -.5, .5); a.sk.modus = a.jubler ? 'jubel' : 'trist'; a.skjul = false; }
    if (f > 1.7 && !steg_.konf && L.some(a => a.jubler)) { steg_.konf = 1; for (const s of [-1, 1]) k.konfetti(V3(X0 + han.x + s * 4, han.y + .5, Z0 + han.z + 1), 110); k.fest(1); }
  }

  let tidl = 0, ankom = null;
  const ut = {
    spor() { k.liste().forEach(a => { a.skjul = true; a.sk.mal.set(X0, 0, Z0 + 4); a.sk.pos.copy(a.sk.mal); }); pose(SOK.p, SOK.l, SOK.fov, k.tid); k.klippTil(); },
    ramme(m) { tidl = m.t; if (!bygd) { bygg(m.c, m.u, m.v); ankom = m.t > 2500 ? -9 : k.tid; } },
    fasit(S) { k.liste().forEach(a => { a.skjul = true; a.inne = false; }); avslutt(S); pose(SOK.p, SOK.l, SOK.fov, k.tid); },
    steg(dt, tid) {
      speil.forEach(o => { o.visible = false; }); U.ftid.value += dt; if (!bygd) { pose(SOK.p, SOK.l, SOK.fov, tid); return; } if ((Math.abs(bygd.asp - k.aspekt) > .01 || q !== k.kvalitet) && fasitTid === null) { q = k.kvalitet; bygg(bygd.rute, bygd.u, bygd.v); }
      if (bygd.kar) bygd.kar.children[1].rotation.y += dt * .5; if (fasitTid !== null) return stegFasit(dt, tid);
      const a = dr ? klem((tid - ankom) / 1.7) : 1, e = 1 - (1 - a) ** 3; pose(bland([-7, 7.5, 17], SOK.p, e), bland([-3, 5, -9], SOK.l, e), SOK.fov + 5 * (1 - e), tid); linjeM.opacity = tegnM.opacity = glatt(.85, 1, a);
      if (nr > 1) { sirkler(); const f = tid - ankom, p = f < 1.7 ? 1 : f < 2.3 ? (Math.sin(f * 40) > 0 ? .9 : .3) : .3; U.mork.value = p; U.strom.value = p > .5 ? 1 : .12; }
      // De som sliter, får hjelp på slutten: det ryker litt sot av ham.
      if (tidl > [13e3, 16e3, 17e3][nr] && (puff -= dt) < 0) { puff = 2.6; const h = bygd.han; k.sprut(V3(X0 + h.x, h.y + 1.9, Z0 + h.z), 7, { farger: ['#17131a', '#3a3044', '#ff6a1e'], fart: .5, opp: 1.3, liv: 1.3, tyngde: -.4, str: .22, glod: 1.2, spre: .4 }); }
    },
    rydd() { speil.forEach((o, i) => { o.visible = /Reflector/.test(o.type) || o.isReflector ? k.kvalitet === 0 : speilFoer[i]; }); gaveG.dispose(); kast.forEach(m => m.dispose()); tegnM.map?.dispose(); },
    lys: { himmel: 1.0, mane: 1.75, front: 1.35, varm: 520, varmPos: [X0, 15, Z0 + 12], varmFarge: '#ffc88a' },
  };
  return ut;
};
