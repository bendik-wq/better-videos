// Teksten, lydene, meterskalaen og 2D-utgaven for byggelekene. Brukes bare i tv.js.
//
//   export default lagTv({
//     R: RUTER.hopp,                       // rutenettet
//     bygg: ['Bygg …!', 'Stjel én del …!'],// overskriften i første og andre byggerunde
//     avgang: 'Hopp!',                     // ordet etter 3, 2, 1
//     regn(d, m),                          // regn ut turene: regnTurer(d, m, kjor…, meter) fra felles/skrot/regi.js. Kalles hvert bilde i klar, fly og vis
//     kommet(d, m, u) → [[pid, meter nå, nede?, høyde, tur]],  // u er sekunder siden avgang, under 0 i nedtellingen
//     min: 300,                            // så lang er meterskalaen minst
//     vant: (navn, meter) => '…',          // overskriften i fasiten, ren tekst
//     fly(m, u, l, si, S, hj),             // valgfri, hvert bilde under ferden. l er lista fra kommet, best først. si(tekst, lyd, stemme, pid) viser en replikk. Gi nokkel i si.en(nokkel, tekst, …) for å si noe bare én gang
//     hendelse(h, pid, navn, del, si),     // valgfri: egne hendelser fra fysikken (h = [t, type, i, x]). Gi true hvis standardteksten ikke skal brukes
//     bakke2d: x => y,                     // høyden på bakken i 2D-utgaven, 0 hvis den mangler
//     vann2d: false,                       // blått i stedet for snø
//     meterPer: 2,                         // meter per enhet, til skiltene i 2D
//     tenning: 'skrot-tenning',            // lyden ved avgang
//   });
// Stilene ligger i felles/skrot/tv.css og kommer med av seg selv.
import atlas from './atlas.js';
import { DELER, maal, pakkUt } from './deler.js';
import { sted } from './fysikk.js';
import { delt, FARGE } from './regi.js';
const PI = Math.PI, klem = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, el = (t, k) => { const e = document.createElement(t); e.className = k; return e; };
let ark = null; const bilde = () => { if (!ark) { ark = new Image(); ark.src = '/skrotdeler.webp'; } return ark.complete && ark.naturalWidth ? ark : null; };
const NOD = { motor: '#e8455a', nese: '#ff9a3a', finne: '#3f7be0', kropp: '#c79a5a', bunn: '#ffc42e', topp: '#8a5cff', joker: '#6a3d9a' };

