// Gjør en låt om til et lite arrangement: en ferdig liste med toner og slag. Ren funksjon, så lyd og bilde alltid er enige.
// arr(sang, stil) → { hend: [{ t, i, n, l, v, m? }], faser: [t…], slutt }   i: instrument, m: 1 når tonen er melodien
import { les } from './noter.js';
export const STILER = { vanlig: 'Hvilken låt er dette?', tre: 'Bare tre toner om gangen!', dase: 'En sliten spilledåse. Hva spiller den?', rock: 'Hvilken låt er blitt rock?', marsj: 'Hvilken låt er blitt marsj?', vals: 'Hvilken låt er blitt vals?' };
export const TID = 28, FASIT = 1.25; // sekunder ut i fasiten før refrenget braker løs
const lager = new Map();
const median = l => [...l].sort((a, b) => a - b)[l.length >> 1];
// Om til annen taktart: i vals blir første slag i hvert par dobbelt så langt
function form(p, s, stil) {
  if (stil !== 'vals' || s.M === '3/4') return p;
  const o = p.takter[0] % 2, par = s.M === '4/4' || s.M === '2/4', f = par ? b => { const x = b - o, k = Math.floor(x / 2 + 1e-6), r = x - k * 2; return k * 3 + (r <= 1 ? r * 2 : 1 + r) + (o ? 1 : 0); } : b => b * 2;
  const o2 = o ? f(0) : 0, g = b => f(b) - o2, takter = [];
  p.takter.forEach((b, i) => { const til = p.takter[i + 1] ?? p.slutt; for (let x = b; x < til - .01; x += par ? 2 : 1.5) takter.push(g(x)); });
  return { ...p, noter: p.noter.map(n => ({ ...n, b: g(n.b), d: g(n.b + n.d) - g(n.b) })), akk: p.akk.map(a => ({ ...a, b: g(a.b) })), takter, takt: 3, ref: g(p.ref), slutt: g(p.slutt) };
}
export function arr(s, stil) {
  const nokkel = s.t + stil; if (lager.has(nokkel)) return lager.get(nokkel);
  const fest = stil.startsWith('fest'), st = fest ? stil.slice(5) || 'vanlig' : stil, raa = les(s), p = form(raa, s, st), M = p !== raa ? '3/4' : s.M, hend = [], faser = [];
  const H = (t, i, n, l, v, m) => { if (t >= 0) hend.push({ t: +t.toFixed(4), i, n, l: +l.toFixed(3), v, ...(m ? { m: 1 } : {}) }); };
  const tr = Math.max(-7, Math.min(7, 70 - Math.round(median(p.noter.map(n => n.n))))) , opp = p.takter[0];
  const spb = p !== raa ? 60 / (M === '3/4' ? 190 : s.q) : st === 'rock' ? 60 / Math.min(184, s.q * 1.14) : st === 'marsj' ? 60 / Math.max(112, Math.min(132, s.q)) * (s.q > 140 ? .82 : 1) : st === 'vals' ? 60 / (s.q * 1.12) : 60 / s.q;
  const akk = b => { let a = null; for (const x of p.akk) if (x.b <= b + .01) a = x; return a; };
  const cent = [...p.takter, p.slutt];
  // Melodien fra fra til til. T: slag → sekunder
  const mel = (fra, til, T, inst, v = .8, okt = 0, kort = .96, m = 1) => { for (const n of p.noter) if (n.b >= fra - .01 && n.b < til - .01) H(T(n.b), inst, n.n + tr + okt, Math.max(.09, (T(Math.min(til, n.b + n.d)) - T(n.b)) * kort), v, m); };
  // Andrestemme: nærmeste akkordtone minst tre halvtoner under melodien
  const under = (fra, til, T, inst, v, okt = 0) => { for (const n of p.noter) if (n.b >= fra - .01 && n.b < til - .01 && n.d >= .24) { const a = akk(n.b); if (!a) continue; let x = n.n - 3; while (!a.toner.includes(((x % 12) + 12) % 12)) x--; H(T(n.b), inst, x + tr + okt, (T(n.b + n.d) - T(n.b)) * .94, v); } };
  const legg = a => a.toner.slice(0, 4).map(x => { let n = 55 + ((x + tr - 55) % 12 + 12) % 12; return n; });
  const bass = (x, lav = 36) => lav + ((x + tr - lav) % 12 + 12) % 12;
  // Kompet: styrke 0 (bare bass og akkorder), 1 (med bjeller), 2 (hele bandet)
  const komp = (fra, til, T, kraft) => {
    for (let i = 0; i < p.takter.length; i++) {
      const a = cent[i], n = cent[i + 1]; if (a < fra - .01 || a >= til - .01) continue;
      const len = Math.min(n, til) - a, ved = (x, f) => { if (x < len - .01) { const c = akk(a + x); if (c) f(T(a + x), c, x); } }, sek = x => T(a + x) - T(a);
      const to = M === '6/8' || M === '3/8', enh = to ? .5 : 1, sl = Math.round(len / enh), rock = st === 'rock' && !fest || st === 'rock' && fest, marsj = st === 'marsj';
      // Flaten: strykere (eller orgel i salmer) på hver ny akkord
      const skift = [0, ...p.akk.filter(c => c.b > a + .01 && c.b < a + len - .01).map(c => c.b - a)];
      if (kraft > 0 && !rock) skift.forEach((x, j) => ved(x, (t, c) => legg(c).slice(0, 3).forEach(q => H(t, s.g === 'salme' && !marsj ? 'orgel' : 'stryk', q, sek((skift[j + 1] ?? len)) - sek(x), kraft > 1 ? .42 : .3))));
      for (let j = 0; j < sl; j++) {
        const x = j * enh, tung = to ? j % 3 === 0 : M === '3/4' ? j === 0 : j % 2 === 0;
        if (rock) {
          for (const h of to ? [0] : [0, .5]) ved(x + h, (t, c) => { H(t, 'bass', bass(c.bass), sek(enh * .45), .8); const r = 43 + ((c.rot + tr - 43) % 12 + 12) % 12; H(t, 'gitar', r, sek(h || !tung ? enh * .4 : enh * .5), tung && !h ? .62 : .42); H(t, 'hihat', 0, .05, h ? .3 : .5); });
          ved(x, t => { const bak = to ? j % 6 === 3 || sl === 3 && i % 2 === 1 && j === 0 : M === '3/4' ? j > 0 : !tung; H(t, bak && (!to || j % 3 === 0) ? 'skarp' : 'tromme', 0, .2, bak ? .8 : to && j % 3 ? 0 : .95); });
        } else {
          if (tung) ved(x, (t, c) => H(t, 'bass', bass(j && !to && M === '4/4' && akk(a + x) === akk(a) ? c.toner[2] : c.bass), sek(enh * (to ? 1.6 : 1)) * .85, .8));
          else ved(x, (t, c) => legg(c).slice(0, 3).forEach(q => H(t, marsj ? 'messing' : 'piano', q + (marsj ? 0 : 5 - 5), sek(enh * .5), marsj ? .26 : kraft ? .4 : .3)));
          if (kraft > 0 && !marsj) for (const h of to || sek(1) < .36 ? [0] : [0, .5]) ved(x + h, t => H(t, 'bjeller', 0, .1, h || !tung ? .34 : .6));
          if (kraft > 1) { ved(x, t => H(t, tung ? 'tromme' : 'skarp', 0, .2, tung ? .8 : marsj ? .55 : .26)); if (marsj && !to) { ved(x + .5, t => H(t, 'skarp', 0, .1, .26)); if (!tung) ved(x + .75, t => H(t, 'skarp', 0, .1, .22)); } }
        }
      }
    }
  };
  const lin = (b0, t0, x = 1) => b => t0 + (b - b0) * spb * x;
  // Finn takta der stykket er omtrent sek langt, helst på en hel frase
  const kutt = (fra, sek, x = 1) => { let best = p.slutt, d = 1e9; cent.forEach((b, i) => { const e = i === cent.length - 1 ? p.slutt : b - opp, len = (e - fra) * spb * x; if (len < 2.4) return; const k = Math.abs(len - sek) + (i % 4 ? (i % 2 ? 2.2 : 1) : 0); if (k < d) { d = k; best = e; } }); return best; };
  const spillRef = (t0, stopp, ut) => { let t = t0, fra = p.ref, n = 0; while (t < stopp - 1 && n++ < 9) { const til = Math.min(p.slutt, kuttVed(fra, stopp - t)); if (til <= fra) break; ut(fra, til, lin(fra, t), n); t += (til - fra) * spb; fra = til >= p.slutt - .01 ? 0 : til; if (fra === 0 && opp && t < stopp) t += (cent[0] ? Math.max(0, p.takt - (p.slutt - p.takter.at(-1)) - opp) : 0) * spb; } return t; };
  const kuttVed = (fra, sek) => { let e = fra; for (const b of [...p.takter.map(x => x - opp), p.slutt]) if (b > fra + .01 && (b - fra) * spb <= sek + .05) e = b; return e; };
  const n = p.noter, solo = st === 'rock' ? 'orgel' : st === 'marsj' ? 'messing' : st === 'vals' ? 'fiolin' : ['piano', 'klokke', 'fiolin'][s.t.length % 3];
  const fullt = (fra, til, T, runde) => { // hele bandet
    if (st === 'rock') { mel(fra, til, T, 'messing', .85); mel(fra, til, T, 'orgel', .5); under(fra, til, T, 'messing', .4); } else if (st === 'marsj') { mel(fra, til, T, 'messing', .9, 0, .82); under(fra, til, T, 'messing', .5); mel(fra, til, T, 'klokke', .3, 12); }
    else { mel(fra, til, T, runde % 2 ? 'messing' : 'fiolin', .85); mel(fra, til, T, 'klokke', .42, 12); mel(fra, til, T, 'fiolin', .4); under(fra, til, T, 'messing', .4); }
    komp(fra, til, T, 2); H(T(fra) + .001, 'cymbal', 0, 1.6, .5);
  };
  const slutt = (t, kraft = 1) => { const a = p.akk.at(-1); H(t, 'cymbal', 0, 2.4, .8); H(t, 'tromme', 0, .3, 1); H(t, 'bass', bass(a.rot), 1.2, .9); legg(a).slice(0, 3).forEach(q => { H(t, 'messing', q + 12, 1, .5 * kraft); H(t, 'stryk', q, 1.5, .6); H(t, 'klokke', q + 24, 1.5, .4); }); };
  let ende = TID;
  if (fest) {
    const t = spillRef(FASIT, FASIT + 11.2, (a, b, T, r) => fullt(a, b, T, r)); slutt(t); ende = t + 2.4; faser.push(FASIT);
  } else if (st === 'dase') { // spilledåsen er nesten gått tom, så trekkes den opp
    const fart = t => .3 + .7 * Math.min(1, Math.max(0, (t - 5) / 9)) ** 1.5; // andel av full fart
    const tabell = [0]; for (let i = 1; i <= 2000; i++) tabell.push(tabell[i - 1] + fart(i / 80) / 80 / spb);
    const T0 = b => { if (b <= 0) return b * spb / .3; let lo = 0, hi = 2000; while (hi - lo > 1) { const m = lo + hi >> 1; tabell[m] > b ? hi = m : lo = m; } return (lo + (b - tabell[lo]) / Math.max(1e-6, tabell[hi] - tabell[lo])) / 80; };
    const T = b => .5 + T0(b); let til = p.slutt; for (const b of [...p.takter.map(x => x - opp), p.slutt]) if (T(b) <= 17.6 && b > 0) til = b;
    mel(0, til, T, 'dase', .8, 12, 1.2); let r = 0; for (const c of p.akk) if (c.b < til - .01 && T(c.b) > 5) legg(c).slice(0, 3).forEach((q, j) => H(T(c.b) + j * .06, 'dase', q + 12, .8, .22));
    let t = T(til); while (t < 12 && r++ < 4) { const q = Math.min(p.slutt, kutt(0, 17 - t)); mel(0, q, lin(0, t), 'dase', .8, 12, 1.2); komp(0, q, lin(0, t), 0); t += q * spb; }
    faser.push(.5, 5.5, 14, t); ende = spillRef(t, TID - .3, fullt);
  } else if (st === 'tre') { // tre toner, pause, tre toner, på nye instrumenter
    const I = ['dase', 'klokke', 'piano', 'fiolin', 'orgel', 'messing']; let t = .5, j = 0, g = 0; faser.push(.5);
    while (t < 13.4 && j < n.length) { const a = n[j], T = lin(a.b, t), e = n[j + 3]?.b ?? p.slutt; mel(a.b, e, T, I[g % 6], .85, g % 6 < 2 ? 12 : 0, 1); t = T(e) + (g < 2 ? 1.35 : .8); if (g === 2) faser.push(t); j += 3; g++; }
    faser.push(t); ende = spillRef(t + .2, TID - .3, fullt);
  } else {
    const rask = p !== raa || st !== 'vanlig';
    const bit = (antall, t, inst, x) => { const til = n[antall]?.b ?? p.slutt; mel(0, til, lin(0, t, x), inst, .85, 12, 1.1); return lin(0, t, x)(til); };
    let t = bit(3, .5, 'dase', 1.1); t = Math.max(rask ? 2.6 : 3.4, t + .9); faser.push(.5, t);
    t = bit(rask ? 6 : 7, t, 'klokke', 1) + .9; t = Math.max(rask ? 5.6 : 7.4, t); faser.push(t);
    const til = kutt(0, Math.max(5, (rask ? 13.5 : 16.5) - t)), T = lin(0, t); mel(0, til, T, solo, .85, solo === 'klokke' ? 12 : 0); komp(0, til, T, st === 'rock' || st === 'marsj' ? 1 : 0);
    if (st === 'vanlig') for (let i = 0; i < p.takter.length; i++) if (p.takter[i] < til - .01 && T(p.takter[i]) > t + 4) H(T(p.takter[i]), 'bjeller', 0, .1, .4);
    t = T(til); faser.push(t); ende = spillRef(t, TID - .3, fullt);
  }
  if (!fest && ende < TID - .5) slutt(ende, .7);
  hend.sort((a, b) => a.t - b.t); const ut = { hend: hend.filter(h => h.v > 0 && (fest || h.t < TID)), faser, slutt: ende, takt: spb };
  lager.set(nokkel, ut); return ut;
}
