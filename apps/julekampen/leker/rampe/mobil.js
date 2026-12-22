// Alle mobiler ser like ut, uansett rolle. Det hemmelige vises bare mens fingeren holder på kortet.
import { TING } from './ting.js';
const og = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' og ' + l.at(-1);
export default {
  start(rot, S, hj) {
    rot.innerHTML = `<h2></h2><div class="del"></div><button class="kort svaer"><i class="laas utpa">${TING.laas}</i><b class="utpa">Hold her for å se rollen din</b><span class="utpa">Skjul skjermen for naboen</span><b class="inni navn"></b><span class="inni info"></span><span class="inni ekstra"></span></button>`;
    const q = s => rot.querySelector(s), h = q('h2'), del = q('.del'), kort = q('.kort'); let na = '', ferdig = '', sisteRes = 0, tekst = '';
    const vis = v => { if (kort.classList.contains('vis') === v) return; kort.classList.toggle('vis', v); if (v) { hj.vibrer(30); hj.send({ sett: 1 }); } };
    kort.onpointerdown = e => { e.preventDefault(); try { kort.setPointerCapture(e.pointerId); } catch {} vis(true); }; kort.onpointerup = kort.onpointercancel = kort.onlostpointercapture = () => vis(false);
    const si = t => { if (t !== tekst) h.innerHTML = tekst = t; }, sek = m => { const n = Math.ceil(m.ig / 1000); return n === 1 ? '1 sekund' : `${n} sekunder`; };
    const nett = () => { del.innerHTML = `<div class="nett">${hj.S.spillere.filter(p => p.pid !== hj.meg && hj.S.spor.med.includes(p.pid)).map(p => `<button data-p="${hj.esc(p.pid)}">${hj.figur(p.fig)}${hj.esc(p.navn)}</button>`).join('')}</div>`; del.querySelectorAll('button').forEach(b => b.onclick = () => { merk(b.dataset.p); hj.vibrer(40); hj.send({ stem: b.dataset.p }); }); };
    const merk = p => del.querySelectorAll('.nett button').forEach(b => b.classList.toggle('valgt', b.dataset.p === p));
    const knapper = () => {
      del.innerHTML = `<button class="valg" data-v="g">${TING.gave}Legg i en gave</button><button class="valg" data-v="l">${TING.frist}Fall for fristelsen<small>Hold på kortet for å se hva den er</small></button>`;
      del.querySelectorAll('button').forEach(b => b.onclick = () => { hj.send({ valg: b.dataset.v }); hj.vibrer([30, 40, 60]); pakket(); });
    };
    const pakket = () => { del.innerHTML = `<button class="pakket">${TING.pose}<b>Pakket inn!</b><span>Ingen kan se hva du valgte.<br>Trykk her for å ombestemme deg.</span></button>`; del.firstChild.onclick = knapper; };
    const gisp = () => { del.innerHTML = '<div class="res"></div><button class="gisp">Gisp!<small>Få figuren din til å hoppe</small></button>'; q('.gisp').onpointerdown = e => { e.preventDefault(); hj.send({ gisp: 1 }); hj.vibrer(35); }; };
    return { ramme(m) {
      if (m.kikk) kort.classList.add('vis');
      const mk = (m.mk || []).map(p => hj.spiller(p)?.navn).filter(Boolean), rolle = m.r + mk.join() + (m.v || '');
      if (rolle !== ferdig) { ferdig = rolle; q('.navn').textContent = m.r ? 'Rampenisse' : 'Snill nisse'; q('.info').textContent = (m.r ? 'Fristelsen din er en kullklump. Den gir deg 220 poeng, men kan røpe deg.' : 'Fristelsen din er en pepperkake. Den gir deg 80 poeng, men et tomt hull i sekken.') + (m.v ? ` Du valgte ${m.v === 'g' ? 'gaven' : 'fristelsen'}.` : ''); q('.ekstra').textContent = m.r ? (mk.length ? `Du er på lag med ${og(mk)}. Ikke bli tatt!` : 'Oppfør deg helt vanlig. Ikke bli tatt!') : m.n > 1 ? `Legg i gaver, og finn de ${m.n} rampenissene!` : 'Legg i gaver, og finn rampenissen!'; }
      const ny = m.f + m.nr; kort.classList.toggle('svaer', m.f === 'rolle');
      if (ny !== na) { na = ny; sisteRes = 0; hj.vibrer(m.f === 'pakk' && m.med ? [60, 50, 60] : 30); if (m.f === 'rolle') del.innerHTML = ''; else if (m.f === 'pakk') m.med ? m.v ? pakket() : knapper() : nett(); else if (m.f === 'stem') nett(); else gisp(); }
      if (m.f === 'rolle') si('Er du snill eller rampete?');
      if (m.f === 'pakk') { si(m.med ? `Pakk i hemmelighet!<small>${sek(m)} igjen</small>` : 'Du står over dette lasset<small>Mistenker du noen? Trykk på figuren.</small>'); if (!m.med) merk(m.s); }
      if (m.f === 'aapne') { const r = m.res; if (r && !sisteRes) { sisteRes = 1; hj.vibrer(r.k ? [180, 60, 260] : [40, 40, 40]); q('.res').innerHTML = `<span>${TING.gave}${r.g}</span><span>${TING.kake}${r.t}</span><span>${TING.kull}${r.k}</span>`; } si(!r ? 'Se på TV-en!<small>Hva ligger i sekken?</small>' : r.k ? `Kull i lasset!<small>${m.med && m.nr ? 'Nå er du mistenkt …' : 'Noen i gjengen er rampete.'}</small>` : r.ok ? 'Rent lass!<small>Alle snille får 120 poeng.</small>' : 'For få gaver!<small>Hvem har spist pepperkaker?</small>'); }
      if (m.f === 'stem') { si(`Hvem er rampenissen?<small>${m.s ? 'Du kan ombestemme deg' : 'Trykk på den du mistenker'}. ${sek(m)} igjen</small>`); merk(m.s); }
      if (m.f === 'avsl') si('Se på TV-en!<small>Nå kommer sannheten for en dag.</small>');
    } };
  },
  resultat(S, hj) {
    const F = S.fasit, p = hj.meg, kull = (F.kull[p] || []).length;
    if (F.rampe.includes(p)) return F.tatt.includes(p) ? { tittel: 'Tatt på fersken!', under: kull ? `Men du rakk å lure kull i ${kull} lass.` : 'Og du som ikke la i en eneste kullklump.' } : { tittel: 'Du slapp unna!', under: kull ? `Kull i ${kull} lass, og ingen fikk deg i lyset.` : 'Så snill at ingen merket noe.' };
    return F.jegere.includes(p) ? { tittel: 'Du gjennomskuet det!', under: 'Du stemte på en ekte rampenisse.' } : { tittel: 'Lurt!', under: F.kand.includes(p) ? 'Og de andre trodde det var deg.' : F.tatt.length ? 'Heldigvis fulgte de andre bedre med.' : 'Rampenissen gikk rett forbi nesa di.' };
  },
};
