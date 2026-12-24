// Plantene i «Hagen»: frøene og tegningene. Brukes av serveren (reglene i src/hage.js), mobilen og TV-en.
// vann: ganger den må vannes før den er moden. poeng: det høsten gir. biter: det en voksen kjøttetende plante tar hver gang den får vann.
export const FRO = {
  karse: { navn: 'Karse', kort: 'Karse', den: 'karsen', vann: 2, poeng: 140 },
  gulrot: { navn: 'Gulrot', kort: 'Gulrot', den: 'gulrota', vann: 3, poeng: 230 },
  stjerne: { navn: 'Julestjerne', kort: 'Stjerne', den: 'julestjerna', vann: 4, poeng: 320 },
  bonne: { navn: 'Bønnestengel', kort: 'Bønne', den: 'bønnestengelen', vann: 6, poeng: 540 },
  kjott: { navn: 'Kjøttetende plante', kort: 'Kjøtteter', den: 'den kjøttetende planten', vann: 3, poeng: 0, biter: 70 },
};
// Det dyrene er gode til i hagen, i samme rekkefølge som DYR i leker/felles/dyr/dyr.js. Selve reglene står i src/hage.js.
export const EVNE = ['Jager alle tyver fra planten din', 'Kommer aldri tomhendt hjem', 'Lister seg forbi dyr som passer på', 'Tyver må dele byttet med deg', 'Annenhver tyv snur av lukta', 'Tisser på planten, så den vokser ekstra', 'Finner mest av alle i fjøset', 'Finner litt ekstra i skogen'];
export const STEDER = { skog: ['Skogen', 'trygt'], fjos: ['Fjøset', '0 til 150'], nabo: ['Naboens hage', 'stjel 100'] };
const POTT = { karse: ['#fff8e6', '#f6dfb4', '#cfa565', '#e8455a'], gulrot: ['#8fc0ff', '#3f7fe0', '#224a9c', '#ffffff'], stjerne: ['#fff0a8', '#ffc433', '#c97a0c', '#c4203a'], bonne: ['#cf9cff', '#9355d6', '#54268c', '#ffd257'], kjott: ['#ffb27a', '#e06a35', '#8f3512', '#fff3dc'] };
const r1 = x => Math.round(x * 10) / 10;

// Verdenen er 120 bred og 170 høy. Potta står på y = 166, jorda er på y = 110, og planten vokser oppover fra (60, 108). Bønnestengelen går rett ut av bildet.
const ov = (id, a, b, c, v = 'x1="0" y1="0" x2="1" y2=".3"') => `<linearGradient id="${id}" ${v}><stop offset="0" stop-color="${a}"/><stop offset=".5" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient>`;
const GRO = ov('hgB', '#b6ef7c', '#4fbf4f', '#1d7d42'), MORK = ov('hgM', '#6fd06a', '#2b9450', '#125c36');
const strek = (d, f, w) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// Et rundt blad som vokser ut fra (x, y): l lang, b bred, r grader. spiss: 0 rund, 1 spiss.
const blad = (x, y, l, b, r, f = 'url(#hgB)', aare = '#ffffff55', spiss = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${r1(r)})"><path d="M0 0C${r1(-b)} ${r1(-l * .28)} ${r1(-b * (1 - spiss * .45))} ${r1(-l * (.86 - spiss * .1))} 0 ${r1(-l)}C${r1(b * (1 - spiss * .45))} ${r1(-l * (.86 - spiss * .1))} ${r1(b)} ${r1(-l * .28)} 0 0z" fill="${f}"/>${aare ? strek(`M0 ${r1(-l * .14)}V${r1(-l * .72)}`, aare, r1(Math.max(1.2, b * .16))) : ''}</g>`;
const kule = (x, y, r, f) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${f}"/>`;
const glimt = (x, y, s) => `<path class="hglimt" d="M${x} ${y - s}q${r1(s * .16)} ${r1(s * .84)} ${s} ${s}q${r1(-s * .84)} ${r1(s * .16)} ${-s} ${s}q${r1(-s * .16)} ${r1(-s * .84)} ${-s} ${-s}q${r1(s * .84)} ${r1(-s * .16)} ${s} ${-s}z" fill="#fff6c9"/>`;

