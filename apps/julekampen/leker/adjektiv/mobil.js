// Mobilen: skriv adjektiver (eller få et), les høyt og bla, le, og stem på det morsomste.
import { MORO } from './ord.js';
const FEIL = { tomt: ['Skriv et ord med bokstaver', 'feil'], stygt: ['Prøv et annet ord', 'feil'], ditt: ['Det ordet har du alt brukt', 'feil'], tatt: ['Allerede tatt! Finn et annet, eller send det likevel', 'tatt'] };
const ROS = ['Den er god!', 'Nydelig ord!', 'Æsj, så fint!', 'Ha ha, ja!', 'Perfekt!', 'Den tar vi!'], LATTER = [['haha', 'Ha ha!'], ['æsj', 'Æsj!'], ['åh', 'Åååh!']];
const snovl = t => t.replace(/~([^~]+)~/g, '<i class="snovl">$1</i>'); // dette skal leseren snøvle
const ordet = (x, hj) => `<b>${hj.esc(x)}</b>`, frase = ([, a, o, b], hj) => `${hj.esc(a)}${ordet(o, hj)}${hj.esc(b)}`;

export default {
  start(rot, S, hj) {
    let del = '', forrige = '', ros = 0, sist = ''; document.querySelector('#tid')?.remove();
    const q = s => rot.querySelector(s), bytt = (n, html) => { if (del === n) return false; del = n; forrige = ''; rot.dataset.del = n; rot.innerHTML = `<div class="rest"><i></i></div>${html}`; return true; };
    const si = ([t, k]) => { const e = q('.svaret'); if (!e) return; e.textContent = t; e.className = 'svaret ' + k; void e.offsetWidth; e.classList.add('na'); }, navn = p => hj.esc(hj.spiller(p)?.navn || 'Nissen'), fig = p => { const x = hj.spiller(p); return x ? hj.figur(x.fig) : ''; };
    const skriv = m => {
      if (bytt('skriv', `<h2 class="hint"></h2><form autocomplete="off"><input type="text" maxlength="24" enterkeyhint="send" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" aria-label="Adjektiv" placeholder="skriv et adjektiv"><button class="knapp">Send</button></form><button type="button" class="gi knapp stille">Gi meg et ord</button><p class="svaret"></p><ul class="mine"></ul>`)) {
        const f = q('form'), inn = q('input'), knapp = f.querySelector('button');
        f.onsubmit = e => { e.preventDefault(); const o = inn.value.trim(); if (!o) { inn.focus({ preventScroll: true }); return; } sist = o; hj.send({ ord: o }); };
        knapp.onpointerdown = e => e.preventDefault(); // holder tastaturet oppe
        q('.gi').onclick = () => { let o; do o = MORO[Math.random() * MORO.length | 0]; while (o === inn.value); inn.value = o; hj.vibrer(15); inn.classList.remove('fikk'); void inn.offsetWidth; inn.classList.add('fikk'); };
      }
      const n = m.ord.length, nr = n + '|' + m.hint; if (nr === forrige) return; forrige = nr;
      q('.hint').innerHTML = `<small>Ord ${n + 1} av ${m.per}</small>${hj.esc(m.hint)}`;
      q('.mine').innerHTML = Array.from({ length: m.per }, (_, i) => `<li class="${m.ord[i] ? 'har' : ''}">${m.ord[i] ? hj.esc(m.ord[i]) : '…'}</li>`).join('');
    };
    const les = m => {
      if (m.s < 0) { bytt('tittel', `<div class="midt">${fig(m.leser)}<h2>${m.leser === hj.meg ? 'Du leser høyt!' : `${navn(m.leser)} leser høyt!`}</h2><p>${m.leser === hj.meg ? 'Teksten kommer her og på TV-en. Bruk eventyrstemmen, og snøvle alt som bølger!' : `Nå kommer historien «${hj.esc(m.navn)}».`}</p></div>`); return; }
      if (m.leser === hj.meg) {
        if (bytt('leser', '<div class="side"></div><button class="neste knapp">Neste</button>')) q('.neste').onpointerdown = e => { e.preventDefault(); const s = +rot.dataset.s; if (!q('.neste').disabled) { hj.send({ neste: s }); hj.vibrer(25); } };
        rot.dataset.s = m.s; const html = m.bit.map(b => typeof b === 'string' ? snovl(hj.esc(b)) : b[0] ? ordet(b[0], hj) : '<i>…</i>').join(''); if (html !== forrige) { forrige = html; q('.side').innerHTML = html; }
        q('.neste').disabled = !m.kan; q('.neste').textContent = m.s === m.n - 1 ? 'Ferdig!' : 'Neste'; return;
      }
      if (bytt('hor', `<div class="midt lytt">${fig(m.leser)}<h2>${m.leser ? navn(m.leser) + ' leser' : 'Les høyt sammen'}</h2><p class="mitt"></p></div><div class="latter">${LATTER.map(([r, t]) => `<button data-r="${r}">${t}</button>`).join('')}</div>`)) for (const b of rot.querySelectorAll('[data-r]')) b.onpointerdown = e => { e.preventDefault(); hj.send({ reak: b.dataset.r }); hj.vibrer(12); b.classList.remove('na'); void b.offsetWidth; b.classList.add('na'); };
      const [tyv, offer, sum] = m.tyv || [], t = tyv === hj.meg ? `Tyveri! Du stjeler ${sum}${offer ? ' fra ' + navn(offer) : ' fra Nissen'}!` : offer === hj.meg ? `Tyveri! ${navn(tyv)} stjeler ${sum} fra deg!` : m.mitt.length ? `Ordet ditt: ${m.mitt.map(o => ordet(o, hj)).join(' og ')}!` : 'Se på TV-en og le høyt';
      if (t !== forrige) { forrige = t; const e = q('.mitt'); e.innerHTML = t; e.className = 'mitt' + (m.tyv ? ' tyv' : m.mitt.length ? ' har' : ''); if (m.tyv || m.mitt.length) hj.vibrer([40, 40, 80]); }
    };
    const stem = m => {
      if (!m.kort.length) { bytt('vent', '<div class="midt"><h2>Nå stemmer de andre</h2></div>'); return; }
      if (bytt('stem', `<h2>Hva var morsomst?</h2><div class="akort${m.kort.length > 5 ? ' to' : ''}">${m.kort.map(k => `<button data-i="${k[0]}"><span>${frase(k, hj)}</span></button>`).join('')}</div>`)) for (const b of rot.querySelectorAll('[data-i]')) b.onclick = () => { hj.send({ stem: +b.dataset.i }); hj.vibrer(25); vis(+b.dataset.i); };
      if (m.valgt !== null) vis(m.valgt);
    }, vis = i => { rot.querySelectorAll('[data-i]').forEach(b => b.classList.toggle('valgt', +b.dataset.i === i)); q('.akort')?.classList.add('har'); };
    return {
      ramme(m) {
        if (m.h) { if (m.h.feil) { si(FEIL[m.h.feil] || FEIL.tomt); hj.vibrer([30, 40, 30]); q('input')?.select(); } else if (m.h.ok) { const i = q('input'); if (i && i.value.trim() === sist) i.value = ''; si([m.h.ok !== sist.toLowerCase() ? `Vi skrev «${m.h.ok}»` : ROS[ros++ % ROS.length], 'bra']); hj.vibrer(20); } return; }
        if (m.f === 'skriv') { if (m.ord.length < m.per) skriv(m); else if (bytt('ferdig', `<div class="midt"><h2>Ferdig!</h2><ul class="mine">${m.ord.map(o => `<li class="har">${hj.esc(o)}</li>`).join('')}</ul><p>Ordene dine havner i historien. Vi venter på de andre.</p></div>`)) document.activeElement?.blur?.(); } else if (m.f === 'les') les(m); else stem(m);
        const r = q('.rest i'); if (r) r.style.width = Math.max(0, m.ig / m.tot * 100) + '%';
      },
      slutt() {},
    };
  },
  resultat(S, hj) {
    const F = S.fasit, [st, br, leser, traff, tyv] = F.hvem[hj.meg] || [0, 0, 0, 0, 0], min = F.topp.find(t => t[3] === hj.meg), ut = []; if (st) ut.push(`${st} ${st === 1 ? 'stemme' : 'stemmer'}`); if (br) ut.push(`${br} ord i historien`); if (leser) ut.push('du leste høyt'); if (traff) ut.push('du stemte på vinneren'); if (tyv > 0) ut.push(`du stjal ${tyv}`); if (tyv < 0) ut.push(`en ordtyv tok ${-tyv}`);
    const t = ut.join(', '); return { tittel: min ? `«${min[1]}» vant!` : st ? 'Noen lo av ordet ditt!' : br ? 'Du var med i historien!' : 'For en historie!', under: t ? t[0].toUpperCase() + t.slice(1) + '.' : `Morsomst var «${F.topp[0][1]}».` };
  },
};
