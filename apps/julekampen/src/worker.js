import { DurableObject } from 'cloudflare:workers';
import filer from './filer.gen.js';
import LEKER from './leker.gen.js';
import { Motor, lekSpor } from './motor.js';
import { GRUPPER, lagProgram } from './program.js';
import { BANK, RUNDER, POTT, FARE } from './innhold.js';
import { VRI } from './spm/quiz.js';
import { avtrykk } from './minne.js';
import { loggfor, historie } from './historie.js';
import * as T from './triks.js';
import { nyStat, tell, tellSvar, tellSatset, tellRunde, tilnavn } from './tilnavn.js';
import * as M from './marsvin.js';
import * as G from './lag.js';
import * as H from './hage.js';

const LEK = Object.fromEntries(LEKER.map(l => [l.id, l]));
for (const l of LEKER) { RUNDER[l.id] = l; BANK[l.id] = Array.from({ length: l.antall || 1 }, () => ['']); }

const KUNN = t => ['quiz', 'sant'].includes(t) || !!LEK[t]?.kunnskap; // spørsmål med fasit: gir rekker, raskest, gull og ran
const BOKSTAVER = 'BDFGHJKLMNPRSTVX';
const MAKS_SPILLERE = 40;
const RYDD_ETTER = 12 * 3600e3;
const PAUSE_ETTER = { apning: 12, intro: 8, vedd: 20, innsats: 20, stem: 35, stilling: 12 };
const lekAv = t => LEK[t];

const tilfeldig = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const stokk = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = tilfeldig(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => String(s).toLowerCase().replace(/[^a-z0-9æøå]/g, '');
function avstand(a, b) {
  let rad = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const ny = [i];
    for (let j = 1; j <= b.length; j++) ny[j] = Math.min(rad[j] + 1, ny[j - 1] + 1, rad[j - 1] + (a[i - 1] !== b[j - 1]));
    rad = ny;
  }
  return rad[b.length];
}
const uten = s => String(s).trim().replace(/^(en|ei|et|ett|den|det|de)\s+/i, ''); // «en katt» er det samme svaret som «katt»
const likt = (gjett, fasit) => {
  const g = norm(uten(gjett)), f = norm(uten(fasit));
  return !!g && avstand(g, f) <= (f.length > 10 ? 2 : f.length > 5 ? 1 : 0);
};

// Spørsmål og leker familien har fått før. Hvert show får et nytt rom, så TV-en husker listen og sender den med når rommet lages.
function lesBrukt(tekst) {
  try {
    const ok = ([k, l]) => /^[\wæøå:.+-]{1,40}$/i.test(k) && !k.startsWith('egne') && !(k in {}) && Array.isArray(l) && l.length < 1500 && l.every(x => k === 'leker' ? typeof x === 'string' && x.length < 20 : Number.isInteger(x) && x >= 0 && x < 1e6);
    return tekst.length < 4e4 ? Object.fromEntries(Object.entries(JSON.parse(tekst)).filter(ok).slice(0, 120)) : {};
  } catch { return {}; }
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/api/rom' && req.method === 'POST') {
      const brukt = lesBrukt(await req.text().catch(() => ''));
      for (let i = 0; i < 8; i++) {
        const kode = Array.from({ length: 4 }, () => BOKSTAVER[tilfeldig(16)]).join('');
        const nokkel = await env.ROM.get(env.ROM.idFromName(kode)).opprett(kode, brukt);
        if (nokkel) return Response.json({ kode, nokkel });
      }
      return Response.json({ feil: 'Fant ingen ledig romkode. Prøv igjen.' }, { status: 503 });
    }
    const m = url.pathname.match(/^\/api\/rom\/([A-Z]{4})\/ws$/);
    if (m) {
      if (req.headers.get('Upgrade') !== 'websocket') return new Response('Forventet WebSocket', { status: 426 });
      return env.ROM.get(env.ROM.idFromName(m[1])).fetch(req);
    }
    if (url.pathname.startsWith('/api/')) return new Response('Finnes ikke', { status: 404 });
    const fil = Object.hasOwn(filer, url.pathname) && filer[url.pathname];
    if (!fil) return new Response('Finnes ikke', { status: 404 });
    const hoder = { 'content-type': fil.type, etag: fil.etag, 'cache-control': fil.fast ? 'public, max-age=31536000, immutable' : 'no-cache', 'x-content-type-options': 'nosniff' };
    if (req.headers.get('if-none-match')?.includes(fil.etag)) return new Response(null, { status: 304, headers: hoder });
    if (fil.lager != null) { const r = await env['LAGER' + fil.lager].fetch(req); return r.ok ? new Response(r.body, { headers: hoder }) : new Response('Finnes ikke', { status: 404 }); }
    return new Response(fil.tekst, { headers: hoder });
  },
};

