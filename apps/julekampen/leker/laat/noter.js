// Leser ABC-strengene i laater.js. Rene funksjoner, brukes av tv.js, scene.js og prøvene.
const TRINN = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, KRYSS = 'FCGDAEB';
const DUR = { C: 0, G: 1, D: 2, A: 3, E: 4, B: 5, F: -1, Bb: -2, Eb: -3, Ab: -4 };
const fortegn = K => { let n = K.endsWith('m') ? { Am: 0, Em: 1, Bm: 2, 'F#m': 3, Dm: -1, Gm: -2, Cm: -3 }[K] : DUR[K]; const f = {}; for (let i = 0; i < Math.abs(n); i++) f[n > 0 ? KRYSS[i] : KRYSS[6 - i]] = Math.sign(n); return f; };
const TYPER = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10] };
const tone = s => TRINN[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0);
export function akkord(navn) { const [a, b] = navn.split('/'), r = a.match(/^[A-G][#b]?/)[0], rot = (tone(r) + 12) % 12; return { rot, toner: TYPER[a.slice(r.length)].map(i => (rot + i) % 12), bass: b ? (tone(b) + 12) % 12 : rot }; }
// Tider i fjerdedeler. Gir { noter: [{b, d, n}], akk: [{b, …}], takter: [b], takt (fjerdedeler), ref, slutt }
export function les(s) {
  const f = fortegn(s.K), [x, y] = s.M.split('/').map(Number), takt = x * 4 / y, L = s.L * 4, noter = [], akk = [], takter = []; let b = 0, ref = null, lok = {}, start = 0, binde = null, hopp = 1, i = 0; const avvik = [];
  const r = /\s+|"([^"]*)"|(\|)|(§)|([_^=]?)([A-Ga-gz])([',]*)(\d+(?:\/\d+)?|\/\d*)?(-)?(>)?/y;
  while (i < s.abc.length) {
    r.lastIndex = i; const m = r.exec(s.abc); if (!m) throw Error(`${s.t}: ${s.abc.slice(i, i + 12)}`); i = r.lastIndex;
    if (m[1] !== undefined) akk.push({ b, navn: m[1], ...akkord(m[1]) });
    else if (m[2]) { if (takter.length || Math.abs(b - takt) < .01) { if (Math.abs(b - start - takt) > .01) avvik.push([takter.length, b - start]); } takter.push(b); start = b; lok = {}; }
    else if (m[3]) ref = b;
    else if (m[5]) {
      const u = m[7], [t, n] = !u ? [1, 1] : u.startsWith('/') ? [1, +(u.slice(1) || 2)] : u.split('/').map(Number), d0 = t / (n || 1) * L;
      let d = d0 * hopp; hopp = 1; if (m[9]) { d = d0 * 1.5; hopp = .5; }
      if (m[5] !== 'z') {
        const B = m[5].toUpperCase(), okt = (m[5] === B ? 0 : 1) + (m[6].match(/'/g)?.length || 0) - (m[6].match(/,/g)?.length || 0), nk = B + okt;
        if (m[4]) lok[nk] = { '^': 1, _: -1, '=': 0 }[m[4]];
        const n2 = 60 + TRINN[B] + 12 * okt + (lok[nk] ?? f[B] ?? 0);
        if (binde && binde.n === n2) binde.d += d; else noter.push({ b, d, n: n2 });
        binde = m[8] ? noter.at(-1) : null;
      }
      b += d;
    }
  }
  if (Math.abs(takter[0] - takt) < .01) takter.unshift(0); // ingen opptakt: første takt starter på 0
  const slutt = takter.at(-1); takter.pop();
  return { noter, akk, takter, takt, ref: ref ?? 0, slutt, avvik };
}
