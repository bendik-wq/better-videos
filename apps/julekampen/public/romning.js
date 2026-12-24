// «Rømningen»: det lille spillet på mobilen når Julemarsvinet har tatt deg. Alt skjer på mobilen, så hoppet kommer i samme øyeblikk som du trykker.
// Banen er like lang for alle og måles i enheter: skjermen er alltid 430 bred. Serveren får bare vite hvordan det gikk.
import { esc, tall } from '/delt.js';
const LOP = 13500, FART = 250, OKER = 120, X = 178, R = 25, TYNGDE = 1950, HOPP = 640, NIVAA = [66, 38, 12], ELL = Math.PI * 2;
const SEKK = [[168, 123, 112, 59], [154, 124, 112, 61], [158, 105, 110, 59], [181, 90, 109, 57], [203, 96, 111, 59], [201, 98, 116, 61], [183, 79, 110, 58], [169, 123, 113, 60]]; // åpningen i sekken i hvert bilde: midt x, midt y, bredde, høyde i 480×400
const HINDER = { ball: { w: 44, h: 38 }, skaal: { w: 56, h: 26 }, rull: { w: 32, h: 44 }, to: { w: 84, h: 38 } };
let ark; export const forhandslast = () => { if (!ark) { ark = new Image(); ark.src = '/marsvin-m.webp'; } return ark; };
// Ansiktet i sekken, brukt både på mobilen og TV-en: b er bredden på ruta i px.
export function iSekken(el, n, b) { const [x, y, w, h] = SEKK[n % 8], s = b / 480; el.style.cssText = `position:absolute;overflow:hidden;left:${(x - w * .43) * s}px;top:${(y - 118) * s}px;width:${w * .86 * s}px;height:${(118 + h * .36) * s}px;border-radius:0 0 50% 50%/0 0 ${h * .6 * s}px ${h * .6 * s}px`; }

