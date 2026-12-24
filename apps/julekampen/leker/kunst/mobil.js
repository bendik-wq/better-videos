// Mobilen: tegn så stygt du klarer, se på TV-en, og stem på den verste.
import { Penn, tegnStrek, tegnFin, papir, skaler, punkter, lesSmaa, blekk, BX, BY, FARGER, FNAVN, MAKS } from './strek.js';
import { MOTIV, stor } from './motiver.js';
import { dom } from './dommer.js';
import { TEGN, STEM } from './tid.js';
import { kritiker, REAK } from './tegninger.js';
const ORD = [['Altfor pent!', 'Æsj, så fin!', 'Slutt å tegne pent!'], ['Litt stygt …', 'Ta i mer!', 'Styggere!'], ['Nå blir det fælt!', 'Ganske stygt!'], ['Herlig stygt!', 'Uff, så fælt!'], ['Grusomt! Perfekt!', 'Et mesterverk!']];

// Tegneflaten. Serveren har fasiten på hva som er tegnet, så en mobil som kobler til igjen, får tegningen tilbake.
function tegner(rot, hj, mi) {
  const M = MOTIV[mi]; rot.innerHTML = `<div class="ktopp"><canvas class="kfin" width="192" height="168"></canvas><h2><small>Tegn</small>${hj.esc(M.u)}<em>så stygt du klarer!</em></h2><b class="ktid"></b></div><div class="kbar"><i></i></div><div class="kflate"><canvas></canvas><b class="ktips"></b></div><div class="kdom"><span class="kf"></span><b class="ko"></b><i class="km"><u></u></i></div><div class="kfarger">${FARGER.map((f, i) => `<button data-f="${i}" style="--c:${f}" aria-label="${FNAVN[i]}"></button>`).join('')}</div>
<div class="kverk"><button data-b="0"><i style="--s:5px"></i>Tynn</button><button data-b="1"><i style="--s:15px"></i>Tykk</button><button class="kangre"><svg viewBox="0 0 24 24"><path d="M9 5 4 10l5 5M4.500 10H14a5.500 5.500 0 0 1 0 11h-3" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/></svg>Angre</button><button class="kvh"><svg viewBox="0 0 24 24"><path d="M2 13q2.500-9 5-1t5 0 5 0 5-3" fill="none" stroke="currentColor" stroke-width="3.200" stroke-linecap="round" stroke-linejoin="round"/></svg>Venstre hånd</button><button class="ksp"><svg viewBox="0 0 24 24"><path d="M12 2v20" stroke="currentColor" stroke-width="2.400" stroke-dasharray="3 3"/><path d="M9 6v12L2 18zM15 6v12l7 0z" fill="currentColor"/></svg>Speil</button></div>`;
  const q = s => rot.querySelector(s), flate = q('.kflate'), lerret = q('.kflate canvas'), c = lerret.getContext('2d'), tips = q('.ktips'), bunn = document.createElement('canvas'), b2 = bunn.getContext('2d');
  { const f = q('.kfin'), x = f.getContext('2d'); papir(x, 192, 168); skaler(x, 192, 168); tegnFin(x, M, 1.25); }
  let rort = false, strek = [], naa = null, finger = null, f = 0, b = 0, id = 0, sendt = { id: 0, o: 0 }, lastet = false, skitten = true, raf = 0, bak = 0, ferdig = false, hentet = [], maks = MAKS, vh = false, sp = false, raa = null, nivaa = -2, malt = '', dommen = null, sistDom = 0;
  const alt = () => naa ? [...strek, naa] : strek, qv = s => s.penn ? [...s.penn.pts, ...s.penn.v.slice(-1).flat()] : s.q, K = x => skaler(x, lerret.width, lerret.height);
  const grunn = () => { papir(b2, bunn.width, bunn.height); K(b2); strek.forEach(s => tegnStrek(b2, s)); skitten = true; };
  const mal = () => { const B = flate.clientWidth, H = flate.clientHeight, w = Math.max(150, Math.min(B, H * BX / BY)), pr = Math.min(2.5, devicePixelRatio || 1), h = w * BY / BX; lerret.style.width = w + 'px'; lerret.style.height = h + 'px'; lerret.width = bunn.width = Math.round(w * pr); lerret.height = bunn.height = Math.round(h * pr); grunn(); };
  const obs = new ResizeObserver(mal); obs.observe(flate); mal();
  const bilde = () => { raf = requestAnimationFrame(bilde); if (!skitten) return; skitten = false; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(bunn, 0, 0); if (naa) { K(c); tegnStrek(c, { f: naa.f, b: naa.b, q: qv(naa) }); } }; bilde();
  // De to stygge verktøyene ligger foran pennen: speilet snur, og venstrehånda skjelver og sklir ut
  const pos = e => { const r = lerret.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * BX, (e.clientY - r.top) / r.height * BY]; };
  const vri = ([x, y]) => { if (sp) x = BX - x; if (vh) { const t = performance.now() / 1000; x += Math.sin(t * 2.3) * 36 + Math.sin(t * 5.7 + 1) * 18 + (Math.random() - .5) * 34; y += Math.cos(t * 1.9) * 36 + Math.sin(t * 6.3 + 2) * 18 + (Math.random() - .5) * 34; } return [x, y]; };
  const brukt = () => blekk(alt()), full = () => brukt() > maks - 220;
  const send = () => { // sender bare det serveren ikke har fått
    if (!lastet) return; naa?.penn.tom(); if (naa) naa.p = naa.penn.p; const d = []; let n = 0;
    for (const s of alt()) { if (s.id < sendt.id) continue; let o = s.id === sendt.id ? sendt.o : 0; while (o < s.p.length && n < 3000) { const p = s.p.slice(o, o + 1400); d.push([s.id, s.f, s.b, o, p]); n += p.length + 30; o += p.length; sendt = { id: s.id, o }; } if (n >= 3000) break; }
    if (d.length) hj.send({ d }); if (naa) skitten = true;
  };
  const puls = setInterval(send, 90);
  const slipp = () => { if (!naa) return; send(); const s = { id: naa.id, f: naa.f, b: naa.b, p: naa.penn.p, q: naa.penn.pts }; naa = null; strek.push(s); K(b2); tegnStrek(b2, s); skitten = true; send(); };
  lerret.onpointerdown = e => { e.preventDefault(); if (finger !== null || !lastet || ferdig) return; if (full()) { tips.textContent = 'Tomt for maling! Trykk Angre for å få mer.'; return hj.vibrer(60); } rort = true; finger = e.pointerId; try { lerret.setPointerCapture(finger); } catch {} raa = pos(e); const penn = new Penn(...vri(raa)); naa = { id: ++id, f, b, p: penn.p, penn }; tips.textContent = ''; skitten = true; };
  lerret.onpointermove = e => { if (e.pointerId !== finger || !naa) return; const l = e.getCoalescedEvents?.() || []; for (const x of l.length ? l : [e]) { const p = pos(x); if (vh && Math.hypot(p[0] - raa[0], p[1] - raa[1]) < 17) continue; raa = p; naa.penn.til(...vri(p)); } naa.p = naa.penn.p; skitten = true; if (full()) { finger = null; slipp(); hj.vibrer(80); tips.textContent = 'Tomt for maling!'; } };
  lerret.onpointerup = lerret.onpointercancel = lerret.onlostpointercapture = e => { if (e.pointerId !== finger) return; finger = null; slipp(); };
  const velgF = i => { f = i; rot.querySelectorAll('[data-f]').forEach((x, k) => x.classList.toggle('na', k === i)); rot.style.setProperty('--penn', FARGER[i]); }, velgB = i => { b = i; rot.querySelectorAll('[data-b]').forEach((x, k) => x.classList.toggle('na', k === i)); };
  rot.querySelectorAll('[data-f]').forEach((x, i) => x.onpointerdown = () => { velgF(i); hj.vibrer(12); }); rot.querySelectorAll('[data-b]').forEach((x, i) => x.onpointerdown = () => { velgB(i); hj.vibrer(12); });
  q('.kvh').onpointerdown = e => { vh = !vh; e.currentTarget.classList.toggle('na', vh); hj.vibrer(vh ? [20, 20, 20, 20, 20] : 12); }; q('.ksp').onpointerdown = e => { sp = !sp; e.currentTarget.classList.toggle('na', sp); lerret.classList.toggle('speil', sp); hj.vibrer(12); };
  q('.kangre').onpointerdown = () => { if (naa || !strek.length || !lastet || ferdig) return; rort = true; send(); const s = strek.pop(), n = strek[strek.length - 1]; hj.send({ angre: s.id }); sendt = n ? { id: n.id, o: n.p.length } : { id: 0, o: 0 }; tips.textContent = ''; hj.vibrer(20); grunn(); };
  velgF(0); velgB(0); hj.send({ hei: 1 }); let spurt = Date.now();
  // Kullnissen kikker over skulderen: samme dommer som i galleriet, men her bare i fem trinn
  function kikk() {
    const nokkel = alt().map(s => s.id + ':' + (s.penn ? s.penn.pts.length : s.q.length)).join(); if (nokkel === malt || Date.now() - sistDom < 650) return; malt = nokkel; sistDom = Date.now(); const d = dommen = dom(mi, alt().map(s => ({ f: s.f, b: s.b, q: qv(s) })));
    const n = d.g === 'tomt' ? -1 : d.g === 'lite' ? -3 : d.g === 'rabbel' ? -4 : d.s < 24 ? 0 : d.s < 45 ? 1 : d.s < 65 ? 2 : d.s < 82 ? 3 : 4, vis = n < 0 ? (n === -4 ? 1 : 2) : n; q('.km u').style.width = (n === -1 ? 3 : Math.max(5, d.s)) + '%'; q('.km').dataset.n = Math.max(0, n < 0 ? 1 : n);
    if (n === nivaa) return; const opp = n > nivaa && n > 0; nivaa = n; q('.kf').innerHTML = kritiker(vis); q('.ko').textContent = n === -1 ? 'Jeg følger med!' : n === -3 ? 'Mer! Tegn mer!' : n === -4 ? `Hvor ble det av ${M.b}?` : ORD[n][Math.floor(Math.random() * ORD[n].length)]; const e = q('.kdom'); e.classList.remove('opp'); if (opp) { void e.offsetWidth; e.classList.add('opp'); hj.vibrer(n === 4 ? [30, 30, 60] : 20); }
  }
  q('.kf').innerHTML = kritiker(2); q('.ko').textContent = 'Jeg følger med!';
  return {
    fikk(x) { if (!x.alt || lastet) return; if (x.forst) { hentet = []; strek = []; } hentet.push(...x.alt); if (!x.ferdig) return; for (const [i, fa, br, o, p] of hentet) { const s = strek.find(y => y.id === i); if (s) s.p += p; else strek.push({ id: i, f: fa, b: br, p }); } for (const s of strek) s.q = punkter(s.p); const s = strek[strek.length - 1]; id = Math.max(id, s ? s.id : 0); sendt = s ? { id: s.id, o: s.p.length } : { id: 0, o: 0 }; lastet = true; hentet = []; grunn(); },
    ramme(m) {
      maks = m.maks || maks; if (lastet && !rort && m.siste && (m.siste[0] !== sendt.id || m.siste[1] !== sendt.o) && Date.now() - spurt > 1000) lastet = false; // tegningen har endret seg på serveren uten at vi har rørt den: hent den på nytt
      if (!lastet && Date.now() - spurt > 950) { spurt = Date.now(); hj.send({ hei: 1 }); }
      if (m.f !== 'tegn' && !ferdig) { ferdig = true; finger = null; slipp(); send(); rot.classList.add('stopp'); hj.vibrer([80, 60, 160]); tips.textContent = 'Malingen er tørr!'; }
      const s = Math.ceil(m.ig / 1000), e = q('.ktid'); if (e.textContent !== String(s)) { e.textContent = s; e.classList.toggle('snart', s <= 5); if (s <= 5 && s > 0) hj.vibrer(15); } q('.kbar i').style.width = Math.min(100, m.ig / TEGN * 100) + '%';
      if (!ferdig) { if (!strek.length && !naa) tips.textContent = 'Tegn her med fingeren'; else if (!full()) tips.textContent = ''; kikk(); }
      if (lastet && m.siste) { const [i, o, n] = m.siste, likt = i === sendt.id && o === sendt.o && n === alt().length; bak = likt || naa || !rort ? 0 : bak + 1; if (bak > 8 && !ferdig) { bak = 0; hj.send({ visk: 1 }); sendt = { id: 0, o: 0 }; } } // ble noe borte på veien? Da sendes alt på nytt
    },
    slutt() { clearInterval(puls); cancelAnimationFrame(raf); obs.disconnect(); },
  };
}

