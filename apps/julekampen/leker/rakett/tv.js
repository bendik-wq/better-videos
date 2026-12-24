// Teksten, lydene og 2D-utgaven av Nissens rakett.
import { FERDIG, FLUKT, STEDER, STJERNE, ganger, skriv, tidVed } from './fart.js';
const HOYDE = m => Math.min(1, tidVed(Math.max(1, m)) / FERDIG), FARGE = ['#e8364c', '#3f7be0', '#ffb01f', '#21a366', '#9a56dc', '#ff7a3c', '#e2579f', '#18a3b8'];
const ORD = { 1.5: 'Gjennom skyene!', 2: 'Der er nordlyset!', 3: 'Forbi månen!', 4: 'Se, julekuler!', 5: 'Julestjernen er rett foran!' };
const RAKETT = '<svg viewBox="0 0 40 56"><path d="M12 42 8 55l7-4 5 5 5-5 7 4-4-13z" fill="#ff9a2a"/><path d="M9 30 1 44l9-2zM31 30l8 14-9-2z" fill="#ffc928"/><path d="M20 0c9 8 12 18 11 30l-2 13H11L9 30C8 18 11 8 20 0z" fill="#d42a38"/><path d="M9.200 25h21.600l-.4 7H9.600z" fill="#fff6e4"/><circle cx="20" cy="17" r="5" fill="#ffe08a" stroke="#8f5f14" stroke-width="2"/></svg>';

// Motoren: brus gjennom et filter og en dyp brumming under. Den må holdes i gang fra hver ramme, så den dør ut av seg selv når turen er over.
function motor(N, lyd, v, styrke) {
  const b = lyd.buss?.(); if (!b) return; const { c, ut } = b, t = c.currentTime; let q = N.motor;
  if (!q) {
    const n = c.sampleRate * 2, buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0); for (let i = 0, y = 0; i < n; i++) d[i] = y = y * .93 + (Math.random() * 2 - 1) * .32;
    const s = c.createBufferSource(), o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(), og = c.createGain(); s.buffer = buf; s.loop = true; f.type = 'lowpass'; f.Q.value = 1.4; g.gain.value = 0; o.type = 'sawtooth'; og.gain.value = .16; s.connect(f).connect(g).connect(ut); o.connect(og).connect(f); s.start(); o.start(); s.stop(t + 45); o.stop(t + 45); q = N.motor = { f, g, o };
  }
  q.f.frequency.setTargetAtTime(140 + 1100 * v, t, .15); q.o.frequency.setTargetAtTime(34 + 52 * v, t, .2); q.g.gain.cancelScheduledValues(t); q.g.gain.setTargetAtTime(styrke, t, .06); q.g.gain.setTargetAtTime(0, t + .45, .12);
}

