// Teksten, lyden og 2D-utgaven på TV-en. Historien står stort nederst, og boka med figurene er over.
import { kulisse, tingen } from './kulisser.js';
const REAK = { haha: 'Ha ha!', æsj: 'Æsj!', åh: 'Åååh!' }, fler = (n, en, fl) => `${n} ${n === 1 ? en : fl}`;
const fjes = (hj, p) => { const x = p && hj.spiller(p); return x ? hj.figur(x.fig) : ''; }, navn = (hj, p) => hj.esc(hj.spiller(p)?.navn || 'Nissen');
const snovl = t => t.replace(/~([^~]+)~/g, (_, x) => `<i class="snovl">${x.replace(/hikk!/g, '<em>hikk!</em>')}</i>`); // replikker som skal snøvles, bølger
const frase = (hj, [a, o, b]) => `${hj.esc(a)}<b>${hj.esc(o)}</b>${hj.esc(b)}`;

export default {
  musikk: 'rolig',
  spor: () => ({ topp: '<h2 id="atopp"></h2>', ned: '<div id="aned"></div>' }),
  klar() { document.querySelector('#klokke')?.remove(); },
  ramme(m, S, hj) {
    const { lyd, minne } = hj, topp = hj.q('#atopp'), ned = hj.q('#aned'); if (!topp) return;
    const si = (t, k = '') => { if (minne.si === t) return; minne.si = t; topp.innerHTML = t; topp.className = k; topp.hidden = !t; void topp.offsetWidth; topp.classList.add('nytt'); }, under = (nr, html) => { if (minne.un === nr) return false; minne.un = nr; ned.innerHTML = typeof html === 'function' ? html() : html; return true; };
    for (const h of m.h || []) {
      if (h.t === 'ord') { lyd.klokke(67 + (minne.kn = (minne.kn || 0) + 1) % 9, 0, .5, .16); const e = hj.q(`#aned [data-p="${h.p}"]`); if (e) { e.classList.remove('ny'); void e.offsetWidth; e.classList.add('ny'); } }
      if (h.t === 'del') { if (h.f === 'les' && !minne.les) { minne.les = 1; lyd.stemme?.('adj-les'); lyd.glitter?.(); } if (h.f === 'stem') { lyd.runde(); } }
      if (h.t === 'side') { lyd.kort?.(); if ((m.bit || []).some(b => typeof b === 'string' && b.includes('~'))) for (const t of [1.1, 3.4]) hj.om(t, () => { lyd.glid(58, 76, { l: .09, v: .14, type: 'triangle' }); lyd.glid(70, 60, { t: .1, l: .12, v: .06, type: 'sine' }); }); } // hikk
      if (h.t === 'popp') { if (h.tyv) { lyd.lur?.(); hj.om(.25, () => lyd.kasse?.()); } else { lyd.pling?.(); if (minne.po = (minne.po || 0) + 1, minne.po % 3 === 0) hj.om(.5, () => lyd.latter?.(.5)); } }
      if (h.t === 'stemt') lyd.klokke(74 + (minne.st = (minne.st || 0) + 1) % 6, 0, .3, .12);
      if (h.t === 'reak' && m.f === 'les') { // boblene stiger langs kantene i midtfeltet, aldri over tekst
        if (!(minne.lo > m.t)) { minne.lo = m.t + 1500; if (h.r === 'haha') lyd.latter?.(.6); else if (h.r === 'æsj') lyd.oi?.(); }
        const felt = hj.q('#abobler') || ned.closest('.lek').appendChild(Object.assign(document.createElement('div'), { id: 'abobler' })); if (felt.childElementCount < 4) { const e = document.createElement('span'), hoyre = minne.kant = !minne.kant; e.className = hoyre ? 'h' : 'v'; e.innerHTML = fjes(hj, h.p) + REAK[h.r]; felt.append(e); setTimeout(() => e.remove(), 1900); }
      }
    }
    if (m.f !== 'les') hj.q('#abobler')?.remove();
    const bar = '<i class="bar"></i>';
    if (m.f === 'skriv') {
      si('Skriv de rareste adjektivene du kan!'); const n = S.spillere.length; under('skriv', () => `<div class="pille"><span id="atell"></span>${bar}</div><div class="folk${n > 16 ? ' mange' : ''}">${S.spillere.map(p => `<div data-p="${p.pid}">${hj.figur(p.fig)}<span>${'<i></i>'.repeat(m.per)}</span></div>`).join('')}</div>`);
      let ferdig = 0; for (const p in m.ord) { if (m.ord[p] >= m.per) ferdig++; const e = hj.q(`#aned [data-p="${p}"]`); if (e && e.dataset.n !== '' + m.ord[p]) { e.dataset.n = m.ord[p]; e.querySelectorAll('span i').forEach((x, i) => x.classList.toggle('har', i < m.ord[p])); e.classList.toggle('klar', m.ord[p] >= m.per); } } const t = hj.q('#atell'), s = ferdig ? `${ferdig} av ${n} er ferdige` : 'Ett ord om gangen på mobilen'; if (t && t.textContent !== s) t.textContent = s;
    }
    if (m.f === 'les' && m.s < 0) { si(`<small>Kveldens historie</small>${hj.esc(m.navn)}`, 'stor'); under('tittel', `<div class="pille leser">${fjes(hj, m.leser)}${m.leser ? `${navn(hj, m.leser)} leser høyt!` : 'Les høyt sammen!'}</div>`); }
    if (m.f === 'les' && m.s >= 0) {
      const tyv = m.tyv; si(tyv ? `<b class="ty">Tyveri!</b> ${navn(hj, tyv[1])} stjeler ${tyv[3]} fra ${tyv[2] ? navn(hj, tyv[2]) : 'Nissen'}!` : '', 'tyveri');
      const lang = m.bit.reduce((n, b) => n + (typeof b === 'string' ? b.length : typeof b[0] === 'number' ? b[0] : b[0].length), 0);
      under('side' + m.s, () => `<div class="bok${lang > 106 ? ' lang lengst' : lang > 84 ? ' lang' : ''}"><p>${m.bit.map((b, i) => typeof b === 'string' ? snovl(hj.esc(b)) : `<b class="luke" data-b="${i}" style="--n:${typeof b[0] === 'number' ? b[0] : b[0].length}"></b>`).join('')}</p><div class="fot">${fjes(hj, m.leser)}<span>${m.leser ? navn(hj, m.leser) + ' leser' : ''}</span>${Array.from({ length: m.n }, (_, i) => `<i class="${i <= m.s ? 'har' : ''}"></i>`).join('')}</div>${bar}</div>`);
      m.bit.forEach((b, i) => { if (typeof b === 'string' || typeof b[0] === 'number') return; const e = hj.q(`#aned [data-b="${i}"]`); if (!e || e.classList.contains('ute')) return; e.classList.add('ute'); if (tyv?.[0] === b[1]) e.classList.add('tyv'); e.innerHTML = `${fjes(hj, b[2])}<span>${hj.esc(b[0])}</span>`; });
    }
    if (m.f === 'stem') {
      si('Hvilket adjektiv var morsomst?'); under('stem', () => `<div class="akort${m.kort.length > 9 ? ' mange' : ''}">${m.kort.map(k => `<div>${fjes(hj, k[4])}<span>${frase(hj, k.slice(1))}</span></div>`).join('')}</div><div class="pille"><span id="atell"></span>${bar}</div>`);
      const t = hj.q('#atell'), s = `${m.stemt.length} av ${S.spillere.length} har stemt`; if (t && t.textContent !== s) t.textContent = s;
    }
    const b = hj.q('#aned .bar'); if (b) b.style.transform = `scaleX(${Math.max(0, m.ig / m.tot)})`;
  },
  fasit(S, hj) {
    const F = S.fasit, { lyd } = hj; if (!hj.minne.ferdig) { hj.minne.ferdig = 1; hj.om(.3, () => { lyd.fasit?.(); lyd.stemme?.('adj-best'); }); hj.om(1.1, () => lyd.applaus?.()); hj.om(1.7, () => lyd.latter?.(1)); }
    const av = t => `<div class="av">${fjes(hj, t[3])}<span>${t[3] ? navn(hj, t[3]) : 'Nissen'}</span>${t[4] ? `<em>${fler(t[4], 'stemme', 'stemmer')}</em>` : ''}</div>`, tyv = F.tyv && `<div class="pille tyvlapp">Ordtyven ${navn(hj, F.tyv[0])} stjal ${F.tyv[2]} fra ${F.tyv[1] ? navn(hj, F.tyv[1]) : 'Nissen'}</div>`;
    return { topp: `<div class="vinner${F.topp.length > 1 ? ' fler' : ''}">${F.topp.map(t => `<div><h2>${frase(hj, t)}</h2>${av(t)}</div>`).join('')}</div>`, ned: `<div class="rest2">${F.rest.slice(0, 4).map(t => `<div class="pille">${fjes(hj, t[3])}<span>${frase(hj, t)}</span><em>${t[4]}</em></div>`).join('')}${tyv || ''}</div>` };
  },
  // Flat utgave: en oppslått bok med samme kulisser og ansiktene til dem som er med på siden.
  tegn2d(c, W, H, m, S, hj, dt) {
    const F = S.fase === 'fasit' ? S.fasit : null, M = hj.minne, tid = performance.now() / 1000, g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0e1440'); g.addColorStop(1, '#2b2f78'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const f = F ? 'fasit' : m.f, B = Math.min(W * .94, H * 4.2), h = H * .93, x0 = (W - B) / 2, y0 = (H - h) / 2, side = F ? 9 : m.s ?? -2; if (M.side !== side) { M.bla = M.side === undefined ? 0 : 1; M.side = side; } M.bla = Math.max(0, (M.bla || 0) - dt * 2.2);
    const rund = (x, y, w, h, r, farge) => { c.fillStyle = farge; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }; rund(x0 - 14, y0 + 6, B + 28, h + 8, 20, '#8f1a2c'); rund(x0, y0, B, h, 12, '#fff3d9');
    c.save(); c.beginPath(); c.roundRect(x0, y0, B, h, 12); c.clip(); if (f !== 'skriv') { c.translate(x0, y0); kulisse(c, F ? F.sett : m.sett, B, h); if (!F) tingen(c, m.ting, B * .5, h * .56, h * .5); c.translate(-x0, -y0); }
    const s = c.createLinearGradient(W / 2 - B * .07, 0, W / 2 + B * .07, 0); s.addColorStop(0, '#0000'); s.addColorStop(.5, '#3a1a0a66'); s.addColorStop(1, '#0000'); c.fillStyle = s; c.fillRect(x0, y0, B, h); if (M.bla) { const u = M.bla, b = B / 2 * Math.cos((1 - u) * Math.PI); c.fillStyle = '#fff8e8'; c.beginPath(); c.moveTo(W / 2, y0); c.lineTo(W / 2 + b, y0 - h * .08 * Math.sin(u * Math.PI)); c.lineTo(W / 2 + b, y0 + h * .92); c.lineTo(W / 2, y0 + h); c.fill(); } c.restore();
    const med = F ? F.topp.map(t => t[3]).filter(Boolean) : f === 'les' ? (m.s < 0 ? m.med : Object.keys(m.gjor)) : f === 'stem' ? [] : S.spillere.map(p => p.pid), sp = med.map(p => hj.spiller(p)).filter(Boolean), d = Math.min(h * (F ? .62 : .46), B * .9 / Math.max(1, sp.length) / 1.12);
    if (f === 'skriv') { c.fillStyle = '#a5122a'; c.font = `400 ${h * .13}px Titan One,sans-serif`; c.textAlign = 'center'; c.fillText('Det var en gang …', W / 2, y0 + h * .28); }
    sp.forEach((p, i) => { const gjor = m?.gjor?.[p.pid], hopp = F || ['jubel', 'dans', 'klapp', 'ler'].includes(gjor) ? Math.abs(Math.sin(tid * 5 + i)) * d * .16 : 0, sk = gjor === 'skrem' ? Math.sin(tid * 40) * d * .02 : gjor === 'snovle' ? Math.sin(tid * 1.7 + i) * d * .07 : 0, vipp = gjor === 'snovle' ? Math.sin(tid * 1.7 + i + .6) * .2 : 0, px = Math.max(12, Math.min(26, d * .17)), x = W / 2 + (i - (sp.length - 1) / 2) * d * 1.12 + sk, y = y0 + h - 8 - px * 1.4 - d * .48 - hopp; c.save(); c.translate(x, y + d * .4); c.rotate(vipp); c.drawImage(hj.ikon(p.fig), -d / 2, -d * .9, d, d); if (vipp && (tid + i * .9) % 2.6 < .8) { const u = (tid + i * .9) % 2.6 / .8; c.globalAlpha = Math.min(1, 4 - u * 4); c.fillStyle = '#c8182f'; c.font = `400 ${d * .2}px Titan One,sans-serif`; c.textAlign = 'center'; c.fillText('hikk!', d * .5, -d * (.8 + u * .18)); } c.restore(); c.font = `800 ${px}px Figtree,sans-serif`; c.textAlign = 'center'; const b = c.measureText(p.navn).width + px; rund(x - b / 2, y + d * .48 + hopp, b, px * 1.4, px * .7, '#1c1430dd'); c.fillStyle = '#fff'; c.fillText(p.navn, x, y + d * .48 + px * 1.05 + hopp); });
  },
};
