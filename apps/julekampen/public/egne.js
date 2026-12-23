// Vertens egne låter. Lydfilene blir liggende i nettleseren på TV-maskinen (IndexedDB). Bare titlene sendes til rommet.
import { esc } from '/delt.js';
const MAKS = 40; let liste = [], base = null, meld = () => {}; // [{ id, tittel, fil }]
const db = () => base ||= new Promise((ok, nei) => { const r = indexedDB.open('julekampen', 1); r.onupgradeneeded = () => r.result.createObjectStore('laater', { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => nei(r.error); });
const lagre = async gjor => { try { const t = (await db()).transaction('laater', 'readwrite'); gjor(t.objectStore('laater')); } catch {} }; // går det ikke, varer lista til siden lukkes
export const titler = () => liste.map(l => [l.id, l.tittel]);
export const fil = id => liste.find(l => l.id === id)?.fil;
export const alleFiler = () => liste; // når showet sendes til TV-en, må låtene bli med
export const taImot = l => { if (typeof l.id !== 'string' || liste.length >= MAKS || liste.some(x => x.id === l.id)) return; liste.push({ ...l, tittel: String(l.tittel).slice(0, 50) }); vis(); meld(); };
export async function hent(naarEndret) { meld = naarEndret; try { const s = (await db()).transaction('laater').objectStore('laater').getAll(); await new Promise((ok, nei) => { s.onsuccess = ok; s.onerror = nei; }); liste = s.result; } catch {} vis(); meld(); }
// «03 - Last Christmas (Official Video).mp3» → «Last Christmas»
export const ryddTittel = n => n.replace(/\.[^.]{2,5}$/, '').replace(/_/g, ' ').replace(/\s*[([][^)\]]*(official|video|audio|lyric|remaster|\bhd\b|\bhq\b|kbps)[^)\]]*[)\]]/gi, '').replace(/^\s*\d{1,3}\s*[-.)]+\s*(?=\S)|^\s*0\d\s+(?=\S)/, '').replace(/\s+/g, ' ').trim().slice(0, 50) || 'Uten navn';
const kanSpilles = f => new Promise(ok => { const a = new Audio(), u = URL.createObjectURL(f), ferdig = v => { clearTimeout(t); a.src = ''; URL.revokeObjectURL(u); ok(v); }, t = setTimeout(() => ferdig(false), 8000); a.preload = 'metadata'; a.onloadedmetadata = () => ferdig(a.duration > 15); a.onerror = () => ferdig(false); a.src = u; });
const lik = t => t.toLowerCase().replace(/[^\p{L}\d]/gu, '');

const D = document.createElement('dialog'); D.id = 'egneD'; D.className = 'ark'; D.setAttribute('aria-label', 'Egne låter');
D.innerHTML = '<h2>Egne låter</h2><p>Velg minst fire musikkfiler på denne maskinen. Musikken blir liggende her. Bare titlene sendes til mobilene, som svaralternativer.</p><label class="knapp">Velg filer<input type="file" accept="audio/*,.mp3,.m4a,.aac,.ogg,.opus,.wav,.flac" multiple></label><p class="egneord" role="status"></p><ol></ol><button class="knapp lukk">Ferdig</button>';
document.body.append(D);
const ord = D.querySelector('.egneord'), ol = D.querySelector('ol'); let lagt = 0;
function vis(tekst, etter = '') {
  ord.textContent = tekst || (liste.length >= 4 ? `${liste.length} låter er klare. Runden «Våre egne låter» kommer med i showet.` : liste.length ? `${liste.length} av minst 4 låter.` : 'Ingen låter ennå.') + etter;
  ol.innerHTML = liste.map(l => `<li><input value="${esc(l.tittel)}" maxlength="50" data-id="${esc(l.id)}" aria-label="Tittel"><button data-bort="${esc(l.id)}" aria-label="Fjern ${esc(l.tittel)}">Fjern</button></li>`).join('');
  const k = document.querySelector('#bEgne'); if (k) k.textContent = liste.length ? `Egne låter (${liste.length})` : 'Egne låter';
}
D.querySelector('input[type=file]').onchange = async e => {
  const filer = [...e.target.files]; e.target.value = ''; const nei = []; let n = 0;
  for (const f of filer) {
    vis(`Sjekker ${++n} av ${filer.length} …`); const tittel = ryddTittel(f.name);
    if (liste.length >= MAKS || liste.some(l => lik(l.tittel) === lik(tittel)) || !await kanSpilles(f)) { nei.push(tittel); continue; }
    const l = { id: Date.now().toString(36) + (lagt++).toString(36), tittel, fil: f }; liste.push(l); await lagre(s => s.put(l));
  }
  vis('', nei.length ? ` Disse ble ikke med (duplikat, for kort, full liste eller et format nettleseren ikke kan spille): ${nei.join(', ')}.` : ''); meld();
};
ol.addEventListener('change', e => { const l = liste.find(x => x.id === e.target.dataset.id), t = e.target.value.replace(/\s+/g, ' ').trim(); if (!l) return; if (!t || liste.some(x => x !== l && lik(x.tittel) === lik(t))) return void (e.target.value = l.tittel); l.tittel = t; lagre(s => s.put(l)); vis(); meld(); });
ol.addEventListener('click', e => { const id = e.target.dataset.bort; if (!id) return; liste = liste.filter(l => l.id !== id); lagre(s => s.delete(id)); vis(); meld(); });
D.querySelector('.lukk').onclick = () => D.close();
D.addEventListener('keydown', e => e.stopPropagation()); // snarveiene på TV-en skal ikke slå til mens man skriver
export const apne = () => { vis(); D.showModal(); };
globalThis.jkLaater = { fil }; // lekene ligger i en egen pakke
