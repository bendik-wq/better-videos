// Figurene og alt annet fra Blender. Fargen i hjørnepunktene har bakt skygge i seg, og alfakanalen
// forteller hvor mye punktet lyser selv (1 = ingenting), så hele verden klarer seg med ett materiale.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mat, lys } from './stoff.js';
export { mat, lys };

export const deler = {};
const stjerneForm = (() => { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .5 : 1; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; })();
export const stjerneGeo = new T.ExtrudeGeometry(stjerneForm, { depth: .28, bevelEnabled: true, bevelSize: .1, bevelThickness: .1, bevelSegments: 2 }).translate(0, 0, -.14);
export async function hent(url) {
  const g = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url), les = (a, F) => { for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) F[i * a.itemSize + k] = a.getComponent(i, k); return F; };
  g.scene.updateMatrixWorld(true);
  g.scene.traverse(o => {
    if (!o.isMesh) return; const q = new T.BufferGeometry(), A = o.geometry.attributes; q.setIndex(o.geometry.index);
    for (const n of ['position', 'normal', 'color']) if (A[n]) q.setAttribute(n, new T.BufferAttribute(les(A[n], new Float32Array(A[n].count * A[n].itemSize)), A[n].itemSize));
    if (A.skinIndex) q.userData = { ...o.userData, knokler: les(A.skinIndex, new Uint8Array(A.skinIndex.count * 4)), vekter: les(A.skinWeight, new Float32Array(A.skinWeight.count * 4)) };
    q.applyMatrix4(o.matrixWorld); deler[o.name || o.parent.name] = q;
  });
}
const farge = new T.Color(), M = new T.Matrix4(), Q = new T.Quaternion(), EU = new T.Euler();
// glod > 1 gjør fargen lysere enn hvit, slik at den lyser i bloom.
export function del(geo, hex, p = [0, 0, 0], s = 1, r = [0, 0, 0], glod = 1) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
  const S = Array.isArray(s) ? s : [s, s, s];
  g.applyMatrix4(M.compose(new T.Vector3(...p), Q.setFromEuler(EU.set(...r)), new T.Vector3(...S)));
  farge.set(hex);
  const n = g.attributes.position.count, c = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { farge.toArray(c, i * 4); c[i * 4 + 3] = 1 - (glod - 1) / 3; }
  g.setAttribute('color', new T.BufferAttribute(c, 4));
  return g;
}
export const smelt = deler => { const g = mergeGeometries(deler); deler.forEach(d => d.dispose()); return g; };

// --- Figurene ---
// En figur er to tegnekall: kroppen (med armer og føtter) og hodet (med ansiktet). Begge bøyes av de samme 24 knoklene, som regnes ut rett
// før bildet tegnes. Lekene kan derfor vri indre, hode, av og ah etter steg(), akkurat som før. Knoklene må stå i samme rekkefølge som i modeller/figurer.py.
const HOFTE = 0, TORSO = 1, HODE = 2, AV = 3, UV = 4, AH = 5, UH = 6, BV = 7, BH = 8, IV = 9, LV = 11, NV = 13, YV = 15, MV = 17, MH = 18, MO = 19, MU = 20, DA = 21, DB = 22, SV = 23;
const figMat = lys(new T.MeshStandardMaterial({ vertexColors: true, roughness: .55, metalness: 0 }), .5, { filt: .5, storrelse: 1.35 }); // samme stoff, finere fibre
const figDybde = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); figMat.dispose = figDybde.dispose = () => {}; // deles av alle figurene og ryddes aldri bort med en lek

// Slår sammen delene fra Blender til ett nett for kroppen og ett for hodet. Armen speiles her.
function samle(i, mik) {
  const navn = `f${i}${mik ? 'mik' : ''}`, bygg = (n, l) => deler[n] ||= (() => {
    let nv = 0, ni = 0; for (const [g] of l) { nv += g.attributes.position.count; ni += g.index.count; }
    const p = new Float32Array(nv * 3), N = new Float32Array(nv * 3), c = new Float32Array(nv * 4), b = new Uint8Array(nv * 4), w = new Uint8Array(nv * 4), ix = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let v = 0, t = 0;
    for (const [g, x = 0, y = 0, speil] of l) {
      const A = g.attributes, n = A.position.count, u = g.userData, s = speil ? -1 : 1, q = g.index.array;
      for (let j = 0; j < n; j++) {
        p[(v + j) * 3] = A.position.array[j * 3] * s + x; p[(v + j) * 3 + 1] = A.position.array[j * 3 + 1] + y; p[(v + j) * 3 + 2] = A.position.array[j * 3 + 2]; N[(v + j) * 3] = A.normal.array[j * 3] * s; N[(v + j) * 3 + 1] = A.normal.array[j * 3 + 1]; N[(v + j) * 3 + 2] = A.normal.array[j * 3 + 2];
        for (let k = 0; k < 4; k++) { c[(v + j) * 4 + k] = A.color.array[j * 4 + k]; const o = u.knokler[j * 4 + k]; b[(v + j) * 4 + k] = speil && (o === AV || o === UV) ? o + 2 : o; w[(v + j) * 4 + k] = Math.round(u.vekter[j * 4 + k] * 255); }
      }
      for (let j = 0; j < q.length; j += 3) { ix[t++] = q[j] + v; ix[t++] = q[j + (speil ? 2 : 1)] + v; ix[t++] = q[j + (speil ? 1 : 2)] + v; } v += n;
    }
    const g = new T.BufferGeometry(); g.setIndex(new T.BufferAttribute(ix, 1)); for (const [k, a, z, nm] of [['position', p, 3], ['normal', N, 3], ['color', c, 4], ['skinIndex', b, 4], ['skinWeight', w, 4, true]]) g.setAttribute(k, new T.BufferAttribute(a, z, nm)); g.boundingSphere = new T.Sphere(new T.Vector3(0, 1.05, 0), 1.75); return g;
  })();
  const d = n => deler[`f${i}${n}`]; return [bygg(navn + '_kropp', [[d('k')], ...(d('p') ? [[d('p')]] : []), [d('a'), -.4, .76], mik ? [deler.f0m, .4, .76] : [d('a'), .4, .76, true]]), bygg(`f${i}_hode`, [[d('h')], ...(d('q') ? [[d('q')]] : [])])];
}

