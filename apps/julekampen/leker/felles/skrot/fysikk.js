// Skrotfysikken: én stiv kropp i to dimensjoner, satt sammen av deler med masse, skyv, luftmotstand, sprett og friksjon.
// Serveren, TV-en og mobilen regner ut nøyaktig den samme turen hver for seg: alt er pluss, minus, gange, dele og kvadratrot (egne sin og cos), og all tilfeldighet kommer fra ett frø.
import { DELER, maal, sitter } from './deler.js';
const PI = Math.PI, TO = 2 * PI, H2 = PI / 2;
export const sin = v => { let x = v - Math.round(v / TO) * TO; if (x > H2) x = PI - x; else if (x < -H2) x = -PI - x; const q = x * x; return x * (1 - q / 6 * (1 - q / 20 * (1 - q / 42 * (1 - q / 72 * (1 - q / 110))))); }, cos = v => sin(v + H2);
export const trekning = fro => () => { fro = fro + 0x6D2B79F5 | 0; let t = Math.imul(fro ^ fro >>> 15, 1 | fro); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const G = 9, LUFT = .07, DT = 1 / 120, HZ = 60, PILOT = 10; // målestokk: én rute er én enhet i scenen, og to meter på skiltene
const klem = (x, a, b) => x < a ? a : x > b ? b : x;
export const SEKK = ['rakett', 'helium', 'fjaer', 'kull']; // det som kan ligge i Kullnissens sekk

// R: byggetegningen (RUTER.rakett …), f: farkosten [[id, x, y, teip]]. o: { fro, x, y, rot, fart, skinne, turbo: [sekunder], vind, bakke, maks, trygg }
// Gir { n, X, Y, R (60 bilder i sekundet, setets midtpunkt og dreining), hend: [[t, type, …]], tid, slutt, topp, land }.
// vann: (x, sekund) → vannflata. Da flyter farkosten i stedet for å treffe bakken (skrotflåten).
// kurve: [vinkel, lengde] retter ut skinna mot slutten, og sats: sekundet spilleren satset (skihopp).
// Hendelser: synk · hopp · sats prosent · tenn i · slukk i · av i (delen falt av) · smell i · sekk i hva · turbo · bakke styrke x · stopp
export function kjor(R, f, o = {}) {
  const { fro = 1, x: x0 = 0, y: y0 = 0, rot = 0, fart = 9, skinne = 7, turbo = [], vind = 0, bakke = null, maks = 16, trygg = false, lim = 1, kurve = null, sats = null, kick = 8, vann = null } = o, ekte = trekning(fro), rnd = trygg ? () => (ekte(), .5) : ekte, opp = R.fram === 'opp', kx = R.kj[0] + .5, ky = R.kj[1] + 1, hend = [];
  // Delene. Nummer 0 er setet med figuren.
  const P = [{ X: 0, Y: 0, hw: .5, hh: 1, m: PILOT, cf: opp ? 1 : 1.8, cs: opp ? 1.1 : .6, flyt: 1.6, nese: 1.1, e: .3, mu: .3, feste: 1e9, F: 0, loft: 0, seil: 0, paa: true }, ...f.map(([id, x, y, teip]) => {
    const q = DELER[id], [b, h] = maal(id, R.fram), snudd = !opp && q.o, a = rnd(), c = rnd(), s = rnd(), z = rnd(), z2 = rnd(); // alltid like mange trekninger per del
    const p = { id, X: x + b / 2 - kx, Y: y + h / 2 - ky, hw: b / 2, hh: h / 2, m: q.m, cf: snudd ? q.h : q.cf, cs: snudd ? Math.max(q.cs, .5 * q.b) : q.cs, flyt: q.flyt, nese: q.nese, e: q.e, mu: q.mu, feste: (teip ? 3 : 1) * q.feste * lim * (.72 + .56 * s), F: (q.F || 0) * (.94 + .12 * a), loft: q.loft || 0, seil: q.seil || 0, puls: q.puls, t0: .02 + .1 * c, T: q.T || 0, smell: -1, paa: true };
    if (q.fare && !trygg && z < q.fare) p.smell = p.t0 + .25 + z2 * (q.T - .35);
    if (id === 'sekk') { p.i = trygg ? -1 : Math.floor(z * 3.999); if (p.i === 0) { p.F = 560; p.T = 1.7; p.t0 = .3; } else if (p.i === 1) p.loft = 95; else if (p.i === 2) { p.e = 1.05; p.feste *= 3; } else if (p.i === 3) p.m = 20; }
    return p; })];
  let M, cx, cy, I; // samlet masse, tyngdepunkt og treghet
  function regn() {
    M = cx = cy = I = 0; for (const p of P) if (p.paa) { M += p.m; cx += p.m * p.X; cy += p.m * p.Y; } cx /= M; cy /= M;
    for (const p of P) { if (!p.paa) continue; const a = p.X - cx, b = p.Y - cy; I += p.m * (a * a + b * b + (p.hw * p.hw + p.hh * p.hh) / 3); p.rx = a; p.ry = b;
      let foran = null, best = -1e9; for (const q of P) if (q.paa && q !== p) { const fr = opp ? q.Y - p.Y : q.X - p.X, over = opp ? Math.min(p.X + p.hw, q.X + q.hw) - Math.max(p.X - p.hw, q.X - q.hw) : Math.min(p.Y + p.hh, q.Y + q.hh) - Math.max(p.Y - p.hh, q.Y - q.hh); if (fr > .4 && over > .3 && fr > best) { best = fr; foran = q; } } // det forreste som skygger for vinden
      p.kf = p.cf * (foran ? .4 * foran.nese : p.nese); }
  }
  regn(); let c = cos(rot), s = sin(rot), th = rot, w = 0, fx = opp ? -s : c, fy = opp ? c : s, x = x0 + c * cx - s * cy, y = y0 + s * cx + c * cy, vx = fx * fart, vy = fy * fart, gaatt = 0, paaSkinne = skinne > 0, topp = -1e9, land = -1, rolig = 0, t = 0, tuNr = 0, tuSlutt = -1, n = 0, slapp = -1, satset = false, under = 0;
  const N = Math.ceil(maks * HZ) + 2, X = new Float32Array(N), Y = new Float32Array(N), RO = new Float32Array(N), setX = () => x - c * cx + s * cy, setY = () => y - s * cx - c * cy, kladd = [];
  const lagre = () => { X[n] = setX(); Y[n] = setY(); RO[n] = th; n++; };
  // En del (og alt som bare hang fast i den) faller av
  function mist(i, type) {
    const p = P[i]; if (!p.paa) return; const sx = setX(), sy = setY(), ox = x, oy = y; p.paa = false; hend.push([t, type, i - 1]);
    const inne = sitter(R, f.map((q, j) => P[j + 1].paa ? q : ['spade', 99, 99])); for (let j = 1; j < P.length; j++) if (P[j].paa && !inne.has(j - 1)) { P[j].paa = false; hend.push([t, 'av', j - 1]); }
    regn(); x = sx + c * cx - s * cy; y = sy + s * cx + c * cy; vx -= w * (y - oy); vy += w * (x - ox);
  }
  lagre(); const steg = Math.round(maks / DT);
  for (let k = 0; k < steg; k++) {
    t = k * DT; let ax = 0, ay = -G * M, mo = 0; // krefter og dreiemoment
    fx = opp ? -s : c; fy = opp ? c : s; const nx = opp ? c : -s, ny = opp ? s : c, ux = vx - vind, uy = vy, sp = Math.sqrt(ux * ux + uy * uy);
    if (tuNr < turbo.length && t >= turbo[tuNr]) { tuNr++; tuSlutt = t + .4; hend.push([t, 'turbo']); }
    for (let i = 0; i < P.length; i++) {
      const p = P[i]; if (!p.paa) continue; const rx = c * p.rx - s * p.ry, ry = s * p.rx + c * p.ry; let px = 0, py = 0;
      if (p.F && t >= p.t0 && t < p.t0 + p.T) { if (!p.tent) { p.tent = 1; if (p.i === undefined) hend.push([t, 'tenn', i - 1]); } const u = t - p.t0, q = p.F * (p.puls ? (u * 2.6 % 1 < .62 ? 1.2 : .1) : 1) * klem(u * 9, 0, 1) * klem((p.T - u) * 5, 0, 1); px += fx * q; py += fy * q; } else if (p.tent === 1 && t >= p.t0 + p.T) { p.tent = 2; hend.push([t, 'slukk', i - 1]); }
      if (p.i >= 0 && !p.vist && t > .3) { p.vist = 1; hend.push([t, 'sekk', i - 1, p.i]); }
      const wx = ux - w * ry, wy = uy + w * rx, va = wx * fx + wy * fy, vc = wx * nx + wy * ny, q = LUFT * sp, da = q * p.kf * va, dc = q * p.cs * vc; px -= fx * da + nx * dc; py -= fy * da + ny * dc; if (p.loft) py += p.loft; // luften bremser på langs og tvers, så vinger bærer og finner styrer
      if (vann) { const wl = vann(x + rx, t), d = klem((wl - (y + ry) + p.hh) / (2 * p.hh), 0, 1); // vannet bærer den delen som er under, og bremser den mye mer enn lufta
        if (d > 0) { const gx = vx - w * ry, gy = vy + w * rx, a1 = p.hw * p.hh * 4, vk = -(vann(x + rx + .5, t) - vann(x + rx - .5, t)); px += 9 * d * vk * p.m; py += 9 * d * p.flyt * 6.5 - gy * d * (4 + 5 * a1); px -= gx * d * (.35 + .75 * p.hh * 2 * Math.min(1.6, p.cf)) * (1 + .1 * (gx < 0 ? -gx : gx)); } if (p.seil && vind) px += p.seil * 9 * klem((vind - vx) / 6, -.4, 1); }
      ax += px; ay += py; mo += rx * py - ry * px;
      if (i && k % 3 === 0 && !paaSkinne) { const gx = p.m * (kladd[0] || 0) - w * w * rx * p.m, gy = p.m * (kladd[1] || 0) - w * w * ry * p.m, l = Math.sqrt((px - gx) * (px - gx) + (py - p.m * G - gy) * (py - p.m * G - gy)); if (l > 400 * p.feste + 24 * p.m * p.feste) { mist(i, 'av'); } } // for stor belastning: limet slipper
      if (p.smell > 0 && t >= p.smell) { p.smell = -1; const ex = rx, ey = ry, l = Math.sqrt(ex * ex + ey * ey) + .4; mist(i, 'smell'); for (let j = 1; j < P.length; j++) if (P[j].paa && Math.abs(P[j].X - p.X) - P[j].hw - p.hw < .1 && Math.abs(P[j].Y - p.Y) - P[j].hh - p.hh < .1 && rnd() < .5) mist(j, 'av'); vx -= ex / l * 13; vy += Math.max(3, -ey / l * 13); w += (rnd() - .5) * 11; }
    }
    if (t < tuSlutt) { const q = 27 * M; ax += fx * q; ay += fy * q; }
    ax /= M; ay /= M; kladd[0] = ax; kladd[1] = ay;
    if (paaSkinne) { const a = Math.max(-2, ax * fx + ay * fy), v = Math.max(2.5, vx * fx + vy * fy + a * DT); vx = fx * v; vy = fy * v; gaatt += v * DT; w = 0; if (kurve && gaatt < skinne) { const q = klem((gaatt - skinne + kurve[1]) / kurve[1], 0, 1), ny = rot + (kurve[0] - rot) * q * q * (3 - 2 * q); th = ny; } if (gaatt >= skinne) { paaSkinne = false; slapp = t; hend.push([t, 'hopp']); } } // skinna holder den rett de første meterne
    else { vx += ax * DT; vy += ay * DT; w += mo / I * DT; w *= 1 - .25 * DT; w = klem(w, -16, 16); }
    if (sats === 'auto') { if (!satset && slapp >= 0) { satset = true; vy += kick; vx += kick * .35; w += .25; } } // satsen kommer av seg selv, så treg TV ikke avgjør hoppet
    else if (sats !== null && !satset && slapp >= 0 && t >= sats) { satset = true; const a = sats - slapp, q = klem(1 - (a < 0 ? -a : a) / .5, 0, 1); vy += kick * q; vx += kick * .35 * q; w += .25 * q; hend.push([t, 'sats', Math.round(q * 100)]); } // satsen: midt på hoppkanten er best
    x += vx * DT; y += vy * DT; th += w * DT; c = cos(th); s = sin(th);
    if (vann) { const wl = vann(setX(), t), mitt = setY(); if (mitt < wl + 3) { w -= 7 * s * DT; w *= 1 - 1.6 * DT; } // kjølen retter den litt opp, ellers velter alt som er høyt
      under = mitt + .25 < wl || c < -.25 ? under + DT : 0; if (under > 1.6) { hend.push([t, 'synk']); lagre(); break; } if (y > topp) topp = y; if (k % 2) lagre(); continue; } // hodet under vann i over ett sekund: da er turen over
    // Bakken: hvert hjørne som er nede, får et støt. Sprett og friksjon kommer fra delen som treffer.
    const gulv = bakke ? bakke(x) : 0; if (!paaSkinne && y - gulv < 7) {
      let nede = 0, dyp = 0; for (let i = 0; i < P.length; i++) {
        const p = P[i]; if (!p.paa) continue; for (let h = 0; h < 4; h++) {
          const lx = p.rx + (h & 1 ? p.hw : -p.hw) * .92, ly = p.ry + (h & 2 ? p.hh : -p.hh) * .92, rx = c * lx - s * ly, ry = s * lx + c * ly, g = bakke ? bakke(x + rx) : 0, d = g - (y + ry); if (d <= 0) continue;
          let bx = 0, by = 1; if (bakke) { const hl = (bakke(x + rx + .2) - bakke(x + rx - .2)) / .4, l = Math.sqrt(1 + hl * hl); bx = -hl / l; by = 1 / l; } nede = 1; if (d * by > dyp) dyp = d * by;
          const wx = vx - w * ry, wy = vy + w * rx, vn = wx * bx + wy * by; if (vn >= 0) continue; const rn = rx * by - ry * bx, hard = -vn, e = hard < 1.2 ? 0 : p.e, j = -(1 + e) * vn / (1 / M + rn * rn / I); vx += bx * j / M; vy += by * j / M; w += rn * j / I;
          const qx = by, qy = -bx, vt = (vx - w * ry) * qx + (vy + w * rx) * qy, rt = rx * qy - ry * qx, jm = 1 / (1 / M + rt * rt / I), jt = klem(-vt * jm, -p.mu * j, p.mu * j); vx += qx * jt / M; vy += qy * jt / M; w += rt * jt / I;
          if (hard > 3) { if (land < 0) land = t; if (!hend.length || hend[hend.length - 1][1] !== 'bakke' || t - hend[hend.length - 1][0] > .12) hend.push([t, 'bakke', Math.round(hard * 10) / 10, Math.round((x + rx) * 10) / 10]); if (i && hard > 7 * p.feste * (.7 + .6 * rnd()) + p.e * 14) { mist(i, 'av'); break; } }
        }
      }
      if (nede) { y += dyp * .6; const br = 1 - .42 * DT * klem(60 / M + .6, .6, 2); vx *= br; w *= 1 - 1.6 * DT; if (land < 0) land = t; if (vx * vx + vy * vy + w * w < .8) { rolig += DT; if (rolig > .35) { lagre(); break; } } else rolig = 0; }
    }
    if (y > topp) topp = y; if (k % 2) lagre();
  }
  hend.push([t, 'stopp']); return { n, X, Y, R: RO, hend, tid: Math.round((n - 1) / HZ * 1000) / 1000, slutt: Math.round(X[n - 1] * 100) / 100, hopp: slapp, topp: Math.round(topp * 10) / 10, land: Math.round(land * 1000) / 1000 };
}
// Hvor er farkosten etter t sekunder? Gir [x, y, dreining]
export function sted(b, t, ut = []) { const q = klem(t * HZ, 0, b.n - 1.001), i = Math.floor(q), u = q - i, j = Math.min(b.n - 1, i + 1); ut[0] = b.X[i] + (b.X[j] - b.X[i]) * u; ut[1] = b.Y[i] + (b.Y[j] - b.Y[i]) * u; ut[2] = b.R[i] + (b.R[j] - b.R[i]) * u; return ut; }
