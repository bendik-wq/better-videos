// Selve løpet: ren regning som serveren bruker både til å finne oddsen (mange prøveløp) og til å kjøre det ekte.
// Hvert dyr har en plan: hvor mange meter foran eller bak marsjfarten i feltet det ligger hvert tredje sekund, trukket når leken starter ut fra
// dyrets lynne, dagsformen og flaks. Oppå den kommer det som skjer underveis: mosestopp, snubling, byks, gulrøtter, snøballer og heiarop.
import { KLUMPFOT, SVERRE, MOSE, BJELLE } from './dyr.js';
export const LENGDE = 135, KROPP = 2.5, TID = 21, N = 6; // meter til mål, lengden på et reinsdyr, sekunder løpet er lagt opp til, antall dyr
const KN = 3, ANT = 9, DT = .1; // sekunder mellom punktene i planen, antall punkter, oppløsningen i fartstabellen
export const klem = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), glatt = x => { x = klem(x); return x * x * (3 - 2 * x); };

// Farten i feltet: et kraftig tråkk ut fra start, jevn marsj, og innspurt. VEI er tilbakelagte meter hvert tiendedels sekund.
const VEI = [0]; for (let i = 1; i < 400; i++) { const t = (i - .5) * DT; VEI.push(VEI[i - 1] + (1 - Math.exp(-t / .42)) * (1 + .2 * glatt((t - 15.4) / 2.2)) * DT); }
{ const k = LENGDE / VEI[TID / DT]; VEI.forEach((x, i) => { VEI[i] = x * k; }); }
export function felt(t) { const i = klem(t / DT, 0, VEI.length - 2), a = Math.floor(i); return VEI[a] + (VEI[a + 1] - VEI[a]) * (i - a); }
const MARSJ = (VEI[150] - VEI[40]) / 11, SPURT = (VEI[210] - VEI[180]) / 3; // m/s midt i løpet og i innspurten
function naar(x) { // når feltet er kommet x meter. Farten er jevn mesteparten av tiden, så det meste er rett fram
  if (x > VEI[180]) return 18 + (x - VEI[180]) / SPURT; if (x > VEI[40] && x < VEI[150]) return 4 + (x - VEI[40]) / MARSJ;
  let a = 0, b = VEI.length - 2; while (b - a > 1) { const m = (a + b) >> 1; VEI[m] <= x ? a = m : b = m; } return (a + (x - VEI[a]) / (VEI[a + 1] - VEI[a])) * DT;
}

// Kurven gjennom punktene i planen (Catmull-Rom), så farten aldri hopper.
export function kurve(P, t) {
  const u = klem(t / KN, 0, ANT - 1.001), i = Math.floor(u), f = u - i, a = P[i ? i - 1 : 0], b = P[i], c = P[i + 1], d = P[i + 2 < ANT ? i + 2 : ANT - 1];
  return b + f * .5 * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
}

// Lynnet. m: hvor dyret helst ligger i forhold til feltet ved 0, 3, 6 … 24 sekunder. sving: hvor mye det varierer. flaks: hvor mye flaks avgjør til slutt.
const LYNNE = [
  { m: [0, 3.2, 5.2, 5.6, 4.6, 3.2, 1.8, 0, -1.8], sving: 1.2, flaks: 2.4 },
  { m: [0, -2.4, -4.4, -5.6, -5.4, -4.4, -2.4, .9, 3.4], sving: 1.2, flaks: 2.5 },
  { m: [0, -.6, -.4, -.2, 0, .2, .2, 0, 0], sving: .9, flaks: 2 },
  { m: [0, 1.8, 3.6, 4, 4.4, 4.6, 4.6, 4.6, 4.6], sving: .8, flaks: 1.7 },
  { m: [0, -1.4, .8, -1.8, 1.6, -1.2, .4, 0, .4], sving: 1.8, flaks: 2.5 },
  { m: [0, -.8, .2, -.6, .2, -.8, -.6, -.4, -.4], sving: 2.2, flaks: 2.8 },
];
export const TUER = [33, 64, 95], BREMS = 1.7; // omtrent her står mosetuene i banen til Mosefnys, og hvor langt før han begynner å bremse
// Det som skjer underveis. b: brems, h: hold, o: opp i fart igjen (sekunder). k: hvor mye av farten som ryker (under 0 er et byks). igjen: andelen dyret tar tilbake, over s sekunder.
export const SKJER = { mose: { b: .45, h: 1.15, o: .6, k: 1, igjen: .62, s: 8 }, snubl: { b: .16, h: .5, o: .55, k: .82, igjen: .55, s: 6 }, byks: { b: .12, h: .42, o: .16, k: -.62, igjen: 1, s: 6 } };
export const varer = q => SKJER[q].b + SKJER[q].h + SKJER[q].o;
// Hvor mange meter hendelsen har kostet (under 0) eller gitt, s sekunder etter at den begynte. v er farten dyret hadde.
export function bidrag(q, s, v) {
  const e = SKJER[q]; if (s <= 0) return 0; const { b, h, o } = e, a = Math.min(s, b), c = klem(s - b, 0, h), d = klem(s - b - h, 0, o);
  return -v * e.k * (a * a / (2 * b) + c + d - d * d / (2 * o) - e.igjen * (b / 2 + h + o / 2) * glatt((s - b - h - o) / e.s));
}

