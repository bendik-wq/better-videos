// Mobilen: riv det gamle med fingeren, innred med ett trykk om gangen, klapp for de andre og stem.
import { TEMA, GRUPPER, TING, LOPPE, KRANGEL, LOPPEPRIS, MAKSLOPPE, UTPRIS, passer } from './ting.js';
import { RIVKR, ROM_B, ROM_H, millioner } from './regler.js';
import { monster, tegnRom, tegnKnapp, tegnFri, lesRom, LOPPEMID } from './tegn.js';
const { min, max, PI, random, sin, cos, hypot } = Math, TAU = PI * 2, klem = (x, a = 0, b = 1) => min(b, max(a, x)), ri = n => random() * n | 0;
const lag = (b, h) => Object.assign(document.createElement('canvas'), { width: max(1, Math.round(b)), height: max(1, Math.round(h)) });
const GAMMELTV = 'b6a4a2c 0 .3 0 1.4 .6 .8|b8a6238 0 1.05 0 1.2 .92 .8|b9ab0a0 -.12 1.08 .42 .78 .64 .06|s171226 .46 1.24 .42 .08 .08 .05|s171226 .46 .96 .42 .08 .08 .05|c9a9488 -.22 1.78 0 .025 .025 .62 r.4|c9a9488 .22 1.78 0 .025 .025 .62 r-.4|sffffff -.2 1.16 .47 .1 .06 .02';
// En flate som alltid passer til plassen sin
function lerret(el, ved) { const c = el.getContext('2d'), o = { W: 1, H: 1, pr: 1, c }, mal = () => { o.pr = min(2, devicePixelRatio || 1); o.W = el.clientWidth || 1; o.H = el.clientHeight || 1; el.width = o.W * o.pr; el.height = o.H * o.pr; c.setTransform(o.pr, 0, 0, o.pr, 0, 0); ved?.(o); }, obs = new ResizeObserver(mal); obs.observe(el); mal(); o.slutt = () => obs.disconnect(); return o; }
const romfelt = (W, H) => { const b = min(W, H * ROM_B / ROM_H); return [(W - b) / 2, (H - b * ROM_H / ROM_B) / 2, b]; };
const ropet = (el, t) => { el.textContent = t; el.classList.remove('na'); void el.offsetWidth; el.classList.add('na'); };

