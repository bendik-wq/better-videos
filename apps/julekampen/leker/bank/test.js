// Robotene i «Gaven eller banken». Dristighet: de flinke regner på snittet, de andre går på magefølelsen.
// Bare for prøvebenken: LAGT=3000 legger 3 000 i den store gaven, ALLE=ta|bli|bytt får alle til å velge likt, FRA=3 hopper rett til bolk 3,
// UTE=2 setter to på benken fra før, TIPPER=3000 får alle på benken til å tippe 3 000, og STUNDER=ring1:900,slutt:700 tar bilder 0,9 s ut i den andre ringingen og 0,7 s ut i avslutningen.
import def, { regnTilbud } from './server.js';
import { VERDIER, BOLK, TIPP, T, TAK } from './tall.js';
import { REPLIKKER } from './replikker.js';
const { LAGT, ALLE, STUNDER, FRA, UTE, TIPPER } = process.env;
if (LAGT || FRA) { const { start } = def; def.start = k => { const L = start(k); if (LAGT) { const i = L.v.indexOf(+LAGT); [L.v[0], L.v[i]] = [L.v[i], L.v[0]]; }
  if (FRA) { Object.assign(L, { f: 'svar', fra: 0, til: 200, b: FRA - 1, tb: 420, apne: Array.from({ length: BOLK.slice(0, FRA).reduce((a, b) => a + b) }, (_, i) => i + 1) }); k.pids.slice(1, 1 + +(UTE || 0)).forEach((p, i) => { L.ute[p] = [330 + i * 90, i % FRA]; L.inne = L.inne.filter(q => q !== p); }); } return L; }; }
// Bildene tas etter hva som skjer, ikke etter klokka, for robotene er ikke like raske hver gang
let naa = null; const NAR = { intro: -1, velg: 1, rull: 1, apnet: 1, ring: 2, tilbud: 3, svar: 4, rest: 90, sluttrull: 91, slutt: 92 }, orden = (f, b) => NAR[f] + (NAR[f] < 9 ? (+b || 0) * 10 : 0);
const stund = s => { const [, f, b, ms] = /^([a-z]*)(\d?):?(\d+)$/.exec(s) || []; return !f ? +s : { valueOf: () => naa && ((naa.L.f === f && (!b || naa.L.b === +b) && naa.t - naa.L.fra >= +ms) || orden(naa.L.f, naa.L.b) > orden(f, b)) ? -1 : 1 / 0 }; };

