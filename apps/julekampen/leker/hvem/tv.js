// Teksten, lyden og 2D-utgaven på TV-en. Spørsmålet står øverst hele tida, og én kort linje nederst forteller hva som skjer akkurat nå.
import { IKON } from './ikoner.js';
import { tegn } from './flat.js';
const STOR = 14, og = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' og ' + l.at(-1), STIGE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

export default {
  musikk: 'rolig',
  spor: (S, hj) => ({ topp: `<h2 class="spm ${S.spor.lek.s.length > 40 ? 'lang' : ''}"><i>Hvem av oss</i><b>${hj.esc(S.spor.lek.s)}</b></h2>`, ned: '<div id="hned"></div>' }),
  klar() { document.querySelector('#klokke')?.remove(); }, // klokka i hjørnet teller med avsløringen, så vi viser vår egen tid
  ramme(m, S, hj) {
    const { lyd, minne } = hj, ned = hj.q('#hned'); if (!ned) return; const n = S.spillere.length, navn = p => hj.esc(hj.spiller(p)?.navn || 'Noen'), fig = p => { const s = hj.spiller(p); return s ? hj.figur(s.fig) : ''; };
    const si = (html, k = '') => { const x = k + html; if (minne.si === x) return; minne.si = x; ned.className = k; ned.innerHTML = html ? `<div class="pille ${k}">${html}${k.includes('tid') ? '<i class="bar"></i>' : ''}</div>` : ''; };
    const tell = (minne.tell ||= {}); // hvor mange hver har fått så langt, så tonen stiger for hver ny
    for (const h of m.h) {
      if (h.t === 'del' && h.f === 'avsl') { lyd.stopp(); lyd.virvel(2.1); } if (h.t === 'del' && h.f === 'hevn') { lyd.virvel(.8); lyd.lur(); }
      if (h.t === 'pekt') { lyd.klokke(67 + STIGE[(minne.np = (minne.np ?? -1) + 1) % 8], 0, .7, .2); lyd.dunk?.(); } if (h.t === 'sikker') { lyd.sjetong ? lyd.sjetong() : lyd.klokke(91, 0, .3, .2); lyd.klokke(79, .1, .5, .16); }
      if (h.t === 'reak' && !(minne.lat > m.t)) { minne.lat = m.t + 500; if (h.r === 'ler') lyd.latter ? lyd.latter() : lyd.glid(76, 84, { l: .16, v: .1 }); else if (h.r === 'nei') lyd.oi ? lyd.oi() : lyd.glid(70, 60, { l: .25, v: .12 }); else lyd.klokke(84, 0, .4, .16); }
      if (h.t === 'be' && !(minne.be > m.t)) { minne.be = m.t + 400; lyd.glid(74, 67, { l: .3, v: .1 }); }
      if (h.t === 'hevn') { if (h.v === 'klem') { lyd.hjerte?.(); lyd.glitter?.(); for (const [i, t] of [60, 64, 67, 72, 76].entries()) lyd.klokke(t, i * .09, 1.2, .18); hj.om(.7, () => lyd.jubel ? lyd.jubel() : lyd.gull()); } else { lyd.tyv ? lyd.tyv() : lyd.kast(); hj.om(.4, () => { lyd.mynter ? lyd.mynter() : lyd.stas(3); }); hj.om(1.1, () => lyd.buu ? lyd.buu() : lyd.glid(64, 48, { l: .6, v: .14 })); } }
    }
    if (m.f === 'pek') {
      const k = m.klar.length, igjen = S.spillere.filter(p => !m.klar.includes(p.pid)), sent = igjen.length && igjen.length <= 2 && n > 3 && m.ig < 11000;
      si(`${IKON.vott}<span>${k === n ? 'Alle har pekt!' : sent ? `Venter på ${og(igjen.map(p => hj.esc(p.navn)))}` : `<b>${k}</b> av ${n} har pekt`}</span>${m.sikre ? `<em>${IKON.mynt}${m.sikre} skråsikker${m.sikre > 1 ? 'e' : ''}</em>` : ''}`, 'tid');
      const s = Math.ceil(m.ig / 1000); if (s <= 5 && s > 0 && s !== minne.s && k < n) { minne.s = s; lyd.klokke(s === 1 ? 84 : 76, 0, .15, .16); }
    }
    if (m.f !== 'pek') hj.q('.spm')?.classList.add('smal'); // spørsmålet blir en smal linje, så figurene får plassen
    const b = hj.q('#hned .bar'); if (b) b.style.transform = `scaleX(${Math.max(0, m.ig / m.tot)})`;
    if (m.f === 'avsl') {
      const v = m.pek || [], sett = minne.vist || 0; if (v.length - sett > 2) { for (const r of v) tell[r[1]] = (tell[r[1]] || 0) + 1; minne.vist = v.length; }
      else for (let i = sett; i < v.length; i++) { const c = tell[v[i][1]] = (tell[v[i][1]] || 0) + 1; lyd.sus ? lyd.sus() : lyd.stoy({ l: .3, f: 700, til: 3200, v: .14, q: 1.4 }); hj.om(.5, () => { lyd.klokke(55 + STIGE[Math.min(10, c)], 0, 1.1, .3); lyd.klokke(67 + STIGE[Math.min(10, c)], .03, .8, .14); if (v[i][2]) lyd.sjetong?.(); if (c >= 3) lyd.dunk?.(); }); minne.vist = i + 1; }
      if (m.tall) { const topp = Math.max(0, ...m.tall.map(x => x[1])); if (topp > (minne.topp || 0)) { minne.topp = topp; lyd.klokke(55 + STIGE[Math.min(10, topp % 11)], 0, .6, .28); lyd.dunk?.(); } }
      if (m.d === 'mork') si('<span>Nå avsløres det …</span>');
      if (m.d === 'strek') { const r = v.at(-1); si(r ? `${fig(r[0])}<span>${r[0] === r[1] ? `<b>${navn(r[0])}</b> peker på seg selv!` : `<b>${navn(r[0])}</b> ${r[2] ? 'er skråsikker på' : 'peker på'} <b>${navn(r[1])}</b>`}</span>${r[0] === r[1] ? '' : fig(r[1])}` : m.tall?.some(x => x[1]) ? (() => { const x = Math.max(...m.tall.map(y => y[1])), l = m.tall.filter(y => y[1] === x).map(y => y[0]); return l.length > 2 ? `<span>${l.length} står likt med <b>${x}</b></span>` : `${fig(l[0])}<span><b>${og(l.map(navn))}</b> leder med <b>${x}</b></span>`; })() : m.tall ? '<span>Pekerne telles opp …</span>' : '<span>Nå avsløres det …</span>', r?.[2] ? 'gull' : ''); }
      if (m.d === 'pust') { if (!minne.pust) { minne.pust = 1; lyd.virvel(1.7); } const l = Object.entries(m.tall ? Object.fromEntries(m.tall) : tell), h = Math.max(0, ...l.map(x => x[1])), t = l.filter(x => x[1] === h).length; si(`<span>${m.kand ? 'Helt uenige! Krona velger selv …' : t > 1 ? `Det står likt mellom ${t}!` : 'Og krona går til …'}</span>`); if (m.kand && !minne.kand) { minne.kand = 1; lyd.virvel(4.6); } }
      if (m.d === 'krone' && !minne.krone) { minne.krone = 1; if (m.topp.length) { hj.om(.3, () => { lyd.smell(); lyd.gull(); lyd.bjelle?.(); }); hj.om(1.1, () => { lyd.dunk?.(); lyd.tada ? lyd.tada() : lyd.seier(); lyd.applaus?.(3); lyd.jubel?.(); }); } else lyd.lur(); }
      if (m.d === 'krone') { if (m.topp.length) si(`<i>${hj.esc(m.pris)}</i><b>${og(m.topp.map(navn))}!</b>`, 'plakett' + (hj.tre ? '' : ' lav')); else si(`${IKON.krone}<span>Ingen pekte? Da beholder Nissen krona!</span>`); }
    }
    if (m.f === 'hevn') {
      minne.krone = 1; const tatt = Object.entries(m.valg), venter = m.topp.filter(p => !m.valg[p] && m.hos[p]?.length), siste = tatt.at(-1);
      if (venter.length && !tatt.length) si(`${venter.length === 1 ? fig(venter[0]) : IKON.krone}<span><b>${og(venter.map(navn))}</b> får siste ord</span><em class="ran">${IKON.mynt}Ta 200 fra én</em><em class="klem">${IKON.hjerte}Klem alle</em>`, 'tid');
      else if (siste) si(siste[1] === 'klem' ? `${IKON.hjerte}<span><b>${og((tatt.every(x => x[1] === 'klem') ? tatt : [siste]).map(x => navn(x[0])))}</b> gir ${n > STOR || tatt.length < 2 ? 'alle en klem! 50 til hver' : 'alle en klem!'}</span>` : `${fig(siste[0])}<span><b>${navn(siste[0])}</b> tar 200 fra <b>${navn(siste[1])}</b>!</span>${fig(siste[1])}`, siste[1] === 'klem' ? 'klemt' : 'rant');
    }
  },
  fasit(S, hj) {
    const F = S.fasit, l = F.topp.map(p => hj.spiller(p)).filter(Boolean), n = Object.keys(F.pek).length, f = l.length ? F.tell[F.topp[0]] : 0;
    if (!hj.minne.fest && l.length) { hj.minne.fest = 1; hj.lyd.fasit(); }
    const hvordan = F.uenig ? 'Helt uenige, så krona valgte selv' : `${f} av ${n} pekte ${l.length > 1 ? 'på hver av dem' : 'dit'}`;
    return { topp: `<h2 class="spm smal"><i>Hvem av oss</i><b>${hj.esc(S.spor?.lek?.s || '')}</b></h2>`, ned: `<div id="hned">${l.length ? `<div class="pille plakett ferdig${hj.tre ? '' : ' lav'}"><i>${hj.esc(F.pris)}</i><b>${og(l.map(p => hj.esc(p.navn)))}!</b><span>${l.map(p => `${l.length > 1 ? hj.figur(p.fig) : ''}<em>${p.pluss > 0 ? '+' : ''}${hj.tall(p.pluss || 0)}</em>`).join('')}${l.length < 3 ? hvordan : ''}</span></div>` : `<div class="pille">${IKON.krone}<span>Ingen pekte på noen. Nissen beholder krona!</span></div>`}</div>` };
  },
  tegn2d: tegn,
};