// --- 1: Rivingen ---
function rive(rot, hj) {
  rot.innerHTML = `<div class="topp"><h2>Riv det gamle!</h2><b class="sum">+0 kr</b></div><div class="flate"><canvas></canvas><b class="opprop"></b></div><p class="hjelp">Dra av tapetet, og slå på doen og TV-en!</p>`;
  const el = rot.querySelector('canvas'), sum = rot.querySelector('.sum'), rop = rot.querySelector('.opprop'), KX = 13, KY = 17, celler = new Uint8Array(KX * KY), biter = []; let tapet = null, tc = null, borte = 0, f = null, fx = 0, fy = 0, raf = 0, sist = performance.now(), rist = 0, sistVib = 0, r = 0, sagt = 0, tidl = 0;
  const ting = [{ x: .27, y: .765, liv: 4, sprekk: [], t: LOPPE[4][3], b: .46, navn: 'Klirr!' }, { x: .74, y: .785, liv: 4, sprekk: [], t: GAMMELTV, b: .46, navn: 'Smadret!' }];
  const L = lerret(el, o => { const gml = tapet; tapet = lag(o.W, o.H); tc = tapet.getContext('2d'); if (gml && borte) tc.drawImage(gml, 0, 0, o.W, o.H); else { const m = monster(0, 9), u = max(o.W / m.width, o.H / m.height); tc.drawImage(m, (o.W - m.width * u) / 2, (o.H - m.height * u) / 2, m.width * u, m.height * u); } });
  const flis = (x, y, n, farger, fart = 1) => { for (let i = 0; i < n && biter.length < 150; i++) { const a = random() * TAU, v = (60 + random() * 260) * fart; biter.push({ x, y, vx: cos(a) * v, vy: sin(a) * v - 160 * fart, a: random() * 6, va: (random() - .5) * 14, r: 6 + random() * 15, f: farger[ri(farger.length)], l: .7 + random() * .7, u: 0, k: 3 + ri(3) }); } };
  const taggete = (c, x, y, R) => { c.beginPath(); const s = random() * TAU; for (let i = 0; i < 11; i++) { const a = s + i / 11 * TAU, q = R * (.78 + random() * .4); c.lineTo(x + cos(a) * q, y + sin(a) * q); } c.closePath(); c.fill(); };
  function riv(x0, y0, x1, y1) {
    const l = hypot(x1 - x0, y1 - y0), R = min(L.W, L.H) * .105, n = max(1, Math.ceil(l / (R * .5))); let nye = 0;
    for (let i = 1; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; tc.globalCompositeOperation = 'source-atop'; tc.fillStyle = '#f6ecd8'; taggete(tc, x, y, R * 1.14); tc.globalCompositeOperation = 'destination-out'; taggete(tc, x, y, R);
      for (let j = 0; j < KY; j++) for (let k = 0; k < KX; k++) { const q = j * KX + k; if (!celler[q] && hypot((k + .5) / KX * L.W - x, (j + .5) / KY * L.H - y) < R * .98) { celler[q] = 1; nye++; } } }
    if (!nye) return; borte += nye; flis(x1, y1, min(5, nye), ['#a8813e', '#d07a2c', '#6e4a22', '#8a9a4a', '#f6ecd8'], .8); const t = performance.now(); if (t - sistVib > 70) { sistVib = t; hj.vibrer(11); } regn();
  }
  function regn() {
    const ny = min(100, Math.round(min(1, borte / (KX * KY * .93)) * 84 + ting.reduce((a, q) => a + (4 - q.liv) * 2, 0))); if (ny <= r) return; r = ny; hj.jevnt({ r }); const kr = Math.round(r / 100 * RIVKR / 10) * 10; sum.textContent = `+${kr} kr`; sum.classList.remove('na'); void sum.offsetWidth; sum.classList.add('na');
    const n = r >= 100 ? 3 : r > 66 ? 2 : r > 33 ? 1 : 0; if (n > sagt) { sagt = n; ropet(rop, ['', 'Riv i vei!', 'Mer! Mer!', 'Alt er borte!'][n]); if (n === 3) { hj.vibrer([60, 40, 160]); hj.regn(40); } }
  }
  const pos = e => { const b = el.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const slaa = (x, y) => { for (const q of ting) { const w = L.W * q.b / 2; if (q.liv && Math.abs(x - q.x * L.W) < w && Math.abs(y - q.y * L.H) < w * 1.15) { q.liv--; q.rist = 1; rist = q.liv ? .4 : 1; for (let i = 0; i < 3; i++) q.sprekk.push([x - q.x * L.W, y - q.y * L.H, random() * TAU]); flis(x, y, q.liv ? 7 : 34, q === ting[0] ? ['#ffffff', '#dfe8f4', '#9fe6ff'] : ['#8a6238', '#6a4a2c', '#9ab0a0', '#ffe27a'], q.liv ? 1 : 1.9); hj.vibrer(q.liv ? 35 : [80, 30, 120]); if (!q.liv) ropet(rop, q.navn); regn(); return true; } } };
  el.onpointerdown = e => { e.preventDefault(); if (f !== null) return; f = e.pointerId; try { el.setPointerCapture(f); } catch {} [fx, fy] = pos(e); if (!slaa(fx, fy)) riv(fx, fy, fx, fy); };
  el.onpointermove = e => { if (e.pointerId !== f) return; for (const q of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { const [x, y] = pos(q); if (hypot(x - fx, y - fy) < 4) continue; riv(fx, fy, x, y); fx = x; fy = y; } };
  el.onpointerup = el.onpointercancel = e => { if (e.pointerId === f) f = null; };
  function steg(n) {
    raf = requestAnimationFrame(steg); const dt = min(.05, (n - sist) / 1000), c = L.c, { W, H } = L; sist = n; tidl += dt; rist = max(0, rist - dt * 3.2); c.save(); c.clearRect(0, 0, W, H); if (rist) c.translate((random() - .5) * 16 * rist, (random() - .5) * 16 * rist);
    const m = monster(0, 8), u = max(W / m.width, H / m.height); c.drawImage(m, (W - m.width * u) / 2, (H - m.height * u) / 2, m.width * u, m.height * u); // bak tapetet: planker, et musehull og noen som var her før
    c.fillStyle = '#7a4a3a'; c.textAlign = 'center'; c.font = `400 ${W * .075}px 'Titan One',sans-serif`; c.save(); c.translate(W * .5, H * .2); c.rotate(-.08); c.fillText('Nissen var her', 0, 0); c.fillText('1974', 0, W * .09); c.restore();
    { const x = W * .5, y = H * .5, s = W * .11, bl = sin(tidl * 1.7) > .96 ? .1 : 1; c.fillStyle = '#2a1a14'; c.beginPath(); c.arc(x, y, s, PI, TAU); c.lineTo(x + s, y + s * .75); c.lineTo(x - s, y + s * .75); c.fill(); c.fillStyle = '#fff'; for (const q of [-1, 1]) { c.beginPath(); c.ellipse(x + q * s * .32, y - s * .02, s * .2, s * .24 * bl, 0, 0, TAU); c.fill(); } c.fillStyle = '#171226'; for (const q of [-1, 1]) { c.beginPath(); c.arc(x + q * s * .32 + sin(tidl * 2) * s * .07, y + s * .02, s * .1 * bl, 0, TAU); c.fill(); } }
    c.drawImage(tapet, 0, 0, W, H); { const y = H * .9, g = c.createLinearGradient(0, y, 0, H); g.addColorStop(0, '#6b5a44'); g.addColorStop(1, '#8a765a'); c.fillStyle = '#4a3a2a'; c.fillRect(0, y - 9, W, 10); c.fillStyle = g; c.fillRect(0, y, W, H - y); }
    for (const q of ting) { if (!q.liv) continue; q.rist = max(0, (q.rist || 0) - dt * 4); const w = W * q.b, x = q.x * W, y = q.y * H; c.save(); c.translate(x, y); c.rotate(sin(n * .06) * .09 * q.rist + (4 - q.liv) * .05 * (q.x < .5 ? -1 : 1)); tegnFri(c, -w / 2, -w * .57, w, w * 1.14, q.t, [.05, .95, 1.75, 2]); c.strokeStyle = '#2a1a2a'; c.lineWidth = 2.5; for (const [a, b, v] of q.sprekk) { c.beginPath(); c.moveTo(a, b); c.lineTo(a + cos(v) * w * .1, b + sin(v) * w * .1); c.lineTo(a + cos(v + .6) * w * .19, b + sin(v + .6) * w * .19); c.stroke(); } c.restore(); }
    for (let i = biter.length - 1; i >= 0; i--) { const b = biter[i]; b.u += dt / b.l; if (b.u >= 1) { biter.splice(i, 1); continue; } b.vy += 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; c.save(); c.translate(b.x, b.y); c.rotate(b.a); c.globalAlpha = min(1, (1 - b.u) * 3); c.fillStyle = b.f; c.beginPath(); for (let j = 0; j < b.k; j++) { const a = j / b.k * TAU; c.lineTo(cos(a) * b.r, sin(a) * b.r * .75); } c.closePath(); c.fill(); c.restore(); }
    c.restore();
  }
  raf = requestAnimationFrame(steg); return { slutt() { cancelAnimationFrame(raf); L.slutt(); } };
}

// --- 2: Innredningen ---
function innrede(rot, hj, m0) {
  const tema = hj.S.spor?.lek?.tema ?? 0;
  rot.innerHTML = `<div class="topp"><b class="kr"></b><span class="tema" style="--f:${TEMA[tema][1]}">Tema<b>${TEMA[tema][0]}</b></span></div><div class="flate rom"><canvas></canvas><b class="opprop"></b><button class="ut" hidden></button><p class="tips"></p></div><div class="valg">${[0, 1, 2, 3].map(i => `<button data-i="${i}"><canvas></canvas><b></b><em></em></button>`).join('')}</div>
    <div class="ekstra"><button class="loppe"><canvas></canvas><span>Loppekassa<small></small></span></button><button class="krang"><canvas></canvas><span>Nabokrangel<small>Send noe stygt!</small></span></button></div><div class="faner">${GRUPPER.map((g, i) => `<button data-g="${i}"><canvas></canvas><b>${g}</b></button>`).join('')}</div><div class="avslor"><span>Temaet er …</span><b style="--f:${TEMA[tema][1]}">${TEMA[tema][0]}!</b></div>`;
  const q = s => rot.querySelector(s), qa = s => [...rot.querySelectorAll(s)], el = q('.rom canvas'), rop = q('.opprop'), tips = q('.tips'), krEl = q('.kr'), valg = qa('.valg button'), faner = qa('.faner button'), utK = q('.ut'); let m = m0, g = m0.v.findIndex(v => v < 0), kr = m0.kr, raf = 0, sprett = {}, tegnet = '', venter = 0, tipsTil = 0, panel = null, trykt = 0, sist = performance.now(); if (g < 0) g = 0;
  const L = lerret(el, () => { tegnet = ''; }), rom = () => [m.v, m.l, m.kg.map(x => x[0])], si = (t, ms = 2300) => { tips.textContent = t; tipsTil = performance.now() + ms; };
  const paa = (c, b, h, fn) => { const pr = min(2, devicePixelRatio || 1); c.width = b * pr; c.height = h * pr; const x = c.getContext('2d'); x.scale(pr, pr); fn(x); };
  const stolen = () => { const h = innerHeight < 640 ? 46 : innerHeight < 720 ? 56 : 70; valg.forEach((k, i) => { const id = m.vg[g][i], c = k.querySelector('canvas'); paa(c, 74, h, x => tegnKnapp(x, 2, 2, 70, h - 4, g, id)); c.style.height = h + 'px'; k.querySelector('b').textContent = TING[g][id][0]; k.querySelector('em').textContent = TING[g][id][1] + ' kr'; }); };
  faner.forEach((k, i) => paa(k.querySelector('canvas'), 34, 30, x => tegnKnapp(x, 1, 1, 32, 28, i, [0, 2, 3, 5, 0, 6, 5][i])));
  paa(q('.loppe canvas'), 44, 40, x => { tegnFri(x, 0, 0, 44, 40, 'bb8743c 0 .55 0 1.6 1.1 1|b9a5a2c 0 .55 .5 1.5 .16 .06|bc98a50 -.75 1.25 .1 .9 .1 .9 r.5|bc98a50 .75 1.25 .1 .9 .1 .9 r-.5|xffe08a 0 1.55 .1 .36 g1.6|sff5a7a -.45 1.25 .1 .2 .2 .2|s5ac8ff .45 1.25 .1 .2 .2 .2', [0, .9, 2.6, 2.2]); });
  paa(q('.krang canvas'), 44, 40, x => tegnFri(x, 0, 0, 44, 40, KRANGEL[0][1], [.1, 1, 1.9, 2.1]));
  function vis() {
    faner.forEach((k, i) => { k.classList.toggle('na', i === g); k.classList.toggle('har', m.v[i] >= 0); });
    valg.forEach((k, i) => { const id = m.vg[g][i], min_ = m.v[g] === id, pris = TING[g][id][1] - (m.v[g] >= 0 ? TING[g][m.v[g]][1] : 0); k.classList.toggle('valgt', min_); k.classList.toggle('dyr', !min_ && pris > m.kr); });
    const lo = q('.loppe'); lo.classList.toggle('dyr', m.kr < LOPPEPRIS || m.l.length >= MAKSLOPPE); lo.querySelector('small').textContent = m.l.length >= MAKSLOPPE ? 'Tom!' : `Overraskelse, ${LOPPEPRIS} kr`; q('.krang').classList.toggle('dyr', !!m.s); q('.krang small').textContent = m.s ? 'Sendt!' : 'Send noe stygt!';
    utK.hidden = !m.kg.length; if (m.kg.length) utK.innerHTML = `Kast ut skrotet<small>${UTPRIS} kr</small>`;
  }
  const bytt = i => { if (i === g && !venter) return; g = i; venter = 0; stolen(); vis(); const v = q('.valg'); v.classList.remove('ny'); void v.offsetWidth; v.classList.add('ny'); };
  faner.forEach((k, i) => k.onpointerdown = e => { e.preventDefault(); hj.vibrer(12); bytt(i); });
  valg.forEach((k, i) => k.onpointerdown = e => {
    e.preventDefault(); const id = m.vg[g][i], nu = m.v[g], pris = a => a < 0 ? 0 : TING[g][a][1], ny = nu === id ? -1 : id, koster = pris(ny) - pris(nu); if (performance.now() - trykt < 110) return; trykt = performance.now();
    if (koster > m.kr) { k.classList.remove('nei'); void k.offsetWidth; k.classList.add('nei'); hj.vibrer([40, 40, 40]); return si(nu >= 0 ? 'Det har du ikke råd til. Bytt noe til billigere.' : 'Du har ikke råd! Bytt ut noe dyrt, eller velg billigere.'); }
    hj.send({ g, i }); m = { ...m, v: m.v.map((a, j) => j === g ? ny : a), kr: m.kr - koster }; m.lokalt = performance.now(); if (ny >= 0) { sprett[`${g}.${ny}`] = 0; hj.vibrer([14, 30, 26]); ropet(rop, passer(id, tema) ? ['Rett stil!', 'Perfekt!', 'Så fint!', 'Lekkert!'][ri(4)] : ['Modig!', 'Oi, spennende!', 'Vågalt!', 'Hvorfor ikke?'][ri(4)]); if (passer(id, tema)) hj.regn(8); } else { hj.vibrer(20); si('Solgt! Pengene er tilbake.', 1400); }
    vis(); if (ny >= 0 && nu < 0) { const neste = [1, 2, 3, 4, 5, 6].map(d => (g + d) % 7).find(j => m.v[j] < 0); venter = neste === undefined ? 0 : performance.now() + 750; if (venter) venterTil = neste; } else venter = 0;
  }); let venterTil = 0;
  q('.loppe').onpointerdown = e => { e.preventDefault(); if (m.l.length >= MAKSLOPPE) return si('Loppekassa er tom!'); if (m.kr < LOPPEPRIS) { hj.vibrer([40, 40, 40]); return si('Loppekassa koster 150 kr. Selg noe først!'); } hj.send({ l: 1 }); hj.vibrer(30); };
  utK.onpointerdown = e => { e.preventDefault(); if (m.kr < UTPRIS) { hj.vibrer([40, 40, 40]); return si(`Det koster ${UTPRIS} kr å kaste det ut.`); } hj.send({ ut: 1 }); hj.vibrer(40); };
  const lukk = () => { panel?.remove(); panel = null; };
  q('.krang').onpointerdown = e => {
    e.preventDefault(); if (m.s) return si('Du har kranglet nok for i dag.'); hj.vibrer(20); lukk(); const l = hj.S.spillere.filter(p => p.pid !== hj.meg && (hj.S.spor?.lek?.rekke || []).includes(p.pid)), per = innerHeight < 640 ? 9 : 12; let fra = 0, ting = ri(4); panel = document.createElement('div'); panel.className = 'panel'; rot.append(panel);
    const tegn = () => { const mange = l.length > 6; panel.innerHTML = `<h2>Hva vil du sende?</h2><div class="stygt">${KRANGEL.map((_, i) => `<button data-k="${i}" class="${i === ting ? 'valgt' : ''}"><canvas></canvas></button>`).join('')}</div><h2>Og hvem skal få ${KRANGEL[ting][0]}?</h2><div class="hvem${mange ? ' mange' : ''}">${l.slice(fra, fra + per).map(p => `<button data-p="${hj.esc(p.pid)}">${hj.figur(p.fig)}<b>${hj.esc(p.navn)}</b></button>`).join('')}</div><p>${l.length > per ? '<button data-n="1">Vis andre</button>' : ''}<button class="nei">Avbryt</button></p>`; [...panel.querySelectorAll('.stygt canvas')].forEach((c, i) => paa(c, 70, 62, x => tegnFri(x, 2, 2, 66, 58, KRANGEL[i][1], i === 0 ? [.1, 1, 2, 2.1] : i === 2 ? [.3, 1.1, 2.5, 2.4] : [0, .65, 2.4, 1.7]))); };
    tegn(); panel.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.k) { ting = +b.dataset.k; hj.vibrer(12); return tegn(); } if (b.dataset.n) { fra = fra + per >= l.length ? 0 : fra + per; return tegn(); } if (b.dataset.p) { hj.send({ k: ting, p: b.dataset.p }); hj.vibrer([20, 40, 80]); } lukk(); };
  };
  function steg(n) {
    raf = requestAnimationFrame(steg); const dt = min(.05, (n - sist) / 1000); sist = n; if (tips.textContent && n > tipsTil) tips.textContent = ''; if (venter && n > venter) bytt(venterTil);
    kr += (m.kr - kr) * min(1, dt * 10); if (Math.abs(kr - m.kr) < 1) kr = m.kr; const t = Math.round(kr) + ' kr'; if (krEl.textContent !== t) krEl.textContent = t; let i_gang = false; for (const k in sprett) { sprett[k] += dt * 2.6; if (sprett[k] >= 1) delete sprett[k]; i_gang = true; }
    const key = JSON.stringify(rom()) + L.W; if (key === tegnet && !i_gang) return; tegnet = key; const [x, y, b] = romfelt(L.W, L.H); L.c.clearRect(0, 0, L.W, L.H); L.c.save(); L.c.beginPath(); L.c.roundRect(x, y, b, b * ROM_H / ROM_B, 16); L.c.clip(); tegnRom(L.c, x, y, b, rom(), { sprett }); L.c.restore();
  }
  stolen(); vis(); raf = requestAnimationFrame(steg); setTimeout(() => q('.avslor')?.remove(), 1900); if (m0.ft < 1500) si(`Du fant ${m0.kr - 1000} kr bak tapetet!`, 4200);
  const overraskelse = (tekst, form, mid) => { const e = document.createElement('div'); e.className = 'funn'; e.innerHTML = `<canvas></canvas><b>${tekst}</b>`; rot.append(e); paa(e.firstChild, 200, 180, x => tegnFri(x, 6, 6, 188, 168, form, mid)); setTimeout(() => e.remove(), 1700); };
  return {
    ramme(n) { const lokal = m.lokalt && performance.now() - m.lokalt < 450; for (const i of n.l) if (!m.l.includes(i)) sprett[`l.${i}`] = 0; n.kg.slice(m.kg.length).forEach(k => { sprett[`k.${k[0]}`] = 0; }); m = lokal ? { ...n, v: m.v, kr: m.kr, lokalt: m.lokalt } : n; vis(); },
    fikk(h) {
      if (h.dyrt) { m.lokalt = 0; si('Du har ikke råd til det.'); hj.vibrer([40, 40, 40]); } if (h.loppe != null && LOPPE[h.loppe]) { const d = LOPPE[h.loppe]; overraskelse(`Du fant ${d[0]}!`, d[3], LOPPEMID[d[1]]); hj.vibrer([40, 40, 40, 40, 160]); hj.regn(26); }
      if (h.krangel != null) { lukk(); ropet(rop, 'Æsj!'); si(`${hj.spiller(h.av)?.navn || 'Noen'} sendte deg ${KRANGEL[h.krangel][0]}!`, 4000); hj.vibrer([120, 60, 200]); rot.classList.remove('rister'); void rot.offsetWidth; rot.classList.add('rister'); }
      if (h.sendt) si(`Levert på døra til ${hj.spiller(h.sendt)?.navn || 'naboen'}!`, 2600); if (h.fullt) si('Der er det allerede fullt av skrot. Velg en annen.', 2600);
    },
    slutt() { cancelAnimationFrame(raf); L.slutt(); },
  };
}

