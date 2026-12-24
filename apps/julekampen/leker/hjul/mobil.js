// Mobilen: først en filtduk med fire felt og fem sjetonger, så et hjul å dra i (hvis det er din tur), så DOBLE-knappen, og til slutt feltet under tunga i hele skjermen.
import { SYM, TYV, ANTALL, MAKS, FELT, N, innsats, plass, kanDoble } from './hjulet.js';
import { IKON } from './ikoner.js';
const sum = s => s.reduce((a, b) => a + b, 0), sj = (i, k = '') => `<i class="sj ${k}" style="--f:${SYM[i].farge}"></i>`;
// Hjulet man drar i: en skive i SVG med de ekte feltene
const skive = () => { const st = Math.PI * 2 / N, p = (r, a) => `${(Math.sin(a) * r).toFixed(2)} ${(-Math.cos(a) * r).toFixed(2)}`; return `<svg viewBox="-104 -104 208 208"><circle r="103" fill="#a4142c"/><circle r="99" fill="#ffc93c"/><g class="snu">${FELT.map((s, i) => `<path d="M0 0L${p(94, -(i + 1) * st)}A94 94 0 0 1 ${p(94, -i * st)}Z" fill="${SYM[s].farge}" stroke="#ffd56a" stroke-width="1.3"/>`).join('')}${FELT.map((s, i) => { const a = -(i + .5) * st; return `<g transform="translate(${p(75, a).replace(' ', ',')}) rotate(${a * 180 / Math.PI})">${IKON[s].replace('<svg ', '<svg x="-10.5" y="-10.5" width="21" height="21" ')}</g>`; }).join('')}${FELT.map((s, i) => `<circle cx="${p(95, i * st).split(' ')[0]}" cy="${p(95, i * st).split(' ')[1]}" r="2.6" fill="#fff0b8"/>`).join('')}<circle r="33" fill="#c98a14"/><circle r="30" fill="#ffc93c"/><path d="M0-22 6-7 22-6 9 4 13 19 0 10-13 19-9 4-22-6-6-7Z" fill="#c4203a"/></g></svg>`; };

