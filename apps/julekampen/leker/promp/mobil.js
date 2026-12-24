// Mobilen: først fôrer du dyret ditt til magen er stappfull, så styrer du prompen med fingeren. Alt man reagerer på, skjer her på skjermen med en gang.
import { DYR, hode, kjeledyrnavn } from '../felles/dyr/dyr.js';
import { dyrevelger } from '../felles/dyr/velg.js';
import { tegnDyr } from '../felles/dyr/tegn2d.js';
import { matSvg, matBilde, SKY, FALLSKJERM, bilde, klart } from './mat.js';
import { lagPromp } from './tute.js';
import { MAT, FULL, KLAR, GULLVERDI, OVER, HALV, DUETT, klem, bit, fare, prosent, stripa, inni, hoydetekst, trinn, himmel, MIL } from './regler.js';
const { sin, cos, abs, min, max, exp, PI, random } = Math, TAU = PI * 2, mot = (a, b, dt, f) => a + (b - a) * (1 - exp(-dt * f)), lag = (b, h) => Object.assign(document.createElement('canvas'), { width: b, height: h });
const KROPP = { hund: [.40, .71], katt: [.42, .72], rev: [.47, .72], pinnsvin: [.44, .64], skunk: [.46, .71], elg: [.42, .66], gris: [.40, .69], kanin: [.36, .72] }; // midten av magen på bildet
const MUNN = { hund: [.70, .38], katt: [.68, .47], rev: [.78, .46], pinnsvin: [.82, .48], skunk: [.77, .48], elg: [.66, .51], gris: [.71, .42], kanin: [.68, .48] };

function dyrebilde(d) {
  const q = { im: new Image(), klar: false }, reserve = () => { const l = lag(640, 640), c = l.getContext('2d'); let n = 0; const mal = () => { c.clearRect(0, 0, 640, 640); tegnDyr(c, d, 310, 592, 458, {}); q.im = l; q.klar = true; if (n++ < 8) setTimeout(mal, 250); }; mal(); };
  q.im.onload = () => { q.klar = true; }; q.im.onerror = reserve; q.im.src = `/dyr-${DYR[d].id}-1.webp`; return q;
}
// Bildet av dyret tegnes i striper, og stripene over magen strekkes, så dyret eser ut på ordentlig. x: midt på magen, y: bakken, Z: størrelsen, fett: 0 slank til 1,4 ball
function tegnMage(c, q, id, x, y, Z, fett, klem_ = 0) {
  if (!q.klar) return [x, y - Z * .5, Z]; const [kx, ky] = KROPP[id], N = Z > 170 ? 150 : 66, bw = q.im.width, bh = q.im.height, P = []; let sum = 0;
  for (let i = 0; i < N; i++) { const b = exp(-((((i + .5) / N - ky) / .165) ** 2)), h = Z / N * (1 + fett * .30 * b) * (1 - klem_ * .13); P.push([h, Z * (1 + fett * .92 * b) * (1 + klem_ * .11)]); sum += h; }
  let yy = y - sum + Z * .055; const topp = yy; for (let i = 0; i < N; i++) { const [h, w] = P[i]; c.drawImage(q.im, 0, i * bh / N, bw, bh / N, x - kx * w, yy, w, h + .9); yy += h; }
  const [mx, my] = MUNN[id], im = my * N | 0; let ym = topp; for (let i = 0; i < im; i++) ym += P[i][0]; return [x + (mx - kx) * P[im][1], ym, sum]; // hvor munnen er
}
const lerretet = (flate, tegn) => { // et lerret som følger størrelsen på flata og tegnes hvert bilde
  const l = flate.querySelector('canvas'), c = l.getContext('2d'); let W = 1, H = 1, pr = 1, raf = 0, sist = performance.now(); const mal = () => { W = flate.clientWidth; H = flate.clientHeight; pr = min(2, devicePixelRatio || 1); l.width = max(1, W * pr); l.height = max(1, H * pr); }, obs = new ResizeObserver(mal); obs.observe(flate); mal();
  const steg = n => { if (!flate.isConnected) return obs.disconnect(); raf = requestAnimationFrame(steg); const dt = min(.05, (n - sist) / 1000); sist = n; if (W < 2 || dt <= 0) return; c.setTransform(pr, 0, 0, pr, 0, 0); c.clearRect(0, 0, W, H); tegn(c, W, H, dt, n); }; raf = requestAnimationFrame(steg); return () => { cancelAnimationFrame(raf); obs.disconnect(); };
};
const sirkel = (c, x, y, r) => { c.beginPath(); c.arc(x, y, max(0, r), 0, TAU); c.fill(); };
const roper = el => (t, kl = '') => { el.textContent = t; el.className = 'promprop'; void el.offsetWidth; el.className = 'promprop na ' + kl; };

