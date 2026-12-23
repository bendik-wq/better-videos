// Teksten, lyden og 2D-utgaven på TV-en. TV-en får aldri vite noe hemmelig før det skal vises.
import { TING } from './ting.js';
const og = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' og ' + l.at(-1), fler = (n, en, fl) => `${n} ${n === 1 ? en : fl}`, NR = ['Første', 'Andre', 'Tredje'];
const navn = (hj, l) => og(hj.fs(l).filter(Boolean).map(p => hj.esc(p.navn))), bilde = {}, tegning = n => bilde[n] ||= Object.assign(new Image(), { src: 'data:image/svg+xml,' + encodeURIComponent(TING[n]) });
const utfall = r => `<span>${TING.gave}${r.g}</span><span>${TING.kake}${r.t}</span><span>${TING.kull}${r.k}</span>`;
const logg = (l, hj, S) => `<div class="logg">${l.map((r, i) => `<div class="${r.k ? 'kull' : ''}"><span>${NR[i]} lass${i ? '' : ': alle var med'}</span>${i && r.m ? `<div class="figs ${r.m.length > 7 ? 'mange' : ''}" style="max-width:${r.m.length > 7 ? Math.ceil(r.m.length / 2) * 1.75 : 17}rem">${hj.fs(r.m).filter(Boolean).map(p => hj.figur(p.fig)).join('')}</div>` : ''}<div class="ut">${utfall(r)}</div></div>`).join('')}</div>`;

