// En liten tegner uten skjermkort: gjør en modell om til et bilde. Brukes av 2D-reserven på TV-en.
const klem = x => x < 0 ? 0 : x > 1 ? 1 : x, g2 = x => Math.round(255 * klem(x) ** (1 / 2.2));
const rom = (x, y, z) => { const o = .5 + .5 * y; let s = .16 + .5 * o * o; if (x < -.15 && y > .1) s += 1.5 * Math.max(0, 1 - Math.hypot(x + .6, y - .6) * 1.7); if (x > .5) s += .55 * Math.max(0, 1 - Math.abs(x - .85) * 4); return s; }; // et lite studio som speiler seg i metallet
export function raster(geo, W, H, { rx = 0, ry = 0, rz = 0, kant = 1.06 } = {}) {
  const p = geo.attributes.position.array, n = geo.attributes.normal.array, c = geo.attributes.color.array, st = geo.attributes.stoff.array, ix = geo.index.array, N = p.length / 3, SS = 2, w = W * SS, h = H * SS, z = new Float32Array(w * h).fill(-1e9), f = new Float32Array(w * h * 3), q = new Float32Array(N * 3), nn = new Float32Array(N * 3);
  const [a, b, d, e, g, i] = [Math.cos(ry), Math.sin(ry), Math.cos(rx), Math.sin(rx), Math.cos(rz), Math.sin(rz)], rot = (s, u, k) => { let x = s[k], y = s[k + 1], v = s[k + 2]; [x, y] = [x * g - y * i, x * i + y * g]; [x, v] = [x * a + v * b, -x * b + v * a]; [y, v] = [y * d - v * e, y * e + v * d]; u[k] = x; u[k + 1] = y; u[k + 2] = v; };
  let mx = 0, my = 0; for (let k = 0; k < N * 3; k += 3) { rot(p, q, k); rot(n, nn, k); mx = Math.max(mx, Math.abs(q[k])); my = Math.max(my, Math.abs(q[k + 1])); } const S = Math.min(w / 2 / mx, h / 2 / my) / kant;
  const lys = k => { const x = nn[k], y = nn[k + 1], v = nn[k + 2], m = st[k + 1], r = st[k], L = Math.max(0, x * -.5 + y * .62 + v * .6), rf = rom(2 * v * x, 2 * v * y, 2 * v * v - 1), bl = Math.max(0, x * -.28 + y * .35 + v * .89) ** (8 + 60 * (1 - r)) * (1 - r) * 1.1, fr = (1 - Math.abs(v)) ** 4 * .35; return [0, 1, 2].map(u => { const s = c[k + u]; return (1 - m) * (s * (.3 + .1 * y + L * .95) + bl + fr * .5) + m * s * (rf * 1.15 + bl); }); };
  for (let t = 0; t < ix.length; t += 3) {
    const A = ix[t] * 3, B = ix[t + 1] * 3, D = ix[t + 2] * 3, x0 = w / 2 + q[A] * S, y0 = h / 2 - q[A + 1] * S, x1 = w / 2 + q[B] * S, y1 = h / 2 - q[B + 1] * S, x2 = w / 2 + q[D] * S, y2 = h / 2 - q[D + 1] * S, ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (ar >= 0) continue;
    const l0 = lys(A), l1 = lys(B), l2 = lys(D);
    for (let y = Math.max(0, Math.ceil(Math.min(y0, y1, y2))); y <= Math.min(h - 1, Math.max(y0, y1, y2)); y++) for (let x = Math.max(0, Math.ceil(Math.min(x0, x1, x2))); x <= Math.min(w - 1, Math.max(x0, x1, x2)); x++) {
      const u = ((x - x0) * (y2 - y0) - (x2 - x0) * (y - y0)) / ar, v = ((x1 - x0) * (y - y0) - (x - x0) * (y1 - y0)) / ar, s = 1 - u - v; if (u < -.001 || v < -.001 || s < -.001) continue; const Z = s * q[A + 2] + u * q[B + 2] + v * q[D + 2], o = y * w + x; if (Z <= z[o]) continue; z[o] = Z; for (let k = 0; k < 3; k++) f[o * 3 + k] = s * l0[k] + u * l1[k] + v * l2[k]; }
  }
  const ut = new Uint8ClampedArray(W * H * 4); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let r = 0, gg = 0, bb = 0, al = 0; for (let k = 0; k < SS * SS; k++) { const o = (y * SS + (k / SS | 0)) * w + x * SS + k % SS; if (z[o] > -1e8) { al++; r += f[o * 3]; gg += f[o * 3 + 1]; bb += f[o * 3 + 2]; } } const o = (y * W + x) * 4; if (al) { ut[o] = g2(r / al); ut[o + 1] = g2(gg / al); ut[o + 2] = g2(bb / al); ut[o + 3] = 255 * al / SS / SS; } }
  return ut;
}
