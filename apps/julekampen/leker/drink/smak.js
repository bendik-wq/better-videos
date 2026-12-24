// Smaksmodellen. Ren matematikk: samme drink gir alltid samme svar, på serveren, mobilen og prøvebenken.
//
// blanding  [[vare, antall mål], …] i den rekkefølgen det ble helt i
// valg      { is: 0|1, miks: 0 ingen | 1 ristet | 2 rørt, mx: hvor mange av hellingene som ble mikset (utelatt = alle), glass: 0–5, pynt: -1–5, frø: tall som varierer navn og ord }
import { VARE, medAlkohol } from './varer.js';
import { OPPSKRIFTER, OPPSKRIFT, midt } from './oppskrifter.js';

const klem = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), stor = (t) => t[0].toUpperCase() + t.slice(1);
// Hvor mye plass ett mål tar i glasset
export const volum = (id) => ({ cl: 1, kule: 1, skive: .6, skje: .6, kvast: .2, klype: .15, bit: .2 }[VARE[id]?.mal] ?? 1);
const lite = (id) => volum(id) < .5; // urter og krydder: det holder med litt
export const tell = (blanding) => { const a = {}; for (const [id, n] of blanding || []) if (VARE[id] && n > 0) a[id] = (a[id] || 0) + n; return a; };
const hash = (t) => { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); return (h ^ (h >>> 13)) >>> 0; };
const navnet = (id) => VARE[id].navn.toLowerCase();

// --- Farger og lag ---
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), hex = (c) => '#' + c.map((x) => Math.round(klem(x, 0, 255)).toString(16).padStart(2, '0')).join('');
// Blandet farge: gjennomsiktige væsker farger lite, og fargene ganges sammen slik lys gjør gjennom saft. Fløte og kakao dekker.
export function blandFarge(deler) {
  let W = 0; const s = [0, 0, 0], g = [0, 0, 0]; let tett = 0, V = 0;
  for (const [id, n] of deler) { const x = VARE[id]; if (!x) continue; const v = n * Math.max(.35, volum(id)), w = v * (.16 + .84 * (1 - x.klar)) * (x.slag === 'saft' || x.slag === 'søtt' ? 1.7 : 1); rgb(x.farge).forEach((c, i) => { s[i] += w * c; g[i] += w * Math.log(Math.max(8, c)); }); W += w; V += v; tett += v * (1 - x.klar); }
  if (!W) return '#e9f6ff'; const u = klem(tett / V * 1.3); return hex(s.map((x, i) => (x / W) * u + Math.exp(g[i] / W) * (1 - u)));
}
// Sirup synker, og fløte og is flyter. Resten blir liggende i den rekkefølgen det ble helt.
const tyngde = (id) => ({ grenadine: 0, honning: 0, sukkerlake: 0, flote: 3, vaniljeis: 3, mynte: 2, romme: 3 }[id] ?? 1);
// Lagene i glasset fra bunnen: [[farge, mål], …]. Det som er ristet eller rørt, er blitt én farge.
export function lag(blanding, valg = {}) {
  const inn = (blanding || []).filter(([id, n]) => VARE[id] && n > 0), mx = valg.miks ? Math.min(inn.length, valg.mx ?? inn.length) : 0, ut = [];
  const legg = (f, n) => { const s = ut[ut.length - 1]; if (s && s[0] === f) s[1] += n; else ut.push([f, n]); };
  if (mx) legg(blandFarge(inn.slice(0, mx)), inn.slice(0, mx).reduce((s, [id, n]) => s + n * volum(id), 0));
  inn.slice(mx).map((x, i) => [x, i]).sort((a, b) => tyngde(a[0][0]) - tyngde(b[0][0]) || a[1] - b[1]).forEach(([[id, n]]) => legg(VARE[id].farge, n * volum(id)));
  return ut.map(([f, n]) => [f, Math.round(n * 100) / 100]);
}
export const mengde = (blanding) => (blanding || []).reduce((s, [id, n]) => s + (VARE[id] ? n * volum(id) : 0), 0);

