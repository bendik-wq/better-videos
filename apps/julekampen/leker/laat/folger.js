// Holder rede på hvor i låta vi er, for bildet: hvilke instrumenter slår akkurat nå, og hvilke melodi­toner som kommer.
export const tittelLinjer = (t, maks = 17) => { if (t.length <= maks) return [t]; const o = t.split(' '); let b = [t], d = 99; for (let i = 1; i < o.length; i++) { const p = [o.slice(0, i).join(' '), o.slice(i).join(' ')], x = Math.max(...p.map(y => y.length)); if (x < d) { d = x; b = p; } } return b; };
export class Folger {
  constructor(a) { this.a = a; this.i = 0; this.T = 0; this.mel = []; let sist = -1; for (const h of a.hend) if (h.m) { if (h.t - sist < .02) { const f = this.mel.at(-1); f.l = Math.max(f.l, h.l); continue; } sist = h.t; this.mel.push({ t: h.t, n: h.n, l: h.l, i: h.i }); } const n = this.mel.map(x => x.n % 12 + 12 * Math.floor(x.n / 12)); this.lav = Math.min(...n); this.hoy = Math.max(...n); }
  // Flytter fram til T og gir slagene som er passert siden sist
  til(T) { const ut = []; if (T < this.T - .3 || T > this.T + 1.5) { this.i = this.a.hend.findIndex(h => h.t >= T); if (this.i < 0) this.i = this.a.hend.length; } this.T = T; while (this.i < this.a.hend.length && this.a.hend[this.i].t <= T) ut.push(this.a.hend[this.i++]); return ut; }
}
// Orkesteret, fra venstre til høyre: hvilken figur, hvilke lyder den lager, og hva instrumentet heter.
export const BAND = [
  { id: 'bjeller', fig: 3, i: ['bjeller', 'hihat', 'cymbal'], navn: 'Bjeller' }, { id: 'fiolin', fig: 1, i: ['fiolin', 'stryk'], navn: 'Fiolin' }, { id: 'piano', fig: 0, i: ['piano', 'orgel'], navn: 'Piano' },
  { id: 'tromme', fig: 2, i: ['tromme', 'skarp'], navn: 'Trommer' }, { id: 'klokke', fig: 5, i: ['klokke'], navn: 'Klokkespill' }, { id: 'trompet', fig: 4, i: ['messing'], navn: 'Trompet' }, { id: 'bass', fig: 6, i: ['bass'], navn: 'Kontrabass' },
];
export const FARGER = ['#ff4f63', '#ff8a3c', '#ffc928', '#8fd94a', '#2fcf83', '#35c4d8', '#4aa3ff', '#8b7bff', '#d06bff'];
export const tonefarge = (n, F) => FARGER[Math.min(8, Math.floor((n - F.lav) / Math.max(1, F.hoy - F.lav + 1) * 9))];
export const stilFest = st => 'fest-' + (['rock', 'marsj', 'vals'].includes(st) ? st : 'vanlig');