export function romning(rot, { fig, ferdig, rolig = false }) {
  const vibrer = m => navigator.vibrate?.(m), hode = new Image(); hode.src = `/portrett-${fig}.webp`; forhandslast();
  rot.innerHTML = `<canvas></canvas><div class="rtopp" hidden><div class="rbane"><i></i></div><div class="rliv">${`<img src="/portrett-${fig}.webp" alt="">`.repeat(3)}</div></div><div class="rtatt"><div class="rsvin"><div><img src="/portrett-${fig}.webp" alt=""></div></div><h2>Julemarsvinet har tatt deg!</h2><p>Røm, så får du en bonus. Klarer du det ikke, koster det.</p><button class="knapp" type="button">Røm!</button></div><p class="rtips" hidden></p>`;
  const c = rot.querySelector('canvas'), g = c.getContext('2d'), tatt = rot.querySelector('.rtatt'), topp = rot.querySelector('.rtopp'), tips = rot.querySelector('.rtips'), svin = rot.querySelector('.rsvin');
  let W = 430, H = 640, sk = 1, G = 500, levende = true, fase = 'tatt', t0 = performance.now(), forrige = t0, t = 0, dist = 0, y = 0, vy = 0, hopp = 0, treff = 0, gull = 0, gulrot3 = 0, saar = 0, gap = NIVAA[0], gumler = 0, rist = 0, slutt = 0, vant = false, tipsTid = 0; const stov = [];
  const mal = () => { const b = rot.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); c.width = b.width * d; c.height = b.height * d; sk = c.width / 430; W = 430; H = c.height / sk; G = Math.round(H * .74); }; mal(); addEventListener('resize', mal);
  const LENGDE = (FART + OKER / 2) * LOP / 1000, hindre = [], gulrotter = [];
  for (let x = 470, i = 0; x < LENGDE - 330; i++) { // ett hinder omtrent hvert sekund, og de brede kommer mot slutten
    const u = x / LENGDE, slag = i > 2 && u > .4 && Math.random() < .38 ? 'to' : ['ball', 'skaal', 'rull'][Math.floor(Math.random() * 3)], h = HINDER[slag]; hindre.push({ x, slag, ...h });
    if (i % 2 === 0) gulrotter.push({ x: x + h.w / 2, y: h.h + 78 }); else gulrotter.push({ x: x + 175, y: 30 }); x += (FART + OKER * u) * (1.02 + Math.random() * .42 - u * .12);
  }
  const si = (s, ms = 1100) => { tips.textContent = s; tips.hidden = false; tips.classList.remove('sprett'); void tips.offsetWidth; tips.classList.add('sprett'); tipsTid = performance.now() + ms; };
  const start = () => { if (fase !== 'tatt') return; fase = 'lop'; tatt.hidden = true; topp.hidden = false; t = 0; forrige = performance.now(); si('Trykk for å hoppe!', 1900); vibrer([30, 40, 30]); };
  const trykk = e => { e.preventDefault(); if (fase !== 'lop') return; if (hopp < 2) { vy = hopp ? HOPP * .86 : HOPP; hopp++; vibrer(12); for (let i = 0; i < 5; i++) stovet(X - 6, y, .7); } };
  rot.querySelector('button').onclick = start; rot.addEventListener('pointerdown', trykk); const auto = setTimeout(start, 5000);
  function stovet(x, h, s = 1) { if (stov.length < 60) stov.push({ x: x + Math.random() * 14 - 7, y: h, vx: -60 - Math.random() * 120, vy: 60 + Math.random() * 150 * s, l: .5 + Math.random() * .4, f: ['#e9bd62', '#ffdf96', '#c98f35'][Math.floor(Math.random() * 3)] }); }
  function avgjort(v) { fase = 'slutt'; vant = v; slutt = performance.now(); topp.hidden = true; vibrer(v ? [40, 40, 40, 40, 200] : [300, 80, 300]); si(v ? 'Du er ute!' : 'Tatt igjen!', 4000); ferdig({ klar: v, gull }); }
  function steg(dt) {
    t += dt * 1000; const v = FART + OKER * Math.min(1, t / LOP); dist += v * dt; vy -= TYNGDE * dt; y += vy * dt; if (y <= 0) { if (vy < -200) for (let i = 0; i < 4; i++) stovet(X, 0, .6); y = 0; vy = 0; hopp = 0; if (Math.random() < .3) stovet(X - 12, 0, .4); }
    const jeg = dist + X, naa = performance.now();
    for (const h of hindre) { if (h.tatt) continue; const x0 = h.x + X, naer = jeg + R * .62 > x0 && jeg - R * .62 < x0 + h.w; if (naer && y < h.h - 9 && naa > saar) { h.tatt = true; saar = naa + 1100; treff++; rist = rolig ? 0 : 1; vibrer([120, 40, 120]); for (let i = 0; i < 14; i++) stovet(X, h.h, 1.6); topp.querySelectorAll('.rliv img')[3 - treff]?.classList.add('borte'); if (treff > 2) return avgjort(false); si(treff === 1 ? 'Au! Det tar innpå!' : 'Én sjanse igjen!'); if (y < 10) vy = 300; } }
    for (const r of gulrotter) if (!r.tatt && Math.abs(r.x + X - jeg) < 30 && Math.abs(r.y - y - R) < 40) { r.tatt = naa; gull++; vibrer([15, 25, 15]); if (++gulrot3 === 3) { gulrot3 = 0; gumler = naa + 1500; if (treff) topp.querySelectorAll('.rliv img')[3 - treff].classList.remove('borte'); treff = Math.max(0, treff - 1); si('Gulrot til marsvinet! Det gumler!'); } }
    const mal_ = gumler > naa ? 130 : NIVAA[Math.min(2, treff)]; gap += (mal_ - gap) * Math.min(1, dt * 3.2); topp.querySelector('.rbane i').style.width = Math.min(100, dist / LENGDE * 100) + '%';
    if (dist >= LENGDE) avgjort(true);
  }
  // --- Tegning ---
  const rund = (x, y, w, h, r, f) => { g.fillStyle = f; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }, oval = (x, y, a, b, f) => { g.fillStyle = f; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, ELL); g.fill(); };
  function bakgrunn(d) {
    const b = g.createLinearGradient(0, 0, 0, H); b.addColorStop(0, '#2a1420'); b.addColorStop(.55, '#7a4420'); b.addColorStop(1, '#4a2412'); g.fillStyle = b; g.fillRect(0, 0, W, H); const lys = g.createRadialGradient(W * .8, G - 120, 10, W * .8, G - 120, 330); lys.addColorStop(0, '#ffcf7a88'); lys.addColorStop(1, '#ffcf7a00'); g.fillStyle = lys; g.fillRect(0, 0, W, H);
    g.lineCap = 'round'; for (let lag = 0; lag < 2; lag++) { const br = lag ? 190 : 120, o = d * (lag ? .62 : .3) % br; for (let i = -1; i < 6; i++) { const x = i * br - o; g.strokeStyle = lag ? '#a9672a' : '#5e3018'; g.lineWidth = lag ? 20 : 13; g.beginPath(); g.moveTo(x, G + 6); g.bezierCurveTo(x - 6, G - H * .5, x + br * .3, G - H * .66, x + br * .52, G - H * .68); g.stroke(); if (lag) { g.strokeStyle = '#d69645'; g.lineWidth = 5; g.beginPath(); g.moveTo(x - 4, G - 10); g.bezierCurveTo(x - 10, G - H * .5, x + br * .27, G - H * .65, x + br * .5, G - H * .675); g.stroke(); } } }
    rund(-10, G, W + 20, H, 0, '#c98a3c'); rund(-10, G, W + 20, 13, 0, '#f2c469'); for (let i = 0; i < 18; i++) { const x = ((i * 61.7 - d) % 500 + 500) % 500 - 30, yy = G + 26 + (i * 37) % Math.max(40, H - G - 40); g.strokeStyle = i % 3 ? '#9d6423' : '#efc676'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + 22, yy - 6 + i % 4 * 4); g.stroke(); }
  }
  function hinder(h, x) {
    if (h.slag === 'skaal') { oval(x + 28, G - 21, 26, 8, '#7d5a2c'); g.fillStyle = '#d8394a'; g.beginPath(); g.moveTo(x, G - 22); g.lineTo(x + 56, G - 22); g.lineTo(x + 47, G + 3); g.lineTo(x + 9, G + 3); g.fill(); oval(x + 28, G - 23, 28, 7, '#ff7b86'); oval(x + 28, G - 24, 22, 5, '#6b3f1c'); for (let i = 0; i < 5; i++) oval(x + 12 + i * 8, G - 26 - i % 2 * 3, 5, 4, '#c79a4b'); return; }
    if (h.slag === 'rull') { rund(x, G - 44, 32, 46, 6, '#fff7ea'); oval(x + 16, G - 43, 16, 6, '#fff'); oval(x + 16, G - 43, 6, 2.6, '#a08361'); g.strokeStyle = '#d9cdb8'; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + 3, G - 30 + i * 11); g.lineTo(x + 29, G - 28 + i * 11); g.stroke(); } return; }
    for (let k = 0; k < (h.slag === 'to' ? 2 : 1); k++) { const a = x + k * 42; rund(a, G - 38, 42, 41, 9, '#e7b34c'); rund(a + 3, G - 36, 36, 11, 6, '#ffd984'); g.strokeStyle = '#b77f26'; g.lineWidth = 2.5; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(a + 5 + i * 7, G - 22 + i % 2 * 4); g.lineTo(a + 11 + i * 7, G - 6 - i % 3 * 3); g.stroke(); } rund(a + 9, G - 38, 4, 41, 0, '#c0392b'); rund(a + 29, G - 38, 4, 41, 0, '#c0392b'); }
  }
  function gulrot(x, y, s = 1, v = .5) { g.save(); g.translate(x, y); g.rotate(v); g.scale(s, s); g.fillStyle = '#3fbf6a'; for (const a of [-.5, 0, .5]) { g.save(); g.rotate(a); g.beginPath(); g.ellipse(0, -19, 4, 9, 0, 0, ELL); g.fill(); g.restore(); } g.fillStyle = '#ff8a2a'; g.beginPath(); g.moveTo(-9, -10); g.quadraticCurveTo(0, -17, 9, -10); g.quadraticCurveTo(8, 8, 0, 20); g.quadraticCurveTo(-8, 8, -9, -10); g.fill(); g.strokeStyle = '#d9640f'; g.lineWidth = 2; g.beginPath(); g.moveTo(-6, -2); g.lineTo(1, -1); g.moveTo(5, 5); g.lineTo(-1, 6); g.stroke(); g.restore(); }
  function dor(x) { const l = g.createRadialGradient(x + 50, G - 80, 8, x + 50, G - 80, 170); l.addColorStop(0, '#fff6c9ee'); l.addColorStop(1, '#fff6c900'); g.fillStyle = l; g.fillRect(x - 130, G - 260, 360, 270); rund(x - 12, G - 158, 124, 162, [62, 62, 0, 0], '#8c1f2e'); rund(x, G - 146, 100, 150, [50, 50, 0, 0], '#fff8d8'); g.fillStyle = '#8c1f2e'; g.font = "400 34px 'Titan One'"; g.textAlign = 'center'; g.fillText('UT', x + 50, G - 72); }
  function meg(x, yy, naa) { // hodet ditt med små bein som løper
    const i = fase === 'lop' && y <= 0 ? naa / 55 : 0, ut = y > 0; if (naa < saar && Math.floor(naa / 90) % 2) g.globalAlpha = .45; g.strokeStyle = '#2b3a8f'; g.lineWidth = 8; g.lineCap = 'round';
    for (const s of [0, Math.PI]) { const a = ut ? (s ? .9 : -.7) : Math.sin(i + s) * .95; g.beginPath(); g.moveTo(x, yy - 14); g.lineTo(x + Math.sin(a) * 15, yy - 14 + Math.cos(a) * 13); g.stroke(); oval(x + Math.sin(a) * 15 + 4, yy - 14 + Math.cos(a) * 14, 8, 5, '#c21b32'); }
    g.save(); g.translate(x, yy - 14 - R - Math.abs(Math.sin(i)) * 3); g.rotate(ut ? vy / 5200 : .1); g.shadowColor = '#0006'; g.shadowBlur = 10; if (hode.complete && hode.naturalWidth) g.drawImage(hode, -R - 4, -R - 4, R * 2 + 8, R * 2 + 8); else oval(0, 0, R, R, '#ffc928'); g.restore(); g.globalAlpha = 1;
  }
  function marsvin(naa) {
    let rad = 0, kol = Math.floor(naa / 62) % 8, b = 250, x = X - 34 - gap - b * .845, yy = G + 11; if (gumler > naa) { rad = 2; kol = 3 + Math.floor(naa / 140) % 2; }
    if (fase === 'slutt') { const u = Math.min(1, (naa - slutt) / 420); if (vant) { rad = 2; kol = u < 1 ? 1 : 6; x += u * 74; } else { rad = 2; kol = u < 1 ? 1 : 2; x += u * 62; } }
    const h = b / 1.2; oval(x + b * .5, G + 5, b * .3, 8, '#0004'); if (ark.complete && ark.naturalWidth) g.drawImage(ark, kol * 240, rad * 200, 240, 200, x, yy - h * .94, b, h); else { oval(x + b * .55, yy - 60, 74, 56, '#a8642c'); oval(x + b * .76, yy - 78, 10, 12, '#fff'); oval(x + b * .77, yy - 78, 5, 6, '#111'); }
  }
  function ramme(naa) {
    if (!levende) return; requestAnimationFrame(ramme); const dt = Math.min(.034, (naa - forrige) / 1000); forrige = naa; if (!tips.hidden && naa > tipsTid) tips.hidden = true;
    if (fase === 'tatt') { const n = Math.floor(naa / 70) % 8, b = svin.clientWidth; svin.style.backgroundPosition = `${n * 100 / 7}% 50%`; iSekken(svin.firstChild, n, b); }
    if (fase === 'lop') steg(dt); if (fase === 'slutt' && vant) { dist += 120 * dt; y = Math.max(0, y + (vy -= TYNGDE * dt) * dt); if (y <= 0) vy = 420; }
    rist *= .88; g.setTransform(sk, 0, 0, sk, Math.sin(naa / 21) * rist * 14, Math.cos(naa / 17) * rist * 9); bakgrunn(fase === 'tatt' ? naa * .2 : dist);
    if (fase !== 'tatt') {
      const px = x => x - dist; if (px(LENGDE + X + 40) < W + 140) dor(px(LENGDE + X + 24)); for (const h of hindre) { const x = px(h.x + X); if (x > -100 && x < W + 60) hinder(h, x); }
      for (const r of gulrotter) { const x = px(r.x + X); if (r.tatt) { const u = (naa - r.tatt) / 450; if (u < 1) gulrot(x - u * 60, G - r.y - u * 40, 1 + u, u * 6); } else if (x > -40 && x < W + 40) { oval(x, G - r.y, 25, 25, '#ffe48a44'); gulrot(x, G - r.y + Math.sin(naa / 200 + r.x) * 4); } }
      for (let i = stov.length; i--;) { const s = stov[i]; s.x += s.vx * dt; s.y += (s.vy -= 500 * dt) * dt; if ((s.l -= dt) <= 0) stov.splice(i, 1); else rund(s.x, G - Math.max(0, s.y) - 4, 9, 3.5, 1.5, s.f); }
      if (fase !== 'slutt' || vant) meg(X, G - y, naa); marsvin(naa); if (fase === 'slutt' && !vant) { const u = Math.min(1, (naa - slutt) / 300); g.globalAlpha = 1 - u; meg(X - u * 30, G - y, naa); g.globalAlpha = 1; }
    }
  }
  requestAnimationFrame(ramme);
  return {
    resultat(v) { fase = fase === 'lop' || fase === 'tatt' ? 'slutt' : fase; if (!slutt) { slutt = performance.now(); vant = v.slutt === 'fri'; } tatt.hidden = topp.hidden = tips.hidden = true; const d = document.createElement('div'); d.className = 'rslutt ' + v.slutt; d.innerHTML = v.slutt === 'fri' ? `<h2>Du slapp fri!</h2><div class="poeng">+${tall(v.n)}</div><p>Skynd deg tilbake til spillet!</p>` : `<h2>Julemarsvinet vant</h2><div class="poeng">${tall(v.n)}</div><p>${v.n ? 'Poengene ble spist opp.' : 'Du hadde ingenting å spise opp.'} Tilbake til spillet!</p>`; rot.append(d); },
    slutt() { levende = false; clearTimeout(auto); removeEventListener('resize', mal); rot.replaceChildren(); },
  };
}
