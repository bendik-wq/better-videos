// Teksten, lydene og 2D-utgaven. Innholdet i pakkene kommer først når de åpnes, og ingen her vet når klokka ringer.
import { TING, pakkenavn, summen, TROST } from './regler.js';
import { gave, INNI, TEGN, terning } from './tegning.js';
const G = '#ffc93c', T = (l, f, p) => l.map(n => terning(n, f, p)).join(''), REGEL = `<span class="pkt">${T([6], G, '#241030')}</span> Stjel en pakke <i></i> <span class="pkt">${T([1], '#e8455a', '#fff')}</span> Gi bort en`;
const navneliste = (l, maks = 3) => l.length > maks ? `${l.length} spillere` : l.length > 1 ? `${l.slice(0, -1).join(', ')} og ${l.at(-1)}` : l[0] || 'ingen', bra = x => TING[x].v > 0 || TING[x].x > 1;
// Hva står det når en eller flere pakker åpnes? navn: eierne, enige: alle fikk det samme
function funn(i, l, tall, forrige) {
  const n = navneliste(l), hver = l.length > 1 ? ' hver' : '', v = tall(Math.abs(TING[i].v || 0));
  return { kull: `Kull! ${n} mister ${v}${hver}`, sokk: `Sokker til ${n}! +${v}${hver}`, gris: `Marsipangris til ${n}! +${v}${hver}`, genser: `Strikkegenser til ${n}! +${v}${hver}`, solv: `Sølvtøy til ${n}! +${v}${hver}`, mynt: `En sekk med mynter til ${n}! +${v}${hver}`, sjekk: `Julesjekk til ${n}! +${v}${hver}`,
    troll: forrige === null ? `Troll i eske! Heldigvis har ${n} ingenting ennå` : `Troll i eske! ${n} mister halvparten`, dobbel: `Gullklokka! Alt ${n} har, blir doblet`, gull: `Gullbarren! ${n} får ${v}!` }[i];
}
const eide = (m, i) => m.e.map((e, g) => e === i ? g : -1).filter(g => g >= 0), sum = (m, i) => m.i ? summen(eide(m, i).filter(g => m.i[g]).map(g => m.i[g])) : null;

// --- Lydene ---
const ring = lyd => { for (let i = 0; i < 40; i++) { lyd.klokke(i % 2 ? 93 : 89, i * .036, .16, .2, 'triangle'); if (i % 4 === 0) lyd.klokke(100, i * .036, .1, .1); } lyd.smell(); lyd.gong?.(); };
const aapne = (lyd, i, siste) => ({ kull: () => { lyd.kull(); lyd.buu?.(); }, sokk: () => { lyd.lur(); lyd.latter?.(); }, gris: () => { lyd.glid(60, 72, { l: .12, v: .2, type: 'sawtooth' }); lyd.glid(62, 74, { t: .16, l: .12, v: .2, type: 'sawtooth' }); }, genser: () => lyd.mal(), solv: () => { for (let k = 0; k < 7; k++) lyd.klokke(96 + (k * 5) % 9, k * .05, .5, .1); }, mynt: () => lyd.mynter ? lyd.mynter() : lyd.gull(), sjekk: () => { lyd.kasse ? lyd.kasse() : lyd.stas(3); lyd.oi?.(); }, troll: () => { lyd.tatt(); lyd.latter?.(); }, dobbel: () => lyd.tada ? lyd.tada() : lyd.runde(), gull: () => { lyd.smell(); lyd.gull(); lyd.seier(); lyd.jubel?.(); } }[i]?.(siste));

