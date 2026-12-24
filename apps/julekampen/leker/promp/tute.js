// Prompelyden: en lang, lav tone som følger ventilen. Jevn åpning gir en rund og rolig promp, rykk får den til å sprute.
export function lagPromp(c, ut, grunn = 58) {
  const osc = c.createOscillator(), osc2 = c.createOscillator(), dyp = c.createGain(), klaff = c.createGain(), lav = c.createBiquadFilter(), kropp = c.createBiquadFilter(), lfo = c.createOscillator(), dybde = c.createGain(), vol = c.createGain();
  osc.type = 'sawtooth'; osc2.type = 'square'; dyp.gain.value = .45; klaff.gain.value = .7; lav.type = 'lowpass'; lav.Q.value = 2.5; kropp.type = 'peaking'; kropp.frequency.value = 210; kropp.Q.value = 1.1; kropp.gain.value = 9; lfo.type = 'triangle'; vol.gain.value = 0;
  osc.connect(klaff); osc2.connect(dyp).connect(klaff); lfo.connect(dybde).connect(klaff.gain); klaff.connect(lav).connect(kropp).connect(vol).connect(ut); for (const o of [osc, osc2, lfo]) o.start();
  let borte = false;
  return {
    // o: hvor åpen ventilen er, jevn: 0-1, v: styrke. Kommer det ikke noe nytt på et øyeblikk, dør lyden ut av seg selv
    sett(o, jevn = 1, v = .2) {
      if (borte) return; const t = c.currentTime, f = grunn * (1 + .75 * o) * (1 + (Math.random() - .5) * (.03 + .5 * (1 - jevn))), g = o < .03 ? 0 : v * (.45 + .55 * o);
      for (const [p, x, tr] of [[osc.frequency, f, .05], [osc2.frequency, f * .5, .05], [lav.frequency, 230 + 620 * o + 500 * (1 - jevn), .06], [lfo.frequency, 11 + 9 * o + 9 * (1 - jevn), .08], [dybde.gain, .16 + .5 * (1 - jevn), .05]]) p.setTargetAtTime(x, t, tr);
      vol.gain.cancelScheduledValues(t); vol.gain.setTargetAtTime(g, t, .05); vol.gain.setTargetAtTime(0, t + .6, .1);
    },
    stopp() { if (borte) return; borte = true; const t = c.currentTime; vol.gain.cancelScheduledValues(t); vol.gain.setTargetAtTime(0, t, .05); for (const o of [osc, osc2, lfo]) o.stop(t + .4); setTimeout(() => vol.disconnect(), 700); },
  };
}