// --- Hva som passer sammen: -10 til 10 ---
const PAR = {}; const nokkel = (a, b) => (a < b ? a + '+' + b : b + '+' + a);
const par = (id, t) => t.trim().split(/\s+/).forEach((x) => { const [b, n] = x.split(':'); if (!VARE[id] || !VARE[b]) throw Error(`ukjent vare i par: ${id} ${b}`); PAR[nokkel(id, b)] = +n / 10; });
par('gin', 'tonic:10 sitron:7 lime:7 vermut:8 rodbitter:7 sodavann:5 mynte:5 musserende:6 tranebaer:5 eplemost:5 ingefaerol:5 honning:5 appelsin:4 solbaer:5 appelsinlikor:4 sukkerlake:3 grenadine:3 ingefaer:3 aperitiff:4 ananas:2');
par('vodka', 'tranebaer:8 lime:6 appelsin:6 ingefaerol:8 kaffelikor:9 kaffe:5 appelsinlikor:5 sodavann:3 eplemost:5 sitron:5 ananas:5 solbaer:5 flote:3 julebrus:3 cola:2 sukkerlake:3 grenadine:3 kokos:3 tonic:3 honning:2 mynte:3 ingefaer:4 vaniljeis:3 aperitiff:2 musserende:2');
par('lysrom', 'lime:9 mynte:8 sukkerlake:5 cola:8 ananas:8 kokos:9 appelsin:5 grenadine:4 ingefaerol:7 tranebaer:4 honning:6 eplemost:4 sodavann:4 sitron:5 appelsinlikor:4 solbaer:3 julebrus:3 morkrom:4 kaffelikor:3 ingefaer:4 tonic:2');
par('morkrom', 'cola:8 ingefaerol:9 lime:7 ananas:7 eplemost:8 kanel:8 kakao:8 kaffe:7 kokos:8 honning:6 julebrus:4 gloggkrydder:7 flote:5 vaniljeis:7 appelsin:5 vann:4 sukkerlake:4 kaffelikor:6 appelsinlikor:4 sitron:4 ingefaer:6 brunost:3 rodvin:2 mynte:3 grenadine:3 solbaer:3');
par('tequila', 'lime:10 appelsinlikor:9 appelsin:7 grenadine:6 ananas:6 ingefaerol:5 sukkerlake:3 sitron:6 sodavann:4 tranebaer:4 honning:4 mynte:2 rodbitter:3 tonic:3 kaffelikor:2 kokos:2 cola:3');
par('whisky', 'sitron:9 honning:9 sukkerlake:6 vermut:8 kaffe:9 flote:5 cola:7 ingefaerol:8 eplemost:8 kanel:6 vann:5 appelsinlikor:5 kaffelikor:6 rodbitter:5 ingefaer:6 gloggkrydder:4 mynte:6 lime:2 sodavann:4 kakao:4 appelsin:3 vaniljeis:3 brunost:2 solbaer:2');
par('konjakk', 'appelsinlikor:9 sitron:8 kaffe:7 kakao:7 flote:5 ingefaerol:7 musserende:7 eplemost:6 honning:5 solbaer:7 vann:5 gloggkrydder:5 appelsin:5 rodvin:4 sukkerlake:4 kaffelikor:5 vaniljeis:5 kanel:5 vermut:4 ingefaer:4 cola:3 sodavann:2 ananas:3 brunost:2');
par('akevitt', 'kaffe:9 eplemost:8 ingefaerol:7 sitron:6 lime:5 honning:6 kanel:4 julebrus:5 appelsin:5 sukkerlake:4 flote:4 gloggkrydder:5 rodvin:4 tonic:4 solbaer:3 ingefaer:4 vermut:3 sodavann:3 brunost:3 vann:2 kaffelikor:2 appelsinlikor:3');
par('appelsinlikor', 'lime:6 tranebaer:7 appelsin:6 kakao:7 kaffe:5 musserende:8 sitron:6 flote:3 vaniljeis:4 eplemost:3 sukkerlake:1 sodavann:4 ananas:4 honning:2 kanel:3 grenadine:3 ingefaerol:4 rodvin:4');
par('kaffelikor', 'flote:10 kaffe:9 kakao:8 vaniljeis:10 cola:4 kokos:5 kanel:4 sukkerlake:1 mynte:3 brunost:4 lime:-6 sitron:-6 tonic:-3 ananas:-3 tranebaer:-4 gin:-4 musserende:-5 rodvin:-4 julebrus:-5 eplemost:-4 appelsin:-1 solbaer:-3');
par('vermut', 'rodbitter:10 appelsin:5 sodavann:6 tonic:4 sitron:3 musserende:4 cola:2 flote:-8 kakao:-4 kokos:-5');
par('rodbitter', 'appelsin:9 sodavann:7 tonic:5 musserende:7 ananas:5 sitron:3 lime:2 appelsinlikor:4 grenadine:1 sukkerlake:3 flote:-8 kokos:-4 kakao:-5 mynte:-2 kaffe:-1');
par('aperitiff', 'musserende:10 sodavann:7 appelsin:7 tonic:5 sitron:3 mynte:2 ananas:4 tranebaer:4 flote:-7 kakao:-6 kaffe:-5 kokos:-3 rodbitter:2 vaniljeis:-2');
par('musserende', 'appelsin:9 solbaer:9 tranebaer:6 ananas:6 grenadine:5 eplemost:6 sitron:5 sukkerlake:4 honning:3 mynte:4 ingefaer:3 lime:3 sodavann:4 vaniljeis:1 flote:-8 kakao:-8 kaffe:-8 cola:-4 rodvin:-3 kanel:0 kokos:-3 vann:-8 whisky:-4 tequila:-2');
par('rodvin', 'gloggkrydder:10 kanel:9 appelsin:6 cola:5 solbaer:6 sukkerlake:5 eplemost:5 honning:6 ingefaer:5 sitron:2 vann:1 flote:-8 tonic:-4 mynte:-5 kokos:-7 gin:-4 ananas:-4 julebrus:-4 lime:-4 kaffe:-6 tequila:-4 kakao:-1 vaniljeis:-3');
par('tonic', 'lime:7 sitron:7 eplemost:5 tranebaer:5 mynte:4 solbaer:4 appelsin:4 ingefaer:3 grenadine:3 honning:1 sukkerlake:0 kaffe:2 flote:-9 kakao:-9 kokos:-6 vaniljeis:-5 cola:-8 julebrus:-6 kanel:-5 gloggkrydder:-5 whisky:-1');
par('sodavann', 'lime:7 sitron:8 mynte:7 solbaer:7 eplemost:7 tranebaer:7 sukkerlake:5 grenadine:5 appelsin:5 honning:4 ananas:5 ingefaer:5 flote:-5 kakao:-8 kaffe:-3 kokos:-2');
par('cola', 'lime:7 sitron:6 vaniljeis:10 grenadine:5 kanel:3 flote:-4 kakao:-5 kaffe:-3 honning:-3 mynte:-3 tranebaer:1 appelsin:2 eplemost:-1 ananas:0 kokos:1 sukkerlake:-3 gin:-1 akevitt:-3');
par('julebrus', 'vaniljeis:10 lime:4 appelsin:5 grenadine:4 kanel:4 gloggkrydder:5 tranebaer:5 ingefaer:4 mynte:2 eplemost:3 solbaer:3 sitron:4 ananas:3 flote:0 kakao:-6 kaffe:-7 kokos:-2 sukkerlake:-3 honning:-2 gin:0 tequila:-3');
par('ingefaerol', 'lime:10 sitron:8 eplemost:9 tranebaer:7 grenadine:8 mynte:7 appelsin:6 ananas:7 solbaer:6 honning:5 sukkerlake:3 kanel:4 gloggkrydder:3 ingefaer:4 vaniljeis:4 flote:-6 kakao:-6 kaffe:-5 kokos:1 vann:-5');
par('kaffe', 'flote:9 kakao:9 vaniljeis:10 brunost:6 kanel:6 honning:4 sukkerlake:6 kokos:5 lime:-8 sitron:-7 ananas:-8 eplemost:-7 tranebaer:-7 solbaer:-7 gin:-6 mynte:1 grenadine:-6 appelsin:-2 ingefaer:1 gloggkrydder:3 vann:3 tequila:-1');
par('kakao', 'flote:10 kanel:8 mynte:8 vaniljeis:9 ingefaer:5 gloggkrydder:6 kokos:7 brunost:8 honning:4 sukkerlake:3 appelsin:3 lime:-9 sitron:-9 gin:-6 ananas:-6 tranebaer:-3 eplemost:-5 tequila:-4 sodavann:-8 grenadine:0 solbaer:-3 vodka:2 vann:-2');
par('vann', 'solbaer:10 honning:8 sitron:7 ingefaer:9 gloggkrydder:5 kanel:5 eplemost:5 lime:4 tranebaer:4 appelsin:2 sukkerlake:3 mynte:7 grenadine:1 flote:-4 kokos:-5 cola:-8 tonic:-8 julebrus:-7 sodavann:-6 vaniljeis:-6 ananas:-2 vodka:-2 gin:-3 tequila:-3');
par('tranebaer', 'lime:7 appelsin:7 eplemost:6 kanel:5 gloggkrydder:6 ananas:6 sitron:5 mynte:5 ingefaer:5 solbaer:4 honning:4 sukkerlake:4 grenadine:3 flote:-4 kokos:1 vaniljeis:3');
par('appelsin', 'grenadine:8 ananas:8 kanel:6 ingefaer:6 gloggkrydder:7 honning:5 sitron:5 vaniljeis:5 kokos:5 mynte:4 eplemost:4 lime:4 solbaer:3 sukkerlake:1 flote:-3');
par('ananas', 'kokos:10 lime:8 mynte:7 grenadine:6 ingefaer:6 sitron:5 eplemost:3 sukkerlake:1 vaniljeis:5 honning:3 kanel:3 flote:-3 solbaer:1');
par('eplemost', 'kanel:10 ingefaer:9 gloggkrydder:9 honning:7 sitron:6 mynte:6 lime:5 solbaer:7 vaniljeis:5 kokos:-1 grenadine:3 sukkerlake:1 flote:-2 brunost:3');
par('solbaer', 'gloggkrydder:9 kanel:8 ingefaer:7 sitron:6 lime:5 honning:4 vaniljeis:5 mynte:5 sukkerlake:-1 flote:0 kokos:0 grenadine:0');
par('lime', 'mynte:9 sukkerlake:9 honning:8 ingefaer:8 grenadine:5 kokos:6 kanel:-3 gloggkrydder:-4 sitron:3 flote:-10 vaniljeis:-3');
par('sitron', 'sukkerlake:9 honning:10 ingefaer:9 mynte:7 grenadine:6 kanel:3 gloggkrydder:3 kokos:1 flote:-10 vaniljeis:-3');
par('honning', 'ingefaer:9 kanel:8 mynte:4 flote:3 vaniljeis:4 kokos:2 gloggkrydder:6 grenadine:-3 sukkerlake:-3 brunost:2');
par('flote', 'vaniljeis:3 kanel:5 kokos:3 grenadine:0 gin:-4 tequila:-4 sukkerlake:3 mynte:3 gloggkrydder:2 ingefaer:0 brunost:3');
par('kokos', 'vaniljeis:6 mynte:3 kanel:4 grenadine:3 gin:-3 akevitt:-8 ingefaer:4 sukkerlake:-2 whisky:-3');
par('mynte', 'sukkerlake:6 vaniljeis:7 kanel:-5 gloggkrydder:-5 ingefaer:5 grenadine:1 akevitt:-3 konjakk:0');
par('kanel', 'gloggkrydder:4 ingefaer:6 vaniljeis:6 sukkerlake:4 brunost:4 gin:-3 vodka:1 tequila:0 lysrom:2 grenadine:0');
par('vaniljeis', 'brunost:5 grenadine:5 gloggkrydder:3 sukkerlake:-3 gin:-4 akevitt:-1 tequila:-3 lysrom:3');
par('ingefaer', 'gloggkrydder:5 sukkerlake:6 grenadine:3');
const BASE = new Set(['vodka', 'gin', 'lysrom', 'morkrom', 'tequila', 'whisky', 'konjakk', 'akevitt']), BRUS = new Set(['tonic', 'cola', 'julebrus', 'ingefaerol', 'sodavann']), MELK = new Set(['flote', 'kakao', 'vaniljeis', 'romme', 'brunost']), VARM = new Set(['kaffe', 'kakao', 'vann']);
export const passer = (a, b) => { const p = PAR[nokkel(a, b)]; if (p !== undefined) return p; if (BASE.has(a) && BASE.has(b)) return -.55; if (BRUS.has(a) && BRUS.has(b)) return -.3; return 0; };

