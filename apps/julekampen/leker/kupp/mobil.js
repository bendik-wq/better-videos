// Kortet ditt og ofrene på samme skjermbilde, så ingen knapper bytter plass under fingeren. Man kan ombestemme seg til alarmen går.
import { KORT, magnetPst } from './kort.js';
import { TING } from './ting.js';
const foran = (x, S) => { const r = [...S.spillere].sort((a, b) => b.poeng - a.poeng); return 1 + r.findIndex(q => q.poeng === x.poeng); };
export default {
  start(rot, S, hj) {
    rot.innerHTML = '<div class="kv1"><p class="ktid"><b>Hva er planen?</b><i></i></p><div class="kort3"></div><p class="kinfo" aria-live="polite"></p><div class="ofre"></div></div><div class="kv2"><h2>Se på TV-en!</h2><div class="kpo"><b></b><span></span></div><ul></ul><button class="hoppkn">Hopp!<small>Figuren din er på TV-en</small></button></div>';
    const q = s => rot.querySelector(s), v1 = q('.kv1'), v2 = q('.kv2'), kort3 = q('.kort3'), ofre = q('.ofre'), info = q('.kinfo'), tid = q('.ktid i'), N = hj.S.spillere.length; v2.hidden = true;
    let mitt = null, valgt = null, offer = null, bm = null, nett = '', po = null, nl = 0, sek = -1; const navn = p => hj.esc(hj.spiller(p)?.navn || 'noen'), tekst = t => t === 'magnet' ? `Ta ${magnetPst(N)} % fra alle` : KORT[t].kort;
    const send = () => { if (valgt && (!KORT[valgt].m || offer)) hj.send({ t: valgt, o: offer }); };
    const vis = () => {
      kort3.querySelectorAll('button').forEach(b => { const p = b.dataset.t === valgt; b.classList.toggle('valgt', p); b.setAttribute('aria-pressed', p); }); const m = valgt && KORT[valgt].m, klar = valgt && (!m || offer);
      info.className = 'kinfo' + (klar ? ' klar' : ''); info.innerHTML = !valgt ? 'Velg et kort. Ingen ser hva du gjør.' : m && !offer ? '<b>Hvem skal det gå ut over?</b>' : m ? `<b>Klar: ${valgt === 'agent' ? 'skygg' : valgt === 'bytte' ? 'bytt med' : valgt === 'kull' ? 'kull til' : 'ran'} ${navn(offer)}</b> Du kan ombestemme deg.` : `<b>Klar!</b> ${KORT[valgt].lang}`;
      ofre.classList.toggle('av', !m); const l = [...hj.S.spillere].filter(p => p.pid !== hj.meg && (valgt !== 'bytte' || !bm || bm.includes(p.pid))).sort((a, b) => b.poeng - a.poeng), n = l.map(p => p.pid).join() + valgt;
      if (nett !== n) { nett = n; ofre.innerHTML = l.map(p => `<button data-p="${hj.esc(p.pid)}">${hj.figur(p.fig)}<span>${hj.esc(p.navn)}</span><b>${foran(p, hj.S) === 1 ? TING.krone : ''}${hj.tall(p.poeng)}</b></button>`).join(''); ofre.querySelectorAll('button').forEach(b => b.onclick = () => { if (!valgt || !KORT[valgt].m) { valgt = 'lomme'; } offer = b.dataset.p; hj.vibrer(40); send(); vis(); }); }
      ofre.querySelectorAll('button').forEach(b => { const p = m && b.dataset.p === offer; b.classList.toggle('valgt', p); b.setAttribute('aria-pressed', p); });
    };
    const kortene = k => { mitt = k; kort3.innerHTML = ['lomme', 'hund', k].filter(Boolean).map((t, i) => `<button data-t="${t}" class="${i === 2 ? 'ditt' : ''} ${KORT[t].navn.length > 10 ? 'langt' : ''}">${i === 2 ? '<em>Ditt kort</em>' : ''}${TING[t]}<b>${KORT[t].navn}</b><small>${tekst(t)}</small></button>`).join(''); kort3.querySelectorAll('button').forEach(b => b.onclick = () => { valgt = b.dataset.t; if (valgt === 'bytte' && !bm?.includes(offer)) offer = null; hj.vibrer(30); send(); vis(); }); };
    q('.hoppkn').onclick = () => { hj.send({ hopp: 1 }); hj.vibrer(30); };
    const LIN = { tok: (h, n) => `Du stjal ${n} fra ${h}`, kullet: (h, n) => `Kullet ditt kostet ${h} ${n}`, bitt: (h, n) => `Hunden til ${h} tok deg. Du betalte ${n}`, ranet: (h, n) => `${h} stjal ${n} fra deg`, voff: (h, n) => `Vakthunden din stoppet ${h}. Du fikk ${n}`, dro: (h, n) => `Magneten ga deg ${n}`, dratt: (h, n) => `Magneten til ${h} tok ${n}`, ga: (h, n) => `Robin Hood tok ${n} fra deg`, neirobin: () => 'Hunden din jaget Robin Hood', fikk: (h, n) => `Robin Hood ga deg ${n}`, snappet: (h, n) => `Du snappet ${n} fra ${h}`, snytt: (h, n) => `${h} snappet ${n} av byttet ditt`, tom: h => `${h} stjal ingenting, så du fikk ingenting`, forbi: h => `Du er alt forbi ${h}, så sekken ble liggende`, byttet: (h, n) => `Du byttet med ${h} og gikk opp ${n}`, byttetbort: (h, n) => `${h} byttet med deg. Du gikk ned ${n}` };
    const linje = ([k, h, n]) => { const t = typeof h === 'number' ? `${h} tyver` : h ? navn(h) : ''; return `<li class="${n > 0 && k !== 'kullet' ? 'pluss' : n < 0 ? 'minus' : ''}">${LIN[k](t, hj.tall(Math.abs(n)))}</li>`; }; rot.linje = linje;
    return { ramme(m) {
      if (m.f === 'valg') {
        if (mitt !== m.k || !kort3.children.length) { bm = m.bm || null; kortene(m.k); if (m.v) { valgt = m.v.t; offer = m.v.o; } vis(); } else if (!valgt && m.v) { valgt = m.v.t; offer = m.v.o; vis(); } const s = Math.ceil(m.ig / 1000); if (s !== sek) { sek = s; tid.textContent = s; tid.classList.toggle('hast', s <= 4); if (s <= 3 && s > 0) hj.vibrer(20); } return;
      }
      if (v2.hidden) { v1.hidden = true; v2.hidden = false; hj.vibrer([120, 60, 120, 60, 200]); }
      if (po !== m.po) { if (po !== null) { hj.vibrer(m.po > po ? [30, 40, 30, 40, 60] : [220]); const e = q('.kpo'); e.classList.remove('opp', 'ned'); void e.offsetWidth; e.classList.add(m.po > po ? 'opp' : 'ned'); if (m.po > po) hj.regn(14); } po = m.po; q('.kpo b').textContent = hj.tall(po); } q('.kpo span').textContent = `poeng · ${m.pl}. plass`;
      if (m.l.length !== nl) { nl = m.l.length; q('ul').innerHTML = m.l.map(linje).reverse().join(''); }
    } };
  },
  resultat(S, hj) {
    const F = S.fasit, me = S.spillere.find(p => p.pid === hj.meg), g = me?.pluss || 0, l = F.mitt[hj.meg] || [], n = p => { const x = S.spillere.find(q => q.pid === p); return x ? hj.esc(x.navn) : 'noen'; }, k = l[0]?.[0], h = l[0]?.[1], hv = typeof h === 'number' ? `${h} tyver` : h ? n(h) : '';
    const T = { tok: ['Vellykket kupp!', `${hv} savner noen poeng.`], kullet: ['Svart gave levert!', `${hv} fikk kull.`], bitt: ['Bitt i baken!', `${hv} hadde vakthund.`], ranet: ['Du ble ranet!', `${hv} var på besøk.`], voff: ['Flink bisk!', `Hunden din stoppet ${hv}.`], dro: ['Magnetisk!', 'Du fikk litt fra alle.'], dratt: ['Dratt til magneten', `${hv} tok litt fra alle.`], ga: ['Snilt av deg!', 'Robin Hood tok fra de rike.'], fikk: ['Takk, Robin Hood!', 'De rike delte med deg.'], snappet: ['Mesteragent!', `Du snappet byttet til ${hv}.`], snytt: ['Snytt av en agent!', `${hv} snappet byttet ditt.`], tom: ['Du skygget feil person', `${hv} stjal ingenting.`], forbi: ['Sekken ble liggende', `Du var alt forbi ${hv}.`], byttet: ['Tidenes bytte!', `Du fikk poengene til ${hv}.`], byttetbort: ['Du ble byttet bort!', `${hv} tok poengsummen din.`], neirobin: ['Ingen Robin Hood her', 'Hunden din passet på.'] };
    if (F.ny === hj.meg && F.gml !== hj.meg) return { tittel: 'Du leder!', under: T[k]?.[1] || 'De andre rotet det til for seg selv.' }; if (!l.length) return { tittel: 'Ikke rørt!', under: 'Ingen tok noe fra deg denne gangen.' }; const [tittel, under] = T[k] || []; void g; return { tittel, under };
  },
};
