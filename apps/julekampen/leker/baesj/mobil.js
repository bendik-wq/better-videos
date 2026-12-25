// Fire svarknapper med et bilde av dyret på hver, og et lite ord med på veien når du har valgt.
import { svarknapper } from '../felles/mobil.js';
import { portrett } from './dyrene.js';
const start = svarknapper(), stor = s => s[0].toUpperCase() + s.slice(1);
const ORD = [d => `Låst inn! Nå heier du på magen til ${d}.`, d => `Låst inn! ${stor(d)} takker for tilliten.`, d => `Du satser på ${d}. Hold deg for nesa!`, d => `${stor(d)} presser alt som går for deg.`, d => `Låst inn! Nå er det opp til ${d}.`];
const LYVER = [d => `Du stoler ikke på ${d}. Spennende!`, d => `Du mener at ${d} lyver.`, d => `${stor(d)} svetter allerede.`], SVAR = [() => 'Låst inn! Hold deg for nesa!', () => 'Låst inn! Se på doene på TV-en.', () => 'Modig svar. Nå er det for sent å angre!'];
export default {
  start(rot, S, hj) {
    const { dyr, den, type } = S.spor.lek, o = start(rot, S, hj), knapper = [...rot.querySelectorAll('[data-s]')], ord = rot.querySelector('.kvord'), l = { lyver: LYVER, svar: SVAR }[type] || ORD, nr = Math.floor(Math.random() * l.length); let sagt = -1;
    if (type !== 'svar') knapper.forEach((b, i) => b.querySelector('span').insertAdjacentHTML('beforebegin', portrett(dyr[i]))); // samme dyr på alle fire ville bare tatt plass
    const si = i => { if (sagt === i) return; sagt = i; ord.textContent = l[nr](den[i]); };
    knapper.forEach((b, i) => b.addEventListener('click', () => { if (b.classList.contains('valgt')) si(i); }));
    return { ramme(m) { o.ramme(m); if (Number.isInteger(m.s)) si(m.s); }, slutt: o.slutt };
  },
  resultat(S, hj) {
    const { valg, type, maal } = S.spor.lek, f = S.fasit, i = f.stemmer.findIndex(l => l.includes(hj.meg)), vant = maal || type === 'lyver' ? f.topp : `Riktig svar: ${valg[f.rett]}`;
    if (i === f.rett) return { under: hj.esc(maal ? f.topp : 'Du kan mye om bæsj!') };
    if (maal && i === f.rekke[1]) return { tittel: 'Nesten!', under: hj.esc(`Nummer to gir trøstepoeng. ${f.topp}`) };
    return { tittel: i < 0 ? 'Du rakk det ikke' : undefined, under: hj.esc(vant) };
  },
};