// --- Likhet med en ekte oppskrift: 0 til 1 ---
const BYTT = { lime: { sitron: .6 }, sitron: { lime: .6 }, sukkerlake: { honning: .7, grenadine: .3 }, honning: { sukkerlake: .6 }, lysrom: { morkrom: .65 }, morkrom: { lysrom: .65 }, whisky: { konjakk: .45 }, konjakk: { whisky: .45 }, sodavann: { tonic: .35 }, tonic: { sodavann: .3 }, vodka: { gin: .4 }, gin: { vodka: .4 }, flote: { vaniljeis: .4 }, ingefaerol: { sodavann: .2 }, kanel: { gloggkrydder: .7 }, gloggkrydder: { kanel: .6 } };
const IDEAL = Object.fromEntries(OPPSKRIFTER.map((r) => [r.id, r.del.map(([id, n]) => { const v = id.split('|'); return { v, n: VARE[v[0]].mal === 'cl' ? n / 2 : n, lite: lite(v[0]) }; })]));
export function likhet(blanding, r) {
  const a = tell(blanding), ider = Object.keys(a), sum = ider.reduce((s, x) => s + a[x], 0), del = IDEAL[r.id], brukt = new Set(), i = [];
  if (!sum) return { x: 0, mangler: del.map((d) => d.v[0]), ekstra: [], mye: null, lite: null };
  for (const d of del) { const har = d.v.filter((v) => a[v]); let n = har.reduce((s, v) => s + a[v], 0), k = 1, for_ = null; har.forEach((v) => brukt.add(v)); i.push({ d, n, k, for_ }); }
  for (const e of i) if (!e.n) for (const v of e.d.v) for (const [b, k] of Object.entries(BYTT[v] || {})) if (!e.n && a[b] && !brukt.has(b) && !r.kan.includes(b)) { e.n = a[b]; e.k = k; e.for_ = b; brukt.add(b); }
  // Finn den størrelsen på drinken som passer best, og gi slingringsmonn for at man bare kan helle hele mål
  const avvik = (e, s) => { if (!e.n) return 1; if (e.d.lite) return e.n > 3 ? .25 * (e.n - 3) : 0; const m = e.d.n * s, d = Math.abs(e.n - m) - .55; return d <= 0 ? 0 : klem(d / Math.max(.9, m) * .95); }, vekt = (e) => (e.d.lite || e.d.n >= .7 ? 1 : e.d.n >= .45 ? .75 : .4);
  const W = i.reduce((s, e) => s + vekt(e), 0); let best = null;
  for (let s = .3; s <= 4; s *= 1.05) { const x = i.reduce((t, e) => t + vekt(e) * e.k * (1 - avvik(e, s)) * (e.n ? 1 : 0), 0) / W; if (!best || x > best.x + 1e-9) best = { x, s }; }
  const ekstra = ider.filter((x) => !brukt.has(x)); let x = best.x;
  for (const e of ekstra) { const u = a[e] / sum; if (r.kan.includes(e)) x -= Math.max(0, u - .28) * .8; else x -= .11 + .55 * u + (VARE[e].slag === 'rart' ? .3 : 0) + (MELK.has(e) && !del.some((d) => d.v.some((v) => MELK.has(v))) ? .1 : 0); }
  const skjev = i.filter((e) => e.n && !e.d.lite).map((e) => ({ id: e.for_ || e.d.v.find((v) => a[v]) || e.d.v[0], a: avvik(e, best.s), opp: e.n > e.d.n * best.s })).sort((p, q) => q.a - p.a)[0];
  return { x: klem(x), mangler: i.filter((e) => !e.n || e.for_).map((e) => e.d.v[0]), byttet: i.filter((e) => e.for_).map((e) => [e.for_, e.d.v[0]]), ekstra: ekstra.filter((e) => !r.kan.includes(e)).sort((p, q) => (VARE[q].slag === 'rart') - (VARE[p].slag === 'rart') || a[q] - a[p]), skjev: skjev && skjev.a > .08 ? skjev : null };
}
// Isen, ristingen, glasset og pynten: 0 til 1, og det viktigste som var feil
export function servering(blanding, valg, r) {
  const feil = []; let s = 1; const mk = valg.miks || 0, is = valg.is ? 1 : 0;
  if (r.is !== 2 && r.is !== is) { s -= .34; feil.push(r.is ? 'is' : 'ikkeis'); }
  const vil = r.miks === 3 ? [0, 2] : r.miks === 4 ? [1, 2] : [r.miks]; if (!vil.includes(mk)) { s -= r.miks === 1 || mk === 1 ? .3 : .16; feil.push(r.miks === 1 ? 'rist' : mk === 1 ? 'ikkerist' : r.miks === 0 ? 'ikkeror' : 'ror'); }
  if (!r.glass.includes(valg.glass ?? 1)) { s -= .22; feil.push('glass'); } const p = valg.pynt ?? -1; if (r.pynt.length && !r.pynt.includes(p)) { s -= p < 0 ? .14 : .1; feil.push('pynt'); }
  return { s: klem(s), feil };
}

