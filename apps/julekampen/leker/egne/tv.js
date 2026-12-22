import { kvissTv } from '../felles/tv.js';
// Avspilleren: lyden er dempet som gjennom en vegg i starten, og åpner seg. globalThis.jkNivaa() gir 16 søyler til scene.js og tegn2d.
let spiller = null;
const stans = p => { if (!p || p.dod) return; p.dod = true; clearInterval(p.ur); if (spiller === p) spiller = null; try { p.g.gain.cancelScheduledValues(0); p.g.gain.setTargetAtTime(0, p.b.c.currentTime, .15); } catch {} setTimeout(() => { p.a.pause(); p.a.removeAttribute('src'); URL.revokeObjectURL(p.url); p.g.disconnect(); }, 700); };
function spill(id, u, S, hj, fest) {
  const nr = [S.runde, S.q].join(), klar = spiller?.nr === nr; if (klar) return fest && apneHelt(spiller);
  stans(spiller); const f = globalThis.jkLaater?.fil(id), b = hj.lyd.buss(); if (!f || !b) return false;
  const a = new Audio(), url = URL.createObjectURL(f), k = b.c.createMediaElementSource(a), lp = b.c.createBiquadFilter(), g = b.c.createGain(), an = b.c.createAnalyser(); an.fftSize = 256; an.smoothingTimeConstant = .72; lp.type = 'lowpass'; lp.Q.value = .7; lp.frequency.value = 260; g.gain.value = 0;
  k.connect(lp).connect(g).connect(an); g.connect(b.ut); const p = spiller = { nr, a, url, lp, g, an, b, d: new Uint8Array(128), fest: false };
  a.onloadedmetadata = () => { a.currentTime = Math.max(0, Math.min(a.duration - 45, a.duration * (.12 + .4 * u))) || 0; a.play().catch(() => { p.feil = true; }); g.gain.setTargetAtTime(1.5, b.c.currentTime, .3); };
  a.onerror = () => { p.feil = true; }; a.src = url;
  // Følger showet: pause, neste spørsmål og slutt.
  let sist = performance.now(); p.ur = setInterval(() => {
    const naa = performance.now(), dt = Math.min(3, (naa - sist) / 1000); sist = naa; // klokketid: trege maskiner hopper over runder
    const N = hj.S; if (!N || [N.runde, N.q].join() !== nr || N.type !== 'egne' || !['spor', 'fasit'].includes(N.fase)) return stans(p);
    if (N.pause !== a.paused && a.readyState > 1 && !a.ended) N.pause ? a.pause() : a.play().catch(() => {});
    if (!p.fest && !N.pause) { p.t = (p.t || 0) + dt; lp.frequency.setTargetAtTime(260 * 60 ** Math.min(1, Math.max(0, p.t - 2) / 15), b.c.currentTime, .1); }
  }, 100);
  if (fest) apneHelt(p); return true;
}
const apneHelt = p => { if (p.fest) return true; p.fest = true; p.lp.frequency.cancelScheduledValues(0); p.lp.frequency.setTargetAtTime(18000, p.b.c.currentTime, .12); return true; };
globalThis.jkNivaa = () => { const p = spiller; if (!p) return null; p.an.getByteFrequencyData(p.d); return Array.from({ length: 16 }, (_, i) => { const a = Math.floor(1.32 ** i), b = Math.max(a + 1, Math.floor(1.32 ** (i + 1))); let s = 0; for (let j = a; j < b; j++) s += p.d[Math.min(127, j)]; return s / (b - a) / 255; }); };
const si = (S, hj, m) => { const h = hj.q('h2'); if (h && !hj.minne.sagt) { hj.minne.sagt = 1; h.textContent = m; } };
const mangler = hj => globalThis.jkLaater && hj.lyd.buss() ? 'Fant ikke låta på denne maskinen. Trykk Neste.' : 'Trykk på TV-siden for å slå på lyden';
export default kvissTv({
  musikk: false,
  ramme(m, S, hj) { if (!spill(m.id, m.u, S, hj) && spiller?.nr !== [S.runde, S.q].join()) { const h = hj.q('h2'); if (h) h.textContent = mangler(hj); hj.minne.venter = 1; } else if (hj.minne.venter) { hj.minne.venter = 0; const h = hj.q('h2'); if (h) h.textContent = 'Hva heter låta?'; } if (spiller?.feil) si(S, hj, 'Denne fila lot seg ikke spille. Trykk Neste.'); },
  fasit(S, hj) { spill(S.fasit.id, S.fasit.u, S, hj, true); return kvissTv({ tekst: () => S.spor.lek.valg[S.fasit.rett] }).fasit(S, hj); },
  tegn2d(c, W, H, m, S, hj, dt) {
    const n = globalThis.jkNivaa() || Array(16).fill(0), v = hj.minne.v ||= Array(16).fill(0), b = W / 18, F = ['#ff4f63', '#4aa3ff', '#2fcf83', '#a86bff'];
    v.forEach((_, i) => { const x = n[Math.round(Math.abs(i - 7.5) - .5) * 2] || 0; v[i] += (x - v[i]) * Math.min(1, dt * 14); const h = H * (.06 + .82 * v[i]); c.fillStyle = F[i % 4]; c.beginPath(); c.roundRect(b + i * b + b * .12, H - h, b * .76, h + 20, b * .3); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(b + i * b + b * .06, H - h - b * .1, b * .88, b * .3, b * .15); c.fill(); });
  },
});
