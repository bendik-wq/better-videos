// Kontrollen: løs oppgaven, vift bort smånissene og velg hvem som skal få gaven.
import { ventetid } from './server.js';
const PIL = ['oppover', 'mot høyre', 'nedover', 'mot venstre'];
const SLOYFE = '<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="#ffc22e" stroke="#b97f00" stroke-width="4" stroke-linejoin="round"><path d="M50 50C30 14 4 20 8 48s26 26 42 2zM50 50c20-36 46-30 42-2s-26 26-42 2z"/><path d="M46 54 30 90l14-6 6-26 6 26 14 6-16-36z"/><circle cx="50" cy="51" r="11"/></g></svg>';
const GAVE = '<svg class="gava" viewBox="-60 -72 120 124" aria-hidden="true"><path d="M8-42c22 2 30-8 24-22" fill="none" stroke="#e8d2a6" stroke-width="6"/><circle class="gnist" cx="32" cy="-64" r="7" fill="#fff2c0"/><rect x="-44" y="-26" width="88" height="74" rx="10" fill="#6a2bd9"/><rect x="-9" y="-26" width="18" height="74" fill="#ffc22e"/><rect x="-52" y="-42" width="104" height="22" rx="7" fill="#7d3ff0"/><path d="M-10-42h20v22h-20zM0-44c-12-22-34-14-28-2s20 8 28 2c8 6 22 10 28-2s-16-20-28 2z" fill="#ffc22e"/><circle cy="14" r="27" fill="#ffc22e"/><circle cy="14" r="21" fill="#fff3d6"/><path class="viser" d="M0 14V0" stroke="#c4162e" stroke-width="6" stroke-linecap="round"/></svg>';
export default {
  start(rot, S, hj) {
    let vis = '', forrige = {}, tikk = 0, fase = 0, tid = 0, sendt = 0; const navn = p => hj.esc(hj.spiller(p)?.navn || 'Noen'), fig = p => hj.figur(hj.spiller(p)?.fig ?? 0), q = s => rot.querySelector(s);
    const sett = (nokkel, html, klasse, etter) => { if (vis === nokkel) return; vis = nokkel; rot.innerHTML = html; rot.className = 'lek lek-tikk ' + klasse; etter?.(); };
    const trykk = (e, f) => { if (e) e.onpointerdown = ev => { ev.preventDefault(); f(ev); }; }, hode = t => `<div class="tikkhode">${GAVE}<h2>${t}</h2></div>`;
    const status = m => m.g.length ? m.g.slice(0, 4).map(g => `<div class="hvem" data-g="${g.i}">${fig(g.h)}<b>${navn(g.h)}</b></div>`).join('') : '<p>En ny gave er på vei …</p>';
    // Hele mobilen tikker i takt med gaven.
    const puls = setInterval(() => { if (!forrige.min) return; const f = fase + (performance.now() - tid) / ventetid(forrige.k), n = Math.floor(f); if (n === tikk) return; tikk = n; hj.vibrer(12 + forrige.k * 3); rot.classList.remove('slo'); void rot.offsetWidth; rot.classList.add('slo'); }, 30);
    function oppgave(m) {
      const o = m.o;
      if (o.type === 'dra') sett('o' + o.nr, hode(`Dra sløyfa ${PIL[o.r]}!`) + `<div class="dra"><i class="pil" style="--r:${o.r * 90}deg"><svg viewBox="0 0 100 100"><path d="M50 6 92 50H66v42H34V50H8z" fill="currentColor"/></svg></i><i class="bue">${SLOYFE}</i></div>`, 'min', () => {
        const d = q('.dra'), b = q('.bue'); let id = null, x0 = 0, y0 = 0;
        d.onpointerdown = e => { e.preventDefault(); id = e.pointerId; x0 = e.clientX; y0 = e.clientY; try { d.setPointerCapture(id); } catch {} };
        d.onpointermove = e => { if (e.pointerId !== id) return; const x = e.clientX - x0, y = e.clientY - y0; b.style.transform = `translate(${x}px,${y}px)`; if (Math.hypot(x, y) < 70) return; id = null; b.style.transform = ''; hj.send({ nr: o.nr, dra: Math.abs(x) > Math.abs(y) ? x > 0 ? 1 : 3 : y > 0 ? 2 : 0 }); hj.vibrer(30); };
        d.onpointerup = d.onpointercancel = () => { id = null; b.style.transform = ''; };
      });
      if (o.type === 'trykk') { sett('o' + o.nr, hode('Løsne alle sløyfene!') + `<div class="ruter">${o.ruter.map((r, i) => `<button data-i="${i}" style="grid-area:${1 + (r / 3 | 0)}/${1 + r % 3}" aria-label="Sløyfe">${SLOYFE}</button>`).join('')}</div>`, 'min', () => rot.querySelectorAll('.ruter button').forEach(b => trykk(b, () => { b.classList.add('vekk'); b.dataset.t = Date.now(); hj.send({ nr: o.nr, tapp: +b.dataset.i }); hj.vibrer(20); })));
        rot.querySelectorAll('.ruter button').forEach(b => { if (!o.igjen.includes(+b.dataset.i)) b.classList.add('vekk'); else if (Date.now() - (b.dataset.t || 0) > 600) b.classList.remove('vekk'); }); }
      if (o.type === 'form') { sett('o' + o.nr, hode('Finn den like og hold inne!') + `<div class="fasong" style="--f:var(--v${o.f})">${hj.form(o.f)}</div><div class="fire">${o.valg.map(i => `<button data-i="${i}" style="--f:var(--v${i})" aria-label="Form ${i + 1}">${hj.form(i)}</button>`).join('')}</div>`, 'min', () => rot.querySelectorAll('.fire button').forEach(b => { trykk(b, e => { try { b.setPointerCapture(e.pointerId); } catch {} b.classList.add('na'); hj.send({ nr: o.nr, hold: +b.dataset.i }); hj.vibrer(20); }); b.onpointerup = b.onpointercancel = () => { if (!b.classList.contains('na')) return; b.classList.remove('na'); hj.send({ nr: o.nr, slipp: 1 }); }; })); }
    }
    return { slutt() { clearInterval(puls); }, ramme(m) {
      if (m.h) { if (m.h.feil) { hj.vibrer([60, 40, 60]); rot.classList.remove('feilt'); void rot.offsetWidth; rot.classList.add('feilt'); } if (m.h.rask) hj.regn(m.h.rask); if (m.h.kilt) { const e = q('.kilsvar'); if (e) e.textContent = `Hi hi! ${hj.spiller(m.h.kilt)?.navn || 'Noen'} må vifte deg bort.`; } if (m.h.full) { const e = q('.kilsvar'); if (e) e.textContent = 'Det er kø for å kile den. Prøv igjen!'; } return; }
      const f = forrige; forrige = m; if (m.k != null) { fase = m.f; tid = performance.now(); if (!f.min && m.min) tikk = Math.floor(fase); rot.style.setProperty('--k', m.k / 9); rot.style.setProperty('--ms', ventetid(m.k) + 'ms'); }
      if (m.ut) {
        if (!f.ut) hj.vibrer(f.min ? [300, 60, 400] : 0);
        sett('ut' + m.g.map(g => g.i + g.h).join(), `<h2>${m.plass}. plass. Nå er du smånisse!</h2><p class="kilsvar">Kil en gave, så må den som holder den, vifte deg bort før neste kast.</p><div class="kil">${m.g.slice(0, 6).map(g => `<button data-g="${g.i}">${fig(g.h)}<span><b>Kil gaven</b>hos ${navn(g.h)}</span></button>`).join('') || '<p>Ingen gaver i ringen akkurat nå.</p>'}</div><p class="sott"></p>`, 'sot', () => rot.querySelectorAll('[data-g]').forEach(b => trykk(b, () => { if (b.disabled) return; hj.send({ kil: +b.dataset.g }); hj.vibrer(30); })));
        rot.querySelectorAll('.kil button').forEach(b => { const g = m.g.find(g => g.i === +b.dataset.g); b.disabled = m.vent > 0 || !g || !!g.luft; b.style.setProperty('--v', Math.min(1, m.vent / 4500)); }); const s = q('.sott'); if (s) s.textContent = m.bonus ? `Rampestreker: +${m.bonus} poeng` : 'Smeller gaven du kilte, får du poeng.'; return;
      }
      if (m.kommer) { if (!f.kommer) hj.vibrer([80, 40, 80]); return sett('kommer', `${GAVE}<h2>Gaven kommer til deg!</h2>${m.fra ? `<p>Takk til ${navn(m.fra)}</p>` : '<p>Rett fra lufta</p>'}`, 'kommer'); }
      if (m.min) {
        if (!f.min) sendt = 0; const kil = m.kil.map(x => x.n).join();
        if (m.kil.length) { sett('kil' + kil, hode('Vift bort smånissene!') + `<div class="vift">${m.kil.map(x => `<button data-n="${x.n}">${fig(x.p)}<b>${navn(x.p)} kiler!</b></button>`).join('')}</div>`, 'min kiles', () => rot.querySelectorAll('.vift button').forEach(b => trykk(b, () => { b.classList.add('vekk'); hj.send({ vift: +b.dataset.n }); hj.vibrer(20); setTimeout(() => b.classList.remove('vekk'), 600); }))); return; }
        if (!m.o.klar) return oppgave(m);
        if (!f.o?.klar) hj.vibrer(50);
        return sett('til' + m.valg.join(), `<h2>Kast til hvem?</h2><div class="til n${m.valg.length}">${m.valg.map(p => `<button data-p="${hj.esc(p)}">${fig(p)}<b>${navn(p)}</b></button>`).join('')}</div>`, 'min kast', () => rot.querySelectorAll('.til button').forEach(b => trykk(b, () => { if (Date.now() - sendt < 250) return; sendt = Date.now(); b.classList.add('valgt'); hj.send({ til: b.dataset.p }); hj.vibrer(60); })));
      }
      if (m.slutt) { if (!f.slutt) hj.regn(60); return sett('seier', `<div class="stor">${hj.figur(hj.jeg.fig)}</div><h2>Du er den siste i ringen!</h2><p>Ren og pen, og full av poeng.</p>`, 'seier'); }
      if (f.min) hj.vibrer(40); sett('vent' + m.g.map(g => g.i + g.h).join() + m.igjen, `<h2>${f.min ? 'Puh! Du ble kvitt den.' : m.g.length ? 'Vær klar!' : 'Gjør deg klar …'}</h2><div class="hvemer n${Math.min(4, m.g.length)}">${status(m)}</div><p>${m.g.length ? (m.g.length > 1 ? 'Disse har gavene nå. ' : 'Har gaven nå. ') : ''}${m.igjen} igjen i ringen.</p>`, 'venter');
      m.g.forEach(g => q(`[data-g="${g.i}"]`)?.style.setProperty('--k', g.k / 9));
    } };
  },
  resultat(S, hj) { const n = S.fasit.rekke.indexOf(hj.meg) + 1; return S.fasit.vinnere.includes(hj.meg) ? { tittel: 'Ren og pen!', under: 'Gaven fikk aldri tak i deg.' } : { tittel: n === 2 ? 'Så nære!' : 'Sot i skjegget!', under: `Du ble nummer ${n} av ${S.fasit.rekke.length}.` }; },
};
