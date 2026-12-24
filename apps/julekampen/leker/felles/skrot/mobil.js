// Skrotverkstedet på mobilen: haugen, byggetegningen, teipen og tyveriet. Felles for byggelekene.
import { DELER, ID, KODE, MAKS, maal, passer, lurPlass, sitter, fastAv, settPaa } from './deler.js';
import { lesBygg } from './lese.js';
import atlas from './atlas.js';
const PX = 112, KANT = 12, nett = c => c.map(q => q.slice(1));
// En del som HTML. r er størrelsen på en rute i piksler. Delen fyller rutene sine, og snus når farkosten kjører mot høyre.
export function delHtml(id, r, fram = 'opp') {
  const q = DELER[id] || { b: 1, h: 1, n: '' }, [b, h] = id === 'sete' ? [1, 1] : maal(id, fram), a = atlas.d[id], f = r / PX, snudd = fram === 'hoyre' && DELER[id] && !q.o;
  if (!a) return `<i class="skdel tom" style="width:${b * r}px;height:${h * r}px"><b>${q.n || ''}</b></i>`;
  const w = a[2] * f, hh = a[3] * f; return `<i class="skdel" style="width:${b * r}px;height:${h * r}px"><i style="width:${w}px;height:${hh}px;left:${(b * r - w) / 2}px;top:${(h * r - hh) / 2}px;background:url(/skrotdeler.webp) ${-a[0] * f}px ${-a[1] * f}px/${atlas.W * f}px ${atlas.H * f}px no-repeat${snudd ? ';transform:rotate(90deg)' : ''}"></i></i>`;
}
export const farkostHtml = (R, c, r, figur) => { const pl = (x, y, h, html, mer = '') => `<div class="skplass" style="left:${x * r}px;top:${(R.H - y - h) * r}px"${mer}>${html}</div>`; return pl(R.kj[0], R.kj[1], 1, delHtml('sete', r)) + pl(R.kj[0], R.kj[1] + .1, 1.75, `<div class="skfig" style="width:${r}px;height:${1.6 * r}px">${figur}</div>`) + c.map(([nr, id, x, y, t]) => pl(x, y, maal(id, R.fram)[1], delHtml(id, r, R.fram) + (t ? '<u class="skteip"></u>' : ''), ` data-nr="${nr}"`)).join(''); };

