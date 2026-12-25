// Felles for TV og mobil: figurer, strikk, former og tilkobling.
// Rebuser: tegnene til slutt i spørsmålet vises store på sin egen linje. Brukes etter esc()
export const rebus = html => html.replace(/((?:\p{Extended_Pictographic}[\uFE0F\u200D ]*)+)$/u, '<span class="rebus">$1</span>');
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const tall = n => Math.round(n).toLocaleString('nb-NO');
// Adjektivet spilleren har fått (src/tilnavn.js). fullt: på én linje, «Grådige Kari», men bare navnet hvis det blir for langt. medAdj: ordet lite over navnet, der det er trangt.
export const fullt = (p, maks = 26) => p ? (p.adj && p.adj.length + p.navn.length < maks ? p.adj + ' ' : '') + p.navn : '';
export const medAdj = p => p ? `${p.adj ? `<small class="adj">${esc(p.adj)}</small>` : ''}${esc(p.navn)}` : '';

const oyne = (y = 50, d = 12, r = 4.5) => `<g fill="#1c1430"><circle cx="${50 - d}" cy="${y}" r="${r}"/><circle cx="${50 + d}" cy="${y}" r="${r}"/></g><g fill="#fff"><circle cx="${51.5 - d}" cy="${y - 1.5}" r="1.5"/><circle cx="${51.5 + d}" cy="${y - 1.5}" r="1.5"/></g>`;
const smil = (y = 62, b = 9) => `<path d="M${50 - b} ${y}q${b} ${b} ${b * 2} 0" fill="none" stroke="#1c1430" stroke-width="3" stroke-linecap="round"/>`;
const kinn = (y = 60, d = 20) => `<g fill="#f0705f" opacity=".5"><circle cx="${50 - d}" cy="${y}" r="5"/><circle cx="${50 + d}" cy="${y}" r="5"/></g>`;
export const FIGURER = [
  ['Nissen', '#2b57a8', `<path d="M20 52Q22 14 62 8q22 2 24 24l-8 3Q74 26 68 26l12 26z" fill="#d8202f"/><path d="M62 8q22 2 24 24l-8 3Q74 26 68 26z" fill="#a81424"/><circle cx="83" cy="37" r="7" fill="#fff"/><circle cx="50" cy="58" r="27" fill="#ffd2b0"/><path d="M22 60q2 36 28 36t28-36q-8 8-16 6-6-4-12 0-6-4-12 0-8 2-16-6z" fill="#fff"/><path d="M50 66q14-3 28-6-2 36-28 36z" fill="#dfe6f5"/><rect x="18" y="42" width="64" height="12" rx="6" fill="#fff"/>${oyne(60, 11, 4)}<circle cx="50" cy="66" r="5" fill="#ef7d6a"/>${smil(76, 6)}`],
  ['Reinen', '#1f7a5c', `<g fill="none" stroke="#7a4a26" stroke-width="6" stroke-linecap="round"><path d="M34 32Q22 24 20 8M27 22L12 20M66 32Q78 24 80 8M73 22l15-2"/></g><ellipse cx="18" cy="44" rx="13" ry="7" fill="#96602f"/><ellipse cx="82" cy="44" rx="13" ry="7" fill="#7a4a26"/><path d="M26 46q0-20 24-20t24 20q0 16-6 30-4 16-18 16T32 76q-6-14-6-30z" fill="#b87a42"/><path d="M50 26q24 0 24 20 0 16-6 30-4 16-18 16z" fill="#a06834"/><ellipse cx="50" cy="76" rx="18" ry="15" fill="#e6c092"/>${oyne(50, 13)}<circle cx="50" cy="70" r="9" fill="#e3202f"/><circle cx="47" cy="67" r="2.6" fill="#fff" opacity=".8"/>${smil(82, 6)}`],
  ['Snømannen', '#c23b52', `<circle cx="50" cy="60" r="33" fill="#fff"/><path d="M62 29a33 33 0 010 62 40 40 0 000-62z" fill="#cfdcf2"/><rect x="28" y="6" width="44" height="26" rx="3" fill="#2a2440"/><rect x="28" y="22" width="44" height="7" fill="#f4b51e"/><rect x="18" y="29" width="64" height="7" rx="3.5" fill="#2a2440"/>${oyne(54, 13)}<path d="M48 60l30 6-30 5z" fill="#f28322"/><g fill="#1c1430"><circle cx="36" cy="74" r="2.6"/><circle cx="43" cy="79" r="2.6"/><circle cx="51" cy="80" r="2.6"/><circle cx="59" cy="78" r="2.6"/></g>`],
  ['Pepperkaka', '#d98a1c', `<circle cx="50" cy="52" r="38" fill="#a75f26"/><path d="M62 16a38 38 0 010 72 46 46 0 000-72z" fill="#8a4a1a"/><path d="M20 38q5-8 10 0t10 0 10 0 10 0 10 0 10 0" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>${oyne(54, 14)}${kinn(65, 23)}${smil(66, 11)}<circle cx="50" cy="24" r="4" fill="#e3202f"/>`],
  ['Marsipangrisen', '#5a3f9e', `<path d="M20 36L22 12l22 14zM80 36L78 12 56 26z" fill="#e58a96"/><circle cx="50" cy="55" r="35" fill="#ffb9bf"/><path d="M62 22a35 35 0 010 66 42 42 0 000-66z" fill="#f29ba6"/>${oyne(48, 16)}<ellipse cx="50" cy="63" rx="15" ry="11" fill="#f08c99"/><ellipse cx="44" cy="63" rx="3" ry="4.5" fill="#a0394d"/><ellipse cx="56" cy="63" rx="3" ry="4.5" fill="#a0394d"/>${smil(78, 7)}<path d="M50 22q-16-14-18-2t18 2q16-14 18-2t-18 2z" fill="#d8202f"/>`],
  ['Pingvinen', '#e0703a', `<ellipse cx="50" cy="55" rx="35" ry="39" fill="#26304f"/><path d="M50 40q-10-14-20-4t-4 32q6 24 24 24t24-24q6-22-4-32t-20 4z" fill="#fff"/>${oyne(50, 12)}<path d="M40 60h20L50 72z" fill="#f4a51e"/><path d="M18 34Q20 10 50 10t32 24z" fill="#2e9e74"/><circle cx="50" cy="9" r="7" fill="#fff"/><rect x="15" y="30" width="70" height="10" rx="5" fill="#fff"/>`],
  ['Grana', '#b02a7a', `<rect x="42" y="82" width="16" height="14" fill="#7a4a26"/><path d="M50 8l20 26h-9l16 24h-9l18 28H14l18-28h-9l16-24h-9z" fill="#23875a"/><path d="M50 8l20 26h-9l16 24h-9l18 28H50z" fill="#186845"/><path d="M50 0l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill="#ffc928"/>${oyne(60, 11)}${smil(69, 8)}<circle cx="33" cy="78" r="4" fill="#e3202f"/><circle cx="66" cy="79" r="4" fill="#ffc928"/><circle cx="58" cy="42" r="4" fill="#e3202f"/>`],
  ['Stjerna', '#22366e', `<path d="M50 5l14 28 31 5-22 22 5 32-28-15-28 15 5-32L5 38l31-5z" fill="#ffc928"/><path d="M50 5l14 28 31 5-22 22 5 32-28-15z" fill="#f2a916"/>${oyne(50, 11)}${kinn(59, 19)}${smil(60, 8)}`],
  ['Julekatten', '#8a1f33', `<path d="M18 44L18 10l24 16zM82 44V10L58 26z" fill="#332a45"/><path d="M24 32V20l10 8zM76 32V20l-10 8z" fill="#e58a96"/><circle cx="50" cy="56" r="35" fill="#40365a"/><path d="M62 23a35 35 0 010 66 42 42 0 000-66z" fill="#332a45"/><g fill="#b9e35a"><ellipse cx="35" cy="52" rx="8" ry="9"/><ellipse cx="65" cy="52" rx="8" ry="9"/></g><g fill="#1c1430"><ellipse cx="35" cy="52" rx="2.6" ry="7"/><ellipse cx="65" cy="52" rx="2.6" ry="7"/></g><path d="M45 65h10l-5 6z" fill="#e58a96"/><path d="M50 71q-8 9-14 2M50 71q8 9 14 2M6 62l20 3M6 74l20-3M94 62l-20 3M94 74l-20-3" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`],
  ['Pinnekjøttet', '#3a8fb0', `<g fill="#fff"><circle cx="28" cy="34" r="15"/><circle cx="50" cy="25" r="17"/><circle cx="72" cy="34" r="15"/><circle cx="24" cy="56" r="14"/><circle cx="76" cy="56" r="14"/></g><ellipse cx="17" cy="50" rx="12" ry="7" fill="#4a3f55"/><ellipse cx="83" cy="50" rx="12" ry="7" fill="#3a3044"/><path d="M28 46q0-12 22-12t22 12q0 46-22 46T28 46z" fill="#5a4d68"/><g fill="#fff"><circle cx="39" cy="54" r="8"/><circle cx="61" cy="54" r="8"/></g>${oyne(55, 11)}<path d="M44 72h12l-6 6z" fill="#e58a96"/>${smil(80, 6)}`],
  ['Lutefisken', '#c79a1e', `<path d="M70 50l26-22q-4 22 0 44z" fill="#6d93a8"/><ellipse cx="44" cy="50" rx="40" ry="27" fill="#a9cbd8"/><path d="M4 50a40 27 0 0080 0q-40 16-80 0z" fill="#d9ebf0"/><path d="M36 25q14-16 28 4z" fill="#6d93a8"/><path d="M52 36q12 14 0 28" fill="none" stroke="#6d93a8" stroke-width="3.5"/><circle cx="26" cy="43" r="8" fill="#fff"/><circle cx="25" cy="44" r="4.5" fill="#1c1430"/><path d="M8 60q9 6 17 0" fill="none" stroke="#1c1430" stroke-width="3" stroke-linecap="round"/>`],
  ['Appelsinen', '#2c6b4a', `<circle cx="50" cy="55" r="36" fill="#f78f1e"/><path d="M62 21a36 36 0 010 68 44 44 0 000-68z" fill="#e2740f"/><path d="M50 20q4-16 24-14-4 18-24 14z" fill="#2e9e56"/><g fill="#6b3512"><circle cx="30" cy="36" r="3.4"/><circle cx="43" cy="31" r="3.4"/><circle cx="57" cy="31" r="3.4"/><circle cx="70" cy="36" r="3.4"/><circle cx="28" cy="76" r="3.4"/><circle cx="72" cy="76" r="3.4"/></g>${oyne(54, 13)}${kinn(65, 22)}${smil(65, 10)}`],
];
// Portrettet er laget av de samme modellene som står på TV-en. figurTegning er den enkle strektegningen, for leker som tegner hodene selv.
export const figur = i => { i = FIGURER[i] ? +i : 0; return `<img class="fig" src="/portrett-${i}.webp" width="256" height="256" alt="${FIGURER[i][0]}" draggable="false">`; };
export const figurTegning = i => { const f = FIGURER[i] || FIGURER[0]; return `<svg class="fig" viewBox="-8 -8 116 116" role="img" aria-label="${f[0]}"><circle cx="50" cy="50" r="58" fill="${f[1]}"/>${f[2]}</svg>`; };

