// Spørsmål og svarbokser på TV-en, likt i alle kvissleker. Bildet mellom dem tegner leken selv (scene.js eller tegn2d).
export const boks = (hj, tekst, i, { klasse = '', hvem = [] } = {}) => `<div class="boks ${klasse} ${tekst.split(/[\s-]/).some(o => o.length > 11) || tekst.length > 24 ? 'smal' : ''}" style="--f:var(--v${i})">${hj.form(i)}<span>${hj.esc(tekst)}</span><div class="hvem">${hj.fs(hvem).map(p => hj.figur(p.fig)).join('')}</div></div>`;
const rad = (S, f) => `<div class="valg kvvalg" style="--n:${S.spor.lek.valg.length}">${S.spor.lek.valg.map(f).join('')}</div>`;
export const kvissTv = ({ tekst = S => S.spor.lek.tekst || '', ...mer } = {}) => ({
  musikk: 'tenk',
  spor: (S, hj) => ({ topp: `<h2>${hj.esc(tekst(S))}</h2>`, ned: rad(S, (v, i) => boks(hj, v, i)) }),
  klar(el, S, hj) { const v = el.querySelector('.kvvalg'), om = ((S.spor.lek.vent || 0) - (S.varighet - S.igjen)) / 1000; if (om > 0) { v.classList.add('lukket'); hj.om(om, () => { v.classList.remove('lukket'); hj.lyd.stas(1); }); } },
  forhand: (S, hj) => ({ topp: `<h2>${hj.esc(tekst(S))}</h2>`, ned: rad(S, (v, i) => boks(hj, v, i, { hvem: S.fasit.stemmer[i] })) }),
  fasit: (S, hj) => ({ topp: `<h2>${hj.esc(tekst(S))}</h2>${S.fasit.fordi ? `<p class="fordi">${hj.esc(S.fasit.fordi)}</p>` : ''}`, ned: rad(S, (v, i) => boks(hj, v, i, { klasse: i === S.fasit.rett ? 'rett' : 'feil', hvem: S.fasit.stemmer[i] })) }),
  ...mer,
});
