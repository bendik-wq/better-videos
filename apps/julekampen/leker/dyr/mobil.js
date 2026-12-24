// Dyret ditt, de tre valgene og alle du kan gå løs på, på samme skjermbilde. Man kan ombestemme seg til tida er ute.
import { DYR, hode, kjeledyrnavn } from '../felles/dyr/dyr.js';
import { dyrevelger } from '../felles/dyr/velg.js';
import { VALG, SKAAL } from './ikoner.js';
const LINJE = {
  'tok+': (h, n) => `Du stjal ${n} fra ${h}`, tok: (h, n) => `${h} stjal ${n} fra deg`, 'midt+': (h, n) => `Du tok ${h} midt i tissingen: ${n}!`, midt: (h, n) => `${h} angrep mens dyret ditt tisset. ${n} borte`,
  'sover+': (h, n) => `Dyret til ${h} sov. Du stjal ${n}`, sover: (h, n) => `Dyret ditt sov, og ${h} stjal ${n}`, 'snek+': (h, n) => `Du snek deg forbi vakta og tok ${n} fra ${h}`, snek: (h, n) => `${h} snek seg forbi deg og tok ${n}`,
  'bitt+': (h, n) => `Vaktdyret til ${h} bet deg. Du betalte ${n}`, bitt: (h, n) => `Du stoppet ${h} og fikk ${n}`, 'pigg+': (h, n) => `Au! Du stakk deg, men tok ${n} fra ${h}`, pigg: (h, n) => `${h} stakk seg på deg og fikk bare ${n}`,
  'bom+': h => `Katten til ${h} hoppet unna`, bom: h => `Du hoppet unna ${h}`, 'tiss+': (h, n) => `Du tisset på ${h} og fikk ${n}`, tiss: (h, n) => `${h} tisset på deg. ${n} borte`, 'blaut+': (h, n) => `Vaktdyret til ${h} ble klissvått. Du fikk ${n}`, blaut: (h, n) => `${h} tisset på vaktdyret ditt. ${n} borte`,
  'stank+': (h, n) => `Æsj! Skunken din tok ${n} fra ${h}`, stank: (h, n) => `Skunken til ${h} tømte seg på deg. ${n} borte`, 'gris+': (h, n) => `Grisen til ${h} elsket det. Du betalte ${n}`, gris: (h, n) => `${h} ga deg gjørmebad. Du fikk ${n}`,
  'innsjo+': (h, n) => `Elgen din lagde en innsjø. Du fikk ${n}`, innsjo: (h, n, v) => v > 0 ? `Elgen til ${h} ga deg gjørmebad. Du fikk ${n}` : `Elgen til ${h} tisset på alle. ${n} borte`, 'slaas+': (h, n) => `Du vant slåsskampen mot ${h}: ${n}`, slaas: (h, n) => `${h} vant slåsskampen. ${n} borte`, unge: (h, n) => `Kaninen din fikk en unge og ${n} poeng`,
};
export default {
  start(rot, S, hj) {
    rot.innerHTML = '<div class="d0"></div><div class="d1" hidden><header></header><div class="tre"></div><p class="forkl" aria-live="polite"></p><div class="maal"></div></div><div class="d2" hidden><h2>Se på TV-en!</h2><div class="stor"></div><div class="skaala"><b></b></div><ul></ul></div>';
    const q = s => rot.querySelector(s), D = [q('.d0'), q('.d1'), q('.d2')], vis = i => D.forEach((e, j) => { e.hidden = i !== j; }), navn = p => hj.esc(hj.spiller(p)?.navn || 'noen'), dyr = () => hj.S.spor?.lek?.dyr || {}, meg = () => dyr()[hj.meg];
    const V = dyrevelger(D[0], hj, { felt: 'om' }); let t = null, o = null, r = -1, nett = '', sek = -1, nl = -1, sk = null;
    q('.tre').innerHTML = Object.entries(VALG).map(([k, v]) => `<button data-t="${k}" style="--f:${v.farge};--m:${v.mork}">${v.svg}<b>${v.navn}</b></button>`).join('');
    const oppdater = () => {
      rot.querySelectorAll('.tre button').forEach(b => { const p = b.dataset.t === t; b.classList.toggle('valgt', p); b.setAttribute('aria-pressed', p); }); rot.querySelectorAll('.maal button').forEach(b => { const p = t && t !== 'v' && b.dataset.p === o; b.classList.toggle('valgt', !!p); b.setAttribute('aria-pressed', !!p); });
      q('.maal').classList.toggle('av', t === 'v'); const d = DYR[meg()?.[0]], f = q('.forkl'), klar = t && (t === 'v' || o); f.classList.toggle('klar', !!klar);
      f.innerHTML = !t ? `Hva skal ${hj.esc(kjeledyrnavn(meg()) || 'dyret')} gjøre? Ingen ser hva du velger.` : !klar ? `<b>${t === 'a' ? 'Hvem skal angripes?' : d?.id === 'elg' ? 'Trykk på noen. Elgen treffer alle!' : 'Hvem skal bli våt?'}</b> ${VALG[t].kort}` : t === 'v' ? `<b>Klar! ${hj.esc(kjeledyrnavn(meg()))} passer på skåla.</b>` : `<b>Klar! ${hj.esc(kjeledyrnavn(meg()))} ${t === 'a' ? 'angriper' : 'tisser på'} ${d?.id === 'elg' && t === 't' ? 'alle' : `${DYR[dyr()[o]?.[0]]?.den || 'dyret'} til ${navn(o)}`}.</b>`;
    };
    const send = () => { if (t && (t === 'v' || o)) hj.send({ t, o: t === 'v' ? null : o }); };
    q('.tre').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; t = b.dataset.t; hj.vibrer(30); send(); oppdater(); });
    q('.maal').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; o = b.dataset.p; if (!t || t === 'v') t = 'a'; hj.vibrer([20, 40, 30]); send(); oppdater(); });
    return { ramme(m) {
      if (m.f === 'adopter') { vis(0); return V.ramme(m.d); }
      if (m.f === 'valg') {
        vis(1); const d = meg(); if (r !== m.r) { r = m.r; t = m.v?.t || null; o = m.v?.o || null; nl = -1; hj.vibrer([60, 60, 60]); q('header').innerHTML = `${hode(d?.[0] || 0)}<div><b>${hj.esc(kjeledyrnavn(d))}</b><span><i>${DYR[d?.[0]]?.kraft || ''}:</i> ${DYR[d?.[0]]?.om || ''}</span></div><em class="tid"></em>`; oppdater(); }
        const andre = Object.keys(m.b).filter(p => p !== hj.meg && hj.spiller(p)).sort((a, b) => m.b[b] - m.b[a]), n = andre.map(p => p + m.b[p]).join(); if (n !== nett) { nett = n; q('.maal').classList.toggle('mange', andre.length > 8); q('.maal').classList.toggle('faa', andre.length < 7); q('.maal').innerHTML = andre.map(p => `<button data-p="${hj.esc(p)}">${hode(dyr()[p]?.[0] || 0)}<span><b>${navn(p)}</b><i>${SKAAL}${hj.tall(m.b[p])}</i></span></button>`).join(''); oppdater(); }
        const s = Math.ceil(m.ig / 1000); if (s !== sek) { sek = s; const e = q('.tid'); if (e) { e.textContent = s; e.classList.toggle('hast', s <= 4); } if (s <= 3 && s > 0 && !m.v) hj.vibrer(20); } return;
      }
      vis(2); const b = m.b[hj.meg] ?? 0; if (nl < 0) { q('.stor').innerHTML = hode(meg()?.[0] || 0); q('ul').innerHTML = ''; nl = 0; sk = b; q('.skaala b').textContent = hj.tall(b); hj.vibrer([120, 60, 120]); }
      if (b !== sk) { const e = q('.skaala'), opp = b > sk; e.classList.remove('opp', 'ned'); void e.offsetWidth; e.classList.add(opp ? 'opp' : 'ned'); q('.skaala b').textContent = hj.tall(b); hj.vibrer(opp ? [30, 40, 30, 40, 60] : [240]); if (opp) hj.regn(12); sk = b; }
      if (m.l.length !== nl) { nl = m.l.length; q('ul').innerHTML = [...m.l].reverse().map(([k, h, n]) => `<li class="${n > 0 ? 'pluss' : n < 0 ? 'minus' : ''}">${(LINJE[k] || (() => ''))(h ? navn(h) : '', hj.tall(Math.abs(n)), n)}</li>`).join(''); }
    } };
  },
  resultat(S, hj) {
    const F = S.fasit, i = F.rekke.findIndex(x => x[0] === hj.meg), v = F.dyr[hj.meg], n = v ? hj.esc(kjeledyrnavn(v)) : 'Dyret ditt'; if (i < 0) return {};
    return i === 0 ? { tittel: `${n} vant!`, under: 'Ingen matskål i nabolaget er trygg.' } : F.rekke[i][2] >= 600 ? { tittel: `Flink ${DYR[v[0]].navn.toLowerCase()}!`, under: `${n} har spist seg god og mett.` } : F.rekke[i][2] > 0 ? { tittel: 'Mett nok', under: `${n} kom fra det med litt i skåla.` } : { tittel: 'Tom skål', under: `${n} trenger trøst og en ny plan.` };
  },
};
