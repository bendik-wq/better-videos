// Det serveren, TV-en og mobilen må være enige om: veiene over juvet, tidene i en kryssing og ordene for hvordan det gikk.
// Vei 0 er tunnelen, og 1 til 3 er isbrua, trebrua og gullbrua, fra billigst til dyrest. De kjøres i den rekkefølgen.
export const RUNDER = 4;
export const VEI = [
  { id: 'tunnel', navn: 'Tunnelen', kort: 'Tunnel', farge: '#4b5a8c', lys: '#9fb2ff', mork: '#1c2450' },
  { id: 'is', navn: 'Isbrua', kort: 'Isbru', farge: '#2f8fd0', lys: '#aee6ff', mork: '#0e3a66' },
  { id: 'tre', navn: 'Trebrua', kort: 'Trebru', farge: '#a8642c', lys: '#ffc88a', mork: '#4a2408' },
  { id: 'gull', navn: 'Gullbrua', kort: 'Gullbru', farge: '#d99a10', lys: '#ffe58a', mork: '#6b4300' },
];
export const [TUNNEL, IS, TRE, GULL] = [0, 1, 2, 3];
// Så mange tog en bru tåler med n spillere (hver elg teller som én ekstra). Er det en elg med, tåler alle bruene minst to, ellers kunne den bare tatt tunnelen
export const ANDEL = [0, .38, .24, .10], ROT = { v: .3 };
export const taket = (n, vei, elger = 0) => vei ? Math.max(vei === IS || elger ? 2 : 1, Math.round(ANDEL[vei] * (n + elger) + ROT.v * Math.sqrt(n))) : 0;
export const tissTap = n => n < 16 ? 1 : 2; // så mange tog mindre brua tåler for hvert tiss
export const stinkTap = n => 1 + Math.floor(n / 12); // så mange tog skunken kan få til å snu
export const T = { adopt: 15000, vis: 3600, velg: 12500, forst: 15000, minst: 3000, naade: 1500, pust: 900, slutt: 900 };
// Timeplanen for én vei, i ms fra den starter. n: antall tog, kull: om noen har tisset, ok: om den holder, snu: om et tog snur på grunn av stanken.
// tiss: tisset vises. inn: toget nummer i ruller ut. full: alle står på brua. dom: den holder eller ryker. slutt: neste vei.
export const mellom = n => Math.min(320, 1200 / Math.max(1, n));
export function timeplan(vei, n, kull, ok, snu) {
  if (!n && !kull) return { tiss: 0, inn: 0, full: 0, dom: 0, slutt: 0 };
  const tiss = kull ? 1500 : 0, inn = tiss + 250, full = inn + (n ? 750 + (n - 1) * mellom(n) : 0);
  if (vei === TUNNEL) return { tiss: 0, inn: 250, full: 250 + 650 + (n - 1) * mellom(n) * .6, dom: 250 + 650 + (n - 1) * mellom(n) * .6, slutt: 250 + 650 + (n - 1) * mellom(n) * .6 + 900 };
  const dom = full + (n ? 750 + (snu ? 900 : 0) : 0); return { tiss, inn, full, dom, slutt: dom + (!n ? 200 : ok ? 1300 : 3100) };
}
export const kr = n => Math.round(n).toLocaleString('nb-NO');
// Fargen på toget til hver spiller, lik på TV-en og mobilen
export const FARGER = ['#ff4d5e', '#38c6ff', '#ffc02e', '#a879ff', '#4fe07a', '#ff7bd0', '#ff8a2b', '#4a7dff', '#c8f03c', '#e052ff', '#2ee6c4', '#ffd9a0', '#ff6f91', '#8fb4ff'];
export const togfarge = (S, pid) => FARGER[Math.max(0, S.spillere.findIndex(p => p.pid === pid)) % FARGER.length];
export const tyngde = d => d === 7 ? 0 : d === 5 ? 2 : 1; // kaninen veier ingenting, elgen er to tog
// Hva TV-en viser akkurat nå i en kryssing. pluss: ms siden m kom, så bildet går jevnt mellom oppdateringene.
// del: 'tiss' (noen har tisset) 'inn' (togene ruller ut) 'full' (det knirker) 'dom' (holdt eller ramlet)
export function naaVei(m, pluss = 0) {
  if (m?.f !== 'kryss' || !m.pl) return null; let i = -1; const u = m.u + pluss; for (const j of Object.keys(m.pl)) if (u >= m.pl[j].fra && +j > i) i = +j; const R = m.pl[i]; if (!R) return null;
  const v = u - R.fra, [tiss, inn, full, dom, slutt] = R.tid; return { i, R, u: v, tiss, inn, full, dom, slutt, del: v < tiss ? 'tiss' : v < full ? 'inn' : v < dom ? 'full' : 'dom' };
}
export const innNr = (i, n) => mellom(n) * (i === TUNNEL ? .6 : 1); // ms mellom hvert tog
// Hvor mye som står på brua så langt (elgen teller to)
export const vekta = (q, dyr) => q.i === TUNNEL ? 0 : q.R.tog.reduce((a, [p, hva], j) => a + (q.u > q.inn + j * innNr(q.i, q.R.tog.length) + 620 && !(hva === 'snudd' && q.u > q.dom - 900) ? tyngde(dyr[p]?.[0]) : 0), 0);
// En liten tegning av veien til skiltene, 72 bred og 40 høy i skala 1
export const tegnBru = (c, x, y, s, vei) => {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = c.strokeStyle = VEI[vei].lys; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath();
  if (vei === TUNNEL) { c.arc(0, 8, 26, Math.PI, 0); c.lineTo(26, 20); c.lineTo(-26, 20); c.fill(); c.fillStyle = '#0b0f2c'; c.beginPath(); c.arc(0, 10, 15, Math.PI, 0); c.lineTo(15, 20); c.lineTo(-15, 20); c.fill(); }
  else if (vei === IS) { c.fillRect(-36, -8, 72, 9); c.moveTo(-36, 0); c.lineTo(36, 0); c.lineTo(36, 20); c.quadraticCurveTo(0, -8, -36, 20); c.fill(); }
  else if (vei === TRE) { c.fillRect(-36, -8, 72, 8); c.lineWidth = 4; for (const a of [-30, -10, 10, 30]) { c.moveTo(a, 0); c.lineTo(a, 20); if (a < 30) { c.moveTo(a, 0); c.lineTo(a + 20, 20); c.moveTo(a + 20, 0); c.lineTo(a, 20); } } c.stroke(); }
  else { c.fillRect(-36, 12, 72, 8); c.moveTo(-33, 12); c.quadraticCurveTo(0, -36, 33, 12); c.stroke(); c.lineWidth = 3; for (const a of [-18, 0, 18]) { c.beginPath(); c.moveTo(a, 12); c.lineTo(a, -8); c.stroke(); } } c.restore();
};
