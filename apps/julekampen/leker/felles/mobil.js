// Fire svarknapper på mobilen. export default { start: svarknapper({ tekst: S => '…', over: (S, hj) => html }), resultat }
export const svarknapper = ({ tekst = S => S.spor.lek.tekst || '', over } = {}) => (rot, S, hj) => {
  const { valg, vent = 0 } = S.spor.lek; let valgt = null;
  rot.innerHTML = `<div class="kv">${over ? over(S, hj) : ''}<p class="sporsmal">${hj.esc(tekst(S))}</p><div class="svar">${valg.map((v, i) => `<button data-s="${i}" style="--f:var(--v${i})">${hj.form(i)}<span>${hj.esc(v)}</span></button>`).join('')}</div><p class="kvord" aria-live="polite"></p></div>`;
  const b = [...rot.querySelectorAll('[data-s]')], ord = rot.querySelector('.kvord');
  const vis = () => { b.forEach((x, i) => { x.disabled = valgt !== null && i !== valgt; x.classList.toggle('valgt', i === valgt); }); if (valgt !== null) ord.textContent = 'Låst inn! Se på TV-en.'; };
  b.forEach((x, i) => x.onclick = () => { if (valgt !== null) return; valgt = i; vis(); hj.vibrer(35); hj.send({ s: i }); });
  const sv = rot.querySelector('.svar'); let ur; const apne = () => { const om = vent - hj.tid(); if (om > 0) { sv.classList.add('lukket'); ord.textContent = 'Se på TV-en. Svarene kommer snart.'; ur = setTimeout(apne, om + 20); } else { sv.classList.remove('lukket'); if (valgt === null) ord.textContent = ''; } }; apne();
  return { ramme(m) { if (Number.isInteger(m.s) && valgt !== m.s) { valgt = m.s; vis(); } }, slutt() { clearTimeout(ur); } };
};
export const kvissResultat = (S, hj) => { const f = S.fasit, i = f.stemmer.findIndex(l => l.includes(hj.meg)), r = hj.esc(S.spor.lek.valg[f.rett]); return i === f.rett ? (hj.jeg.pluss > 0 && hj.jeg.pluss < 500 ? { tittel: 'Riktig!' } : {}) : { tittel: i < 0 ? 'Du rakk det ikke' : undefined, under: `Riktig svar: ${r}` }; };
