// Fire svarknapper med et bilde av dyret på hver, og et lite ord med på veien når du har valgt.
import { svarknapper } from '../felles/mobil.js';
import { portrett } from './dyrene.js';
const start = svarknapper(), stor = s => s[0].toUpperCase() + s.slice(1);
const ORD = [d => `Låst inn! Nå heier du på magen til ${d}.`, d => `Låst inn! ${stor(d)} takker for tilliten.`, d => `Du satser på ${d}. Hold deg for nesa!`, d => `${stor(d)} presser alt som går for deg.`, d => `Låst inn! Nå er det opp til ${d}.`];
export default {
  start(rot, S, hj) {
    const { dyr, den } = S.spor.lek, o = start(rot, S, hj), knapper = [...rot.querySelectorAll('[data-s]')], ord = rot.querySelector('.kvord'), nr = Math.floor(Math.random() * ORD.length); let sagt = -1;
    knapper.forEach((b, i) => b.querySelector('span').insertAdjacentHTML('beforebegin', portrett(dyr[i])));
    const si = i => { if (sagt === i) return; sagt = i; ord.textContent = ORD[nr](den[i]); };
    knapper.forEach((b, i) => b.addEventListener('click', () => { if (b.classList.contains('valgt')) si(i); }));
    return { ramme(m) { o.ramme(m); if (Number.isInteger(m.s)) si(m.s); }, slutt: o.slutt };
  },
  resultat(S, hj) {
    const { valg, den, type } = S.spor.lek, f = S.fasit, i = f.stemmer.findIndex(l => l.includes(hj.meg)), svar = `${stor(den[f.rett])}: ${f.vis[f.rett]} på ett døgn.`;
    if (i === f.rett) return { under: hj.esc(type === 'mest' ? svar : 'Du kan mye om bæsj!') };
    if (type === 'mest' && i === f.rekke[1]) return { tittel: 'Nesten!', under: hj.esc(`Nest størst gir trøstepoeng. Størst: ${svar}`) };
    return { tittel: i < 0 ? 'Du rakk det ikke' : undefined, under: hj.esc(type === 'mest' ? `Størst: ${svar}` : `Riktig svar: ${valg[f.rett]}`) };
  },
};
