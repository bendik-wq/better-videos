// Teksten, lyden og 2D-utgaven på TV-en. HTML-en skiftes i ramme(), for hver tur har mange deler og det neste kortet finnes ikke før det er valgt.
import { boks } from '../felles/tv.js';
import { KAT, VERDI } from './emner.js';
import { forside, baksiden, skilt, merke, skriv, bakside } from './ikoner.js';
const TAU = Math.PI * 2, navn = (hj, p) => hj.esc(hj.spiller(p)?.navn || 'Noen'), emne = l => KAT.find(k => k.id === l.kat[l.valgt % 5]), ur = '<div class="pille tid"><i></i></div>', pille = (t, k = '') => `<div class="pille ${k}">${t}</div>`;
const rad = (l, f) => `<div class="valg kvvalg" style="--n:4">${l.valg.map(f).join('')}</div>`;
const DEL = {
  start: () => ({ topp: '<h2>25 kort. Hva skjuler seg bak?</h2>', ned: pille('Seks av dem er feller og gaver. Ingen vet hvilke!') }),
  velg: (l, hj) => ({ topp: `<h2>${l.tur > 4 ? 'Siste kort! ' : ''}${navn(hj, l.velger)} velger${l.tur > 4 ? '' : ' kort'}</h2>${ur}`, ned: '' }),
  vend: (l, hj) => ({ topp: `<h2>${l.selv ? '' : 'Veggen valgte: '}${emne(l).navn} for ${hj.tall(l.grunn)}</h2>`, ned: '' }),
  vis: (l, hj) => { const v = navn(hj, l.velger), T = { bombe: [`Bombe! ${v} må kaste den videre`, 'Den som får den, mister halvparten av verdien'], tyveri: [`Tyveri! ${v} får stjele`, `Opptil ${hj.tall(l.sum)} poeng står på spill`], lureri: [`Lureri! ${hj.tall(l.grunn)} ble til ${hj.tall(l.verdi)}`, l.verdi > l.grunn ? 'Og spørsmålet ble mye vanskeligere' : 'Men spørsmålet ble også mye lettere'], dobbel: [`Dobbelt! Nå gjelder det ${hj.tall(l.verdi)}`, 'Riktig svar gir dobbelt så mye'] }[l.type]; return { topp: `<h2>${T[0]}</h2>`, ned: pille(T[1]) }; },
  kast: (l, hj) => ({ topp: `<h2>${l.type === 'bombe' ? 'Hvem får bomben?' : `Hvem vil ${navn(hj, l.velger)} stjele fra?`}</h2>${ur}`, ned: '' }),
  smell: (l, hj, m, etter) => { if (l.mal && !etter) return { topp: `<h2>${navn(hj, l.velger)} kaster til ${navn(hj, l.mal)}!</h2>`, ned: '' }; const o = navn(hj, l.offer), tap = l.sum ? `${o} mistet ${hj.tall(l.sum)}` : `${o} hadde ingenting å miste`; return { topp: `<h2>${l.retur ? `Den spratt tilbake! ${tap}` : l.mal ? `Bom! ${tap}` : `For sent! ${tap}`}</h2>`, ned: '' }; },
  ran: (l, hj) => ({ topp: `<h2>${l.sum ? `${navn(hj, l.velger)} stjal ${hj.tall(l.sum)} fra ${navn(hj, l.offer)}` : `${navn(hj, l.offer)} hadde ingenting å stjele`}</h2>`, ned: '' }),
  regn: () => ({ topp: '<h2>Gaveregn! 100 poeng til alle</h2>', ned: '' }),
  spor: (l, hj) => ({ topp: `<h2>${hj.esc(l.tekst)}</h2>`, ned: rad(l, (v, i) => boks(hj, v, i)) }),
  svar: (l, hj) => ({ topp: `<h2>${hj.esc(l.tekst)}</h2><p class="fordi">${hj.esc(l.fordi)}</p>`, ned: rad(l, (v, i) => boks(hj, v, i, { klasse: i === l.rett ? 'rett' : 'feil', hvem: l.stemmer[i] })) }),
};
const slutt = (S, hj) => { const b = hj.beste(), en = b[0]?.pluss > 0 ? b[0] : null; let l = b.filter(p => p.pluss > 0).slice(0, 4); if (l.reduce((s, p) => s + p.navn.length, 0) > 31) l = l.slice(0, 3); // lange navn: tre lapper, så de får plass på én linje og ikke dekker veggen
  return { topp: `<h2>${en ? `${hj.esc(en.navn)} tok mest fra veggen!` : 'Veggen vant!'}</h2>`, ned: hj.lapper(l) }; };
