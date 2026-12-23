// Showet trådløst til TV-en, og lyden til en Bluetooth-høyttaler. Bluetooth kan bare bære lyd, så bildet går over wifi (Cast eller AirPlay).
import { lyd, vekk, utgang, valgtUtgang } from '/lyd.js';
import { alleFiler, taImot } from '/egne.js';

const ark = (id, tittel, inni) => { const d = document.createElement('dialog'); d.id = id; d.className = 'ark'; d.setAttribute('aria-label', tittel); d.innerHTML = `<h2>${tittel}</h2>${inni}<p class="arkord" role="status"></p><button class="knapp lukk">Ferdig</button>`; d.querySelector('.lukk').onclick = () => d.close(); d.addEventListener('keydown', e => e.stopPropagation()); document.body.append(d); return d; };
const STYKKE = 48 * 1024; // Chrome tar høyst 64 kB per melding

// Hovedskjermen gir oss rommet, og får beskjed når TV-en tar over og når den gir showet tilbake.
export function lagSending({ rom, sendt, tilbake }) {
  const kan = 'PresentationRequest' in window && !/Android|iPhone|iPad/.test(navigator.userAgent);
  const D = ark('sendD', 'Vis showet på TV-en', `${kan ? '<button class="knapp finn">Finn TV-er i nærheten</button>' : ''}<ul>
    ${kan ? '<li><b>Chromecast, Google TV eller TV med Cast</b>Trykk på knappen over og velg TV-en. Bilde og lyd flytter seg dit, og denne skjermen blir fjernkontroll.</li>' : ''}
    <li><b>iPhone, iPad eller Mac</b>Åpne Kontrollsenter og velg Skjermdublering. TV-en må ha AirPlay eller Apple TV.</li>
    <li><b>Android</b>Dra ned hurtigmenyen og velg Cast, Skjermdeling eller Smart View.</li>
    <li><b>Windows</b>Hold inne Windows-tasten og trykk K.</li>
    <li><b>Kabel</b>HDMI gir det skarpeste bildet og minst forsinkelse.</li></ul>
    <p>Bluetooth kan bare bære lyd. Har du en Bluetooth-høyttaler, velger du den under «Høyttaler».</p>`);
  const ord = D.querySelector('.arkord'); let kobling = null;
  const stans = () => { if (!kobling) return; kobling = null; document.body.classList.remove('sendt'); knapp(); tilbake(); };
  const knapp = () => { document.querySelector('#bSend').textContent = kobling ? 'Ta showet tilbake hit' : 'Vis på TV'; };
  async function finn() {
    const { kode, nokkel } = rom(), foresporsel = new PresentationRequest([`${location.origin}/tv#rom=${kode}&nokkel=${nokkel}`]);
    ord.textContent = 'Velg TV-en i lista til nettleseren …';
    try { kobling = await foresporsel.start(); } catch (e) {
      ord.textContent = e.name === 'NotAllowedError' || e.name === 'AbortError' ? 'Ingen TV ble valgt.' : 'Fant ingen TV. Maskinen og TV-en må være på samme wifi, og Cast må være på. Prøv ellers en av måtene under.'; return;
    }
    const k = kobling; k.binaryType = 'arraybuffer'; k.onterminate = () => k === kobling && stans(); // onclose betyr bare at samtalen ble brutt. Bildet kan fortsatt stå på TV-en
    k.onconnect = () => sendLaater(k); if (k.state === 'connected') sendLaater(k);
    document.body.classList.add('sendt'); knapp(); D.close(); sendt();
  }
  D.querySelector('.finn')?.addEventListener('click', finn);
  addEventListener('pagehide', () => kobling?.terminate?.());
  return { apne: () => { if (kobling) { const k = kobling; k.terminate(); return stans(); } ord.textContent = ''; D.showModal(); }, get sendt() { return !!kobling; } };
}
// TV-siden får en egen, tom nettleserprofil. Vertens egne låter må derfor sendes over i biter.
export async function sendLaater(k, vent = ms => new Promise(r => setTimeout(r, ms))) {
  for (const { id, tittel, fil } of alleFiler()) {
    const n = Math.ceil(fil.size / STYKKE); k.send(JSON.stringify({ laat: { id, tittel, n, type: fil.type } }));
    for (let i = 0; i < n; i++) { if (k.state !== 'connected') return; k.send(await fil.slice(i * STYKKE, (i + 1) * STYKKE).arrayBuffer()); if (i % 12 === 11) await vent(8); }
  }
}
export function mottak(k) {
  let h = null, biter = []; k.binaryType = 'arraybuffer';
  k.onmessage = e => {
    if (typeof e.data === 'string') { try { h = JSON.parse(e.data).laat || null; } catch { h = null; } biter = []; return; }
    if (!h) return; biter.push(e.data); if (biter.length === h.n) { taImot({ id: h.id, tittel: h.tittel, fil: new Blob(biter, { type: h.type }) }); h = null; biter = []; }
  };
}
// Kjører vi selv på TV-en, sendt fra en annen skjerm?
export const erSendt = () => !!navigator.presentation?.receiver;
export async function lyttSomTv() { const l = await navigator.presentation.receiver.connectionList; l.connections.forEach(mottak); l.onconnectionavailable = e => mottak(e.connection); }

