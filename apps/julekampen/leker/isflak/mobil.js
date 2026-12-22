export default {
  start(rot, S, hj) {
    rot.innerHTML = '<h2>Skli rundt på isen!</h2><div class="flate"></div>'; const h = rot.querySelector('h2'), flate = rot.querySelector('.flate'); let ut = 0, fare = 0, knapp;
    hj.spak(flate, (x, y) => hj.jevnt({ x, y }));
    return { ramme(m) {
      if (m.ut && !ut) { ut = 1; hj.vibrer([200, 60, 300]); flate.remove(); h.textContent = `Plask! Du ble nummer ${m.plass}.`; knapp = document.createElement('button'); knapp.className = 'hakke'; rot.append(knapp); knapp.onclick = () => { hj.send({ hakk: 1 }); hj.vibrer(50); }; }
      if (ut && knapp) { knapp.disabled = m.hakk > 0; knapp.textContent = m.hakk > 0 ? `Henter hakka … ${Math.ceil(m.hakk / 1000)}` : 'Hakk hull i isen!'; return; }
      if (!ut) { h.textContent = m.start ? 'Gjør deg klar …' : m.fare ? 'Isen sprekker. Flytt deg!' : `${m.igjen} igjen på isen`; if (m.fare && !fare) hj.vibrer(35); fare = m.fare; rot.classList.toggle('fare', !!m.fare); }
    } };
  },
  resultat(S, hj) { const n = S.fasit.rekke.indexOf(hj.meg) + 1; return n === 1 ? { tittel: 'Sist på isen!', under: 'Tørr på beina og full av poeng.' } : { under: `Du ble nummer ${n} av ${S.fasit.rekke.length}.` }; },
};
