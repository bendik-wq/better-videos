// Felles tall for hinderløpet: banen, hindrene og tidene. Brukes av serveren, TV-en, mobilen og robotene.
export const START = -14, MAL = 150, KLAR = 3400, VARER = 620, SVEIP = 230, FALL = 850, FART = 5.1;
// Type → [navn, 1 = hopp over / 2 = dukk under]
export const HINDER = [['snømuren', 1], ['gavestabelen', 1], ['vedstabelen', 1], ['snøballen', 1], ['pepperkakemuren', 1], ['girlanderen', 2], ['istappene', 2], ['sokkesnora', 2]];
export const vei = type => HINDER[type][1];
// Samme frø gir alltid samme bane: [[x, type], …]
export function lagBane(fro) {
  let s = fro % 2147483646 + 1; const r = () => (s = s * 16807 % 2147483647) / 2147483647, ut = [], lave = [0, 1, 2, 3, 4], hoye = [5, 6, 7]; let x = START + 14, sist = 0, paaRad = 0, dobbel = 0;
  const velg = v => { const l = v === 1 ? lave : hoye, i = Math.floor(r() * Math.ceil(l.length / 2)), t = l.splice(i, 1)[0]; l.push(t); return t; }; // det som nettopp er brukt, havner bakerst
  while (x < MAL - 9) {
    const n = ut.length, u = (x - START) / (MAL - START); let v = n === 0 ? 1 : n === 1 ? 2 : r() < (sist === 1 ? .42 : .62) ? 1 : 2; if (v === sist && paaRad >= 2) v = 3 - v;
    paaRad = v === sist ? paaRad + 1 : 1; sist = v; ut.push([Math.round(x * 10) / 10, velg(v)]);
    if (u > .6 && !dobbel && r() < .62) { x += 4.7; dobbel = 1; } else { x += (n < 2 ? 10 : 8.6 - 1.6 * u) + r() * 1.6; dobbel = 0; }
  }
  return ut;
}