// --- Fôringen ---
function foring(rot, hj, m0) {
  const d = m0.d?.[0] ?? 0, D = DYR[d], navn = kjeledyrnavn(m0.d) || D.navn, B = dyrebilde(d);
  rot.innerHTML = `<div class="stall" style="--f:${D.farge};--l:${D.lys}"><canvas></canvas><h2>Fôr ${hj.esc(navn)}!</h2><div class="glass"><i></i><u>100</u><b></b></div><b class="promprop"></b><p class="tips"></p><div class="soel"></div></div><div class="hylle">${MAT.map((x, i) => `<button type="button" data-i="${i}">${matSvg(x.id)}<b></b><span>${x.navn}</span></button>`).join('')}</div>`;
  const q = s => rot.querySelector(s), stall = q('.stall'), knapper = [...rot.querySelectorAll('.hylle button')], si = roper(q('.promprop')), tips = q('.tips'), glass = q('.glass'), soel = q('.soel');
  let m = m0, nr = m0.nr, ko = [], sist = 0, gVis = m0.g, tygg = 0, rist = 0, gullTatt = '', sett = '', spist = 0; const flyr = [], smuler = [], bobler = Array.from({ length: 9 }, (_, i) => ({ f: i * 1.7, v: .5 + random() * .7 }));
  const naa = () => { let g = m.g, v = m.v, over = m.over; for (const k of ko) { const [a, b, o] = bit(g, v, k.i, k.gull); g = a; v = b; if (o) over++; } return { g, v, over }; };
  function vis() {
    const { g, v, over } = naa(), full = g >= FULL, gull = m.gu >= 0 && gullTatt !== m.gu + '|' + (m.ft > 8000) ? m.gu : -1, n = [full, over, gull, ...v].join(); if (n === sett) return; sett = n;
    knapper.forEach((b, i) => { const x = i === gull ? GULLVERDI : full ? OVER : v[i], best = !full && gull < 0 && x === max(...v); b.children[1].textContent = '+' + x; b.className = `${i === gull ? 'gull' : ''} ${best ? 'best' : ''} ${!full && x < 3 && i !== gull ? 'lei' : ''}`; });
    stall.classList.toggle('full', full); tips.innerHTML = full ? `Sprengfull! Neste bit kan smelle: <b>${Math.round(fare(over) * 100)} % fare</b>` : gull >= 0 ? `<b>Gullmat! Ta den fort!</b>` : 'Trykk på maten med <b>høyest tall</b>';
  }
  for (const b of knapper) b.onpointerdown = e => {
    e.preventDefault(); const t = performance.now(); if (t - sist < 235) return; sist = t; const i = +b.dataset.i, gull = m.gu === i && gullTatt !== i + '|' + (m.ft > 8000); if (gull) gullTatt = i + '|' + (m.ft > 8000);
    ko.push({ nr: ++nr, i, gull }); hj.send({ m: i, nr }); hj.vibrer(gull ? [20, 30, 60] : 14); vis(); const r = b.getBoundingClientRect(), s = stall.getBoundingClientRect(); flyr.push({ i, x: r.left + r.width / 2 - s.left, y: r.top - s.top + 6, u: 0, gull }); b.animate?.([{ transform: 'scale(.88)' }, { transform: 'scale(1)' }], 160);
  };
  const stopp = lerretet(stall, (c, W, H, dt, n) => {
    const { g } = naa(); gVis = mot(gVis, g, dt, 9); tygg = max(0, tygg - dt * 4.5); rist = max(0, rist - dt * 1.4); const p = gVis / FULL, fett = min(1.55, p * 1.02), Z = min(H * .84, W * .80) * (1 - .15 * klem(p)), over = max(0, p - 1), x = W * .45 + (over + rist) * sin(n / 17) * 5, y = H - 34;
    // Stanken stiger opp bak dyret jo fullere det er
    c.lineCap = 'round'; for (let i = 0; i < 5; i++) { const a = klem(p * 2.2 - i * .3) * .5; if (a <= 0) continue; c.strokeStyle = `rgba(158,216,74,${a})`; c.lineWidth = 6; c.beginPath(); const x0 = W * (.10 + i * .165), s = (n / 26 + i * 60) % 60; for (let j = 0; j <= 7; j++) { const yy = H * .72 - j * 15 - s * .5; c[j ? 'lineTo' : 'moveTo'](x0 + sin(j * .9 + i + n / 400) * 8, yy); } c.stroke(); }
    c.fillStyle = 'rgba(10,5,30,.35)'; c.beginPath(); c.ellipse(x, y + 5, Z * (.30 + fett * .16), 11, 0, 0, TAU); c.fill();
    const [mx, my] = tegnMage(c, B, D.id, x, y, Z, fett, tygg * .9 + sin(n / 260) * .05), [, ky] = KROPP[D.id], by = y - Z * (1 - ky) * (1 + fett * .16) + Z * .055;
    if (p > .15) { c.save(); c.globalAlpha = min(.6, p * .55); c.strokeStyle = '#f4ffd0'; c.fillStyle = '#c9f07a55'; c.lineWidth = 2.2; for (const [i, b] of bobler.entries()) { if (i > p * 8) break; const a = b.f + n / 900 * b.v, r = Z * .17 * (1 + fett * .55); c.beginPath(); c.arc(x + cos(a) * r * (.3 + i % 3 * .3), by + sin(a * 1.3) * r * .55, 4 + i % 4 * 2.6, 0, TAU); c.fill(); c.stroke(); } c.restore(); } // det bobler i magen
    if (over > 0) { c.fillStyle = `rgba(255,60,40,${.10 + .10 * sin(n / 90)})`; c.fillRect(0, 0, W, H); }
    for (let i = flyr.length - 1; i >= 0; i--) { const f = flyr[i]; f.u += dt / .25; const u = min(1, f.u), xx = f.x + (mx - f.x) * u, yy = f.y + (my - f.y) * u - sin(u * PI) * H * .16, s = 62 - 30 * u, b = matBilde(MAT[f.i].id); if (klart(b)) { c.save(); c.translate(xx, yy); c.rotate(u * 5); c.drawImage(b, -s / 2, -s / 2, s, s); c.restore(); } if (u >= 1) { flyr.splice(i, 1); tygg = 1; spist++; for (let j = 0; j < 7; j++) smuler.push({ x: mx, y: my, vx: (random() - .5) * 190, vy: -60 - random() * 130, l: .6, f: f.gull ? '#ffd24a' : MAT[f.i].farge }); if (f.gull) { si('Gull!', 'gull'); hj.regn(14); } else if (spist % 7 === 0) { si(['Raaap!', 'Hikk!', 'Rap!'][spist / 7 % 3], 'rap'); hj.vibrer([30, 30, 50]); } else if (spist % 3 === 1) si(['Nam!', 'Mmm!', 'Gomle!'][(spist / 3 | 0) % 3]); } }
    for (let i = smuler.length - 1; i >= 0; i--) { const s = smuler[i]; s.l -= dt; s.vy += 520 * dt; s.x += s.vx * dt; s.y += s.vy * dt; if (s.l <= 0) { smuler.splice(i, 1); continue; } c.globalAlpha = min(1, s.l * 3); c.fillStyle = s.f; sirkel(c, s.x, s.y, 4); } c.globalAlpha = 1;
    glass.style.setProperty('--h', min(100, p / 1.6 * 100) + '%'); const t = Math.round(p * 100) + ' %'; if (glass.lastChild.textContent !== t) glass.lastChild.textContent = t;
  });
  matBilde('egg'); vis();
  return { ramme(x) { m = x; nr = max(nr, x.nr); ko = ko.filter(k => k.nr > x.nr); vis(); }, hend(h) { if (h.smell) { rist = 1; ko = []; si('SMELL!', 'smell'); soel.className = 'soel'; void soel.offsetWidth; soel.className = 'soel na'; hj.vibrer([220, 50, 120, 50, 220]); } }, slutt: stopp };
}

