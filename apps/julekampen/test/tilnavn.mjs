// Prøver adjektivene: sju spillere med hver sin væremåte spiller mange hele kvelder, og ordet de får til slutt skal passe til måten de spilte på.
//   node test/tilnavn.mjs [kvelder] [vis]     vis: skriv ut én kveld runde for runde
import * as T from '../src/triks.js';
import { nyStat, tell, tellSvar, tellRunde, tilnavn, MESTER } from '../src/tilnavn.js';
import { loggfor } from '../src/historie.js';
const rnd = n => Math.floor(Math.random() * n), feil = [], sjekk = (navn, ok, mer = '') => { console.log((ok ? 'OK   ' : 'FEIL ') + navn + (mer ? ' ' + mer : '')); if (!ok) feil.push(navn); };
const KVELDER = +process.argv[2] || 400, VIS = process.argv[3] === 'vis', NAVN = { quiz: 'Julequizen', sant: 'Sant eller tull', laat: 'Gjett låta', kart: 'Hvor er vi?', kanon: 'Nissekanonen', skrot: 'Skrotraketten', regn: 'Gaveregn', isflak: 'Siste nisse på isen', finale: 'Alt på nissen' }, KUNN = ['quiz', 'sant', 'laat', 'kart'];
// rett: sjansen for riktig svar · tid: andel av tida som brukes · stum: glemmer å svare · lek: ferdighet i lekene · stjel, sats: hvor ofte sjansen brukes
const TYPER = {
  Tyven: { rett: .5, tid: .5, stum: .02, lek: .5, stjel: 1, sats: .4, ventet: ['tyv', 'lumsk'] }, Lynet: { rett: .72, tid: .16, stum: 0, lek: .55, stjel: .2, sats: .4, ventet: ['rask', 'klok', 'leder', 'glod'] },
  Grubleren: { rett: .85, tid: .86, stum: .04, lek: .4, stjel: .2, sats: .4, ventet: ['treg', 'klok', 'leder', 'glod'] }, Skråsikre: { rett: .14, tid: .14, stum: 0, lek: .5, stjel: .2, sats: .4, ventet: ['skraa', 'fantasi', 'rask', 'bak'] },
  Drømmeren: { rett: .5, tid: .6, stum: .55, lek: .35, stjel: .2, sats: .4, ventet: ['drom', 'bak', 'vimse'] }, Spilleren: { rett: .5, tid: .5, stum: .02, lek: .5, stjel: .1, sats: 1, ventet: ['sats', 'flaks', 'dum'] }, Forsiktige: { rett: .5, tid: .5, stum: .02, lek: .5, stjel: 0, sats: 0, ventet: ['forsiktig', 'snill', 'rolig'] },
};
function kveld(typer, vis) {
  const pids = typer.map((_, i) => 'p' + (i + 1)), av = p => TYPER[typer[pids.indexOf(p)]], S = { fase: 'fasit', r: 0, q: 0, svar: {}, varighet: 20000, plan: ['quiz', 'kanon', 'laat', 'skrot', 'sant', 'regn', 'kart', 'isflak', 'finale'].map(type => ({ type, sp: [0] })), spillere: Object.fromEntries(typer.map((n, i) => ['p' + (i + 1), { navn: n, poeng: 0, pluss: 0, rekke: 0, stat: nyStat() }])) }, sp = S.spillere, runder = [];
  T.nullstill(S); T.leggVedd(S.plan, pids.length);
  for (S.r = 0; S.r < S.plan.length; S.r++) {
    const { type, vedd } = S.plan[S.r], kunnskap = KUNN.includes(type); S.rundePluss = {}; S.vedd = null;
    if (vedd) { S.odds = T.lagOdds(S); for (const p of pids) { tell(S, p, 'sjanse'); if (Math.random() < av(p).sats) T.vedd(S, p, pids[rnd(pids.length)], av(p).sats === 1 ? 1 : 0); } }
    const gi = {}; if (kunnskap) for (let q = 0; q < 4; q++) { S.svar = {}; const rette = []; for (const p of pids) if (Math.random() >= av(p).stum) { S.svar[p] = { v: 1, brukt: Math.min(19900, Math.max(700, (av(p).tid + (Math.random() - .5) * .25) * 20000)) }; if (Math.random() < av(p).rett) rette.push(p); } for (const p of pids) { sp[p].rekke = rette.includes(p) ? sp[p].rekke + 1 : 0; if (rette.includes(p)) { gi[p] = (gi[p] || 0) + 500 + Math.round(50 * (1 - S.svar[p].brukt / 20000)) * 10; sp[p].stat.rett++; } } tellSvar(S, rette); }
    else for (const p of pids) gi[p] = Math.round((av(p).lek + Math.random() * .9) * 70) * 10;
    T.rundeTriks(S, gi, {}); for (const p of pids) { sp[p].poeng = Math.max(0, sp[p].poeng + (gi[p] || 0)); S.rundePluss[p] = gi[p] || 0; }
    S.fase = 'fasit'; for (const p of pids) { const kan = T.kanDoble(S, p); if (kan) tell(S, p, 'sjanse'); if (kan && Math.random() < av(p).sats * .8) T.dobbelt(S, p, rnd); }
    T.gjorOpp(S); loggfor(S); T.ryddRunde(S); const slutt = S.r === S.plan.length - 1; tellRunde(S, type, { kunnskap, satsing: type === 'finale' }); const nye = tilnavn(S, t => NAVN[t] || t, slutt);
    runder.push({ nye, adj: Object.fromEntries(pids.map(p => [p, { ...sp[p].adj }])) }); if (vis) { console.log(`\nEtter runde ${S.r + 1}, ${NAVN[type]}:`); for (const p of T.rang(S)) console.log(`  ${nye.includes(p) ? '*' : ' '} ${String(sp[p].poeng).padStart(6)}  ${sp[p].adj.ord} ${sp[p].navn}  (${sp[p].adj.fordi})`); }
    if (!slutt) { S.fase = 'stilling'; T.delUt(S, rnd); for (const p of pids) { const k = sp[p].kort.find(k => ['tyv', 'snylter', 'storm', 'bytte', 'robin', 'skatt'].includes(k) ? Math.random() < av(p).stjel : k === 'vakt' ? Math.random() < .5 : Math.random() < av(p).sats); if (k) { const foran = T.rang(S).filter(q => q !== p); T.spillKort(S, p, k, foran[rnd(Math.min(3, foran.length))], rnd); T.skrap(S, p); } } }
  }
  return { S, pids, runder };
}
const T7 = Object.keys(TYPER); if (VIS) kveld(T7, true);
let mangler = 0, like = 0, lange = 0, bytter = 0, n = 0, rare = new Set(); const slutt = Object.fromEntries(T7.map(t => [t, {}])), treff = Object.fromEntries(T7.map(t => [t, 0])), ord = {};
for (let i = 0; i < KVELDER; i++) {
  const { S, pids, runder } = kveld(T7); for (const r of runder) { const o = pids.map(p => r.adj[p].ord); n += o.length; mangler += o.filter(x => !x).length + pids.filter(p => !r.adj[p].fordi).length; like += o.length - new Set(o).size; bytter += r.nye.length; for (const p of pids) { const a = r.adj[p]; ord[a.ord] = (ord[a.ord] || 0) + 1; if (a.ord.length > 14 || a.fordi.length > 46) { lange++; rare.add(a.ord + ': ' + a.fordi); } if (/\b(seg|sin|sitt|sine|han|hun|NaN|undefined|null)\b/.test(a.fordi)) rare.add(a.fordi); } }
  pids.forEach((p, j) => { const k = S.spillere[p].adj.k.split(':')[0]; slutt[T7[j]][k] = (slutt[T7[j]][k] || 0) + 1; const st = new Set(runder.map(r => r.adj[p].k.split(':')[0])); if (TYPER[T7[j]].ventet.some(k => st.has(k))) treff[T7[j]]++; });
}
for (const t of T7) console.log(t.padEnd(11), 'til slutt:', Object.entries(slutt[t]).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => `${k} ${Math.round(v / KVELDER * 100)}%`).join(', '), '| fikk et passende ord i løpet av kvelden:', Math.round(treff[t] / KVELDER * 100) + '%');
console.log('vanligst:', Object.entries(ord).sort((a, b) => b[1] - a[1]).slice(0, 16).map(([o, v]) => `${o} ${Math.round(v / n * 1000) / 10}%`).join(', '), '| ulike ord:', Object.keys(ord).length);
sjekk('alle har et adjektiv og en grunn', !mangler); sjekk('ingen to har samme adjektiv', !like, `(${like} av ${n})`); sjekk('korte nok ord, og grunner som passer til både «Kari» og «Du»', !lange && !rare.size, [...rare].slice(0, 4).join(' · '));
sjekk('ordene skifter underveis, men ikke for alle hele tida', bytter / n > .2 && bytter / n < .8, `(${Math.round(bytter / n * 100)} % nye per runde)`); for (const t of T7) sjekk(`${t} får et ord som passer`, treff[t] / KVELDER > .8);
for (const k of [1, 2, 3, 40]) { const { S, pids } = kveld(Array.from({ length: k }, (_, i) => T7[i % 7])); const o = pids.map(p => S.spillere[p].adj?.ord); sjekk(`${k} spillere går bra`, o.every(Boolean) && (k > 24 || new Set(o).size === k), k < 4 ? o.join(', ') : ''); }
{ const { existsSync, readdirSync } = await import('node:fs'); const uten = readdirSync(new URL('../leker', import.meta.url)).filter(d => existsSync(new URL(`../leker/${d}/server.js`, import.meta.url)) && !MESTER[d] && !['kupp', 'premier'].includes(d)); sjekk('alle leker har et ord til vinneren', !uten.length, uten.join(', ')); }
console.log(feil.length ? 'FEIL: ' + feil.join(', ') : 'TILNAVN OK'); process.exit(feil.length ? 1 : 0);
