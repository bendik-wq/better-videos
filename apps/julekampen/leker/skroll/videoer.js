// Alle småvideoene på NisseSnutt. En video er en linje: bruker, tekst, bakgrunn og tingene i bildet.
// En ting er «navn x y størrelse bevegelse fargevri», målt i prosent av en firkantet scene. f0–f12 er figurene, fS er spilleren som nevnes,
// d<dyr>0 og d<dyr>1 er dyrene (trist og flott), t:ORD er store bokstaver, og resten er tegningene i TING.
import { tilf } from './felles.js';

const o = (x, y, r = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#1c1430"/><circle cx="${x + 1.4}" cy="${y - 1.5}" r="${r * .36}" fill="#fff"/>`, smil = (x, y, b = 8) => `<path d="M${x - b} ${y}q${b} ${b} ${b * 2} 0" fill="none" stroke="#1c1430" stroke-width="3" stroke-linecap="round"/>`;
const strek = (d, f, b = 6) => `<path d="${d}" fill="none" stroke="${f}" stroke-width="${b}" stroke-linecap="round" stroke-linejoin="round"/>`, fl = (d, f) => `<path d="${d}" fill="${f}"/>`, sirk = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const HJ = 'M50 88C12 60 6 44 10 29 16 10 40 10 50 29 60 10 84 10 90 29 94 44 88 60 50 88z';
export const HJERTESVG = `<svg viewBox="0 0 100 100" aria-hidden="true"><path class="hv" d="${HJ}"/></svg>`;
export const TOMMEL = `<svg viewBox="0 0 100 100" aria-hidden="true">${fl('M31 84V40Q31 5 50 5t19 35v44z', '#ffc9a3')}${fl('M54 5q15 2 15 35v44H58V40Q58 16 54 5z', '#f0a87c')}${fl('M39 34q0-21 11-21t11 21v4H39z', '#fff0e6')}${strek('M37 56q13 5 26 0', '#d98a5e', 3)}<rect x="24" y="76" width="52" height="24" rx="7" fill="#d8202f"/><rect x="20" y="69" width="60" height="14" rx="7" fill="#fff"/></svg>`;
export const LUE = `<svg viewBox="0 0 100 100" aria-hidden="true">${fl('M12 72Q18 10 62 12q26 4 30 38l-12 2q-4-16-14-18l22 38z', '#e8343f')}${fl('M62 12q26 4 30 38l-12 2q-4-16-14-18z', '#a81424')}<rect x="6" y="66" width="86" height="19" rx="9.5" fill="#fff"/>${sirk(86, 52, 10, '#fff')}</svg>`;
const TING = {
  lue: LUE.slice(LUE.indexOf('>') + 1, -6), hjerte: `<path d="${HJ}" fill="#ff3d57"/><path d="M20 36q2-12 14-12" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>`, stjerne: fl('M50 4l14 29 32 4-23 22 6 32-29-16-29 16 6-32L4 37l32-4z', '#ffd24a') + fl('M50 4l14 29 32 4-23 22 6 32-29-16z', '#f2a916'),
  briller: fl('M2 34h96v9H2z', '#22181c') + fl('M6 38h40v12q0 18-20 18T6 50zM54 38h40v12q0 18-20 18T54 50z', '#22181c') + fl('M12 43h12l-8 15zM60 43h12l-8 15z', '#ffffff80'),
  skaal: fl('M4 44h92q-4 44-46 44T4 44z', '#fff8ea') + fl('M50 88q42 0 46-44H78q-4 38-28 44z', '#dcd0b8') + `<ellipse cx="50" cy="44" rx="46" ry="11" fill="#c9d98a"/>` + strek('M18 42q8-8 16 0t16 0 16 0 16 0', '#8fae4a', 5) + fl('M8 58h84l-3 8H11z', '#d8202f'),
  ost: fl('M8 38l56-14 28 14v40L38 94 8 78z', '#b9722d') + fl('M8 38l56-14 28 14-54 13z', '#dda05a') + fl('M8 38l30 13v43L8 78z', '#96551c') + `<g transform="translate(2 4)">${o(54, 62)}${o(76, 57)}${strek('M56 76q10 6 19-5', '#1c1430', 3)}</g>`,
  hovel: fl('M44 2h12v36H44z', '#a5672f') + fl('M28 36h44l-8 58H36z', '#e6ecf6') + fl('M58 36h14l-8 58H54z', '#b9c4d8') + fl('M36 62h28v6H36z', '#22181c'),
  lefse: fl('M4 56Q20 20 52 22t44 34Q80 84 48 82 14 82 4 56z', '#f2deb6') + fl('M96 56Q80 84 48 82q30-6 34-46 10 8 14 20z', '#d9bd86') + sirk(30, 46, 5, '#c79a5a') + sirk(52, 38, 4, '#c79a5a') + sirk(66, 58, 6, '#c79a5a') + sirk(40, 66, 5, '#c79a5a') + sirk(20, 58, 3, '#c79a5a'),
  vaffel: [0, 1, 2, 3, 4].map(i => `<g transform="rotate(${i * 72} 50 50)">${fl('M50 50Q28 32 32 14q8-14 18 0 10-14 18 0 4 18-18 36z', '#e2a24c')}${strek('M40 14v22M50 14v34M60 14v22M36 24h28M42 36h16', '#b8752a', 3)}</g>`).join(''),
  sokk: fl('M30 4h38v46l22 17q9 15-8 22-16 5-28-6L30 64z', '#d8202f') + fl('M58 4h10v46l22 17q9 15-8 22l-6 1q10-8 0-18L58 54z', '#a81424') + fl('M28 2h42v13H28z', '#fff') + fl('M30 24h38v6H30zM30 38h38v6H30z', '#ffc928'),
  kopp: strek('M74 48q18-2 17 13T70 78', '#a81424', 9) + fl('M12 36h64v36q0 22-22 22H34q-22 0-22-22z', '#e8343f') + fl('M62 36h14v36q0 22-22 22 8-6 8-22z', '#b81a2c') + `<ellipse cx="44" cy="36" rx="32" ry="9" fill="#6b3a1e"/>` + sirk(34, 33, 8, '#fff') + sirk(52, 34, 8, '#ffdfe6') + fl('M44 54l4 9 10 1-7 7 2 9-9-5-9 5 2-9-7-7 10-1z', '#fff8ea'),
  heis: `<rect x="2" y="2" width="96" height="96" rx="5" fill="#5a6684"/><rect x="8" y="10" width="84" height="88" fill="#ffe9b8"/>${fl('M8 78h84v20H8z', '#c9a86a')}`, dorblad: `<rect width="100" height="100" fill="#aab6d0"/><rect x="9" y="6" width="82" height="88" rx="4" fill="#94a1bf"/><rect x="42" y="6" width="16" height="88" fill="#b9c5dc"/>`,
  pakke: fl('M8 34h84v60H8z', '#1d8a5b') + fl('M64 34h28v60H64z', '#146a45') + fl('M4 26h92v16H4z', '#2aa36b') + fl('M42 26h16v68H42z', '#ffc928') + fl('M50 26Q26 26 22 10 34-2 50 26 66-2 78 10 74 26 50 26z', '#ffc928') + fl('M50 26Q38 22 34 14 42 8 50 26 58 8 66 14 62 22 50 26z', '#d98c06'),
  gryte: fl('M12 42h76v32q0 20-20 20H32q-20 0-20-20z', '#3d4f78') + fl('M68 42h20v32q0 20-20 20z', '#2c3a5c') + fl('M6 36h88v11H6z', '#6278a8') + fl('M0 50h14v9H0zM86 50h14v9H86z', '#6278a8'), ild: fl('M50 2q30 30 28 60 0 34-28 34T22 62q0-16 10-24 2 14 10 16Q38 26 50 2z', '#ff7a1a') + fl('M50 44q16 18 16 32 0 18-16 18T34 76q0-14 16-32z', '#ffd24a'),
  royk: `<g fill="#fff" opacity=".8">${sirk(38, 72, 18, '#fff')}${sirk(58, 48, 22, '#fff')}${sirk(42, 22, 15, '#fff')}</g>`, gulrot: strek('M50 26L32 6M50 26V2M50 26L68 6', '#2e9e56', 8) + fl('M28 28q22-12 44 0L50 98z', '#f7902a') + fl('M50 23q12 0 22 5L50 98z', '#dc6e10') + strek('M38 44h10M52 58h8M46 74h6', '#b85708', 4),
  potet: fl('M16 42Q28 12 60 20t28 40-30 30-42-10-8-26 8-12z', '#d2a566') + fl('M88 60q0 30-30 30t-42-10q48 10 60-44 10 8 12 24z', '#b3844a') + sirk(30, 38, 3, '#96682f') + sirk(66, 76, 3, '#96682f') + sirk(74, 40, 2.5, '#96682f') + o(40, 50, 5) + o(62, 50, 5) + strek('M44 66h14', '#1c1430', 3),
  ski: `<g transform="rotate(20 50 50)">${fl('M26 6q10-6 14 8l2 82H30z', '#e8343f')}${fl('M58 6q10-6 14 8l2 82H62z', '#2f7bea')}${fl('M29 50h13v7H29zM61 50h13v7H61z', '#ffc928')}</g>`, mikrofon: sirk(50, 26, 23, '#aab6d0') + strek('M34 16l32 22M30 28l26 18M46 6l24 18', '#7886a6', 3) + fl('M32 44h36l-7 52H39z', '#22181c') + fl('M34 50h32v7H34z', '#ffc928'),
  bolle: sirk(50, 50, 46, '#d79a55') + strek('M50 52q8-10 16 2t-10 24-34-10 10-44 50 8 2 52', '#7a4420', 8) + sirk(34, 24, 3, '#fff') + sirk(70, 30, 3, '#fff') + sirk(78, 64, 3, '#fff') + sirk(24, 66, 3, '#fff'), spark: strek('M4 92h80q12 0 9-14', '#22181c', 6) + strek('M30 90V18M30 18H16M30 54h40v36M30 30l36 24', '#b87436', 8) + fl('M30 48h44v9H30z', '#e8343f'),
  foner: fl('M16 14h50q26 0 26 20T66 54H16z', '#ff6fb5') + sirk(66, 34, 11, '#e0539a') + fl('M2 18h18v32H2z', '#22181c') + fl('M50 50h22l9 46H58z', '#e0539a'), and: `<ellipse cx="44" cy="70" rx="40" ry="25" fill="#ffc928"/>` + sirk(64, 34, 25, '#ffd95c') + fl('M85 30l15 7-15 9z', '#f28322') + o(70, 28, 5) + fl('M18 62q20-16 34 2-14 22-34-2z', '#e0a010'),
  bolge: fl('M0 40q12-26 25 0t25 0 25 0 25 0v60H0z', '#2f7bea') + fl('M0 58q12-20 25 0t25 0 25 0 25 0v42H0z', '#1f5cc0'), disko: strek('M50 0v12', '#fff', 3) + sirk(50, 54, 42, '#aab6d0') + `<g stroke="#fff" stroke-width="2.4" fill="none" opacity=".85"><ellipse cx="50" cy="54" rx="16" ry="42"/><ellipse cx="50" cy="54" rx="32" ry="42"/><path d="M8 54h84M13 34h74M13 74h74M26 19h48M26 89h48"/></g>` + fl('M22 38h12v12H22z', '#ff7ad9') + fl('M56 58h12v12H56z', '#ffd24a') + fl('M40 22h12v10H40z', '#5ff0a8') + fl('M66 36h12v12H66z', '#5ab0ff'),
  noter: strek('M36 72V20l42-10v52', '#fff', 7) + `<ellipse cx="26" cy="74" rx="13" ry="10" fill="#fff"/><ellipse cx="68" cy="64" rx="13" ry="10" fill="#fff"/>`, krone: fl('M6 32l22 22L50 12l22 42 22-22-9 56H15z', '#ffc928') + fl('M14 76h72v12H14z', '#d98c06') + sirk(6, 30, 6, '#fff2c0') + sirk(50, 11, 7, '#e8343f') + sirk(94, 30, 6, '#fff2c0'),
  stol: fl('M20 4h11v92H20zM69 52h11v44H69z', '#8a5a34') + fl('M20 46h60v13H20z', '#b87436') + fl('M31 10h34v9H31zM31 28h34v9H31z', '#a5672f') + fl('M62 4h9v44h-9z', '#a5672f'), ballong: strek('M50 80q-8 8 0 18', '#fff', 3) + fl('M50 2q34 0 34 38 0 28-34 40-34-12-34-40Q16 2 50 2z', '#e8343f') + fl('M42 86l8-8 8 8z', '#a81424') + `<ellipse cx="36" cy="26" rx="7" ry="12" fill="#ffffff80"/>`,
  lyn: `<path d="M60 2L12 58h28l-10 40 56-60H56z" fill="#ffe14a" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>`, knekk: `<rect x="6" y="18" width="88" height="66" rx="8" fill="#cf9a55"/><rect x="6" y="74" width="88" height="10" rx="5" fill="#a87434"/>` + [24, 40, 56, 72].flatMap(x => [32, 48, 64].map(y => sirk(x + y % 5, y, 3.4, '#9a662a'))).join(''), graf: strek('M6 6v88h88', '#fff', 5) + strek('M16 80l22-22 16 12 30-46', '#3fe08c', 9) + fl('M92 10l-4 28-20-14z', '#3fe08c'),
  tann: fl('M2 60h96v14H2z', '#2f7bea') + fl('M4 36h30v26H4z', '#fff') + fl('M4 36h30v8H4z', '#8fe3ff'), saks: strek('M30 34l54 58M70 34L16 92', '#c3cde2', 8) + `<g fill="none" stroke="#e8343f" stroke-width="9"><circle cx="22" cy="20" r="15"/><circle cx="78" cy="20" r="15"/></g>`, dor: fl('M0 0h100v100H0z', '#7a1a26') + fl('M6 4h88v96H6z', '#c4303e') + fl('M16 10h30v36H16zM54 10h30v36H54zM16 54h30v38H16zM54 54h30v38H54z', '#a5222f') + sirk(84, 52, 5, '#ffc928'),
  haug: fl('M0 100Q8 44 34 48 48 14 70 44q26-2 30 56z', '#fff') + fl('M100 100q-4-58-30-56 14 20 0 56z', '#d3e0f8'), stovel: fl('M24 4h36v56l32 14q8 6 6 20H24z', '#3a3f63') + fl('M24 86h74v10H24z', '#1c1430') + fl('M22 2h40v14H22z', '#fff'), kniv: fl('M44 54h14v44H44z', '#7a4a26') + fl('M44 54V14Q56 0 58 20v34z', '#dfe6f2'), ball: sirk(50, 50, 46, '#fff') + fl('M50 4a46 46 0 0140 24L50 50zM90 72a46 46 0 01-40 24V50zM10 72a46 46 0 010-44l40 22z', '#e8343f'),
  parfyme: fl('M40 4h20v14H40z', '#ffc928') + fl('M36 18h28v10H36z', '#d98c06') + `<rect x="16" y="28" width="68" height="66" rx="14" fill="#ffb3cf"/>` + fl('M16 58h68v22q0 14-14 14H30q-14 0-14-14z', '#ff7aa8') + fl('M50 48l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z', '#fff'), suger: strek('M66 60Q90 56 84 26T54 10', '#22181c', 8) + fl('M40 2h20v14H40z', '#5a6684') + `<rect x="6" y="50" width="66" height="36" rx="18" fill="#e8343f"/>` + sirk(22, 88, 10, '#22181c') + sirk(58, 88, 10, '#22181c') + sirk(30, 66, 9, '#ffc928'),
  tube: fl('M22 20h56l-8 58H30z', '#a9cbd8') + fl('M18 8h64v14H18z', '#6d93a8') + fl('M38 78h24v18H38z', '#e8343f') + `<ellipse cx="48" cy="46" rx="16" ry="10" fill="#fff"/>` + fl('M60 46l12-9v18z', '#fff') + o(42, 45, 2.6), toffel: fl('M4 62q2-30 34-30 14 0 22 14l32 14q8 6 6 22H6q-4-8-2-20z', '#8a4bc4') + fl('M4 74h94v12H4z', '#4a2478') + sirk(36, 40, 12, '#fff') + fl('M70 20h14v36H70z', '#a5672f') + fl('M66 14h22v9H66z', '#7a4420'),
  paraply: strek('M50 46v40q0 10 10 10t10-8', '#7a4a26', 6) + `<path fill-rule="evenodd" d="M4 50Q8 6 50 6t46 44q-8-8-15 0-8-8-15 0-8-8-16 0-8-8-16 0-7-8-15 0-7-8-15 0zM44 28a9 9 0 1018 0 9 9 0 10-18 0z" fill="#2f7bea"/>`, glass: fl('M20 8h60l-8 86H28z', '#cfe6ff80') + strek('M20 8l8 86h44l8-86', '#fff', 5) + strek('M32 74h36', '#ffffff90', 3), fjern: `<rect x="28" y="2" width="44" height="96" rx="12" fill="#22181c"/>` + sirk(50, 18, 8, '#e8343f') + [0, 1, 2, 3].flatMap(r => [0, 1].map(c => sirk(41 + c * 18, 38 + r * 14, 5, r === 1 ? '#ffc928' : '#aab6d0'))).join(''),
  snoball: sirk(50, 50, 44, '#fff') + fl('M50 6a44 44 0 010 88 56 56 0 000-88z', '#cfdcf2') + sirk(34, 36, 4, '#e6eefc') + sirk(44, 66, 5, '#e6eefc'), usynlig: `<path d="M12 72Q18 10 62 12q26 4 30 38l-12 2q-4-16-14-18l22 38zM6 66h86v19H6z" fill="none" stroke="#fff" stroke-width="3.5" stroke-dasharray="8 7" stroke-linecap="round"/>`,
  straaler: `<g fill="#fff" opacity=".2">${Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} 50 50)" d="M50 50L44-20h12z"/>`).join('')}</g>`, spiral: Array.from({ length: 5 }, (_, i) => `<path d="M50 50q${10 + i * 4}-30 0-${44 + i * 2}" transform="rotate(${i * 72} 50 50)" fill="none" stroke="#ffc928" stroke-width="8" stroke-linecap="round" opacity=".85"/><path d="M50 50q${10 + i * 4}-30 0-${44 + i * 2}" transform="rotate(${i * 72 + 36} 50 50)" fill="none" stroke="#ff5aa8" stroke-width="8" stroke-linecap="round" opacity=".85"/>`).join(''),
};
// Fargene bak: øverst, nederst
const BUNN = { natt: ['#3b4cc0', '#0d1240'], rod: ['#f0475c', '#7b0a1d'], gronn: ['#35b57a', '#0c4a30'], gul: ['#ffc05a', '#c2501a'], lilla: ['#a566e0', '#3a1670'], hav: ['#3fc8d4', '#0e4f66'], rosa: ['#ff9cc2', '#a8265f'], brun: ['#c98a55', '#5a2f17'], sno: ['#b9d2ff', '#4f6fc0'], mint: ['#8fe0b4', '#1f7a5c'], mork: ['#3a3260', '#0b0818'] };
export const VIDEOER = [
  ['bestemor_bitten', 'Når bestemor finner filteret', 'rosa', 'f7 50 54 74 vugg|briller 50 46 62 snurr|stjerne 12 20 14 puls|stjerne 88 26 12 puls'],
  ['reven_smaker', 'Rev prøver surkål for første gang', 'gronn', 'drev0 48 46 88 rist|skaal 70 84 40'],
  ['brunosten', 'Verden sett fra en brunost', 'gul', 'ost 50 62 72 skjelv|hovel 52 22 46 hugg'],
  ['nissen_privat', 'Fem ting nissen ikke forteller deg', 'rod', 'f0 44 56 74 vugg|t:5 84 26 34 puls'],
  ['ribbe_i_takt', 'Danseutfordring: ribbedansen', 'lilla', 'disko 50 12 30 snurr3|dgris1 50 60 84 dans|noter 12 36 20 sprett|noter 88 44 18 sprett'],
  ['borettslaget', 'Elg i heis', 'mork', 'heis 50 50 100|delg1 50 56 80 vugg|dorblad 27 54 42x88 dorv|dorblad 73 54 42x88 dorh'],
  ['lefsekongen', 'Slik bretter du en lefse på 0,2 sekunder', 'gul', 'lefse 50 54 88 brett'],
  ['lang_historie', 'Del 47 av 312', 'natt', 'f3 46 58 72 titt|t:47 82 22 34 puls'],
  ['sur_katt', 'Katten bestemte seg for nei', 'hav', 'dkatt0 36 50 84 dytt|kopp 82 54 32 fallut'],
  ['pingvin_paa_tur', 'Pingvin på glatta', 'sno', 'f5 50 56 62 skli'],
  ['snomann_nr_2', 'Badstue for snømenn. Første kunde!', 'rod', 'f2 50 56 74 smelt|ild 14 82 30 blaff|ild 86 82 30 blaff'],
  ['lutefisken', 'Lutefisken svarer på kritikken', 'hav', 'f10 42 48 78 snakk|mikrofon 80 72 44 vugg'],
  ['kanin_kan', 'Det tok meg tre år å lære dette', 'mint', 'pakke 54 82 30|dkanin1 50 46 72 hoppover'],
  ['gulrot_pro', 'Så høyt kan en gulrot hoppe', 'natt', 'gulrot 46 56 62 hopp|t:Hepp! 80 18 22 puls'],
  ['potet', 'Potet. Vent til slutten!', 'brun', 'potet 50 58 72'],
  ['morgengrisen', 'Morgenrutinen til en marsipangris', 'rosa', 'f4 50 50 80 vugg|tann 56 74 54 puss'],
  ['grana_live', 'Grana fikk ny frisyre', 'gronn', 'f6 48 56 80 vugg|saks 84 24 36 klipp'],
  ['sau_og_penger', 'Sauen forklarer renta', 'mork', 'graf 62 38 74|f9 28 68 56 snakk'],
  ['knekkelyd', 'Lyden av knekkebrød i ti timer', 'brun', 'knekk 50 54 76 rist|t:Knas! 24 16 24 puls|t:Knas! 78 90 20 puls'],
  ['kokk_kaare', 'Kjøkkentips: ikke gjør dette', 'rod', 'ild 50 32 60 blaff|gryte 50 74 68 rist|royk 82 16 34 stig'],
  ['hunden', 'Hund hører ordet «tur»', 'mint', 'dhund1 46 56 88 hopp|t:TUR? 80 14 26 puls'],
  ['hunden', 'Hund hører ordet «bad»', 'hav', 'dhund0 46 54 88 krymp|and 84 82 32 dupp'],
  ['pappa_fikser', 'Jeg skal bare sjekke sikringen', 'mork', 'f12 48 58 70 blunk|lyn 82 24 40 blunk'],
  ['skunk_parfymeri', 'Skunken lanserer egen parfyme', 'lilla', 'dskunk1 42 52 88 vugg|parfyme 86 70 34 rist|royk 84 34 36 stig'],
  ['piggfrid', 'Pinnsvin får ballong. Del 1 av 1', 'gul', 'dpinnsvin1 40 60 80 vugg|ballong 82 28 44 poff'],
  ['granas_kor', 'Slik synger du for ei gran', 'gronn', 'f6 50 60 72 dans|noter 14 26 24 sprett|noter 88 20 20 sprett'],
  ['innpakkeren', 'Jeg skulle bare pakke inn katten', 'rod', 'dkatt1 50 38 78 titt|pakke 50 78 64'],
  ['vaffeltesten', 'Vafler rangert etter hvor runde de er', 'rosa', 'vaffel 50 52 86 snurr3'],
  ['stoler_daglig', 'Stol. Bare en stol.', 'natt', 'stol 50 54 74 inn'],
  ['spark_og_fart', 'Slik parkerer du en spark', 'sno', 'haug 84 74 46|spark 42 60 66 krasj'],
  ['snomann_nr_2', 'Snømann møter hårføner', 'hav', 'f2 66 58 64 smelt|foner 18 42 48 rist'],
  ['bollefart', 'Kanelbolle på vei til jobb', 'gul', 'bolle 50 64 54 rull'],
  ['rein_i_revers', 'Reinen øver på å rygge', 'natt', 'f1 50 58 70 rygg|t:Pip! 18 16 24 blunk|t:Pip! 82 24 24 blunk'],
  ['nabokatten', 'Nabokatten vet noe', 'mork', 'dkatt0 50 52 96 inn'],
  ['elg_og_lue', 'Vi ga elgen en lue', 'mint', 'delg1 50 58 90 vugg|lue 62 14 34 fallpaa'],
  ['ski_for_alle', 'Første tur på ski', 'sno', 'ski 52 62 78 vugg|f5 50 48 56 tumle'],
  ['kull_og_kos', 'Kullnissen angrer ingenting', 'mork', 'f12 50 54 84 snakk'],
  ['and_i_fart', 'Badeand krysser havet', 'hav', 'and 50 40 62 dupp|bolge 50 84 150x46 bolg'],
  ['er_det_kake', 'Er denne støvelen en kake?', 'rosa', 'stovel 46 58 76 rist|kniv 80 28 46 hugg'],
  ['sokkeskuffen', 'Tre sokker. Ingen par.', 'natt', 'sokk 20 54 48 vugg|sokk 52 50 48 dans 120|sokk 82 56 48 vugg 220'],
  ['kanin_kan', 'Kanin teller til ti. Nesten.', 'gronn', 'dkanin1 40 56 82 hopp|t:7 82 20 36 puls|t:3 86 62 28 puls'],
  ['snomann_nr_2', 'Gulrot eller nese?', 'sno', 'f2 50 54 82|gulrot 50 60 36 snurr'],
  ['reven_ringer', 'Reven selger lodd. Igjen.', 'brun', 'dor 74 52 52x100|drev1 36 54 84 titt'],
  ['kakaotid', 'Kakao i sakte film', 'rod', 'royk 44 20 40 stig|kopp 52 62 72'],
  ['fjosfesten', 'Diskokule i fjøset', 'lilla', 'disko 50 14 36 snurr3|dgris1 28 64 60 dans|f9 76 66 48 hopp'],
  ['nissen_leter', 'Nissen glemte hvor han parkerte', 'natt', 'f0 50 56 74 sedeg|t:? 84 18 38 puls|t:? 16 26 30 puls'],
  ['appelsin_i_fokus', 'Appelsin skreller seg selv', 'gul', 'f11 50 54 80 snurr'],
  ['snorkelyden', 'Elg snorker. Ti av ti.', 'mork', 'delg0 44 58 88 pust|t:Zzz 82 16 30 stig'],
  ['stjerna_sitter', 'Hjelp, jeg sitter fast i en video', 'lilla', 'f7 50 54 66 dunk'],
  // De som er med i rommet
  ['nissesnutt_nytt', '{n} avslører alt', 'mork', 'straaler 50 50 130 snurr3|fS 44 54 74 snakk|mikrofon 82 74 42 vugg'],
  ['dansegulvet', '{n} danser som om ingen ser på', 'lilla', 'disko 50 12 30 snurr3|fS 50 60 72 dans|noter 12 34 20 sprett|noter 88 42 18 sprett'],
  ['morgenfuglen', 'Slik ser {n} ut før frokost', 'brun', 'fS 50 54 78 pust|t:Gjesp 80 14 20 stig'],
  ['bollefart', '{n} mot en kanelbolle', 'gul', 'fS 26 52 54 rist|t:mot 50 86 20 puls|bolle 76 54 50 rist'],
  ['husarbeid', 'Vi spurte {n} om vaskemaskinen', 'hav', 'fS 48 56 76 sedeg|t:? 84 18 40 puls'],
  ['vaffeltesten', '{n} skulle bare ha én vaffel til', 'rosa', 'fS 50 40 64 pust|vaffel 20 84 38|vaffel 52 88 38|vaffel 82 82 38'],
  ['sofaen', '{n} finner fjernkontrollen', 'rod', 'straaler 50 50 130 snurr3|fS 42 58 70 hopp|fjern 84 32 44 vugg'],
  ['fem_minutter', '{n} skal bare hvile øynene', 'natt', 'fS 48 58 74 pust|t:Zzz 82 16 30 stig'],
  ['hjelpelinja', '{n} har skjønt hvordan dette virker', 'mint', 'fS 50 54 80 oppned'],
  ['elg_og_lue', '{n} fikk elgens lue', 'gronn', 'fS 50 60 72 vugg|lue 50 20 52 fallpaa'],
];
const REKLAMER = [['Brunostparfyme', 'Lukt som en søndag', 'parfyme'], ['Et halvt par sokker', 'Perfekt for deg som mister den andre', 'sokk'], ['Støvklokka', 'Støvsuger og dørklokke i ett', 'suger'], ['Den usynlige lua', 'Ser du den ikke? Da virker den!', 'usynlig'], ['Lutefisk på tube', 'For deg som er på farten', 'tube'], ['Varmetøfler', 'Nå med egen pipe', 'toffel'], ['Paraply med hull', 'Mye lettere å bære', 'paraply'], ['Potet', 'Nå med skall!', 'potet'], ['Kjøp en stol', 'Få et stolbein til på kjøpet', 'stol'], ['Tørket vann', 'Bare tilsett vann', 'glass'], ['Snøball i abonnement', 'En ny hver mandag', 'snoball'], ['Lillebrorkontroll', 'Pauseknappen selges for seg', 'fjern']];
const GULL = ['katt', 'elg', 'kanin', 'rev', 'gris', 'pinnsvin', 'hund', 'skunk'], KOMM = ['Haha!', 'Dette er jo meg', 'Send til mormor!', 'Hvorfor ser jeg på dette?', 'Jeg griner!', 'Sånn er det hjemme også', 'Mer av dette!', 'Hvem lager sånt?', 'Klokka er kvart på ribbe', 'Best i test', 'Ikke vis dette til nissen', 'Jeg har sett den åtte ganger'];

const bilde = fil => `<img src="/${fil}.webp" alt="" draggable="false">`;
const scene = (ting, fig, k) => ting.split('|').map(t => {
  const [n, x, y, s, a = '', f = ''] = t.split(' '), [b, h = b] = s.split('x').map(Number);
  if (n.startsWith('t:')) { const o = n.slice(2), g = Math.min(b, (+x === 50 ? 86 : 56) / (o.length * .66)), q = Math.min(50, o.length * g * .36 + 1); return `<b class="ting tx ${a ? 'a-' + a : ''}" style="left:${Math.max(q, Math.min(100 - q, x))}%;top:${y}%;font-size:${Math.round(k * g / 100)}px"><i>${o}</i></b>`; } // teksten holder seg inne i bildet
  return `<i class="ting ${a ? 'a-' + a : ''}" style="left:${x - b / 2}%;top:${y - h / 2}%;width:${b}%;height:${h}%${f ? `;filter:hue-rotate(${f}deg)` : ''}">${n === 'fS' ? bilde('portrett-' + (+fig || 0)) : /^f\d+$/.test(n) ? bilde('portrett-' + n.slice(1)) : /^d[a-z]+[01]$/.test(n) ? bilde(`dyr-${n.slice(1, -1)}-${n.at(-1)}`) : `<svg viewBox="0 0 100 100"${h === b ? '' : ' preserveAspectRatio="none"'}>${TING[n]}</svg>`}</i>`;
}).join('');
// Videoen som er nummer i. t er slaget fra felles.js, sp er spillerne, k er scenens størrelse i bildepunkter.
export function kort(i, t, fro, sp, hj, k) {
  const r = n => tilf(fro + 77, i * 13 + n), vel = (l, n) => l[Math.floor(r(n) * l.length)], P = sp.length ? vel(sp, 1) : { navn: 'Naboen', fig: 3 }, Q = sp.length > 1 ? vel(sp.filter(p => p !== P), 2) : null;
  // Blandet stokk: ingen video kommer igjen før alle er vist
  const N = VIDEOER.length, steg = [7, 11, 13, 17, 19, 23][fro % 6], v = VIDEOER[(fro + i * steg) % N];
  const lag = (bruker, tekst, f, ting, ekstra = '', av = '') => ({ f: BUNN[f], html: `<div class="scene">${scene(ting, P.fig, k)}</div>${ekstra}<div class="bunn">${av}<b>@${bruker}</b><p>${tekst}</p></div>` });
  const knapp = `<button class="hj" aria-label="Lik">${HJERTESVG}<span>0</span></button>`;
  if (t === 'start') return lag('nissesnutt', 'Dytt videoen oppover med tommelen!', 'rod', 'straaler 50 50 140 snurr3|lue 50 26 56 vugg|t:NisseSnutt 50 72 17 puls');
  if (t === 'g') return lag('gullvideo', 'Gullvideo! Trykk på hjertet!', 'gul', `straaler 50 50 150 snurr3|d${vel(GULL, 3)}1 50 56 88 dans|krone 50 8 30 vugg|stjerne 10 40 18 puls|stjerne 90 30 16 puls`, knapp);
  if (t === 'r') { const [n, s, ting] = vel(REKLAMER, 4); return lag('reklame', `${n}. <small>${s}</small>`, ['hav', 'lilla', 'gronn'][Math.floor(r(5) * 3)], `straaler 50 50 130 snurr3|${ting} 50 54 72 vugg${ting === 'toffel' ? '|royk 80 14 28 stig' : ''}`, '<span class="rekl">Reklame</span><button class="kryss" aria-label="Lukk"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="18"/><path d="M13 13l14 14M27 13L13 27"/></svg></button>'); }
  if (t === 'k') return lag('hypnosekatten', 'Du blir svimmel nå …', 'mork', 'spiral 50 50 160 snurr|f8 50 54 72 hypno');
  if (t === 's') return lag('superflikk', 'Superflikk! De fem neste teller dobbelt', 'natt', 'straaler 50 50 150 snurr|lyn 50 52 86 puls|t:×2 84 82 40 puls');
  const komm = Q && r(6) < .4 ? `<span class="komm"><b>${hj.esc(Q.navn)}</b> ${vel(KOMM, 7)}</span>` : ''; return lag(v[0], v[1].replace('{n}', hj.esc(P.navn)), v[2], v[3], knapp, komm);
}
// Bildene hentes i den rekkefølgen de trengs, og beholdes, så ingen video kommer tom fram.
export function hentBilder(fro, sp, hj, slag) { const holdt = [], sett = new Set(); for (let i = 0; i < 130; i++) for (const [, f] of kort(i, i ? slag(fro, i) : 'start', fro, sp, hj, 300).html.matchAll(/src="([^"]+)"/g)) if (!sett.has(f)) { sett.add(f); const b = new Image(); b.src = f; holdt.push(b); } return holdt; }
