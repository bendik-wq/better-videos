import { VARER, VARE, MAKS, medAlkohol } from './varer.js';
import { OPPSKRIFTER, OPPSKRIFT, BESTILLES } from './oppskrifter.js';
import { smakspoeng, bestillingspoeng, passer, likhet, lag, lagNavn, drypp, tell } from './smak.js';
import spill, { hylleFri, hylleTil, mulige, lengder, TID } from './server.js';

// Oppskriften gjort om til hele mål, høyst ti, slik en flink bartender ville helt den
const cl = (id, n) => (VARE[id].mal === 'cl' ? n / 2 : n);
export function maal(r, hylle) {
  const v = r.del.map(([id, n]) => { const x = id.split('|').find((q) => !hylle || hylle.includes(q)) || id.split('|')[0]; return [x, cl(x, n)]; }), sum = v.reduce((s, x) => s + x[1], 0); let l;
  for (let f = Math.min(1, MAKS / sum); f > .15; f -= .02) { l = v.map(([x, n]) => [x, Math.max(1, Math.round(n * f))]); if (l.reduce((s, x) => s + x[1], 0) <= MAKS) break; } return l;
}
const valgTil = (r) => ({ is: r.is === 0 ? 0 : 1, miks: r.miks === 3 ? 2 : r.miks === 4 ? 1 : r.miks, glass: r.glass[0], pynt: r.pynt[0] ?? -1 });
const finnBestilling = (b) => BESTILLES.find((r) => r.navn === b?.navn);

let provd = false;
export default {
  // Roboten legger en plan når runden begynner, og heller ett mål om gangen. De flinke husker oppskriften, de andre glemmer noe, tar feil av noe eller heller på måfå.
  bot({ pid, m, info, minne: M, t, flink, tilfeldig, pids }) {
    if (!m || m.f !== 'miks') { if (m && m.f !== 'miks') M.plan = null; return; } if (m.kl) return;
    const send = (v) => [{ ...v, nr: (M.nr = (M.nr || 0) + 1) }], flaks = () => tilfeldig(100) / 100;
    if (!M.plan || M.r !== m.r) {
      M.r = m.r; M.nr = m.nr || 0; const h = info.hylle, god = flaks() < flink, plan = []; let r = finnBestilling(info.bestilling); if (!r) { const l = mulige(h); if (god && flaks() < flink * .75 && l.length) r = l[tilfeldig(l.length)]; }
      let l; if (r) { l = maal(r, h); if (!god) { if (l.length > 2 && flaks() < .75) l.splice(tilfeldig(l.length), 1); if (flaks() < .7) l.push([h[tilfeldig(16)], 1 + tilfeldig(2)]); l.forEach((x) => { if (flaks() > flink) x[1] = Math.max(1, x[1] + tilfeldig(4) - 1); }); } }
      else { const gode = h.filter((x) => VARE[x].slag !== 'rart'); let a = gode[tilfeldig(gode.length)]; l = [[a, 2 + tilfeldig(2)]]; const n = 2 + tilfeldig(3); while (l.length < n) { const c = Array.from({ length: 1 + Math.round(flink * 9) }, () => (flaks() > .08 + flink * .2 ? gode : h)[tilfeldig(gode.length)]).filter((x) => !l.some((y) => y[0] === x)); if (!c.length) continue; c.sort((x, y) => l.reduce((s, q) => s + passer(q[0], y) - passer(q[0], x), 0)); l.push([c[0], 1 + tilfeldig(VARE[c[0]].mal === 'cl' ? 3 : 1)]); } }
      const v = r ? valgTil(r) : { is: l.some(([x]) => VARE[x].varm) ? 0 : 1, miks: l.some(([x]) => VARE[x].smak.boble > .3) ? 2 : 1 + tilfeldig(2), glass: tilfeldig(6), pynt: tilfeldig(7) - 1 };
      for (const [x, n] of l) for (let i = 0; i < n; i++) plan.push({ a: 'hell', i: h.indexOf(x) }); if (flaks() < .4 + flink * .6) { plan.push({ a: 'miks', v: v.miks || 2 }, { a: 'is', v: v.is }, { a: 'glass', v: v.glass }, { a: 'pynt', v: v.pynt }); if (!v.miks) plan.splice(plan.findIndex((x) => x.a === 'miks'), 1); }
      if (pids.length > 1 && !m.gift && flaks() < (m.r ? .8 : .35)) { const andre = pids.filter((p) => p !== pid); plan.splice(tilfeldig(plan.length), 0, { a: 'gift', hva: ['tran', 'salt', 'chili'][tilfeldig(3)], til: andre[tilfeldig(andre.length)] }); }
      plan.push({ a: 'server' }); M.plan = plan; M.neste = t + 1200 + tilfeldig(3500) * (1.3 - flink); M.takt = 420 + tilfeldig(500) + (1 - flink) * 500;
    }
    if (t < M.neste || !M.plan.length) return; const v = M.plan.shift(); M.neste = t + (v.a === 'hell' ? M.takt * .7 : M.takt) + (M.plan.length === 1 ? 900 + tilfeldig(4000) * (1.2 - flink) : 0); return send(v);
  },
  stunder: [2200, 9000, 16000, 27000, 45000, 58000, 80000, 92000],
  sjekk({ rom, S, gi, n, nr, ok, flink }) {
    const F = S.fasit, L = S.lek; if (nr !== 4) ok(F.rekke.length === n, 'alle skal stå på lista'); for (const [p, a, b, s] of F.rekke) { ok(gi[p] === Math.max(-S.spillere[p].poeng + gi[p], s) || gi[p] === s, `galt poeng til ${p}`); ok(a >= 0 && a <= 500 && b >= 0 && b <= 700, 'omgangspoeng utenfor'); }
    ok(F.oppskrift?.linjer?.length >= 2 && F.oppskrift.metode, 'oppskriften mangler'); if (nr === 2) ok(!F.best && Object.values(gi).every((x) => x === 0), 'poeng uten å ha gjort noe'); if (nr < 2) ok(F.best && F.best.lag.length, 'ingen beste drink');
    if (nr < 2 && n >= 7) ok(Object.keys(L.gift).length > 0, 'ingen brukte drypp');
    if (!provd) { provd = true; smakprover(ok); hylleprover(ok, rom.motor.k); }
  },
};