const F = [
  '<path d="M50 6l13 28 31 4-23 21 6 31-27-15-27 15 6-31L6 38l31-4z"/>',
  '<path d="M50 90C10 60 4 44 8 28 14 8 40 8 50 28 60 8 86 8 92 28c4 16-2 32-42 62z"/>',
  '<path d="M50 4l24 32H64l20 28H70l16 20H58v12H42V84H14l16-20H16l20-28H26z"/>',
  '<g fill="none" stroke="currentColor" stroke-width="11" stroke-linecap="round"><path d="M50 8v84M14 29l72 42M86 29L14 71"/></g>',
];
export const form = i => `<svg class="form" viewBox="0 0 100 100" fill="currentColor" aria-hidden="true">${F[i % 4]}</svg>`;

// Strikkemønster: hver maske er en V, som på en ekte genser.
const MONSTER = [
  '....x.......x...',
  '...xxx.....x.x..',
  'x.xxxxx.x.x...x.',
  '.xxx.xxx.x..o..x',
  'xxx.o.xxx..ooo..',
  '.xxx.xxx.x..o..x',
  'x.xxxxx.x.x...x.',
  '...xxx.....x.x..',
  '....x.......x...',
];
export function strikk(bunn, x, o, m = 12) {
  let d = { x: '', o: '', b: '' };
  const B = MONSTER[0].length, H = MONSTER.length + 2;
  for (let r = 0; r < H; r++) for (let k = 0; k < B; k++) {
    const t = MONSTER[r - 1]?.[k] || '.', X = k * m, Y = r * m, h = m / 2;
    d[t === '.' ? 'b' : t] += `M${X + .6} ${Y}l${h - .9} ${h * .9}v${h + 1}l${-h + .9} ${-h * .9}zM${X + m - .6} ${Y}l${-h + .9} ${h * .9}v${h + 1}l${h - .9} ${-h * .9}z`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${B * m}" height="${H * m}"><path d="${d.b}" fill="#000" opacity=".12"/><path d="${d.x}" fill="${x}"/><path d="${d.o}" fill="${o}"/></svg>`;
  return `${bunn} url("data:image/svg+xml,${encodeURIComponent(svg)}") center/auto 100% repeat-x`;
}

// Åpningen av showet: når spiller nummer i av n presenteres, i sekunder fra start. Samme klokke på TV-en, i 3D og på mobilen.
export const APNING = 12, apningTid = (i, n) => 4.8 + i * Math.min(.8, 4.4 / n);

export function kobleTil(sti, ved) {
  let ws, ferdig = false, vent = 500, sist = 0;
  const adr = `${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}${sti}`;
  const aapne = () => {
    ws = new WebSocket(adr);
    ws.onopen = () => { vent = 500; ved.nett?.(true); };
    ws.onmessage = e => { sist = Date.now(); ved.melding(JSON.parse(e.data)); };
    ws.onclose = e => {
      if (e.code >= 4000) { ferdig = true; return ved.slutt?.(e.code, e.reason); }
      if (ferdig) return;
      ved.nett?.(false); setTimeout(aapne, vent); vent = Math.min(5000, vent * 1.7);
    };
  };
  aapne();
  // Mobiler kan kutte forbindelsen i dvale uten å si fra.
  let skjult = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) skjult = Date.now();
    else if (Date.now() - skjult > 4000 && ws.readyState === 1) ws.close();
  });
  return { send: m => ws.readyState === 1 && (ws.send(JSON.stringify(m)), true), stopp: () => { ferdig = true; ws.close(); } };
}
export const formSvg = i => `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 100 100" fill="#fff" color="#fff">${F[i]}</svg>`;

// Hvor lenge TV, 3D-scene og mobil holder på svaret før det avsløres. Alle tre regner likt, så gledeshoppet kommer samtidig.
export const kastTid = (i, n) => .6 + i * Math.min(.5, 3.2 / Math.max(1, n));
export const spenn = S => S.fase !== 'fasit' ? 0 : S.type === 'snoball' ? kastTid(S.fasit.kast.length - 1, S.fasit.kast.length) + .9 : (S.spor?.spenn ?? { quiz: 1.4, sant: 1.2, flertall: 1.4, finale: 2.8, bloff: 1.8, naermest: 1, lykke: 2.1, husk: 1.1 }[S.type]) || 0;