// Små 3x4-matriser: tolv tall, kolonne for kolonne.
const m12 = () => new Float64Array(12);
function gang(o, a, b) { // o = a * b
  const a0 = a[0], a1 = a[1], a2 = a[2], a3 = a[3], a4 = a[4], a5 = a[5], a6 = a[6], a7 = a[7], a8 = a[8];
  for (let k = 0; k < 12; k += 3) { const x = b[k], y = b[k + 1], z = b[k + 2]; o[k] = a0 * x + a3 * y + a6 * z; o[k + 1] = a1 * x + a4 * y + a7 * z; o[k + 2] = a2 * x + a5 * y + a8 * z; }
  o[9] += a[9]; o[10] += a[10]; o[11] += a[11]; return o;
}
const fra = (o, { elements: e }) => { o[0] = e[0]; o[1] = e[1]; o[2] = e[2]; o[3] = e[4]; o[4] = e[5]; o[5] = e[6]; o[6] = e[8]; o[7] = e[9]; o[8] = e[10]; o[9] = e[12]; o[10] = e[13]; o[11] = e[14]; return o; };
// Dreining x, så z (z virker først), om et punkt
function dreiXZ(o, x, z, px, py, pz, tx = 0, ty = 0, tz = 0) {
  const a = Math.cos(x), b = Math.sin(x), c = Math.cos(z), d = Math.sin(z); o[0] = c; o[1] = a * d; o[2] = b * d; o[3] = -d; o[4] = a * c; o[5] = b * c; o[6] = 0; o[7] = -b; o[8] = a;
  o[9] = px + tx - (o[0] * px + o[3] * py); o[10] = py + ty - (o[1] * px + o[4] * py + o[7] * pz); o[11] = pz + tz - (o[2] * px + o[5] * py + o[8] * pz); return o;
}
const I_ = m12(), T_ = m12(), H_ = m12(), A_ = m12(), a_ = m12(), b_ = m12(), c_ = m12(), OYNE = [m12(), m12()], ARM = .2; // halve armen: skulder til albue, og albue til hånd

// Tallene fra Blender (øyne, bryn, munn og løse deler) gjøres om til ferdige matriser én gang per figur.
const ansikter = {};
function ansikt(i) {
  return ansikter[i] ||= (() => {
    const u = deler[`f${i}h`].userData, [x, y, z, rx, ry, rz, vri] = u.o, inn = [], ut = [];
    for (const s of [-1, 1]) { const c = Math.cos(s * vri), n = Math.sin(s * vri), A = m12(), B = m12(); A.set([c * rx, 0, -n * rx, 0, ry, 0, n * rz, 0, c * rz, s * x, y, z]); B.set([c / rx, 0, n / rz, 0, 1 / ry, 0, -n / rx, 0, c / rz, 0, 0, 0]); B[9] = -(B[0] * s * x + B[6] * z); B[10] = -y / ry; B[11] = -(B[2] * s * x + B[8] * z); inn.push(A); ut.push(B); }
    const f = (v, r) => Float64Array.from(v || r), m = u.m || [0, .3, .4, .1, 0]; return { inn, ut, b: f(u.b, [x, y + ry * 1.5, z]), mb: m[3], mh: m[4], da: f(u.da, [0, .9, 0]), db: f(u.db, [0, .9, 0]), sv: f(u.sv, [0, .6, .3]), dv: f(u.dv, [1, 1, 1]), bv: u.bv ?? 1, ms: u.ms ?? 1, kjede: !!u.kjede, fr: u.fr || 0, apen: (u.apen || 50) * Math.PI / 180 };
  })();
}

