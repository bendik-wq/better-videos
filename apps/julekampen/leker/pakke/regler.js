// Alt serveren, TV-en og mobilen må være enige om: hvordan pakkene ser ut, hva som ligger i dem, hva man hører når man rister, og hvordan summen regnes.
export const FORMER = ['eske', 'boks', 'lang', 'pose', 'stor'];
export const FARGER = [ // papir og bånd. Seks farger som er lette å skille og lette å rope over stua
  { n: 'røde', papir: '#c21a2c', baand: '#ffc93c' }, { n: 'blå', papir: '#1c55c8', baand: '#eaf1ff' }, { n: 'grønne', papir: '#12814a', baand: '#e3263c' },
  { n: 'lilla', papir: '#7431b4', baand: '#ffc93c' }, { n: 'oransje', papir: '#ee6d12', baand: '#eaf1ff' }, { n: 'hvite', papir: '#e6ecf8', baand: '#d3202f' }];
export const pakkenavn = (f, c) => { const n = FARGER[c].n; return [`den ${n} esken`, `den ${n} kakeboksen`, `den lange ${n}`, `den ${n} posen`, `den store ${n}`][f]; };

// Innholdet. v er verdien i poeng. De to som tikker, er ikke verdt noe selv, men ganger summen til den som sitter med dem.
export const TING = {
  gull: { navn: 'Gullbarren', v: 1500, hint: 'tung' }, sjekk: { navn: 'Julesjekk', v: 1000, hint: 'lett' }, mynt: { navn: 'Sekk med mynter', v: 800, hint: 'klirrer' }, solv: { navn: 'Sølvtøy', v: 600, hint: 'klirrer' },
  genser: { navn: 'Strikkegenser', v: 400, hint: 'myk' }, gris: { navn: 'Marsipangris', v: 200, hint: 'lett' }, sokk: { navn: 'Sokker', v: 100, hint: 'myk' }, kull: { navn: 'Kull', v: -400, hint: 'tung' },
  dobbel: { navn: 'Gullklokka', x: 2, hint: 'tikker' }, troll: { navn: 'Troll i eske', x: .5, hint: 'tikker' } };
export const TROST = 150, REKKE = ['kull', 'sokk', 'gris', 'genser', 'solv', 'mynt', 'sjekk', 'troll', 'dobbel', 'gull']; // rekkefølgen de åpnes i

// Hvert hint er sant, men passer på to ting. Rystelsen i mobilen er laget så den kjennes som det den beskriver.
export const HINT = {
  tung: { ord: 'Tung!', gjett: 'Gull … eller kull?', rist: [130, 170, 130, 170, 220] }, klirrer: { ord: 'Klirrer!', gjett: 'Mynter eller sølvtøy?', rist: [12, 28, 12, 28, 12, 28, 12, 60, 12, 28, 12, 28, 12] },
  myk: { ord: 'Myk!', gjett: 'Genser eller sokker?', rist: [35, 240, 35] }, lett: { ord: 'Lett!', gjett: 'Sjekk eller marsipan?', rist: [10, 150, 10, 150, 10] }, tikker: { ord: 'Tikker!', gjett: 'Dobler alt … eller halverer?', rist: [18, 232, 18, 232, 18, 232, 18] } };

export const antallPakker = n => Math.max(6, Math.min(26, Math.round(n * 1.5)));
// Et passe sett: én gullbarre, ett kull per fem pakker, én som tikker (to i store lag), og resten jevnt fordelt.
export function sett(N, stokk) {
  const l = ['gull', ...Array(Math.floor(N / 5)).fill('kull'), ...stokk(['dobbel', 'troll']).slice(0, N > 15 ? 2 : 1)]; let r = [];
  while (l.length < N) { if (!r.length) r = stokk(['sjekk', 'mynt', 'solv', 'genser', 'gris', 'sokk']); l.push(r.pop()); } return l;
}
// Summen av det en spiller har åpnet. Har man bare noe som tikker (eller ingenting), blir den null, og da får man trøst til slutt.
export function summen(ting) { const v = ting.filter(i => TING[i].v), x = ting.reduce((a, i) => a * (TING[i].x || 1), 1); return v.length ? Math.round(v.reduce((a, i) => a + TING[i].v, 0) * x / 10) * 10 : null; }

// Når skjer hva under åpningen? Få pakker åpnes én og én. Mange åpnes etter innhold: alt kullet i ett smell, så alle sokkene …
export function aapning(p, eier, maks) {
  const med = p.map((_, i) => i).filter(i => eier[i] >= 0).sort((a, b) => REKKE.indexOf(p[a].i) - REKKE.indexOf(p[b].i) || eier[a] - eier[b]), tr = [];
  for (const i of med) { const s = tr.at(-1); if (med.length > 12 && s && p[s.p[0]].i === p[i].i) s.p.push(i); else tr.push({ p: [i] }); }
  const vekt = t => ({ kull: 1.25, sjekk: 1.15, troll: 1.75, dobbel: 1.75, gull: 2.6 })[p[t.p[0]].i] || 1, enhet = Math.min(1350, maks / Math.max(1, tr.reduce((a, t) => a + vekt(t), 0))); let t0 = 0;
  for (const t of tr) { const i = p[t.p[0]].i, d = vekt(t) * enhet; Object.assign(t, { t0: Math.round(t0), pop: Math.round(t0 + d * (i === 'gull' ? .56 : TING[i].x ? .48 : .36)), t1: Math.round(t0 += d) }); } return tr;
}