// --- Navn på egne drinker ---
const ORD = {
  vodka: 'Frostnatt:m Isdans:m', gin: 'Granskog:m Einerbakke:m', lysrom: 'Palmebris:m Strandtur:m', morkrom: 'Piratskatt:m Skattekiste:m', tequila: 'Kaktusdans:m Ørkenstorm:m', whisky: 'Peiskos:m Skinnstol:m', konjakk: 'Fløyelsdrøm:m Lenestol:m', akevitt: 'Julebord:n Fjellvett:n Karvesti:m',
  appelsinlikor: 'Solnedgang:m', kaffelikor: 'Midnattstime:m', vermut: 'Rubin:m', rodbitter: 'Ilddråpe:m', aperitiff: 'Solglimt:n', musserende: 'Nyttårsrakett:m Stjernedryss:n', rodvin: 'Fløyelsnatt:m',
  tonic: 'Nordlys:n', sodavann: 'Fossefall:n', cola: 'Kveldsbrus:m', julebrus: 'Julestjerne:m Nissedans:m', ingefaerol: 'Dragepust:n', kaffe: 'Morgenfugl:m Nattevakt:m', kakao: 'Skihytte:m Pysjamasfest:m', vann: 'Badestamp:m',
  tranebaer: 'Tranedans:m', appelsin: 'Påskesol:m', ananas: 'Sydentur:m', eplemost: 'Eplehage:m Epleslang:m', solbaer: 'Solbærnatt:m', lime: 'Limebris:m', sitron: 'Sitronsmil:n', sukkerlake: 'Sukkerspinn:n', grenadine: 'Rosenkyss:n', honning: 'Humledans:m Bikube:m',
  flote: 'Snøfonn:m Skybanke:m', kokos: 'Kokosøy:m', vaniljeis: 'Snømann:m Isbre:m', mynte: 'Myntebris:m Skogsbad:n', kanel: 'Kanelkos:m Pepperkake:m', gloggkrydder: 'Julenatt:m', ingefaer: 'Ingefærild:m',
  brunost: 'Brunostbris:m Seterdans:m', tran: 'Fiskebrygge:m Trandråpe:m', sild: 'Sildestim:m', romme: 'Rømmegrøt:m Seterdrøm:m', sennep: 'Sennepsstorm:m Pølsebu:m', ribbefett: 'Ribbedans:m', lutefisk: 'Skjelvedans:m',
};
const FELLES = 'Snøstorm:m Fjordskum:n Trollbrygg:n Vintereventyr:n Skitur:m Snøball:m Reinsdyrkyss:n Hyttekos:m Vikingbrøl:n Fjellskred:n'.split(' '), DAARLIG = 'Gymsokk:m Oppvaskvann:n Fjøsgulv:n Støvsuger:m Regnværsdag:m Kloakkfest:m Sokkesaft:m'.split(' ');
const EIER = ['Bestemors', 'Nissens', 'Trollets', 'Reinsdyrets', 'Nissemors', 'Kongens', 'Fjøsnissens', 'Snømannens', 'Elgens', 'Postmannens'], GODT = ['Hemmelighet', 'Drøm', 'Favoritt', 'Nattdrikk', 'Trøst', 'Skatt', 'Gullgruve'], ILLE = ['Hevn', 'Badevann', 'Skrekk', 'Fotbad', 'Mareritt', 'Straffelekse'];
const STED = ['på Toten', 'i Tromsø', 'på Voss', 'på Finse', 'i Molde', 'på Hamar', 'i Lofoten', 'i Bergen', 'på Røros', 'på Dovre', 'i Setesdal', 'på Jæren'];
const FARGEORD = { rosa: 'Rosa', rod: 'Rød Rødt', oransje: 'Oransje', gul: 'Gul Gult', gyllen: 'Gyllen Gyllent', gronn: 'Grønn Grønt', lilla: 'Lilla', brun: 'Brun Brunt', hvit: 'Hvit Hvitt', klar: 'Klar Klart', mork: 'Mørk Mørkt', blek: 'Blek Blekt' };
export function fargeord(h) {
  const [r, g, b] = rgb(h).map((x) => x / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), L = (M + m) / 2, S = M === m ? 0 : (M - m) / (1 - Math.abs(2 * L - 1)), d = M - m || 1, H = 60 * (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4);
  if (L < .2) return 'mork'; if (L > .88) return S > .5 && M - m > .08 ? 'blek' : 'hvit'; if (M - m < .1) return L > .7 ? 'hvit' : 'mork'; if (H < 14 || H >= 338) return L > .62 ? 'rosa' : 'rod'; if (H < 40) return L < .4 || S < .45 ? 'brun' : 'oransje'; if (H < 52) return L < .36 ? 'brun' : 'gyllen'; if (H < 68) return 'gul'; if (H < 170) return 'gronn'; return H < 250 ? 'klar' : H < 315 ? 'lilla' : 'rosa';
}
const bøy = (t, k) => { const [a, b = a] = t.split(' '); return k === 'n' ? b : a; };
export function lagNavn(blanding, poeng, valg = {}) {
  const a = tell(blanding), ider = Object.keys(a).sort((x, y) => (VARE[y].slag === 'rart') - (VARE[x].slag === 'rart') || a[y] * Math.max(.6, volum(y)) - a[x] * Math.max(.6, volum(x)) || (x < y ? -1 : 1)); if (!ider.length) return 'Tomt glass';
  const h = hash(ider.map((x) => x + a[x]).join() + (valg.is || 0) + (valg.miks || 0) + '/' + (valg.frø || 0)), velg = (l, k) => l[Math.floor(h / k) % l.length], god = poeng >= 62, ille = poeng < 26;
  const topp = ider.slice(0, 3).flatMap((x) => (ORD[x] || '').split(' ')).filter(Boolean), ord = [...topp, ...(ille ? DAARLIG : FELLES).slice(h % 5, h % 5 + 2)], [n, k] = velg(ord, 7).split(':');
  const s = summer(a, valg), trekk = [FARGEORD[fargeord(blandFarge(blanding))], FARGEORD[fargeord(blandFarge(blanding))]];
  if (s.boble > .35) trekk.push('Sprudlende', 'Boblende'); if (s.sterkt > .42) trekk.push('Vill Vilt', 'Heftig'); if (s.surt > .26) trekk.push('Syrlig', 'Frekk Frekt'); if (s.sott > .5) trekk.push('Søt Søtt'); if (s.kremet > .3) trekk.push('Kremet', 'Myk Mykt'); if (s.krydder > .25) trekk.push('Krydret'); if (s.varm > .3 && !valg.is) trekk.push('Glovarm Glovarmt', 'Lun Lunt'); if (s.rart) trekk.push('Mystisk', 'Skummel Skummelt', 'Tvilsom Tvilsomt'); if (poeng >= 80) trekk.push('Magisk', 'Himmelsk', 'Strålende');
  const form = Math.floor(h / 131) % 20; let t = form < 11 ? `${bøy(velg(trekk, 53), k)} ${n}` : form < 16 ? `${velg(EIER, 17)} ${velg(god ? GODT : ille ? ILLE : [...GODT, ...ILLE], 311)}` : `${n} ${velg(STED, 41)}`;
  return t.length > 26 ? `${bøy(trekk[0], k)} ${n}`.slice(0, 26) : t;
}