// --- 2D: en rakett som peker mot høyre, tegnet rundt origo. s er piksler per meter ---
function rakett2d(c, s, ild, t) {
  c.save(); c.scale(s, s); c.lineWidth = .16; c.strokeStyle = '#2a1016';
  if (ild > 0) for (const [l, b, f] of [[5.2, 1.15, '#ff6a1e'], [3.6, .8, '#ffc928'], [2, .45, '#fff6d8']]) { const L = l * ild * (.9 + .14 * Math.sin(t * 43 + l)); c.fillStyle = f; c.beginPath(); c.moveTo(-6.6, -b); c.quadraticCurveTo(-7 - L * .6, -b * .9, -7 - L, 0); c.quadraticCurveTo(-7 - L * .6, b * .9, -6.6, b); c.closePath(); c.fill(); }
  c.fillStyle = '#ffc928'; for (const v of [-1, 1]) { c.beginPath(); c.moveTo(-3.6, 1.3 * v); c.quadraticCurveTo(-5, 3.4 * v, -7.3, 3.5 * v); c.lineTo(-5.9, 1.3 * v); c.closePath(); c.fill(); c.stroke(); }
  c.fillStyle = '#8a5a20'; c.beginPath(); c.moveTo(-5.6, -1); c.lineTo(-7, -1.3); c.lineTo(-7, 1.3); c.lineTo(-5.6, 1); c.fill(); c.stroke();
  const krop = () => { c.beginPath(); c.moveTo(-5.9, -1.15); c.quadraticCurveTo(-1, -2.1, 4.6, -1.25); c.quadraticCurveTo(7.4, -.8, 8, 0); c.quadraticCurveTo(7.4, .8, 4.6, 1.25); c.quadraticCurveTo(-1, 2.1, -5.9, 1.15); c.closePath(); }; krop(); c.fillStyle = '#d42a38'; c.fill(); c.save(); c.clip();
  c.fillStyle = '#fff3da'; c.fillRect(-3.2, -3, 1.7, 6); c.fillRect(1.3, -3, 1.7, 6); c.fillStyle = '#ffc928'; for (const x of [-3.4, -1.6, 1.1, 2.9, 5.3]) c.fillRect(x, -3, .3, 6); c.fillStyle = '#ffffff22'; c.fillRect(-7, -1.5, 16, .7); c.fillStyle = '#00000033'; c.fillRect(-7, .7, 16, 2); c.restore(); krop(); c.stroke();
  for (const x of [-4.4, -.2, 4.2]) { c.beginPath(); c.arc(x, .1, .62, 0, 7); c.fillStyle = '#ffe08a'; c.fill(); c.strokeStyle = '#8f5f14'; c.lineWidth = .22; c.stroke(); } c.restore();
}
const sno = (c, x, y, r) => { c.fillStyle = '#f4f8ff'; c.beginPath(); c.ellipse(x, y, r * 1.25, r * .62, 0, Math.PI, 0); c.fill(); };
function svart2d(c, x, y, s, t) { // et sotete fjes med store hvite øyne
  c.fillStyle = '#15121d'; c.beginPath(); c.arc(x, y, s * .43, 0, 7); c.fill(); c.strokeStyle = '#4a4458'; c.lineWidth = s * .035; c.stroke(); for (let i = -1; i < 2; i++) { c.beginPath(); c.moveTo(x + i * s * .13, y - s * .4); c.lineTo(x + i * s * .2, y - s * .56); c.stroke(); }
  for (const v of [-1, 1]) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x + v * s * .15, y - s * .05, s * .11, 0, 7); c.fill(); c.fillStyle = '#15121d'; c.beginPath(); c.arc(x + v * s * .15 + Math.sin(t * 2) * s * .03, y - s * .04, s * .045, 0, 7); c.fill(); } c.strokeStyle = '#fff'; c.lineWidth = s * .035; c.beginPath(); c.arc(x, y + s * .26, s * .1, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
}
function skilt2d(c, x, y, b, navn, sum, farge) { // navn og sum, midtstilt under en figur
  const f = Math.max(12, Math.min(21, b * .19)); c.font = `800 ${f}px Figtree,sans-serif`; const B = Math.min(b, Math.max(c.measureText(navn).width, sum ? c.measureText(sum).width * 1.25 : 0) + f), h = f * (sum ? 2.5 : 1.45); c.fillStyle = farge; c.beginPath(); c.roundRect(x - B / 2, y, B, h, f * .5); c.fill(); const lys = farge === '#ffc928'; c.fillStyle = lys ? '#3a1804' : '#fff'; c.fillText(navn, x, y + f * .75, B - f * .5); if (sum) { c.font = `400 ${f * 1.15}px 'Titan One',sans-serif`; if (farge === '#10143cee') c.fillStyle = '#ffc928'; c.fillText(sum, x, y + f * 1.85, B - f * .4); }
}

