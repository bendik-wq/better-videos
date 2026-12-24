// Teksten og lyden på TV-en. Selve bildet lages av scene.js (3D) eller flate.js (2D).
import { overskrift, bunnlinje, dommen } from './tekst.js';
import { lyder, avsloring } from './lyder.js';
import { bank } from './tegninger.js';
import { flate } from './flate.js';

const PORTRETT = `<span class="bankbilde">${bank()}</span>`;
export default {
  musikk: 'tenk',
  spor: () => ({ topp: '<h2 id="btopp">Tolv gaver. Tolv verdier.</h2>', ned: '<div class="pille" id="bned" style="visibility:hidden"><span></span><i class="bar"></i></div>' }),
  ramme(m, S, hj) {
    const { lyd, minne: M } = hj, u = m.u / 1000, h2 = hj.q('#btopp'), ned = hj.q('#bned'); if (!h2) return;
    const [html, klasse = ''] = overskrift(m, hj, u), n = klasse + html; if (M.topp !== n) { M.topp = n; h2.innerHTML = klasse === 'snakk' ? PORTRETT + html : html; h2.className = klasse; void h2.offsetWidth; h2.classList.add('nytt'); if (m.f === 'velg' && m.pek) { lyd.klokke(84, 0, .3, .16); lyd.klokke(91, .09, .6, .16); } }
    const b = bunnlinje(m, hj, u); ned.style.visibility = b ? '' : 'hidden'; if (b) { if (M.ned !== b.html) { M.ned = b.html; ned.firstChild.innerHTML = b.html; } ned.lastChild.style.transform = `scaleX(${b.andel ?? 0})`; ned.classList.toggle('hast', !!(b.andel != null && b.hast)); const s = Math.ceil((m.D - m.u) / 1000); if (b.andel != null && b.hast && s !== M.s) { M.s = s; lyd.tikk(); if (m.f === 'tilbud') lyd.hjerte?.(); } }
    const del = [m.f, m.b, m.f === 'rest' ? '' : m.a.length].join(); if (M.del !== del) { M.del = del; lyder(m, hj, u); lyd.spenning?.({ rull: .8, ring: .35, tilbud: .5 + m.b * .15, sluttrull: 1, slutt: .1, rest: .1 }[m.f] ?? .2 + m.b * .12); }
    if (m.f === 'rest' && M.rest !== m.a.length) { M.rest = m.a.length; if (m.a.length) { lyd.kast(); lyd.klokke(60 + m.a.length * 2, .03, .3, .12); } }
    if (m.f === 'slutt' && m.s) { if (!M.stor) { M.stor = 1; if (u < 1) avsloring(m.s[0], hj); } if (!M.tipp && u > 1 && m.v?.length) { M.tipp = 1; if (u < 2) { lyd.tada?.(); lyd.mynter?.(); } } if (!M.liten && u > 1.55) { M.liten = 1; if (u < 2.4 && m.y?.length) avsloring(m.s[1], hj, true); } }
    for (const h of m.h || []) { if (h.t === 'klar') lyd.klokke(70 + (M.klar = (M.klar || 0) + 1) % 9, 0, .35, .13); if (h.t === 'rist' && !(M.rist > m.t)) { M.rist = m.t + 180; lyd.terning?.(); } if (h.t === 'tipp') { lyd.pling?.(); } if (h.t === 'rop' && !(M.rop > m.t)) { M.rop = m.t + 260; lyd.glid(64 + h.r * 2, 72 + h.r * 2, { l: .14, v: .09 }); } }
  },
  tegn2d: flate,
  fasit(S, hj) { const F = S.fasit; return { topp: `<h2 class="${F.stor < 0 ? 'au' : F.stor > 300 ? 'gull' : ''}">${F.stor < 0 ? 'Den store var full av kull!' : `Det lå ${hj.tall(F.stor)} i den store!`}</h2>`, ned: `<div class="pille">${dommen(F, hj)}</div>` }; },
};