// kjor: farkost → tur (proffens spådom). meter: tur → meter. dom: (farkost, tur) → en kort kommentar.
export function verksted(rot, S, hj, { R, kjor, meter, dom, over = 'Bygg!' }) {
  rot.innerHTML = `<div class="skrot ${R.H > R.B ? 'hoy' : 'bred'}"><div class="skhoved"><div class="skbrett"><div class="sknett"></div></div><div class="skside"><div class="sktavle"><p></p><canvas></canvas></div><button class="skrull" type="button"><span></span>Teip</button><div class="sktall"></div></div></div><p class="sktips" role="status"></p><div class="skhaug"></div><div class="skknapper"><button class="skgrav" type="button"></button><button class="skstjel" type="button" hidden>Stjel en del</button><button class="skklar" type="button">Klar!</button></div><div class="skran" hidden></div></div>`;
  const $ = s => rot.querySelector(s), tavle = $('.sktavle canvas'), spaa = $('.sktavle p'), nettEl = $('.sknett'), haugEl = $('.skhaug'), tips = $('.sktips'), grav = $('.skgrav'), klar = $('.skklar'), rull = $('.skrull'), stjel = $('.skstjel'), ran = $('.skran'), tall = $('.sktall'), figur = hj.figur(hj.jeg.fig);
  let m = null, hg = [], c = [], ventTil = 0, drag = null, teip = false, r = 40, sisteC = null, sisteH = null, sisteSk = null, ranNr = '', valgt = null, slattAv = false, tipsT = 0, slutt = false;
  const si = (t, rod) => { tips.textContent = t; tips.classList.toggle('rod', !!rod); clearTimeout(tipsT); tipsT = setTimeout(() => { tips.textContent = over; tips.classList.remove('rod'); }, 2600); };
  let grep = null; const send = o => { grep = (grep ?? m?.i ?? 0) + 1; ventTil = performance.now() + 2500; hj.send({ ...o, i: grep }); }, lokal = (ok = 0) => { if (m) m = { ...m, ok }; tegn(); }; // til serveren har svart på det siste grepet, stoler vi på det fingeren gjorde (høyst 2,5 s, i tilfelle meldingen ble borte)
  const losne = () => { const inne = sitter(R, nett(c)), n = c.length; c = c.filter((q, i) => inne.has(i) || (hg.push([q[0], q[1]]), false)); return n - c.length; }, falt = n => si(n === 1 ? 'Én del til løsnet og falt i haugen' : `${n} deler til løsnet og falt i haugen`, 1);
  function sett(nr, x, y) {
    const j = c.findIndex(q => q[0] === nr), i = hg.findIndex(q => q[0] === nr); if (i < 0 && j < 0) return false; const gml = j < 0 ? null : c[j], id = gml ? gml[1] : hg[i][1], rest = c.filter(q => q[0] !== nr);
    if (i >= 0 && c.length >= MAKS) { si(`Bare plass til ${MAKS} deler`, 1); return false; } const p = x == null ? lurPlass(R, nett(fastAv(R, rest)), id) : [x, y], ny = p && settPaa(R, rest, [nr, id, ...p, gml ? gml[4] : 0]); if (!ny) { si('Der er det ikke plass', 1); return false; }
    c = ny.c; if (i >= 0) hg.splice(i, 1); ny.falt.forEach(q => hg.push([q[0], q[1]])); hj.vibrer(18); if (ny.falt.length) falt(ny.falt.length); else si(`${DELER[id].n}: ${DELER[id].si}`); send({ s: nr, x: p[0], y: p[1] }); lokal(); return true;
  }
  function taAv(nr) { const j = c.findIndex(q => q[0] === nr); if (j < 0) return; const [q] = c.splice(j, 1); hg.push([q[0], q[1]]); const n = losne(); if (n) falt(n); hj.vibrer(10); send({ b: nr }); lokal(); }
  function teipFast(nr) { const q = c.find(q => q[0] === nr); teip = false; if (q && !q[4]) { c.forEach(x => { x[4] = 0; }); q[4] = 1; send({ t: nr }); hj.vibrer([12, 30, 12]); si('Teipet: sitter bedre og kan ikke stjeles'); lokal(m?.ok); } else tegn(); }
  const ledig = (id, nr, x, y) => { const rest = nett(fastAv(R, c.filter(q => q[0] !== nr))); let b = null, bd = 1.5; const [w, h] = maal(id, R.fram); for (let i = 0; i <= R.B - w; i++) for (let j = 0; j <= R.H - h; j++) { const d = Math.hypot(i - x, j - y); if (d < bd && passer(R, rest, id, i, j)) { bd = d; b = [i, j]; } } return b; }; // nærmeste plass der delen faktisk blir sittende, som en magnet

  // --- Dra og trykk ---
  const rotEl = $('.skrot');
  rotEl.addEventListener('pointerdown', e => {
    if (drag || slutt || !ran.hidden) return; const el = e.target.closest('[data-nr]'); if (!el) return; e.preventDefault(); const nr = +el.dataset.nr; if (teip && nettEl.contains(el)) return teipFast(nr);
    const id = (c.find(q => q[0] === nr) || hg.find(q => q[0] === nr))?.[1]; if (!id) return; try { rotEl.setPointerCapture(e.pointerId); } catch {} drag = { p: e.pointerId, nr, id, x: e.clientX, y: e.clientY, fraBygg: nettEl.contains(el), el };
  });
  rotEl.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.p) return; const d = drag; if (!d.i) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 9) return; d.i = document.createElement('div'); d.i.className = 'skdrag'; d.i.innerHTML = delHtml(d.id, r * 1.12, R.fram); rotEl.append(d.i); d.g = document.createElement('div'); d.g.className = 'skspok'; nettEl.append(d.g); d.el.style.opacity = .25; }
    const o = rotEl.getBoundingClientRect(), n = nettEl.getBoundingClientRect(), [w, h] = maal(d.id, R.fram), fx = e.clientX, fy = e.clientY - 34; d.i.style.transform = `translate(${fx - o.left - w * r * .56}px,${fy - o.top - h * r * .56}px)`; // delen ligger litt over fingeren, så man ser den
    const gx = (fx - n.left) / r - w / 2, gy = R.H - (fy - n.top) / r - h / 2; d.til = ledig(d.id, d.nr, gx, gy); d.ned = e.clientY > n.bottom + 10; d.g.hidden = !d.til; if (d.til) Object.assign(d.g.style, { left: d.til[0] * r + 'px', top: (R.H - d.til[1] - h) * r + 'px', width: w * r + 'px', height: h * r + 'px' });
  });
  const slipp = e => { const d = drag; if (!d || e.pointerId !== d.p) return; drag = null; d.i?.remove(); d.g?.remove(); d.el.style.opacity = ''; if (e.type === 'pointercancel') return tegn(true); if (!d.i) return d.fraBygg ? taAv(d.nr) : sett(d.nr); if (d.til) sett(d.nr, ...d.til); else if (d.fraBygg && d.ned) taAv(d.nr); else if (!d.ned) si('Den må stå inntil noe som sitter fast', 1); tegn(true); };
  rotEl.addEventListener('pointerup', slipp); rotEl.addEventListener('pointercancel', slipp);
  grav.onclick = () => { if (!m?.g) return; send({ g: 1 }); m = { ...m, g: m.g - 1 }; lokal(); hj.vibrer([10, 20, 10, 20, 10]); haugEl.classList.remove('rot'); void haugEl.offsetWidth; haugEl.classList.add('rot'); };
  klar.onclick = () => { if (!c.length) return si('Sett på minst én del først', 1); const ok = m?.ok ? 0 : 1; send({ f: ok }); hj.vibrer(30); lokal(ok); };
  rull.onclick = () => { if (m && !m.te && !c.some(q => q[4])) return; teip = !teip; if (teip) si('Trykk på delen du vil teipe fast'); tegn(true); };
  stjel.onclick = () => { slattAv = false; valgt = null; ranNr = ''; visRan(); };

  // --- Tegning ---
  function skisse() { // proffens skisse: kritt på tavle
    const n = JSON.stringify(nett(c)); if (n === sisteSk || !tavle.clientWidth) return; sisteSk = n; const W = tavle.clientWidth, H = tavle.clientHeight, pr = Math.min(2, devicePixelRatio || 1); tavle.width = W * pr; tavle.height = H * pr; const x = tavle.getContext('2d'); x.scale(pr, pr); 
    const b = kjor(nett(c)), M = meter(b); let hoy = 10, langt = 60, bak = 0; for (let i = 0; i < b.n; i += 4) { hoy = Math.max(hoy, b.Y[i]); langt = Math.max(langt, b.X[i]); bak = Math.min(bak, b.X[i]); } const s = Math.min((W - 30) / (langt - bak + 6), (H - 20) / hoy), X = v => 14 + (v - bak) * s, Y = v => H - 9 - Math.max(0, v) * s;
    x.strokeStyle = '#ffffff66'; x.lineWidth = 2; x.beginPath(); x.moveTo(6, H - 8); x.lineTo(W - 6, H - 8); x.stroke(); x.setLineDash([7, 5]); x.lineCap = 'round'; x.strokeStyle = '#fff3c4'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < b.n; i += 3) x[i ? 'lineTo' : 'moveTo'](X(b.X[i]), Y(b.Y[i])); x.stroke();
    x.setLineDash([]); const e = b.n - 1, ex = X(b.X[e]), ey = Y(b.Y[e]); x.strokeStyle = '#ff8a8a'; x.lineWidth = 4; x.beginPath(); x.moveTo(ex - 6, ey - 6); x.lineTo(ex + 6, ey + 6); x.moveTo(ex + 6, ey - 6); x.lineTo(ex - 6, ey + 6); x.stroke();
    spaa.innerHTML = `<b>${c.length ? 'ca. ' + Math.round(M / 10) * 10 + ' m' : '?'}</b> ${dom(nett(c), b)}`;
  }
  function tegn(tving) {
    if (slutt) return; const ho = $('.skhoved'), hoy = R.H > R.B, ny = Math.floor(Math.min((ho.clientWidth - (hoy ? 116 : 8)) / R.B, (ho.clientHeight - (hoy ? 6 : $('.skside').offsetHeight + 15)) / R.H, 56)); if (ny > 8 && ny !== r) { r = ny; tving = true; } nettEl.style.cssText = `width:${R.B * r}px;height:${R.H * r}px;--r:${r}px`;
    const nc = JSON.stringify(c), nh = JSON.stringify(hg); if (tving || nc !== sisteC) { sisteC = nc; nettEl.innerHTML = farkostHtml(R, c, r, figur); setTimeout(skisse, 20); }
    if (tving || nh !== sisteH) { sisteH = nh; const v = (haugEl.clientWidth - 8) / Math.max(4, Math.ceil(hg.length / 2)), hh = (haugEl.clientHeight - 6) / 2; haugEl.style.setProperty('--n', Math.max(4, Math.ceil(hg.length / 2))); haugEl.innerHTML = hg.map(([nr, id]) => { const [w, h] = maal(id, R.fram), s = Math.min(v * .86 / w, hh * .84 / h, 60); return `<button type="button" data-nr="${nr}" aria-label="${DELER[id].n}" style="--v:${(nr * 47 % 25) - 12}deg">${delHtml(id, s, R.fram)}</button>`; }).join(''); }
    tall.textContent = `${c.length} av ${MAKS}`; rull.classList.toggle('paa', teip); nettEl.classList.toggle('teiper', teip); rull.disabled = !!m && !m.te && !c.some(q => q[4]);
    if (m) { grav.textContent = `Grav (${m.g})`; grav.disabled = !m.g; klar.textContent = m.ok ? 'Klar! Vent litt' : 'Klar!'; klar.classList.toggle('paa', !!m.ok); stjel.hidden = !m.r || !!m.kl || !m.st?.length; }
  }
  function visRan() {
    const paa = m?.r && !m.kl && m.st?.length && !slattAv; if (!paa) { ran.hidden = true; ranNr = ''; return; } const sek = Math.ceil((m.vs || 0) / 1000), n = JSON.stringify([m.st, sek, valgt]); if (n === ranNr) return; const topp = ran.querySelector('.skliste')?.scrollTop || 0; ranNr = n; ran.hidden = false; const v = valgt && m.st.find(q => q[0] === valgt);
    const kort = ([p, s, met], str) => { const q = hj.spiller(p); return `<div class="skmini" style="width:${R.B * str}px;height:${R.H * str}px">${farkostHtml(R, lesBygg({ c: s }).c, str, hj.figur(q?.fig || 0))}</div><b>${hj.esc(q?.navn || '')}</b><span>${met} m</span>`; };
    ran.innerHTML = `<h2>${v ? 'Hvilken del tar du?' : 'Skrottyven!'}</h2><p>${sek ? `De bakerste stjeler først. Din tur om ${sek}` : v ? 'Trykk på en del. Teipede deler sitter fast.' : 'Velg hvem du vil stjele fra.'}</p>${v ? `<div class="skoffer">${kort(v, Math.floor(Math.min((rot.clientWidth - 40) / R.B, (rot.clientHeight - 230) / R.H, 62)))}</div>` : `<div class="skliste">${m.st.map(q => `<button type="button" data-p="${hj.esc(q[0])}">${kort(q, 15)}</button>`).join('')}</div>`}<button type="button" class="skhopp">${v ? 'Tilbake' : 'Nei takk, jeg bygger videre'}</button>`; const l = ran.querySelector('.skliste'); if (l) l.scrollTop = topp;
  }
  ran.addEventListener('click', e => {
    if (e.target.closest('.skhopp')) { if (valgt) valgt = null; else slattAv = true; return visRan(); } const p = e.target.closest('[data-p]'); if (p) { valgt = p.dataset.p; return visRan(); }
    const d = e.target.closest('.skoffer [data-nr]'); if (!d) return; if (m.vs) return; const nr = +d.dataset.nr, v = m.st.find(q => q[0] === valgt), q = v && lesBygg({ c: v[1] }).c.find(q => q[0] === nr); if (!q || q[4]) return hj.vibrer(80); send({ k: [valgt, nr] }); hj.vibrer([30, 40, 30]); si(`Du tok ${DELER[q[1]].n.toLowerCase()} fra ${hj.spiller(valgt)?.navn || ''}!`); valgt = null; slattAv = true; visRan();
  });
  return {
    ramme(n) {
      if (n.h) { if (n.h.t === 'ranet') { si(`${n.h.av} stjal ${(DELER[n.h.id]?.n || 'en del').toLowerCase()} fra deg!`, 1); hj.vibrer([80, 50, 80]); } return; }
      const venter = !!m && grep !== null && n.i !== grep && performance.now() < ventTil; m = venter ? { ...n, ok: m.ok, g: m.g, te: m.te } : n; if (!venter && !drag) { const b = lesBygg(n); hg = b.h; c = b.c; } if (!drag) tegn(); visRan();
    }, slutt() { slutt = true; clearTimeout(tipsT); },
  };
}
