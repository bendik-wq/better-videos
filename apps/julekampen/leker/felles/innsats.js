// Felles for alt man satser på. Mobilen: innsatsvelger. Serveren: gyldig(). Sjetongene ser like ut i alle leker, så man lærer dem én gang.
// Andelene er av egne poeng, og k.tak(pid, andel) på serveren regner ut det samme. Den som har lite, får satse litt på Nissens regning.
export const ANDELER = [.1, .25, .5];
export const NAVN = ['Forsiktig', 'Modig', 'Vågal'];
// Serveren: hva hver sjetong er verdt for spilleren. innsatser(k, pid) → [300, 900, 1800]
export const innsatser = (k, pid, o) => ANDELER.map((a, i) => k.tak(pid, a, { minst: 100 * (i + 1), maks: [600, 1200, 2000][i], ...o }));
// Mobilen: tegner tre store sjetonger. valg = [300, 900, 1800], ved(i) kalles når noe velges. Gir { vis(i), laas() }.
export function innsatsvelger(el, valg, hj, ved, { navn = NAVN, ord = 'Hvor mye satser du?' } = {}) {
  el.classList.add('innsats'); el.innerHTML = `<p class="innsatsord">${ord}</p><div class="sjetonger">${valg.map((v, i) => `<button class="sjetong s${i}" data-i="${i}"><b>${hj.tall(v)}</b><span>${navn[i]}</span></button>`).join('')}</div>`;
  const b = [...el.querySelectorAll('button')], vis = i => b.forEach((x, j) => { x.classList.toggle('valgt', i === j); x.setAttribute('aria-pressed', i === j); });
  b.forEach((x, i) => x.addEventListener('pointerdown', () => { if (x.disabled) return; vis(i); hj.vibrer(25); ved(i); }));
  return { vis, laas: () => b.forEach(x => { x.disabled = true; }) };
}
