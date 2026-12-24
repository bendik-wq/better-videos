// Felles for teksten på TV-en, 2D-utgaven, 3D-scenen og mobilen: hva tallene fra serveren betyr, hvor banene står, og tegningene av de tre valgene.
import { TID, LAD, KAST, DUKK } from './regler.js';
export const dekod = q => ({ p: [q[0], q[1]], b: [q[2], q[3]], tr: [q[4], q[5]], dk: [q[6], q[7]], klar: [q[8] & 1, q[8] >> 1 & 1], fe: q[9], fikk: q[10], mistet: q[11], x: q[12], dob: [q[13] & 1, q[13] >> 1 & 1], tt: [q[14], q[15]], sum: [q[16], q[17]], tap: [q[18], q[19]] });
export const KULL = { navn: 'Kullnissen', fig: 12, pid: 0 };
export const hvem = (S, pid) => S.spillere.find(p => p.pid === pid) || (pid ? { navn: 'Noen', fig: 0, pid } : KULL);
export const tidel = ms => (ms / 1000).toFixed(2).replace('.', ','); // reaksjonstiden i sekunder, på norsk
// I første runde får hvert par et nærbilde. -1 er oversiktsbildet. Er det mange par, ser vi alle på én gang.
export function vises(m, om = m.om) { const n = m.d.length, t = TID.intro[0] - om; if (m.f !== 'i' || m.r || n > 4) return -1; const hver = [2300, 1500, 1080, 830][n - 1], i = Math.floor((t - 120) / hver); return t < 120 ? 0 : i < n ? i : -1; }
// Hvor banene står når det er n av dem, sett ovenfra. En bane er 9,1 bred og 4,8 dyp. Den øverste på poengtavla kommer først, og en ufullstendig rad står fremst.
// Hver rad bakover står et TRINN høyere, som på en tribune, så ingen står i veien for noen.
export const TRINN = 3;
export function rutenett(n) {
  const kol = n < 2 ? 1 : n < 5 ? 2 : n < 10 ? 3 : n < 13 ? 4 : 5, rad = Math.ceil(n / kol), s = kol < 4 ? 1 : kol < 5 ? .92 : .76, dx = 10.9 * s, dz = 6.4 * s, hoy = r => Math.max(0, rad - 1 - r) * TRINN * s;
  const b = Array.from({ length: n }, (_, i) => { const r = Math.floor(i / kol), ir = Math.min(kol, n - r * kol); return { x: (i - r * kol - (ir - 1) / 2) * dx, y: hoy(r), z: (r - (rad - 1) / 2) * dz, r }; });
  // Startlysene står i mellomrommet mellom kolonnene, nede foran kanten av den bakerste raden (eller i den raden, hvis raden foran ikke er full).
  const full = n % kol === 0, r = rad < 2 ? 0 : rad === 2 && !full ? 0 : 1, z = n === 1 ? -3.9 : (r - (rad - 1) / 2) * dz - (r ? dz * .36 : 0), x = kol % 2 ? [-dx / 2, dx / 2] : [0], lys = n === 1 ? [[0, z, .82, 0]] : x.map(q => [q, z, (kol % 2 ? .95 : 1.05) * s, hoy(r)]);
  return { n, kol, rad, s, dx, dz, b, lys, bx: ((kol - 1) * dx + 9.1 * s) / 2, bz: ((rad - 1) * dz + 4.8 * s) / 2, topp: hoy(0) };
}
// Tegningene av de tre valgene. De samme bildene står på knappene og dukker opp over hodene på TV-en.
export const VALG = {
  [KAST]: { navn: 'Kast', farge: '#d3213a', lys: '#ff5a70', hint: 'Treffer den som lader', svg: '<g fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"><path d="M9 36h25" opacity=".55"/><path d="M5 53h23"/><path d="M12 70h20" opacity=".55"/></g><circle cx="64" cy="53" r="30" fill="#f4f8ff"/><path d="M37 66a30 30 0 0 0 57-13c0-3 0-6-1-8-5 21-31 30-56 21z" fill="#b4c7f0"/><circle cx="54" cy="41" r="5.5" fill="#fff"/><circle cx="66" cy="36" r="3" fill="#dbe6ff"/><circle cx="59" cy="58" r="3" fill="#c9d7f6"/>' },
  [LAD]: { navn: 'Lad', farge: '#2467cf', lys: '#5ba4ff', hint: 'Lag en snøball', svg: '<g fill="#b4c7f0"><circle cx="28" cy="70" r="22"/><circle cx="72" cy="70" r="22"/><circle cx="50" cy="34" r="22"/></g><g fill="#f4f8ff"><path d="M7 68a21 21 0 0 1 41 0c-2 12-12 17-21 17S9 80 7 68z"/><path d="M51 68a21 21 0 0 1 41 0c-2 12-12 17-21 17s-18-5-20-17z"/><path d="M29 32a21 21 0 0 1 41 0c-2 12-12 17-21 17s-18-5-20-17z"/></g><g fill="#fff"><circle cx="42" cy="25" r="4"/><circle cx="20" cy="60" r="4"/><circle cx="64" cy="60" r="4"/></g><circle cx="82" cy="24" r="16.500" fill="#ffc93c"/><path d="M82 15v18M73 24h18" stroke="#1c1430" stroke-width="6.500" stroke-linecap="round"/>' },
  [DUKK]: { navn: 'Dukk', farge: '#17794c', lys: '#3fd08c', hint: 'Gjem deg bak borgen', svg: '<path d="M28 50c-1-24 10-33 23-33s24 9 23 33z" fill="#d3213a"/><circle cx="51" cy="14" r="8.500" fill="#fff"/><rect x="23" y="37" width="56" height="13" rx="6.500" fill="#fff"/><circle cx="41" cy="56" r="4.600" fill="#171226"/><circle cx="61" cy="56" r="4.600" fill="#171226"/><path d="M31 50h40v14H31z" fill="#ffcfa3"/><circle cx="42" cy="57" r="4.200" fill="#171226"/><circle cx="60" cy="57" r="4.200" fill="#171226"/><g fill="#eef4ff" stroke="#8fa9dd" stroke-width="2.500"><rect x="4" y="62" width="29" height="17" rx="5"/><rect x="36" y="62" width="29" height="17" rx="5"/><rect x="68" y="62" width="28" height="17" rx="5"/><rect x="4" y="80" width="14" height="16" rx="5"/><rect x="21" y="80" width="28" height="16" rx="5"/><rect x="52" y="80" width="28" height="16" rx="5"/><rect x="83" y="80" width="13" height="16" rx="5"/></g>' },
};
export const tegning = (v, ekstra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" ${ekstra}>${VALG[v].svg}</svg>`;
