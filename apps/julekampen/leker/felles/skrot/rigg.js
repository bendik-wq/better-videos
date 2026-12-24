// Farkostene i 3D: setet, figuren og skrotet på plass i rutene sine. Felles for byggelekene. Kjøres bare i scene.js.
// Ett tegnekall per deltype: lagTegner(k) samler alle delene i bildet, og hver Rigg legger sine egne inn hvert bilde.
import { DELER, RUTER, maal, pakkUt } from './deler.js';
const NOD = { motor: '#e8455a', nese: '#ff9a3a', finne: '#3f7be0', kropp: '#e6c08a', bunn: '#ffc42e', topp: '#8a5cff', joker: '#6a3d9a' };

export function lagTegner(k, plass = 48) {
  const { T, mat, deler: D, del, smelt } = k, I = {}, ny = (geo, n, m = mat, skygge = true) => { const o = new T.InstancedMesh(geo, m, n); o.frustumCulled = false; o.castShadow = o.receiveShadow = skygge; o.count = 0; k.gruppe.add(o); return o; };
  const geo = id => D['skrot_' + id] || (id === 'sete' ? del(new T.BoxGeometry(.96, .9, .8), '#c9343f') : id === 'teip' ? smelt([del(new T.TorusGeometry(.5, .07, 6, 20).rotateY(Math.PI / 2), '#c4ccd8', [0, 0, 0], [1, 1, .9])]) : (([b, h]) => del(new T.BoxGeometry(b * .92, h * .92, .7), NOD[DELER[id].slag]))(maal(id, 'opp'))); // enkle klosser til modellene finnes
  return { start() { for (const o of Object.values(I)) o.count = 0; }, del(id, M) { const o = I[id] ||= ny(geo(id), plass); if (o.count < plass) o.setMatrixAt(o.count++, M); }, slutt() { for (const o of Object.values(I)) { o.visible = o.count > 0; if (o.count) o.instanceMatrix.needsUpdate = true; } } };
}