function ansikt(humor) {
  const oye = x => humor === 'sov' ? strek(`M${x - 6} 139q6 5 12 0`, '#1c1430', 3) : humor === 'jubel' ? strek(`M${x - 6} 141q6 -9 12 0`, '#1c1430', 3.6) : `${kule(x, 138, 6.4, '#1c1430')}${kule(x + 2.1, 135.4, 2.4, '#fff')}${kule(x - 2.2, 140.6, 1.1, '#ffffffaa')}`;
  const munn = { sov: strek('M56 149q4 3 8 0', '#1c1430', 2.6), glad: strek('M53 147q7 7 14 0', '#1c1430', 3), jubel: '<path d="M50 145h20q-1 12-10 12t-10-12z" fill="#1c1430"/><path d="M54.500 153q5.500-4 11 0-2 4-5.500 4t-5.500-4z" fill="#f0705f"/>', trist: strek('M53 152q7-7 14 0', '#1c1430', 3) }[humor];
  return `${oye(47)}${oye(73)}${munn}<g fill="#ff5a5a" opacity=".42"><ellipse cx="37.500" cy="147" rx="5" ry="3.600"/><ellipse cx="82.500" cy="147" rx="5" ry="3.600"/></g>${humor === 'trist' ? '<path class="htaare" d="M80 142q5 7 0 10-5-3 0-10z" fill="#8fd6ff"/>' : ''}`;
}
function potte(fro, humor) {
  const [a, b, c, p] = POTT[fro], id = 'hgp-' + fro, pynt = {
    karse: strek('M33 129.500h54', p, 5), stjerne: `${strek('M33 129.500h54', p, 6)}<path d="M60 129.500l-11-6v12zM60 129.500l11-6v12z" fill="${p}"/>${kule(60, 129.500, 3.600, '#ff6a7d')}`,
    gulrot: [36, 48, 60, 72, 84].map(x => kule(x, 129.500, 2.500, p)).join(''), bonne: [38, 49, 60, 71, 82].map(x => `<path d="M${x} 126l1.300 2.500 2.800.4-2 2 .5 2.800-2.600-1.300-2.600 1.300.5-2.800-2-2 2.800-.4z" fill="${p}"/>`).join(''), kjott: strek('M33 131l6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4', p, 2.800) }[fro];
  return `<defs>${ov(id, a, b, c)}</defs><ellipse cx="60" cy="166" rx="34" ry="4.500" fill="#0004"/><path d="M29 120h62l-6.500 40q-1.200 7-8.500 7H44q-7.300 0-8.500-7z" fill="url(#${id})"/>${pynt}<path d="M36 126l5 32" stroke="#fff" stroke-opacity=".38" stroke-width="5" stroke-linecap="round"/>${ansikt(humor)}`;
}
const kantFoer = '<ellipse cx="60" cy="110" rx="37" ry="8" fill="#3a1f12"/><ellipse cx="60" cy="111.500" rx="33" ry="6" fill="#5b3420"/>';
const kantEtter = fro => { const id = 'hgp-' + fro; return `<path d="M22 110q0 12 38 12t38-12v7q0 11-38 11T22 117z" fill="url(#${id})"/><path d="M27 117q8 5 20 6.500" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3.500" stroke-linecap="round"/>`; };

