// Teksten og lyden på TV-en. Selve galleriet tegnes i 3D (scene.js) eller flatt (flat.js).
import { MOTIV, stor } from './motiver.js';
import { Samling } from './strek.js';
import { STEM } from './tid.js';
import { tegn } from './flat.js';
const TIPS = m => [`Slik ser <b>${m.b}</b> ut på sitt fineste. Gjør det motsatte!`, 'Prøv knappene <b>Venstre hånd</b> og <b>Speil</b>!', 'Et blankt ark er ikke stygt. Det er latskap.', 'Kullnissen hater pene tegninger!'];
const topp = (S, f, m) => { const M = MOTIV[S.spor.lek.m], n = S.spor.lek.rekke?.length || 0, b = S.spor.lek.b || 1; return f === 'tegn' ? `Tegn <b>${M.u}</b> så stygt du klarer!` : f === 'luft' ? 'Penslene ned! Malingen er tørr!' : f === 'galleri' ? (m.g < 0 ? 'Velkommen til galleriet!' : b === 1 ? `Bilde <b>${Math.min(n, m.g + 1)}</b> av ${n}` : `Bilde <b>${m.g * b + 1}</b> til <b>${Math.min(n, (m.g + 1) * b)}</b> av ${n}`) : 'Hvilken er aller verst? <b>Stem på mobilen!</b>'; };