// --- 3: Festen ---
function feste(rot, hj) {
  let nokkel = ''; const rommet = p => hj.S.spor?.lek?.rom?.[p], navn = p => hj.spiller(p)?.navn || '';
  rot.innerHTML = `<h2></h2><div class="bilder"></div><p class="dom"></p><button class="klapp"></button>`; const [h2, bilder, dom, kn] = rot.children;
  kn.onpointerdown = e => { e.preventDefault(); hj.send({ klapp: 1 }); hj.vibrer([18, 24, 18]); kn.classList.remove('na'); void kn.offsetWidth; kn.classList.add('na'); hj.regn(5); };
  return {
    ramme(m) {
      const jeg = m.paa.includes(hj.meg), key = [m.g, m.paa.join(), !!m.md, !!hj.S.spor?.lek?.rom].join('|'); if (key === nokkel) return; const ny = nokkel.split('|')[0] !== String(m.g); nokkel = key; rot.classList.toggle('min', jeg);
      h2.textContent = jeg ? 'Nå er det fest hos deg!' : m.paa.length > 1 ? 'Fest i flere rom!' : m.paa.length ? `Fest hos ${navn(m.paa[0])}!` : m.g < 0 ? 'Festen starter!' : 'For en fest!'; kn.textContent = jeg ? 'Dans!' : 'Klapp!'; kn.hidden = !m.paa.length; dom.innerHTML = m.md ? `<b>${millioner(m.md[0])}</b>Nissen om rommet ditt: «${hj.esc(m.md[1])}»` : m.min > m.g ? (m.min - m.g === 1 ? 'Du er neste!' : 'Snart er det din tur. Se på TV-en!') : 'Se på TV-en!';
      const l = jeg || !m.paa.length ? [hj.meg] : m.paa.slice(0, 2); if (!ny && bilder.dataset.l === l.join()) return; bilder.dataset.l = l.join(); bilder.innerHTML = l.filter(rommet).map(() => '<canvas></canvas>').join(''); const n = max(1, l.length), hoy = ((rot.clientHeight || 600) - 210) / n - 8, b = min(bilder.clientWidth || 340, 360, max(120, hoy * ROM_B / ROM_H)), pr = min(2, devicePixelRatio || 1);
      [...bilder.children].forEach((c, i) => { const w = b; c.width = w * pr; c.height = w * ROM_H / ROM_B * pr; c.style.maxWidth = w + 'px'; const x = c.getContext('2d'); x.scale(pr, pr); tegnRom(x, 0, 0, w, lesRom(rommet(l.filter(rommet)[i]))); }); if (jeg && ny) hj.vibrer([80, 50, 80, 50, 200]);
    }, slutt() {},
  };
}

