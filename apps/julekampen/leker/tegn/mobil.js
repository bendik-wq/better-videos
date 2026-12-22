import { Penn, Maler, tegnStrek, blekk, BX, BY, FARGER, BREDDE, MAKS, PER } from './strek.js';
const FNAVN = ['Hvit', 'Rød', 'Gul', 'Grønn', 'Blå'];
const maskeHtml = (m, esc) => m.split(' ').map(o => `<span>${[...o].map(c => c === '_' ? '<i></i>' : `<i class="b">${esc(c)}</i>`).join('')}</span>`).join('');

// Tegneflaten. Serveren har fasiten på hva som er tegnet, så en mobil som kobler til igjen får tegningen tilbake.
function tegner(rot, hj) {
  rot.innerHTML = `<h2 class="ord"></h2><div class="flate"><canvas></canvas><b class="tips"></b></div><div class="blekk" hidden><i></i></div><div class="farger">${FARGER.map((f, i) => `<button data-f="${i}" style="--c:${f}" aria-label="${FNAVN[i]}"></button>`).join('')}</div><div class="verk"><button data-b="0" aria-label="Tynn strek"><i style="--s:7px"></i>Tynn</button><button data-b="1" aria-label="Tykk strek"><i style="--s:17px"></i>Tykk</button><button class="angre">Angre</button><button class="visk">Visk ut</button></div>`;
  const q = s => rot.querySelector(s), flate = q('.flate'), lerret = q('canvas'), c = lerret.getContext('2d'), tips = q('.tips'), bl = q('.blekk'), visk = q('.visk'), bunn = document.createElement('canvas'), b2 = bunn.getContext('2d');
  let rort = false, strek = [], naa = null, finger = null, f = 0, b = 1, id = 0, sendt = { id: 0, o: 0 }, lastet = false, skitten = true, raf = 0, sikker = 0, bak = 0, ferdig = false, hentet = [];
  const K = x => x.setTransform(lerret.width / BX, 0, 0, lerret.height / BY, 0, 0), alt = () => naa ? [...strek, naa] : strek;
  const grunn = () => { b2.setTransform(1, 0, 0, 1, 0, 0); b2.clearRect(0, 0, bunn.width, bunn.height); K(b2); strek.forEach(s => tegnStrek(b2, s)); skitten = true; };
  const mal = () => { const B = flate.clientWidth, H = flate.clientHeight, w = Math.max(160, Math.min(B, H * BX / BY)), pr = Math.min(3, devicePixelRatio || 1); lerret.style.width = w + 'px'; lerret.style.height = w * BY / BX + 'px'; lerret.width = bunn.width = Math.round(w * pr); lerret.height = bunn.height = Math.round(w * BY / BX * pr); grunn(); };
  const obs = new ResizeObserver(mal); obs.observe(flate); mal();
  const bilde = () => { raf = requestAnimationFrame(bilde); if (!skitten) return; skitten = false; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, lerret.width, lerret.height); c.drawImage(bunn, 0, 0); if (naa) { K(c); const s = { ...naa, pts: [...naa.penn.pts, ...naa.penn.v.slice(-1).flat()], p: '', lest: 4 }; tegnStrek(c, s); } }; bilde();
  const pos = e => { const r = lerret.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * BX, (e.clientY - r.top) / r.height * BY]; };
  const brukt = () => blekk(alt()), full = () => brukt() > MAKS - 300;
  const visBlekk = () => { const u = brukt() / MAKS; bl.hidden = u < .7; bl.firstChild.style.width = Math.max(0, 100 - u * 100) + '%'; if (full()) tips.textContent = 'Tomt for blekk! Angre eller visk ut'; };
  const send = () => { // sender bare det serveren ikke har fått
    if (!lastet) return; naa?.penn.tom(); if (naa) naa.p = naa.penn.p; const d = []; let n = 0;
    for (const s of alt()) { if (s.id < sendt.id) continue; let o = s.id === sendt.id ? sendt.o : 0; while (o < s.p.length && n < 3000) { const p = s.p.slice(o, o + 1400); d.push([s.id, s.f, s.b, o, p]); n += p.length + 30; o += p.length; sendt = { id: s.id, o }; } if (n >= 3000) break; }
    if (d.length) hj.send({ d }); if (naa) skitten = true;
  };
  const puls = setInterval(send, 90);
  const slipp = () => { if (!naa) return; send(); naa.p = naa.penn.p; naa.pts = null; naa.lest = 0; delete naa.penn; const s = naa; naa = null; strek.push(s); K(b2); tegnStrek(b2, s); skitten = true; visBlekk(); send(); };
  lerret.onpointerdown = e => { e.preventDefault(); if (finger !== null || !lastet || ferdig) return; if (full()) return hj.vibrer(60); rort = true; finger = e.pointerId; try { lerret.setPointerCapture(finger); } catch {} const penn = new Penn(...pos(e)); naa = { id: ++id, f, b, p: penn.p, penn }; tips.textContent = ''; skitten = true; nullstill(); };
  lerret.onpointermove = e => { if (e.pointerId !== finger || !naa) return; for (const x of e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) naa.penn.til(...pos(x)); naa.p = naa.penn.p; skitten = true; if (full()) { finger = null; slipp(); hj.vibrer(80); } };
  lerret.onpointerup = lerret.onpointercancel = lerret.onlostpointercapture = e => { if (e.pointerId !== finger) return; finger = null; slipp(); };
  const velgF = i => { f = i; rot.querySelectorAll('[data-f]').forEach((x, k) => x.classList.toggle('na', k === i)); rot.style.setProperty('--penn', FARGER[i]); }, velgB = i => { b = i; rot.querySelectorAll('[data-b]').forEach((x, k) => x.classList.toggle('na', k === i)); };
  const nullstill = () => { sikker = 0; visk.textContent = 'Visk ut'; visk.classList.remove('sikker'); };
  rot.querySelectorAll('[data-f]').forEach((x, i) => x.onpointerdown = () => { velgF(i); hj.vibrer(12); }); rot.querySelectorAll('[data-b]').forEach((x, i) => x.onpointerdown = () => { velgB(i); hj.vibrer(12); });
  q('.angre').onpointerdown = () => { nullstill(); if (naa || !strek.length || !lastet) return; rort = true; send(); const s = strek.pop(), n = strek[strek.length - 1]; hj.send({ angre: s.id }); sendt = n ? { id: n.id, o: n.p.length } : { id: 0, o: 0 }; tips.textContent = ''; hj.vibrer(20); grunn(); visBlekk(); };
  visk.onpointerdown = () => { if (naa || !strek.length) return; if (!sikker) { sikker = 1; visk.textContent = 'Sikker?'; visk.classList.add('sikker'); setTimeout(nullstill, 2500); return; } nullstill(); rort = true; strek = []; sendt = { id: 0, o: 0 }; hj.send({ visk: 1 }); tips.textContent = ''; hj.vibrer([30, 40, 30]); grunn(); visBlekk(); };
  velgF(0); velgB(1); hj.send({ hei: 1 }); let spurt = Date.now();
  return {
    fikk(x) { if (!x.alt || lastet) return; if (x.forst) { hentet = []; strek = []; } hentet.push(...x.alt); if (!x.ferdig) return; for (const [i, fa, br, o, p] of hentet) { const s = strek.find(y => y.id === i); if (s) s.p += p; else strek.push({ id: i, f: fa, b: br, p }); } const s = strek[strek.length - 1]; id = Math.max(id, s ? s.id : 0); sendt = s ? { id: s.id, o: s.p.length } : { id: 0, o: 0 }; lastet = true; hentet = []; grunn(); visBlekk(); },
    ramme(m) {
      if (lastet && !rort && m.siste && (m.siste[0] !== sendt.id || m.siste[1] !== sendt.o) && Date.now() - spurt > 1000) lastet = false; // tegningen har endret seg på serveren uten at vi har rørt den: hent den på nytt
      if (!lastet && Date.now() - spurt > 950) { spurt = Date.now(); hj.send({ hei: 1 }); }
      q('.ord').innerHTML = `<small>Tegn</small> ${hj.esc(m.ord)}`; ferdig = m.f === 'slutt';
      if (!strek.length && !naa && !ferdig) tips.textContent = m.skynd ? 'Skynd deg! Tegn med fingeren' : 'Tegn her med fingeren'; else if (!full()) tips.textContent = '';
      if (lastet && m.siste) { // ble noe borte på veien? Da sendes alt på nytt
        const [i, o, n] = m.siste, likt = i === sendt.id && o === sendt.o && n === alt().length; bak = likt || naa || !rort ? 0 : bak + 1; if (bak > 8) { bak = 0; hj.send({ visk: 1 }); sendt = { id: 0, o: 0 }; }
      }
    },
    slutt() { clearInterval(puls); cancelAnimationFrame(raf); obs.disconnect(); },
  };
}