export default {
  musikk: 'rom',
  spor: () => ({ topp: '<h2>Sats på mobilen! Hvor høyt tør du?</h2><div class="avgang"><small>Avgang</small><b>9</b></div>', ned: `<div class="maaler"><i></i>${STEDER.slice(1).map(([m]) => `<b style="--y:${HOYDE(m)}">${m < STJERNE ? '×' + m : '★'}</b>`).join('')}<span class="her">${RAKETT}</span></div>` }),
  // Klokka i hjørnet teller ned til en frist som aldri nås, og ville bare røpet noe som ikke stemmer. Avgangen har sin egen nedtelling.
  klar(el, S, hj) { document.getElementById('klokke')?.remove(); el.classList.toggle('flat', !hj.tre); },
  ramme(m, S, hj) {
    const N = hj.minne, l = hj.lyd, rot = hj.q('.lek-rakett'), h2 = hj.q('.lektopp h2'), av1 = hj.q('.avgang b'), ma = hj.q('.maaler'); if (!rot || !h2) return; const navn = p => hj.esc(hj.spiller(p)?.navn || ''), mg = ganger(m.u), v = (mg - 1) / 5;
    const si = (html, kl = '') => { const t = html + kl; if (N.sa !== t) { N.sa = t; if (html) h2.innerHTML = html; h2.className = html ? kl : 'borte'; } }, ord = (html, sek, kl) => { N.ord = [html, m.t + sek * 1000, kl]; };
    if (N.f !== m.f) { N.f = m.f; rot.dataset.f = m.f; if (m.f === 'ned') N.sek = 0; }
    const R = Object.entries(m.r), med = R.filter(([, r]) => r[0] > 0 && !r[1]), av = R.filter(([, r]) => r[1]);
    if (m.f === 'sats') { const s = Math.ceil(m.om / 1000); si('Sats på mobilen! Hvor høyt tør du?'); if (N.om !== s) { N.om = s; av1.textContent = s; av1.parentNode.classList.toggle('snart', s <= 3); if (s <= 3 && s) l.tikk?.(); } }
    if (m.f === 'ned') { si(''); const s = 1 + Math.floor(m.u / 1000); if (s !== N.sek && s < 4) { N.sek = s; l.gong?.(); l.dunk?.(); l.klokke(60 + s * 5, 0, 1, .2); } motor(N, l, .02 + m.u / 9000, .05 + m.u / 3000 * .09); }
    if (m.f === 'fly') {
      motor(N, l, v * .9 + .1, (m.x > 5 && Math.random() < .3 ? .05 : .15) + .1 * v); if (m.u < 1900) si('Hopp av før det smeller!'); else if (N.ord && m.t < N.ord[1]) si(N.ord[0], N.ord[2]); else si(m.sist && m.pott && med.length ? `Smeller det nå, får ${navn(m.sist)} <b>${hj.tall(m.pott)}</b>!` : '');
      const hel = [1.5, 2, 3, 4, 5].filter(x => mg >= x).pop() || 0; if (hel && hel !== N.hel) { N.hel = hel; ord(ORD[hel], 1.7, 'gull'); if (hel >= 2) { const g = 60 + [0, 0, 0, 5, 9, 12][hel]; [0, 4, 7, 12].forEach((x, i) => l.klokke(g + x, i * .06, 1.4, .13)); l.bjelle?.(); } }
      if (med.length === 1 && N.med > 1) { ord(`Bare ${navn(med[0][0])} er igjen!`, 2.2, ''); l.hjerte?.(); l.klokke(57, .1, 1.2, .16); } N.med = med.length; // nå er alle øyne på én
      if (mg > 3 && m.t > (N.hj || 0)) { N.hj = m.t + 900 - 420 * v; l.hjerte?.(); }
    }
    if (N.av !== av.length) { N.av = av.length; ma.querySelectorAll('.fig1').forEach(e => e.remove()); const rad = []; for (const [p, r] of av.sort((a, b) => a[1][1] - b[1][1])) { const s = hj.spiller(p); if (!s) continue; const y = HOYDE(r[1]), n = rad.filter(q => Math.abs(q - y) < .085).length; rad.push(y); ma.insertAdjacentHTML('beforeend', `<span class="fig1" style="--y:${y};--n:${n}">${hj.figur(s.fig)}</span>`); } }
    ma.style.setProperty('--h', HOYDE(m.til || (['fly', 'smell'].includes(m.f) ? mg : 1)).toFixed(3));
    for (const h of m.h) {
      if (h.t === 'sats') { l.sjetong?.(); l.klokke(67 + h.i * 5, .06, .5, .14); }
      if (h.t === 'opp') { l.rakett?.(); l.stoy({ l: 1.6, f: 300, til: 2400, v: .3, type: 'lowpass' }); }
      if (h.t === 'av' && m.t > (N.avl || 0)) { N.avl = m.t + 120; l.sus?.(); [0, 7, 12].forEach((x, i) => l.klokke(72 + Math.round(h.m * 2) + x, i * .07, .8, .15)); l.stoy({ t: .35, l: .25, f: 900, til: 300, v: .16, type: 'lowpass' }); }
      if (h.t === 'ball' && m.t > (N.ball || 0)) { N.ball = m.t + 160; l.sus2?.(); hj.om(FLUKT / 1000, () => { l.splatt?.(); l.glid(150, 60, { l: .16, v: .16, type: 'square' }); }); }
      if (h.t === 'smell') { l.eksplosjon?.(); l.glid(90, 24, { l: .9, v: .5, type: 'sine' }); l.stoy({ l: 1.3, f: 3200, til: 90, v: .5, type: 'lowpass' }); hj.om(.45, () => { l.oi?.(); for (let i = 0; i < 6; i++) l.klokke(96 - i * 5, i * .08, .3, .08); }); if (m.pott) hj.om(2, () => { l.mynter?.(); l.jubel?.(); }); si('Pang!'); }
      if (h.t === 'mal') { l.gull?.(); l.tada?.(); l.jubel?.(); l.glitter?.(); hj.om(1, () => l.applaus?.(3)); hj.om(.6, () => l.mynter?.()); }
      if (h.t === 'tom') hj.om(1.75, () => { if (m.til < STJERNE) { l.eksplosjon?.(); l.glid(90, 24, { l: .9, v: .45, type: 'sine' }); } else { l.tada?.(); l.glitter?.(); } });
    }
    if (m.f === 'smell') { const n = med.length; si(m.u > 2100 && m.pott && m.sist ? `Sistemann ${navn(m.sist)} får <b>${hj.tall(m.pott)}</b>!` : m.u < 450 ? 'Pang!' : n === 1 ? `${navn(med[0][0])} ble med i smellet!` : `${n} ble med i smellet!`, m.u > 2100 && m.pott ? 'gull' : ''); }
    if (m.f === 'mal') si('Julestjernen! Seks ganger innsatsen!', 'gull');
    if (m.f === 'tom') { si(m.u < 1750 ? 'Alle er av! Hvor langt kommer den?' : m.til < STJERNE ? `Den smalt på ×${skriv(m.til)}!` : 'Den kom helt til Julestjernen!'); if (m.u < 1750) motor(N, l, HOYDE(m.til), .15); }
  },
  tegn2d(c, W, H, m, S, hj, dt, siden) {
    const N = hj.minne, F = S.fase === 'fasit', X = S.fasit, t = performance.now() / 1000, f = F ? 'fasit' : m.f, u = F ? 0 : m.u + siden * 1000, k = Math.min(W / 1180, H / 560), nb = x => hj.tall(x), sp = p => hj.spiller(p), rekke = S.spor.lek.rekke.filter(sp), r = F ? Object.fromEntries(rekke.map(p => [p, X.r[p] || [0, 0, 0]])) : m.r, n = rekke.length;
    const mg = f === 'fly' ? ganger(u) : F ? X.m : m.til || 1, tomS = f === 'tom' && u > 1750, mv = f === 'tom' ? m.ved + (m.til - m.ved) * Math.min(1, u / 1700) : mg, hoy = ['sats', 'ned', 'fasit'].includes(f) ? 0 : HOYDE(mv), smalt = f === 'smell' || (tomS && m.til < STJERNE), framme = f === 'mal' || (tomS && m.til >= STJERNE), eT = f === 'tom' ? (u - 1750) / 1000 : u / 1000;
    c.textAlign = 'center'; c.textBaseline = 'middle'; const g = c.createLinearGradient(0, 0, 0, H), blande = (a, b, x) => a.map((q, i) => Math.round(q + (b[i] - q) * x)); g.addColorStop(0, `rgb(${blande([16, 22, 62], [6, 5, 26], hoy)})`); g.addColorStop(1, `rgb(${blande([58, 68, 150], [40, 20, 70], hoy)})`); c.fillStyle = g; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) { const x = (i * 397 + 40) % W, y = ((i * 211) % H + hoy * H * (1 + i % 3)) % H; c.globalAlpha = (.25 + .5 * hoy) * (.6 + .4 * Math.sin(t * 2 + i)); c.fillStyle = i % 5 ? '#fff' : '#ffe6a8'; c.beginPath(); c.arc(x, y, (1 + i % 3 * .6) * k, 0, 7); c.fill(); } c.globalAlpha = 1;
    // Reisen: skyer, nordlys, måne, kuler og stjernen kommer nedover bildet i den rekkefølgen man passerer dem
    const Y = h => H * .45 - (h - hoy) * H * 3.2, flat = ['sats', 'ned', 'fasit'].includes(f);
    if (!flat) {
      for (let i = 0; i < 5; i++) { c.strokeStyle = ['#3fe08c55', '#59c8ff44', '#a86bff44'][i % 3]; c.lineWidth = 34 * k; c.beginPath(); for (let x = -40; x <= W + 40; x += 40) c.lineTo(x, Y(HOYDE(2.3)) + i * 40 * k + Math.sin(x * .006 + t * .6 + i) * 46 * k); c.stroke(); }
      { const y = Y(HOYDE(3)), x = W * .66, R = 88 * k; c.fillStyle = '#ffe9b5'; c.beginPath(); c.arc(x, y, R, 0, 7); c.fill(); c.fillStyle = '#e9c67f'; for (const [a, b, q] of [[-.35, -.3, .2], [.3, .1, .26], [-.15, .45, .15]]) { c.beginPath(); c.arc(x + a * R, y + b * R, q * R, 0, 7); c.fill(); } }
      [[.2, 3.8, '#e8364c', 46], [.8, 4.2, '#2f6fd6', 60], [.42, 4.7, '#1d8a5b', 38], [.88, 5, '#ffc928', 44]].forEach(([x, h, fa, R]) => { const y = Y(HOYDE(h)); c.fillStyle = fa; c.beginPath(); c.arc(x * W, y, R * k, 0, 7); c.fill(); c.fillStyle = '#ffffff55'; c.beginPath(); c.ellipse(x * W - R * k * .35, y - R * k * .35, R * k * .24, R * k * .14, -.7, 0, 7); c.fill(); c.fillStyle = '#ffe08a'; c.fillRect(x * W - 7 * k, y - R * k - 9 * k, 14 * k, 11 * k); });
      for (let i = 0; i < 12; i++) { const h = HOYDE(1.12) + (i % 6) * .032, y = Y(h) * 1 + (i % 3) * 30 * k, x = (i * 263 + 80) % W; c.fillStyle = '#e9efffcc'; for (const [a, b, q] of [[0, 0, 44], [48, 9, 32], [-46, 11, 30], [14, -24, 30]]) { c.beginPath(); c.arc(x + a * k, y + b * k, q * k, 0, 7); c.fill(); } }
    }
    const stjerne = (x, y, R) => { c.save(); c.translate(x, y); c.rotate(Math.sin(t) * .08); const s = c.createRadialGradient(0, 0, 0, 0, 0, R * 2.6); s.addColorStop(0, '#ffdf7acc'); s.addColorStop(1, '#ffb01f00'); c.fillStyle = s; c.fillRect(-R * 3, -R * 3, R * 6, R * 6); c.fillStyle = '#ffc928'; c.strokeStyle = '#fff1c0'; c.lineWidth = R * .08; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? R * .48 : R; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.closePath(); c.fill(); c.stroke(); c.restore(); };
    if (framme) stjerne(W * .68, H * .3, (90 + 70 * Math.min(1, eT)) * k); else if (!flat) stjerne(W * .9, H * .17, (16 + 44 * hoy * hoy) * k);
    if (flat) { c.fillStyle = '#dbe6fb'; c.beginPath(); c.ellipse(W / 2, H * 1.12, W * .75, H * .36, 0, 0, 7); c.fill(); }
    const ikon = (p, x, y, s, v = 0) => { c.save(); c.translate(x, y); c.rotate(v); c.drawImage(hj.ikon(sp(p).fig), -s / 2, -s / 2, s, s); c.restore(); };
    if (F) { // de sotete i snøhauger til venstre, de andre til høyre, best først
      const L = [...rekke].sort((a, b) => sp(b).pluss - sp(a).pluss), ned = L.filter(p => X.ned.includes(p)), oppe = L.filter(p => !X.ned.includes(p)), alle = [...ned.reverse(), ...oppe], per = Math.min(10, Math.ceil(alle.length / Math.ceil(alle.length / 10))), b = Math.min(150 * k, W * .94 / per), s = b * .74; if (X.utfall === 'mal') stjerne(W / 2, H * .24, 74 * k);
      alle.forEach((p, i) => { const q = Math.floor(i / per), iR = Math.min(per, alle.length - q * per), x = W / 2 + (i % per - (iR - 1) / 2) * b, y = H * (alle.length > per ? .42 : .58) + q * b * 1.25, a = sp(p), n_ = X.ned.includes(p); if (n_) { svart2d(c, x, y, s, t + i); sno(c, x, y + s * .5, s * .5); } else ikon(p, x, y - Math.abs(Math.sin(t * 5 + i)) * (a.pluss > 0 ? 12 * k : 0), s); skilt2d(c, x, y + s * .55, b * .96, a.navn, a.pluss ? (a.pluss > 0 ? '+' : '−') + nb(Math.abs(a.pluss)) : '', n_ ? '#b8142a' : p === oppe[0] && a.pluss > 0 ? '#ffc928' : '#10143cee'); }); return;
    }
    // Raketten med dem som sitter på, og fallskjermene til dem som har hoppet
    const sR = 30 * k, rist = f === 'fly' ? (1 + (mv - 1) * 1.1 + m.x * .12) * k : f === 'ned' ? u / 3000 * 2 * k : 0, rx = W * .47 + Math.sin(t * 71) * rist, ry = (flat ? H * .5 : H * .56) + Math.sin(t * 83) * rist, VI = -.46, co = Math.cos(VI), si = Math.sin(VI), borte = N.borte ||= {}, fra = N.fra2 ||= {}, inne = rekke.filter(p => r[p] && r[p][0] && !r[p][1]), av = rekke.filter(p => r[p]?.[1] && !(f === 'mal' && r[p][1] >= STJERNE)).sort((a, b) => r[a][1] - r[b][1]), sF = Math.min(2.3 * sR, 9.2 * sR / Math.max(1, n));
    const plass = p => { const i = rekke.indexOf(p), a = (-(i - (n - 1) / 2) * Math.min(1.5, 8.6 / Math.max(1, n - 1))) * sR - .3 * sR, b = -1.75 * sR - sF * .42; return [rx + a * co - b * si, ry + a * si + b * co]; };
    if (!smalt) { c.save(); c.translate(rx, ry); c.rotate(VI); rakett2d(c, sR, f === 'sats' ? 0 : f === 'ned' ? .2 + u / 6000 : framme ? .5 : 1 + hoy * .5, t); c.restore(); inne.forEach(p => { const [x, y] = plass(p); ikon(p, x, y - (f === 'sats' ? Math.abs(Math.sin(t * 5 + rekke.indexOf(p))) * 6 * k : 0), sF, VI * .5); if (n <= 14 && f !== 'mal') { const fs = Math.max(11, 13 * k); c.font = `800 ${fs}px Figtree,sans-serif`; c.save(); c.translate(x + 1.4 * sR * -si * -1.15, y + 1.5 * sR); c.rotate(VI); const b = Math.min(1.45 * sR * (n > 8 ? .8 : 1), c.measureText(sp(p).navn).width + 10); c.fillStyle = '#10143cdd'; c.beginPath(); c.roundRect(-b / 2, -fs * .7, b, fs * 1.4, 5); c.fill(); c.fillStyle = '#fff'; c.fillText(sp(p).navn, 0, 0, b - 6); c.restore(); } }); }
    else { const e = Math.min(1, eT * 2.2); for (const [q, fa] of [[250, '#ff6a1e'], [190, '#ffb01f'], [120, '#fff1c0']]) { c.globalAlpha = Math.max(0, 1 - eT * .75); c.fillStyle = fa; c.beginPath(); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, R = q * k * e * (i % 2 ? .62 : 1) * (.9 + .1 * Math.sin(i * 7)); c.lineTo(rx + Math.cos(a) * R, ry + Math.sin(a) * R); } c.closePath(); c.fill(); } c.globalAlpha = 1; for (let i = 0; i < 16; i++) { const a = i * 2.4, R = (60 + 330 * Math.min(1, eT)) * k; c.save(); c.translate(rx + Math.cos(a) * R, ry + Math.sin(a) * R * .7 + eT * eT * 60 * k); c.rotate(eT * 5 + i); c.fillStyle = i % 3 ? '#d42a38' : '#fff3da'; c.fillRect(-16 * k, -5 * k, 32 * k, 10 * k); c.restore(); } }
    const per = Math.max(3, Math.ceil(Math.max(av.length, 4) / Math.ceil(av.length / 6 || 1))), bA = Math.min(120 * k, W * .5 / per), sA = bA * .56;
    av.forEach((p, i) => { const q = Math.floor(i / per), mx = W - bA * .62 - (i % per) * bA - (q % 2) * bA * .4, my = H - 58 * k - q * bA * 1.35 + Math.sin(t * 1.5 + i) * 5 * k, b = borte[p] ||= { t }, e = Math.min(1, (t - b.t) / 1.1), o = b.fra ||= plass(p), x = o[0] + (mx - o[0]) * e, y = o[1] + (my - o[1]) * e - Math.sin(e * Math.PI) * 70 * k; c.fillStyle = FARGE[rekke.indexOf(p) % 8]; c.strokeStyle = '#ffffff99'; c.lineWidth = 1.5 * k; c.beginPath(); c.ellipse(x, y - sA * .85, sA * .75, sA * .55, 0, Math.PI, 0); c.fill(); for (const v of [-.7, 0, .7]) { c.beginPath(); c.moveTo(x + v * sA, y - sA * .85); c.lineTo(x, y - sA * .2); c.stroke(); } ikon(p, x, y, sA); skilt2d(c, x, y + sA * .45, bA * .97, sp(p).navn, '+' + nb(r[p][2] - r[p][0] + (m.sist === p && f === 'smell' && eT > 2 ? m.pott : 0)), m.sist === p && f !== 'mal' ? '#ffc928' : '#10143cee'); });
    if (smalt && f === 'smell') inne.forEach((p, i) => { const bB = Math.min(118 * k, W * .5 / Math.max(3, inne.length)), e = Math.min(1, eT / 1.3), x = rx + (bB * .62 + i * bB - rx) * e, y = ry + (H - 60 * k - ry) * e - Math.sin(e * Math.PI) * 110 * k; svart2d(c, x, y, bB * .56, t + i); if (e >= 1) skilt2d(c, x, y + bB * .28, bB * .97, sp(p).navn, '−' + nb(r[p][0]), '#b8142a'); });
    if (f === 'sats') { const L = rekke.filter(p => r[p] && !r[p][0]), b = Math.min(110 * k, W * .9 / Math.max(1, L.length)); L.forEach((p, i) => { const x = W / 2 + (i - (L.length - 1) / 2) * b, y = H * .86; ikon(p, x, y, b * .6); if (L.length < 15) skilt2d(c, x, y + b * .32, b * .96, sp(p).navn, '', '#10143cee'); }); }
    // Tallet: størst av alt
    const ord = f === 'ned' ? String(3 - Math.min(2, Math.floor(u / 1000))) : f === 'sats' ? '' : '×' + skriv(mv); if (ord) { const st = (f === 'ned' ? 210 : 116 + 26 * hoy) * k; c.save(); c.translate(f === 'ned' ? W * .17 : 34 * k, f === 'ned' ? H * .42 : 84 * k); c.textAlign = f === 'ned' ? 'center' : 'left'; if (f === 'fly') c.translate(Math.sin(t * 61) * hoy * 3 * k, Math.sin(t * 53) * hoy * 3 * k); if (smalt) c.rotate(.05); c.font = `400 ${st}px 'Titan One',sans-serif`; c.lineJoin = 'round'; c.lineWidth = st * .13; c.strokeStyle = '#2a0a10'; c.strokeText(ord, 0, 0); c.fillStyle = smalt ? '#ff4a3a' : `hsl(${50 - 34 * hoy} 100% ${62 - 6 * hoy}%)`; c.fillText(ord, 0, 0); c.restore(); }
    if (smalt && eT < .35 && !hj.rolig) { c.globalAlpha = 1 - eT / .35; c.fillStyle = '#fffaf0'; c.fillRect(0, 0, W, H); c.globalAlpha = 1; } fra.f = f;
  },
  fasit(S, hj) {
    const f = S.fasit, navn = p => hj.esc(hj.spiller(p)?.navn || ''), b = hj.beste().filter(p => p.pluss > 0)[0], n = f.fram.length;
    f.ned.forEach((_, i) => hj.om(.8 + i * Math.min(.26, 1.3 / f.ned.length), () => { hj.lyd.dunk?.(); hj.lyd.stoy({ l: .25, f: 1400, til: 300, v: .2, type: 'lowpass' }); })); if (b) hj.om(3, () => hj.lyd.mynter?.());
    const mest = b ? `${hj.esc(b.navn)} ${f.utfall === 'smell' ? 'fikk mest' : 'tjente mest'}: <b>+${hj.tall(b.pluss)}</b>` : 'Ingen rakk å hoppe av!';
    const topp = f.utfall === 'mal' ? `Helt til Julestjernen! ${n > 1 ? `${n} fikk` : `${navn(f.fram[0])} fikk`} seks ganger innsatsen` : f.utfall === 'smell' ? `Det smalt på ×${skriv(f.m)}! ${mest}` : f.m < STJERNE ? `Alle kom seg av! Raketten smalt på ×${skriv(f.m)}` : 'Alle hoppet av, men raketten kom helt fram!';
    return { topp: `<h2>${topp}</h2>`, ned: '' };
  },
};