// --- Høyttaler ---
export function lagHoyttaler() {
  const kan = 'setSinkId' in (window.AudioContext?.prototype || {}) || 'setSinkId' in HTMLMediaElement.prototype, M = navigator.mediaDevices;
  const D = ark('hoytD', 'Hvor skal lyden komme ut?', '<div class="utganger"></div><p class="hjelp"></p>'), ut = D.querySelector('.utganger'), hjelp = D.querySelector('.hjelp'), ord = D.querySelector('.arkord');
  const EGEN = 'Koble høyttaleren til maskinen (eller TV-en) i Bluetooth-innstillingene først. Er den den eneste høyttaleren, går lyden dit av seg selv.';
  const liste = async () => M?.enumerateDevices ? (await M.enumerateDevices()).filter(d => d.kind === 'audiooutput' && d.deviceId !== 'default' && d.deviceId !== 'communications') : [];
  async function velg(id, navn) {
    try { await utgang(id); vekk(); setTimeout(() => lyd.fasit(), 250); ord.textContent = id ? `Lyden går til ${navn}.` : 'Lyden følger maskinen.'; } catch { ord.textContent = 'Fikk ikke brukt den høyttaleren. Er den slått på?'; }
    vis();
  }
  async function vis() {
    const l = (await liste()).filter(d => d.label), naa = valgtUtgang();
    hjelp.textContent = !kan ? EGEN + ' Denne nettleseren lar ikke siden velge selv. Chrome og Edge kan det.' : l.length ? EGEN + ' Bluetooth gjør at lyden kommer litt etter bildet.' : 'Nettleseren viser ikke høyttalerne før du svarer ja til mikrofonen. Vi lytter ikke, det er bare slik den låser opp lista. ' + EGEN;
    ut.replaceChildren(...!kan ? [] : [['', 'Følg maskinen'], ...l.map(d => [d.deviceId, d.label.replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)$/i, '')])].map(([id, navn]) => { const b = document.createElement('button'); b.textContent = navn; b.setAttribute('aria-pressed', id === naa); b.onclick = () => velg(id, navn); return b; }));
    if (kan && !l.length) { const b = document.createElement('button'); b.className = 'finn'; b.textContent = 'Finn høyttalere'; b.onclick = finn; ut.append(b); }
  }
  async function finn() {
    try {
      if (M.selectAudioOutput) { const d = await M.selectAudioOutput(); return velg(d.deviceId, d.label); }
      (await M.getUserMedia({ audio: true })).getTracks().forEach(t => t.stop());
    } catch { ord.textContent = 'Fikk ikke hentet lista. ' + EGEN; return; }
    vis();
  }
  M?.addEventListener?.('devicechange', async () => { const id = valgtUtgang(); if (id && (await liste()).some(d => d.deviceId === id)) utgang(id).catch(() => {}); if (D.open) vis(); }); // høyttaleren ble slått på igjen
  return { apne: () => { ord.textContent = ''; vis(); D.showModal(); } };
}