export class Rom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sisteTapp = 0;
    ctx.blockConcurrencyWhile(async () => { this.S = await ctx.storage.get('S'); this.byttFjernede(); if (this.S?.fase === 'spor' && LEK[this.type] && this.S.lek) this.startLek(); this.vaktMarsvin(); }); // rommet kan ha blitt flyttet midt i en lek
  }

  // Et show som var i gang da en lek ble tatt ut av spillet, får quizspørsmål i stedet for den.
  byttFjernede() {
    const S = this.S; if (!S?.plan) return;
    S.plan.forEach((r, i) => { if (RUNDER[r.type] && BANK[r.type]) return; r.type = 'quiz'; r.sp = this.trekk('quiz', 3); if (i === S.r && !['lobby', 'apning', 'stilling', 'slutt'].includes(S.fase)) { S.fase = 'intro'; S.q = 0; S.lek = null; } });
  }

  async opprett(kode, brukt = {}) {
    if (this.S) return null;
    this.S = { kode, nokkel: crypto.randomUUID(), fase: 'lobby', spillere: {}, nr: 0, svar: {}, brukt, pause: false };
    await this.lagre();
    return this.S.nokkel;
  }

  async fetch(req) {
    const q = new URL(req.url).searchParams;
    const { 0: klient, 1: server } = new WebSocketPair();
    const avvis = (kode, grunn) => { server.accept(); server.close(kode, grunn); return new Response(null, { status: 101, webSocket: klient }); };
    if (!this.S) return avvis(4004, 'Fant ikke rommet');
    if (this.ctx.getWebSockets().length > 120) return avvis(4005, 'Rommet er fullt');
    const tv = q.get('rolle') === 'tv';
    if (tv && q.get('nokkel') !== this.S.nokkel) return avvis(4003, 'Feil nøkkel');
    this.ctx.acceptWebSocket(server);
    let pid = null;
    if (!tv) pid = Object.keys(this.S.spillere).find(p => this.S.spillere[p].hem === q.get('hem')) || null;
    server.serializeAttachment({ tv, pid, hem: tv ? null : String(q.get('hem') || '').slice(0, 64) });
    if (pid) this.sendAlle(); else this.sendTil(server);
    return new Response(null, { status: 101, webSocket: klient });
  }

  async webSocketMessage(ws, rå) {
    if (!this.S || typeof rå !== 'string' || rå.length > 4000) return;
    let m; try { m = JSON.parse(rå); } catch { return; }
    if (!m || typeof m !== 'object') return;
    const a = ws.deserializeAttachment();
    if (a.tv) return this.fraTv(m);
    if (m.t === 'bli') return this.bliMed(ws, a, m);
    const p = a.pid && this.S.spillere[a.pid];
    if (!p) return;
    if (m.t === 'tapp') return this.tapp(a.pid, m);
    if (m.t === 'hold') return this.hold(a.pid, !!m.v);
    if (m.t === 'lek') return this.motor?.inn(a.pid, m.v);
    if (m.t === 'svar') return this.svar(ws, a.pid, m.v);
    if (m.t === 'hage') { if (!this.S.pause && H.inn(this.S, a.pid, m, tilfeldig)) { await this.lagre(); this.sendAlle(); } return; }
    if (m.t === 'lag' && this.S.fase === 'lobby') { if (G.velgLag(this.S, a.pid, m.v)) { await this.lagre(); this.sendAlle(); } return; }
    if (m.t === 'stemut' && !this.S.pause) { const e = G.stem(this.S, a.pid, m.paa == null ? null : String(m.paa)); return e ? this.visTriks(e) : undefined; }
    if (m.t === 'marsvin') { if (M.rom(this.S, a.pid, m, Date.now())) { await this.lagre(); this.sendAlle(); } return; }
    if (['kort', 'skrapt', 'vedd', 'dobbel'].includes(m.t) && !this.S.pause) return this.triks(ws, a.pid, m);
  }
  async webSocketClose(ws) { const pid = (ws.deserializeAttachment() || {}).pid; if (pid) this.hold(pid, false); try { ws.close(); } catch {} if (this.S) this.sendAlle(ws); }
  async webSocketError(ws) { if (this.S) this.sendAlle(ws); }

  async bliMed(ws, a, m) {
    const S = this.S, sp = S.spillere;
    if (a.pid && sp[a.pid]) return this.sendTil(ws);
    if (!a.hem) return;
    if (Object.keys(sp).length >= MAKS_SPILLERE) return ws.send(JSON.stringify({ feil: 'Rommet er fullt.' }));
    let navn = String(m.navn || '').replace(/\s+/g, ' ').trim().slice(0, 14);
    if (!navn) return ws.send(JSON.stringify({ feil: 'Skriv inn et navn.' }));
    const tatt = n => Object.values(sp).some(p => p.navn.toLowerCase() === n.toLowerCase());
    if (tatt(navn)) { let i = 2; while (tatt(`${navn} ${i}`)) i++; navn = `${navn} ${i}`; }
    const opptatt = new Set(Object.values(sp).map(p => p.fig));
    let fig = Math.min(11, Math.max(0, m.fig | 0));
    if (opptatt.size < 12) while (opptatt.has(fig)) fig = (fig + 1) % 12;
    const pid = 'p' + ++S.nr;
    sp[pid] = { hem: a.hem, navn, fig, poeng: 0, pluss: 0, rekke: 0, kort: [], brukt: 0, kastet: -1 }; G.nyttMedlem(S, pid);
    if (!['lobby', 'slutt'].includes(S.fase)) { // den som kommer midt i showet, starter med snittet av de andre, eller av laget sitt
      const andre = Object.keys(sp).filter(p => p !== pid), lag = andre.filter(p => S.lagN && sp[p].lag === sp[pid].lag), l = lag.length ? lag : andre;
      if (l.length) sp[pid].poeng = sp[pid].inn = Math.round(l.reduce((s, p) => s + sp[p].poeng, 0) / l.length / 10) * 10;
    }
    ws.serializeAttachment({ ...a, pid });
    await this.lagre();
    this.sendAlle();
  }

  async fraTv(m) {
    const S = this.S;
    if (m.t === 'start' && (S.fase === 'lobby' || S.fase === 'slutt')) {
      if (!Object.keys(S.spillere).length) return; G.klargjor(S); G.nyPause(S);
      S.plan = lagProgram(Array.isArray(m.leker) ? m.leker.slice(0, 40).map(String) : String(m.lengde), this.finnes(), Object.keys(S.spillere).length, S.brukt.leker ||= [], stokk).map(([type, antall]) => ({ type, sp: this.trekk(type, antall) }));
      for (const p of Object.values(S.spillere)) { p.poeng = p.pluss = p.rekke = 0; p.stat = nyStat(); delete p.adj; }
      S.logg = []; S.beste = null; S.nyeAdj = []; S.marsvin = null; S.sidenMarsvin = 0; T.nullstill(S); T.leggVedd(S.plan, Object.keys(S.spillere).length, lekAv);
      H.start(S, tilfeldig);
      S.r = 0; S.q = 0; S.sidenGull = S.sidenRan = 0; S.gull = S.ran = false; S.ekstra = {}; S.pause = false;
      return this.tilFase('apning');
    }
    if (m.t === 'lag' && ['lobby', 'slutt'].includes(S.fase)) { if (G.settAntall(S, m.n)) { await this.lagre(); this.sendAlle(); } return; }
    if (m.t === 'laater' && Array.isArray(m.l)) { // vertens egne låter. Bare id og tittel, aldri lyd
      const l = m.l.slice(0, 40).filter(x => Array.isArray(x) && typeof x[0] === 'string' && typeof x[1] === 'string' && x[1].trim()).map(([id, t]) => [id.slice(0, 20), t.trim().slice(0, 50)]);
      if (JSON.stringify(l) === JSON.stringify(S.laater || [])) return;
      S.laater = l; delete S.brukt['egne:']; await this.lagre(); return this.sendAlle();
    }
    if (m.t === 'neste' && !['lobby', 'slutt'].includes(S.fase)) { S.pause = false; return this.neste(); }
    if (m.t === 'ut' && S.plan && S.fase !== 'lobby') return this.ut(m.til);
    if (m.t === 'pause' && S.frist) {
      if (S.pause) { S.frist = Date.now() + S.igjen; S.pause = false; if (S.marsvin && S.pauset) { S.marsvin.til += Date.now() - S.pauset; this.vaktMarsvin(); } }
      else { S.igjen = Math.max(0, S.frist - Date.now()); S.pause = true; S.pauset = Date.now(); }
      await this.lagre(); return this.sendAlle();
    }
    if (m.t === 'fjern' && Object.hasOwn(S.spillere, m.pid)) {
      delete S.spillere[m.pid]; delete S.svar[m.pid];
      for (const ws of this.ctx.getWebSockets()) if (ws.deserializeAttachment()?.pid === m.pid) ws.close(4001, 'Du ble tatt ut av spillet');
      await this.lagre(); this.sendAlle();
    }
  }

  finnes() { return Object.fromEntries(Object.entries(RUNDER).filter(([, r]) => !r.laater || (this.S.laater || []).length >= 4)); }

  trekk(type, antall) {
    if (['husk', 'lykke', 'snoball'].includes(type) || LEK[type]) return Array.from({ length: antall }, (_, i) => i); // disse trappes opp i fast rekkefølge
    // I den gamle quizlista kom det 14 spørsmål inn på plass 372, så alt etter det har flyttet seg
    const bank = BANK[type], id = bank.map(r => avtrykk(r[0])), brukt = this.S.brukt[type] = (this.S.brukt[type] || []).map(x => x < 5000 ? id[type === 'quiz' && x > 371 ? x + 14 : x] : x).filter(Boolean);
    let ledig = bank.map((_, i) => i).filter(i => !brukt.includes(id[i]));
    if (ledig.length < antall) { brukt.length = 0; ledig = bank.map((_, i) => i); }
    let valgt = stokk(ledig).slice(0, antall);
    if (type === 'quiz') { // annethvert spørsmål er av et eget slag (gåte, rebus, hvem er jeg …), og resten kommer fra jul, barn eller noe rart og så alle de andre feltene
      const andre = [...new Set(bank.map(r => r[6]))].filter(e => !VRI.includes(e)), vri = stokk(VRI), [a, b, c] = stokk(['jul', 'barn', 'rart']), vanlig = [a, b, c, ...stokk(andre.filter(e => ![a, b, c].includes(e)))], felt = vanlig.flatMap((e, i) => vri[i] ? [vri[i], e] : [e]), fri = stokk(ledig);
      valgt = []; for (let i = 0; i < antall; i++) { const rest = fri.filter(j => !valgt.includes(j)); valgt.push(rest.find(j => bank[j][6] === felt[i % felt.length]) ?? rest[0]); }
      valgt = stokk(valgt);
    }
    brukt.push(...valgt.map(i => id[i]));
    return valgt;
  }

  get type() { return this.S.plan?.[this.S.r]?.type; }
  get rad() { const r = this.S.plan[this.S.r]; return BANK[r.type][r.sp[this.S.q]]; }

  async tilFase(fase) {
    const S = this.S, type = this.type;
    S.fase = fase;
    let sek = PAUSE_ETTER[fase];
    if (fase === 'spor') sek = type === 'husk' ? this.visTid / 1000 + 3 + this.rad[1] * 1.3 : typeof RUNDER[type].tid === 'function' ? RUNDER[type].tid(this.motor.k) : RUNDER[type].tid;
    if (fase === 'fasit') sek = LEK[type]?.fasitTid || { bloff: 16, lykke: 6.5, snoball: 8 }[type] || 10;
    if (fase === 'fasit' && Object.keys(S.spillere).some(p => T.kanDoble(S, p, lekAv))) sek += 3; // tid til å kaste mynten
    S.varighet = sek ? sek * 1000 : 0;
    S.frist = sek ? Date.now() + S.varighet : 0;
    if (fase === 'intro' && M.taNoen(S, this.tilkoblet(), tilfeldig, Date.now())) { S.varighet += M.LENGER; S.frist += M.LENGER; this.vaktMarsvin(); }
    if (fase === 'stilling' || fase === 'fasit') S.triksTil = Date.now() + 2600; // stillingen får bygge seg opp før triksene vises
    if (fase === 'spor' && type === 'lys') this.startLys();
    if (fase === 'spor' && LEK[type]) this.startLek();
    await this.lagre();
    this.sendAlle();
  }
  get visTid() { return 1200 + this.rad[1] * 650; }

  async neste() {
    const S = this.S, type = this.type, runde = S.plan[S.r];
    switch (S.fase) {
      case 'apning': return this.tilFase('intro');
      case 'intro':
        for (const p of Object.keys(S.spillere)) T.skrap(S, p); // lodd som ingen rakk å skrape
        S.rundePluss = {}; S.vedd = null; S.svar = {};
        if (type === 'finale') return this.tilFase('innsats');
        if (runde.vedd && Object.keys(S.spillere).length > 2) { S.odds = T.lagOdds(S); return this.tilFase('vedd'); }
        return this.nyttSpor();
      case 'vedd': for (const p of this.tilkoblet()) tell(S, p, 'sjanse'); return this.nyttSpor();
      case 'innsats': S.innsats = Object.fromEntries(Object.keys(S.spillere).map(p => [p, this.sum(p, S.svar[p]?.v ?? 1)])); return this.nyttSpor();
      case 'spor': if (type === 'bloff') return this.tilStemming(); this.regnUt(); return this.tilFase('fasit');
      case 'stem': this.regnUt(); return this.tilFase('fasit');
      case 'fasit':
        if (S.q + 1 < runde.sp.length && !(type === 'lykke' && S.fasit?.over)) { S.q++; return this.nyttSpor(); }
        for (const p of this.tilkoblet()) if (S.spillere[p]?.kastet === S.r || T.kanDoble(S, p, lekAv)) tell(S, p, 'sjanse');
        M.forSent(S); // runden er over før marsvinet slapp taket
        if (S.r + 1 >= S.plan.length) { H.slutt(S, tilfeldig); loggfor(S); this.giTilnavn(true); return this.tilFase('slutt'); }
        { H.pause(S, tilfeldig); const e = T.gjorOpp(S); loggfor(S); this.giTilnavn(); if (T.vanlig(type, LEK[type])) T.ryddRunde(S); T.leggIPotten(S, 50); G.nyPause(S); await this.tilFase('stilling'); T.delUt(S, tilfeldig, lekAv); return this.visTriks(e); }
      case 'stilling': S.r++; S.q = 0; return this.tilFase('intro');
    }
  }

  // Verten går ut av spillet. 'igjen' starter det på nytt med nye spørsmål, 'neste' hopper over resten av det, og ellers er det tilbake til lobbyen med de samme spillerne, dyrene og lagene.
  ut(til) {
    const S = this.S, runde = S.plan[S.r], slutt = S.fase === 'slutt'; this.motor?.stopp(); this.motor = null; clearTimeout(this.lysTid); this.lys = null;
    Object.assign(S, { pause: false, svar: {}, fasit: null, vedd: null, lek: null, lekMed: null, ekstra: {}, gull: false, ran: false });
    if (til === 'neste' && !slutt) { if (['apning', 'stilling'].includes(S.fase)) return this.neste(); S.q = runde.sp.length - 1; S.fase = 'fasit'; return this.neste(); }
    clearTimeout(this.marsvinTid); S.marsvin = null;
    if (til === 'igjen' && !slutt) { S.q = 0; runde.sp = this.trekk(runde.type, runde.sp.length); return this.tilFase('intro'); }
    S.plan = null; S.r = S.q = 0; H.levende(S); T.nullstill(S); G.nyPause(S); for (const p of Object.values(S.spillere)) { p.poeng = p.pluss = p.rekke = 0; delete p.adj; }
    return this.tilFase('lobby');
  }

  // Rekker ikke den som er tatt å rømme, vinner marsvinet.
  vaktMarsvin() {
    clearTimeout(this.marsvinTid); const v = this.S?.marsvin; if (!v || v.slutt) return;
    this.marsvinTid = setTimeout(async () => { const S = this.S; if (S?.marsvin?.id !== v.id || S.marsvin.slutt || S.pause) return; if (Date.now() < S.marsvin.til) return this.vaktMarsvin(); M.forSent(S); await this.lagre(); this.sendAlle(); }, Math.max(200, v.til - Date.now() + 50));
  }

  // Hver spiller får et adjektiv etter hver runde, ut fra det han eller hun har gjort så langt. Reglene ligger i tilnavn.js.
  giTilnavn(slutt = false) { const S = this.S, t = this.type; tellRunde(S, t, { kunnskap: KUNN(t), satsing: LEK[t]?.risiko || ['finale', 'kupp', 'premier'].includes(t) }); S.nyeAdj = tilnavn(S, x => RUNDER[x]?.navn || x, slutt); }

  sum(pid, i) { return Math.round(Math.max(500, this.S.spillere[pid].poeng) * [0, .25, .5, 1][i] / 10) * 10; }

  nyttSpor() {
    const S = this.S, type = this.type, rad = this.rad;
    if (S.q === 0) { S.storm = []; if (T.vanlig(type, LEK[type])) for (const [pid, p] of Object.entries(S.spillere)) if (p.storm) { p.storm = false; S.storm.push(pid); } }
    S.svar = {}; S.fasit = null; S.valg = null; S.bloffer = null; S.ekstra = {}; S.gull = S.ran = false;
    // Gullspørsmål kommer uventet, men sjansen øker til det skjer.
    if ((KUNN(type) || ['flertall', 'naermest', 'husk'].includes(type)) && tilfeldig(8) < (S.sidenGull = (S.sidenGull || 0) + 1) - 2) { S.gull = true; S.sidenGull = 0; }
    // Ransspørsmål: de som ikke svarer riktig, betaler dem som gjør det.
    else if (KUNN(type) && S.r > 0 && Object.keys(S.spillere).length > 1 && tilfeldig(6) < (S.sidenRan = (S.sidenRan || 0) + 1) - 1) { S.ran = true; S.sidenRan = 0; }
    if (type === 'husk') { S.monster = []; while (S.monster.length < rad[1]) { const n = tilfeldig(4); if (S.monster.at(-1) !== n || !tilfeldig(4)) S.monster.push(n); } }
    if (type === 'lykke' && S.q === 0) S.lykke = { pott: 0, inne: Object.keys(S.spillere) };
    if (type === 'lykke') S.valg = ['Ta en gave til!', 'Stikk av med potten'];
    for (const p of Object.values(S.spillere)) p.pluss = 0;
    if (type === 'quiz' || type === 'finale') { S.valg = stokk(rad.slice(1, 5)); S.riktig = S.valg.indexOf(rad[1]); }
    if (type === 'flertall') S.valg = rad.slice(1);
    if (type === 'sant') { S.valg = ['Sant', 'Tull']; S.riktig = rad[1] ? 0 : 1; }
    S.lek = S.lekMed = null; this.motor?.stopp(); this.motor = null;
    if (LEK[type]) { this.motor = this.nyMotor(); this.motor.forbered(); }
    return this.tilFase('spor');
  }
  nyMotor() {
    const alle = f => { for (const ws of this.ctx.getWebSockets()) f(ws, ws.deserializeAttachment() || {}); };
    return new Motor(LEK[this.type], {
      S: () => this.S, tilkoblet: () => this.tilkoblet(), oppdater: () => this.sendAlle(), ferdig: () => this.neste(), lagre: () => this.ctx.storage.put('S', this.S),
      tilTv: o => { const t = JSON.stringify(o); alle((ws, a) => a.tv && this.trygt(ws, t)); },
      tilMobil: (pid, o) => { const t = JSON.stringify(o); alle((ws, a) => a.pid === pid && this.trygt(ws, t)); },
    }, this.S.q, this.S.plan[this.S.r].sp.length);
  }
  startLek() { this.motor ||= this.nyMotor(); this.motor.start(); }

  tilStemming() {
    const S = this.S, [, sannhet, , hus] = this.rad, valg = [{ tekst: sannhet, sann: true, av: [] }];
    for (const [pid, { v }] of Object.entries(S.svar)) {
      const lik = valg.find(x => !x.sann && norm(x.tekst) === norm(v));
      if (lik) lik.av.push(pid); else valg.push({ tekst: v, av: [pid] });
    }
    for (const h of stokk(hus)) if (valg.length < 5 && !valg.some(x => norm(x.tekst) === norm(h))) valg.push({ tekst: h, av: [] });
    S.bloffer = stokk(valg); S.svar = {};
    return this.tilFase('stem');
  }

  async svar(ws, pid, v) {
    const S = this.S, type = this.type;
    if (S.pause || !['spor', 'stem', 'innsats'].includes(S.fase) || type === 'slede' || type === 'lys' || (LEK[type] && S.fase === 'spor')) return;
    if (S.svar[pid] && S.fase !== 'innsats') return;
    const brukt = S.fase === 'spor' ? Date.now() - (S.frist - S.varighet) : 0;
    const heltall = n => Number.isInteger(v) && v >= 0 && v < n;
    if (S.fase === 'innsats') { if (!heltall(4)) return; }
    else if (S.fase === 'stem') { if (!heltall(S.bloffer.length) || S.bloffer[v].av.includes(pid)) return; }
    else if (type === 'husk') { if (Date.now() - (S.frist - S.varighet) < this.visTid - 300 || !Array.isArray(v) || v.length !== S.monster.length || !v.every(x => x >= 0 && x < 4)) return; }
    else if (type === 'snoball') { if (v !== 'dukk' && (v === pid || typeof v !== 'string' || !Object.hasOwn(S.spillere, v))) return; }
    else if (type === 'lykke') { if (!heltall(2) || !S.lykke.inne.includes(pid)) return; }
    else if (S.valg) { if (!heltall(S.valg.length)) return; }
    else if (type === 'naermest') { if (typeof v !== 'number' || !Number.isFinite(v) || Math.abs(v) > 1e9) return; v = Math.round(v); }
    else {
      v = String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
      if (!v) return;
      const r = this.rad;
      if (type === 'bloff') {
        if ([r[1], ...r[2]].some(f => norm(v) === norm(f) || likt(v, f))) return ws.send(JSON.stringify({ feil: 'Oi, det er for nær sannheten! Finn på noe annet.' }));
        v = v.replace(/[.!]+$/, '');
        if (!norm(v)) return;
      }
    }
    S.svar[pid] = { v, brukt };
    const til = this.tilkoblet();
    if (type === 'lykke') for (const p of til) if (!S.lykke.inne.includes(p)) til.delete(p);
    if (S.fase !== 'innsats' || Object.keys(S.svar).length >= til.size) {
      if (til.size && [...til].every(p => S.svar[p])) return this.neste();
    }
    await this.lagre();
    this.sendAlle();
  }

  // Trikskort, skrapelodd, veddemål og dobbelt eller kvitt. Reglene ligger i triks.js.
  async triks(ws, pid, m) {
    const S = this.S; let e = null;
    if (m.t === 'kort') { e = T.spillKort(S, pid, String(m.k), m.paa == null ? null : String(m.paa), tilfeldig, lekAv); if (e.feil) return this.trygt(ws, JSON.stringify({ kortfeil: e.feil })); }
    if (m.t === 'skrapt') { e = T.skrap(S, pid); if (!e) return; }
    if (m.t === 'dobbel') { if (S.fase !== 'fasit' || Date.now() - (S.frist - S.varighet) < 1200) return; e = T.dobbelt(S, pid, tilfeldig, lekAv); if (!e) return; }
    if (m.t === 'vedd') {
      if (S.fase !== 'vedd' || S.svar[pid]) return; if (!m.nei && !T.vedd(S, pid, String(m.paa), m.i)) return;
      S.svar[pid] = { v: m.nei ? 0 : 1, brukt: 0 }; const til = this.tilkoblet(); if (til.size && [...til].every(p => S.svar[p])) S.frist = Math.min(S.frist, Date.now() + 2400);
    }
    return this.visTriks(e);
  }
  // Sender hendelsen ut, og lar pausen vare til TV-en har rukket å vise den.
  async visTriks(e) {
    const S = this.S; S.triks = (S.triks || []).slice(-14);
    if (e?.id && !e.hemmelig) { // spilles mange triks på en gang, vises de raskere, så pausen ikke drar ut
      e.start = Math.max(Date.now() + 250, S.triksTil || 0); const ko = e.start - Date.now(); e.ms = Math.round(T.VARER[e.k] * (ko > 12000 ? .55 : ko > 5000 ? .75 : 1));
      S.triksTil = e.start + e.ms; const n = S.triksTil + 700 - S.frist; if (S.frist && n > 0) { S.frist += n; S.varighet += n; }
    }
    await this.lagre(); this.sendAlle();
  }

  tapp(pid, m) {
    const S = this.S;
    if (S.fase !== 'spor' || this.type !== 'slede' || S.pause) return;
    // Taket gjør at et skript ikke kan vinne: maks 18 drag i sekundet.
    const tak = Math.ceil((Date.now() - (S.frist - S.varighet)) / 1000 * 18) + 3;
    S.svar[pid] = { v: Math.max(S.svar[pid]?.v || 0, Math.min(tak, Math.max(0, m.n | 0))) };
    // Rommet kan gå i dvale når ingen trykker, og da overlever bare det som er lagret.
    this.tappLagring ||= setTimeout(() => { this.tappLagring = 0; this.ctx.storage.put('S', this.S); }, 1000);
    if (Date.now() - this.sisteTapp > 180) {
      this.sisteTapp = Date.now();
      const tapp = JSON.stringify({ tapp: Object.fromEntries(Object.entries(S.svar).map(([p, s]) => [p, s.v])) });
      for (const ws of this.ctx.getWebSockets()) if (ws.deserializeAttachment()?.tv) this.trygt(ws, tapp);
    }
  }

  // Nissen snur seg: serveren styrer nissen og flytter figurene, så ingen kan jukse med klokka.
  startLys() {
    const S = this.S, plan = []; let t = 2600;
    while (t < S.varighet) { const rod = 1300 + tilfeldig(1100); if (!tilfeldig(3)) plan.push([t - 900, 'lur']); plan.push([t, 'snudd'], [t + rod, 'fri']); t += rod + 1500 + tilfeldig(2900); }
    this.lys = { plan, start: Date.now(), n: 0, tilstand: 'fri', siden: 0, sp: {} }; clearTimeout(this.lysTid); this.tikkLys();
  }
  lysSp(pid) { return this.lys.sp[pid] ||= { x: 0, hold: false }; }
  hold(pid, v) { if (this.lys && this.S.fase === 'spor' && this.type === 'lys' && !this.S.pause) this.lysSp(pid).hold = v; }
  tikkLys() {
    const S = this.S, L = this.lys;
    if (!L || S?.fase !== 'spor' || this.type !== 'lys') { this.lys = null; return; }
    this.lysTid = setTimeout(() => this.tikkLys(), 100);
    if (S.pause) return;
    const naa = S.varighet - (S.frist - Date.now()), tatt = [], mal = [];
    while (L.plan.length && naa >= L.plan[0][0]) { const [t, s] = L.plan.shift(); L.tilstand = s; L.siden = t; }
    for (const pid of Object.keys(S.spillere)) {
      const p = this.lysSp(pid);
      if (p.ferdig || naa < 1200) continue;
      if (p.tatt) { if (L.tilstand !== 'snudd' && !p.hold) p.tatt = false; continue; } // må slippe før man får gå igjen
      if (L.tilstand === 'snudd') { if (p.hold && naa - L.siden > 420) { p.tatt = true; p.x = Math.max(0, p.x - .22); tatt.push(pid); } }
      else if (p.hold) { p.x = Math.min(1, p.x + .1 / 9.5); if (p.x >= 1) { p.ferdig = naa; mal.push(pid); } }
    }
    for (const [pid, p] of Object.entries(L.sp)) S.svar[pid] = { v: p.x, ferdig: p.ferdig };
    const alle = Object.keys(S.spillere), til = this.tilkoblet();
    if (++L.n % 10 === 0) this.ctx.storage.put('S', S);
    const felles = { lys: { s: L.tilstand, x: Object.fromEntries(alle.map(p => [p, Math.round(this.lysSp(p).x * 1000) / 1000])), tatt, mal } };
    for (const ws of this.ctx.getWebSockets()) {
      const a = ws.deserializeAttachment() || {};
      if (a.tv) this.trygt(ws, JSON.stringify(felles));
      else if (a.pid && (tatt.includes(a.pid) || mal.includes(a.pid) || L.n % 4 === 0)) { const p = this.lysSp(a.pid); this.trygt(ws, JSON.stringify({ lysmeg: { x: p.x, tatt: !!p.tatt, mal: !!p.ferdig } })); }
    }
    if (til.size && [...til].every(p => L.sp[p]?.ferdig)) { clearTimeout(this.lysTid); this.lys = null; return this.neste(); }
  }

  // Belønninger oppå poengene: gull, rekker, raskest, medvind og overraskelsesgaver.
  belonn(gi, svar, fasit) {
    const S = this.S, type = this.type, sp = S.spillere, ekstra = S.ekstra = {}, legg = (p, t, v, n) => { (ekstra[p] ||= []).push({ t, v, n }); gi[p] += v; };
    if (LEK[type]?.flytter || LEK[type]?.risiko || (!['quiz', 'sant', 'flertall', 'naermest', 'husk'].includes(type) && !LEK[type])) return;
    const fikk = LEK[type] && Array.isArray(fasit.stemmer) && fasit.rett >= 0 ? new Set(fasit.stemmer[fasit.rett]) : null; // har leken en fasit, er det den som gjelder, ikke poengsummen
    const stjalet = p => (fasit.flytt || []).reduce((s, [, til, n]) => s + (til === p ? n : 0), 0), vinnere = Object.keys(gi).filter(p => sp[p] && (fikk ? fikk.has(p) : gi[p] >= 500)), kunnskap = KUNN(type), rang = Object.keys(sp).sort((a, b) => sp[a].poeng - sp[b].poeng);
    if (S.gull) for (const p of Object.keys(gi)) { const v = gi[p] - stjalet(p); if (v > 0) legg(p, 'gull', v); } // gull dobler svaret, ikke byttet
    if (kunnskap) for (const p of Object.keys(sp)) {
      sp[p].rekke = vinnere.includes(p) ? (sp[p].rekke || 0) + 1 : 0;
      if (sp[p].rekke >= 2) legg(p, 'rekke', Math.min(500, (sp[p].rekke - 1) * 100), sp[p].rekke);
    }
    const forst = kunnskap && vinnere.length > 1 && vinnere.sort((a, b) => S.svar[a].brukt - S.svar[b].brukt)[0];
    if (kunnskap) { for (const p of vinnere) sp[p].stat.rett++; tellSvar(S, vinnere); }
    if (forst) { legg(forst, 'raskest', 100); sp[forst].stat.rask++; }
    if (S.ran && vinnere.length) {
      let pott = 0; for (const p of Object.keys(sp)) if (!vinnere.includes(p) && !(LEK[type] && !S.lekMed?.includes(p))) { const n = Math.min(500, Math.round(sp[p].poeng * .012) * 10); if (n) { gi[p] ??= 0; legg(p, 'ran', -n); sp[p].stat.tapt += n; pott += n; } }
      const del = Math.floor(pott / vinnere.length / 10) * 10; if (del) for (const p of vinnere) { legg(p, 'ran', del); sp[p].stat.stj += del; }
    }
    if (rang.length > 2 && S.r >= S.plan.length / 2 && gi[rang[0]] >= 20 && sp[rang[0]].poeng < sp[rang[1]].poeng) legg(rang[0], 'medvind', Math.round(gi[rang[0]] * .05) * 10);
    if (S.gull && vinnere.length) { const kjapp = [...vinnere].sort((a, b) => (S.svar[a]?.brukt ?? 1e9) - (S.svar[b]?.brukt ?? 1e9))[0], n = T.delPotten(S, [kjapp]); if (n) legg(kjapp, 'pott', n); } // den raskeste på et gullspørsmål tar Julepotten
    if (vinnere.length && !tilfeldig(4)) legg(vinnere[tilfeldig(vinnere.length)], 'gave', [150, 200, 250, 300, 500][tilfeldig(5)]);
  }

  regnUt() {
    const S = this.S, type = this.type, rad = this.rad, gi = {}, alle = Object.keys(S.spillere);
    const svar = Object.entries(S.svar).filter(([p]) => S.spillere[p]);
    const fart = s => Math.round(500 * (1 - Math.min(1, s.brukt / S.varighet)) / 10) * 10;
    const plassering = (rekke, premie) => { // like resultater deler plass
      rekke.forEach(([p, d], i) => { const plass = rekke.findIndex(x => x[1] === d); gi[p] = premie(plass, d); });
    };
    for (const p of alle) S.spillere[p].stat ||= nyStat();
    let fasit = {};
    const plassFor = p => 1 + alle.filter(q => S.spillere[q].poeng > S.spillere[p].poeng).length;
    for (const p of alle) S.spillere[p].forPlass = plassFor(p);
    if (LEK[type]) { this.motor ||= this.nyMotor(); const f = this.motor.fasit(); this.motor = null; Object.assign(gi, f.gi); fasit = f.fasit; }
    else if (type === 'lys') {
      const rekke = svar.filter(([, s]) => s.ferdig).sort((a, b) => a[1].ferdig - b[1].ferdig);
      for (const [p, s] of svar) gi[p] = s.ferdig ? 0 : Math.round(s.v * 40) * 10;
      rekke.forEach(([p], i) => gi[p] = [1000, 850, 750, 650][i] ?? 550);
      fasit = { x: Object.fromEntries(svar.map(([p, s]) => [p, s.v])), rekke: rekke.map(([p]) => p) };
    } else if (type === 'husk') {
      const sett = {};
      for (const [p, s] of svar) { let n = 0; while (n < S.monster.length && s.v[n] === S.monster[n]) n++; sett[p] = n; const alt = n === S.monster.length; gi[p] = alt ? 600 + Math.round(400 * Math.max(0, 1 - (s.brukt - this.visTid) / (S.varighet - this.visTid)) / 10) * 10 : n * 40; }
      fasit = { monster: S.monster, sett };
    } else if (type === 'snoball') {
      const valg = Object.fromEntries(svar.map(([p, s]) => [p, s.v])), kast = [];
      for (const [p, v] of Object.entries(valg)) {
        if (v === 'dukk' || !S.spillere[v]) continue;
        const traff = valg[v] !== 'dukk'; kast.push([p, v, traff]);
        if (traff) { gi[p] = (gi[p] || 0) + 300; gi[v] = Math.max(-450, (gi[v] || 0) - 150); } else gi[v] = (gi[v] || 0) + 250;
      }
      for (const p of Object.keys(gi)) gi[p] = Math.max(gi[p], -S.spillere[p].poeng);
      fasit = { kast, dukk: Object.keys(valg).filter(p => valg[p] === 'dukk') };
    } else if (type === 'lykke') {
      const L = S.lykke, pott = L.pott, ut = L.inne.filter(p => S.svar[p]?.v !== 0), igjen = L.inne.filter(p => S.spillere[p] && !ut.includes(p));
      for (const p of ut) if (S.spillere[p]) gi[p] = pott;
      const kull = igjen.length > 0 && tilfeldig(1000) < FARE[S.q] * 1000, siste = S.q + 1 >= S.plan[S.r].sp.length;
      L.pott += POTT[S.q]; L.inne = kull ? [] : igjen;
      if (!kull && siste) for (const p of igjen) gi[p] = L.pott;
      fasit = { kull, ut, igjen, tapt: kull ? pott : 0, pott: L.pott, over: kull || siste || !igjen.length };
    } else if (type === 'quiz' || type === 'sant') {
      for (const [p, s] of svar) if (s.v === S.riktig) gi[p] = 500 + fart(s);
      fasit = { riktig: S.riktig, fordi: (type === 'sant' ? rad[2] : rad[5]) || '' };
    } else if (type === 'finale') {
      for (const p of alle) { const inn = S.innsats[p] ?? 0; gi[p] = S.svar[p]?.v === S.riktig ? inn : -Math.min(inn, S.spillere[p].poeng); }
      fasit = { riktig: S.riktig, fordi: rad[5] || '' };
    } else if (type === 'flertall') {
      const antall = S.valg.map((_, i) => svar.filter(([, s]) => s.v === i).length), topp = Math.max(...antall);
      for (const [p, s] of svar) if (antall[s.v] === topp) gi[p] = 600;
      fasit = { topp: topp ? antall.flatMap((n, i) => n === topp ? [i] : []) : [] };
    } else if (type === 'naermest') {
      const rekke = svar.map(([p, s]) => [p, Math.abs(s.v - rad[1])]).sort((a, b) => a[1] - b[1]);
      plassering(rekke, (i, d) => ([1000, 700, 500][i] ?? 200) + (d === 0 ? 500 : 0));
      fasit = { tall: rad[1], enhet: rad[2], rekke: rekke.map(([p]) => [p, S.svar[p].v]) };
    } else if (type === 'slede') {
      const rekke = svar.filter(([, s]) => s.v > 0).map(([p, s]) => [p, s.v]).sort((a, b) => b[1] - a[1]);
      plassering(rekke, i => [1000, 800, 650, 500][i] ?? 300);
      fasit = { rekke };
    } else if (type === 'bloff') {
      for (const [p, s] of svar) {
        const b = S.bloffer[s.v];
        if (b.sann) gi[p] = (gi[p] || 0) + 1000;
        else for (const f of b.av) if (S.spillere[f]) { gi[f] = (gi[f] || 0) + 500; tell(S, f, 'lurt'); }
      }
    }
    for (const [fra, til, n] of fasit.flytt || []) { if (S.spillere[fra]) S.spillere[fra].stat.tapt += n; if (S.spillere[til]) S.spillere[til].stat.stj += n; } // Julekuppet forteller hvem som stjal hva
    this.belonn(gi, svar, fasit);
    if (type === 'finale' || LEK[type]?.risiko) for (const p of alle) if (gi[p]) tellSatset(S, p, gi[p]);
    if (type === 'finale') { const rette = alle.filter(p => S.svar[p]?.v === S.riktig), n = T.delPotten(S, rette); for (const p of rette) if (n) { gi[p] += n; S.ekstra[p] = [{ t: 'pott', v: n }]; } }
    if (T.vanlig(type, LEK[type])) T.rundeTriks(S, gi, S.ekstra);
    else if (LEK[type]?.risiko) T.leggIPotten(S, Math.max(0, -Object.values(gi).reduce((a, b) => a + b, 0)) / 2); // det huset tar inn, havner i Julepotten
    if (S.valg || S.bloffer) fasit.stemmer = (S.valg || S.bloffer).map((_, i) => svar.filter(([, s]) => s.v === i).map(([p]) => p));
    for (const p of alle) { S.spillere[p].pluss = gi[p] || 0; S.spillere[p].poeng = Math.max(0, S.spillere[p].poeng + (gi[p] || 0)); (S.rundePluss ||= {})[p] = (S.rundePluss[p] || 0) + (gi[p] || 0); }
    S.fasit = fasit;
  }

  tilkoblet(uten) {
    const s = new Set();
    for (const ws of this.ctx.getWebSockets()) { const p = ws !== uten && ws.readyState === 1 && ws.deserializeAttachment()?.pid; if (p) s.add(p); }
    return s;
  }

  // Det alle får se. Riktig svar er bare med etter at fristen er ute.
  felles(uten) {
    const S = this.S, type = this.type, til = this.tilkoblet(uten);
    const ut = {
      kode: S.kode, fase: S.fase, pause: S.pause, hage: H.aapent(S),
      igjen: S.frist ? (S.pause ? S.igjen : Math.max(0, S.frist - Date.now())) : 0, varighet: S.varighet || 0,
      spillere: Object.entries(S.spillere).map(([pid, p]) => ({ pid, navn: p.navn, fig: p.fig, poeng: p.poeng, pluss: p.pluss, rekke: p.rekke || 0, på: til.has(pid), svart: !!S.svar[pid], ...(p.adj && { adj: p.adj.ord }), ...(S.lagN && { lag: p.lag }), ...(p.dobbel && { x2: true }), ...(p.snylt && { snylt: p.snylt.av }) })),
    };
    if (S.lagN) ut.lag = G.synlig(S);
    if (S.plan && S.fase !== 'lobby') {
      if (S.marsvin && S.fase !== 'slutt') ut.marsvin = M.synlig(S, Date.now());
      Object.assign(ut, { pott: S.pott || 0, triks: (S.triks || []).filter(e => !e.hemmelig).map(({ start, ...e }) => ({ ...e, om: start - Date.now() })), ...(S.fase === 'spor' && S.q === 0 && S.storm?.length && { storm: S.storm }), type, runde: S.r + 1, runder: S.plan.length, q: S.q + 1, antall: S.plan[S.r].sp.length, navn: RUNDER[type].navn, regel: RUNDER[type].regel });
      if (S.odds && (S.fase === 'vedd' || S.vedd)) ut.vedd = { odds: S.odds, lagt: Object.entries(S.vedd || {}).map(([p, v]) => [p, v.paa, v.n]) };
      if (S.fase === 'intro' && S.plan[S.r].vedd) ut.skalVedde = true;
      if (['stilling', 'slutt'].includes(S.fase)) ut.tilnavn = (S.fase === 'slutt' ? Object.keys(S.spillere) : S.nyeAdj || []).filter(p => S.spillere[p]?.adj).slice(0, 12).map(p => [p, S.spillere[p].adj.fordi]); // hvem som har fått et nytt adjektiv, og hvorfor
      if (S.fase === 'slutt') ut.historie = historie(S);
      if (['spor', 'stem', 'fasit'].includes(S.fase)) {
        const r = this.rad;
        ut.spor = { tekst: r[0], valg: S.valg };
        if (LEK[type]) ut.spor = lekSpor(LEK[type], S);
        if (type === 'naermest') ut.spor.enhet = r[2];
        if (S.gull) ut.gull = true;
        if (S.ran) ut.ran = true;
        if (type === 'husk') Object.assign(ut.spor, { lengde: r[1], visTid: this.visTid });
        if (type === 'lykke') Object.assign(ut.spor, { pott: S.lykke.pott, neste: POTT[S.q], inne: S.lykke.inne });
        if (S.bloffer) ut.spor.valg = S.bloffer.map(b => b.tekst);
        if (S.fase === 'fasit') { ut.fasit = { ...S.fasit }; ut.ekstra = S.ekstra; if (S.bloffer) ut.fasit.bloffer = S.bloffer; }
      }
    }
    return ut;
  }
  medMeg(f, a) {
    if (a.tv && f.fase === 'lobby') return { ...f, leker: Object.entries(this.finnes()).filter(([, r]) => !r.skjult).map(([id, r]) => ({ id, navn: r.navn, regel: r.regel, min: r.minSpillere || 1, g: Math.max(0, GRUPPER.findIndex(g => g[1].includes(id))) })), grupper: GRUPPER.map(g => g[0]) };
    if (a.tv && ['stilling', 'slutt'].includes(this.S.fase)) return { ...f, brukt: this.S.brukt }; // TV-en husker dem til neste kveld
    if (a.tv) return this.type === 'husk' && this.S.fase === 'spor' ? { ...f, monster: this.S.monster } : f; // bare TV-en får se mønsteret
    const S = this.S, p = a.pid && S.spillere[a.pid];
    if (!p) return { ...f, meg: null };
    const meg = { pid: a.pid, svar: S.svar[a.pid]?.v ?? null, hage: H.meg(S, a.pid) };
    if (S.plan && S.fase !== 'lobby' && S.fase !== 'slutt') Object.assign(meg, { kort: p.kort || [], brukt: p.brukt === T.pauseNr(S) && T.pauseNr(S) > 0, skjold: !!p.skjold, ...(p.lodd && { lodd: p.lodd.v === 'pott' ? { pott: true, v: S.pott } : { v: p.lodd.v } }), ...(S.fase === 'spor' && S.storm?.includes(a.pid) && S.q === 0 && { storm: true }) });
    if (S.fase === 'slutt') Object.assign(meg, { stat: p.stat, pris: f.historie?.priser.find(x => x.p === a.pid) });
    if (p.adj && ['stilling', 'slutt'].includes(S.fase)) meg.adj = { ord: p.adj.ord, fordi: p.adj.fordi, ...(S.nyeAdj?.includes(a.pid) && { ny: true }) };
    if (S.lagN) { const u = G.meg(S, a.pid); if (u) meg.utstem = u; }
    if (S.fase === 'vedd') meg.innsatser = T.SJETONG;
    if (S.vedd?.[a.pid]) meg.vedd = S.vedd[a.pid];
    if (S.fase === 'fasit') { const n = T.kanDoble(S, a.pid, lekAv); if (n) meg.doble = n; }
    if (S.fase === 'fasit' || S.fase === 'stilling') {
      const foran = Object.values(S.spillere).filter(q => q.poeng > p.poeng).sort((x, y) => x.poeng - y.poeng)[0];
      Object.assign(meg, { plass: 1 + Object.values(S.spillere).filter(q => q.poeng > p.poeng).length, forPlass: p.forPlass, foran: foran && { navn: foran.navn, diff: foran.poeng - p.poeng } });
      if (S.fase === 'fasit' && this.type === 'snoball') meg.truffet = S.fasit.kast.filter(k => k[1] === a.pid && k[2]).map(k => S.spillere[k[0]]?.navn);
    }
    if (S.fase === 'innsats') meg.summer = [0, 1, 2, 3].map(i => this.sum(a.pid, i));
    if (S.fase === 'stem') meg.min = S.bloffer.findIndex(b => b.av.includes(a.pid));
    return { ...f, meg };
  }
  trygt(ws, tekst) { try { ws.send(tekst); } catch {} }
  sendTil(ws) { this.trygt(ws, JSON.stringify(this.medMeg(this.felles(), ws.deserializeAttachment()))); }
  sendAlle(uten) {
    const f = this.felles(uten);
    for (const ws of this.ctx.getWebSockets()) if (ws !== uten) this.trygt(ws, JSON.stringify(this.medMeg(f, ws.deserializeAttachment() || {})));
  }

  async lagre() {
    const S = this.S;
    await this.ctx.storage.put('S', S);
    await this.ctx.storage.setAlarm(S.frist && !S.pause ? S.frist : Date.now() + RYDD_ETTER);
  }
  async alarm() {
    const S = this.S;
    if (!S) return;
    if (S.frist && !S.pause) {
      if (Date.now() < S.frist - 30) return this.ctx.storage.setAlarm(S.frist);
      return this.neste();
    }
    for (const ws of this.ctx.getWebSockets()) ws.close(4004, 'Rommet er stengt');
    this.S = undefined;
    await this.ctx.storage.deleteAll();
  }
}