export default {
  start(rot, S, hj) {
    let del = '', app = null, mini = [], mal = 0, spurt = Date.now(), valgt = -1, n = 0; const q = s => rot.querySelector(s), info = () => hj.S.spor?.lek || S.spor.lek; document.querySelector('#tid')?.remove();
    const bytt = (d, html) => { if (del === d) return false; app?.slutt?.(); app = null; del = d; rot.dataset.del = d; rot.classList.remove('stopp'); rot.innerHTML = html; return true; };
    const maling = (l, d) => { const c = l.getContext('2d'); papir(c, l.width, l.height); skaler(c, l.width, l.height); for (const s of lesSmaa(d)) tegnStrek(c, s, 0, 1e9, 1.15); };
    const merk = () => rot.querySelectorAll('.kvalg button').forEach(b => b.classList.toggle('na', +b.dataset.i === valgt));
    const visAlle = () => { // de små bildene kommer etter hvert, og hvert bilde får sin egen knapp
      const e = q('.kvalg'); if (!e) return; const alle = Math.max(n, mini.length); e.dataset.k = alle <= 1 ? 1 : alle <= 6 ? 2 : 3;
      for (const [nr, d] of mini) if (!e.querySelector(`[data-i="${nr}"]`)) { const b = document.createElement('button'); b.dataset.i = nr; b.setAttribute('aria-label', `Bilde ${nr + 1}`); b.innerHTML = `<canvas width="384" height="336"></canvas><i>${nr + 1}</i><span>Verst!</span>`; maling(b.firstChild, d); b.onclick = () => { valgt = nr; mal = Date.now(); hj.send({ v: nr }); hj.vibrer([30, 30, 60]); merk(); const h = q('.kstem small'); if (h) h.textContent = 'Stemmen er levert. Du kan ombestemme deg.'; }; const etter = [...e.children].find(x => +x.dataset.i > nr); e.insertBefore(b, etter || null); }
      merk();
    };
    hj.send({ hei: 1 });
    return {
      ramme(m) {
        if (m.h) { app?.fikk?.(m.h); if (m.h.b) { for (const x of m.h.b) if (!mini.some(y => y[0] === x[0])) mini.push(x); mini.sort((a, b) => a[0] - b[0]); n = m.h.n; visAlle(); } return; }
        if (m.f === 'tegn' || m.f === 'luft') { if (del !== 'tegn') { bytt('tegn', ''); app = tegner(rot, hj, info().m); } app.ramme(m); return; }
        if (m.f === 'galleri') {
          if (bytt('galleri', `<div class="kse"><div class="khode">${kritiker(2)}</div><h2></h2><p></p></div><div class="kreak">${REAK.map(([t, s], i) => `<button data-r="${i}">${s}<b>${t}</b></button>`).join('')}</div>`)) { let sist = 0; rot.querySelectorAll('[data-r]').forEach(b => b.onpointerdown = () => { if (Date.now() - sist < 680) return; sist = Date.now(); hj.send({ r: +b.dataset.r }); hj.vibrer(25); b.classList.remove('na'); void b.offsetWidth; b.classList.add('na'); }); }
          const min = m.paa, h = m.g < 0 ? 'Kullnissen er på vei …' : min ? (m.s != null ? `<b class="kstor">${m.s}</b> styggpoeng` : 'Nå henger bildet ditt!') : 'Se på TV-en!', p = min && m.x ? `«${hj.esc(m.x)}»` : min ? 'Hold deg fast …' : m.s != null ? `Du fikk <b>${m.s}</b> styggpoeng.` : m.nr < 0 ? 'Arket ditt var tomt. Uff da.' : 'Bildet ditt kommer snart.', k = h + p;
          if (rot.sist !== k) { rot.sist = k; q('.kse h2').innerHTML = h; q('.kse p').innerHTML = p; q('.khode').innerHTML = min && m.s != null ? kritiker(m.s < 24 ? 0 : m.s < 45 ? 1 : m.s < 65 ? 2 : m.s < 82 ? 3 : 4) : min ? hj.figur(hj.jeg.fig) : kritiker(2); if (min) { hj.vibrer(m.s != null ? [40, 40, 40, 40, 160] : [120, 60, 120]); if (m.s >= 82) hj.regn(30); } } return;
        }
        if (m.f === 'stem') {
          n = m.n; if (bytt('stem', `<div class="kstem"><h2>Hvilken er aller verst?</h2><small>${n ? 'Trykk på det styggeste bildet.' : 'Ingen bilder å stemme på. Se på TV-en!'}</small></div><div class="kbar"><i></i></div><div class="kvalg"></div>`)) { visAlle(); hj.vibrer([60, 40, 60]); }
          if (m.v >= 0 && m.v !== valgt && Date.now() - mal > 1200) { valgt = m.v; merk(); } q('.kbar i').style.width = Math.min(100, m.ig / STEM * 100) + '%'; if (mini.length < n && Date.now() - spurt > 1500) { spurt = Date.now(); hj.send({ hei: 1 }); }
        }
      },
      slutt() { app?.slutt?.(); },
    };
  },
  resultat(S, hj) {
    const F = S.fasit, r = F.r.find(x => x[0] === hj.meg), s = r?.[1] ?? 0, v = r?.[2] ?? 0, tr = F.traff.includes(hj.meg) ? ' Du stemte på den verste!' : '', tall = `${s} styggpoeng og ${v} ${v === 1 ? 'stemme' : 'stemmer'}.`;
    if (hj.meg === F.verst) return { tittel: 'Verdens verste!', under: `${tall} Gratulerer, og unnskyld til alle som så den.` }; if (hj.meg === F.finest) return { tittel: 'Skuffende pent!', under: `Bare ${s} styggpoeng. Du får 100 i trøst.` };
    if (!r || s <= 5) return { tittel: 'Tomt ark!', under: 'Det er ikke stygt. Det er latskap.' + tr }; return { tittel: s >= 82 ? 'Grusomt bra!' : s >= 60 ? 'Skikkelig stygt!' : s >= 35 ? 'Ganske stygt!' : 'Altfor pent!', under: tall + tr };
  },
};
