// Et reinsdyr i 3D: kropp, hode, øyelokk og fire bein fra Blender, satt sammen og rørt på her.
// Alle vinkler er i dyrets eget rom: x er framover, y er opp. En positiv vinkel løfter det som peker framover og fører beina framover.
import { DYR, LASSE } from './dyr.js';
const TAU = Math.PI * 2, sn = Math.sin, cs = Math.cos, glatt = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const SKALA = [1, 1, 1.05, 1, 1.02, .85]; // Bitte Bjelle er liten
const BREDDE = [.86, 1.02, 1.08, .96, 1.24, .98], NAKKE = [.56, 1.22], NESE = [1.19, .59], HOFTE = .84, KNE = .38, MIDT = .9; // de samme målene som i modell.py
const BEIN = [[.40, 1, 0], [.40, -1, .5], [-.55, 1, Math.PI], [-.55, -1, Math.PI + .55]]; // plass langs kroppen, side og forskyvning i galoppen

export function lagDyr(k, d, foreldre) {
  const { T, deler, mat, mot, klem } = k, g = new T.Group(), kropp = new T.Group(), hals = new T.Group(), s = SKALA[d];
  const m = n => { const x = new T.Mesh(deler['rein_' + n + d], mat); x.castShadow = x.receiveShadow = true; return x; }, inst = n => { const x = new T.InstancedMesh(deler['rein_' + n + d], mat, 4); x.castShadow = x.receiveShadow = true; x.frustumCulled = false; g.add(x); return x; };
  const lokk = m('lokk'), laar = inst('laar'), legg = inst('legg'); lokk.visible = lokk.castShadow = false; hals.position.set(...NAKKE, 0); hals.add(m('hode'), lokk); kropp.add(m('kropp'), hals); g.add(kropp); g.scale.setScalar(s); foreldre.add(g);
  const klatt = new T.Mesh(deler.rein_klatt, mat); klatt.visible = false; klatt.position.set(.86, .74, .26); klatt.rotation.y = -1.0; hals.add(klatt); // snøen etter et blinkskudd
  // Lyn-Lasse har et langt skjerf som flagrer etter ham
  let skjerf = null; if (d === LASSE) { const q = new T.PlaneGeometry(1, 1, 9, 1), c = new Float32Array(q.attributes.position.count * 4), f = new T.Color(DYR[d].farge), h = new T.Color('#fff4e2'); for (let i = 0; i < c.length / 4; i++) { (i % 10 > 8 ? h : f).toArray(c, i * 4); c[i * 4 + 3] = 1; } q.setAttribute('color', new T.BufferAttribute(c, 4)); skjerf = [0, 1].map(i => { const x = new T.Mesh(i ? q.clone() : q, k.lys(new T.MeshStandardMaterial({ vertexColors: true, roughness: .6, side: T.DoubleSide }))); x.castShadow = true; x.frustumCulled = false; kropp.add(x); return x; }); }

  const M0 = new T.Matrix4(), M1 = new T.Matrix4(), R = new T.Matrix4(), fas = Math.random() * 6;
  const D = { d, g, kropp, hals, s, v: 0, gal: 0, fase: Math.random(), iver: 0, spis: 0, glad: 0, trist: 0, se: 0, nikk: 0, x: 0, z: 0, vend: 0, y: 0, frys: false, snubl: -9, byks: -9, hopp: -9, truffet: -9, nam: -9, blunk: 2 + Math.random() * 4, skrap: 0, nese: 0, hode: new T.Vector3(),
    // Verdenspunktet litt over snuten, dit gulrøtter og snøballer flyr
    mule(ut, opp = .25) { return ut.set(NESE[0] * .72, NESE[1] + opp, 0).applyMatrix4(hals.matrixWorld); },
    steg(dt, t, f = 1) {
      const v = D.v, gal = D.gal = mot(D.gal, klem(v / 4.2), dt * f, 7), u = (D.fase += dt * f * (v / (2.75 * s) + (gal > .02 && v < .5 ? .3 : 0))) * TAU, iver = D.iver, a = gal * (.92 + .16 * iver);
      let loft = gal * (.03 + .13 * Math.abs(sn(u))), vipp = -gal * .10 * cs(u), rull = 0, nikk = -.17 * gal - .13 * iver * gal + .07 * gal * sn(u + .8) + (1 - gal) * (.045 * sn(t * 1.3 + fas) + D.nikk), vri = (1 - gal) * (D.se + .10 * sn(t * .7 + fas)), hell = 0;
      const lv = BEIN.map(([, , o]) => a * (.08 + .86 * sn(u + o))), kv = BEIN.map(([, , o]) => -a * 1.25 * Math.max(0, cs(u + o)));
      // Mosepause: hodet i bakken og tygg
      const sp = D.spis = D.spis < .001 && !D.spiser ? 0 : mot(D.spis, D.spiser ? 1 : 0, dt * f, 7); if (sp) { nikk = nikk * (1 - sp) - sp * (1.27 + .07 * sn(t * 12)); lv[0] += sp * .28; lv[1] -= sp * .12; loft -= sp * .05; vipp -= sp * .07; }
      // Snubling: ned på magen med beina til alle kanter, og opp igjen
      const q = t - D.snubl; if (q < 1.35) { const e = glatt(0, .2, q) * (1 - glatt(.8, 1.3, q)); loft = loft * (1 - e) - .47 * e; vipp = vipp * (1 - e) - .10 * e + .12 * e * sn(q * 16) * (1 - q); nikk = nikk * (1 - e) + .34 * e; for (let i = 0; i < 4; i++) { lv[i] = lv[i] * (1 - e) + (i < 2 ? 1.32 : -1.25) * e + e * .16 * sn(q * 22 + i * 2); kv[i] *= 1 - e; } rull += .10 * e * sn(q * 9); }
      // Byks (Bjelle) og hoppet over maten (Mosefnys)
      for (const [t0, varer, h] of [[D.byks, .72, 1.05], [D.hopp, .84, .82]]) { const p = (t - t0) / varer; if (p > 0 && p < 1) { const e = sn(p * Math.PI); loft += h * e; vipp += .34 * cs(p * Math.PI); for (let i = 0; i < 4; i++) { lv[i] = lv[i] * (1 - e) + (i < 2 ? .75 : -.7) * e; kv[i] = kv[i] * (1 - e) - .9 * e * (i < 2 ? 1 : .2); } nikk += .12 * e; } }
      if (D.glad > .01) { const e = D.glad, b = Math.abs(sn(t * 4.6 + fas)); loft += .20 * b * e; vipp += .09 * sn(t * 4.6 + fas) * e; nikk += (.12 + .10 * sn(t * 9.2 + fas)) * e; hell += .10 * sn(t * 4.6) * e; for (let i = 0; i < 4; i++) lv[i] += (i < 2 ? .5 : -.25) * sn(t * 4.6 + fas + i * Math.PI) * e; }
      if (D.trist > .01) { nikk -= .62 * D.trist; vri += .20 * sn(t * 1.5) * D.trist; }
      if (D.skrap > .01) { const b = Math.max(0, sn(t * 5.4 + fas * 3)); lv[0] += D.skrap * (.35 * sn(t * 5.4 + fas * 3 + .8)); kv[0] -= D.skrap * .7 * b; nikk += D.skrap * .06 * sn(t * 5.4 + fas); } // hoven skraper i snøen før start
      const tr = t - D.truffet; if (tr < 1.5) { vri += .5 * sn(tr * 26) * Math.exp(-tr * 2.6); hell += .3 * sn(tr * 21) * Math.exp(-tr * 2.6); klatt.visible = true; const e = glatt(0, .06, tr) * (1 - glatt(1.05, 1.45, tr)); klatt.scale.setScalar(Math.max(.01, e) * (1 + .5 * Math.exp(-tr * 14))); } else klatt.visible = false;
      const na = t - D.nam; if (na < .9) nikk += .22 * sn(na * 24) * Math.exp(-na * 3.2);
      kropp.rotation.set(rull, 0, vipp); kropp.position.set(sn(vipp) * MIDT, loft + MIDT - cs(vipp) * MIDT, 0); hals.rotation.set(hell, -vri, nikk); // vipper om midten av kroppen
      { const p = 1 + .012 * sn(t * 2.1 + fas) * (1 - gal), st = 1 + .035 * iver * gal; kropp.scale.set(st, p, 1); }
      // Snuten står alltid nøyaktig der serveren sier, uansett hvordan dyret holder hodet
      const w = vipp + nikk; D.nese = s * (sn(vipp) * MIDT + NAKKE[0] * cs(vipp) - NAKKE[1] * sn(vipp) + (NESE[0] * cs(w) - NESE[1] * sn(w)) * cs(vri));
      g.position.set(D.x - (D.fri ? 0 : D.nese), D.y, D.z); g.rotation.y = D.vend; g.updateMatrixWorld(true);
      kropp.updateMatrix(); BEIN.forEach(([x, side], i) => { M0.copy(kropp.matrix).multiply(R.makeTranslation(x, HOFTE, -side * .2 * BREDDE[d])).multiply(R.makeRotationZ(lv[i])); laar.setMatrixAt(i, M0); legg.setMatrixAt(i, M1.copy(M0).multiply(R.makeTranslation(0, -KNE, 0)).multiply(R.makeRotationZ(kv[i]))); }); laar.instanceMatrix.needsUpdate = legg.instanceMatrix.needsUpdate = true;
      if (t > D.blunk) D.blunk = t + 1.6 + Math.random() * 4; lokk.visible = D.blunk - t > 0 && t > (D.blunk0 ?? 0) && t < (D.blunk0 ?? 0) + .13 || (sp > .6 && sn(t * 2.4) > -.3) || (D.glad > .5 && sn(t * 1.7 + fas) > .55) || (tr > .05 && tr < .5); if (!D.blunk0 || t > D.blunk0 + .13) D.blunk0 = D.blunk;
      if (skjerf) skjerf.forEach((x, j) => { const P = x.geometry.attributes.position, vind = .15 + gal * .85, L = 1.25 - j * .3; for (let i = 0; i < P.count; i++) { const n = (i % 10) / 9, ned = i > 9 ? 1 : 0, b = sn(t * (6 + 9 * gal) - n * 5 + j * 2) * n; P.setXYZ(i, .42 - n * L * (.25 + .75 * vind), 1.40 - ned * .25 - n * L * (1 - vind) * .8 + b * .10 * vind + j * .02, .30 + j * .06 + b * .13 + n * .10); } P.needsUpdate = true; if (j === 0 || !(D.tikk = (D.tikk || 0) + 1 & 1)) x.geometry.computeVertexNormals(); });
    } };
  return D;
}

// Kransen vinneren får om halsen
export function krans(k, D) { const { T } = k, m = new T.Mesh(k.deler.rein_krans, k.mat); m.castShadow = true; m.matrixAutoUpdate = false; m.matrix.makeBasis(new T.Vector3(0, 0, -.9), new T.Vector3(-.73, .52, 0), new T.Vector3(.52, .73, 0)).setPosition(.60, 1.27, 0); D.kropp.add(m); return m; }
