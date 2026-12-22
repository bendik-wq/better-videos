import { DurableObject } from 'cloudflare:workers';
import filer from './filer.gen.js';
import { BANK, PLANER, RUNDER } from './innhold.js';

const BOKSTAVER = 'BDFGHJKLMNPRSTVX';
const MAKS_SPILLERE = 40;
const RYDD_ETTER = 12 * 3600e3;
const PAUSE_ETTER = { intro: 8, innsats: 20, stem: 35, stilling: 10 };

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
const likt = (gjett, fasit) => {
  const g = norm(gjett), f = norm(fasit);
  return !!g && avstand(g, f) <= (f.length > 10 ? 2 : f.length > 5 ? 1 : 0);
};

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/api/rom' && req.method === 'POST') {
      for (let i = 0; i < 8; i++) {
        const kode = Array.from({ length: 4 }, () => BOKSTAVER[tilfeldig(16)]).join('');
        const nokkel = await env.ROM.get(env.ROM.idFromName(kode)).opprett(kode);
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
    return new Response(fil.tekst, { headers: hoder });
  },
};

export class Rom extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sisteTapp = 0;
    ctx.blockConcurrencyWhile(async () => { this.S = await ctx.storage.get('S'); });
  }

  async opprett(kode) {
    if (this.S) return null;
    this.S = { kode, nokkel: crypto.randomUUID(), fase: 'lobby', spillere: {}, nr: 0, svar: {}, brukt: {}, pause: false };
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
    if (!this.S || typeof rå !== 'string' || rå.length > 1000) return;
    let m; try { m = JSON.parse(rå); } catch { return; }
    if (!m || typeof m !== 'object') return;
    const a = ws.deserializeAttachment();
    if (a.tv) return this.fraTv(m);
    if (m.t === 'bli') return this.bliMed(ws, a, m);
    const p = a.pid && this.S.spillere[a.pid];
    if (!p) return;
    if (m.t === 'tapp') return this.tapp(a.pid, m);
    if (m.t === 'svar') return this.svar(ws, a.pid, m.v);
  }
  async webSocketClose(ws) { try { ws.close(); } catch {} if (this.S) this.sendAlle(ws); }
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
    sp[pid] = { hem: a.hem, navn, fig, poeng: 0, pluss: 0 };
    ws.serializeAttachment({ ...a, pid });
    await this.lagre();
    this.sendAlle();
  }

  async fraTv(m) {
    const S = this.S;
    if (m.t === 'start' && (S.fase === 'lobby' || S.fase === 'slutt')) {
      if (!Object.keys(S.spillere).length) return;
      S.plan = (PLANER[m.lengde] || PLANER.full).map(([type, antall]) => ({ type, sp: this.trekk(type, antall) }));
      for (const p of Object.values(S.spillere)) p.poeng = p.pluss = 0;
      S.r = 0; S.q = 0; S.pause = false;
      return this.tilFase('intro');
    }
    if (m.t === 'neste' && !['lobby', 'slutt'].includes(S.fase)) { S.pause = false; return this.neste(); }
    if (m.t === 'pause' && S.frist) {
      if (S.pause) { S.frist = Date.now() + S.igjen; S.pause = false; }
      else { S.igjen = Math.max(0, S.frist - Date.now()); S.pause = true; }
      await this.lagre(); return this.sendAlle();
    }
    if (m.t === 'fjern' && Object.hasOwn(S.spillere, m.pid)) {
      delete S.spillere[m.pid]; delete S.svar[m.pid];
      for (const ws of this.ctx.getWebSockets()) if (ws.deserializeAttachment()?.pid === m.pid) ws.close(4001, 'Du ble tatt ut av spillet');
      await this.lagre(); this.sendAlle();
    }
  }

  trekk(type, antall) {
    const bank = BANK[type], brukt = this.S.brukt[type] ||= [];
    let ledig = bank.map((_, i) => i).filter(i => !brukt.includes(i));
    if (ledig.length < antall) { brukt.length = 0; ledig = bank.map((_, i) => i); }
    const valgt = stokk(ledig).slice(0, antall);
    brukt.push(...valgt);
    return valgt;
  }

  get type() { return this.S.plan?.[this.S.r]?.type; }
  get rad() { const r = this.S.plan[this.S.r]; return BANK[r.type][r.sp[this.S.q]]; }

  async tilFase(fase) {
    const S = this.S, type = this.type;
    S.fase = fase;
    let sek = PAUSE_ETTER[fase];
    if (fase === 'spor') sek = RUNDER[type].tid;
    if (fase === 'fasit') sek = type === 'bloff' ? 16 : 9;
    S.varighet = sek ? sek * 1000 : 0;
    S.frist = sek ? Date.now() + S.varighet : 0;
    await this.lagre();
    this.sendAlle();
  }

  async neste() {
    const S = this.S, type = this.type, runde = S.plan[S.r];
    switch (S.fase) {
      case 'intro': if (type === 'finale') { S.svar = {}; return this.tilFase('innsats'); } return this.nyttSpor();
      case 'innsats': S.innsats = Object.fromEntries(Object.keys(S.spillere).map(p => [p, this.sum(p, S.svar[p]?.v ?? 1)])); return this.nyttSpor();
      case 'spor': if (type === 'bloff') return this.tilStemming(); this.regnUt(); return this.tilFase('fasit');
      case 'stem': this.regnUt(); return this.tilFase('fasit');
      case 'fasit':
        if (S.q + 1 < runde.sp.length) { S.q++; return this.nyttSpor(); }
        return this.tilFase(S.r + 1 < S.plan.length ? 'stilling' : 'slutt');
      case 'stilling': S.r++; S.q = 0; return this.tilFase('intro');
    }
  }

  sum(pid, i) { return Math.round(Math.max(500, this.S.spillere[pid].poeng) * [0, .25, .5, 1][i] / 10) * 10; }

  nyttSpor() {
    const S = this.S, type = this.type, rad = this.rad;
    S.svar = {}; S.fasit = null; S.valg = null; S.bloffer = null;
    for (const p of Object.values(S.spillere)) p.pluss = 0;
    if (type === 'quiz' || type === 'finale') { S.valg = stokk(rad.slice(1)); S.riktig = S.valg.indexOf(rad[1]); }
    if (type === 'flertall') S.valg = rad.slice(1);
    if (type === 'sant') { S.valg = ['Sant', 'Tull']; S.riktig = rad[1] ? 0 : 1; }
    return this.tilFase('spor');
  }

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
    if (S.pause || !['spor', 'stem', 'innsats'].includes(S.fase) || type === 'slede') return;
    if (S.svar[pid] && S.fase !== 'innsats') return;
    const brukt = S.fase === 'spor' ? Date.now() - (S.frist - S.varighet) : 0;
    const heltall = n => Number.isInteger(v) && v >= 0 && v < n;
    if (S.fase === 'innsats') { if (!heltall(4)) return; }
    else if (S.fase === 'stem') { if (!heltall(S.bloffer.length) || S.bloffer[v].av.includes(pid)) return; }
    else if (S.valg) { if (!heltall(S.valg.length)) return; }
    else if (type === 'naermest') { if (typeof v !== 'number' || !Number.isFinite(v) || Math.abs(v) > 1e9) return; v = Math.round(v); }
    else {
      v = String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);
      if (!v) return;
      const r = this.rad;
      if (type === 'emoji' && ![r[2], ...r[3]].some(f => likt(v, f))) return ws.send(JSON.stringify({ bom: v }));
      if (type === 'bloff') {
        if ([r[1], ...r[2]].some(f => norm(v) === norm(f) || likt(v, f))) return ws.send(JSON.stringify({ feil: 'Oi, det er for nær sannheten! Finn på noe annet.' }));
        v = v.replace(/[.!]+$/, '');
        if (!norm(v)) return;
      }
    }
    S.svar[pid] = { v, brukt };
    const til = this.tilkoblet();
    if (S.fase !== 'innsats' || Object.keys(S.svar).length >= til.size) {
      if (til.size && [...til].every(p => S.svar[p])) return this.neste();
    }
    await this.lagre();
    this.sendAlle();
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

  regnUt() {
    const S = this.S, type = this.type, rad = this.rad, gi = {}, alle = Object.keys(S.spillere);
    const svar = Object.entries(S.svar).filter(([p]) => S.spillere[p]);
    const fart = s => Math.round(500 * (1 - Math.min(1, s.brukt / S.varighet)) / 10) * 10;
    const plassering = (rekke, premie) => { // like resultater deler plass
      rekke.forEach(([p, d], i) => { const plass = rekke.findIndex(x => x[1] === d); gi[p] = premie(plass, d); });
    };
    let fasit = {};
    if (type === 'quiz' || type === 'sant') {
      for (const [p, s] of svar) if (s.v === S.riktig) gi[p] = 500 + fart(s);
      fasit = { riktig: S.riktig, fordi: type === 'sant' ? rad[2] : '' };
    } else if (type === 'finale') {
      for (const p of alle) { const inn = S.innsats[p] ?? 0; gi[p] = S.svar[p]?.v === S.riktig ? inn : -Math.min(inn, S.spillere[p].poeng); }
      fasit = { riktig: S.riktig };
    } else if (type === 'flertall') {
      const antall = S.valg.map((_, i) => svar.filter(([, s]) => s.v === i).length), topp = Math.max(...antall);
      for (const [p, s] of svar) if (antall[s.v] === topp) gi[p] = 600;
      fasit = { topp: topp ? antall.flatMap((n, i) => n === topp ? [i] : []) : [] };
    } else if (type === 'naermest') {
      const rekke = svar.map(([p, s]) => [p, Math.abs(s.v - rad[1])]).sort((a, b) => a[1] - b[1]);
      plassering(rekke, (i, d) => ([1000, 700, 500][i] ?? 200) + (d === 0 ? 500 : 0));
      fasit = { tall: rad[1], enhet: rad[2], rekke: rekke.map(([p]) => [p, S.svar[p].v]) };
    } else if (type === 'emoji') {
      for (const [p, s] of svar) gi[p] = 500 + fart(s);
      fasit = { tekst: rad[2] };
    } else if (type === 'slede') {
      const rekke = svar.filter(([, s]) => s.v > 0).map(([p, s]) => [p, s.v]).sort((a, b) => b[1] - a[1]);
      plassering(rekke, i => [1000, 800, 650, 500][i] ?? 300);
      fasit = { rekke };
    } else if (type === 'bloff') {
      for (const [p, s] of svar) {
        const b = S.bloffer[s.v];
        if (b.sann) gi[p] = (gi[p] || 0) + 1000;
        else for (const f of b.av) if (S.spillere[f]) gi[f] = (gi[f] || 0) + 500;
      }
    }
    if (S.valg || S.bloffer) fasit.stemmer = (S.valg || S.bloffer).map((_, i) => svar.filter(([, s]) => s.v === i).map(([p]) => p));
    for (const p of alle) { S.spillere[p].pluss = gi[p] || 0; S.spillere[p].poeng += gi[p] || 0; }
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
      kode: S.kode, fase: S.fase, pause: S.pause,
      igjen: S.frist ? (S.pause ? S.igjen : Math.max(0, S.frist - Date.now())) : 0, varighet: S.varighet || 0,
      spillere: Object.entries(S.spillere).map(([pid, p]) => ({ pid, navn: p.navn, fig: p.fig, poeng: p.poeng, pluss: p.pluss, på: til.has(pid), svart: !!S.svar[pid] })),
    };
    if (S.plan && S.fase !== 'lobby') {
      Object.assign(ut, { type, runde: S.r + 1, runder: S.plan.length, q: S.q + 1, antall: S.plan[S.r].sp.length, navn: RUNDER[type].navn, regel: RUNDER[type].regel });
      if (['spor', 'stem', 'fasit'].includes(S.fase)) {
        const r = this.rad;
        ut.spor = { tekst: r[0], valg: S.valg };
        if (type === 'emoji') { ut.spor.kategori = r[1]; ut.spor.maske = r[2].replace(/[\p{L}\d]/gu, '_'); }
        if (type === 'naermest') ut.spor.enhet = r[2];
        if (S.bloffer) ut.spor.valg = S.bloffer.map(b => b.tekst);
        if (S.fase === 'fasit') { ut.fasit = { ...S.fasit }; if (S.bloffer) ut.fasit.bloffer = S.bloffer; }
      }
    }
    return ut;
  }
  medMeg(f, a) {
    if (a.tv) return f;
    const S = this.S, p = a.pid && S.spillere[a.pid];
    if (!p) return { ...f, meg: null };
    const meg = { pid: a.pid, svar: S.svar[a.pid]?.v ?? null };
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
