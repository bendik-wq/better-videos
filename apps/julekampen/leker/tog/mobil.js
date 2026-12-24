import { DYR, REV, hode, kjeledyrnavn } from '../felles/dyr/dyr.js';
import { dyrevelger } from '../felles/dyr/velg.js';
import { VEI, RUNDER, kr } from './bane.js';
// Tegningene på kortene: hver vei har sin egen form, så den kjennes igjen på TV-en
const BRU = [
  '<path d="M4 58V34a56 30 0 0 1 112 0v24z" fill="#59678f"/><path d="M30 58V42a30 22 0 0 1 60 0v16z" fill="#0b0f2c"/><path d="M44 58l10-12h12l10 12z" fill="#ffcf7a" opacity=".55"/><path d="M4 34a56 30 0 0 1 112 0l-9-3q-9 5-17-2-9 6-18-1-8 7-17 0-9 7-18 1-8 7-17 2z" fill="#fff"/>',
  '<path d="M2 26h116v9H2z" fill="#eaf8ff"/><path d="M2 35h116v23h-16Q92 40 60 40T18 58H2z" fill="#8fdcff"/><path d="M26 35v12l4 8 4-9V35M56 35v5l4 9 4-9v-5M86 35v10l4 9 4-8V35" fill="#d8f4ff"/>',
  '<path d="M2 24h116v9H2z" fill="#ffd9a0"/><path d="M8 33v25M35 33v25M60 33v25M85 33v25M112 33v25M8 33l27 25M35 33L8 58M35 33l25 25M60 33L35 58M60 33l25 25M85 33L60 58M85 33l27 25M112 33L85 58" stroke="#ffc88a" stroke-width="5" stroke-linecap="round" fill="none"/>',
  '<path d="M2 48h116v9H2z" fill="#ffd24a"/><path d="M6 48Q60-16 114 48" stroke="#ffe58a" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M24 48V30M42 48V20M60 48V17M78 48V20M96 48V30" stroke="#ffd24a" stroke-width="4"/><circle cx="60" cy="13" r="6" fill="#fff6cf"/>',
].map(s => `<svg viewBox="0 0 120 60" aria-hidden="true">${s}</svg>`), DRAAPE = '<svg class="dr" viewBox="0 0 30 38" aria-hidden="true"><path d="M15 2C22 13 28 18 28 25a13 11.500 0 0 1-26 0C2 18 8 13 15 2z" fill="#ffe23a" stroke="#8a6a00" stroke-width="2.500"/><path d="M8 25a7 6 0 0 0 5 6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
const togene = n => n === 1 ? 'ett tog' : `${n} tog`, REKKE = [3, 2, 1, 0];
export default {
  start(rot, S, hj) {
    let V = null, fase = '', runde = -9, sikt = false, valg = -1, tiss = 0, sett = '', m0 = null; const q = x => rot.querySelector(x), dyret = () => hj.S?.spor?.lek?.dyr?.[hj.meg] || S.spor.lek.dyr[hj.meg] || null;
    const topp = () => { const v = dyret(), D = DYR[v?.[0]]; return D ? `<header style="--f:${D.farge};--m:${D.mork}">${hode(v[0])}<span><b>${hj.esc(kjeledyrnavn(v))}</b><i>${D.kraft}</i><small>${D.tog}</small></span></header>` : ''; };
    const tegnVelg = m => {
      rot.innerHTML = `${topp()}<h2></h2><div class="veier">${REKKE.map(i => `<button type="button" data-v="${i}" style="--f:${VEI[i].farge};--l:${VEI[i].lys};--m:${VEI[i].mork}">${BRU[i]}<b>${kr(m.ve[i][0])}</b><em>${VEI[i].kort}</em><span>${i ? `Tåler ${togene(m.ve[i][1])}` : 'Alltid trygg'}</span><u></u>${DRAAPE}</button>`).join('')}</div><button type="button" class="tisse">${DRAAPE}<span></span></button>`;
      for (const b of rot.querySelectorAll('.veier button')) b.onpointerdown = e => { e.preventDefault(); const i = +b.dataset.v; if (sikt) { if (!i) return hj.vibrer(15); tiss = i; sikt = false; hj.send({ tiss: i }); hj.vibrer([30, 40, 30, 40, 90]); } else { valg = i; hj.send({ vei: i }); hj.vibrer(35); } vis(); };
      q('.tisse').onpointerdown = e => { e.preventDefault(); if (m0?.brukt) return; if (tiss) { tiss = 0; sikt = false; hj.send({ tiss: 0 }); } else { sikt = !sikt; if (sikt) hj.send({ sikt: 1 }); } hj.vibrer(20); vis(); };
    };
    const vis = () => { // det som kan endre seg mens man velger
      const h = q('h2'), t = sikt ? 'Hvilken bru skal du tisse på?' : valg < 0 ? (m0?.r === RUNDER - 1 ? 'Siste tur! Dobbelt av alt' : 'Hvor skal toget ditt?') : m0?.n ? 'Venter på de andre …' : 'Klar for avgang!'; if (h && h.textContent !== t) h.textContent = t; rot.classList.toggle('sikter', sikt);
      for (const b of rot.querySelectorAll('.veier button')) { const i = +b.dataset.v, u = b.querySelector('u'), r = m0?.rev?.[i]; b.classList.toggle('valgt', i === valg); b.classList.toggle('tisset', i === tiss && i > 0); const s = r === undefined ? '' : r ? `${r} på vei` : 'ingen på vei'; if (u.textContent !== s) u.textContent = s; b.classList.toggle('full', i > 0 && r >= m0?.ve[i][1]); }
      const k = q('.tisse'), s = m0?.brukt ? 'Du har tisset ferdig for i dag' : sikt ? 'Trykk på ei bru, eller her for å angre' : tiss ? `Du tisser på ${VEI[tiss].navn.toLowerCase()}. Angre?` : 'Tiss på ei bru <small>én gang i løpet av turen</small>'; if (k && k.dataset.s !== s) { k.dataset.s = s; k.querySelector('span').innerHTML = s; } if (k) { k.disabled = !!m0?.brukt; k.classList.toggle('paa', sikt || !!tiss); }
    };
    const skjerm = (kl, over, stort, under, vei) => { const v = dyret(); rot.innerHTML = `${topp()}<div class="svaret ${kl}"${vei === undefined ? '' : ` style="--f:${VEI[vei].farge};--l:${VEI[vei].lys};--m:${VEI[vei].mork}"`}>${vei === undefined ? '' : BRU[vei]}${v ? hode(v[0]) : ''}<h2>${over}</h2><b>${stort}</b><p>${under}</p></div>`; };
    const resultat = m => {
      const navn = p => hj.esc(hj.spiller(p)?.navn || 'noen'), tok = m.stj.filter(s => s[1] === hj.meg).reduce((a, s) => a + s[2], 0), mist = m.stj.filter(s => s[0] === hj.meg), pl = '+' + kr(m.p), kom = `Det var ${togene(m.last)} på ${VEI[m.vei].navn.toLowerCase()}, og den tålte ${m.tak || 'ingen'}.${m.kull && m.kull !== hj.meg ? ` ${navn(m.kull)} hadde tisset på den!` : ''}`;
      const [kl, t, b, u] = { tunnel: ['trygg', 'Trygt gjennom fjellet', pl, 'Lite penger, men tørre poter.'], over: ['bra', 'Over brua!', pl, tok ? `Du beit til deg ${kr(tok)} poeng på veien.` : mist.length ? `${navn(mist[0][1])} beit deg for ${kr(mist.reduce((a, s) => a + s[2], 0))} poeng.` : m.reddet ? 'Stanken din fikk et annet tog til å snu.' : 'Brua holdt.'],
        snudd: ['daarlig', 'Toget snudde!', '0', `${navn(m.av)} stinket så fælt at toget ditt rygget hjem.`], elva: ['daarlig', 'Plask!', '0', kom], beina: ['bra', 'Rett på beina!', pl, 'Brua ramlet, men katter lander på beina. Det livet er brukt nå.'], hang: ['bra', 'Du henger fast!', pl, 'Brua ramlet, men piggene holdt. Halve summen er din.'], bad: ['bra', 'Deilig bad!', pl, 'Brua ramlet, og grisen er strålende fornøyd.'] }[m.hva] || ['', '', '', ''];
      skjerm(kl, t, b, u + (m.bonus ? ` <strong>Tisset ditt felte brua: +${kr(m.bonus)}!</strong>` : ''), m.vei); hj.vibrer(kl === 'daarlig' ? [220, 60, 120] : kl === 'bra' ? [40, 40, 40, 40, 120] : 40); if (kl === 'bra' && m.p >= 200) hj.regn(m.p >= 300 ? 60 : 30);
    };
    return { ramme(m) {
      if (m.h) return; m0 = m; const f = m.f === 'adopt' ? 'adopt' : m.f === 'vis' ? 'vis' : m.f === 'velg' ? 'velg' + m.r : m.vent ? 'vent' + m.r : 'svar' + m.r;
      if (f === 'adopt') { if (fase !== f) { rot.innerHTML = ''; V = dyrevelger(rot, hj, { felt: 'tog', tittel: 'Hvem skal kjøre toget ditt?' }); } fase = f; V.ramme(m.dyr); return; }
      if (f !== fase) { const gml = fase; fase = f; if (m.f === 'vis') skjerm('klar', 'Alle om bord!', '', 'Fire turer over juvet. Tåler ikke brua alle togene, ramler alle i elva.'); else if (m.f === 'velg') { sikt = false; if (runde !== m.r) { valg = m.valg; tiss = m.tiss; } runde = m.r; tegnVelg(m); if (gml) hj.vibrer(60); } else if (m.vent) skjerm('vent', 'Se på TV-en!', '', m.valg < 0 ? 'Du rakk ikke å velge, så toget tar tunnelen.' : `Toget ditt tar ${VEI[m.valg].navn.toLowerCase()}. Ikke si det til noen.`, Math.max(0, m.valg)); else { resultat(m); sett = m.bonus ? 'b' : ''; } }
      if (m.f === 'velg') { if (m.tiss !== tiss && !sikt && m.t > 0 && tiss === 0) tiss = m.tiss; vis(); } else if (f.startsWith('svar') && m.bonus && sett !== 'b') { sett = 'b'; const p = q('.svaret p'); if (p) p.insertAdjacentHTML('beforeend', ` <strong>Tisset ditt felte brua: +${kr(m.bonus)}!</strong>`); hj.vibrer([60, 40, 60, 40, 160]); }
    }, slutt() {} };
  },
  resultat(S, hj) { const n = S.fasit.rekke.findIndex(r => r[0] === hj.meg), p = S.fasit.rekke[n]?.[1] || 0, f = S.fasit.fall[hj.meg] || 0, navn = kjeledyrnavn(S.fasit.dyr[hj.meg]); return { tittel: n === 0 && p ? 'Beste lokfører!' : f > 1 ? 'Våt pels!' : 'Vel framme!', under: `${navn} kjørte inn ${kr(p)} poeng${f ? ` og badet ${f === 1 ? 'én gang' : f === 2 ? 'to ganger' : f + ' ganger'}` : ' uten å bli våt'}.` }; },
};
