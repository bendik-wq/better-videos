// «Slik svingte det»: plasseringen etter hver post som et linjekappløp. Figurene kjører på hver sin linje, og kronen flytter seg når ledelsen skifter.
import { esc, tall, figur } from '/delt.js';
const B = 1000, V = 58, O = 40, U = 38, FARGE = ['#c98500', '#3987e5', '#d95926'], GRA = '#8d97cf', RING = '#171f52'; // fargene er prøvd mot platen for kontrast og fargeblindhet
const PRIS = { tyv: ['Kveldens tyv', v => `stjal ${tall(v)}`], uflaks: ['Kveldens uflaks', v => `mistet ${tall(v)}`], bok: ['Bokormen', v => v === 1 ? 'ett riktig svar' : `${v} riktige svar`], lyn: ['Lynet', v => v === 1 ? 'raskest én gang' : `raskest ${v} ganger`] };
const KRONE = `<path d="M-15 6L-18-10-8-3 0-15 8-3 18-10 15 6z" fill="#ffc928" stroke="${RING}" stroke-width="3" stroke-linejoin="round"/>`, myk = u => u * u * (3 - 2 * u);

// Plassen hver spiller hadde etter hver post. Står flere likt, beholder de rekkefølgen fra posten før, så linjene aldri ligger oppå hverandre.
export function plasser(logg) {
  let forrige = logg[0].map((_, j) => j); const ut = [];
  for (const rad of logg.slice(1)) { const rekke = rad.map((_, j) => j).sort((a, b) => rad[b] - rad[a] || forrige[a] - forrige[b]); forrige = []; rekke.forEach((j, i) => forrige[j] = i); ut.push(forrige); }
  return ut;
}

