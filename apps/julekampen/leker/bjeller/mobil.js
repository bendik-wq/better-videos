// Fire spor med rullende kuler. Hele sporet er knapp, så det holder å treffe riktig kolonne med tommelen.
import { lagNoter, finn, dom, gang, lagKlokke, lagForm, FARGE, LYS, SLAG, START, PERFEKT } from './felles.js';
const FALL = 1750, ORD = { 3: 'Perfekt', 2: 'Bra', 0: 'Bom' };
export default {
  start(rot, S, hj) {
    rot.innerHTML = '<div class="tavla"><span class="rk"></span><span class="gg">×1</span><b class="po">0</b></div><div class="bane"><canvas></canvas></div>';
    const q = s => rot.querySelector(s), flate = q('.bane'), lerret = q('canvas'), c = lerret.getContext('2d'), rk = q('.rk'), gg = q('.gg'), po = q('.po');
    const noter = lagNoter(S.spor.lek.speil), klokke = lagKlokke(hj.tid()), former = [0, 1, 2, 3].map(i => lagForm(hj.form(i))), blink = [0, 0, 0, 0], bom = [0, 0, 0, 0], fing = {}, biter = [];
    let d = '0'.repeat(noter.length), av = 0, kombo = 0, rort = 0, ord = null, raf = 0, W = 0, H = 0, sist = 0, fest = 0;
    const vis = () => { const g = gang(kombo); rk.innerHTML = kombo > 1 ? `<b>${kombo}</b> på rad` : ''; gg.textContent = '×' + g; gg.className = 'gg x' + g; };
    const skudd = (l, n, farge) => { if (hj.rolig) return; for (let i = 0; i < n; i++) { const a = -Math.PI * Math.random(), f = 120 + Math.random() * 330; biter.push({ x: (l + .5) * W / 4, y: H * .74, vx: Math.cos(a) * f, vy: Math.sin(a) * f, l: 1, f: i % 3 ? farge : '#fff', s: 3 + Math.random() * 6 }); } };
    function trykk(l) {
      const t = klokke.tid(), r = finn(noter, d, l, t - av); hj.send({ b: l, t: Math.round(t) }); rort = performance.now(); fing[l] = rort; if (t < noter[0][0] - 700) { blink[l] = .6; return; }
      const j = r ? dom(r[1]) : 0; if (j) { d = d.slice(0, r[0]) + j + d.slice(r[0] + 1); kombo++; blink[l] = j === 3 ? 1.3 : 1; skudd(l, j === 3 ? 18 : 8, LYS[l]); hj.vibrer(j === 3 ? 28 : 14); } else { kombo = 0; bom[l] = 1; hj.vibrer([45, 35, 45]); }
      ord = { j, x: r && !j ? (r[1] < 0 ? 'For tidlig' : 'For sent') : ORD[j], l, u: 0 }; vis();
    }
    lerret.onpointerdown = e => { e.preventDefault(); const b = lerret.getBoundingClientRect(); trykk(Math.max(0, Math.min(3, Math.floor((e.clientX - b.left) / b.width * 4)))); };
    const rund = (x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
    function tegn(n) {
      raf = requestAnimationFrame(tegn); if (!lerret.isConnected) return cancelAnimationFrame(raf);
      const pr = Math.min(2, devicePixelRatio || 1), w = flate.clientWidth, h = flate.clientHeight, dt = Math.min(.05, (n - (sist || n)) / 1000); sist = n; if (!w || !h) return;
      if (w !== W || h !== H || lerret.width !== Math.round(w * pr)) { W = w; H = h; lerret.width = Math.round(w * pr); lerret.height = Math.round(h * pr); }
      const t = klokke.tid(), k = W / 4, Y = H * .74, R = Math.min(k * .4, 44), slag = ((t - START) / SLAG % 1 + 1) % 1, puls = (1 - slag) ** 2; c.setTransform(pr, 0, 0, pr, 0, 0);
      c.fillStyle = fest ? '#1b2a66' : '#0d1338'; c.fillRect(0, 0, W, H);
      for (let l = 0; l < 4; l++) {
        const g = c.createLinearGradient(0, 0, 0, Y); g.addColorStop(0, FARGE[l] + '11'); g.addColorStop(1, FARGE[l] + '88'); c.fillStyle = g; c.fillRect(l * k + 2, 0, k - 4, Y);
        if (blink[l] > 0) { const b = c.createLinearGradient(0, Y - H * .5, 0, Y); b.addColorStop(0, LYS[l] + '00'); b.addColorStop(1, LYS[l]); c.globalAlpha = Math.min(1, blink[l]) * .8; c.fillStyle = b; c.fillRect(l * k + 2, Y - H * .5, k - 4, H * .5); c.globalAlpha = 1; blink[l] -= dt * 4; }
      }
      const yv = u => Y - u / FALL * (Y + R);
      c.fillStyle = '#ffffff1c'; for (let i = Math.floor((t - START) / SLAG); i < (t - START + FALL) / SLAG; i++) if (i % 2 === 0) c.fillRect(0, yv(START + i * SLAG - t) - 1, W, i % 4 ? 1.5 : 4);
      // Bjelleknappene nederst
      for (let l = 0; l < 4; l++) {
        const nede = n - (fing[l] || -999) < 110, x = l * k + 5, y = Y + 14 + (nede ? 5 : 0), hh = H - Y - 24; if (!nede) { c.fillStyle = '#0006'; rund(x, y + 6, k - 10, hh, 20); c.fill(); }
        c.fillStyle = bom[l] > 0 ? '#4a4f70' : nede ? LYS[l] : FARGE[l]; rund(x, y, k - 10, hh, 20); c.fill(); c.fillStyle = c.strokeStyle = '#fff'; former[l](c, l * k + k / 2 + (bom[l] > 0 ? Math.sin(n / 14) * 5 * bom[l] : 0), y + hh / 2, Math.min(k * .56, hh * .6) * (1 + puls * .06)); bom[l] = Math.max(0, bom[l] - dt * 3);
      }
      // Streken
      c.fillStyle = '#fff'; c.fillRect(0, Y - 3, W, 6); c.lineWidth = 5; for (let l = 0; l < 4; l++) { c.strokeStyle = '#fff'; c.fillStyle = '#0d1338cc'; c.beginPath(); c.arc((l + .5) * k, Y, R + 5 + puls * 3, 0, 7); c.fill(); c.stroke(); }
      const kule = (l, y, r, a = 1) => { const x = (l + .5) * k; c.globalAlpha = a; c.fillStyle = '#ffd24a'; c.fillRect(x - r * .2, y - r * 1.2, r * .4, r * .3); c.fillStyle = FARGE[l]; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.lineWidth = 3.5; c.strokeStyle = '#fff'; c.stroke(); c.fillStyle = '#ffffff55'; c.beginPath(); c.ellipse(x - r * .35, y - r * .5, r * .32, r * .18, -.6, 0, 7); c.fill(); c.fillStyle = c.strokeStyle = '#fff'; former[l](c, x, y + r * .06, r * 1.15); c.globalAlpha = 1; };
      for (let i = noter.length - 1; i >= 0; i--) {
        const [nt, l] = noter[i], u = nt - t; if (u > FALL || u < -420 || d[i] > '1') continue;
        if (noter[i + 1]?.[0] === nt && d[i + 1] < '2') { c.strokeStyle = '#ffd24a'; c.lineWidth = 9; c.beginPath(); c.moveTo((l + .5) * k, yv(u)); c.lineTo((noter[i + 1][1] + .5) * k, yv(u)); c.stroke(); }
        kule(l, yv(u), R, u < -PERFEKT * 2 ? Math.max(0, 1 + (u + 140) / 280) * .6 : 1);
      }
      for (const b of biter) { b.l -= dt * 2; b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; c.globalAlpha = Math.max(0, b.l); c.fillStyle = b.f; c.beginPath(); c.arc(b.x, b.y, b.s, 0, 7); c.fill(); } c.globalAlpha = 1; for (let i = biter.length; i--;) if (biter[i].l <= 0) biter.splice(i, 1);
      c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; const skriv = (s, x, y, str, f) => { c.font = `400 ${str}px 'Titan One','Arial Black',sans-serif`; const b = c.measureText(s).width / 2 + 8; x = Math.max(b, Math.min(W - b, x)); c.lineWidth = 9; c.strokeStyle = '#0d1338'; c.strokeText(s, x, y); c.fillStyle = f; c.fillText(s, x, y); };
      if (ord && (ord.u += dt) < .6) { c.globalAlpha = Math.min(1, (.6 - ord.u) * 5); skriv(ord.x, (ord.l + .5) * k, Y - R - 34 - ord.u * 40, (ord.j === 3 ? 36 : 28) * (1 + Math.max(0, .12 - ord.u) * 3), ord.j === 3 ? '#ffc928' : ord.j ? '#fff' : '#ff9aa6'); c.globalAlpha = 1; }
      if (t < noter[0][0] - 150) { const ned = Math.ceil((noter[0][0] - t) / SLAG); skriv(ned <= 4 ? String(ned) : 'Trykk når kula', W / 2, H * (ned <= 4 ? .16 : .3), ned <= 4 ? 84 : 28, '#ffc928'); if (ned > 4) skriv('treffer streken!', W / 2, H * .3 + 36, 28, '#ffc928'); }
      else if (fest) skriv('Koret synger!', W / 2, 32, 26, '#ffc928');
    }
    vis(); raf = requestAnimationFrame(tegn);
    return {
      ramme(m) {
        if (!m.d) return; klokke.treff(m.t); av = m.av; po.textContent = hj.tall(m.p); if (m.fest && !fest) hj.regn(24); fest = m.fest;
        let ny = ''; for (let i = 0; i < d.length; i++) { const a = d[i], b = m.d[i]; if (b > '1' && a < '2') { blink[noter[i][1]] = 1; ny += b; } else ny += b === '0' && a > '1' && performance.now() - rort < 700 ? a : b; } // serveren har siste ord
        d = ny; if (performance.now() - rort > 500 && kombo !== m.k) { kombo = m.k; vis(); }
      },
      slutt() { cancelAnimationFrame(raf); },
    };
  },
  resultat(S, hj) { const r = S.fasit.rekke.find(x => x[0] === hj.meg); if (!r) return {}; const u = r[1] / S.fasit.antall; return { tittel: u > .9 ? 'Ren julemagi!' : u > .7 ? 'For en rytme!' : u > .35 ? 'Det svingte jo!' : r[1] ? 'Du fant din egen takt' : 'Helt stille fra deg', under: `Du traff ${r[1]} av ${S.fasit.antall} kuler, ${r[2]} av dem perfekt. Lengste rekke: ${r[3]}.${r[4] > 12 ? ` ${r[4]} trykk gikk i løse lufta.` : ''}` }; },
};
