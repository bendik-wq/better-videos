// «Hagen» på TV-en: vinduskarmen nederst med plantene og dyrene til alle, i lobbyen og hver gang stillingen vises.
// vis(S) kalles hver gang siden tegnes. Alt som vises, kommer fra S.hage (aapent i src/hage.js), og forskjellen fra sist blir til det som skjer: planter som vokser, dyr som løper ut, funn som spretter opp.
import { esc, tall, figur } from '/delt.js';
import { DYR, hode } from '/dyr.js';
import { FRO, plante } from '/hagetegn.js';
if (!document.querySelector('link[href="/hage.css"]')) document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="/hage.css">');
const SKALA = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96], MAKS = 24;
const UTSNITT = { karse: '22 66 76 102', gulrot: '22 44 76 124', stjerne: '12 12 96 156', bonne: '22 40 76 128', kjott: '12 0 96 168' }, valgt = f => plante(f, FRO[f].vann).replace(/viewBox="[^"]+"/, `viewBox="${UTSNITT[f]}" preserveAspectRatio="xMidYMax meet"`); // planten slik den blir, tett på, i lobbyen
const kropp = ([d, , fin], spok) => DYR[d] ? `<img ${spok ? 'class="spok" ' : ''}src="/dyr-${DYR[d].id}-${fin < -35 ? 0 : 1}.webp" alt="" draggable="false">` : '', dyrenavn = a => DYR[a?.[0]]?.navnene[a[1]] || '';

