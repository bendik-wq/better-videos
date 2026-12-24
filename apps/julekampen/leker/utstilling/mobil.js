// Mobilen: dyret ligger stort på skjermen, og fingeren er svamp, børste, matfat og kjælehånd. Møkk og floker sitter på bestemte steder og må gnis bort akkurat der.
import { DYR, hode, kjeledyrnavn } from '../felles/dyr/dyr.js';
import { dyrevelger } from '../felles/dyr/velg.js';
import { tegnDyr } from '../felles/dyr/tegn2d.js';
import { IKON, PYNTBILDE, bilde } from './ikoner.js';
import { DRAKTBILDE, FAT, GLORIE, hjulbilde } from './ribbe.js';
import { VASK, BORST, MAT, KOS, REDSKAP, BIT, PYNT, TALL, STELL, PYNTTID, KAST, VINNER, HJERTE, RIBBE, DRAKT, PLUSS, UTFALL, MAKS, fint, matverdi, poeng } from './regler.js';
const { sin, cos, abs, min, max, PI, random } = Math, TAU = PI * 2, klem = (x, a = 0, b = 1) => min(b, max(a, x)), IK = ['vask', 'borst', 'mat', 'kos'];
const lag = (b, h) => Object.assign(document.createElement('canvas'), { width: b, height: h });
const STR = 512, NS = 20, NF = 16, FERDIG = ['Skinnende ren!', 'Silkemyk pels!', 'God og mett!', 'Kjempeglad!'];
const MUNN = { hund: [.70, .68, .70, .38], katt: [.73, .69, .68, .47], rev: [.80, .71, .78, .46], pinnsvin: [.86, .72, .82, .48], skunk: [.81, .71, .77, .48], elg: [.68, .72, .66, .51], gris: [.72, .66, .71, .42], kanin: [.59, .73, .59, .54] }; // munnen på det triste og det stolte bildet

// Bilder som tegnes én gang: gjørmeklatter, skum, stjerner og hjerter
let stempel = null; function stempler() {
  if (stempel) return stempel; const S = 96, ny = f => { const l = lag(S, S), c = l.getContext('2d'); c.translate(S / 2, S / 2); f(c); return l; };
  const klatt = (n, mork, lys) => ny(c => { let fro = n * 7919 + 13; const r = () => (fro = fro * 16807 % 2147483647) / 2147483647; c.fillStyle = mork; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + r() * .5, d = 14 + r() * 15; c.beginPath(); c.arc(cos(a) * d, sin(a) * d * .85, 7 + r() * 9, 0, TAU); c.fill(); } c.beginPath(); c.arc(0, 0, 24, 0, TAU); c.fill(); c.fillStyle = lys; c.globalAlpha = .55; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(-12 + r() * 16, -14 + r() * 12, 5 + r() * 5, 3 + r() * 2, -.5, 0, TAU); c.fill(); } });
  const floke = n => ny(c => { let fro = n * 4241 + 5; const r = () => (fro = fro * 16807 % 2147483647) / 2147483647; c.lineCap = 'round'; for (const [f, b, dx] of [['#0000005c', 7, 2], ['#3b2a1ccc', 4.5, 0], ['#ffffff40', 1.6, -1]]) { fro = n * 4241 + 5; c.strokeStyle = f; c.lineWidth = b; for (let j = 0; j < 5; j++) { c.beginPath(); let a = r() * TAU, x = (r() - .5) * 26 + dx, y = (r() - .5) * 26 + dx; c.moveTo(x, y); for (let i = 0; i < 7; i++) { a += .7 + r() * 1.1; c.quadraticCurveTo(x + cos(a) * 9, y + sin(a) * 9, x += cos(a + .8) * (7 + r() * 6), y += sin(a + .8) * (7 + r() * 6)); } c.stroke(); } } });
  const boble = ny(c => { const g = c.createRadialGradient(-10, -12, 2, 0, 0, 42); g.addColorStop(0, '#ffffff'); g.addColorStop(.45, '#f4fbffee'); g.addColorStop(.85, '#cfeaffd0'); g.addColorStop(1, '#a6d6ff70'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 42, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-15, -18, 10, 7, -.7, 0, TAU); c.fill(); c.strokeStyle = '#ffffffcc'; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 40, 0, TAU); c.stroke(); });
  const stjerne = ny(c => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 40); g.addColorStop(0, '#fff'); g.addColorStop(.3, '#fff3b8'); g.addColorStop(1, '#ffd25700'); c.fillStyle = g; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = i % 2 ? 8 : 44; c.lineTo(cos(a) * r, sin(a) * r); } c.fill(); });
  const flue = ny(c => { c.fillStyle = '#dfe8ffc0'; c.beginPath(); c.ellipse(-15, -14, 17, 10, .6, 0, TAU); c.ellipse(15, -14, 17, 10, -.6, 0, TAU); c.fill(); c.fillStyle = '#171226'; c.beginPath(); c.ellipse(0, 4, 13, 17, 0, 0, TAU); c.fill(); c.fillStyle = '#e8364c'; c.beginPath(); c.arc(-6, -8, 5, 0, TAU); c.arc(6, -8, 5, 0, TAU); c.fill(); });
  return stempel = { klatt: [1, 2, 3, 4].map(n => klatt(n, ['#5a371a', '#694322', '#4b2d14', '#5f3f1c'][n - 1], '#a87a4a')), floke: [1, 2, 3, 4].map(floke), boble, stjerne, flue };
}