class Skjelett extends T.Skeleton {
  constructor(sk, i) { super(); this.sk = sk; this.d = ansikt(i); this.boneMatrices = new Float32Array(576); this.boneTexture = new T.DataTexture(this.boneMatrices, 12, 12, T.RGBAFormat, T.FloatType); this.boneTexture.needsUpdate = true; }
  ut(k, m) { const B = this.boneMatrices, i = k * 16; B[i] = m[0]; B[i + 1] = m[1]; B[i + 2] = m[2]; B[i + 4] = m[3]; B[i + 5] = m[4]; B[i + 6] = m[5]; B[i + 8] = m[6]; B[i + 9] = m[7]; B[i + 10] = m[8]; B[i + 12] = m[9]; B[i + 13] = m[10]; B[i + 14] = m[11]; B[i + 15] = 1; }
  update() { // kalles av Three.js én gang per tegning, etter at lekene har gjort sitt
    const { sk, d } = this, p = sk.vis, l = sk.los; fra(I_, sk.indre.matrix); fra(a_, sk.torso.matrix); gang(T_, I_, a_); this.ut(TORSO, T_);
    b_.set(I_); const x = p[HX], y = p[HY], z = p[HZ]; b_[9] += I_[0] * x + I_[3] * y + I_[6] * z; b_[10] += I_[1] * x + I_[4] * y + I_[7] * z; b_[11] += I_[2] * x + I_[5] * y + I_[8] * z; this.ut(HOFTE, b_);
    fra(a_, sk.hode.matrix); gang(H_, T_, a_); this.ut(HODE, H_);
    // Armene: hånda ligger alltid på armens egen akse, og albuen bues ut til siden når armen bøyes
    for (let k = 0; k < 2; k++) {
      const o = k ? sk.ah : sk.av, s = k ? 1 : -1, j = k ? P_B : P_A; fra(a_, o.matrix); if (o.scale.x < 0) { a_[0] = -a_[0]; a_[1] = -a_[1]; a_[2] = -a_[2]; } gang(A_, T_, a_);
      const e = o.rotation, egen = Math.max(0, 1 - 2.5 * (Math.abs(e.x - sk.armer[k * 2]) + Math.abs(e.y) + Math.abs(e.z - sk.armer[k * 2 + 1]))); // har leken vridd armen selv, rettes albuen ut, så hånda havner der leken venter den
      const h = p[j + 2] / 2 * egen, c = Math.cos(h), v = -p[j + 3] * s, C = Math.cos(v), S = Math.sin(v), L = 1 + p[j + 4] * egen, st = 1 / Math.sqrt(L);
      for (let n = 0; n < 2; n++) { // overarmen svinger ut fra armens akse, underarmen like mye tilbake: Ry(v) Rx(±h) Ry(-v), strukket L langs armen
        const q = Math.sin(n ? -h : h), e = n ? ARM : 0, bx = s * .4; b_[0] = (C * C + S * S * c) * st; b_[1] = -q * S * st; b_[2] = (S * C * c - S * C) * st; b_[3] = S * q * L; b_[4] = c * L; b_[5] = C * q * L; b_[6] = (S * C * c - S * C) * st; b_[7] = -q * C * st; b_[8] = (S * S + C * C * c) * st;
        b_[9] = (2 * e - .76) * b_[3] - b_[0] * bx; b_[10] = -.76 * b_[4] - b_[1] * bx; b_[11] = (2 * e - .76) * b_[5] - b_[2] * bx; this.ut((k ? AH : AV) + n, gang(c_, A_, b_));
      }
      const f = k ? P_FH : P_FV; dreiXZ(b_, p[f + 3], 0, s * .165, .1, 0, p[f], p[f + 1], p[f + 2]); this.ut(BV + k, gang(c_, I_, b_)); // foten dreier om ankelen
      // Øyet: iris, øvre og nedre lokk ruller inne i en kule som er strukket til øyets form
      const E = gang(OYNE[k], H_, d.inn[k]), gx = p[GX] - s * .09, gy = p[GY]; { const a = Math.cos(gx), b = Math.sin(gx), c = Math.cos(gy), e = Math.sin(gy); b_[0] = a; b_[1] = 0; b_[2] = -b; b_[3] = b * -e; b_[4] = c; b_[5] = a * -e; b_[6] = b * c; b_[7] = e; b_[8] = a * c; b_[9] = b_[10] = b_[11] = 0; gang(c_, b_, d.ut[k]); this.ut(IV + k, gang(a_, E, c_)); }
      const l0 = p[LOKK] + (k ? -1 : 1) * p[LOKKD], lukk = sk.blunk > .01 && p[ULOKK] < 1 ? Math.max(l0, sk.blunk) : l0, op = lukk * (d.apen + .42), ti = p[LOKKV] * s * (1 - .7 * Math.max(0, lukk)); dreiXZ(b_, op, 0, 0, 0, 0); { const c = Math.cos(ti), e = Math.sin(ti); for (let q = 0; q < 9; q += 3) { const u = b_[q], w = b_[q + 1]; b_[q] = c * u - e * w; b_[q + 1] = e * u + c * w; } } gang(c_, b_, d.ut[k]); this.ut(LV + k, gang(a_, E, c_));
      dreiXZ(b_, -Math.max(p[ULOKK] * .85, Math.min(1, lukk) * .68), 0, 0, 0, 0); gang(c_, b_, d.ut[k]); this.ut(NV + k, gang(a_, E, c_));
      const by = p[BRYN] + (k ? -1 : 1) * p[BRYND], B = d.b; dreiXZ(b_, 0, -p[BRYNV] * s, s * B[0], B[1], B[2], Math.max(0, -p[BRYNV]) * s * -.045 * d.bv, by * .06 - Math.max(0, -p[BRYNV]) * .03, -by * .012 + .006 * Math.abs(by)); this.ut(YV + k, gang(c_, H_, b_));
    }
    // Munnen: hjørnene, overleppa og underleppa flyttes hver for seg
    const mb = d.mb, sm = p[SMIL] * d.ms, ap = Math.max(0, p[APEN]), ru = p[RUND], inn = mb * (ru * .26 - Math.max(0, sm) * .20), opp = mb * (sm * (sm < 0 ? .92 : .52) - ap * .10), sj = mb * p[SKJEV] * .35;
    this.flytt(MV, inn, opp + sj); this.flytt(MH, -inn, opp - sj); this.flytt(MO, 0, mb * (ap * .20 + ru * ap * .15 - sm * .16)); this.flytt(MU, 0, -mb * (ap * 1.02 + sm * .16));
    // Løse deler: luetupp eller ører, og skjerfet eller halen
    const e = d.dv, A = d.da, B = d.db, S = d.sv, kj = d.kjede; dreiXZ(b_, l[2] * e[0], -l[0] * e[0] - (kj ? 0 : l[1] * e[1]), A[0], A[1], A[2]); gang(a_, H_, b_); this.ut(DA, a_);
    dreiXZ(b_, l[2] * e[0] * 1.2, -l[0] * e[0] * 1.2 + l[1] * e[1], B[0], B[1], B[2]); this.ut(DB, gang(c_, kj ? a_ : H_, b_)); dreiXZ(b_, -l[5] * e[2], l[3] * e[2], S[0], S[1], S[2]); this.ut(SV, gang(c_, T_, b_)); this.boneTexture.needsUpdate = true;
  }
  flytt(k, x, y) { const z = this.d.mh * y; b_.set(H_); b_[9] += H_[0] * x + H_[3] * y + H_[6] * z; b_[10] += H_[1] * x + H_[4] * y + H_[7] * z; b_[11] += H_[2] * x + H_[5] * y + H_[8] * z; this.ut(k, b_); }
  dispose() { this.boneTexture.dispose(); }
}

// Holdningen er en rad med tall, så overgangen mellom to moduser bare er å gli fra den ene raden til den andre.
const HX = 0, HY = 1, HZ = 2, TX = 3, TY = 4, TZ = 5, LX = 6, LZ = 7, Y = 8, SY = 9, NX = 10, NY = 11, NZ = 12, P_A = 13, P_B = 18, P_FV = 23, P_FH = 27, SMIL = 31, APEN = 32, RUND = 33, BRYN = 34, BRYNV = 35, LOKK = 36, ULOKK = 37, LOKKV = 38, GX = 39, GY = 40, BRYND = 41, SKJEV = 42, LOKKD = 43, N = 44;
const sin = Math.sin, cos = Math.cos, abs = Math.abs, klem = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, puls = (f, w) => { const s = sin(f * w); return s > 0 ? s : 0; };
// arm(p, side, fram, ut, bøy, vri): vinkler. haand(p, side, ut, opp, fram, vri): hånda til et punkt målt fra skulderen, ut = bort fra kroppen.
// De rundeste figurene har tallet fr, som flytter hendene lenger fram så de ikke forsvinner inn i ulla.
const arm = (p, j, x, u, b = .2, v = 0) => { p[j] = x; p[j + 1] = u; p[j + 2] = b; p[j + 3] = v; p[j + 4] = 0; };
let FR = 0;
const haand = (p, j, u, y, z, v = 0) => { z += FR; const c = Math.hypot(u, y, z), l = c / (2 * ARM); p[j] = Math.atan2(-z, -y); p[j + 1] = Math.asin(u / c); p[j + 2] = l < 1 ? 2 * Math.acos(l) : 0; p[j + 3] = v; p[j + 4] = l > 1 ? Math.min(.35, l - 1) : 0; };
const fjes = (p, smil, apen = 0, bryn = 0, brynv = 0, lokk = 0, ulokk = 0, lokkv = 0, rund = 0) => { p[SMIL] = smil; p[APEN] = apen; p[BRYN] = bryn; p[BRYNV] = brynv; p[LOKK] = lokk; p[ULOKK] = ulokk; p[LOKKV] = lokkv; p[RUND] = rund; };
const fot = (p, j, x, y, z, r = 0) => { p[j] = x; p[j + 1] = y; p[j + 2] = z; p[j + 3] = r; };

