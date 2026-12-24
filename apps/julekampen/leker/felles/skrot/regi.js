// Regissøren for byggelekene: finner ut hvem alle bør se på akkurat nå mens det bygges, og hva som er morsomt med det. Ren JavaScript.
// tv.js og scene.js pakkes hver for seg, så alt som må være likt i teksten og bildet, deles gjennom ett objekt på siden: delt(S).
import { DELER, pakkUt } from './deler.js';
export const FARGE = ['#ff5a6e', '#ffc928', '#5aa8ff', '#4fe39a', '#c58bff', '#ff9a4a', '#ff8ad8', '#5fe0e0', '#d8f06a', '#ffd9b0', '#9fb2ff', '#ffffff']; // én farge per figur (fig % 12), lik i sporene og på meterskalaen

export const delt = S => { const n = [S.type, S.runde, S.q].join('|'), G = globalThis; return G.skrotDelt?.n === n ? G.skrotDelt : (G.skrotDelt = { n, turer: {}, ferdige: new Map(), regi: new Regi() }); };
// Turene regnes ut noen få millisekunder om gangen: kall hvert bilde. kjor(farkost, frø, trykk eller null) → turen, meter(tur) → lengden.
// Gir { pid: { n: nøkkel, r: runde, b: turen (med b.meter), tu } }. Trykker noen på knappen, regnes den turen på nytt, og fortida er uendret.
export function regnTurer(d, m, kjor, meter, maksMs = 5) {
  if (!m?.fr) return d.turer; const t0 = performance.now(); let nye = 0;
  for (const p in m.c) { const tu = m.tu?.[p] ?? null, n = m.c[p] + '|' + m.fr[p] + '|' + tu; if (m.fr[p] == null || d.turer[p]?.n === n && d.turer[p].r === m.r) continue; let b = d.ferdige.get(n);
    if (!b) { if (nye && performance.now() - t0 > maksMs) continue; nye++; b = kjor(pakkUt(m.c[p]), m.fr[p], tu); b.meter = meter(b); if (d.ferdige.size > 160) d.ferdige.clear(); d.ferdige.set(n, b); }
    d.turer[p] = { n, r: m.r, b, tu }; }
  return d.turer;
}

const VITS = {
  badekar: ['har skrudd på et badekar', 'tar badet med seg'], sofa: ['tar med seg sofaen', 'vil sitte godt på vei ned'], do: ['har montert en do', 'stoler på dotrykket'], tv: ['vil ha noe å se på underveis'], juletre: ['har skrudd på et helt juletre'], trampoline: ['har en trampoline klar til landingen'],
  sekk: ['tør å ta med Kullnissens sekk'], pizza: ['satser på pizzaeske'], grot: ['lar grøten gjøre jobben'], strykebrett: ['har fått vinger av strykebrett'], madrass: ['tar med luftmadrassen'], badeand: ['har fått en and om bord'], stovsuger: ['skal støvsuge himmelen'], gulrot: ['har en kjempegulrot foran'],
  foner: ['håper hårføneren er nok'], vifte: ['har skrudd på en bordvifte'], laken: ['har heist et laken'], slukker: ['har funnet brannslukkeren'], fyrverkeri: ['har funnet nyttårsrakettene'], ballong: ['har tatt ballongene fra bursdagen'], akebrett: ['akter å ake hjem'], isopor: ['pakker med seg nisteboksen'], hjul: ['har skrudd hjulene av barnevogna'], fjaer: ['har plukket fra hverandre en madrass'], ski: ['har spent på én ski'],
};
const RAR = { badekar: 9, sofa: 9, do: 8, tv: 6, juletre: 7, sekk: 8, trampoline: 6, strykebrett: 6, grot: 6, badeand: 6, madrass: 5, pizza: 5, gulrot: 4, stovsuger: 5, slukker: 4, fyrverkeri: 5, ballong: 5, laken: 4, foner: 4, akebrett: 3, vifte: 3, hjul: 3, isopor: 3, fjaer: 3, ski: 3 };
const TO = { do: 'to doer', badekar: 'to badekar', sofa: 'to sofaer', badeand: 'to badeender', juletre: 'to juletrær', tv: 'to tv-er', grot: 'to grøtkjeler', strykebrett: 'to strykebrett', gulrot: 'to gulrøtter', trampoline: 'to trampoliner', stovsuger: 'to støvsugere', fyrverkeri: 'to bunter med raketter' };
const ORD = ['null', 'én', 'to', 'tre', 'fire', 'fem', 'seks', 'sju', 'åtte', 'ni', 'ti'];

