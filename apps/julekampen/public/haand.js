// Trikskortene på mobilen: hånda, valg av offer, skrapelodd, snøstorm, veddemål og dobbelt eller kvitt.
import { esc, tall, figur, fullt, medAdj } from '/delt.js';
import { KORT, kortHtml, myntHtml } from '/kort.js';
const $ = s => document.querySelector(s), rolig = matchMedia('(prefers-reduced-motion:reduce)').matches;
const HANDLING = { tyv: n => `Stjel fra ${n}`, snylter: n => `Snylt på ${n}`, storm: n => `Snø ned ${n}` };

export function lagHaand({ send, regn }) {
  const ark = document.createElement('div'); ark.id = 'kortark'; ark.hidden = true; ark.setAttribute('role', 'dialog'); document.body.append(ark);
  const rop = document.createElement('div'); rop.id = 'rop'; rop.setAttribute('aria-live', 'polite'); document.body.append(rop);
  let S = null, tegnet = '', forKort = [], apent = '', sett = 0, stormSett = '', dobler = 0, dobletRunde = '', storm = null;
  const vibrer = m => navigator.vibrate?.(m), navn = pid => esc(fullt(S.spillere.find(p => p.pid === pid), 22) || 'noen'), fig = pid => figur(S.spillere.find(p => p.pid === pid)?.fig ?? 0);
  const lukk = () => { ark.hidden = true; ark.className = ''; ark.replaceChildren(); apent = ''; };
  const kanSpille = () => ['intro', 'stilling'].includes(S.fase) && !S.pause && !S.meg.brukt;

  // --- Vifta med kort ---
  const html = m => m.meg.kort ? '<div id="haand"></div>' : '';
  function vis(m) {
    const ny = S?.runde !== m.runde || S?.fase !== m.fase; S = m; const { meg } = S; if (ny && m.fase === 'spor') dobler = 0;
    hendelser(); snoNed(); doble();
    if (meg.lodd && ['intro', 'stilling'].includes(S.fase)) skrapelodd(meg.lodd); else if (apent === 'skrap' && !ark.querySelector('.ferdig')) lukk();
    if (KORT[apent] && !ark.classList.contains('kaster') && (!kanSpille() || !meg.kort?.includes(apent))) lukk();
    const el = $('#haand'); if (!el || !meg.kort) return; const n = [meg.kort.join(), meg.brukt, el.dataset.nr ||= Math.random()].join('|'); if (n === tegnet) return; tegnet = n;
    const nye = meg.kort.filter(k => !forKort.includes(k)); forKort = [...meg.kort]; if (nye.length) vibrer([15, 60, 15]);
    if (!meg.kort.length) return el.innerHTML = `<p class="haandord">${meg.brukt ? 'Trikset er spilt. Nytt kort kommer etter runden.' : S.runde === 1 && S.fase === 'intro' ? 'Etter første runde får du to trikskort å stjele og satse med.' : ''}</p>`;
    el.innerHTML = `<p class="haandord">${meg.brukt ? 'Trikset er spilt. Resten sparer du til neste pause.' : 'Trikskortene dine. Trykk på ett for å spille det.'}</p><div class="vifte ${meg.brukt ? 'brukt' : ''}" style="--n:${meg.kort.length}">${meg.kort.map((k, i) => `<button data-k="${k}" class="${nye.includes(k) ? 'nytt' : ''}" style="--i:${i - (meg.kort.length - 1) / 2};--d:${nye.indexOf(k) * .18}s" aria-label="${KORT[k].navn}: ${KORT[k].tekst}">${kortHtml(k)}</button>`).join('')}</div>`;
    el.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { vibrer(20); apneKort(b.dataset.k); });
  }
  function apneKort(k, feil = '') {
    const d = KORT[k], kan = kanSpille(), andre = S.spillere.filter(p => p.pid !== S.meg.pid).sort((a, b) => b.poeng - a.poeng); let paa = null; apent = k;
    ark.hidden = false; ark.className = 'inn'; ark.innerHTML = `<div class="arkinni"><div class="stortkort">${kortHtml(k)}</div><p class="korttekst">${d.tekst}</p><p class="feil" role="alert">${esc(feil)}</p>${d.mal && kan ? `<h3>${d.mal}</h3><div class="ofre">${andre.map((p, i) => `<button data-p="${p.pid}">${figur(p.fig)}<span>${medAdj(p)}</span><i>${tall(p.poeng)}</i></button>`).join('')}</div>` : ''}<div class="arkned"><button class="knapp" id="spillkort" ${d.mal || !kan ? 'disabled' : ''}>${!kan ? 'Kan spilles i neste pause' : d.mal ? 'Velg en' : 'Spill kortet'}</button><button class="knapp stille" id="spar">Spar det</button></div></div>`;
    ark.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { paa = b.dataset.p; vibrer(15); ark.querySelectorAll('[data-p]').forEach(x => x.setAttribute('aria-pressed', x === b)); const s = $('#spillkort'); s.disabled = false; s.textContent = HANDLING[k](S.spillere.find(p => p.pid === paa).navn); });
    $('#spar').onclick = lukk; ark.onclick = e => { if (e.target === ark) lukk(); };
    $('#spillkort').onclick = () => { if (!send({ t: 'kort', k, paa })) return; ark.classList.add('kaster'); vibrer([20, 30, 60]); ark.sist = k; setTimeout(() => { if (ark.classList.contains('kaster')) lukk(); }, k === 'lodd' ? 500 : 1500); if (k !== 'lodd') setTimeout(() => { const t = ark.querySelector('.korttekst'); if (t) t.textContent = k === 'vakt' ? 'Vakthunden passer på deg nå. Ikke si det til noen!' : 'Se på TV-en!'; }, 250); };
  }
  const feil = t => { vibrer(80); apneKort(ark.sist || S.meg.kort[0], t); };

  // --- Flate som skrapes eller gnis bort med fingeren ---
  function skrapeflate(c, { tykk, mal, ferdig, paa }) {
    const x = c.getContext('2d', { willReadFrequently: true }); let sist = null, n = 0, over = false; x.lineCap = x.lineJoin = 'round';
    const pkt = e => { const b = c.getBoundingClientRect(); return [(e.clientX - b.left) * c.width / b.width, (e.clientY - b.top) * c.height / b.height]; };
    const dra = e => { const p = pkt(e); x.globalCompositeOperation = 'destination-out'; x.lineWidth = tykk * c.width / c.getBoundingClientRect().width; x.beginPath(); x.moveTo(...(sist || [p[0] - .1, p[1]])); x.lineTo(...p); x.stroke(); sist = p; paa?.(e); if (++n % 6 === 0) vibrer(6); if (n % 9 === 0) maal(); };
    const maal = () => { if (over) return; const d = x.getImageData(0, 0, c.width, c.height).data; let t = 0, a = 0; for (let i = 3; i < d.length; i += 4 * 37) { a++; if (d[i] < 90) t++; } if (t / a > mal) { over = true; ferdig(); } };
    c.style.touchAction = 'none'; c.onpointerdown = e => { e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch {} sist = null; dra(e); }; c.onpointermove = e => { if (e.buttons || e.pressure) dra(e); }; c.onpointerup = c.onpointercancel = () => { sist = null; maal(); };
    return x;
  }
  function skrapelodd({ v, pott }) {
    if (apent === 'skrap') return; apent = 'skrap'; ark.hidden = false; ark.className = 'inn'; ark.onclick = null; const flaks = v > 0;
    ark.innerHTML = `<div class="arkinni"><div class="lodd ${pott ? 'jackpot' : ''}"><h3>Skrapeloddet</h3><div class="loddfelt"><div class="gevinst">${pott ? '<small>Hele Julepotten!</small>' : ''}<b>${flaks ? tall(v) : 'Kull!'}</b>${flaks ? '<small>poeng til deg</small>' : '<small>Nissen beklager. Eller, ikke egentlig.</small>'}</div><canvas width="560" height="300"></canvas></div><p>Skrap med fingeren</p></div></div>`;
    const c = ark.querySelector('canvas'), x = skrapeflate(c, { tykk: 40, mal: .52, ferdig: () => {
      send({ t: 'skrapt' }); const l = ark.querySelector('.lodd'); c.classList.add('vekk'); l.classList.add('ferdig'); l.lastElementChild.textContent = flaks ? 'Se på TV-en!' : 'Bedre lykke neste gang'; if (flaks) { regn(pott ? 70 : 14 + v / 25); vibrer(pott ? [40, 40, 40, 40, 200] : [30, 40, 60]); } else vibrer([120, 50, 120]);
      setTimeout(() => apent === 'skrap' && lukk(), pott ? 4200 : 2400); } });
    const g = x.createLinearGradient(0, 0, 560, 300); [['#8f98ad', 0], ['#e9eef8', .25], ['#a5aec2', .5], ['#f3f6fc', .72], ['#8f98ad', 1]].forEach(([f, o]) => g.addColorStop(o, f)); x.fillStyle = g; x.fillRect(0, 0, 560, 300);
    x.globalAlpha = .2; for (let i = 0; i < 46; i++) { const a = (i * 97) % 560, b = (i * 61) % 300, r = 7 + i % 4 * 3; x.beginPath(); for (let j = 0; j < 10; j++) x.lineTo(a + Math.cos(j * .628 - 1.57) * r * (j % 2 ? .45 : 1), b + Math.sin(j * .628 - 1.57) * r * (j % 2 ? .45 : 1)); x.fillStyle = i % 2 ? '#fff' : '#5a6480'; x.fill(); } x.globalAlpha = 1;
    x.fillStyle = '#4b546e'; x.textAlign = 'center'; x.font = "52px 'Titan One', sans-serif"; x.fillText('SKRAP HER', 280, 168);
  }
  // --- Snøstorm: snøen må gnis bort før man kan svare ---
  function snoNed() {
    const nr = S.runde + S.kode; if (!S.meg.storm || S.fase !== 'spor') { if (S.fase !== 'spor' && storm) { storm.remove(); storm = null; } return; } if (stormSett === nr) return; stormSett = nr;
    storm = document.createElement('div'); storm.id = 'storm'; storm.innerHTML = '<canvas></canvas><p><b>Snøstorm!</b>Gni bort snøen for å svare</p>'; document.body.append(storm); vibrer([200, 60, 200, 60, 300]);
    const c = storm.firstChild, b = innerWidth, h = innerHeight; c.width = Math.round(b / 2); c.height = Math.round(h / 2); const bort = () => { if (!storm) return; const s = storm; storm = null; s.classList.add('smelt'); vibrer([20, 30, 20]); setTimeout(() => s.remove(), 700); };
    const x = skrapeflate(c, { tykk: Math.max(74, b * .2), mal: .66, ferdig: bort, paa: () => storm?.classList.add('gnis') }), g = x.createLinearGradient(0, 0, 0, c.height); g.addColorStop(0, '#dbe9ff'); g.addColorStop(1, '#ffffff'); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < 420; i++) { const a = Math.random() * c.width, t = Math.random() * c.height, r = 6 + Math.random() * 26, q = x.createRadialGradient(a, t - r * .3, 1, a, t, r); q.addColorStop(0, '#ffffffcc'); q.addColorStop(.7, '#ffffff44'); q.addColorStop(1, '#a9c2ec00'); x.fillStyle = q; x.beginPath(); x.arc(a, t, r, 0, 7); x.fill(); }
    for (let i = 0; i < 500; i++) { x.fillStyle = i % 3 ? '#ffffff' : '#b9cff2'; x.fillRect(Math.random() * c.width, Math.random() * c.height, 1.6, 1.6); }
    setTimeout(bort, 9000);
  }
  // --- Rop på mobilen når noen gjør noe med deg ---
  function hendelser() {
    for (const e of S.triks || []) { if (e.id <= sett) continue; sett = e.id; if (e.om < -2500) continue; const t = tekst(e); if (t) setTimeout(() => ropUt(t[0], t[1], t[2]), Math.max(0, e.om) + (e.k === 'kastet' ? 2900 : 500)); }
  }
  function tekst(e) {
    const m = S.meg.pid, n = e.d?.[m], a = navn(e.av), jeg = e.av === m;
    if (e.k === 'vedd') return n > 0 ? [`Veddemålet gikk inn: +${tall(n)}!`, 'bra', e.vinnere[0]] : n < 0 ? [`Veddemålet røk. ${tall(n)}`, 'au', e.vinnere[0]] : null;
    if (e.k === 'kastet') { const l = S.lag?.[e.til]?.navn; return e.paa === m ? [`Laget stemte deg ut! Nå er du på ${l}${n ? `, med ${tall(n)} i sluttpakke` : ''}.`, 'au', m] : n ? [`Sluttpakke til ${navn(e.paa)}: ${tall(-n)} fra deg`, 'au', e.paa] : null; }
    if (jeg) return e.bitt ? [`Vakthunden til ${navn(e.paa)} beit deg!${e.n ? ` −${tall(e.n)}` : ''}`, 'au', e.paa] : null;
    if (e.bitt && e.paa === m) return [`Vakthunden din beit ${a}!${n ? ` +${tall(n)}` : ''}`, 'bra', e.av];
    if (e.k === 'snylter' && e.paa === m) return [`${a} snylter på deg i neste runde!`, 'au', e.av];
    if (e.k === 'storm' && e.paa === m) return [`${a} sender en snøstorm mot deg!`, 'au', e.av];
    if (!n) return null; if (n < 0) return [{ tyv: `${a} stjal ${tall(-n)} fra deg!`, bytte: `${a} byttet til seg ${tall(-n)} av dine!`, robin: `Robin Nisse tok ${tall(-n)} fra deg!`, skatt: `${a} krevde inn ${tall(-n)} av deg!` }[e.k] || `${tall(n)}`, 'au', e.av]; return [`Robin Nisse ga deg ${tall(n)}!`, 'bra', e.av];
  }
  function ropUt(t, slag, pid) { const d = document.createElement('div'); d.className = 'rop ' + slag; d.innerHTML = `${fig(pid)}<b>${t}</b>`; rop.replaceChildren(d); vibrer(slag === 'au' ? [160, 60, 160] : [30, 40, 60]); if (slag === 'bra') regn(16); setTimeout(() => d.remove(), 3600); }

  // --- Veddemål ---
  function vedd(app, tid) {
    const L = [...S.spillere].sort((a, b) => b.poeng - a.poeng), o = S.vedd?.odds || {}; let paa = null, i = null;
    app.innerHTML = tid + `<h2>Hvem vinner runden?</h2><p>Vedd på den du tror får flest poeng i ${esc(S.navn)}. Du kan satse på deg selv.</p><div class="veddliste">${L.map(p => `<button data-p="${p.pid}">${figur(p.fig)}<span>${p.pid === S.meg.pid ? 'Meg selv' : medAdj(p)}</span><i>×${String(o[p.pid] ?? 2).replace('.', ',')}</i></button>`).join('')}</div><div class="sjetonger">${(S.meg.innsatser || []).map((n, j) => `<button class="sjetong s${j}" data-i="${j}" ${j && n > (S.spillere.find(p => p.pid === S.meg.pid)?.poeng || 0) ? 'disabled' : ''}><b>${tall(n)}</b><span>${['forsiktig', 'modig', 'vill'][j]}</span></button>`).join('')}</div><div class="arkned"><button class="knapp" id="satse" disabled>Velg en, og en sjetong</button><button class="knapp stille" id="nei">Jeg står over</button></div>`;
    const vis = () => { app.querySelectorAll('[data-p]').forEach(b => b.setAttribute('aria-pressed', b.dataset.p === paa)); app.querySelectorAll('[data-i]').forEach(b => b.classList.toggle('valgt', +b.dataset.i === i)); const k = $('#satse'); if (paa && i !== null) { k.disabled = false; k.textContent = `Sats ${tall(S.meg.innsatser[i])}. Vinn ${tall(S.meg.innsatser[i] * (o[paa] ?? 2))}!`; } else k.textContent = paa ? 'Velg en sjetong' : i !== null ? 'Velg hvem' : 'Velg en, og en sjetong'; };
    app.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { paa = b.dataset.p; vibrer(15); vis(); }); app.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { i = +b.dataset.i; vibrer(15); vis(); });
    $('#satse').onclick = () => { if (send({ t: 'vedd', paa, i })) { vibrer([30, 30, 60]); $('#satse').disabled = true; } }; $('#nei').onclick = () => send({ t: 'vedd', nei: 1 });
  }
  const veddet = () => { const v = S.meg.vedd; return v ? `Du satset ${tall(v.n)} på ${v.paa === S.meg.pid ? 'deg selv' : navn(v.paa)}!` : 'Du står over denne gangen'; };

  // --- Dobbelt eller kvitt på det du nettopp vant ---
  function doble() {
    const el = $('#doble'), nr = S.runde + S.kode; if (!el || S.fase !== 'fasit') return;
    const e = (S.triks || []).find(e => e.k === 'kvitt' && e.av === S.meg.pid && e.id > dobler && dobletRunde === nr);
    if (e && dobler >= 0) { dobler = e.id; el.innerHTML = `${myntHtml(e.vant, rolig ? 'rolig' : '')}<p></p>`; vibrer([20, 80, 20, 80, 20, 80, 20]); setTimeout(() => { const p = el.querySelector('p'); if (!p) return; p.innerHTML = e.vant ? `<b class="seier">Dobbelt!</b> +${tall(e.n)}` : `<b class="tap">Kvitt!</b> −${tall(e.n)}`; if (e.vant) { regn(45); vibrer([40, 40, 40, 40, 160]); } else vibrer([250, 60, 250]); }, 2000); return; }
    if (S.meg.doble && !el.firstChild && el.dataset.klar) { el.innerHTML = `<button class="knapp doble"><b>Dobbelt eller kvitt?</b><small>Kast mynten om de ${tall(S.meg.doble)} du nettopp vant</small></button>`; el.firstChild.onclick = () => { dobletRunde = nr; if (send({ t: 'dobbel' })) { el.firstChild.disabled = true; vibrer(30); } }; }
    if (!S.meg.doble && el.firstChild?.tagName === 'BUTTON' && !el.firstChild.disabled) el.replaceChildren();
  }
  const klarForDobling = () => { const el = $('#doble'); if (el) { el.dataset.klar = 1; doble(); } };
  return { html, vis, feil, vedd, veddet, klarForDobling, nullstill: () => { lukk(); forKort = []; tegnet = ''; sett = 0; storm?.remove(); storm = null; } };
}
