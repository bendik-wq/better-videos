// Mobilen: først seks reinsdyr og tre sjetonger, så en stor heieknapp som banker i takt, med en gulrot og en snøball under.
import { DYR, KLAR, SLARK, GULROT, SNO, hode, virksom, odds as od } from './dyr.js';
import { innsatsvelger } from '../felles/innsats.js';
const PLASS = ['først', 'nummer to', 'nummer tre', 'nummer fire', 'nummer fem', 'sist'];

export default {
  start(rot, S, hj) {
    const lek = S.spor.lek, q = s => rot.querySelector(s), navn = p => hj.esc(hj.spiller(p)?.navn || 'Noen'), dunk = (e, k = 'dunk') => { if (!e) return; e.classList.remove(k); void e.offsetWidth; e.classList.add(k); };
    let m = null, side = '', dyr = -1, sats = 0, rort = 0, sistHei = 0, rekke = 0, forrige = -1, svarT = 0, ur = 0, velger = '', ferdig = 0, takt = 0;
    const vis = (navnet, html, klasse = '') => { if (side === navnet) return false; side = navnet; rot.innerHTML = `<div class="rd ${klasse}">${html}</div>`; return true; };
    const farge = d => { const e = q('.rd'); if (e && d >= 0) { e.style.setProperty('--f', DYR[d].farge); e.style.setProperty('--m', DYR[d].mork); } };

    // --- Velg dyr og innsats ---
    const valg = () => {
      if (vis('velg', `<h2>${lek.nr ? 'Gulløpet: hvem vinner?' : 'Hvem vinner løpet?'}<b class="sek"></b></h2><div class="kort">${DYR.map((x, d) => `<button class="dk" data-d="${d}" style="--f:${x.farge};--l:${x.lys};--m:${x.mork}" aria-label="${x.navn}, odds ${od(lek.odds[d])}"><b class="nr">${d + 1}</b>${hode(d)}<span>${x.kort}</span><b class="od">×${od(lek.odds[d])}</b></button>`).join('')}</div><p class="om">Trykk på det dyret du tror på</p><div class="inns"></div>`)) {
        const iv = innsatsvelger(q('.inns'), m.sum, hj, i => { sats = i; rort = Date.now(); hj.send({ s: i }); gev(); }, { ord: '' }); iv.vis(sats = m.s);
        rot.querySelectorAll('.dk').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); dyr = +b.dataset.d; rort = Date.now(); hj.send({ d: dyr, s: sats }); hj.vibrer([25, 30, 45]); dunk(b); merk(); }));
        dyr = m.dyr; merk();
      }
    };
    const merk = () => { rot.querySelectorAll('.dk').forEach(b => { const ja = +b.dataset.d === dyr; b.classList.toggle('valgt', ja); b.setAttribute('aria-pressed', ja); }); q('.kort')?.classList.toggle('har', dyr >= 0); gev(); };
    const gev = () => { const e = q('.om'); if (!e || dyr < 0) return; const o = lek.odds[dyr], s = virksom(m.sum[sats], o); e.innerHTML = `<small>${DYR[dyr].om}</small>Vinner ${DYR[dyr].kort}, får du <b>${hj.tall(Math.round(s * o / 10) * 10)}</b>`; dunk(e); };

    // --- På startstreken ---
    const klar = () => { if (vis('klar', dyr >= 0 ? `${hode(dyr, 'stor')}<h2>${DYR[dyr].navn}</h2><div class="lamper"><i></i><i></i><i></i></div><p>Trykk <b>HEI</b> i takt med trommen når løpet går!</p>` : `<h2>Gjør deg klar!</h2><div class="lamper"><i></i><i></i><i></i></div><p>Du satset ikke, men du kan kaste både gulrot og snøball.</p>`, 'full')) { farge(dyr); hj.vibrer(30); } rot.querySelectorAll('.lamper i').forEach((e, i) => { const paa = KLAR - m.i > i * 800 - 60; if (paa && !e.classList.contains('paa')) { e.classList.add('paa'); hj.vibrer(35); } }); };

    // --- Løpet ---
    const lop = () => {
      if (vis('lop', `<div class="stat"><span class="tegn">${dyr >= 0 ? hode(dyr) : ''}</span><b class="plass"></b><span class="bak"></span><div class="lin"><i></i></div></div><button class="hei" ${dyr < 0 ? 'disabled' : ''}><i class="ring"></i><b>HEI!</b><small></small></button><div class="verk"><button class="kast g">${GULROT}<span>Gulrot<small>gir fart</small></span></button><button class="kast b">${SNO}<span>Snøball<small>bremser</small></span></button></div><div class="hvem" hidden></div><div class="svar2" hidden></div>`, 'lop')) {
        farge(dyr); hj.vibrer([60, 40, 160]); if (lek.gull === hj.meg) { q('.kast.g').classList.add('gull'); q('.kast.g span').innerHTML = 'Gullgulrot<small>dobbel fart!</small>'; } if (dyr < 0) q('.hei small').textContent = 'Du satset ikke'; slag(620);
        q('.hei').addEventListener('pointerdown', e => {
          e.preventDefault(); const n = performance.now(), a = n - sistHei; sistHei = n; if (m.las || dyr < 0) return; hj.send({ hei: 1 }); const treff = Math.abs(a - takt) <= SLARK, b = q('.hei'); rekke = treff ? rekke + 1 : 0; slag(takt); hj.vibrer(treff ? 22 : 8); dunk(b, treff ? 'treff' : 'dunk'); b.style.setProperty('--h', Math.min(1, rekke / 16));
          q('.hei small').textContent = rekke > 1 ? `${rekke} i takt!` : a < takt - SLARK ? 'Litt saktere …' : a < 2600 ? 'Litt fortere …' : 'Trykk i takt'; if (rekke && rekke % 8 === 0) { hj.vibrer([30, 30, 30, 30, 90]); hj.regn(14); }
        });
        rot.querySelectorAll('.kast').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); if (b.disabled) return; apne(b.classList.contains('g') ? 'g' : 'b'); }));
      }
      const st = [...m.st].map(Number), pl = dyr < 0 ? -1 : st.indexOf(dyr); if (pl >= 0 && pl !== forrige) { const e = q('.plass'); e.textContent = pl + 1 + '.'; if (forrige >= 0) { dunk(e, pl < forrige ? 'opp' : 'ned'); hj.vibrer(pl < forrige ? [15, 25, 40] : 60); } q('.rd').classList.toggle('leder', pl === 0); forrige = pl; }
      if (pl >= 0) { q('.bak').textContent = pl === 0 ? 'Leder løpet!' : `${m.bak.toFixed(1).replace('.', ',')} m bak`; q('.lin i').style.width = m.x * 100 + '%'; }
      for (const [k, s] of [['g', '.kast.g'], ['b', '.kast.b']]) { const b = q(s), brukt = !m[k] || m.spurt; if (b.disabled !== !!brukt) { b.disabled = !!brukt; if (velger === k) lukk(); } }
      if (takt !== m.takt) { const for_ = takt; slag(m.takt); if (for_ && m.spurt) { q('.rd').classList.add('spurt'); lukk(); hj.vibrer([40, 30, 40, 30, 40]); q('.hei small').textContent = 'Innspurt! Fortere!'; } }
      if (m.las && !q('.rd').classList.contains('las')) { q('.rd').classList.add('las'); q('.hei').disabled = true; q('.hei b').textContent = 'Se på TV-en!'; q('.hei small').textContent = ''; hj.vibrer(200); }
    };
    const slag = ms => { takt = ms; const r = q('.ring'); if (!r) return; r.style.animationDuration = ms + 'ms'; r.style.animation = 'none'; void r.offsetWidth; r.style.animation = ''; r.style.animationDuration = ms + 'ms'; };
    const lukk = () => { velger = ''; const e = q('.hvem'); if (e) { e.hidden = true; e.innerHTML = ''; } };
    const apne = k => { // hvem skal få den? Seks store hoder i den rekkefølgen de ligger akkurat nå
      if (velger === k) return lukk(); velger = k; const e = q('.hvem'), st = [...m.st].map(Number).filter(d => m.st.indexOf(d) >= m.n); hj.vibrer(20); e.className = 'hvem ' + k; e.innerHTML = `<h2>${k === 'g' ? 'Hvem får gulroten?' : 'Hvem skal få den i snuten?'}</h2><div class="hoder">${st.map(d => `<button data-d="${d}" class="${d === dyr ? 'mitt' : ''}" style="--f:${DYR[d].farge};--m:${DYR[d].mork}">${hode(d)}<b>${m.st.indexOf(d) + 1}</b><span>${d === dyr ? 'Ditt' : DYR[d].kort}</span></button>`).join('')}</div><button class="av">Vent litt</button>`; e.hidden = false; q('.av').addEventListener('pointerdown', x => { x.preventDefault(); lukk(); });
      e.querySelectorAll('.hoder button').forEach(b => b.addEventListener('pointerdown', x => { x.preventDefault(); const d = +b.dataset.d; hj.send({ [k]: d }); m[k] = 0; q('.kast.' + k).disabled = true; lukk(); hj.vibrer(k === 'g' ? [20, 30, 20, 30, 60] : [90]); si(k === 'g' ? `${GULROT}<span>Gulrot til ${DYR[d].kort}!</span>` : `${SNO}<span>Rett i snuten på ${DYR[d].kort}!</span>`, k); }));
    };
    const si = (html, k) => { const e = q('.svar2'); if (!e) return; clearTimeout(svarT); e.className = 'svar2 ' + k; e.innerHTML = html; e.hidden = false; dunk(e, 'inn'); svarT = setTimeout(() => { e.hidden = true; }, 1500); };

    // --- I mål ---
    const maal = () => { const pl = [...m.st].map(Number).indexOf(dyr); if (dyr < 0 || pl >= m.n) return; if (!vis('maal', `${hode(dyr, 'stor')}<h2>${pl ? `${DYR[dyr].kort} ble ${PLASS[pl]}` : `${DYR[dyr].kort} vant!`}</h2>`, 'full' + (pl ? '' : ' vant'))) return; farge(dyr); if (!pl) { hj.regn(80); hj.vibrer([60, 40, 60, 40, 60, 40, 260]); } else hj.vibrer(pl === 1 ? [40, 40, 40] : 120); };

    return {
      ramme(ny) {
        if (!ny) return; m = ny; if (m.d === 0) { if (Date.now() - rort > 900 && side === 'velg' && m.dyr >= 0 && m.dyr !== dyr) { dyr = m.dyr; merk(); } valg(); const e = q('.sek'), s = Math.ceil(m.i / 1000); if (e.textContent !== String(s)) { e.textContent = s; e.classList.toggle('snart', s < 5); if (s < 5 && s > 0 && dyr < 0) hj.vibrer(30); } return; }
        dyr = m.dyr; if (m.d === 1) return klar(); if (m.n && !ferdig) ferdig = Date.now() + (m.foto ? 1500 : 250); if (ferdig && Date.now() > ferdig) maal(); if (side !== 'maal') lop();
        for (const h of m.h || []) { if (h.t === 'hjelp') { si(`${hj.figur(hj.spiller(h.p)?.fig ?? 0)}<span>${navn(h.p)} ga ${DYR[dyr]?.kort} gulrot!</span>`, 'g'); hj.vibrer([20, 40, 20]); } if (h.t === 'snodd') { si(`${hj.figur(hj.spiller(h.p)?.fig ?? 0)}<span>${navn(h.p)} traff ${DYR[dyr]?.kort}!</span>`, 'b'); hj.vibrer([120, 40, 60]); dunk(q('.rd'), 'snodd'); } }
      },
      slutt() { clearTimeout(svarT); clearInterval(ur); },
    };
  },
  resultat(S, hj) {
    const F = S.fasit, v = F.valg?.[hj.meg]; if (!v) return { tittel: `${DYR[F.rekke[0]].kort} vant!`, under: 'Du satset ikke på noen denne gangen.' }; const pl = F.rekke.indexOf(v[0]), n = DYR[v[0]].kort;
    if (pl === 0) return { tittel: `${n} vant!`, under: `${hj.tall(v[1])} ble til ${hj.tall(v[1] + (F.gi?.[hj.meg] ?? 0))}. ${F.cm && F.cm < 100 ? `Bare ${F.cm} cm skilte!` : ''}` }; if (pl === 1) return { tittel: 'Så nær!', under: `${n} ble nummer to, så du får pengene tilbake.` };
    return { tittel: `${n} ble ${PLASS[pl]}`, under: `Nissen tok de ${hj.tall(v[1])} poengene du satset.` };
  },
};
