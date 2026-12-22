// Siste nisse på isen: alle sklir rundt på isflak som sprekker under føttene. Den som blir stående lengst, vinner.
const AVST = 1.75, RAD = .62; // avstand mellom flakene, og hvor bred en figur er
const ringer = n => n > 16 ? 6 : n > 8 ? 5 : 4;
function lagFlak(R) { const ut = []; for (let q = -R; q <= R; q++) for (let r = -R; r <= R; r++) if (Math.abs(q + r) <= R) ut.push([AVST * (q + r / 2), AVST * r * .866]); return ut; }
const naermest = (flak, x, z) => { let b = -1, d = 1.15; flak.forEach(([a, c], i) => { const e = Math.hypot(a - x, c - z); if (e < d) { d = e; b = i; } }); return b; };
const runde = x => Math.round(x * 100) / 100, tall = x => typeof x === 'number' && Number.isFinite(x) ? Math.max(-1, Math.min(1, x)) : 0;

export default {
  id: 'isflak', navn: 'Siste nisse på isen', regel: 'Skli med fingeren. Isen sprekker under deg, så hold deg i bevegelse. Dytt gjerne de andre!',
  tid: 55, fasitTid: 9, spenn: 0, antall: 1, minSpillere: 2, hz: 15, mobilHver: 3,
  start(k) {
    const R = ringer(k.pids.length), flak = lagFlak(R), n = k.pids.length, rad = R * AVST * (n > 16 ? .66 : .55);
    return { R, flak, is: flak.map(() => 0), uro: flak.map(() => 0), ute: [], sp: Object.fromEntries(k.stokk(k.pids).map((p, i) => { const a = i / n * Math.PI * 2, r = n > 12 && i % 2 ? rad * .55 : rad; return [p, { x: runde(Math.cos(a) * r), z: runde(Math.sin(a) * r), vx: 0, vz: 0, ix: 0, iz: 0, hakk: 0 }]; })) };
  },
  apent: L => ({ R: L.R, flak: L.flak.map(f => f.map(runde)) }),
  inn(k, L, pid, v, t) {
    const p = L.sp[pid]; if (!p || !v || typeof v !== 'object') return;
    if (p.ut) { // de som har falt i, får hakke hull i isen
      if (v.hakk !== 1 || t < p.hakk) return; p.hakk = t + 3500;
      const hele = L.is.flatMap((s, i) => s === 0 ? [i] : []); if (hele.length > 8) { const i = hele[k.tilfeldig(hele.length)]; L.is[i] = 1; L.uro[i] = 0; k.hendelse({ t: 'hakk', p: pid, i }); }
      return;
    }
    if ('x' in v) { p.ix = tall(v.x); p.iz = tall(v.y); }
  },
  tikk(k, L, t, dt) {
    const s = dt / 1000, inne = k.pids.filter(p => L.sp[p] && !L.sp[p].ut); if (t < 1800) return; // alle får se seg om først
    for (const id of inne) {
      const p = L.sp[id]; p.vx += p.ix * 15 * s; p.vz += p.iz * 15 * s; const b = Math.exp(-1.7 * s); p.vx *= b; p.vz *= b;
      const f = Math.hypot(p.vx, p.vz); if (f > 6.5) { p.vx *= 6.5 / f; p.vz *= 6.5 / f; } p.x += p.vx * s; p.z += p.vz * s;
    }
    for (let i = 0; i < inne.length; i++) for (let j = i + 1; j < inne.length; j++) { // dytting
      const a = L.sp[inne[i]], b = L.sp[inne[j]], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || .01; if (d >= RAD * 1.7) continue;
      const nx = dx / d, nz = dz / d, inn = (RAD * 1.7 - d) / 2, v = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; a.x -= nx * inn; a.z -= nz * inn; b.x += nx * inn; b.z += nz * inn;
      if (v > 0) { const c = v * .95; a.vx -= nx * c; a.vz -= nz * c; b.vx += nx * c; b.vz += nz * c; if (v > 3) k.hendelse({ t: 'dunk', x: runde((a.x + b.x) / 2), z: runde((a.z + b.z) / 2) }); }
    }
    const press = Math.min(1, t / 45000), slites = L.is.map(() => 0); let falt = [];
    for (const id of inne) { const p = L.sp[id], i = naermest(L.flak, p.x, p.z); if (i < 0 || L.is[i] === 2) falt.push(id); else slites[i] = 1; }
    L.is.forEach((st, i) => { // 0 hel, 1 sprekker, 2 borte
      if (st === 2) return; const kant = Math.hypot(...L.flak[i]) / (L.R * AVST);
      if (st === 0) { if (slites[i]) L.uro[i] += dt * (1 + press * 1.5); if (L.uro[i] > 2100 || k.rnd() < s * .055 * press * press * (kant > .55 ? 3 : 1)) { L.is[i] = 1; L.uro[i] = 0; } }
      else if ((L.uro[i] += dt) > 1600 - press * 500) L.is[i] = 2;
    });
    falt = k.stokk(falt); for (const id of falt) { const p = L.sp[id]; p.ut = Math.round(t); p.hakk = t + 2500; L.ute.push(id); k.hendelse({ t: 'plask', p: id, x: runde(p.x), z: runde(p.z) }); }
    if (inne.length - falt.length <= 1) return (L.slutt ||= t) && t > L.slutt + 900;
  },
  tv: (k, L) => ({ is: L.is.join(''), sp: Object.fromEntries(k.pids.filter(p => L.sp[p]).map(p => [p, L.sp[p].ut ? 0 : [runde(L.sp[p].x), runde(L.sp[p].z)]])) }),
  mobil: (k, L, pid, t) => { const p = L.sp[pid]; return { ut: p.ut ? 1 : 0, igjen: k.pids.filter(q => !L.sp[q]?.ut).length, plass: p.ut ? k.pids.length - L.ute.indexOf(pid) : 0, hakk: Math.max(0, p.hakk - t), start: t < 1800 ? 1 : 0, fare: !p.ut && L.is[naermest(L.flak, p.x, p.z)] === 1 ? 1 : 0 }; },
  fasit(k, L) {
    const inne = k.pids.filter(p => L.sp[p] && !L.sp[p].ut), ute = [...L.ute].reverse().filter(p => k.pids.includes(p)), n = k.pids.length, gi = {};
    for (const p of inne) gi[p] = inne.length === 1 ? 1000 : 900;
    ute.forEach((p, i) => { const plass = inne.length + i; gi[p] = Math.round((plass === 1 ? 800 : plass === 2 ? 650 : 600 * (1 - plass / n)) / 10) * 10; });
    return { gi, vinnere: inne, rekke: [...inne, ...ute], is: L.is.join(''), sp: Object.fromEntries(inne.map(p => [p, [runde(L.sp[p].x), runde(L.sp[p].z)]])) };
  },
};
export { naermest };