// Hver modus fyller inn holdningen for tidspunktet f. Alt som ikke nevnes står i ro.
const MODUS = {
  ro(p, f) { // tyngden flyttes fra fot til fot, og blikket vandrer
    const w = sin(f * .55) + .3 * sin(f * 1.31); p[HX] = .026 * w; p[TZ] = -.03 * w; p[NZ] = .045 * w + .02 * sin(f); p[TY] = .05 * sin(f * .4); p[NX] = sin(f * 1.3) * .04; p[NY] = sin(f * .7) * .16; arm(p, P_A, .05 * sin(f * 1.1), .24 + .05 * sin(f * 2), .24); arm(p, P_B, .05 * sin(f * 1.1 + 2), .24 + .05 * sin(f * 2 + .5), .24); fjes(p, .45, .06, .1);
  },
  jubel(p, f) { // hopper, og faller sammen i knærne idet den lander
    const s = abs(sin(f * 6)), l = klem(1 - s * 3), v = sin(f * 3); p[Y] = s * .5; p[SY] = 1 - l * .16 + s * .05; p[TZ] = v * .08; p[NX] = -.16 + l * .2; p[NZ] = -v * .1; const A = 2.5 + sin(f * 12) * .3; arm(p, P_A, -.15 - l * .3, A - l * .45, .3 + l * .8, -1.3); arm(p, P_B, -.15 - l * .3, A - l * .45, .3 + l * .8, -1.3);
    fot(p, P_FV, -.05 * s, 0, .1 * s * v, s * .45); fot(p, P_FH, .05 * s, 0, -.1 * s * v, s * .45); { const glad = klem((v - .1) * 4); fjes(p, 1, .75 + s * .25, .9, .1, .35 * glad, .45 + 1.42 * glad); }
  },
  trist(p, f) { // skuldrene faller, hodet rister sakte
    const p2 = sin(f * 1.1); p[TX] = .2 + .02 * p2; p[HY] = -.015; p[NX] = .34 + .03 * p2; p[NY] = sin(f * 1.6) * .22; p[NZ] = .05 * sin(f * .8); arm(p, P_A, -.1, .06, .1); arm(p, P_B, -.1, .06, .1); fot(p, P_FV, .03, 0, 0, 0); fot(p, P_FH, -.03, 0, 0, 0); fjes(p, -.95, .05, .35, .55, .22, .05, -.42); p[GY] = -.18;
  },
  dans(p, f) { // vugger i takt: hofta ut, motsatt arm opp, og en fot som tripper
    const a = sin(f * 4.2), b = abs(a); p[Y] = b * .10; p[HX] = a * .07; p[HY] = -.03 * (1 - b); p[TZ] = a * .13; p[LZ] = a * .05; p[TY] = sin(f * 2.1) * .22; p[NZ] = -a * .17; p[NX] = -.05 + .07 * (1 - b); p[NY] = sin(f * 2.1) * .15; arm(p, P_A, -.35 - .2 * a, 1.15 + a * .75, .75 - a * .4, 1.1); arm(p, P_B, -.35 + .2 * a, 1.15 - a * .75, .75 + a * .4, 1.1);
    fot(p, P_FV, 0, klem(a) * .07, 0, klem(a) * .35); fot(p, P_FH, 0, klem(-a) * .07, 0, klem(-a) * .35); fjes(p, .95, .28 + .22 * b, .5, .1, 0, .4);
  },
  svart(p, f) { // hånda i været: ferdig!
    const s = sin(f * 5); p[Y] = klem(sin(f * 2.5)) * .03; p[TZ] = -.06; p[TX] = -.04; p[NX] = -.07; p[NZ] = .08; p[NY] = .12; arm(p, P_B, -.1, 2.5 + s * .13, .12 - s * .08, -1.3); p[P_B + 4] = .28; haand(p, P_A, .13, -.27, .1, 1.35); fjes(p, .85, .22, .6, .1, 0, .3); p[GY] = .1;
  },
  dra(p, f) { // hele kroppen i arbeid
    const s = sin(f * 16); p[LX] = .28; p[NX] = -.12 + s * .04; p[TY] = s * .06; arm(p, P_A, -1.2 + s * .6, -.12, .5 - s * .3); arm(p, P_B, -1.2 - s * .6, -.12, .5 + s * .3); fot(p, P_FV, 0, 0, .06, 0); fot(p, P_FH, 0, 0, -.08, .25); fjes(p, -.35, .22, -.3, -.3, .2, .45, .3);
  },
  dukk(p, f) { // gjør seg liten, armene over hodet og øynene igjen
    p[SY] = .72; p[HY] = -.05; p[TX] = .34; p[NX] = .28; p[NZ] = sin(f * 21) * .025; haand(p, P_A, -.06, .33, .2, -1.2); haand(p, P_B, -.06, .33, .2, -1.2); fot(p, P_FV, -.05, 0, .03, 0); fot(p, P_FH, .05, 0, .03, 0); fjes(p, -.55, .12, -.2, .3, .98, .6, 0);
  },
  skrem(p, f, s) { // vettskremt: armene flagrer, øynene er vidåpne
    if (s.nr === 12) return brol(p, f);
    const r = sin(f * 14), t = sin(f * 23); p[Y] = abs(sin(f * 9)) * .09; p[TX] = -.06; p[TZ] = t * .025; p[NX] = -.06 + sin(f * 17) * .05; p[NY] = t * .06; arm(p, P_A, -.35, 1.9 + r * .28, .85 + r * .3, -1.4); arm(p, P_B, -.35, 1.9 - r * .28, .85 - r * .3, -1.4); fot(p, P_FV, -.02, 0, 0, 0); fot(p, P_FH, .02, 0, 0, 0); fjes(p, -.35, .95 + .1 * r, 1.25, .45, -.42, 0, 0, .35);
  },
  prat(p, f, s) { // vertens stemme: munnen følger stavelser, og den ledige hånda forklarer
    const st = abs(sin(f * 8.7)) * (.55 + .45 * sin(f * 2.3 + sin(f * 1.7) * 2)), g = sin(f * 3.1); p[Y] = abs(sin(f * 4.5)) * .03; p[TY] = sin(f * 1.1) * .14; p[TZ] = sin(f * .9) * .05; p[NX] = sin(f * 9) * .035 - .02; p[NY] = sin(f * 1.1) * .22; p[NZ] = sin(f * 1.9) * .07; haand(p, P_A, .16 + .1 * g, -.06 + .12 * g, .26, .5); if (s.mik) haand(p, P_B, -.13, -.03 + .012 * sin(f * 3.7), .46, .5); else haand(p, P_B, .14 - .08 * g, -.1 - .1 * g, .25, .5);
    fjes(p, .55, .1 + .85 * klem(st), .3 + .5 * puls(f, 1.4), .1, 0, .15, 0, .45 * puls(f, 5.3));
  },
  peker(p, f, s) { // hele armen fram, og et lite dytt i sekundet
    const d = Math.pow(puls(f, 3.4), 3); p[TX] = .10 + d * .06; p[TY] = .22; p[HZ] = .02 + d * .03; p[NX] = -.02; p[NY] = -.16; p[NZ] = -.06; arm(p, P_B, -1.5 - d * .06, .06, .16 - d * .16); p[P_B + 4] = .08 + d * .14; haand(p, P_A, .13, -.27, .1, 1.35); fot(p, P_FH, 0, 0, .1, 0); fot(p, P_FV, 0, 0, -.05, 0); fjes(p, .6, .18 + d * .25, .35, -.15, 0, .25); p[BRYND] = .35;
  },
  klapp(p, f) {
    const k = sin(f * 15), u = .10 + klem(k) * .17; p[Y] = abs(sin(f * 7.5)) * .035; p[TZ] = sin(f * 3.7) * .05; p[NZ] = -sin(f * 3.7) * .08; p[NX] = -.04; haand(p, P_A, -.33 + u, -.02, .30, .35); haand(p, P_B, -.33 + u, -.02, .30, .35); fjes(p, 1, .45, .6, .1, 0, .5);
  },
  tenk(p, f) { // hånda under haka, blikket opp i lufta
    const w = sin(f * 1.2); p[TX] = .03; p[TY] = .1; p[HX] = .02; p[NX] = -.10 + .03 * w; p[NY] = -.20 + .05 * sin(f * .5); p[NZ] = .15 + .03 * sin(f * .7); haand(p, P_B, -.19, .06 + .012 * sin(f * 5), .345, .25); haand(p, P_A, -.27, -.23, .24, .7); fot(p, P_FH, .02, 0, 0, puls(f, 5.2) * -.28); fjes(p, -.12, 0, .55, .12, .06, .1, 0, .25); p[BRYND] = .55; p[SKJEV] = .5; p[GX] = .34 + .1 * sin(f * .8); p[GY] = .42;
  },
  ler(p, f) { // rister av latter, bøyer seg og må trekke pusten
    const r = sin(f * 22), b = .5 + .5 * sin(f * 1.7); p[TX] = -.14 + b * .34 + r * .02; p[HY] = abs(sin(f * 11)) * .022; p[NX] = -.22 + b * .16 + r * .05; p[NZ] = sin(f * 1.7) * .13; haand(p, P_A, -.22, -.30 + .01 * r, .27, .8); haand(p, P_B, -.22, -.26 - .01 * r, .29, .8); fjes(p, 1, .85 + .15 * r, .75, .15, .35, 1.87);
  },
  vink(p, f) {
    const v = sin(f * 9); p[TZ] = -.07 + v * .015; p[NZ] = .11 + v * .02; p[NX] = -.03; arm(p, P_B, -.25, 2.35 + v * .28, .55 + v * .25, -1.4); arm(p, P_A, .05, .28, .3); fjes(p, .95, .35, .6, .1, 0, .4); p[Y] = abs(sin(f * 4.5)) * .02;
  },
  sint(p, f) { // nevene knyttet, tramper med den ene foten
    const t = f * 1.15 % 1, l = t < .3 ? sin(t / .3 * Math.PI) : 0, d = t >= .3 && t < .5 ? sin((t - .3) / .2 * Math.PI) : 0, r = sin(f * 31); p[TX] = .15 + d * .05; p[HY] = -.02 * d + .01 * l; p[NX] = .06 + d * .08; p[NY] = r * .018; p[TZ] = l * -.07; arm(p, P_A, .15, .62, 1.0 + d * .15, 1.0); arm(p, P_B, .15, .62, 1.0 + d * .15, 1.0); fot(p, P_FH, 0, l * .13, l * .06, -l * .4); fjes(p, -.7, .14 + .3 * d, -.55, -.75, .18, .3, .5);
  },
  sniker(p, f) { // på tå, hendene foran seg og øynene fra side til side
    const u = sin(f * 1.9); p[HY] = -.02 + .015 * sin(f * 3.8); p[TX] = .24; p[TY] = u * .12; p[NX] = -.13; p[NY] = u * .4; haand(p, P_A, .0, .02 + .02 * sin(f * 3.8), .30, .2); haand(p, P_B, .0, .02 - .02 * sin(f * 3.8), .30, .2); fot(p, P_FV, 0, .03, .03, .42); fot(p, P_FH, 0, .03, -.03, .42); fjes(p, .85, .08, .1, -.42, .24, .35, .28); p[GX] = u * .5; p[SKJEV] = .35;
  },
  baer(p, f) { // noe tungt over hodet
    const s = sin(f * 7); p[SY] = .95; p[TX] = -.03; p[TZ] = sin(f * 2.3) * .03; p[NX] = -.02; p[NZ] = sin(f * 2.3) * .03; arm(p, P_A, -.12, 2.72 + s * .02, .12, -1.4); arm(p, P_B, -.12, 2.72 - s * .02, .12, -1.4); p[P_A + 4] = p[P_B + 4] = .3; fot(p, P_FV, -.04, 0, 0, 0); fot(p, P_FH, .04, 0, 0, 0); fjes(p, -.1, .12, .1, .15, .1, .4);
  },
  sitt(p, f) {
    const s = sin(f * 1.4); p[HY] = -.165; p[TX] = -.07; p[NX] = .02 + s * .02; p[NY] = sin(f * .7) * .18; p[NZ] = sin(f * .5) * .05; haand(p, P_A, .06, -.26, .28, 1.0); haand(p, P_B, .06, -.26, .28, 1.0); fot(p, P_FV, -.03, .02, .27, -1.05 + puls(f, 2.2) * .2); fot(p, P_FH, .03, .02, .27, -1.05 + puls(f + 1.4, 2.2) * .2); fjes(p, .5, .06, .1, 0, .06, .1);
  },
  sover(p, f) { // sitter og duver, med tunge lokk og litt åpen munn
    const s = sin(f * 1.5); p[HY] = -.165; p[TX] = .10 + s * .035; p[TZ] = .06; p[NX] = .24 + s * .06; p[NZ] = .30 + s * .02; arm(p, P_A, -.28, .16, .35); arm(p, P_B, -.28, .16, .35); fot(p, P_FV, -.05, .02, .27, -1.0); fot(p, P_FH, .05, .02, .27, -1.0); fjes(p, .12, .16 + .16 * klem(s), .15, .2, 1, .15, 0, .6);
  },
};
// Kullnissen blir ikke redd, han skremmer: klørne i været, brynene ned og et brøl
function brol(p, f) {
  const r = sin(f * 27), b = .5 + .5 * sin(f * 2.6); p[Y] = abs(sin(f * 5.2)) * .05; p[TX] = .10 + .10 * b; p[TZ] = sin(f * 2.6) * .05; p[HY] = -.03 * b; p[NX] = -.16 + .08 * b + r * .018; p[NZ] = sin(f * 2.6) * .07 + r * .012; arm(p, P_A, -.55 - .25 * b, 2.15 + r * .05, .95 + .2 * b, -1.2); arm(p, P_B, -.55 - .25 * b, 2.15 - r * .05, .95 + .2 * b, -1.2); p[P_A + 4] = p[P_B + 4] = .12;
  fot(p, P_FV, -.05, 0, 0, 0); fot(p, P_FH, .05, 0, 0, 0); fjes(p, .25, 1.05 + .15 * b + .05 * r, -.8, -.48, -.25, 0, .25, .25);
}
export const MODI = Object.keys(MODUS);
const OVERGANG = { skrem: .13, dukk: .14, jubel: .2, sitt: .45, sover: .8, trist: .4, tenk: .34 }, BLIKK = { ro: 1, trist: .4, tenk: .3, prat: .7, sitt: 1, svart: .7, dans: .5, baer: .6, dra: .2, peker: .15, vink: .3, klapp: .4, jubel: .2, sint: .15, skrem: .8 };
const OVERKROPP = { baer: 1, skrem: .75, jubel: .7, sniker: .85, sint: .6, trist: .75, dra: 1, peker: .9, vink: .9, prat: .9, dukk: .8, klapp: .9 }; // hvor mye av modusen som blir igjen i armene når figuren går
const p_ = new Float64Array(N), g_ = new Float64Array(N);

