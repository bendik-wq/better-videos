// Terningen i hånda og pakkene i fanget. Hold inne terningen for å trille om og om igjen, hold på en pakke for å riste den.
import { TING, HINT, pakkenavn } from './regler.js';
import { gave, INNI, TEGN, terning, oyne } from './tegning.js';
const VRI = [[0, 0], [0, 0], [-90, 0], [0, -90], [0, 90], [90, 0], [0, 180]]; // slik må kuben snus for at øye nummer n skal vende fram
const stor = t => t[0].toUpperCase() + t.slice(1);
export default {
  start(rot, S, hj) {
    rot.innerHTML = `<div class="pk"><div class="pkhylle"></div><p class="pktips" aria-live="polite"></p><div class="pkmidt"><button class="pkter" aria-label="Trill terningen"><i class="pkskygge"></i><span class="pkhopp"><span class="pkvipp"><span class="pkkube">${[1, 2, 3, 4, 5, 6].map(n => `<b class="s${n}">${Array.from({ length: 9 }, (_, i) => `<i${oyne(n).includes(i) ? ' class="p"' : ''}></i>`).join('')}</b>`).join('')}<u></u><u></u><u></u></span></span></span></button><p class="pkbeskjed" hidden></p></div><div class="pkregel"></div>
      <div class="pkvalg" hidden><h2></h2><div class="pkfrist"><i></i></div><div class="pkrute"></div><button class="pknei" hidden>Behold alt</button></div><div class="pkring" hidden>${TEGN.klokke}<h2>Riiing!</h2><p>Hendene bort fra pakkene!</p></div><div class="pkapne" hidden><div class="pksum"><b>0</b><span></span></div><div class="pkfunn"></div><button class="pkhoppkn">Hopp!<small>Figuren din er på TV-en</small></button></div></div>`;
    const q = s => rot.querySelector(s), hylle = q('.pkhylle'), tips = q('.pktips'), knapp = q('.pkter'), kube = q('.pkkube'), beskjed = q('.pkbeskjed'), regel = q('.pkregel'), valg = q('.pkvalg'), rute = q('.pkrute'), nei = q('.pknei'), frist = q('.pkfrist i');
    const P = hj.S.spor.lek.p, med = hj.S.spor.med, meg = med.indexOf(hj.meg), navnP = g => pakkenavn(...P[g]), spiller = i => hj.spiller(med[i]), navn = i => hj.esc(spiller(i)?.navn || 'bordet'), bilde = g => gave(...P[g]);
    let m = null, k = null, x = 0, y = 0, ruller = 0, tidligst = 0, nede = false, vis = '', hv = '', rg = '', gir = null, laast = 0, rister = null, bt = 0, sum = null, apnet = 0, fase = '', bet = null, riTips = null, kjent = null; // kjent: pakkene som alt ligger på hylla, så bare den nye faller inn

    const lapp = i => `<span class="${(spiller(i)?.navn || '').length > 9 ? 'lang' : ''}">${navn(i)}</span>`;

    // --- Terningen ---
    const snu = (n, runder, ms) => { const [vx, vy] = VRI[n]; x = Math.round(x / 360) * 360 + 360 * runder + vx; y = Math.round(y / 360) * 360 - 360 * runder + vy; kube.style.transition = `transform ${ms}ms cubic-bezier(.18,.7,.25,1)`; kube.style.transform = `rotateX(${x}deg) rotateY(${y}deg)`; };
    const klar = () => m && ['ta', 'stjel'].includes(m.f) && !m.vent && !m.v && !ruller && performance.now() >= tidligst;
    const land = n => { ruller = 0; const vant = n >= m.o, en = m.f === 'stjel' && n === 1 && m.v?.t === 'gi'; knapp.classList.remove('kast'); knapp.classList.toggle('gull', vant); knapp.classList.toggle('rod', en); hj.vibrer(vant ? [40, 40, 40, 40, 130] : en ? [120] : 16); if (vant) hj.regn(10); tegnValg(); if (nede && !m.v) setTimeout(trill, 60); };
    function trill() {
      if (!klar()) { if (nede && m && !m.v && ['ta', 'stjel'].includes(m.f)) setTimeout(() => nede && trill(), 90); return; }
      const min = ruller = performance.now(); tidligst = min + (m.w || 900) + 20; knapp.classList.remove('gull', 'rod', 'kast'); void knapp.offsetWidth; knapp.classList.add('kast'); hj.vibrer(12); kube.style.transition = 'transform 1.4s linear'; kube.style.transform = `rotateX(${x + 620}deg) rotateY(${y - 540}deg)`; hj.send({ k: 1 });
      setTimeout(() => { if (ruller === min) { ruller = 0; knapp.classList.remove('kast'); if (m) snu(m.n || 1, 1, 200); } }, 1500); // svaret kom aldri: legg terningen ned igjen
    }
    knapp.onpointerdown = e => { e.preventDefault(); nede = true; try { knapp.setPointerCapture(e.pointerId); } catch {} knapp.classList.add('nede'); trill(); };
    knapp.onpointerup = knapp.onpointercancel = knapp.onlostpointercapture = () => { nede = false; knapp.classList.remove('nede'); }; knapp.onkeydown = e => { if (['Enter', ' '].includes(e.key) && !e.repeat) trill(); };

    // --- Hylla med egne pakker ---
    const hint = (h, liten) => h ? `<em class="${h}">${HINT[h].ord.slice(0, liten ? -1 : undefined)}</em>` : '';
    function tegnHylle() {
      const n = m.mi.map(p => p.join(':')).join() + '|' + (m.v?.t === 'gi' ? gir : ''); if (n === vis) return; const for_ = kjent; vis = n; kjent = new Set(m.mi.map(p => p[0]));
      hylle.className = 'pkhylle' + (m.mi.length > 6 ? ' tett' : '') + (m.v?.t === 'gi' ? ' velg' : ''); hylle.innerHTML = m.mi.length ? m.mi.map(([g, h]) => `<button data-g="${g}" class="${for_ && !for_.has(g) ? 'ny' : ''} ${m.v?.t === 'gi' && gir === g ? 'valgt' : ''}" aria-label="${stor(navnP(g))}${h ? `, ${HINT[h].ord}` : ', hold for å riste'}">${bilde(g)}${h ? hint(h, 1) : '<em>?</em>'}<i></i></button>`).join('') : '<span class="tom">Ingen pakker ennå</span>';
      hylle.querySelectorAll('button').forEach(b => { const g = +b.dataset.g, slipp = () => { if (rister?.b === b) { clearTimeout(rister.t); rister = null; } b.classList.remove('rister'); };
        b.onpointerdown = e => { e.preventDefault(); if (m.v?.t === 'gi') { gir = g; hj.vibrer(25); tegnHylle(); tegnValg(true); return; } if (!['ta', 'trekk', 'stjel'].includes(m.f)) return; const h = m.mi.find(p => p[0] === g)?.[1]; b.classList.add('rister'); hj.vibrer(h ? HINT[h].rist : [25, 90, 25, 90, 25, 90, 25]); if (h) { si(g, h); setTimeout(() => b.classList.remove('rister'), 700); return; } rister = { b, t: setTimeout(() => { hj.send({ r: g }); rister = null; }, 850) }; };
        b.onpointerup = b.onpointercancel = b.onpointerleave = slipp; });
    }
    const si = (g, h) => { riTips = { g, h, til: performance.now() + 4500 }; tegnTips(); };
    function tegnTips() {
      const r = riTips && performance.now() < riTips.til ? riTips : null, t = m.v?.t === 'gi' ? 'Hvilken vil du bli kvitt?' : r ? `<b class="${r.h}">${HINT[r.h].ord}</b> ${HINT[r.h].gjett}` : !m.mi.length ? (m.f === 'ta' ? (m.k ? 'Trill til deg pakker!' : 'Trykk på terningen!') : 'Tomhendt? Da stjeler du på 5 også!') : m.mi.some(p => !p[1]) ? 'Hold på en pakke for å riste den' : 'Ingen vet hva du har hørt …';
      if (tips.innerHTML !== t) { tips.innerHTML = t; tips.classList.remove('nytt'); void tips.offsetWidth; tips.classList.add('nytt'); }
    }

    // --- Reglene under terningen, og beskjedene som blaffer opp ---
    function tegnRegel() {
      const v = m.f === 'ta' ? 'ta' : m.f + (m.y ? 'y' : '') + (m.o || 6); if (v === rg) return; rg = v; const T = (l, f, p) => l.map(n => terning(n, f, p)).join(''), G = '#ffc93c', fra = n => [4, 5, 6].filter(i => i >= n);
      regel.className = 'pkregel' + (m.y ? ' tyvetid' : ''); regel.innerHTML = m.f === 'ta' ? `<div class="bra">${T([5, 6], G, '#241030')}<b>gir deg en pakke</b></div>` : `<div class="bra">${T(fra(m.o || 6), G, '#241030')}<b>${m.y ? 'Tyvetimen!' : 'Stjel en!'}</b></div>${m.y ? '' : `<div class="daarlig">${T([1], '#e8455a', '#fff')}<b>Gi bort en</b></div>`}`;
      if (m.y) { hj.vibrer([60, 40, 60, 40, 60]); }
    }
    const meld = (t, kl, ms = 2300) => { clearTimeout(bt); beskjed.hidden = false; beskjed.innerHTML = t; beskjed.className = 'pkbeskjed ' + kl; void beskjed.offsetWidth; beskjed.classList.add('nytt'); bt = setTimeout(() => { beskjed.hidden = true; }, ms); };

    // --- Valgene: ta fra bordet, stjel, eller gi bort. Rutene står stille selv om pakkene bytter eier ---
    function tegnValg(tvang) {
      const v = ruller ? null : m.v; if (!v) { if (!valg.hidden) { valg.hidden = true; hv = ''; gir = null; laast = 0; vis = '-'; tegnHylle(); } return; }
      if (v.t === 'gi') { if (gir == null || !m.mi.some(p => p[0] === gir)) { gir = (m.mi.find(p => p[1] === 'tung') || m.mi.find(p => p[1] === 'myk') || m.mi.at(-1))?.[0]; tegnHylle(); } }
      frist.style.transform = `scaleX(${Math.min(1, v.r / (v.t === 'gi' ? 6500 : 4000))})`; valg.classList.toggle('hast', v.r < 1500);
      const n = m.k + v.t + (v.t === 'ta' ? v.l.join() : v.t === 'gi' ? gir : v.l.map(l => l[1]).join()); if (n === hv && !tvang) return; const ny = !hv; hv = n; valg.hidden = false; valg.className = `pkvalg ${v.t}`; if (ny) { nede = false; valg.classList.add('inn'); laast = performance.now() + 260; } nei.hidden = v.t !== 'gi';
      q('.pkvalg h2').innerHTML = v.t === 'ta' ? 'Velg en pakke!' : v.t === 'st' ? `${TEGN.tyv}Stjel en pakke!` : `Hvem får ${gir != null ? navnP(gir) : 'den'}?`;
      if (v.t === 'gi') { const l = med.map((_, i) => i).filter(i => i !== meg && spiller(i)); rute.style.setProperty('--n', l.length > 9 ? 4 : l.length > 4 ? 3 : 2); rute.innerHTML = l.map(i => `<button data-m="${i}" class="folk">${hj.figur(spiller(i).fig)}${lapp(i)}</button>`).join(''); }
      else { rute.style.setProperty('--n', v.t === 'ta' ? 3 : v.l.length > 12 ? 4 : v.l.length > 4 ? 3 : 2); rute.innerHTML = v.l.map(([g, e, h]) => `<button data-v="${g}" ${v.t === 'st' && e === meg ? 'disabled' : ''} aria-label="${stor(navnP(g))}${v.t === 'st' ? ' fra ' + navn(e) : ''}">${bilde(g)}${h ? hint(h) : ''}${v.t === 'st' ? `${spiller(e) ? `<i>${hj.figur(spiller(e).fig)}</i>` : ''}${lapp(e)}` : ''}</button>`).join(''); }
      rute.querySelectorAll('button').forEach(b => { b.onclick = () => { if (performance.now() < laast) return; laast = performance.now() + 450; rute.querySelectorAll('.valgt').forEach(o => o.classList.remove('valgt')); b.classList.add('valgt'); hj.vibrer(45); hj.send(b.dataset.m != null ? { g: gir, m: +b.dataset.m } : { v: +b.dataset.v }); }; });
    }
    nei.onclick = () => { hj.send({ b: 1 }); hj.vibrer(20); }; q('.pkhoppkn').onclick = () => { hj.send({ hopp: 1 }); hj.vibrer(30); };

    // --- Åpningen ---
    function tegnApne() {
      const inni = Object.fromEntries(m.a || []), l = m.mi.map(p => p[0]), n = JSON.stringify([m.a, m.na, l]); if (bet === n) return; bet = n; const f = q('.pkfunn'); f.style.setProperty('--n', l.length > 6 ? 4 : l.length > 4 || l.length === 3 ? 3 : l.length > 1 ? 2 : 1);
      f.innerHTML = l.length ? l.map(g => { const i = inni[g], t = TING[i]; return `<div class="${i ? 'aapen' + (t.v < 0 || i === 'troll' ? ' svart' : i === 'gull' || t.x ? ' gull' : '') : m.na ? 'na' : ''}">${i ? INNI[i] : bilde(g)}<b>${i ? (t.x ? (t.x > 1 ? 'Dobbelt!' : 'Halvert!') : (t.v > 0 ? '+' : '−') + hj.tall(Math.abs(t.v))) : '?'}</b></div>`; }).join('') : '<p>Du sitter igjen uten pakker.<br>Du får 150 i trøst!</p>';
      if ((m.a || []).length > apnet) { apnet = m.a.length; const siste = TING[m.a.at(-1)[1]], bra = siste.v > 0 || siste.x > 1; hj.vibrer(bra ? [40, 40, 80] : [260]); if (bra) hj.regn(siste.v >= 1000 ? 34 : 12); }
      const s = m.s ?? 0; if (s !== sum) { const e = q('.pksum'); q('.pksum b').textContent = (s < 0 ? '−' : s > 0 ? '+' : '') + hj.tall(Math.abs(s)); e.classList.remove('opp', 'ned'); void e.offsetWidth; if (sum !== null) e.classList.add(s > sum ? 'opp' : 'ned'); sum = s; }
      q('.pksum span').textContent = m.na ? 'Pakken din åpnes nå!' : m.f === 'slutt' ? 'Så mye fikk du' : 'Se på TV-en!';
    }
    const HEND = {
      k(h) { k = m.k; const brukt = performance.now() - ruller, igjen = ruller ? Math.max(260, 820 - brukt) : 1; snu(h.n, 1, igjen); const min = ruller; setTimeout(() => { if (ruller === min) land(h.n); }, igjen); },
      ta: h => meld(`Du fikk ${navnP(h.g)}!`, 'bra', 1500), st: h => { meld(`Du stjal ${navnP(h.g)}${spiller(h.i) ? ` fra ${navn(h.i)}` : ''}!`, 'bra'); hj.vibrer([30, 30, 30, 30, 90]); }, tap: h => { meld(`${navn(h.i)} stjal ${navnP(h.g)} fra deg!`, 'tap'); hj.vibrer([260]); },
      gi: h => { meld(`${navn(h.i)} fikk ${navnP(h.g)}. Lykke til!`, 'bra'); hj.vibrer([30, 30, 90]); }, fikk: h => { meld(`${navn(h.i)} ga deg ${navnP(h.g)}. Hmm …`, 'rar'); hj.vibrer([60, 60, 60]); }, ri: h => { const p = m.mi.find(x => x[0] === h.g); if (p?.[1]) { si(h.g, p[1]); hj.vibrer(HINT[p[1]].rist); } }, b() {},
    };
    return { ramme(ny) {
      const h = ny.h; m = h?.m || ny; if (!m.f) return; if (m.f !== fase) { fase = m.f; q('.pkring').hidden = fase !== 'ring'; q('.pkapne').hidden = !['apne', 'slutt'].includes(fase); if (fase === 'ring') { ruller = 0; hj.vibrer([500, 80, 500, 80, 500]); } if (fase === 'trekk') { ruller = 0; knapp.classList.remove('gull', 'rod', 'kast'); hj.vibrer([20, 120, 20, 120, 20, 120, 20]); } }
      rot.firstElementChild.dataset.f = fase; if (k === null || (!ruller && !h && m.k !== k)) { k = m.k; if (m.n) snu(m.n, 0, 1); }
      if (h) HEND[h.t]?.(h); knapp.classList.toggle('av', !['ta', 'stjel'].includes(fase) || !!m.vent); tegnHylle(); tegnTips(); tegnRegel(); tegnValg(); if (['apne', 'slutt'].includes(fase)) tegnApne();
    }, slutt() { nede = false; clearTimeout(bt); } };
  },
  resultat(S, hj) {
    const F = S.fasit, i = S.spor.med.indexOf(hj.meg), l = F.p.filter(p => p[0] === i).map(p => p[1]), g = S.spillere.find(p => p.pid === hj.meg)?.pluss || 0; if (!l.length) return { tittel: 'Tomhendt!', under: 'Tyvene tok alt. Du får 150 i trøst.' };
    if (l.includes('gull')) return { tittel: 'Gullbarren er din!', under: l.includes('troll') ? 'Trollet tok halvparten, men gull er gull.' : l.includes('dobbel') ? 'Og klokka doblet alt sammen!' : 'Den som sitter med gullet til slutt …' }; if (l.includes('dobbel') && g > 0) return { tittel: 'Dobbelt opp!', under: 'Gullklokka doblet alt du hadde.' };
    if (g < 0) return { tittel: 'Svart som kull!', under: 'Neste gang: gi den tunge til noen andre.' }; if (F.tyv?.[0] === hj.meg) return { tittel: 'Mestertyven!', under: `Du stjal ${F.tyv[1]} pakker. Mest av alle.` }; if (F.offer?.[0] === hj.meg) return { tittel: 'Du ble robbet!', under: `${F.offer[1]} pakker forsvant ut av fanget ditt.` }; return { under: l.length > 1 ? `${l.length} pakker i fanget da klokka ringte.` : 'Én pakke i fanget da klokka ringte.' };
  },
};