// --- 4: Avstemningen ---
function stemme(rot, hj, m0) {
  const S = hj.S.spor?.lek || {}, l = (S.rekke || []).filter(p => p !== hj.meg && S.rom?.[p] && hj.spiller(p)); let fra = 0, mitt = m0.st, tid = null; // hver får sin egen rekkefølge, så ingen rom alltid ligger først
  { let f = [...String(hj.meg)].reduce((a, c) => a * 31 + c.charCodeAt(0) | 0, 7) >>> 0; for (let i = l.length - 1; i > 0; i--) { f = (f * 16807 + 11) % 2147483647; const j = f % (i + 1); [l[i], l[j]] = [l[j], l[i]]; } }
  rot.innerHTML = `<h2>Hvilket rom er best?</h2><p class="hjelp"></p><div class="rom"></div><button class="flere" hidden>Vis flere rom</button>`; const [, hjelp, felt, flere] = rot.children, W = (rot.clientWidth || 354), H = (rot.clientHeight || 600) - 92, N = l.length, forhold = ROM_H / ROM_B;
  let kol = 1, best = 0, per = N; for (let c = 1; c <= 4; c++) { const w = min((W - (c - 1) * 8) / c, (H / Math.ceil(N / c) - 34) / forhold); if (w > best) { best = w; kol = c; } } if (best < 88 && N > 6) { kol = 3; best = (W - 16) / 3; per = max(6, 3 * Math.floor((H - 56) / (best * forhold + 34))); } best = Math.floor(min(best, 330)); flere.hidden = per >= N;
  const si = () => { hjelp.textContent = mitt ? `Du stemmer på rommet til ${hj.spiller(mitt)?.navn || '…'}. Du kan bytte.` : `Tema: ${TEMA[S.tema ?? 0][0]}`; [...felt.children].forEach(b => b.classList.toggle('valgt', b.dataset.p === mitt)); };
  const tegn = () => { const naa = l.slice(fra, fra + per); felt.style.gridTemplateColumns = `repeat(${min(kol, max(1, naa.length))},${best}px)`; felt.innerHTML = naa.map(p => `<button data-p="${hj.esc(p)}"><canvas></canvas><b>${hj.esc(hj.spiller(p).navn)}</b></button>`).join(''); const pr = min(2, devicePixelRatio || 1); let i = 0; const ett = () => { const b = felt.children[i], p = naa[i]; if (!b || !p) return; const c = b.firstChild; c.width = best * pr; c.height = best * forhold * pr; const x = c.getContext('2d'); x.scale(pr, pr); tegnRom(x, 0, 0, best, lesRom(S.rom[p]), { fin: best > 150 ? 1 : 0 }); i++; if (i < naa.length) { if (i % 3) ett(); else tid = setTimeout(ett, 0); } }; ett(); si(); };
  felt.onpointerdown = e => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); mitt = b.dataset.p; hj.send({ st: mitt }); hj.vibrer([25, 35, 70]); if (!rot.dataset.stemt) { rot.dataset.stemt = 1; hj.regn(20); } si(); };
  flere.onpointerdown = e => { e.preventDefault(); fra = fra + per >= N ? 0 : fra + per; hj.vibrer(12); tegn(); }; tegn(); return { ramme(m) { if (m.st && m.st !== mitt && !mitt) { mitt = m.st; si(); } }, slutt() { clearTimeout(tid); delete rot.dataset.stemt; } };
}

