// Mobilen er et lite spillebord: motparten øverst, bobler å sende, de to skiltene, og en hengelås.
// Skiltene snur seg selv etter et øyeblikk, så naboen i sofaen ikke får se hva du valgte.
import { BOBLER, RYKTE } from './bobler.js';
import { TING } from './ting.js';
const KULL = 'kull', SKJUL = 1500, TITT = 2600;
export default {
  start(rot, S, hj) {
    const L = () => hj.S.spor.lek, navn = p => p === KULL ? 'Kullnissen' : hj.esc(hj.spiller(p)?.navn || 'Noen'), fig = p => p === KULL ? TING.kullnisse : hj.figur(hj.spiller(p)?.fig || 0);
    const skilt = (v, id) => `<span class="snu" id="${id}"><span class="for">${v ? TING[v === 's' ? 'maske' : 'hjerte'] : ''}</span><span class="bak">${TING.spm}</span></span>`;
    document.querySelector('#tid')?.remove(); // linja øverst teller hele leken. Vi viser tida de har til å velge
    rot.innerHTML = `<div class="dv1">
      <div class="dbar"><i></i></div><p class="dtid"><span></span><b></b></p>
      <div class="dmot"><em class="dmoter">Du møter</em><div class="dfig"></div><div class="dhvem"><b></b><small></small></div><div class="dsier" hidden></div><div class="dlaast" hidden>${TING.laas}</div></div>
      <div class="dpott">${TING.kiste}<b></b></div>
      <div class="dbob"></div>
      <div class="dvalg"><button data-v="d" aria-label="Del">${skilt('d', 'sd')}<b>DEL</b><small></small></button><button data-v="s" aria-label="Stjel">${skilt('s', 'ss')}<b>STJEL</b><small></small></button><div class="dgjemt">${TING.spm}<b>Hemmelig!</b><small></small></div></div>
      <button class="dlaas"><span></span><b></b></button></div>
      <div class="dv2" hidden><h2></h2><div class="dkiste"></div><div class="dto"><div><div class="dstor" data-j="0"></div><b>Du</b></div><div><div class="dstor" data-j="1"></div><b></b></div></div><div class="dfikk"><b></b><span></span></div><button class="dkast" hidden></button></div>`;
    const q = s => rot.querySelector(s), v1 = q('.dv1'), v2 = q('.dv2'), knapper = [...rot.querySelectorAll('.dvalg button')], valgEl = q('.dvalg'), laasK = q('.dlaas'), bobEl = q('.dbob'), tidB = q('.dtid b'), bar = q('.dbar i'), kast = q('.dkast'), txt = (e, t) => { if (e.innerHTML !== t) e.innerHTML = t; };
    let m = null, valg = '', laast = 0, minT = 0, vist = false, vistTil = 0, parN = '', ordN = '', bNr = 0, sek = -1, motLaas = 0, begge = false, akt = '', sistV = '', sagt = 0, ventK = 0;
    const naa = () => performance.now(), avgjort = () => laast && m?.laas[1], pott = () => L().pott;
    function tegnValg() { // skiltene, låsen og teksten under
      const skjult = valg && !vist, slutt = avgjort(); valgEl.className = `dvalg ${valg ? 'valgt' : ''} ${skjult ? 'skjult' : ''} ${laast ? 'laast' : ''} ${m?.f === 'par' ? 'venter' : ''}`; valgEl.dataset.v = vist ? valg : '';
      knapper.forEach(b => { const p = vist && b.dataset.v === valg; b.classList.toggle('paa', p); b.setAttribute('aria-pressed', !!p); }); laasK.disabled = !valg || slutt || m?.f !== 'valg'; laasK.className = 'dlaas' + (laast ? ' igjen' : valg ? ' klar' : '');
      txt(q('.dgjemt small'), slutt ? 'Nå er det avgjort' : laast ? 'Trykk for å titte' : 'Trykk for å titte eller bytte'); txt(laasK.firstElementChild, laast ? TING.laas : TING.opp); txt(laasK.lastElementChild, slutt ? 'Begge har låst!' : laast ? 'Låst. Trykk for å låse opp' : valg ? 'Lås valget' : m?.f === 'par' ? 'Gjør deg klar …' : 'Velg et skilt');
    }
    const vis = ms => { vist = true; vistTil = naa() + ms; tegnValg(); };
    knapper.forEach(b => b.onclick = () => {
      if (m?.f !== 'valg' || avgjort()) return; if (valg && !vist) { hj.vibrer(15); return vis(TITT); } if (laast) { hj.vibrer(15); return vis(TITT); }
      valg = b.dataset.v; minT = naa(); hj.send({ v: valg }); hj.vibrer(valg === 's' ? [25, 40, 25] : 45); vis(SKJUL); b.classList.remove('sprett'); void b.offsetWidth; b.classList.add('sprett');
    });
    q('.dgjemt').onclick = () => { hj.vibrer(15); vis(TITT); };
    laasK.onclick = () => { if (!valg || avgjort() || m?.f !== 'valg') return; laast = laast ? 0 : 1; minT = naa(); hj.send({ l: laast }); hj.vibrer(laast ? [60, 40, 110] : 30); vist = false; tegnValg(); };
    kast.onclick = () => { if (naa() < ventK) return; ventK = naa() + 290; hj.send({ k: 1 }); hj.vibrer(25); const e = document.createElement('i'); e.className = 'fly'; e.innerHTML = kast.dataset.h ? TING.sendhjerte : TING.ball; e.style.setProperty('--x', (Math.random() * 120 - 60) + 'px'); kast.append(e); setTimeout(() => e.remove(), 500); };
    function nyttPar() {
      const o = m.o, r = o && L().ry?.[m.mot]; valg = m.valg || ''; laast = m.laas[0]; vist = false; begge = false; motLaas = m.laas[1]; akt = ''; bNr = 0; txt(q('.dfig'), fig(m.mot)); txt(q('.dhvem b'), navn(m.mot)); txt(q('.dpott b'), hj.tall(pott())); const u = q('.dhvem small');
      if (r) { txt(u, `${TING[RYKTE[r[0]][1] ? 'maske' : 'hjerte']}<span>${RYKTE[r[0]][0]} ${r[1] === hj.meg ? 'deg' : navn(r[1])}</span>`); u.className = RYKTE[r[0]][1] ? 'tyv' : 'snill'; } else { txt(u, m.mot === KULL ? '<span>Han deler annenhver gang</span>' : o ? '<span>Ingen vet noe …</span>' : '<span>Kan du stole på denne?</span>'); u.className = ''; }
      const [d, s] = knapper.map(b => b.querySelector('small')); txt(d, `${hj.tall(pott() / 2)} hver`); txt(s, `${hj.tall(pott())} eller 0`); const e = q('.dmot'); e.classList.remove('inn'); void e.offsetWidth; e.classList.add('inn'); hj.vibrer([40, 50, 40]); tegnValg();
    }
    function ord() { txt(bobEl, m.ord.map((i, j) => `<button data-b="${j}" class="${{ l: 'l', t: 't' }[BOBLER[i][1]] || ''}">${{ l: TING.sendhjerte, t: TING.maske }[BOBLER[i][1]] || ''}<span>${BOBLER[i][0]}</span></button>`).join('')); bobEl.querySelectorAll('button').forEach(b => b.onclick = () => { if (m.f !== 'valg' || naa() - sagt < 920) return; sagt = naa(); hj.send({ b: +b.dataset.b }); hj.vibrer(20); bobEl.querySelectorAll('button').forEach(x => x.classList.toggle('sagt', x === b)); }); }
    // --- Avsløringen: de to skiltene på mobilen snur seg i takt med TV-en ---
    function avslor() {
      const [min, din] = [m.v?.[0] || '_', m.v?.[1] || '_'], naaP = m.foran === 0, ferdig = m.g !== undefined && !(m.v || '_').includes('_'), n = navn(m.mot), nk = m.o + n; if (akt !== nk) { akt = nk; sistV = '__'; for (const j of [0, 1]) txt(q(`.dstor[data-j="${j}"]`), skilt('', 'k' + j)); txt(q('.dto>div:last-child>b'), n); txt(q('.dkiste'), TING.kiste); txt(q('.dfikk b'), hj.tall(pott())); v2.className = 'dv2'; }
      if (m.v !== sistV && m.v) { [min, din].forEach((v, j) => { if (v !== '_' && sistV[j] === '_') { const e = q(`.dstor[data-j="${j}"]`); e.querySelector('.for').innerHTML = TING[v === 's' ? 'maske' : 'hjerte']; e.classList.add('snudd', v === 's' ? 'tyv' : 'snill'); hj.vibrer(j ? [50, 30, 90] : 40); } }); sistV = m.v; }
      if (ferdig && !v2.classList.contains('ferdig')) { const ut = min + din, d = hj.tall(pott() / 2), a = hj.tall(pott()); v2.classList.add('ferdig', ut); txt(q('.dkiste'), ut === 'ss' ? TING.kullnisse : m.g ? TING.aapen : TING.tom); txt(q('.dfikk b'), m.g ? '+' + hj.tall(m.g) : '0'); txt(q('.dfikk span'), { dd: `Dere delte! ${d} hver.`, sd: `Du tok alt fra ${n}!`, ds: `${n} tok ${a} fra deg!`, ss: 'Begge stjal. Kullnissen takker!' }[ut]); hj.vibrer({ dd: [40, 40, 40, 40, 80], sd: [30, 30, 30, 30, 30, 30, 160], ds: [320], ss: [120, 60, 220] }[ut]); if (m.g) hj.regn(ut === 'sd' ? 26 : 14); }
      if (!ferdig) txt(q('.dfikk span'), naaP ? 'Hvem får gullet?' : m.foran === 1 ? 'Dere er neste!' : m.foran === 2 ? 'Snart er det deres tur!' : 'Dere må vente litt …');
      txt(q('.dv2 h2'), m.f === 'slutt' ? 'Se på TV-en!' : ferdig ? (m.kast ? (m.kast === 's' ? 'En tyv! Ta igjen!' : 'Så snille! Send kjærlighet!') : { dd: 'Ærlige folk!', sd: 'Hi hi hi!', ds: 'Lurt!', ss: 'Å nei!' }[min + din]) : naaP ? (min !== '_' || din !== '_' ? 'Og så …' : 'Nå gjelder det!') : m.foran > 0 && m.kast ? (m.kast === 's' ? 'En tyv! Ta igjen!' : 'Så snille! Send kjærlighet!') : 'Se på TV-en!');
      v2.classList.toggle('naa', naaP && !ferdig); const k = m.kast; if (m.f === 'slutt') { kast.disabled = true; return; } kast.hidden = !k && !(m.na && m.foran !== 0); kast.disabled = !k; if (k) kast.dataset.h = k === 'h' ? 1 : ''; const t = k ? (k === 's' ? `${TING.ball}<b>Kast snøball!</b>` : `${TING.sendhjerte}<b>Send hjerter!</b>`) : `<b>${(m.na || []).slice(0, 1).map(([a, b]) => `${navn(a)} og ${navn(b)} …`).join('')}</b>`; if (kast.dataset.t !== t) { kast.dataset.t = t; kast.innerHTML = t; }
    }
    tegnValg();
    return { ramme(ny) {
      m = ny; if (!m.mot) return; const nk = [m.o, m.mot].join(); const snakk = m.f === 'par' || m.f === 'valg'; if (snakk && !L()) return;
      if (v1.hidden === snakk) { v1.hidden = !snakk; v2.hidden = snakk; if (!snakk) hj.vibrer([60, 40, 60]); }
      if (snakk) {
        if (L().o !== m.o) return; if (parN !== nk) { parN = nk; ordN = ''; nyttPar(); } if (ordN !== m.ord.join()) { ordN = m.ord.join(); ord(); }
        if (naa() - minT > 700 && (valg !== m.valg || laast !== m.laas[0])) { if (m.valg || !valg) { valg = m.valg; } laast = m.laas[0]; tegnValg(); }
        if (vist && naa() > vistTil && !(m.f === 'par')) { vist = false; tegnValg(); }
        const s = Math.ceil(m.ig / 1000), valgF = m.f === 'valg'; if (v1.dataset.f !== m.f) { v1.dataset.f = m.f; tegnValg(); } txt(q('.dtid span'), `${m.o ? 'Siste omgang' : 'Første omgang'}: <em>${hj.tall(pott())}</em> i kista`); if (s !== sek) { sek = s; txt(tidB, valgF ? String(s) : ''); tidB.hidden = !valgF; tidB.classList.toggle('hast', valgF && s <= 5); if (valgF && s <= 5 && s > 0 && !avgjort()) hj.vibrer(valg ? 12 : 35); v1.classList.toggle('mas', valgF && s <= 5 && !valg); } bar.style.transform = `scaleX(${valgF ? Math.min(1, m.ig / 16000) : 1})`;
        const b = m.b, e = q('.dsier'); if (b && b[1] !== bNr) { bNr = b[1]; txt(e, hj.esc(BOBLER[b[0]][0])); e.className = 'dsier ' + ({ l: 'l', t: 't' }[BOBLER[b[0]][1]] || ''); e.hidden = false; void e.offsetWidth; e.classList.add('ny'); hj.vibrer([15, 30, 15]); } else if (!b && !e.hidden) e.hidden = true;
        if (!m.eb) bobEl.querySelector('.sagt')?.classList.toggle('sagt', naa() - sagt < 700);
        if (m.laas[1] !== motLaas) { motLaas = m.laas[1]; if (motLaas) hj.vibrer([20, 40, 60]); tegnValg(); } q('.dlaast').hidden = !m.laas[1]; if (avgjort() && !begge) { begge = true; hj.vibrer([60, 40, 60, 40, 200]); tegnValg(); }
      } else avslor();
    } };
  },
  resultat(S, hj) {
    const h = S.fasit.u[hj.meg] || [], n = p => { const x = S.spillere.find(q => q.pid === p); return p === KULL ? 'Kullnissen' : x ? hj.esc(x.navn) : 'noen'; }, ut = h.map(x => x[1] + x[2]), sum = h.reduce((a, x) => a + x[3], 0), av = v => h.filter((_, i) => ut[i] === v).map(x => n(x[0])), og = l => [...new Set(l)].join(' og ');
    if (!h.length) return { tittel: 'Du var med!', under: '' }; const stj = av('sd'), lurt = av('ds'), delt = av('dd'), kull = av('ss');
    if (stj.length === 2) return { tittel: 'Mestertyv!', under: `${og(stj)} savner alt gullet.` }; if (delt.length === 2) return { tittel: 'Gull verdt!', under: `Du delte med ${og(delt)}.` }; if (lurt.length === 2) return { tittel: 'Lurt to ganger!', under: `Husk hva ${og(lurt)} gjorde.` }; if (kull.length === 2) return { tittel: 'To kister til Kullnissen', under: 'Tyver stjeler ikke fra tyver.' };
    if (stj.length) return { tittel: sum >= 1600 ? 'For et kupp!' : 'Du stjal en kiste!', under: `${og(stj)} glemmer det aldri.${lurt.length ? ` Men ${og(lurt)} lurte deg.` : ''}` }; if (lurt.length && !sum) return { tittel: 'Tomhendt!', under: `${og(lurt)} tok kista di.` }; if (lurt.length) return { tittel: 'For snill?', under: `${og(lurt)} tok kista di, men ${og(delt)} delte.` }; return { tittel: 'Delt glede!', under: `${og(delt)} var til å stole på.` };
  },
};
