// Lydene på TV-en. Kalles én gang når en ny del begynner. u er sekunder ut i delen, så ingenting spilles for sent hvis TV-en lastes på nytt.
import { INTRO, lav } from './tall.js';

const rnd = Math.random;
// Den gamle telefonen: to klokker som slår mot hverandre
const ringe = (lyd, t) => { for (let i = 0; i < 10; i++) lyd.klokke(i % 2 ? 91 : 88, t + i * .042, .2, .13); lyd.stoy({ t, l: .42, f: 3200, v: .05, q: 3 }); };
// Banken snakker i telefonen: hese små grynt, ett for hver stavelse
export function mumle(lyd, tekst, t) { const n = Math.min(17, Math.max(5, Math.round(tekst.length / 3.6))), spor = /\?/.test(tekst), rop = /!/.test(tekst); for (let i = 0; i < n; i++) { if (tekst.charCodeAt(i * 3) % 5 === 0 && i % 4 === 3) continue; const a = 45 + (tekst.charCodeAt((i * 7) % tekst.length) % 7) + (rop ? 3 : 0) + (spor && i > n - 3 ? 5 : 0); lyd.glid(a, a - 2 + rnd() * 4, { t: t + i * .105, l: .085, v: .13, type: 'sawtooth' }); lyd.stoy({ t: t + i * .105, l: .06, f: 700 + rnd() * 900, v: .05, q: 4 }); } }
const trist = (lyd, t = 0, v = .16) => [[62, 0, .32], [61, .34, .32], [60, .68, .32], [59, 1.02, .9]].forEach(([n, s, l]) => lyd.glid(n, n - (l > .5 ? 3 : .4), { t: t + s, l, v, type: 'sawtooth' }));
const glad = (lyd, t = 0) => [72, 76, 79, 84].forEach((n, i) => lyd.klokke(n, t + i * .07, .7, .16));

export function lyder(m, hj, u) {
  const { lyd, om } = hj, om2 = (t, f) => { if (t >= u - .15) om(Math.max(0, t - u), f); }, m0 = u < .7;
  if (m.f === 'intro') {
    for (let i = 0; i < 12; i++) { const t = INTRO.tavle / 1000 + i * INTRO.hver / 1000 - u; if (t > 0) lyd.klokke(60 + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19][i], t, .5, .12); }
    const r0 = INTRO.rulett / 1000, r1 = INTRO.hopp / 1000; for (let n = 1; n <= 26; n++) { const t = r0 + (r1 - r0) * (1 - (1 - n / 26) ** (1 / 2.2)) - u; if (t > 0) lyd.klokke(n === 26 ? 84 : 76 + n % 2 * 3, t, n === 26 ? .6 : .07, .13, 'triangle'); }
    om2(r1, () => lyd.sus?.()); om2(INTRO.voks / 1000, () => { lyd.smell(); lyd.stas(3); });
  }
  if (m.f === 'velg' && m0 && m.p) { lyd.klokke(79, 0, .3, .12); lyd.klokke(86, .1, .5, .12); }
  if (m.f === 'rull' && m0) lyd.virvel(Math.max(.4, m.D / 1000 - u));
  if (m.f === 'apnet' && m0) {
    const v = m.a.at(-1)[1], hold = v === 3000 || v < 0 ? 1.35 : .72; lyd.kast();
    if (v < 0) { lyd.eksplosjon?.(); om(.35, () => { lyd.jubel?.(); lyd.stas(5); }); } else if (v === 3000) { lyd.smell(); lyd.oi?.(); om(.3, () => trist(lyd)); } else if (v >= 1200) { lyd.oi?.(); trist(lyd, .1, .1); } else if (lav(v)) { glad(lyd); om(.12, () => lyd.applaus?.(1)); } else { lyd.klokke(67, .05, .5, .16); lyd.klokke(63, .25, .8, .16); }
    om(hold + .3, () => lyd.sikring?.()); om(hold + 1.6, () => lyd.dunk?.());
  }
  if (m.f === 'ring') { if (u < .5) { ringe(lyd, .25 - Math.min(.25, u)); ringe(lyd, .87 - u); } if (u < 1.3) { lyd.stoy({ t: 1.32 - u, l: .05, f: 1800, v: .3, q: 3 }); mumle(lyd, m.r, 1.5 - u); } }
  if (m.f === 'tilbud' && m0) {
    om2(.38, () => { lyd.dunk?.(); lyd.smell(); }); for (let i = 0; i < 9; i++) lyd.klokke(72 + i * 2, .42 + i * .085, .12, .1, 'triangle');
    om2(1.2, () => { lyd.kasse?.(); lyd.stas(Math.min(7, Math.round(m.tb / 180))); if (m.rs) lyd.gull(); });
  }
  if (m.f === 'svar' && m0) { if (m.g.length) { lyd.kasse?.(); om(.75, () => lyd.mynter?.()); om(.2, () => lyd.applaus?.(1.6)); } else { lyd.jubel?.(); } if (m.y?.length) om(m.g.length ? 1.5 : .1, () => { lyd.sus?.(); lyd.sus2?.(); }); }
  if (m.f === 'sluttrull' && m0) { const D = m.D / 1000 - u; lyd.virvel(D); for (let t = 0; t < D - .3; t += .82 - t * .11) om(t, () => lyd.hjerte?.()); }
}
// Når den store gaven, og så den lille, blir åpnet
export function avsloring(v, hj, liten) {
  const { lyd, om } = hj; if (liten) { lyd.kast(); if (v < 0) lyd.kull(); else if (lav(v)) trist(lyd, .1, .1); else lyd.stas(6); return; }
  lyd.smell(); if (v < 0) { lyd.kull(); lyd.eksplosjon?.(); om(.6, () => lyd.latter?.()); } else if (v >= 1200) { lyd.jackpot(); om(.3, () => { lyd.jubel?.(); lyd.mynter?.(); }); om(1.1, () => lyd.mynter?.()); } else if (!lav(v)) { lyd.stas(5); om(.2, () => lyd.applaus?.(2)); } else { trist(lyd, .1, .18); om(.5, () => lyd.latter?.()); }
}
