// Teksten, lyden og 2D-utgaven av premieutdelingen.
import { KAT, T } from './kat.js';
import { TING } from './ting.js';
const bilde = {}, tegning = n => bilde[n] ||= Object.assign(new Image(), { src: 'data:image/svg+xml,' + encodeURIComponent(TING[n]) }), glatt = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const navn = (S, hj, p) => { const x = S.spillere.find(q => q.pid === p); return x ? hj.esc(x.navn) : 'Noen som har gått'; };
export default {
  musikk: 'rolig',
  spor: () => ({ topp: '<h2 id="ptopp">Nissen har tre premier med seg!</h2>', ned: '<div class="pille" id="pned">Hvem har gjort seg fortjent?</div>' }),
  ramme(m, S, hj) {
    const { lyd, minne } = hj, topp = hj.q('#ptopp'), ned = hj.q('#pned'); if (!topp) return;
    for (const h of m.h) if (h.t === 'klapp' && !(minne.g > m.t)) { minne.g = m.t + 180; lyd.stoy({ l: .05, f: 1500, v: .22, q: 1.2 }); lyd.stoy({ t: .09, l: .05, f: 1700, v: .18, q: 1.2 }); }
    const n = m.f + m.i; if (minne.n === n) return; minne.n = n; const x = m.a[m.i];
    const si = (t, u, gull) => { topp.innerHTML = t; topp.className = gull ? 'gull' : ''; void topp.offsetWidth; topp.classList.add('nytt'); ned.innerHTML = u; };
    if (m.f === 'intro') lyd.runde();
    if (m.f === 'virvel') { si(`${KAT[m.k].navn} går til …`, `Premie ${m.i + 1} av 3`); lyd.virvel(Math.max(.3, (T.virvel - m.u) / 1000)); }
    if (m.f === 'vis' && x) { si(x.p ? `${navn(S, hj, x.p)} får ${hj.tall(x.s)} poeng!` : 'Ingen igjen å gi den til!', `<b>${KAT[x.k].navn}</b> · ${KAT[x.k].hvorfor(x.v)}`, 1); lyd.smell(); lyd.gull(); for (let i = 0; i < 9; i++) lyd.stoy({ t: .35 + i * .13 + (i % 3) * .03, l: .06, f: 1300 + (i % 4) * 250, v: .16, q: 1 }); }
    if (m.f === 'slutt') { si('Gratulerer til alle tre!', 'Nå er det snart avgjort'); lyd.seier(); }
  },
  fasit(S, hj) { const l = S.fasit.premier.map(x => S.spillere.find(p => p.pid === x.p)).filter(Boolean).sort((a, b) => b.pluss - a.pluss); return { topp: '<h2 class="gull">Gratulerer til alle tre!</h2>', ned: l.length ? hj.lapper(l) : '' }; },
  tegn2d(c, W, H, m, S, hj, dt, siden) {
    const F = S.fase === 'fasit', a = F ? S.fasit.premier : m?.a || [], i0 = F ? -1 : m?.i ?? -1, nå = performance.now() / 1000, u = m ? m.u / 1000 + siden : 0, M = hj.minne, B = H * .84;
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5a0b20'); g.addColorStop(1, '#a3142f'); c.fillStyle = g; c.fillRect(0, 0, W, H); for (let x = 0; x < W; x += W / 26) { const q = c.createLinearGradient(x, 0, x + W / 26, 0); q.addColorStop(0, '#0005'); q.addColorStop(.5, '#ff5a7022'); q.addColorStop(1, '#0005'); c.fillStyle = q; c.fillRect(x, 0, W / 26, H); }
    c.fillStyle = '#6b3a1c'; c.fillRect(0, B, W, H); c.fillStyle = '#ffc928'; c.fillRect(0, B, W, H * .012);
    if (i0 >= 0) { const x = W * (.2 + .3 * i0); c.fillStyle = '#fff2c03a'; c.beginPath(); c.moveTo(x - W * .015, 0); c.lineTo(x + W * .015, 0); c.lineTo(x + W * .15, H); c.lineTo(x - W * .15, H); c.fill(); }
    c.textAlign = 'center'; c.textBaseline = 'middle';
    for (let i = 0; i < 3; i++) {
      const x = W * (.2 + .3 * i), p = a[i], naa = i === i0 && !F, r = Math.min(H * .115, W * .062);
      if (!p) { const s = H * .36, v = naa && m.f === 'virvel' ? Math.min(1, u / (T.virvel / 1000)) : 0; c.save(); c.translate(x, B); c.rotate(Math.sin(nå * 38) * .07 * v); c.scale(1 + v * .08, 1 + v * .08); c.drawImage(tegning('gave'), -s / 2, -s * .92, s, s); c.restore(); continue; }
      const t = naa && m.f === 'vis' ? glatt((u - T.virvel / 1000) / .5) : 1, s = H * .37 * t, sp = S.spillere.find(q => q.pid === p.p); c.drawImage(tegning(p.k), x - s / 2, H * .03 + (H * .37 - s), s, s);
      if (sp) { const y = B - r * 1.05 - Math.abs(Math.sin(nå * 6 + i)) * H * .02; c.drawImage(hj.ikon(sp.fig), x - r, y - r, r * 2, r * 2); c.fillStyle = '#fff'; c.font = `800 ${H * .058}px Figtree,sans-serif`; c.fillText(sp.navn, x, H * .455, W * .27); c.fillStyle = '#ffd23f'; c.font = `400 ${H * .092}px 'Titan One',sans-serif`; c.fillText('+' + hj.tall(p.s), x, H * .545, W * .27); }
      if (naa && m.f === 'vis' && M.k !== i) { M.k = i; M.bit = Array.from({ length: 60 }, (_, j) => ({ x, y: H * .4, vx: (Math.random() - .5) * W * .5, vy: -Math.random() * H * 1.1, f: ['#ffc928', '#fff', '#4fd0ff', '#5fe08a'][j % 4], r: Math.random() * 6 })); }
    }
    for (const b of M.bit || []) { b.x += b.vx * dt; b.y += b.vy * dt; b.vy += H * 1.3 * dt; if (b.y > H) continue; c.save(); c.translate(b.x, b.y); c.rotate(b.r + nå * 5); c.fillStyle = b.f; c.fillRect(-W * .005, -W * .003, W * .01, W * .006); c.restore(); }
  },
};