const NAVNREGEL = /^[A-ZÆØÅ0-9][A-Za-zÆØÅæøåñ0-9 ]*$/;
function smakprover(ok) {
  const T = (n) => Math.floor(Math.random() * n), gode = VARER.filter((v) => v.slag !== 'rart').map((v) => v.id), rare = VARER.filter((v) => v.slag === 'rart').map((v) => v.id), snitt = (l) => l.reduce((a, b) => a + b, 0) / l.length;
  const trekk = (l, n) => [...l].sort(() => Math.random() - .5).slice(0, n).map((x) => [x, 1 + T(3)]), V = () => ({ is: T(2), miks: T(3), glass: T(6), pynt: T(7) - 1, frø: T(9) });
  for (const r of OPPSKRIFTER) {
    const m = maal(r), v = { ...valgTil(r), mx: r.miks === 4 ? m.length - 1 : undefined }, s = smakspoeng(m, v), b = bestillingspoeng(m, v, r.id); ok(s.poeng >= 85, `${r.id} fikk bare ${s.poeng}`); ok(b.poeng >= 92, `${r.id} fikk bare ${b.poeng} som bestilling`); ok(s.kjent === r.id, `${r.id} ble tatt for ${s.kjent}`);
    // En dårligere utgave av den samme skal alltid gi mindre: noe rart i, sitronjuice i bøtter, en ting for lite, eller alt for mye av én ting
    const hele = m.filter(([x]) => VARE[x].mal === 'cl'), minst = [...hele].sort((a, b) => a[1] - b[1])[0], verre = { sild: [...m, ['sild', 1]], uten: m.slice(1), sur: [...m, [r.del.some(([x]) => x.includes('sitron')) ? 'lime' : 'sitron', 5]] }; if (hele.length > 1) verre.ensidig = m.map((x) => (x === minst ? [x[0], x[1] + 6] : x));
    for (const [navn, l] of Object.entries(verre)) { const x = smakspoeng(l, v), y = bestillingspoeng(l, v, r.id); ok(x.poeng < s.poeng || (navn === 'uten' && x.kjent && x.kjent !== r.id), `${r.id} ble ikke dårligere av «${navn}»: ${s.poeng} → ${x.poeng}`); ok(y.poeng < b.poeng - 5, `bestilt ${r.id} ble ikke dårligere av «${navn}»: ${b.poeng} → ${y.poeng}`); }
  }
  const over = (a, b, hva) => { const x = smakspoeng(...a).poeng, y = smakspoeng(...b).poeng; ok(x > y, `${hva}: ${x} mot ${y}`); };
  over([[['gin', 2], ['tonic', 6]], { is: 1 }], [[['gin', 6], ['tonic', 2]], { is: 1 }], 'gin tonic skal ha mest tonic'); over([[['gin', 2], ['tonic', 6]], { is: 1 }], [[['gin', 2], ['tonic', 6]], { is: 1, miks: 1 }], 'gin tonic skal ikke ristes'); over([[['kakao', 7], ['flote', 2]], { glass: 5 }], [[['kakao', 7], ['lime', 2]], { glass: 5 }], 'lime hører ikke hjemme i kakao');
  over([[['kakao', 7], ['brunost', 1]], { glass: 5 }], [[['cola', 7], ['brunost', 1]], { is: 1 }], 'brunost passer i kakao, ikke i cola'); over([[['vodka', 2], ['kaffelikor', 1], ['flote', 2]], { is: 1 }], [[['vodka', 2], ['lime', 1], ['flote', 2]], { is: 1 }], 'fløte og lime skiller seg'); over([[['lysrom', 2], ['lime', 1], ['sukkerlake', 1], ['mynte', 1], ['sodavann', 4]], { is: 1, miks: 2 }], [[['lysrom', 2], ['lime', 4], ['mynte', 1], ['sodavann', 3]], { is: 1, miks: 2 }], 'en mojito uten sukker er for sur');
  const vanlig = Array.from({ length: 1500 }, () => smakspoeng(trekk(gode, 2 + T(5)), V()).poeng), tull = Array.from({ length: 600 }, () => smakspoeng([...trekk(gode.filter((x) => !['kakao', 'kaffe'].includes(x)), 1 + T(4)), [rare[T(rare.length)], 1 + T(2)]], V()).poeng); ok(snitt(vanlig) >= 30 && snitt(vanlig) <= 45, `tilfeldige blandinger har snitt ${snitt(vanlig).toFixed(1)}`); ok(snitt(tull) < 15, `tull har snitt ${snitt(tull).toFixed(1)}`);
  for (let i = 0; i < 1500; i++) { const l = trekk(VARER.map((v) => v.id), 1 + T(7)), v = V(), s = smakspoeng(l, v); ok(Number.isInteger(s.poeng) && s.poeng >= 0 && s.poeng <= 100, 'ugyldig smakspoeng'); ok(s.grunn && s.grunn.length <= 64, `for lang grunn: ${s.grunn}`); ok(s.navn.length <= 26 && NAVNREGEL.test(s.navn), `rart navn: ${s.navn}`); ok(JSON.stringify(s) === JSON.stringify(smakspoeng(l, v)), 'samme drink fikk ulik dom'); const g = lag(l, v); ok(g.every(([f, n]) => /^#[0-9a-f]{6}$/.test(f) && n > 0), 'galt lag'); const b = bestillingspoeng(l, v, BESTILLES[i % BESTILLES.length].id); ok(b.grunn.length <= 64, `for lang grunn: ${b.grunn}`); ok(b.navn.length <= 26 || b.navn.startsWith('Nesten'), `for langt navn: ${b.navn}`); }
  ok(OPPSKRIFTER.length >= 30, 'for få oppskrifter'); ok(BESTILLES.filter((r) => r.alk).length >= 10 && BESTILLES.filter((r) => !r.alk).length >= 10, 'for få bestillinger av ett slag');
}
function hylleprover(ok, k) {
  for (let i = 0; i < 600; i++) {
    const f = hylleFri(k), m = mulige(f); ok(f.length === 16 && new Set(f).size === 16, 'fri hylle har ikke 16 ting'); ok(m.length >= 3 && m.some((r) => !r.alk), `bare ${m.length} klassikere går an på hylla`); ok(f.filter(medAlkohol).length <= 8, 'mer enn halve hylla er alkohol'); ok(f.filter((x) => VARE[x].slag === 'rart').length === 3, 'det skal være tre rare ting');
    const r = BESTILLES[i % BESTILLES.length], h = hylleTil(k, r); ok(h.length === 16 && new Set(h).size === 16, 'bestillingshylla har ikke 16 ting'); ok(mulige(h).includes(r), `${r.id} går ikke an på sin egen hylle`); ok(h.filter(medAlkohol).length <= 8, 'mer enn halve bestillingshylla er alkohol');
  }
  for (let n = 1; n <= 40; n++) ok(lengder(n).reduce((a, b) => a + b, 0) <= 26500, `smakingen av ${n} drinker tar for lang tid`);
}