// Lydene til hver del
function lyder(l, hj) {
  const { lyd, om } = hj;
  if (l.f === 'velg') lyd.stas(1);
  if (l.f === 'vend') { lyd.kort?.(); lyd.virvel(1.7); }
  if (l.f === 'vis') { if (l.type === 'bombe') { lyd.stoy({ t: 0, l: .5, f: 900, til: 180, q: 1, v: .3 }); lyd.oi?.(); } else if (l.type === 'tyveri') (lyd.tyv || lyd.gull)(); else if (l.type === 'lureri') { lyd.glid(l.verdi > l.grunn ? 60 : 84, l.verdi > l.grunn ? 84 : 48, { t: 0, l: .8, v: .2, type: 'triangle' }); om(.9, () => lyd.latter?.()); } else lyd.gull(); }
  if (l.f === 'kast') for (let i = 0; i < 12; i++) om(i * .5, () => hj.minne.f === 'kast' && lyd.klokke(i % 2 ? 60 : 64, 0, .1, .15, 'square'));
  if (l.f === 'smell') { const n = l.retur ? 2 : 1; if (l.mal) for (let i = 0; i < n; i++) om(i * .95, () => lyd.sus?.()); om(l.mal ? n * .95 : .1, () => { (lyd.eksplosjon || lyd.smell)(); }); om((l.mal ? n * .95 : .1) + .5, () => lyd.oi?.()); }
  if (l.f === 'ran') { lyd.tyv?.(); for (let i = 0; i < 10; i++) om(.5 + i * .13, () => l.sum && (lyd.mynt ? lyd.mynt(i) : lyd.klokke(79 + i % 5 * 2, 0, .3, .1))); }
  if (l.f === 'regn') { lyd.gull(); om(.4, () => lyd.mynter?.()); om(.8, () => lyd.jubel?.()); }
  if (l.f === 'spor') { (lyd.kort || lyd.stas)(1); [67, 72, 76].forEach((n, i) => lyd.klokke(n, i * .09, .5, .13)); }
  if (l.f === 'svar') { const ok = l.stemmer[l.rett].includes(l.velger); ok ? (lyd.tada || lyd.gull)() : (lyd.feil || lyd.buu)?.(); om(.5, () => ok ? (l.verdi >= 600 ? lyd.jubel : lyd.applaus)?.() : l.verdi >= 600 && lyd.oi?.()); }
}
export default {
  musikk: 'tenk',
  spor(S, hj) { const l = S.spor.lek; hj.minne.nr = l.nr; hj.minne.f = l.f; return DEL[l.f](l, hj); },
  ramme(m, S, hj) {
    const M = hj.minne, l = S.spor.lek, topp = hj.q('.lektopp'), ned = hj.q('.lekned'); if (!topp) return;
    if (l.nr === m.nr && M.nr !== m.nr) { M.nr = m.nr; M.f = l.f; M.t = performance.now(); M.n = 0; const d = DEL[l.f](l, hj); topp.innerHTML = d.topp; ned.innerHTML = d.ned; lyder(l, hj); if (l.f === 'smell' && l.mal) { const n = m.nr; hj.om((l.retur ? 1.9 : .95) + .1, () => { const t = hj.q('.lektopp'); if (t && M.nr === n) t.innerHTML = DEL.smell(l, hj, null, true).topp; }); } }
    if (M.nr !== m.nr) return; const b = hj.q('.tid i'); if (b) b.style.transform = `scaleX(${Math.min(1, m.ig / m.av)})`;
    if (m.f === 'velg' || m.f === 'spor') { const s = Math.ceil(m.ig / 1000); if (s !== M.s) { M.s = s; if (s <= 3 && s > 0) hj.lyd.klokke(60, 0, .12, .16, 'square'); } }
    for (const h of m.h) if (h.t === 'svar') hj.lyd.klokke(74 + (M.n = (M.n || 0) + 1) % 8, 0, .25, .09);
  },
  fasit(S, hj) { const { lyd, om } = hj; for (let i = 0; i < 5; i++) om(.25 + i * .28, () => (lyd.kort || lyd.stas)(i)); om(1.8, () => (lyd.tada || lyd.gull)()); return slutt(S, hj); },
  tegn2d(c, W, H, m, S, hj, dt) {
    const l = S.spor.lek, F = S.fase === 'fasit' ? S.fasit : null, M = hj.minne, naa = performance.now() / 1000, f = F ? 'slutt' : l.f, u = F ? 9 : (performance.now() - (M.t || 0)) / 1000, g = c.createRadialGradient(W / 2, H * .4, 0, W / 2, H * .4, W * .7); g.addColorStop(0, '#2f3f92'); g.addColorStop(1, '#10163f'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = '#ffffff66'; for (let i = 0; i < 46; i++) { const x = (i * 197.3 % 1 + i * .137 + Math.sin(naa * .5 + i) * .01) % 1 * W, y = (i * .61803 + naa * (.03 + i % 5 * .012)) % 1 * H; c.beginPath(); c.arc(x, y, H * (.003 + i % 3 * .0015), 0, TAU); c.fill(); }
    const ansikt = (p, x, y, s, hopp = 0) => { const q = hj.spiller(p); if (q) try { c.drawImage(hj.ikon(q.fig), x - s / 2, y - s / 2 - Math.abs(Math.sin(naa * 6)) * hopp, s, s); } catch { /* bildet er ikke lastet ennå */ } }, stor = (t, x, y, s, farge = '#ffd24a') => skriv(c, t, x, y, s, W, farge, '#00000088');
    const venstre = W * .15, vegg = f === 'start' || f === 'velg' || f === 'slutt' || f === 'vend' || f === 'regn';
    if (vegg) { // veggen: fem skilt og 25 kort
      const hh = H * .115, ch = (H - hh) / 5.45, cb = Math.min(ch * 2.05, W * .125), gx = cb * .07, B = 5 * cb + 4 * gx, x0 = f === 'slutt' ? (W - B) / 2 : W * .32 + (W * .66 - B) / 2, y0 = hh + H * .035, brett = c.createLinearGradient(0, 0, 0, H); brett.addColorStop(0, '#a8703f'); brett.addColorStop(1, '#6e4326'); c.fillStyle = brett; c.beginPath(); c.roundRect(x0 - gx * 2.4, H * .004, B + gx * 4.8, H * .99, H * .03); c.fill(); c.strokeStyle = '#ffd766'; c.lineWidth = H * .008; c.stroke();
      const kat = F ? F.kat : l.kat, apne = F ? F.apne : l.apne; kat.forEach((id, i) => skilt(c, x0 + i * (cb + gx), H * .022, cb, hh, KAT.find(k => k.id === id)));
      for (let i = 0; i < 25; i++) { const x = x0 + i % 5 * (cb + gx), y = y0 + (i / 5 | 0) * ch, h = ch * .92, on = m?.on ? Object.values(m.on).filter(v => v === i).length : 0; if (f === 'vend' && i === l.valgt) continue; c.save(); c.translate(x + cb / 2, y + h / 2); if (on) c.rotate(Math.sin(naa * 14) * .03); const v = F ? Math.min(1, Math.max(0, (performance.now() - (M.slutt ??= performance.now())) / 1000 * 2.4 - i % 5 * .6)) : 1; if (F && apne[i] === '.') { c.scale(Math.abs(1 - 2 * v) || .02, 1); v > .5 ? baksiden(c, -cb / 2, -h / 2, cb, h, bakside[F.kort[i]]) : forside(c, -cb / 2, -h / 2, cb, h, i / 5 | 0, VERDI[i / 5 | 0]); } else if (apne[i] === '.') forside(c, -cb / 2, -h / 2, cb, h, i / 5 | 0, VERDI[i / 5 | 0]); else { c.globalAlpha = .6; baksiden(c, -cb / 2, -h / 2, cb, h, apne[i]); } c.restore(); if (on) stor('♥' + (on > 1 ? on : ''), x + cb * .92, y + h * .12, h * .36, '#ff7a96'); }
      if (f !== 'slutt' && f !== 'start' && f !== 'regn') ansikt(l.velger, venstre, H * .52, H * .62, H * .03);
    }
    if (f === 'vend') { const s = Math.min(1, u / .5), b = W * (.12 + .3 * s), h = b / 2, r = u * 9; c.save(); c.translate(W * .64, H * .5); c.rotate(Math.sin(r * 2) * .03 * s); c.scale(u < .9 ? Math.cos(u / .9 * TAU) || .02 : 1, 1); c.shadowColor = '#000a'; c.shadowBlur = H * .06; forside(c, -b / 2, -h / 2, b, h, l.valgt / 5 | 0, l.grunn); c.restore(); }
    if (f === 'vis' || f === 'kast') { const s = u < .35 && f === 'vis' ? Math.abs(1 - u / .35 * 2) : 1, b = Math.min(W * .44, H * 1.5), h = b / 2, x = W * .62; ansikt(l.velger, venstre * 1.2, H * .5, H * .66, H * .03); if (f === 'vis') { c.save(); c.translate(x, H * .5); c.scale(s || .02, 1); u < .17 ? forside(c, -b / 2, -h / 2, b, h, l.valgt / 5 | 0, l.grunn) : baksiden(c, -b / 2, -h / 2, b, h, bakside[l.type]); c.restore(); } else { const n = l.maal.length, r = n > 6 ? 2 : 1, k = Math.ceil(n / r); merke(c, bakside[l.type], venstre * 2.05, H * .4 + Math.sin(naa * 9) * H * .02, H * .13); l.maal.forEach((p, i) => { const bx = W * .36 + (i % k + .5) * W * .62 / k, by = r > 1 ? H * (.27 + (i / k | 0) * .48) : H * .48, z = Math.min(W * .56 / k, H * (r > 1 ? .34 : .5)); ansikt(p, bx, by, z, l.type === 'bombe' ? H * .012 : 0); skriv(c, hj.spiller(p)?.navn || '', bx, by + z * .62, H * .05, W * .58 / k); }); } }
    if (f === 'smell') { const n = l.retur ? 2 : l.mal ? 1 : 0, a = [venstre * 1.3, H * .5], b = [W * .74, H * .5], ut = n * .95; ansikt(l.velger, ...a, H * .6); if (l.mal) { ansikt(l.mal, ...b, H * .6); skriv(c, hj.spiller(l.mal)?.navn || '', b[0], H * .9, H * .08, W * .4); } const off = l.offer === l.velger ? a : b; if (u < ut) { const v = u % .95 / .95, [p, q] = u < .95 ? [a, b] : [b, a]; merke(c, 'b', p[0] + (q[0] - p[0]) * v, H * .42 - Math.sin(v * Math.PI) * H * .28, H * .13); } else { const v = Math.min(1, (u - ut) / .7); for (let i = 0; i < 14; i++) { c.fillStyle = ['#ffd24a', '#ff7a1a', '#6a6f8a', '#fff'][i % 4]; c.globalAlpha = 1 - v; c.beginPath(); c.arc(off[0] + Math.cos(i * 2.4) * v * H * .5, off[1] + Math.sin(i * 2.4) * v * H * .38, H * .12 * (1 - v * .5), 0, TAU); c.fill(); } c.globalAlpha = 1; if (l.sum) stor('−' + hj.tall(l.sum), off[0], H * .2, H * .17, '#ff8a9a'); } }
    if (f === 'ran') { const a = W * .26, b = W * .74; ansikt(l.velger, a, H * .5, H * .6, H * .03); ansikt(l.offer, b, H * .5, H * .6); if (l.sum) { for (let i = 0; i < 16; i++) { const v = (u - .4 - i * .11) / .9; if (v > 0 && v < 1) { c.fillStyle = '#ffc63a'; c.strokeStyle = '#b8720a'; c.lineWidth = H * .008; c.beginPath(); c.arc(b + (a - b) * v, H * .45 - Math.sin(v * Math.PI) * H * .3, H * .04, 0, TAU); c.fill(); c.stroke(); } } stor('+' + hj.tall(l.sum), a, H * .12, H * .15); stor('−' + hj.tall(l.sum), b, H * .12, H * .15, '#ff8a9a'); } }
    if (f === 'regn') for (let i = 0; i < 26; i++) { const y = (u * (.5 + i % 4 * .12) - (i * .618 % 1) * .6); if (y > -.1 && y < 1.1) merke(c, 'g', (i * .381 % 1) * W, y * H, H * .055); }
    if (f === 'spor' || f === 'svar') { const b = Math.min(W * .3, H * 1.05), h = b / 2, x = W * .6, k = emne(l), p = hj.spiller(l.velger), ok = f === 'svar' && l.stemmer[l.rett].includes(l.velger), d = l.d?.[l.velger] || 0; ansikt(l.velger, W * .1, H * .5, Math.min(H * .84, W * .16), f === 'svar' && ok ? H * .06 : 0); if (p) { skriv(c, p.navn, W * .32, H * .5 - Math.min(H * .17, W * .024), Math.min(H * .27, W * .038), W * .27); skriv(c, `spiller om ${hj.tall(l.verdi)}`, W * .32, H * .5 + Math.min(H * .19, W * .026), Math.min(H * .2, W * .028), W * .27, '#ffe2a0'); }
      c.save(); c.translate(x, H * .5); c.rotate(Math.sin(naa * 1.4) * .02); f === 'svar' ? baksiden(c, -b / 2, -h / 2, b, h, ok ? 'r' : 'f') : skilt(c, -b / 2, -h / 2, b, h, k); c.restore(); if (f === 'svar' && d) stor((d > 0 ? '+' : '−') + hj.tall(Math.abs(d)), W * .86, H * .5, Math.min(H * .38, W * .06), d > 0 ? '#7ff0a8' : '#ff8a9a'); else if (f === 'spor') stor(hj.tall(l.verdi), W * .86, H * .5, Math.min(H * .36, W * .055)); }
  },
};
