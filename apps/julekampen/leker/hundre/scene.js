// Nissenes eget studio: en svær tretavle med snø og lyspærer, seks plater som snur seg, og lagene bak hver sin pult. Alt er bygget av kode.
import { lagene, tone } from './lag.js';
import { lukket, aapen, maaler, pultskilt } from './flate.js';
const X0 = 60, Z0 = 236, BY = 5.62, BB = 17.8, BH = 5.9, PB = 6.3, PH = 1.5, PX = 5.2, RAD = 1.72;
const rykte = fro => () => (fro = fro * 16807 % 2147483647) / 2147483647;

export default (k, S) => {
  const { T, V3, mat, deler: D } = k, liten = k.kvalitet >= 2, W = new T.Group(), O = new T.Object3D(), C = new T.Color(), rnd = rykte(41), lag = lagene(S), nl = Math.max(2, lag.length); W.position.set(X0, 0, Z0); k.gruppe.add(W);
  const gjemt = (k.gruppe.parent?.children || []).filter(o => o.visible && (o.isReflector || o.type === 'Reflector' || o.isInstancedMesh || (o.isMesh && (o.material === mat || o.material.emissiveMap)))); gjemt.forEach(o => { o.visible = false; });
  const del = k.del, ting = (geo, hvor = W, skygge = true) => { const m = new T.Mesh(geo, mat); m.castShadow = skygge; m.receiveShadow = true; hvor.add(m); return m; };
  const form = (s, w, h, r) => { const x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
  const rund = (w, h, d, r = .2, b = .06, hull) => { const s = form(new T.Shape(), w - 2 * b, h - 2 * b, r); if (hull) s.holes.push(form(new T.Path(), hull[0] + 2 * b, hull[1] + 2 * b, r)); return new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 7 }).translate(0, 0, b - d / 2); };
  const kule = (r, a = 14, b = 10) => new T.SphereGeometry(r, a, b);
  const flate = (b, h, px) => { const c = document.createElement('canvas'); c.width = Math.round(b * px); c.height = Math.round(h * px); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = liten ? 2 : 8; const m = new T.Mesh(new T.PlaneGeometry(b, h), k.lys(new T.MeshStandardMaterial({ map: t, color: '#b2b2b2', emissive: '#ffffff', emissiveMap: t, emissiveIntensity: .34, roughness: .65, transparent: true, alphaTest: .5 }), .08, { stoff: false })); m.userData = { c, x: c.getContext('2d'), t }; return m; };

  // --- Scenen: plankegulv, sceneteppe med stjerner, trær og polkastenger
  { const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); for (let r = 0; r < 16; r++) { let px = -rnd() * 200; while (px < 1024) { const w = 190 + rnd() * 210; x.fillStyle = ['#8c5230', '#96593a', '#81492a', '#9c6240'][Math.floor(rnd() * 4)]; x.fillRect(px, r * 32, w - 2, 30); x.fillStyle = '#00000018'; for (let i = 0; i < 3; i++) x.fillRect(px + rnd() * w * .5, r * 32 + 4 + rnd() * 22, w * .4, 1.5); x.fillStyle = '#4a2512'; x.fillRect(px, r * 32 + 30, w, 2); x.fillRect(px + w - 2, r * 32, 2, 32); px += w; } }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const g = new T.Mesh(new T.PlaneGeometry(48, 24).rotateX(-Math.PI / 2), k.lys(new T.MeshStandardMaterial({ map: t, roughness: .62 }), .1, { stoff: false })); g.position.set(0, 0, 4); g.receiveShadow = true; W.add(g); }
  { const g = new T.PlaneGeometry(50, 19, liten ? 160 : 300, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 3.1) * .42 + Math.sin(x * 7.3 + 1) * .13); } g.computeVertexNormals(); ting(del(g, '#26338a', [0, 8.6, -5.4]), W, false);
    const st = new T.InstancedMesh(k.stjerneGeo, new T.MeshBasicMaterial({ color: new T.Color('#ffd98a').multiplyScalar(1.15), toneMapped: false }), 34); for (let i = 0; i < 34; i++) { O.position.set((i % 17 - 8) * 1.55 + (i > 16 ? .8 : 0) + (rnd() - .5) * .6, 1.5 + rnd() * 11, -4.6); O.rotation.set(0, 0, rnd() * 2); O.scale.setScalar(.09 + rnd() * .12); O.updateMatrix(); st.setMatrixAt(i, O.matrix); } W.add(st); }
  if (D.gran0) for (const [x, z, s] of [[-11.6, -2.4, 1.35], [11.6, -2.4, 1.35], [-14.4, -.6, 1], [14.4, -.6, 1]]) { const m = ting(D.gran0); m.position.set(x, 0, z); m.scale.setScalar(s); }

  // --- Tavla
  const deler = [del(rund(BB - .5, BH - .5, .3, .5, .05), '#6a3a1e', [0, BY, -.35]), del(rund(BB, BH, .95, .75, .12, [BB - 1.05, BH - 1.05]), '#b87038', [0, BY, 0]), del(rund(BB - .72, BH - .72, .3, .5, .05, [BB - 1.0, BH - 1.0]), '#ffc93c', [0, BY, .36])];
  for (let i = 0; i < 34; i++) { const x = -BB / 2 + .35 + i / 33 * (BB - .7), r = .34 + rnd() * .22; deler.push(del(kule(r), '#ffffff', [x, BY + BH / 2 + .02 + Math.sin(i * 1.7) * .05, -.05 + (rnd() - .5) * .3], [1.35, .62, 1.25])); if (i % 2) deler.push(del(new T.ConeGeometry(.07, .22 + rnd() * .34, 7).rotateX(Math.PI), '#d5ebff', [x, BY + BH / 2 - .3, .56])); }
  for (const s of [-1, 1]) { for (let i = 0; i < 9; i++) deler.push(del(new T.CylinderGeometry(.27, .27, .34, 18), i % 2 ? '#fff6ea' : '#d42a40', [s * 7.6, .17 + i * .33, -.1], 1, [0, 0, .12 * s])); deler.push(del(kule(.62), '#ffffff', [s * 7.6, .05, .1], [1.5, .5, 1.1])); for (const y of [-1, 1]) deler.push(del(k.stjerneGeo, '#ffd257', [s * (BB / 2 - .28), BY + y * (BH / 2 - .28), .52], .27, [0, 0, .2 * s])); }
  deler.push(del(new T.CylinderGeometry(RAD + .16, RAD + .16, .5, 48).rotateX(Math.PI / 2), '#8a4a22', [0, BY, .1]), del(new T.TorusGeometry(RAD + .06, .13, 12, 60), '#ffc93c', [0, BY, .38]), del(kule(.5), '#ffffff', [0, BY + RAD + .12, .2], [1.9, .5, .9]), del(kule(.36), '#ffffff', [.75, BY + RAD - .06, .25], [1.5, .5, .9]), del(kule(.36), '#ffffff', [-.75, BY + RAD - .06, .25], [1.5, .5, .9]));
  ting(k.smelt(deler));
  const pMat = new T.MeshBasicMaterial({ toneMapped: false }), paa = new T.Color('#ffcf73').multiplyScalar(2.3), av = new T.Color('#6a3b14'), kant = []; { const w = BB / 2 - .28, h = BH / 2 - .28; for (let i = 0; i < 22; i++) for (const s of [-1, 1]) kant.push([-w + .8 + i / 21 * (2 * w - 1.6), BY + s * h]); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) kant.push([s * w, BY - h + .85 + i / 5 * (2 * h - 1.7)]); }
  const perler = (l, r, z) => { const m = new T.InstancedMesh(kule(r, 10, 8), pMat, l.length); l.forEach(([x, y], i) => { O.position.set(x, y, z); O.rotation.set(0, 0, 0); O.scale.setScalar(1); O.updateMatrix(); m.setMatrixAt(i, O.matrix); m.setColorAt(i, paa); }); W.add(m); return m; }, ramme = perler(kant, .12, .55), klokke = perler(Array.from({ length: 24 }, (_, i) => { const a = Math.PI / 2 - (i + .5) / 24 * Math.PI * 2; return [Math.cos(a) * RAD * .86, BY + Math.sin(a) * RAD * .86]; }), .095, .46);
  const skive = flate(RAD * 2, RAD * 2, liten ? 110 : 160); skive.position.set(0, BY, .37); W.add(skive);

  // --- Platene
  const kropp = del(rund(PB, PH, .26, .34, .06), '#fff3dc'), px = liten ? 100 : 170, plater = Array.from({ length: 6 }, (_, i) => {
    const g = new T.Group(); g.position.set(i < 3 ? -PX : PX, BY + (1 - i % 3) * 1.63, .28); W.add(g); ting(kropp, g); const f = flate(PB - .04, PH - .04, px), b = flate(PB - .04, PH - .04, px); f.position.z = .135; b.geometry.rotateX(Math.PI); b.position.z = -.135; g.add(f, b); const { x, c, t } = f.userData; lukket(x, 0, 0, c.width, c.height, i + 1); t.needsUpdate = true;
    return { i, g, b, l: -2, vil: 0, a: 0, fra: 0, t0: -9, d: 0, ny: null };
  });
  const male = (p, d) => { const { x, c, t } = p.b.userData, a = k.spillere.get(d[3]); x.clearRect(0, 0, c.width, c.height); aapen(x, 0, 0, c.width, c.height, d, d[2] >= 0 ? lag[d[2]].farge : '#6b7396', a ? a.p.navn + (d[4] ? ' med nissehjelp' : '') : ''); t.needsUpdate = true; };
  let sisteSnu = -9; const snu = (p, d) => { // hver plate får sitt eget lille øyeblikk
    const l = d ? d[2] : -2; if (l === p.l) return; const var_ = p.l; p.l = l; p.d = d; p.t0 = sisteSnu = Math.max(k.tid, sisteSnu + (d ? .22 : .07)); p.fra = p.vil; p.vil += d && var_ === -2 ? Math.PI : d ? Math.PI * 2 : Math.PI; if (d && var_ === -2) male(p, d); else p.ny = d; p.smell = !!d;
  };
  const punkt = p => V3(X0 + p.g.position.x, p.g.position.y, Z0 + .8);

  // --- Pultene og trappene til lagene
  const plass = nl === 2 ? [[-5.3, 6.9], [5.3, 6.9]] : nl === 3 ? [[-6.95, 3.6], [-3.0, 3.6], [5.3, 6.9]] : [[-6.95, 3.6], [-3.0, 3.6], [3.0, 3.6], [6.95, 3.6]], stand = plass.slice(0, nl).map(([x, b], i) => {
    const f = lag[i]?.farge || '#2b66cf', g = new T.Group(); g.position.set(x, 0, 2.5); g.rotation.y = -Math.sign(x) * .1; W.add(g); const s = [del(rund(b, .34, 1.5, .1, .06), tone(f, -.35), [0, .17, .1]), del(rund(b, .92, 1.5, .1, .06), tone(f, -.45), [0, .46, -1.2]), del(rund(b, 1.5, 1.5, .1, .06), tone(f, -.55), [0, .75, -2.5])];
    s.push(del(rund(b, 1.12, .8, .22, .08), f, [0, .56, 1.75]), del(rund(b + .3, .17, 1.05, .08, .06), '#fff3dc', [0, 1.17, 1.75]), del(rund(b - .1, .1, .84, .04, .03), '#ffc93c', [0, .1, 1.77])); for (let j = 0; j < b * 1.6; j++) s.push(del(kule(.14 + rnd() * .1), '#ffffff', [-b / 2 + rnd() * b, .03, 2.25 + rnd() * .15], [1.6, .55, 1])); for (const e of [-1, 1]) s.push(del(kule(.17), '#ffc93c', [e * (b / 2 + .02), 1.36, 1.95]));
    ting(k.smelt(s), g); const sk = flate(b - .35, .84, liten ? 95 : 150); sk.position.set(0, .61, 2.165); g.add(sk); return { i, x, b, f, g, sk, pot: 0, sum: 0, vist: '', mynt: 0 };
  });
  const mynt = del(new T.LatheGeometry([[0, -.06], [.265, -.06], [.285, -.045], [.285, .04], [.265, .065], [.2, .065], [.19, .05], [0, .05]].map(([x, y]) => new T.Vector2(x, y)), 20), '#ffc93c'), MAKS = 40, haug = new T.InstancedMesh(mynt, mat, MAKS * nl); haug.castShadow = true; haug.count = 0; haug.frustumCulled = false; W.add(haug); let haugN = '';
  const paaPult = s => s.g.localToWorld(V3(0, 1.4, 1.8)), sidenAv = new Map();
  function plasser(naa) {
    lag.forEach((l, i) => {
      const s = stand[i], A = l.p.map(p => k.spillere.get(p)).filter(Boolean), n = A.length, per = Math.max(1, n <= Math.floor(s.b / 1.05) ? n : Math.min(n, Math.ceil(n / Math.min(3, Math.ceil(n / Math.floor(s.b / .92)))))), str = n <= 4 ? 1.02 : per * 1.2 <= s.b ? .95 : Math.max(.6, s.b / per / 1.12);
      A.forEach((a, j) => { const r = Math.floor(j / per), m = Math.min(per, n - r * per), dx = Math.min(1.75, (s.b - .5) / Math.max(1, m)), p = s.g.localToWorld(V3((j % per - (m - 1) / 2) * dx, [.34, .92, 1.5][r] ?? 1.5, [.15, -1.15, -2.4][Math.min(2, r)])); a.sk.mal.copy(p); if (naa || a.sk.pos.distanceTo(p) > 6) a.sk.pos.copy(p); a.sk.vend = s.g.rotation.y; a.skala = str; a.sk.fart = 6; a.visSkilt = nl === 2 && n <= 7 && per === n; a.loft = n > 3 && j % 2 ? .44 : 0; sidenAv.set(a.p.pid, i); });
    });
  }
  const nisse = k.figur(0); nisse.rot.scale.setScalar(1.3); nisse.pos.set(X0, 0, Z0 + 3.2); nisse.mal.copy(nisse.pos); let nisseTil = 0; const nisseGjor = (m, sek) => { nisse.modus = m; nisseTil = k.tid + sek; };

  // --- Bobler over hodet: det du gjettet, og dommen
  const bobler = [], kast = b => { k.gruppe.remove(b.s); b.s.material.map.dispose(); b.s.material.dispose(); };
  function boble(a, t, bom) {
    const gml = bobler.findIndex(b => b.a === a); if (gml >= 0) kast(bobler.splice(gml, 1)[0]); if (bobler.length >= 5) kast(bobler.shift());
    const c = document.createElement('canvas'), x = c.getContext('2d'), f = '800 44px Figtree,sans-serif', f2 = "400 34px 'Titan One',sans-serif"; x.font = f; c.width = Math.ceil(Math.max(x.measureText(t).width, bom ? 235 : 0)) + 56; c.height = bom ? 124 : 84; x.fillStyle = bom ? '#fff' : '#ffc928'; x.beginPath(); x.roundRect(3, 3, c.width - 6, c.height - 22, 32); x.fill(); x.beginPath(); x.moveTo(c.width / 2 - 15, c.height - 21); x.lineTo(c.width / 2, c.height - 2); x.lineTo(c.width / 2 + 15, c.height - 21); x.fill(); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#1c1430'; x.font = f; x.fillText(t, c.width / 2, 34); if (bom) { x.fillStyle = '#c2182f'; x.font = f2; x.fillText('Null nisser!', c.width / 2, 78); }
    const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: tx, depthWrite: false, depthTest: false, fog: false, toneMapped: false })); s.renderOrder = 9; s.layers.set(1); k.gruppe.add(s); bobler.push({ a, s, u: 0, b: c.width / 112, h: c.height / 112 });
  }
  const senere = [], om = (s, f) => senere.push([k.tid + s, f]), kam = (p, l, fov, tr) => k.kamera([X0 + p[0], p[1], Z0 + p[2]], [X0 + l[0], l[1], Z0 + l[2]], fov, tr);
  const lampe = x => [X0 + Math.sign(x) * 13, 12, Z0 + 9]; // lampene står foran og utenfor bildet, så strålen ikke blender tavla
  let lysTil = 0, fase = '', m0 = null, F = null, pott = 0, pottVist = '', lysN = -1, takt = -1; const lys = { himmel: .42, mane: 1.4, front: .5, varm: 165, kant: 2, varmFarge: '#ffc58a', varmPos: [X0, 8.5, Z0 + 9], miljo: .45 };
  const lagA = i => (lag[i]?.p || []).map(p => k.spillere.get(p)).filter(Boolean), alle = (i, mo) => lagA(i).forEach(a => { a.sk.modus = mo; });
  function nyFase(f, m) {
    fase = f; const hold = () => { k.lyskaster(0, null); k.lyskaster(1, null); };
    if (f === 'lag') { kam([0, 5.3, 20.6], [0, 4.5, 0], 36.5, 1.6); nisseGjor('prat', 4); k.liste().forEach(a => { a.sk.modus = 'dans'; }); }
    if (f === 'svar') { kam([0, 5.6, 19.8], [0, 4.5, 0], 36.5, 2); k.stemning('vanlig'); hold(); nisseGjor('prat', 2.6); k.liste().forEach(a => { a.sk.modus = 'ro'; }); }
    if (f === 'tyv') { const s = stand[m.tyv], o = stand[m.off]; kam([s.x * .12, 5.5, 19.4], [s.x * .05, 4.5, 0], 36.5, 1.6); k.stemning('ran'); alle(m.off, 'skrem'); alle(m.tyv, 'prat'); k.lyskaster(0, s.g.localToWorld(V3(0, .4, .2)), { farge: '#ffe2a0', styrke: .7, bredde: 2.9, fra: lampe(s.x) }); k.lyskaster(1, o.g.localToWorld(V3(0, .4, .2)), { farge: '#ff6a5a', styrke: .4, bredde: 2.6, fra: lampe(o.x) }); nisseGjor('skrem', 1.5); k.slag(.6); }
    if (f === 'ran') { kam([0, 5, 19], [0, 4.2, 0], 36.5, 2.4); k.stemning('fest'); alle(m.tyv, 'jubel'); alle(m.off, 'trist'); hold(); }
    if (f === 'vis') { kam([0, 5.8, 19.6], [0, 4.75, 0], 36.5, 2); k.stemning('vanlig'); hold(); if (m.stjal) return; const b = m.pot.indexOf(Math.max(...m.pot)); k.liste().forEach(a => { a.sk.modus = 'ro'; }); if (m.pot[b]) alle(b, 'jubel'); }
    if (f === 'slutt') { k.stemning('spenn'); nisseGjor('prat', 2); }
  }
  const visPlater = pl => { const n = pl.every(p => !p); plater.forEach((p, i) => { if (n || pl[i]) snu(p, pl[i]); }); };
  return {
    spor(S, skifte) { plasser(skifte); kam([0, 5.3, 20.6], [0, 4.5, 0], 36.5, 1.6); if (skifte) k.klippTil(); },
    ramme(m) {
      m0 = m; if (m.f !== fase) { nyFase(m.f, m); plasser(); } visPlater(m.pl);
      for (const h of m.h) {
        const a = h.p && k.spillere.get(h.p);
        if (h.t === 'treff') { const p = plater[h.i], s = stand[h.l]; if (a) { a.sk.hoppOpp(9); if (fase === 'svar') { k.lyskaster(0, a, { farge: tone(s.f, .55), styrke: .7, bredde: 1.2, fra: lampe(s.x) }); lysTil = k.tid + 1.3; } boble(a, 'Ja!', false); } nisseGjor('jubel', 1.2); k.slag(.35 + (5 - h.i) * .07); om(.35, () => { k.sprut(punkt(p), 46, { farger: [s.f, '#ffd257', '#ffffff'], fart: 6, opp: 3, liv: 1.2, spre: 2.6, glod: 1.5 }); k.mynter(punkt(p), paaPult(s), Math.min(16, 5 + Math.ceil(h.v / 6)), { tid: .8, hoyde: 1, mellom: .04, spre: 1.4 }); }); }
        if (h.t === 'bom' && a) { boble(a, h.x, true); a.sk.trykk = .8; if (nisse.modus !== 'jubel') nisseGjor('trist', .9); }
        if (h.t === 'hei' && a) a.sk.hoppOpp(7);
        if (h.t === 'siste') { k.slag(.5); for (const p of plater) if (p.l === -2) k.sprut(punkt(p), 26, { farger: ['#ffd257', '#fff2c0'], fart: 4, opp: 2, liv: .9, spre: 3, glod: 2 }); }
        if (h.t === 'ran') { const fra = stand[h.fra], til = stand[h.til]; k.rist(.7); k.slag(1); om(.15, () => { k.mynter(paaPult(fra), paaPult(til), 46, { tid: 1.1, hoyde: 3.4, mellom: .035, spre: 1.7, str: .72 }); }); om(1.5, () => k.konfetti(paaPult(til).add(V3(0, 1.4, -.5)), 110)); if (a) om(.1, () => a.sk.hoppOpp(11)); nisseGjor('jubel', 2.4); }
        if (h.t === 'trygt') { alle(h.l, 'jubel'); k.konfetti(paaPult(stand[h.l]).add(V3(0, 1.2, -.5)), 60); }
        if (h.t === 'nytt') { k.slag(.4); haugN = ''; }
      }
    },
    fasit(S, skifte) {
      F = S.fasit; fase = 'fasit'; plasser(skifte); visPlater(F.pl); k.lyskaster(0, null); k.lyskaster(1, null); for (const b of bobler.splice(0)) kast(b); const s = stand[F.v];
      if (s) { kam([s.x * .66, 3.6, 16.4], [s.x * .62, 2.35, 0], 36.5, 1.5); lag.forEach((_, i) => alle(i, i === F.v ? 'jubel' : 'trist')); k.stemning('fest'); k.fest(1); k.slag(1); k.konfetti(paaPult(s).add(V3(0, 1.5, -.5)), 150); om(.9, () => { for (const d of [-2.5, 2.5]) k.konfetti(paaPult(s).add(V3(d, 1.5, -.5)), 70); }); } else { kam([0, 4.3, 20.6], [0, 3.3, 0], 36.5, 1.6); k.liste().forEach(a => { a.sk.modus = 'dans'; }); }
      nisseGjor('jubel', 8); if (skifte) k.klippTil();
    },
    steg(dt, tid) {
      for (let i = senere.length - 1; i >= 0; i--) if (tid >= senere[i][0]) senere.splice(i, 1)[0][1](); if (lysTil && tid > lysTil) { lysTil = 0; if (fase === 'svar') k.lyskaster(0, null); }
      if (tid > nisseTil) nisse.modus = 'ro'; nisse.steg(tid, dt);
      for (const p of plater) { // platene snur seg med et lite kast framover
        const u = k.klem((tid - p.t0) / .62), e = u < 1 ? 1 - (1 - u) ** 3 * Math.cos(u * 4.2) : 1; if (p.ny !== null && u > .3) { if (p.ny) male(p, p.ny); p.ny = null; } p.g.rotation.x = -(p.fra + (p.vil - p.fra) * e); p.g.position.z = .28 + Math.sin(u * Math.PI) * 1.05; const vent = p.l === -2 && fase === 'tyv' ? 1 + Math.sin(tid * 8 + p.i) * .022 : 1; p.g.scale.setScalar(vent);
      }
      // Potten i midten og pærene som teller ned
      const m = m0, ran = !F && (fase === 'tyv' || fase === 'ran'), vil = F ? F.sum[F.v] ?? Math.max(...F.sum) : !m ? 0 : fase === 'tyv' ? m.pot[m.off] : fase === 'ran' ? m.stjal : m.pot.reduce((a, b) => a + b, 0); pott += (vil - pott) * Math.min(1, dt * 7); if (Math.abs(vil - pott) < .6) pott = vil;
      const v = [Math.round(pott), ran, m?.q, !!F].join(); if (v !== pottVist) { pottVist = v; const { x, c, t } = skive.userData; x.clearRect(0, 0, c.width, c.height); maaler(x, c.width / 2, c.height / 2, c.width / 2, { pott: Math.round(pott), ganger: F || !m || fase === 'lag' ? 0 : m.q + 1, ran, over: F ? (F.v < 0 ? 'UAVGJORT' : 'VINNER') : ran ? 'STÅR PÅ SPILL' : 'POTTEN' }); t.needsUpdate = true; } skive.scale.setScalar(ran ? 1 + Math.sin(tid * 9) * .025 : 1);
      const n = !F && m && (fase === 'svar' || fase === 'tyv') ? Math.ceil(m.u / Math.max(1, m.v) * 24) : 24; if (n !== lysN) { lysN = n; for (let i = 0; i < 24; i++) klokke.setColorAt(i, i >= 24 - n ? (n < 7 ? C.set('#ff5a3c').multiplyScalar(2) : paa) : av); klokke.instanceColor.needsUpdate = true; }
      const b = Math.floor(tid * (ran || F ? 7 : 3)); if (b !== takt && !(k.rolig && takt >= 0)) { takt = b; for (let i = 0; i < kant.length; i++) ramme.setColorAt(i, (i + (i >> 1) + b) % 3 ? paa : ran ? C.set('#ff3a2a').multiplyScalar(1.6) : av); ramme.instanceColor.needsUpdate = true; }
      // Skiltene og mynthaugene på pultene
      let ny = ''; for (const s of stand) { const sm = F ? F.sum[s.i] : m ? m.sum[s.i] : 0, pt = F || !m ? 0 : m.pot[s.i]; s.sum += (sm - s.sum) * Math.min(1, dt * 6); s.pot += (pt - s.pot) * Math.min(1, dt * 5); if (Math.abs(sm - s.sum) < .6) s.sum = sm; if (Math.abs(pt - s.pot) < .6) s.pot = pt; const h = Math.round(s.sum) + '|' + Math.round(s.pot); if (h !== s.vist && lag[s.i]) { s.vist = h; const { x, c, t } = s.sk.userData; x.clearRect(0, 0, c.width, c.height); pultskilt(x, 0, 0, c.width, c.height, { navn: lag[s.i].navn, farge: s.f, sum: Math.round(s.sum), pot: Math.round(s.pot) }); t.needsUpdate = true; } s.mynt = Math.min(MAKS, Math.round(F ? s.sum / 7 : s.pot / 2 / ((m?.q || 0) + 1))); ny += s.mynt + '|'; }
      if (ny !== haugN) { haugN = ny; let j = 0; for (const s of stand) for (let i = 0; i < s.mynt; i++) { const st = i % 10, y = Math.floor(i / 10), sp = (s.b - 1) / 9; O.position.copy(s.g.localToWorld(V3((st - 4.5) * sp + Math.sin(i * 7) * .03, 1.32 + y * .115, 1.78 + Math.sin(i * 5) * .03))).sub(W.position); O.rotation.set(0, i, 0); O.scale.setScalar(1); O.updateMatrix(); haug.setMatrixAt(j++, O.matrix); } haug.count = j; haug.instanceMatrix.needsUpdate = true; }
      for (let i = bobler.length - 1; i >= 0; i--) { const q = bobler[i], a = q.a; q.u += dt; if (q.u > 1.9 || !k.spillere.has(a.p.pid)) { kast(q); bobler.splice(i, 1); continue; } const s = .74 * k.sprett(k.klem(q.u / .3)) * (q.u > 1.7 ? (1.9 - q.u) * 5 : 1); q.s.scale.set(q.b * s, q.h * s, 1); q.s.position.set(a.sk.pos.x, a.sk.pos.y + 2.55 * (a.skala || 1) + (a.visSkilt ? .5 + (a.loft || 0) : 0) + (a.sk.hoyde || 0) + q.u * .08, a.sk.pos.z + .5); }
    },
    rydd() { gjemt.forEach(o => { o.visible = true; }); for (const b of bobler) kast(b); },
    lys,
  };
};
