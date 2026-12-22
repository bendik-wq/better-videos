// Finner den beste vinkelen for hvert spørsmål: snur tingen, teller hvor mye av delen som synes, og velger der den synes best. Skriver vinkler.js. Kjøres etter pakk.mjs.
import { readFileSync, writeFileSync } from 'node:fs'; import { lesGlb, tegnTing, SKJULT } from './glb.js'; import { BANK } from './bank.js';
const b = readFileSync(new URL('./modell.glb', import.meta.url)), ting = await lesGlb(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), W = 220, H = 170, KRAV = { sykkel_krank: g => Math.abs(g - .5) < .25 }, ut = {}, r2 = x => Math.round(x * 100) / 100;
for (const { ting: t, del } of BANK) {
  const D = Object.fromEntries(Object.entries(ting[t]).filter(([d]) => d === del || !SKJULT.has(t + '_' + d))); let lo = [9, 9, 9], hi = [-9, -9, -9]; for (const d of Object.values(D)) for (const i of d.I) for (let e = 0; e < 3; e++) { lo[e] = Math.min(lo[e], d.P[i * 3 + e]); hi[e] = Math.max(hi[e], d.P[i * 3 + e]); }
  const m = lo.map((x, i) => (x + hi[i]) / 2), zoom = 24, kam = { x: m[0], y: m[1], z: m[2], zoom }; let best = { p: -1 };
  for (let gir = -Math.PI; gir < Math.PI; gir += Math.PI / 20) for (const tipp of [.02, .16, .32, .5]) { if (KRAV[t + '_' + del] && !KRAV[t + '_' + del](gir)) continue;
    const v = { gir, tipp, ...kam }, o = tegnTing(D, W, H, v, true), nr = o.navn.indexOf(del) + 1; let synlig = 0; for (const x of o.nr) synlig += x === nr; if (!synlig) continue;
    let alene = 0; for (const x of tegnTing({ d: D[del] }, W, H, v, true).nr) alene += x; const fri = synlig / alene, p = Math.sqrt(synlig) * (.35 + .65 * fri) * (1 - .1 * Math.abs(gir)) * (Math.abs(gir) > 1.75 ? .8 : 1) * (1 - Math.abs(tipp - .16) * .35) * (Math.abs(gir) < .2 ? .93 : 1); if (p > best.p) best = { p, v, fri, synlig };
  }
  // Den største sammenhengende synlige biten får ring og pil
  const w = W * 3, h = H * 3, o = tegnTing(D, w, h, { ...best.v, zoom: zoom * 3 }, true), nr = o.navn.indexOf(del) + 1, sett = new Uint8Array(w * h); let bit = [];
  for (let s = 0; s < w * h; s++) { if (sett[s] || o.nr[s] !== nr) continue; const ko = [s]; sett[s] = 1; for (let i = 0; i < ko.length; i++) for (const n of [1, -1, w, -w, w + 1, w - 1, -w + 1, -w - 1]) { const q = ko[i] + n; if (q >= 0 && q < w * h && !sett[q] && o.nr[q] === nr) { sett[q] = 1; ko.push(q); } } if (ko.length > bit.length) bit = ko; }
  const cx = bit.reduce((a, i) => a + i % w, 0) / bit.length, cy = bit.reduce((a, i) => a + (i / w | 0), 0) / bit.length, av = i => Math.hypot(i % w - cx, (i / w | 0) - cy); let mid = bit[0]; for (const i of bit) if (av(i) < av(mid)) mid = i; const R = bit.map(av).sort((a, b) => a - b)[Math.floor(bit.length * .96)] / zoom / 3;
  (ut[t] ||= {})[del] = [r2(best.v.gir), best.v.tipp, ...o.tilbake(mid).map(r2), r2(R)]; ut[t].midt = m.map(r2); ut[t].storst = r2(Math.max((hi[0] - lo[0]) / 1.5, hi[1] - lo[1], (hi[2] - lo[2]) / 1.5)); ut[t].bunn = r2(lo[1]);
  console.log(t, del, 'gir', best.v.gir.toFixed(2), 'tipp', best.v.tipp, 'synlig', Math.round(best.fri * 100) + ' %', best.synlig, 'radius', r2(R), best.synlig < 25 || best.fri < .25 ? '  <-- SVAK' : '');
}
writeFileSync(new URL('./vinkler.js', import.meta.url), '// Laget av vinkler.mjs: per del [gir, tipp, x, y, z, radius], og per ting midtpunkt, størrelse og bunn\nexport default ' + JSON.stringify(ut) + ';\n');