export default {
  musikk: 'fort',
  spor: () => ({ topp: '', ned: '<div class="pkbunn"><h2 class="pkopp">Hvem får flest pakker?</h2><div class="pille pkned av"></div></div>' }), // all tekst står nederst, så klokka og innholdet i pakkene synes
  ramme(m, S, hj) {
    const { lyd, minne: M } = hj, topp = hj.q('.pkopp'), ned = hj.q('.pkned'); if (!topp) return; const u = m.t - m.f0, med = S.spor.med, P = S.spor.lek.p, sp = i => hj.spiller(med[i]), n = i => sp(i) ? hj.esc(sp(i).navn) : 'noen', pk = g => pakkenavn(...P[g]), na = performance.now();
    // Beskjedene får stå i minst ett sekund, og den nyeste vinner. t: tom tekst skjuler skiltet.
    const vis = (t, k = '') => { if (M.vis === t) return; M.vis = t; M.visT = na; topp.innerHTML = t; topp.className = `pkopp ${k}${t ? '' : ' av'}`; void topp.offsetWidth; if (t) topp.classList.add('nytt'); ned.classList.toggle('av', !!t || !M.fot); }, si = (t, k, vekt = 1) => { M.ko = { t, k, vekt }; }, fot = t => { if (M.fot === t) return; M.fot = t; ned.innerHTML = t; ned.classList.toggle('av', !!M.vis || !t); };
    const ny = M.fase !== m.f; if (ny) { M.fase = m.f; M.ko = null; M.trinn = -1; M.pop = -1; }
    for (const h of m.h) {
      if (h.t === 'k') { if (na > (M.tl || 0)) { M.tl = na + 160; lyd.terning ? lyd.terning() : lyd.trom(); } if (h.v === 'ta') hj.om(.75, () => lyd.klokke(79 + (M.p = ((M.p || 0) + 2) % 12), 0, .5, .16)); if (h.v === 'st') hj.om(.75, () => { lyd.lur(); lyd.tyv?.(); }); if (h.v === 'gi') hj.om(.75, () => lyd.glid(60, 54, { l: .3, v: .16 })); }
      if (h.t === 'ta') { lyd.kast(); lyd.pling?.(); }
      if (h.t === 'st') { lyd.kast(); (lyd.sus || lyd.tatt)(); si(`${n(h.i)} stjal ${pk(h.g)}${sp(h.m) ? ` fra ${n(h.m)}` : ''}!`, 'rod'); }
      if (h.t === 'gi') { lyd.kast(); lyd.glid(55, 48, { l: .4, v: .2, type: 'sawtooth' }); si(`${n(h.i)} ga ${pk(h.g)} til ${n(h.m)}. Hmm …`, 'lilla', 2); }
      if (h.t === 'ri' && na > (M.ri || 0)) { M.ri = na + 300; for (let i = 0; i < 4; i++) lyd.stoy({ t: i * .07, l: .04, f: 1500 + i * 200, v: .14, q: 3 }); }
      if (h.t === 'hopp' && na > (M.ho || 0)) { M.ho = na + 350; lyd.glid(66, 78, { l: .16, v: .07 }); }
    }
    if (m.f === 'ta') { vis(u < 1600 ? 'Hvem får flest pakker?' : u < 5000 ? 'Trill! 5 og 6 gir deg en pakke' : ''); const b = m.e.filter(e => e < 0).length; fot(b ? `<span class="pkt">${T([5, 6], G, '#241030')}</span> Ta en pakke! <i></i> <b>${b}</b> igjen` : 'Bordet er tomt!'); }
    if (m.f === 'trekk') { if (ny) { for (let i = 0; i < 16; i++) lyd.stoy({ t: .5 + i * .13, l: .05, f: 1900 + i * 60, v: .28, q: 5 }); lyd.alarm && hj.om(2.7, () => { lyd.klokke(84, 0, .8, .2); lyd.klokke(91, .12, .9, .2); }); } vis(u < 1500 ? 'Klokka trekkes opp …' : 'Nå skal det stjeles!', u < 1500 ? '' : 'rod'); fot(REGEL); }
    if (m.f === 'stjel') {
      const takt = u < 9000 ? 1000 : u < 25000 ? 500 : 250, s = Math.floor(u / takt); if (s !== M.s) { M.s = s; lyd.klokke(s % 2 ? 91 : 86, 0, .06, u > 25000 ? .2 : .12, 'triangle'); if (u > 25000 && s % 4 === 0) lyd.hjerte?.(); }
      if (m.y && !M.y) { lyd.gong ? lyd.gong() : lyd.alarm(); lyd.alarm(); vis(`Tyvetimen! Nå stjeler ${med.length > 14 ? '5 og 6' : '4, 5 og 6'}!`, 'tyv'); M.laas = na + 1700; } if (!m.y && M.y) M.ko = null; M.y = m.y;
      const ledig = na > (M.laas || 0) && na - (M.visT || 0) > 950; if (M.ko && ledig) { vis(M.ko.t, M.ko.k); M.ko = null; } else if (ledig && na - M.visT > 2600) vis(u > 25000 && !M.sagt ? (M.sagt = 1, 'Nå kan den ringe når som helst …') : '', 'rod');
      fot(m.y ? `<span class="pkt">${T(med.length > 14 ? [5, 6] : [4, 5, 6], G, '#241030')}</span> Stjel en pakke!` : REGEL);
    }
    if (m.f === 'ring') { if (ny) { hj.sang(false); ring(lyd); } vis(u < 1500 ? 'Riiing!' : '', 'gull'); fot(''); }
    if (m.f === 'apne') {
      if (ny) { lyd.virvel(.6); fot(''); } if (!m.a) return; const [nr, ant, l, , pop] = m.a, eiere = [...new Set(l.map(g => m.e[g]))].filter(i => sp(i)), i = m.i[l[0]], siste = nr === ant - 1;
      if (M.trinn !== nr) { M.trinn = nr; vis(siste ? 'Den siste pakken …' : l.length > 1 ? `${l.length} like pakker …` : `Hva har ${n(eiere[0])} i ${pk(l[0])}?`); if (siste) lyd.virvel(Math.max(.4, (pop - u) / 1000)); else lyd.klokke(76 + nr, 0, .3, .14); }
      if (i && M.pop !== nr) { M.pop = nr; const f = summen(eide(m, eiere[0]).filter(g => m.i[g] && !l.includes(g)).map(g => m.i[g])); vis(funn(i, eiere.map(n), hj.tall, f), i === 'gull' ? 'gull' : bra(i) ? 'gronn' : 'svart'); aapne(lyd, i, siste); }
    }
    if (m.f === 'slutt' && ny) { const r = med.map((_, i) => [i, sum(m, i) ?? TROST]).filter(x => sp(x[0])).sort((a, b) => b[1] - a[1]); if (r[0]) vis(`${n(r[0][0])} fikk mest: +${hj.tall(r[0][1])}!`, 'gull'); lyd.applaus?.(2); }
  },
  fasit(S, hj) {
    const F = S.fasit, b = hj.beste(), n = p => hj.esc(S.spillere.find(q => q.pid === p)?.navn || 'noen'), t = F.tyv && `<div class="pille">${TEGN.tyv} Mestertyv: ${n(F.tyv[0])}, ${F.tyv[1]} pakker</div>`;
    return { topp: `<h2 class="gull">${b[0] ? `${hj.esc(b[0].navn)} fikk mest: +${hj.tall(b[0].pluss)}!` : 'Alle pakkene er åpnet'}</h2>`, ned: (t || '') + hj.lapper(b.slice(0, 4)) };
  },
  tegn2d: tegn,
};

