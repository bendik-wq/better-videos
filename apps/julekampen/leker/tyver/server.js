// Nattens tyver: bær gaver hjem til din egen slede, fra haugen eller rett ut av sledene til de andre. Vakta går runde med lykta.
// En gave er et tall: 0 kom fra haugen, 1 til 12 er tatt fra slede nummer 0 til 11, og gullgaven er det samme pluss 20.
export const TID = 66, START = 2600, HALV = 33e3, GULL = (TID - 25) * 1000, SLAG = (TID - 10) * 1000, GULLVERDI = 5, BAER = 3, PAUSE = 2800, SPENN = 3.2, KJEGLE = { r: 5.6, v: .42 };
export const FARGER = ['#e8343f', '#2f7bea', '#22a457', '#ffe066', '#9a4fe0', '#ff7a1a', '#ff6fb5', '#1fc4c9', '#f1f4fb', '#a6dc3a', '#8a5638', '#7d8fb8'], FARGENAVN = ['rød', 'blå', 'grønn', 'gul', 'lilla', 'oransje', 'rosa', 'turkis', 'hvit', 'lime', 'brun', 'grå'];
const FART = 5.6, KROPP = 1.1, GREP = 350, RYKK = 230, RYKKFART = 13, NAADE = [700, 560], SLX = 1.62, SLZ = 1.12; // SLX og SLZ: så nær en slede kommer man
const runde = x => Math.round(x * 100) / 100, G = x => Math.round(x * 20), tall = x => typeof x === 'number' && Number.isFinite(x) ? Math.max(-1, Math.min(1, x)) : 0;
export const fra = g => g % 20 - 1, erGull = g => g >= 20, verdi = h => h.n + h.g * GULLVERDI, tegn = g => g.toString(36);
const treghet = b => b.reduce((v, g) => v * (erGull(g) ? .74 : .83), 1), vri = (a, b, m) => { const d = ((b - a + Math.PI) % 6.28318 + 6.28318) % 6.28318 - Math.PI; return a + Math.max(-m, Math.min(m, d)); };
const stjaalet = (b, s) => b.some(g => fra(g) >= 0 && fra(g) !== s);
// Skyver p ut av en oval midt i (x, z)
const ut = (p, x, z, a, b) => { const dx = p.x - x, dz = p.z - z, e = Math.hypot(dx / a, dz / b); if (e < 1) { if (e < .02) { p.z = z + b; return; } p.x = x + dx / e; p.z = z + dz / e; } };
export const iLyset = (v, x, z, naer = 0) => { const dx = x - v.x, dz = z - v.z, d = Math.hypot(dx, dz); return d < 1.2 || (d < KJEGLE.r + naer && Math.abs(((Math.atan2(dx, dz) - v.v + Math.PI) % 6.28318 + 6.28318) % 6.28318 - Math.PI) < KJEGLE.v + naer * .1); };

