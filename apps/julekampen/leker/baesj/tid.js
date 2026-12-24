// Avsløringen, i sekunder etter at svarene er låst. Lyden på TV-en, 3D-scenen og 2D-utgaven går etter samme klokke.
export const SPENN = 6.6;             // da smeller den siste doen i lufta
export const INNE = 1.05;             // alle dyrene har kommet seg inn og døra er igjen
export const APNE = [2.0, 3.3, 4.6];  // dørene går opp, fra den minste til den nest største
export const TELL = .8;               // så lenge skiltet teller opp
export const LAND = .62;              // den store haugen lander så lenge etter smellet
// Når dyret spiser opp haugen, i sekunder etter smellet: snuser, fire bitt, slikker seg rundt munnen, raper, og så går kameraet ut igjen.
export const SPIS = { snus: 2.0, bitt: [3.3, 4.65, 6.0, 7.35], slikk: 8.4, rap: 9.6, slutt: 10.9 };
export const REST = [1, .72, .46, .2, 0]; // så mye er igjen av haugen etter hvert bitt
export const PRUTT = [5200, 9600, 13800]; // ms ut i spørsmålet: noen klarer ikke å holde seg
// Hvor stor haugen er på skjermen: den største fyller doen, og den minste er alltid synlig. Rekkefølgen og forskjellene er ekte, men presset sammen.
export function storrelser(kg, maks) {
  const topp = Math.max(...kg), lav = Math.min(...kg.filter(x => x > 0), topp), p = Math.min(1 / 3, Math.log(maks / .62) / Math.log(Math.max(1.8, topp / lav)));
  return kg.map(x => x > 0 ? maks * (x / topp) ** p : 0);
}
// Tallet på skiltet teller opp til det som står i banken: «100 kilo», «1,5 kilo», «130 gram»
export function telling(vis, u) {
  if (u >= 1) return vis; const t = vis.match(/\d[\d\s\u00a0]*(,\d+)?/); if (!t) return u > .5 ? vis : '…'; const s = t[0].trim(), n = +s.replace(/[\s\u00a0]/g, '').replace(',', '.'), d = (s.split(',')[1] || '').length, v = (n * Math.max(0, u) ** 2).toFixed(d);
  return vis.replace(s, v.replace('.', ','));
}