export default {
  start(rot, S, hj) {
    const gull = !!S.spor.lek.gull, gg = i => SYM[i].ganger * (gull ? 2 : 1), navn = p => hj.esc(hj.spiller(p)?.navn || 'Noen'), fig = p => hj.figur(hj.spiller(p)?.fig ?? 0), q = s => rot.querySelector(s);
    let m = null, s = [0, 0, 0, 0], min = 0, fase = '', side = '', faseTid = 0, sistK = -1, teller = 0, ra = 0, treff = 0, lukk = [];
    const dunk = (el, k = 'dunk') => { if (!el) return; el.classList.remove(k); void el.offsetWidth; el.classList.add(k); }, vis = (navnet, html, klasse = '') => { if (side === navnet) return false; side = navnet; cancelAnimationFrame(ra); lukk.forEach(f => f()); lukk = []; rot.innerHTML = `<div class="hj ${klasse}">${html}</div>`; return true; };
    const mine = () => `<div class="mine">${s.some(Boolean) ? s.map((n, i) => n ? `<span>${sj(i).repeat(n)}</span>` : '').join('') : 'Du har ingen sjetonger på bordet'}</div>`;

    // --- Duken ---
    const duk = () => {
      if (vis('duk', `<h2>${gull ? 'Gullspinn: alt teller dobbelt!' : 'Hvor stopper hjulet?'}<b class="sek"></b></h2><div class="duk">${[0, 1, 2, 3].map(i => `<div class="rute r${i}" style="--f:${SYM[i].farge};--m:${SYM[i].mork}"><button class="legg" data-i="${i}" aria-label="Legg en sjetong på ${SYM[i].paa}">${IKON[i]}<b class="g">×${gg(i)}</b><span class="stabel"></span><em></em></button><button class="ta" data-i="${i}" aria-label="Ta en sjetong tilbake fra ${SYM[i].paa}" hidden>−</button></div>`).join('')}</div><div class="brett"><div class="igjen">${'<i></i>'.repeat(ANTALL)}</div><p aria-live="polite"></p></div><button class="klar" disabled>Klar!</button>`, gull ? 'gullt' : '')) {
        rot.querySelectorAll('.legg').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); const i = +b.dataset.i; if (sum(s) >= ANTALL) { dunk(q('.igjen'), 'ristes'); hj.vibrer([15, 40, 15]); q('.brett p').textContent = 'Tomt! Trykk − for å ta en tilbake.'; return; } if (s[i] >= plass(i, m.v, gull)) { dunk(b, 'ristes'); hj.vibrer([15, 40, 15]); q('.brett p').innerHTML = `Fullt på ${SYM[i].paa}! Ingen kan vinne mer enn <b>${hj.tall(MAKS)}</b>`; return; } fly(q(`.igjen i:nth-child(${ANTALL - sum(s)})`), b.querySelector('.stabel'), i); s = s.with ? s.with(i, s[i] + 1) : s.map((x, j) => x + (j === i)); min = Date.now(); hj.send({ s }); hj.vibrer(22); fyll(); dunk(b); }));
        rot.querySelectorAll('.ta').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); const i = +b.dataset.i; if (!s[i]) return; s = s.map((x, j) => x - (j === i)); min = Date.now(); hj.send({ s }); hj.vibrer(12); fyll(); }));
        q('.klar').onclick = () => { if (!sum(s)) return; hj.send({ s }); hj.send({ klar: 1 }); hj.vibrer([20, 40, 60]); q('.klar').classList.add('ja'); q('.klar').textContent = 'Klar! Se på TV-en'; };
      }
      fyll();
    };
    const fyll = () => { // tegner duken slik fordelingen er akkurat nå
      if (side !== 'duk' || !m) return; const n = sum(s); for (let i = 0; i < 4; i++) { const r = q('.r' + i), st = r.querySelector('.stabel'); if (+st.dataset.n !== s[i]) { st.dataset.n = s[i]; st.innerHTML = sj(i).repeat(s[i]); } r.classList.toggle('har', s[i] > 0); r.querySelector('.ta').hidden = !s[i]; r.querySelector('em').textContent = s[i] ? `gir ${hj.tall(s[i] * m.v * gg(i))}` : ''; }
      rot.querySelectorAll('.igjen i').forEach((e, j) => e.classList.toggle('brukt', j >= ANTALL - n)); q('.brett p').innerHTML = n ? `Du satser <b>${hj.tall(n * m.v)}</b> poeng` : `Trykk på et felt. Hver er verdt <b>${hj.tall(m.v)}</b>`; const k = q('.klar'); k.disabled = !n; if (!m.kl && !k.classList.contains('ja')) k.textContent = 'Klar!'; if (!n) k.classList.remove('ja');
    };
    const fly = (fra, til, i) => { if (!fra || !til || hj.rolig || !fra.animate) return; const a = fra.getBoundingClientRect(), b = til.getBoundingClientRect(), e = document.createElement('i'); e.className = 'sj flyr'; e.style.cssText = `--f:${SYM[i].farge};left:${a.left}px;top:${a.top}px`; rot.append(e); const x = b.left + b.width / 2 - a.left - 15, y = b.top + b.height / 2 - a.top - 15; e.animate([{ transform: 'none' }, { transform: `translate(${x * .5}px,${y * .5 - 46}px) scale(1.5)`, offset: .5 }, { transform: `translate(${x}px,${y}px)` }], { duration: 260, easing: 'ease-in' }).onfinish = () => e.remove(); };

    // --- Den som drar ---
    const dra = () => {
      if (!vis('dra', `<h2>Din tur! Dra hjulet nedover!</h2><div class="hjulet"><span class="nal"></span>${skive()}<div class="pil"><i></i><i></i><i></i></div></div><div class="kraft"><i></i></div><p>Sveip så hardt du tør</p>`, 'draflate')) return;
      hj.vibrer([60, 50, 60, 50, 160]); const flate = q('.hj'), snu = q('.snu'), kr = q('.kraft i'), hjul = q('.hjulet'); let v = 0, vf = 8, id = null, forrige = 0, spor = [], sluppet = false, sist = performance.now(), hakk = 0;
      const vinkel = e => { const b = hjul.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2); }, tegn = n => { const dt = Math.min(.05, (n - sist) / 1000); sist = n; if (id == null) { v += vf * dt; if (sluppet) vf *= 1 - .28 * dt; } snu.setAttribute('transform', `rotate(${v})`); const h = Math.floor(v / 15); if (h !== hakk) { hakk = h; if (id != null) hj.vibrer(8); } ra = requestAnimationFrame(tegn); }; ra = requestAnimationFrame(tegn);
      flate.addEventListener('pointerdown', e => { if (sluppet) return; id = e.pointerId; flate.setPointerCapture?.(id); forrige = vinkel(e); spor = [[e.timeStamp, e.clientX, e.clientY]]; hj.send({ ta: 1 }); hj.vibrer(15); q('.pil').hidden = true; });
      flate.addEventListener('pointermove', e => { if (e.pointerId !== id) return; let a = vinkel(e) - forrige; if (a > Math.PI) a -= 2 * Math.PI; if (a < -Math.PI) a += 2 * Math.PI; const r = Math.hypot(...((b => [e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2])(hjul.getBoundingClientRect()))); v += Math.max(-24, Math.min(24, a * 180 / Math.PI)) * (r < 30 ? .2 : 1); forrige = vinkel(e); spor.push([e.timeStamp, e.clientX, e.clientY]); spor = spor.filter(x => e.timeStamp - x[0] < 130); kr.style.width = Math.round(100 * fart()) + '%'; });
      const fart = () => { const a = spor[0], b = spor.at(-1); if (!a || b[0] - a[0] < 12) return 0; return Math.min(1, Math.hypot(b[1] - a[1], b[2] - a[2]) / (b[0] - a[0]) / 2.6); };
      const slipp = e => { if (e.pointerId !== id) return; id = null; const f = fart(); if (f < .06) { q('.pil').hidden = false; return; } sluppet = true; hj.send({ dra: Math.max(.1, f) }); vf = 300 + 900 * f; hj.vibrer([30, 20, Math.round(60 + 160 * f)]); kr.style.width = Math.round(100 * f) + '%'; q('h2').textContent = f > .8 ? 'FOR ET DRAG!' : f > .45 ? 'Der snurrer det!' : 'Et forsiktig dytt'; flate.classList.add('sluppet'); };
      flate.addEventListener('pointerup', slipp); flate.addEventListener('pointercancel', slipp);
    };

    // --- Tyven og snøballene ---
    const tyven = jeg => {
      if (jeg) { if (vis('tyv', `<h2>DU ER TYVEN!</h2><div class="tyvmaske">${IKON[TYV]}</div><button class="grip"><span>GRIP!</span><small>Trykk så fort du kan</small></button><p class="bytte">0 poeng i sekken</p>`, 'rodt')) { hj.vibrer([80, 60, 80, 60, 260]); q('.grip').addEventListener('pointerdown', () => { teller++; hj.send({ grip: 1 }); hj.vibrer(25); dunk(q('.grip')); q('.bytte').textContent = `${hj.tall(Math.round(m.sekk * Math.min(1, teller / 14) / 10) * 10)} poeng i sekken`; }); } } else if (vis('kast', `<div class="hvemer">${fig(m.tyv)}</div><h2><span><b>${navn(m.tyv)}</b> er tyven!</span></h2><p class="tapte">${m.g < 0 ? `Du mister ${hj.tall(-m.g)} poeng` : 'Du hadde ingenting å miste'}</p><button class="snokast"><i></i><span>Kast snøball!</span></button>`, 'rodt')) { hj.vibrer(m.g < 0 ? [200, 60, 200] : 60); let sist = 0; q('.snokast').addEventListener('pointerdown', () => { const n = Date.now(); if (n - sist < 290) return; sist = n; treff++; hj.send({ kast: 1 }); hj.vibrer(30); dunk(q('.snokast')); q('.snokast span').textContent = treff > 9 ? 'Rett i trynet!' : treff > 4 ? 'Ta den!' : 'Midt i blinken!'; }); }
    };

    return {
      ramme(ny) {
        if (!ny) return; const byttet = ny.f !== fase; m = ny; if (byttet) { fase = m.f; faseTid = Date.now(); } if (m.f !== 'sats' || Date.now() - min > 700) { if (m.s.some((x, i) => x !== s[i])) { s = [...m.s]; fyll(); } }
        const sek = Math.ceil(m.i / 1000), i = m.felt;
        if (m.f === 'sats') { duk(); if (m.kl && !q('.klar').classList.contains('ja')) { q('.klar').classList.add('ja'); q('.klar').textContent = 'Klar! Se på TV-en'; } const e = q('.sek'); if (e.textContent !== String(sek)) { e.textContent = sek; e.classList.toggle('snart', sek < 4); if (sek < 4 && sek && !sum(s)) hj.vibrer(30); } return; }
        if (m.f === 'dra') return m.dr === hj.meg ? dra() : void (vis('vent', `<div class="hvemer">${fig(m.dr)}</div><h2><span><b>${navn(m.dr)}</b> drar i hjulet!</span></h2>${mine()}`) && hj.vibrer(20));
        if (m.f === 'snurr') {
          if (m.i > 0 && sum(s) && kanDoble(s, m.v, gull)) {
            if (m.dr === hj.meg && side === 'dra' && Date.now() - faseTid < 900) return; const ute = innsats(s, m.v, 0); if (vis('doble', `<h2>Tør du å doble?</h2><button class="dobl"><b>DOBLE!</b><span>${hj.tall(ute)} <u>→</u> ${hj.tall(ute * 2)}</span><i class="tidstrek"></i></button>${mine()}`, 'gullt')) { hj.vibrer([30, 40, 30]); q('.tidstrek').style.animationDuration = m.i + 'ms'; q('.dobl').addEventListener('pointerdown', () => { if (q('.dobl.ja')) return; hj.send({ doble: 1 }); hj.vibrer([40, 30, 40, 30, 120]); doblet(ute); hj.regn(18); }); } if (m.d) doblet(ute); return;
          }
          vis('naa', `<h2 class="navnet"></h2><div class="stort"></div><p class="ditt"></p>${mine()}`, 'full'); if (m.k !== sistK || !q('.stort').innerHTML) { sistK = m.k; const n = m.n, el = q('.hj'); el.style.setProperty('--f', SYM[n].farge); el.style.setProperty('--m', SYM[n].mork); q('.stort').innerHTML = IKON[n]; el.classList.toggle('sakte', !!m.sakte); q('.navnet').textContent = m.sakte ? SYM[n].navn + (n === TYV ? '!' : ` ×${gg(n)}`) : 'Det snurrer …'; const min = s[n] > 0; el.classList.toggle('min', !!m.sakte && min); q('.ditt').textContent = m.sakte ? (min ? 'Her ligger du!' : n === TYV ? 'Å nei, ikke her!' : '') : sum(s) && !kanDoble(s, m.v, gull) ? 'Du har satset maks!' : 'Ingen flere innsatser'; if (m.sakte) { hj.vibrer(min ? [18, 25, 45] : 14); dunk(q('.stort')); } } return;
        }
        if (m.f === 'tyv') { if (Date.now() - faseTid < 2050) { if (vis('hvem', `<h2>TYVEN!</h2><div class="tyvmaske">${IKON[TYV]}</div><p>Hvem er det som tar alt …?</p>`, 'rodt')) hj.vibrer([60, 60, 60, 60, 60, 60, 60, 60, 200]); return; } return tyven(m.tyv === hj.meg); }
        if (m.f === 'ut') { const la = sum(s), v = m.g; if (vis('ut', `<div class="stort">${IKON[i]}</div><h2>${SYM[i].navn}!</h2><b class="gev">${v > 0 ? '+' : v < 0 ? '−' : ''}${la ? hj.tall(Math.abs(v)) : ''}</b><p>${v >= MAKS ? 'Høyere går det ikke an å vinne!' : v > 0 ? `Du får ${gg(i)} ganger innsatsen` : !la ? 'Du satset ingenting denne gangen' : s[i] ? `Du får ${hj.tall(s[i] * m.v * (m.d ? 2 : 1) * gg(i))} igjen, men la ut ${hj.tall(innsats(s, m.v, m.d))}` : 'Sjetongene dine gikk til Nissen'}</p>`, 'full fast' + (v > 0 ? ' vant' : ''))) { const el = q('.hj'); el.style.setProperty('--f', SYM[i].farge); el.style.setProperty('--m', SYM[i].mork); if (v > 0) { hj.vibrer([60, 40, 60, 40, 60, 40, 240]); hj.regn(i > 1 ? 90 : 45); } else hj.vibrer(la ? 180 : 20); } }
      },
      slutt() { cancelAnimationFrame(ra); },
    };
    function doblet(ute) { const b = q('.dobl'); if (!b || b.classList.contains('ja')) return; b.classList.add('ja'); b.innerHTML = `<b>DOBLET!</b><span>${hj.tall(ute * 2)} på bordet</span>`; }
  },
  resultat(S, hj) {
    const F = S.fasit, v = hj.jeg.pluss, s = F.s?.[hj.meg]; if (F.felt == null) return {}; const i = FELT[F.felt], n = hj.esc(S.spillere.find(p => p.pid === F.tyv)?.navn || 'Noen');
    if (F.tyv === hj.meg) return { tittel: 'Mestertyven!', under: F.flytt?.length ? `Du tømte bordet og tok fra ${F.flytt.length === 1 ? 'én' : F.flytt.length} spiller${F.flytt.length === 1 ? '' : 'e'}.` : 'Bordet var tomt, men Nissen ga deg en trøstepenge.' };
    if (F.tyv) return v < 0 ? { tittel: 'Tyven tok dine!', under: `${n} stakk av med sjetongene dine.` } : { tittel: 'Du slapp unna!', under: `${n} var tyven, men du hadde ingenting på bordet.` };
    if (!s) return { tittel: SYM[i].navn + '!', under: 'Du satset ingenting denne gangen.' };
    return v > 0 ? { tittel: i === 3 ? 'KRONA! Du er rik!' : i === 2 ? 'Rett på grana!' : i === 1 ? 'Kling! Rett på bjella!' : 'Stjernetreff!', under: `Hjulet ga ${SYM[i].ganger * (S.spor.lek.gull ? 2 : 1)} ganger innsatsen.` } : { tittel: +s[i] ? 'Litt igjen, i hvert fall' : 'Den rullet forbi', under: +s[i] ? `Du traff ${SYM[i].paa}, men la ut mer enn du fikk igjen.` : `Det ble ${SYM[i].navn.toLowerCase()}, og sjetongene dine gikk til Nissen.` };
  },
};
