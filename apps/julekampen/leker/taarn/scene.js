// Alle tårnene side om side på isen. Hver plate, hel eller knekt, er én instans som klippes i shaderen, så bruddflatene er ekte.
import { START, NESTE, BOM, UTSLAG, sving } from './server.js';
const B = 2.4, H = .46, FOT = .62, FARGE = ['#ff3b52', '#2fa8ff', '#ffc21f', '#2fd07a', '#c86bff', '#ff8a2a', '#ff6fb8', '#3fe0d8'], SMULER = ['#c9803e', '#8d4c1e', '#fff2e2', '#e0a05c'];
export default (k, S) => {
  const { T, V3 } = k, N = S.spillere.length, lett = N > 9 || k.kvalitet > 1, O = new T.Object3D(), farger = FARGE.map(f => new T.Color(f)), Z0 = 1.5;
  // Oppstilling: én rad til og med 12, ellers to rader der de bakerste står i mellomrommene.
  const rader = N > 12 ? 2 : 1, per = Math.ceil(N / rader), vidde = N > 28 ? 34 : N > 12 ? 29 : 27, luft = Math.min(rader > 1 ? 2.6 : 5.4, vidde / Math.max(1, per - (rader > 1 ? 0 : .35))), s = Math.min(1.2, luft / (rader > 1 ? 4.5 : 4.35) * (N > 8 && rader === 1 ? 1.12 : 1)), sy = Math.min(1.12, s ** .55), fs = Math.max(.42, Math.min(1.08, s * (rader > 1 ? 1.42 : 1.12))), DYP = 4.6, maks = luft * (rader > 1 ? .3 : .32), bredt = luft * (per - (rader > 1 ? .5 : 1)) + 2 * maks + B * s + .8;

  // --- Ett materiale med klipping. Bruddflaten er innsiden av baksiden, farget som lys kake. ---
  const vDecl = 'attribute vec2 klipp;attribute vec4 egen;varying float vLx;varying vec2 vKl;varying vec4 vEg;', vSett = 'vLx=position.x;vKl=klipp;vEg=egen;', kutt = 'if(vLx<vKl.x||vLx>vKl.y)discard;';
  const pm = new T.MeshStandardMaterial({ vertexColors: true, roughness: .58, side: T.DoubleSide });
  pm.onBeforeCompile = q => {
    q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\n' + vDecl).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vSett);
    q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLx;varying vec2 vKl;varying vec4 vEg;').replace('#include <color_fragment>', `${kutt}\n#include <color_fragment>
      diffuseColor.a=1.;if(vColor.g*5.<min(vColor.r,vColor.b))diffuseColor.rgb=vEg.rgb*vColor.r;diffuseColor.rgb*=1.-.2*smoothstep(.35,.8,vColor.b); // glasuren skal ikke brenne ut
      if(!gl_FrontFacing)diffuseColor.rgb=mix(vec3(.50,.235,.075),vec3(.9,.84,.76),smoothstep(.25,.6,vColor.b));`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif(!gl_FrontFacing){normal=normalize((viewMatrix*vec4(1.,0.,.25,0.)).xyz);if(dot(normal,vViewPosition)<0.)normal=normalize((viewMatrix*vec4(-1.,0.,.25,0.)).xyz);}')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      if(gl_FrontFacing){totalEmissiveRadiance+=vColor.rgb*(1.-vColor.a)*2.6+diffuseColor.rgb*vec3(.75,.85,1.25)*pow(clamp(1.-dot(normal,normalize(vViewPosition)),0.,1.),3.)*.5;}
      totalEmissiveRadiance+=vec3(1.,.62,.16)*vEg.a;`);
  };
  const dm = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, side: T.DoubleSide });
  dm.onBeforeCompile = q => { q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\n' + vDecl).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vSett); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vLx;varying vec2 vKl;varying vec4 vEg;').replace('void main() {', `void main() {\n${kutt}`); };
  const PLASS = N * 14 + 60, lag = (lett ? [0, 1, 2, 3] : [0, 1, 2, 3, 4, 5, 6, 7]).map(i => { // 4 til 7 er de enkle, til platene langt nede i tårnet
    const g = k.deler[`taarn_${lett || i > 3 ? 'lett' : 'plate'}${i % 4}`].clone(), kl = new T.InstancedBufferAttribute(new Float32Array(PLASS * 2), 2), eg = new T.InstancedBufferAttribute(new Float32Array(PLASS * 4), 4); for (const a of [kl, eg]) a.setUsage(T.DynamicDrawUsage); g.setAttribute('klipp', kl); g.setAttribute('egen', eg);
    const m = new T.InstancedMesh(g, pm, PLASS); m.customDepthMaterial = dm; m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.count = 0; k.gruppe.add(m); return { m, kl, eg, n: 0 };
  });
  const legg = (v, a, b, f, glo) => { const l = lag[v]; if (l.n >= PLASS || b - a < .01) return; O.updateMatrix(); l.m.setMatrixAt(l.n, O.matrix); l.kl.setXY(l.n, a * B - (a <= -.499 ? .2 : 0), b * B + (b >= .499 ? .2 : 0)); l.eg.setXYZW(l.n++, f.r, f.g, f.b, glo); };

  // --- Grunnmurer, navn, ord og pynt ---
  const fotG = k.deler[N > 9 ? 'taarn_lettfot' : 'taarn_fot'].clone(), fotK = new T.InstancedBufferAttribute(new Float32Array(N * 2).map((_, i) => i % 2 ? 99 : -99), 2), fotE = new T.InstancedBufferAttribute(new Float32Array(N * 4), 4); fotG.setAttribute('klipp', fotK); fotG.setAttribute('egen', fotE);
  const fot = new T.InstancedMesh(fotG, pm, N); fot.customDepthMaterial = dm; fot.castShadow = fot.receiveShadow = true; fot.frustumCulled = false; k.gruppe.add(fot);
  const ord = {}, ordMat = t => ord[t] ||= k.skilt([t], t !== 'Bom!'), taarn = new Map();
  S.spillere.forEach((p, i) => {
    const rad = rader > 1 ? i % 2 : 0, j = rader > 1 ? i >> 1 : i, bak = rad ? 1 : 0, x = (j - (per - 1) / 2 + (rader > 1 ? (bak ? .25 : -.25) : 0)) * luft * (bak ? 1.13 : 1), z = Z0 - bak * DYP + (rader === 1 ? Math.abs(x) ** 2 * .008 : 0), y0 = bak ? .35 : 0, f = farger[i % 8];
    O.position.set(x, y0, z); O.rotation.set(0, 0, 0); O.scale.set(s, sy, s); O.updateMatrix(); fot.setMatrixAt(i, O.matrix); fotE.setXYZW(i, f.r, f.g, f.b, 0);
    const q = { x, z, y: y0 + FOT * sy, f, v0: i * 3, r: [{ x: 0, w: 1 }], sv: null, uro: 0, uroT: 0, fig: { x, y: y0 + FOT * sy }, ord: new T.Sprite(new T.SpriteMaterial({ depthWrite: false, depthTest: false, fog: false, toneMapped: false, transparent: true })), ordT: -9, h: 0 };
    q.ord.visible = false; q.ord.renderOrder = 7; q.ord.layers.set(1); k.gruppe.add(q.ord);
    if (N > 12) { const n = k.skilt([p.navn]), e = Math.min(1.35, luft * 1.04 / n.scale.x); n.position.set(x, bak ? 1.0 : -.05, z + 2 * s); n.scale.multiplyScalar(e); n.material.depthTest = false; n.renderOrder = 6; k.gruppe.add(n); q.navn = n; }
    taarn.set(p.pid, q);
  });
  const stjerne = new T.Mesh(k.stjerneGeo.clone(), new T.MeshBasicMaterial({ color: new T.Color('#ffd257').multiplyScalar(2) })); stjerne.visible = false; stjerne.scale.setScalar(.001); k.gruppe.add(stjerne);
  if (k.kvalitet < 2) for (const q of [-1, 1]) { const m = new T.Mesh(k.deler.taarn_mann, k.mat); m.position.set(q * Math.max(10, bredt / 2 + 3.6), 0, -4); m.rotation.y = -q * .35; m.scale.setScalar(1.75); m.castShadow = m.receiveShadow = true; k.gruppe.add(m); }

  // --- Tilstand ---
  let na = 0, sist = 0, forst = true, slutt = null, leder = null, topp = 0, ristT = 0; const biter = [], hs = H * sy;
  const a0 = Math.min(.5 * B * s, maks * .6), vis = x => { x *= B * s; const a = Math.abs(x); return a < a0 ? x : Math.sign(x) * (a0 + (maks - a0) * Math.tanh((a - a0) / (maks - a0))); }; // svingen strammes inn når det er trangt
  const lys = { himmel: .7, mane: 1.2, front: 1.05, varm: 230, varmPos: [0, 9, 15] }; // varmen kommer forfra, ellers brenner den ut det midterste tårnet
  const topY = q => q.y + (q.r.length - 1) * hs, v = (q, i) => (q.v0 + i) % 4;
  const si = (q, t) => { const m = ordMat(t).material.map; q.ord.material.map = m; q.ord.material.needsUpdate = true; q.ordT = k.tid; q.ordB = m.image.width / m.image.height; };
  const settHelt = (q, f) => { const r = []; for (let i = 0; i < f.length; i += 3) r.push({ ...(q.r[i / 3] || {}), x: f[i] / 100, w: f[i + 1] / 100 }); q.r = r; };
  function bit(q, i, a, b, x, y, retn, fart = 1) { // et løst stykke som tumler ned og blir liggende litt
    if (biter.length > 46) biter.shift(); biter.push({ v: v(q, i), a, b, f: q.f, x, y, z: q.z, vx: retn * (1 + Math.random()) * fart, vy: .6, vz: 1.2 + Math.random() * 1.4, r: 0, ry: 0, rx: 0, vr: -retn * (2.5 + Math.random() * 3), vrx: 0, t: 0, gulv: 0 });
  }
  const kam = (h, treg) => {
    const hb = Math.max(1, topY({ y: FOT, r: { length: h + 1 } }) + (N > 12 ? 3.9 : 4.9) * fs), VH = Math.max(bredt / k.aspekt * 1.02, hb / .79, 8.5), d = VH / 2 / Math.tan(17 * Math.PI / 180), ly = VH * .5 - VH * .1; k.kamera([0, ly + 1.3 + VH * .05, Z0 + d], [0, ly, Z0 - 1], 34, treg);
  };
  return {
    spor(S, skifte) {
      kam(0, 1.6); if (skifte) { const l = k.bilde; k.kamera([-bredt * .32, 2.2, Z0 + 9], [-bredt * .12, 1.6, Z0], 40, 1); k.klippTil(); kam(0, 1.5); }
      k.liste().forEach(a => { const q = taarn.get(a.p.pid); if (!q) { a.skjul = true; return; } a.skala = fs; a.sk.rot.scale.setScalar(fs); a.sk.vend = 0; a.sk.modus = 'ro'; a.sk.fall = Math.min(a.sk.fall, 3); a.visSkilt = N <= 12; });
    },
    ramme(m) {
      const d = m.t - na; na = Math.abs(d) > 300 ? m.t : na + d * .3; topp = 0;
      for (const h of m.h) {
        const q = taarn.get(h.p); if (!q || forst) continue; const fx = h.fx / 100, w = h.fw / 100, tx = q.r[q.r.length - 1].x;
        if (h.t === 'bom') { const i = q.r.length, y = topY(q), ret = Math.sign(fx - tx) || 1; bit(q, i, -w / 2, w / 2, q.x + vis(fx), y + .3, ret); if (q.r.length > 1) { const u = q.r.pop(); bit(q, i - 1, u.x - u.w / 2 - (u.o ?? u.x), u.x + u.w / 2 - (u.o ?? u.x), q.x + (u.o ?? u.x) * B * s, y - hs, -ret, .6); } q.r[q.r.length - 1] = { x: h.x / 100, w: h.w / 100, glo: .3 }; q.uro = 1; q.uroT = k.tid; q.ned = { t: k.tid, ret, y: y + .3, x: q.x + vis(fx) }; si(q, 'Bom!'); if (k.tid > ristT) { k.rist(N > 12 ? .2 : .35); ristT = k.tid + .8; } }
        else q.r.push({ x: h.x / 100, w: h.w / 100, o: h.t === 'per' ? h.x / 100 : fx, fx: vis(fx) / (B * s), fw: w, t0: k.tid, per: h.t === 'per' ? h.c : 0, dx: fx - tx });
      }
      for (const [id, a] of Object.entries(m.sp)) { const q = taarn.get(id); if (!q) continue; q.sv = a; while (q.r.length - 1 > a[0]) q.r.pop(); while (q.r.length - 1 < a[0]) q.r.push({ ...q.r[q.r.length - 1], glo: 0 }); if (a[0] > topp) topp = a[0]; }
      if (m.hel) { const q = taarn.get(m.hel[0]); if (q) settHelt(q, m.hel[1]); }
      const best = Object.entries(m.sp).filter(([, a]) => a[0] === topp); if (topp > 2 && !best.some(([id]) => id === leder)) leder = best[0]?.[0]; if (topp < 3) leder = null;
      if (!forst || m.t > 1500) kam(topp + 1, forst ? 3 : 1.4); forst = false;
    },
    fasit(S) {
      const F = S.fasit; slutt = k.tid; leder = F.rekke[0]?.[0]; for (const [id, h] of F.rekke) { const q = taarn.get(id); if (!q) continue; q.sv = null; if (F.taarn[id]) settHelt(q, F.taarn[id]); while (q.r.length - 1 < h) q.r.push({ ...q.r[q.r.length - 1] }); while (q.r.length - 1 > h) q.r.pop(); }
      const q = taarn.get(leder), h = F.rekke[0]?.[1] || 0; F.rekke.forEach(([id], i) => { const a = k.spillere.get(id); if (a) a.sk.modus = i === 0 && h ? 'jubel' : i < 3 ? 'dans' : i > F.rekke.length * .7 ? 'trist' : 'ro'; });
      if (!q || !h) return kam(0, 1.5);
      const y = topY(q); k.kamera([q.x * .8, y + 2.2, q.z + 10.5 + N * .12], [q.x * .97, y + fs * 1.35, q.z], 38, 1.5); lys.varm = 120; lys.varmPos = [q.x + 5, y + 3, q.z + 11]; lys.front = 1; k.fest(1); k.konfetti(V3(q.x, y + 1.5, q.z + .5), 240);
    },
    steg(dt, tid, S) {
      na += dt * 1000; for (const l of lag) l.n = 0;
      if (slutt && leder && tid > (sist || slutt) + .9 && tid < slutt + 7) { sist = tid; const q = taarn.get(leder); if (q) k.sprut(V3(q.x + (Math.random() - .5) * 9, topY(q) + 3 + Math.random() * 2.5, q.z - 5), 80, { farger: [['#ff4458', '#ffd0d5'], ['#ffc928', '#fff2c0'], ['#4aa3ff', '#d5e8ff']][Math.random() * 3 | 0], fart: 7, opp: 1, liv: 1.6, tyngde: 3, str: .3, glod: 2.2, spre: 0, brems: .965 }); }
      if (slutt && tid > slutt + 3.4 && leder) { const q = taarn.get(leder); if (q && topY(q) > 1) { const h = topY(q); k.kamera([q.x * .55, h * .62 + 2.5, q.z + Math.max(15, h * 1.45 + 7)], [q.x * .75, h * .62 + 3.4, q.z], 38, .8); } }
      for (const a of k.liste()) {
        const q = taarn.get(a.p.pid), sk = a.sk; if (!q) { a.skjul = true; continue; } const n = q.r.length - 1, sv = q.sv, u = sv ? na - sv[2] : -1, vakle = q.uro * Math.exp(-(tid - q.uroT) * 2.6);
        const sway = i => { const e = i / 14; return e * e * (Math.sin(tid * 1.3 + q.v0) * .035 + Math.sin((tid - q.uroT) * 11) * vakle * .5 + (vakle > .02 ? Math.sin((tid - q.uroT) * 11) * vakle * .12 / Math.max(.2, e) : 0)); };
        for (let i = 1; i <= n; i++) {
          const r = q.r[i]; let y = q.y + (i - 1) * hs, x = r.x, a1 = r.x - r.w / 2, b1 = r.x + r.w / 2, o = r.o ?? r.x, glo = r.glo > .01 ? (r.glo *= Math.exp(-dt * 3.2)) : 0;
          if (r.t0) { // på vei ned
            const e = (tid - r.t0) / .13;
            if (e < 1) { o = r.fx; a1 = o - r.fw / 2; b1 = o + r.fw / 2; y += .32 * (1 - e * e); }
            else {
              r.t0 = 0; const P = V3(q.x + r.x * B * s, y + .1, q.z + .8 * s); sk.trykk = 1; q.land = tid;
              if (r.per) { r.glo = 1.1 + Math.min(1.2, r.per * .15); if (i > 1) q.r[i - 1].glo = .5; if (r.per > 2) for (let j = Math.max(1, i - Math.min(12, r.per)); j < i; j++) q.r[j].glo = .75; k.sprut(P, lett ? 8 : 20, { farger: ['#ffe27a', '#ffffff', '#ffc021'], fart: 4.5 * s, opp: 1.6, liv: .7, tyngde: 3, str: .2, glod: 2.2, spre: B * s * r.w }); if (N <= 12 || r.per > 2) si(q, r.per > 2 ? `${r.per} på rad!` : 'Perfekt!'); a.sk.modus = 'jubel'; q.glad = tid + .7; }
              else {
                const h1 = r.dx > 0, kant = h1 ? r.x + r.w / 2 : r.x - r.w / 2, l0 = r.fx * B * s; r.glo = .12; // stykket som stakk utenfor
                bit(q, i, h1 ? kant - o : -r.fw / 2, h1 ? r.fw / 2 : kant - o, q.x + o * B * s, y, h1 ? 1 : -1); k.sprut(V3(q.x + kant * B * s, y + .15, q.z + .5 * s), lett ? 7 : 16, { farger: SMULER, fart: 2.2, opp: 1.8, liv: .9, tyngde: 11, str: .16, glod: 1, spre: .3 });
              }
              glo = r.glo;
            }
          }
          O.position.set(q.x + o * B * s + sway(i), y, q.z); O.rotation.set(0, 0, 0); O.scale.set(s, sy, s); legg(v(q, i) + (!lett && i < n - 7 ? 4 : 0), a1 - o, b1 - o, q.f, glo);
        }
        // Plata som svinger, og figuren som rir på den
        const ty = topY(q), tx = q.x + q.r[n].x * B * s + sway(n + 1); let fx = tx, fy = ty, ute = false;
        const land = q.r[n].t0; if (land) { const e = Math.min(1, (tid - land) / .13); fx = q.x + q.r[n].fx * B * s; fx += (tx - fx) * e; fy = ty + .32 * (1 - e * e); }
        else if (q.ned && tid - q.ned.t < 1.15) { // av tårnet, ned i snøen og opp igjen
          const e = tid - q.ned.t, bx = q.ned.x + q.ned.ret * .5 * s, by = .15; ute = true;
          if (e < .5) { const g = e / .5; fx = q.ned.x + (bx - q.ned.x) * g; fy = q.ned.y + (by - q.ned.y) * g * g; q.puff = 0; } else { const g = (e - .5) / .65; if (!q.puff) { q.puff = 1; k.sprut(V3(bx, .4, q.z + .7), lett ? 12 : 30, { farger: ['#ffffff', '#d5e6ff'], fart: 3, opp: 4, liv: .9, tyngde: 9, str: .3, glod: 1.1 }); } fx = bx + (tx - bx) * g; fy = by + (ty - by) * g + Math.sin(g * Math.PI) * 1.3; }
        } else if (sv && !slutt && u > -330) {
          const x = vis(sving(u, sv[0], sv[1])), e = Math.min(1, Math.max(0, (u + 330) / 330)), w = q.r[n].w, l = x / maks, inn = k.sprett(Math.min(1, e * 1.1)), y = ty + .3 + l * l * .16 * s;
          O.position.set(q.x + x, y, q.z); O.rotation.set(0, 0, l * .07); O.scale.set(s * inn, sy * inn, s * inn); legg(v(q, n + 1), -w / 2, w / 2, q.f, .06 + Math.max(0, 1 - Math.abs(sving(u, sv[0], sv[1]) - q.r[n].x) / .1) * .2);
          fx = tx + (q.x + x - tx) * e; fy = ty + (y + hs - ty) * e + Math.sin(e * Math.PI) * .75 * fs;
        }
        sk.pos.set(fx, fy, q.z); sk.mal.copy(sk.pos); a.loft = .22 * fs + (N > 7 && N <= 12 ? taarnNr(a.p.pid) % 2 * .5 : 0);
        if (!slutt) { sk.modus = ute ? 'skrem' : tid < (q.glad || 0) ? 'jubel' : q.r[n].w < .32 && n ? 'skrem' : 'ro'; }
        const e = (tid - q.ordT) / .95; q.ord.visible = e < 1 && !slutt; if (q.ord.visible) { const st = k.sprett(Math.min(1, e * 5)) * (N > 12 ? .55 : .64) * Math.max(.8, k.bilde.p.z / 26); q.ord.scale.set(st * q.ordB, st, 1); q.ord.position.set(q.x, ty - .55 - e * .5, q.z + 1.4); q.ord.material.opacity = Math.min(1, (1 - e) * 4); }
        if (a.p.pid === leder) { const y = fy + (N > 12 ? 2.55 : slutt ? 4.3 : 3.5) * fs + (a.loft || 0) + .25; stjerne.visible = true; const b = stjerne.position; if (stjerne.userData.p !== leder) { stjerne.userData.p = leder; if (!b.y) b.set(tx, y + 3, q.z); } b.x = k.mot(b.x, fx, dt, 6); b.y = k.mot(b.y, y, dt, 7); b.z = k.mot(b.z, q.z, dt, 5); stjerne.scale.setScalar(k.mot(stjerne.scale.x, (slutt ? .55 : .42) * Math.max(.8, fs), dt, 5)); stjerne.rotation.y = Math.sin(tid * 2) * .75; }
      }
      if (!leder) stjerne.visible = false;
      for (let i = biter.length - 1; i >= 0; i--) {
        const b = biter[i]; b.t += dt; if (b.t > 3.6) { biter.splice(i, 1); continue; }
        if (!b.gulv) { b.vy -= 15 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; b.r += b.vr * dt; b.rx = Math.sin(b.t * 5) * .2; if (b.y < .12) { b.gulv = 1; b.y = .12; k.sprut(V3(b.x + (b.a + b.b) / 2 * B * s, .2, b.z), lett ? 5 : 10, { farger: [...SMULER, '#ffffff'], fart: 1.8, opp: 2, liv: .7, tyngde: 9, str: .17, glod: 1 }); } }
        else { b.r = k.mot(b.r, Math.round(b.r / Math.PI) * Math.PI, dt, 9); if (b.t > 2.6) b.y -= dt * .7; }
        // vris om midten av stykket
        const c = (b.a + b.b) / 2 * B * s; O.rotation.set(b.rx, 0, b.r); O.scale.set(s, sy, s); const p = V3(-c, -hs / 2, 0).applyEuler(O.rotation); O.position.set(b.x + c + p.x, b.y + hs / 2 + p.y, b.z + p.z); legg(b.v, b.a, b.b, b.f, 0);
      }
      for (const l of lag) { l.m.count = l.n; l.m.instanceMatrix.needsUpdate = l.kl.needsUpdate = l.eg.needsUpdate = true; }
    },
    lys,
    rydd() { for (const o of Object.values(ord)) { o.material.map?.dispose(); o.material.dispose(); } dm.dispose(); },
  };
  function taarnNr(id) { return taarn.get(id).v0 / 3; }
};