export default {
  musikk: 'kupp',
  spor: S => ({ topp: '<h2 id="rtopp">Se rollen din i hemmelighet på mobilen</h2>', ned: '<div class="rad2" id="rned"></div>' }),
  ramme(m, S, hj) {
    const { lyd, minne } = hj, topp = hj.q('#rtopp'), ned = hj.q('#rned'), N = S.spor.lek.n; if (!topp) return;
    const si = (t, k = '') => { if (minne.si === t) return; minne.si = t; topp.innerHTML = t; topp.className = k; void topp.offsetWidth; topp.classList.add('nytt'); }, under = t => { if (minne.un !== t) { minne.un = t; ned.innerHTML = t; } };
    const tid = t => `<div class="pille"><span id="rtell">${t}</span><i class="bar"></i></div>`, tell = t => { const e = hj.q('#rtell'); if (e && e.textContent !== t) e.textContent = t; const b = hj.q('.bar'); if (b) b.style.transform = `scaleX(${Math.max(0, m.ig / m.tot)})`; };
    for (const h of m.h) {
      if (h.t === 'pakket') { lyd.kast(); lyd.klokke(74 + (minne.kn = (minne.kn || 0) + 1) % 8, .3, .3, .1); }
      if (h.t === 'gisp' && !(minne.g > m.t)) { minne.g = m.t + 350; lyd.glid(66, 78, { l: .16, v: .1 }); }
      if (h.t === 'del') { if (h.f === 'pakk') { lyd.runde(); minne.kn = 0; minne.vist = 0; minne.res = 0; } if (h.f === 'aapne') lyd.virvel(.9); if (h.f === 'stem') { lyd.stopp(); lyd.klokke(48, .2, 2, .3); } if (h.f === 'avsl') lyd.virvel(3.5); }
    }
    if (m.f === 'rolle') { under(tid('') + `<div class="pille">${N > 1 ? `${N} av dere er rampenisser` : 'Én av dere er rampenisse'}. Ikke vis kortet til noen!</div>`); tell(`${m.sett} av ${S.spillere.length} har sett rollen sin`); }
    if (m.f === 'pakk') {
      si(m.nr ? `${NR[m.nr]} lass: bare disse ${m.mann.length} pakker nå` : 'Første lass: alle legger noe i sekken'); under(tid('') + (m.nr ? `<div class="pille mann ${m.mann.length > 9 ? 'mange' : ''}">${hj.fs(m.mann).filter(Boolean).map(p => hj.figur(p.fig).replace('class="fig"', `class="fig" data-p="${p.pid}"`)).join('')}</div>` : '<div class="pille">Gave eller fristelse? Velg på mobilen</div>'));
      tell(`${m.klar.length} av ${m.mann.length} har pakket`); for (const p of m.klar) hj.q(`.mann [data-p="${p}"]`)?.classList.add('klar');
    }
    if (m.f === 'aapne') {
      const v = m.vist, r = m.res; for (let i = minne.vist || 0; i < v.length; i++) { const w = .42, slag = v[i]; if (slag === 'k') hj.om(w, () => lyd.kull()); else if (slag === 'g') hj.om(w, () => { lyd.klokke(72 + i % 8 * 2, 0, .8, .22); lyd.klokke(79 + i % 8 * 2, .06, .8, .14); }); else hj.om(w, () => { lyd.stoy({ l: .12, f: 3000, til: 1500, v: .25, q: 3 }); lyd.stoy({ t: .12, l: .12, f: 2600, til: 1200, v: .2, q: 3 }); }); } minne.vist = v.length;
      if (!r) { si(m.nr ? `Hva la disse ${m.mann.length} i sekken?` : 'Hva ligger i sekken?'); under(''); }
      else { if (!minne.res) { minne.res = 1; if (r.ok) lyd.mal(); else if (r.k) lyd.tatt(); } si(r.k ? `${fler(r.k, 'kullklump', 'kullklumper')}! ${m.nr ? 'Noen av disse er rampete' : 'Rampenissen er blant oss'}` : r.ok ? 'Rent lass! 120 poeng til alle snille' : 'Ingen kull, men altfor mange pepperkakespisere', r.k ? 'rampe' : ''); under(`<div class="pille tell">${utfall(r)}</div>`); }
    }
    if (m.f === 'stem') { si(N > 1 ? 'Hvem er rampenissene? Diskuter og stem!' : 'Hvem er rampenissen? Diskuter og stem!'); under(logg(m.logg, hj, S) + tid('')); tell(`${m.stemt} av ${S.spillere.length} har stemt`); }
    if (m.f === 'avsl') {
      under(''); const k = m.kand.at(-1), p = k && hj.spiller(k.p), nr = m.kand.length + '|' + k?.r + m.d; if (nr !== minne.nr) { minne.nr = nr; if (m.d === 'kand' && k.r === null) { lyd.smell(); lyd.virvel(1.9); } if (m.d === 'kand' && k.r === 1) { lyd.kull(); lyd.gull(); } if (m.d === 'kand' && k.r === 0) { lyd.klokke(67, 0, 1, .25); lyd.klokke(63, .25, 1.4, .25); } }
      if (m.d === 'sveip') si('Lyset leter etter de mistenkte …');
      else if (m.d === 'kand') { const n = p ? hj.esc(p.navn) : 'Noen som har gått'; if (k.r === null) si(`${n} fikk ${fler(k.s, 'stemme', 'stemmer')}. Er det ${N > 1 ? 'en rampenisse' : 'rampenissen'}?`); else si(k.r ? `${n} er rampenisse!` : `${n} er helt uskyldig!`, k.r ? 'rampe' : 'snill'); }
      else if (m.ekte?.length) { si(`${N === 1 ? 'Rampenissen som slapp unna' : 'Disse slapp unna'}: ${navn(hj, m.ekte)}!`, 'rampe'); if (!minne.ek) { minne.ek = 1; lyd.kull(); lyd.lur(); } }
      else if (m.ekte) { si(N > 1 ? 'Alle rampenissene er tatt!' : 'Rampenissen er tatt!', 'snill'); if (!minne.ek) { minne.ek = 1; lyd.seier(); } } else si(m.kand.length ? 'Men vent litt …' : 'Ingen stemte! Så hvem var det?');
    }
  },
  fasit(S, hj) {
    const F = S.fasit, unna = F.rampe.filter(p => !F.tatt.includes(p)), t = F.tatt.length ? navn(hj, F.tatt) + (F.tatt.length > 1 ? ' ble tatt på fersken' : ' ble tatt på fersken') : '', u = unna.length ? navn(hj, unna) + ' slapp unna' : '', j = F.jegere.length;
    return { topp: `<h2>${[t, u].filter(Boolean).join(', og ') || 'Rampenissen har stukket av'}!</h2>`, ned: `<div class="rad2"><div class="pille">${F.rampe.length === 1 && F.kull[F.rampe[0]].length ? `La kull i lass ${og(F.kull[F.rampe[0]])}. ` : ''}${j ? `${fler(j, 'spiller', 'spillere')} stemte riktig` : 'Ingen stemte riktig'}</div></div>${hj.lapper(hj.beste().slice(0, 4))}` };
  },
  tegn2d(c, W, H, m, S, hj, dt) {
    const F = S.fase === 'fasit' ? S.fasit : null, M = hj.minne, n = S.spillere.length, nå = performance.now() / 1000, sp = S.spillere, f = F ? 'fasit' : m.f, e = Math.min(W / 13, H / 6.3), X = W / 2, gulv = H * .74;
    const mork = F || f === 'avsl', rod = f === 'aapne' && m.res?.k, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mork ? '#070a1e' : rod ? '#4a0d1c' : '#141b45'); g.addColorStop(1, mork ? '#121739' : rod ? '#7b1a22' : '#2f3f8a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = mork ? '#28315f' : '#e8f1ff'; c.beginPath(); c.ellipse(X, H * 1.02, W * .72, H * .42, 0, 0, 7); c.fill();
    const kand = F ? F.kand.map(p => ({ p, r: F.rampe.includes(p) ? 1 : 0 })) : m.kand || [], ekte = F ? F.rampe : m.ekte || [], midt = F ? F.rampe : f === 'avsl' ? (ekte.length ? ekte : m.d !== 'sveip' && kand.length ? [kand.at(-1).p] : []) : [];
    if (midt.length || f === 'avsl') { const x = midt.length ? X : X + Math.sin(nå * 2.1) * W * .36; c.fillStyle = '#ffe9a838'; c.beginPath(); c.moveTo(x - e * .3, 0); c.lineTo(x + e * .3, 0); c.lineTo(x + e * (1.6 + midt.length), H * .95); c.lineTo(x - e * (1.6 + midt.length), H * .95); c.fill(); }
    if (['rolle', 'pakk', 'aapne'].includes(f)) { // sleden
      const y = gulv + (m.res?.ok ? -Math.abs(Math.sin(nå * 5)) * e * .4 : 0); c.save(); c.translate(X, y); c.scale(e, e); c.lineWidth = .16; c.lineCap = 'round'; c.strokeStyle = '#ffc928'; c.beginPath(); c.moveTo(-2.4, 1); c.lineTo(1.8, 1); c.quadraticCurveTo(2.9, 1, 2.8, .2); c.quadraticCurveTo(2.6, -.3, 2.2, .1); c.moveTo(-1.6, 1); c.lineTo(-1.5, .3); c.moveTo(1.1, 1); c.lineTo(1, .3); c.stroke();
      c.fillStyle = '#b07a40'; c.beginPath(); c.ellipse(-.2, -1, 1.35, 1.15, 0, 0, 7); c.fill(); c.fillStyle = '#d29a58'; c.beginPath(); c.ellipse(-.2, -2, .95, .3, 0, 0, 7); c.fill(); c.fillStyle = '#1a0d12'; c.beginPath(); c.ellipse(-.2, -2.02, .7, .18, 0, 0, 7); c.fill();
      c.fillStyle = '#c8182f'; c.beginPath(); c.moveTo(-2.6, -1.9); c.quadraticCurveTo(-2.3, -.9, -1, -.8); c.lineTo(1.2, -.8); c.quadraticCurveTo(2, -.9, 2.3, -1.4); c.quadraticCurveTo(2.5, .4, 1.4, .45); c.lineTo(-1.9, .45); c.quadraticCurveTo(-2.7, .2, -2.6, -1.9); c.fill(); c.strokeStyle = '#ffc928'; c.lineWidth = .09; c.stroke(); c.restore();
    }
    if (f === 'aapne') { const a = m.ant, per = a <= 10 ? a : Math.ceil(a / Math.ceil(a / 14)), d = Math.min(e * 1.35, W * .8 / per), key = m.nr; if (M.k2 !== key) { M.k2 = key; M.fodt = []; } [...m.vist].forEach((s, i) => { M.fodt[i] ??= nå; const u = Math.min(1, (nå - M.fodt[i]) / .45), v = u * u * (3 - 2 * u), rad = i / per | 0, ir = Math.min(per, a - rad * per), x = X + (i % per - (ir - 1) / 2) * d, y = H * .06 + d * .55 + rad * d, z = d * .92 * (u < 1 ? .6 : 1 + .4 * Math.max(0, 1 - (nå - M.fodt[i] - .45) * 4)); c.drawImage(tegning(u < 1 ? 'pose' : s === 'g' ? 'gave' : s === 'k' ? 'kull' : 'kake'), X + (x - X) * v - z / 2, gulv - 2 * e + (y - gulv + 2 * e) * v - z / 2, z, z); }); }
    const mann = f === 'pakk' || f === 'aapne' ? m.mann : [], klar = new Set(m?.klar || []), vis = M.vis ||= {}, resten = sp.filter(p => !midt.includes(p.pid)), alle = ['stem', 'avsl', 'fasit'].includes(f), ko = [[], []];
    const sett = (p, x, y, s) => { const v = vis[p.pid] ||= [x, y, s]; for (const [i, q] of [x, y, s].entries()) v[i] += (q - v[i]) * Math.min(1, dt * 7); };
    if (alle) { const per = Math.min(14, Math.max(1, Math.ceil(resten.length / Math.ceil(resten.length / 14)))), rd = Math.ceil(resten.length / per), d = Math.min(W * .94 / per, H * (mork ? .4 : .72) / rd); resten.forEach((p, i) => { const r = i / per | 0, ir = Math.min(per, resten.length - r * per), x = i % per - (ir - 1) / 2; sett(p, X + x * d, (mork ? H * .74 : H * .44) - (rd - 1) * d * .3 + r * d * (mork ? .8 : .95) - Math.cos(x / per * 3) * H * .04, d * .72); }); }
    else { resten.sort((a, b) => mann.includes(b.pid) - mann.includes(a.pid)).forEach((p, i) => ko[i % 2].push(p)); const kol = n > 26 ? 6 : n > 12 ? 5 : Math.ceil(n / 2), b = (W / 2 - e * 3.1) / kol, d = Math.min(b, H * .8 / Math.ceil(ko[0].length / kol), H * .42); ko.forEach((l, k) => l.forEach((p, i) => { const r = i / kol | 0, q = i % kol, inne = m.nr > 0 && mann.includes(p.pid); sett(p, X + (k ? 1 : -1) * (e * 3.1 + (q + .5) * d), gulv - (n > 12 ? 0 : d * .1) - (Math.ceil(l.length / kol) - 1 - r) * d * -.0 - r * d * 1.02, d * (inne || !m.nr || m.nr < 0 ? .8 : .56)); })); }
    midt.forEach((id, i) => { const p = sp.find(q => q.pid === id); if (p) sett(p, X + (i - (midt.length - 1) / 2) * H * .62, H * .3, H * .4); });
    for (const p of [...resten, ...sp.filter(q => midt.includes(q.pid))]) {
      const [x, y, s] = vis[p.pid] || []; if (!s) continue; const inne = mann.includes(p.pid) && f === 'pakk'; c.globalAlpha = m?.nr > 0 && mann.length && !mann.includes(p.pid) ? .5 : 1; if (inne) { c.strokeStyle = klar.has(p.pid) ? '#3fe08c' : '#ffc928'; c.lineWidth = s * .09; c.beginPath(); c.arc(x, y, s * .56, 0, 7); c.stroke(); }
      c.drawImage(hj.ikon(p.fig), x - s / 2, y - s / 2, s, s); const q = kand.find(a => a.p === p.pid), slem = ekte.includes(p.pid) || q?.r === 1; if (slem) { const z = s * .5; c.fillStyle = '#ff3a26'; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(x + k * s * .16, y - s * .42); c.quadraticCurveTo(x + k * s * .42, y - s * .5, x + k * s * .4, y - s * .82); c.quadraticCurveTo(x + k * s * .5, y - s * .45, x + k * s * .34, y - s * .3); c.fill(); } c.drawImage(tegning('kull'), x + s * .25, y + s * .1, z, z); } else if (q?.r === 0) { c.strokeStyle = '#ffe07a'; c.lineWidth = s * .07; c.beginPath(); c.ellipse(x, y - s * .56, s * .3, s * .09, 0, 0, 7); c.stroke(); }
      const px = Math.max(10, Math.min(24, s * .2)); c.font = `800 ${px}px Figtree,sans-serif`; c.textAlign = 'center'; let t = p.navn; while (t.length > 2 && c.measureText(t).width > s * 1.4) t = t.slice(0, -1); if (t !== p.navn) t += '…'; c.fillStyle = mork || rod || y + s * .5 < H * .62 ? '#fff' : '#1c1430'; c.fillText(t, x, y + s * .5 + px); c.globalAlpha = 1;
    }
  },
};