export default {
  start(rot, S, hj) {
    let del = '', app = null; const bytt = (n, f) => { if (del === n) return; app?.slutt?.(); rot.classList.remove('min', 'rister'); rot.dataset.del = del = n; rot.innerHTML = ''; app = f(); hj.vibrer([60, 40, 60]); };
    return {
      ramme(m) {
        if (m.h) return app?.fikk?.(m.h); if (m.f === 'riv') bytt('riv', () => rive(rot, hj)); else if (m.f === 'inn' && m.v) bytt('inn', () => innrede(rot, hj, m)); else if (m.f === 'fest' && m.paa) bytt('fest', () => feste(rot, hj)); else if (m.f === 'stem' && hj.S.spor?.lek?.rom) bytt('stem', () => stemme(rot, hj, m)); else if (!app && !rot.firstChild) rot.innerHTML = '<div class="midt"><h2>Vent litt …</h2></div>';
        if (del === m.f) app?.ramme?.(m); // en melding fra neste del skal aldri inn i den gamle
      }, slutt() { app?.slutt?.(); },
    };
  },
  resultat(S, hj) {
    const F = S.fasit, r = F.rekke.find(q => q[0] === hj.meg); if (!r) return {}; const st = r[1] ? `${r[1]} ${r[1] > 1 ? 'stemmer' : 'stemme'}, og meglerverdien ble` : 'Meglerverdien ble';
    return { tittel: F.vinner === hj.meg ? 'Husets beste rom!' : F.taper === hj.meg ? 'Du får gratis oppussing!' : r[1] ? 'Flott oppussing!' : 'Godt forsøk!', under: `${st} ${millioner(r[2])} kroner.` };
  },
};
