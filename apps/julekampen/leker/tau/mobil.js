// Kontrollen: en ring som lukker seg rundt målet, og en skjerm som er én stor knapp.
import { slag, mot, INN, LAG } from './takt.js';
export default {
  start(rot, S, hj) {
    const g = S.spor.lek.lag[hj.meg] ?? 0, R = 45; rot.classList.add('g' + g);
    rot.innerHTML = `<div class="topp"><b>${LAG[g]} lag</b><span class="sj"><i></i><i></i></span></div><div class="strek"><i></i></div><button class="flate" aria-label="Trykk i takt"><span class="rad"></span><svg viewBox="-100 -100 200 200" aria-hidden="true"><circle class="mal" r="${R}"/><circle class="nar b"/><circle class="nar a"/><circle class="slag" r="${R}"/></svg><strong>Klar?</strong><span class="ord"></span></button>`;
    const q = s => rot.querySelector(s), fl = q('.flate'), a = q('.a'), b = q('.b'), ord = q('.ord'), rad = q('.rad'), tekst = q('strong'), merke = q('.strek i'), mal = q('.mal'); let m = null, forskyv = null, id = 0, sistJ = -1, lever = true, blaff = 0;
    const si = (t, k) => { ord.textContent = t; ord.className = 'ord ' + k; void ord.offsetWidth; ord.classList.add('vis'); };
    fl.onpointerdown = e => { e.preventDefault(); if (!m || m.w !== null) return; hj.send({ h: 1 }); blaff = 1; hj.vibrer(12); };
    const tegn = () => {
      if (!lever || !rot.isConnected) return; id = requestAnimationFrame(tegn); if (!m) return;
      const u = performance.now() + forskyv - m.f, s = slag(m.d), [j, f] = mot(m.d, u), i = j - 1, spill = m.w === null; blaff = Math.max(0, blaff - .09);
      const sett = (e, nr, x) => { const vis = spill && nr < s.length && x >= -1.2 && x < 1; e.style.opacity = vis ? Math.min(1, .15 + Math.max(0, x) * 1.1) : 0; if (vis) { e.setAttribute('r', R + (1 - Math.max(-.2, x)) * 50); e.style.strokeWidth = 5 + Math.max(0, x) * 7; } };
      sett(a, j, f); sett(b, j + 1, f - 1); const p = spill && i >= 0 && i < s.length ? Math.max(0, 1 - (u - s[i]) / 200) : 0; mal.style.transform = `scale(${1 + p * .13 - blaff * .08})`; fl.style.setProperty('--p', p.toFixed(2));
      if (spill) { const t = u < -200 ? 'Klar?' : i < 0 ? 'Klar?' : i < INN ? String(INN - i) : 'Dra!'; if (tekst.textContent !== t) tekst.textContent = t; if (i !== sistJ) { sistJ = i; if (i >= 0 && i < INN) hj.vibrer(18); } }
    };
    id = requestAnimationFrame(tegn);
    return {
      ramme(n) {
        if (n.h) { const { q, e, r } = n.h; rot.classList.remove('bra', 'feil'); void rot.offsetWidth;
          if (q > 0) { rot.classList.add('bra'); si(q > .88 ? 'Midt på slaget!' : q > .6 ? 'Bra drag!' : e < 0 ? 'Litt tidlig' : 'Litt sent', q > .88 ? 'gull' : ''); hj.vibrer(q > .88 ? [35, 25, 45] : 28); } else { rot.classList.add('feil'); si(n.h.n ? 'Bare ett trykk per slag!' : e < 0 ? 'Du skled! For tidlig' : 'Du skled! For sent', 'skli'); hj.vibrer([60, 40, 90]); }
          rad.textContent = r > 2 ? `${r} på rad` : ''; return; }
        const f = n.t - performance.now(); forskyv = forskyv === null || Math.abs(f - forskyv) > 220 ? f : forskyv + (f - forskyv) * .12; const forW = m?.w ?? null, forste = !m; m = n;
        merke.style.left = 50 + n.x * 46 + '%'; q('.topp').querySelectorAll('i').forEach((e, i) => e.classList.toggle('pa', n.s[g] > i));
        if (n.w !== null && (forW === null || forste)) { rad.textContent = ''; const v = n.w === g; tekst.textContent = n.w < 0 ? 'Uff!' : v ? 'Seier!' : 'Plask!'; si(n.w < 0 ? 'Ingen dro! Trykk når ringen treffer' : v ? 'Rett i vannet med dem' : 'Laget ditt røk uti', v ? 'gull' : ''); ord.classList.add('fast'); hj.vibrer(v ? [40, 40, 40, 40, 160] : [220, 60, 300]); if (v) hj.regn(24); }
        if (n.w === null && forW !== null) { si('Følg tromma', ''); sistJ = -1; }
      },
      slutt() { lever = false; cancelAnimationFrame(id); },
    };
  },
  resultat(S, hj) { const f = S.fasit, v = f.lag[hj.meg] === f.vinner, p = f.pr[hj.meg] || 0, r = f.rad[hj.meg] || 0; return { tittel: f.vinner < 0 ? 'Uavgjort!' : v ? 'Dere dro dem uti!' : p > 75 ? 'Du dro godt, men laget røk uti' : 'Plask! Dere røk uti', under: p ? `Du traff takten ${p} prosent${r > 2 ? `, med ${r} på rad på det beste` : ''}.` : 'Neste gang: trykk når ringen treffer.' }; },
};
