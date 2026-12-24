// Setningene på TV-en, samlet på ett sted. Navn er skrevet av spillerne og går alltid gjennom hj.esc.
import { BOLK, INTRO, lav } from './tall.js';

export const og = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} og ${l.at(-1)}`;
export const navnene = (hj, pids, maks = 3) => { const n = pids.map(p => hj.spiller(p)).filter(Boolean).map(p => `<b>${hj.esc(p.navn)}</b>`); return n.length > maks ? og([...n.slice(0, maks - 1), `${n.length - maks + 1} til`]) : og(n); };
const velg = (l, n) => l[n % l.length];

// Det som sies når en liten gave er åpnet. Dårlige verdier som forsvinner, er gode nyheter.
export function reaksjon(v, n, tall) {
  const t = tall(Math.abs(v));
  if (v < 0) return ['Hurra! Kullet er ute!', 'bra'];
  if (v === 3000) return [velg(['Å nei! 3 000 er borte!', 'Au! Der røk 3 000!'], n), 'au'];
  if (v >= 1200) return [velg([`Uff! ${t} er borte.`, `Au! Der røk ${t}.`], n), 'au'];
  if (!lav(v)) return [velg([`${t} er borte. Litt surt.`, `Farvel til ${t}.`, `Der forsvant ${t}.`], n), 'litt'];
  return [velg([`Bare ${t}! Så bra!`, `Puh! Det var bare ${t}.`, `Kun ${t}. Nydelig!`, `${t} er ute. Flaks!`], n), 'bra'];
}
// Overskriften: [html, klasse]. u er sekunder ut i delen.
export function overskrift(m, hj, u) {
  const t = hj.tall, n = m.a.length;
  if (m.f === 'intro') return u < INTRO.rulett / 1000 ? ['Tolv gaver. Tolv verdier.'] : u < INTRO.voks / 1000 ? ['Hvilken blir den store?'] : ['Hva ligger i den store?', 'gull'];
  if (m.f === 'velg') return m.pek ? [m.ni ? `Nissen peker på nummer ${m.pek}!` : `Nummer ${m.pek}!`, 'gull'] : m.p ? [`${navnene(hj, [m.p])}, pek ut en gave!`, 'tur'] : ['Nissen velger en gave'];
  if (m.f === 'rull') return [`Hva er det i nummer ${m.nr}?`];
  if (m.f === 'apnet') return reaksjon(m.a.at(-1)?.[1] ?? 0, n, t);
  if (m.f === 'ring') return u < 1.4 ? ['Banken ringer!', 'ring'] : [hj.esc(m.r), 'snakk'];
  if (m.f === 'tilbud') return u < 2.6 ? [hj.esc(m.r), 'snakk'] : m.b === 3 ? [`Ta ${t(m.tb)}, bytt, eller behold den store?`, 'gull'] : [`Ta ${t(m.tb)}, eller bli med videre?`, 'gull'];
  if (m.f === 'svar') {
    if (m.y?.length && (!m.g.length || u > 1.5)) return [`${navnene(hj, m.y)} byttet!`, 'tur'];
    if (m.g?.length) return m.i.length || m.g.length === 1 || m.o.length > m.g.length ? [`${navnene(hj, m.g)} tok ${t(m.tb)}!`, 'gull'] : [`Alle tok ${t(m.tb)}!`, 'gull'];
    return [velg(['Ingen tok pengene!', 'Alle blir med videre!', 'Nei takk, sa alle sammen!'], m.b), 'bra'];
  }
  if (m.f === 'rest') return ['Hva gikk dere glipp av?'];
  if (m.f === 'sluttrull') return [m.i.length ? 'Nå åpnes den store!' : 'Hva lå i den store?'];
  if (m.f === 'slutt' && m.s) { const [s, l] = m.s; return m.y?.length && u > 1.7 ? [`Og ${l < 0 ? 'kull' : t(l)} i den lille!`, l < 0 ? 'au' : lav(l) ? 'litt' : 'gull'] : s < 0 ? ['Kull! Hele gaven er full av kull!', 'au'] : lav(s) ? [`Bare ${t(s)} …`, 'litt'] : [`${t(s)}${s >= 1200 ? '!!' : '!'}`, 'gull']; }
  return ['Hva ligger i den store?'];
}
// De som tippet riktig fra benken: [[pid, poeng]]
const tippet = (hj, v) => `${navnene(hj, v.map(x => x[0]))} tippet riktig: ${v.every(x => x[1] === v[0][1]) ? `+${hj.tall(v[0][1])}` : 'ekstra poeng'}!`;
// Linja nederst: { html, andel (0–1 av tida igjen), hast } eller null
export function bunnlinje(m, hj, u) {
  const D = m.D / 1000, igjen = Math.max(0, 1 - u / D), prikk = (a, b) => `<span class="bp">${Array.from({ length: BOLK[m.b] }, (_, i) => `<i class="${i < BOLK[m.b] - a ? 'ut' : ''}"></i>`).join('')}</span>${b}`;
  if (m.f === 'intro') return u > INTRO.rulett / 1000 ? { html: 'Ta pengene banken byr, eller bli med helt til slutt' } : null;
  if (['velg', 'rull', 'apnet'].includes(m.f)) return { html: prikk(m.n, m.n > 1 ? `${m.n} gaver til, så ringer banken` : m.n ? 'Én gave til, så ringer banken' : 'Nå ringer banken!'), andel: m.f === 'velg' && m.p && !m.pek ? igjen : null, hast: D - u < 2.2 };
  if (m.f === 'tilbud') return { html: `${m.k.length} av ${m.i.length} har bestemt seg`, andel: igjen, hast: D - u < 3 };
  if (m.f === 'svar' && m.g?.length && m.i.length && m.b < 3) return { html: 'På benken kan man tippe hva som ligger i den store' };
  if (m.f === 'slutt' && m.v?.length && u > 1) return { html: tippet(hj, m.v) };
  if (m.f === 'svar') return { html: m.i.length ? `${m.i.length === 1 ? 'Én' : m.i.length} er med videre` : 'Alle er trygge på benken' };
  if (m.f === 'sluttrull') return m.i.length ? { html: m.y.length ? `${m.i.length - m.y.length ? `${navnene(hj, m.i.filter(p => !m.y.includes(p)))} har den store. ` : ''}${navnene(hj, m.y)} har den lille.` : `${navnene(hj, m.i)} er med til slutt` } : null;
  return null;
}
// Fasiten: én linje om det som var mest å snakke om
export function dommen(F, hj) {
  const v = Object.entries(F.tipp || {}).filter(([p, x]) => x[0] === F.stor && hj.spiller(p)).map(([p, x]) => [p, x[1]]), d = dom(F, hj), t = v.length ? tippet(hj, v) : '', lengde = s => s.replace(/<[^>]*>/g, '').length;
  return t && lengde(d + t) < 78 ? `${d} ${t}` : d;
}
function dom(F, hj) {
  const t = hj.tall, best = Object.entries(F.ute).filter(([p]) => hj.spiller(p)).sort((a, b) => b[1][0] - a[1][0])[0], mest = best ? `${navnene(hj, Object.keys(F.ute).filter(p => F.ute[p][0] === best[1][0]))} tok ${t(best[1][0])}` : '';
  if (F.bytt.length && F.liten !== null) return F.liten > F.stor ? `${navnene(hj, F.bytt)} byttet og fikk ${t(F.liten)}. Lurt!` : `${navnene(hj, F.bytt)} byttet bort ${t(F.stor)} mot ${F.liten < 0 ? 'kull' : t(F.liten)}. Au!`;
  if (F.ble.length) return F.stor < 0 ? `${navnene(hj, F.ble)} satt igjen med kullet!` : F.stor >= 500 && F.stor >= (best?.[1][0] || 0) ? `${navnene(hj, F.ble)} turte å bli, og fikk ${t(F.stor)}!` : mest ? `${mest}. Det var lurt!` : `Alle ble med, og fikk ${t(F.stor)} hver`;
  return F.stor > (best?.[1][0] || 0) ? `${mest}. Men i gaven lå det ${t(F.stor)}!` : `${mest}. Banken gråter!`;
}