// De to store bildene av dyret: 0 er vanstelt og 1 er nydelig. Mangler de, brukes den vesle tegningen fra 2D-utgaven.
function dyrebilder(d) {
  return [0, 1].map(i => { const im = new Image(), q = { im, klar: false, lag: null }; im.onload = () => { const c = lag(24, 24).getContext('2d'); let n = 0; c.drawImage(im, 0, 0, 24, 24); try { const a = c.getImageData(0, 0, 24, 24).data; for (let j = 3; j < a.length; j += 4) n += a[j] > 120; } catch { n = 99; } n > 60 ? q.klar = true : im.onerror(); }; // et tomt bilde teller som et som mangler
     im.onerror = () => { const l = q.lag = lag(640, 640), c = l.getContext('2d'); let n = 0; const mal = () => { c.clearRect(0, 0, 640, 640); tegnDyr(c, d, 310, 592, 458, { t: 0, fin: 0 }); if (!i) { c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#2a1c3c4d'; c.fillRect(0, 0, 640, 640); c.globalCompositeOperation = 'source-over'; } q.klar = true; q.ny = true; if (n++ < 8) setTimeout(mal, 250); }; mal(); }; im.src = `/dyr-${DYR[d].id}-${i}.webp`; return q; });
}

function stelle(rot, hj, m0) {
  const D = DYR[m0.d[0]], navn = kjeledyrnavn(m0.d), S = stempler(), B = dyrebilder(m0.d[0]);
  rot.innerHTML = `<div class="topp"><h2>${hj.esc(navn)}</h2><button class="gj" aria-label="Kast gjørme">${IKON.gjorme}<b></b></button></div><div class="flate${m0.sp ? ' rd-spok' : ''}" style="--f:${D.farge};--l:${D.lys}">${m0.sp ? `<i class="rd-glorie">${GLORIE}</i>` : ''}<canvas></canvas><b class="utrop"></b><p class="tips"></p></div><div class="verk">${REDSKAP.map((r, i) => `<button data-i="${i}">${IKON[IK[i]]}<b>${r}</b><i class="mal"><i></i></i></button>`).join('')}</div>`;
  const q = s => rot.querySelector(s), flate = q('.flate'), lerret = q('canvas'), c = lerret.getContext('2d'), P = lag(STR, STR), p = P.getContext('2d'), knapper = [...rot.querySelectorAll('.verk button')], tips = q('.tips'), rop = q('.utrop');
  let verktoy = VASK, m = m0, s = [...m0.s], raf = 0, sist = performance.now(), W = 1, H = 1, pr = 1, Z = 1, ox = 0, oy = 0, skitten = true, pen = m0.x && fint(m0.x) > .6 ? 1 : 0, penU = pen, vri = 0, vriV = 0, klemt = 0, klemV = 0, finger = null, fx = 0, fy = 0, fart = 0, sistFlytt = 0, sistMat = 0, tygg = 0, ferdig = [0, 0, 0, 0], alt = false, sprutet = 0, tipsTil = 0, velger = null, sistVib = 0, masse = null, gnidd = false, rorelse = 0;
  const biter = [], skitt = [], flok = [], fluer = [0, 1, 2].map(i => ({ f: i * 2.1 }));
  const anslag = i => { const d = max(0, s[i] - m.s[i]); return i === MAT ? min(160, m.x[2] + d * BIT) : klem(m.x[i] + d * (i === BORST && m.x[0] < 45 ? .4 : 1), 0, 100); }, naa = () => [0, 1, 2, 3].map(anslag);
  const si = (t, ms = 1600) => { tips.textContent = t; tipsTil = performance.now() + ms; }, brol = t => { rop.textContent = t; rop.classList.remove('na'); void rop.offsetWidth; rop.classList.add('na'); };
  const mal = () => { W = flate.clientWidth; H = flate.clientHeight; pr = min(2, devicePixelRatio || 1); lerret.width = W * pr; lerret.height = H * pr; Z = min(W * 1.04, H * 1.02); ox = (W - Z) / 2; oy = H - Z * .985; }, obs = new ResizeObserver(mal); obs.observe(flate); mal();

  // Plassene til møkka og flokene trekkes fra selve bildet, så de alltid sitter på dyret
  function plasser(bareFlytt) {
    const n = 48, l = lag(n, n), x = l.getContext('2d', { willReadFrequently: true }), b = B[pen].klar ? B[pen] : B[1 - pen]; if (!b.klar) return; x.drawImage(b.lag || b.im, 0, 0, n, n); let d; try { d = x.getImageData(0, 0, n, n).data; } catch { return; }
    const fast = (a, e) => a >= 0 && e >= 0 && a < n && e < n && d[(e * n + a) * 4 + 3] > 200, pkt = []; for (let y = 2; y < n - 2; y++) for (let a = 2; a < n - 2; a++) if (fast(a, y) && fast(a - 2, y) && fast(a + 2, y) && fast(a, y - 2) && fast(a, y + 2)) pkt.push([a / n, y / n]); if (pkt.length < 40) return;
    if (bareFlytt) { for (const o of [...skitt, ...flok]) if (!fast(o.x * n | 0, o.y * n | 0)) { const k = pkt[random() * pkt.length | 0]; o.x = k[0]; o.y = k[1]; } skitten = true; return; } // dyret løftet hodet: det som ville hengt i lufta, flyttes inn på pelsen igjen
    const trekk = (liste, antall, r0) => { const gml = liste.map(o => o.v); liste.length = 0; for (let i = 0; i < antall; i++) { let best = null, bd = -1; for (let j = 0; j < 14; j++) { const k = pkt[random() * pkt.length | 0], a = liste.reduce((u, o) => min(u, (o.x - k[0]) ** 2 + (o.y - k[1]) ** 2), 9); if (a > bd) { bd = a; best = k; } } liste.push({ x: best[0], y: best[1], r: r0 * (.8 + random() * .55), a: random() * TAU, n: i % 4, v: gml[i] ?? 1 }); } };
    trekk(skitt, NS, .092); trekk(flok, NF, .09); masse = pkt; skitten = true;
  }
  // Serveren har fasiten på hvor mye som er igjen. Stemmer det ikke med det som sitter på bildet, vokser eller krymper flekkene
  function avstem(liste, igjen, fort) {
    if (!liste.length) return; if (igjen < .035) { for (const o of liste) if (o.v) { o.v = 0; skitten = true; stjerner(o.x, o.y, 2, .04); } return; } // ferdig er ferdig: ingen glemte flekker
    const n = liste.length, sum = liste.reduce((a, o) => a + o.v, 0) / n; let d = igjen - sum; if (abs(d) < (fort ? .002 : .035)) return; d *= n; skitten = true;
    const l = [...liste].sort(d > 0 ? () => random() - .5 : (a, b) => a.v - b.v); for (const o of l) { if (abs(d) < .01) break; const k = d > 0 ? min(d, 1 - o.v) : -min(-d, o.v); o.v += k; d -= k; }
  }
  const nyBit = o => { if (biter.length < 130) biter.push({ t: 0, vx: 0, vy: 0, g: 0, a: 0, va: 0, ...o }); };
  const stjerner = (x, y, n, r = .13) => { for (let i = 0; i < n; i++) nyBit({ k: 'stjerne', x: x + (random() - .5) * r * 2, y: y + (random() - .5) * r * 2, r: .03 + random() * .05, l: .5 + random() * .5, t: -random() * .25, va: 2 }); };

  // En finger som flytter seg: l er lengden i bredder av bildet
  function gni(x0, y0, x1, y1, l) {
    const liste = verktoy === VASK ? skitt : flok, R = verktoy === VASK ? .17 : .16, k = verktoy === VASK ? .27 : .29, eff = verktoy === BORST && anslag(VASK) < 45 ? .4 : 1; let borte = 0;
    for (const o of liste) {
      if (o.v <= 0) continue; const dx = x1 - x0, dy = y1 - y0, u = klem(((o.x - x0) * dx + (o.y - y0) * dy) / (dx * dx + dy * dy || 1)), d = Math.hypot(o.x - x0 - dx * u, o.y - y0 - dy * u); if (d > R) continue;
      const v = min(o.v / eff, l * k * (1.25 - d / R * .6)); o.v = max(0, o.v - v * eff); if (o.v < .04) o.v = 0; borte += v; if (o.v === 0) { stjerner(o.x, o.y, verktoy === VASK ? 3 : 4, .05); hj.vibrer(12); }
    }
    if (borte) { s[verktoy] = Math.round((s[verktoy] + borte / liste.length * 100) * 100) / 100; skitten = true; hj.jevnt({ s }); }
    return borte;
  }
  const inni = (x, y) => x > .02 && x < .98 && y > .02 && y < 1, pos = e => { const r = lerret.getBoundingClientRect(); return [(e.clientX - r.left - ox) / Z, (e.clientY - r.top - oy) / Z]; };
  function mat(x, y) {
    const n = performance.now(); if (n - sistMat < 590) return; sistMat = n; const [mx, my] = B[pen].lag ? [.73, .46] : MUNN[D.id].slice(pen * 2); nyBit({ k: 'kjeks', x, y, x0: x, y0: y, mx, my, l: .34, r: .085, va: 9 }); s[MAT]++; hj.send({ s }); hj.vibrer(15);
    setTimeout(() => { tygg = 1; klemV += 2.4; hj.vibrer([18, 60, 18]); const v = anslag(MAT); if (v > 140) { brol('Den sprekker snart!'); si('Nå må du slutte! Den er en ball.'); } else if (v > 104) { brol('Stappmett!'); si('Ikke mer mat nå, da ruller den på catwalken.'); } else if (v < 96) brol(['Nam!', 'Mmm!', 'Nam nam!'][s[MAT] % 3]); }, 330);
  }
  lerret.onpointerdown = e => { e.preventDefault(); if (finger !== null) return; finger = e.pointerId; try { lerret.setPointerCapture(finger); } catch {} [fx, fy] = pos(e); fart = 0; sistFlytt = performance.now(); gnidd = true; if (verktoy === MAT) mat(fx, fy); };
  lerret.onpointermove = e => {
    if (e.pointerId !== finger) return; for (const h of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) {
      const [x, y] = pos(h), l = Math.hypot(x - fx, y - fy), t = performance.now(), dt = max(1, t - sistFlytt) / 1000; if (l < .004) continue; fart += (min(9, l / dt) - fart) * .25; sistFlytt = t; vriV += (x - fx) * 1.6; const paa = inni(x, y); rorelse += l;
      if (paa && verktoy <= BORST) { const b = gni(fx, fy, x, y, l); if (verktoy === VASK) { if (random() < l * 26) nyBit({ k: 'boble', x: x + (random() - .5) * .17, y: y + (random() - .5) * .15, r: .03 + random() * .055, l: .8 + random() * .9, vy: -.02 - random() * .05, vx: (random() - .5) * .05 }); if (random() < l * 5) nyBit({ k: 'boble', x, y, r: .012 + random() * .02, l: 1.4, vy: -.18 - random() * .2, vx: (random() - .5) * .2 }); } else if (random() < l * 9) nyBit({ k: 'strok', x: fx, y: fy, x1: x, y1: y, l: .5, r: .05 }); if (b && t - sistVib > 95) { sistVib = t; hj.vibrer(verktoy === VASK ? 9 : 6); } }
      fx = x; fy = y;
    }
  };
  lerret.onpointerup = lerret.onpointercancel = lerret.onlostpointercapture = e => { if (e.pointerId === finger) { finger = null; hj.jevnt({ s }); } };
  const velg = i => { verktoy = i; knapper.forEach((b, j) => { b.classList.toggle('na', j === i); if (j === i) b.classList.remove('neste'); }); si([anslag(VASK) > 96 ? 'Ren som snø!' : 'Gni bort møkka!', anslag(VASK) < 45 ? 'Vask først, da går det mye fortere å børste.' : 'Dra børsten over flokene.', 'Trykk på dyret for å gi en kjeks. Fire holder!', 'Stryk rolig over pelsen.'][i], 2600); };
  knapper.forEach((b, i) => b.onpointerdown = e => { e.preventDefault(); hj.vibrer(14); velg(i); }); velg(m0.x[0] > 90 ? BORST : VASK);

  // Gjørmeball: velg hvem som skal få den
  const gjk = q('.gj'); function lukk() { velger?.remove(); velger = null; }
  gjk.onpointerdown = e => {
    e.preventDefault(); if (velger) return lukk(); if (!m.gj) return si('Du har ingen gjørmeballer igjen.'); if (m.stengt) return si('Gjørma har frosset til is. For sent!');
    const dyr = hj.S.spor?.lek?.dyr || {}, l = hj.S.spillere.filter(x => x.pid !== hj.meg && dyr[x.pid]).map(x => [random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), per = l.length <= 8 ? 8 : innerHeight < 640 ? 9 : 12; let fra = 0; velger = document.createElement('div'); velger.className = 'velg' + (l.length > 8 ? ' mange' : ''); rot.append(velger);
    const vis = () => { velger.innerHTML = `<h2>Hvem skal få gjørme?</h2><div>${l.slice(fra, fra + per).map(x => `<button data-p="${hj.esc(x.pid)}">${hode(dyr[x.pid][0])}<span><b>${hj.esc(kjeledyrnavn(dyr[x.pid]))}</b>${hj.esc(x.navn)}</span></button>`).join('')}</div><p>${l.length > per ? '<button data-n="1">Vis andre</button>' : ''}<button class="nei">Avbryt</button></p>`; }; vis();
    velger.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.n) { fra = fra + per >= l.length ? 0 : fra + per; return vis(); } if (b.dataset.p) { hj.send({ g: b.dataset.p }); hj.vibrer([20, 30, 60]); } lukk(); };
  };

  function tegnDyret(x, dt) { // dyret med møkk, floker og glans, ferdig på sin egen flate
    const mal_ = fint(x); if (pen ? mal_ < .5 : mal_ > .6) { pen = 1 - pen; plasser(true); if (pen) { stjerner(.5, .5, 16, .42); klemV += 3; hj.vibrer([30, 40, 30]); brol('Så fin!'); } }
    if (penU !== pen) { penU = penU < pen ? min(1, penU + dt * 3.2) : max(0, penU - dt * 3.2); skitten = true; } if (B[0].ny || B[1].ny) { B[0].ny = B[1].ny = false; skitten = true; }
    if (!skitten) return; skitten = false; p.globalCompositeOperation = 'source-over'; p.globalAlpha = 1; p.clearRect(0, 0, STR, STR); const im = i => B[i].klar ? B[i].lag || B[i].im : null, a = im(0), b = im(1); if (!a && !b) { skitten = true; return; }
    if (penU < 1 || !b) p.drawImage(a || b, 0, 0, STR, STR); if (penU > 0 && b) { p.globalAlpha = a ? penU : 1; if (penU < 1) { p.globalAlpha = 1 - penU; p.globalCompositeOperation = 'source-over'; p.clearRect(0, 0, STR, STR); if (a) p.drawImage(a, 0, 0, STR, STR); p.globalAlpha = penU; } p.drawImage(b, 0, 0, STR, STR); p.globalAlpha = 1; }
    p.globalCompositeOperation = 'source-atop'; const matt = klem(1 - x[0] / 100) * .30 + klem(1 - x[1] / 100) * .16; p.fillStyle = `rgba(70,48,30,${matt.toFixed(3)})`; p.fillRect(0, 0, STR, STR);
    for (const o of flok) if (o.v > .02) { const r = o.r * STR * (.55 + .45 * o.v); p.globalAlpha = min(1, .25 + o.v * .75); p.save(); p.translate(o.x * STR, o.y * STR); p.rotate(o.a); p.drawImage(S.floke[o.n], -r, -r, r * 2, r * 2); p.restore(); }
    for (const o of skitt) if (o.v > .02) { const r = o.r * STR * (.45 + .55 * o.v); p.globalAlpha = min(1, .2 + o.v * .95); p.save(); p.translate(o.x * STR, o.y * STR); p.rotate(o.a); p.drawImage(S.klatt[o.n], -r, -r, r * 2, r * 2); p.restore(); }
    const gl = klem((x[1] - 45) / 55) * klem((x[0] - 40) / 50); if (gl > 0) { p.globalAlpha = .34 * gl; const g = p.createLinearGradient(STR * .1, 0, STR * .85, STR * .95); g.addColorStop(.18, '#ffffff00'); g.addColorStop(.32, '#fffbe8'); g.addColorStop(.42, '#ffffff00'); g.addColorStop(.56, '#ffffff00'); g.addColorStop(.64, '#fff6d0'); g.addColorStop(.74, '#ffffff00'); p.fillStyle = g; p.globalCompositeOperation = 'source-atop'; p.fillRect(0, 0, STR, STR); }
    p.globalAlpha = 1; p.globalCompositeOperation = 'source-over';
  }
  function steg(n) {
    raf = requestAnimationFrame(steg); const dt = min(.05, (n - sist) / 1000), t = n / 1000; sist = n; if (!masse && (B[0].klar || B[1].klar)) { plasser(); avstem(skitt, 1 - anslag(VASK) / 100, 1); avstem(flok, 1 - anslag(BORST) / 100, 1); }
    // Kos: bare rolige strøk teller fullt
    if (finger !== null && n - sistFlytt > 140) fart *= Math.exp(-dt * 9);
    if (finger !== null && verktoy === KOS && inni(fx, fy)) { const bra = fart > .12 && fart < 2.6, v = bra ? 11 : fart >= 2.6 ? 3 : 1.5; if (anslag(KOS) < 100) { s[KOS] = Math.round((s[KOS] + v * dt) * 100) / 100; hj.jevnt({ s }); } if (random() < dt * (bra ? 10 : 2)) nyBit({ k: 'hjerte', x: fx + (random() - .5) * .16, y: fy - .04, r: .03 + random() * .05, l: 1.3, vy: -.22 - random() * .18, vx: (random() - .5) * .16, a: (random() - .5) * .7 }); if (fart >= 3.4 && n > tipsTil - 900) si('Roligere! Dette er kos, ikke bryting.'); if (bra && n - sistVib > 260) { sistVib = n; hj.vibrer(7); } }
    const x = naa(), mett = x[2]; tegnDyret(x, dt);
    // Fjærer som gjør at dyret gir etter for fingeren
    vriV += (-90 * vri - 9 * vriV) * dt; vri = klem(vri + vriV * dt, -.16, .16); klemV += (-190 * klemt - 13 * klemV) * dt; klemt = klem(klemt + klemV * dt, -.22, .22); tygg = max(0, tygg - dt * 1.7);
    c.setTransform(pr, 0, 0, pr, 0, 0); c.clearRect(0, 0, W, H); const glad = klem((x[3] - 60) / 40), hopp = glad * abs(sin(t * 4.2)) * .018, tyk = 1 + klem((mett - 100) / 60) * .30, pust = .008 * sin(t * 2.4), ty = tygg ? sin(t * 26) * .022 * tygg : 0;
    c.fillStyle = 'rgba(20,8,40,.30)'; c.beginPath(); c.ellipse(W / 2, oy + Z * .955, Z * .33 * tyk, Z * .035, 0, 0, TAU); c.fill();
    c.save(); c.translate(W / 2, oy + Z * .96 - hopp * Z); c.rotate(vri * .5); c.scale(tyk * (1 + klemt * .6 - pust * .5), 1 - klemt * .7 + pust + ty); c.drawImage(P, -Z / 2, -Z * .96, Z, Z); c.restore();
    const xy = (a, b) => [ox + a * Z, oy + b * Z], bl = (l, a, b, r, v, al) => { const [X, Y] = xy(a, b); c.save(); c.globalAlpha = al; c.translate(X, Y); c.rotate(v); c.drawImage(l, -r * Z, -r * Z, r * 2 * Z, r * 2 * Z); c.restore(); };
    if (x[0] < 42) { const nf = x[0] < 20 ? 3 : 2; for (let i = 0; i < nf; i++) { const f = t * (2.2 + i * .6) + i * 2; bl(S.flue, .5 + cos(f) * (.30 + .05 * i), .26 + sin(f * 1.7) * .16, .032, sin(f * 3) * .5, 1); } }
    if (x[0] < 30) { c.strokeStyle = 'rgba(178,214,92,.62)'; c.lineWidth = Z * .016; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const u = (t * .4 + i / 3) % 1; c.globalAlpha = sin(u * PI) * .9; c.beginPath(); for (let j = 0; j <= 10; j++) { const [X, Y] = xy(.28 + i * .2 + sin(j * .9 + t * 3) * .016, .22 - u * .14 - j * .012); j ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); } c.globalAlpha = 1; }
    if (min(x[0], x[1]) > 88 && random() < dt * 5) stjerner(.5, .5, 1, .34);
    for (let i = biter.length - 1; i >= 0; i--) {
      const o = biter[i]; o.t += dt; if (o.t < 0) continue; const u = o.t / o.l; if (u >= 1) { biter.splice(i, 1); continue; } o.vy += o.g * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += o.va * dt;
      if (o.k === 'boble') bl(S.boble, o.x, o.y, o.r * (min(1, u * 6) + (u > .9 ? (u - .9) * 6 : 0)), 0, u > .9 ? (1 - u) * 10 : .96); else if (o.k === 'stjerne') bl(S.stjerne, o.x, o.y, o.r * sin(u * PI), o.a, 1); else if (o.k === 'hjerte') bl(bilde('hjerte'), o.x + sin(o.t * 5) * .012, o.y, o.r * min(1, u * 6), o.a, 1 - u * u);
      else if (o.k === 'kjeks') { const e = u * u * (3 - 2 * u), X = o.x0 + (o.mx - o.x0) * e, Y = o.y0 + (o.my - o.y0) * e - sin(u * PI) * .16, [a, b] = xy(X, Y), r = o.r * Z * (1 - u * .35); c.save(); c.translate(a, b); c.rotate(o.a); c.fillStyle = '#c98a4b'; c.beginPath(); for (const [i2, j2] of [[-1, -.5], [1, -.5], [-1, .5], [1, .5]]) c.arc(i2 * r * .7, j2 * r * .7, r * .45, 0, TAU); c.rect(-r * .7, -r * .32, r * 1.4, r * .64); c.fill(); c.fillStyle = '#e8b57c'; c.fillRect(-r * .6, -r * .16, r * 1.2, r * .14); c.restore(); }
      else if (o.k === 'strok') { const [a, b] = xy(o.x, o.y), [d, e] = xy(o.x1, o.y1), k = 1 + 1.6 / max(.4, Math.hypot(d - a, e - b) / 20); c.globalAlpha = (1 - u) * .6; c.strokeStyle = '#fff7dc'; c.lineWidth = o.r * Z * .3; c.lineCap = 'round'; c.beginPath(); c.moveTo(a - (d - a) * k, b - (e - b) * k); c.lineTo(d + (d - a) * k, e + (e - b) * k); c.stroke(); c.globalAlpha = 1; }
      else if (o.k === 'splatt') { const k = min(1, u * 14); bl(S.klatt[o.n], o.x, o.y + u * u * .10, o.r * (.4 + .6 * k), o.a, u > .6 ? (1 - u) / .4 : 1); }
    }
    if (finger !== null && verktoy !== MAT) { const [X, Y] = xy(fx, fy), r = Z * .115; c.save(); c.translate(X, Y - r * .5); c.rotate(klem(vriV * .35, -.5, .5) + (verktoy === BORST ? .2 : 0)); if (verktoy === KOS) c.globalAlpha = .92; c.drawImage(bilde(IK[verktoy]), -r, -r, r * 2, r * 2); c.restore(); }
    // Knappene viser hvor langt man er kommet
    knapper.forEach((b, i) => { const v = i === MAT ? min(100, x[2]) : x[i], f = b.querySelector('.mal i'); f.style.width = v + '%'; b.classList.toggle('klar', v >= 95 && x[2] <= 160 && !(i === MAT && x[2] > 108)); b.classList.toggle('mye', i === MAT && x[2] > 108);
      if (v >= 96 && !ferdig[i]) { ferdig[i] = 1; if (gnidd) { if (!(i === MAT && x[2] > 108)) brol(FERDIG[i]); stjerner(.5, .5, 14, .4); klemV += 2.4; hj.vibrer([30, 40, 70]); const l = [0, 1, 2, 3].filter(j => (j === MAT ? x[2] < 88 : x[j] < 95)); if (l.length) knapper[l[0]].classList.add('neste'); } } else if (v < 80) ferdig[i] = 0; });
    if (!alt && ferdig.every(Boolean) && x[2] <= 108) { alt = true; setTimeout(() => { brol('SUPERSEXY!'); si('Perfekt stelt! Nå er dyret klart for catwalken.', 4000); hj.regn(44); hj.vibrer([60, 40, 60, 40, 200]); }, 700); } if (alt && min(x[0], x[1], x[3]) < 85) alt = false;
    if (n > tipsTil && tips.textContent) tips.textContent = '';
  }
  raf = requestAnimationFrame(steg);
  return {
    ramme(n) {
      const f = m; m = n; if (n.s.some((v, i) => v > s[i] + .01)) s = n.s.map((v, i) => max(v, s[i])); // vi koblet til på nytt: fortsett der serveren er
      const x = naa(); avstem(skitt, 1 - x[0] / 100); avstem(flok, 1 - x[1] / 100); gjk.querySelector('b').textContent = n.gj; gjk.classList.toggle('tom', !n.gj || !!n.stengt); if (n.stengt && !f.stengt) { lukk(); si('Skynd deg! Snart åpner catwalken.', 3500); hj.vibrer([40, 60, 40]); }
    },
    fikk(h) {
      const navnet = p2 => hj.spiller(p2)?.navn || 'Noen';
      if (h.gjorme) { lukk(); for (let i = 0; i < 9; i++) nyBit({ k: 'splatt', n: i % 4, x: .5 + (random() - .5) * (i ? .8 : .1), y: .5 + (random() - .5) * (i ? .8 : .1), r: i ? .08 + random() * .12 : .36, a: random() * TAU, l: 1.5 + random() * .5 }); klemV += 5; vriV += 3; brol('Splæsj!'); si(`${navnet(h.gjorme)} kastet gjørme på ${navn}! Vask i vei.`, 3200); hj.vibrer([120, 50, 160]); flate.classList.remove('rist'); void flate.offsetWidth; flate.classList.add('rist'); }
      if (h.traff) { si(`Blinkskudd! ${kjeledyrnavn(hj.S.spor?.lek?.dyr?.[h.traff])} er møkkete igjen.`, 2600); hj.vibrer([20, 30, 20]); } if (h.nok) si('Den er skitten nok. Velg et annet dyr.', 2400);
    },
    slutt() { cancelAnimationFrame(raf); obs.disconnect(); },
  };
}

function pynte(rot, hj, m0) {
  rot.innerHTML = `<h2>Velg pynt!</h2><p class="hjelp">Dommerne liker best det <b>ingen andre</b> har.</p><div class="pynt">${PYNT.map(([id, n], i) => `<button data-i="${i}">${PYNTBILDE[id]}<b>${n}</b><small></small></button>`).join('')}</div><button class="rd-knapp">${DRAKTBILDE}<span><b>Ribbedrakten</b>Koster ${DRAKT}. Så avgjør Skjebnehjulet!</span><em>Forbudt!</em></button>`;
  const kn = [...rot.querySelectorAll('.pynt button')]; let trykt = -1, sporsmal = null, hjul = null; kn.forEach((b, i) => b.onpointerdown = e => { e.preventDefault(); trykt = i; hj.send({ py: i }); hj.vibrer(25); vis({ v: i, n: [] }); });
  const vis = m => kn.forEach((b, i) => { b.classList.toggle('valgt', i === m.v); if (m.n.length) { const n = m.n[i]; b.querySelector('small').textContent = i === m.v ? (n ? `${n} til har den` : 'Bare din!') : n ? `${n} har tatt den` : 'Ledig'; b.classList.toggle('alene', i === m.v && !n); } });
  const paa = snurret => { sporsmal?.remove(); sporsmal = null; hjul ||= skjebnehjul(rot, hj, snurret); };
  rot.querySelector('.rd-knapp').onpointerdown = e => { // den forbudte drakta: ett trykk til, så er det ingen vei tilbake
    e.preventDefault(); if (sporsmal || hjul) return; hj.vibrer([50, 40, 50]); sporsmal = document.createElement('div'); sporsmal.className = 'rd-advarsel';
    sporsmal.innerHTML = `<h2>${hj.esc(kjeledyrnavn(m0.d))} lukter middag!</h2><div class="rd-bord"><i class="rd-damp"></i><i class="rd-damp"></i><i class="rd-damp"></i>${portrett(m0.d[0], m0.x)}${FAT}</div><p><b>Er du sikker?</b>Drakten kan ikke tas av igjen.</p><div class="rd-valg"><button data-ja="1">Ta den på!</button><button>Angre</button></div>`; rot.append(sporsmal); hentPortrett(sporsmal);
    sporsmal.onpointerdown = e => { const b = e.target.closest('button'); e.preventDefault(); if (!b) return; if (b.dataset.ja) { hj.send({ py: RIBBE }); hj.vibrer([60, 40, 60, 40, 160]); paa(false); } else { hj.vibrer(15); sporsmal.remove(); sporsmal = null; } };
  };
  return { ramme(m) { if (m.v === RIBBE) return paa(!!m.snurr); if (m.v === trykt) trykt = -1; vis(trykt >= 0 ? { ...m, v: trykt } : m); }, slutt() { hjul?.slutt(); } };
}

// Skjebnehjulet: sveip eller trykk. Serveren trekker svaret i det samme, men det kommer først på catwalken, så her snurrer det bare videre
function skjebnehjul(rot, hj, snurret) {
  const e = document.createElement('div'), FELTV = TAU / 8; e.className = 'rd-skjebne'; e.innerHTML = `<h2>Skjebnehjulet</h2><div class="rd-hjul"><i class="rd-skive"></i><i class="rd-pil"></i></div><p class="rd-svar"></p><p class="hjelp">Jackpot gir <b>${PLUSS[0]}</b>. Slikket ren gir <b>${PLUSS[2]}</b>.<br>Blir dyret middag, får du ingenting!</p>`; rot.append(e);
  const flate = e.querySelector('.rd-hjul'), skive = e.querySelector('.rd-skive'), pil = e.querySelector('.rd-pil'), svar = e.querySelector('.rd-svar'), vinkel = q => { const r = flate.getBoundingClientRect(); return Math.atan2(q.clientY - r.top - r.height / 2, q.clientX - r.left - r.width / 2); }; skive.append(hjulbilde(760));
  let a = random() * TAU, w = snurret ? 9 : 0, finger = null, v0 = 0, tid = 0, sist = performance.now(), raf = 0, tagg = 0, slag = 0, sistVib = 0;
  const si = () => { svar.textContent = snurret ? 'Svaret kommer på catwalken!' : 'Sveip eller trykk for å snurre!'; e.classList.toggle('snurrer', snurret); }; si();
  flate.onpointerdown = q => { q.preventDefault(); if (finger !== null) return; finger = q.pointerId; try { flate.setPointerCapture(finger); } catch {} v0 = vinkel(q); w = 0; tid = performance.now(); };
  flate.onpointermove = q => { if (q.pointerId !== finger) return; const v = vinkel(q), d = Math.atan2(sin(v - v0), cos(v - v0)), n = performance.now(); v0 = v; a += d; w += (d / max(.008, (n - tid) / 1000) - w) * .45; tid = n; };
  flate.onpointerup = flate.onpointercancel = flate.onlostpointercapture = q => { if (q.pointerId !== finger) return; finger = null; w = (w < -.5 ? -1 : 1) * klem(abs(w) * 1.5, 20, 34); hj.vibrer([25, 30, 70]); if (!snurret) { snurret = true; hj.send({ hjul: 1 }); si(); } };
  const steg = n => {
    raf = requestAnimationFrame(steg); const dt = min(.05, (n - sist) / 1000); sist = n; if (finger === null) { if (snurret) { const mal = (w < 0 ? -1 : 1) * 7; w += (mal - w) * (1 - Math.exp(-dt * .9)); a += w * dt; } else a += sin(n / 420) * .22 * dt * 6; }
    const t = Math.floor(a / FELTV + .5); if (t !== tagg) { slag = t > tagg ? 1 : -1; tagg = t; if (n - sistVib > 75) { sistVib = n; hj.vibrer(6); } } slag *= Math.exp(-dt * 13); skive.style.transform = `rotate(${a.toFixed(3)}rad)`; pil.style.transform = `rotate(${(-slag * 20).toFixed(1)}deg)`;
  }; raf = requestAnimationFrame(steg);
  return { slutt() { cancelAnimationFrame(raf); } };
}

// Hele dyret slik det ser ut nå: trist eller nydelig. Hodet vises til bildet er hentet, og blir stående hvis det mangler
const portrett = (d, x, spok) => `<i class="portrett${spok ? ' rd-spok' : ''}" data-d="${d}" data-k="${x && fint(x) > .6 ? 1 : 0}">${hode(d)}</i>`, hentPortrett = rot => rot.querySelectorAll('.portrett').forEach(e => { const im = new Image(); im.alt = ''; im.onload = () => { e.replaceChildren(im); if (e.classList.contains('rd-spok')) e.insertAdjacentHTML('afterbegin', `<i class="rd-glorie">${GLORIE}</i>`); }; im.src = `/dyr-${DYR[e.dataset.d].id}-${e.dataset.k}.webp`; });

function vise(rot, hj) {
  let nokkel = ''; const dyr = p => hj.S.spor?.lek?.dyr?.[p], stelt = p => hj.S.spor?.lek?.x?.[p], navn = p => hj.esc(hj.spiller(p)?.navn || ''), spok = p => !!hj.S.spor?.lek?.sp?.includes(p); let sagt = false;
  const skjebne = m => { const n = hj.esc(kjeledyrnavn(m.d)); return `<div class="rd-utfall u${m.ut}"><b>${UTFALL[m.ut]}</b>${[`${PLUSS[0]} poeng til deg!`, `Noen trodde ${n} var mat! Nå går den igjen.`, `Publikum slikket av drakten. ${PLUSS[2]} poeng til deg!`, `Kan ikke dø to ganger! ${PLUSS[3]} poeng til deg.`][m.ut]}</div>`; };
  const mitt = m => m.ut >= 0 ? skjebne(m) : m.dom ? `<p class="min">Dommerne ga deg <b>${m.dom.join(', ')}</b></p>` : m.min > m.g ? `<p class="min">${m.min - m.g === 1 ? 'Du er neste! Gjør deg klar.' : `${m.min - m.g - 1} før deg på catwalken.`}</p>` : '';
  rot.addEventListener('pointerdown', e => { const b = e.target.closest('[data-k],[data-pos]'); if (!b || b.disabled) return; e.preventDefault(); if (b.dataset.pos) { hj.send({ pos: +b.dataset.pos }); hj.vibrer(30); } else { hj.send({ k: b.dataset.k, p: b.dataset.p }); hj.vibrer([15, 25, 45]); } b.classList.remove('na'); void b.offsetWidth; b.classList.add('na'); });
  return {
    ramme(m) {
      const jeg = m.paa.includes(hj.meg), k = [m.g, jeg, m.har.join(), !!m.dom, m.ut, m.kast?.join()].join('|'); if (m.ut >= 0 && !sagt) { sagt = true; if (m.ut === 1) hj.vibrer([260, 90, 60, 60, 60, 60, 400]); else { hj.regn(m.ut ? 30 : 80); hj.vibrer([60, 40, 60, 40, 60, 40, 260]); } } if (k === nokkel) return; nokkel = k; rot.classList.toggle('scene', jeg);
      if (!m.paa.length) rot.innerHTML = `<div class="midt"><div class="stort">${portrett(m.d[0], stelt(hj.meg), m.sp || m.ut === 1)}</div><h2>${m.g < 0 ? 'Showet starter!' : 'Dommerne regner …'}</h2><p>Se på TV-en.</p>${mitt(m)}</div>`;
      else if (jeg) { rot.innerHTML = `<h2>${hj.esc(kjeledyrnavn(m.d))} er på catwalken!</h2>${m.ut >= 0 ? skjebne(m) : `<p class="hjelp">${m.py === RIBBE ? '<b>Skjebnehjulet snurrer! Se på TV-en.</b>' : 'Nå gjelder det. Trykk for å imponere:'}</p>`}<div class="pos"><button data-pos="0">Snurr rundt</button><button data-pos="1">Blunk til dommerne</button><button data-pos="2">Slipp en promp</button></div>${m.dom && !(m.ut >= 0) ? mitt(m) : ''}`; if (!this.varslet) { this.varslet = 1; hj.vibrer([80, 50, 80, 50, 200]); } }
      else rot.innerHTML = `<h2>${m.paa.length > 1 ? 'Hvem fortjener hva?' : 'Hva fortjener den?'}</h2><div class="kast n${m.paa.length}">${m.paa.filter(p => dyr(p) && hj.spiller(p)).map(p => `<div class="rad">${portrett(dyr(p)[0], stelt(p), spok(p))}<span><b${kjeledyrnavn(dyr(p)).length > 13 ? ' class="rd-lang"' : ''}>${hj.esc(kjeledyrnavn(dyr(p)))}</b>${navn(p)}</span>${[['h', 'hjerte', 'Hjerte', 0], ['t', 'tomat', 'Råtten tomat', 1]].map(([a, i, t, j]) => `<button data-k="${a}" data-p="${hj.esc(p)}" ${m.har[j] ? '' : 'disabled'}>${IKON[i]}<b>${t}</b><em>${m.har[j]} igjen</em></button>`).join('')}</div>`).join('')}</div><p class="hjelp">Hjerte til vinneren gir deg 50 poeng.</p>${mitt(m)}`;
      hentPortrett(rot);
    },
    fikk(h) { if (h.fikk == null) return; const e = document.createElement('div'); e.className = 'melding ' + (h.fikk ? 'tomat' : 'hjerte'); e.innerHTML = `${IKON[h.fikk ? 'tomat' : 'hjerte']}<span>${h.fikk ? 'Tomat fra' : 'Hjerte fra'} <b>${navn(h.av)}</b></span>`; rot.append(e); setTimeout(() => e.remove(), 1700); hj.vibrer(h.fikk ? [100, 40, 60] : [20, 40, 20]); nokkel = ''; }, slutt() {},
  };
}

export default {
  start(rot, S, hj) {
    let del = '', app = null; const bytt = (n, f) => { if (del === n) return; app?.slutt?.(); rot.classList.remove('scene'); rot.dataset.del = del = n; rot.innerHTML = ''; app = f(); if (n !== 'adopt') hj.vibrer([60, 40, 60]); };
    return {
      ramme(m) {
        if (m.h) return app?.fikk?.(m.h);
        if (m.f === 'adopt') bytt('adopt', () => { const e = document.createElement('div'); e.className = 'adopt'; rot.append(e); return dyrevelger(e, hj, { felt: '', tittel: 'Adopter et dyr' }); });
        else if (!m.d) return bytt('vent', () => { rot.innerHTML = '<div class="midt"><h2>Vent litt …</h2></div>'; return {}; });
        else if (m.f === 'stell') bytt('stell', () => stelle(rot, hj, m)); else if (m.f === 'pynt') bytt('pynt', () => pynte(rot, hj, m)); else bytt('vis', () => vise(rot, hj));
        app?.ramme?.(m.f === 'adopt' ? m.d : m);
      },
      slutt() { app?.slutt?.(); },
    };
  },
  resultat(S, hj) {
    const F = S.fasit, i = F.rekke.findIndex(r => r[0] === hj.meg), r = F.rekke[i]; if (!r) return {}; const n = hj.esc(kjeledyrnavn(F.dyr[hj.meg])), gj = F.gjettet.includes(hj.meg) ? ' Hjertet ditt gikk til vinneren!' : '';
    if (r[6] >= 0) { // regnestykket for den som turte: dommerne, eventuelt seier og hjerte, hjulet og prisen for drakten
      const dom = Math.max(0, r[1]), v = i === 0 && r[6] !== 1 ? VINNER : 0, h = F.gjettet.includes(hj.meg) ? HJERTE : 0, alt = dom + v + h + PLUSS[r[6]] - DRAKT, ledd = [r[6] !== 1 && `${dom} fra dommerne`, v && `${v} for seieren`, h && `${h} for hjertet`, PLUSS[r[6]] && `${PLUSS[r[6]]} fra hjulet`].filter(Boolean);
      return { tittel: [`Jackpot for ${n}!`, `${n} ble middag!`, `${n} ble slikket ren!`, 'Kan ikke dø to ganger!'][r[6]], under: `${ledd.length ? `Du fikk ${ledd.join(', ').replace(/, ([^,]+)$/, ' og $1')}. ` : ''}Ribbedrakten kostet ${DRAKT}.${alt > MAKS ? ` Mer enn ${MAKS} får ingen!` : ''}${r[6] === 1 ? ' Nå spøker den resten av kvelden.' : ''}` };
    }
    return { tittel: i === 0 ? 'Kveldens fineste dyr!' : r[2] >= 89 ? 'Supersexy!' : i < 3 ? 'På pallen!' : r[2] < 37 ? 'Æsj, den lukter!' : 'Godt stelt!', under: `Dommerne ga ${n} ${r[3].join(', ').replace(/, (\d+)$/, ' og $1')}.${gj}` };
  },
};
