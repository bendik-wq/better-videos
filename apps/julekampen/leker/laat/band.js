// Instrumentene, laget av rene bølger. lagBand(c, ut) → { spill(h, tid), demp(s), lukk() }. c er en AudioContext (også OfflineAudioContext i prøvene).
const hz = n => 440 * 2 ** ((n - 69) / 12);
const ROM = { dase: .5, klokke: .42, piano: .22, orgel: .3, messing: .24, stryk: .4, fiolin: .36, bass: .04, gitar: .1, bjeller: .2, tromme: .06, skarp: .16, hihat: .05, cymbal: .3 };
const STYRKE = { dase: .34, klokke: .24, piano: .34, orgel: .16, messing: .21, stryk: .07, fiolin: .21, bass: .37, gitar: .1, bjeller: .16, tromme: .75, skarp: .34, hihat: .16, cymbal: .2 };
const PAN = { dase: 0, klokke: .25, piano: -.25, orgel: -.1, messing: .3, stryk: -.35, fiolin: -.2, bass: 0, gitar: .35, bjeller: .4, tromme: 0, skarp: .1, hihat: -.4, cymbal: .3 };
export function lagBand(c, ut) {
  const inn = c.createGain(), komp = c.createDynamicsCompressor(), rom = c.createConvolver(), send = c.createGain(), kanal = {}, na = () => c.currentTime;
  komp.threshold.value = -16; komp.ratio.value = 4; komp.attack.value = .004; komp.release.value = .18; komp.knee.value = 14;
  // Klangrommet: støy som dør ut på to sekunder, mørkere og mørkere
  const len = Math.floor(c.sampleRate * 2), ir = c.createBuffer(2, len, c.sampleRate); let fro = 7; const tilf = () => { fro = fro * 16807 % 2147483647; return fro / 1073741823.5 - 1; };
  for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let y = 0; for (let i = 0; i < len; i++) { const u = i / len; y += (tilf() - y) * (.7 - .5 * u); d[i] = i < c.sampleRate * .012 ? 0 : y * (1 - u) ** 3; } }
  rom.buffer = ir; send.connect(rom).connect(inn); inn.connect(komp).connect(ut);
  const stoy = c.createBuffer(1, c.sampleRate, c.sampleRate), sd = stoy.getChannelData(0); for (let i = 0; i < sd.length; i++) sd[i] = tilf();
  const kurve = new Float32Array(513).map((_, i) => Math.tanh((i / 256 - 1) * 5));
  const bolge = l => c.createPeriodicWave(new Float32Array(l.length + 1), new Float32Array([0, ...l])), B = { piano: bolge([1, .55, .32, .2, .12, .08, .05, .03]), orgel: bolge([1, .8, .35, .5, .05, .2, 0, .22]), messing: bolge([1, .9, .8, .62, .5, .38, .28, .2, .14, .1]), fiolin: bolge([1, .62, .5, .3, .36, .2, .16, .12, .08, .06]) };
  for (const i in ROM) { const g = c.createGain(), r = c.createGain(), p = c.createStereoPanner(); g.gain.value = STYRKE[i]; r.gain.value = ROM[i]; p.pan.value = PAN[i]; g.connect(p).connect(inn); g.connect(r).connect(send); kanal[i] = g; }
  const vre = c.createWaveShaper(), glfil = c.createBiquadFilter(); vre.curve = kurve; glfil.type = 'lowpass'; glfil.frequency.value = 3200; vre.connect(glfil).connect(kanal.gitar);
  const levende = new Set(), hold = (n, til) => { levende.add(n); n.onended = () => { levende.delete(n); }; n.stop(til); };
  const osc = (form, f, t, til, mal, forstem = 0) => { const o = c.createOscillator(); typeof form === 'string' ? o.type = form : o.setPeriodicWave(form); o.frequency.value = f; o.detune.value = forstem; o.connect(mal); o.start(t); hold(o, til); return o; };
  const klang = (t, f, l, v, dest, deler) => { for (const [m, s, d] of deler) { if (f * m > 14000) continue; const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * s, t + .004); g.gain.exponentialRampToValueAtTime(.0002, t + d); g.connect(dest); osc('sine', f * m, t, t + d + .02, g); } };
  const jevn = (t, l, v, dest, { inn: a = .03, ut: r = .12, f0 = 0, f1 = 0, fq = .6 } = {}) => { const g = c.createGain(), e = t + l; a = Math.min(a, l * .5); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setValueAtTime(v, Math.max(t + a, e - .02)); g.gain.linearRampToValueAtTime(0, e + r); if (!f1) { g.connect(dest); return g; } const b = c.createBiquadFilter(); b.type = 'lowpass'; b.Q.value = fq; b.frequency.setValueAtTime(f0, t); b.frequency.linearRampToValueAtTime(f1, t + a * 1.6); b.connect(g).connect(dest); return b; };
  const sus = (t, l, v, f, type, dest, q = .8) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = stoy; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + l); s.connect(b).connect(g).connect(dest); s.start(t, (t * 7.3) % .8); hold(s, t + l + .02); };
  const I = {
    dase: (t, f, l, v, d) => klang(t, f, l, v, d, [[1, 1, 1.9], [2.01, .16, .8], [4.02, .3, .32], [6.9, .1, .12]]),
    klokke: (t, f, l, v, d) => klang(t, f, l, v, d, [[1, 1, 1.5], [2.76, .34, .6], [5.4, .16, .22]]),
    piano: (t, f, l, v, d) => { const g = c.createGain(), b = c.createBiquadFilter(), e = Math.min(2.4, Math.max(.35, l * 1.15)); b.type = 'lowpass'; b.frequency.setValueAtTime(Math.min(9000, f * 9), t); b.frequency.exponentialRampToValueAtTime(Math.max(300, f * 2.2), t + e); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .005); g.gain.exponentialRampToValueAtTime(v * .35, t + Math.min(.5, e * .5)); g.gain.exponentialRampToValueAtTime(.0004, t + e + .15); b.connect(g).connect(d); osc(B.piano, f, t, t + e + .17, b, -3); osc(B.piano, f, t, t + e + .17, b, 4); },
    orgel: (t, f, l, v, d) => { const g = jevn(t, l, v, d, { inn: .02, ut: .09 }); osc(B.orgel, f, t, t + l + .1, g, -2); osc(B.orgel, f, t, t + l + .1, g, 5); },
    messing: (t, f, l, v, d) => { const g = jevn(t, l, v, d, { inn: .035, ut: .08, f0: f * 1.4, f1: Math.min(7000, f * (3.4 + v * 3)) }); osc(B.messing, f, t, t + l + .09, g, -6); osc(B.messing, f, t, t + l + .09, g, 6); },
    stryk: (t, f, l, v, d) => { const g = jevn(t, l, v, d, { inn: .12, ut: .3, f0: 900, f1: 2400 }); for (const x of [-9, 0, 9]) osc('sawtooth', f, t, t + l + .32, g, x); },
    fiolin: (t, f, l, v, d) => { const g = jevn(t, l, v, d, { inn: .05, ut: .14, f0: 1600, f1: 5200 }), til = t + l + .16, o = [osc(B.fiolin, f, t, til, g, -5), osc(B.fiolin, f, t, til, g, 5)]; if (l > .3) { const lf = c.createOscillator(), a = c.createGain(); lf.frequency.value = 5.6; a.gain.setValueAtTime(0, t); a.gain.linearRampToValueAtTime(9, t + .35); lf.connect(a); o.forEach(x => a.connect(x.detune)); lf.start(t); hold(lf, til); } },
    bass: (t, f, l, v, d) => { const g = c.createGain(), e = Math.max(.18, l); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(v * .4, t + e * .8); g.gain.exponentialRampToValueAtTime(.0004, t + e + .1); g.connect(d); osc('triangle', f, t, t + e + .12, g); const h = c.createGain(); h.gain.value = .3; h.connect(g); osc('triangle', f * 2, t, t + e + .12, h); },
    gitar: (t, f, l, v) => { const g = jevn(t, l, v, vre, { inn: .004, ut: .04 }); for (const m of [1, 1.4983, 2]) osc('sawtooth', f * m, t, t + l + .05, g); },
    bjeller: (t, f, l, v, d) => { for (const [o, s] of [[0, 1], [.035, .5]]) { sus(t + o, .11, v * s, 8200, 'bandpass', d, 3); klang(t + o, 3700, 0, v * s * .16, d, [[1, 1, .13], [1.37, .8, .1], [1.72, .6, .09]]); } },
    tromme: (t, f, l, v, d) => { const g = c.createGain(), o = osc('sine', 120, t, t + .3, g); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(46, t + .11); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0005, t + .27); g.connect(d); sus(t, .02, v * .3, 2600, 'lowpass', d); },
    skarp: (t, f, l, v, d) => { sus(t, .16, v, 2100, 'highpass', d); sus(t, .1, v * .8, 900, 'bandpass', d); klang(t, 190, 0, v * .6, d, [[1, 1, .1]]); },
    hihat: (t, f, l, v, d) => sus(t, .05, v, 7600, 'highpass', d),
    cymbal: (t, f, l, v, d) => { sus(t, l, v, 5200, 'highpass', d); sus(t, l * .5, v * .4, 9000, 'bandpass', d, 2); },
  };
  return {
    spill(h, tid) { const t = Math.max(na() + .002, tid); I[h.i]?.(t, hz(h.n), h.l, h.v, kanal[h.i]); },
    demp(s = .12) { inn.gain.cancelScheduledValues(na()); inn.gain.setTargetAtTime(0, na(), s / 3); for (const n of [...levende]) try { n.stop(na() + s * 1.6); } catch {} },
    apne() { inn.gain.cancelScheduledValues(na()); inn.gain.setTargetAtTime(1, na(), .015); },
    lukk() { this.demp(.1); setTimeout(() => { try { komp.disconnect(); } catch {} }, 400); },
    antall: () => levende.size,
  };
}
