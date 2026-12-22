import { kull } from './kull.js';
const KOL = 8, RAD = 5, navn = i => 'ABCDEFGH'[i % KOL] + (1 + Math.floor(i / KOL));
// Et lite surt brum på mobilen din, så de andre ikke hører hvor du bommet.
let ac; const brum = () => { try { ac ||= new AudioContext(); ac.resume(); const g = ac.createGain(), s = ac.currentTime; g.connect(ac.destination); for (const [t, a, b] of [[0, 150, 105], [.17, 120, 70]]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(a, s + t); o.frequency.exponentialRampToValueAtTime(b, s + t + .15); o.connect(g); o.start(s + t); o.stop(s + t + .15); } g.gain.setValueAtTime(.16, s); g.gain.linearRampToValueAtTime(0, s + .34); } catch {} };
export default {
  start(rot, S, hj) {
    rot.innerHTML = `<div class="etterlyst">${kull()}<h2>Hvor er Kullnissen?</h2></div><div class="rutenett">${Array.from({ length: KOL * RAD }, (_, i) => `<button data-r="${i}" aria-label="Rute ${navn(i)}">${navn(i)}</button>`).join('')}</div><button class="gjett" disabled></button>`;
    const h = rot.querySelector('h2'), nett = rot.querySelector('.rutenett'), knapp = rot.querySelector('.gjett'), ruter = [...nett.children]; let valgt = -1, lasTil = 0, laas = 0, funnet = false, sendt = 0, klokke;
    const tegn = () => {
      const rest = lasTil - performance.now(), vent = rest > 0; if (laas && !vent) hj.vibrer(25); laas = vent;
      rot.classList.toggle('laast', vent); ruter.forEach((b, i) => b.classList.toggle('valgt', i === valgt && !funnet));
      if (funnet) return; knapp.disabled = vent || valgt < 0; h.textContent = vent ? 'Ikke der!' : 'Hvor er Kullnissen?';
      knapp.innerHTML = vent ? `Vent litt … ${Math.ceil(rest / 1000)}<i style="transform:scaleX(${(1 - rest / 3000).toFixed(3)})"></i>` : valgt < 0 ? 'Velg en rute' : `Han er i ${navn(valgt)}!`;
    };
    const gjett = () => { if (funnet || laas || valgt < 0 || performance.now() - sendt < 250) return; sendt = performance.now(); hj.send({ r: valgt }); hj.vibrer(30); };
    // Første trykk velger ruta. Trykk på den én gang til, eller på den store knappen, for å gjette.
    nett.addEventListener('pointerdown', e => { const b = e.target.closest('button'); if (!b || funnet || b.disabled) return; const r = +b.dataset.r; if (r === valgt) return gjett(); valgt = r; hj.vibrer(12); tegn(); });
    knapp.addEventListener('pointerdown', gjett);
    const bom = r => { if (ruter[r].disabled) return; ruter[r].disabled = true; ruter[r].classList.add('bom'); if (valgt === r) valgt = -1; };
    const fant = r => { if (funnet) return; funnet = true; ruter[r]?.classList.add('rett'); rot.classList.add('funnet'); rot.classList.remove('laast'); h.textContent = 'Du fant ham!'; knapp.disabled = true; knapp.textContent = 'Hysj, ikke røp det'; tegn(); };
    klokke = setInterval(() => { if (laas) tegn(); }, 90); tegn();
    return {
      ramme(m) {
        if (m.h) { if (m.h.t === 'feil') { bom(m.h.r); lasTil = performance.now() + 3000; hj.vibrer([90, 50, 160]); brum(); rot.classList.remove('rist'); void rot.offsetWidth; rot.classList.add('rist'); } if (m.h.t === 'funnet') { fant(m.h.r); hj.vibrer([40, 40, 40, 40, 220]); hj.regn(60); } return tegn(); }
        m.feil.forEach(bom); if (m.las > 0 && !laas) lasTil = performance.now() + m.las; if (m.r != null) { fant(m.r); knapp.innerHTML = `Du ble nummer ${m.plass}<small>${m.antall === m.n ? 'Alle har funnet ham' : `${m.antall} av ${m.n} har funnet ham. Ikke røp det!`}</small>`; } tegn();
      },
      slutt() { clearInterval(klokke); },
    };
  },
  resultat(S, hj) {
    const F = S.fasit, i = F.funn.findIndex(f => f[0] === hj.meg), rute = navn(F.rute);
    if (i >= 0) return { tittel: i ? 'Du fant ham!' : 'Først til å finne ham!', under: `Rute ${rute} på ${(F.funn[i][1] / 1000).toFixed(1).replace('.', ',')} sekunder.` };
    return F.naer[hj.meg] ? { tittel: 'Så nær!', under: `Han sto i ${rute}. Du var bare én rute unna.` } : { tittel: 'Han lurte deg', under: `Kullnissen sto i ${rute}.` };
  },
};
