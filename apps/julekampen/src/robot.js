// Robotvenner: motspillere for den som er alene, eller når dere er få. Kjører i en egen tråd på TV-siden, så bildet aldri hakker.
// Hver robot er en helt vanlig spiller med sin egen tilkobling. Lekene spilles av robotene fra prøvebenken (leker/<id>/test.js).
import BOT from 'leker:robot';
import { BANK } from './innhold.js';
import { robot as hagebot } from './hage.js';
import ORD from '../leker/tegn/ord.js';
import { STED, NAAL } from '../leker/kart/bank.js';
import { BANK as DELER } from '../leker/delen/bank.js';
import { BANK as BILDER } from '../leker/bilde/bank.js';
import { BANK as TEMAER } from '../leker/tema/sporsmal.js';
import { LAATER } from '../leker/laat/laater.js';
import { BANK as BAESJ, SLAG as BAESJSLAG, merke } from '../leker/baesj/bank.js';
const FLINK = [.6, .8, .4, .7, .3], ri = n => Math.floor(Math.random() * n), en = l => l[ri(l.length)], sjanse = p => Math.random() < p, alle = new Map(), lav = t => String(t).toLowerCase();
// Lekene med kart, bilder og låter sender aldri fasiten, så robotene slår den opp. Hvor flinke de er, avgjør fortsatt om de svarer riktig.
const VET = {
  kart: o => o.naal ? { i: NAAL.findIndex(r => r.navn === o.navn) } : o.valg.find(v => STED[v]?.join() === o.s.join()), delen: o => DELER[o.nr].valg[0], bilde: o => BILDER[BILDER.findIndex(r => r.slag === o.slag) + o.n].valg[0],
  tema: o => TEMAER.find(q => q.tekst === o.tekst && q.b === o.b)?.valg[0], laat: () => LAATER[lek?.l]?.t,
  baesj: o => { const r = BAESJ.find(q => q.type === o.type && (q.spm || BAESJSLAG[q.type].spm) === o.tekst && q.valg.every(v => o.valg.includes(merke(q, v)))); return r && merke(r, r.valg[0]); },
};
const fasit = (type, o, vet) => { const v = o && VET[type]?.(o); return v?.i >= 0 ? v : vet && o?.valg?.includes(v) ? { rett: o.valg.indexOf(v) } : undefined; };
let adr = '', lek = null, lys = 'fri', monster = [];

