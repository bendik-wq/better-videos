// NisseSnutt: en oppdiktet app med småvideoer som fyller mobilen. Alt svarer med én gang her på mobilen.
// Serveren får bare hvor mange videoer som er dyttet forbi og hvilke gullvideoer som er likt, og sender tilbake meterne den har regnet ut.
import { slag, dytt, forbi, tilf, MERKER, HJERTE, SUPER } from './felles.js';
import { kort, hentBilder, HJERTESVG, TOMMEL, LUE } from './videoer.js';
const HURRA = ['For en flyt!', 'Rå tommel!', 'Ustoppelig!', 'Tommel av stål!', 'Skrollemester!'], KRYSS = [[80, 40], [17, 47], [81, 63], [18, 66], [70, 52]];

export default {
  start(rot, S, hj) {
    const fro = S.spor.lek.fro, sp = S.spillere.map(p => ({ navn: p.navn, fig: p.fig })), q = s => rot.querySelector(s), cs = getComputedStyle(rot.parentNode), px = n => parseFloat(cs[n]) || 0, typ = i => i ? slag(fro, i) : 'start';
    rot.style.margin = `-4px ${8 - px('paddingRight')}px ${8 - px('paddingBottom')}px ${8 - px('paddingLeft')}px`; // fyller skjermen helt ut mot kanten
    rot.innerHTML = `<div class="nt" data-t="start"><div class="bane">${'<section class="vid"></section>'.repeat(4)}</div>
      <div class="tak"><span class="logo">${LUE}NisseSnutt</span><span class="plass"></span><span class="tom">${TOMMEL}<i>${TOMMEL}</i></span><b class="meter">0 m</b><span class="hjt">${HJERTESVG}<i>0</i></span><span class="vei"><i></i></span><span class="neste"></span></div>
      <div class="dobbelt">Dobbelt!${'<i></i>'.repeat(SUPER)}</div><div class="hint">${TOMMEL}</div><div class="utrop"></div></div>`;
    const nt = q('.nt'), K = [...rot.querySelectorAll('.vid')].map(el => ({ el, i: -1, t: '', syn: null, av: false })), E = { meter: q('.meter'), vei: q('.vei i'), neste: q('.neste'), plass: q('.plass'), hjt: q('.hjt i'), glo: q('.tom i'), dob: q('.dobbelt'), hint: q('.hint'), rop: q('.utrop') };
    // y er hvor i filmen vi er (i videoer), v er farten, mal er videoen vi er på vei til
    let H = 500, k = 300, y = 0, v = 0, mal = 0, finger = null, srv = { n: 0, m: 0, x: 0, l: 0, g: 0 }, likt = [], likte = new Set(), aapen = -1, turbo = 0, varme = 0, varmeVist = -1, rekke = 0, sist = performance.now(), sistDytt = sist - 1500, sistTrykk = { t: 0 }, sistHjul = 0, meter = 0, vist = 0, tekst = '', superN = 0, merke = 0, klar = false, opp = 0, snur = 0, taller = 0, antall = 0, hintPaa = null;
    const maal = () => { const h = nt.clientHeight, b = nt.clientWidth; if (!h || !b) return; H = h; const ny = Math.round(Math.min(b * .94, h - 170)); if (Math.abs(ny - k) > 3) { k = ny; for (const c of K) c.i = -1; } nt.style.setProperty('--k', k + 'px'); };
    maal(); const maaler = new ResizeObserver(maal); maaler.observe(nt); const bilder = hentBilder(fro, sp, hj, slag);

    // --- Kortene: fire stykker som går på omgang, alltid to foran tommelen ---
    const fyll = () => { const a = Math.max(0, Math.floor(y)); for (let i = Math.max(0, a - 1); i <= a + 2; i++) { const c = K[i % 4]; if (c.i === i) continue;
      c.i = i; c.t = typ(i); const { html, f } = kort(i, c.t, fro, sp, hj, k); c.el.className = `vid t-${c.t}${likte.has(i) ? ' likt' : ''}`; c.av = false; c.el.style.setProperty('--a', f[0]); c.el.style.setProperty('--b', f[1]); c.el.innerHTML = html; c.ant = c.el.querySelector('.hj span'); c.liker = Math.round(900 * 2600 ** tilf(fro + 3, i));
      if (c.ant) c.ant.textContent = hj.tall(c.liker); if (c.t === 'r') { c.p = Math.floor(tilf(fro + 5, i) * KRYSS.length); c.flytt = 0; settKryss(c); } } };
    const settKryss = c => { const [x, z] = KRYSS[c.p], b = c.el.querySelector('.kryss'); b.style.left = x + '%'; b.style.top = z + '%'; }, naa_ = () => { const c = K[mal % 4]; return c.i === mal ? c : null; };

    // --- Små gleder ---
    const lek = (e, steg, ms) => { nt.append(e); const a = e.animate(steg, { duration: ms, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'both' }); a.onfinish = a.oncancel = () => e.remove(); };
    const pluss = g => { const e = document.createElement('b'), x = Math.random() * 60 - 30; e.className = 'pl' + (g > 10 ? g > 20 ? ' mye' : ' mid' : ''); e.textContent = '+' + g; lek(e, [{ transform: 'translate(0,10px) scale(.5)', opacity: 0 }, { transform: `translate(${x / 3}px,-24px) scale(1.15)`, opacity: 1, offset: .25 }, { transform: `translate(${x}px,-120px) scale(.9)`, opacity: 0 }], 720); };
    const hjerter = (x, z, n) => { if (hj.rolig) n = 2; for (let i = 0; i < n; i++) { const e = document.createElement('i'), a = Math.random() * 6.28, r = 50 + Math.random() * 110; e.className = 'fh'; e.innerHTML = HJERTESVG; e.style.left = x + 'px'; e.style.top = z + 'px'; lek(e, [{ transform: 'scale(.2)', opacity: 1 }, { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r - 40}px) rotate(${Math.random() * 80 - 40}deg) scale(${.7 + Math.random() * .8})`, opacity: 1, offset: .6 }, { transform: `translate(${Math.cos(a) * r * 1.2}px,${Math.sin(a) * r - 120}px) scale(.4)`, opacity: 0 }], 850); } };
    const rop = (a, b = '', kl = '') => { E.rop.className = 'utrop ' + kl; E.rop.style.setProperty('--f', Math.min(1, 11 / Math.max(...a.split(' ').map(o => o.length)))); E.rop.innerHTML = `<b>${a}</b>${b ? `<small>${b}</small>` : ''}`; void E.rop.offsetWidth; E.rop.classList.add('vis'); };

    // --- Meterne: det serveren har regnet ut, pluss det som er på vei dit ---
    const regnMeter = () => {
      const p = { n: srv.n, x: srv.x, m: srv.m }, uteL = likt.filter(i => i > srv.l).length; while (p.n < mal) dytt(p, fro, turbo); meter = p.m + uteL * HJERTE * (turbo ? 2 : 1); const g = srv.g + uteL; if (g !== antall) E.hjt.textContent = antall = g;
      if (p.x !== superN) { superN = p.x; E.dob.classList.toggle('pa', superN > 0); [...E.dob.children].forEach((e, i) => e.classList.toggle('pa', i < superN)); }
      const i = MERKER.findIndex(x => x[0] > meter), [til, navn] = MERKER[i] || MERKER.at(-1), fra = MERKER[i - 1]?.[0] || 0; E.vei.style.transform = `scaleX(${Math.min(1, (meter - fra) / (til - fra)).toFixed(3)})`; E.neste.textContent = `${navn[0].toUpperCase() + navn.slice(1)} om ${hj.tall(til - meter)} m`;
      if (i > merke && klar) { rop(`Forbi ${MERKER[i - 1][1]}!`, `${hj.tall(MERKER[i - 1][0])} meter`, 'gull'); hj.regn(14); hj.vibrer([20, 30, 20, 30, 50]); } merke = Math.max(merke, i); klar = true;
    };
    const sendt = naa => { const o = { n: mal, l: likt.slice(-6) }; naa ? hj.send(o) : hj.jevnt(o); };

    // --- Dytt, trykk og feller ---
    const inn = i => { const t = typ(i); nt.dataset.t = t; if (t === 'g') hj.vibrer([14, 40, 14]); if (t === 'r') hj.vibrer(60); if (t === 's') hj.vibrer([10, 20, 10, 20, 40]); if (t === 'k') { clearTimeout(snur); snur = setTimeout(snu, 260); } };
    const byttFeste = () => { if (finger) { finger.fra = y; finger.y0 = finger.naa; finger.spor = [[performance.now(), finger.naa]]; } };
    const snu = () => { opp = performance.now() + 2000; nt.classList.add('oppned'); rop('Oi oi oi!'); hj.vibrer([40, 50, 40, 50, 40]); byttFeste(); };
    const videre = fart => {
      const n = performance.now(), c = naa_(); if (typ(mal) === 'r' && aapen !== mal) { rop('Trykk på krysset!'); hj.vibrer([30, 30, 30]); if (c) { c.el.classList.remove('nei'); void c.el.offsetWidth; c.el.classList.add('nei'); } return; }
      const for_ = meter; mal++; v = Math.max(v, Math.min(34, fart || 0)); regnMeter(); const g = meter - for_; if (g > 0) pluss(g); varme = Math.min(1, varme + .075); rekke = n - sistDytt < 1600 ? rekke + 1 : 1; sistDytt = n; hj.vibrer(g > 10 ? 16 : 9); sendt(); inn(mal);
      if (rekke % 12 === 0) { rop(HURRA[Math.min(HURRA.length, rekke / 12) - 1], `${rekke} på rad`); hj.regn(8); }
    };
    const lik = (x, z) => {
      const c = naa_(); if (!c || !c.ant) return; hjerter(x, z, c.t === 'g' ? 12 : 5); if (likte.has(mal)) return; likte.add(mal); c.el.classList.add('likt'); c.liker++;
      if (c.t !== 'g') return hj.vibrer(14); likt.push(mal); regnMeter(); rop(`+${HJERTE * (turbo ? 2 : 1)} meter!`, 'Gullhjerte', 'gull'); hj.vibrer([20, 25, 70]); hj.regn(20); sendt(true);
    };
    const kryss = () => { const c = naa_(); if (!c || c.t !== 'r') return; if (!c.flytt) { c.flytt = 1; c.p = (c.p + 2) % KRYSS.length; settKryss(c); hj.vibrer([15, 20, 15]); return rop('Nesten!'); } aapen = mal; videre(12); };
    const sted = (x, z) => { const b = nt.getBoundingClientRect(); return opp ? [b.right - x, b.bottom - z] : [x - b.left, z - b.top]; }, vei = (f, z) => { const d = f.y0 - z; return opp ? Math.abs(d) : d; }; // på hodet teller begge retninger
    const slipp = e => {
      const f = finger; if (!f) return; finger = null; const n = performance.now(); if (e?.type === 'pointerup') { f.naa = e.clientY; f.spor.push([n, e.clientY]); } const siste = f.spor.at(-1), a = f.spor.find(s => siste[0] - s[0] < 90) || siste, d = vei(f, f.naa), fart = Math.abs(d - vei(f, a[1])) / Math.max(10, siste[0] - a[0]) * Math.sign(d - vei(f, a[1]));
      if (Math.abs(f.naa - f.y0) < 12 && n - f.t0 < 400 && e?.type === 'pointerup') { const [x, z] = sted(f.x0, f.y0); if (f.hj) return lik(x, z); if (n - sistTrykk.t < 380 && Math.hypot(f.x0 - sistTrykk.x, f.y0 - sistTrykk.z) < 90) { sistTrykk = { t: 0 }; return lik(x, z); } sistTrykk = { t: n, x: f.x0, z: f.y0 }; return; }
      if (d > 18 && (fart > .14 || d > H * .17)) videre(fart * 1000 / H);
    };
    nt.onpointerdown = e => { e.preventDefault(); if (finger) slipp(); if (e.target.closest?.('.kryss')) return kryss(); finger = { id: e.pointerId, x0: e.clientX, y0: e.clientY, naa: e.clientY, fra: y, bunn: mal, t0: performance.now(), hj: !!e.target.closest?.('.hj'), spor: [[performance.now(), e.clientY]] }; try { nt.setPointerCapture(e.pointerId); } catch {} };
    nt.onpointermove = e => { if (!finger || e.pointerId !== finger.id) return; finger.naa = e.clientY; finger.spor.push([performance.now(), e.clientY]); if (finger.spor.length > 14) finger.spor.shift(); };
    nt.onpointerup = nt.onpointercancel = e => { if (finger && e.pointerId === finger.id) slipp(e); };
    nt.onwheel = e => { e.preventDefault(); const n = performance.now(); if (Math.abs(e.deltaY) > 8 && n - sistHjul > 150) { sistHjul = n; videre(9); } }; // for den som sitter ved en datamaskin

    // --- Bildet, 60 ganger i sekundet: bare flytting ---
    const tegn = n => {
      if (!rot.isConnected) return; const dt = Math.min(.05, Math.max(0, (n - sist) / 1000)); sist = n;
      if (opp && n > opp) { opp = 0; nt.classList.remove('oppned'); byttFeste(); }
      if (finger) { const d = vei(finger, finger.naa) / H, sperr = typ(mal) === 'r' && aapen !== mal; y = finger.fra + (d < 0 ? d * .25 : sperr ? .16 * (1 - Math.exp(-d * 5)) : Math.min(d, 1.02)); if (y < 0) y *= .5; v = 0; }
      else { const W = turbo ? 33 : 28, D = 2 * W * .74; for (let r = dt; r > 0; r -= .004) { const h = Math.min(.004, r); v += ((mal - y) * W * W - v * D) * h; y += v * h; } if (Math.abs(mal - y) < .0004 && Math.abs(v) < .02) { y = mal; v = 0; } }
      fyll();
      for (const c of K) { const d = c.i - y, syn = d > -1.03 && d < 1.03, av = c.i === mal; if (syn) c.el.style.transform = `translate3d(0,${(d * H).toFixed(1)}px,0)`; if (syn !== c.syn) { c.syn = syn; c.el.style.visibility = syn ? 'visible' : 'hidden'; } if (av !== c.av) { c.av = av; c.el.classList.toggle('av', av); } }
      if (vist !== meter) { vist += (meter - vist) * (1 - Math.exp(-dt * 14)); if (Math.abs(meter - vist) < .6) vist = meter; const s = hj.tall(vist) + ' m'; if (s !== tekst) E.meter.textContent = tekst = s; }
      varme = Math.max(turbo ? .82 : 0, varme - dt * .11); const V = Math.round(varme * 25); if (V !== varmeVist) { varmeVist = V; E.glo.style.clipPath = `inset(${100 - V * 4}% 0 0 0)`; }
      if (n - taller > 110) { taller = n; const c = naa_(); if (c?.ant) { c.liker += 1 + Math.floor(Math.random() * (c.t === 'g' ? 900 : 40)); c.ant.textContent = hj.tall(c.liker); } const t = typ(mal), h = n - sistDytt > (mal ? 2600 : 300) && t !== 'r' && (t !== 'g' || likte.has(mal)) && !finger && !opp; if (h !== hintPaa) { hintPaa = h; E.hint.classList.toggle('pa', h); } }
      requestAnimationFrame(tegn);
    };
    regnMeter(); requestAnimationFrame(tegn);

    return {
      ramme(m) {
        if (m.h) return; srv = m; if (m.tu && !turbo) { turbo = 1; nt.classList.add('koker'); rop('Tommelen koker!', 'Alt teller dobbelt', 'varm'); hj.vibrer([60, 40, 60, 40, 180]); }
        if (m.l && !likte.has(m.l)) { likte.add(m.l); const c = K[m.l % 4]; if (c.i === m.l) c.el.classList.add('likt'); }
        if (m.n > mal && !finger) { if (m.n - mal > 3) y = m.n; mal = m.n; aapen = mal - 1; sistDytt = performance.now(); inn(mal); } // koblet til på nytt: fortsett der serveren er
        regnMeter(); E.plass.textContent = S.spillere.length < 2 ? '' : m.pl === 1 ? 'Du leder!' : m.bak && m.bak[1] < 300 ? `${hj.tall(m.bak[1])} m bak ${m.bak[0]}` : `${m.pl}. plass`;
      },
      slutt() { maaler.disconnect(); clearTimeout(snur); bilder.length = 0; },
    };
  },
  resultat(S, hj) {
    const i = S.fasit.rekke.findIndex(r => r[0] === hj.meg), [, m, g] = S.fasit.rekke[i] || [0, 0, 0], f = forbi(m); if (!m) return { tittel: 'Uthvilt tommel!', under: 'Du skrollet ikke forbi en eneste video.' };
    return { ...(i ? {} : { tittel: 'Du er Skrollekongen!' }), under: `${hj.tall(m)} meter${f ? ` og forbi ${f}` : ''}${g ? `, med ${g} ${g > 1 ? 'gullhjerter' : 'gullhjerte'}` : ''}. ${i ? 'La tommelen få hvile.' : 'Tommelen får kongelig bandasje.'}` };
  },
};
