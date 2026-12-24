// Hvilket svar mente spilleren? Tåler bøyninger, skrivefeil, manglende æøå, nynorsk og småord. Rene funksjoner uten tilstand.
import { SPM } from './bank.js';
const FYLL = new Set('en ei et ein eit den det dei de som a at og i pa av til for fra med om er var noe noko noen nokon min mi mitt mine din di ditt dine sin si sitt sine han hun ho vi du jeg eg meg deg seg ham henne oss dere dykk ikke ikkje litt alle bare berre veldig sann ganske kanskje tror trur man folk nar no da der her jo vel ha har hadde blir bli ble skal skulle vil ville kan ma matte hva kva hvem kven hvor kor'.split(' '));
// Nynorsk og korte verb som ikke lar seg klare med endelser
const BYTT = { mjolk: 'melk', heime: 'hjemme', syskjen: 'sosken', syster: 'soster', kyrkje: 'kirke', skule: 'skole', skulen: 'skolen', vatn: 'vann', vatnet: 'vannet', auge: 'oye', graut: 'grot', grauten: 'groten', steik: 'stek', ungar: 'unger', golv: 'gulv', golvet: 'gulvet', nykel: 'nokkel', nyklar: 'nokler', nyklane: 'noklene', koyre: 'kjore', braud: 'brod', gar: 'ga', gikk: 'ga', gjekk: 'ga', ser: 'se', sjar: 'se', sja: 'se', ler: 'le', spyr: 'spy', gir: 'gi', gjev: 'gi', gje: 'gi', tar: 'ta', tek: 'ta', sier: 'si', seier: 'si', skriv: 'skrive', jol: 'jul', jola: 'jula', fjernsynet: 'tv', teve: 'tv', tver: 'tv', televisjon: 'tv', pengar: 'penger', mor: 'mamma', mamman: 'mamma', far: 'pappa', tosse: 'fis', promper: 'prompe', prumpe: 'prompe', prump: 'promp', dassen: 'do', doen: 'do', toalett: 'do', toalettet: 'do', wc: 'do', lego: 'klosser', legoen: 'klosser', legoklosser: 'klosser', netflix: 'film', youtube: 'film', iphone: 'mobil', ipad: 'mobil', kleenex: 'lommetorkle' }; // de siste er merkenavn folk skriver. De vises aldri
const ENDER = ['ingene', 'ingen', 'inger', 'ing', 'erne', 'ene', 'ane', 'ende', 'ede', 'ete', 'et', 'en', 'er', 'ar', 'a', 'e', 's', 't'];
const FORAN = /^(jule|jola|jole|nisse|barne|vinter|sommer|kjempe|super|mega|ekstra|favoritt|familie|skole|hjemme|stor|sma|gammel)(?=.{4})/;

export const fold = t => String(t ?? '').slice(0, 80).toLowerCase().replace(/[æä]/g, 'a').replace(/[øö]/g, 'o').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ae|aa/g, 'a').replace(/oe/g, 'o').replace(/ck/g, 'k').replace(/c(?!h)/g, 'k').replace(/w/g, 'v').replace(/z/g, 's').replace(/x/g, 'ks').replace(/q/g, 'k');
export const ordene = t => { const o = fold(t).replace(/([a-z])-(?=[a-z])/g, '$1').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean).map(w => Object.hasOwn(BYTT, w) ? BYTT[w] : w), k = o.filter(w => !FYLL.has(w)); return k.length ? k : o; };
// Alle røttene et ord kan ha når endelsen tas bort. Korte ord mister bare ekte bøyninger, så «dør» aldri blir til «do».
const lager = new Map(); function rotter(w) { let r = lager.get(w); if (r) return r; r = [w]; for (const e of ENDER) { const n = w.length - e.length; if (w.endsWith(e) && (n >= 3 ? e !== 't' && e !== 's' || n >= 4 : n === 2 && (e === 'en' || e === 'et'))) r.push(w.slice(0, n)); } if (lager.size > 6000) lager.clear(); lager.set(w, r); return r; }
const rot = w => rotter(w).reduce((a, b) => b.length >= 3 && b.length < a.length ? b : a, w);
export function avstand(a, b, maks = 3) { // Damerau: bytte, legge til, ta bort eller bytte om to naboer teller én
  if (Math.abs(a.length - b.length) > maks) return maks + 1; let p2 = [], p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const r = [i]; for (let j = 1; j <= b.length; j++) { r[j] = Math.min(p[j] + 1, r[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) r[j] = Math.min(r[j], p2[j - 2] + 1); } p2 = p; p = r; }
  return p[b.length];
}
// Ord som finnes på ekte, er aldri en skrivefeil: «hatt» skal ikke bli «katt».
const EKSTRA = 'hatt katt matt satt natt hest fest rest pest best nese lese bese vase hus lus mus bus sus gris pris fisk disk visk bil pil sil ball kall vann mann kann sand land hand tann tall sko sno klo bro bok kok lok tak sak vak kake kaker bake rake lake male mase vaske taske flaske aske gave have lage dage sage sang lang gang tang hund bunn rund sokk lokk smor stor sol pol tog kniv skive rive sove love hove seng peng ring ting vind lind tind kjole skole stole gulv ulv bukse laks saks taks sag tau sau kopp topp hopp dopp ovn navn havn ravn hage mage dag lag slag fjell fjes kjele kjede glede sykkel mygg rygg trygg bygg ost post kost rost regn egn egg legg vegg skjegg sekk kjekk hekk dekk trekk rom krom kam lam dam ham and vind vink fink vott gott rott mott knapp lapp papp hjem hjelm hjul jul gull tull null full bolle rolle troll kull lunsj tur mur bur sur dur time lime rime hval sval kval bade bide bite spise sprite reise heise dans lans kran gran brann land strand vannet vette kaffe jente ente rente tente penn venn brev rev blad glad glass gress press kjoss kyss fys lys tys mel sel del hel pels hals gaffel vaffel trapp skap kapp dusj busk tusk musikk butikk fabrikk telt belt felt melde torte svarte sorte vei nei lei hei skje skjell skjelv bjelle helg elg talg salg valg valp hjelp kalkun balkong ballong'.split(' ');
const KJENT = new Set(); const kjent = w => rotter(w).some(r => r.length >= 3 && KJENT.has(r));
for (const w of EKSTRA) KJENT.add(w); for (const q of SPM) for (const o of [...q.svar.flatMap(s => s.ord), ...q.feil]) for (const w of ordene(o)) { KJENT.add(w); KJENT.add(rot(w)); }