export default {
  musikk: 'kasino',
  spor: (S, hj) => ({ topp: `<h2 class="kh">${topp(S, S.spor.lek.f, { g: -1 })}</h2>`, ned: '<div id="kned"></div>' }),
  klar(el, S, hj) { document.querySelector('#klokke')?.remove(); el?.classList.toggle('i3d', hj.tre); }, // vi viser vår egen tid
  ramme(m, S, hj) {
    const M = hj.minne, L = hj.lyd, rot = document.querySelector('.lek-kunst'), ned = hj.q('#kned'), lek = S.spor?.lek; if (!rot || !ned || !lek) return; rot.classList.toggle('i3d', hj.tre);
    (M.saml ||= new Samling()).ta(m.d); if (lek.len) M.saml.len = lek.len; M.m = m; const nyF = M.f !== m.f; M.f = m.f; const h = hj.q('.kh'), t = topp(S, m.f, m), navn = p => hj.esc(hj.spiller(p)?.navn || 'Ukjent kunstner'), fig = p => { const s = hj.spiller(p); return s ? hj.figur(s.fig) : ''; };
    if (h && M.topp !== t) { M.topp = t; h.innerHTML = t + (m.f === 'tegn' ? '<i class="ks"></i>' : ''); h.classList.toggle('stem', m.f === 'stem'); } const si = html => { if (M.si !== html) { M.si = html; ned.innerHTML = html; } }, pip = s => { if (s <= 5 && s > 0 && M.pip !== m.f + s) { M.pip = m.f + s; L.klokke(s === 1 ? 84 : 76, 0, .15, .18); } };
    for (const e of m.h || []) {
      if (e.t === 'stopp') { L.stopp?.(); L.gong?.(); } if (e.t === 'opp') { L.stopp?.(); L.sus?.(); L.virvel?.(1.45); } if (e.t === 'stem') { L.stopp?.(); L.gong?.(); }
      if (e.t === 'stemte') { M.ns = (M.ns || 0) + 1; L.klokke(65 + [0, 2, 4, 7, 9, 12, 14, 16][M.ns % 8], 0, .6, .22); }
      if (e.t === 'reak' && !(M.lat > m.t)) { M.lat = m.t + 420; if (e.i === 1) L.latter?.(); else if (e.i === 0) L.glid(64, 47, { l: .38, v: .13 }); else L.applaus?.(.8); }
    }
    if (m.f === 'tegn') {
      const s = Math.ceil(m.ig / 1000), e = hj.q('.ks'); if (e && e.textContent !== String(s)) { e.textContent = s; e.classList.toggle('snart', s <= 5); } if (s < 6) pip(s); si(`<div class="pille ktips">${TIPS(MOTIV[lek.m])[Math.floor(m.ft / 8000) % 4]}</div>`);
    }
    if (m.f === 'luft') si('<div class="pille ktips">Nå kommer kunstkritikeren …</div>');
    if (m.f === 'galleri') {
      if (m.g < 0) { if (nyF) { hj.om(.2, () => L.trom?.()); } si('<div class="pille ktips">Kullnissen dømmer. <b>Jo styggere, jo bedre!</b></div>'); }
      else if (m.g !== M.g || !hj.q('.kkort')) { M.g = m.g; M.sett = {}; const r = lek.rekke.slice(m.g * lek.b, (m.g + 1) * lek.b); si(`<div class="kkort" style="--n:${r.length}">${r.map(p => `<div class="pille">${fig(p)}<span><b>${navn(p)}</b><em>${r.length > 1 ? '…' : 'Kullnissen ser nøye etter …'}</em></span></div>`).join('')}</div>`); }
      for (const [nr, s, x] of m.dom || []) if (M.sett && !M.sett[nr]) {
        const forst = !Object.keys(M.sett).length; M.sett[nr] = 1; const e = ned.querySelectorAll('.kkort .pille')[nr - m.g * lek.b]; if (e) { e.querySelector('em').textContent = `«${x}»`; e.classList.add('na', s < 24 ? 'pen' : s >= 82 ? 'grusom' : 'stygg'); }
        if (forst) { L.stopp?.(); const n = Math.max(2, Math.round(s / 11)), best = Math.max(...m.dom.map(q => q[1])); for (let i = 0; i < n; i++) hj.om(i * .085, () => L.klokke(58 + i * 2, 0, .22, .17)); hj.om(n * .085 + .05, () => { if (best >= 82) { L.smell?.(); L.tada?.(); L.jubel?.(); L.applaus?.(2.2); } else if (best >= 50) { L.dunk?.(); L.latter?.(); L.applaus?.(1.2); } else if (best >= 24) { L.dunk?.(); L.latter?.(); } else L.buu?.(); }); }
      }
    }
    if (m.f === 'stem') { const n = m.st.length, s = Math.ceil(m.ig / 1000); if (n < m.av) pip(s); si('<div class="pille kst"><span></span><i class="kbar"><u></u></i></div>'); const e = ned.querySelector('span'), t2 = m.av ? n >= m.av ? 'Alle har stemt!' : `<b>${n}</b> av ${m.av} har stemt` : 'Ingen bilder å stemme på!'; if (e && e.innerHTML !== t2) e.innerHTML = t2; const b = ned.querySelector('u'); if (b) b.style.transform = `scaleX(${Math.max(0, m.ig / STEM)})`; }
  },
  forhand: (S, hj) => { setTimeout(() => document.querySelector('.lek-kunst')?.classList.toggle('i3d', hj.tre)); return { topp: '<h2 class="kh">Og <b>verdens verste tegning</b> er …</h2>', ned: '' }; },
  fasit(S, hj) {
    const F = S.fasit, L = hj.lyd, v = hj.spiller(F.verst), f = hj.spiller(F.finest), r = p => F.r.find(x => x[0] === p) || [p, 0, 0], M = hj.minne; setTimeout(() => document.querySelector('.lek-kunst')?.classList.toggle('i3d', hj.tre)); if (!M.visT) { M.visT = performance.now(); if (v) { L.gong?.(); hj.om(.25, () => { L.tada?.(); L.jubel?.(); }); hj.om(.9, () => { L.gull?.(); L.applaus?.(3); }); hj.om(1.7, () => L.latter?.()); } else L.lur?.(); }
    if (!v) return { topp: '<h2 class="kh">Alle arkene var tomme!</h2>', ned: '<div class="pille ktips">Et blankt ark er ikke stygt. Det er latskap.</div>' };
    const [, s, n] = r(F.verst); return { topp: `<h2 class="kh vinn"><small>Verdens verste tegning</small><b>${hj.esc(v.navn)}</b></h2>`, ned: `<div id="kned"><div class="kfas">${f ? `<div class="pille pen">${hj.figur(f.fig)}<span><b>Skuffende pent!</b><em>${hj.esc(f.navn)} får 100 i trøst</em></span></div>` : ''}<div class="pille grusom">${hj.figur(v.fig)}<span><b>${s} styggpoeng, ${n} ${n === 1 ? 'stemme' : 'stemmer'}</b><em>«${hj.esc(F.x)}»</em></span><strong>+${hj.tall(v.pluss || 0)}</strong></div></div></div>` };
  },
  tegn2d: tegn,
};
