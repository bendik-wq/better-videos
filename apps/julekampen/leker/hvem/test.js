import def, { P, STOR } from './server.js';
import { Motor } from '../../src/motor.js';
// Bare for prøvebenken: PEK=0,0,3,0,1,1,2 låser hvem hver spiller peker på, SIKRE=1,4 hvem som er skråsikre, HEVN=klem eller ran hva den med krona gjør, NR=12 hvilket spørsmål.
const env = typeof process === 'undefined' ? {} : process.env, FAST = env.PEK?.split(',').map(Number), SIKRE = env.SIKRE?.split(',').map(Number) || (FAST ? [] : null);
if (env.NR) { const { start } = def; def.start = k => ({ ...start(k), nr: +env.NR }); }

// Robotene kjenner hverandre: hvert spørsmål passer mer på noen enn på andre, og de flinke ser det best.
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
const passer = (s, pids) => pids.map(p => [p, hash(s + '|' + p) ** 5 + .02]).sort((a, b) => b[1] - a[1]);
const trekk = (l, r) => { let x = r * l.reduce((a, [, v]) => a + v, 0); for (const [p, v] of l) if ((x -= v) <= 0) return p; return l[0][0]; };

const TV = { pek: ['klar', 'sikre'], avsl: ['pek', 'tall', 'd', 'kand', 'topp', 'pris', 'uenig'], hevn: ['pek', 'tall', 'd', 'topp', 'pris', 'uenig', 'valg', 'hos'] }, MOB = ['t', 'f', 'ig', 'tot', 'p', 's', 'n', 'meg', 'ute', 'topp', 'pris', 'rett', 'valg', 'hos'];
const lekk = new Set(), snitt = l => l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : 0;
// Vakta ser på alt som sendes ut mens leken går, og roper hvis noen får vite noe for tidlig.
function vakt(rom) {
  const S = rom.S, fra = rom.motor.vert, { tilTv, tilMobil } = fra;
  fra.tilTv = o => {
    const m = o.lek, L = S.lek; tilTv(o); for (const x of Object.keys(m)) if (!['t', 'h', 'f', 'ig', 'tot', ...TV[m.f]].includes(x)) lekk.add(`TV-en får «${x}» i ${m.f}`);
    for (const h of m.h) { if (!['del', 'pekt', 'sikker', 'reak', 'be', 'hevn'].includes(h.t)) lekk.add('ukjent hendelse ' + h.t); if (h.t === 'sikker' && h.p) lekk.add('TV-en får vite hvem som er skråsikker'); if (h.t === 'pekt' && Object.keys(h).length > 2) lekk.add('TV-en får vite hvem det ble pekt på'); }
    if (m.f === 'avsl' && m.d !== 'krone' && (m.topp || m.pris)) lekk.add('vinneren kom for tidlig'); if (m.f === 'avsl' && m.d === 'mork' && (m.pek.length || m.tall?.some(x => x[1]))) lekk.add('stemmene kom i mørket');
    if (JSON.stringify(Object.keys(def.apent(L))) !== '["s","b"]') lekk.add('apent() sier for mye');
  };
  fra.tilMobil = (p, o) => { const m = o.lekmeg, L = S.lek; tilMobil(p, o); if (m.h) lekk.add('engangsmelding til mobilen'); for (const x of Object.keys(m)) if (!MOB.includes(x)) lekk.add(`mobilen får «${x}»`); if (m.p && m.p !== L.pek[p]) lekk.add('mobilen får en annens valg'); if (m.f === 'avsl' && !m.topp && m.rett !== undefined) lekk.add('mobilen får svaret for tidlig'); };
}
const lek = {
  bot({ pid, i, m, info, minne, t, flink, tilfeldig, pids }) {
    if (!m || !info?.s) return; const r = () => tilfeldig(1e6) / 1e6, ut = [];
    if (m.f === 'pek') {
      minne.naar ??= 1200 + tilfeldig(FAST ? 6500 : 9000); if (t < minne.naar || minne.gjort) return; minne.gjort = 1;
      if (FAST) { ut.push({ pek: pids[FAST[i % FAST.length]] || pids[0] }); if (SIKRE.includes(i)) ut.push({ sikker: 1 }); return ut; }
      const l = passer(info.s, pids), klar = l[0][1] / (l[1]?.[1] || 1); let til = r() < flink ? l[0][0] : trekk(l, r()); if (til === pid && r() < .35) til = l.find(x => x[0] !== pid)[0]; // noen er beskjedne
      ut.push({ pek: til }); if (til !== pid && til === l[0][0] && r() < (klar > 1.6 ? .55 : .12)) ut.push({ sikker: 1 }); return ut;
    }
    if (m.f === 'hevn' && m.hos?.length && !m.valg?.[pid] && !minne.valgt && m.tot - m.ig > (env.HEVN ? 2600 : 1500 + tilfeldig(3000))) { minne.valgt = 1; return [{ hevn: env.HEVN === 'klem' || (env.HEVN !== 'ran' && r() < .4) ? 'klem' : m.hos[tilfeldig(m.hos.length)] }]; }
    if (m.f === 'hevn' && m.topp?.includes(m.p) && m.p !== pid && tilfeldig(16) === 0) return [{ be: 1 }];
    if (m.f === 'avsl' && tilfeldig(45) === 0) return [{ reak: ['ler', 'nei', 'hurra'][tilfeldig(3)] }];
  },
  stunder: (env.STUNDER || '700,2500,6500,10000,12200,13600,15000,17000,19000,20300,21800,24000,26500,28500').split(',').map(Number),
  sjekk({ S, gi, n, nr, ok }) {
    const F = S.fasit; ok(Object.values(gi).every(g => g <= 1500 && g >= P.sikkerFeil), 'poengene er utenfor rammen');
    if (nr === 2) { ok(!F.topp.length && Object.values(gi).every(g => !g), 'når ingen peker, skal ingen få noe'); return; }
    if (nr < 2) { ok(F.topp.length >= 1 && F.topp.length <= 4, 'det skal være mellom én og fire med krone'); ok(!!F.pris, 'prisen mangler'); const m = Math.max(...Object.values(F.tell)); ok(F.topp.every(p => F.tell[p] === m), 'krona gikk til feil spiller'); }
    if (nr === 5) { const s = proveMange(n, 150); ok(!lekk.size, 'LEKKASJE: ' + [...lekk].join(', ')); console.log(`${n} spillere, 150 omganger: pekte på toppen ${s.traff} %, snitt ${s.snitt}, delt krone ${s.delt} %, krona valgte selv ${s.uenig} %, lengste ${s.tid} s`); }
  },
};
// Mange egne omganger i hurtigtid. Brukes av vakta her og av regnestykket som sjekker poengene.
export function proveMange(n, ganger, { flink = j => [.95, .7, .5, .3, .85, .6, .15][j % 7], bot = lek.bot, vedSlutt } = {}) {
  let traff = 0, tot = 0, sum = 0, delt = 0, uenig = 0, lengst = 0, tidSum = 0;
  for (let i = 0; i < ganger; i++) {
    let naa = 1e6, slutt = false, tv = null; const mob = {}, minne = {}, S = { fase: 'spor', svar: {}, varighet: 0, frist: 0, spillere: Object.fromEntries(Array.from({ length: n }, (_, j) => ['p' + j, { navn: 'x', fig: 0, poeng: 5000 }])) };
    const rom = { S }; rom.motor = new Motor(def, { S: () => S, klokke: () => naa, tilkoblet: () => new Set(Object.keys(S.spillere)), oppdater() {}, lagre() { S.lek = JSON.parse(JSON.stringify(S.lek)); }, ferdig() { slutt = true; }, tilTv: o => { tv = JSON.parse(JSON.stringify(o.lek)); }, tilMobil: (p, o) => { mob[p] = JSON.parse(JSON.stringify(o.lekmeg)); } }, i % 3, 3); vakt(rom);
    rom.motor.forbered(); S.varighet = 1000 * def.tid(rom.motor.k); S.frist = naa + S.varighet; rom.motor.start(); const pids = Object.keys(S.spillere), info = def.apent(S.lek);
    while (!slutt && naa < S.frist) { naa += 100; for (const [j, p] of pids.entries()) for (const v of bot({ pid: p, i: j, m: mob[p], info, minne: minne[p] ||= {}, t: naa - 1e6, flink: flink(j), tilfeldig: rom.motor.k.tilfeldig, pids, tv }) || []) rom.motor.inn(p, v); rom.motor.tikk(); }
    if (!slutt) lekk.add('fristen kom før leken var ferdig'); const s = (naa - 1e6) / 1000; lengst = Math.max(lengst, s); tidSum += s; const { gi, fasit } = rom.motor.fasit();
    for (const p of pids) { tot++; sum += gi[p]; if (fasit.topp.includes(fasit.pek[p])) traff++; } delt += fasit.topp.length > 1; uenig += fasit.uenig; vedSlutt?.({ gi, fasit, pids, S });
  }
  const pst = (a, b) => Math.round(a / b * 100); return { traff: pst(traff, tot), snitt: Math.round(sum / tot), delt: pst(delt, ganger), uenig: pst(uenig, ganger), tid: lengst, snittTid: Math.round(tidSum / ganger * 10) / 10, lekk };
}
export { snitt, STOR };
export default lek;