// Smaken per slurk, etter at isen og ristingen har spedd ut
function summer(a, valg = {}, flat) {
  const V = Math.max(.001, Object.entries(a).reduce((s, [id, n]) => s + n * volum(id), 0)), is = valg.is || valg.miks === 1, tynn = V * (is ? (valg.miks === 1 ? 1.25 : valg.miks === 2 ? 1.18 : 1.1) : 1), c = { V, varm: 0, rart: 0 };
  for (const k of ['sott', 'surt', 'bittert', 'sterkt', 'salt', 'kremet', 'boble', 'frukt', 'urt', 'krydder']) c[k] = 0;
  for (const [id, n] of Object.entries(a)) { const x = VARE[id]; for (const k in x.smak) c[k] += x.smak[k] * n * (lite(id) ? Math.min(1, 2.2 / n) : 1) / tynn * (k === 'boble' && flat?.has(id) ? 0 : 1); if (x.varm) c.varm += n * volum(id) / V; if (x.slag === 'rart') c.rart += 1; }
  return c;
}

const RART = {
  tran: ['Tran! Nissen husker barndommen, og den var fæl', 'Smaker brygge en regnværsdag'], sild: ['Det svømmer en sild i nærheten', 'Sild hører hjemme på brødskiva'], romme: ['Rømme er til vafler, ikke til glasset', 'Rømmen ble hengende i skjegget'], sennep: ['Sennep er til pølser, ikke til drinker', 'Sennepen gikk rett i nesa'],
  ribbefett: ['Ribbefettet la seg som et lokk', 'Smaker oppvasken etter ribba'], lutefisk: ['Lutefisk i glass. Det skjelver ennå', 'Lutefisken nekter å bli drink'], brunost: ['Brunosten satte seg fast i ganen', 'Brunosten trives best på vaffelen'],
};

