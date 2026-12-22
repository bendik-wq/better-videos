import { nb, ROP } from './server.js';
export default {
  start(rot, S, hj) {
    rot.innerHTML = `<div class="hint"><small>Hemmelig hint, bare til deg</small><b>…</b><i></i></div><button class="by" type="button"></button><div class="ropene" hidden>${ROP.map((r, i) => `<button type="button" data-i="${i}">${r}</button>`).join('')}</div><h2 class="status"></h2>`;
    const q = s => rot.querySelector(s), hint = q('.hint b'), smak = q('.hint i'), by = q('.by'), rop = q('.ropene'), status = q('.status'); let finger = null, m = null, hundre = 0, forS = 0, forF = 0, sendt = 0, tegnet = '';
    const send = v => { hj.send({ hold: v }); sendt = performance.now(); }, slipp = e => { if (finger === null || (e?.pointerId !== undefined && e.pointerId !== finger)) return; finger = null; send(0); tegn(); }, skjult = () => { if (document.hidden) slipp(); };
    by.onpointerdown = e => { e.preventDefault(); if (finger !== null || (m && (m.s === 2 || m.f === 2))) return; finger = e.pointerId; try { by.setPointerCapture(finger); } catch {} send(1); hj.vibrer(30); tegn(); };
    by.onpointerup = by.onpointercancel = by.onlostpointercapture = slipp; document.addEventListener('visibilitychange', skjult);
    rop.onpointerdown = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; hj.send({ rop: +b.dataset.i }); hj.vibrer(40); };
    const knapp = (html, klasse) => { if (tegnet !== html + klasse) { tegnet = html + klasse; by.innerHTML = html; by.className = 'by ' + klasse; } };
    function tegn() {
      const nede = finger !== null; if (!m) return knapp('Hold inne<small>for å by</small>', nede ? 'nede' : ''); const ute = m.s === 2 || (m.s === 0 && !m.apen && m.f > 0), kjop = m.f === 2 && m.vinner;
      by.hidden = ute && !kjop; rop.hidden = !ute || m.f === 2; if (m.f === 2) by.hidden = false;
      if (kjop) knapp(`Den er din!<small>Du betaler</small><span class="pris">${nb(m.pris)}</span>`, 'nede'); else if (m.f === 2) knapp(m.solgt ? `<small>Solgt for</small><span class="pris">${nb(m.pris)}</span><small>Se på TV-en!</small>` : 'Ingen kjøpte<small>Se på TV-en!</small>', 'stille');
      else if (m.f === 0) knapp(nede || m.s === 1 ? `Du er med!<small>Fortsett å holde. Budene starter om ${Math.ceil(m.start / 1000)}</small>` : 'Hold inne<small>for å by på pakka</small>', nede || m.s === 1 ? 'nede' : '');
      else if (m.s === 1) knapp(`<small>Slipp for å gi deg</small><span class="pris">${nb(m.pris)}</span><small>${m.igjen} er med</small>`, 'nede' + (m.pris >= 800 ? ' hastig' : '')); else knapp('Hold inne nå!<small>Siste sjanse til å bli med</small>', nede ? 'nede' : '');
      const t = m.f === 2 ? (m.vinner ? 'Kryss fingrene!' : m.s === 2 ? `Du ga deg på <b>${nb(m.ut)}</b>` : '') : m.s === 2 ? `Du ga deg på <b>${nb(m.ut)}</b>. Rop til salen!` : ute ? 'Du står over. Rop til salen!' : m.f === 0 ? 'Prisen stiger til bare én holder' : ''; if (status.dataset.t !== t) { status.dataset.t = t; status.innerHTML = t; }
      if (!rop.hidden) for (const b of rop.children) b.disabled = m.rop > 0;
    }
    return { ramme(ny) {
      if (!ny.hint) return; m = ny; if (hint.textContent !== m.hint) { hint.textContent = m.hint; smak.textContent = m.smak; }
      if (finger !== null && m.s === 0 && m.apen && performance.now() - sendt > 600) send(1); // meldingen kan ha blitt borte
      if (m.s === 1 && m.f === 1 && Math.floor(m.pris / 100) > hundre) { hundre = Math.floor(m.pris / 100); hj.vibrer(12 + hundre * 4); }
      if (m.s === 2 && forS !== 2) hj.vibrer([60, 40, 60]); if (m.f === 2 && forF !== 2 && m.vinner) hj.vibrer([80, 50, 80, 50, 260]); forS = m.s; forF = m.f; tegn();
    }, slutt() { document.removeEventListener('visibilitychange', skjult); } };
  },
  resultat(S, hj) {
    const F = S.fasit, p = hj.meg; if (F.vinner === p) return F.netto > 0 ? { tittel: 'For et kupp!', under: `Du betalte ${nb(F.pris)} og fikk ${nb(F.v)}.` } : { tittel: F.v < 0 ? 'Du kjøpte kull!' : F.netto ? 'Litt for dyrt!' : 'Akkurat i null', under: `Du betalte ${nb(F.pris)}, og pakka var verdt ${nb(F.v)}.` };
    if (!F.vinner) return { tittel: F.v < 0 ? 'Bare kull!' : 'Ingen kjøpte', under: `Pakka var verdt ${nb(F.v)}.` };
    if (F.nese.includes(p)) return { tittel: 'God nese!', under: `Du ga deg på ${nb(F.ute[p])}. Pakka var bare verdt ${nb(F.v)}.` };
    return { tittel: p in F.ute ? (F.ute[p] < 100 ? 'Du ga deg tidlig' : 'Takk for budet!') : 'Du sto over', under: `Pakka var verdt ${nb(F.v)}.` };
  },
};