export default {
  start(rot, S, hj) {
    let del = '', app = null, forrige = {}, mine = [];
    const bytt = (n, html) => { if (del === n) return false; app?.slutt?.(); app = null; del = n; rot.dataset.del = n; if (html != null) rot.innerHTML = html; return true; }, q = s => rot.querySelector(s), navn = p => hj.esc(hj.spiller(p)?.navn || 'Tegneren'), fig = p => { const x = hj.spiller(p); return x ? hj.figur(x.fig) : ''; };
    const visMine = () => { const e = q('.mine'); if (e) e.innerHTML = mine.slice(0, 14).map(([x, g]) => `<li class="${g === 'nesten' ? g : 'bom'}">${hj.esc(x)}</li>`).join(''); };
    const svar = t => { const e = q('.svaret'); if (!e) return; e.className = 'svaret ' + t[1]; void e.offsetWidth; e.classList.add('na'); e.textContent = t[0]; };
    return {
      ramme(m) {
        if (m.h) {
          app?.fikk?.(m.h); if (!m.h.g) return; mine.unshift([m.h.x, m.h.g]); visMine();
          if (m.h.g === 'nesten') { svar(['Nesten!', 'nesten']); hj.vibrer([40, 40, 40]); } else if (m.h.g === 'feil') { svar([['Nei …', 'Niks!', 'Prøv igjen!', 'Ikke det, nei'][mine.length % 4], 'niks']); hj.vibrer(25); } else { hj.vibrer([60, 40, 60, 40, 200]); hj.regn(40); } return;
        }
        if (m.p !== forrige.p) mine = [];
        if (m.jeg && m.f === 'velg') {
          if (bytt('velg' + m.valg, `<h2>Du skal tegne!</h2><p>Velg ordet du vil tegne. Ikke si det høyt.</p><div class="valg">${m.valg.map((o, i) => `<button data-i="${i}">${hj.esc(o)}</button>`).join('')}</div><div class="rest"><i></i></div>`)) { hj.vibrer([120, 60, 120]); rot.querySelectorAll('.valg button').forEach(b => b.onclick = () => { hj.send({ velg: +b.dataset.i }); hj.vibrer(30); b.classList.add('valgt'); }); }
          q('.rest i').style.width = Math.min(100, m.igjen / 50) + '%';
        } else if (m.jeg) {
          if (del !== 'tegn') { bytt('tegn', ''); app = tegner(rot, hj); } app.ramme(m); if (m.r > (forrige.r || 0) && forrige.p === m.p) { hj.vibrer([40, 30, 80]); hj.regn(14); }
        } else if (m.f === 'velg') bytt('vent' + m.p, `<div class="midt"><div class="figur">${fig(m.p)}</div><h2>${navn(m.p)} velger et ord …</h2><p>Gjør deg klar til å gjette. Se på TV-en!</p></div>`);
        else if (m.plass) {
          if (bytt('rett', `<div class="midt"><div class="figur">${hj.figur(hj.jeg.fig)}</div><h2>Riktig! Det er ${hj.esc(m.ord)}</h2><p>${m.plass === 1 ? 'Du var først ute!' : `Du var nummer ${m.plass}.`} Ikke røp det til de andre.</p></div><button class="jubel">Jubel på TV-en!</button>`)) q('.jubel').onpointerdown = () => { hj.send({ jubel: 1 }); hj.vibrer(40); };
        } else {
          if (bytt('gjett', `<h2>Hva tegner ${navn(m.p)}?</h2><div class="maske"></div><form autocomplete="off"><input type="text" name="gjett" maxlength="40" placeholder="Skriv et gjett" aria-label="Skriv et gjett" enterkeyhint="send" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false"><button>Gjett</button></form><div class="svaret"></div><ul class="mine"></ul><p class="hjelp">Gjett så mange ganger du vil. Den første som ser det, får mest.</p>`)) {
            const inn = q('input'); q('form').onsubmit = e => { e.preventDefault(); const x = inn.value.trim(); if (x) hj.send({ g: x }); inn.value = ''; inn.focus(); }; q('form button').onpointerdown = e => e.preventDefault(); inn.focus({ preventScroll: true }); visMine(); hj.vibrer(50);
          }
          const h = maskeHtml(m.mk, hj.esc), e = q('.maske'); if (e.sist !== h) { if (e.sist) hj.vibrer(30); e.sist = h; e.innerHTML = h; }
        }
        forrige = m;
      },
      slutt() { app?.slutt?.(); },
    };
  },
  resultat(S, hj) {
    const F = S.fasit, i = F.rekke.indexOf(hj.meg), ord = `Ordet var ${hj.esc(F.ord || '…')}.`;
    if (hj.meg === F.tegner) return F.rekke.length ? { tittel: F.rekke.length === F.n ? 'Alle skjønte tegningen!' : 'For en kunstner!', under: `${F.rekke.length} av ${F.n} gjettet ${hj.esc(F.ord)}.` } : { tittel: 'Moderne kunst!', under: 'Ingen skjønte den denne gangen.' };
    return i === 0 ? { tittel: 'Først til å se det!', under: ord } : i > 0 ? { tittel: 'Godt sett!', under: `${ord} Du var nummer ${i + 1}.` } : { tittel: 'Den var vrien!', under: F.ord ? ord : 'Det ble visst ingen tegning.' };
  },
};
