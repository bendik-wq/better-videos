// Huset og takten i avsløringen. Delt av server, 3D og 2D, så alle er enige om hvilken kiste som åpnes når.
export const SNU = [.36, .54], KISTE = .66; // andel av akten: første skilt snus, andre skilt snus, lokket går opp
// P par gir et hus med kol x rad rom, nummerert ovenfra og bortover. akter: hvilke rom som avsløres samtidig, alltid naboer.
export function oppsett(P) {
  const kol = P <= 3 ? Math.max(1, P) : P === 4 ? 2 : P <= 6 ? 3 : P <= 12 ? 4 : 5, rad = Math.max(1, Math.ceil(P / kol)), akter = []; let doble = P - 4;
  for (let r = 0; r < rad; r++) {
    const l = Array.from({ length: kol }, (_, c) => r * kol + c).filter(n => n < P); if (P > 8) { akter.push(l); continue; } // mange par: en hel etasje om gangen
    for (let i = 0; i < l.length; i++) { const to = doble > 0 && i + 1 < l.length; akter.push(to ? [l[i], l[++i]] : [l[i]]); if (to) doble--; }
  }
  return { kol, rad, akter };
}
// Rommet til den som fikk mest, eller -1 når flere rom deler seieren. Dit går kameraet til slutt.
export function vinnerRom(spillere, par) {
  const topp = Math.max(0, ...spillere.map(p => p.pluss || 0)); if (!topp) return -1;
  const rom = new Set(spillere.filter(p => (p.pluss || 0) === topp).map(p => par.findIndex(x => x.includes(p.pid)))); return rom.size === 1 ? [...rom][0] : -1;
}