// --- Prompen: hold dyret i den grønne stripa, rolig og jevnt ---
let ljod = null; // lydmotoren på mobilen lages første gang fingeren treffer flata, og gjenbrukes
function flyging(rot, hj, m0) {
  const d = m0.d?.[0] ?? 0, D = DYR[d], navn = kjeledyrnavn(m0.d) || D.navn, B = dyrebilde(d), eier = bilde(`/portrett-${hj.jeg.fig}.webp`), skjerm = bilde('skjerm', FALLSKJERM), PF = MAT[m0.pf || 0].promp;
  rot.innerHTML = `<div class="tavle"><div><b class="hoyde">0 m</b><small class="neste"></small></div><span class="prompplass"></span></div><div class="gass"><i></i><em>Gass igjen</em></div><div class="flate"><canvas></canvas><b class="promprop"></b><p class="tips"></p><div class="taake"><b></b></div></div><button type="button" class="stink">${SKY}<span></span></button><div class="liste" hidden></div>`;
  const q = s => rot.querySelector(s), flate = q('.flate'), hoyde = q('.hoyde'), neste = q('.neste'), plass = q('.prompplass'), gass = q('.gass'), si = roper(q('.promprop')), tips = q('.tips'), taake = q('.taake'), stink = q('.stink'), liste = q('.liste');
  let m = m0, o = m0.o || 0, rort = m0.o > 0, finger = null, fo = 0, av = 0, sVis = m0.s, gVis = m0.g, off = m0.ft - performance.now(), sendt = -1, sistVib = 0, tr = trinn(m0.s), iStripa = 0, jevn = 1, skv = 0, duett = 0, tute = null, tomTid = 0, vipp = 0, wob = 0, tipsN = ''; const spor = [], drypp = [], stjerner = Array.from({ length: 26 }, () => [random(), random(), .6 + random() * 1.7]);
  const oFra = e => { const r = flate.getBoundingClientRect(); return klem(1 - (e.clientY - r.top - r.height * .12) / (r.height * .76)); }, tuten = () => { try { ljod ||= new AudioContext(); if (ljod.state !== 'running') ljod.resume(); tute ||= lagPromp(ljod, ljod.destination, 62 + D.id.length * 5); } catch {} };
  flate.onpointerdown = e => { e.preventDefault(); if (finger !== null || m.tom) return; finger = e.pointerId; try { flate.setPointerCapture(finger); } catch {} fo = oFra(e); av = o - fo; rort = true; tuten(); }; // dyret glir bort til fingeren, så ingen skvetter av å ta tak
  flate.onpointermove = e => { if (e.pointerId === finger) fo = oFra(e); };
  flate.onpointerup = flate.onpointercancel = flate.onlostpointercapture = e => { if (e.pointerId === finger) { finger = null; if (ljod?.state === 'suspended') ljod.resume(); } };
  const lukk = () => { liste.hidden = true; stink.classList.remove('apen'); };
  stink.onpointerdown = e => { e.preventDefault(); if (!liste.hidden) return lukk(); if (!m.sk || !m.riv?.length) return si(m.sk ? 'Ingen å prompe på' : 'Tomt for skyer'); hj.vibrer(20); stink.classList.add('apen'); const dyr = hj.S.spor?.lek?.dyr || {};
    liste.innerHTML = m.riv.map(([p, s, im]) => { const x = hj.spiller(p); return `<button type="button" data-p="${hj.esc(p)}"${im ? ' disabled' : ''}>${hode(dyr[p]?.[0] ?? 0)}<span><b>${hj.esc(x?.navn || 'Noen')}</b><small>${im ? 'holder seg for nesa' : `${s / 1000 >= m.s ? 'over' : 'under'} deg`}</small></span></button>`; }).join(''); liste.hidden = false; };
  liste.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; hj.send({ p: b.dataset.p }); hj.vibrer([15, 30, 80]); lukk(); };

  const stopp = lerretet(flate, (c, W, H, dt, n) => {
    const ft = n + off - (m.f === 'klar' ? KLAR : 0), i = m.f === 'promp', yF = v => H * (.88 - .76 * v), xN = W * .56, pms = W * .56 / 3300; // pms: bildepunkter per millisekund
    if (finger !== null && !m.tom) { av *= exp(-dt * 4.5); o = klem(fo + av); } if (m.tom) o = mot(o, .5, dt, 1.2); const naa = Math.round(o * 1000) / 1000; if (rort && !m.tom && naa !== sendt) { sendt = naa; hj.jevnt({ o: naa }); }
    const b = stripa(m.fro, ft), gml = spor.find(s => s.t > n - 400) || { o }, fart = abs(o - gml.o) / .4, mal = 1 - klem((fart - .34) / .7); jevn = mot(jevn, mal, dt, mal < jevn ? 8 : 1.6); const inn = inni(o, b), bra = inn >= .7 && jevn > .55 && rort; iStripa = mot(iStripa, bra ? 1 : 0, dt, 10); duett = mot(duett, m.st >= DUETT ? 1 : 0, dt, 6); skv = max(0, skv - dt * 2); wob = max(0, wob - dt * .7);
    if (i) sVis = mot(sVis, m.s, dt, 7); gVis = mot(gVis, m.g, dt, 7); vipp = mot(vipp, klem((gml.o - o) * 1.6, -.5, .5), dt, 9);
    const [h1, h2] = himmel(sVis), g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, h1); g.addColorStop(1, h2); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (const s of stjerner) { s[0] -= dt * (i ? .06 + .10 * o : .015) * s[2]; if (s[0] < -.02) { s[0] = 1.02; s[1] = random(); } c.fillStyle = `rgba(255,255,255,${.3 + .5 * klem(sVis * 1.4)})`; sirkel(c, s[0] * W, s[1] * H, s[2]); }
    // Den grønne stripa: det som var, og litt av det som kommer
    const kant = (hv, inn_) => { c.beginPath(); for (let x = -10; x <= W + 12; x += 12) c.lineTo(x, yF(stripa(m.fro, ft + (x - xN) / pms) + hv)); for (let x = W + 12; x >= -10; x -= 12) c.lineTo(x, yF(stripa(m.fro, ft + (x - xN) / pms) - hv)); c.closePath(); if (inn_) c.fill(); else c.stroke(); };
    c.fillStyle = `rgba(88,238,146,${.26 + .16 * iStripa})`; kant(HALV, 1); c.fillStyle = `rgba(150,255,190,${.20 + .16 * iStripa})`; kant(HALV * .45, 1); c.strokeStyle = `rgba(190,255,214,${.65 + .35 * iStripa})`; c.lineWidth = 3; c.lineJoin = 'round'; kant(HALV);
    // Prompen: en hale av skyer bak dyret, rund og lys når den er jevn
    if (!spor.length || n - spor.at(-1).t > 48) { spor.push({ t: n, o, q: bra ? 1 : 0, a: i && !m.tom && o > .03 ? 1 : 0, r: random() }); while (spor[0]?.t < n - 3300) spor.shift(); }
    for (const s of spor) { if (!s.a) continue; const a = (n - s.t) / 3300, x = xN - W * .13 - (n - s.t) * pms, r = (6 + 15 * s.o) * (.8 + a * 1.5) * (s.q ? 1 : .6 + s.r * .8); if (x < -30) continue; c.globalAlpha = (s.q ? .62 : .5) * (1 - a); c.fillStyle = s.q ? PF : '#7f8a3c'; sirkel(c, x, yF(s.o) + 14 + (s.q ? 0 : (s.r - .5) * 22), r); if (s.q) { c.globalAlpha *= .6; c.fillStyle = '#fffbd8'; sirkel(c, x - r * .25, yF(s.o) + 14 - r * .3, r * .42); } } c.globalAlpha = 1;
    if (skv > .02) for (let j = 0; j < 9; j++) { c.fillStyle = '#7a4a1c'; c.globalAlpha = min(1, skv * 2); const u = 1 - skv; sirkel(c, xN - W * .16 - u * (30 + j * 13), yF(o) + 16 + sin(j * 2.4) * 34 * u + u * u * 70, 4 + j % 4 * 3); } c.globalAlpha = 1;
    // Dyret, med eieren på ryggen, og ringen som fylles til duetten er i gang
    const Z = min(W * .40, H * .40, 168), y = yF(o) + (wob ? sin(n / 45) * 12 * wob : 0), sving = m.tom ? sin(n / 600) * .18 : vipp + (wob ? sin(n / 60) * .25 * wob : 0) + (i && !m.tom ? sin(n / 40) * .015 * (1 + 6 * (1 - jevn)) : 0);
    if (!m.tom) { const R = Z * .60; c.lineWidth = 9; c.strokeStyle = 'rgba(8,4,30,.34)'; c.beginPath(); c.arc(xN, y, R, 0, TAU); c.stroke(); c.lineCap = 'round'; c.strokeStyle = m.st >= DUETT ? `hsl(${45 + 12 * sin(n / 120)} 100% ${60 + 10 * sin(n / 90)}%)` : bra ? '#ffd24a' : '#ffffff66'; c.beginPath(); c.arc(xN, y, R, -PI / 2, -PI / 2 + TAU * klem(m.st / DUETT) + .001); c.stroke(); }
    c.save(); c.translate(xN, y); c.rotate(sving); if (m.tom && klart(skjerm)) { const u = klem((n - tomTid) / 400); c.drawImage(skjerm, -Z * .62 * u, -Z * 1.42, Z * 1.24 * u, Z * 1.12); }
    if (klart(eier)) { const k = Z * (.40 + .10 * duett + .03 * duett * sin(n / 70)); c.drawImage(eier, -Z * .36 - k / 2, -Z * .34 - k * .78, k, k); } tegnMage(c, B, D.id, -Z * .04, Z * .44, Z * .98, gVis * min(1.4, m.g0 / 100), i && !m.tom ? .05 * sin(n / 34) : .05 * sin(n / 300)); c.restore();
    if (duett > .05 && i) for (let j = 0; j < 5; j++) { const a = n / 260 + j * TAU / 5; c.fillStyle = '#ffe58a'; c.globalAlpha = duett; sirkel(c, xN + cos(a) * Z * .72, y + sin(a) * Z * .72, 4 + 2 * sin(n / 90 + j)); } c.globalAlpha = 1;
    // Målestokken i kanten
    c.fillStyle = 'rgba(8,4,30,.34)'; c.beginPath(); c.roundRect(W - 34, H * .10, 24, H * .80, 12); c.fill(); for (let j = 0; j < 9; j++) { const v = j / 8; c.fillStyle = v <= o ? (bra ? '#ffd24a' : '#ffffff') : '#ffffff3a'; sirkel(c, W - 22, yF(v), 3 + v * 6); }
    if (i && rort && !m.tom && n - sistVib > (bra ? 210 : 130)) { sistVib = n; if (o > .04) hj.vibrer(bra ? 9 : o > .85 ? 40 : 18); }
    if (tute) { if (i && !m.tom) tute.sett(o, jevn, .17); else if (m.f === 'klar') tute.sett(finger !== null ? o * .6 : 0, jevn, .06); }
    const ht = hoydetekst(sVis); if (hoyde.textContent !== ht) hoyde.textContent = ht; gass.style.setProperty('--g', gVis * 100 + '%');
    const nt = trinn(sVis); if (nt > tr) { tr = nt; si(nt === 5 ? 'Du er på månen!' : `Forbi ${MIL[nt].forbi}!`, 'gull'); hj.regn(nt * 8 + 8); hj.vibrer([40, 40, 40, 40, 120]); } else tr = nt;
    const tt = m.tom ? `Tom for gass! ${hj.esc(navn)} daler ned, men høyden din er sikret.` : m.f === 'klar' ? `Hold ${hj.esc(navn)} i den <b>grønne stripa</b>. Rolig finger flyr lengst!<strong>${Math.max(1, Math.ceil((KLAR - n - off) / 1000))}</strong>` : !rort ? 'Dra dyret <b>opp i den grønne stripa!</b>' : ''; if (tt !== tipsN) { tipsN = tt; tips.innerHTML = tt; tips.hidden = !tt; }
  });
  const vis = () => {
    const f = MIL[min(5, trinn(m.s) + 1)]; neste.textContent = m.f === 'klar' ? 'Klar til avgang' : m.s >= 1 ? 'Forbi månen!' : `Neste: ${f.forbi}`; plass.textContent = m.n > 1 && m.f !== 'klar' ? `Nr. ${m.pl}` : ''; plass.classList.toggle('en', m.pl === 1);
    stink.hidden = m.n < 2 || m.f === 'klar'; stink.disabled = !m.sk; const t = !m.sk ? 'Tomt for stinkskyer' : `Promp på noen! <small>${m.sk === 1 ? 'Én sky igjen' : `${m.sk} skyer igjen`}</small>`; if (stink.dataset.t !== t) { stink.dataset.t = t; stink.lastChild.innerHTML = t; }
  }; vis(); if (m0.tom) tomTid = 0;
  return {
    ramme(x) { if (x.tom && !m.tom) { tomTid = performance.now(); tute?.sett(0); } if (x.f !== m.f && x.f === 'promp') { si('Slipp den ut!', 'gull'); hj.vibrer([60, 40, 160]); off = x.ft - performance.now(); } const v = x.ft - performance.now(); off = abs(v - off) > 400 ? v : off + (v - off) * .15; if (x.st >= DUETT && m.st < DUETT) { si('Duett!', 'gull'); hj.vibrer([20, 40, 20, 40, 60]); } m = x; if (x.o && !rort) { rort = true; o = x.o; } if (!m.sk) lukk(); vis(); },
    hend(h) {
      const n = p => hj.spiller(p)?.navn || 'Noen';
      if (h.skvett) { skv = 1; si('Skvett!', 'skvett'); hj.vibrer([90, 30, 40]); }
      if (h.stink) { wob = 1; taake.firstChild.textContent = `Æsj! ${n(h.stink)} prompet på deg!`; taake.classList.remove('na'); void taake.offsetWidth; taake.classList.add('na'); hj.vibrer([160, 60, 160]); }
      if (h.traff) { si(`Rett i snuta på ${n(h.traff)}!`, 'lang'); hj.regn(20); } if (h.bom) si(`${n(h.bom)} slapp unna`, 'lang');
    },
    slutt() { stopp(); tute?.stopp(); tute = null; },
  };
}
function slutten(rot, hj, m) { rot.innerHTML = `<div class="prompslutt">${hode(m.d?.[0] ?? 0)}<h2>${m.pl === 1 && m.n > 1 ? 'Du leder!' : 'Fin promp!'}</h2><b>${hoydetekst(m.s || 0)}</b><p>Se på TV-en! Hvem kom høyest?</p></div>`; hj.vibrer(60); return { ramme() {} }; }