function robot({ hem, navn, fig, i }) {
  const r = { i, flink: FLINK[i % FLINK.length], k: '', S: null, m: null }; let ws, ferdig = false, vent = 500;
  const send = o => ws.readyState === 1 && ws.send(JSON.stringify(o)), svar = v => send({ t: 'svar', v }), senere = (ms, f) => { const k = r.k; setTimeout(() => !ferdig && r.k === k && f(), ms); };
  const aapne = () => {
    ws = new WebSocket(`${adr}?hem=${hem}`); ws.onopen = () => { vent = 500; }; ws.onmessage = e => les(JSON.parse(e.data));
    ws.onclose = e => { clearInterval(r.iv); r.k = ''; if (ferdig) return; if (e.code >= 4000) { r.stopp(); alle.delete(hem); return postMessage({ borte: hem }); } setTimeout(aapne, vent); vent = Math.min(5000, vent * 1.7); };
  };
  r.stopp = () => { ferdig = true; clearInterval(r.iv); ws.close(); };

  function triks(m) {
    const g = m.meg, pk = m.fase + m.runde, andre = m.spillere.filter(p => p.pid !== g.pid); if (!andre.length) return; const forst = [...andre].sort((a, b) => b.poeng - a.poeng)[0];
    if (g.lodd && r.lk !== pk) { r.lk = pk; senere(1500 + ri(2500), () => send({ t: 'skrapt' })); }
    if (['stilling', 'intro'].includes(m.fase) && g.kort?.length && !g.brukt && r.pk !== pk) { r.pk = pk; if (sjanse(.4)) senere(1000 + ri(3000), () => send({ t: 'kort', k: en(g.kort), paa: (sjanse(.45) ? forst : en(andre)).pid })); }
    if (m.fase === 'vedd' && r.vk !== pk) { r.vk = pk; senere(1500 + ri(4500), () => send(sjanse(.75) ? { t: 'vedd', paa: en(andre).pid, i: ri(g.innsatser?.length || 3) } : { t: 'vedd', nei: 1 })); }
    if (m.fase === 'fasit' && g.doble && r.dk !== pk) { r.dk = pk; if (sjanse(.25)) senere(1400, () => send({ t: 'dobbel' })); }
  }
  function les(m) {
    if (m.lekmeg) { if (m.lekmeg.h) r.hend = m.lekmeg.h; else r.m = m.lekmeg; return; }
    if (m.bom && r.S) return senere(900, () => svar(en(['en gammel sokk', 'brunost', 'lakris', 'gummistøvler', 'en nabo'])));
    if (m.feil || m.kortfeil || m.bom || m.lysmeg) return;
    if (!m.meg) return void send({ t: 'bli', navn, fig });
    const k = [m.fase, m.runde, m.q].join(), ny = k !== r.k; r.S = m; r.k = k; r.t0 = Date.now() - (m.varighet - m.igjen); triks(m); if (!r.hv && hagebot(m, ri)) { r.hv = 1; setTimeout(() => { r.hv = 0; const h = !ferdig && hagebot(r.S, ri); if (h) send(h); }, 900 + ri(2600)); } const sv = m.marsvin; if (sv?.pid === m.meg.pid && !sv.slutt && r.sv !== sv.id) { r.sv = sv.id; setTimeout(() => ferdig || send({ t: 'marsvin', klar: sjanse(.45 + r.flink * .4), gull: ri(5) }), 15000 + ri(7000)); } const ut = m.meg.utstem; if (ut && !ut.stemt && r.ut !== m.runde) { const [paa, n] = Object.entries(ut.har).sort((a, b) => b[1] - a[1])[0] || []; if (n ? sjanse(.55) : ny && sjanse(.05)) { r.ut = m.runde; senere(1200 + ri(1800), () => send({ t: 'stemut', paa })); } else if (n) r.ut = m.runde; } if (!ny) return;
    clearInterval(r.iv); const { type, spor } = m, om = () => Math.min(1800 + ri(6500), Math.max(300, m.igjen - 2000)), flink = r.flink;
    if (m.fase === 'innsats') return senere(om(), () => svar(ri(4)));
    if (m.fase === 'stem') { const sann = BANK.bloff.find(q => q[0] === spor.tekst)?.[1], fri = spor.valg.map((_, i) => i).filter(i => i !== m.meg.min), rett = spor.valg.findIndex(v => lav(v) === lav(sann)); return senere(om(), () => svar(sjanse(flink * .6) && fri.includes(rett) ? rett : en(fri))); }
    if (m.fase !== 'spor') return;
    if (BOT[type]) { // spiller leken i sanntid
      const minne = {}, vet = sjanse(.85); r.m = r.hend = null; lek = null;
      r.iv = setInterval(() => {
        const h = r.hend; r.hend = null; if (r.S.pause) return; const t = Date.now() - r.t0; let ut = [];
        if (type === 'tegn' && r.m?.f === 'tegn' && !r.m.jeg && !r.m.plass && ![...alle.values()].some(x => x.m?.jeg)) { const g = gjett(r.m.mk, minne, t); ut = g ? [{ g }] : []; }
        else try { ut = BOT[type]({ pid: r.S.meg.pid, i, m: r.m || undefined, h, info: r.S.spor?.lek, minne, t, flink, tilfeldig: ri, pids: r.S.spor?.med || [], tv: lek || undefined, L: fasit(type, r.S.spor?.lek, vet) }) || []; } catch (e) { r.feil ||= (console.warn('robot', type, e), 1); }
        for (const v of ut) send({ t: 'lek', v });
      }, 90); return;
    }
    if (type === 'lys') { let sist = lys, slurv = 0; r.iv = setInterval(() => { if (lys !== sist) { sist = lys; slurv = lys === 'snudd' && sjanse(.13 - flink * .1) ? 1 : 0; } send({ t: 'hold', v: lys !== 'snudd' || !!slurv }); }, 120); return; }
    if (type === 'slede') { let n = 0; const fart = 4 + flink * 4; r.iv = setInterval(() => send({ t: 'tapp', n: Math.round(n += fart * .2 * (.7 + Math.random() * .6)) }), 200); return; }
    if (type === 'husk') return senere(spor.visTid + 1200 + ri(2500), () => svar(sjanse(.35 + flink * .6) ? monster : monster.map((x, i) => i === monster.length - 1 ? (x + 1) % 4 : x)));
    if (type === 'snoball') return senere(om(), () => svar(sjanse(.3) ? 'dukk' : en(m.spillere.filter(p => p.pid !== m.meg.pid))?.pid || 'dukk'));
    if (type === 'lykke') return senere(om(), () => svar(sjanse([.95, .8, .6, .4, .25][m.q - 1] ?? .3) ? 0 : 1));
    const rad = BANK[type]?.find(q => q[0] === spor.tekst); if (!rad) return;
    if (type === 'bloff') return senere(om(), () => svar(rad[3][i % rad[3].length]));
    if (type === 'naermest') { const slark = rad[2] === '' ? 2 + ri(40 - flink * 30) : rad[1] * (.03 + Math.random() * (.7 - flink * .5)); return senere(om(), () => svar(Math.max(0, Math.round(rad[1] + (sjanse(.5) ? 1 : -1) * slark)))); }
    const rett = type === 'sant' ? (rad[1] ? 0 : 1) : type === 'flertall' ? ri(3) : spor.valg.indexOf(rad[1]); senere(om(), () => svar(sjanse(.3 + flink * .55) ? rett : ri(spor.valg.length)));
  }
  // Når et menneske tegner, gjetter roboten ut fra hvor langt ordet er og bokstavene som er vist.
  function gjett(maske, minne, t) {
    if (!maske || t < (minne.neste ||= t + 5000 + ri(6000))) return; minne.neste = t + 4500 + ri(8000); const vist = maske.replace(/_/g, '').length, m = lav(maske);
    const l = ORD.map(o => lav(o[0])).filter(o => o.length === m.length && [...o].every((c, i) => m[i] === '_' || m[i] === c) && !minne[o]); if (!l.length || (l.length > 6 && !vist && sjanse(.5))) return; const g = en(l); minne[g] = 1; return g;
  }
  aapne(); return r;
}

onmessage = ({ data: d }) => {
  if (d.adr) adr = d.adr;
  if (d.legg && !alle.has(d.legg.hem)) alle.set(d.legg.hem, robot(d.legg));
  if (d.lek) lek = d.lek;
  if (d.lys) lys = d.lys;
  if (d.monster) monster = d.monster;
};