// Hvor dårlig to ord passer: 0 helt likt, .1 annen bøyning, .3 ord foran («julegaver»), 1 til 1.5 skrivefeil, 9 ikke i det hele tatt
function ordlikt(a, b) {
  if (a === b) return 0; const A = rotter(a), B = rotter(b); if (A.some(x => (x.length >= 3 || x === b || x === a) && B.includes(x))) return .1;
  const a2 = a.replace(FORAN, ''), b2 = b.replace(FORAN, ''); if ((a2 !== a || b2 !== b) && !(a2 !== a && b2 !== b) && a2.length >= 4 && b2.length >= 4 && rotter(a2).some(x => x.length >= 3 && rotter(b2).includes(x))) return .3;
  if (b.length < 4 || a.length < 4 || kjent(a)) return 9; let m = 9; const ra = rot(a), rb = rot(b);
  for (const [x, y] of [[a, b], [ra, rb]]) { const l = Math.min(x.length, y.length), tak = l < 4 ? 0 : l < 7 ? 1 : 2; if (!tak) continue; const d = avstand(x, y, tak); if (d <= tak && (l > 5 || x[0] === y[0] || (x[0] === y[1] && x[1] === y[0]))) m = Math.min(m, .5 + d * .5); }
  return m;
}
const ferdig = new WeakMap(), former = s => { let f = ferdig.get(s); if (!f) ferdig.set(s, f = s.svar.map(v => v.ord.map(o => { const w = ordene(o); return { w, hel: w.join('') }; }))); return f; };
// Alle svarene teksten kan bety, det beste først
export function treffAlle(tekst, spm) {
  const g = ordene(tekst), hel = g.join(''); if (!hel || hel.length < 2 || g.length > 7) return []; const ut = [];
  former(spm).forEach((liste, i) => {
    let best = 0; for (const { w, hel: h } of liste) {
      if (hel === h) { best = Math.max(best, 100); continue; }
      if (g.length !== w.length || g.length === 1) { const d = ordlikt(hel, h); if (d < 2) best = Math.max(best, 95 - d * 14); } // «fjern kontroll» og «fjernkontroll»
      if (w.length > g.length) continue; const ledig = [...g]; let feil = 0, ok = true; for (const x of w) { let m = 9, j = -1; ledig.forEach((y, n) => { const d = ordlikt(y, x); if (d < m) { m = d; j = n; } }); if (m > 2) { ok = false; break; } feil += m; ledig.splice(j, 1); }
      const rest = ledig.length; if (!ok || rest > (h.length < 4 ? 1 : 3)) continue; best = Math.max(best, 92 - feil * 14 - rest * 9 + Math.min(6, w.length * 2));
    }
    if (best >= 50) ut.push([best, i]);
  });
  return ut.sort((a, b) => b[0] - a[0] || a[1] - b[1]).map(x => x[1]);
}
export const treff = (tekst, spm) => treffAlle(tekst, spm)[0] ?? -1;
