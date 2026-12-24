// Byggeplassen på mobilen: velg en kloss på hylla, trykk der den skal stå. Etterpå bomba, og så pumpa så lenge huset står.
import { B, BOMBE, H, HYLLE, KLOSS, PENGER, TOM, hoy, les, loft, niva, nissen, pris, soyler, tekst } from './hus.js';
import { fjell, kloss, uri } from './tegninger.js';
const BILDE = Object.fromEntries(HYLLE.map(k => [k, `url('${uri(kloss(k))}')`])), FJELL = [0, 1, 2].map(n => `url('${uri(fjell(n))}')`);

export default {
  start(rot, S, hj) {
    rot.innerHTML = `<div class="overst"></div><div class="tomt"><div class="fjell"></div><div class="lava bak"></div><div class="husrom"><div class="losfra"></div></div><div class="bakke"></div><div class="lava foran"></div><div class="utrop"></div></div><div class="under"></div>`;
    const q = s => rot.querySelector(s), overst = q('.overst'), tomt = q('.tomt'), rom = q('.husrom'), hus = q('.losfra'), under = q('.under'), rop = q('.utrop'), berg = q('.fjell'), lava = rot.querySelectorAll('.lava'), nisse = document.createElement('div');
    nisse.className = 'nisse'; nisse.innerHTML = hj.figur(hj.jeg.fig); hus.append(nisse); berg.style.backgroundImage = FJELL[0];
    // s: søylene slik de ser ut på skjermen, med ett element per kloss
    let s = null, valgt = 'm', m = null, side = '', sendt = 0, sist = { x: -1, t: 0 }, u0 = 0, tU = 0, ute = 0, fareS = 0, nysS = 0, pump = 0, bomba = null, lever = true, gjentatt = 0;
    const navn = p => hj.esc(hj.spiller(p)?.navn || 'noen'), penger = () => PENGER - pris(tekst(s.map(c => c.map(k => k.k)))), kloss_ = (k, ny) => { const e = document.createElement('i'); e.className = 'kl' + (ny ? ' ny' : ''); e.style.backgroundImage = BILDE[k]; hus.append(e); return { k, v: 0, e }; };
    const gjester = Array.from({ length: B }, (_, x) => { const e = document.createElement('div'); e.className = 'gjest'; e.textContent = '+'; e.style.setProperty('--x', x); hus.append(e); return e; });

    function legg() {
      const c = s.map(l => l.map(k => [k.k, k.v])), l = loft(c); hus.style.setProperty('--loft', l);
      s.forEach((l, x) => { let y = 0; l.forEach((k, i) => { const h = hoy([k.k, k.v]), st = k.e.style; st.setProperty('--x', x); st.setProperty('--y', y); st.setProperty('--hh', h); st.setProperty('--v', Math.round(Math.min(1, k.v / KLOSS[k.k].taal) * 80) / 100); k.e.classList.toggle('pale', k.k === 'o' && !i); y += h; }); const g = gjester[x]; g.style.setProperty('--y', y); g.classList.toggle('fullt', l.length >= H || !m || m.f !== 'bygg' || !!m.k || KLOSS[valgt].pris > penger()); });
      const [b, h] = nissen(c); tomt.style.setProperty('--tett', h + l > 6.05 ? 7.2 / (h + l + 1.2) : 1); nisse.style.setProperty('--x', b); nisse.style.setProperty('--y', h);
    }
    const ta = (x, i) => { const [k] = s[x].splice(i, 1); k.e.classList.add('borte'); k.e.classList.remove('ny'); setTimeout(() => k.e.remove(), 320); return k; };
    // Får skjermen lik det serveren sier. Mangler en kloss, er det den varmeste som røk.
    const inni = (a, b) => { let i = 0; for (const k of a) if (k === b[i]) i++; return i === b.length; };
    function synk(ny) {
      if (!s) { s = ny.map(l => l.map(([k, v]) => ({ ...kloss_(k), v }))); return legg(); }
      ny.forEach((l, x) => {
        while (s[x].length > l.length) { const mal = l.map(k => k[0]), i = s[x].map((k, i) => [k.v / KLOSS[k.k].taal, i]).sort((a, b) => b[0] - a[0]).map(a => a[1]).find(i => inni(s[x].filter((_, j) => j !== i).map(k => k.k), mal)) ?? s[x].length - 1; ta(x, i); }
        l.forEach(([k, v], i) => { const q = s[x][i]; if (!q) s[x].push({ ...kloss_(k, 1), v }); else { if (q.k !== k) { q.k = k; q.e.style.backgroundImage = BILDE[k]; } q.v = v; } });
      }); legg();
    }
    const send = () => { sendt = Date.now(); hj.send({ b: tekst(s.map(l => l.map(k => k.k))) }); }, tips = t => { const e = q('.tips'); if (e) e.textContent = t; };
    function pung() { const n = penger(), e = q('.pung'); if (!e) return; e.style.setProperty('--igjen', n / PENGER * 100); e.querySelector('b').textContent = `${n} kr`; under.querySelectorAll('.hylle button').forEach(b => { b.classList.toggle('valgt', b.dataset.k === valgt); b.classList.toggle('dyr', KLOSS[b.dataset.k].pris > n); }); }
    const nei = t => { tips(t); hj.vibrer([25, 40, 25]); const e = q('.pung'); if (e) { e.classList.remove('rist'); void e.offsetWidth; e.classList.add('rist'); } };

    tomt.onpointerdown = e => {
      e.preventDefault(); if (!s || side !== 'bygg') return; const r = rom.getBoundingClientRect(), cw = r.width / B, ch = r.height / H, xx = (e.clientX - r.left) / cw, x = xx > -.7 && xx < B + .7 ? Math.max(0, Math.min(B - 1, Math.floor(xx))) : -1, i = Math.floor((r.bottom - loft(s.map(l => l.map(k => [k.k, 0]))) * ch - e.clientY) / ch), l = s[x]; if (!l) return;
      const rask = sist.x === x && Date.now() - sist.t < 650; // to raske trykk på samme sted bygger videre oppover
      if (i < l.length && !rask) { const k = ta(x, Math.max(0, i)); hj.vibrer(12); tips(`Du fikk ${KLOSS[k.k].pris} kr tilbake`); }
      else if (l.length >= H) return nei('Den søyla når helt til taket'); else if (KLOSS[valgt].pris > penger()) return nei(`Du har bare ${penger()} kr igjen`);
      else { l.push(kloss_(valgt, 1)); sist = { x, t: Date.now() }; hj.vibrer(22); tips(KLOSS[valgt].tips); }
      legg(); pung(); gjentatt = 0; send();
    };
    const folk = (l, klasse) => `<div class="folk ${klasse}">${l.map(p => `<button type="button" data-p="${hj.esc(p)}">${hj.figur(hj.spiller(p)?.fig || 0)}<span>${navn(p)}</span></button>`).join('')}</div>`;
    // Det som står over og under byggeplassen skiftes bare når spillet går videre
    function vis(ny) {
      if (ny === side) return; const for_ = side; side = ny; rop.textContent = ''; rot.classList.toggle('ut', ['pump', 'ute', 'hei', 'vant'].includes(ny));
      if (ny === 'bygg') {
        overst.innerHTML = `<div class="pung"><i></i><b></b></div><button class="knapp ferdig" type="button">Ferdig</button>`; under.innerHTML = `<p class="tips">${for_ ? 'Bygg videre!' : 'Høyt hus, og sterkt nederst!'}</p><div class="hylle">${HYLLE.map(k => `<button type="button" data-k="${k}"><i style="background-image:${BILDE[k]}"></i>${KLOSS[k].navn}<b>${KLOSS[k].pris}</b></button>`).join('')}</div>`;
        under.querySelectorAll('.hylle button').forEach(b => { b.onpointerdown = e => { e.preventDefault(); valgt = b.dataset.k; hj.vibrer(10); tips(KLOSS[valgt].tips); legg(); pung(); }; }); q('.ferdig').onclick = () => { if (!s.some(l => l.length)) return nei('Bygg litt først!'); hj.send({ klar: 1 }); hj.vibrer(40); }; pung(); if (!for_) rop.textContent = 'Trykk her for å bygge!';
      }
      if (ny === 'bombe') { overst.innerHTML = '<h2>Hvem får lavabomba di?</h2>'; under.innerHTML = folk(m.kand, '') + '<button class="knapp stille mer" type="button">Bygg videre</button>'; under.querySelectorAll('.folk button').forEach(b => { b.onpointerdown = e => { e.preventDefault(); hj.send({ m: b.dataset.p }); hj.vibrer([30, 40, 60]); }; }); }
      if (ny === 'klar') { overst.innerHTML = '<h2>Nå kommer den …</h2>'; under.innerHTML = `<h2>${m.m ? `Bomba er på vei til ${navn(m.m)}` : 'Huset er klart'}</h2><p class="tips">${m.m ? 'Ikke si det til noen!' : 'Se på vulkanen'}</p><button class="knapp stille mer" type="button">Bygg videre</button>`; }
      const mer = q('.mer'); if (mer) mer.onclick = () => hj.send({ klar: 0 });
      if (ny === 'pump') { overst.innerHTML = '<h2 class="antall">Lavaen kommer!</h2>'; under.innerHTML = '<button class="pumpe" type="button"><i></i>PUMP!<small>Trykk og trykk, så kjøler du huset</small></button>'; }
      if (ny === 'ute') { nisse.classList.add('vekk'); overst.innerHTML = `<h2>${m.av ? `${navn(m.av)} bombet deg ut!` : 'Rett i snøfonna!'}</h2>`; under.innerHTML = m.inne.length ? `<h2>Hvem heier du på?</h2>${folk(m.inne, 'heie')}` : '<h2>Se på TV-en!</h2>'; under.querySelectorAll('.folk button').forEach(b => { b.onpointerdown = e => { e.preventDefault(); hj.send({ hei: b.dataset.p }); hj.vibrer(30); }; }); }
      if (ny === 'hei') { overst.innerHTML = `<h2>Du heier på ${navn(m.hei)}</h2>`; under.innerHTML = `<button class="pumpe" type="button"><i></i>PUMP!<small>Hjelp ${navn(m.hei)} med å kjøle huset</small></button>`; }
      if (ny === 'vant') { overst.innerHTML = '<h2>Du står igjen!</h2>'; under.innerHTML = '<h2>Huset ditt slo vulkanen!</h2>'; hj.regn(90); hj.vibrer([60, 40, 60, 40, 200]); }
      const pu = q('.pumpe'); if (pu) pu.onpointerdown = e => { e.preventDefault(); hj.send({ p: 1 }); hj.vibrer(14); pump = Math.min(1, pump + .13); };
      legg();
    }
    // Lavaen stiger jevnt mellom meldingene
    (function steg() {
      if (!lever) return; requestAnimationFrame(steg); if (!m || !s) return; pump = Math.max(0, pump - .012); q('.pumpe i')?.style.setProperty('--k', pump);
      if (m.f !== 'ut') { const om = (m.s - (Date.now() - tU)) / 1000; if (side !== 'bygg') { berg.style.backgroundImage = FJELL[om < 1.3 ? 1 : 0]; if (side === 'klar') rop.textContent = om < .15 ? 'ATSJO!' : om < 1.3 ? 'Ah … ah …' : ''; } return; }
      const u = u0 + (m.slutt ? 0 : (Date.now() - tU) / 1000), n = niva(u); lava.forEach(e => e.style.setProperty('--n', n)); const nys = u % 5 < .9 && u < 26 ? 2 : u % 5 > 3.9 ? 1 : 0; if (nys !== nysS) { nysS = nys; berg.style.backgroundImage = FJELL[nys]; if (nys === 2) hj.vibrer(60); if (side === 'pump' && Date.now() > ute) rop.textContent = nys === 2 ? 'ATSJO!' : ''; }
      const c = s.map(l => l.map(k => [k.k, k.v])), fare = side === 'pump' && nissen(c)[1] + loft(c) - n < 1 ? 1 : 0; if (fare !== fareS) { fareS = fare; tomt.classList.toggle('fare', !!fare); nisse.classList.toggle('redd', !!fare); if (fare) hj.vibrer([40, 60, 40]); }
    })();
    return {
      ramme(ny) {
        if (ny.h) { if (ny.h.t === 'bombe') { rop.textContent = `${hj.spiller(ny.h.fra)?.navn || 'Vulkanen'} bombet deg!`; ute = Date.now() + 1500; setTimeout(() => { if (Date.now() > ute - 100) rop.textContent = ''; }, 1500); hj.vibrer([200, 50, 200]); tomt.style.animation = 'none'; void tomt.offsetWidth; tomt.style.animation = 'rist .35s'; } return; }
        m = ny; tU = Date.now();
        if (m.f === 'bygg') {
          if (!s) { synk(soyler(m.b).map(l => l.map(k => [k, 0]))); } vis(!m.k ? 'bygg' : m.m || !m.kand.length ? 'klar' : 'bombe'); if (m.b !== TOM && rop.textContent.startsWith('Trykk')) rop.textContent = '';
          if (side === 'bygg') {
            // Kom ikke huset fram, sendes det igjen. En skjerm ingen rører, følger serveren, så to åpne skjermer ikke sletter for hverandre.
            if (m.b !== tekst(s.map(l => l.map(k => k.k))) && Date.now() - sendt > 900) { if (sendt && gjentatt++ < 3) send(); else { synk(soyler(m.b).map(l => l.map(k => [k, 0]))); pung(); } }
            const om = Math.ceil((m.s - BOMBE) / 1000); if (om <= 5 && om > 0) rop.textContent = om; } else { const b = soyler(m.b); if (m.b !== tekst(s.map(l => l.map(k => k.k)))) synk(b.map(l => l.map(k => [k, 0]))); const e = q('.mer'); if (e) e.hidden = m.s < BOMBE + 1500; }
          return;
        }
        u0 = m.u; { const e = q('.antall'); if (e) e.textContent = m.u < 6 || !m.n ? 'Lavaen kommer!' : m.n === 2 ? 'Bare to hus igjen!' : `${m.n} hus står igjen`; } vis(m.ut ? (m.hei ? 'hei' : 'ute') : m.vant ? 'vant' : 'pump'); synk(les(m.c)); if (side === 'ute' && !m.hei && m.inne.join() !== bomba) { bomba = m.inne.join(); side = ''; vis('ute'); }
      },
      slutt() { lever = false; },
    };
  },
  resultat(S, hj) {
    const r = S.fasit?.rekke || [], i = r.findIndex(q => q[0] === hj.meg); if (i < 0) return {}; const [, sek] = r[i], ko = (S.fasit.ko || []).filter(q => q[0] === hj.meg).length, t = String(sek).replace('.', ','), pl = 1 + r.filter(q => q[1] > sek).length;
    if (S.fasit.vinnere.includes(hj.meg)) return { tittel: r.length > 1 ? 'Huset ditt sto lengst!' : 'For et hus!', under: `Det holdt i ${t} sekunder.` };
    return { under: `Huset sto i ${t} sekunder. Du ble nummer ${pl} av ${r.length}.${ko ? ' Bomba di slo ut et helt hus!' : ''}` };
  },
};
