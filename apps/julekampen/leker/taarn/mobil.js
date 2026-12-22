import { sving, treff, periode, NESTE, BOM, PERFEKT } from './server.js';
import { plate, FARGE } from './plate2d.js';
export default {
  start(rot, S, hj) {
    rot.innerHTML = '<div class="hode"><b class="plass"></b><b class="etasjer">0</b></div><div class="flate"><canvas></canvas><div class="rop"></div><div class="hjelp">Trykk når plata er midt over tårnet!</div></div>';
    const q = s => rot.querySelector(s), flate = q('.flate'), lerret = q('canvas'), rop = q('.rop'), hjelp = q('.hjelp'), c = lerret.getContext('2d'), nr = Math.max(0, S.spillere.findIndex(p => p.pid === hj.meg)), farge = FARGE[nr % 8];
    let st = null, av = null, raf = 0, sist = 0, kam = 0, vent = null, slapp = 0, W = 0, H = 0, pr = 1, bilde = null, glo = 0, rist = 0, ko = null, biter = []; const deler = [];
    { const i = new Image(); i.onload = () => { bilde = i; }; i.src = 'data:image/svg+xml,' + encodeURIComponent(hj.figur(hj.jeg.fig).replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"')); }
    const klokka = () => performance.now() + av, mal = () => { const b = flate.getBoundingClientRect(); pr = Math.min(2, devicePixelRatio || 1); W = b.width; H = b.height; lerret.width = W * pr; lerret.height = H * pr; };
    const rop_ = (t, k) => { rop.textContent = t; rop.className = 'rop'; void rop.offsetWidth; rop.className = 'rop ' + k; };
    // Svaret kommer med en gang på mobilen. Serveren retter hvis den så det annerledes.
    function svar(t, rekke, fx, fw, tx) {
      flate.classList.remove('per', 'bom', 'ok'); void flate.offsetWidth; flate.classList.add(t);
      if (t === 'per') { glo = 1; hj.vibrer(rekke > 2 ? [30, 30, 30, 30, 60] : [25, 25, 45]); rop_(rekke > 2 ? `${rekke} på rad!` : 'Perfekt!', 'gull'); }
      else if (t === 'bom') { hj.vibrer([160, 60, 220]); rop_('Bom!', 'hvit'); rist = 1; biter.push({ x: fx, a: -fw / 2, b: fw / 2, y: 1, vx: Math.sign(fx - tx) * .9, vy: 0, r: 0, i: st.et + 1 }); }
      else { hj.vibrer(35); const d = fx - tx, h = d > 0; biter.push({ x: fx, a: h ? fw / 2 - d : -fw / 2, b: h ? fw / 2 : -fw / 2 - d, y: 1, vx: h ? .5 : -.5, vy: 0, r: 0, i: st.et + 1 }); }
    }
    flate.onpointerdown = e => {
      e.preventDefault(); if (!st || vent) return; const u = klokka() - st.s; if (u < 0) return; hjelp.hidden = true;
      const r = st.topp, tx = r[r.length - 3] / 100, w = r[r.length - 2] / 100, x = sving(u, st.et, st.n), f = treff(tx, w, x, st.c); hj.send({ n: st.n, u: Math.round(u) });
      vent = { n: st.n, fx: x, tx, w, f, t0: performance.now() }; slapp = performance.now(); svar(f.t, f.c, x, w, tx);
    };
    function ta(m) { // lar fallet bli ferdig før svaret fra serveren tar over
      if (st && m.n < st.n) return; if (vent && m.n > vent.n) { if (performance.now() - vent.t0 < (vent.f.t === 'bom' ? 850 : 125)) { ko = m; return; } vent = null; } ko = null; if (!st || m.et !== st.et) q('.etasjer').textContent = m.et; st = m; if (m.et > 1) hjelp.hidden = true; q('.plass').textContent = `${m.plass}. plass`; q('.hode').classList.toggle('leder', m.plass === 1 && m.et > 0); }
    function tegn(na) {
      raf = requestAnimationFrame(tegn); const dt = Math.min(.05, (na - sist) / 1000); sist = na; const b = flate.getBoundingClientRect(); if (Math.abs(b.width - W) > 1 || Math.abs(b.height - H) > 1) mal(); if (!st || !W) return;
      if (ko) ta(ko); if (vent && na - vent.t0 > 1500) vent = null; // svaret kom aldri fram
      const P = W * .46, h = Math.min(P * .27, H * .085), r = st.topp, k = r.length / 3, u = klokka() - st.s, bunn = H * .6, et = st.et + (vent && vent.f.t !== 'bom' ? 1 : 0); kam += (et - kam) * Math.min(1, dt * 9); if (Math.abs(et - kam) > 4) kam = et;
      c.setTransform(pr, 0, 0, pr, 0, 0); const g = c.createLinearGradient(0, 0, 0, H), d = Math.min(1, kam / 30); g.addColorStop(0, d > .5 ? '#070a2b' : '#10174a'); g.addColorStop(1, '#3d4fa6'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      c.fillStyle = '#ffffff77'; for (let i = 0; i < 34; i++) { const y = ((i * 97 % 100) / 100 * H + kam * h * (.3 + i % 3 * .15) + na / (40 + i % 4 * 9)) % H; c.beginPath(); c.arc((i * 61 % 100) / 100 * W + Math.sin(na / 1300 + i) * 8, y, 1.5 + i % 3, 0, 7); c.fill(); }
      rist = Math.max(0, rist - dt * 1.5); const sx = hj.rolig ? 0 : Math.sin(na / 28) * rist * 9; c.save(); c.translate(W / 2 + sx, 0);
      const Y = i => bunn - (i - kam) * h, tx = r[k * 3 - 3] / 100, tw = r[k * 3 - 2] / 100, bom = vent?.f.t === 'bom'; glo *= Math.exp(-dt * 3.4);
      // Lysstripa viser hvor plata skal ned
      if (!vent) { const L = c.createLinearGradient(0, Y(st.et) - h * 5, 0, Y(st.et)); L.addColorStop(0, '#ffe08a00'); L.addColorStop(1, '#ffe08a55'); c.fillStyle = L; c.fillRect((tx - tw / 2) * P, Y(st.et) - h * 5, tw * P, h * 5); }
      if (Y(0) < H + h * 3) { c.fillStyle = '#8a481b'; c.beginPath(); c.roundRect(-P * .6, Y(0), P * 1.2, h * 1.5, h * .2); c.fill(); c.fillStyle = '#fff6ee'; c.beginPath(); c.roundRect(-P * .62, Y(0) - h * .08, P * 1.24, h * .4, h * .2); c.fill(); c.fillStyle = '#eef4ff'; c.beginPath(); c.ellipse(0, Y(0) + h * 3.6, W * .9, h * 2.6, 0, 0, 7); c.fill(); }
      for (let i = 0; i < k; i++) { const n = st.et - k + 1 + i, x = r[i * 3] / 100, w = r[i * 3 + 1] / 100; if (n < 1) continue; plate(c, (x - .5) * P, Y(n - 1), P, h * 1.01, -w / 2, w / 2, nr * 3 + n, farge, !vent && i === k - 1 ? glo : 0); }
      let fx = tx, fy = Y(st.et);
      if (vent && !bom) { const e = Math.min(1, (na - vent.t0) / 110), f = vent.f, y = Y(st.et) - h * .55 * (1 - e * e), o = f.t === 'per' && e >= 1 ? f.x : vent.fx, a = e < 1 ? -vent.w / 2 : f.x - f.w / 2 - o, B = e < 1 ? vent.w / 2 : f.x + f.w / 2 - o; plate(c, (o - .5) * P, y, P, h, a, B, nr * 3 + st.et + 1, farge, e >= 1 ? glo : 0); fx = e < 1 ? vent.fx : f.x; fy = y - h; }
      else if (!vent && u > -260) { const x = sving(u, st.et, st.n), e = Math.min(1, (u + 260) / 260), y = Y(st.et) - h * .55 - (x / 1.15) ** 2 * h * .5; c.save(); c.translate(x * P, y); c.rotate(x * .05); c.scale(e, e); plate(c, -P / 2, 0, P, h, -tw / 2, tw / 2, nr * 3 + st.et + 1, farge, Math.abs(x - tx) < PERFEKT ? .3 : 0); c.restore(); fx = tx + (x - tx) * e; fy = Y(st.et) + (y - h - Y(st.et)) * e - Math.sin(e * Math.PI) * h; }
      if (bilde) { const s = P * .5, kl = Math.max(-W / 2 + s * .45, Math.min(W / 2 - s * .45, fx * P)); if (bom) { const e = (na - vent.t0) / 1000; fx += Math.sign(vent.fx - vent.tx) * e; fy += e * e * H * 1.6; } const hopp = Math.exp(-(na - slapp) / 130) * .18; c.save(); c.translate(bom ? fx * P : kl, fy); if (bom) c.rotate((na - vent.t0) / 160); c.scale(1 + hopp, 1 - hopp); c.drawImage(bilde, -s / 2, -s * .96, s, s); c.restore(); }
      biter = biter.filter(b => b.y > -9); for (const b of biter) { b.vy -= 26 * dt; b.y += b.vy * dt; b.x += b.vx * dt; b.r += b.vx * dt * 5; const m = (b.a + b.b) / 2; c.save(); c.translate((b.x + m) * P, Y(b.i - 1) - (b.y - 1) * h - h / 2); c.rotate(b.r); plate(c, (-m - .5) * P, h / 2, P, h, b.a, b.b, nr * 3 + b.i, farge); c.restore(); }
      c.restore(); const ned = Math.ceil(-u / 1000); if (st.et === 0 && u < 0 && !vent) { c.fillStyle = '#ffc928'; c.textAlign = 'center'; c.font = `400 ${W * .2}px 'Titan One',sans-serif`; c.fillText(ned, W / 2, H * .24); }
    }
    raf = requestAnimationFrame(tegn);
    return {
      ramme(m) {
        if (m.h) { const f = m.h; if (vent && f.t !== vent.f.t && f.n === vent.n + 1) svar(f.t, f.c, f.fx / 100, f.fw / 100, vent.tx); return ta(f); }
        const mal = m.t - performance.now(); av = av === null || Math.abs(mal - av) > 250 ? mal : mal > av ? mal : av + (mal - av) * .02; ta(m); // den raskeste meldingen er nærmest serverens klokke
      },
      slutt() { cancelAnimationFrame(raf); },
    };
  },
  resultat(S, hj) {
    const i = S.fasit.rekke.findIndex(r => r[0] === hj.meg), [, h, p] = S.fasit.rekke[i] || [0, 0, 0]; if (i < 0) return {}; const e = h === 1 ? '1 etasje' : `${h} etasjer`;
    return i === 0 && h ? { tittel: 'Høyest i hele byen!', under: `Tårnet ditt ble ${e} høyt.` } : { under: `Tårnet ditt ble ${e} høyt, og du ble nummer ${i + 1} av ${S.fasit.rekke.length}.${p > 2 ? ` Du hadde ${p} perfekte på rad.` : ''}` };
  },
};
