// Baren på mobilen: hylla med 16 ting, glasset som fylles, og verktøyet. Glasset svarer med en gang, serveren retter opp etterpå.
import { VARE, MAKS, GLASS, PYNT } from './varer.js';
import { lag, mengde } from './smak.js';
import { tegnGlass, tegnShaker, tegnSkje } from './glass.js';
import { varebilde, GLASSBILDE, PYNTBILDE, VERKBILDE } from './tegninger.js';

const kort = (v) => v.kort.replace('-', '\u00ad'), DRYPP = { tran: 'Tran', salt: 'Salt', chili: 'Chili' };
export default {
  start(rot, S, hj) {
    const V = VERKBILDE, knapp = (a, bilde, tekst, x = '') => `<button class="vk ${x}" data-a="${a}">${bilde}<span>${tekst}</span></button>`;
    rot.innerHTML = `<div class="ordre"><b></b><span></span><i></i></div><div class="benk"><div class="flate"><canvas></canvas><div class="maalet"></div></div><div class="verk">${knapp('is', V.is, 'Is')}${knapp('rist', V.rist, 'Rist')}${knapp('ror', V.ror, 'Rør')}${knapp('glass', GLASSBILDE[1], 'Glass')}${knapp('pynt', PYNTBILDE[0], 'Pynt')}${knapp('drypp', V.drypp, 'Drypp')}${knapp('tom', V.tom, 'Hell ut')}<button class="knapp serv" data-a="server">Server!</button></div></div><div class="under"><div class="hylle"></div></div><div class="melding" hidden></div><div class="ark" hidden></div>`;
    const q = (s) => rot.querySelector(s), c = q('canvas'), cx = c.getContext('2d'), hylla = q('.hylle'), ark = q('.ark'), meld = q('.melding'); let X = { a: [], is: 0, mk: 0, mx: 0, gl: 1, py: -1, kl: 0 }, nr = 0, sendt = 0, M = null, forst = true, hylleNr = -1, gift = null, stopp = false, nokkel = '', bilde = 0, sist = 0, nivaa = 0, skv = 0, straale = [], prikk = [], gjor = null, gammel = null, tid0 = performance.now(), tips = 0;
    const send = (v) => { nr++; sendt = performance.now(); hj.send({ ...v, nr }); }, antall = () => X.a.reduce((s, x) => s + x[1], 0), lagene = () => lag(X.a, { miks: X.mk, mx: X.mx }), spill = () => hj.S.spor?.lek || {};

    // --- Hylla og knappene ---
    const tegnHylle = () => { const h = spill().hylle || []; hylleNr = spill().r; hylla.innerHTML = h.map((id, i) => { const v = VARE[id]; return v ? `<button data-i="${i}" class="s-${v.slag === 'rart' ? 'rar' : v.slag === 'sprit' || v.slag === 'likør' ? 'alk' : 'uten'}" aria-label="${v.navn}">${varebilde(id)}<span>${kort(v)}</span><i></i></button>` : ''; }).join(''); vis(); };
    const vis = () => {
      const n = antall(), full = n >= MAKS, t = {}; for (const [id, k] of X.a) t[id] = (t[id] || 0) + k; const h = spill().hylle || [];
      for (const b of hylla.children) { const k = t[h[+b.dataset.i]]; b.classList.toggle('i', !!k); b.lastElementChild.textContent = k || ''; } hylla.classList.toggle('full', full); q('.maalet').innerHTML = Array.from({ length: MAKS }, (_, i) => `<i class="${i < n ? 'p' : ''}"></i>`).join('');
      const s = (a, paa) => q(`[data-a="${a}"]`).classList.toggle('paa', !!paa); s('is', X.is); s('rist', X.mk === 1 && X.mx === X.a.length); s('ror', X.mk === 2 && X.mx === X.a.length); q('[data-a="server"]').disabled = !n; q('[data-a="tom"]').disabled = !n; q('[data-a="rist"]').disabled = q('[data-a="ror"]').disabled = !n; q('[data-a="drypp"]').hidden = (hj.S.spor?.med || hj.S.spillere).length < 2; q('[data-a="drypp"]').disabled = !!gift;
      const g = q('[data-a="glass"]'), p = q('[data-a="pynt"]'); if (g.dataset.n !== '' + X.gl) { g.dataset.n = X.gl; g.firstElementChild.outerHTML = GLASSBILDE[X.gl]; } if (p.dataset.n !== '' + X.py) { p.dataset.n = X.py; p.firstElementChild.outerHTML = PYNTBILDE[Math.max(0, X.py)]; p.classList.toggle('tom', X.py < 0); }
    };
    hylla.onpointerdown = (e) => {
      const b = e.target.closest('button'); if (!b || X.kl || M?.f !== 'miks') return; e.preventDefault(); const i = +b.dataset.i, id = spill().hylle?.[i], v = VARE[id]; if (!v) return;
      if (antall() >= MAKS) { hj.vibrer([60, 40, 60]); b.classList.remove('nei'); void b.offsetWidth; b.classList.add('nei'); return si('Glasset er fullt'); }
      const s = X.a[X.a.length - 1]; if (s && s[0] === id && X.mx < X.a.length) s[1]++; else X.a.push([id, 1]); send({ a: 'hell', i }); hj.vibrer(v.slag === 'rart' ? [20, 30, 50] : 22); b.classList.remove('hopp'); void b.offsetWidth; b.classList.add('hopp'); straale.push({ f: v.farge, t: performance.now(), fast: v.mal !== 'cl' }); vis();
    };
    const miks = (hva) => { if (!X.a.length || X.kl || gjor || M?.f !== 'miks') return; gammel = lagene(); X.mk = hva === 1 || X.mk === 1 ? 1 : 2; X.mx = X.a.length; gjor = { hva, t: performance.now() }; send({ a: 'miks', v: hva }); hj.vibrer(hva === 1 ? [40, 45, 40, 45, 40, 45, 40, 45, 40, 45, 60] : [15, 90, 15, 90, 15, 90, 15]); vis(); };
    rot.onclick = (e) => {
      const b = e.target.closest('button'); if (!b) return; const a = b.dataset.a; if (b.dataset.v !== undefined || !a) return arkvalg(b);
      if (a === 'drypp') return apneDrypp(); if (X.kl || M?.f !== 'miks') return;
      if (a === 'is') { X.is = X.is ? 0 : 1; send({ a: 'is', v: X.is }); hj.vibrer([15, 30, 15]); skv = 1; }
      else if (a === 'rist') miks(1); else if (a === 'ror') miks(2);
      else if (a === 'tom') { X.a = []; X.mk = X.mx = 0; send({ a: 'tom' }); hj.vibrer([30, 30, 80]); skv = .6; }
      else if (a === 'glass') return apne('Velg glass', GLASS.map((g, i) => [i, GLASSBILDE[i], g.navn, X.gl === i]), 'glass');
      else if (a === 'pynt') return apne('Velg pynt', PYNT.map((g, i) => [i, PYNTBILDE[i], g.navn, X.py === i]), 'pynt');
      else if (a === 'server' && X.a.length) { X.kl = 1; send({ a: 'server' }); hj.vibrer([40, 40, 40, 40, 140]); hj.regn(14); lukk(); nokkel = ''; skjerm(); }
      vis();
    };

    // --- Arket over hylla: glass, pynt og drypp ---
    let valg = '', hva = ''; const lukk = () => { ark.hidden = true; valg = ''; };
    const apne = (tittel, ting, slag) => { valg = slag; ark.className = 'ark a-' + slag; ark.innerHTML = `<div class="arktopp"><b>${tittel}</b><button data-v="x" aria-label="Lukk">×</button></div><div class="arkvalg">${ting.map(([v, b, t, paa]) => `<button data-v="${v}" class="${paa ? 'paa' : ''}">${b}<span>${t}</span></button>`).join('')}</div>`; const h = q('.under').offsetHeight; ark.style.height = h ? h + 'px' : ''; ark.hidden = false; };
    const apneDrypp = () => { if (gift || M?.f !== 'miks') return; apne('Hva vil du dryppe?', [['tran', V.tran, 'Tran'], ['salt', V.salt, 'Salt'], ['chili', V.chili, 'Chili']], 'hva'); };
    const arkvalg = (b) => {
      const v = b.dataset.v; if (v === undefined) return; if (v === 'x') return lukk(); hj.vibrer(20);
      if (valg === 'glass') { X.gl = +v; send({ a: 'glass', v: X.gl }); skv = .7; lukk(); } else if (valg === 'pynt') { X.py = X.py === +v ? -1 : +v; send({ a: 'pynt', v: X.py }); lukk(); }
      else if (valg === 'hva') { hva = v; const med = hj.S.spor?.med || [], l = hj.S.spillere.filter((p) => p.pid !== hj.meg && med.includes(p.pid)).sort((x, y) => y.poeng - x.poeng); apne(`${DRYPP[v]} i glasset til hvem?`, l.map((p) => [p.pid, hj.figur(p.fig), hj.esc(p.navn), 0]), 'hvem'); }
      else if (valg === 'hvem') { gift = [v, hva]; send({ a: 'gift', hva, til: v }); lukk(); hj.vibrer([20, 50, 20, 50, 90]); nokkel = ''; skjerm(); si(hysj()); }
      vis();
    };
    // Beskjeder står i lappen øverst, aldri over knappene. Hjelpen fra Nissen blir stående
    let siT = 0; const navnene = (l) => l.map((id) => VARE[id].navn.toLowerCase()).join(' og '), hysj = () => (gift ? `Hysj! ${DRYPP[gift[1]]} i glasset til ${hj.spiller(gift[0])?.navn || 'noen'}` : '');
    const lapp = () => { const o = spill().bestilling, t = M?.f === 'miks' ? M.tips || [] : [], n = q('.ordre'); q('.ordre b').textContent = o ? o.setning : 'Finn på din egen drink!'; q('.ordre span').textContent = t.length ? `Nissen hvisker: ${navnene(t)} ${o ? 'skal i' : 'er bestevenner'}` : o ? `${o.antall} skal i. ${o.ord}` : 'Klassikere gir bonus.'; n.classList.toggle('hint', !!t.length); };
    const si = (t) => { q('.ordre span').textContent = t; const n = q('.ordre'); n.classList.remove('nytt'); void n.offsetWidth; n.classList.add('nytt'); clearTimeout(siT); siT = setTimeout(() => { if (!stopp) lapp(); }, 2600); };

    // Gni på glasset: opp og ned rister, rundt og rundt rører. Et trykk åpner glassvalget.
    const flate = q('.flate'); let gni = null; flate.onpointerdown = (e) => { if (X.kl || M?.f !== 'miks') return; e.preventDefault(); gni = { x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; try { flate.setPointerCapture(e.pointerId); } catch {} };
    flate.onpointermove = (e) => { if (!gni) return; gni.dx += Math.abs(e.clientX - gni.x); gni.dy += Math.abs(e.clientY - gni.y); gni.x = e.clientX; gni.y = e.clientY; skv = Math.min(1.4, skv + .05); if (gni.dx + gni.dy > 330) { miks(gni.dy > gni.dx * 1.6 ? 1 : 2); gni = null; } };
    flate.onpointerup = flate.onpointercancel = () => { const g = gni; gni = null; if (g && g.dx + g.dy < 12) q('[data-a="glass"]').click(); };

    // --- Skjermene mellom miksingen ---
    const skjerm = () => {
      const m = M; if (!m) return; const mine = m.d ? 'd' : m.i === m.min ? 'na' : '', nk = [m.f, m.r, X.kl, m.f === 'smak' ? m.p + mine : '', !!gift, spill().r].join('|'); if (nk === nokkel) return; const forrige = nokkel; nokkel = nk;
      const mikser = m.f === 'miks' && !X.kl; for (const s of ['.ordre', '.benk', '.under']) q(s).hidden = !mikser; meld.hidden = mikser; const o = spill().bestilling;
      if (spill().r === m.r) { lapp(); if (hylleNr !== m.r) tegnHylle(); }
      if (mikser) { flate.prepend(c); if (!forrige.startsWith('miks')) hj.vibrer([40, 60, 120]); return vis(); } lukk();
      let h = '', glass = false; const figur = (p) => { const s = hj.spiller(p); return s ? `<div class="hvem">${hj.figur(s.fig)}</div>` : ''; };
      if (m.f === 'bestill') h = m.r ? '<h2>Nå er du sjefen!</h2><p>Finn på din egen drink. Nissen smaker på alt, også det du ikke burde ha oppi.</p>' : `<p class="sitat">Gjesten vil ha</p><h2>${hj.esc(o?.setning || '')}</h2><p>${hj.esc(o?.ord || '')}</p>`;
      else if (m.f === 'miks') { glass = true; h = `<h2>Servert!</h2><p>${m.r ? 'Nå kan du bare håpe' : 'Så får vi se om du husket riktig'}</p>${gift ? `<p class="hysj">${hj.esc(hysj())}</p>` : (hj.S.spor?.med || []).length > 1 ? `<button class="knapp stille" data-a="drypp">Drypp noe i et annet glass</button>` : ''}`; }
      else if (m.f === 'mellom') h = m.d ? '' : '<h2>Neste runde</h2><p>Nå skal du finne på noe helt selv.</p>';
      else if (m.d) { const d = m.d, sab = (d.sab || []).map(([p, x]) => `<p class="sab">${hj.esc(hj.spiller(p)?.navn || 'Noen')} ${{ tran: 'dryppet tran i', salt: 'strødde salt i', chili: 'gjemte chili i' }[x]} glasset ditt${d.tapt ? '' : ', men det ble bare bedre'}!</p>`).join(''); h = `<p class="sitat">Din drink</p><h2 class="dnavn">${hj.esc(d.navn)}</h2><div class="dom ${d.poeng >= 62 ? 'bra' : d.poeng >= 40 ? '' : 'daarlig'}">${d.poeng}</div><p>${hj.esc(d.grunn)}</p>${sab}`; if (!forrige.includes('|' + m.p + 'd')) { hj.vibrer(d.poeng >= 62 ? [30, 40, 60, 40, 120] : d.poeng >= 40 ? 60 : [200, 80, 200]); if (d.poeng >= 62) hj.regn(24); } }
      else if (m.min < 0) h = '<h2>Tomt glass</h2><p>Du rakk ikke å helle noe i. Se på de andre, og pass på neste gang!</p>';
      else if (m.i === m.min) { h = '<h2>Nå smaker Nissen på din!</h2><p>Hold pusten …</p>'; glass = true; hj.vibrer([60, 40, 60, 40, 60]); }
      else h = `${figur(m.p)}<h2>${hj.esc(hj.spiller(m.p)?.navn || 'Noen')} er på prøve</h2><p>Se på TV-en. Din tur kommer snart.</p>`;
      if (m.f === 'mellom' && m.d) h = `<h2>Nå er du sjefen!</h2><p>Finn på din egen drink.</p>`;
      meld.innerHTML = (glass ? '<div class="stort"></div>' : '') + h; if (glass) meld.firstElementChild.append(c);
    };

    // --- Glasset ---
    const mal = (n) => {
      if (stopp) return; bilde = requestAnimationFrame(mal); const W = c.clientWidth, H = c.clientHeight; if (!W || !H || !c.isConnected) return; const pr = Math.min(2.5, devicePixelRatio || 1); if (c.width !== Math.round(W * pr) || c.height !== Math.round(H * pr)) { c.width = Math.round(W * pr); c.height = Math.round(H * pr); }
      const dt = Math.min(.05, (n - (sist || n)) / 1000); sist = n; const t = (n - tid0) / 1000, vil = mengde(X.a); nivaa += (vil - nivaa) * (1 - Math.exp(-dt * 7)); skv *= Math.exp(-dt * 2.2); cx.setTransform(pr, 0, 0, pr, 0, 0); cx.clearRect(0, 0, W, H);
      const h = Math.min(H * .97, (W - 16) * (X.gl ? 1.42 : 1.3)), x = W / 2 - (X.gl > 3 ? h * .04 : 0) - (W < 200 ? 5 : 0), y = H * .975, varm = !X.is && X.a.some(([id]) => VARE[id].varm), boble = X.a.some(([id], i) => VARE[id].smak.boble > .3 && !(X.mk === 1 && i < X.mx)) ? 1 : 0, felles = { x, y, h, glass: X.gl, pynt: X.py, is: X.is, boble, varm, t, skvulp: hj.rolig ? 0 : skv, nivaa };
      const u = gjor ? (n - gjor.t) / 1000 : 9; if (u > 1.05) { if (gjor) { gjor = null; gammel = null; skv = 1; } }
      if (gjor?.hva === 1) return tegnShaker(cx, W / 2 + (hj.rolig ? 0 : Math.sin(u * 34) * 5), y - H * .04 - (hj.rolig ? 0 : Math.abs(Math.sin(u * 17)) * H * .1), h * .92, hj.rolig ? 0 : Math.sin(u * 25) * .16);
      let r; if (gjor && gammel) { r = tegnGlass(cx, { ...felles, lag: gammel, skvulp: 1 }); cx.save(); cx.globalAlpha = Math.min(1, u * 1.1); tegnGlass(cx, { ...felles, lag: lagene(), skvulp: 1 }); cx.restore(); tegnSkje(cx, x, r.bunn, h * .8, u * 14); } else r = tegnGlass(cx, { ...felles, lag: lagene() });
      straale = straale.filter((s) => { const q = (n - s.t) / 1000; if (q > .42) { return false; } if (q < 0) return true; const topp = Math.max(-10, r.topp - h * .3), a = Math.min(1, q / .12), z = Math.max(0, (q - .26) / .16), y0 = topp + (r.flate - topp) * z, y1 = topp + (r.flate - topp) * a; if (s.fast) { cx.fillStyle = s.f; for (let i = 0; i < 4; i++) { cx.beginPath(); cx.arc(x + Math.sin(i * 2.4) * h * .06, y0 + (y1 - y0) * (.4 + i * .18), h * .022, 0, 7); cx.fill(); } } else { cx.strokeStyle = s.f; cx.lineCap = 'round'; cx.lineWidth = h * .04 * (1 - z * .5); cx.beginPath(); cx.moveTo(x + h * .02, y0); cx.quadraticCurveTo(x + Math.sin(n / 40) * h * .01, (y0 + y1) / 2, x, y1); cx.stroke(); cx.strokeStyle = '#ffffff66'; cx.lineWidth = h * .01; cx.stroke(); }
        if (a >= 1 && !s.s) { s.s = 1; skv = Math.min(1.5, skv + .8); if (!hj.rolig) for (let i = 0; i < 11; i++) prikk.push({ x, y: r.flate, vx: (Math.random() - .5) * h * 1.3, vy: -h * (.45 + Math.random() * .75), r: h * (.008 + Math.random() * .014), f: s.f, l: .6 }); } return true; });
      prikk = prikk.filter((p) => { p.l -= dt; p.vy += h * 3.2 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.l <= 0) return false; cx.globalAlpha = Math.min(1, p.l * 4); cx.fillStyle = p.f; cx.beginPath(); cx.arc(p.x, p.y, p.r, 0, 7); cx.fill(); cx.globalAlpha = 1; return true; });
    };
    bilde = requestAnimationFrame(mal);

    return {
      ramme(m) {
        M = m; if (m.f === 'miks') { const n = Math.ceil(m.ig / 1000), i = q('.ordre i'); if (i.textContent !== '' + n) { i.textContent = n; i.className = n <= 8 ? 'snart' : ''; if (n <= 3 && n > 0 && !X.kl) hj.vibrer(35); } }
        if (m.gift && !gift) gift = m.gift; if (m.a) { if (forst || m.nr >= nr || performance.now() - sendt > 1600) { const ny = JSON.stringify([m.a, m.is, m.mk, m.mx, m.gl, m.py, m.kl]), gml = JSON.stringify([X.a, X.is, X.mk, X.mx, X.gl, X.py, X.kl]); nr = forst ? m.nr : Math.max(m.nr, performance.now() - sendt > 1600 ? 0 : nr); if (ny !== gml) { X = { a: m.a.map((x) => [...x]), is: m.is, mk: m.mk, mx: m.mx, gl: m.gl, py: m.py, kl: m.kl }; vis(); } forst = false; } }
        if (hylleNr !== spill().r && spill().r === m.r) { hylleNr = spill().r; tegnHylle(); nokkel = ''; } skjerm();
        if (m.tips && m.tips.length > tips && !X.kl) { const nye = m.r ? m.tips : m.tips.slice(-1); for (const id of nye) { const b = hylla.querySelector(`[data-i="${(spill().hylle || []).indexOf(id)}"]`); if (b) { b.classList.add('tips'); setTimeout(() => b.classList.remove('tips'), 4500); } } lapp(); const n = q('.ordre'); n.classList.remove('nytt'); void n.offsetWidth; n.classList.add('nytt'); hj.vibrer([15, 40, 15]); } if (m.f === 'miks') tips = m.tips?.length || 0;
      },
      slutt() { stopp = true; cancelAnimationFrame(bilde); },
    };
  },
  resultat(S, hj) {
    const F = S.fasit, r = F?.rekke?.find((x) => x[0] === hj.meg); if (!r) return {}; const [, a, b] = r, best = F.best?.p === hj.meg, tyv = F.tyv?.[hj.meg];
    return { tittel: best ? 'Kveldens beste drink!' : undefined, under: `Bestillingen ${hj.tall(a)}, egen drink ${hj.tall(b)}${tyv ? `, og ${hj.tall(tyv)} på rampestreker` : ''}` };
  },
};