// Én farkost på en 2D-flate. (x, y) er midten av setet i piksler, r er en rute, rot er dreiningen (mot klokka, som i fysikken)
export function farkost2d(c, R, f, x, y, r, { rot = 0, ikon, borte } = {}) {
  c.save(); c.translate(x, y); c.rotate(-rot); const px = v => (v - R.kj[0] - .5) * r, py = v => -(v - R.kj[1] - 1) * r, im = bilde(), F = r / 112;
  const legg = (id, X, Y) => { const [b, h] = id === 'sete' ? [1, 1] : maal(id, R.fram), a = atlas.d[id], mx = px(X + b / 2), my = py(Y + h / 2); if (im && a) { c.save(); c.translate(mx, my); if (id !== 'sete' && R.fram === 'hoyre' && !DELER[id].o) c.rotate(PI / 2); c.drawImage(im, a[0], a[1], a[2], a[3], -a[2] * F / 2, -a[3] * F / 2, a[2] * F, a[3] * F); c.restore(); return; }
    c.fillStyle = NOD[DELER[id]?.slag] || '#c9343f'; c.strokeStyle = '#2a1016'; c.lineWidth = Math.max(1, r * .05); c.beginPath(); c.roundRect(mx - b * r * .46, my - h * r * .46, b * r * .92, h * r * .92, r * .16); c.fill(); c.stroke(); if (r > 26 && DELER[id]) { c.save(); c.fillStyle = '#fff'; c.font = `800 ${r * .17}px Figtree,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (h > b) { c.translate(mx, my); c.rotate(-PI / 2); c.fillText(DELER[id].n, 0, 0, h * r * .84); } else c.fillText(DELER[id].n, mx, my, b * r * .84); c.restore(); } };
  legg('sete', R.kj[0], R.kj[1]); f.forEach(([id, X, Y], i) => { if (!borte?.has(i)) legg(id, X, Y); }); if (ikon?.complete && ikon.naturalWidth) c.drawImage(ikon, px(R.kj[0] - .12), py(R.kj[1] + 2.05), r * 1.24, r * 1.24); c.restore();
}
// Hvor stor plass farkosten tar: [venstre, høyre, ned, opp] fra midten av setet, i ruter
export const omfang = (R, f) => { let a = -.6, b = .6, e = -1, t = 1.1; for (const [id, x, y] of f) { const [w, h] = maal(id, R.fram), X = x - R.kj[0] - .5, Y = y - R.kj[1] - 1; a = Math.min(a, X); b = Math.max(b, X + w); e = Math.min(e, Y); t = Math.max(t, Y + h); } return [a, b, e, t]; };

export function lagTv(o) {
  const { R } = o, bane = x => o.bakke2d ? o.bakke2d(x) : 0, MP = o.meterPer || 2;
  const lag = (S, hj) => hj.minne.sk ||= { sist: 0, m: null, hi: {}, sagt: new Set(), ant: {}, lydT: {}, kam: null, maks: o.min || 300, fly: {}, d: delt(S) };
  const spill = (N, hj, id, vent = .25, ...a) => { const t = performance.now() / 1000; if (t - (N.lydT.alle || 0) < .09 || t - (N.lydT[id] || 0) < vent) return; N.lydT[id] = N.lydT.alle = t; hj.lyd[id]?.(...a); };
  const stemme = (N, hj, id) => { const t = performance.now() / 1000; if (!id || N.sagt.has('s' + id) || t - (N.lydT.stemme || -9) < 3.2) return; N.sagt.add('s' + id); N.lydT.stemme = t; hj.lyd.stemme?.(id); };
  function replikk(N, hj, tekst, ms = 2600, p = null, vikt = 1) { const e = hj.q('.sktekst'), t = performance.now(); if (!e || t < (N.til || 0) && vikt <= N.vikt) return false; N.til = t + ms * .55; N.vikt = vikt; N.slutt = t + ms; const f = p && hj.spiller(p); e.innerHTML = `<div>${f ? hj.figur(f.fig) : ''}<span>${tekst.map(x => hj.esc(x)).join(' ')}</span></div>`; return true; }
  const liste = (rader, hj) => `<div class="skliste" style="--r:${Math.ceil(rader.length / (rader.length > 8 ? 2 : 1))}">${rader.slice(0, 24).map(([p, v], i) => { const s = hj.spiller(p); return s ? `<div class="${i ? '' : 'forst'}" style="--i:${i}"><b>${i + 1}</b>${hj.figur(s.fig)}<span>${hj.esc(s.navn)}</span><i>${v} m</i></div>` : ''; }).join('')}</div>`;

  // --- Meterskalaen nederst: hvert fjes flytter seg bortover så langt spilleren har kommet ---
  function skala(N, S, hj, l, u) {
    const e = hj.q('.skstripe'); if (!e) return; if (!N.stripe || N.stripe !== e) { N.stripe = e; N.fj = {}; e.innerHTML = '<u></u><div class="skmaal"></div>'; N.mal = e.lastElementChild; }
    const topp = Math.max(...l.map(q => q[1]), 0), M = Math.max(o.min || 300, Math.ceil(topp * 1.12 / 50) * 50); N.maks += (M - N.maks) * .06; const merke = N.maks > 700 ? 200 : N.maks > 260 ? 100 : 50, mal = N.mal, x0 = 7, plass = v => klem(x0 + v / N.maks * (97 - x0), 1.6, 98.4), nr = Math.floor(N.maks / merke) + 1;
    while (mal.children.length < nr) mal.append(el('s', '')); [...mal.children].forEach((s, i) => { s.style.left = plass(i * merke) + '%'; s.hidden = i >= nr; const t = i ? i * merke + (i === nr - 1 ? ' m' : '') : 'Start'; if (s.textContent !== String(t)) s.textContent = t; });
    const n = l.length, tett = n > 16, b = tett ? 2.5 : n > 8 ? 3.3 : 4, rad = [], tatt = []; l.forEach(([p, v, nede], i) => {
      let f = N.fj[p]; if (!f) { const s = hj.spiller(p); if (!s) return; f = N.fj[p] = el('div', 'skfj'); f.innerHTML = `${hj.figur(s.fig)}<b></b>`; f.style.setProperty('--f', FARGE[s.fig % 12]); f.h = 0; e.append(f); }
      const x = plass(v); let r = 0; while (r < 3 && rad.some(q => q[1] === r && Math.abs(q[0] - x) < b)) r++; rad.push([x, r]); f.h += (r - f.h) * .15; f.style.left = x + '%'; f.style.setProperty('--h', f.h.toFixed(2)); f.style.zIndex = 90 - i; f.classList.toggle('forst', i === 0 && u > 1); f.classList.toggle('nede', !!nede); const t = i === 0 && u > 1 || nede && (i < 4 || n <= 8) && !tatt.some(q => Math.abs(q - x) < 5.5) ? `${Math.round(v)} m` : ''; if (t) tatt.push(x); if (f.lastChild.textContent !== t) f.lastChild.textContent = t; }); e.classList.toggle('tett', tett);
  }

  // Hvert bilde: nedtelling, skala og replikker fra selve ferden
  function bilde_(S, hj) {
    const N = lag(S, hj), m = N.m; if (!m) return; const siden = klem((performance.now() - N.mott) / 1000, 0, .16), igjen = Math.max(0, m.om / 1000 - siden), D = N.d = delt(S), k = hj.q('.skur'), rot = hj.q('.lektopp')?.parentNode; if (!rot) return;
    if (N.f !== m.f) { N.f = m.f; rot.dataset.f = m.f; }
    if (k) { const t = m.f === 'bygg' ? String(Math.ceil(igjen)) : ''; if (k.firstChild.textContent !== t) { k.firstChild.textContent = t; k.classList.toggle('vis', !!t); k.classList.toggle('hast', !!t && igjen <= 10); if (t && igjen <= 5) hj.lyd.tikk?.(); } if (t) k.style.setProperty('--p', klem(igjen / (m.r ? 32 : 44))); hj.q('.lektopp h2')?.classList.toggle('liten', m.f === 'bygg' && igjen < (m.r ? 26 : 38)); }
    if (N.slutt && performance.now() > N.slutt) { N.slutt = 0; const e = hj.q('.sktekst'); if (e) e.replaceChildren(); }
    if (m.f !== 'klar' && m.f !== 'fly' && m.f !== 'vis') return; o.regn(D, m); if (m.f === 'vis') return;
    const u = m.f === 'klar' ? -igjen : m.ft / 1000 + siden, l = o.kommet(D, m, Math.max(0, u)).sort((a, b) => b[1] - a[1]), tell = hj.q('.sktell');
    if (tell) { const t = u < 0 ? (u > -3 ? String(Math.ceil(-u)) : '') : u < .9 ? o.avgang || 'Fyr!' : ''; if (N.tell !== t) { N.tell = t; tell.innerHTML = t ? `<b class="${u < 0 ? '' : 'av'}">${t}</b>` : ''; if (t && u < 0) hj.lyd.dunk?.(); } }
    skala(N, S, hj, l, u); if (u < 0) return;
    const si = (tekst, lyd, st, p, vikt = 1) => { if (tekst) replikk(N, hj, [tekst], 2400, p, vikt); if (lyd) spill(N, hj, lyd); stemme(N, hj, st); }; si.en = (nokkel, ...a) => { if (N.sagt.has(nokkel)) return false; N.sagt.add(nokkel); si(...a); return true; };
    // Hendelsene i fysikken, i tur og orden. Etter en omlasting hopper vi over det som er gammelt
    for (const [p, , , , b] of l) { if (!b) continue; const q = N.hi[p] ||= { r: m.r, u: u > 1.5 ? u - .1 : -1 }; if (q.r !== m.r) { q.r = m.r; q.u = -1; } const design = q.c === m.c[p] ? q.f : (q.c = m.c[p], q.f = pakkUt(m.c[p])), navn = hj.spiller(p)?.navn || ''; for (const h of b.hend) if (h[0] > q.u && h[0] <= u) hending(N, hj, h, p, navn, design[h[2]]?.[0], si, l); q.u = u; }
    const ute = l.filter(q => !q[2]); if (l.length > 2 && ute.length === 1 && u > 4) { const [p, v] = ute[0], n = hj.spiller(p)?.navn; si.en('sist' + m.r, v >= l[0][1] - .5 ? `${n} er alene igjen der oppe, og leder!` : `${n} er den eneste som fortsatt er på vei!`, null, null, p, 2); }
    if (u > 1.2 && l[0][1] > 5) { if (N.leder && N.leder !== l[0][0] && u - (N.lederT || 0) > 2.5) { si(`${hj.spiller(l[0][0])?.navn} tar ledelsen!`, null, null, l[0][0], .5); N.lederT = u; } N.leder = l[0][0]; }
    o.fly?.(m, u, l, si, S, hj);
  }
  function hending(N, hj, h, p, navn, del, si, l) {
    if (o.hendelse?.(h, p, navn, del, si, l)) return; const [, type, i, x] = h, d = DELER[del]?.n;
    if (type === 'smell') { si(`Pang! Der gikk ${bestemt(del)} til ${navn} i lufta!`, 'skrot-krasj', null, p, 3); } else if (type === 'av') { if (!N.sagt.has('av' + p + del)) { N.sagt.add('av' + p + del); si(d ? `${navn} mistet ${bestemt(del)}!` : '', 'skrot-tilbake', N.ant.av > 1 ? 'skrot-av' : null, p, 1); N.ant.av = (N.ant.av || 0) + 1; } }
    else if (type === 'sekk') si(`Kullnissens sekk hos ${navn}: ${['en ekstra rakett!', 'full av helium!', 'bare fjær!', 'ett tonn kull. Beklager.'][x] || '…'}`, x === 0 ? 'skrot-tenning' : 'glitter', null, p, 2);
    else if (type === 'bakke') spill(N, hj, del === undefined && i > 15 ? 'skrot-krasj' : i > 5 ? 'skrot-boing' : 'skrot-klikk', .5); if (type === 'bakke' && i > 17) stemme(N, hj, N.sagt.has('sskrot-krasj') ? 'skrot-krasj-2' : 'skrot-krasj');
  }
  const BEST = { brus: 'brusflaska', fyrverkeri: 'nyttårsrakettene', stovsuger: 'støvsugeren', foner: 'hårføneren', lovblaser: 'løvblåseren', slukker: 'brannslukkeren', grot: 'grøtkjelen', vifte: 'bordvifta', do: 'doen', kjegle: 'trafikkjegla', lue: 'nisselua', stjerne: 'toppstjerna', gulrot: 'gulrota', spade: 'stekespadene', ski: 'skiene', strykebrett: 'strykebrettet', pizza: 'pizzaesken', juletre: 'juletreet', ballong: 'ballongene', madrass: 'luftmadrassen', isopor: 'isoporboksen', badeand: 'badeanda', tonne: 'tønna', trampoline: 'trampolinen' }, bestemt = id => BEST[id] || (DELER[id]?.best) || `delen «${DELER[id]?.n || 'ukjent'}»`;

  // --- 2D ---
  const skilt = (c, x, y, t, f, bak = '#10143cee', farge = '#fff', maks = 400) => { c.font = `800 ${f}px Figtree,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; const b = Math.min(maks, c.measureText(t).width + f * 1.1); c.fillStyle = bak; c.beginPath(); c.roundRect(x - b / 2, y - f * .75, b, f * 1.5, f * .5); c.fill(); c.fillStyle = farge; c.fillText(t, x, y + f * .06, b - f * .6); };
  function rom2d(c, W, H, m, S, hj, tid) {
    const p = S.spillere.filter(s => m.c[s.pid] !== undefined), n = Math.max(1, p.length); let best = 0, k = 1; for (let i = 1; i <= n; i++) { const r = Math.min(W / i / (R.B + 1), H / Math.ceil(n / i) / (R.H + 1.5)); if (r > best) { best = r; k = i; } } const rader = Math.ceil(n / k), bw = Math.min(W / k, best * (R.B + 1) * 1.5), bh = H / rader, F = ['#20507e', '#2a6a58', '#74355c', '#7a4a26', '#4a4390'];
    p.forEach((s, i) => { const r = Math.floor(i / k), her = Math.min(k, n - r * k), x = W / 2 + (i % k - (her - 1) / 2) * bw, y = r * bh, g = Math.min(8, bw * .03), f = pakkUt(m.c[s.pid]), ph = klem(bh * .13, 16, 34); c.fillStyle = '#6b2a24'; c.beginPath(); c.roundRect(x - bw / 2 + g / 2, y + g / 2, bw - g, bh - g, 12); c.fill(); const G = c.createRadialGradient(x, y + bh * .3, 5, x, y + bh * .4, bh * .7); G.addColorStop(0, F[(i + r) % 5]); G.addColorStop(1, '#10143c'); c.fillStyle = G; c.beginPath(); c.roundRect(x - bw / 2 + g * 1.4, y + g * 1.4, bw - g * 2.8, bh - g * 2.4 - ph, 9); c.fill();
      const [a, b, e, t] = omfang(R, f), q = Math.min((bw - g * 5) / (b - a), (bh - ph - g * 5) / (t - e), best * 1.8), ny = N2(hj, s.pid, f.length, tid), sp = 1 + .1 * Math.max(0, 1 - ny * 4) * Math.sin(ny * 26); farkost2d(c, R, f, x - (a + b) / 2 * q, y + bh - ph - g * 2 + e * q, q * sp, { ikon: hj.ikon(s.fig) }); const ok = m.ok?.includes(s.pid); skilt(c, x, y + bh - ph * .5 - g * .5, s.navn + (ok ? ' er klar' : ''), ph * .62, ok ? '#ffc928' : '#0000', ok ? '#3a1804' : '#fff', bw - g * 3); });
  }
  const N2 = (hj, p, n, tid) => { const q = (hj.minne.sk2 ||= {}), f = q[p] ||= { n, t: -9 }; if (f.n !== n) { if (n > f.n) f.t = tid; f.n = n; } return tid - f.t; };
  function ferd2d(c, W, H, m, S, hj, dt, siden, tid) {
    const N = lag(S, hj), D = delt(S), u = m.f === 'klar' ? -Math.max(0, m.om / 1000 - siden) : m.f === 'fly' ? m.ft / 1000 + Math.min(siden, .16) : 99; o.regn(D, m); const l = S.spillere.map(s => { const t = D.turer[s.pid], b = t?.b; if (!b || m.c[s.pid] === undefined) return null; const [x, y, r] = sted(b, Math.max(0, u)); return { s, b, x, y, r, tu: t.tu, ned: u >= b.tid }; }).filter(Boolean); const ute = l.filter(q => !q.ned), f = (ute.length ? ute : l).sort((a, b) => b.x - a.x)[0];
    const K = N.kam ||= { x: 0, y: 5, s: 12 }, g = f ? Math.max(0, f.y - bane(f.x)) : 0, vs = u < .5 ? H / 24 : klem(H / (g + 17), H / 95, H / 26), fx = f ? f.x : 0, q = 1 - Math.exp(-dt * 4); K.s += (vs - K.s) * q; K.x += (fx + (u < .5 ? 3 : W * .1 / K.s) - K.x) * q; K.y += (Math.max((f ? bane(f.x) + g / 2 : 0) + 1.5, (f ? bane(f.x) : 0) + .3 * H / K.s) - K.y) * q; const X = x => W / 2 + (x - K.x) * K.s, Y = y => H / 2 - (y - K.y) * K.s;
    const G = c.createLinearGradient(0, 0, 0, H); G.addColorStop(0, '#0b1038'); G.addColorStop(1, '#3a4aa0'); c.fillStyle = G; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { c.globalAlpha = .35 + .5 * (i * 7 % 10) / 10; const v = ((i * 137.5 - K.x * .8) % W + W) % W; c.fillRect(v, (i * 61.8 + K.y * 1.2) % (H * .9), 2, 2); } c.globalAlpha = 1;
    for (const [pa, hh, fa] of [[.12, .3, '#2c3880'], [.3, .17, '#3c4b9c']]) { c.fillStyle = fa; c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= 40; i++) { const x = i / 40 * W, w = (x + K.x * K.s * pa) / W * 9; c.lineTo(x, Math.max(-9, Y(bane(K.x)) - H * hh * (.6 + .3 * Math.sin(w) + .2 * Math.sin(w * 2.3)))); } c.lineTo(W, H); c.fill(); }
    c.fillStyle = o.vann2d ? '#2a7fc0' : '#eef4ff'; c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= 60; i++) { const x = K.x + (i / 60 - .5) * W / K.s; c.lineTo(i / 60 * W, Y(bane(x) - .9)); } c.lineTo(W, H); c.fill();
    const steg = 100 / MP; for (let i = Math.max(-1, Math.floor((K.x - W / 2 / K.s) / steg)); i <= (K.x + W / 2 / K.s) / steg; i++) { if (!i) continue; const x = i * steg; c.fillStyle = '#d42a38'; c.fillRect(X(x) - 2, Y(bane(x) + 3.4), 4, K.s * 4.3); skilt(c, X(x), Y(bane(x) + 4), `${i * 100} m`, klem(K.s * 1.4, 15, 30), '#ffc928', '#3a1804'); }
    if (m.f === 'klar' || u < 4) o.rampe2d?.(c, X, Y, K.s); const rk = Math.max(K.s, 9);
    for (const q of l.sort((a, b) => (a.ned ? 0 : 1) - (b.ned ? 0 : 1))) { const x = X(q.x), y = Y(q.y); if (x < -90 || x > W + 90) continue; const des = pakkUt(m.c[q.s.pid]), borte = new Set(), ild = []; for (const h of q.b.hend) { if (h[0] > u) break; if (h[1] === 'av' || h[1] === 'smell') borte.add(h[2]); if (h[1] === 'tenn') { const d = DELER[des[h[2]]?.[0]]; if (d && u - h[0] < d.T) ild.push(h[2]); } if (h[1] === 'smell' && u - h[0] < .5) { c.fillStyle = `rgba(255,${200 - (u - h[0]) * 300 | 0},60,${1 - (u - h[0]) * 2})`; c.beginPath(); c.arc(x, y, rk * (1 + (u - h[0]) * 12), 0, 7); c.fill(); } }
      c.strokeStyle = FARGE[q.s.fig % 12] + '99'; c.lineWidth = Math.max(2, rk * .3); c.beginPath(); for (let j = 0; j < 14; j++) { const P = sted(q.b, Math.max(0, Math.min(u, q.b.tid) - j * .07)); j ? c.lineTo(X(P[0]), Y(P[1])) : c.moveTo(X(P[0]), Y(P[1])); } if (!q.ned && u > 0) c.stroke();
      c.save(); c.translate(x, y); c.rotate(-q.r); const turbo = q.tu != null && u - q.tu > 0 && u - q.tu < .5; for (const i of [...ild.filter(i => !borte.has(i)), ...(turbo ? [-1] : [])]) { const [id, dx, dy] = des[i] || ['', R.kj[0], R.kj[1]], hoy = R.fram === 'hoyre', L = rk * (turbo ? 4 : 2) * (.8 + .4 * Math.random()), px = (hoy ? dx : dx + .5) - R.kj[0] - .5, py = (hoy ? dy + .5 : dy) - R.kj[1] - 1; c.save(); c.translate(px * rk, -py * rk); if (hoy) c.rotate(PI / 2); c.fillStyle = DELER[id]?.skum ? '#e8f2ffcc' : '#ffb02ecc'; c.beginPath(); c.moveTo(-rk * .35, 0); c.lineTo(0, L); c.lineTo(rk * .35, 0); c.fill(); c.restore(); } c.restore();
      const sk = u < 0 ? klem(1 + u / 3.4) * 2.5 : 0; farkost2d(c, R, des, x + (Math.random() - .5) * sk, y + (Math.random() - .5) * sk, rk, { rot: q.r, ikon: hj.ikon(q.s.fig), borte }); if (u > 0 && (l.length < 9 || q === f || q.ned && Math.abs(q.x - fx) < 40)) skilt(c, x, y - rk * 3.6, q.ned ? `${q.s.navn}, ${q.b.meter} m` : q.s.navn, 15, q === f ? '#ffc928' : '#10143ccc', q === f ? '#3a1804' : '#fff', 200); }
  }
  function seier2d(c, W, H, S, hj, tid) {
    const re = S.fasit.rekke, v = hj.spiller(re[0]?.[0]); if (!v) return; const G = c.createRadialGradient(W * .32, H * .5, 10, W * .32, H * .5, W * .6); G.addColorStop(0, '#5a4ab8'); G.addColorStop(1, '#10143c'); c.fillStyle = G; c.fillRect(0, 0, W, H); c.save(); c.translate(W * .3, H * .5); c.rotate(tid * .15); c.fillStyle = '#ffffff10'; for (let i = 0; i < 12; i++) { c.rotate(PI / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(W, -W * .12); c.lineTo(W, W * .12); c.fill(); } c.restore();
    const f = pakkUt(S.fasit.c?.[v.pid] || ''), [a, b, e, t] = omfang(R, f), q = Math.min(W * .4 / (b - a), H * .72 / (t - e), 74); c.fillStyle = '#eef4ff'; c.beginPath(); c.ellipse(W * .3, H * 1.02, W * .3, H * .17, 0, 0, 7); c.fill(); farkost2d(c, R, f, W * .3 - (a + b) / 2 * q, H * .87 + e * q + Math.sin(tid * 3) * 3, q, { ikon: hj.ikon(v.fig), rot: Math.sin(tid * 2) * .03 }); skilt(c, W * .3, H * .94, v.navn, 26, '#ffc928', '#3a1804');
    const n = Math.min(re.length, 24), kol = n > 10 ? 2 : 1, per = Math.ceil(n / kol), h = Math.min(H * .94 / per, 58), bw = W * .4 / kol; for (let i = 0; i < n; i++) { const s = hj.spiller(re[i][0]); if (!s) continue; const x = W * .57 + Math.floor(i / per) * (bw + 8), y = H * .5 + (i % per - per / 2) * h; c.fillStyle = i ? '#1b2260e6' : '#ffc928'; c.beginPath(); c.roundRect(x, y + 2, bw, h - 5, h * .3); c.fill(); c.fillStyle = i ? '#fff' : '#3a1804'; c.font = `800 ${h * .42}px Figtree,sans-serif`; c.textBaseline = 'middle'; c.textAlign = 'left'; const im = hj.ikon(s.fig); if (im.complete && im.naturalWidth) c.drawImage(im, x + h * .7, y + 1, h - 4, h - 4); c.fillText(i + 1, x + h * .22, y + h / 2); c.fillText(s.navn, x + h * 1.8, y + h / 2, bw - h * 3.8); c.textAlign = 'right'; c.fillText(beste(re[i]) + ' m', x + bw - h * .3, y + h / 2); }
  }
  const beste = r => Math.max(...r.slice(1).filter(x => x !== null), -9999);

  return {
    musikk: 'fort',
    spor: () => ({ topp: `<h2>${o.bygg[0]}</h2><div class="skur"><b></b></div>`, ned: '<div class="sktell"></div><div class="sktekst"></div><div class="skrang"></div><div class="skstripe"></div>' }),
    klar(e, S, hj) { document.getElementById('klokke')?.remove(); e.classList.toggle('flat', !hj.tre); e.classList.add('skfelles'); const N = lag(S, hj), g = () => { if (!e.isConnected || hj.S.fase !== 'spor') return; bilde_(hj.S, hj); requestAnimationFrame(g); }; N.klar = 1; requestAnimationFrame(g); bilde(); },
    ramme(m, S, hj) {
      const N = lag(S, hj), for_ = N.m, ny = m.t !== N.t; N.m = m; N.mott = performance.now(); N.t = m.t; if (!ny) return; const navn = p => hj.spiller(p)?.navn;
      if (for_?.f !== m.f || for_?.r !== m.r) { const h = hj.q('.lektopp h2'); if (h) { const t = m.f === 'bygg' || m.f === 'intro' ? o.bygg[m.r] : m.f === 'klar' ? o.klar || 'Hold deg fast!' : m.f === 'vis' ? 'Første omgang er ferdig!' : ''; h.textContent = t; h.classList.toggle('borte', !t); } if (m.f !== 'fly') { const e = hj.q('.sktekst'); if (e) e.replaceChildren(); N.til = N.slutt = 0; N.leder = null; }
        const r = hj.q('.skrang'); if (r) r.innerHTML = m.f === 'vis' ? liste(Object.entries(m.m || {}).sort((a, b) => b[1] - a[1]), hj) : ''; if (m.f === 'vis') { hj.lyd.applaus?.(2); N.maks = o.min || 300; } if (m.f === 'fly' && for_) { hj.lyd[o.tenning || 'skrot-tenning']?.(); setTimeout(() => hj.lyd['skrot-lift']?.(), 260); } if (m.f === 'klar' && N.stripe) { N.stripe = null; } }
      if (m.f === 'bygg') { const g = N.d.regi, v = g.mat(m, navn); if (v && N.vits !== v.t0) { N.vits = v.t0; replikk(N, hj, v.tekst, Math.max(1500, v.til - m.t), v.p, 3); if (v.slag === 'ran') spill(N, hj, 'tyv', .8); }
        for (const p in m.c) { const n = m.c[p].length, f = for_?.c?.[p]?.length; if (f === undefined || for_.f !== 'bygg') continue; if (n > f) setTimeout(() => spill(N, hj, 'skrot-klikk', .16), 420); else if (n < f) spill(N, hj, 'skrot-tilbake', .3); } if (m.ok?.length > (for_?.ok?.length ?? 99)) spill(N, hj, 'pling', .5); }
      for (const h of m.h || []) { if (h.t === 'rot') spill(N, hj, 'skrot-rot', .8); else if (h.t === 'turbo') { spill(N, hj, 'sus', .5); if (navn(h.p)) replikk(N, hj, [`${navn(h.p)} slår på turboen!`], 1700, h.p, 1.5); } else if (h.t === 'ombygg') stemme(N, hj, 'skrot-ombygg'); }
    },
    tegn2d(c, W, H, m, S, hj, dt, siden) { const tid = performance.now() / 1000; if (S.fase === 'fasit') return seier2d(c, W, H, S, hj, tid); if (!m) return; if (m.f === 'bygg' || m.f === 'intro') { lag(S, hj).kam = null; rom2d(c, W, H, m, S, hj, tid); } else ferd2d(c, W, H, m, S, hj, dt, siden, tid); },
    fasit(S, hj) { const re = S.fasit.rekke, [p, ...v] = re[0] || [], s = p && hj.spiller(p), b = s ? beste([p, ...v]) : 0; if (b >= (o.rekord || 1e9)) hj.om(1.4, () => hj.lyd.stemme?.('skrot-rekord')); return { topp: `<h2>${hj.esc(s ? o.vant(s.navn, b) : 'Ingen kom av flekken!')}</h2>`, ned: '' }; },
  };
}
