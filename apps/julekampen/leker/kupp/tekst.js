// Det som skjer i en hendelse, med ord. foer er før pengene skifter hender, og ut er etterpå.
export const og = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' og ' + l.at(-1);
export function tekst(a, navn, tall) { // navn(pid) gir ferdig renset navn
  const flere = (l, m = 2) => l.length > m ? `${navn(l[0])} og ${l.length - 1} til` : og(l.map(navn)), sum = l => l.reduce((s, x) => s + x[2], 0);
  if (a.t === 'alarm') return ['Alarmen går!', '', 'rod'];
  if (a.t === 'ran') {
    const o = navn(a.o), tatt = a.r.filter(x => x[3]), kull = a.r.filter(x => !x[3] && x[1] === 'kull'), tok = a.r.filter(x => !x[3] && x[1] !== 'kull'), bein = tok.find(x => x[1] === 'bein'), foer = a.r.length > 1 ? `${a.r.length} tyver lister seg mot ${o} …` : `Noen lister seg mot ${o} …`;
    if (tatt.length && !tok.length && !kull.length) return [foer, `Vakthund! ${flere(tatt.map(x => x[0]), 1)} må betale ${tall(sum(tatt))}`, 'bla'];
    if (!tok.length) return [`${o} har fått en pakke …`, `Kull! ${o} mistet ${tall(sum(kull))}`, 'rod'];
    return [foer, a.h === 1 && bein ? `${flere(tok.map(x => x[0]), 1)} lurte hunden og tok ${tall(sum(tok))}!` : `${flere(tok.map(x => x[0]))} stjal ${tall(sum(tok))} fra ${o}!`, 'rod'];
  }
  if (a.t === 'magnet') return [`${navn(a.p)} har en magnet!`, a.n ? `Magneten til ${navn(a.p)} dro inn ${tall(a.n)}!` : `Hundene stoppet magneten til ${navn(a.p)}!`, 'lilla'];
  if (a.t === 'robin') { const n = a.gir.reduce((s, x) => s + x[1], 0); return [`Robin Hood er her, og det er ${navn(a.p)}!`, n ? `De rike måtte gi ${tall(n)} til de nederste!` : 'Men alle de rike hadde vakthund!', 'gronn']; }
  if (a.t === 'agent') return [`${navn(a.o)} feirer byttet …`, `Dobbeltagent! ${navn(a.p)} snappet ${tall(a.n)}`, 'bla'];
  if (a.t === 'bytte') return [`${navn(a.p)} har tatt med en byttesekk …`, `${navn(a.p)} og ${navn(a.o)} bytter poengsum!`, 'lilla'];
  if (a.t === 'strom') return [`Og samtidig: ${a.ant} kupp til!`, `Og samtidig: ${a.ant} kupp til!`, 'rod'];
  if (a.t === 'slutt') return ['Hvem leder nå?', a.ny === a.gml ? `${navn(a.ny)} holder på ledelsen!` : `${navn(a.ny)} tar ledelsen!`, 'gull'];
  return ['', '', ''];
}
