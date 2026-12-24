// Setningene på TV-en: [før, etter] at det smeller. X og Y er «hunden til Lars». Ingen eieform med s, for navnene kan slutte på hva som helst.
import { DYR } from '../felles/dyr/dyr.js';
const stor = s => s[0].toUpperCase() + s.slice(1);
export function tekst(a, F, tall) { // F: { navn(pid), d(pid) }
  const den = p => `${DYR[F.d(p)]?.den || 'dyret'} til ${F.navn(p)}`, n = tall(Math.abs(a.n || 0)), X = a.p && stor(den(a.p)), x = a.p && den(a.p), Y = a.o && stor(den(a.o)), y = a.o && den(a.o);
  switch (a.k) {
    case 'tok': return [`${X} angriper ${y}!`, `Den stjal ${n} poeng!`, 'rod'];
    case 'midt': return [`${Y} må på do. ${X} angriper!`, `Midt i tissingen! ${n} poeng stjålet`, 'rod'];
    case 'sover': return [`${Y} sover. ${X} lister seg fram …`, `Hele ${n} poeng ble spist opp!`, 'rod'];
    case 'snek': return [`${Y} passer på skåla …`, `Men reven snek seg forbi og tok ${n}!`, 'rod'];
    case 'bitt': return [`${X} angriper ${y}!`, `Feil dyr! Vakta bet tilbake og tok ${n}`, 'blaa'];
    case 'pigg': return [`${X} angriper ${y}!`, `Au, pigger! Det ble bare ${n} poeng`, 'rod'];
    case 'slaas': return [`${X} og ${y} braker sammen!`, a.n ? `${X} vant ${n} poeng!` : 'Helt uavgjort!', 'rod'];
    case 'bom': return a.t === 't' ? [`${X} løfter på beinet …`, `Bom! ${Y} hoppet unna`, 'blaa'] : [`${X} går løs på ${y}!`, 'Bom! Katten har flere liv', 'blaa'];
    case 'tiss': return [`${X} tisser på ${y}!`, `Æsj! Der røk ${n} poeng`, 'gul'];
    case 'blaut': return [`${Y} sitter vakt. ${X} løfter på beinet …`, `Klissvåt vakt! ${n} poeng borte`, 'gul'];
    case 'stank': return [`Hold for nesa! ${X} snur rumpa til`, `For en stank! ${Y} mistet ${n} poeng`, 'gul'];
    case 'gris': return [`${X} tisser på ${y}!`, `Grisen elsker det, og fikk ${n} poeng!`, 'blaa'];
    case 'innsjo': return [`${X} har drukket altfor mye …`, `En hel innsjø! Alle ble våte, og elgen fikk ${n}`, 'gul'];
    case 'unge': return a.l.length > 1 ? ['Ingen angrep kaninene …', `Så da ble de flere! Pluss ${tall(a.l[0][1])} poeng hver`, 'blaa'] : [`Ingen angrep ${x} …`, `Så da ble den to! Pluss ${tall(a.l[0][1])} poeng`, 'blaa'];
    case 'kaos': return [`Alle mot alle!`, `Pels, poeng og tiss i alle retninger`, 'rod'];
    default: return ['Alle dyrene passer på maten sin …', 'Musestille. Ingen tok noe som helst', ''];
  }
}