const normal = rnd => (rnd() + rnd() + rnd() + rnd() - 2) * 1.732, flaks = u => Math.log(klem(u, .012, .988) / (1 - klem(u, .012, .988))) * .5513; // omtrent normalfordelt med spredning 1. flaks gjør et tall fra 0 til 1 om til det samme
// Trekker hele løpet. form: dagsformen i meter for hvert dyr. e: [hva, når (sekunder)] eller ['mose', hvilken tue]. u: tallet som avgjør flaksen til slutt.
export function trekkPlan(rnd, form, u = rnd) {
  return LYNNE.map((l, d) => {
    const slutt = form[d] + flaks(u()) * l.flaks, P = l.m.map((m, i) => i && i < 7 ? m + normal(rnd) * l.sving * (i < 2 ? .5 : 1) + (i > 3 ? slutt * (i - 3) * .2 : 0) : i ? m + slutt : 0), e = [];
    if (d === MOSE) for (let k = 0; k < 3; k++) if (rnd() < .42) e.push(['mose', k]);
    if (rnd() < (d === KLUMPFOT ? .5 : d === SVERRE ? .02 : .08)) e.push(['snubl', 5 + rnd() * 10.5]);
    if (d === BJELLE) for (let k = 0; k < 3; k++) if (rnd() < .62) e.push(['byks', 3.6 + k * 5.7 + rnd() * 2.8]);
    return { P, e };
  });
}
// Når kommer dyret i mål i et løp uten gulrøtter, snøballer og heiarop? Regnes ut direkte, uten å gå gjennom løpet steg for steg.
export function maltid({ P, e }, tuer = TUER) {
  let h = null; const sum = t => { let s = 0; if (h) for (const [q, t0, v] of h) s += bidrag(q, t - t0, v); return s; }, legg = (q, t) => (h ||= []).push([q, t, felt(t + .5) - felt(t - .5) + kurve(P, t + .5) - kurve(P, t - .5)]);
  for (const [q, n] of e) if (q !== 'mose') legg(q, n);
  for (const [q, n] of e) if (q === 'mose') { const x = tuer[n] - BREMS; let t = naar(x); for (let i = 0; i < 2; i++) t = naar(x - kurve(P, t) - sum(t)); legg(q, t); }
  let t = TID - (P[7] + (h ? sum(TID) : 0)) / SPURT; for (let i = 0; i < 3; i++) t = naar(LENGDE - kurve(P, t) - sum(t)); return t;
}

// --- Oddsen ---
// Hvert dyr løper alene mange ganger, og vi teller når det kommer i mål. Dyrene påvirker ikke hverandre, så alle prøvene kan settes sammen med alle,
// og da gir noen hundre løp et svært nøyaktig svar. Så prøves ulike utdelinger av dagsformen, til oddsen (rundet til halve) gir omtrent like mye igjen for hvert dyr.
const FORM = [2, 1, .4, -.2, -.9, -1.8], PROVER = 240, BIN = .012, BINS = 540, T0 = 17.7, DRAG = .97 / SPURT / BIN; // sekunder per rute, antall ruter, første rute, ruter per meter form
const lagTabell = () => ({ n: 0, H: Array.from({ length: N }, () => new Float64Array(BINS)) }), jevn = Array(N).fill(0), prover = lagTabell(); // prøveløpene avhenger ikke av dagsformen, så de spares og blir flere for hver gang leken spilles
// Flaksen spres jevnt over prøvene i stedet for å trekkes fritt. Da er et par hundre prøver like nøyaktige som mange tusen.
export function provelop(rnd, antall, tab = lagTabell()) { for (let n = 0; n < antall; n++, tab.n++) trekkPlan(rnd, jevn, () => (n + rnd()) / antall).forEach((p, d) => { tab.H[d][klem(Math.floor((maltid(p) - T0) / BIN), 0, BINS - 1)]++; }); return tab; }
// Gir [sjanse for å vinne, sjanse for andreplass] for hvert dyr med denne dagsformen. G: sjansen for at dyret ikke er i mål ennå.
export function sjanser(form, { n, H } = prover) {
  const G = Array(N).fill(1), h = Array(N).fill(0), D = form.map(x => Math.round(x * DRAG)), p = form.map(() => [0, 0]);
  for (let b = -200; b < BINS + 200; b++) {
    let noe = 0; for (let d = 0; d < N; d++) { noe += h[d] = (H[d][b + D[d]] || 0) / n; G[d] -= h[d] / 2; } if (!noe) continue;
    for (let d = 0; d < N; d++) if (h[d]) { let alle = 1, en = 0; for (let j = 0; j < N; j++) if (j !== d) { en = en * G[j] + alle * (1 - G[j]); alle *= G[j]; } p[d][0] += h[d] * alle; p[d][1] += h[d] * en; }
    for (let d = 0; d < N; d++) G[d] -= h[d] / 2;
  }
  return p;
}
// Prøveløpene trenger flere hundre tusen tilfeldige tall, og de skal bare telles, så de lages av en rask generator med et trukket frø. Selve løpet trekkes av rommets egen.
export const rask = fro => () => { fro = fro + 0x6D2B79F5 | 0; let x = Math.imul(fro ^ fro >>> 15, 1 | fro); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; };
export function finnOdds(rnd, stokk) {
  let best = null; const r = rask(Math.floor(rnd() * 2 ** 31)); if (prover.n < 4000) provelop(r, PROVER, prover);
  for (let f = 0; f < 60; f++) {
    const form = stokk(FORM).map(x => Math.round((x + (r() - .5) * .7) * 100) / 100), p = sjanser(form), odds = p.map(([a, b]) => klem(Math.round((1 - b) / a * 2) / 2, 1.5, 12)), feil = Math.max(...p.map(([a, b], d) => Math.abs(a * odds[d] + b - 1)));
    if (!best || feil < best.feil) best = { form, odds, p, feil }; if (feil < .035) break;
  }
  return best;
}