export function lagTvHage({ lyd }) {
  const el = document.createElement('section'); el.id = 'hagen'; el.hidden = true; document.querySelector('#fot').after(el);
  let nokkel = '', tider = [], vist = {}, sist = {}, sett = 0, S = null; // vist: det som står på skjermen nå. sist: slik plantene var da stillingen ble vist forrige gang
  const om = (s, f) => { tider.push(setTimeout(f, s * 1000)); }, rydd = () => { tider.forEach(clearTimeout); tider = []; };
  const plass = pid => el.querySelector(`[data-p="${pid}"]`), igjen = (e, k) => { if (!e) return; e.classList.remove(k); void e.offsetWidth; e.classList.add(k); };
  const gaarIgjen = pid => !!S.hage?.sp?.includes(pid), tone = (i, v = .13) => lyd.klokke?.(SKALA[Math.min(i, SKALA.length - 1)], 0, .7, v);
  const lukk = () => { if (el.hidden) return; rydd(); el.hidden = true; el.replaceChildren(); nokkel = ''; document.body.classList.remove('medhage'); };

  const post = (p, a, i) => `<div class="hpl ${a[5] ? 'ute' : ''}" data-p="${p.pid}" style="--i:${i}"><div class="hplv">${a[3] ? plante(a[3], a[4], { bitt: !!a[6] }) : ''}</div><div class="hpd">${kropp(a, gaarIgjen(p.pid))}</div><span class="hspor"><i></i><i></i><i></i></span><div class="hnavn">${figur(p.fig)}<span>${esc(p.navn)}</span></div></div>`;
  const bygg = (sp, v) => { el.className = (sp.length > 12 ? 'mange' : sp.length > 8 ? 'flere' : ''); el.style.setProperty('--n', Math.max(sp.length, 4)); el.innerHTML = `<div class="hkarm">${sp.map((p, i) => post(p, v[p.pid], i)).join('')}</div>`; el.hidden = false; };
  const nyPlante = (pid, a, klasse = '') => { const e = plass(pid); if (!e) return; e.firstChild.innerHTML = a[3] ? plante(a[3], a[4], { bitt: !!a[6] }) : plante(null); if (klasse) igjen(e, klasse); };
  function popp(pid, html, klasse = '', ms = 2600) { const e = plass(pid); if (!e) return; e.querySelectorAll('.hpopp').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'hpopp ' + klasse; d.style.setProperty('--ms', ms + 'ms'); d.innerHTML = html; e.append(d); setTimeout(() => d.remove(), ms); }

  // --- Lobbyen: på figurene i 2D og i lagboksene, ellers i en liten liste ved siden av startknappen ---
  function lobby() {
    const v = S.hage?.v || {}, tre = document.body.classList.contains('tre'), har = a => a && (a[0] >= 0 || a[3]);
    if (!tre || S.lag) for (const b of document.querySelectorAll('#gjeng [data-p],#lagene [data-p]')) { const a = v[b.dataset.p], k = har(a) ? a.join() : ''; if (b.dataset.hage === k) continue; b.dataset.hage = k; b.querySelector('.hpar')?.remove(); if (k) b.insertAdjacentHTML('beforeend', `<span class="hpar">${a[0] >= 0 ? hode(a[0]) : ''}${a[3] ? valgt(a[3]) : ''}</span>`); }
    const sp = S.spillere.filter(p => har(v[p.pid])).slice(0, MAKS); if (!tre || S.lag || !sp.length) return lukk();
    const par = p => v[p.pid].slice(0, 4).join() + gaarIgjen(p.pid), k = 'lobby' + sp.map(p => p.pid + par(p)).join('|'); if (k === nokkel) return; const for_ = vist, ny = !nokkel.startsWith('lobby'); nokkel = k; vist = {};
    if (ny) { rydd(); document.body.classList.remove('medhage'); el.innerHTML = '<div class="hliste"></div>'; } el.className = 'lobby'; el.hidden = false; const l = el.firstChild; l.className = 'hliste ' + (sp.length > 12 ? 'fire' : sp.length > 5 ? 'tre' : '');
    sp.forEach((p, i) => { vist[p.pid] = par(p); let r = l.querySelector(`[data-p="${p.pid}"]`); if (!r) { r = document.createElement('div'); r.className = 'hlr'; r.dataset.p = p.pid; } if (for_[p.pid] !== vist[p.pid]) { r.innerHTML = `${figur(p.fig)}${kropp(v[p.pid], gaarIgjen(p.pid))}${v[p.pid][3] ? valgt(v[p.pid][3]) : ''}<span>${esc(p.navn)}</span>`; igjen(r, 'hlr'); if (!ny) tone(4 + i % 5, .1); } l.append(r); });
    for (const r of [...l.children]) if (!vist[r.dataset.p]) r.remove();
  }

  // --- Stillingen ---
  function stilling() {
    const H = S.hage, k = S.kode + S.runde + '|' + H.nr;
    if (k !== nokkel) {
      rydd(); nokkel = k; const sp = [...S.spillere].sort((a, b) => b.poeng - a.poeng).slice(0, MAKS).filter(p => H.v[p.pid]), gatt = (S.varighet - S.igjen) / 1000, fersk = gatt < 4;
      // Plantene står først slik de var sist, så alle ser at de vokser. Bitemerkene kommer når tyven avsløres.
      vist = Object.fromEntries(sp.map(p => { const a = [...H.v[p.pid]], s = sist[p.pid] || S.runde === 1 && [0, 0, 0, a[3], 0]; if (fersk) { if (a[6]) { a[4]++; a[6] = ''; } if (s && s[3] === a[3] && s[4] < a[4]) a[4] = s[4]; } return [p.pid, a]; }));
      document.body.classList.add('medhage'); bygg(sp, vist); sett = Math.max(0, ...H.hend.map(e => e[0])); sist = { ...H.v }; if (fersk) funnene(H); else vist = Object.fromEntries(sp.map(p => [p.pid, [...H.v[p.pid]]])); return;
    }
    // Det som skjer mens stillingen står: vanning, høsting, nye frø, og dyr som løper ut
    let n = 0; for (const [pid, a] of Object.entries(H.v)) { const f = vist[pid]; if (!f || f.venter) continue; if (a[3] !== f[3] || a[4] !== f[4] || !!a[6] !== !!f[6]) { const hostet = f[3] && !a[3]; if (!hostet && a[3]) { nyPlante(pid, a, a[3] !== f[3] ? 'ny' : a[4] > f[4] ? 'voks' : ''); if (a[4] > f[4] && n++ < 3) { om(0, () => lyd['baesj-plopp']?.()); tone(a[4] + 2, .08); } } else nyPlante(pid, a, 'ny'); } if (a[5] !== f[5]) { plass(pid)?.classList.toggle('ute', !!a[5]); if (a[5] && n++ < 3) lyd.sus?.(); } vist[pid] = [...a]; }
    sist = { ...H.v };
    for (const [id, hva, pid, p, paa] of H.hend) { if (id <= sett) continue; sett = id; if (hva === 'host') { popp(pid, `<small>${FRO[paa]?.navn || ''}</small><b>+${tall(p)}</b>`, 'host', 3000); lyd.mynter?.(); lyd.stas?.(3); } if (hva === 'bitt') { popp(pid, `<small>Nam!</small><b>+${tall(p)}</b>`, 'nam'); igjen(plass(pid), 'glefs'); lyd['dyr-bitt']?.(); popp(paa, `<small>Au!</small><b>−${tall(p)}</b>`, 'tap'); igjen(plass(paa), 'rister'); } }
    for (const p of S.spillere) { const b = document.querySelector(`.rad[data-p="${p.pid}"] b`), t = tall(p.poeng); if (b && b.textContent !== t) { b.textContent = t; igjen(b, 'hnyss'); } }
  }
  // Funnene spretter opp etter tur, fra bakerst til fremst: først de vanlige, så tyvene, og gullet til slutt.
  function funnene(H) {
    const med = H.funn.filter(f => plass(f[0])), vekt = f => f[3] ? 9 : f[1] === 'nabo' && f[4] ? 5 : 0, orden = Object.keys(vist), l = [...med].sort((a, b) => vekt(a) - vekt(b) || orden.indexOf(b[0]) - orden.indexOf(a[0]));
    for (const pid of orden) { const a = H.v[pid], v = vist[pid]; if (a[4] > v[4]) { v.venter = 1; om(1 + orden.indexOf(pid) * .05, () => { const b = S.hage.v[pid]; if (b && !b[6]) { vist[pid] = [...b]; nyPlante(pid, b, 'voks'); } }); } if (a[6]) v.venter = 1; }
    let t = 1.2; const tid = l.map(f => { const n = t; t += f[3] ? .75 : vekt(f) ? .55 : .3; return n; }), k = Math.min(1, 3 / Math.max(.1, t - 1.2)); let dyrelyd = 0;
    l.forEach(([pid, , n, gull, offer, ut], i) => om(1.2 + (tid[i] - 1.2) * k, () => {
      const a = H.v[pid], navn = `<small>${esc(dyrenavn(a))}</small>`; igjen(plass(pid), 'hopper');
      if (gull) { popp(pid, `<small>GULLFUNN! ${esc(dyrenavn(a))}</small><b>+${tall(n)}</b>`, 'gull', 4200); lyd.kasse?.(); lyd.mynter?.(); lyd.glitter?.(); }
      else if (n) { popp(pid, `${navn}<b>+${tall(n)}</b>`); tone(i); } else popp(pid, `${navn}<b>${ut === 'jaget' ? 'jaget!' : ut === 'planten' ? 'bitt!' : ut === 'lukt' ? 'fy!' : '0'}</b>`, 'null');
      if (ut === 'spist' && plass(offer)) { const o = vist[offer] = [...(S.hage.v[offer] || H.v[offer])]; nyPlante(offer, o, 'rister'); const e = plass(offer); e.querySelector('.htyv')?.remove(); e.insertAdjacentHTML('beforeend', `<div class="htyv">${hode(a[0])}<span>${esc(S.spillere.find(p => p.pid === pid)?.navn || '')}</span></div>`); if (dyrelyd++ < 2) lyd['dyr-bitt']?.(); }
      else if (offer && plass(offer)) { igjen(plass(offer), 'hopper'); if (dyrelyd++ < 2) lyd[`dyr-${DYR[H.v[offer]?.[0]]?.id}`]?.(); }
    }));
    om(1.2 + (t - 1.2) * k + .2, () => { for (const p in vist) if (vist[p].venter && S.hage.v[p]) { vist[p] = [...S.hage.v[p]]; nyPlante(p, vist[p]); } });
  }
  function vis(s) { S = s; if (S.fase === 'lobby') { sist = {}; return S.hage || !el.hidden ? lobby() : undefined; } if (S.fase === 'stilling' && S.hage) stilling(); else lukk(); }
  return { vis };
}
