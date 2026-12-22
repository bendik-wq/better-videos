// Lager data.js (kartet) og lysdata.js (bylysene) av Natural Earth 1:10 mill. (offentlig eie) og GeoNames (CC BY 4.0). Kjøres bare når kartet skal endres:
//   node leker/kart/lagdata.mjs <mappe med ne_10m_*.json> <cities1000.txt> <node_modules med topojson-server>
// Kartet er grener mellom kryss (delte grenser lagres én gang), forenklet hardere jo lenger unna Norge vi er, og pakket som tall i tekst.
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { FINE } from './bank.js';
const [, , ne, geo, nm] = process.argv, { topology } = createRequire(nm + '/x.js')('topojson-server');
const les = f => JSON.parse(readFileSync(`${ne}/ne_10m_${f}.json`)).features, E = 200, R = Math.PI / 180;
const ABC = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).filter(c => !"\\'`".includes(c)).join(''); // 92 tegn
const ut = []; const tall = n => { while (n >= 46) { ut.push(ABC[46 + n % 46]); n = Math.floor(n / 46) - 0; } ut.push(ABC[n]); }, sik = n => tall(n < 0 ? -2 * n - 1 : 2 * n);
const naer = (x, y, d) => FINE.some(([la, lo]) => Math.hypot((lo - x) * Math.cos(y * R), la - y) < d);
const nord = (x, y) => x > 3 && x < 32 && y > 54 && y < 72, eur = (x, y) => x > -25 && x < 45 && y > 34 && y < 72;
const flate = r => { let a = 0; for (let i = 1; i < r.length; i++) a += (r[i][0] - r[i - 1][0]) * (r[i][1] + r[i - 1][1]) / 2; return Math.abs(a) * Math.cos(r[0][1] * R); };
const tett = (x, y) => FINE.some(([la, lo]) => Math.hypot((lo - x) * Math.cos(y * R), la - y) < .16);
const krav = ([x, y], norsk) => tett(x, y) ? .00015 : norsk && y < 72 ? .0011 : naer(x, y, 1.2) ? .0012 : nord(x, y) ? .008 : eur(x, y) ? .012 : y > 74 ? .15 : .09;
const slingring = ([x, y], norsk) => tett(x, y) ? .0035 : norsk && y < 72 ? .011 : naer(x, y, 1.6) ? .02 : nord(x, y) ? .025 : eur(x, y) ? .04 : y < -58 ? .5 : .11;
function forenkle(p, norsk, fast) { const T = p.map(q => fast || slingring(q, norsk)); // Douglas-Peucker med lengdegraden trykket sammen
  if (p.length < 3) return p; const k = Math.cos(p[p.length >> 1][1] * R), hold = new Uint8Array(p.length), st = [[0, p.length - 1]]; hold[0] = hold[p.length - 1] = 1;
  if (p[0][0] === p.at(-1)[0] && p[0][1] === p.at(-1)[1]) { let m = 0, d = -1; p.forEach((q, i) => { const e = Math.hypot((q[0] - p[0][0]) * k, q[1] - p[0][1]); if (e > d) { d = e; m = i; } }); hold[m] = 1; st.splice(0, 1, [0, m], [m, p.length - 1]); }
  while (st.length) { const [a, b] = st.pop(), ax = p[a][0] * k, ay = p[a][1], bx = p[b][0] * k - ax, by = p[b][1] - ay, l = bx * bx + by * by || 1e-12; let m = -1, d = 1; for (let i = a + 1; i < b; i++) { const x = p[i][0] * k - ax, y = p[i][1] - ay, t = Math.max(0, Math.min(1, (x * bx + y * by) / l)), e = Math.hypot(x - t * bx, y - t * by) / T[i]; if (e > d) { d = e; m = i; } } if (m > 0) { hold[m] = 1; st.push([a, m], [m, b]); } }
  return p.filter((_, i) => hold[i]);
}
const kvant = p => { const o = []; for (const [x, y] of p) { const q = [Math.round(x * E), Math.round(y * E)]; if (!o.length || o.at(-1)[0] !== q[0] || o.at(-1)[1] !== q[1]) o.push(q); } return o; };
const strek = q => { tall(q.length); let a = 0, b = 0; for (const [x, y] of q) { sik(x - a); sik(y - b); a = x; b = y; } };

