// Tre omganger med svarknapper. I «Sett nåla!» er mobilen et kart: trykk der du tror stedet er, kartet zoomer inn, trykk igjen for å treffe bedre, og lås.
import { svarknapper, kvissResultat } from '../felles/mobil.js';
import { hentKart, flat, grad, FARGER } from './kartdata.js';
import { kmTekst } from './regn.js';
const kviss = svarknapper(), UTSNITT = { N: [57.4, 73.4, 3.4, 31.6], E: [34.5, 70, -25, 42], V: [-57, 79, -178, 180] }, klem = (x, a, b) => Math.max(a, Math.min(b, x));
let stier; // kartet som ferdige streker, i to finheter
function lagStier() {
  if (stier) return stier; const K = hentKart(), lag = min => {
    const sti = (p, r, lukk) => { let s = null; r.forEach((q, i) => { const [x, y] = flat(q), X = x * 4096, Y = y * 4096; if (s && i < r.length - 1 && Math.abs(X - s[0]) + Math.abs(Y - s[1]) < min) return; s ? p.lineTo(X, Y) : p.moveTo(X, Y); s = [X, Y]; }); if (lukk) p.closePath(); };
    const biter = []; for (const l of K.land) for (const b of l.biter) { const [x0, y1] = flat([b.ramme[0], b.ramme[1]]), [x1, y0] = flat([b.ramme[2], b.ramme[3]]); if ((x1 - x0 + y1 - y0) * 4096 < min * 2) continue; const p = new Path2D(); b.forEach(r => sti(p, r, true)); biter.push({ p, f: FARGER[l.farge % 7], r: [x0, y0, x1, y1] }); }
    const alle = l => { const p = new Path2D(); l.forEach(r => sti(p, r)); return p; }; return { biter, grenser: alle(K.grenser), sjoer: alle(K.sjoer), elver: alle(K.elver.flatMap(e => e.l)), fjorder: alle(K.fjorder) };
  }; return stier = { grov: lag(4), fin: null, lagFin: () => stier.fin ||= lag(0) };
}
function naalkart(rot, S, hj) {
  const L = S.spor.lek, U = UTSNITT[L.o] || UTSNITT.V, st = lagStier();
  rot.innerHTML = `<div class="kart"><p class="sporsmal">${hj.esc(L.tekst)}</p><div class="flate"><canvas></canvas><div class="naal" hidden><i></i>${hj.figur(hj.jeg.fig)}</div><div class="zoom"><button data-z="2.2" aria-label="Zoom inn">+</button><button data-z=".45" aria-label="Zoom ut">−</button></div><p class="hint" hidden></p></div><p class="rad" aria-live="polite">Trykk på kartet der du tror det er.</p><button class="knapp las" disabled>Lås nåla</button></div>`;
  const q = s => rot.querySelector(s), fl = q('.flate'), cv = q('canvas'), c = cv.getContext('2d'), nl = q('.naal'), las = q('.las'), rad = q('.rad'), hint = q('.hint'); let W = 1, H = 1, pr = 1, z = 1, cx = .5, cy = .4, min = 1, maks = 1, naal = null, laast = false, nyttHint = '', raf = 0, mal = null, borte = false, trykk = 0;
  const klemKam = () => { z = klem(z, min, maks); const hx = W / 2 / z, hy = H / 2 / z; cx = hx * 2 > 1 ? .5 : klem(cx, hx, 1 - hx); cy = hy * 2 > .84 ? .44 : klem(cy, .02 + hy, .86 - hy); };
  function mal2() {
    raf = 0; if (borte) return;
    if (mal) { const u = klem((performance.now() - mal.t0) / mal.ms, 0, 1), e = hj.rolig ? 1 : 1 - (1 - u) ** 3; z = mal.z0 * (mal.z1 / mal.z0) ** e; const w = mal.z1 === mal.z0 ? e : (1 / mal.z0 - 1 / z) / (1 / mal.z0 - 1 / mal.z1); cx = mal.x0 + (mal.x1 - mal.x0) * w; cy = mal.y0 + (mal.y1 - mal.y0) * w; if (e >= 1) mal = null; else be(); }
    klemKam(); const G = z > 2600 ? st.lagFin() : st.grov, s = z / 4096, vx = [cx - W / 2 / z, cx + W / 2 / z], vy = [cy - H / 2 / z, cy + H / 2 / z]; c.setTransform(pr, 0, 0, pr, 0, 0);
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2f86d8'); g.addColorStop(1, '#1c5fb4'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const her = G.biter.filter(b => b.r[2] > vx[0] && b.r[0] < vx[1] && b.r[3] > vy[0] && b.r[1] < vy[1]), sett = (dy = 0) => c.setTransform(pr * s, 0, 0, pr * s, pr * (W / 2 - cx * z), pr * (H / 2 - cy * z + dy)), t = klem(z / 2200, 1, 5);
    c.lineJoin = 'round'; sett(0); c.strokeStyle = '#8fd0ff66'; c.lineWidth = 7 / s * klem(z / 3000, .4, 1); for (const b of her) c.stroke(b.p);
    sett(t); c.fillStyle = '#7d5a4a'; for (const b of her) c.fill(b.p, 'evenodd'); sett(0); for (const b of her) { c.fillStyle = b.f; c.fill(b.p, 'evenodd'); } c.strokeStyle = '#fff'; c.lineWidth = klem(z / 2600, .5, 1.6) / s; for (const b of her) c.stroke(b.p);
    c.fillStyle = '#3f93e0'; c.fill(G.sjoer); if (z > 2600) { c.strokeStyle = '#2b7bd2'; c.lineWidth = klem(z / 7000, .8, 2.4) / s; c.stroke(G.fjorder); } if (z > 900) { c.strokeStyle = '#4b9be6'; c.lineWidth = 1.6 / s; c.stroke(G.elver); } c.strokeStyle = '#6b3f55'; c.lineWidth = klem(z / 1800, .7, 1.8) / s; c.stroke(G.grenser);
    nl.hidden = !naal; if (naal) nl.style.transform = `translate(${W / 2 + (naal[0] - cx) * z}px,${H / 2 + (naal[1] - cy) * z}px)`;
  }
  const be = () => { raf ||= requestAnimationFrame(mal2); }, fly = (x, y, z1, ms = 650) => { z1 = klem(z1, min, maks); mal = { x0: cx, y0: cy, z0: z, x1: x, y1: y, z1, t0: performance.now(), ms }; be(); };
  const paa = (px, py) => [klem(cx + (px - W / 2) / z, 0, 1), klem(cy + (py - H / 2) / z, .02, .86)], sendN = (mer = {}) => { const [b, l] = grad(...naal); hj.send({ n: [Math.round(b * 1e4) / 1e4, Math.round(l * 1e4) / 1e4], ...mer }); };
  function sett(p) { naal = p; las.disabled = false; nl.classList.remove('ned'); void nl.offsetWidth; nl.classList.add('ned'); hj.vibrer(25); sendN(); be(); }
  function storrelse() { const r = fl.getBoundingClientRect(), ny = W === 1; W = r.width; H = r.height; pr = Math.min(2.5, devicePixelRatio || 1); cv.width = W * pr; cv.height = H * pr; const p = flat([U[2], U[1]]), s = flat([U[3], U[0]]); min = Math.min(W / 1.0, H / .84); maks = 60000; if (ny) { cx = (p[0] + s[0]) / 2; cy = (p[1] + s[1]) / 2; z = Math.min(W / (s[0] - p[0]), H / (s[1] - p[1])); start.z = z; } be(); }
  const start = { z: 1 }, fing = new Map(); let grep = null;
  fl.onpointerdown = e => {
    if (e.target.closest('.zoom') || laast) return; e.preventDefault(); try { fl.setPointerCapture(e.pointerId); } catch {} mal = null; const r = fl.getBoundingClientRect(), p = [e.clientX - r.left, e.clientY - r.top]; fing.set(e.pointerId, p);
    if (fing.size === 1) { const nx = naal && W / 2 + (naal[0] - cx) * z, ny = naal && H / 2 + (naal[1] - cy) * z; grep = { t: performance.now(), p, flyttet: false, naal: naal && Math.abs(p[0] - nx) < 34 && p[1] - ny < 14 && p[1] - ny > -84 ? [nx - p[0], ny - p[1]] : null }; } else if (grep) { grep.flyttet = true; grep.naal = null; }
  };
  fl.onpointermove = e => {
    const f = fing.get(e.pointerId); if (!f || !grep) return; const r = fl.getBoundingClientRect(), p = [e.clientX - r.left, e.clientY - r.top];
    if (fing.size === 1) { if (!grep.flyttet && Math.hypot(p[0] - grep.p[0], p[1] - grep.p[1]) < 9) return; grep.flyttet = true; if (grep.naal) { nl.classList.add('loft'); naal = paa(p[0] + grep.naal[0], p[1] + grep.naal[1]); } else { cx -= (p[0] - f[0]) / z; cy -= (p[1] - f[1]) / z; } }
    else { const a = [...fing.entries()].find(([i]) => i !== e.pointerId)[1], d0 = Math.hypot(f[0] - a[0], f[1] - a[1]), d1 = Math.hypot(p[0] - a[0], p[1] - a[1]), m = [(f[0] + a[0]) / 2, (f[1] + a[1]) / 2], n = [(p[0] + a[0]) / 2, (p[1] + a[1]) / 2], w = paa(...m); z = klem(z * d1 / Math.max(20, d0), min, maks); cx = w[0] - (n[0] - W / 2) / z; cy = w[1] - (n[1] - H / 2) / z; }
    fing.set(e.pointerId, p); be();
  };
  const slipp = e => {
    if (!fing.delete(e.pointerId) || !grep || fing.size) return; const g = grep; grep = null; nl.classList.remove('loft');
    if (g.naal && g.flyttet) { hj.vibrer(20); sendN(); return be(); } if (g.flyttet || e.type === 'pointercancel') return; const p = paa(...g.p); sett(p); trykk++;
    if (z < start.z * 3 || z < 1500) { fly(...p, Math.max(z * 4, L.o === 'N' ? 9000 : 2200)); rad.textContent = 'Kartet kom nærmere. Trykk igjen for å treffe bedre.'; } else rad.textContent = trykk > 1 ? 'Fornøyd? Lås nåla, eller flytt den mer.' : 'Trykk et annet sted for å flytte nåla.';
  }; fl.onpointerup = fl.onpointercancel = slipp;
  rot.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { const f = +b.dataset.z; f > 1 && naal ? fly(...naal, z * f, 350) : fly(cx, cy, z * f, 350); });
  const lasNaa = () => { laast = true; fl.classList.add('laast'); las.disabled = true; las.textContent = 'Nåla er låst'; rad.textContent = 'Se på TV-en!'; }; las.onclick = () => { if (!naal || laast) return; sendN({ las: 1 }); lasNaa(); hj.vibrer([30, 40, 60]); };
  const ro = new ResizeObserver(storrelse); ro.observe(fl); storrelse();
  return { ramme(m) { if (m.n && !naal && !grep) { naal = flat([m.n[1], m.n[0]]); las.disabled = false; be(); } if (m.las && !laast) lasNaa(); if (m.hint && nyttHint !== m.hint) { nyttHint = m.hint; hint.textContent = 'Hint: ' + m.hint; hint.hidden = false; hj.vibrer(40); } }, slutt() { borte = true; ro.disconnect(); cancelAnimationFrame(raf); } };
}
export default {
  start: (rot, S, hj) => S.spor.lek.naal ? naalkart(rot, S, hj) : kviss(rot, S, hj),
  resultat(S, hj) {
    const f = S.fasit; if (!f.naal) return kvissResultat(S, hj); const i = f.rekke.findIndex(r => r[0] === hj.meg); if (i < 0) return { tittel: 'Nåla ble igjen i lomma', under: 'Neste gang: trykk på kartet, så er du med.' };
    const d = f.rekke[i][3], n = f.rekke.length; return { tittel: d < 25 ? 'Midt i blinken!' : i === 0 ? 'Nærmest av alle!' : undefined, under: `Du bommet med ${kmTekst(d)}${n > 1 ? `, og ble nummer ${i + 1} av ${n}` : ''}.` };
  },
};