// Hvor et hjørnepunkt havner når knoklene har gjort sitt. Brukes bare når en lek måler figuren, for eksempel med Box3.setFromObject.
const V4 = new T.Vector3(), V5 = new T.Vector3();
function boyd(m, j, v) {
  const { skinIndex: b, skinWeight: w } = m.geometry.attributes, B = m.skeleton.boneMatrices; V4.copy(v); v.set(0, 0, 0);
  for (let n = 0; n < 4; n++) { const u = w.getComponent(j, n); if (u) v.addScaledVector(V5.copy(V4).applyMatrix4(M.fromArray(B, b.getComponent(j, n) * 16)), u); } return v;
}

export class Skikkelse {
  constructor(i, { mik = false } = {}) {
    const [kg, hg] = samle(i, mik), g = () => new T.Group(); this.rot = g(); this.indre = g(); this.torso = g(); this.kropp = g(); this.hode = g(); this.av = g(); this.ah = g(); this.rot.add(this.indre); this.indre.add(this.torso); this.torso.add(this.kropp, this.hode, this.av, this.ah);
    this.hode.position.y = .86; this.av.position.set(-.4, .76, 0); this.ah.position.set(.4, .76, 0); if (!mik) this.ah.scale.x = -1; this.kropp.geometry = deler[`f${i}k`];
    this.skjelett = new Skjelett(this, i); const { rot } = this, kule = this.kule = new T.Sphere(new T.Vector3(0, 1.05, 0), 1.75), nett = (geo, til) => { const m = new T.SkinnedMesh(geo, figMat); m.bindMode = 'detached'; m.skeleton = this.skjelett; m.boundingSphere = kule; m.customDepthMaterial = figDybde; m.castShadow = m.receiveShadow = true; m.updateMatrixWorld = () => { m.matrixWorld.copy(rot.matrixWorld); }; m.applyBoneTransform = (j, v) => boyd(m, j, v); Object.defineProperty(m, 'boundingBox', { get: () => this.boks(m), set() {} }); m.raycast = til === this.hode ? () => {} : (r, ut) => this.treff(m, r, ut); til.add(m); return m; };
    this.nett = [nett(kg, this.kropp), nett(hg, this.hode)];
    this.pos = this.rot.position; this.mal = new T.Vector3(); this.vend = 0; this.modus = 'ro'; this.fase = Math.random() * 6; this.hopp = 0; this.fart = 5; this.fall = 0; this.jord = 0; this.takt = 0; this.trykk = 0; this.hoyde = 0; this.mik = mik; this.nr = i; this.se = null; // se: et punkt figuren skal følge med øynene
    this.vis = new Float64Array(N); this.fra = new Float64Array(N); this.vis[SY] = 1; this.los = new Float64Array(12); this.losV = new Float64Array(12); this.sist = null; this.u = 1; this.gw = 0; this.v = 0; this.sf = [0, 1]; this.klem = 0; this.klemV = 0; this.blunk = 0; this.nesteBlunk = Math.random() * 4; this.nesteBlikk = 0; this.bx = this.by = this.hx = this.hy = this.bxs = this.bys = 0; this.gx = this.gz = NaN; this.anker = new Float64Array(9); this.armer = new Float64Array(4);
  }
  hoppOpp(v = 5) { if (this.hopp <= 0 && !this.fart0) { this.fart0 = v; this.hoyde = .001; } }
  boks(m) { // målene slik figuren står akkurat nå, i rot sine koordinater
    for (const o of [this.indre, this.torso, this.hode, this.av, this.ah]) o.updateMatrix(); this.skjelett.update(); const q = new T.Box3(), v = new T.Vector3(), p = m.geometry.attributes.position; for (let j = 0; j < p.count; j++) q.expandByPoint(boyd(m, j, v.fromBufferAttribute(p, j))); return q;
  }
  treff(m, r, ut) { // et klikk treffer figuren om det treffer eggformen rundt den
    M.copy(this.rot.matrixWorld).invert(); const o = r.ray.clone().applyMatrix4(M), my = this.kule.center.y; o.origin.y = (o.origin.y - my) / 1.1; o.origin.x /= .6; o.origin.z /= .55; o.direction.y /= 1.1; o.direction.x /= .6; o.direction.z /= .55; o.direction.normalize(); const p = o.intersectSphere(new T.Sphere(new T.Vector3(), 1), new T.Vector3()); if (!p) return;
    p.set(p.x * .6, p.y * 1.1 + my, p.z * .55).applyMatrix4(this.rot.matrixWorld); const distance = r.ray.origin.distanceTo(p); if (distance >= r.near && distance <= r.far) ut.push({ distance, point: p, object: m });
  }
  steg(t, dt) {
    const { pos, mal, rot, vis, fra, los, losV, anker } = this, p = p_, f = t + this.fase, k = x => Math.min(1, dt * x); let m = MODUS[this.modus] ? this.modus : 'ro';

    // Flytting, fall og hopp (som før, for lekene regner med tallene)
    const dx = mal.x - pos.x, dz = mal.z - pos.z, d = Math.hypot(dx, dz), gaar = d > .06;
    if (gaar) { const s = Math.min(1, this.fart * dt * (1 + d * .12) / d); pos.x += dx * s; pos.z += dz * s; }
    pos.y += (mal.y - pos.y) * k(7); let slag = 0; if (this.trykk > (this.trykkS || 0) + .02) slag = this.trykk; // en lek har satt trykk: figuren klemmes sammen
    if (this.fall > 0) { this.fallV = (this.fallV || 0) + 22 * dt; this.fall = Math.max(0, this.fall - this.fallV * dt); if (!this.fall) { slag = 1; this.fallV = 0; this.trykk = 1; } }
    if (this.fart0) { this.hoyde += this.fart0 * dt; this.fart0 -= 16 * dt; if (this.hoyde <= 0) { this.hoyde = 0; slag = Math.max(slag, .35 + Math.min(.5, abs(this.fart0) * .06)); this.fart0 = 0; this.trykk = .7; } }
    this.trykk = this.trykkS = Math.max(0, (this.trykk || 0) - dt * 3.5); const luft = (this.hoyde || 0) + this.fall > .02;
    const vinkel = gaar && d > .4 ? Math.atan2(dx, dz) : this.vend, a = ((vinkel - rot.rotation.y + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI, dv = a * k(9); rot.rotation.y += dv;

    // Hvor fort og hvilken vei figuren faktisk flyttet seg, i dens egne retninger
    const sk = rot.scale.x || 1, cy = cos(rot.rotation.y), sy = sin(rot.rotation.y); let ex = (pos.x - this.gx) / sk, ez = (pos.z - this.gz) / sk; this.gx = pos.x; this.gz = pos.z; if (!(ex * ex + ez * ez < 2.2)) ex = ez = 0; const ds = Math.hypot(ex, ez), sx = ex * cy - ez * sy, sz = ex * sy + ez * cy;
    if (dt > 0) this.v += (ds / dt - this.v) * k(9); if (ds > 1e-4) { const q = k(14); this.sf[0] += (sx / ds - this.sf[0]) * q; this.sf[1] += (sz / ds - this.sf[1]) * q; }

    // Holdningen fra modusen, med myk overgang fra den forrige
    p.fill(0); p[SY] = 1; FR = this.skjelett.d.fr; MODUS[m](p, f, this);
    if (m !== this.sist) { if (this.sist) { fra.set(vis); this.u = 0; this.ov = OVERGANG[m] || .27; if (Math.random() < .5) this.nesteBlunk = Math.min(this.nesteBlunk, .06); } this.sist = m; this.nesteBlikk = 0; }
    if (this.u < 1) { this.u = Math.min(1, this.u + dt / this.ov); const u = this.u, e = 1 + 2.1 * (u - 1) ** 3 + 1.1 * (u - 1) ** 2; for (let i = 0; i < N; i++) p[i] = fra[i] + (p[i] - fra[i]) * e; }

    if (slag) this.jord = 1; if (luft || this.jord > 0) { this.jord = luft ? 1 : Math.max(0, this.jord - dt / .42); const j = klem(this.jord * 1.6); p[Y] *= 1 - j * j * (3 - 2 * j); } // småhoppene venter til figuren har landet

    // Gangen: skrittet blir lengre når farten øker, og foten står stille på bakken til den løftes igjen
    const snu = klem(abs(dv) / Math.max(dt, .004) * .22, 0, .7), vil = luft ? 0 : gaar ? 1 : snu; this.gw += (vil - this.gw) * k(vil > this.gw ? 12 : 7);
    if (this.gw > .01) {
      const v = Math.min(12, this.v), snik = m === 'sniker', L = Math.min(1.5, .3 + .12 * v) * (snik ? .8 : 1), R = Math.min(.27, .6 * L), D = R / L; this.takt += Math.PI * ds / L + abs(dv) * 1.5; const g = g_, w = this.takt, G = this.gw, hopp = klem((v - 1.5) / 4), lift = Math.min(.24, .08 + .028 * v) * (snik ? 1.8 : 1), fr = klem(v * .8); g.fill(0);
      for (let i = 0; i < 2; i++) {
        const q = (w / (2 * Math.PI) + i / 2) % 1, j = i ? P_FH : P_FV; let z, y = 0, r; if (q < D) { const u = q / D; z = R - 2 * R * u; r = u < .2 ? -.35 * (1 - u / .2) : u > .6 ? (u - .6) * 1.4 : 0; y = u > .6 ? (u - .6) * .10 : 0; if (snik) r = .4; } else { const u = (q - D) / (1 - D), s = u * u * (3 - 2 * u); z = -R + 2 * R * s; y = sin(u * Math.PI) * lift + .04 * (1 - u); r = .56 + .5 * sin(u * Math.PI) - 1.45 * u * u; }
        z *= fr; g[j] = this.sf[0] * z; g[j + 1] = y; g[j + 2] = this.sf[1] * z; g[j + 3] = r * fr;
      }
      const c = w - Math.PI * D, b = Math.min(.2, .025 + .030 * v), S = Math.min(1.05, .3 + .13 * v); g[HY] = b * (1 - cos(2 * c)) / 2 - .02; g[HX] = -.03 * cos(c) * (1 - hopp * .5); g[TZ] = .075 * cos(c); g[TY] = -.16 * cos(w); g[TX] = Math.min(.3, .03 + .032 * v) * this.sf[1]; g[NX] = -g[TX] * .75 + .05 * cos(2 * c); g[NY] = -g[TY] * .7; g[NZ] = -g[TZ] * .6;
      arm(g, P_A, S * cos(w), .26 + .05 * hopp, .35 + hopp * 1.0); arm(g, P_B, -S * cos(w), .26 + .05 * hopp, .35 + hopp * 1.0); const o = (OVERKROPP[m] || 0) * 1, W = G * (gaar || luft ? 1 : .5), wa = W * (1 - o), wt = W * (1 - o * .5);
      for (let i = 0; i < 3; i++) { p[i] = p[i] * (1 - W) + (g[i] + (i === 1 && m === 'sniker' ? -.03 : 0)) * W; p[TX + i] += (g[TX + i] + p[TX + i] * o * .5 - p[TX + i]) * wt; p[NX + i] += (g[NX + i] - p[NX + i]) * wt * (m === 'ro' ? 1 : .55); } for (let i = P_A; i < P_FV; i++) p[i] += (g[i] - p[i]) * wa; for (let i = P_FV; i < SMIL; i++) p[i] += (g[i] - p[i]) * W; p[Y] *= 1 - W; p[LX] *= 1 - W * .5; p[LZ] *= 1 - W; p[SY] += (1 - p[SY]) * W * .6;
    }
    // I lufta: beina dingler, armene flakser og munnen åpner seg
    const lu = this.lu = (this.lu || 0) + ((luft ? 1 : 0) - (this.lu || 0)) * k(luft ? 14 : 20); if (lu > .01) {
      const s = sin(t * 13 + this.fase), ned = this.fall > .02 ? 1 : klem(-(this.fart0 || 0) * .12 + .3), q = lu * .85, inn = (j, x) => { p[j] += (x - p[j]) * q; }; inn(P_FV + 1, .02); inn(P_FH + 1, .02); inn(P_FV + 2, .07 * s); inn(P_FH + 2, -.07 * s); inn(P_FV + 3, .5 + .25 * s); inn(P_FH + 3, .5 - .25 * s);
      if (!OVERKROPP[m] || this.fall > .02) { for (const j of [P_A, P_B]) { p[j + 1] += (1.3 + ned * .9 + .25 * s - p[j + 1]) * q; p[j] += (-.2 - p[j]) * q; p[j + 2] += (.5 - p[j + 2]) * q; } p[APEN] += (.35 + .45 * ned - p[APEN]) * q; p[LOKK] += (-.3 - p[LOKK]) * q; p[BRYN] += (.9 - p[BRYN]) * q; p[ULOKK] *= 1 - q; }
    }

    // Øynene: små sprang i blikket, blunking i ulik takt, og de ser dit figuren er på vei
    if ((this.nesteBlikk -= dt) < 0) { const s = BLIKK[m] ?? .6; this.nesteBlikk = .6 + Math.random() * 2.4; this.bx = (Math.random() - .5) * .9 * s; this.by = (Math.random() - .5) * .4 * s; this.hx = this.bx * .5; }
    let bx = this.bx + klem(a, -.5, .5) * .9, by = this.by; if (this.se) { const X = this.se.x - pos.x, Z = this.se.z - pos.z, r = Math.hypot(X, Z), v = ((Math.atan2(X, Z) - rot.rotation.y + 3 * Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI, h = Math.atan2(this.se.y - pos.y - 1.3 * sk, r); this.hx = klem(v, -.9, .9) * .7; this.hy = klem(h, -.5, .7) * .6; bx = klem(v - p[NY] * .3, -.6, .6) * .7; by = klem(h, -.5, .5) * .7; } else this.hy = 0;
    this.bxs += (bx - this.bxs) * k(26); this.bys += (by - this.bys) * k(26); this.hxs = (this.hxs || 0) + (this.hx - (this.hxs || 0)) * k(5); this.hys = (this.hys || 0) + (this.hy - (this.hys || 0)) * k(5); p[GX] = klem(p[GX] + this.bxs, -.55, .55); p[GY] = klem(p[GY] + this.bys, -.45, .45); p[NY] += this.hxs * (1 - this.gw * .6); p[NX] -= this.hys;
    if ((this.nesteBlunk -= dt) < 0) { this.bt = (this.bt || 0) + dt / .17; if (this.bt >= 1) { this.bt = 0; this.blunk = 0; this.nesteBlunk = Math.random() < .18 ? .09 : 1.6 + Math.random() * 4.2; } else this.blunk = sin(this.bt * Math.PI) * 1.05; }

    // Treghet: hodet, armene, luetuppen og skjerfet henger etter når kroppen skyter fart, bråstopper eller hopper
    const y = p[Y] + (this.hoyde || 0) + this.fall, inv = dt > .002 ? 1 / dt : 0; if (inv) {
      const s = cy, c = sy, vx = ds < 1e-6 ? 0 : sx * inv, vz = ds < 1e-6 ? 0 : sz * inv, vy = klem((y + p[HY] - anker[3]) * inv, -9, 9), hs = klem((p[NZ] + p[TZ] + p[LZ] - anker[4]) * inv * -.5 + dv * inv * .12, -5, 5), hf = klem((p[NX] + p[TX] + p[LX] - anker[5]) * inv * .5, -5, 5); anker[3] = y + p[HY]; anker[4] = p[NZ] + p[TZ] + p[LZ]; anker[5] = p[NX] + p[TX] + p[LX];
      const rykk = (i, v) => { const q = klem(v - anker[i], -4, 4); anker[i] = v; return q; }, X = rykk(0, vx), Yv = rykk(1, vy), Z = rykk(2, vz), HS = rykk(6, hs), HF = rykk(7, hf), h = Math.min(dt, .034);
      for (let n = dt > .034 ? 2 : 1; n--;) for (let i = 0; i < 9; i++) { const g = i / 3 | 0, w = [11.5, 8, 17][g], ze = [.2, .26, .5][g]; losV[i] += (-w * w * los[i] - 2 * ze * w * losV[i]) * h; los[i] += losV[i] * h; }
      for (let g = 0; g < 3; g++) { const e = g === 2 ? 0 : 1; losV[g * 3] -= (X * .55 + HS * e) * [.9, 1, .55][g]; losV[g * 3 + 1] -= Yv * [.42, .3, .32][g]; losV[g * 3 + 2] -= (Z * .55 + HF * e) * [.9, 1, .55][g]; } for (let i = 0; i < 9; i++) los[i] = klem(los[i], -.5, .5);
    }
    // Strekk og klem med samme volum: lang i spranget, flat idet den lander
    if (slag) this.klemV -= slag * 5.4; { const h = Math.min(dt, .034); for (let n = dt > .034 ? 2 : 1; n--;) { this.klemV += (-330 * this.klem - 15 * this.klemV) * h; this.klem += this.klemV * h; } }
    const fy = this.fall > 0 ? this.fallV || 0 : abs(this.fart0 || 0), strekk = luft ? Math.min(.13, fy * .016) : 0; this.str = (this.str || 0) + (strekk - (this.str || 0)) * k(18); const s1 = klem(1 + this.klem + this.str, .6, 1.3), bred = Math.pow(s1, -.5);

    for (const j of [P_FV, P_FH]) { const r = p[j + 3], n = .08 * cos(r) + (r > 0 ? .225 : -.13) * sin(r) - .08; if (p[j + 1] < n) p[j + 1] = n; } // tå og hæl går aldri gjennom gulvet
    vis.set(p); const HO = p[NX] - los[7] * .9 + los[8] * .35 + this.klem * -.5, ut = los[7] * 1.5, bak = los[8] * 1.2, si = los[6] * .5;
    this.indre.position.y = y; this.kule.center.y = 1.05 + y; this.indre.rotation.set(p[LX], 0, p[LZ]); this.indre.scale.set(bred * (2 - p[SY]) ** .5, s1 * p[SY] + sin(f * 2) * .009, bred * (2 - p[SY]) ** .5);
    { const o = this.torso, X = p[TX] + los[8] * -.12, Yr = p[TY], Z = p[TZ] - los[6] * .12, h = .25, cx = cos(X), sX = sin(X), cY = cos(Yr), sY = sin(Yr), cZ = cos(Z), sZ = sin(Z); o.rotation.set(X, Yr, Z); o.position.set(p[HX] + cY * sZ * h, p[HY] + h - (cx * cZ - sX * sY * sZ) * h, p[HZ] - (sX * cZ + cx * sY * sZ) * h); }
    const r = this.armer; r[0] = p[P_A] - bak; r[1] = si - p[P_A + 1] - ut; r[2] = p[P_B] - bak; r[3] = si + p[P_B + 1] + ut; this.hode.rotation.set(HO, p[NY], p[NZ] - los[6] * .5); this.av.rotation.set(r[0], 0, r[1]); this.ah.rotation.set(r[2], 0, r[3]);
  }
}
