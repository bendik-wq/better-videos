// 2D-utgaven og teksten på TV-en.
const FARGE = ['#dff0ff', '#9cc4ee'];
export default {
  spor: S => ({ topp: '<h2>Hold deg på isen!</h2>', ned: `<div class="pille" id="isteller">${S.spillere.length} igjen</div>` }),
  ramme(m, S, hj) {
    const igjen = Object.values(m.sp).filter(Boolean).length, e = hj.q('#isteller'); if (e) e.textContent = igjen > 1 ? `${igjen} igjen` : 'Vi har en vinner!';
    const f = hj.minne.is || m.is; let kn = 0; for (let i = 0; i < m.is.length; i++) if (m.is[i] !== f[i]) { if (m.is[i] === '1') kn = 1; } hj.minne.is = m.is; if (kn) hj.lyd.stoy({ l: .12, f: 2600, til: 700, v: .16, q: 3 });
    for (const h of m.h) {
      const p = h.p && hj.spiller(h.p);
      if (h.t === 'plask') { hj.lyd.splatt(); if (p) hj.stas(`${hj.figur(p.fig)}<span>${hj.esc(p.navn)}<b>Plask!</b></span>`, 'brutt'); }
      if (h.t === 'dunk') hj.lyd.glid(48, 36, { l: .12, v: .2, type: 'sine' });
      if (h.t === 'hakk') hj.lyd.stoy({ l: .15, f: 4200, til: 900, v: .2, q: 4 });
    }
  },
  tegn2d(c, W, H, m, S, hj, dt, siden) {
    const { R, flak } = S.spor.lek, ks = Math.min(W / (R * 3.9 + 3), H / (R * 3.3 + 2)), X = x => W / 2 + x * ks, Y = z => H / 2 + z * ks, is = S.fase === 'fasit' ? S.fasit.is : m.is, sp = S.fase === 'fasit' ? S.fasit.sp : m.sp;
    c.fillStyle = '#123a6b'; c.fillRect(0, 0, W, H);
    flak.forEach(([x, z], i) => { if (is[i] === '2') return; const r = ks * .97, sk = is[i] === '1' ? Math.sin(performance.now() / 25 + i) * 2 : 0; c.beginPath(); for (let k = 0; k < 6; k++) c.lineTo(X(x) + sk + Math.sin(k * Math.PI / 3) * r, Y(z) + Math.cos(k * Math.PI / 3) * r); c.closePath(); c.fillStyle = FARGE[+is[i]]; c.fill(); if (is[i] === '1') { c.strokeStyle = '#2c5f9c'; c.lineWidth = ks * .07; c.beginPath(); c.moveTo(X(x) - r * .6, Y(z) - r * .3); c.lineTo(X(x), Y(z) + r * .1); c.lineTo(X(x) + r * .5, Y(z) - r * .5); c.moveTo(X(x), Y(z) + r * .1); c.lineTo(X(x) + r * .1, Y(z) + r * .7); c.stroke(); } });
    const vis = hj.minne.vis ||= {}; for (const p of S.spillere) { const q = sp[p.pid]; if (!q) continue; const v = vis[p.pid] ||= [...q]; v[0] += (q[0] - v[0]) * Math.min(1, dt * 12); v[1] += (q[1] - v[1]) * Math.min(1, dt * 12); const s = ks * 1.5; c.drawImage(hj.ikon(p.fig), X(v[0]) - s / 2, Y(v[1]) - s / 2, s, s); c.fillStyle = '#1c1430'; c.font = `800 ${Math.max(11, ks * .5)}px Figtree,sans-serif`; c.textAlign = 'center'; c.fillText(p.navn, X(v[0]), Y(v[1]) + s * .82); }
  },
  fasit(S, hj) { const v = hj.fs(S.fasit.vinnere); return { topp: `<h2>${v.length === 1 ? `${hj.esc(v[0].navn)} sto igjen til slutt!` : v.length ? `${v.length} holdt seg tørre!` : 'Alle gikk på snørra!'}</h2>`, ned: hj.lapper(hj.beste()) }; },
};