export default {
  start(rot, S, hj) {
    let fase = '', skjerm = null; const bytt = m => { const f = m.f === 'promp' ? 'klar' : m.f; if (f === fase) return; skjerm?.slutt?.(); fase = f; rot.innerHTML = ''; if (f === 'adopt') { const V = dyrevelger(rot, hj, { felt: '', tittel: 'Hvem skal prompe for deg?' }); skjerm = { ramme: x => V.ramme(x.d) }; } else skjerm = (f === 'for' ? foring : f === 'klar' ? flyging : slutten)(rot, hj, m); };
    return { ramme(m) { if (m.h) return skjerm?.hend?.(m.h); if (m.f === 'for' && !m.v) return; bytt(m); skjerm.ramme(m); }, slutt() { skjerm?.slutt?.(); } };
  },
  resultat(S, hj) { const n = S.fasit.rekke.findIndex(r => r[0] === hj.meg), s = (S.fasit.rekke[n]?.[1] || 0) / 1000, navn = kjeledyrnavn(S.fasit.dyr[hj.meg]) || 'Dyret'; return { tittel: n === 0 && s > 0 ? 'Kveldens lengste promp!' : s >= 1 ? 'Helt til månen!' : s > .3 ? 'God promp!' : 'En liten siving', under: `${navn} og du kom ${hoydetekst(s)} opp${n > 0 ? ` og ble nummer ${n + 1}` : ''}.` }; },
};
