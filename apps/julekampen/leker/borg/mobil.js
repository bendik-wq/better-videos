// Mobilen: bygg borgen med fingeren, og skyt på den neste i ringen med sprettert. Fysikken er den samme som på serveren, så svaret kommer med en gang.
import { TYPER, HYLLE, AMMO, PENGER, MAKS, RUTE, ENKLE, lesPlan, planTekst, fraPlan, pakkUt, pakk, land, fallSammen, vakler, pris, ramme, verdi } from './fysikk.js';
import { tegnKloss, tegnSprettert, tegnSti, tegnBorg, Biter, SPLINT } from './tegn.js';
import { Avspiller } from './regi.js';
const klem = (x, a, b) => Math.min(b, Math.max(a, x)), r3 = x => Math.round(x * 1000) / 1000, ORD = ['lett og rask', 'spretter videre', 'tung og treig'], KONGEPOENG = 459, UTENFOR = ['k', 16, 3, 0];

export default {
  start(rot, S, hj) {
    rot.innerHTML = `<div class="hode"><div class="ord"><h2></h2><p></p></div><div class="pung"><b></b><span></span></div></div>
      <div class="felt"><canvas></canvas><div class="sagt"></div><div class="smell"></div><button class="knapp reparer" hidden>Reparer borgen<small>Bare én gang</small></button></div>
      <div class="hylle">${HYLLE.map(t => `<button data-t="${t}"><canvas width="112" height="76"></canvas><b>${TYPER[t].navn}</b><i>${TYPER[t].pris} kr</i></button>`).join('')}</div>
      <div class="rad"><button class="knapp stille meg">Bygg for meg</button><button class="knapp ferdig">Ferdig!</button></div>`;
    const q = s => rot.querySelector(s), h2 = q('h2'), pe = q('.ord p'), pung = q('.pung'), felt = q('.felt'), cv = q('.felt canvas'), c = cv.getContext('2d'), sagt = q('.sagt'), smell = q('.smell'), rep = q('.reparer'), hylle = q('.hylle'), rad = q('.rad'), ferdig = q('.ferdig');
    let m = null, nokkel = '', rort = false, sisteP = '', plan = [UTENFOR], skjev = [], drag = null, W = 0, H = 0, sist = 0, raf = 0, forslag = Math.floor(Math.random() * ENKLE.length), klar = false, cam = null, visning = 'bygg', hjem = null, mal = null, dragS = null, sikt = null, forrige = null, skutt = 0, hjemSkutt = false, foerH = 0, foerM = 0, dommen = 0, ro = 0, nyhet = '', kongeP = 0; const biter = new Biter();
    const navn = p => hj.spiller(p)?.navn || 'noen', sett = (e, t) => { if (e.textContent !== t) e.textContent = t; }, si = (t, kl = '') => { sett(sagt, t); sagt.className = 'sagt ' + kl; }, rop = (t, kl = '') => { smell.textContent = t; smell.className = 'smell'; void smell.offsetWidth; smell.className = 'smell na ' + kl; };
    hylle.querySelectorAll('button').forEach(b => { const x = b.querySelector('canvas').getContext('2d'), t = b.dataset.t, o = TYPER[t]; x.translate(56, t === 'f' ? 48 : 38); tegnKloss(x, t, Math.min(104 / o.b, 66 / o.h)); });

    // --- Kameraet: (x, y) er midt i bildet, k er piksler per enhet ---
    const X = x => W / 2 + (x - cam.x) * cam.k, Y = y => H / 2 - (y - cam.y) * cam.k, verdenX = px => (px - W / 2) / cam.k + cam.x, verdenY = py => cam.y - (py - H / 2) / cam.k;
    const naer = () => { const k = Math.min(W / 9.7, (H - 34) / (H < 330 ? 9.5 : 10)); return { x: 0, y: (H / 2 - 30) / k, k }; }, vid = () => { const k = W / 17.3; return { x: -3.95, y: H * .2 / k, k }; };

    // --- Bygging ---
    const igjen = () => PENGER - pris(plan), antall = () => plan.length - 1;
    function endret(send = true) {
      skjev = vakler(plan); const kr = igjen(), n = antall(); hylle.querySelectorAll('button').forEach(b => b.classList.toggle('dyr', TYPER[b.dataset.t].pris > kr || n >= MAKS)); pung.querySelector('b').textContent = kr; pung.querySelector('span').textContent = 'kr igjen';
      const v = new Avspiller(plan.map(fraPlan), true); v.spol(150); const s = pakk(v.v); kongeP = Math.round(KONGEPOENG * verdi(s, s).konge / 10) * 10; const kg = plan.find(p => p[0] === 'k');
      if (!n) si('Dra klosser opp på tomta'); else if (skjev.length) si('Den vakler!', 'feil'); else if (kg[2] <= 3) si('Løft kongen opp i borgen'); else si('Den står støtt', 'bra'); if (send) { rort = true; hj.send({ b: planTekst(plan) }); }
    }
    const pos = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, inni = ([x, y]) => x > -14 && x < W + 14 && y > -30 && y < H + 6;
    function maal() { const [px, py] = drag.p, l = drag.ny ? 42 : 16; return [drag.t, (verdenX(px) + drag.ox) / RUTE, (verdenY(py - l) + drag.oy) / RUTE, drag.q]; } // klossen holdes litt over fingeren, så den synes
    const rest = () => drag.i >= 0 ? plan.filter((_, i) => i !== drag.i) : plan;
    function flytt(e) { if (!drag || e.pointerId !== drag.id) return; drag.p = pos(e); if (!drag.flyttet && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 9) { drag.flyttet = true; hj.vibrer(8); } if (!drag.flyttet) return; const g = inni(drag.p) ? land(rest(), maal()) : null, n = g && g.join(); if (n && n !== drag.gn) hj.vibrer(4); drag.gn = n; drag.her = g; }
    function slipp(e) {
      if (!drag || e.pointerId !== drag.id) return; const d = drag; if (d.flyttet) d.p = pos(e); let ny = null;
      if (d.flyttet) { const l = rest(); if (inni(d.p)) { const g = land(l, maal()); if (g) ny = [...l, g]; else rop('For høyt!', 'liten'); } else if (d.i >= 0 && d.t !== 'k') { ny = l; hj.vibrer([10, 30, 10]); } }
      else if (d.i >= 0) { const o = plan[d.i], s = TYPER[d.t].tri ? 4 : 2; if (d.t !== 'k' && d.t !== 'a') { const g = land(rest(), [o[0], o[1], o[2], (o[3] + 1) % s]); if (g) ny = plan.map((p, i) => i === d.i ? g : p); } else hj.vibrer(6); }
      else ny = lurPlass(d.t); // bare et trykk på hylla: klossen finner en grei plass selv
      drag = null; if (!ny) return; plan = fallSammen(ny); if (!plan.some(p => p[0] === 'k')) plan.push(UTENFOR); hj.vibrer(18); const p = plan[plan.length - 1]; if (d.ny || d.flyttet) biter.ut(p[1] * RUTE, p[2] * RUTE - ramme(p[0], p[3])[1] / 2, 6, ['#fff', '#dbe6ff'], 2.4, .16); endret();
    }
    function lurPlass(t) { const kg = plan.find(p => p[0] === 'k'), l = []; for (let x = -14; x <= 14; x += 2) { const g = land(plan, [t, x, 34, 0]); if (!g || (kg && Math.abs(g[1] - kg[1]) < 2 + ramme(t, 0)[0] / RUTE / 2 && g[2] > kg[2])) continue; l.push([g[2] + Math.abs(g[1]) * .3, g]); } l.sort((a, b) => a[0] - b[0]); for (const [, g] of l.slice(0, 7)) if (!vakler([...plan, g], 60).includes(plan.length)) return [...plan, g]; return l[0] ? [...plan, l[0][1]] : null; }
    hylle.querySelectorAll('button').forEach(b => { b.onpointerdown = e => { if (drag || m?.f !== 'bygg') return; e.preventDefault(); if (b.classList.contains('dyr')) { b.classList.remove('nei'); void b.offsetWidth; b.classList.add('nei'); hj.vibrer(60); si(antall() >= MAKS ? `Bare plass til ${MAKS} klosser` : 'Du har ikke råd', 'feil'); return; } try { b.setPointerCapture(e.pointerId); } catch {} drag = { id: e.pointerId, ny: true, i: -1, t: b.dataset.t, q: 0, x: e.clientX, y: e.clientY, p: pos(e), ox: 0, oy: 0, flyttet: false }; hj.vibrer(8); }; b.onpointermove = flytt; b.onpointerup = b.onpointercancel = slipp; });
    felt.onpointerdown = e => {
      if (e.target.closest('button') || !m || !cam) return; e.preventDefault(); const p = pos(e);
      if (m.f === 'bygg' && !drag) { const wx = verdenX(p[0]), wy = verdenY(p[1]); let best = -1, bd = Math.max(.42, 14 / cam.k); plan.forEach((o, i) => { const [b, h] = ramme(o[0], o[3]), dx = Math.max(0, Math.abs(wx - o[1] * RUTE) - b / 2), dy = Math.max(0, Math.abs(wy - o[2] * RUTE) - h / 2), d = Math.hypot(dx, dy) - (o[0] === 'k' ? .06 : 0); if (d < bd) { bd = d; best = i; } }); if (best < 0) return; const o = plan[best]; try { felt.setPointerCapture(e.pointerId); } catch {} drag = { id: e.pointerId, i: best, t: o[0], q: o[3], x: e.clientX, y: e.clientY, p, ox: o[1] * RUTE - wx, oy: o[2] * RUTE - wy, flyttet: false }; hj.vibrer(6); }
      else if (m.f === 'sikt' && visning === 'mal' && !skutt && !dragS) { try { felt.setPointerCapture(e.pointerId); } catch {} dragS = { id: e.pointerId, x: e.clientX, y: e.clientY, tr: 0 }; hj.vibrer(12); }
    };
    felt.onpointermove = e => { if (drag) return flytt(e); if (!dragS || e.pointerId !== dragS.id || skutt) return; const dx = dragS.x - e.clientX, dy = e.clientY - dragS.y, l = Math.hypot(dx, dy), R = klem(W * .42, 110, 170); if (l < 8) { sikt = null; return; } sikt = { a: r3(klem(Math.atan2(dy, dx), dy < 0 ? -.5 : -.5, 1.5)), p: r3(Math.min(1, l / R)) }; if (dx < 0 && dy < 0) sikt.a = -.5; const tr = Math.floor(sikt.p * 10); if (tr !== dragS.tr) { dragS.tr = tr; hj.vibrer(tr === 10 ? 22 : 6); } hj.jevnt({ a: sikt.a, p: sikt.p }); };
    felt.onpointerup = felt.onpointercancel = e => { if (drag) return slipp(e); if (!dragS || e.pointerId !== dragS.id) return; dragS = null; if (!sikt || skutt || m.f !== 'sikt') return; if (sikt.p < .14) { sikt = null; return; } hj.send({ a: sikt.a, p: sikt.p, s: 1 }); fyr(sikt.a, sikt.p); };
    q('.meg').onpointerdown = e => { e.preventDefault(); if (m?.f !== 'bygg' || drag) return; plan = ENKLE[forslag++ % ENKLE.length].map(p => [...p]); hj.vibrer([20, 40, 20]); for (const p of plan) biter.ut(p[1] * RUTE, p[2] * RUTE, 3, ['#fff', '#ffc928'], 4, .18); endret(); };
    ferdig.onpointerdown = e => { e.preventDefault(); if (klar || m?.f !== 'bygg') return; klar = true; if (plan.length > 1) hj.send({ b: planTekst(plan) }); hj.send({ klar: 1 }); hj.vibrer([30, 40, 60]); ferdig.classList.add('sendt'); sett(ferdig, 'Venter på resten'); };
    rep.onpointerdown = e => { e.preventDefault(); if (rep.classList.contains('brukt')) return; rep.classList.add('brukt'); hj.send({ r: 1 }); hj.vibrer(30); };

    // --- Skyting ---
    function fyr(a, p) { skutt = performance.now(); foerM = verdi(m.b, m.b); mal = new Avspiller(pakkUt(m.b), false).skyt(m.nr, a, p); forrige = { a, p, am: m.nr }; sikt = null; dommen = 0; hj.vibrer([20, 20, 70]); sett(h2, 'Avgårde!'); si(''); }
    const falt = v => { const k = v.B.find(b => b.type === 'k'); return !k || Math.abs(Math.sin(k.r / 2)) > .42; };
    function hendt(l, av, min) { // det som skjer når det smeller, på begge borgene
      for (const h of l) { if (h[1] === 'treff') { const paa = h[2] >= 0; hj.vibrer(paa ? [Math.min(160, h[5] * 6)] : 20); biter.ut(h[3], h[4], paa ? 18 : 10, SPLINT[av.v.kule.am], 7, .24); if (paa) ro = .5; } if (h[1] === 'knus') { hj.vibrer([30, 20, 60]); biter.ut(h[3], h[4], 22, SPLINT[av.v.B[h[2]].type], 7, .3); ro = .6; } if (h[1] === 'demp') biter.ut(av.v.kule.x, av.v.kule.y, 16, SPLINT.e, 6, .22); if (h[1] === 'kulevekk') biter.ut(h[3], h[4], 14, SPLINT[av.v.kule.am], 5, .22); }
      if (av.lever && !av.ramlet && av.v.treff > 0 && falt(av.v)) { av.ramlet = true; rop(min ? 'Kongen din falt!' : 'Kongen falt!', min ? 'au' : 'bra'); hj.vibrer([60, 40, 60, 40, 200]); if (!min) hj.regn(50); }
    }
    function tilHjem() { if (visning === 'hjem') return; visning = 'hjem'; mal = null; hjemSkutt = false; foerH = m.e ? verdi(m.e, m.e) : 0; if (m.e) hjem = new Avspiller(pakkUt(m.e), false); cam = null; biter.l.length = 0; }
    function himmel(n) {
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#131c58'); g.addColorStop(.65, '#3c55b4'); g.addColorStop(1, '#8fa9ea'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; for (let i = 0; i < 34; i++) { const x = (i * 97 % 101) / 101 * W, y = (i * 53 % 89) / 89 * H * .62; c.globalAlpha = .35 + .35 * Math.sin(n / 700 + i); c.fillRect(x, y, 2.4, 2.4); } c.globalAlpha = 1;
      const g0 = Y(0); c.fillStyle = '#7f97dd'; c.beginPath(); c.moveTo(0, H); for (let i = 0; i <= 24; i++) c.lineTo(i * W / 24, g0 - 26 - Math.sin(i * .9 + cam.x * .2) * 14 - Math.sin(i * .37) * 18); c.lineTo(W, H); c.fill();
      c.fillStyle = '#eef4ff'; c.fillRect(0, g0, W, H - g0); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, g0 + 8); for (let i = 0; i <= 16; i++) c.lineTo(i * W / 16, g0 - 2 - (i % 2) * 3); c.lineTo(W, g0 + 8); c.fill(); c.fillStyle = '#c9d7f7'; c.fillRect(0, g0 + 9, W, 3);
    }
    function lapp(t, x, y, f = '#10143c', fg = '#fff', s = 15) { c.font = `800 ${s}px Figtree,sans-serif`; const b = c.measureText(t).width + s; x = klem(x, b / 2 + 4, W - b / 2 - 4); c.fillStyle = f; c.beginPath(); c.roundRect(x - b / 2, y - s * .8, b, s * 1.6, s * .6); c.fill(); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, x, y + 1); }
    function tegnBygg(n) {
      const k = cam.k; c.setLineDash([6, 8]); c.strokeStyle = '#ffffff55'; c.lineWidth = 2; c.strokeRect(X(-4.5), Y(9), 9 * k, 9 * k); c.setLineDash([]); c.fillStyle = '#ffffff30'; for (let x = -4; x <= 4; x++) for (let y = 1; y < 9; y++) c.fillRect(X(x) - 1.2, Y(y) - 1.2, 2.4, 2.4);
      const flytter = drag?.flyttet ? drag : null; [0, 1].forEach(pass => plan.forEach((p, i) => { if (flytter && i === drag.i || (p[0] === 'k') !== !!pass) return; const [t, x, y, r] = fraPlan(p), sk = skjev.includes(i) && !flytter; c.save(); c.translate(X(x), Y(y)); c.rotate(-r + (sk ? Math.sin(n / 45 + i) * .06 : 0)); tegnKloss(c, t, k, { humor: skjev.length ? 1 : 0 }); if (sk) { c.strokeStyle = '#ff2f4a'; c.lineWidth = 4; const o = TYPER[t]; c.beginPath(); if (o.tri) { c.moveTo(-o.b * k / 2, o.h * k / 3); c.lineTo(o.b * k / 2, o.h * k / 3); c.lineTo(0, -o.h * k * 2 / 3); c.closePath(); } else c.roundRect(-o.b * k / 2 - 2, -o.h * k / 2 - 2, o.b * k + 4, o.h * k + 4, 7); c.stroke(); } c.restore(); }));
      const kg = plan.find(p => p[0] === 'k'); if (kg && !(flytter && drag.t === 'k')) { const [, x, y] = fraPlan(kg); if (kg === UTENFOR || kg[1] === 16 && kg[2] === 3) { const u = Math.sin(n / 220) * 5; lapp('Løft meg!', X(x) - 26, Y(y) - 1.32 * k + u, '#ffc928', '#1c1430'); } else lapp(`+${kongeP}`, X(x) + (x > 2.6 ? -1 : 1) * k * 1.15, Y(y) - .4 * k, '#ffc928', '#1c1430', 16); }
      if (!flytter) return; const [t, gx, gy, gq] = maal(), g = drag.her; if (g) { const [, x, y, r] = fraPlan(g); c.save(); c.globalAlpha = .5; c.translate(X(x), Y(y)); c.rotate(-r); tegnKloss(c, t, k); c.restore(); c.globalAlpha = 1; c.strokeStyle = '#fff'; c.lineWidth = 3; c.setLineDash([5, 5]); const [b, h] = ramme(t, gq); c.strokeRect(X(g[1] * RUTE - b / 2), Y(g[2] * RUTE + h / 2), b * k, h * k); c.setLineDash([]); }
      const [, x, y, r] = fraPlan([t, gx, gy, gq]); c.save(); c.translate(X(x), Y(y)); c.rotate(-r); c.scale(1.08, 1.08); c.shadowColor = '#0008'; c.shadowBlur = 14; c.shadowOffsetY = 8; if (!g) c.globalAlpha = .55; tegnKloss(c, t, k, { humor: 1 }); c.restore(); if (!g && drag.i >= 0 && t !== 'k') lapp('Slipp for å fjerne', W / 2, H - 20, '#c4203a');
    }
    function tegn(n) {
      raf = requestAnimationFrame(tegn); const w = felt.clientWidth, h = felt.clientHeight, pr = Math.min(2, devicePixelRatio || 1); if (!w || !h || !m) return; if (cv.width !== Math.round(w * pr) || cv.height !== Math.round(h * pr)) { cv.width = Math.round(w * pr); cv.height = Math.round(h * pr); cam = null; } W = w; H = h; c.setTransform(pr, 0, 0, pr, 0, 0);
      const dt = Math.min(.1, (n - (sist || n)) / 1000); sist = n; ro = Math.max(0, ro - dt); const siktes = visning === 'mal', paaVei = siktes && mal?.v.kule && (mal.v.kule.x > -7 || mal.v.treff > 0), v = siktes && !paaVei ? vid() : naer(); if (siktes && paaVei) v.y -= .4 / v.k; if (!cam) cam = { ...v }; else { const f = 1 - Math.exp(-dt * (siktes ? 7 : 9)); cam.x += (v.x - cam.x) * f; cam.y += (v.y - cam.y) * f; cam.k += (v.k - cam.k) * f; }
      if (ro > 0 && !hj.rolig) c.translate(Math.sin(n / 14) * ro * 9, Math.cos(n / 11) * ro * 7); himmel(n); biter.steg(dt);
      if (visning === 'bygg') { tegnBygg(n); biter.tegn(c, X, Y, cam.k); return; }
      const av = siktes ? mal : hjem; if (!av) return;
      if (siktes) { hendt(av.steg(dt), av, false); const k = cam.k, a = sikt?.a || 0, p = sikt?.p || 0, dr = p * 1.75, borte = !!skutt; tegnSprettert(c, X, Y, k, -Math.cos(a) * dr, -Math.sin(a) * dr, borte ? -1 : m.nr, true, false); if (!borte) { if (forrige) tegnSti(c, X, Y, k * .8, forrige.am, forrige.a, forrige.p, 6 / 22, '#c9d2ee'); if (sikt && p >= .14) tegnSti(c, X, Y, k * 1.25, m.nr, a, p, 6.2 / (8 + (AMMO[m.nr].v - 8) * p), '#ffc928'); } tegnBorg(c, av, X, Y, k); tegnSprettert(c, X, Y, k, -Math.cos(a) * dr, -Math.sin(a) * dr, borte ? -1 : m.nr, false, true);
        if (!borte) { lapp(navn(m.mal), X(0), Y(0) + 24, '#10143ce6', '#fff', 16); if (sikt) { const L = H * .26, x = 20, y = H * .3; c.fillStyle = '#10143c99'; c.beginPath(); c.roundRect(x - 9, y, 18, L, 9); c.fill(); c.fillStyle = p > .97 ? '#ff4a5e' : '#ffc928'; c.beginPath(); c.roundRect(x - 9, y + L * (1 - p), 18, L * p, 9); c.fill(); } else { const u = (n / 1200) % 1, x = W * .62 - u * W * .3, y = H * .82 + u * H * .06; c.globalAlpha = Math.sin(u * Math.PI); c.fillStyle = '#1c1430'; c.beginPath(); c.arc(x, y, 20, 0, 7); c.fill(); c.fillStyle = '#ffc928'; c.beginPath(); c.arc(x, y, 15, 0, 7); c.fill(); c.globalAlpha = 1; } }
        else { const gaatt = (n - skutt) / 1000; if (!dommen && (gaatt > 2.6 || !av.lever)) { dommen = n; const e = verdi(m.b, pakk(av.v)), d = Math.round((foerM.sum - e.sum) / Math.max(.2, foerM.sum) * 100); sett(h2, av.v.B.some(b => b.borte && b !== av.v.kule) || d > 2 ? (foerM.oppe && !e.oppe ? 'Du felte kongen!' : d > 30 ? 'Det satt!' : 'Du traff!') : av.v.treff > 0 && d >= 0 ? 'Borgen sto imot' : 'Bom!'); sett(pe, d > 2 ? `${d} prosent av borgen røk` : 'Bedre lykke neste gang'); if (d > 2 && !av.ramlet) rop(`${d} %`, 'bra'); } if (dommen && n - dommen > 1500 && m.f !== 'bygg') return tilHjem(); } }
      else { if (visning === 'hjem' && m.se && !hjemSkutt && hjem && m.f !== 'sett') { hjemSkutt = true; if (!m.ny) { hjem = new Avspiller(pakkUt(m.e), false).skyt(m.nr, m.se[0], m.se[1]); hj.vibrer([15, 30, 15]); } } hendt(hjem.steg(dt), hjem, true); tegnBorg(c, hjem, X, Y, cam.k); if (visning === 'hjem' && !hjemSkutt) { const x = 34, y = H * .3 + Math.sin(n / 300) * 6; lapp(`${navn(m.fra)} sikter`, x + 60, y, '#c4203a', '#fff', 15); } }
      biter.tegn(c, X, Y, cam.k);
    }
    raf = requestAnimationFrame(tegn);

    function bytt() { // ny del av leken
      const f = m.f, bygger = f === 'bygg'; hylle.hidden = rad.hidden = !bygger; rep.hidden = true; rot.classList.toggle('skyter', !bygger); si('');
      if (bygger) { visning = 'bygg'; cam = null; endret(false); }
      else if (f === 'sett') { drag = null; visning = 'sett'; hjem = new Avspiller(lesPlan(m.plan, false).map(fraPlan), true); cam = null; }
      else if (f === 'sikt') { skutt = 0; dommen = 0; sikt = dragS = null; hjemSkutt = false; mal = new Avspiller(pakkUt(m.b), false); hjem = new Avspiller(pakkUt(m.e), false); biter.l.length = 0; cam = null; if (m.sk) { visning = 'x'; tilHjem(); } else visning = 'mal'; hj.vibrer([40, 50, 40]); }
      else if (f === 'fly') { dragS = null; if (!skutt && m.sk && visning === 'mal') fyr(m.sk[0], m.sk[1]); }
      else if (f === 'repr') { if (visning !== 'hjem') tilHjem(); }
    }
    return {
      ramme(n) {
        if (n.h) return; m = n; const nk = n.f + n.nr; if (nk !== nokkel) { nokkel = nk; rep.classList.remove('brukt'); bytt(); } const s = Math.ceil(n.om / 1000), pb = pung.querySelector('b'), ps = pung.querySelector('span');
        if (n.f === 'bygg') { if (!rort && n.plan && n.plan !== sisteP) { sisteP = n.plan; plan = lesPlan(n.plan, false); endret(false); } sett(h2, klar ? 'Klar til kamp!' : s <= 5 ? `Bare ${s} igjen!` : `Bygg en borg! ${s}`); sett(pe, klar ? 'Du kan fortsatt flytte på klossene' : 'Trykk på en kloss for å snu den'); return; }
        pung.classList.toggle('klokke', true); if (n.f === 'sett') { sett(h2, 'Står borgen din?'); sett(pe, 'Nå slår vi på tyngdekraften'); sett(pb, ''); sett(ps, ''); pung.hidden = true; return; }
        pung.hidden = n.f !== 'sikt' || !!skutt || visning !== 'mal'; sett(pb, String(s)); sett(ps, '');
        if (visning === 'mal') { if (!skutt) { sett(h2, `Du skyter på ${navn(n.mal)}`); sett(pe, `${AMMO[n.nr].navn}: ${ORD[n.nr]}`); si(sikt ? 'Slipp for å skyte' : 'Dra bakover med fingeren'); } return; }
        if (n.f !== 'repr') { sett(h2, hjemSkutt ? `${navn(n.fra)} skyter på deg!` : `${navn(n.fra)} sikter på deg`); sett(pe, hjemSkutt ? 'Hold fast på kongen' : `Skudd ${n.nr + 1} av 3`); return; }
        if (n.sum) { sett(h2, n.sum[2] ? 'Kongen din står!' : 'Kongen din falt'); sett(pe, `Borgen gir ${n.sum[0]} poeng, skytingen ${n.sum[1]}`); }
        if (n.ny && nyhet !== n.ny) { nyhet = n.ny; hjem = new Avspiller(pakkUt(n.ny), false); hj.vibrer([20, 30, 80]); const kg = hjem.v.B.find(b => b.type === 'k'); if (kg) biter.ut(kg.x, kg.y, 30, ['#ffc928', '#fff'], 7, .2); rop('Reparert!', 'bra'); }
        rep.hidden = !(n.rep && n.nr < 2) || hjem?.lever;
      },
      slutt() { cancelAnimationFrame(raf); },
    };
  },
  resultat(S, hj) {
    const i = S.fasit.rekke.findIndex(r => r[0] === hj.meg), r = S.fasit.rekke[i]; if (!r) return {}; const under = `Borgen ga ${r[1] + 70} poeng og skytingen ${r[2]}.`; /* 70: det alle får for å bygge */ return i === 0 ? { tittel: 'Du er kveldens byggmester!', under } : { under: `${under} ${r[3] ? 'Kongen din står fortsatt.' : 'Kongen din ramlet, men han smiler.'}` };
  },
};

