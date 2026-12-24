// Teksten, lydene og 2D-utgaven av skrotflåten. Det meste er felles for byggelekene og ligger i felles/skrot/tvfelles.js.
import { lagTv } from '../felles/skrot/tvfelles.js';
import { vann } from './bane.js';
import { R, kommet, regnTurer } from './regi.js';
let sistM = null, sistT = 0, runde = 0, tak = []; // vannet i 2D-utgaven må vite hvilket sekund vi er på
const naa = () => { const m = sistM; if (!m) return 0; const s = (performance.now() - sistT) / 1000; return m.f === 'klar' ? -Math.max(0, m.om / 1000 - s) : m.f === 'fly' ? m.ft / 1000 + Math.min(s, .16) : 21.5 + s; };
const MERKER = [[78, n => `${n} seiler forbi badstua. Noen vinker!`], [138, n => `${n} har tatt igjen MF Pinnekjøtt!`], [204, n => `Oi! Noe stort og grønt følger etter ${n}!`], [262, n => `${n} møter verdens største badeand!`], [352, n => `${n} har seilt ut av kartet!`], [436, n => `Neste stopp for ${n}: Shetland!`]];
const felles = lagTv({
  R, bygg: ['Bygg en båt av skrot!', 'Stjel én del og skru videre!'], klar: 'Den som kommer lengst, vinner!', avgang: 'Sjøsett!', min: 200, meterPer: 2, rekord: 320, tenning: 'bjelle', vann2d: true, bakke2d: x => vann(x, naa()) + .9,
  regn(d, m) { if (m !== sistM) { sistM = m; sistT = performance.now(); } runde = m.r; return regnTurer(d, m); }, kommet,
  vant: (n, m) => m > 0 ? `${n} seilte lengst: ${m} meter!` : 'Ingen kom seg fra brygga!',
  hendelse(h, p, navn, del, si, l) {
    if (h[1] !== 'synk') return false; const m = Math.round(l.find(q => q[0] === p)?.[1] || 0);
    si(h[0] < 3 ? `${navn} gikk rett til bunns!` : m > 150 ? `${navn} sank med stil etter ${m} meter!` : ['Blubb! Der gikk', 'Glugg glugg! Der sank', 'Mann over bord hos'][Math.floor(h[0] * 7) % 3] + ` ${navn}, etter ${m} meter!`, 'skrot-plask', null, p, h[0] < 3 ? 2.5 : 2); return true;
  },
  fly(m, u, l, si, S, hj) {
    const navn = p => hj.spiller(p)?.navn || ''; si.en('plask' + m.r, null, 'skrot-plask'); for (const p of tak.splice(0)) si(`${navn(p)} tar et kjempepadletak!`, 'skrot-skrens', null, p, 1.5);
    const ute = l.filter(q => !q[2]), [p, v] = l[0]; if (l.length > 2 && ute.length === 1) si.en('sist' + m.r, ute[0][0] === p ? `${navn(p)} er alene igjen på fjorden, og leder!` : `${navn(ute[0][0])} er den eneste som fortsatt flyter!`, null, null, ute[0][0], 2);
    for (const [g, t] of MERKER) if (v > g && !(l[0][2])) si.en('g' + g + m.r, t(navn(p)), g === 204 ? 'oi' : null, null, p, 1.8);
    if (u > 20) { const f = l.filter(q => q[2] && !q[3]).length; if (f) si.en('tid' + m.r, f === l.length ? 'Tida er ute, og alle flyter ennå!' : 'Tida er ute!', 'gong', null, null, 3); }
  },
  rampe2d(c, X, Y, s) { c.fillStyle = '#7b5030'; c.fillRect(X(-16), Y(1), 13 * s, .5 * s); c.fillStyle = '#4a2e1c'; for (const x of [-15, -11, -7.4, -3.8]) c.fillRect(X(x), Y(.6), .45 * s, 4 * s); },
});
export default {
  ...felles,
  ramme(m, S, hj) { const h = m.h || []; for (const x of h) if (x.t === 'turbo') tak.push(x.p); tak = tak.slice(-3); return felles.ramme({ ...m, h: h.filter(x => x.t !== 'turbo') }, S, hj); },
  // Et halvt gjennomsiktig lag med vann foran flåtene, så man ser hvor dypt de ligger
  tegn2d(c, W, H, m, S, hj, dt, siden) {
    felles.tegn2d(c, W, H, m, S, hj, dt, siden); const K = hj.minne.sk?.kam; if (S.fase === 'fasit' || !K || !m || !['klar', 'fly', 'vis'].includes(m.f)) return; const u = naa(), vei = d => { c.beginPath(); for (let i = 0; i <= 70; i++) { const x = K.x + (i / 70 - .5) * W / K.s; c.lineTo(i / 70 * W, H / 2 - (vann(x, u) + d - K.y) * K.s); } };
    vei(0); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); const g = c.createLinearGradient(0, H * .4, 0, H); g.addColorStop(0, '#2a86c899'); g.addColorStop(1, '#0c2c60ee'); c.fillStyle = g; c.fill(); vei(0); c.strokeStyle = '#e8f6ff'; c.lineWidth = Math.max(2, K.s * .14); c.stroke();
  },
};