// Byøyene Natural Earth utelater: midtpunkt, halv lengde og bredde i km, og retning i grader fra øst
const OYER = [[69.66, 18.96, 5, 1.7, 62], [62.472, 6.2, 5, 1.3, 5], [63.113, 7.74, 3.2, 1.8, 30], [61.6, 5.045, 3.4, 1.2, 0], [70.372, 31.105, 1.9, 1.2, 60]].map(([b, l, a, c, v]) => [Array.from({ length: 10 }, (_, i) => { const t = -(i % 9) / 9 * 2 * Math.PI, x = Math.cos(t) * a, y = Math.sin(t) * c, u = v * R; return [l + (x * Math.cos(u) - y * Math.sin(u)) / 111.2 / Math.cos(b * R), b + (x * Math.sin(u) + y * Math.cos(u)) / 111.2]; })]);
const land = les('admin_0_countries'); land.find(f => f.properties.ADM0_A3 === 'NOR').geometry.coordinates.push(...OYER);
const topo = topology({ c: { type: 'FeatureCollection', features: land.map(f => ({ type: 'Feature', properties: { i: f.properties.ADM0_A3, m: f.properties.MAPCOLOR7 }, geometry: f.geometry })) } });
const norske = new Set(), G = topo.objects.c.geometries, ab = i => i < 0 ? ~i : i;
for (const g of G) g.poly = g.type === 'Polygon' ? [g.arcs] : g.arcs; for (const g of G) if (g.properties.i === 'NOR') g.poly.flat(2).forEach(i => norske.add(ab(i)));
const ringP = r => r.flatMap((i, n) => { const p = i < 0 ? [...topo.arcs[~i]].reverse() : topo.arcs[i]; return n ? p.slice(1) : p; });
for (const g of G) g.poly = g.poly.map(p => p.filter(r => { const q = ringP(r); return flate(q) > krav(q[0], norske.has(ab(r[0]))); }).length && flate(ringP(p[0])) > krav(ringP(p[0])[0], norske.has(ab(p[0][0]))) ? p.filter(r => { const q = ringP(r); return flate(q) > krav(q[0], norske.has(ab(r[0]))); }) : null).filter(Boolean);
const brukt = [...new Set(G.flatMap(g => g.poly.flat(2)).map(ab))], ny = new Map(brukt.map((a, i) => [a, i])); let punkter = 0;
const alleQ = []; tall(brukt.length); for (const a of brukt) { const q = kvant(forenkle(topo.arcs[a], norske.has(a))); alleQ.push(norske.has(a) ? q : null); if (q.length < 2) q.push(q[0]); punkter += q.length; strek(q); }
const med = G.filter(g => g.poly.length); tall(med.length); for (const g of med) { tall(g.properties.m); tall(g.poly.length); for (const p of g.poly) { tall(p.length); for (const r of p) { tall(r.length); r.forEach(i => sik(i < 0 ? ~ny.get(~i) : ny.get(i))); } } }
const sjo = les('lakes').flatMap(f => f.geometry ? (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).map(p => p[0]) : []).filter(r => flate(r) > (r[0][0] > 4 && r[0][0] < 13 && r[0][1] > 58 && r[0][1] < 71 ? .012 : nord(...r[0]) ? .06 : eur(...r[0]) ? .08 : .45));
tall(sjo.length); for (const r of sjo) { const q = kvant(forenkle(r)); punkter += q.length; strek(q); }
const ELV = { nilen: [/^(Nile|El Bahr el Abyad|White Nile|El Bahr el Jebel|Albert Nile|Victoria Nile|Bahr el Jebel|Nîl)/i], amazonas: [/^(Amazonas|Solimões|Marañón|Amazon)/i], mississippi: [/^Mississippi/], donau: [/^(Donau|Danube|Dunaj|Duna|Dunav|Dunărea|Dunaw)/i], rhinen: [/^(Rhine|Rhein|Rhin|Waal)/i], ganges: [/^Gang/i], volga: [/^Volga/i], yangtze: [/^(Yangtze|Chang|Jinsha)/i] };
const elver = les('rivers_lake_centerlines'), E2 = Object.entries(ELV); tall(E2.length);
for (const [n, [re]] of E2) { const l = elver.filter(f => f.geometry && (re.test(f.properties.name || '') || re.test(f.properties.name_en || ''))).flatMap(f => f.geometry.type === 'LineString' ? [f.geometry.coordinates] : f.geometry.coordinates).filter(r => r.length > 1); console.log(n, l.length, l.flat().length); tall(l.length); for (const r of l) { const q = kvant(forenkle(r, 0, .06)); punkter += q.length; strek(q); } }
// Trange fjorder og sund i Norge: strekene der motsatt strand er under 6 km unna, og det er sjø imellom. De males blå oppå kartet, ellers ville de forsvinne.
const norge = G.find(g => g.properties.i === 'NOR').poly.map(p => p.map(ringP)), inne = (r, x, y) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; }, rammer = norge.map(p => p[0].reduce((a, [x, y]) => [Math.min(a[0], x), Math.min(a[1], y), Math.max(a[2], x), Math.max(a[3], y)], [999, 999, -999, -999])), paaLand = (x, y) => norge.some((p, i) => x >= rammer[i][0] && x <= rammer[i][2] && y >= rammer[i][1] && y <= rammer[i][3] && inne(p[0], x, y));
const bruk = new Map(); G.forEach(g => g.poly.flat(2).forEach(a => bruk.set(ab(a), (bruk.get(ab(a)) || 0) + 1))); const rute = new Map(), pk = []; alleQ.forEach((q, a) => { if (!q || bruk.get(brukt[a]) > 1 || q[0][1] > 72 * E) return; const f = []; for (let i = 1; i < q.length; i++) { const [x0, y0] = q[i - 1], [x1, y1] = q[i], L = Math.hypot((x1 - x0) * .45, y1 - y0), n = Math.max(1, Math.ceil(L / 4)); for (let j = 0; j < n; j++) f.push([(x0 + (x1 - x0) * j / n) / E, (y0 + (y1 - y0) * j / n) / E, i]); } let s = 0; f.forEach((p, i) => { if (i) s += Math.hypot((p[0] - f[i - 1][0]) * Math.cos(p[1] * R), p[1] - f[i - 1][1]) * 111.2; pk.push([p[0], p[1], a, s, p[2]]); }); });
for (const p of pk) { const n = `${Math.floor(p[0] / .15)},${Math.floor(p[1] / .07)}`; (rute.get(n) || rute.set(n, []).get(n)).push(p); }
const senter = []; for (const p of pk) { let best = null, bd = 6; const X = Math.floor(p[0] / .15), Y = Math.floor(p[1] / .07); for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const q of rute.get(`${X + i},${Y + j}`) || []) { if (q[2] === p[2] && Math.abs(q[3] - p[3]) < 12) continue; const d = Math.hypot((q[0] - p[0]) * Math.cos(p[1] * R), q[1] - p[1]) * 111.2; if (d > .4 && d < bd) { bd = d; best = q; } } if (best && !paaLand((p[0] + best[0]) / 2, (p[1] + best[1]) / 2)) senter.push([p[2], p[4]]); }
const trang = new Map(); for (const [a, i] of senter) (trang.get(a) || trang.set(a, new Set()).get(a)).add(i); const lop = []; for (const [a, st] of trang) { const l = [...st].sort((x, y) => x - y); let f = l[0], e = l[0]; for (const i of [...l.slice(1), 1e9]) { if (i - e > 2) { lop.push([a, f - 1, e - f + 1]); f = i; } e = i; } } tall(lop.length); lop.forEach(l => l.forEach(tall)); console.log(lop.length, 'trange strekk,', lop.reduce((s, l) => s + l[2], 0), 'linjestykker');
const tekst = ut.join('');
writeFileSync(new URL('./data.js', import.meta.url), `// Laget av lagdata.mjs fra Natural Earth (offentlig eie). Pakkes ut i kartdata.js.\nexport const ELVER = ${JSON.stringify(Object.keys(ELV))}, ISO = '${med.map(g => g.properties.i).join('')}', KART = '${tekst}';\n`);
console.log(`${med.length} land, ${brukt.length} grener, ${sjo.length} innsjøer, ${punkter} punkter, ${Math.round(tekst.length / 1024)} kB`);
const by = readFileSync(geo, 'utf8').split('\n').map(l => l.split('\t')).filter(b => b.length > 14).map(b => [+b[5], +b[4], +b[14]]).filter(([x, y, n]) => n > (nord(x, y) ? 14e3 : eur(x, y) ? 16e4 : 9e5)).sort((a, b) => b[2] - a[2]);
ut.length = 0; tall(by.length); let a = 0, b = 0; for (const [x, y, n] of by.sort((p, q) => p[0] - q[0])) { const X = Math.round(x * 50), Y = Math.round(y * 50); sik(X - a); sik(Y - b); tall(Math.max(0, Math.min(45, Math.round((Math.log10(n) - 4) * 14)))); a = X; b = Y; }
writeFileSync(new URL('./lysdata.js', import.meta.url), `// Laget av lagdata.mjs fra GeoNames (CC BY 4.0): sted og størrelse på byer som lyser i kartet.\nexport const LYS = '${ut.join('')}';\n`); console.log(by.length, 'bylys', ut.length, 'tegn');