// Regissøren i verkstedet. mat(m) gir { p, fra, id, tekst, slag, t0, til } så lenge noen er i søkelyset, ellers null. Teksten er ren, uten HTML.
export class Regi {
  constructor() { this.for = {}; this.nytt = 0; this.sagt = new Set(); this.naa = null; this.sist = -1; this.antall = {}; }
  vis(q, m, sek) { this.naa = { ...q, t0: m.t, til: m.t + sek * 1000 }; this.nytt = this.naa.til + 1600; this.antall[q.p] = (this.antall[q.p] || 0) + 1; return this.naa; }
  mat(m, navn) {
    if (m.t === this.sist) return this.naa; const forste = this.sist < 0; this.sist = m.t; if (this.naa && m.t >= this.naa.til) this.naa = null;
    if (m.f !== 'bygg') { this.naa = null; this.for = {}; return null; }
    for (const h of m.h || []) if (h.t === 'stjal' && navn(h.p) && navn(h.fra)) return this.lagre(m), this.vis({ p: h.p, fra: h.fra, id: h.id, slag: 'ran', tekst: [`${navn(h.p)} stjal`, DELER[h.id].n.toLowerCase(), `fra ${navn(h.fra)}!`] }, m, 3);
    const l = []; if (!forste) for (const p in m.c) {
      const f = this.for[p]; if (f === undefined || f === m.c[p] || !navn(p)) continue; const for_ = pakkUt(f), naa = pakkUt(m.c[p]); if (naa.length <= for_.length) continue; const ny = naa[naa.length - 1][0], lik = naa.filter(q => q[0] === ny).length, mot = naa.filter(q => DELER[q[0]].slag === 'motor').length, N = navn(p), vekt = naa.reduce((a, q) => a + DELER[q[0]].m, 0);
      const inn = (poeng, nokkel, tekst) => { if (!this.sagt.has(nokkel)) l.push({ poeng: poeng - 2.5 * (this.antall[p] || 0), nokkel, p, id: ny, slag: 'vits', tekst: [tekst] }); };
      if (lik === 2 && TO[ny]) inn(12, 'to' + ny, `${N} har ${TO[ny]}. Én var visst ikke nok.`); if (lik === 3) inn(13, 'tre' + ny, `${N} har tre av samme slag. Det er en plan. Kanskje.`);
      if (mot >= 5 && DELER[ny].slag === 'motor') inn(11, 'mot' + mot, `${N} har ${ORD[Math.min(10, mot)]} motorer og ingen bremser.`); if (naa.length >= 6 && !mot) inn(12, 'uten', `${N} har glemt motoren.`); if (naa.length === 10) inn(8, 'full', `${N} fikk ikke plass til mer.`); if (vekt > 75) inn(9, 'tung', `Farkosten til ${N} veier mer enn en kjøkkenbenk.`);
      (VITS[ny] || []).forEach((v, i) => inn((RAR[ny] || 2) - i * 1.5, ny + i, `${N} ${v}!`));
    }
    this.lagre(m); if (m.t < this.nytt || !l.length || m.om < 3500) return this.naa; l.sort((a, b) => b.poeng - a.poeng); if (l[0].poeng < 3 && m.t < this.nytt + 5000) return this.naa; this.sagt.add(l[0].nokkel); return this.vis(l[0], m, 2.6);
  }
  lagre(m) { this.for = { ...m.c }; }
}
