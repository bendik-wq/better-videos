// En kjempestor platespiller foran seksten godteristenger som slår i takt med musikken.
export default (k, S) => {
  const { T, V3, mat, del, smelt } = k, F = ['#ff4f63', '#4aa3ff', '#2fcf83', '#a86bff'], v = Array(16).fill(0), G = k.gruppe; let glad = 0, forrige = 0, puls = 0;
  const staver = v.map((_, i) => { const m = new T.Mesh(smelt([del(new T.CylinderGeometry(.42, .42, 1, 20), F[i % 4], [0, .5, 0]), ...[0, 1, 2].map(j => del(new T.CylinderGeometry(.435, .435, .1, 20), '#ffffff', [0, .2 + j * .3, 0]))]), mat), h = new T.Mesh(smelt([del(new T.SphereGeometry(.5, 20, 14), '#ffffff', [0, 0, 0], [1, .62, 1])]), mat), a = (i / 15 - .5) * 2; m.position.set(a * 8.6, 0, -5 + Math.abs(a) * 1.9); h.position.copy(m.position); m.castShadow = h.castShadow = true; G.add(m, h); return [m, h]; });
  const kasse = new T.Mesh(smelt([del(new T.BoxGeometry(6.4, 1.1, 5), '#8b4a26', [0, .85, 0]), del(new T.BoxGeometry(6.6, .22, 5.2), '#a3182b', [0, 1.45, 0]), del(new T.BoxGeometry(6.6, .22, 5.2), '#5a2c16', [0, .28, 0]), ...[-2.4, 2.4].map(x => del(new T.CylinderGeometry(.28, .2, .4, 14), '#2a1710', [x, .1, 1.8])), ...[.6, 1.2].map((x, i) => del(new T.CylinderGeometry(.2, .2, .22, 18), i ? '#ff4f63' : '#fff2c0', [2.3 + i * .55 - .3, 1.62, 1.8]))]), mat);
  const riller = Array.from({ length: 7 }, (_, i) => del(new T.TorusGeometry(.95 + i * .19, .018, 6, 64), i % 2 ? '#3b3552' : '#2a2540', [0, .09, 0], [1, 1, 1], [Math.PI / 2, 0, 0]));
  const plate = new T.Mesh(smelt([del(new T.CylinderGeometry(2.3, 2.3, .14, 64), '#15121f', [0, 0, 0]), ...riller, del(new T.CylinderGeometry(.78, .78, .17, 40), '#e8213c', [0, .01, 0]), del(new T.BoxGeometry(.9, .03, .16), '#ffffff', [0, .1, .36]), del(new T.CylinderGeometry(.09, .09, .3, 12), '#ffc928', [0, .15, 0])]), mat);
  const arm = new T.Mesh(smelt([del(new T.CylinderGeometry(.3, .36, .5, 20), '#d9d5e8', [0, .1, 0]), del(new T.CylinderGeometry(.075, .075, 2.7, 12), '#f3f0ff', [-.95, .42, .95], [1, 1, 1], [Math.PI / 2, 0, Math.PI / 4]), del(new T.BoxGeometry(.32, .2, .5), '#ffc928', [-1.85, .34, 1.85])]), mat);
  const bord = new T.Group(); plate.position.set(-.5, 1.66, 0); arm.position.set(2.35, 1.55, -1.6); bord.add(kasse, plate, arm); bord.position.set(0, 2.1, -1.6); bord.rotation.x = .62; kasse.castShadow = plate.castShadow = arm.castShadow = kasse.receiveShadow = plate.receiveShadow = true; G.add(bord);
  return {
    spor() { k.kamera([0, 7, 20.5], [0, 3, 0], 38, 2.6); k.rekker(k.liste(), { z: 4.4 }); k.modus('ro'); },
    steg(dt, tid) {
      const n = globalThis.jkNivaa?.() || v.map(() => 0), bass = (n[0] + n[1] + n[2] + n[3]) / 4; puls = Math.max(puls - dt * 3, bass > forrige + .05 ? 1 : 0); forrige += (bass - forrige) * Math.min(1, dt * 5);
      staver.forEach(([m, h], i) => { v[i] = k.mot(v[i], n[Math.round(Math.abs(i - 7.5) - .5) * 2] || 0, dt, 14); const s = .9 + v[i] * 6.6; m.scale.y = s; h.position.y = s + .1; });
      plate.rotation.y -= dt * (n.some(x => x > .02) ? 3.5 : .4); bord.scale.setScalar(1 + puls * .025 * (k.rolig ? 0 : 1));
      if (glad && puls === 1 && !k.rolig) k.liste().forEach((a, i) => { if ((i + Math.floor(tid * 2)) % 3 === 0) a.sk.hoppOpp(3.5); });
    },
    fasit() { k.kamera([0, 6, 19], [0, 3, 0], 38, 1.4); k.rekker(k.liste(), { z: 4.4 }); },
    avslor(S) { glad = 1; k.liste().forEach(a => { a.sk.modus = a.p.pluss > 0 ? 'jubel' : 'dans'; }); k.fest(1); k.konfetti(V3(0, 5, 0), 130); },
  };
};
