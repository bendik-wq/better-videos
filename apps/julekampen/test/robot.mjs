// Robotvennene spiller et helt show mot hverandre: node test/robot.mjs <adresse> <id,id,…|kort|full> [antall]. Tar sanntid. Ingen robot får kaste en feil, og ingen lek får stå stille.
import assert from 'node:assert/strict';
import vm from 'node:vm';
const [adr = 'http://localhost:8788', hva = 'kort', antall = 4] = process.argv.slice(2), leker = ['kort', 'full', 'maraton'].includes(hva) ? null : hva.split(',');
const { kode, nokkel } = await (await fetch(adr + '/api/rom', { method: 'POST' })).json(), ws = adr.replace('http', 'ws') + `/api/rom/${kode}/ws`, feil = [];
const traad = vm.createContext({ WebSocket, setTimeout, clearTimeout, setInterval, clearInterval, Date, Math, JSON, Map, postMessage: d => feil.push('kastet ut: ' + JSON.stringify(d)), console: { ...console, warn: (...a) => feil.push(a.map(x => x?.stack?.slice(0, 300) || x).join(' ')) }, crypto, structuredClone, performance });
vm.runInContext(await (await fetch(adr + '/robot.js')).text(), traad); const send = d => traad.onmessage({ data: d }); send({ adr: ws });
for (let i = 0; i < +antall; i++) send({ legg: { hem: 'robot' + i + kode, navn: ['Bot-Hild', 'Bot-Olf', 'Ro-Berta', 'Roar-Bot', 'Ro-Bert'][i], fig: i, i } });
const tv = new WebSocket(ws + `?rolle=tv&nokkel=${nokkel}`), sett = {}; let forrige = '', startet = false, sist = Date.now();
await new Promise((ferdig, brudd) => {
  const vakt = setInterval(() => { if (Date.now() - sist > 150e3) { clearInterval(vakt); brudd(new Error('står stille i ' + forrige)); } }, 2000);
  tv.onmessage = e => {
    const m = JSON.parse(e.data); if (m.lys) return send({ lys: m.lys.s }); if (m.lek) return send({ lek: m.lek }); if (m.tapp) return; if (m.monster) send({ monster: m.monster });
    if (m.fase === 'lobby' && m.spillere.length === +antall && !startet) { startet = true; tv.send(JSON.stringify({ t: 'start', ...(leker ? { leker } : { lengde: hva }) })); }
    const k = [m.fase, m.runde, m.q].join(); if (k === forrige) return; forrige = k; sist = Date.now();
    if (m.fase === 'fasit') { const p = m.spillere.map(x => x.pluss); (sett[m.type] ||= []).push(...p); console.log(m.type.padEnd(9), m.q, p.join(' ')); }
    if (['apning', 'intro', 'stilling'].includes(m.fase)) setTimeout(() => tv.send(JSON.stringify({ t: 'neste' })), m.fase === 'stilling' ? 2500 : 900);
    if (m.fase === 'fasit') setTimeout(() => forrige === k && tv.send(JSON.stringify({ t: 'neste' })), 2600);
    if (m.fase === 'slutt') { clearInterval(vakt); ferdig(m); }
  };
});
for (const l of leker || []) assert.ok(sett[l], l + ' ble ikke spilt'); for (const [l, p] of Object.entries(sett)) if (!['kupp', 'premier', 'rakett', 'lykke'].includes(l)) assert.ok(p.some(x => x !== 0), 'ingen fikk poeng i ' + l);
assert.deepEqual(feil, [], 'feil i robotene'); console.log('ROBOT OK:', Object.keys(sett).join(', ')); process.exit(0);