// Selve dommen. Gir { poeng 0–100, grunn, navn, kjent: id eller null, reaksjon }
export function smakspoeng(blanding, valg = {}) {
  const v = { is: 0, miks: 0, glass: 1, pynt: -1, frø: 0, ...valg }, inn = (blanding || []).filter(([id, n]) => VARE[id] && n > 0), a = tell(inn), ider = Object.keys(a), sum = ider.reduce((s, x) => s + a[x], 0);
  if (!sum) return { poeng: 0, grunn: 'Tomt glass. Nissen leter under bordet', navn: 'Tomt glass', kjent: null, reaksjon: 'ok' };
  const mx = v.miks ? Math.min(inn.length, v.mx ?? inn.length) : 0, flat = new Set(v.miks === 1 ? inn.slice(0, mx).filter(([id]) => VARE[id].smak.boble > .3).map(([id]) => id) : []);
  const c = summer(a, v, flat), N = ider.length, grunner = [], minus = (n, t, r) => { if (n > 0) grunner.push([-n, t, r]); }, pluss = (n, t) => { if (n > 0) grunner.push([n, t]); }, h = hash(ider.sort().map((x) => x + a[x]).join() + v.frø), velg = (l) => l[h % l.length];
  const rare = ider.filter((x) => VARE[x].slag === 'rart'), brunostOk = rare.length === 1 && a.brunost && a.brunost <= 2 && (a.kakao >= 2 || a.kaffe >= 2) && !a.lime && !a.sitron;

  // 1. Hvor godt tingene passer sammen, to og to
  let H = 0, P = 0, verst = [0], best = [0]; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) { const p = passer(ider[i], ider[j]), w = Math.min(1, a[ider[i]] / sum * 5) * Math.min(1, a[ider[j]] / sum * 5) * .5 + .5; H += p * w * (p < 0 ? 1.45 : 1); P += w; if (p < verst[0]) verst = [p, ider[i], ider[j]]; if (p > best[0]) best = [p, ider[i], ider[j]]; }
  const harmoni = P ? H / P : 0; let poeng = 41 + harmoni * 46;
  if (best[0] >= .8 && harmoni > .25) pluss(harmoni * 22, velg([`${stor(navnet(best[1]))} og ${navnet(best[2])} er et drømmepar`, `${stor(navnet(best[1]))} og ${navnet(best[2])} danser i glasset`, `${stor(navnet(best[1]))} og ${navnet(best[2])}: sånn skal det gjøres`]));
  if (verst[0] <= -.4) { const s = -verst[0] * 20; poeng -= s; minus(s + 8, velg([`${stor(navnet(verst[1]))} og ${navnet(verst[2])} er uvenner i glasset`, `${stor(navnet(verst[1]))} og ${navnet(verst[2])} krangler hele veien ned`])); }

  // 2. Fløte og sitrus skiller seg
  const melk = ider.filter((x) => MELK.has(x)), sur = ider.filter((x) => VARE[x].smak.surt >= .6 && x !== 'romme'); if (melk.length && sur.length) { poeng -= 24; minus(40, `${stor(navnet(melk[0]))} og ${navnet(sur[0])} skiller seg`, 'aesj'); }

  // 3. Søtt mot surt, bittert og sterkt
  const mot = c.surt * 1.05 + c.bittert * .75 + c.sterkt * .32 + c.krydder * .12, d = c.sott - mot, sterkRein = c.sterkt - .3 * c.sott - .2 * c.surt - .12 * c.kremet;
  if (d < -.13) { const s = klem((-d - .13) * 105, 0, 38); poeng -= s; if (c.surt >= c.bittert * .8 && c.surt * 2.6 > c.sterkt) minus(s + 4, velg(['Alt for surt, munnen krøller seg sammen', 'Så surt at skjegget krøller seg', 'Surt! Her mangler det noe søtt']), 'sur'); else if (c.bittert * 2.2 > c.sterkt) minus(s + 4, velg(['Bittert som en mandag i november', 'Alt for bittert, det trengs noe søtt']), 'sur'); }
  if (d > .3) { const s = klem((d - .3) * 80, 0, 34); poeng -= s; minus(s + 4, velg(['Alt for søtt, det hviner i tennene', 'Så søtt at tannlegen ringte', 'Rene godteposen. Her trengs noe surt'])); }
  if (Math.abs(d + .0) < .17 && c.surt > .1 && c.sott > .12) { poeng += 9; pluss(11, 'Perfekt balanse mellom søtt og surt'); }

  // 4. Styrke
  if (sterkRein > .42) { const s = klem((sterkRein - .42) * 120, 0, 42); poeng -= s; minus(s + 6, velg(['Alt for sterkt, det ryker av ørene', 'Så sterkt at nisselua lettet', 'Sterkt! Her trengs det noe å blande ut med']), 'sterk'); }
  // 5. Smaker det noe?
  const kraft = c.sott + c.surt + c.bittert + c.sterkt * .7 + c.krydder * .6 + c.urt * .6 + c.kremet * .5 + c.frukt * .3; if (kraft < .42) { const s = klem((.42 - kraft) * 110, 0, 34); poeng -= s; minus(s + 5, velg(['Smaker mest vann', 'Tynt. Nissen måtte se om det var noe i glasset'])); }
  // 6. Bobler, varme og is
  if (flat.size) { const s = 9 + 12 * Math.min(1, [...flat].reduce((t, x) => t + a[x], 0) / sum * 1.6); poeng -= s; minus(s + 8, velg(['Boblene ble borte da du ristet', 'Rist aldri noe med bobler, de rømmer'])); }
  else if (c.boble > .22) { poeng += 5; pluss(6, velg(['Friskt og fullt av bobler', 'Boblene kiler i nesa på den gode måten'])); }
  if (c.varm > .3 && c.boble > .15) { poeng -= 16; minus(24, 'Varmt og brusende på én gang? Det skummet over'); }
  if (c.varm > .45 && v.is && !(v.miks === 1) && !a.vaniljeis) { poeng -= 13; minus(17, velg(['Isen smeltet, og nå er den lunken', 'Is i noe varmt blir bare lunkent'])); } else if (c.varm > .45 && !v.is) { poeng += 5; pluss(8, velg(['Varmer helt ned i tærne', 'Som å få pledd og peis i en kopp'])); }
  if (c.varm < .25 && !v.is && v.miks !== 1 && !a.vaniljeis && c.sterkt > .18 && !a.rodvin) { poeng -= 7; minus(9, 'Lunken. Denne trenger is'); }
  if (v.miks === 1 && c.kremet > .2 && c.varm < .4) poeng += 3; if (!v.miks && N >= 4 && !flat.size) { poeng -= 3; minus(4, 'Alt ligger i lag. Den trengte en omrøring'); }
  // 7. Alt for mye rart, alt for mange ting, eller bare én ting
  if (N > 5) { const s = (N - 5) * 7 + (N > 7 ? 8 : 0); poeng -= s; minus(s + 5, velg([`${N} ting i ett glass? Alt smaker brunt`, 'For mange ting på én gang, det ble gjørme'])); }
  if (N === 1) { poeng = VARE[ider[0]].slag === 'sprit' ? 9 : VARE[ider[0]].slag === 'surt' || ider[0] === 'vann' || ider[0] === 'flote' || lite(ider[0]) ? 7 : 27; grunner.length = 0; minus(50, BASE.has(ider[0]) ? `Det er jo bare ${navnet(ider[0])}. Nissen må sette seg` : `Det er jo bare ${navnet(ider[0])}`, BASE.has(ider[0]) ? 'sterk' : VARE[ider[0]].slag === 'surt' ? 'sur' : 'ok'); }
  if (c.V < 2.5) { const s = c.V < 1.5 ? 16 : 8; poeng -= s; minus(s + 4, 'Bare en slurk? Nissen er tørst!'); }
  if (c.kremet > .75) { poeng -= 14; minus(16, 'Dette er pålegg, ikke en drink'); }
  if (c.krydder > .55 && !a.ingefaerol) { poeng -= 10; minus(12, 'Så mye krydder at Nissen nyste'); }
  if (brunostOk) { poeng = Math.max(poeng, 62) + 8; pluss(60, a.kakao ? 'Brunost i kakaoen? Helt genialt!' : 'Brunost i kaffen? Det smaker karamell!'); }
  else if (rare.length) { poeng = poeng * .22 - 7 * (rare.length - 1); const r = rare.sort((x, y) => a[y] - a[x])[0]; minus(90, RART[r][h % 2], 'aesj'); }
  // 8. Pynt og glass løfter litt
  const varmt = c.varm > .45; if (!rare.length) { if (varmt ? v.glass === 5 || v.glass === 4 : c.boble > .3 ? [1, 3, 4].includes(v.glass) : v.glass !== 5) poeng += 2; else poeng -= 3; if (v.pynt >= 0) poeng += 2; }
  if (!rare.length && c.frukt > .3 && harmoni > .2) pluss(5, 'Frisk og full av frukt'); if (!rare.length && c.krydder > .15 && c.varm > .4 && harmoni > .3) pluss(9, 'Smaker jul i hver eneste slurk'); if (!rare.length && c.kremet > .25 && harmoni > .3) pluss(7, 'Kremet og mild som en sky');

  // 9. Er det en ekte klassiker?
  let kjent = null, topp = 0; for (const r of OPPSKRIFTER) { const l = likhet(inn, r), x = l.x + servering(inn, v, r).s * .001 + r.del.length * .002; if (l.x > .3 && x > topp) { topp = x; kjent = r; } }
  const naer = kjent; if (topp < .87) kjent = null; if (kjent) { const s = servering(inn, v, kjent).s, k = 84 + 9 * klem((topp - .87) / .13) + 7 * s - (flat.size ? 14 : 0); if (k >= poeng) poeng = k; if (!flat.size) { grunner.length = 0; pluss(80, s > .8 ? velg([`${kjent.navn}, akkurat slik den skal være`, `En ekte ${midt(kjent)}. Nissen klapper`]) : `${kjent.navn}! ${stor(tips(kjent, servering(inn, v, kjent).feil[0]))}`); } }
  else if (topp > .66 && !rare.length && !(melk.length && sur.length)) { poeng = Math.max(poeng, 38 + 46 * (topp - .66) / .21); if (poeng >= 45) pluss(7, `Nesten en ${midt(naer)}`); }
  if (!kjent) poeng = Math.min(poeng, [0, 40, 86, 93, 97, 97][N] ?? 90); // bare de ekte klassikerne når helt til topps med to ting i glasset

  poeng = Math.round(klem(poeng, 1, 100)); grunner.sort((x, y) => (poeng >= 58 ? y[0] - x[0] : x[0] - y[0])); const g = grunner[0], nei = g && g[0] < 0;
  const grunn = g && (poeng >= 58) !== nei ? g[1] : poeng >= 75 ? 'Dette vil Nissen ha mer av' : poeng >= 58 ? velg(['Godt! Litt til, så er den perfekt', 'Den går fint an å tømme']) : poeng >= 40 ? velg(['Helt grei. Den mangler noe som overrasker', 'Midt på treet, men treet er pent']) : velg(['Tja. Nissen har smakt bedre', 'Rare greier, men det kunne vært verre']);
  const reaksjon = poeng >= 84 ? 'himmelsk' : poeng >= 62 ? 'god' : poeng >= 40 ? 'ok' : (nei && g[2]) || (poeng < 24 ? 'aesj' : 'ok');
  return { poeng, grunn, navn: kjent ? kjent.navn : lagNavn(inn, poeng, v), kjent: kjent?.id || null, reaksjon };
}
const FEILORD = { is: 'den skulle hatt is', ikkeis: 'den skal være uten is', rist: 'den skulle vært ristet', ikkerist: 'den skal ikke ristes', ror: 'den skulle vært rørt', ikkeror: 'den skal ikke røres', glass: 'men det er feil glass', pynt: 'den mangler bare pynten' };
const tips = (r, f) => FEILORD[f] || 'nesten som i boka';