const lekk = new Set(); let provd = false, tider = [], sagt = new Set();
function sjekkLekk(tv, L) { // TV-en og mobilene skal aldri vite mer enn det som er åpnet
  if (!tv || !L) return; const lov = ['t', 'h', 'f', 'u', 'D', 'b', 'n', 'a', 'i', 'o', 'p', 'nr', 'pek', 'ni', 'tb', 'fb', 'r', 'rs', 'k', 'g', 'y', 's', 'v']; for (const x in tv) if (!lov.includes(x)) lekk.add('ukjent felt til TV-en: ' + x);
  if ((tv.s || tv.v) && tv.f !== 'slutt') lekk.add('innholdet i den store ble vist for tidlig'); for (const [i, v] of tv.a) if (L.v[i] !== v) lekk.add('feil verdi på TV-en'); if (tv.f === 'rull' && tv.a.some(x => x[0] === tv.nr)) lekk.add('verdien ble vist før gaven ble åpnet');
  if (tv.r) sagt.add(tv.r);
}
export default {
  bot({ pid, m, minne, t, flink, tilfeldig, tv, L }) {
    if (L) { naa = { L, t }; sjekkLekk(tv, L); } if (!m) return; if (m.s && m.f !== 'slutt') lekk.add('mobilen fikk svaret for tidlig'); if ('v' in m) lekk.add('verdiene ligger på mobilen');
    const ut = [], n = [m.f, m.b, m.n].join(); if (minne.n !== n) { minne.n = n; minne.naar = t + 500 + tilfeldig(2600); minne.gjort = 0; }
    if (m.din && m.valgt == null && t > (minne.pek ||= t + 700 + tilfeldig(2200))) { const l = Array.from({ length: 11 }, (_, i) => i + 1).filter(i => !m.a.includes(i)); minne.pek = 0; ut.push({ n: l[tilfeldig(l.length)] }); } if (!m.din) minne.pek = 0;
    if (m.f === 'tilbud' && m.med && !minne.gjort && t > minne.naar) { minne.gjort = 1; const s = m.r.reduce((a, b) => a + b, 0) / m.r.length, mot = (1 - flink) * .55 + tilfeldig(100) / 260, ta = m.tb > s * (1.12 - mot * .9) || m.tb > 1100 + tilfeldig(900); ut.push({ s: ALLE && (ALLE !== 'bytt' || m.b === 3) ? ALLE : ta ? 'ta' : m.b === 3 && tilfeldig(2) ? 'bytt' : 'bli' }); }
    if (m.tok != null && !m.r.includes(m.ti?.[0]) && !tilfeldig(25)) ut.push({ tipp: TIPPER ? +TIPPER : m.r[tilfeldig(m.r.length)] }); if (!m.med && !tilfeldig(35)) ut.push({ rop: tilfeldig(4) }); if (m.med && !tilfeldig(30)) ut.push({ rist: 1 });
    return ut;
  },
  stunder: (STUNDER || 'intro:1000,intro:2700,intro:4600,velg0:1600,rull0:700,apnet0:350,apnet0:1500,ring0:1000,tilbud0:3200,svar0:900,apnet1:300,ring1:1900,tilbud1:3200,svar1:900,apnet2:300,tilbud2:3200,svar2:900,tilbud3:3400,svar3:1000,sluttrull:1500,slutt:800,slutt:2700').split(',').map(stund),
  sjekk({ rom, S, gi, n, nr, ok }) {
    const L = S.lek, F = S.fasit; ok(!lekk.size, [...lekk].join(', ')); ok(rom.ferdig, 'leken ble ikke ferdig før fristen'); ok([...L.v].sort((a, b) => a - b).join() === VERDIER.join(), 'verdiene er ikke de tolv'); ok(new Set(L.apne).size === L.apne.length && L.apne.length === 10, `åpnet ${L.apne}`);
    for (const p in gi) { const u = L.ute[p]; ok(gi[p] === (u ? u[0] + (F.tipp[p]?.[0] === F.stor ? F.tipp[p][1] : 0) : L.bytt.includes(p) ? F.liten : F.stor) || gi[p] === -S.spillere[p].poeng || S.spillere[p].poeng === 0, `gale poeng til ${p}: ${gi[p]}`); }
    ok(F.stor === L.v[0] && F.liten === L.v[F.nr], 'fasiten stemmer ikke'); if (nr === 2) ok(!Object.keys(L.ute).length && !L.bytt.length, 'ingen gjorde noe, men noen gikk'); tider.push(L.til / 1000); ok(L.til <= TAK + 5000, `leken varte ${L.til} ms`);
    for (const p in F.tipp) ok(L.ute[p] && VERDIER.includes(F.tipp[p][0]) && F.tipp[p][1] <= 9 * TIPP && F.tipp[p][1] >= 2 * TIPP, `rart tipp fra ${p}: ${F.tipp[p]}`);
    if (!provd) { provd = true; ok(BOLK.reduce((a, b) => a + b) === 10, 'det skal åpnes ti'); const alle = Object.values(REPLIKKER).flat(); ok(alle.length >= 25 && new Set(alle).size === alle.length, 'for få replikker'); ok(alle.every(r => r.length < 70), 'for lang replikk'); for (let i = 0; i < 2000; i++) { const x = regnTilbud([-500, 10], i % 4, Math.random, i % 2); ok(x >= 30 && x % 10 === 0, 'rart tilbud'); } }
    if (n === 40 && nr === 5) console.log(`varighet: snitt ${(tider.reduce((a, b) => a + b) / tider.length).toFixed(0)} s, kortest ${Math.min(...tider).toFixed(0)}, lengst ${Math.max(...tider).toFixed(0)}. ${sagt.size} av ${Object.values(REPLIKKER).flat().length} replikker brukt`);
  },
};
