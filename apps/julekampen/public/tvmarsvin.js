// Julemarsvinet på TV-en: løper inn over bildet, putter en spiller i sekken og stikker av. Ligger over alle leker, både i 2D og 3D.
import { esc, tall, figur } from '/delt.js';
import { iSekken } from '/romning.js';
const INN = 1200, FRAM = 1350, GRIP = 520, UT = 1900, TITTEL = 3300; // ms: vent på sceneteppet, løp inn, grip, løp ut, så lenge teksten står

export function lagMarsvin({ S, lyd, regi }) {
  const rot = document.createElement('div'); rot.id = 'marsvin'; rot.setAttribute('aria-live', 'polite'); document.querySelector('#triks').before(rot); new Image().src = '/marsvin.webp';
  let sett = 0, ferdig = true, nr = 0, lop = null, tider = [], skilt = ''; // skilt: den lille lappen i topplinja, som aldri dekker svarene
  const om = (ms, f) => tider.push(setTimeout(f, ms)), hvem = pid => S().spillere.find(p => p.pid === pid);
  const rydd = () => { nr++; tider.forEach(clearTimeout); tider = []; lop?.kutt?.(); lop = null; rot.replaceChildren(); heng(''); };
  function motta() {
    const v = S().marsvin; if (!v || S().fase === 'lobby') { if (rot.firstChild || skilt) rydd(); if (S().fase === 'lobby') sett = 0; return; }
    if (v.id !== sett) { sett = v.id; ferdig = !!v.slutt; rydd(); if (!v.slutt && hvem(v.pid)) v.gikk < 2500 ? tatt(v) : lapp(v); }
    if (v.slutt && !ferdig) { ferdig = true; utfall(v); }
  }
  // Tegneseriemarsvin: ruta er 480×400, åtte i bredden og tre rader (løp, løp med sekk, poser).
  const rute = (e, rad, kol) => { e.style.backgroundPosition = `${kol * 100 / 7}% ${rad * 50}%`; };
  function tatt(v) {
    const p = hvem(v.pid), min = nr, b = Math.min(innerHeight * .8, innerWidth * .5), xc = innerWidth * .5, bunn = innerHeight * .86;
    rot.innerHTML = `<div class="svinmorke"></div><div class="svinoffer">${figur(p.fig)}<b>${esc(p.navn)}</b></div><div class="tvsvin" style="width:${b}px;height:${b / 1.2}px;top:${bunn - b / 1.2 * .94}px"><div hidden>${figur(p.fig)}</div></div><div class="svintekst" hidden><h2>Julemarsvinet tok ${esc(p.navn)}!</h2><p>Nå må ${esc(p.navn)} rømme på mobilen for å bli med igjen.</p></div>`;
    const svin = rot.querySelector('.tvsvin'), sekk = svin.firstChild, offer = rot.querySelector('.svinoffer'), t0 = performance.now(); let tatt_ = false;
    om(INN - 500, () => lyd['marsvin-piip']?.()); om(INN, () => { lop = lyd['marsvin-lop']?.(FRAM / 1000 + .1); }); om(INN + FRAM, () => { lyd['marsvin-tatt']?.(); regi.si('marsvin-tatt', { viktig: true }); }); om(INN + FRAM + GRIP, () => { lop = lyd['marsvin-lop']?.(UT / 1000); });
    (function ramme(naa) {
      if (nr !== min) return; const t = naa - t0 - INN; requestAnimationFrame(ramme); if (t < 0) return void (svin.style.transform = `translateX(${-b * 1.1}px)`);
      const n = Math.floor(naa / 62) % 8, maal = xc - b * .72; let x;
      if (t < FRAM) { const u = t / FRAM; x = -b + (maal + b) * (1 - (1 - u) ** 1.6); rute(svin, 0, n); if (u > .5) offer.classList.add('redd'); }
      else if (t < FRAM + GRIP) { x = maal + Math.sin((t - FRAM) / GRIP * Math.PI) * b * .1; rute(svin, 2, 1); }
      else { if (!tatt_) { tatt_ = true; offer.remove(); sekk.hidden = false; rot.querySelector('.svintekst').hidden = false; } const u = Math.min(1, (t - FRAM - GRIP) / UT); x = maal + (innerWidth + b * .3 - maal) * u ** 1.7; rute(svin, 1, n); iSekken(sekk, n, b); if (u === 1) svin.hidden = true; }
      svin.style.transform = `translateX(${x}px)`;
    })(performance.now());
    om(INN + FRAM + GRIP + TITTEL, () => { rot.querySelectorAll('.svinmorke,.svintekst').forEach(e => e.classList.add('ut')); }); om(INN + FRAM + GRIP + TITTEL + 350, () => { rydd(); if (!S().marsvin?.slutt) lapp(v); });
  }
  // Topplinja tegnes på nytt for hver fase, så lappen henges opp igjen om den mangler.
  function plasser() { const q = document.querySelector('#topp .rundenavn'); if (skilt && q && !document.querySelector('#topp .sekk')) q.insertAdjacentHTML('afterend', skilt); }
  function heng(html) { skilt = html; document.querySelector('#topp .sekk')?.remove(); plasser(); }
  const brikke = (p, klasse, t) => `<span class="sekk ${klasse}"><span class="bur">${figur(p.fig)}</span><b>${t}</b></span>`;
  function lapp(v) { const p = hvem(v.pid); if (p) heng(brikke(p, '', `${esc(p.navn)} rømmer på mobilen …`)); }
  function utfall(v) {
    rydd(); const p = hvem(v.pid); if (!p) return; const fri = v.slutt === 'fri', min = nr; heng(brikke(p, fri ? 'fri' : 'tapt', fri ? `${esc(p.navn)} slapp fri! +${tall(v.n)}` : v.n ? `Marsvinet spiste ${tall(-v.n)} fra ${esc(p.navn)}` : `Marsvinet vant over ${esc(p.navn)}`)); rot.innerHTML = '<div class="tvsvin liten"></div>';
    const e = rot.firstChild, under = document.querySelector('#topp .rundenavn')?.getBoundingClientRect(); if (under?.width) { e.style.left = under.left + 'px'; e.style.top = under.bottom + 'px'; } let i = 0; const steg = () => { rute(e, 2, fri ? 6 : 3 + i++ % 2); if (!fri && nr === min) om(190, steg); }; steg();
    lyd[fri ? 'marsvin-fri' : 'marsvin-tapt']?.(); if (!fri) om(700, () => lyd['marsvin-gnag']?.()); regi.si(fri ? 'marsvin-fri' : 'marsvin-tapt', { etter: .5, hvil: 20 }); om(4300, () => { e.classList.add('ut'); document.querySelector('#topp .sekk')?.classList.add('ut'); }); om(4700, rydd);
  }
  return { motta, plasser };
}