// Dommen over en bestilt drink: hvor nær er den den ekte?
export function bestillingspoeng(blanding, valg, id) {
  const r = OPPSKRIFT[id], inn = (blanding || []).filter(([x, n]) => VARE[x] && n > 0), v = { is: 0, miks: 0, glass: 1, pynt: -1, frø: 0, ...valg }; if (!inn.length) return { poeng: 0, grunn: 'Tomt glass. Nissen leter under bordet', navn: 'Tomt glass', kjent: null, reaksjon: 'ok' };
  const l = likhet(inn, r), s = servering(inn, v, r), fri = smakspoeng(inn, v), rart = l.ekstra.find((x) => VARE[x].slag === 'rart'), antall = l.mangler.length, h = hash(JSON.stringify(inn) + v.frø);
  // Den som mangler én ting av fire skal fortsatt få godt med poeng, den som bommer på alt får litt for smaken
  let poeng = 100 * (.86 * l.x ** 1.35 + .14 * s.s * l.x); poeng = Math.max(poeng, Math.min(24, fri.poeng * .3)); if (rart) poeng = Math.min(poeng, 22); poeng = Math.round(klem(poeng, 1, 100));
  const en = midt(r), N = [...new Set(l.mangler)];
  const grunn = rart ? `${stor(navnet(rart))} i en ${en}? Nei, nei, nei` : l.x > .985 && s.s > .97 ? ['Akkurat som i boka. Nissen feller en tåre', 'Helt perfekt. Er du bartender til vanlig?'][h % 2] : l.byttet?.length && l.x > .4 ? `${stor(navnet(l.byttet[0][0]))} der det skulle vært ${navnet(l.byttet[0][1])}` : N.length === 1 ? `Den mangler ${navnet(N[0])}` : N.length === 2 ? `Den mangler ${navnet(N[0])} og ${navnet(N[1])}` : l.ekstra.length && l.x < .9 ? `${stor(navnet(l.ekstra[0]))} hører ikke hjemme i denne` : N.length ? `Dette er langt unna en ${en}` : l.skjev ? `For ${l.skjev.opp ? 'mye' : 'lite'} ${navnet(l.skjev.id)}` : s.feil.length ? stor(`${s.feil[0] === 'glass' ? 'riktig drink, ' : 'nesten! '}${FEILORD[s.feil[0]]}`) : 'Så nær at Nissen må smake en gang til';
  return { poeng, grunn, navn: l.x > .8 ? r.navn : l.x > .55 ? `Nesten ${en}` : fri.kjent ? fri.navn : lagNavn(inn, Math.min(poeng, fri.poeng), v), kjent: l.x > .87 ? r.id : null, reaksjon: poeng >= 84 ? 'himmelsk' : poeng >= 62 ? 'god' : poeng >= 40 ? 'ok' : rart ? 'aesj' : ['sur', 'sterk', 'aesj'].includes(fri.reaksjon) ? fri.reaksjon : 'ok' };
}

// Drypp i andres glass: hvor mange smakspoeng det tar. Av og til blir drinken bedre av det!
export function drypp(blanding, hva) {
  const a = tell(blanding); if (!Object.keys(a).length) return { n: 0 };
  if (hva === 'chili' && a.kakao >= 2) return { n: 8, grunn: 'Chili i kakaoen? Nissen elsker det!' };
  if (hva === 'salt' && a.tequila && (a.lime || a.sitron)) return { n: 6, grunn: 'Salt i en tequiladrink? Det skal jo være der!' };
  if (hva === 'salt' && (a.kakao >= 2 || a.kaffelikor)) return { n: 5, grunn: 'Litt salt, og plutselig smaker det karamell!' };
  return { n: { tran: -20, salt: -16, chili: -16 }[hva] || 0 };
}
export { medAlkohol };
