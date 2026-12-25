// Motoren som driver lekene i leker/<id>/. Rommet i worker.js og prøvebenken i leker/benk.mjs bruker den likt.
// Alt som må overleve at rommet våkner på nytt ligger i S.lek, så den må tåle JSON fram og tilbake.
import { avtrykk } from './minne.js';
const tilfeldig = n => crypto.getRandomValues(new Uint32Array(1))[0] % n;

export class Motor {
  // vert: { S(), tilTv(obj), tilMobil(pid, obj), lagre(), ferdig(), oppdater(), tilkoblet(), klokke?() }
  constructor(def, vert, nr = 0, antall = 1) {
    Object.assign(this, { def, vert, n: 0, hend: [], teller: {}, stoppet: false });
    const S = vert.S;
    this.k = {
      q: nr, antall, tilfeldig, rnd: () => tilfeldig(1e9) / 1e9,
      stokk: a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = tilfeldig(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; },
      get pids() { const s = S(); return (s.lekMed || []).filter(p => s.spillere[p]); },
      spiller: p => { const x = S().spillere[p]; return x && { navn: x.navn, fig: x.fig, poeng: x.poeng, ...(x.lag >= 0 && { lag: x.lag }) }; }, // lag: 0 til 3 når kvelden spilles på lag
      paa: p => vert.tilkoblet().has(p),
      // Hvor mye en spiller får satse: en andel av egne poeng, men alltid minst litt, så også den som ligger sist kan være med. Man taper aldri mer enn man har.
      tak: (p, andel = .5, { minst = 300, maks = 2000 } = {}) => Math.round(Math.min(maks, Math.max(minst, andel * (S().spillere[p]?.poeng || 0))) / 10) * 10,
      hendelse: h => { if (this.hend.length < 60) this.hend.push(h); },
      til: (p, h) => vert.tilMobil(p, { lekmeg: { h } }),
      svart: p => { if (!S().svar[p]) { S().svar[p] = { v: 1, brukt: Math.round(this.naa()) }; this.nytt = true; } },
      ikkeSvart: () => { if (Object.keys(S().svar).length) { S().svar = {}; this.nytt = true; } },
      alleSvart: () => { const s = S(), her = this.k.pids.filter(p => this.k.paa(p)); return her.length > 0 && her.every(p => s.svar[p]); },
      get laater() { return S().laater || []; }, // vertens egne låter: [[id, tittel], …]
      get show() { return S().show ||= {}; }, // det lekene vil huske til senere i kveld, for eksempel hvilket dyr hver spiller har adoptert (felles/dyr). Må tåle JSON
      stat: p => ({ stj: 0, tapt: 0, rett: 0, rask: 0, ...S().spillere[p]?.stat }), // stjålet, tapt i ran, riktige svar og ganger raskest så langt i showet
      trekk: (antall, navn = '', id) => { // et tall fra 0 til antall-1 som ikke er brukt i dette rommet før. Når alt er brukt, begynner den på nytt. id(i) gir teksten til nummer i, og da tåler minnet at lista endres
        const alt = S().brukt ||= {}, n = def.id + ':' + navn, h = id ? i => avtrykk(id(i)) : i => i, brukt = alt[n] = (alt[n] || []).map(x => id && x < antall ? h(x) : x);
        let l = Array.from({ length: antall }, (_, i) => i).filter(i => !brukt.includes(h(i))); if (!l.length) { brukt.length = 0; l = Array.from({ length: antall }, (_, i) => i); }
        const v = l[tilfeldig(l.length)]; brukt.push(h(v)); return v;
      },
      apentEndret: () => { this.nytt = true; },
    };
  }
  naa() { const S = this.vert.S(); return S.varighet - (S.frist - (this.vert.klokke?.() ?? Date.now())); }
  forbered() { const S = this.vert.S(); S.lekMed = Object.keys(S.spillere); S.lek = this.def.start(this.k); }
  start() { this.sist = this.naa(); if (!this.vert.klokke) this.lokke(); }
  lokke() { if (this.stoppet) return; this.tid = setTimeout(() => this.lokke(), 1000 / (this.def.hz || 10)); this.tikk(); }
  stopp() { this.stoppet = true; clearTimeout(this.tid); }
  inn(pid, v) {
    const S = this.vert.S(); if (this.stoppet || S.pause || S.fase !== 'spor' || !this.k.pids.includes(pid)) return;
    const t = this.naa(), s = Math.floor(t / 1000), c = this.teller[pid]; if (c?.s === s ? ++c.n > 40 : (this.teller[pid] = { s, n: 1 }, false)) return;
    if (t < -500 || t > S.varighet + 300) return;
    this.def.inn(this.k, S.lek, pid, v, Math.max(0, t));
  }
  tikk() {
    const S = this.vert.S(); if (this.stoppet || !S || S.fase !== 'spor') return this.stopp();
    if (S.pause) return;
    const t = this.naa(), dt = Math.min(500, Math.max(0, t - this.sist)); this.sist = t; if (t >= S.varighet) return; // fristen avslutter runden
    const slutt = this.def.tikk?.(this.k, S.lek, t, dt), h = this.hend; this.hend = [];
    this.vert.tilTv({ lek: { t: Math.round(t), h, ...this.def.tv?.(this.k, S.lek, t) } });
    if (this.def.mobil && this.n % (this.def.mobilHver || 2) === 0) for (const p of this.k.pids) if (this.k.paa(p)) { const m = this.def.mobil(this.k, S.lek, p, t); if (m) this.vert.tilMobil(p, { lekmeg: { t: Math.round(t), ...m } }); }
    if (++this.n % (this.def.hz || 10) === 0) this.vert.lagre();
    if (this.nytt) { this.nytt = false; this.vert.oppdater(); }
    if (slutt) { this.stopp(); this.vert.ferdig(); }
  }
  fasit() {
    this.stopp(); const S = this.vert.S(), { gi = {}, ...fasit } = this.def.fasit(this.k, S.lek), ren = {};
    for (const p of this.k.pids) { const g = Math.round(+gi[p] || 0); ren[p] = Math.max(g, -S.spillere[p].poeng); }
    return { gi: ren, fasit };
  }
}
export const lekSpor = (def, S) => ({ tekst: '', valg: null, lek: S.lek && def.apent ? def.apent(S.lek) : {}, med: S.lekMed || [], spenn: def.spenn || 0 });
