// Låta spilles her, planlagt litt fram i tid mot serverens klokke, så lyd, 3D-kuler og mobiler går i takt.
import { lagNoter, lagKlokke, lagForm, gang, MELODI, AKKORD, TONER, SLAG, TAKT, START, TAKTER, DEL, FARGE, LYS } from './felles.js';
const FRAM = 260;
// Alt som skal høres i ett halvslag (hs = 0, 1, 2 …), dt = sekunder til det skal klinge.
function halvslag(lyd, hs, dt) {
  const takt = hs >> 3, h = hs & 7, s = SLAG / 1000, ak = TONER[AKKORD[takt]], ref = takt >= DEL[1], siste = takt >= DEL[2]; if (takt >= TAKTER) return;
  for (const [b, n, l = 1] of MELODI[takt]) { const d = b * 2; if (d >= h && d < h + 1) { lyd.klokke(n, dt + (d - h) * s / 2, .5 + l * .4, .2); if (siste) lyd.klokke(n + 12, dt + (d - h) * s / 2, .4, .07); } }
  if (takt === TAKTER - 1) { if (h === 0) { for (const n of [36, 48, 64, 67, 84]) lyd.klokke(n, dt, 2, .13, n < 50 ? 'triangle' : 'sine'); lyd.stoy({ t: dt, l: 1.1, f: 5000, til: 9000, v: .13 }); } return; }
  lyd.stoy({ t: dt, l: h % 2 ? .035 : .06, f: 8200, v: h % 2 ? .05 : .1, q: 3 }); // dombjeller
  if (h === 0 || h === 4) { lyd.klokke(ak[0] - (h && takt % 2 ? 5 : 0), dt, .5, .24, 'triangle'); if (takt > 0) lyd.glid(48, 26, { t: dt, l: .13, v: .4, type: 'sine' }); }
  if (h === 2 || h === 6) { if (takt >= DEL[0]) for (const n of ak.slice(1)) lyd.klokke(n, dt, .16, .05, 'triangle'); if (ref) lyd.stoy({ t: dt, l: .13, f: 1900, til: 900, v: .22, q: .7 }); }
  if (siste && h === 7) lyd.glid(45, 28, { t: dt, l: .1, v: .26, type: 'sine' });
  if (takt === 1 && h % 2 === 0) lyd.klokke(h ? 84 : 91, dt, .12, .2); // teller inn: 1 2 3 4
  if (takt === 0 && h % 2 === 0) lyd.klokke([72, 76, 79, 84][h >> 1], dt, .7, .12);
  if ((takt === DEL[1] - 1 || takt === DEL[2] - 1) && h > 3) lyd.stoy({ t: dt, l: .1, f: 700 + h * 160, v: .1 + h * .03, q: .8 });
}
export default {
  musikk: false,
  spor: () => ({ topp: '<h2>Trykk når kula treffer bjella!</h2><div class="topprekke"></div><div class="kor"><span>Koret</span><u><i></i></u></div>', ned: '' }),
  klar(el, S, hj) {
    const M = hj.minne; M.klokke = lagKlokke(S.varighet - S.igjen); let neste = -1;
    const id = setInterval(() => {
      const s = hj.S; if (hj.minne !== M || s?.type !== 'bjeller' || s.fase !== 'spor') return clearInterval(id); if (s.pause || !M.mott || M.klokke.stille()) { neste = -1; return; }
      const t = M.klokke.tid(), hs = SLAG / 2; if (neste < 0 || Math.abs(START + neste * hs - t) > 900) neste = Math.max(0, Math.ceil((t - START) / hs));
      while (START + neste * hs < t + FRAM) { const dt = (START + neste * hs - t) / 1000; if (dt > -.06) halvslag(hj.lyd, neste, Math.max(0, dt)); neste++; }
    }, 45);
  },
  ramme(m, S, hj) {
    const M = hj.minne; if (!M.klokke) return; M.mott = 1; M.klokke.treff(m.t); const h2 = hj.q('.lektopp h2'), kor = hj.q('.lek-bjeller .kor'), tr = hj.q('.topprekke'); if (!h2 || !kor) return;
    const takt = Math.floor((m.t - START) / TAKT), txt = takt < DEL[0] + 2 ? 'Trykk når kula treffer bjella!' : takt >= DEL[1] - 1 && takt < DEL[1] + 1 ? 'Alle sammen: refrenget!' : takt >= DEL[2] - 1 && takt < DEL[2] + 1 ? 'En gang til, og nå går det unna!' : takt === TAKTER - 1 ? 'Siste kling!' : '';
    if (!M.flat) { M.flat = 1; tr.classList.toggle('flat', !hj.tre); } if (txt !== M.txt) { M.txt = txt; if (txt) h2.textContent = txt; h2.classList.toggle('vekk', !txt); }
    kor.classList.toggle('fest', !!m.fest); kor.querySelector('i').style.transform = `scaleX(${m.kor / 100})`; const kt = m.fest ? 'Koret synger!' : 'Koret'; if (M.kt !== kt) { M.kt = kt; kor.firstChild.textContent = kt; }
    const topp = Object.entries(m.p).filter(([, v]) => v[0] >= 4).sort((a, b) => b[1][0] - a[1][0]).slice(0, hj.tre ? 3 : txt ? 1 : 3), html = topp.map(([p, v]) => { const s = hj.spiller(p); return s ? `<div class="x${gang(v[0])}">${hj.figur(s.fig)}<span>${hj.esc(s.navn)}</span><b>${v[0]}</b></div>` : ''; }).join(''); if (html !== M.html) { M.html = html; tr.innerHTML = html; }
    for (const [p, v] of Object.entries(m.p)) { const f = (M.k ||= {})[p] || 0; if (f >= 20 && !v[0]) { const s = hj.spiller(p); if (s && m.t - (M.brutt || -9999) > 3000) { M.brutt = m.t; hj.stas(`${hj.figur(s.fig)}<span>${hj.esc(s.navn)}<b>Rekka på ${f} røk!</b></span>`, 'brutt'); } } M.k[p] = v[0]; }
    for (const [i, n] of m.tr) { M.treff ||= {}; M.treff[i] = (M.treff[i] || 0) + n; M.sla ||= [0, 0, 0, 0]; const l = (M.noter ||= lagNoter(S.spor.lek.speil))[i][1]; M.sla[l] = Math.min(1.5, M.sla[l] + .35 + n / S.spillere.length); }
    for (const h of m.h) if (h.t === 'fest') { hj.lyd.stoy({ l: 1.4, f: 2500, til: 9000, v: .2 }); [72, 76, 79, 84, 88].forEach((n, i) => hj.lyd.klokke(n, i * .05, 1.4, .1)); hj.stas('<span>Fullt kor!<b>+20 til alle som spiller</b></span>', 'gave'); }
  },
  tegn2d(c, W, H, m, S, hj, dt) {
    const M = hj.minne, slutt = S.fase === 'fasit', noter = M.noter ||= lagNoter(S.spor.lek.speil), former = M.former ||= [0, 1, 2, 3].map(i => lagForm(hj.form(i))), t = slutt || !M.klokke ? 1e6 : M.klokke.tid(), slag = Math.max(0, (t - START) / SLAG), sla = M.sla ||= [0, 0, 0, 0], fest = slutt || m?.fest, kor = slutt ? 1 : (m?.kor || 0) / 100;
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#0a0f2c'); g.addColorStop(1, fest ? '#3f4fae' : '#28327a'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const X0 = W / 2, YT = H * .27, YB = H * .8, y = u => { const a = 1 / (1 + Math.max(-.12, u) * 4.2); return YT + (YB - YT) * (a - .1923) / .8077; }, b = yy => H * (.12 + .5 * (yy - YT) / (YB - YT)), px = (l, yy) => X0 + (l - 2) * b(yy) / 2;
    for (let i = 0; i < 5; i++) { const w = H * (.09 + i * .045), yy = H * (.02 + i * .055); c.fillStyle = i % 2 ? '#1d7a52' : '#17694a'; c.beginPath(); c.moveTo(X0, yy - H * .02); c.lineTo(X0 + w, yy + H * .11); c.lineTo(X0 - w, yy + H * .11); c.fill(); }
    for (let i = 0; i < 20; i++) { const r = Math.floor(i / 4), pa = i / 20 < kor; c.fillStyle = pa ? '#ffd24a' : '#ffffff33'; c.beginPath(); c.arc(X0 + (i % 4 - 1.5) * H * (.055 - r * .009), H * (.29 - .055 * r), H * .008 * (pa ? 1.5 : 1), 0, 7); c.fill(); }
    for (let l = 0; l < 4; l++) { c.fillStyle = FARGE[l]; c.globalAlpha = .55 + sla[l] * .4; c.beginPath(); c.moveTo(px(l, YT), YT); c.lineTo(px(l + 1, YT), YT); c.lineTo(px(l + 1, H), H); c.lineTo(px(l, H), H); c.fill(); c.globalAlpha = 1; c.strokeStyle = '#cfe6ff'; c.lineWidth = 3; c.stroke(); }
    if (!slutt) { c.strokeStyle = '#fff5'; for (let i = Math.floor(slag); i < slag + 7; i++) { const yy = y((START + i * SLAG - t) / 2500); c.lineWidth = i % 4 ? 1 : 3; c.beginPath(); c.moveTo(px(0, yy), yy); c.lineTo(px(4, yy), yy); c.stroke(); } }
    c.fillStyle = '#fff'; c.fillRect(px(0, YB), YB - 4, b(YB) * 2, 8);
    if (!slutt) for (let i = noter.length; i--;) { const [n, l] = noter[i], u = (n - t) / 2500; if (u > 1 || u < -.06 || (M.treff?.[i] && u < .01)) continue; const yy = y(u), r = b(yy) * .17, x = px(l + .5, yy); c.fillStyle = LYS[l]; c.beginPath(); c.arc(x, yy - r * .4, r, 0, 7); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = r * .14; c.stroke(); c.fillStyle = c.strokeStyle = '#fff'; former[l](c, x, yy - r * .35, r * 1.2); }
    for (let l = 0; l < 4; l++) { // bjellene
      const s = H * .105, x = px(l + .5, YB + H * .05), v = Math.sin(performance.now() / 70) * sla[l] * .35; c.save(); c.translate(x, YB - H * .01); c.rotate(v); c.fillStyle = sla[l] > .15 ? '#fff0b0' : '#ffc928'; c.beginPath(); c.moveTo(-s * .2, 0); c.bezierCurveTo(-s * .75, s * .1, -s * .55, s, -s * .95, s * 1.35); c.lineTo(s * .95, s * 1.35); c.bezierCurveTo(s * .55, s, s * .75, s * .1, s * .2, 0); c.fill(); c.fillStyle = '#b97f00'; c.fillRect(-s * .95, s * 1.28, s * 1.9, s * .14); c.fillStyle = FARGE[l]; c.beginPath(); c.arc(0, s * .72, s * .42, 0, 7); c.fill(); c.fillStyle = c.strokeStyle = '#fff'; former[l](c, 0, s * .73, s * .55); c.restore(); sla[l] = Math.max(0, sla[l] - dt * 2.4);
    }
    const n = S.spillere.length, per = Math.ceil(n / 2), kol = per > 14 ? 3 : per > 2 ? 2 : 1, rader = Math.ceil(per / kol), s = Math.min(H * .15, H * .74 / rader * .74, W * .19 / kol); S.spillere.forEach((p, i) => { const side = i % 2 ? 1 : -1, j = i >> 1, k = slutt ? (p.pluss > 500 ? 9 : 0) : m?.p?.[p.pid]?.[0] || 0, hopp = Math.abs(Math.sin(slag * Math.PI)) * s * (k >= 8 ? .32 : .08), x = X0 + side * (W * .5 - s * (.75 + (j % kol) * 1.15)), yy = H * .24 + (Math.floor(j / kol) + .5) * H * .74 / rader; if (k >= 10) { c.fillStyle = '#ffc92855'; c.beginPath(); c.arc(x, yy - hopp, s * .62, 0, 7); c.fill(); } c.drawImage(hj.ikon(p.fig), x - s / 2, yy - s / 2 - hopp, s, s); c.fillStyle = '#fff'; c.font = `800 ${Math.max(10, s * .22)}px Figtree,sans-serif`; c.textAlign = 'center'; c.fillText(p.navn, x, yy + s * .7); });
  },
  fasit(S, hj) { const r = S.fasit.rekke[0], v = r && hj.spiller(r[0]); return { topp: `<h2>${v && r[1] ? `${hj.esc(v.navn)} traff ${r[1]} av ${S.fasit.antall} kuler!` : 'Så stille det ble …'}</h2>${S.fasit.fester ? `<div class="pille">Dere fylte koret ${S.fasit.fester} ${S.fasit.fester > 1 ? 'ganger' : 'gang'}</div>` : ''}`, ned: hj.lapper(hj.beste()) }; },
};
