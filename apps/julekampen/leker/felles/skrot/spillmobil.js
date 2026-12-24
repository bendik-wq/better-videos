// Mobilen i byggelekene: verkstedet mens det bygges, og et eget lite kamera med én stor knapp mens det flys. Felles for alle.
// d: { R, prov(farkost, frø, trykk) → turen, spaa(farkost) → proffens spådom, meter, dom, over: [første, andre], knapp, venter, bakke(x), maal(tur, x) → meteren på skjermen,
//      aktiv(u, tur) → kan man trykke nå, naal(u, tur) → 0–1 eller null (0,5 er midt i blinken), svar(sekund, tur) → tilbakemelding, vis(meter, plass, antall), hoyde }
import { pakkUt } from './deler.js';
import { sted } from './fysikk.js';
import { farkostHtml, verksted } from './mobil.js';
export const skrotmobil = d => ({
  start(rot, S, hj) {
    const { R } = d, r = d.r || 26; let vis = '', v = null, m = null, mott = 0, raf = 0, tur = null, turN = '', sagt = false, landet = false; const $ = s => rot.querySelector(s);
    const bytt = n => { if (vis === n) return false; vis = n; v?.slutt(); v = null; cancelAnimationFrame(raf); return true; }, naa = () => m.f === 'fly' ? (m.ft + performance.now() - mott) / 1000 : 0;
    const trykket = u => { const k = $('.skturbo'); if (!k) return; k.disabled = true; k.textContent = d.svar ? d.svar(u, tur) : d.knapp + '!'; k.classList.add('trykt'); };
    function tegn(c, W, H, x, y, u) { // himmel, stjerner, skog og bakke. Farkosten står alltid midt i bildet
      const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a1036'); g.addColorStop(1, '#3a4fa6'); c.fillStyle = g; c.fillRect(0, 0, W, H); const X = q => W / 2 + (q - x) * r, Y = q => H * .52 - (q - y) * r, B = d.vannlek ? q => d.bakke(q, u) : d.bakke || (() => 0);
      c.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { const sx = ((i * 97.3 - x * 4) % (W + 20) + W + 20) % (W + 20) - 10, sy = ((i * 61.7 + y * 4) % (H + 20) + H + 20) % (H + 20) - 10; c.globalAlpha = .35 + i % 3 * .25; c.fillRect(sx, sy, 2.4, 2.4); } c.globalAlpha = 1;
      for (let i = Math.floor((x - W / r) / 5); i < (x + W / r) / 5; i++) { const q = i * 5 + (i * 7 % 3), h = r * (3.4 + (i * i * 5 % 4) * .7), a = X(q), b = Y(B(q)) + 4; if (d.vannlek || (d.skog && !d.skog(q))) continue; c.fillStyle = '#1b5a44'; for (const [e, f] of [[0, 1], [.3, .76], [.58, .5]]) { c.beginPath(); c.moveTo(a, b - h * (e + .46)); c.lineTo(a - h * .3 * f, b - h * e); c.lineTo(a + h * .3 * f, b - h * e); c.fill(); } }
      c.fillStyle = d.vannlek ? '#2b6fc0d0' : '#eef4ff'; c.beginPath(); c.moveTo(-9, H + 9); for (let px = -9; px <= W + 9; px += 9) c.lineTo(px, Y(B(x + (px - W / 2) / r))); c.lineTo(W + 9, H + 9); c.fill(); d.pynt?.(c, X, Y, r, W, H, x);
    }
    function fly() {
      raf = requestAnimationFrame(fly); const el = $('.skfly'); if (!tur || !m || !el) return; const u = naa(), p = sted(tur, u), cv = el.firstChild, W = el.clientWidth, H = el.clientHeight, pr = Math.min(2, devicePixelRatio || 1); if (cv.width !== Math.round(W * pr)) { cv.width = Math.round(W * pr); cv.height = Math.round(H * pr); } const c = cv.getContext('2d'); c.setTransform(pr, 0, 0, pr, 0, 0); tegn(c, W, H, p[0], p[1], u);
      $('.skrakett').style.transform = `translate(${-(R.kj[0] + .5) * r}px,${-(R.H - R.kj[1] - 1) * r}px) rotate(${-p[2]}rad)`; $('.skm').textContent = `${Math.max(d.minst ?? -999, Math.round(d.maal(tur, p[0], u)))} m`; const naal = $('.sknaal'), q = sagt || !d.naal ? null : d.naal(u, tur); naal.hidden = q === null; if (q !== null) naal.firstChild.style.left = `${Math.min(1, Math.max(0, q)) * 100}%`;
      const k = $('.skturbo'); if (m.f === 'fly' && !sagt && !landet) { const kan = d.aktiv(u, tur); if (k.disabled === kan) { k.disabled = !kan; if (kan) k.textContent = d.knapp; else if (u > 1 && d.forbi) k.textContent = d.forbi; } }
      if (m.f === 'fly' && u >= (d.ferdig ? d.ferdig(tur) : tur.tid) && !landet) { landet = true; hj.vibrer([60, 40, 120]); k.disabled = true; k.textContent = d.landet ? d.landet(tur) : 'Landet!'; }
    }
    return {
      ramme(n) {
        if (n.h) { v?.ramme(n); return; } m = n; mott = performance.now();
        if (n.f === 'bygg' || n.f === 'intro') { if (bytt('bygg' + n.r)) v = verksted(rot, S, hj, { R, meter: d.meter, dom: d.dom, kjor: d.spaa, over: d.over[n.r] }); v.ramme(n); return; }
        if (n.f === 'vis') { if (bytt('vis')) rot.innerHTML = `<div class="skres"><h2>${d.fikk}</h2><div class="skstor">${hj.tall(n.m)} m</div><p>${n.n < 2 ? 'Nå får du skru litt til og prøve igjen!' : `${n.pl === 1 ? 'Du leder!' : `Du ligger på ${n.pl}. plass av ${n.n}.`} Nå får du stjele en del og skru litt til!`}</p></div>`; return; }
        if (bytt('fly' + n.r)) { sagt = landet = false; turN = ''; rot.innerHTML = `<div class="skfly"><canvas></canvas><div class="skrakett" style="width:${R.B * r}px;height:${R.H * r}px;transform-origin:${(R.kj[0] + .5) * r}px ${(R.H - R.kj[1] - 1) * r}px">${farkostHtml(R, pakkUt(n.c).map((q, i) => [i, ...q]), r, hj.figur(hj.jeg.fig))}</div><div class="skm">0 m</div><div class="sknaal" hidden><i></i></div></div><button type="button" class="skturbo" disabled>${d.venter}</button>`;
          $('.skturbo').addEventListener('pointerdown', () => { if (sagt || !m || m.f !== 'fly') return; const u = naa(); if (!d.aktiv(u, tur)) return; sagt = true; hj.send({ n: d.send ? Math.round(u * 1000) / 1000 : 1 }); hj.vibrer([40, 20, 200]); trykket(u); }); fly(); }
        const nn = [n.c, n.fr, n.tu].join(); if (nn !== turN) { turN = nn; tur = d.prov(pakkUt(n.c), n.fr, n.tu); if (n.tu != null && !sagt) { sagt = true; trykket(n.tu); } }
      }, slutt() { v?.slutt(); cancelAnimationFrame(raf); },
    };
  },
  resultat(S, hj) { const r = S.fasit.rekke, i = r.findIndex(q => q[0] === hj.meg); if (i < 0) return {}; const m = Math.max(...r[i].slice(1).filter(x => x !== null)), v = hj.esc(hj.spiller(r[0][0])?.navn || ''); return { tittel: `${hj.tall(m)} meter!`, under: i ? `Nummer ${i + 1} av ${r.length}. ${v} kom lengst.` : 'Ingen kom lenger enn deg!' }; },
});