export default {
  id: 'tyver', navn: 'Nattens tyver', regel: 'Fyll sleden din med gaver. Ta fra haugen, eller stjel fra de andre når vakta ser en annen vei!',
  tid: TID, fasitTid: 13, spenn: SPENN, antall: 1, minSpillere: 2, hz: 12, musikk: 'kupp',
  start(k) {
    const pids = k.stokk(k.pids), n = pids.length, per = n > 36 ? 4 : n > 24 ? 3 : n > 12 ? 2 : 1, m = Math.max(2, Math.ceil(n / per)), x = n > 30 ? .6 : 0, [rx, rz] = (m <= 4 ? [7.4, 5.7] : m <= 6 ? [8.2, 6.3] : m <= 8 ? [9, 6.9] : m <= 10 ? [11, 7.7] : [12.2, 8.3]).map(r => r + x), hx = rx - rz + 1.5, hz = 1.5;
    const hj = Array.from({ length: m }, (_, i) => { const a = m === 3 ? 3.14159 + (i - 1) * 2.3 : (i + .5) / m * 6.28318; return { x: runde(-Math.sin(a) * rx), z: runde(Math.cos(a) * rz), n: 2, g: 0 }; }); // midten foran er alltid åpen mot kameraet
    const sp = Object.fromEntries(pids.map((p, i) => { const s = i % m, rad = Math.floor(i / m), h = hj[s], l = Math.hypot(h.x, h.z), inn = 1 - 2.1 / l, side = per > 1 ? (rad - (per - 1) / 2) * 1.25 : 0; return [p, { x: runde(h.x * inn - h.z / l * side), z: runde(h.z * inn + h.x / l * side), vx: 0, vz: 0, ix: 0, iz: 0, ux: runde(-h.x / l), uz: runde(-h.z / l), h: s, b: [], g: 0, s: 0, fonn: 0, fri: 0, nei: 0, rykk: 0, kl: 0, sett: 0, lys: 0, plukk: 0, stj: 0, tak: 0, tatt: 0, rort: 0 }]; }));
    const haug = Math.round(n * (n < 5 ? 11 : n < 13 ? 9 : 6.5)), a = n > 10 ? -1.6 - k.rnd() * .5 : -1.1 + k.rnd(), vei = k.rnd() < .5 ? -1 : 1, vakter = Array.from({ length: n > 10 ? 2 : 1 }, (_, i) => ({ a: a + i * Math.PI, r: vei, v: 0, f: i * 2, st: 0, sn: 9000 + k.rnd() * 4000, x: 0, z: 0 }));
    return { rx, rz, hx: runde(hx), hz, hj, sp, haug, h0: haug, ting: [], nr: 0, vakter, gull: 0, tomt: 0, halv: 0, varsel: {} };
  },
  apent: L => ({ rx: L.rx, rz: L.rz, hx: L.hx, hz: L.hz, h0: L.h0, hj: L.hj.map(h => [h.x, h.z]), hjem: Object.fromEntries(Object.entries(L.sp).map(([p, s]) => [p, s.h])) }),
  inn(k, L, pid, v, t) {
    const p = L.sp[pid]; if (!p || !v || typeof v !== 'object') return;
    if ('x' in v) { p.ix = tall(v.x); p.iz = tall(v.y); const l = Math.hypot(p.ix, p.iz); if (l > 1) { p.ix /= l; p.iz /= l; } if (l > .2) { p.rort = 1; p.ux = p.ix / l; p.uz = p.iz / l; } }
    // Taklingen: et rykk dit spaken peker, med litt hjelp til å treffe den nærmeste
    if (v.takl && t > START && t >= p.kl && t >= p.s) {
      let best = null, bd = 9; const styrer = Math.hypot(p.ix, p.iz) > .2; for (const id of k.pids) { const o = L.sp[id]; if (!o || o === p || o.h === p.h || t < o.fonn) continue; const dx = o.x - p.x, dz = o.z - p.z, d = Math.hypot(dx, dz) || 1, c = (dx * p.ux + dz * p.uz) / d, s = d - (o.b.length ? 1.2 : 0) - c; if (d < 3.4 && (!styrer || c > .6) && s < bd) { bd = s; best = o; } }
      if (best) { const dx = best.x + best.vx * .12 - p.x, dz = best.z + best.vz * .12 - p.z, d = Math.hypot(dx, dz) || 1; p.ux = dx / d; p.uz = dz / d; }
      p.rort = 1; p.rykk = Math.round(t + RYKK); p.kl = Math.round(t + PAUSE); const f = RYKKFART * Math.sqrt(treghet(p.b)); p.vx = p.ux * f; p.vz = p.uz * f; k.hendelse({ t: 'rykk', p: pid });
    }
  },
  tikk(k, L, t, dt) {
    const s = dt / 1000, inne = k.pids.filter(p => L.sp[p]), S = id => L.sp[id], vaken = t >= HALV ? 1 : 0, navn = id => k.spiller(id)?.navn || '';
    if (vaken && !L.halv) { L.halv = 1; k.hendelse({ t: 'halv' }); }
    if (!L.gull && t >= GULL) { L.gull = 1; L.ting.push({ i: ++L.nr, g: 20, x: 0, z: 0, l: Math.round(t + 1300) }); k.hendelse({ t: 'gull' }); for (const id of inne) k.til(id, { t: 'gull' }); }

    // Løping. Hver gave gjør deg tregere, og ingen løper gjennom sleder, haug eller hverandre.
    for (const id of inne) {
      const p = S(id), rykk = t < p.rykk, sta = t < p.s || t < START, v = sta ? 0 : FART * treghet(p.b), b = 1 - Math.exp(-(sta ? 5 : 9) * s); if (!rykk) { p.vx += (p.ix * v - p.vx) * b; p.vz += (p.iz * v - p.vz) * b; }
      p.x += p.vx * s; p.z += p.vz * s;
    }
    const strekk = id => { const p = S(id); for (const h of L.hj) ut(p, h.x, h.z, SLX, SLZ); if (L.haug) { const f = .35 + .65 * Math.sqrt(L.haug / L.h0); ut(p, 0, 0, L.hx * f + .35, L.hz * f + .35); } const e = Math.hypot(p.x / (L.rx + 1.7), p.z / (L.rz + 1.5)); if (e > 1) { p.x /= e; p.z /= e; } };
    // Gavene spretter utover. En gave uten eier blir liggende til noen tar den.
    const slipp = (p, liste, dx, dz) => liste.map((g, i) => { const a = Math.atan2(dx, dz) + (i - (liste.length - 1) / 2) * 1.15 + (k.rnd() - .5) * .8, d = 1.3 + k.rnd() * 1.2, q = { i: ++L.nr, g, x: p.x + Math.sin(a) * d, z: p.z + Math.cos(a) * d, l: Math.round(t + 520) }, e = Math.hypot(q.x / (L.rx + 1), q.z / (L.rz + .9)); if (e > 1) { q.x /= e; q.z /= e; } for (const h of L.hj) ut(q, h.x, h.z, SLX + .1, SLZ + .1); if (L.haug) ut(q, 0, 0, L.hx + .5, L.hz + .5); q.x = runde(q.x); q.z = runde(q.z); L.ting.push(q); return q.i; });
    for (let i = 0; i < inne.length; i++) for (let j = i + 1; j < inne.length; j++) {
      const a = S(inne[i]), b = S(inne[j]), dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || .01, ra = t < a.rykk, rb = t < b.rykk, lag = a.h === b.h;
      if (d < ((ra || rb) && !lag ? 1.42 : lag ? .8 : KROPP)) {
        const nx = dx / d, nz = dz / d; if (d < KROPP) { const inn = ((lag ? .8 : KROPP) - d) / 2; if (inn > 0) { a.x -= nx * inn; a.z -= nz * inn; b.x += nx * inn; b.z += nz * inn; } }
        for (const [p, o, pid, oid, r, tr] of [[a, b, inne[i], inne[j], 1, ra], [b, a, inne[j], inne[i], -1, rb]]) if (tr && !lag && t >= o.fri && t >= o.fonn) {
          const fikk = o.b.length, i = fikk ? slipp(o, o.b, nx * r, nz * r) : []; o.b = []; o.g = 0; o.vx = nx * r * 9; o.vz = nz * r * 9; o.s = Math.round(t + (fikk ? 900 : 520)); o.nei = o.s + 250; o.fri = o.s + 1700; o.sett = 0; o.rykk = 0; p.rykk = 0; p.vx *= .15; p.vz *= .15; p.g = 0; p.tak++;
          k.hendelse({ t: 'takl', a: pid, p: oid, n: fikk, i, x: G((a.x + b.x) / 2), z: G((a.z + b.z) / 2) }); k.til(oid, { t: 'taklet', av: navn(pid), n: fikk }); k.til(pid, { t: 'traff', n: fikk, hvem: navn(oid) });
        }
      }
    }
    for (const id of inne) strekk(id);

    // Vakta går i ring mellom haugen og sledene, svinger lykta fra side til side og snur når man minst venter det
    const gx = (L.hx + L.rx) / 2 + .1, gz = (L.hz + L.rz) / 2 + .15;
    for (const [i, w] of L.vakter.entries()) { // er de to, holder de seg på hver sin side
      const w0 = L.vakter[0]; if (i ? w.r !== w0.r : t > w.sn) { w.r = -w.r; w.st = Math.round(t + 1000); w.sn = Math.round(t + 6500 + k.rnd() * 6500); k.hendelse({ t: 'snur', v: i }); }
      const sa = Math.sin(w.a), ca = Math.cos(w.a); if (t >= w.st && t > START) w.a += w.r * (vaken ? 2.45 : 1.55) * (i ? 1 + .35 * Math.sin(w0.a + Math.PI - w.a) * w.r : 1) * s / Math.hypot(gx * sa, gz * ca);
      w.f += s * (vaken ? 1.65 : 1.15);
      w.x = Math.cos(w.a) * gx; w.z = Math.sin(w.a) * gz; w.v = vri(w.v, Math.atan2(-w.r * gx * Math.sin(w.a), w.r * gz * Math.cos(w.a)) + Math.sin(w.f) * (t < w.st ? .35 : .95), s * (vaken ? 3.5 : 2.7));
      for (const id of inne) { const p = S(id), dx = p.x - w.x, dz = p.z - w.z, d = Math.hypot(dx, dz) || .01; if (d < 1.05 && t >= p.fonn) { p.x = w.x + dx / d * 1.05; p.z = w.z + dz / d * 1.05; } }
    }
    // Den som rører seg i lyset med noe fra en annens slede, blir tatt. Den som står helt stille, ligner en snømann.
    for (const id of inne) {
      const p = S(id), tyv = stjaalet(p.b, p.h) && t >= p.s && t >= p.fri, lys = tyv && L.vakter.some(w => iLyset(w, p.x, p.z)); if (!lys) { p.lys = 0; p.sett = Math.max(0, p.sett - dt * 2); continue; }
      const ror = Math.hypot(p.ix, p.iz) > .2 || t < p.rykk; if (!p.lys) { p.lys = 1; k.hendelse({ t: 'sett', p: id }); k.til(id, { t: 'lys' }); } p.lys = ror ? 1 : 2; p.sett = ror ? p.sett + dt : Math.max(0, p.sett - dt * .4); if (p.sett < NAADE[vaken]) continue;
      const hjem = [], rest = []; for (const g of p.b) { const f = fra(g); if (f >= 0 && f !== p.h && L.hj[f]) { hjem.push([f, g]); if (erGull(g)) L.hj[f].g = 1; else L.hj[f].n++; } else rest.push(g); }
      const i = rest.length ? slipp(p, rest, p.x, p.z) : [], w = L.vakter.findIndex(w => iLyset(w, p.x, p.z)); p.b = []; p.g = p.sett = p.lys = 0; p.vx = p.vz = 0; p.s = p.fonn = Math.round(t + 2000); p.nei = p.s; p.fri = p.s + 1300; p.tatt++; if (L.vakter[w]) L.vakter[w].st = Math.max(L.vakter[w].st, Math.round(t + 800));
      k.hendelse({ t: 'tatt', p: id, v: w, til: hjem, i }); k.til(id, { t: 'tatt', n: hjem.length }); for (const h of new Set(hjem.map(x => x[0]))) for (const o of inne) if (S(o).h === h) k.til(o, { t: 'reddet', hvem: navn(id), n: hjem.filter(x => x[0] === h).length });
    }

    // Plukke, stjele og legge fra seg: 0,35 sekunder per gave så lenge man står inntil
    const paa = (p, x, z, a, b) => Math.hypot((p.x - x) / a, (p.z - z) / b) < 1;
    for (const id of inne) {
      const p = S(id), h = L.hj[p.h]; if (t < p.s || t < START) { p.g = 0; continue; } let hva = '', slede = -1;
      if (p.b.length && paa(p, h.x, h.z, SLX + .95, SLZ + 1)) hva = 'la';
      else if (p.b.length < BAER && t >= p.nei) { slede = L.hj.findIndex((q, i) => i !== p.h && q.n + q.g > 0 && paa(p, q.x, q.z, SLX + .8, SLZ + .85)); hva = slede >= 0 ? 'stjel' : L.haug && paa(p, 0, 0, L.hx + 1.15, L.hz + 1.15) ? 'haug' : ''; }
      if (!hva) { p.g = 0; continue; } p.g += dt; if (p.g < GREP) continue; p.g -= GREP;
      if (hva === 'la') { const g = p.b.pop(), f = fra(g), stj = f >= 0 && f !== p.h; if (erGull(g)) h.g = 1; else h.n++; if (stj) p.stj++; k.hendelse({ t: 'la', p: id, s: p.h, g: tegn(g), v: verdi(h) }); k.til(id, { t: 'la', g, stj: stj ? 1 : 0, v: verdi(h) }); }
      else if (hva === 'haug') { L.haug--; p.b.push(0); p.plukk++; k.hendelse({ t: 'tok', p: id, f: -1, g: '0' }); k.til(id, { t: 'tok', g: 0 }); if (!L.haug) { L.tomt = 1; k.hendelse({ t: 'tomt' }); for (const o of inne) k.til(o, { t: 'tomt' }); } }
      else { const q = L.hj[slede], g = q.g ? 21 + slede : 1 + slede; if (q.g) q.g = 0; else q.n--; p.b.push(g); p.plukk++; k.hendelse({ t: 'tok', p: id, f: slede, g: tegn(g) }); k.til(id, { t: 'tok', g }); const n = id + ':' + slede; if (!(t < L.varsel[n])) { L.varsel[n] = Math.round(t + 1600); for (const o of inne) if (S(o).h === slede) k.til(o, { t: 'stjeler', av: navn(id), gull: erGull(g) ? 1 : 0 }); } }
    }
    L.ting = L.ting.filter(q => {
      if (t < q.l) return true; let best = null, bd = erGull(q.g) && L.haug && Math.hypot(q.x, q.z) < 1 ? L.hx + .9 : 1; for (const id of inne) { const p = S(id), d = Math.hypot(p.x - q.x, p.z - q.z); if (d < bd && t >= p.s && t >= p.nei && p.b.length < BAER) { bd = d; best = id; } } if (!best) return true;
      const p = S(best); p.b.push(q.g); p.plukk++; k.hendelse({ t: 'tok', p: best, f: -2, i: q.i, g: tegn(q.g) }); k.til(best, { t: 'tok', g: q.g }); return false;
    });
  },
  // sp: pid → [x, z, gavene man bærer, tilstand]. Tilstand: 1 svimmel, 2 i snøfonna, 4 rykk, 8 i lyset, 16 står stille i lyset. sl: verdien på sledene (100 ekstra med gull). li: løse gaver. Alle mål er tjuedeler.
  tv: (k, L, t) => ({ hg: L.haug, sl: L.hj.map(h => h.n + h.g * 100), sp: Object.fromEntries(k.pids.filter(p => L.sp[p]).map(p => { const s = L.sp[p]; return [p, [G(s.x), G(s.z), s.b.map(tegn).join(''), (t < s.fonn ? 2 : t < s.s ? 1 : 0) + (t < s.rykk ? 4 : 0) + (s.lys === 1 ? 8 : s.lys === 2 ? 16 : 0)]]; })), li: L.ting.map(q => [q.i, tegn(q.g), G(q.x), G(q.z), Math.max(0, Math.ceil((q.l - t) / 100))]), va: L.vakter.map(w => [G(w.x), G(w.z), runde(w.v), t < w.st ? 1 : 0]) }),
  mobil(k, L, pid, t) { const p = L.sp[pid]; if (!p) return null; const h = L.hj[p.h], v = verdi(h), dx = h.x - p.x, dz = h.z - p.z; return { b: p.b.map(tegn).join(''), v, g: h.g, pl: 1 + L.hj.filter(q => verdi(q) > v).length, f: (t < p.fonn ? 2 : t < p.s ? 1 : 0) + (p.lys === 1 ? 8 : p.lys === 2 ? 16 : 0), kl: Math.max(0, p.kl - Math.round(t)), r: Math.round(Math.atan2(dx, -dz) * 57.2958), d: runde(Math.hypot(dx, dz)), hg: L.haug }; },
  fasit(k, L) {
    const inne = k.pids.filter(p => L.sp[p]), v = L.hj.map(verdi), m = v.length, best = Math.max(1, ...v), gi = {}, aktiv = new Set(inne.filter(p => L.sp[p].plukk).map(p => L.sp[p].h));
    for (const p of inne) { const s = L.sp[p], i = s.h, foran = v.filter(x => x > v[i]).length; if (!s.rort) { gi[p] = 0; continue; } gi[p] = aktiv.has(i) ? Math.round(Math.max(150, 150 + 850 * (.6 * (1 - foran / Math.max(1, m - 1)) + .4 * v[i] / best) ** 1.25) / 10) * 10 + Math.min(200, s.stj * 40) : 50; }
    const eiere = L.hj.map((_, i) => inne.filter(p => L.sp[p].h === i)), rekke = v.map((_, i) => i).filter(i => eiere[i].length).sort((a, b) => v[b] - v[a]);
    return { gi, v, gull: L.hj.findIndex(h => h.g), rekke, eiere, stj: Object.fromEntries(inne.filter(p => L.sp[p].stj).map(p => [p, L.sp[p].stj])), tatt: Object.fromEntries(inne.filter(p => L.sp[p].tatt).map(p => [p, L.sp[p].tatt])) };
  },
};