export function lagGraf(boks, S, { rolig = false, vedSkifte } = {}) {
  const { pids, logg, skift, bakfra, priser } = S.historie, P = plasser(logg), n = P.length - 1, N = pids.length, hvem = pids.map(p => S.spillere.find(q => q.pid === p)), rang = pids.map((_, j) => j).sort((a, b) => P[n][a] - P[n][b]);
  const rad = Math.min(84, 372 / Math.max(1, N - 1)), H = O + U + rad * (N - 1) + 14, r = Math.min(22, rad / 2 - 1), sum = rad > 44, hoyre = 218 + r, x = i => V + 26 + i / n * (B - V - 26 - hoyre), y = q => O + q * rad;
  const plass = (j, t) => { const i = Math.min(n - 1, Math.floor(t)); return P[i][j] + (P[i + 1][j] - P[i][j]) * myk(t - i); };
  const linje = j => { let d = ''; for (let i = 0; i <= n * 10; i++) d += `${i ? 'L' : 'M'}${x(i / 10).toFixed(1)} ${y(plass(j, i / 10)).toFixed(1)}`; return d; };
  const hopp = Math.ceil((n + 1) / 10), id = 'g' + Math.random().toString(36).slice(2, 8), farge = j => FARGE[P[n][j]] || GRA, tegn = [...rang].reverse(), post = Array.from({ length: n + 1 }, (_, i) => i + 1).filter(i => i === 1 || i === n + 1 || (i % hopp === 0 && n + 1 - i >= hopp * .6 && i > hopp * .6));
  const lb = bakfra && hvem[pids.indexOf(bakfra.p)]?.navn;
  boks.innerHTML = `<h3></h3><p class="under">${bakfra ? `${esc(lb)} lå ${bakfra.sist ? 'sist' : `på ${bakfra.plass}. plass`} etter post ${bakfra.post} og vant likevel!` : 'Plasseringen etter hver post'}</p>
<svg viewBox="0 0 ${B} ${H}" role="img" aria-label="Linjer som viser plasseringen til hver spiller etter hver post"><defs><clipPath id="${id}"><rect x="0" y="-20" width="0" height="${H + 40}"/></clipPath></defs>
<rect x="${V}" y="${y(0) - Math.min(20, rad * .42)}" width="${B - hoyre - V + 14}" height="${Math.min(40, rad * .84)}" rx="${Math.min(20, rad * .42)}" fill="#ffc928" opacity=".13"/>
<g class="akse">${rang.map((_, q) => `<path d="M${V + 26} ${y(q)}H${B - hoyre}"/><text x="${V - 14}" y="${y(q) + 7}" text-anchor="end">${q + 1}.</text>`).join('')}<text x="${V - 14}" y="${H - 5}" text-anchor="end">Post</text>${post.map(i => `<text x="${x(i - 1)}" y="${H - 5}" text-anchor="middle">${i}</text>`).join('')}</g>
<g clip-path="url(#${id})" fill="none" stroke-linejoin="round" stroke-linecap="round">${tegn.map(j => { const d = linje(j), t = P[n][j] < 3; return (t ? `<path d="${d}" stroke="${RING}" stroke-width="12"/>` : '') + `<path d="${d}" stroke="${farge(j)}" stroke-width="${t ? 7 : 3.5}"${t ? '' : ' opacity=".6"'}/>`; }).join('')}</g>
${skift.map(([i]) => `<circle class="kryss" cx="${x(i - 1)}" cy="${y(0)}" r="8.5" fill="#fff" stroke="${RING}" stroke-width="3.5"/>`).join('')}
${tegn.map(j => { const p = hvem[j]; return `<g class="loper"><circle r="${r + 3}" fill="${P[n][j] < 3 ? farge(j) : RING}"/><svg x="${-r}" y="${-r}" width="${2 * r}" height="${2 * r}" overflow="visible">${figur(p?.fig).replace('class="fig"', '')}</svg><g class="navn"><text x="${r + 13}" y="${sum ? -3 : 7}">${esc(p?.navn)}</text>${sum ? `<text class="sum" x="${r + 13}" y="18">${tall(logg.at(-1)[j])} poeng</text>` : ''}</g></g>`; }).join('')}<g class="krone">${KRONE}</g></svg>
<div class="priser">${priser.slice(0, 3).map(({ k, p, v }) => { const q = hvem[pids.indexOf(p)]; return `<div>${figur(q?.fig)}<span><small>${PRIS[k][0]}</small><b>${esc(q?.navn)}</b><i>${PRIS[k][1](v)}</i></span></div>`; }).join('')}</div>`;
  const svg = boks.querySelector('svg'), ramme = svg.querySelector('clipPath rect'), g = [...svg.querySelectorAll('.loper')].map((e, i) => ({ j: tegn[i], e, navn: e.querySelector('.navn') })), prikk = [...svg.querySelectorAll('.kryss')], krone = svg.querySelector('.krone'), h3 = boks.querySelector('h3'); let vist = -1;
  const tittel = m => { if (m === vist) return; vist = m; h3.textContent = m ? `Ledelsen skiftet hender ${m === 1 ? 'én gang' : m + ' ganger'}` : skift.length ? 'Slik svingte det' : `${hvem[rang[0]]?.navn} ledet hele veien`; };
  function stil(t) { // t i poster. Når alle er i mål, kommer navnene
    const u = Math.max(0, Math.min(n, t)), s = Math.max(0, Math.min(1, t - n)); ramme.setAttribute('width', x(u)); let forst = g[0];
    for (const q of g) { q.y = y(plass(q.j, u)); q.e.setAttribute('transform', `translate(${x(u)} ${q.y.toFixed(1)})`); q.navn.style.opacity = s; if (q.y < forst.y) forst = q; }
    krone.setAttribute('transform', `translate(${x(u)} ${(forst.y - r - 8).toFixed(1)})`);
    let m = 0; skift.forEach(([i], k) => { const p = u >= i - 1; m += p; if (p !== prikk[k].classList.contains('pa')) { prikk[k].classList.toggle('pa', p); if (p && !rolig) vedSkifte?.(k); } }); tittel(m);
  }
  if (rolig) { boks.classList.add('ferdig'); stil(n + 1); return { stopp() {} }; }
  const tid = Math.min(11, 3 + n * .45), t0 = performance.now(); let raf = 0; stil(0);
  const bilde = () => { const s = (performance.now() - t0) / 1000 - .9; stil(s > tid ? n + (s - tid) * 1.6 : s / tid * n); if (s > tid + .8) return boks.classList.add('ferdig'); raf = requestAnimationFrame(bilde); }; raf = requestAnimationFrame(bilde);
  return { stopp: () => cancelAnimationFrame(raf) };
}