// Én farkost. (x, y, z) er midten av setet, rot dreiningen i skjermplanet, s størrelsen.
export class Rigg {
  constructor(k, R, a, { figS = .8 } = {}) { Object.assign(this, { k, R, a, figS, x: 0, y: 0, z: 0, rot: 0, s: 1, helling: 0, deler: [], tekst: '', lose: [], ryst: 0, vis: true }); const { T } = k; this.M = new T.Matrix4(); this.L = new T.Matrix4(); this.K = new T.Matrix4(); this.E = new T.Euler(); this.q = new T.Quaternion(); this.v = k.V3(0, 0, 0); this.u = k.V3(1, 1, 1); this.w = k.V3(0, 0, 0); }
  // Midten av en del i farkostens egne ruter
  sted(d) { return [d.x + d.b / 2 - this.R.kj[0] - .5, d.y + d.h / 2 - this.R.kj[1] - 1]; }
  base() { this.E.set(this.helling, 0, this.rot, 'YXZ'); return this.M.compose(this.v.set(this.x, this.y, this.z), this.q.setFromEuler(this.E), this.u.setScalar(this.s)); }
  verden(lx, ly, lz = 0, ut = this.k.V3(0, 0, 0)) { return ut.set(lx, ly, lz).applyMatrix4(this.base()); }
  // Ny tegning fra serveren. Nye deler flyr inn fra punktet fra (verdenskoordinater), og borte deler flyr til punktet til(id). Gir [nye, borte].
  sett(tekst, { fra = null, til = null, straks = false } = {}) {
    if (tekst === this.tekst) return [[], []]; this.tekst = tekst; const igjen = [...this.deler], ny = [], alle = pakkUt(tekst).map(([id, x, y, teip]) => {
      const j = igjen.findIndex(d => d.id === id && d.x === x && d.y === y); if (j >= 0) { const [d] = igjen.splice(j, 1); if (teip && !d.teip) d.teipT = this.k.tid; d.teip = teip; return d; }
      const [b, h] = maal(id, this.R.fram), j2 = igjen.findIndex(d => d.id === id), d = { id, x, y, b, h, teip, inn: straks ? -9 : this.k.tid, fra: null }; if (j2 >= 0) { const [g] = igjen.splice(j2, 1), p = this.sted(g); d.fra = this.verden(p[0], p[1], .8); d.flyttet = 1; } else { d.fra = fra ? fra.clone() : null; ny.push(d); } return d; });
    this.deler = alle; if (til) for (const d of igjen) { const p = this.sted(d); this.lose.push({ id: d.id, b: d.b, h: d.h, p: this.verden(p[0], p[1], 0), t0: this.k.tid, r: this.rot, sn: 5, s: this.s, ...(q => q?.isVector3 || typeof q === 'function' ? { mal: q } : q)(til(d.id)) }); } // til kan også gi { mal, varer, bue, sluttS }
    return [ny, igjen];
  }
  // Del nummer i (rekkefølgen i tegningen) løsner og flyr av gårde med farten (vx, vy). bakke(x, z) gir høyden den lander på.
  mist(i, vx = 0, vy = 0, kraft = 4) { const d = this.deler[i]; if (!d || d.borte) return null; d.borte = true; const p = this.sted(d), P = this.verden(p[0], p[1], 0), r = () => Math.random() - .5; this.lose.push({ id: d.id, b: d.b, h: d.h, p: P, v: this.k.V3(vx * (.6 + Math.random() * .35) + r() * kraft, vy * .7 + Math.random() * kraft, r() * kraft * 1.2), rx: 0, ry: 0, r: this.rot + this.snu(d), wx: r() * 9, wy: r() * 9, w: r() * 14, t0: this.k.tid, s: this.s }); return P; }
  hel() { for (const d of this.deler) d.borte = false; this.lose = []; }
  snu(d) { return this.R.fram === 'hoyre' && !DELER[d.id].o ? -Math.PI / 2 : 0; }
  // Hvor flammen til del i står, og hvilken vei den blåser (verdenskoordinater)
  dyse(i, ut = this.k.V3(0, 0, 0)) { const d = this.deler[i]; if (!d || d.borte) return null; const p = this.sted(d), opp = this.R.fram === 'opp'; return this.verden(p[0] - (opp ? 0 : d.b / 2), p[1] - (opp ? d.h / 2 : 0), 0, ut); }
  steg(dt, tegner, { bakke = () => 0 } = {}) {
    const { k } = this, t = k.tid, klem = k.klem; this.ryst = Math.max(0, this.ryst - dt * 2.4); if (!this.vis) return;
    const B = this.base().clone(), legg = (id, x, y, z, rz, s = 1, rx = 0, ry = 0) => { this.E.set(rx, ry, rz); this.L.compose(this.v.set(x, y, z), this.q.setFromEuler(this.E), this.u.setScalar(s)); tegner.del(id, this.K.multiplyMatrices(B, this.L)); };
    legg('sete', 0, -.5, 0, 0); let i = 0;
    for (const d of this.deler) {
      i++; if (d.borte) continue; const [X, Y] = this.sted(d), snu = this.snu(d), u = (t - d.inn) / .42, dirr = this.ryst * .05; let x = X + Math.sin(t * 71 + i * 2.1) * dirr, y = Y + Math.cos(t * 63 + i * 1.7) * dirr, s = 1, r = snu;
      if (u < 1 && d.fra) { const e = klem(u), g = e * e * (3 - 2 * e), W = this.w.copy(d.fra).applyMatrix4(this.L.copy(B).invert()); x = W.x + (X - W.x) * g; y = W.y + (Y - W.y) * g + Math.sin(e * Math.PI) * 1.6; legg(d.id, x, y, W.z * (1 - g) + Math.sin(e * Math.PI) * 1.4, r + (1 - e) * 5, .5 + .5 * g); continue; } // i lufta fra haugen
      const n = (t - d.inn - (d.fra ? .42 : 0)) / .3; if (n < 1 && n >= 0) s = 1 + Math.sin(n * Math.PI) * .22 * (1 - n); if (n >= 0 && !d.satt) { d.satt = 1; this.klikk?.(d); } legg(d.id, x, y, 0, r, s);
      if (d.teip) { const q = klem((t - (d.teipT ?? -9)) / .3); legg('teip', X, Y, .02, snu + .5, (1.35 - .35 * q) * Math.min(d.b, 1.2)); legg('teip', X, Y, .02, snu - .5, (1.35 - .35 * q) * Math.min(d.b, 1.2)); }
    }
    for (const l of this.lose) { // løse deler: enten på vei til et sted (haugen, tyven) eller på vei mot snøen
      const e = t - l.t0; if (l.mal) { const u = klem(e / (l.varer || .7)), g = u * u * (3 - 2 * u), bue = l.bue || 4; if (u >= 1) { l.ferdig = 1; l.framme?.(l); continue; } l.u = u; const m = l.mal.isVector3 ? l.mal : l.mal(); this.v.copy(l.p).lerp(m, g); this.v.y += Math.sin(u * Math.PI) * bue; this.v.z += Math.sin(u * Math.PI) * bue * .62; l.naa = (l.naa || k.V3(0, 0, 0)).copy(this.v); this.E.set(0, 0, l.r + u * l.sn); this.L.compose(this.v, this.q.setFromEuler(this.E), this.u.setScalar(l.s * (1 + ((l.sluttS ?? .7) - 1) * u))); tegner.del(l.id, this.L); continue; }
      const gulv = bakke(l.p.x, l.p.z) + Math.min(l.b, l.h) * .32 * l.s; if (!l.ro) { l.v.y -= 9 * dt; l.p.addScaledVector(l.v, dt); l.r += l.w * dt; l.rx += l.wx * dt; l.ry += l.wy * dt; if (l.p.y < gulv) { l.p.y = gulv; if (l.v.y < -3) this.dunk?.(l); l.v.y = Math.abs(l.v.y) * (.2 + .5 * DELER[l.id].e); l.v.x *= .62; l.v.z *= .62; l.w *= .5; l.wx *= .4; l.wy *= .4; if (l.v.lengthSq() < .5) l.ro = 1; } }
      this.E.set(l.rx, l.ry, l.r); this.L.compose(l.p, this.q.setFromEuler(this.E), this.u.setScalar(l.s)); tegner.del(l.id, this.L);
    }
    if (this.lose.some(l => l.ferdig)) this.lose = this.lose.filter(l => !l.ferdig);
    this.pilot();
  }
  // Figuren sitter i setet og følger med når farkosten dreier og ruller
  pilot() {
    const { a, k } = this; if (!a) return; const s = this.s * this.figS, o = (this.pil ||= { p: k.V3(0, 0, 0), e: new k.T.Euler() }); a.skala = s; a.sk.rot.scale.setScalar(s); a.sk.fall = 0;
    this.verden(0, -.72, .02, o.p); a.sk.pos.copy(o.p); a.sk.mal.copy(o.p); a.sk.vend = 0; a.sk.rot.rotation.set(this.helling, 0, this.rot, 'YXZ');
  }
}
export const RUTENETT = RUTER;
