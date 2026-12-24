// Lykkehjulet: feltene, gevinstene og selve fysikken. Serveren, TV-en, 2D-utgaven og mobilen bruker den samme fila.
// Fysikken har bare +, -, * og sammenligninger, så serveren og TV-en regner seg fram til nøyaktig det samme, ned til siste desimal.
export const SYM = [
  { id: 'stjerne', navn: 'Stjerne', paa: 'stjerna', farge: '#e8455a', mork: '#8f0f26', ganger: 2 },
  { id: 'bjelle', navn: 'Bjelle', paa: 'bjella', farge: '#2f7fe6', mork: '#103a86', ganger: 4 },
  { id: 'gran', navn: 'Gran', paa: 'grana', farge: '#22a467', mork: '#0b5434', ganger: 8 },
  { id: 'krone', navn: 'Krone', paa: 'krona', farge: '#9a55d6', mork: '#4a1f7d', ganger: 20 },
  { id: 'tyv', navn: 'Tyv', paa: 'tyven', farge: '#2a2338', mork: '#120d1c', ganger: 0 },
];
export const TYV = 4, MAKS = 6000, BYTTE = 3000, ANTALL = 5;
// 24 felt: 12 stjerner, 6 bjeller, 3 graner, 1 krone og 2 tyver. Krona voktes av en tyv på hver side, så det blir spennende hver gang den nærmer seg tunga.
export const FELT = [...'STSKSTSBSGSBSBSGSBSBSGSB'].map(b => 'SBGKT'.indexOf(b));
export const N = FELT.length;

// Hva en spiller får eller taper hvis hjulet stopper på symbol i. s = sjetonger per felt, v = verdien av én sjetong, d = doblet, gull = gullspinn.
export const innsats = (s, v, d) => (s[0] + s[1] + s[2] + s[3]) * v * (d ? 2 : 1);
export const netto = (s, v, d, gull, i) => Math.min(MAKS, (s[i] || 0) * v * (d ? 2 : 1) * SYM[i].ganger * (gull ? 2 : 1) - innsats(s, v, d));

// Ingen kan vinne mer enn MAKS på ett spinn. Derfor er det bare plass til så mange sjetonger på et felt at hver eneste av dem gir full gevinst.
export const plass = (i, v, gull) => Math.max(1, Math.min(ANTALL, Math.floor(MAKS / (v * (SYM[i].ganger * (gull ? 2 : 1) - 1)) + .04)));
// Doble får man bare lov til når det faktisk gir mer å vinne, altså når gevinsten ikke allerede er (nesten) så høy som den kan bli.
const beste = (s, v, d, gull) => Math.max(...[0, 1, 2, 3].map(i => s[i] ? netto(s, v, d, gull, i) : -1e9));
export const kanDoble = (s, v, gull) => s.some(Boolean) && beste(s, v, 1, gull) >= Math.max(1, beste(s, v, 0, gull)) * 1.3;

// --- Fysikken. Målet er ett felt = 1. Hver gang vinkelen passerer et helt tall, smetter tunga over en pigg, og neste felt er under den ---
// Tunga ligger an mot piggen den siste biten før (TUNGE) og presses stadig hardere. Greier ikke hjulet å komme over, dytter tunga det tilbake.
export const TUNGE = .42, DT = 1 / 120, SLIPP = .3; // SLIPP: hvor langt til høyre for midten piggen er når tunga smetter over (bare for bildet)
const STIV = 2, LUFT = .42, DRAG = .008, TREG = .06, BREMS = .4, SPRETT = .9;
export function lagSpinn(fra, v0) {
  const h = { f: fra, v: v0, c: Math.floor(fra), t: 0, klikk: 0, ferdig: false, topp: 0, ro: 0, boy: 0, ved: null };
  h.til = t => {
    while (h.t + DT <= t && !h.ferdig) {
      const d = h.f - (h.c + 1 - TUNGE), v = h.v, av = v < 0 ? -v : v; let F = 0;
      if (d > 0) F = -(v > 0 ? STIV : STIV * SPRETT) * d; else if (h.f < h.c - .24) F = (h.c - .24 - h.f) * STIV;
      h.t += DT; h.boy = d > 0 ? d / TUNGE : 0;
      if (av < .045 && (F < 0 ? -F : F) < BREMS) { h.v = 0; h.ro += DT; if (h.ro > .3) h.ferdig = true; continue; }
      h.ro = 0; const s = v > 0 ? 1 : v < 0 ? -1 : 0; let n = v + (F - s * (v < 0 ? BREMS * .55 : TREG) - LUFT * v - DRAG * v * av) * DT; if (s && n * s < 0 && (F < 0 ? -F : F) < BREMS * .5) n = 0;
      h.v = n; h.f += n * DT; if (h.f > h.topp) h.topp = h.f;
      if (h.f >= h.c + 1) { h.c++; h.klikk++; h.siste = n; h.ved?.(h.t, h.c, n); }
    }
    return h;
  };
  return h;
}
// Hele spinnet på én gang: hvilket felt det stopper på, når tunga klikket, og når det er avgjort (hjulet snur mot piggen, eller stopper før den).
export function spinn(fra, v0) {
  const klikk = [], h = lagSpinn(fra, v0); let vendt = 0; h.ved = t => klikk.push(Math.round(t * 1000));
  while (!h.ferdig && h.t < 30) { const f = h.v; h.til(h.t + DT * 1.5); if (f > 0 && h.v <= 0) vendt = h.t; }
  // Hvor nære var det? 1 = piggen vippet så vidt over, eller så vidt ikke.
  const over = Math.max(0, 1 - h.siste / 1.1), ikke = h.topp > h.c + 1 - TUNGE ? 1 - (h.c + 1 - h.topp) / TUNGE : 0; return { c: h.c, f: h.f, vendt, ro: h.t, klikk, nerve: Math.max(over, ikke) };
}
// Serveren har alt trukket feltet. Her finner vi en fart som lander der, i nærheten av kraften i draget (0 til 1). Av opptil tre treff velges det nifseste.
export function finnFart(fra, maal, kraft, rnd) {
  const midt = 36 + 32 * kraft, treff = []; for (let i = 0; i < 160 && treff.length < 3; i++) { const v0 = midt + (rnd() * 2 - 1) * 14, r = spinn(fra, v0); if (((r.c % N) + N) % N === maal) treff.push({ v0, ...r }); }
  for (let v0 = 24; !treff.length && v0 < 90; v0 += .06) { const r = spinn(fra, v0); if (((r.c % N) + N) % N === maal) treff.push({ v0, ...r }); }
  return treff.sort((a, b) => b.nerve - a.nerve)[0];
}
// Hjulet går sakte rundt av seg selv mens folk satser. t i sekunder siden omgangen startet.
export const TOMGANG = .34, tomgang = (base, t) => base + TOMGANG * t;
