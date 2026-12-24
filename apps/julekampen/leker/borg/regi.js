// Holder styr på alle borgene på TV-en: bygger dem opp, skyter på dem og kjører repriser, likt i 2D og 3D.
// tv.js og scene.js pakkes hver for seg, så begge finner den samme regissøren gjennom delt(S).
import { Verden, DT, lesPlan, fraPlan, pakkUt } from './fysikk.js';

export class Avspiller { // spiller en borg i ekte tid, med mykt bilde mellom stegene
  constructor(klosser, vaken) { this.v = new Verden(klosser, vaken); this.acc = 0; this.lever = vaken; this.tempo = 1; this.n = 0; this.husk(); }
  husk() { for (const b of this.v.B) { b.px = b.x; b.py = b.y; b.pr = b.r; } }
  skyt(am, a, p) { this.v.skyt(am, a, p); this.husk(); this.lever = true; return this; }
  steg(dt) { // gir det som skjedde siden sist
    if (!this.lever) return []; this.acc += Math.min(.12, dt) * this.tempo; while (this.acc >= DT && this.lever) { this.husk(); this.lever = this.v.steg(); this.acc -= DT; } if (!this.lever) this.husk(); const h = this.v.hend.slice(this.n); this.n = this.v.hend.length; return h;
  }
  spol(n) { while (n-- > 0 && this.lever) this.lever = this.v.steg(); this.husk(); this.n = this.v.hend.length; return this; }
  sted(b) { const u = this.lever ? this.acc / DT : 1; return [b.px + (b.x - b.px) * u, b.py + (b.y - b.py) * u, b.pr + (b.r - b.pr) * u]; }
}
export const rader = n => n <= 4 ? 1 : n <= 10 ? 2 : n <= 18 ? 3 : n <= 28 ? 4 : 5;
export function plasser(n) { const r = rader(n), per = Math.ceil(n / r); return Array.from({ length: n }, (_, i) => { const rad = Math.floor(i / per), ant = Math.min(per, n - rad * per); return { rad, k: i % per - (ant - 1) / 2, per, r }; }); }

export class Regi {
  constructor() { this.c = []; this.t = -1; this.nk = ''; this.lyder = []; this.bilder = []; this.rep = null; this.nr = -1; }
  ny(i) { return this.c[i] ||= { av: null, plan: null, skutt: -1, falt: false, hopp: 0, nytt: 0, verdi: 1 }; }
  meld(h) { if (this.lyder.length < 40) this.lyder.push(h); if (this.bilder.length < 80) this.bilder.push(h); }
  ta(m) {
    if (!m || m.t === this.t) return; this.t = m.t; this.m = m; const nk = m.f + m.nr, skifte = nk !== this.nk; this.nk = nk; this.f = m.f; this.nr = m.nr;
    if (m.f === 'bygg') { m.b.forEach((s, i) => { const c = this.ny(i); if (c.plan === s) return; const l = lesPlan(s, false), flere = l.length > (c.ant || 0); c.ant = l.length; c.plan = s; c.av = new Avspiller(l.map(fraPlan), false); c.nytt = 1; if (flere && s) this.meld({ t: 'klikk', i }); }); return; }
    if (m.f === 'sett') { if (skifte || !this.c.length) m.b.forEach((s, i) => { const c = this.ny(i); c.plan = s; c.av = new Avspiller(lesPlan(s, false).map(fraPlan), true).spol(Math.floor(m.ft / 1000 / DT) - 6); }); return; }
    if (skifte && (m.f === 'sikt' || !this.c.length || this.c.some((c, i) => m.b[i] && !c.start))) { this.rep = null; m.b.forEach((s, i) => { const c = this.ny(i); c.start = s; c.skutt = -1; c.av = new Avspiller(pakkUt(s), false); c.falt = this.kongeNede(c); }); }
    m.sk.forEach((s, j) => { if (!s) return; const c = this.c[s[3]]; if (!c || c.skutt === m.nr) return; c.skutt = m.nr; c.fra = j; c.s = s; c.av = new Avspiller(pakkUt(c.start || m.b[s[3]]), false).skyt(m.nr, s[0], s[1]); const sent = m.ft - s[2]; if (sent > 700) c.av.spol(Math.floor(sent / 1000 / DT)); else this.meld({ t: 'skyt', i: s[3], j, am: m.nr }); });
    if (m.f === 'repr') { if (skifte) this.ko = m.best.map(b => b[0]); for (const [i, s] of m.ny) { const c = this.c[i]; if (!c || c.reparert === s || this.rep?.i === i || this.ko?.includes(i)) continue; c.reparert = s; c.av = new Avspiller(pakkUt(s), false); c.falt = this.kongeNede(c); this.meld({ t: 'rep', i }); } }
  }
  kongeNede(c) { const k = c.av.v.B.find(b => b.type === 'k'); return !!k && Math.cos(k.r) < .6; }
  steg(dt) { // kalles hvert bilde, av den som tegner
    if (this.f === 'repr' && this.ko?.length && !this.rep) { const i = this.ko.shift(), c = this.c[i]; if (c?.s) { const l = new Avspiller(pakkUt(c.start), false).skyt(this.nr, c.s[0], c.s[1]); let n = 0; while (l.lever && l.v.treff < 0 && n < 400) { l.spol(1); n++; } c.av = new Avspiller(pakkUt(c.start), false).skyt(this.nr, c.s[0], c.s[1]).spol(Math.max(0, n - 17)); c.falt = false; this.rep = { i, j: c.fra, u: 0, treff: 17 }; this.meld({ t: 'reprise', i, j: c.fra }); } }
    if (this.rep) { this.rep.u += dt; const c = this.c[this.rep.i]; c.av.tempo = this.rep.u < 1.3 ? .4 : .85; if (this.rep.u > 2.45) { c.av.tempo = 1; this.rep = null; } }
    this.c.forEach((c, i) => { if (!c.av) return; for (const h of c.av.steg(dt)) this.meld({ t: h[1], i, k: h[2], b: c.av.v.B[h[2]]?.type, x: h[3], y: h[4], v: h[5] || 0, sakte: this.rep?.i === i, am: this.nr }); const kg = c.av.v.B.find(b => b.type === 'k'); if (kg && !c.falt && this.f !== 'bygg') { const start = c.kongeY ?? kg.y; if (Math.abs(Math.sin(kg.r / 2)) > .42 || kg.y < start - 1) { c.falt = true; this.meld({ t: 'konge', i, x: kg.x, y: kg.y, sakte: this.rep?.i === i }); } } if (kg && !c.av.lever) c.kongeY = kg.y; });
  }
}
export const delt = S => { const n = [S.type, S.runde, S.q].join('|'), g = globalThis; return g.borgDelt?.n === n ? g.borgDelt : (g.borgDelt = { n, regi: new Regi() }); };