// --- Plantene. Hver funksjon får steget og gir [bak potta sin kant, toppen av planten på y] ---
const spire = (h = 12) => strek(`M60 110q-1-${r1(h / 2)} 0-${h}`, '#8fdc62', 4) + blad(60, 110 - h, 13, 6, -52) + blad(60, 110 - h, 13, 6, 52);
const TEGN = {
  karse(s) {
    if (!s) return [[[42, 108], [53, 111], [68, 107], [78, 110]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="2.100" fill="#e0a860"/>`).join('') + spire(9), 90];
    const n = s === 1 ? 9 : 19, h = s === 1 ? 21 : 46; let ut = '';
    for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, rad = i % 3, x0 = 60 + u * 27, x = 60 + u * (s === 1 ? 33 : 43), y = 110 - h * (1 - u * u * .42) * (.74 + ((i * 7) % 5) * .065) - rad * 1.5, r = s === 1 ? 5.4 : 7.2; ut += strek(`M${r1(x0)} 111Q${r1(x0)} ${r1((110 + y) / 2)} ${r1(x)} ${r1(y)}`, rad ? '#a8e58a' : '#d3f5b4', 2.6) + `<g fill="${['#58c94f', '#7be060', '#3fae48'][rad]}"><ellipse cx="${r1(x - r * .62)}" cy="${r1(y)}" rx="${r1(r * .8)}" ry="${r1(r * .62)}" transform="rotate(28 ${r1(x)} ${r1(y)})"/><ellipse cx="${r1(x + r * .62)}" cy="${r1(y)}" rx="${r1(r * .8)}" ry="${r1(r * .62)}" transform="rotate(-28 ${r1(x)} ${r1(y)})"/></g>` + kule(x - r * .5, y - r * .28, r * .22, '#e9ffd2'); }
    return [ut, 108 - h];
  },
  gulrot(s) {
    if (!s) return ['<path d="M44 111q16-14 32 0z" fill="#6d4026"/>' + spire(12), 84];
    const h = [0, 26, 40, 46][s], y0 = [0, 108, 100, 66][s], n = [0, 3, 5, 7][s]; let topp = '';
    for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, L = h * (1 - Math.abs(u) * .22), x = 60 + u * (14 + s * 7), y = y0 - L; topp += strek(`M${r1(60 + u * 5)} ${y0}Q${r1(60 + u * 9)} ${r1(y0 - L * .6)} ${r1(x)} ${r1(y)}`, '#2f9a4a', 4); for (let j = 1; j < 5; j++) { const t = .3 + j * .175, px = 60 + u * (5 + (9 + s * 7) * t * t), py = y0 - L * t, r = (3.6 + s * .9) * (1.25 - t * .45); topp += kule(px - r * .75, py, r, j % 2 ? '#43b758' : '#5fd066') + kule(px + r * .75, py - 1, r, j % 2 ? '#5fd066' : '#36a44e'); } topp += kule(x, y, 3.4 + s * .5, '#8be876'); }
    const rot = s === 1 ? '' : s === 2 ? '<path d="M42 112q0-13 18-13t18 13z" fill="url(#hgO)"/>' + strek('M50 105q5-2 9-2', '#ffd9a0', 2.6) : `<path d="M36 114q-3-28 4-39 5-9 20-9t20 9q7 11 4 39z" fill="url(#hgO)"/>${strek('M39 88q7 3 14 1M81 80q-6 3-12 2M80 98q-7 3-14 1M40 103q5 2 10 1', '#c95a0c', 2.8)}${strek('M45 80q2-7 9-8', '#ffe0ad', 4)}`;
    return [ov('hgO', '#ffc06a', '#ff8a1e', '#d2570a') + rot + topp, y0 - h];
  },
  stjerne(s) {
    if (!s) return [spire(13), 84];
    const h = [0, 26, 44, 54, 60][s], y = 110 - h; let ut = strek(`M60 112Q57 ${r1(110 - h / 2)} 60 ${y}`, '#2f8f4a', 6);
    const par = [[.3, 26, 11, 66], [.62, 30, 13, 58], [.9, 26, 12, 44]].slice(0, s === 1 ? 1 : s === 2 ? 2 : 3); for (const [t, l, b, r] of par) ut += blad(59, 110 - h * t, l + s, b, -r, 'url(#hgM)', '#a9e8a0', .6) + blad(61, 110 - h * t, l + s, b, r, 'url(#hgB)', '#dcffc4', .6);
    if (s < 3) return [ut + blad(60, y + 2, 17, 7, -20, 'url(#hgB)', '#dcffc4', .6) + blad(60, y + 2, 17, 7, 22, 'url(#hgM)', '#a9e8a0', .6), y - 14];
    const ring = (n, l, b, f, a, v0) => Array.from({ length: n }, (_, i) => blad(60, y, l, b, v0 + i * 360 / n, f, a, .85)).join('');
    ut += s === 3 ? ring(5, 21, 8, 'url(#hgR)', '#ffb3b0', 0) + kule(60, y, 4.5, '#ffd257') : ring(6, 44, 14, 'url(#hgR2)', '#ff7a80', 30) + ring(6, 35, 12.500, 'url(#hgR)', '#ffb3b0', 0) + ring(5, 19, 8, '#ff7f86', '', 18) + [[0, 0], [5.500, 1], [-5, 2], [1, -5.500], [0, 5.800], [5, -4]].map(([a, b]) => kule(60 + a, y + b, 3.4, '#ffd257') + kule(59.2 + a, y - .9 + b, 1.2, '#fff6c9')).join('');
    return [ov('hgR', '#ff8a8f', '#ee2f45', '#b3122c') + ov('hgR2', '#f0485c', '#c81a34', '#7f0b20') + ut, y - (s === 3 ? 20 : 42)];
  },
  bonne(s) {
    const h = [0, 26, 50, 76, 104, 142, 186][s], y = 110 - h; if (!s) return ['<ellipse cx="60" cy="106" rx="11" ry="7.500" fill="#9fe070" transform="rotate(-14 60 106)"/><ellipse cx="57" cy="103.500" rx="4.500" ry="2" fill="#e6ffd0" transform="rotate(-14 57 103)"/>' + strek('M62 101q2-10 9-9t3 7', '#6fd05a', 4), 88];
    const x = t => 60 + Math.sin(t * h / 15) * (4 + t * 5), sti = (f, d) => { let p = ''; const n = Math.max(4, Math.round(h / 8)); for (let i = 0; i <= n; i++) { const t = i / n; p += `${i ? 'L' : 'M'}${r1(120 - x(t) * f - (1 - f) * 60 + d)} ${r1(111 - h * t)}`; } return p; };
    let ut = strek(sti(1, 0), '#1d7d42', 11) + strek(sti(-1, 0), '#2fa050', 9) + strek(sti(1, -2.5), '#8fe070', 3.6); const n = Math.floor(h / 21);
    for (let i = 0; i < n; i++) { const t = (i + .8) / (n + .5), v = i % 2 ? 1 : -1, yy = 111 - h * t; ut += blad(60 + v * 4, yy, 25 + s, 13, v * (58 + i * 5 % 14), i % 3 ? 'url(#hgB)' : 'url(#hgM)', '#dcffc4', .25); if (s > 3 && i % 2 === (s > 4 ? 0 : 1)) ut += `<g transform="translate(${60 - v * 15} ${r1(yy + 2)}) rotate(${v * 18})"><path d="M0-3v5" stroke="#1d7d42" stroke-width="3"/><rect x="-4.800" y="0" width="9.600" height="${s === 6 ? 25 : 17}" rx="4.800" fill="${s === 6 ? 'url(#hgG)' : '#7fdc62'}"/>${s === 6 ? kule(-.6, 6, 2.5, '#fff6c9') + kule(-.6, 12.500, 2.5, '#fff6c9') + kule(-.6, 19, 2.5, '#fff6c9') : ''}</g>`; }
    ut += strek(`M60 ${y + 4}q-2-13 9-13t8 9-9 4`, '#6fd05a', 5) + blad(60, y + 6, 20, 9, -42);
    return [ov('hgG', '#fff0a0', '#ffc22e', '#cf8208') + ut, y - 10];
  },
  kjott(s) {
    if (!s) return ['<ellipse cx="60" cy="104" rx="14" ry="11" fill="url(#hgK)"/>' + kule(54, 100, 2.6, '#7a2f8f') + kule(66, 102, 2.1, '#7a2f8f') + strek('M57 94q-1-7 5-8', '#4fbf4f', 4) + ov('hgK', '#d9f58a', '#8fcf3e', '#3f8a2a'), 86];
    const R = [0, 17, 25, 36][s], h = [0, 30, 46, 62][s], cy = 110 - h, cx = 60 + s * 1.5, gap = [0, 0, .34, .62][s];
    let ut = strek(`M60 113Q${46 - s * 3} ${r1(110 - h * .45)} ${r1(cx)} ${r1(cy + R * .5)}`, '#2b9450', 6 + s) + strek(`M59 112Q${44 - s * 3} ${r1(110 - h * .45)} ${r1(cx - 2)} ${r1(cy + R * .5)}`, '#8fe070', 2.4) + blad(58, 109, 24 + s * 5, 10 + s * 1.5, -70, 'url(#hgM)', '#a9e8a0', .6) + blad(62, 109, 24 + s * 5, 10 + s * 1.5, 68, 'url(#hgB)', '#dcffc4', .6);
    const tann = (n, opp) => Array.from({ length: n }, (_, i) => { const u = (i + .5) / n * 2 - 1, x = cx + u * R * .86, b = R * .125, y0 = cy + (opp ? -1 : 1) * R * gap * (1 - u * u * .55) * .82, l = R * (.3 - Math.abs(u) * .08) * (opp ? 1 : -1); return `<path d="M${r1(x - b)} ${r1(y0)}L${r1(x)} ${r1(y0 + l)}L${r1(x + b)} ${r1(y0)}z" fill="#fffbe9" stroke="#fffbe9" stroke-width="2" stroke-linejoin="round"/>`; }).join('');
    const g = R * gap, kjeve = o => `<path d="M${r1(cx - R)} ${r1(cy)}Q${r1(cx)} ${r1(cy + o * g * 2)} ${r1(cx + R)} ${r1(cy)}Q${r1(cx + R * 1.12)} ${r1(cy + o * R * 1.18)} ${r1(cx)} ${r1(cy + o * R * 1.06)}Q${r1(cx - R * 1.12)} ${r1(cy + o * R * 1.18)} ${r1(cx - R)} ${r1(cy)}z" fill="url(#hgK)"/>`;
    ut += s === 1 ? kule(cx, cy, R, 'url(#hgK)') + strek(`M${r1(cx - R * .82)} ${cy + 3}l5.600-4 5.600 4 5.600-4 5.600 4 5.200-4`, '#fffbe9', 2.600) : `<ellipse cx="${cx}" cy="${cy}" rx="${r1(R * .97)}" ry="${r1(R * .86)}" fill="#a3163a"/><ellipse cx="${cx}" cy="${r1(cy + g * .75)}" rx="${r1(R * .5)}" ry="${r1(R * .3)}" fill="#ff6f8a"/>${kjeve(1)}${kjeve(-1)}${tann(6, 0)}${tann(6, 1)}`;
    ut += [[-.62, -.72, .12], [.1, -.92, .1], [.66, -.62, .13], [-.52, .8, .12], [.42, .84, .1]].map(([a, c, r]) => kule(cx + a * R * .9, cy + c * R * .9, R * r, '#7a2f8f')).join('');
    const oy = cy - R * (s === 1 ? .42 : .98), od = R * .4, or = R * (s === 1 ? .2 : .29); ut += [-1, 1].map(v => s === 1 ? strek(`M${r1(cx + v * od - 4)} ${r1(oy)}q4 4 8 0`, '#1c1430', 2.6) : `${kule(cx + v * od, oy, or * 1.22, '#6fbf36')}${kule(cx + v * od, oy, or, '#fff')}${kule(cx + v * od + 1.2, oy + 1, or * .56, '#1c1430')}${kule(cx + v * od + 2.4, oy - 1, or * .2, '#fff')}`).join('');
    return [ov('hgK', '#d9f58a', '#8fcf3e', '#3f8a2a') + ut, cy - R - 8];
  },
};

// Fargene slås opp med id, og en id i et skjult bilde virker ikke. Derfor får hver plante sine egne.
let nr = 0; const egne = svg => { nr++; return svg.replace(/(id="|url\(#)([\w-]+)/g, (_, a, b) => `${a}${b}_${nr}`); };
// plante('stjerne', 2) er en SVG-tekst med planten i steg 2 av 4. bitt: noen har spist av den. fro = null gir en tom potte.
export function plante(fro, steg = 0, { bitt = false, humor = '' } = {}) {
  const tom = !FRO[fro], f = tom ? 'karse' : fro, maks = FRO[f].vann, s = tom ? 0 : Math.max(0, Math.min(maks, steg | 0)), [inni, topp] = tom ? ['', 100] : TEGN[f](s), id = `hgbit-${f}${s}`;
  const h = humor || (tom ? 'glad' : bitt ? 'trist' : s === maks ? 'jubel' : s ? 'glad' : 'sov'), by = Math.max(topp + 9, -70), bx = f === 'bonne' ? 80 : f === 'gulrot' && s === 3 ? 84 : 60 + 11 + s * 5;
  const maske = bitt ? `<mask id="${id}" maskUnits="userSpaceOnUse" x="-40" y="-120" width="200" height="300"><path d="M-40-120h200v300h-200z" fill="#fff"/><g fill="#000">${[[0, -11, 9], [-6.500, 1, 10], [-1, 13, 9], [10, 0, 14]].map(([a, b, r]) => `<circle cx="${bx + a}" cy="${r1(by + b)}" r="${r}"/>`).join('')}</g></mask>` : '';
  return egne(`<svg class="hplante h-${f}" viewBox="0 0 120 170" role="img" aria-label="${tom ? 'Tom potte' : `${FRO[f].navn}, ${s} av ${maks}`}" style="overflow:visible">${tom ? '' : `<defs>${GRO}${MORK}</defs>`}${maske}${kantFoer}<g class="hvekst"${bitt ? ` mask="url(#${id})"` : ''}>${inni}</g>${bitt ? `<g fill="#7be060"><circle cx="${bx + 14}" cy="${r1(Math.min(100, by + 26))}" r="2.600"/><circle cx="${bx + 20}" cy="${r1(Math.min(104, by + 34))}" r="1.900"/></g>` : ''}${potte(f, h)}${kantEtter(f)}${bitt ? '<g transform="rotate(-24 88 124)"><rect x="76" y="119" width="24" height="10" rx="5" fill="#ffd9b0"/><rect x="83.500" y="119" width="9" height="10" fill="#f0b98a"/></g>' : ''}${!tom && s === maks && !bitt ? glimt(14, 88, 8) + glimt(106, 72, 10) + glimt(f === 'karse' ? 30 : 98, Math.max(16, topp - 4), 6) : ''}</svg>`);
}

// --- Stedene dyret kan sendes til, og vannkanna ---
const GRAN = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="-6" width="8" height="12" rx="2" fill="#7a4a26"/><path d="M0-62l15 22h-7l14 19h-8l13 18h-54l13-18h-8l14-19h-7z" fill="#2f9a5c" stroke="#2f9a5c" stroke-width="5" stroke-linejoin="round"/><path d="M0-62l15 22h-7l14 19h-8l13 18H0z" fill="#1c6f45" stroke="#1c6f45" stroke-width="5" stroke-linejoin="round"/><path d="M-9-47q9-22 18 0-4.500-4-9 0t-9 0z" fill="#fff"/></g>`;
const STED = {
  skog: `<ellipse cx="50" cy="88" rx="44" ry="8" fill="#e9f1ff"/>${GRAN(24, 86, .9)}${GRAN(78, 86, .82)}${GRAN(51, 90, 1.25)}`,
  fjos: '<ellipse cx="50" cy="88" rx="46" ry="8" fill="#e9f1ff"/><path d="M14 46h72v42H14z" fill="#d8323f"/><path d="M50 46h36v42H50z" fill="#b3202f"/><path d="M8 48L24 22h52l16 26z" fill="#8b5a34" stroke="#8b5a34" stroke-width="5" stroke-linejoin="round"/><path d="M8 48L24 22h52l16 26z" fill="#fff" transform="translate(0 -5)" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path d="M34 88V62q0-4 4-4h24q4 0 4 4v26z" fill="#5a1420"/><path d="M34 60l32 28M66 60L34 88M34 59h32v29H34z" fill="none" stroke="#ffe9c9" stroke-width="4"/><circle cx="50" cy="36" r="7" fill="#ffd257"/>',
  nabo: `<ellipse cx="50" cy="88" rx="46" ry="8" fill="#e9f1ff"/><path d="M34 74Q28 52 34 40M66 74q4-16 0-26" fill="none" stroke="#2f9a4a" stroke-width="5" stroke-linecap="round"/>${[0, 72, 144, 216, 288].map(v => `<ellipse cx="34" cy="21" rx="7" ry="10" fill="#ff7ad9" transform="rotate(${v} 34 32)"/><ellipse cx="66" cy="33" rx="6" ry="9" fill="#ffc928" transform="rotate(${v} 66 43)"/>`).join('')}<circle cx="34" cy="32" r="6" fill="#ffd257"/><circle cx="66" cy="43" r="5" fill="#c4560c"/><g fill="#fff8ea" stroke="#c9a87a" stroke-width="2" stroke-linejoin="round">${[10, 26, 42, 58, 74].map(x => `<path d="M${x} 90V62l7-7 7 7v28z"/>`).join('')}<rect x="5" y="68" width="90" height="7" rx="3"/></g>`,
  hjem: '<ellipse cx="50" cy="88" rx="44" ry="8" fill="#e9f1ff"/><path d="M18 88V52L50 26l32 26v36z" fill="#e06a35"/><path d="M50 26l32 26v36H50z" fill="#b84a1c"/><path d="M10 56L50 20l40 36" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 88V72a16 16 0 0132 0v16z" fill="#4a1e10"/>',
};
export const sted = s => `<svg viewBox="0 0 100 100" aria-hidden="true">${STED[s] || STED.hjem}</svg>`;
export const draape = '<svg class="hdraape" viewBox="0 0 40 50" aria-hidden="true"><path d="M20 3q16 20 16 30a16 15 0 01-32 0Q4 23 20 3z" fill="#4db4ff"/><path d="M20 3q16 20 16 30a16 15 0 01-16 15z" fill="#2387e0"/><path d="M12 32q0 8 7 9" fill="none" stroke="#e3f5ff" stroke-width="4" stroke-linecap="round"/></svg>';
