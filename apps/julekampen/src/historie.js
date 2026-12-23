// Kveldens historie: stillingen etter hver post, hvor mange ganger ledelsen skiftet, hvor vinneren kom fra, og kveldens priser.
export const loggfor = S => { (S.logg ||= []).push(Object.fromEntries(Object.entries(S.spillere).map(([p, q]) => [p, q.poeng]))); };

export function historie(S) {
  const pids = Object.keys(S.spillere), logg = [{}, ...(S.logg || [])].map(r => pids.map(p => r[p] ?? 0)), n = logg.length - 1;
  // Ledelsen skifter når den som ledet, ikke lenger er øverst. Står flere likt, beholder den som ledet, ledelsen.
  const skift = []; let leder = -1;
  for (let i = 1; i <= n; i++) { const topp = Math.max(...logg[i]), ll = logg[i].flatMap((v, j) => v === topp && topp > 0 ? [j] : []); if (!ll.length || ll.includes(leder)) continue; if (leder >= 0) skift.push([i, leder, ll[0]]); leder = ll[0]; }
  // Kom vinneren langt bakfra? Siste gang han eller hun lå på sin dårligste plass, i andre fjerdedel av showet eller senere.
  let bakfra = null; const slutt = logg[n], topp = Math.max(...slutt), vinnere = slutt.flatMap((v, j) => v === topp ? [j] : []);
  if (vinnere.length === 1 && topp > 0) { const v = vinnere[0]; for (let i = Math.max(1, Math.ceil(n / 4)); i < n; i++) { const plass = 1 + logg[i].filter(x => x > logg[i][v]).length; if (plass >= Math.max(3, Math.ceil(pids.length / 2)) && plass >= (bakfra?.plass || 0)) bakfra = { p: pids[v], plass, post: i, sist: plass === pids.length }; } }
  return { pids, logg, skift: skift.map(([i, a, b]) => [i, pids[a], pids[b]]), bakfra, priser: priser(S, pids) };
}
// Høyst én pris til hver. Står flere likt, går prisen til den med færrest poeng.
function priser(S, pids) {
  const ut = [], tatt = new Set(), st = p => S.spillere[p].stat || {};
  for (const [k, f] of [['tyv', 'stj'], ['uflaks', 'tapt'], ['bok', 'rett'], ['lyn', 'rask']]) {
    const v = Math.max(0, ...pids.map(p => st(p)[f] || 0)); if (!v) continue;
    const p = pids.filter(q => st(q)[f] === v && !tatt.has(q)).sort((a, b) => S.spillere[a].poeng - S.spillere[b].poeng)[0]; if (p) { tatt.add(p); ut.push({ k, p, v }); }
  }
  return ut;
}
