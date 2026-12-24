// Mobilen: hele veggen med 25 kort når du skal velge, ansiktene når du skal kaste eller stjele, og fire store svar. De andre kan rope hvilket kort de vil ha.
import { KAT, VERDI } from './emner.js';
import { merke } from './ikoner.js';
export default {
  start(rot, S, hj) {
    let vist = -1, valgt = null, bar = null, smalt = false; const L = () => hj.S.spor.lek, navn = p => hj.esc(hj.spiller(p)?.navn || 'Noen'), fig = p => hj.figur(hj.spiller(p)?.fig ?? 0), tall = n => hj.tall(n);
    const si = (o, u, figur = '', klasse = '') => { rot.innerHTML = `<div class="melding ${klasse}">${figur}<b>${o}</b>${u ? `<p>${u}</p>` : ''}</div>`; bar = null; };
    const tid = '<div class="ur"><i></i></div>';
    function vegg(l, meg) {
      rot.innerHTML = `<div class="veggen ${meg ? 'min' : 'andres'}"><h2>${meg ? 'Velg et kort!' : `${navn(l.velger)} velger`}</h2><p>${meg ? 'Jo flere poeng, desto vanskeligere.' : 'Trykk på kortet du vil ha, så ser de det på TV-en.'}</p>${tid}<div class="rute">${l.kat.map(id => { const k = KAT.find(x => x.id === id); return `<div class="emne" style="--f:${k.farge}"><canvas width="72" height="72" data-i="${id}"></canvas><span>${k.kort}</span></div>`; }).join('')}${[...l.apne].map((c, i) => c === '.' ? `<button class="rad${i / 5 | 0}" data-k="${i}">${VERDI[i / 5 | 0]}</button>` : `<i class="apen"><canvas width="72" height="72" data-i="${c}"></canvas></i>`).join('')}</div></div>`;
      rot.querySelectorAll('canvas').forEach(e => merke(e.getContext('2d'), e.dataset.i, 36, 36, 32)); bar = rot.querySelector('.ur i');
      const b = rot.querySelectorAll('[data-k]'); b.forEach(x => { x.onclick = () => { if (meg && valgt !== null) return; valgt = +x.dataset.k; b.forEach(y => y.classList.toggle('valgt', y === x)); hj.vibrer(35); hj.send({ k: valgt }); }; });
    }
    function maalene(l) {
      const bombe = l.type === 'bombe'; rot.innerHTML = `<div class="maal"><h2>${bombe ? 'Kast bomben!' : 'Velg et offer!'}</h2><p>${bombe ? 'Fort! Ellers smeller den hos deg.' : `Du tar opptil ${tall(l.sum)} poeng.`}</p>${tid}<div class="folk n${l.maal.length > 6 ? 3 : 2}">${l.maal.map((p, i) => `<button data-m="${i}">${fig(p)}<span>${navn(p)}</span></button>`).join('')}</div></div>`;
      bar = rot.querySelector('.ur i'); const b = rot.querySelectorAll('[data-m]'); b.forEach((x, i) => { x.onclick = () => { if (valgt !== null) return; valgt = i; x.classList.add('valgt'); hj.vibrer(60); hj.send({ m: i }); }; });
    }
    function laas(i) { valgt = i; rot.querySelectorAll('[data-s]').forEach((x, j) => { x.disabled = j !== i; x.classList.toggle('valgt', j === i); }); const o = rot.querySelector('.kvord'); if (o) o.textContent = 'Låst inn! Se på TV-en.'; }
    function vis(l) {
      const meg = l.velger === hj.meg, d = l.d?.[hj.meg] || 0, emne = KAT.find(k => k.id === l.kat[l.valgt % 5])?.navn; valgt = null;
      if (l.f === 'start') return si('25 kort', 'De fleste er spørsmål. Resten er feller og gaver, og ingen vet hvilke.');
      if (l.f === 'velg') { if (meg) hj.vibrer([60, 50, 60, 50, 140]); return vegg(l, meg); }
      if (l.f === 'vend') return si(`${emne} for ${l.grunn}`, meg ? 'Hva skjuler seg bak kortet?' : `${navn(l.velger)} ${l.selv ? 'har valgt' : 'rakk ikke å velge'}. Se på TV-en!`, fig(l.velger));
      if (l.f === 'vis') { const T = { bombe: ['Bombe!', meg ? 'Gjør deg klar til å kaste den!' : `Pass deg for ${navn(l.velger)}!`], tyveri: ['Tyveri!', meg ? 'Du skal få stjele fra noen.' : `${navn(l.velger)} skal stjele fra noen!`], lureri: ['Lureri!', `${l.grunn} ble til ${l.verdi}.`], dobbel: ['Dobbelt!', `Nå gjelder det ${tall(l.verdi)} poeng.`] }[l.type]; hj.vibrer([90, 60, 90]); return si(T[0], T[1], '', l.type); }
      if (l.f === 'kast') return meg ? (hj.vibrer(200), maalene(l)) : si(l.type === 'bombe' ? 'Dukk!' : 'Hold på poengene!', `${navn(l.velger)} velger hvem det går ut over.`, fig(l.velger), l.type);
      if (l.f === 'smell' && l.mal && !smalt) { hj.vibrer(40); return si('Bomben flyr!', meg ? `Rett mot ${navn(l.mal)}!` : l.mal === hj.meg ? 'Den kommer rett mot deg!' : `${navn(l.velger)} kastet den til ${navn(l.mal)}.`, fig(l.mal), 'bombe'); }
      if (l.f === 'smell') { const truffet = l.offer === hj.meg; hj.vibrer(truffet ? [300, 80, 300] : 60); return si(truffet ? 'Bom!' : meg ? 'Bra kastet!' : 'Bom!', truffet ? (l.retur ? 'Bomben spratt tilbake! ' : '') + (l.sum ? `Du mistet ${tall(l.sum)} poeng.` : 'Heldigvis hadde du ingenting å miste.') : `${navn(l.offer)} mistet ${tall(l.sum)} poeng.`, fig(l.offer), truffet ? 'tap' : ''); }
      if (l.f === 'ran') { const o = l.offer === hj.meg; hj.vibrer(o ? [200, 60, 200] : 60); return si(o ? 'Du ble robbet!' : meg ? `Du stjal ${tall(l.sum)}!` : `${navn(l.velger)} stjal ${tall(l.sum)}`, o ? `${navn(l.velger)} tok ${tall(l.sum)} poeng.` : meg ? `${navn(l.offer)} er nok ikke blid nå.` : `Det gikk ut over ${navn(l.offer)}.`, fig(meg ? l.offer : l.velger), o ? 'tap' : meg ? 'vinn' : ''); }
      if (l.f === 'regn') { hj.vibrer([40, 40, 40, 40, 120]); hj.regn(24); return si('+100', 'Gaveregn! Alle får 100 poeng.', '', 'vinn'); }
      if (l.f === 'spor') {
        const halv = Math.min(l.verdi / 2, Math.max(0, hj.jeg.poeng)); rot.innerHTML = `<div class="kv"><p class="innsats ${meg ? 'min' : ''}">${meg ? `Riktig gir ${tall(l.verdi)}. Feil koster ${tall(halv)}.` : `Riktig gir deg ${Math.round(l.verdi * .03) * 10} poeng.`}</p><p class="sporsmal">${hj.esc(l.tekst)}</p><div class="svar">${l.valg.map((v, i) => `<button data-s="${i}" style="--f:var(--v${i})">${hj.form(i)}<span>${hj.esc(v)}</span></button>`).join('')}</div><p class="kvord" aria-live="polite"></p></div>`; bar = null;
        rot.querySelectorAll('[data-s]').forEach((b, i) => { b.onclick = () => { if (valgt !== null) return; laas(i); hj.vibrer(35); hj.send({ s: i }); }; }); return;
      }
      if (l.f === 'svar') { const mitt = l.stemmer.findIndex(x => x.includes(hj.meg)), ok = mitt === l.rett; hj.vibrer(ok ? [50, 40, 120] : 260); if (ok) hj.regn(d >= 400 ? 60 : 26); si(ok ? `+${tall(d)}` : d < 0 ? `−${tall(-d)}` : mitt < 0 ? 'Du rakk det ikke' : 'Feil!', (ok ? 'Riktig! ' : `Riktig svar: ${hj.esc(l.valg[l.rett])}. `) + `<small>${hj.esc(l.fordi)}</small>`, '', ok ? 'vinn' : 'tap'); }
    }
    vist = S.spor.lek.nr; vis(S.spor.lek);
    return { ramme(m) {
      const l = L(); if (l.nr === m.nr && vist !== m.nr) { vist = m.nr; smalt = false; vis(l); } if (vist !== m.nr) return; if (m.f === 'smell' && !smalt && l.mal && m.av - m.ig > (l.retur ? 1900 : 950)) { smalt = true; vis(l); } // mobilen røper ikke hvor det smeller før TV-en har vist det
      if (bar) bar.style.transform = `scaleX(${Math.min(1, m.ig / m.av)})`;
      if (m.f === 'spor' && Number.isInteger(m.s) && valgt !== m.s) laas(m.s);
      if (m.f === 'velg' && l.velger === hj.meg && m.on) rot.querySelectorAll('[data-k]').forEach(b => { const n = m.on[b.dataset.k]; n ? b.dataset.rop = n : delete b.dataset.rop; });
    } };
  },
  resultat(S, hj) { const p = hj.jeg.pluss, r = S.fasit.flytt.filter(x => x[0] === hj.meg).pop(); return p > 0 ? { under: p >= 1000 ? 'Du eide veggen!' : 'Fint plukket!' } : p < 0 ? { tittel: 'Uff da!', under: r ? `${hj.esc(hj.spiller(r[1])?.navn || 'Noen')} stjal ${hj.tall(r[2])} fra deg.` : 'Veggen tok noen av poengene dine.' } : { tittel: 'Ingen poeng', under: 'Veggen vant over deg i dag.' }; },
};