// --- 2D-utgaven: samme krok, tegnet flatt ---
const lager = {}, bilde = (n, s) => lager[n] ||= Object.assign(new Image(), { src: 'data:image/svg+xml,' + encodeURIComponent(s()) }), klem = x => Math.max(0, Math.min(1, x)), myk = x => { x = klem(x); return x * x * (3 - 2 * x); }, sprett = x => { x = klem(x); return x === 0 ? 0 : 1 - Math.exp(-6 * x) * Math.cos(9 * x); };
function tegn(c, W, H, m, S, hj, dt) {
  const M = hj.minne, D = M.d2 ||= { p: [], n: 0, fig: {}, tern: {}, mork: 0, sett: {} }, med = S.spor.med, P = S.spor.lek.p, na = performance.now() / 1000, F = S.fase === 'fasit' ? S.fasit : null, f = F ? 'fasit' : m?.f || 'ta', u = m ? m.t - m.f0 : 0, e = F ? F.p.map(p => p[0]) : m?.e || P.map(() => -1), inni = F ? Object.fromEntries(F.p.map((p, g) => [g, p[1]])) : m?.i || {}, sp = i => S.spillere.find(p => p.pid === med[i]);
  if (m && D.m !== m) { D.m = m; for (const h of m.h || []) { if (h.t === 'k') D.tern[h.i] = { n: h.n, v: h.v, t: na }; if (h.t === 'ri' && D.p[h.g]) D.p[h.g].ri = na; if (h.t === 'st') { D.fig[h.m] = { t: na, k: 'au' }; D.fig[h.i] = { t: na, k: 'ja' }; } if (h.t === 'gi') D.fig[h.m] = { t: na, k: 'au' }; if (h.t === 'hopp') D.fig[h.i] = { t: na, k: 'ja' }; } }
  // rommet
  const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a1420'); g.addColorStop(1, '#5a2c1c'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = '#0003'; c.lineWidth = 3; for (let y = H * .08; y < H * .7; y += H * .09) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
  { const b = W * .3, h = H * .46, x = (W - b) / 2, y = H * .02, v = c.createLinearGradient(0, y, 0, y + h); v.addColorStop(0, '#101a52'); v.addColorStop(1, '#3f5fb8'); c.fillStyle = '#7a4a26'; c.beginPath(); c.roundRect(x - 12, y - 12, b + 24, h + 24, 14); c.fill(); c.fillStyle = v; c.fillRect(x, y, b, h); c.fillStyle = '#e8f0ff'; for (let i = 0; i < 26; i++) { c.beginPath(); c.arc(x + (i * 97 + Math.sin(na + i) * 12) % b, y + (i * 53 + na * (18 + i % 5 * 6)) % h, 1.5 + i % 3, 0, 7); c.fill(); } c.beginPath(); c.moveTo(x, y + h); c.quadraticCurveTo(x + b * .3, y + h * .74, x + b * .62, y + h * .88); c.quadraticCurveTo(x + b * .85, y + h * .78, x + b, y + h * .9); c.lineTo(x + b, y + h); c.fill(); c.fillStyle = '#7a4a26'; c.fillRect(x + b / 2 - 5, y, 10, h); c.fillRect(x, y + h * .5 - 5, b, 10); }
  for (let i = 0; i < 24; i++) { const x = W * (i + .5) / 24, y = H * .015 + Math.abs(Math.sin(i / 24 * Math.PI * 4)) * H * .055; c.globalAlpha = .55 + .45 * Math.sin(na * 3 + i * 1.7); c.fillStyle = ['#ff5a4a', '#ffc93c', '#5adf8a', '#6ab4ff'][i % 4]; c.beginPath(); c.arc(x, y, H * .013, 0, 7); c.fill(); } c.globalAlpha = 1;
  // plassene i en bue rundt bordet, i flere rekker når det er mange
  const n = med.length, per = n > 26 ? 14 : n > 14 ? Math.ceil(n / 2) : n, rekker = Math.ceil(n / per), s = Math.min(H * (rekker > 1 ? .15 : .25), W * .9 / per * .95), bx = W / 2, by = H * .72, plass = i => { const r = Math.floor(i / per), k = Math.min(per, n - r * per), a = Math.PI * (1 - (i % per + .5) / k); return [bx + Math.cos(a) * W * (.43 + r * .015), by - H * .07 - Math.sin(a) * H * .17 - r * s * .95]; }, pg = Math.min(H * .17, s * (rekker > 1 ? .62 : .7));
  const rekkefolge = med.map((_, i) => i).filter(i => sp(i)).sort((a, b) => plass(a)[1] - plass(b)[1]), tegnFig = i => { const p = sp(i), [x, y] = plass(i), q = D.fig[i], v = q ? klem((na - q.t) / .5) : 1, hopp = v < 1 && q.k === 'ja' ? Math.sin(v * Math.PI) * s * .3 : 0, au = v < 1 && q.k === 'au' ? Math.sin(v * 40) * s * .06 * (1 - v) : 0; c.drawImage(hj.ikon(p.fig), x - s / 2 + au, y - s / 2 - hopp, s, s); };
  for (const i of rekkefolge) if (rekker > 1) tegnFig(i);
  // bordet
  c.fillStyle = '#3a1a0e'; c.beginPath(); c.ellipse(bx, by + H * .045, W * .47, H * .2, 0, 0, 7); c.fill(); { const w = c.createLinearGradient(0, by - H * .2, 0, by + H * .2); w.addColorStop(0, '#8a4e26'); w.addColorStop(1, '#b8733a'); c.fillStyle = w; c.beginPath(); c.ellipse(bx, by, W * .47, H * .2, 0, 0, 7); c.fill(); c.strokeStyle = '#5a2e1466'; c.lineWidth = 3; for (let i = -3; i <= 3; i++) { const y = by + i * H * .05, b = W * .47 * Math.sqrt(Math.max(0, 1 - (i * .25) ** 2)); c.beginPath(); c.moveTo(bx - b, y); c.lineTo(bx + b, y); c.stroke(); } }
  if (rekker === 1) for (const i of rekkefolge) tegnFig(i);
  // klokka
  if (f !== 'apne' && f !== 'slutt' && f !== 'fasit') { const nerve = f === 'stjel' ? .25 + .75 * klem(u / 25000) : f === 'ring' ? (u < 1500 ? 3 : 0) : f === 'trekk' ? .5 : .04, k = H * (f === 'ring' && u < 1500 ? .5 : .3), x = bx + Math.sin(na * 47) * nerve * H * .008; c.save(); c.translate(x, H * (f === 'ring' && u < 1500 ? .4 : .215)); c.rotate(Math.sin(na * 41) * nerve * .06 + Math.sin(na * 2) * .03); c.drawImage(bilde('klokke', () => TEGN.klokke), -k / 2, -k / 2, k, k); c.restore(); }
  // pakkene
  const eier = {}, trinn = m?.a && f === 'apne' ? m.a : null, viser = trinn ? trinn[2] : []; e.forEach((x, g) => { if (x >= 0) (eier[x] ||= []).push(g); }); const bord = e.map((x, g) => x < 0 ? g : -1).filter(g => g >= 0);
  const mal = g => { const x = e[g]; if (viser.includes(g)) { const k = viser.length, j = viser.indexOf(g); return [bx + (j - (k - 1) / 2) * Math.min(W * .2, W * .86 / k), H * .36, Math.min(H * .42, W * .8 / k)]; } if (x < 0) { const j = bord.indexOf(g), kol = Math.min(9, Math.ceil(P.length / 2)), r = Math.floor(j / kol), nr = Math.min(kol, bord.length - r * kol); return [bx + (j % kol - (nr - 1) / 2) * W * .068, by + (r - .4) * H * .085, H * .145]; } const l = eier[x], j = l.indexOf(g), [fx, fy] = plass(x); return rekker > 1 ? [fx + (j - (l.length - 1) / 2) * pg * .5, fy - s * .55, pg] : [fx + (bx - fx) * .13 + ((j % 2 ? 1 : -1) * (l.length > 1 ? .42 : 0)) * pg, fy + s * .5 + Math.floor(j / 2) * pg * .42, pg]; };
  P.forEach((_, g) => { const [x, y, k] = mal(g), q = D.p[g] ||= { x, y, k, e: e[g], v: 1 }; if (q.e !== e[g] || (q.vis || false) !== viser.includes(g)) { q.e = e[g]; q.vis = viser.includes(g); q.fx = q.x; q.fy = q.y; q.v = 0; } if (q.v < 1) { q.v = Math.min(1, q.v + dt / (q.vis ? .3 : .6)); const w = myk(q.v); q.x = q.fx + (x - q.fx) * w; q.y = q.fy + (y - q.fy) * w - Math.sin(w * Math.PI) * H * (q.vis ? .05 : .2); } else { q.x += (x - q.x) * Math.min(1, dt * 9); q.y += (y - q.y) * Math.min(1, dt * 9); } q.k += (k - q.k) * Math.min(1, dt * 10); });
  const tegnP = g => { const q = D.p[g], [fo, fa] = P[g], i = inni[g], r = (q.ri && na - q.ri < .7 ? Math.sin(na * 60) * .14 : 0) + (q.vis && !i ? Math.sin(na * 50) * .05 : 0); if (i && !D.sett[g]) D.sett[g] = na; const v = i ? sprett((na - D.sett[g]) / .5) : 1; c.save(); c.translate(q.x, q.y); c.rotate(r); if (i) { c.scale(.6 + .4 * v, .6 + .4 * v); c.drawImage(bilde('i' + i, () => INNI[i]), -q.k / 2, -q.k / 2, q.k, q.k); } else c.drawImage(bilde('g' + fo + fa, () => gave(fo, fa)), -q.k / 2, -q.k / 2, q.k, q.k); c.restore(); };
  const orden = P.map((_, g) => g).sort((a, b) => (D.p[a].v < 1) - (D.p[b].v < 1) || D.p[a].y - D.p[b].y); orden.filter(g => !viser.includes(g)).forEach(tegnP);
  // navn og summer
  c.textAlign = 'center'; c.lineJoin = 'round'; const skriv = (t, x, y, px, farge, tittel) => { c.font = tittel ? `400 ${px}px 'Titan One',sans-serif` : `800 ${px}px Figtree,sans-serif`; c.lineWidth = px * .28; c.strokeStyle = '#120a22'; c.strokeText(t, x, y); c.fillStyle = farge; c.fillText(t, x, y); }, kort = (t, b) => { while (t.length > 2 && c.measureText(t).width > b) t = t.replace(/…$/, '').slice(0, -1) + '…'; return t; };
  if (n <= 14 || F || f === 'slutt') for (const i of rekkefolge) { const [x, y] = plass(i), px = Math.max(11, s * .19), su = F ? sp(i).pluss : f === 'slutt' ? sum(m, i) ?? TROST : m?.i ? sum(m, i) : null; c.font = `800 ${px}px Figtree,sans-serif`; if (n <= 14) skriv(kort(sp(i).navn, W * .86 / per * .98), x, y - s * .56, px, '#fff'); if (su !== null) skriv((su < 0 ? '−' : '+') + hj.tall(Math.abs(su)), x, y - s * (n <= 14 ? .78 : .5), px * 1.35, su < 0 ? '#ff8080' : '#ffc93c', 1); }
  // terninger over hodet på dem som er i ferd med å stjele eller gi bort
  if (f === 'ta' || f === 'stjel') for (const i of rekkefolge) { const q = D.tern[i], v = q ? na - q.t : 9, velger = m?.v?.some(x => x[0] === i); if (!q || (v > 1.1 && !velger) || (n > 14 && !q.v)) continue; const [x, y] = plass(i), rull = v < .7, k = s * (q.v && !rull ? .62 : .4), nr = rull ? 1 + Math.floor(na * 14 + i) % 6 : q.n, gul = q.v && q.v !== 'gi' && !rull, rod = q.v === 'gi' && !rull; c.save(); c.translate(x + s * .42, y - s * .5 - (rull ? Math.abs(Math.sin(v * 9)) * s * .3 : gul || rod ? Math.sin(na * 6) * s * .04 : 0)); c.rotate(rull ? v * 14 : Math.sin(na * 5) * .1); c.drawImage(bilde('t' + nr + (gul ? 'g' : rod ? 'r' : ''), () => terning(nr, ...(gul ? [G, '#241030'] : rod ? ['#e8455a', '#fff'] : []))), -k / 2, -k / 2, k, k); c.restore(); }
  // åpningen: mørkt rundt, lys på det som åpnes
  D.mork += ((trinn ? .72 : f === 'ring' && u > 1500 ? .55 : 0) - D.mork) * Math.min(1, dt * 7); if (D.mork > .01) { const x = bx, y = H * .38, l = c.createRadialGradient(x, y, H * .12, x, y, H * .95); l.addColorStop(0, `rgba(14,6,26,${D.mork * .55})`); l.addColorStop(1, `rgba(8,3,18,${D.mork})`); c.fillStyle = l; c.fillRect(0, 0, W, H); }
  if (trinn) { const i = inni[viser[0]], v = i ? klem((na - (D.sett[viser[0]] || na)) / .5) : 0; if (i) for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283 + na * .4; c.fillStyle = bra(i) ? '#ffd64a22' : '#9a7ac022'; c.beginPath(); c.moveTo(bx, H * .36); c.lineTo(bx + Math.cos(a) * W, H * .36 + Math.sin(a) * W); c.lineTo(bx + Math.cos(a + .2) * W, H * .36 + Math.sin(a + .2) * W); c.fill(); }
    viser.forEach(tegnP); for (const g of viser) { const q = D.p[g], p = sp(e[g]); if (!p) continue; const k = Math.min(H * .15, q.k * .42); c.drawImage(hj.ikon(p.fig), q.x - q.k * .5, q.y + q.k * .3, k, k); c.font = `800 ${H * .05}px Figtree,sans-serif`; skriv(kort(p.navn, W * .8 / viser.length), q.x, q.y + q.k * .5 + H * .085, Math.min(H * .06, W * .1 / viser.length + H * .02), '#fff'); if (i) skriv(TING[i].x ? (TING[i].x > 1 ? '×2' : '½') : (TING[i].v < 0 ? '−' : '+') + hj.tall(Math.abs(TING[i].v)), q.x + q.k * .42, q.y - q.k * .28 - v * H * .03, Math.min(H * .13, q.k * .3) * (.5 + .5 * sprett(v)), bra(i) ? '#ffc93c' : '#ff8080', 1); } }
}
