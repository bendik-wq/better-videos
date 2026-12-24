// Tilbakeknappen på TV-en: ut av spillet og til menyen, samme spill en gang til, eller rett til neste. Esc og nettleserens egen tilbakeknapp gjør det samme.
const PIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 5 7.5 12l7 7" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export function lagTilbake({ S, ut }) {
  const b = document.createElement('button'), D = document.createElement('dialog'), $ = v => D.querySelector(`[data-til=${v}]`);
  b.id = 'tilbake'; b.type = 'button'; b.title = 'Tilbake (Esc)'; b.setAttribute('aria-label', 'Tilbake til menyen'); b.innerHTML = PIL;
  D.id = 'tilbakeD'; D.className = 'ark'; D.setAttribute('aria-label', 'Tilbake'); D.innerHTML = `<h2>Vil du ut av spillet?</h2><div><button class="knapp" data-til="meny">Til menyen<small>Velg et annet spill</small></button><button class="knapp stille" data-til="igjen">Samme spill en gang til</button><button class="knapp stille" data-til="neste">Hopp til neste spill</button></div><button class="videre">Fortsett å spille</button>`;
  document.body.append(b, D);
  const gaa = til => { if (D.open) D.close(); ut(til); };
  D.querySelectorAll('[data-til]').forEach(k => { k.onclick = () => gaa(k.dataset.til); }); D.querySelector('.videre').onclick = () => D.close(); D.onclick = e => { if (e.target === D) D.close(); };
  // Er det bare ett spill i showet, eller er det slutt, er det ingenting å miste. Da går det rett til menyen.
  function trykk() {
    const s = S(); if (!s || s.fase === 'lobby') return; if (D.open) return gaa('meny'); if (s.fase === 'slutt' || s.runder === 1) return gaa('meny');
    $('neste').hidden = s.runde >= s.runder; $('igjen').hidden = s.fase === 'apning'; D.showModal(); $('meny').focus();
  }
  b.onclick = trykk;
  // Et ekstra steg i historikken mens showet går, så nettleserens tilbakeknapp ikke lukker hele siden.
  const merk = () => { try { if (S() && S().fase !== 'lobby' && !history.state?.show) history.pushState({ show: 1 }, ''); } catch {} };
  addEventListener('popstate', () => { if (S() && S().fase !== 'lobby') trykk(); }); D.addEventListener('close', () => setTimeout(merk, 60));
  return { trykk, vis: () => { const f = S()?.fase; if (D.open && (f === 'lobby' || f === 'slutt')) D.close(); merk(); } };
}
